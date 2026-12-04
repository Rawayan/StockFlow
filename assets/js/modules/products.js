
/* ============================================
   STOCKFLOW - PRODUCTS MODULE
   STEP 08: PRODUCT MANAGEMENT
============================================ */

import {
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getAllProducts,
    getProducts,
    getProductCategories
} from "../services/product-service.js";

import {
    formatCurrency,
    escapeHTML,
    showNotification,
    handleError
} from "../utils/helpers.js";

import {
    validateProduct
} from "../utils/validators.js";


/* --------------------------------------------
   1. DOM ELEMENTS
-------------------------------------------- */

const productsContainer = document.getElementById("products-content");
const modalContainer = document.getElementById("modal-container");

const headerAddProductButton = document.getElementById(
    "header-add-product-button"
);


/* --------------------------------------------
   2. MODULE STATE
-------------------------------------------- */

const state = {
    search: "",
    category: "all",
    sortBy: "name",
    sortDirection: "asc",
    initialized: false
};


/* --------------------------------------------
   3. INITIALIZE MODULE
-------------------------------------------- */

export function initializeProductsModule() {
    if (state.initialized) {
        renderProductsPage();
        return true;
    }

    if (!productsContainer) {
        console.error(
            "StockFlow: #products-content was not found."
        );

        return false;
    }

    if (!modalContainer) {
        console.error(
            "StockFlow: #modal-container was not found."
        );

        return false;
    }

    initializeProductEvents();

    state.initialized = true;

    renderProductsPage();

    console.log("StockFlow: Product module initialized.");

    return true;
}


/* --------------------------------------------
   4. REFRESH PRODUCTS PAGE
-------------------------------------------- */

export function refreshProductsPage() {
    if (!state.initialized) {
        return;
    }

    renderProductsPage();
}


/* --------------------------------------------
   5. RENDER PRODUCTS PAGE
-------------------------------------------- */

function renderProductsPage() {
    const products = getProducts({
        search: state.search,
        category: state.category,
        sortBy: state.sortBy,
        sortDirection: state.sortDirection
    });

    const categories = getProductCategories();
    const totalProducts = getAllProducts().length;

    productsContainer.innerHTML = `
        <section class="products-page">

            <div class="products-toolbar">

                <div class="products-toolbar-left">

                    <div class="product-search-wrapper">
                        <label
                            class="sr-only"
                            for="product-search"
                        >
                            Search products
                        </label>

                        <input
                            id="product-search"
                            class="form-input"
                            type="search"
                            placeholder="Search by product name or SKU..."
                            value="${escapeHTML(state.search)}"
                        >
                    </div>


                    <div class="product-filter-wrapper">
                        <label
                            class="sr-only"
                            for="product-category-filter"
                        >
                            Filter by category
                        </label>

                        <select
                            id="product-category-filter"
                            class="form-input"
                        >
                            <option value="all">
                                All categories
                            </option>

                            ${categories.map((category) => `
                                <option
                                    value="${escapeHTML(category)}"
                                    ${state.category === category ? "selected" : ""}
                                >
                                    ${escapeHTML(category)}
                                </option>
                            `).join("")}
                        </select>
                    </div>


                    <div class="product-sort-wrapper">
                        <label
                            class="sr-only"
                            for="product-sort"
                        >
                            Sort products
                        </label>

                        <select
                            id="product-sort"
                            class="form-input"
                        >
                            <option
                                value="name"
                                ${state.sortBy === "name" ? "selected" : ""}
                            >
                                Sort by name
                            </option>

                            <option
                                value="price"
                                ${state.sortBy === "price" ? "selected" : ""}
                            >
                                Sort by price
                            </option>

                            <option
                                value="stock"
                                ${state.sortBy === "stock" ? "selected" : ""}
                            >
                                Sort by stock
                            </option>
                        </select>
                    </div>


                    <button
                        type="button"
                        id="product-sort-direction"
                        class="btn btn-secondary"
                        aria-label="Change sort direction"
                        title="Change sort direction"
                    >
                        ${state.sortDirection === "asc"
                            ? "Ascending ↑"
                            : "Descending ↓"
                        }
                    </button>

                </div>


                <button
                    type="button"
                    id="products-toolbar-add-product-button"
                    class="btn btn-primary"
                >
                    <span aria-hidden="true">+</span>
                    Add Product
                </button>

            </div>


            <div class="products-summary">

                <div>
                    <span class="products-summary-label">
                        Products found
                    </span>

                    <strong class="products-summary-value">
                        ${products.length}
                    </strong>
                </div>

                <div>
                    <span class="products-summary-label">
                        Total products
                    </span>

                    <strong class="products-summary-value">
                        ${totalProducts}
                    </strong>
                </div>

            </div>


            <div class="products-table-wrapper">

                ${products.length > 0
                    ? renderProductsTable(products)
                    : renderEmptyProductsState()
                }

            </div>

        </section>
    `;
}


