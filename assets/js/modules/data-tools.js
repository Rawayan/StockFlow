/* ============================================
   STOCKFLOW - DATA IMPORT & EXPORT
   CSV PRODUCT IMPORT AND BUSINESS REPORTS
============================================ */

import {
    getAllProducts,
    addProduct
} from "../services/product-service.js";

import {
    refreshProductsPage
} from "./products.js";

import {
    getCollection,
    STORAGE_KEYS
} from "../services/storage.js";

import {
    validateProduct
} from "../utils/validators.js";

import {
    normalizeText,
    showNotification
} from "../utils/helpers.js";


/* --------------------------------------------
   1. CONFIGURATION
-------------------------------------------- */

const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024;

const REQUIRED_FIELDS = [
    "name",
    "sku",
    "category",
    "price",
    "stock",
    "lowstockthreshold"
];


/* --------------------------------------------
   2. CSV PARSER
-------------------------------------------- */

/**
 * Parses CSV text while supporting:
 * - Quoted values
 * - Commas inside quoted values
 * - Escaped double quotes
 * - Windows and Unix line endings
 * - UTF-8 BOM
 */

function parseCSV(csvText) {
    const text = String(csvText ?? "").replace(/^\uFEFF/, "");

    const rows = [];

    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let index = 0; index < text.length; index += 1) {
        const character = text[index];
        const nextCharacter = text[index + 1];

        if (character === '"') {
            if (insideQuotes && nextCharacter === '"') {
                value += '"';
                index += 1;
            } else {
                insideQuotes = !insideQuotes;
            }

            continue;
        }

        if (character === "," && !insideQuotes) {
            row.push(value);
            value = "";
            continue;
        }

        if (
            (character === "\n" || character === "\r") &&
            !insideQuotes
        ) {
            if (character === "\r" && nextCharacter === "\n") {
                index += 1;
            }

            row.push(value);
            value = "";

            if (row.some((cell) => cell.trim() !== "")) {
                rows.push(row);
            }

            row = [];
            continue;
        }

        value += character;
    }

    if (insideQuotes) {
        throw new Error(
            "The CSV file contains an unclosed quoted value."
        );
    }

    row.push(value);

    if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
    }

    if (rows.length < 2) {
        throw new Error(
            "The CSV file must contain a header and at least one product."
        );
    }

    return rows;
}


/* --------------------------------------------
   3. CSV HEADER NORMALIZATION
-------------------------------------------- */

