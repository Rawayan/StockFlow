

import { getActivities, ACTIVITY_TYPES } from "../services/activity-service.js";
import {
    escapeHTML,
    formatDateTime,
    formatRelativeTime
} from "../utils/helpers.js";

const ACTIVITY_LABELS = {
    [ACTIVITY_TYPES.PRODUCT_CREATED]: "Product created",
    [ACTIVITY_TYPES.PRODUCT_UPDATED]: "Product updated",
    [ACTIVITY_TYPES.INVENTORY_ADJUSTED]: "Inventory adjusted",
    [ACTIVITY_TYPES.ORDER_CREATED]: "Order created",
    [ACTIVITY_TYPES.ORDER_STATUS_CHANGED]: "Order status changed",
    [ACTIVITY_TYPES.ORDER_CANCELLED]: "Order cancelled"
};

const ACTIVITY_ICONS = {
    [ACTIVITY_TYPES.PRODUCT_CREATED]: "+",
    [ACTIVITY_TYPES.PRODUCT_UPDATED]: "✎",
    [ACTIVITY_TYPES.INVENTORY_ADJUSTED]: "↕",
    [ACTIVITY_TYPES.ORDER_CREATED]: "▣",
    [ACTIVITY_TYPES.ORDER_STATUS_CHANGED]: "⇄",
    [ACTIVITY_TYPES.ORDER_CANCELLED]: "×"
};

let activityContainer = null;
let searchTerm = "";
let selectedType = "all";

function renderActivityPage() {
    if (!activityContainer) return;

    const activities = getActivities({
        search: searchTerm,
        type: selectedType
    });

    const allActivities = getActivities();
    const counts = {
        total: allActivities.length,
        products: allActivities.filter((item) =>
            [ACTIVITY_TYPES.PRODUCT_CREATED, ACTIVITY_TYPES.PRODUCT_UPDATED].includes(item.type)
        ).length,
        inventory: allActivities.filter((item) =>
            item.type === ACTIVITY_TYPES.INVENTORY_ADJUSTED
        ).length,
        orders: allActivities.filter((item) =>
            [
                ACTIVITY_TYPES.ORDER_CREATED,
                ACTIVITY_TYPES.ORDER_STATUS_CHANGED,
                ACTIVITY_TYPES.ORDER_CANCELLED
            ].includes(item.type)
        ).length
    };

    activityContainer.innerHTML = `
        <div class="activity-summary-grid">
            <article class="activity-summary-card">
                <span class="activity-summary-label">Total activities</span>
                <strong>${counts.total}</strong>
            </article>
            <article class="activity-summary-card">
                <span class="activity-summary-label">Product changes</span>
                <strong>${counts.products}</strong>
            </article>
            <article class="activity-summary-card">
                <span class="activity-summary-label">Inventory changes</span>
                <strong>${counts.inventory}</strong>
            </article>
            <article class="activity-summary-card">
                <span class="activity-summary-label">Order events</span>
                <strong>${counts.orders}</strong>
            </article>
        </div>

        <div class="activity-toolbar">
            <div class="activity-search">
                <label class="visually-hidden" for="activity-search-input">Search activity</label>
                <input
                    type="search"
                    id="activity-search-input"
                    placeholder="Search activity..."
                    value="${escapeHTML(searchTerm)}"
                    autocomplete="off"
                >
            </div>

            <div class="activity-filter">
                <label class="visually-hidden" for="activity-type-filter">Filter by activity type</label>
                <select id="activity-type-filter">
                    <option value="all" ${selectedType === "all" ? "selected" : ""}>All activities</option>
                    ${Object.values(ACTIVITY_TYPES).map((type) => `
                        <option value="${type}" ${selectedType === type ? "selected" : ""}>
                            ${ACTIVITY_LABELS[type]}
                        </option>
                    `).join("")}
                </select>
            </div>
        </div>

        <div class="activity-list" aria-live="polite">
            ${activities.length
                ? activities.map(renderActivityItem).join("")
                : renderEmptyState()
            }
        </div>

        <p class="activity-result-count">
            Showing ${activities.length} of ${allActivities.length} activities
        </p>
    `;
}

