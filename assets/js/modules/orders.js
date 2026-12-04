
import {
  getAllOrders,
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder
} from "../services/order-service.js";

import {
  getCollection,
  STORAGE_KEYS
} from "../services/storage.js";

import {
  formatCurrency,
  formatDateTime,
  escapeHTML,
  showNotification
} from "../utils/helpers.js";

// --------------------------------------------------
// DOM ELEMENTS
// --------------------------------------------------

const container = document.getElementById("orders-content");
const modalContainer = document.getElementById("modal-container");

// --------------------------------------------------
// MODULE STATE
// --------------------------------------------------

let initialized = false;

let searchTerm = "";
let statusFilter = "all";

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function getProducts() {
  return getCollection(STORAGE_KEYS.PRODUCTS);
}

function statusClass(status) {
  return `status-${String(status).toLowerCase()}`;
}

function notifyDataChanged() {
  window.dispatchEvent(
    new CustomEvent("stockflow:data-changed")
  );
}

function closeModal() {
  if (!modalContainer) return;

  modalContainer.innerHTML = "";
}

// --------------------------------------------------
// ORDER SUMMARY
// --------------------------------------------------

function renderSummary(orders) {
  const total = orders.length;

  const pending = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const processing = orders.filter(
    (order) => order.status === "Processing"
  ).length;

  const completed = orders.filter(
    (order) => order.status === "Completed"
  ).length;

  return `
    <div class="orders-summary-grid">

      <article class="card orders-summary-card">
        <span class="summary-label">Total Orders</span>
        <strong>${total}</strong>
      </article>

      <article class="card orders-summary-card">
        <span class="summary-label">Pending</span>
        <strong>${pending}</strong>
      </article>

      <article class="card orders-summary-card">
        <span class="summary-label">Processing</span>
        <strong>${processing}</strong>
      </article>

      <article class="card orders-summary-card">
        <span class="summary-label">Completed</span>
        <strong>${completed}</strong>
      </article>

    </div>
  `;
}

// --------------------------------------------------
// ORDER TABLE
// --------------------------------------------------

function renderOrderRows(orders) {
  if (!orders.length) {
    return `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <h3>No orders found</h3>
            <p>
              Create an order or change your search/filter.
            </p>
          </div>
        </td>
      </tr>
    `;
  }

  return orders.map((order) => {
    const customerName = escapeHTML(
      order.customer?.name || "Unknown Customer"
    );

    const customerEmail = escapeHTML(
      order.customer?.email || ""
    );

    const orderNumber = escapeHTML(
      order.orderNumber || "N/A"
    );

    const orderId = escapeHTML(order.id);

    const status = escapeHTML(order.status);

    const actions = ["Pending", "Processing"].includes(
      order.status
    )
      ? `
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          data-action="status"
          data-id="${orderId}"
        >
          Update
        </button>

        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-action="cancel"
          data-id="${orderId}"
        >
          Cancel
        </button>
      `
      : "";

    return `
      <tr>

        <td>
          <strong>${orderNumber}</strong>
        </td>

        <td>
          <strong>${customerName}</strong>
          <span class="table-subtext">
            ${customerEmail}
          </span>
        </td>

        <td>
          ${Array.isArray(order.items) ? order.items.length : 0}
          item(s)
        </td>

        <td>
          ${formatCurrency(order.totalAmount)}
        </td>

        <td>
          <span class="status-badge ${statusClass(order.status)}">
            ${status}
          </span>
        </td>

        <td>
          ${formatDateTime(order.createdAt)}
        </td>

        <td>
          <div class="table-actions">

            <button
              type="button"
              class="btn btn-secondary btn-sm"
              data-action="details"
              data-id="${orderId}"
            >
              Details
            </button>

            ${actions}

          </div>
        </td>

      </tr>
    `;
  }).join("");
}

// --------------------------------------------------
// MAIN ORDERS PAGE
// --------------------------------------------------

