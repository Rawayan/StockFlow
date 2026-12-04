/* ============================================
   STOCKFLOW - DASHBOARD MODULE
   STEP 12: DASHBOARD & BUSINESS ANALYTICS
============================================ */

import {
    getCollection,
    STORAGE_KEYS
} from "../services/storage.js";

import {
    formatCurrency,
    formatDate,
    escapeHTML
} from "../utils/helpers.js";

const elements = {
    totalProducts: document.getElementById("total-products"),
    totalOrders: document.getElementById("total-orders"),
    totalRevenue: document.getElementById("total-revenue"),
    lowStockProducts: document.getElementById("low-stock-products"),
    lowStockList: document.getElementById("dashboard-low-stock-list"),
    lowStockEmpty: document.getElementById("low-stock-empty-state"),
    recentOrders: document.getElementById("dashboard-recent-orders"),
    recentOrdersEmpty: document.getElementById("recent-orders-empty-state"),
    topProducts: document.getElementById("dashboard-top-products"),
    topProductsEmpty: document.getElementById("top-products-empty-state")
};

let initialized = false;


/* --------------------------------------------
   1. CALCULATE DASHBOARD METRICS
-------------------------------------------- */

/**
 * Pure calculation function.
 * Exported to make dashboard business logic testable.
 */

export function calculateDashboardMetrics(products = [], orders = []) {
    const safeProducts = Array.isArray(products) ? products : [];
    const safeOrders = Array.isArray(orders) ? orders : [];

    // Low-stock products: stock above zero and
    // less than or equal to the low-stock threshold.
    const lowStockProducts = safeProducts
        .filter((product) => {
            const stock = Number(product.stock);
            const threshold = Number(product.lowStockThreshold);

            return Number.isFinite(stock) &&
                Number.isFinite(threshold) &&
                stock > 0 &&
                stock <= threshold;
        })
        .sort((first, second) => {
            return Number(first.stock) - Number(second.stock);
        });

    // Revenue is calculated only from completed orders.
    const completedOrders = safeOrders.filter(
        (order) => order.status === "Completed"
    );

    const totalRevenue = completedOrders.reduce((total, order) => {
        const amount = Number(order.totalAmount);

        return total + (
            Number.isFinite(amount) ? amount : 0
        );
    }, 0);

    // Latest five orders, regardless of status.
    const recentOrders = [...safeOrders]
        .sort((first, second) => {
            return new Date(second.createdAt).getTime() -
                new Date(first.createdAt).getTime();
        })
        .slice(0, 5);

    // Product ID to product name lookup.
    const productNames = new Map(
        safeProducts.map((product) => [
            product.id,
            product.name
        ])
    );

    // Calculate units sold per product.
    const salesByProduct = new Map();

    // Cancelled orders are not counted as sales.
    safeOrders
        .filter((order) => order.status !== "Cancelled")
        .forEach((order) => {
            const items = Array.isArray(order.items)
                ? order.items
                : [];

            items.forEach((item) => {
                const quantity = Number(item.quantity);

                if (
                    !Number.isFinite(quantity) ||
                    quantity <= 0
                ) {
                    return;
                }

                const productId =
                    item.productId ||
                    item.sku ||
                    item.name ||
                    item.productName;

                // Supports both the existing seed-data schema
                // (name) and the order-service schema (productName).
                const productName =
                    item.productName ||
                    item.name ||
                    productNames.get(item.productId) ||
                    "Unknown product";

                if (!productId) return;

                const existing = salesByProduct.get(productId) || {
                    productId,
                    productName,
                    unitsSold: 0
                };

                existing.unitsSold += quantity;

                salesByProduct.set(productId, existing);
            });
        });

    const topSellingProducts = [...salesByProduct.values()]
        .sort((first, second) => {
            return second.unitsSold - first.unitsSold ||
                first.productName.localeCompare(second.productName);
        })
        .slice(0, 5);

    return {
        totalProducts: safeProducts.length,
        totalOrders: safeOrders.length,
        totalRevenue,
        lowStockProducts,
        recentOrders,
        topSellingProducts
    };
}


/* --------------------------------------------
   2. EMPTY STATE HELPER
-------------------------------------------- */

function setEmptyState(element, shouldShow) {
    if (!element) return;

    element.classList.toggle("is-visible", shouldShow);

    element.setAttribute(
        "aria-hidden",
        String(!shouldShow)
    );
}


/* --------------------------------------------
   3. RENDER STATISTICS
-------------------------------------------- */

function renderStatistics(metrics) {
    if (elements.totalProducts) {
        elements.totalProducts.textContent =
            metrics.totalProducts.toLocaleString("en-US");
    }

    if (elements.totalOrders) {
        elements.totalOrders.textContent =
            metrics.totalOrders.toLocaleString("en-US");
    }

    if (elements.totalRevenue) {
        elements.totalRevenue.textContent =
            formatCurrency(metrics.totalRevenue);
    }

    if (elements.lowStockProducts) {
        elements.lowStockProducts.textContent =
            metrics.lowStockProducts.length.toLocaleString("en-US");
    }
}


