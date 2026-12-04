
/* ============================================
   STOCKFLOW - SMART LOW-STOCK ALERTS
   STEP 14: SMART LOW-STOCK ALERTS
============================================ */

import { getCollection } from "../services/storage.js";
import { escapeHTML } from "../utils/helpers.js";

const PRODUCTS_STORAGE_KEY = "stockflow_products";

const NOTIFICATION_BUTTON_ID = "notification-button";

let initialized = false;
let notificationButton = null;
let alertWrapper = null;
let alertPanel = null;
let alertBadge = null;

/* --------------------------------------------
   1. GET PRODUCTS
-------------------------------------------- */

function getProducts() {
    const products = getCollection(PRODUCTS_STORAGE_KEY);

    return Array.isArray(products) ? products : [];
}

/* --------------------------------------------
   2. DETECT LOW-STOCK PRODUCTS
-------------------------------------------- */

export function getLowStockProducts(products = getProducts()) {
    return products
        .filter((product) => {
            const stock = Number(product.stock);
            const threshold = Number(product.lowStockThreshold);

            return (
                Number.isFinite(stock) &&
                Number.isFinite(threshold) &&
                stock > 0 &&
                threshold >= 0 &&
                stock <= threshold
            );
        })
        .sort((a, b) => {
            return Number(a.stock) - Number(b.stock);
        });
}

/* --------------------------------------------
   3. DETECT OUT-OF-STOCK PRODUCTS
-------------------------------------------- */

export function getOutOfStockProducts(products = getProducts()) {
    return products
        .filter((product) => {
            return Number(product.stock) === 0;
        })
        .sort((a, b) => {
            return String(a.name).localeCompare(String(b.name));
        });
}

/* --------------------------------------------
   4. GET ALL STOCK ALERTS
-------------------------------------------- */

export function getStockAlerts(products = getProducts()) {
    const lowStockProducts = getLowStockProducts(products);

    const outOfStockProducts = getOutOfStockProducts(products);

    return {
        lowStockProducts,
        outOfStockProducts,

        lowStockCount: lowStockProducts.length,

        outOfStockCount: outOfStockProducts.length,

        totalAlerts:
            lowStockProducts.length + outOfStockProducts.length
    };
}

/* --------------------------------------------
   5. BUILD ALERT ITEM
-------------------------------------------- */

function createAlertItem(product, type) {
    const productName = escapeHTML(product.name || "Unnamed product");

    const sku = escapeHTML(product.sku || "No SKU");

    const stock = Number(product.stock);

    const threshold = Number(product.lowStockThreshold);

    const isOutOfStock = type === "out";

    const statusLabel = isOutOfStock
        ? "Out of stock"
        : "Low stock";

    const description = isOutOfStock
        ? "This product is currently unavailable."
        : `Only ${stock} unit${stock === 1 ? "" : "s"} remaining. Threshold: ${threshold}.`;

    return `
        <div class="stock-alert-item ${isOutOfStock ? "stock-alert-out" : "stock-alert-low"}">
            <div class="stock-alert-icon" aria-hidden="true">
                ${isOutOfStock ? "!" : "↓"}
            </div>

            <div class="stock-alert-details">
                <div class="stock-alert-heading">
                    <strong>${productName}</strong>

                    <span class="stock-alert-status ${isOutOfStock ? "status-out" : "status-low"}">
                        ${statusLabel}
                    </span>
                </div>

                <p>${description}</p>

                <small>SKU: ${sku}</small>
            </div>
        </div>
    `;
}

/* --------------------------------------------
   6. BUILD ALERT PANEL CONTENT
-------------------------------------------- */