function renderOrdersPage() {
  if (!container) return;

  const allOrders = getAllOrders();

  const filteredOrders = getOrders({
    search: searchTerm,
    status: statusFilter
  });

  container.innerHTML = `
    <div class="orders-page">

      ${renderSummary(allOrders)}

      <section class="card orders-section">

        <div class="section-header orders-header">

          <div>
            <h2>Orders</h2>
            <p>
              Manage customer orders and their status.
            </p>
          </div>

          <button
            type="button"
            class="btn btn-primary"
            id="create-order-button"
          >
            + Create Order
          </button>

        </div>

        <div class="orders-toolbar">

          <input
            type="search"
            id="orders-search"
            class="form-control"
            placeholder="Search order number or customer..."
            value="${escapeHTML(searchTerm)}"
          />

          <select
            id="orders-status-filter"
            class="form-control"
          >

            <option
              value="all"
              ${statusFilter === "all" ? "selected" : ""}
            >
              All statuses
            </option>

            <option
              value="Pending"
              ${statusFilter === "Pending" ? "selected" : ""}
            >
              Pending
            </option>

            <option
              value="Processing"
              ${statusFilter === "Processing" ? "selected" : ""}
            >
              Processing
            </option>

            <option
              value="Completed"
              ${statusFilter === "Completed" ? "selected" : ""}
            >
              Completed
            </option>

            <option
              value="Cancelled"
              ${statusFilter === "Cancelled" ? "selected" : ""}
            >
              Cancelled
            </option>

          </select>

        </div>

        <div class="table-wrapper">

          <table class="data-table">

            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              ${renderOrderRows(filteredOrders)}
            </tbody>

          </table>

        </div>

      </section>

    </div>
  `;
}

// --------------------------------------------------
// PRODUCT OPTIONS FOR ORDER FORM
// --------------------------------------------------

function productOptions(selectedId = "") {
  return getProducts()
    .map((product) => {
      const productId = escapeHTML(product.id);
      const productName = escapeHTML(product.name);
      const sku = escapeHTML(product.sku);

      const stock = Number(product.stock);
      const price = Number(product.price);

      return `
        <option
          value="${productId}"
          ${product.id === selectedId ? "selected" : ""}
        >
          ${productName} — ${sku}
          (Stock: ${stock}, ${formatCurrency(price)})
        </option>
      `;
    })
    .join("");
}

// --------------------------------------------------
// ADD ORDER ITEM ROW
// --------------------------------------------------

function addOrderItemRow() {
  const rows = document.getElementById("order-item-rows");

  if (!rows) return;

  const row = document.createElement("div");

  row.className = "order-item-row";

  row.innerHTML = `
    <label>

      <span>Product</span>

      <select
        class="form-control order-product"
        required
      >

        <option value="">
          Select a product
        </option>

        ${productOptions()}

      </select>

    </label>

    <label>

      <span>Quantity</span>

      <input
        class="form-control order-quantity"
        type="number"
        min="1"
        step="1"
        value="1"
        required
      />

    </label>

    <button
      type="button"
      class="btn btn-danger btn-sm"
      data-action="remove-item"
      aria-label="Remove item"
    >
      Remove
    </button>
  `;

  rows.appendChild(row);
}

// --------------------------------------------------
// CREATE ORDER MODAL
// --------------------------------------------------

function openCreateOrderModal() {
  if (!modalContainer) return;

  const products = getProducts();

  if (!products.length) {
    showNotification(
      "Add products before creating an order.",
      "warning"
    );

    return;
  }

  modalContainer.innerHTML = `
    <div
      class="orders-modal-backdrop"
      data-action="close-modal"
    >

      <section
        class="orders-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-order-title"
      >

        <div class="modal-header">

          <div>
            <h2 id="create-order-title">
              Create Order
            </h2>

            <p>
              Stock will be deducted when the order is saved.
            </p>
          </div>

          <button
            type="button"
            class="modal-close"
            data-action="close-modal"
            aria-label="Close"
          >
            ×
          </button>

        </div>

        <form id="create-order-form">

          <div class="form-group">

            <label for="order-customer-name">
              Customer Name
            </label>

            <input
              id="order-customer-name"
              class="form-control"
              type="text"
              maxlength="100"
              required
            />

          </div>

          <div class="form-group">

            <label for="order-customer-email">
              Customer Email
            </label>

            <input
              id="order-customer-email"
              class="form-control"
              type="email"
              maxlength="150"
              required
            />

          </div>

          <div class="order-items-heading">

            <h3>Order Items</h3>

            <button
              type="button"
              class="btn btn-secondary btn-sm"
              id="add-order-item"
            >
              + Add Item
            </button>

          </div>

          <div id="order-item-rows"></div>

          <div
            id="order-form-error"
            class="form-error"
            role="alert"
          ></div>

          <div class="modal-actions">

            <button
              type="button"
              class="btn btn-secondary"
              data-action="close-modal"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn btn-primary"
            >
              Create Order
            </button>

          </div>

        </form>

      </section>

    </div>
  `;

  addOrderItemRow();

  document.getElementById("order-customer-name")?.focus();
}

