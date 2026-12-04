
/* ============================================
   STOCKFLOW - INVENTORY MODULE
   STEP 09: INVENTORY MANAGEMENT
============================================ */

import {
    getInventoryProducts,
    getStockMovements,
    getInventorySummary,
    adjustStock,
    updateStockThreshold
} from "../services/inventory-service.js";

import {
    formatDateTime,
    escapeHTML,
    showNotification,
    handleError
} from "../utils/helpers.js";


/* --------------------------------------------
   1. DOM ELEMENTS AND STATE
-------------------------------------------- */

const inventoryContainer = document.getElementById("inventory-content");
const modalContainer = document.getElementById("modal-container");

const state = {
    search: "",
    filter: "all",
    initialized: false
};


/* --------------------------------------------
   2. INITIALIZE INVENTORY MODULE
-------------------------------------------- */

export function initializeInventoryModule() {
    if (state.initialized) {
        renderInventoryPage();
        return true;
    }

    if (!inventoryContainer || !modalContainer) {
        console.error(
            "StockFlow: Inventory containers were not found."
        );

        return false;
    }

    initializeInventoryEvents();

    state.initialized = true;

    renderInventoryPage();

    console.log("StockFlow: Inventory module initialized.");

    return true;
}


/* --------------------------------------------
   3. REFRESH INVENTORY PAGE
-------------------------------------------- */

export function refreshInventoryPage() {
    if (state.initialized) {
        renderInventoryPage();
    }
}


/* --------------------------------------------
   4. RENDER INVENTORY PAGE
-------------------------------------------- */

function renderInventoryPage() {
    const products = getFilteredProducts();
    const summary = getInventorySummary();

    inventoryContainer.innerHTML = `
        <section class="inventory-page">

            <div class="inventory-summary-grid">

                <article class="inventory-summary-card">
                    <span>Total Products</span>
                    <strong>${summary.totalProducts}</strong>
                    <small>Products being tracked</small>
                </article>

                <article class="inventory-summary-card">
                    <span>Total Stock Units</span>
                    <strong>${summary.totalUnits}</strong>
                    <small>Units currently available</small>
                </article>

                <article class="inventory-summary-card inventory-warning-card">
                    <span>Low Stock</span>
                    <strong>${summary.lowStockCount}</strong>
                    <small>Products at or below threshold</small>
                </article>

                <article class="inventory-summary-card inventory-danger-card">
                    <span>Out of Stock</span>
                    <strong>${summary.outOfStockCount}</strong>
                    <small>Products with zero stock</small>
                </article>

            </div>


            <div class="inventory-section">

                <div class="inventory-section-header">
                    <div>
                        <h2>Stock Overview</h2>
                        <p>Monitor and adjust product quantities.</p>
                    </div>
                </div>


                <div class="inventory-toolbar">

                    <div class="inventory-search">
                        <label class="sr-only" for="inventory-search">
                            Search inventory
                        </label>

                        <input
                            id="inventory-search"
                            class="form-input"
                            type="search"
                            placeholder="Search product name or SKU..."
                            value="${escapeHTML(state.search)}"
                        >
                    </div>


                    <div class="inventory-filter">
                        <label class="sr-only" for="inventory-filter">
                            Filter inventory
                        </label>

                        <select
                            id="inventory-filter"
                            class="form-input"
                        >
                            <option value="all" ${state.filter === "all" ? "selected" : ""}>
                                All products
                            </option>

                            <option value="in-stock" ${state.filter === "in-stock" ? "selected" : ""}>
                                In stock
                            </option>

                            <option value="low-stock" ${state.filter === "low-stock" ? "selected" : ""}>
                                Low stock
                            </option>

                            <option value="out-of-stock" ${state.filter === "out-of-stock" ? "selected" : ""}>
                                Out of stock
                            </option>
                        </select>
                    </div>

                </div>


                <div class="inventory-table-wrapper">

                    ${products.length
                        ? renderInventoryTable(products)
                        : renderInventoryEmptyState()
                    }

                </div>

            </div>


            <div class="inventory-section">

                <div class="inventory-section-header">
                    <div>
                        <h2>Adjustment History</h2>
                        <p>Recent manual stock increases and decreases.</p>
                    </div>
                </div>

                <div class="inventory-history-wrapper">
                    ${renderMovementHistory()}
                </div>

            </div>

        </section>
    `;
}


/* --------------------------------------------
   5. FILTER PRODUCTS
-------------------------------------------- */

