import { seedData } from "../data/seed-data.js";


/* --------------------------------------------
   1. LOCALSTORAGE KEYS
-------------------------------------------- */

export const STORAGE_KEYS = Object.freeze({
    PRODUCTS: "stockflow_products",
    ORDERS: "stockflow_orders",
    STOCK_MOVEMENTS: "stockflow_stock_movements",
    ACTIVITIES: "stockflow_activities"
});


/* --------------------------------------------
   2. MAP KEYS TO SEED DATA
-------------------------------------------- */

const initialCollections = {
    [STORAGE_KEYS.PRODUCTS]: seedData.products,
    [STORAGE_KEYS.ORDERS]: seedData.orders,
    [STORAGE_KEYS.STOCK_MOVEMENTS]: seedData.stockMovements,
    [STORAGE_KEYS.ACTIVITIES]: seedData.activities
};


/* --------------------------------------------
   3. CHECK LOCALSTORAGE AVAILABILITY
-------------------------------------------- */

function isStorageAvailable() {
    try {
        const testKey = "__stockflow_storage_test__";

        localStorage.setItem(testKey, "available");
        localStorage.removeItem(testKey);

        return true;

    } catch (error) {
        console.error(
            "StockFlow: LocalStorage is unavailable.",
            error
        );

        return false;
    }
}


/* --------------------------------------------
   4. CREATE SAFE DATA COPY
-------------------------------------------- */

function cloneData(data) {
    return JSON.parse(JSON.stringify(data));
}


/* --------------------------------------------
   5. READ COLLECTION
-------------------------------------------- */

export function getCollection(key) {
    if (!Object.values(STORAGE_KEYS).includes(key)) {
        throw new Error(
            `StockFlow: Unknown storage key "${key}".`
        );
    }

    if (!isStorageAvailable()) {
        throw new Error(
            "StockFlow: LocalStorage is unavailable."
        );
    }

    const savedData = localStorage.getItem(key);

    if (savedData === null) {
        return cloneData(initialCollections[key]);
    }

    try {
        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error(
                `Stored data for "${key}" must be an array.`
            );
        }

        return parsedData;

    } catch (error) {
        console.error(
            `StockFlow: Could not read "${key}".`,
            error
        );

        throw new Error(
            `Invalid stored data detected for "${key}".`
        );
    }
}


/* --------------------------------------------
   6. SAVE COLLECTION
-------------------------------------------- */

export function saveCollection(key, data) {
    if (!Object.values(STORAGE_KEYS).includes(key)) {
        throw new Error(
            `StockFlow: Unknown storage key "${key}".`
        );
    }

    if (!Array.isArray(data)) {
        throw new TypeError(
            `StockFlow: Data for "${key}" must be an array.`
        );
    }

    if (!isStorageAvailable()) {
        throw new Error(
            "StockFlow: LocalStorage is unavailable."
        );
    }

    try {
        localStorage.setItem(
            key,
            JSON.stringify(data)
        );

        // Notify application modules after every successful save.
        // This keeps dashboard analytics synchronized.
        if (
            typeof window !== "undefined" &&
            typeof CustomEvent !== "undefined"
        ) {
            window.dispatchEvent(
                new CustomEvent("stockflow:data-changed", {
                    detail: { key }
                })
            );
        }

        return true;

    } catch (error) {
        console.error(
            `StockFlow: Failed to save "${key}".`,
            error
        );

        throw new Error(
            `Could not save data to "${key}". Check browser storage availability.`
        );
    }
}


/* --------------------------------------------
   7. INITIALIZE LOCALSTORAGE
-------------------------------------------- */

/**
 * Initializes each collection only when it is
 * missing or contains invalid JSON.
 *
 * Valid existing data is always preserved.
 */

export function initializeStorage() {
    if (!isStorageAvailable()) {
        throw new Error(
            "StockFlow cannot start because LocalStorage is unavailable."
        );
    }

    Object.entries(initialCollections).forEach(([key, initialData]) => {
        const existingData = localStorage.getItem(key);

        // First visit: insert initial seed data.
        if (existingData === null) {
            saveCollection(key, initialData);

            console.log(
                `StockFlow: Initialized ${key} with seed data.`
            );

            return;
        }

        // Existing visit: validate saved collection.
        try {
            const parsedData = JSON.parse(existingData);

            if (!Array.isArray(parsedData)) {
                throw new Error(
                    "Stored collection is not an array."
                );
            }

            console.log(
                `StockFlow: Existing data preserved for ${key}.`
            );

        } catch (error) {
            console.error(
                `StockFlow: Invalid data found in ${key}.`,
                error
            );

            // Recover invalid collection using seed data.
            saveCollection(key, initialData);

            console.warn(
                `StockFlow: Recovered ${key} using seed data.`
            );
        }
    });

    console.log(
        "StockFlow: LocalStorage initialized successfully."
    );

    return getAllData();
}


/* --------------------------------------------
   8. GET ALL APPLICATION DATA
-------------------------------------------- */

export function getAllData() {
    return {
        products: getCollection(STORAGE_KEYS.PRODUCTS),

        orders: getCollection(STORAGE_KEYS.ORDERS),

        stockMovements: getCollection(
            STORAGE_KEYS.STOCK_MOVEMENTS
        ),

        activities: getCollection(STORAGE_KEYS.ACTIVITIES)
    };
}


/* --------------------------------------------
   9. CLEAR ALL STOCKFLOW DATA
-------------------------------------------- */

/**
 * Development/testing utility.
 *
 * WARNING:
 * This removes all StockFlow collections.
 * Do not call during normal application startup.
 */

export function clearAllData() {
    if (!isStorageAvailable()) {
        throw new Error(
            "StockFlow: LocalStorage is unavailable."
        );
    }

    Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
    });

    // Notify modules that application data was cleared.
    if (
        typeof window !== "undefined" &&
        typeof CustomEvent !== "undefined"
    ) {
        window.dispatchEvent(
            new CustomEvent("stockflow:data-changed")
        );
    }

    console.warn(
        "StockFlow: All application data has been cleared."
    );
}


/* --------------------------------------------
   10. RESET TO INITIAL SEED DATA
-------------------------------------------- */

/**
 * Development/testing utility.
 *
 * This intentionally replaces all current
 * StockFlow collections with initial seed data.
 */

export function resetStorage() {
    if (!isStorageAvailable()) {
        throw new Error(
            "StockFlow: LocalStorage is unavailable."
        );
    }

    clearAllData();

    return initializeStorage();
}