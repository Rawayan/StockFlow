
/* ============================================
   STOCKFLOW - VALIDATION UTILITIES
   STEP 07: SHARED UTILITIES & VALIDATION
============================================ */

import { normalizeText, isDuplicateValue } from "./helpers.js";


/* --------------------------------------------
   1. VALIDATION RESULT HELPER
-------------------------------------------- */

function createValidationResult(errors = []) {
    return {
        isValid: errors.length === 0,
        errors
    };
}


/* --------------------------------------------
   2. REQUIRED TEXT VALIDATION
-------------------------------------------- */

export function validateRequiredText(value, fieldName) {
    const normalizedValue = normalizeText(value);

    if (!normalizedValue) {
        return `${fieldName} is required.`;
    }

    return null;
}


/* --------------------------------------------
   3. EMAIL VALIDATION
-------------------------------------------- */

export function validateEmail(email) {
    const normalizedEmail = normalizeText(email).toLowerCase();

    if (!normalizedEmail) {
        return "Email address is required.";
    }

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailPattern.test(normalizedEmail)) {
        return "Please enter a valid email address.";
    }

    return null;
}


/* --------------------------------------------
   4. PRICE VALIDATION
-------------------------------------------- */

export function validatePrice(price) {
    if (
        price === "" ||
        price === null ||
        price === undefined
    ) {
        return "Price is required.";
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) {
        return "Price must be a valid number.";
    }

    if (numericPrice <= 0) {
        return "Price must be greater than zero.";
    }

    return null;
}


/* --------------------------------------------
   5. NON-NEGATIVE INTEGER VALIDATION
-------------------------------------------- */

export function validateNonNegativeInteger(value, fieldName) {
    if (
        value === "" ||
        value === null ||
        value === undefined
    ) {
        return `${fieldName} is required.`;
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
        return `${fieldName} must be a valid number.`;
    }

    if (!Number.isInteger(numericValue)) {
        return `${fieldName} must be a whole number.`;
    }

    if (numericValue < 0) {
        return `${fieldName} cannot be negative.`;
    }

    return null;
}


/* --------------------------------------------
   6. POSITIVE INTEGER VALIDATION
-------------------------------------------- */

export function validatePositiveInteger(value, fieldName) {
    const error = validateNonNegativeInteger(value, fieldName);

    if (error) {
        return error;
    }

    if (Number(value) <= 0) {
        return `${fieldName} must be greater than zero.`;
    }

    return null;
}


/* --------------------------------------------
   7. PRODUCT VALIDATION
-------------------------------------------- */

/**
 * Validates product fields.
 *
 * Expected product:
 * {
 *   name,
 *   sku,
 *   category,
 *   price,
 *   stock,
 *   lowStockThreshold
 * }
 *
 * options.existingProducts is used for SKU
 * uniqueness validation.
 *
 * options.excludeProductId is used during edits.
 */

export function validateProduct(product, options = {}) {
    const errors = [];

    if (!product || typeof product !== "object") {
        return createValidationResult([
            "Product information is required."
        ]);
    }

    const nameError = validateRequiredText(
        product.name,
        "Product name"
    );

    if (nameError) {
        errors.push(nameError);
    }

    const skuError = validateRequiredText(
        product.sku,
        "SKU"
    );

    if (skuError) {
        errors.push(skuError);
    }

    const categoryError = validateRequiredText(
        product.category,
        "Category"
    );

    if (categoryError) {
        errors.push(categoryError);
    }

    const priceError = validatePrice(product.price);

    if (priceError) {
        errors.push(priceError);
    }

    const stockError = validateNonNegativeInteger(
        product.stock,
        "Stock quantity"
    );

    if (stockError) {
        errors.push(stockError);
    }

    const thresholdError = validateNonNegativeInteger(
        product.lowStockThreshold,
        "Low-stock threshold"
    );

    if (thresholdError) {
        errors.push(thresholdError);
    }

    const existingProducts = Array.isArray(options.existingProducts)
        ? options.existingProducts
        : [];

    const normalizedSKU = normalizeText(product.sku);

    if (
        normalizedSKU &&
        isDuplicateValue(
            existingProducts,
            "sku",
            normalizedSKU,
            options.excludeProductId ?? null
        )
    ) {
        errors.push("A product with this SKU already exists.");
    }

    return createValidationResult(errors);
}


