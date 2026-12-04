
import { getCollection, saveCollection, STORAGE_KEYS } from "./storage.js";
import { generateId, getCurrentTimestamp } from "../utils/helpers.js";

export const ACTIVITY_TYPES = Object.freeze({
    PRODUCT_CREATED: "PRODUCT_CREATED",
    PRODUCT_UPDATED: "PRODUCT_UPDATED",
    INVENTORY_ADJUSTED: "INVENTORY_ADJUSTED",
    ORDER_CREATED: "ORDER_CREATED",
    ORDER_STATUS_CHANGED: "ORDER_STATUS_CHANGED",
    ORDER_CANCELLED: "ORDER_CANCELLED"
});

const VALID_ACTIVITY_TYPES = Object.values(ACTIVITY_TYPES);

/**
 * Returns activity records newest first.
 * Existing seed records remain compatible with this service.
 */
export function getActivities({ search = "", type = "all" } = {}) {
    const normalizedSearch = String(search).trim().toLowerCase();

    return getCollection(STORAGE_KEYS.ACTIVITIES)
        .filter((activity) => {
            const matchesType = type === "all" || activity.type === type;
            const searchableText = [
                activity.description,
                activity.type,
                activity.entityType,
                activity.entityId
            ].join(" ").toLowerCase();

            return matchesType &&
                (!normalizedSearch || searchableText.includes(normalizedSearch));
        })
        .sort((first, second) => {
            return new Date(second.createdAt) - new Date(first.createdAt);
        });
}

/**
 * Adds one immutable history record.
 *
 * Activity logging must not cause a successful product, inventory,
 * or order operation to be reported as failed. Storage errors are
 * therefore reported in the console and return null.
 */
export function logActivity({
    type,
    description,
    entityType,
    entityId,
    details = null,
    createdAt = getCurrentTimestamp()
}) {
    if (!VALID_ACTIVITY_TYPES.includes(type)) {
        console.error("StockFlow: Invalid activity type.", type);
        return null;
    }

    if (!String(description || "").trim()) {
        console.error("StockFlow: Activity description is required.");
        return null;
    }

    if (!String(entityType || "").trim() || !String(entityId || "").trim()) {
        console.error("StockFlow: Activity entity information is required.");
        return null;
    }

    const activity = {
        id: generateId("ACT"),
        type,
        description: String(description).trim(),
        entityType: String(entityType).trim(),
        entityId: String(entityId).trim(),
        ...(details && typeof details === "object" ? { details } : {}),
        createdAt
    };

    try {
        const activities = getCollection(STORAGE_KEYS.ACTIVITIES);
        saveCollection(STORAGE_KEYS.ACTIVITIES, [...activities, activity]);

        window.dispatchEvent(new CustomEvent("stockflow:activity-updated", {
            detail: { activity }
        }));

        return activity;
    } catch (error) {
        console.error("StockFlow: Could not save activity record.", error);
        return null;
    }
}