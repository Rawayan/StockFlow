
/* ============================================
   STOCKFLOW - INITIAL SEED DATA
   STEP 06: LOCALSTORAGE & DATA PERSISTENCE
============================================ */

/*
 * These records are only inserted when the
 * corresponding LocalStorage key does not exist.
 *
 * Existing user data will not be overwritten.
 */

export const seedProducts = [
    {
        id: "PRD-1001",
        name: "Wireless Mouse",
        sku: "WM-001",
        category: "Electronics",
        price: 25.99,
        stock: 45,
        lowStockThreshold: 10,
        createdAt: "2026-11-20T09:00:00.000Z",
        updatedAt: "2026-11-20T09:00:00.000Z"
    },
    {
        id: "PRD-1002",
        name: "Mechanical Keyboard",
        sku: "MK-002",
        category: "Electronics",
        price: 79.99,
        stock: 8,
        lowStockThreshold: 10,
        createdAt: "2026-11-21T10:00:00.000Z",
        updatedAt: "2026-12-01T11:30:00.000Z"
    },
    {
        id: "PRD-1003",
        name: "USB-C Hub",
        sku: "UCH-003",
        category: "Accessories",
        price: 39.50,
        stock: 0,
        lowStockThreshold: 5,
        createdAt: "2026-11-22T08:30:00.000Z",
        updatedAt: "2026-12-02T14:00:00.000Z"
    },
    {
        id: "PRD-1004",
        name: "Laptop Stand",
        sku: "LS-004",
        category: "Accessories",
        price: 32.00,
        stock: 24,
        lowStockThreshold: 8,
        createdAt: "2026-11-23T12:00:00.000Z",
        updatedAt: "2026-11-23T12:00:00.000Z"
    },
    {
        id: "PRD-1005",
        name: "Wireless Headphones",
        sku: "WH-005",
        category: "Audio",
        price: 89.99,
        stock: 15,
        lowStockThreshold: 5,
        createdAt: "2026-11-24T09:30:00.000Z",
        updatedAt: "2026-11-24T09:30:00.000Z"
    },
    {
        id: "PRD-1006",
        name: "Webcam HD",
        sku: "WC-006",
        category: "Electronics",
        price: 54.99,
        stock: 3,
        lowStockThreshold: 5,
        createdAt: "2026-11-25T13:00:00.000Z",
        updatedAt: "2026-12-03T10:15:00.000Z"
    }
];


/* --------------------------------------------
   SAMPLE ORDERS
-------------------------------------------- */

export const seedOrders = [
    {
        id: "ORD-1001",
        orderNumber: "SF-1001",

        customer: {
            name: "Alex Johnson",
            email: "alex@example.com"
        },

        items: [
            {
                productId: "PRD-1001",
                name: "Wireless Mouse",
                sku: "WM-001",
                quantity: 2,
                unitPrice: 25.99,
                subtotal: 51.98
            },
            {
                productId: "PRD-1004",
                name: "Laptop Stand",
                sku: "LS-004",
                quantity: 1,
                unitPrice: 32.00,
                subtotal: 32.00
            }
        ],

        totalAmount: 83.98,
        status: "Completed",
        createdAt: "2026-11-26T09:30:00.000Z",
        updatedAt: "2026-11-27T12:00:00.000Z",
        cancelledAt: null
    },

    {
        id: "ORD-1002",
        orderNumber: "SF-1002",

        customer: {
            name: "Sarah Williams",
            email: "sarah@example.com"
        },

        items: [
            {
                productId: "PRD-1002",
                name: "Mechanical Keyboard",
                sku: "MK-002",
                quantity: 2,
                unitPrice: 79.99,
                subtotal: 159.98
            }
        ],

        totalAmount: 159.98,
        status: "Processing",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-02T09:00:00.000Z",
        cancelledAt: null
    },

    {
        id: "ORD-1003",
        orderNumber: "SF-1003",

        customer: {
            name: "Michael Brown",
            email: "michael@example.com"
        },

        items: [
            {
                productId: "PRD-1005",
                name: "Wireless Headphones",
                sku: "WH-005",
                quantity: 1,
                unitPrice: 89.99,
                subtotal: 89.99
            }
        ],

        totalAmount: 89.99,
        status: "Pending",
        createdAt: "2026-12-03T11:15:00.000Z",
        updatedAt: "2026-12-03T11:15:00.000Z",
        cancelledAt: null
    },

    {
        id: "ORD-1004",
        orderNumber: "SF-1004",

        customer: {
            name: "Emily Davis",
            email: "emily@example.com"
        },

        items: [
            {
                productId: "PRD-1001",
                name: "Wireless Mouse",
                sku: "WM-001",
                quantity: 1,
                unitPrice: 25.99,
                subtotal: 25.99
            }
        ],

        totalAmount: 25.99,
        status: "Cancelled",
        createdAt: "2026-12-02T15:00:00.000Z",
        updatedAt: "2026-12-03T08:00:00.000Z",
        cancelledAt: "2026-12-03T08:00:00.000Z"
    }
];