function getFilteredProducts() {
    const products = getInventoryProducts();

    const search = state.search.trim().toLowerCase();

    return products.filter((product) => {
        const matchesSearch =
            !search ||
            String(product.name).toLowerCase().includes(search) ||
            String(product.sku).toLowerCase().includes(search);

        const stock = Number(product.stock);
        const threshold = Number(product.lowStockThreshold);

        let matchesFilter = true;

        if (state.filter === "in-stock") {
            matchesFilter = stock > threshold;
        }

        if (state.filter === "low-stock") {
            matchesFilter = stock > 0 && stock <= threshold;
        }

        if (state.filter === "out-of-stock") {
            matchesFilter = stock === 0;
        }

        return matchesSearch && matchesFilter;
    });
}


/* --------------------------------------------
   6. RENDER INVENTORY TABLE
-------------------------------------------- */

function renderInventoryTable(products) {
    return `
        <table class="data-table inventory-table">

            <thead>
                <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Current Stock</th>
                    <th>Threshold</th>
                    <th>Stock Status</th>
                    <th>Last Updated</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>
                ${products.map((product) => `
                    <tr>

                        <td>
                            <div class="inventory-product-name">
                                <strong>${escapeHTML(product.name)}</strong>
                                <small>${escapeHTML(product.id)}</small>
                            </div>
                        </td>

                        <td>${escapeHTML(product.sku)}</td>

                        <td>
                            <strong class="inventory-stock-number">
                                ${Number(product.stock)}
                            </strong>
                        </td>

                        <td>${Number(product.lowStockThreshold)}</td>

                        <td>${renderInventoryStatus(product)}</td>

                        <td>
                            ${product.updatedAt
                                ? escapeHTML(formatDateTime(product.updatedAt))
                                : "—"
                            }
                        </td>

                        <td>
                            <div class="inventory-actions">

                                <button
                                    type="button"
                                    class="btn btn-primary btn-sm"
                                    data-inventory-action="adjust"
                                    data-product-id="${escapeHTML(product.id)}"
                                >
                                    Adjust Stock
                                </button>

                                <button
                                    type="button"
                                    class="btn btn-secondary btn-sm"
                                    data-inventory-action="threshold"
                                    data-product-id="${escapeHTML(product.id)}"
                                >
                                    Threshold
                                </button>

                            </div>
                        </td>

                    </tr>
                `).join("")}
            </tbody>

        </table>
    `;
}


/* --------------------------------------------
   7. RENDER STOCK STATUS
-------------------------------------------- */

function renderInventoryStatus(product) {
    const stock = Number(product.stock);
    const threshold = Number(product.lowStockThreshold);

    if (stock === 0) {
        return `
            <span class="status-badge status-cancelled">
                Out of stock
            </span>
        `;
    }

    if (stock <= threshold) {
        return `
            <span class="status-badge status-pending">
                Low stock
            </span>
        `;
    }

    return `
        <span class="status-badge status-completed">
            In stock
        </span>
    `;
}


/* --------------------------------------------
   8. RENDER EMPTY STATE
-------------------------------------------- */

function renderInventoryEmptyState() {
    return `
        <div class="inventory-empty-state">
            <h3>No inventory products found</h3>
            <p>
                Try changing the search term or stock filter.
            </p>
        </div>
    `;
}


/* --------------------------------------------
   9. RENDER MOVEMENT HISTORY
-------------------------------------------- */