/* --------------------------------------------
   6. RENDER PRODUCTS TABLE
-------------------------------------------- */

function renderProductsTable(products) {
    return `
        <table class="data-table products-table">

            <thead>
                <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Threshold</th>
                    <th>Stock Status</th>
                    <th>Actions</th>
                </tr>
            </thead>


            <tbody>

                ${products.map((product) => `
                    <tr>

                        <td>
                            <div class="product-name-cell">

                                <strong>
                                    ${escapeHTML(product.name)}
                                </strong>

                                <small>
                                    ${escapeHTML(product.id)}
                                </small>

                            </div>
                        </td>


                        <td>
                            ${escapeHTML(product.sku)}
                        </td>


                        <td>
                            <span class="product-category">
                                ${escapeHTML(product.category)}
                            </span>
                        </td>


                        <td class="product-price">
                            ${formatCurrency(product.price)}
                        </td>


                        <td>
                            <strong>
                                ${escapeHTML(product.stock)}
                            </strong>
                        </td>


                        <td>
                            ${escapeHTML(product.lowStockThreshold)}
                        </td>


                        <td>
                            ${renderStockStatus(product)}
                        </td>


                        <td>
                            <div class="product-actions">

                                <button
                                    type="button"
                                    class="btn btn-secondary btn-sm"
                                    data-action="edit"
                                    data-product-id="${escapeHTML(product.id)}"
                                >
                                    Edit
                                </button>


                                <button
                                    type="button"
                                    class="btn btn-danger btn-sm"
                                    data-action="delete"
                                    data-product-id="${escapeHTML(product.id)}"
                                >
                                    Delete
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

function renderStockStatus(product) {
    if (Number(product.stock) === 0) {
        return `
            <span class="status-badge status-cancelled">
                Out of stock
            </span>
        `;
    }

    if (
        Number(product.stock) <=
        Number(product.lowStockThreshold)
    ) {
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

function renderEmptyProductsState() {
    const hasFilters =
        Boolean(state.search.trim()) ||
        state.category !== "all";

    return `
        <div class="products-empty-state">

            <div
                class="products-empty-icon"
                aria-hidden="true"
            >
                ${hasFilters ? "⌕" : "▦"}
            </div>


            <h3>
                ${hasFilters
                    ? "No matching products found"
                    : "No products yet"
                }
            </h3>


            <p>
                ${hasFilters
                    ? "Try changing your search or category filter."
                    : "Add your first product to start managing inventory."
                }
            </p>


            ${hasFilters
                ? `
                    <button
                        type="button"
                        class="btn btn-secondary"
                        id="clear-product-filters"
                    >
                        Clear filters
                    </button>
                `
                : `
                    <button
                        type="button"
                        class="btn btn-primary"
                        id="empty-add-product-button"
                    >
                        Add your first product
                    </button>
                `
            }

        </div>
    `;
}


/* --------------------------------------------
   9. OPEN PRODUCT FORM MODAL
-------------------------------------------- */

function openProductModal(productId = null) {
    const isEditing = Boolean(productId);

    const product = isEditing
        ? getProductById(productId)
        : null;

    if (isEditing && !product) {
        showNotification(
            "The selected product could not be found.",
            "error"
        );

        return;
    }

    const title = isEditing
        ? "Edit Product"
        : "Add New Product";


    modalContainer.innerHTML = `
        <div
            class="product-modal-backdrop"
            data-modal-backdrop
        >

            <section
                class="product-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-modal-title"
            >

                <div class="product-modal-header">

                    <div>
                        <h2 id="product-modal-title">
                            ${title}
                        </h2>

                        <p>
                            Enter the product information below.
                        </p>
                    </div>


                    <button
                        type="button"
                        class="product-modal-close"
                        data-modal-close
                        aria-label="Close product form"
                    >
                        ×
                    </button>

                </div>


                <form id="product-form" novalidate>

                    <div
                        id="product-form-errors"
                        class="product-form-errors"
                        role="alert"
                        hidden
                    ></div>


                    <div class="product-form-grid">

                        <div class="form-group">
                            <label for="product-name">
                                Product Name *
                            </label>

                            <input
                                id="product-name"
                                name="name"
                                class="form-input"
                                type="text"
                                maxlength="100"
                                placeholder="e.g. Wireless Mouse"
                                value="${escapeHTML(product?.name ?? "")}"
                                required
                            >
                        </div>


                        <div class="form-group">
                            <label for="product-sku">
                                SKU *
                            </label>

                            <input
                                id="product-sku"
                                name="sku"
                                class="form-input"
                                type="text"
                                maxlength="50"
                                placeholder="e.g. WM-001"
                                value="${escapeHTML(product?.sku ?? "")}"
                                required
                            >
                        </div>


                        <div class="form-group">
                            <label for="product-category">
                                Category *
                            </label>

                            <input
                                id="product-category"
                                name="category"
                                class="form-input"
                                type="text"
                                maxlength="50"
                                list="product-category-options"
                                placeholder="e.g. Electronics"
                                value="${escapeHTML(product?.category ?? "")}"
                                required
                            >

                            <datalist id="product-category-options">
                                ${getProductCategories().map((category) => `
                                    <option value="${escapeHTML(category)}"></option>
                                `).join("")}
                            </datalist>
                        </div>


                        <div class="form-group">
                            <label for="product-price">
                                Price (USD) *
                            </label>

                            <input
                                id="product-price"
                                name="price"
                                class="form-input"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                                value="${product ? escapeHTML(product.price) : ""}"
                                required
                            >
                        </div>


                        <div class="form-group">
                            <label for="product-stock">
                                Stock Quantity *
                            </label>

                            <input
                                id="product-stock"
                                name="stock"
                                class="form-input"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="0"
                                value="${product ? escapeHTML(product.stock) : "0"}"
                                required
                            >
                        </div>


                        <div class="form-group">
                            <label for="product-threshold">
                                Low-stock Threshold *
                            </label>

                            <input
                                id="product-threshold"
                                name="lowStockThreshold"
                                class="form-input"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="5"
                                value="${product ? escapeHTML(product.lowStockThreshold) : "5"}"
                                required
                            >
                        </div>

                    </div>


                    <div class="product-modal-actions">

                        <button
                            type="button"
                            class="btn btn-secondary"
                            data-modal-close
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            class="btn btn-primary"
                        >
                            ${isEditing
                                ? "Save Changes"
                                : "Create Product"
                            }
                        </button>

                    </div>

                </form>

            </section>

        </div>
    `;


    // Make the modal visible.
    modalContainer.classList.add("is-open");


    // Store the product ID for edit operations.
    if (isEditing) {
        modalContainer
            .querySelector("#product-form")
            .dataset.productId = productId;
    }


    modalContainer
        .querySelector("#product-name")
        ?.focus();
}


/* --------------------------------------------
   10. CLOSE PRODUCT MODAL
-------------------------------------------- */

function closeProductModal() {
    modalContainer.classList.remove("is-open");
    modalContainer.innerHTML = "";
}


/* --------------------------------------------
   11. DISPLAY FORM ERRORS
-------------------------------------------- */

function displayFormErrors(errors) {
    const errorContainer = modalContainer.querySelector(
        "#product-form-errors"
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
   12. COLLECT FORM DATA
-------------------------------------------- */

function getProductFormData(form) {
    const formData = new FormData(form);

    return {
        name: formData.get("name"),
        sku: formData.get("sku"),
        category: formData.get("category"),
        price: formData.get("price"),
        stock: formData.get("stock"),
        lowStockThreshold: formData.get("lowStockThreshold")
    };
}



/* --------------------------------------------
   13. HANDLE PRODUCT FORM SUBMISSION
-------------------------------------------- */

function handleProductFormSubmit(event) {
    event.preventDefault();

    // Get the actual form element.
    const form = event.target;

    if (!(form instanceof HTMLFormElement)) {
        console.error(
            "StockFlow: Product form was not found during submission."
        );

        return;
    }

    const productId = form.dataset.productId || null;

    const productData = getProductFormData(form);

    try {
        const validation = validateProduct(productData, {
            existingProducts: getAllProducts(),
            excludeProductId: productId
        });

        if (!validation.isValid) {
            displayFormErrors(validation.errors);
            return;
        }

        const result = productId
            ? updateProduct(productId, productData)
            : addProduct(productData);

        if (!result.success) {
            displayFormErrors(
                result.errors ?? ["Unable to save this product."]
            );

            return;
        }

        closeProductModal();

        renderProductsPage();

        showNotification(
            productId
                ? "Product updated successfully."
                : "Product created successfully.",
            "success"
        );

    } catch (error) {
        console.error(
            "StockFlow product submission failed:",
            error
        );

        handleError(
            error,
            "Unable to save the product."
        );
    }
}



/* --------------------------------------------
   14. HANDLE PRODUCT DELETION
-------------------------------------------- */

function handleProductDelete(productId) {
    const product = getProductById(productId);

    if (!product) {
        showNotification(
            "Product not found.",
            "error"
        );

        return;
    }


    const confirmed = window.confirm(
        `Are you sure you want to delete "${product.name}"?\n\n` +
        "This action cannot be undone. Historical order records will be preserved."
    );

    if (!confirmed) {
        return;
    }


    try {
        const result = deleteProduct(productId);

        if (!result.success) {
            showNotification(
                result.errors?.join(" ") || "Unable to delete product.",
                "error"
            );

            return;
        }


        renderProductsPage();

        showNotification(
            `"${product.name}" was deleted successfully.`,
            "success"
        );

    } catch (error) {
        handleError(
            error,
            "Unable to delete the product."
        );
    }
}


/* --------------------------------------------
   15. HANDLE SEARCH
-------------------------------------------- */

function handleProductSearch(event) {
    const input = event.target;

    state.search = input.value;

    const cursorPosition = input.selectionStart;

    renderProductsPage();

    const searchInput = productsContainer.querySelector(
        "#product-search"
    );

    if (searchInput) {
        searchInput.focus();

        searchInput.setSelectionRange(
            cursorPosition,
            cursorPosition
        );
    }
}


/* --------------------------------------------
   16. HANDLE CATEGORY FILTER
-------------------------------------------- */

function handleCategoryFilter(event) {
    state.category = event.target.value;

    renderProductsPage();
}


/* --------------------------------------------
   17. HANDLE SORTING
-------------------------------------------- */

function handleProductSort(event) {
    state.sortBy = event.target.value;

    renderProductsPage();
}


function toggleSortDirection() {
    state.sortDirection =
        state.sortDirection === "asc"
            ? "desc"
            : "asc";

    renderProductsPage();
}


/* --------------------------------------------
   18. CLEAR SEARCH AND FILTERS
-------------------------------------------- */

function clearProductFilters() {
    state.search = "";
    state.category = "all";
    state.sortBy = "name";
    state.sortDirection = "asc";

    renderProductsPage();
}


/* --------------------------------------------
   19. INITIALIZE EVENT LISTENERS
-------------------------------------------- */

function initializeProductEvents() {

    /*
     * Header Add Product button.
     * This button is outside #products-content.
     */
    headerAddProductButton?.addEventListener("click", () => {
        openProductModal();
    });


    /*
     * Product page buttons.
     * Event delegation handles dynamically rendered buttons.
     */
    productsContainer.addEventListener("click", (event) => {

        const actionButton = event.target.closest("[data-action]");

        if (actionButton) {
            const productId = actionButton.dataset.productId;
            const action = actionButton.dataset.action;

            if (action === "edit") {
                openProductModal(productId);
            }

            if (action === "delete") {
                handleProductDelete(productId);
            }

            return;
        }


        if (
            event.target.closest("#products-toolbar-add-product-button") ||
            event.target.closest("#empty-add-product-button")
        ) {
            openProductModal();
            return;
        }


        if (event.target.closest("#clear-product-filters")) {
            clearProductFilters();
            return;
        }


        if (event.target.closest("#product-sort-direction")) {
            toggleSortDirection();
        }
    });


    // Search input.
    productsContainer.addEventListener("input", (event) => {

        if (event.target.id === "product-search") {
            handleProductSearch(event);
        }
    });


    // Category and sorting controls.
    productsContainer.addEventListener("change", (event) => {

        if (event.target.id === "product-category-filter") {
            handleCategoryFilter(event);
        }

        if (event.target.id === "product-sort") {
            handleProductSort(event);
        }
    });


    // Product form submission.
    modalContainer.addEventListener("submit", (event) => {

        if (event.target.id === "product-form") {
            handleProductFormSubmit(event);
        }
    });


    // Modal close buttons and backdrop.
    modalContainer.addEventListener("click", (event) => {

        if (event.target.closest("[data-modal-close]")) {
            closeProductModal();
            return;
        }

        if (event.target.matches("[data-modal-backdrop]")) {
            closeProductModal();
        }
    });


    // Escape closes the product modal.
    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            modalContainer.innerHTML.trim() !== ""
        ) {
            closeProductModal();
        }
    });
}
