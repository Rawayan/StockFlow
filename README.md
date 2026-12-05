
# StockFlow – Smart Inventory & Order Management System

StockFlow is a browser-based inventory and order management application built with HTML5, CSS3, Vanilla JavaScript (ES6+), and LocalStorage.

It helps businesses manage products, monitor inventory, process customer orders, track activities, and review business performance through a dashboard.

## Screenshots

| Dashboard | Products |
| --- | --- |
| ![Dashboard in light mode](screenshots/dashboard-light.png) | ![Products in light mode](screenshots/products-light.png) |

| Inventory | Orders |
| --- | --- |
| ![Inventory in light mode](screenshots/inventory-light.png) | ![Orders in light mode](screenshots/orders-light.png) |

| Activity | Dashboard dark mode |
| --- | --- |
| ![Activity in light mode](screenshots/activity-light.png) | ![Dashboard in dark mode](screenshots/dashboard-dark.png) |

## Features

### 1. Dashboard
- Total product count
- Total order count
- Total revenue from completed orders
- Low-stock product count
- Recent orders
- Top-selling products
- Automatically refreshed dashboard statistics

### 2. Product Management
- Add new products
- Edit existing products
- Delete products with confirmation
- Search by product name or SKU
- Filter by category
- Sort by name, price, and stock
- Validate product information
- Prevent duplicate SKUs

Each product contains:
- Product ID
- Product name
- SKU
- Category
- Price
- Stock quantity
- Low-stock threshold
- Creation timestamp
- Last updated timestamp

### 3. Inventory Management
- View current stock levels
- Increase stock quantities
- Decrease stock quantities
- Configure low-stock thresholds
- Identify low-stock products
- Identify out-of-stock products
- Review stock adjustment history
- Prevent negative inventory

### 4. Order Management
- Create customer orders
- Add multiple products to an order
- View order details
- Search orders
- Filter orders by status
- Update order statuses
- Cancel orders
- Automatically deduct inventory when an order is created
- Restore inventory when an order is cancelled
- Prevent duplicate stock restoration
- Prevent Completed orders from returning to Pending

### 5. Activity Log
Tracks important application activities, including:
- Product creation
- Product updates
- Inventory adjustments
- Order creation
- Order status changes
- Order cancellation

Activity records include descriptions and timestamps.

### 6. Smart Stock Alerts
- Detect low-stock products
- Detect out-of-stock products
- Display stock alerts
- Refresh alerts when inventory changes

### 7. CSV Import and Export
- Import products from CSV files
- Validate imported product data
- Detect duplicate SKUs
- Export product reports
- Export inventory reports
- Export order reports

Required CSV product columns:

```csv
name,sku,category,price,stock,lowStockThreshold
```

Example:

```csv
name,sku,category,price,stock,lowStockThreshold
Wireless Charger,WC-001,Electronics,25.99,30,5
Laptop Sleeve,LS-001,Accessories,18.50,20,4
USB-C Cable,UC-001,Electronics,9.99,50,10
```

### 8. Dark Mode
- Switch between light and dark themes
- Save the selected theme in LocalStorage
- Restore the saved theme after refreshing the application

### 9. Responsive Design
- Desktop support
- Tablet support
- Mobile support
- Responsive sidebar navigation
- Responsive tables and forms

---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| Vanilla JavaScript ES6+ | Application logic |
| LocalStorage | Browser-based data persistence |
| Git | Version control |
| GitHub | Source code hosting |

No frontend framework or backend server is required.

---

## Project Structure

```text
stockflow/
│
├── index.html
├── README.md
├── AI_USAGE.md
├── .gitignore
│
├── docs/
│   ├── ARCHITECTURE.md
│   └── DATA_MODEL.md
│
└── assets/
    │
    ├── css/
    │   ├── style.css
    │   ├── components.css
    │   ├── responsive.css
    │   ├── dashboard.css
    │   ├── products.css
    │   ├── inventory.css
    │   ├── orders.css
    │   ├── activity.css
    │   ├── feedback.css
    │   ├── alerts.css
    │   ├── data-tools.css
    │   └── theme.css
    │
    └── js/
        ├── app.js
        │
        ├── data/
        │   └── seed-data.js
        │
        ├── modules/
        │   ├── dashboard.js
        │   ├── products.js
        │   ├── inventory.js
        │   ├── orders.js
        │   ├── activity.js
        │   ├── alerts.js
        │   ├── feedback.js
        │   ├── data-tools.js
        │   └── theme.js
        │
        ├── services/
        │   ├── storage.js
        │   ├── product-service.js
        │   ├── inventory-service.js
        │   ├── order-service.js
        │   └── activity-service.js
        │
        └── utils/
            ├── helpers.js
            └── validators.js
```