function renderMovementHistory() {
    const movements = [...getStockMovements()]
        .sort((a, b) => {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

    if (movements.length === 0) {
        return `
            <div class="inventory-empty-state">
                <h3>No adjustment history yet</h3>
                <p>
                    Successful stock adjustments will appear here.
                </p>
            </div>
        `;
    }

    return `
        <table class="data-table inventory-history-table">

            <thead>
                <tr>
                    <th>Date</th>
                    <th>Product</th>
                    <th>Adjustment</th>
                    <th>Quantity</th>
                    <th>Previous Stock</th>
                    <th>New Stock</th>
                    <th>Reason</th>
                </tr>
            </thead>

            <tbody>
                ${movements.map((movement) => `
                    <tr>

                        <td>
                            ${escapeHTML(formatDateTime(movement.createdAt))}
                        </td>

                        <td>
                            ${escapeHTML(movement.productName)}
                        </td>

                        <td>
                            <span class="movement-type movement-${escapeHTML(movement.type)}">
                                ${movement.type === "increase"
                                    ? "Increase"
                                    : movement.type === "decrease"
                                        ? "Decrease"
                                        : escapeHTML(movement.type)
                                }
                            </span>
                        </td>

                        <td>${Number(movement.quantity)}</td>

                        <td>${Number(movement.previousStock)}</td>

                        <td>
                            <strong>${Number(movement.newStock)}</strong>
                        </td>

                        <td>${escapeHTML(movement.reason)}</td>

                    </tr>
                `).join("")}
            </tbody>

        </table>
    `;
}


/* --------------------------------------------
   10. OPEN ADJUSTMENT MODAL
-------------------------------------------- */

function openAdjustmentModal(productId) {
    const product = getInventoryProducts().find(
        (item) => item.id === productId
    );

    if (!product) {
        showNotification("Product not found.", "error");
        return;
    }

    modalContainer.innerHTML = `
        <div class="inventory-modal-backdrop" data-inventory-backdrop>

            <section
                class="inventory-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="inventory-modal-title"
            >

                <div class="inventory-modal-header">
                    <div>
                        <h2 id="inventory-modal-title">
                            Adjust Stock
                        </h2>

                        <p>
                            ${escapeHTML(product.name)}
                        </p>
                    </div>

                    <button
                        type="button"
                        class="product-modal-close"
                        data-inventory-close
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>


                <div class="inventory-current-stock">
                    <span>Current available stock</span>
                    <strong>${Number(product.stock)}</strong>
                </div>


                <form id="inventory-adjustment-form"
                    data-product-id="${escapeHTML(product.id)}"
                    novalidate
                >

                    <div
                        id="inventory-form-errors"
                        class="product-form-errors"
                        role="alert"
                        hidden
                    ></div>


                    <div class="form-group">
                        <label for="adjustment-type">
                            Adjustment Type *
                        </label>

                        <select
                            id="adjustment-type"
                            name="type"
                            class="form-input"
                            required
                        >
                            <option value="increase">
                                Increase Stock
                            </option>

                            <option value="decrease">
                                Decrease Stock
                            </option>
                        </select>
                    </div>


                    <div class="form-group">
                        <label for="adjustment-quantity">
                            Quantity *
                        </label>

                        <input
                            id="adjustment-quantity"
                            name="quantity"
                            class="form-input"
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter whole quantity"
                            required
                        >
                    </div>


                    <div class="form-group">
                        <label for="adjustment-reason">
                            Reason *
                        </label>

                        <textarea
                            id="adjustment-reason"
                            name="reason"
                            class="form-input"
                            rows="3"
                            maxlength="250"
                            placeholder="e.g. New stock received"
                            required
                        ></textarea>
                    </div>


                    <div class="product-modal-actions">

                        <button
                            type="button"
                            class="btn btn-secondary"
                            data-inventory-close
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            class="btn btn-primary"
                        >
                            Save Adjustment
                        </button>

                    </div>

                </form>

            </section>

        </div>
    `;

    modalContainer
        .querySelector("#adjustment-type")
        ?.focus();
}


/* --------------------------------------------
   11. OPEN THRESHOLD MODAL
-------------------------------------------- */

function openThresholdModal(productId) {
    const product = getInventoryProducts().find(
        (item) => item.id === productId
    );

    if (!product) {
        showNotification("Product not found.", "error");
        return;
    }

    modalContainer.innerHTML = `
        <div class="inventory-modal-backdrop" data-inventory-backdrop>

            <section
                class="inventory-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="threshold-modal-title"
            >

                <div class="inventory-modal-header">
                    <div>
                        <h2 id="threshold-modal-title">
                            Update Low-stock Threshold
                        </h2>

                        <p>${escapeHTML(product.name)}</p>
                    </div>

                    <button
                        type="button"
                        class="product-modal-close"
                        data-inventory-close
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>


                <form
                    id="inventory-threshold-form"
                    data-product-id="${escapeHTML(product.id)}"
                    novalidate
                >

                    <div
                        id="inventory-form-errors"
                        class="product-form-errors"
                        role="alert"
                        hidden
                    ></div>


                    <div class="inventory-current-stock">
                        <span>Current stock</span>
                        <strong>${Number(product.stock)}</strong>
                    </div>


                    <div class="form-group">
                        <label for="new-stock-threshold">
                            Low-stock Threshold *
                        </label>

                        <input
                            id="new-stock-threshold"
                            name="threshold"
                            class="form-input"
                            type="number"
                            min="0"
                            step="1"
                            value="${Number(product.lowStockThreshold)}"
                            required
                        >

                        <small>
                            A product is considered low-stock when its
                            quantity is greater than zero and at or below
                            this threshold.
                        </small>
                    </div>


                    <div class="product-modal-actions">

                        <button
                            type="button"
                            class="btn btn-secondary"
                            data-inventory-close
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            class="btn btn-primary"
                        >
                            Save Threshold
                        </button>

                    </div>

                </form>

            </section>

        </div>
    `;

    modalContainer
        .querySelector("#new-stock-threshold")
        ?.focus();
}


/* --------------------------------------------
   12. CLOSE MODAL
-------------------------------------------- */

function closeInventoryModal() {
    modalContainer.innerHTML = "";
}


/* --------------------------------------------
   13. DISPLAY FORM ERRORS
-------------------------------------------- */

function displayInventoryErrors(errors) {
    const errorContainer = modalContainer.querySelector(
        "#inventory-form-errors"
    );

    if (!errorContainer) {
        return;
    }

    errorContainer.innerHTML = `
        <strong>Please correct the following:</strong>

        <ul>
            ${errors.map((error) => `
                <li>${escapeHTML(error)}</li>
            `).join("")}
        </ul>
    `;

    errorContainer.hidden = false;
}


/* --------------------------------------------
   14. HANDLE ADJUSTMENT FORM
-------------------------------------------- */

function handleAdjustmentSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const result = adjustStock({
        productId: form.dataset.productId,
        type: formData.get("type"),
        quantity: formData.get("quantity"),
        reason: formData.get("reason")
    });

    if (!result.success) {
        displayInventoryErrors(result.errors);
        return;
    }

    closeInventoryModal();

    renderInventoryPage();

    showNotification(
        `Stock ${result.movement.type}d successfully. New stock: ${result.product.stock}.`,
        "success"
    );
}


/* --------------------------------------------
   15. HANDLE THRESHOLD FORM
-------------------------------------------- */

function handleThresholdSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
        const result = updateStockThreshold(
            form.dataset.productId,
            formData.get("threshold")
        );

        if (!result.success) {
            displayInventoryErrors(result.errors);
            return;
        }

        closeInventoryModal();

        renderInventoryPage();

        showNotification(
            "Low-stock threshold updated successfully.",
            "success"
        );

    } catch (error) {
        handleError(
            error,
            "Unable to update the threshold."
        );
    }
}