/* --------------------------------------------
   SAMPLE INVENTORY MOVEMENTS
-------------------------------------------- */

export const seedStockMovements = [
    {
        id: "MOV-1001",
        productId: "PRD-1001",
        productName: "Wireless Mouse",
        type: "decrease",
        quantity: 2,
        previousStock: 47,
        newStock: 45,
        reason: "Order fulfilled",
        referenceId: "ORD-1001",
        createdAt: "2026-11-27T12:00:00.000Z"
    },
    {
        id: "MOV-1002",
        productId: "PRD-1004",
        productName: "Laptop Stand",
        type: "decrease",
        quantity: 1,
        previousStock: 25,
        newStock: 24,
        reason: "Order fulfilled",
        referenceId: "ORD-1001",
        createdAt: "2026-11-27T12:00:00.000Z"
    },
    {
        id: "MOV-1003",
        productId: "PRD-1002",
        productName: "Mechanical Keyboard",
        type: "decrease",
        quantity: 2,
        previousStock: 10,
        newStock: 8,
        reason: "Order created",
        referenceId: "ORD-1002",
        createdAt: "2026-12-01T10:00:00.000Z"
    },
    {
        id: "MOV-1004",
        productId: "PRD-1003",
        productName: "USB-C Hub",
        type: "decrease",
        quantity: 5,
        previousStock: 5,
        newStock: 0,
        reason: "Inventory adjustment",
        referenceId: null,
        createdAt: "2026-12-02T14:00:00.000Z"
    },
    {
        id: "MOV-1005",
        productId: "PRD-1006",
        productName: "Webcam HD",
        type: "decrease",
        quantity: 2,
        previousStock: 5,
        newStock: 3,
        reason: "Inventory adjustment",
        referenceId: null,
        createdAt: "2026-12-03T10:15:00.000Z"
    }
];


/* --------------------------------------------
   SAMPLE ACTIVITY RECORDS
-------------------------------------------- */

export const seedActivities = [
    {
        id: "ACT-1001",
        type: "PRODUCT_CREATED",
        description: "Created product: Wireless Mouse",
        entityType: "product",
        entityId: "PRD-1001",
        createdAt: "2026-11-20T09:00:00.000Z"
    },
    {
        id: "ACT-1002",
        type: "PRODUCT_CREATED",
        description: "Created product: Mechanical Keyboard",
        entityType: "product",
        entityId: "PRD-1002",
        createdAt: "2026-11-21T10:00:00.000Z"
    },
    {
        id: "ACT-1003",
        type: "ORDER_CREATED",
        description: "Created order: SF-1001",
        entityType: "order",
        entityId: "ORD-1001",
        createdAt: "2026-11-26T09:30:00.000Z"
    },
    {
        id: "ACT-1004",
        type: "ORDER_STATUS_CHANGED",
        description: "Order SF-1001 status changed to Completed",
        entityType: "order",
        entityId: "ORD-1001",
        createdAt: "2026-11-27T12:00:00.000Z"
    },
    {
        id: "ACT-1005",
        type: "INVENTORY_ADJUSTED",
        description: "Adjusted stock for Mechanical Keyboard",
        entityType: "product",
        entityId: "PRD-1002",
        createdAt: "2026-12-01T10:00:00.000Z"
    },
    {
        id: "ACT-1006",
        type: "ORDER_CREATED",
        description: "Created order: SF-1002",
        entityType: "order",
        entityId: "ORD-1002",
        createdAt: "2026-12-01T10:00:00.000Z"
    },
    {
        id: "ACT-1007",
        type: "ORDER_CANCELLED",
        description: "Cancelled order: SF-1004",
        entityType: "order",
        entityId: "ORD-1004",
        createdAt: "2026-12-03T08:00:00.000Z"
    }
];


/* --------------------------------------------
   EXPORT ALL SEED DATA
-------------------------------------------- */

export const seedData = {
    products: seedProducts,
    orders: seedOrders,
    stockMovements: seedStockMovements,
    activities: seedActivities
};
