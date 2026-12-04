import {
  getCollection,
  saveCollection,
  STORAGE_KEYS
} from "./storage.js";

import {
  generateId,
  generateOrderNumber,
  getCurrentTimestamp
} from "../utils/helpers.js";

import { logActivity, ACTIVITY_TYPES } from "./activity-service.js";

const VALID_STATUSES = ["Pending", "Processing", "Completed", "Cancelled"];

function result(success, data = null, errors = []) {
  return { success, data, errors };
}

function persistCollections({ products, orders, movements }) {
  const previousProducts = getCollection(STORAGE_KEYS.PRODUCTS);
  const previousOrders = getCollection(STORAGE_KEYS.ORDERS);
  const previousMovements = getCollection(STORAGE_KEYS.STOCK_MOVEMENTS);

  try {
    saveCollection(STORAGE_KEYS.PRODUCTS, products);
    saveCollection(STORAGE_KEYS.ORDERS, orders);
    saveCollection(STORAGE_KEYS.STOCK_MOVEMENTS, movements);
    return true;
  } catch (error) {
    // Best-effort rollback if one of the writes fails.
    try {
      saveCollection(STORAGE_KEYS.PRODUCTS, previousProducts);
      saveCollection(STORAGE_KEYS.ORDERS, previousOrders);
      saveCollection(STORAGE_KEYS.STOCK_MOVEMENTS, previousMovements);
    } catch (rollbackError) {
      console.error("Order transaction rollback failed:", rollbackError);
    }

    throw error;
  }
}

export function getAllOrders() {
  return getCollection(STORAGE_KEYS.ORDERS)
    .map((order) => ({
      ...order,
      // Older seed orders store the snapshot name as `name`,
      // while newly created orders use `productName`.
      // Normalize both shapes for a consistent UI data contract.
      items: Array.isArray(order.items)
        ? order.items.map((item) => ({
            ...item,
            productName:
              item.productName ||
              item.name ||
              "Unknown product"
          }))
        : []
    }))
    .sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
}

export function getOrderById(orderId) {
  return getAllOrders().find((order) => order.id === orderId) || null;
}

export function getOrders({ search = "", status = "all" } = {}) {
  const normalizedSearch = String(search).trim().toLowerCase();

  return getAllOrders().filter((order) => {
    const matchesStatus =
      status === "all" || order.status === status;

    const searchableText = [
      order.orderNumber,
      order.customer?.name,
      order.customer?.email,
      order.status
    ]
      .join(" ")
      .toLowerCase();

    return matchesStatus &&
      (!normalizedSearch || searchableText.includes(normalizedSearch));
  });
}

export function createOrder({ customer, items }) {
  const errors = [];

  const customerName = String(customer?.name || "").trim();
  const customerEmail = String(customer?.email || "").trim();

  if (!customerName) errors.push("Customer name is required.");

  if (
    !customerEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
  ) {
    errors.push("A valid customer email is required.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push("Add at least one product to the order.");
  }

  if (errors.length) return result(false, null, errors);

  const products = getCollection(STORAGE_KEYS.PRODUCTS);
  const orders = getCollection(STORAGE_KEYS.ORDERS);
  const movements = getCollection(STORAGE_KEYS.STOCK_MOVEMENTS);

  // Combine duplicate product rows before checking stock.
  const quantitiesByProduct = new Map();

  for (const item of items) {
    const productId = String(item?.productId || "").trim();
    const quantity = Number(item?.quantity);

    if (!productId) {
      errors.push("Every order item must have a product.");
      continue;
    }

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      errors.push("Every item quantity must be a positive whole number.");
      continue;
    }

    quantitiesByProduct.set(
      productId,
      (quantitiesByProduct.get(productId) || 0) + quantity
    );
  }

  if (errors.length) return result(false, null, errors);

  const orderItems = [];
  const updatedProducts = products.map((product) => ({ ...product }));

  for (const [productId, quantity] of quantitiesByProduct) {
    const product = updatedProducts.find((item) => item.id === productId);

    if (!product) {
      errors.push(`Product ${productId} could not be found.`);
      continue;
    }

    if (
      !Number.isSafeInteger(product.stock) ||
      product.stock < 0
    ) {
      errors.push(`${product.name} has invalid stock data.`);
      continue;
    }

    if (product.stock < quantity) {
      errors.push(
        `Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${quantity}.`
      );
      continue;
    }

    const unitPrice = Number(product.price);

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      errors.push(`${product.name} has an invalid price.`);
      continue;
    }

    const subtotal = Number((unitPrice * quantity).toFixed(2));

    orderItems.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity,
      unitPrice,
      subtotal
    });

    product.stock -= quantity;
    product.updatedAt = getCurrentTimestamp();
  }

  if (errors.length) return result(false, null, errors);

  const now = getCurrentTimestamp();
  const orderNumber = generateOrderNumber();

  const order = {
    id: generateId("ORD"),
    orderNumber,
    customer: {
      name: customerName,
      email: customerEmail
    },
    items: orderItems,
    totalAmount: Number(
      orderItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
    ),
    status: "Pending",
    createdAt: now,
    updatedAt: now,
    cancelledAt: null
  };

  const newMovements = orderItems.map((item) => {
    const originalProduct = products.find(
      (product) => product.id === item.productId
    );

    return {
      id: generateId("MOV"),
      productId: item.productId,
      productName: item.productName,
      type: "order",
      quantity: item.quantity,
      previousStock: originalProduct.stock,
      newStock: originalProduct.stock - item.quantity,
      reason: `Stock deducted for ${orderNumber}`,
      referenceId: order.id,
      createdAt: now
    };
  });

  try {
    persistCollections({
      products: updatedProducts,
      orders: [...orders, order],
      movements: [...movements, ...newMovements]
    });

    logActivity({
      type: ACTIVITY_TYPES.ORDER_CREATED,
      description: `Created order: ${order.orderNumber}`,
      entityType: "order",
      entityId: order.id,
      details: {
        customerName: order.customer.name,
        itemCount: order.items.length,
        totalAmount: order.totalAmount,
        status: order.status
      },
      createdAt: now
    });

    return result(true, order);
  } catch (error) {
    console.error("Order creation failed:", error);
    return result(false, null, [
      "The order could not be saved. Please try again."
    ]);
  }
}

