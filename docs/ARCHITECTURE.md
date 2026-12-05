
# StockFlow – Application Architecture

## 1. Project Overview

StockFlow is a Smart Inventory and Order Management System.

The application is developed using:

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Browser LocalStorage
- Git and GitHub

StockFlow does not require a frontend framework, backend server, or external database.

## 2. Architecture Pattern

StockFlow follows a modular JavaScript architecture.

The application is organized into four main areas:

1. Presentation modules
2. Business logic services
3. Shared utilities
4. Data persistence

---

## 3. Application Entry Point

File:

```text
assets/js/app.js
```

Responsibilities:

- Verify required HTML elements.
- Initialize LocalStorage.
- Initialize the feedback module.
- Initialize stock alerts.
- Initialize feature modules.
- Initialize application navigation.
- Refresh the active page when application data changes through the relevant modules.

The application entry point coordinates the main application modules.

---

## 4. Presentation Layer

Location:

```text
assets/js/modules/
```

The presentation layer handles the user interface and user interactions.

### dashboard.js

Responsibilities:

- Render dashboard statistics.
- Display low-stock products.
- Display recent orders.
- Display top-selling products.
- Refresh dashboard information.

### products.js

Responsibilities:

- Render the product table.
- Add products.
- Edit products.
- Delete products.
- Search products.
- Filter products by category.
- Sort products.

### inventory.js

Responsibilities:

- Display inventory information.
- Handle stock adjustments.
- Update stock thresholds.
- Display stock movement history.

### orders.js

Responsibilities:

- Display orders.
- Create orders.
- Display order details.
- Search and filter orders.
- Update order statuses.
- Cancel orders.

### activity.js

Responsibilities:

- Display application activity.
- Show activity descriptions.
- Display timestamps.
- Filter or review recorded events where supported by the interface.

### alerts.js

Responsibilities:

- Detect low-stock products.
- Detect out-of-stock products.
- Display stock alerts.
- Refresh alert information after data changes.

### feedback.js

Responsibilities:

- Display notifications.
- Handle loading, empty, and error states.
- Provide form feedback.
- Handle modal interactions.
- Handle global JavaScript error feedback.

### data-tools.js

Responsibilities:

- Parse CSV files.
- Validate imported product records.
- Import products.
- Export product reports.
- Export inventory reports.
- Export order reports.

### theme.js

Responsibilities:

- Switch between light and dark themes.
- Save the selected theme.
- Restore the saved theme.
- Synchronize theme changes where supported.

The CSV and theme modules are loaded directly from `index.html`.

---

## 5. Business Logic Layer

Location:

```text
assets/js/services/
```

The service layer contains reusable application operations.

### product-service.js

Handles:

- Product retrieval.
- Product creation.
- Product updates.
- Product deletion.
- Product searching.
- Category filtering.
- Product sorting.

### inventory-service.js

Handles:

- Inventory retrieval.
- Stock adjustments.
- Stock threshold updates.
- Stock movement history.
- Inventory summary calculations.

### order-service.js

Handles:

- Order retrieval.
- Order creation.
- Order status changes.
- Order cancellation.
- Stock deduction.
- Stock restoration.

### activity-service.js

Handles:

- Activity record creation.
- Activity retrieval.
- Activity types.
- Activity history.

### storage.js

Handles:

- LocalStorage initialization.
- Reading collections.
- Saving collections.
- Retrieving application data.
- Clearing and resetting application data.

---

## 6. Shared Utilities

Location:

```text
assets/js/utils/
```

### helpers.js

Contains reusable helper functions for:

- ID generation.
- Currency formatting.
- Date formatting.
- Text normalization.
- HTML escaping.
- Notifications.
- Error handling.

### validators.js

Contains reusable validation functions for:

- Required text.
- Email addresses.
- Prices.
- Non-negative integers.
- Positive integers.
- Products.
- Customers.
- Order items.
- Inventory adjustments.
- Product collection consistency.

---

## 7. Initial Data

Location:

```text
assets/js/data/seed-data.js
```

Contains initial application data for:

- Products.
- Orders.
- Stock movements.
- Activities.

Seed data is used when the application initializes its LocalStorage collections for the first time.

Existing valid collections are preserved during normal initialization.

---

## 8. Data Persistence

StockFlow uses browser LocalStorage.

Storage collections:

| Collection | Storage Key |
|---|---|
| Products | stockflow_products |
| Orders | stockflow_orders |
| Stock Movements | stockflow_stock_movements |
| Activities | stockflow_activities |
| Theme | stockflow_theme |

Application data is serialized as JSON.

The storage service dispatches a `stockflow:data-changed` event after successful collection saves so dependent modules can refresh their displayed information.

---

## 9. Main Business Rules

- Product IDs must be unique.
- Product SKUs must be unique.
- Product prices must be greater than zero.
- Stock cannot be negative.
- Orders require sufficient stock.
- Creating an order deducts stock.
- Cancelling an order restores stock.
- Repeated cancellation cannot restore stock twice.
- Completed orders cannot return to Pending.
- Historical order item information must remain preserved.
- Dashboard revenue is based on completed orders only.

---

## 10. Styling Architecture

Location:

```text
assets/css/
```

Main stylesheets:

| File | Responsibility |
|---|---|
| style.css | Main design system |
| components.css | Reusable UI components |
| responsive.css | Responsive layouts |
| dashboard.css | Dashboard styles |
| products.css | Product page styles |
| inventory.css | Inventory page styles |
| orders.css | Order page styles |
| activity.css | Activity page styles |
| feedback.css | Notifications and feedback |
| alerts.css | Stock alert styles |
| data-tools.css | CSV interface styles |
| theme.css | Dark mode styles |

The main stylesheet imports `components.css`.

---

## 11. Application Startup Flow

1. Browser loads index.html.
2. The application entry point loads.
3. Required HTML elements are verified.
4. LocalStorage collections are initialized.
5. Shared feedback functionality is initialized.
6. Stock alerts are initialized.
7. Dashboard, Products, Inventory, Orders, and Activity modules are initialized.
8. Navigation is initialized.
9. The requested page is displayed.

CSV and theme modules are loaded separately through module script elements in index.html.

---

## 12. Deployment Architecture

StockFlow is a static web application.

It can be hosted using:

- GitHub Pages
- Netlify
- Vercel

A backend server or database is not required for the current implementation.

---

## 13. Development Restrictions

The project uses Vanilla JavaScript.

The application does not use:

- React
- Next.js
- Vue
- Angular
- Frontend application frameworks

Core application functionality is implemented using standard browser technologies.