// --------------------------------------------------
// CREATE ORDER FORM SUBMISSION
// --------------------------------------------------

function handleCreateOrder(event) {
  event.preventDefault();

  const errorElement = document.getElementById(
    "order-form-error"
  );

  const rows = [
    ...modalContainer.querySelectorAll(".order-item-row")
  ];

  const items = rows.map((row) => ({
    productId: row.querySelector(".order-product")?.value,
    quantity: Number(
      row.querySelector(".order-quantity")?.value
    )
  }));

  const response = createOrder({
    customer: {
      name: document.getElementById(
        "order-customer-name"
      )?.value,

      email: document.getElementById(
        "order-customer-email"
      )?.value
    },

    items
  });

  if (!response.success) {
    if (errorElement) {
      errorElement.textContent = response.errors.join(" ");
    }

    return;
  }

  closeModal();

  renderOrdersPage();

  showNotification(
    `Order ${response.data.orderNumber} created successfully.`,
    "success"
  );

  notifyDataChanged();
}

// --------------------------------------------------
// ORDER DETAILS MODAL
// --------------------------------------------------

function openOrderDetails(orderId) {
  const order = getOrderById(orderId);

  if (!order || !modalContainer) return;

  const itemRows = order.items.map((item) => `
    <tr>

      <td>
        <strong>
          ${escapeHTML(item.productName)}
        </strong>

        <span class="table-subtext">
          ${escapeHTML(item.sku)}
        </span>
      </td>

      <td>
        ${item.quantity}
      </td>

      <td>
        ${formatCurrency(item.unitPrice)}
      </td>

      <td>
        ${formatCurrency(item.subtotal)}
      </td>

    </tr>
  `).join("");

  const cancelledNote = order.cancelledAt
    ? `
      <p class="order-cancelled-note">
        Cancelled: ${formatDateTime(order.cancelledAt)}
      </p>
    `
    : "";

  modalContainer.innerHTML = `
    <div
      class="orders-modal-backdrop"
      data-action="close-modal"
    >

      <section
        class="orders-modal orders-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
      >

        <div class="modal-header">

          <div>

            <h2 id="order-details-title">
              ${escapeHTML(order.orderNumber)}
            </h2>

            <p>
              Created ${formatDateTime(order.createdAt)}
            </p>

          </div>

          <button
            type="button"
            class="modal-close"
            data-action="close-modal"
            aria-label="Close"
          >
            ×
          </button>

        </div>

        <div class="order-customer-details">

          <strong>
            ${escapeHTML(order.customer.name)}
          </strong>

          <span>
            ${escapeHTML(order.customer.email)}
          </span>

          <span class="status-badge ${statusClass(order.status)}">
            ${escapeHTML(order.status)}
          </span>

        </div>

        <div class="table-wrapper">

          <table class="data-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>

            <tbody>
              ${itemRows}
            </tbody>

            <tfoot>
              <tr>
                <th colspan="3">
                  Order Total
                </th>

                <th>
                  ${formatCurrency(order.totalAmount)}
                </th>
              </tr>
            </tfoot>

          </table>

        </div>

        ${cancelledNote}

        <div class="modal-actions">

          <button
            type="button"
            class="btn btn-secondary"
            data-action="close-modal"
          >
            Close
          </button>

        </div>

      </section>

    </div>
  `;
}

// --------------------------------------------------
// UPDATE ORDER STATUS
// --------------------------------------------------

function handleStatusUpdate(orderId) {
  const order = getOrderById(orderId);

  if (!order) return;

  let nextStatus = "";

  if (order.status === "Pending") {
    nextStatus = window.prompt(
      "Enter the new status: Processing or Completed",
      "Processing"
    );
  } else if (order.status === "Processing") {
    nextStatus = window.prompt(
      "Enter the new status: Completed",
      "Completed"
    );
  } else {
    showNotification(
      "This order cannot be updated.",
      "warning"
    );

    return;
  }

  // User cancelled the prompt.
  if (nextStatus === null || !nextStatus.trim()) {
    return;
  }

  const normalizedStatus = nextStatus
    .trim()
    .toLowerCase();

  const statusMap = {
    pending: "Pending",
    processing: "Processing",
    completed: "Completed"
  };

  const response = updateOrderStatus(
    orderId,
    statusMap[normalizedStatus] || nextStatus.trim()
  );

  if (!response.success) {
    showNotification(
      response.errors.join(" "),
      "error"
    );

    return;
  }

  renderOrdersPage();

  showNotification(
    "Order status updated successfully.",
    "success"
  );

  notifyDataChanged();
}