function renderAlertPanel() {
    if (!alertPanel) return;

    const alerts = getStockAlerts();

    const {
        lowStockProducts,
        outOfStockProducts,
        totalAlerts
    } = alerts;

    if (totalAlerts === 0) {
        alertPanel.innerHTML = `
            <div class="stock-alert-panel-header">
                <div>
                    <h3>Stock Alerts</h3>
                    <p>Inventory monitoring</p>
                </div>

                <button
                    type="button"
                    class="stock-alert-close"
                    data-alert-close
                    aria-label="Close stock alerts"
                >
                    &times;
                </button>
            </div>

            <div class="stock-alert-empty">
                <div class="stock-alert-empty-icon" aria-hidden="true">
                    ✓
                </div>

                <h4>All caught up!</h4>

                <p>
                    There are currently no low-stock or
                    out-of-stock products.
                </p>
            </div>

            <div class="stock-alert-footer">
                <button
                    type="button"
                    class="stock-alert-view-button"
                    data-alert-view-inventory
                >
                    View Inventory
                </button>
            </div>
        `;

        return;
    }

    const outOfStockHTML = outOfStockProducts
        .map((product) => createAlertItem(product, "out"))
        .join("");

    const lowStockHTML = lowStockProducts
        .map((product) => createAlertItem(product, "low"))
        .join("");

    alertPanel.innerHTML = `
        <div class="stock-alert-panel-header">
            <div>
                <h3>Stock Alerts</h3>

                <p>
                    ${totalAlerts} product${totalAlerts === 1 ? "" : "s"} need attention
                </p>
            </div>

            <button
                type="button"
                class="stock-alert-close"
                data-alert-close
                aria-label="Close stock alerts"
            >
                &times;
            </button>
        </div>

        <div class="stock-alert-summary">
            <div class="stock-alert-summary-card out-summary">
                <strong>${outOfStockProducts.length}</strong>
                <span>Out of stock</span>
            </div>

            <div class="stock-alert-summary-card low-summary">
                <strong>${lowStockProducts.length}</strong>
                <span>Low stock</span>
            </div>
        </div>

        <div class="stock-alert-list">

            ${
                outOfStockProducts.length
                    ? `
                        <section class="stock-alert-section">
                            <h4>Out of Stock</h4>
                            ${outOfStockHTML}
                        </section>
                    `
                    : ""
            }

            ${
                lowStockProducts.length
                    ? `
                        <section class="stock-alert-section">
                            <h4>Low Stock</h4>
                            ${lowStockHTML}
                        </section>
                    `
                    : ""
            }

        </div>

        <div class="stock-alert-footer">
            <button
                type="button"
                class="stock-alert-view-button"
                data-alert-view-inventory
            >
                View Inventory
            </button>
        </div>
    `;
}

/* --------------------------------------------
   7. UPDATE NOTIFICATION BADGE
-------------------------------------------- */

function updateAlertBadge() {
    if (!notificationButton || !alertBadge) return;

    const alerts = getStockAlerts();

    const count = alerts.totalAlerts;

    alertBadge.textContent = count > 99
        ? "99+"
        : String(count);

    alertBadge.hidden = count === 0;

    notificationButton.setAttribute(
        "aria-label",
        count > 0
            ? `${count} stock alerts. Open notifications.`
            : "No stock alerts. Open notifications."
    );

    notificationButton.setAttribute(
        "aria-expanded",
        String(alertPanel?.classList.contains("is-visible") || false)
    );
}

/* --------------------------------------------
   8. OPEN ALERT PANEL
-------------------------------------------- */

function openAlertPanel() {
    if (!alertPanel) return;

    renderAlertPanel();

    alertPanel.classList.add("is-visible");

    alertPanel.setAttribute("aria-hidden", "false");

    notificationButton?.setAttribute("aria-expanded", "true");
}

/* --------------------------------------------
   9. CLOSE ALERT PANEL
-------------------------------------------- */

function closeAlertPanel() {
    if (!alertPanel) return;

    alertPanel.classList.remove("is-visible");

    alertPanel.setAttribute("aria-hidden", "true");

    notificationButton?.setAttribute("aria-expanded", "false");
}

/* --------------------------------------------
   10. TOGGLE ALERT PANEL
-------------------------------------------- */