/* --------------------------------------------
   16. INITIALIZE EVENT LISTENERS
-------------------------------------------- */

function initializeInventoryEvents() {

    // Inventory search and filter.
    inventoryContainer.addEventListener("input", (event) => {
        if (event.target.id === "inventory-search") {
            state.search = event.target.value;
            renderInventoryPage();

            const searchInput = inventoryContainer.querySelector(
                "#inventory-search"
            );

            if (searchInput) {
                searchInput.focus();
                searchInput.setSelectionRange(
                    state.search.length,
                    state.search.length
                );
            }
        }
    });


    inventoryContainer.addEventListener("change", (event) => {
        if (event.target.id === "inventory-filter") {
            state.filter = event.target.value;
            renderInventoryPage();
        }
    });


    // Open adjustment or threshold modal.
    inventoryContainer.addEventListener("click", (event) => {
        const button = event.target.closest(
            "[data-inventory-action]"
        );

        if (!button) {
            return;
        }

        const productId = button.dataset.productId;
        const action = button.dataset.inventoryAction;

        if (action === "adjust") {
            openAdjustmentModal(productId);
        }

        if (action === "threshold") {
            openThresholdModal(productId);
        }
    });


    // Handle adjustment submission.
    modalContainer.addEventListener("submit", (event) => {
        if (event.target.id === "inventory-adjustment-form") {
            handleAdjustmentSubmit(event);
        }

        if (event.target.id === "inventory-threshold-form") {
            handleThresholdSubmit(event);
        }
    });


    // Close modal.
    modalContainer.addEventListener("click", (event) => {
        if (event.target.closest("[data-inventory-close]")) {
            closeInventoryModal();
            return;
        }

        if (event.target.matches("[data-inventory-backdrop]")) {
            closeInventoryModal();
        }
    });


    // Escape closes inventory modal.
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            modalContainer.innerHTML.trim() !== ""
        ) {
            closeInventoryModal();
        }
    });
}
