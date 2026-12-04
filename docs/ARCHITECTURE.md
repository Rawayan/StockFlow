# StockFlow - Application Architecture

## 1. Project Overview

StockFlow is a Smart Inventory and Order
Management System built using:

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- LocalStorage
- Git and GitHub

No frontend framework is used.

## 2. Architecture Pattern

StockFlow follows a modular JavaScript
architecture with three main layers.

### Presentation Layer

Responsible for:
- Dashboard UI
- Product Management UI
- Inventory Management UI
- Order Management UI
- Activity Log UI

Location: assets/js/modules/

### Business Logic Layer

Responsible for:
- Product operations
- Inventory operations
- Order processing
- Activity tracking

Location: assets/js/services/

### Data Layer

Responsible for:
- LocalStorage persistence
- Data retrieval
- Data updates

Location: assets/js/services/storage.js

## 3. Shared Utilities

Location: assets/js/utils/

Files:
- helpers.js
- validators.js

## 4. Application Entry Point

File: assets/js/app.js

Responsibilities:
- Initialize application
- Load application modules
- Coordinate application startup

## 5. Data Storage

The application uses browser LocalStorage.

Storage keys:

- stockflow_products
- stockflow_orders
- stockflow_stock_movements
- stockflow_activities

## 6. Main Business Modules

1. Dashboard
2. Product Management
3. Inventory Management
4. Order Management
5. Activity Log

## 7. Development Restrictions

- No React
- No Next.js
- No Vue
- No frontend frameworks
- Core functionality must use Vanilla JavaScript

## 8. Deployment

The application will be deployed as a
static website.