
/* ============================================
   STOCKFLOW - SHARED FEEDBACK MODULE
   STEP 13: UI INTERACTIONS & FEEDBACK
============================================ */

import { showNotification } from "../utils/helpers.js";

const modalContainer = document.getElementById("modal-container");

let initialized = false;
let previousFocusedElement = null;
let activeModal = null;

/* --------------------------------------------
   1. LOADING STATE
-------------------------------------------- */

export function showLoadingState(
    container,
    message = "Loading..."
) {
    if (!container) return;

    container.innerHTML = `
        <div class="feedback-loading" role="status" aria-live="polite">
            <span class="feedback-spinner" aria-hidden="true"></span>
            <p>${escapeText(message)}</p>
        </div>
    `;
}

export function hideLoadingState(container) {
    if (!container) return;

    const loading = container.querySelector(".feedback-loading");

    loading?.remove();
}

/* --------------------------------------------
   2. EMPTY STATE
-------------------------------------------- */

export function showEmptyState(
    container,
    {
        title = "Nothing here yet",
        message = "There is no data to display.",
        actionLabel = "",
        actionId = ""
    } = {}
) {
    if (!container) return;

    const action = actionLabel && actionId
        ? `
            <button
                type="button"
                class="primary-button"
                id="${escapeAttribute(actionId)}"
            >
                ${escapeText(actionLabel)}
            </button>
        `
        : "";

    container.innerHTML = `
        <div class="feedback-empty" role="status">
            <div class="feedback-empty-icon" aria-hidden="true">
                <span>○</span>
            </div>

            <h3>${escapeText(title)}</h3>

            <p>${escapeText(message)}</p>

            ${action}
        </div>
    `;
}

/* --------------------------------------------
   3. ERROR STATE WITH RETRY ACTION
-------------------------------------------- */

export function showErrorState(
    container,
    {
        title = "Something went wrong",
        message = "We couldn't load this information.",
        retryLabel = "Try again",
        onRetry = null
    } = {}
) {
    if (!container) return;

    container.innerHTML = `
        <div class="feedback-error" role="alert">
            <div class="feedback-error-icon" aria-hidden="true">
                !
            </div>

            <h3>${escapeText(title)}</h3>

            <p>${escapeText(message)}</p>

            ${
                typeof onRetry === "function"
                    ? `
                        <button
                            type="button"
                            class="secondary-button"
                            data-feedback-retry
                        >
                            ${escapeText(retryLabel)}
                        </button>
                    `
                    : ""
            }
        </div>
    `;

    const retryButton = container.querySelector(
        "[data-feedback-retry]"
    );

    retryButton?.addEventListener("click", () => {
        onRetry();
    });
}

/* --------------------------------------------
   4. SAFE TEXT HELPERS
-------------------------------------------- */

function escapeText(value) {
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

function escapeAttribute(value) {
    return escapeText(value).replace(/`/g, "&#96;");
}

/* --------------------------------------------
   5. FORM VALIDATION FEEDBACK
-------------------------------------------- */

function markInvalidField(field) {
    if (!(field instanceof HTMLElement)) return;

    field.setAttribute("aria-invalid", "true");

    const errorId = `${field.id || field.name || "field"}-error`;

    let errorElement = field.parentElement?.querySelector(
        `#${CSS.escape(errorId)}`
    );

    if (!errorElement && field.parentElement) {
        errorElement = document.createElement("small");
        errorElement.id = errorId;
        errorElement.className = "feedback-field-error";
        errorElement.setAttribute("role", "alert");

        field.parentElement.appendChild(errorElement);
    }

    if (errorElement) {
        errorElement.textContent =
            field.validationMessage || "Please check this field.";

        field.setAttribute("aria-describedby", errorId);
    }
}

function clearFieldError(field) {
    if (!(field instanceof HTMLElement)) return;

    field.removeAttribute("aria-invalid");

    const errorId = `${field.id || field.name || "field"}-error`;

    field.parentElement
        ?.querySelector(`#${CSS.escape(errorId)}`)
        ?.remove();

    field.removeAttribute("aria-describedby");
}

/* --------------------------------------------
   6. FORM SUBMISSION LOADING FEEDBACK
-------------------------------------------- */

function handleFormSubmission(event) {
    const form = event.target;

    if (!(form instanceof HTMLFormElement)) return;

    const submitButton = form.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    if (!submitButton) return;

    const originalText = submitButton instanceof HTMLInputElement
        ? submitButton.value
        : submitButton.innerHTML;

    const originalDisabled = submitButton.disabled;

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");

    if (submitButton instanceof HTMLInputElement) {
        submitButton.value = "Please wait...";
    } else {
        submitButton.innerHTML = `
            <span class="button-spinner" aria-hidden="true"></span>
            Processing...
        `;
    }

    form.setAttribute("aria-busy", "true");

    // Existing StockFlow form handlers are synchronous.
    // Restore the button after the handler has completed.
    window.setTimeout(() => {
        if (!submitButton.isConnected) return;

        submitButton.disabled = originalDisabled;
        submitButton.classList.remove("is-loading");

        if (submitButton instanceof HTMLInputElement) {
            submitButton.value = originalText;
        } else {
            submitButton.innerHTML = originalText;
        }

        form.removeAttribute("aria-busy");
    }, 900);
}

/* --------------------------------------------
   7. MODAL ACCESSIBILITY
-------------------------------------------- */

function getActiveDialog() {
    if (!modalContainer) return null;

    return modalContainer.querySelector(
        '[role="dialog"], .modal, .product-modal, .orders-modal, .inventory-modal'
    );
}

function focusModal() {
    if (!modalContainer) return;

    const dialog = getActiveDialog();

    if (!dialog) return;

    activeModal = dialog;

    if (!previousFocusedElement) {
        previousFocusedElement = document.activeElement;
    }

    if (!dialog.hasAttribute("tabindex")) {
        dialog.setAttribute("tabindex", "-1");
    }

    const firstFocusable = dialog.querySelector(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex="0"]'
    );

    (firstFocusable || dialog).focus();
}