function normalizeHeader(header) {
    return String(header ?? "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]/g, "");
}


/* --------------------------------------------
   4. SPREADSHEET FORMULA PROTECTION
-------------------------------------------- */

function protectSpreadsheetFormula(value) {
    const stringValue = String(value ?? "");

    if (/^[\s]*[=+\-@]/.test(stringValue)) {
        return `'${stringValue}`;
    }

    return stringValue;
}


/* --------------------------------------------
   5. CSV CELL ESCAPING
-------------------------------------------- */

function escapeCSVCell(value) {
    const safeValue = protectSpreadsheetFormula(value);

    return `"${safeValue.replace(/"/g, '""')}"`;
}


/* --------------------------------------------
   6. CSV GENERATOR
-------------------------------------------- */

function createCSV(headers, records) {
    const headerLine = headers
        .map(escapeCSVCell)
        .join(",");

    const dataLines = records.map((record) => {
        return headers
            .map((header) => escapeCSVCell(record[header]))
            .join(",");
    });

    return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`;
}


/* --------------------------------------------
   7. DOWNLOAD CSV FILE
-------------------------------------------- */

function downloadCSV(filename, csvContent) {
    const blob = new Blob(
        [csvContent],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const objectURL = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = objectURL;
    link.download = filename;
    link.style.display = "none";

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
        URL.revokeObjectURL(objectURL);
    }, 1000);
}


/* --------------------------------------------
   8. FILE DATE
-------------------------------------------- */

function getFileDate() {
    return new Date().toISOString().slice(0, 10);
}


/* --------------------------------------------
   9. VALIDATE CSV HEADERS
-------------------------------------------- */

function getCSVColumnIndexes(headers) {
    const normalizedHeaders = headers.map(normalizeHeader);

    const missingFields = REQUIRED_FIELDS.filter(
        (field) => !normalizedHeaders.includes(field)
    );

    if (missingFields.length > 0) {
        throw new Error(
            `Missing required CSV columns: ${missingFields.join(", ")}`
        );
    }

    return Object.fromEntries(
        REQUIRED_FIELDS.map((field) => [
            field,
            normalizedHeaders.indexOf(field)
        ])
    );
}


/* --------------------------------------------
   10. VALIDATE IMPORTED PRODUCTS
-------------------------------------------- */

/**
 * Validate every row before saving any product.
 *
 * This prevents normal validation errors from
 * causing only part of the CSV to be imported.
 */

function validateImportedProducts(rows) {
    const columnIndexes = getCSVColumnIndexes(rows[0]);

    const existingProducts = getAllProducts();

    const stagedProducts = [...existingProducts];

    const validProducts = [];

    const errors = [];

    rows.slice(1).forEach((cells, index) => {
        const rowNumber = index + 2;

        const product = {
            name: normalizeText(
                cells[columnIndexes.name] ?? ""
            ),

            sku: normalizeText(
                cells[columnIndexes.sku] ?? ""
            ).toUpperCase(),

            category: normalizeText(
                cells[columnIndexes.category] ?? ""
            ),

            price: String(
                cells[columnIndexes.price] ?? ""
            ).trim(),

            stock: String(
                cells[columnIndexes.stock] ?? ""
            ).trim(),

            lowStockThreshold: String(
                cells[columnIndexes.lowstockthreshold] ?? ""
            ).trim()
        };

        if (
            Object.values(product).every(
                (value) => String(value).trim() === ""
            )
        ) {
            return;
        }

        const validation = validateProduct(product, {
            existingProducts: stagedProducts
        });

        if (!validation.isValid) {
            errors.push(
                `Row ${rowNumber}: ${validation.errors.join(" ")}`
            );

            return;
        }

        const normalizedProduct = {
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: Number(product.price),
            stock: Number(product.stock),
            lowStockThreshold: Number(product.lowStockThreshold)
        };

        validProducts.push(normalizedProduct);

        /*
         * Include the staged product in the next
         * validation so duplicate SKUs within the
         * same CSV file are also rejected.
         */

        stagedProducts.push({
            ...normalizedProduct,
            id: `CSV-STAGED-${rowNumber}`
        });
    });

    if (errors.length > 0) {
        throw new Error(
            `Import cancelled. Please correct these errors:\n\n${errors.join("\n")}`
        );
    }

    if (validProducts.length === 0) {
        throw new Error(
            "No valid products were found in the CSV file."
        );
    }

    return validProducts;
}


/* --------------------------------------------
   11. IMPORT PRODUCTS
-------------------------------------------- */

async function importProductsFromCSV(file) {
    if (!file) {
        return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
        throw new Error(
            "Please select a CSV file."
        );
    }

    if (file.size > MAX_IMPORT_FILE_SIZE) {
        throw new Error(
            "The CSV file is too large. Maximum allowed size is 5 MB."
        );
    }

    const csvText = await file.text();

    const rows = parseCSV(csvText);

    const productsToImport = validateImportedProducts(rows);

    let importedCount = 0;

    for (const product of productsToImport) {
        const result = addProduct(product);

        if (!result.success) {
            throw new Error(
                `Import stopped after ${importedCount} products. ${
                    (result.errors ?? []).join(" ")
                }`
            );
        }

        importedCount += 1;
    }

    refreshProductsPage();

    showNotification(
        `${importedCount} product${importedCount === 1 ? "" : "s"} imported successfully.`,
        "success"
    );
}


/* --------------------------------------------
   12. EXPORT PRODUCTS
-------------------------------------------- */

function exportProductsCSV() {
    const products = getAllProducts();

    if (products.length === 0) {
        showNotification(
            "There are no products to export.",
            "warning"
        );

        return;
    }

    const headers = [
        "id",
        "name",
        "sku",
        "category",
        "price",
        "stock",
        "lowStockThreshold",
        "createdAt",
        "updatedAt"
    ];

    const records = products.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
    }));

    const csvContent = createCSV(headers, records);

    downloadCSV(
        `stockflow-products-${getFileDate()}.csv`,
        csvContent
    );

    showNotification(
        "Product report exported successfully.",
        "success"
    );
}


/* --------------------------------------------
   13. EXPORT INVENTORY
-------------------------------------------- */

function exportInventoryCSV() {
    const products = getAllProducts();

    if (products.length === 0) {
        showNotification(
            "There is no inventory to export.",
            "warning"
        );

        return;
    }

    const headers = [
        "id",
        "name",
        "sku",
        "category",
        "price",
        "stock",
        "lowStockThreshold",
        "stockValue",
        "stockStatus",
        "updatedAt"
    ];

    const records = products.map((product) => {
        const stock = Number(product.stock);

        const threshold = Number(
            product.lowStockThreshold
        );

        let stockStatus = "In Stock";

        if (stock === 0) {
            stockStatus = "Out of Stock";
        } else if (stock <= threshold) {
            stockStatus = "Low Stock";
        }

        return {
            id: product.id,
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: Number(product.price).toFixed(2),
            stock,
            lowStockThreshold: threshold,

            stockValue: (
                Number(product.price) * stock
            ).toFixed(2),

            stockStatus,
            updatedAt: product.updatedAt
        };
    });

    const csvContent = createCSV(headers, records);

    downloadCSV(
        `stockflow-inventory-${getFileDate()}.csv`,
        csvContent
    );

    showNotification(
        "Inventory report exported successfully.",
        "success"
    );
}


/* --------------------------------------------
   14. EXPORT ORDERS
-------------------------------------------- */

function exportOrdersCSV() {
    const orders = getCollection(
        STORAGE_KEYS.ORDERS
    );

    if (orders.length === 0) {
        showNotification(
            "There are no orders to export.",
            "warning"
        );

        return;
    }

    const headers = [
        "id",
        "orderNumber",
        "customerName",
        "customerEmail",
        "items",
        "totalAmount",
        "status",
        "createdAt",
        "updatedAt",
        "cancelledAt"
    ];

    const records = orders.map((order) => ({
        id: order.id,

        orderNumber: order.orderNumber,

        customerName: order.customer?.name ?? "",

        customerEmail: order.customer?.email ?? "",

        items: (order.items ?? []).map((item) => {
            const productName =
                item.productName ||
                item.name ||
                "Unknown product";

            return `${productName} (${item.sku ?? "No SKU"}) x ${item.quantity}`;
        }).join("; "),

        totalAmount: Number(
            order.totalAmount ?? 0
        ).toFixed(2),

        status: order.status,

        createdAt: order.createdAt,

        updatedAt: order.updatedAt,

        cancelledAt: order.cancelledAt ?? ""
    }));

    const csvContent = createCSV(headers, records);

    downloadCSV(
        `stockflow-orders-${getFileDate()}.csv`,
        csvContent
    );

    showNotification(
        "Order report exported successfully.",
        "success"
    );
}


/* --------------------------------------------
   15. CREATE CSV IMPORT / EXPORT CONTROLS
-------------------------------------------- */

function initializeDataTools() {
    const actionsContainer = document.querySelector(
        "#products-view .section-actions"
    );

    if (!actionsContainer) {
        console.error(
            "StockFlow: Product actions container was not found."
        );

        return;
    }

    if (document.getElementById("csv-import-button")) {
        return;
    }

    const controls = document.createElement("div");

    controls.className = "data-tools-controls";

    controls.innerHTML = `
        <input
            type="file"
            id="product-csv-input"
            accept=".csv,text/csv"
            hidden
        >

        <button
            type="button"
            class="secondary-button"
            id="csv-import-button"
        >
            Import CSV
        </button>

        <button
            type="button"
            class="secondary-button"
            id="csv-export-products-button"
        >
            Export Products
        </button>

        <button
            type="button"
            class="secondary-button"
            id="csv-export-inventory-button"
        >
            Export Inventory
        </button>

        <button
            type="button"
            class="secondary-button"
            id="csv-export-orders-button"
        >
            Export Orders
        </button>

        <p class="data-tools-hint">
            CSV columns: name, sku, category, price, stock, lowStockThreshold
        </p>
    `;

    actionsContainer.prepend(controls);

    const fileInput = controls.querySelector(
        "#product-csv-input"
    );

    const importButton = controls.querySelector(
        "#csv-import-button"
    );

    importButton.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];

        if (!file) {
            return;
        }

        importButton.disabled = true;
        importButton.textContent = "Importing...";

        try {
            await importProductsFromCSV(file);

        } catch (error) {
            console.error(
                "StockFlow CSV import error:",
                error
            );

            showNotification(
                error.message || "Unable to import the CSV file.",
                "error",
                10000
            );

        } finally {
            fileInput.value = "";
            importButton.disabled = false;
            importButton.textContent = "Import CSV";
        }
    });

    controls.querySelector(
        "#csv-export-products-button"
    ).addEventListener("click", exportProductsCSV);

    controls.querySelector(
        "#csv-export-inventory-button"
    ).addEventListener("click", exportInventoryCSV);

    controls.querySelector(
        "#csv-export-orders-button"
    ).addEventListener("click", exportOrdersCSV);
}


/* --------------------------------------------
   16. MODULE INITIALIZATION
-------------------------------------------- */

initializeDataTools();

console.info(
    "StockFlow: CSV import and export tools initialized."
);