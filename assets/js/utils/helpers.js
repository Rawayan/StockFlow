
/* ============================================
   STOCKFLOW - SHARED HELPER UTILITIES
   STEP 07: SHARED UTILITIES & VALIDATION
============================================ */


/* --------------------------------------------
   1. GENERATE UNIQUE IDs
-------------------------------------------- */

/**
 * Generates a unique ID using a prefix.
 *
 * Example:
 * generateId("PRD") -> PRD-xxxxxxxx-xxxx-xxxx-xxxx
 */

export function generateId(prefix = "ID") {
    let uniquePart;

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        uniquePart = crypto.randomUUID();
    } else {
        uniquePart = [
            Date.now().toString(36),
            Math.random().toString(36).slice(2, 10)
        ].join("-");
    }

    return `${prefix}-${uniquePart}`;
}


/* --------------------------------------------
   2. GENERATE ORDER NUMBERS
-------------------------------------------- */

/**
 * Creates a readable order number.
 *
 * Example:
 * SF-20261205-ABC123
 */

export function generateOrderNumber() {
    const now = new Date();

    const datePart = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("");

    const randomPart = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();

    return `SF-${datePart}-${randomPart}`;
}


/* --------------------------------------------
   3. FORMAT CURRENCY
-------------------------------------------- */

/**
 * Formats a number as USD currency.
 *
 * StockFlow seed prices currently use USD.
 *
 * Example:
 * formatCurrency(25.99) -> $25.99
 */

export function formatCurrency(amount) {
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
        return "$0.00";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(numericAmount);
}


/* --------------------------------------------
   4. FORMAT DATE
-------------------------------------------- */

/**
 * Formats a date for display.
 *
 * Example:
 * formatDate("2026-12-05T10:00:00.000Z")
 */

export function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(date);
}


/* --------------------------------------------
   5. FORMAT DATE AND TIME
-------------------------------------------- */

export function formatDateTime(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}


/* --------------------------------------------
   6. FORMAT RELATIVE TIME
-------------------------------------------- */

/**
 * Displays relative time such as:
 * "5 minutes ago"
 * "2 days ago"
 */

export function formatRelativeTime(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Unknown time";
    }

    const difference = Date.now() - date.getTime();

    const seconds = Math.floor(difference / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 0) {
        return "In the future";
    }

    if (seconds < 60) {
        return "Just now";
    }

    if (minutes < 60) {
        return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
    }

    if (hours < 24) {
        return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    }

    if (days < 30) {
        return `${days} day${days === 1 ? "" : "s"} ago`;
    }

    return formatDate(dateValue);
}


/* --------------------------------------------
   7. GET CURRENT ISO TIMESTAMP
-------------------------------------------- */

export function getCurrentTimestamp() {
    return new Date().toISOString();
}


/* --------------------------------------------
   8. NORMALIZE TEXT
-------------------------------------------- */

/**
 * Trims whitespace and normalizes repeated spaces.
 */

export function normalizeText(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim().replace(/\s+/g, " ");
}


/* --------------------------------------------
   9. ESCAPE HTML
-------------------------------------------- */

/**
 * Escapes HTML-sensitive characters before
 * inserting user-provided text into HTML.
 *
 * Prefer textContent for ordinary text rendering.
 */

export function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* --------------------------------------------
   10. SHOW NOTIFICATION
-------------------------------------------- */

/**
 * Displays a notification inside
 * #notification-container.
 *
 * Supported types:
 * success, error, warning, info
 */

export function showNotification(
    message,
    type = "info",
    duration = 3500
) {
    const container = document.getElementById(
        "notification-container"
    );

    if (!container) {
        console.warn(
            "StockFlow: Notification container was not found.",
            message
        );

        return null;
    }

    const allowedTypes = [
        "success",
        "error",
        "warning",
        "info"
    ];

    const notificationType = allowedTypes.includes(type)
        ? type
        : "info";

    const notification = document.createElement("div");

    notification.className =
        `notification notification-${notificationType}`;

    notification.setAttribute("role", "status");
    notification.setAttribute("aria-live", "polite");

    const messageElement = document.createElement("p");
    messageElement.className = "notification-message";
    messageElement.textContent = String(message);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "notification-close";
    closeButton.setAttribute("aria-label", "Dismiss notification");
    closeButton.textContent = "×";

    notification.append(messageElement, closeButton);
    container.appendChild(notification);

    let timeoutId = null;

    function removeNotification() {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }

        notification.remove();
    }

    closeButton.addEventListener("click", removeNotification);

    if (Number.isFinite(duration) && duration > 0) {
        timeoutId = setTimeout(removeNotification, duration);
    }

    return {
        element: notification,
        dismiss: removeNotification
    };
}


/* --------------------------------------------
   11. HANDLE APPLICATION ERRORS
-------------------------------------------- */

/**
 * Logs the original error and displays a
 * user-friendly message.
 */

export function handleError(error, userMessage = "Something went wrong.") {
    console.error("StockFlow application error:", error);

    const message = error instanceof Error
        ? error.message
        : String(error ?? "Unknown error");

    showNotification(userMessage, "error");

    return {
        message,
        userMessage
    };
}


/* --------------------------------------------
   12. CHECK REQUIRED DOM ELEMENTS
-------------------------------------------- */

/**
 * Checks whether required elements exist.
 *
 * Example:
 * checkRequiredElements(["app", "modal-container"]);
 */

export function checkRequiredElements(elementIds = []) {
    const missingElements = elementIds.filter((id) => {
        return !document.getElementById(id);
    });

    return {
        isValid: missingElements.length === 0,
        missingElements
    };
}


/* --------------------------------------------
   13. DEBOUNCE
-------------------------------------------- */

/**
 * Delays function execution until the user
 * stops triggering it for the specified time.
 *
 * Useful later for product and order search.
 */

export function debounce(callback, delay = 300) {
    if (typeof callback !== "function") {
        throw new TypeError("Debounce requires a function.");
    }

    let timeoutId;

    return (...args) => {
        clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {
            callback(...args);
        }, delay);
    };
}


/* --------------------------------------------
   14. CHECK DUPLICATE VALUES
-------------------------------------------- */

/**
 * Checks whether a value already exists in a
 * collection, optionally excluding one record.
 *
 * Useful for unique product IDs and SKUs.
 */

export function isDuplicateValue(
    collection,
    field,
    value,
    excludedId = null
) {
    if (!Array.isArray(collection)) {
        return false;
    }

    const normalizedValue = String(value ?? "")
        .trim()
        .toLowerCase();

    return collection.some((item) => {
        if (excludedId && item.id === excludedId) {
            return false;
        }

        return String(item[field] ?? "")
            .trim()
            .toLowerCase() === normalizedValue;
    });
}