export function updateOrderStatus(orderId, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    return result(false, null, ["Invalid order status."]);
  }

  if (newStatus === "Cancelled") {
    return result(false, null, [
      "Use the cancellation action to cancel an order so stock can be restored."
    ]);
  }

  const orders = getCollection(STORAGE_KEYS.ORDERS);
  const orderIndex = orders.findIndex((order) => order.id === orderId);

  if (orderIndex === -1) {
    return result(false, null, ["Order not found."]);
  }

  const order = orders[orderIndex];

  if (order.status === "Cancelled") {
    return result(false, null, ["A cancelled order cannot be changed."]);
  }

  if (order.status === "Completed" && newStatus === "Pending") {
    return result(false, null, [
      "A completed order cannot be changed back to Pending."
    ]);
  }

  if (order.status === newStatus) {
    return result(false, null, ["The order already has this status."]);
  }

  const updatedOrders = [...orders];
  updatedOrders[orderIndex] = {
    ...order,
    status: newStatus,
    updatedAt: getCurrentTimestamp()
  };

  try {
    saveCollection(STORAGE_KEYS.ORDERS, updatedOrders);

    logActivity({
      type: ACTIVITY_TYPES.ORDER_STATUS_CHANGED,
      description: `Order ${order.orderNumber} status changed from ${order.status} to ${newStatus}`,
      entityType: "order",
      entityId: order.id,
      details: {
        previousStatus: order.status,
        newStatus
      },
      createdAt: updatedOrders[orderIndex].updatedAt
    });

    return result(true, updatedOrders[orderIndex]);
  } catch (error) {
    console.error("Order status update failed:", error);
    return result(false, null, ["Could not update the order status."]);
  }
}

export function cancelOrder(orderId) {
  const products = getCollection(STORAGE_KEYS.PRODUCTS);
  const orders = getCollection(STORAGE_KEYS.ORDERS);
  const movements = getCollection(STORAGE_KEYS.STOCK_MOVEMENTS);

  const orderIndex = orders.findIndex((order) => order.id === orderId);

  if (orderIndex === -1) {
    return result(false, null, ["Order not found."]);
  }

  const order = orders[orderIndex];

  // This prevents a second cancellation from restoring stock twice.
  if (order.status === "Cancelled" || order.cancelledAt) {
    return result(false, null, ["This order has already been cancelled."]);
  }

  if (!["Pending", "Processing"].includes(order.status)) {
    return result(false, null, [
      "Only Pending or Processing orders can be cancelled."
    ]);
  }

  const updatedProducts = products.map((product) => ({ ...product }));
  const now = getCurrentTimestamp();
  const restorationMovements = [];

  for (const item of order.items) {
    const product = updatedProducts.find(
      (entry) => entry.id === item.productId
    );

    // Do not cancel partially if a product was deleted.
    if (!product) {
      return result(false, null, [
        `${item.productName} is no longer in the product list. Restore it before cancelling this order.`
      ]);
    }

    const previousStock = Number(product.stock);
    const newStock = previousStock + Number(item.quantity);

    if (
      !Number.isSafeInteger(previousStock) ||
      !Number.isSafeInteger(item.quantity) ||
      !Number.isSafeInteger(newStock)
    ) {
      return result(false, null, [
        `Stock data for ${item.productName} is invalid.`
      ]);
    }

    product.stock = newStock;
    product.updatedAt = now;

    restorationMovements.push({
      id: generateId("MOV"),
      productId: product.id,
      productName: product.name,
      type: "increase",
      quantity: item.quantity,
      previousStock,
      newStock,
      reason: `Stock restored after cancellation of ${order.orderNumber}`,
      referenceId: order.id,
      createdAt: now
    });
  }

  const updatedOrders = [...orders];
  updatedOrders[orderIndex] = {
    ...order,
    status: "Cancelled",
    cancelledAt: now,
    updatedAt: now
  };

  try {
    persistCollections({
      products: updatedProducts,
      orders: updatedOrders,
      movements: [...movements, ...restorationMovements]
    });

    logActivity({
      type: ACTIVITY_TYPES.ORDER_CANCELLED,
      description: `Cancelled order: ${order.orderNumber}`,
      entityType: "order",
      entityId: order.id,
      details: {
        previousStatus: order.status,
        restoredItemCount: order.items.length,
        restoredQuantities: order.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity
        }))
      },
      createdAt: now
    });

    return result(true, updatedOrders[orderIndex]);
  } catch (error) {
    console.error("Order cancellation failed:", error);
    return result(false, null, [
      "The order could not be cancelled. Please try again."
    ]);
  }
}