function closeActiveModal() {
    if (!modalContainer || !modalContainer.innerHTML.trim()) {
        return;
    }

    modalContainer.innerHTML = "";
    activeModal = null;

    if (
        previousFocusedElement instanceof HTMLElement &&
        previousFocusedElement.isConnected
    ) {
        previousFocusedElement.focus();
    }

    previousFocusedElement = null;
}

function handleModalKeyboard(event) {
    if (!modalContainer || !modalContainer.innerHTML.trim()) {
        return;
    }

    const dialog = getActiveDialog();

    if (!dialog) return;

    if (event.key === "Escape") {
        event.preventDefault();
        closeActiveModal();
        return;
    }

    if (event.key !== "Tab") return;

    const focusableElements = [
        ...dialog.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]'
        )
    ].filter((element) => {
        return element.getClientRects().length > 0;
    });

    if (!focusableElements.length) {
        event.preventDefault();
        dialog.focus();
        return;
    }

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (
        !event.shiftKey &&
        document.activeElement === last
    ) {
        event.preventDefault();
        first.focus();
    }
}

/* --------------------------------------------
   8. MODAL BACKDROP INTERACTION
-------------------------------------------- */

function handleModalBackdropClick(event) {
    if (!modalContainer) return;

    if (event.target !== modalContainer) return;

    closeActiveModal();
}

function observeModalChanges() {
    if (!modalContainer) return;

    const observer = new MutationObserver(() => {
        if (modalContainer.innerHTML.trim()) {
            window.requestAnimationFrame(focusModal);
        } else {
            activeModal = null;
            previousFocusedElement = null;
        }
    });

    observer.observe(modalContainer, {
        childList: true,
        subtree: true
    });
}

/* --------------------------------------------
   9. GLOBAL ERROR FEEDBACK
-------------------------------------------- */

function handleWindowError(event) {
    console.error(
        "StockFlow unexpected JavaScript error:",
        event.error || event.message
    );

    showNotification(
        "An unexpected error occurred. Please try again.",
        "error"
    );
}

function handleUnhandledRejection(event) {
    console.error(
        "StockFlow unhandled promise rejection:",
        event.reason
    );

    showNotification(
        "An operation could not be completed. Please try again.",
        "error"
    );
}

/* --------------------------------------------
   10. INITIALIZE FEEDBACK MODULE
-------------------------------------------- */

export function initializeFeedbackModule() {
    if (initialized) return true;

    if (!modalContainer) {
        console.error(
            "StockFlow: #modal-container was not found."
        );

        return false;
    }

    // Form submission feedback.
    document.addEventListener(
        "submit",
        handleFormSubmission,
        true
    );

    // Inline validation feedback.
    document.addEventListener("invalid", (event) => {
        markInvalidField(event.target);
    }, true);

    document.addEventListener("input", (event) => {
        if (
            event.target instanceof HTMLInputElement ||
            event.target instanceof HTMLSelectElement ||
            event.target instanceof HTMLTextAreaElement
        ) {
            if (event.target.checkValidity()) {
                clearFieldError(event.target);
            }
        }
    }, true);

    // Modal keyboard and backdrop handling.
    document.addEventListener(
        "keydown",
        handleModalKeyboard
    );

    modalContainer.addEventListener(
        "click",
        handleModalBackdropClick
    );

    observeModalChanges();

    // Global error feedback.
    window.addEventListener("error", handleWindowError);

    window.addEventListener(
        "unhandledrejection",
        handleUnhandledRejection
    );

    initialized = true;

    console.info("StockFlow feedback module initialized.");

    return true;
}