---

## Installation and Setup

### Requirements

- A modern web browser
- Visual Studio Code (recommended)
- VS Code Live Server extension (recommended)

No Node.js, npm, database, or backend installation is required to run the application.

### Method 1: Using VS Code Live Server

1. Clone or download the StockFlow repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Open `index.html`.
5. Right-click and select **Open with Live Server**.
6. StockFlow will open in your browser.

### Method 2: Using Python HTTP Server

If Python is installed, open PowerShell in the project root and run:

```powershell
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

---

## Data Persistence

StockFlow uses browser LocalStorage to save application data.

The application uses these storage keys:

| Collection | LocalStorage Key |
|---|---|
| Products | stockflow_products |
| Orders | stockflow_orders |
| Stock Movements | stockflow_stock_movements |
| Activities | stockflow_activities |
| Theme | stockflow_theme |

Data remains available after refreshing the page in the same browser and origin.

**Important:** Clearing browser site data or LocalStorage will remove the saved application data. LocalStorage is browser-specific and does not synchronize data between different users or devices.

---

## Business Rules

1. Product IDs must be unique.
2. Product SKUs must be unique.
3. Product prices must be greater than zero.
4. Stock quantities cannot be negative.
5. Low-stock thresholds cannot be negative.
6. Orders require sufficient available inventory.
7. Creating an order deducts the required stock.
8. Cancelling an order restores its stock.
9. Cancelling an order more than once must not restore stock again.
10. Completed orders cannot return to Pending.
11. Historical order item prices must remain unchanged.
12. Dashboard revenue includes completed orders only.

---

## Testing Checklist

Use the following checklist when testing StockFlow.

### Product Management
- [ ] Add a product
- [ ] Edit a product
- [ ] Delete a product
- [ ] Search by product name
- [ ] Search by SKU
- [ ] Filter by category
- [ ] Sort by price
- [ ] Sort by stock
- [ ] Reject duplicate SKUs
- [ ] Reject invalid product data

### Inventory
- [ ] Increase stock
- [ ] Decrease stock
- [ ] Reject negative stock
- [ ] Update low-stock thresholds
- [ ] Identify low-stock products
- [ ] Identify out-of-stock products
- [ ] Review adjustment history

### Orders
- [ ] Create an order
- [ ] Create an order with multiple items
- [ ] Verify automatic stock deduction
- [ ] Reject insufficient-stock orders
- [ ] Search orders
- [ ] Filter orders
- [ ] Update order status
- [ ] Cancel an order
- [ ] Verify stock restoration
- [ ] Verify repeated cancellation does not restore stock twice
- [ ] Verify Completed cannot return to Pending

### Dashboard and Activity
- [ ] Verify total product count
- [ ] Verify total order count
- [ ] Verify completed-order revenue
- [ ] Verify low-stock count
- [ ] Verify recent orders
- [ ] Verify top-selling products
- [ ] Verify activity records

### Bonus Features
- [ ] Import products using CSV
- [ ] Export product reports
- [ ] Export inventory reports
- [ ] Export order reports
- [ ] Switch to dark mode
- [ ] Refresh and verify theme persistence

### General
- [ ] Refresh and verify data persistence
- [ ] Test desktop layout
- [ ] Test tablet layout
- [ ] Test mobile layout
- [ ] Verify empty states
- [ ] Verify error and success messages
- [ ] Verify destructive-action confirmations

---

## Documentation

Additional project documentation:

- `docs/ARCHITECTURE.md` – Application architecture and module responsibilities.
- `docs/DATA_MODEL.md` – Data structures and business rules.
- `AI_USAGE.md` – AI assistance, prompts, code examples, modifications, and testing notes.

---

## Deployment

StockFlow is a static web application and can be hosted using a static hosting provider.

Possible deployment platforms include:

- GitHub Pages
- Netlify
- Vercel

No backend environment variables or database configuration are required.

---

## Future Improvements

Potential future improvements include:

- Cloud database integration
- User authentication and role-based access
- Multi-user inventory synchronization
- Automated inventory reports
- Advanced analytics
- Barcode scanning

---

## Author

**Raufir Alam Ayan**

GitHub: https://github.com/Rawayan

Portfolio: https://raw-ayan.netlify.app/
```