/* --------------------------------------------
   8. CUSTOMER VALIDATION
-------------------------------------------- */

export function validateCustomer(customer) {
    const errors = [];

    if (!customer || typeof customer !== "object") {
        return createValidationResult([
            "Customer information is required."
        ]);
    }

    const nameError = validateRequiredText(
        customer.name,
        "Customer name"
    );

    if (nameError) {
        errors.push(nameError);
    }

    const emailError = validateEmail(customer.email);

    if (emailError) {
        errors.push(emailError);
    }

    return createValidationResult(errors);
}


/* --------------------------------------------
   9. ORDER ITEM VALIDATION
-------------------------------------------- */

export function validateOrderItem(item) {
    const errors = [];

    if (!item || typeof item !== "object") {
        return createValidationResult([
            "Order item information is required."
        ]);
    }

    const productIdError = validateRequiredText(
        item.productId,
        "Product ID"
    );

    if (productIdError) {
        errors.push(productIdError);
    }

    const quantityError = validatePositiveInteger(
        item.quantity,
        "Order quantity"
    );

    if (quantityError) {
        errors.push(quantityError);
    }

    return createValidationResult(errors);
}


/* --------------------------------------------
   10. INVENTORY ADJUSTMENT VALIDATION
-------------------------------------------- */

export function validateInventoryAdjustment(adjustment) {
    const errors = [];

    if (!adjustment || typeof adjustment !== "object") {
        return createValidationResult([
            "Inventory adjustment information is required."
        ]);
    }

    const productIdError = validateRequiredText(
        adjustment.productId,
        "Product ID"
    );

    if (productIdError) {
        errors.push(productIdError);
    }

    const quantityError = validatePositiveInteger(
        adjustment.quantity,
        "Adjustment quantity"
    );

    if (quantityError) {
        errors.push(quantityError);
    }

    const allowedTypes = ["increase", "decrease"];

    if (!allowedTypes.includes(adjustment.type)) {
        errors.push(
            "Adjustment type must be either increase or decrease."
        );
    }

    const reasonError = validateRequiredText(
        adjustment.reason,
        "Adjustment reason"
    );

    if (reasonError) {
        errors.push(reasonError);
    }

    return createValidationResult(errors);
}


/* --------------------------------------------
   11. COLLECTION CONSISTENCY VALIDATION
-------------------------------------------- */

/**
 * Checks whether a product collection has
 * unique, non-empty IDs and SKUs.
 *
 * This is a data-integrity check, not a
 * replacement for validating individual input.
 */

export function validateProductCollection(products) {
    const errors = [];

    if (!Array.isArray(products)) {
        return createValidationResult([
            "Products must be an array."
        ]);
    }

    const seenIds = new Set();
    const seenSKUs = new Set();

    products.forEach((product, index) => {
        if (!product || typeof product !== "object") {
            errors.push(`Product at index ${index} is invalid.`);
            return;
        }

        const id = normalizeText(product.id);
        const sku = normalizeText(product.sku).toLowerCase();

        if (!id) {
            errors.push(`Product at index ${index} has no ID.`);
        } else if (seenIds.has(id)) {
            errors.push(`Duplicate product ID found: ${id}.`);
        } else {
            seenIds.add(id);
        }

        if (!sku) {
            errors.push(`Product at index ${index} has no SKU.`);
        } else if (seenSKUs.has(sku)) {
            errors.push(`Duplicate product SKU found: ${sku}.`);
        } else {
            seenSKUs.add(sku);
        }

        const productResult = validateProduct(product);

        productResult.errors.forEach((error) => {
            errors.push(`Product "${id || index}": ${error}`);
        });
    });

    return createValidationResult(errors);
}
