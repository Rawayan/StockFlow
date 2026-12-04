# StockFlow - Data Model Documentation

## 1. Product

Fields:

- id: string
- name: string
- sku: string
- category: string
- price: number
- stock: number
- lowStockThreshold: number
- createdAt: string
- updatedAt: string

Rules:

- ID must be unique.
- SKU must be unique.
- Price must be greater than zero.
- Stock cannot be negative.
- Low-stock threshold cannot be negative.

## 2. Stock Movement

Fields:

- id: string
- productId: string
- productName: string
- type: string
- quantity: number
- previousStock: number
- newStock: number
- reason: string
- referenceId: string | null
- createdAt: string

Movement types:

- increase
- decrease
- order

## 3. Order

Fields:

- id: string
- orderNumber: string
- customer: object
- items: array
- totalAmount: number
- status: string
- createdAt: string
- updatedAt: string
- cancelledAt: string | null

Order statuses:

- Pending
- Processing
- Completed
- Cancelled

## 4. Order Item

Fields:

- productId: string
- productName: string
- sku: string
- quantity: number
- unitPrice: number
- subtotal: number

## 5. Activity

Fields:

- id: string
- type: string
- description: string
- entityType: string
- entityId: string
- createdAt: string

Activity types:

- PRODUCT_CREATED
- PRODUCT_UPDATED
- INVENTORY_ADJUSTED
- ORDER_CREATED
- ORDER_STATUS_CHANGED
- ORDER_CANCELLED

## 6. LocalStorage Collections

- stockflow_products
- stockflow_orders
- stockflow_stock_movements
- stockflow_activities

Each collection stores JSON serialized arrays.

## 7. Important Business Rules

1. Stock must never become negative.
2. Orders must have sufficient stock.
3. Order creation reduces stock.
4. Order cancellation restores stock.
5. Duplicate cancellation cannot restore stock twice.
6. Completed orders cannot return to Pending.
7. Historical order prices remain unchanged.
8. Deleted products must not destroy historical order details.

## 8. Revenue Calculation Convention

Dashboard revenue is calculated from
completed orders only.

Pending and cancelled orders are excluded.