// --------------------------------------------------
// CANCEL ORDER
// --------------------------------------------------

function handleCancellation(orderId) {
  const order = getOrderById(orderId);

  if (!order) return;

  const confirmed = window.confirm(
    `Cancel ${order.orderNumber}? The ordered quantities will be restored to inventory.`
  );

  if (!confirmed) return;

  const response = cancelOrder(orderId);

  if (!response.success) {
    showNotification(
      response.errors.join(" "),
      "error"
    );

    return;
  }

  renderOrdersPage();

  showNotification(
    "Order cancelled and stock restored successfully.",
    "success"
  );

  notifyDataChanged();
}

// --------------------------------------------------
// CLICK EVENT HANDLER
// --------------------------------------------------

function handleClick(event) {
  const target = event.target;

  if (!(target instanceof Element)) return;

  // Create order button.
  if (target.closest("#create-order-button")) {
    openCreateOrderModal();
    return;
  }

  // Add another product row.
  if (target.closest("#add-order-item")) {
    addOrderItemRow();
    return;
  }

  const actionElement = target.closest("[data-action]");

  if (!actionElement) return;

  const { action, id } = actionElement.dataset;

  // Close modal.
  if (action === "close-modal") {
    if (
      target.classList.contains("orders-modal-backdrop") ||
      target.closest(".modal-close") ||
      target.closest(".modal-actions")
    ) {
      closeModal();
    }

    return;
  }

  // Remove an order item row.
  if (action === "remove-item") {
    actionElement
      .closest(".order-item-row")
      ?.remove();

    return;
  }

  // Show order details.
  if (action === "details") {
    openOrderDetails(id);
    return;
  }

  // Update order status.
  if (action === "status") {
    handleStatusUpdate(id);
    return;
  }

  // Cancel order.
  if (action === "cancel") {
    handleCancellation(id);
  }
}

// --------------------------------------------------
// SEARCH HANDLER
// --------------------------------------------------

function handleInput(event) {
  if (event.target.id !== "orders-search") return;

  searchTerm = event.target.value;

  const cursorPosition = event.target.selectionStart;

  renderOrdersPage();

  const searchInput = document.getElementById(
    "orders-search"
  );

  if (searchInput) {
    searchInput.focus();

    searchInput.setSelectionRange(
      cursorPosition,
      cursorPosition
    );
  }
}

// --------------------------------------------------
// STATUS FILTER HANDLER
// --------------------------------------------------

function handleChange(event) {
  if (event.target.id !== "orders-status-filter") return;

  statusFilter = event.target.value;

  renderOrdersPage();
}

// --------------------------------------------------
// FORM SUBMISSION HANDLER
// --------------------------------------------------

function handleSubmit(event) {
  if (event.target.id !== "create-order-form") return;

  handleCreateOrder(event);
}

// --------------------------------------------------
// KEYBOARD HANDLER
// --------------------------------------------------

function handleKeydown(event) {
  if (
    event.key === "Escape" &&
    modalContainer?.innerHTML
  ) {
    closeModal();
  }
}

// --------------------------------------------------
// REFRESH ORDERS PAGE
// --------------------------------------------------

export function refreshOrdersPage() {
  renderOrdersPage();
}

// --------------------------------------------------
// INITIALIZE ORDERS MODULE
// --------------------------------------------------

export function initializeOrdersModule() {
  if (!container || initialized) return;

  initialized = true;

  // Orders page events.
  container.addEventListener("click", handleClick);
  container.addEventListener("input", handleInput);
  container.addEventListener("change", handleChange);

  // Modal events must be registered separately because
  // #modal-container is outside #orders-content.
  if (modalContainer) {
    modalContainer.addEventListener("click", handleClick);
    modalContainer.addEventListener("submit", handleSubmit);
  }

  // Keyboard handling.
  document.addEventListener("keydown", handleKeydown);

  // Initial render.
  renderOrdersPage();

  console.info("Orders module initialized successfully.");
}
