import {
    getCollection,
    saveCollection,
    STORAGE_KEYS
} from "./storage.js";

import {
    generateId,
    getCurrentTimestamp
} from "../utils/helpers.js";

import { logActivity, ACTIVITY_TYPES } from "./activity-service.js";


/* --------------------------------------------
   1. GET INVENTORY PRODUCTS
-------------------------------------------- */

export function getInventoryProducts() {
    return getCollection(STORAGE_KEYS.PRODUCTS);
}


/* --------------------------------------------
   2. GET STOCK MOVEMENT HISTORY
-------------------------------------------- */

export function getStockMovements() {
    return getCollection(STORAGE_KEYS.STOCK_MOVEMENTS);
}


/* --------------------------------------------
   3. GET MOVEMENTS FOR A PRODUCT
-------------------------------------------- */

export function getProductStockMovements(productId) {
    return getStockMovements()
        .filter((movement) => movement.productId === productId)
        .sort((a, b) => {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
}


/* --------------------------------------------
   4. GET INVENTORY SUMMARY
-------------------------------------------- */

export function getInventorySummary() {
    const products = getInventoryProducts();

    const totalProducts = products.length;

    const totalUnits = products.reduce((total, product) => {
        return total + Number(product.stock || 0);
    }, 0);

    const lowStockProducts = products.filter((product) => {
        const stock = Number(product.stock);
        const threshold = Number(product.lowStockThreshold);

        return stock > 0 && stock <= threshold;
    });

    const outOfStockProducts = products.filter((product) => {
        return Number(product.stock) === 0;
    });

    return {
        totalProducts,
        totalUnits,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        lowStockProducts,
        outOfStockProducts
    };
}


/* --------------------------------------------
   5. VALIDATE ADJUSTMENT
-------------------------------------------- */

function validateAdjustment(type, quantity, reason) {
    const errors = [];

    if (!["increase", "decrease"].includes(type)) {
        errors.push("Select a valid adjustment type.");
    }

    if (
        quantity === "" ||
        quantity === null ||
        quantity === undefined
    ) {
        errors.push("Adjustment quantity is required.");
    } else {
        const numericQuantity = Number(quantity);

        if (!Number.isFinite(numericQuantity)) {
            errors.push("Quantity must be a valid number.");
        } else if (!Number.isInteger(numericQuantity)) {
            errors.push("Quantity must be a whole number.");
        } else if (numericQuantity <= 0) {
            errors.push("Quantity must be greater than zero.");
        }
    }

    if (!String(reason ?? "").trim()) {
        errors.push("Please provide a reason for the adjustment.");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}


/* --------------------------------------------
   6. ADJUST STOCK
-------------------------------------------- */

export function adjustStock({
    productId,
    type,
    quantity,
    reason
}) {
    const validation = validateAdjustment(
        type,
        quantity,
        reason
    );

    if (!validation.isValid) {
        return {
            success: false,
            errors: validation.errors
        };
    }

    const products = getInventoryProducts();

    const productIndex = products.findIndex(
        (product) => product.id === productId
    );

    if (productIndex === -1) {
        return {
            success: false,
            errors: ["Product not found."]
        };
    }

    const product = products[productIndex];

    const adjustmentQuantity = Number(quantity);
    const previousStock = Number(product.stock);

    if (
        !Number.isInteger(previousStock) ||
        previousStock < 0
    ) {
        return {
            success: false,
            errors: ["The current product stock is invalid."]
        };
    }

    let newStock;

    if (type === "increase") {
        newStock = previousStock + adjustmentQuantity;
    } else {
        newStock = previousStock - adjustmentQuantity;
    }

    if (newStock < 0) {
        return {
            success: false,
            errors: [
                `Insufficient stock. Available quantity: ${previousStock}.`
            ]
        };
    }

    if (!Number.isSafeInteger(newStock)) {
        return {
            success: false,
            errors: ["The resulting stock quantity is too large."]
        };
    }

    const timestamp = getCurrentTimestamp();

    const updatedProduct = {
        ...product,
        stock: newStock,
        updatedAt: timestamp
    };

    const movement = {
        id: generateId("MOV"),
        productId: product.id,
        productName: product.name,
        type,
        quantity: adjustmentQuantity,
        previousStock,
        newStock,
        reason: String(reason).trim(),
        referenceId: null,
        createdAt: timestamp
    };

    const updatedProducts = [...products];

    updatedProducts[productIndex] = updatedProduct;

    const movements = getStockMovements();

    // Save the product quantity first.
    saveCollection(
        STORAGE_KEYS.PRODUCTS,
        updatedProducts
    );

    try {
        // Save the corresponding movement record.
        saveCollection(
            STORAGE_KEYS.STOCK_MOVEMENTS,
            [...movements, movement]
        );
    } catch (error) {
        // Attempt to roll back the product update if history saving fails.
        try {
            saveCollection(
                STORAGE_KEYS.PRODUCTS,
                products
            );
        } catch (rollbackError) {
            console.error(
                "Inventory rollback failed:",
                rollbackError
            );
        }

        throw error;
    }

    logActivity({
        type: ACTIVITY_TYPES.INVENTORY_ADJUSTED,
        description: `${type === "increase" ? "Increased" : "Decreased"} stock for ${updatedProduct.name} by ${adjustmentQuantity}`,
        entityType: "product",
        entityId: updatedProduct.id,
        details: {
            adjustmentType: type,
            quantity: adjustmentQuantity,
            previousStock,
            newStock,
            reason: String(reason).trim(),
            movementId: movement.id
        },
        createdAt: timestamp
    });

    return {
        success: true,
        product: updatedProduct,
        movement
    };
}


/* --------------------------------------------
   7. UPDATE LOW-STOCK THRESHOLD
-------------------------------------------- */

export function updateStockThreshold(productId, threshold) {
    if (
        threshold === "" ||
        threshold === null ||
        threshold === undefined
    ) {
        return {
            success: false,
            errors: ["Low-stock threshold is required."]
        };
    }

    const numericThreshold = Number(threshold);

    if (
        !Number.isSafeInteger(numericThreshold) ||
        numericThreshold < 0
    ) {
        return {
            success: false,
            errors: [
                "Threshold must be a non-negative whole number."
            ]
        };
    }

    const products = getInventoryProducts();

    const productIndex = products.findIndex(
        (product) => product.id === productId
    );

    if (productIndex === -1) {
        return {
            success: false,
            errors: ["Product not found."]
        };
    }

    const updatedProducts = [...products];

    updatedProducts[productIndex] = {
        ...updatedProducts[productIndex],
        lowStockThreshold: numericThreshold,
        updatedAt: getCurrentTimestamp()
    };

    saveCollection(
        STORAGE_KEYS.PRODUCTS,
        updatedProducts
    );

    return {
        success: true,
        product: updatedProducts[productIndex]
    };
}