/* --------------------------------------------
   4. RENDER LOW-STOCK PRODUCTS
-------------------------------------------- */

function renderLowStockProducts(products) {
    if (!elements.lowStockList) return;

    elements.lowStockList.innerHTML = products.map((product) => `
        <tr>
            <td>
                <strong>
                    ${escapeHTML(product.name || "Unnamed product")}
                </strong>
            </td>

            <td>
                ${escapeHTML(product.sku || "—")}
            </td>

            <td>
                <span class="status-badge status-low-stock">
                    ${Number(product.stock)}
                </span>
            </td>

            <td>
                ${Number(product.lowStockThreshold)}
            </td>
        </tr>
    `).join("");

    setEmptyState(
        elements.lowStockEmpty,
        products.length === 0
    );
}


/* --------------------------------------------
   5. RENDER RECENT ORDERS
-------------------------------------------- */

function renderRecentOrders(orders) {
    if (!elements.recentOrders) return;

    elements.recentOrders.innerHTML = orders.map((order) => {
        const orderLabel = order.orderNumber || order.id || "—";

        const customerName =
            order.customer?.name || "Unknown customer";

        const amount = Number(order.totalAmount);

        const safeAmount = Number.isFinite(amount)
            ? amount
            : 0;

        const status = String(order.status || "Pending");

        const statusClass = [
            "Pending",
            "Processing",
            "Completed",
            "Cancelled"
        ].includes(status)
            ? status.toLowerCase()
            : "pending";

        return `
            <tr>
                <td>
                    <strong>${escapeHTML(orderLabel)}</strong>
                </td>

                <td>
                    ${escapeHTML(customerName)}
                </td>

                <td>
                    ${escapeHTML(formatDate(order.createdAt))}
                </td>

                <td>
                    ${formatCurrency(safeAmount)}
                </td>

                <td>
                    <span class="status-badge status-${statusClass}">
                        ${escapeHTML(status)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");

    setEmptyState(
        elements.recentOrdersEmpty,
        orders.length === 0
    );
}


/* --------------------------------------------
   6. RENDER TOP-SELLING PRODUCTS
-------------------------------------------- */

function renderTopSellingProducts(products) {
    if (!elements.topProducts) return;

    const maximumUnits = Math.max(
        1,
        ...products.map((product) => product.unitsSold)
    );

    elements.topProducts.innerHTML = products.map((product, index) => {
        const percentage = Math.max(
            4,
            Math.round(
                (product.unitsSold / maximumUnits) * 100
            )
        );

        return `
            <article class="top-product-item">

                <div class="top-product-rank">
                    ${index + 1}
                </div>

                <div class="top-product-information">

                    <div class="top-product-heading">
                        <strong>
                            ${escapeHTML(product.productName)}
                        </strong>

                        <span>
                            ${product.unitsSold.toLocaleString("en-US")} sold
                        </span>
                    </div>

                    <div
                        class="top-product-track"
                        role="img"
                        aria-label="${escapeHTML(product.productName)}: ${product.unitsSold} units sold"
                    >
                        <span
                            class="top-product-bar"
                            style="width: ${percentage}%"
                        ></span>
                    </div>

                </div>

            </article>
        `;
    }).join("");

    setEmptyState(
        elements.topProductsEmpty,
        products.length === 0
    );
}


/* --------------------------------------------
   7. REFRESH DASHBOARD
-------------------------------------------- */

export function refreshDashboardPage() {
    const products = getCollection(STORAGE_KEYS.PRODUCTS);
    const orders = getCollection(STORAGE_KEYS.ORDERS);

    const metrics = calculateDashboardMetrics(
        products,
        orders
    );

    renderStatistics(metrics);
    renderLowStockProducts(metrics.lowStockProducts);
    renderRecentOrders(metrics.recentOrders);
    renderTopSellingProducts(metrics.topSellingProducts);

    return metrics;
}


/* --------------------------------------------
   8. DATA CHANGE HANDLER
-------------------------------------------- */

function handleDashboardDataChanged() {
    refreshDashboardPage();
}


/* --------------------------------------------
   9. INITIALIZE DASHBOARD MODULE
-------------------------------------------- */

export function initializeDashboardModule() {
    if (initialized) return;

    const requiredElements = Object.values(elements);

    const missingElements = requiredElements.filter(
        (element) => !element
    );

    if (missingElements.length) {
        console.error(
            "StockFlow: Dashboard HTML elements are missing."
        );

        return;
    }

    window.addEventListener(
        "stockflow:data-changed",
        handleDashboardDataChanged
    );

    window.addEventListener(
        "stockflow:activity-updated",
        handleDashboardDataChanged
    );

    // Synchronize when LocalStorage changes in another browser tab.
    window.addEventListener(
        "storage",
        handleDashboardDataChanged
    );

    initialized = true;

    refreshDashboardPage();
}