function renderActivityItem(activity) {
    const type = ACTIVITY_TYPES[activity.type] ? activity.type : "PRODUCT_UPDATED";
    const details = activity.details || {};
    const detailText = getActivityDetailText(activity, details);

    return `
        <article class="activity-item">
            <div class="activity-icon activity-icon-${type.toLowerCase().replaceAll("_", "-")}" aria-hidden="true">
                ${ACTIVITY_ICONS[type] || "•"}
            </div>

            <div class="activity-main">
                <div class="activity-heading">
                    <h3>${escapeHTML(activity.description)}</h3>
                    <span class="activity-type-badge">${escapeHTML(ACTIVITY_LABELS[type] || "Activity")}</span>
                </div>

                ${detailText ? `<p class="activity-detail">${escapeHTML(detailText)}</p>` : ""}

                <div class="activity-meta">
                    <time datetime="${escapeHTML(activity.createdAt)}" title="${escapeHTML(formatDateTime(activity.createdAt))}">
                        ${escapeHTML(formatRelativeTime(activity.createdAt))}
                    </time>
                    <span>${escapeHTML(formatDateTime(activity.createdAt))}</span>
                    <span class="activity-entity">${escapeHTML(activity.entityType || "record")} · ${escapeHTML(activity.entityId || "")}</span>
                </div>
            </div>
        </article>
    `;
}

function getActivityDetailText(activity, details) {
    switch (activity.type) {
        case ACTIVITY_TYPES.PRODUCT_CREATED:
            return [
                details.sku ? `SKU: ${details.sku}` : "",
                details.category || "",
                Number.isFinite(Number(details.initialStock))
                    ? `Initial stock: ${details.initialStock}`
                    : ""
            ].filter(Boolean).join(" · ");

        case ACTIVITY_TYPES.PRODUCT_UPDATED:
            return Array.isArray(details.changedFields) && details.changedFields.length
                ? `Updated fields: ${details.changedFields.join(", ")}`
                : "";

        case ACTIVITY_TYPES.INVENTORY_ADJUSTED:
            return [
                `${details.adjustmentType === "increase" ? "+" : "−"}${details.quantity ?? ""} units`,
                `Stock: ${details.previousStock ?? "?"} → ${details.newStock ?? "?"}`,
                details.reason || ""
            ].filter(Boolean).join(" · ");

        case ACTIVITY_TYPES.ORDER_CREATED:
            return [
                details.customerName || "",
                Number.isFinite(Number(details.totalAmount))
                    ? `$${Number(details.totalAmount).toFixed(2)}`
                    : "",
                Number.isFinite(Number(details.itemCount))
                    ? `${details.itemCount} item type(s)`
                    : ""
            ].filter(Boolean).join(" · ");

        case ACTIVITY_TYPES.ORDER_STATUS_CHANGED:
            return `${details.previousStatus || "Previous"} → ${details.newStatus || "Updated"}`;

        case ACTIVITY_TYPES.ORDER_CANCELLED:
            return Number.isFinite(Number(details.restoredItemCount))
                ? `Restored stock for ${details.restoredItemCount} item type(s)`
                : "";

        default:
            return "";
    }
}

function renderEmptyState() {
    const hasFilters = Boolean(searchTerm) || selectedType !== "all";

    return `
        <div class="activity-empty-state">
            <span class="activity-empty-icon" aria-hidden="true">◷</span>
            <h3>${hasFilters ? "No matching activities" : "No activity recorded yet"}</h3>
            <p>
                ${hasFilters
                    ? "Try changing your search or activity filter."
                    : "Product, inventory, and order actions will appear here."
                }
            </p>
        </div>
    `;
}

function handleActivityInput(event) {
    if (event.target.id !== "activity-search-input") return;

    searchTerm = event.target.value;
    renderActivityPage();

    const input = activityContainer.querySelector("#activity-search-input");
    input?.focus();

    if (input) {
        input.setSelectionRange(searchTerm.length, searchTerm.length);
    }
}

function handleActivityChange(event) {
    if (event.target.id !== "activity-type-filter") return;

    selectedType = event.target.value;
    renderActivityPage();
}

function handleActivityUpdated() {
    if (document.querySelector('[data-view="activity"]')?.classList.contains("active")) {
        renderActivityPage();
    }
}

export function refreshActivityPage() {
    renderActivityPage();
}

export function initializeActivityModule() {
    activityContainer = document.getElementById("activity-content");

    if (!activityContainer) {
        console.error("StockFlow: Activity content container was not found.");
        return;
    }

    activityContainer.addEventListener("input", handleActivityInput);
    activityContainer.addEventListener("change", handleActivityChange);
    window.addEventListener("stockflow:activity-updated", handleActivityUpdated);

    renderActivityPage();
}