function toggleAlertPanel() {
    if (!alertPanel) return;

    if (alertPanel.classList.contains("is-visible")) {
        closeAlertPanel();
    } else {
        openAlertPanel();
    }
}

/* --------------------------------------------
   11. REFRESH ALERTS
-------------------------------------------- */

export function refreshStockAlerts() {
    updateAlertBadge();

    if (alertPanel?.classList.contains("is-visible")) {
        renderAlertPanel();
    }

    return getStockAlerts();
}

/* --------------------------------------------
   12. ALERT PANEL CLICK HANDLING
-------------------------------------------- */

function handleAlertPanelClick(event) {
    const closeButton = event.target.closest("[data-alert-close]");

    if (closeButton) {
        closeAlertPanel();
        return;
    }

    const inventoryButton = event.target.closest(
        "[data-alert-view-inventory]"
    );

    if (inventoryButton) {
        closeAlertPanel();

        window.location.hash = "inventory";
    }
}

/* --------------------------------------------
   13. OUTSIDE CLICK HANDLING
-------------------------------------------- */

function handleDocumentClick(event) {
    if (!alertWrapper) return;

    if (!alertWrapper.contains(event.target)) {
        closeAlertPanel();
    }
}

/* --------------------------------------------
   14. KEYBOARD HANDLING
-------------------------------------------- */

function handleKeyboard(event) {
    if (event.key === "Escape") {
        closeAlertPanel();
    }
}

/* --------------------------------------------
   15. INITIALIZE ALERT CENTER
-------------------------------------------- */

function createAlertCenter() {
    notificationButton = document.getElementById(
        NOTIFICATION_BUTTON_ID
    );

    if (!notificationButton) {
        console.warn(
            "StockFlow: #notification-button was not found."
        );

        return false;
    }

    // Create a wrapper around the existing notification button.
    alertWrapper = document.createElement("div");

    alertWrapper.className = "stock-alert-wrapper";

    notificationButton.parentNode.insertBefore(
        alertWrapper,
        notificationButton
    );

    alertWrapper.appendChild(notificationButton);

    // Create the count badge.
    alertBadge = document.createElement("span");

    alertBadge.className = "stock-alert-badge";

    alertBadge.setAttribute("aria-live", "polite");

    alertBadge.setAttribute("aria-atomic", "true");

    alertBadge.hidden = true;

    notificationButton.appendChild(alertBadge);

    // Create the alert panel.
    alertPanel = document.createElement("div");

    alertPanel.className = "stock-alert-panel";

    alertPanel.setAttribute("aria-hidden", "true");

    alertPanel.setAttribute("role", "region");

    alertPanel.setAttribute(
        "aria-label",
        "Stock alerts"
    );

    alertWrapper.appendChild(alertPanel);

    notificationButton.setAttribute(
        "aria-haspopup",
        "true"
    );

    notificationButton.setAttribute(
        "aria-expanded",
        "false"
    );

    return true;
}

/* --------------------------------------------
   16. INITIALIZE ALERT MODULE
-------------------------------------------- */

export function initializeAlertsModule() {
    if (initialized) return true;

    const created = createAlertCenter();

    if (!created) return false;

    notificationButton.addEventListener(
        "click",
        toggleAlertPanel
    );

    alertPanel.addEventListener(
        "click",
        handleAlertPanelClick
    );

    document.addEventListener(
        "click",
        handleDocumentClick
    );

    document.addEventListener(
        "keydown",
        handleKeyboard
    );

    // Listen for changes made by StockFlow modules.
    window.addEventListener(
        "stockflow:data-changed",
        refreshStockAlerts
    );

    // Listen for changes made in another browser tab.
    window.addEventListener(
        "storage",
        (event) => {
            if (
                event.key === PRODUCTS_STORAGE_KEY ||
                event.key === null
            ) {
                refreshStockAlerts();
            }
        }
    );

    initialized = true;

    refreshStockAlerts();

    console.info(
        "StockFlow smart stock alerts initialized."
    );

    return true;
}
