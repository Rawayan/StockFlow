import {
    getCollection,
    saveCollection,
    STORAGE_KEYS
} from "./storage.js";

import {
    generateId,
    getCurrentTimestamp,
    normalizeText
} from "../utils/helpers.js";

import {
    validateProduct,
    validateProductCollection
} from "../utils/validators.js";

import { logActivity, ACTIVITY_TYPES } from "./activity-service.js";


/* --------------------------------------------
   1. GET ALL PRODUCTS
-------------------------------------------- */

export function getAllProducts() {
    return getCollection(STORAGE_KEYS.PRODUCTS);
}


/* --------------------------------------------
   2. GET PRODUCT BY ID
-------------------------------------------- */

export function getProductById(productId) {
    if (!productId) {
        return null;
    }

    const products = getAllProducts();

    return products.find((product) => product.id === productId) ?? null;
}


/* --------------------------------------------
   3. ADD PRODUCT
-------------------------------------------- */

export function addProduct(productData) {
    const products = getAllProducts();

    const product = {
        id: generateId("PRD"),
        name: normalizeText(productData.name),
        sku: normalizeText(productData.sku).toUpperCase(),
        category: normalizeText(productData.category),
        price: Number(productData.price),
        stock: Number(productData.stock),
        lowStockThreshold: Number(productData.lowStockThreshold),
        createdAt: getCurrentTimestamp(),
        updatedAt: getCurrentTimestamp()
    };

    const validation = validateProduct(product, {
        existingProducts: products
    });

    if (!validation.isValid) {
        return {
            success: false,
            errors: validation.errors
        };
    }

    const updatedProducts = [...products, product];

    const collectionValidation =
        validateProductCollection(updatedProducts);

    if (!collectionValidation.isValid) {
        return {
            success: false,
            errors: collectionValidation.errors
        };
    }

    saveCollection(STORAGE_KEYS.PRODUCTS, updatedProducts);

    logActivity({
        type: ACTIVITY_TYPES.PRODUCT_CREATED,
        description: `Created product: ${product.name}`,
        entityType: "product",
        entityId: product.id,
        details: {
            sku: product.sku,
            category: product.category,
            initialStock: product.stock
        },
        createdAt: product.createdAt
    });

    return {
        success: true,
        product
    };
}


/* --------------------------------------------
   4. UPDATE PRODUCT
-------------------------------------------- */

export function updateProduct(productId, productData) {
    const products = getAllProducts();

    const existingProduct = products.find(
        (product) => product.id === productId
    );

    if (!existingProduct) {
        return {
            success: false,
            errors: ["Product not found."]
        };
    }

    const updatedProduct = {
        ...existingProduct,
        name: normalizeText(productData.name),
        sku: normalizeText(productData.sku).toUpperCase(),
        category: normalizeText(productData.category),
        price: Number(productData.price),
        stock: Number(productData.stock),
        lowStockThreshold: Number(productData.lowStockThreshold),
        updatedAt: getCurrentTimestamp()
    };

    const validation = validateProduct(updatedProduct, {
        existingProducts: products,
        excludeProductId: productId
    });

    if (!validation.isValid) {
        return {
            success: false,
            errors: validation.errors
        };
    }

    const updatedProducts = products.map((product) => {
        return product.id === productId
            ? updatedProduct
            : product;
    });

    const collectionValidation =
        validateProductCollection(updatedProducts);

    if (!collectionValidation.isValid) {
        return {
            success: false,
            errors: collectionValidation.errors
        };
    }

    saveCollection(STORAGE_KEYS.PRODUCTS, updatedProducts);

    const changedFields = [
        "name",
        "sku",
        "category",
        "price",
        "stock",
        "lowStockThreshold"
    ].filter((field) => existingProduct[field] !== updatedProduct[field]);

    logActivity({
        type: ACTIVITY_TYPES.PRODUCT_UPDATED,
        description: `Updated product: ${updatedProduct.name}`,
        entityType: "product",
        entityId: updatedProduct.id,
        details: {
            changedFields,
            previousName: existingProduct.name,
            currentName: updatedProduct.name
        },
        createdAt: updatedProduct.updatedAt
    });

    return {
        success: true,
        product: updatedProduct
    };
}


/* --------------------------------------------
   5. DELETE PRODUCT
-------------------------------------------- */

/**
 * Deletes only the product record.
 *
 * Historical order snapshots and inventory
 * movement records are intentionally preserved.
 */

export function deleteProduct(productId) {
    const products = getAllProducts();

    const existingProduct = products.find(
        (product) => product.id === productId
    );

    if (!existingProduct) {
        return {
            success: false,
            errors: ["Product not found."]
        };
    }

    const updatedProducts = products.filter(
        (product) => product.id !== productId
    );

    saveCollection(STORAGE_KEYS.PRODUCTS, updatedProducts);

    return {
        success: true,
        product: existingProduct
    };
}


/* --------------------------------------------
   6. SEARCH PRODUCTS
-------------------------------------------- */

export function searchProducts(searchTerm = "") {
    const products = getAllProducts();

    const normalizedSearch = normalizeText(searchTerm).toLowerCase();

    if (!normalizedSearch) {
        return products;
    }

    return products.filter((product) => {
        return (
            product.name.toLowerCase().includes(normalizedSearch) ||
            product.sku.toLowerCase().includes(normalizedSearch)
        );
    });
}


/* --------------------------------------------
   7. FILTER PRODUCTS BY CATEGORY
-------------------------------------------- */

export function filterProductsByCategory(category = "all") {
    const products = getAllProducts();

    if (!category || category === "all") {
        return products;
    }

    return products.filter((product) => {
        return product.category === category;
    });
}


/* --------------------------------------------
   8. SORT PRODUCTS
-------------------------------------------- */

/**
 * Supported sort fields:
 * name, price, stock, createdAt
 *
 * Supported directions:
 * asc, desc
 */

export function sortProducts(
    products,
    field = "name",
    direction = "asc"
) {
    if (!Array.isArray(products)) {
        return [];
    }

    const allowedFields = [
        "name",
        "price",
        "stock",
        "createdAt"
    ];

    if (!allowedFields.includes(field)) {
        return [...products];
    }

    const sortDirection = direction === "desc" ? -1 : 1;

    return [...products].sort((first, second) => {
        const firstValue = first[field];
        const secondValue = second[field];

        if (
            typeof firstValue === "number" &&
            typeof secondValue === "number"
        ) {
            return (firstValue - secondValue) * sortDirection;
        }

        return String(firstValue ?? "").localeCompare(
            String(secondValue ?? "")
        ) * sortDirection;
    });
}


/* --------------------------------------------
   9. GET PRODUCT CATEGORIES
-------------------------------------------- */

export function getProductCategories() {
    const products = getAllProducts();

    return [...new Set(
        products
            .map((product) => product.category)
            .filter(Boolean)
    )].sort((first, second) => first.localeCompare(second));
}


/* --------------------------------------------
   10. GET PRODUCTS WITH FILTERS
-------------------------------------------- */

/**
 * Combines search, category filtering,
 * and sorting into one reusable function.
 */

export function getProducts(options = {}) {
    const {
        search = "",
        category = "all",
        sortBy = "name",
        sortDirection = "asc"
    } = options;

    let products = searchProducts(search);

    if (category && category !== "all") {
        products = products.filter(
            (product) => product.category === category
        );
    }

    return sortProducts(
        products,
        sortBy,
        sortDirection
    );
}