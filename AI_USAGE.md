# AI Usage Documentation

## 1. Overview

AI tools were used as development assistants throughout the implementation of **StockFlow – Smart Inventory & Order Management System**.

The primary purpose of using AI was to support software architecture, improve implementation quality, troubleshoot technical issues, review existing code, and assist with documentation.

AI-generated suggestions and code were reviewed, integrated, tested, and modified where necessary. The final implementation decisions and verification remained part of the development process.

## 2. AI Tools Used

- **ChatGPT:** Technical guidance, code generation, debugging assistance, code review, and documentation support.

- **Opencode:** For designing purposes..!

## 3. Prompts Used During Development

The following prompts represent the main categories of AI assistance used during the development of StockFlow.

### Prompt 1: Product Management Implementation and Debugging

> Review the existing product management module and identify potential issues affecting product creation, editing, and deletion. Ensure that the implementation supports complete CRUD functionality, proper form validation, unique SKU handling, and synchronization with LocalStorage. Provide corrected, maintainable JavaScript code that integrates with the existing project architecture without breaking other modules.

**Purpose:** To improve the reliability of product management functionality and resolve issues affecting product operations.

### Prompt 2: Application Structure and Module Integration

> Analyze the existing HTML structure and JavaScript module organization of the StockFlow application. Identify inconsistencies between interface elements and their corresponding event handlers. Ensure that navigation controls, modal triggers, form submissions, and module initialization are connected correctly. Provide complete updated files where necessary and preserve compatibility with the existing application.

**Purpose:** To ensure consistent integration between the HTML interface and JavaScript functionality.

### Prompt 3: CSV Import and Export Functionality

> Implement a robust CSV import and export system for the inventory management application using vanilla JavaScript. The import functionality should support header validation, quoted values, commas inside fields, escaped quotation marks, duplicate SKU detection, and row-level validation. The export functionality should generate structured CSV reports for products, inventory, and orders. Include appropriate error handling and prevent spreadsheet formula injection.

**Purpose:** To implement the CSV-related bonus features while maintaining data integrity and usability.

### Prompt 4: JavaScript Error Diagnosis and Resolution

> Investigate the reported JavaScript runtime error in the product form submission workflow. Trace the event-handling process, identify the source of the incorrect form reference, and review how FormData is initialized. Provide a complete correction that ensures the actual HTML form element is passed to the form-data extraction function. Include appropriate type validation and preserve the existing delegated event-listener architecture.

**Purpose:** To identify and resolve a runtime error affecting product creation.

### Prompt 5: Code Review and Quality Improvement

> Perform a structured code review of the StockFlow project. Evaluate the separation of concerns, consistency of naming conventions, modular architecture, error handling, LocalStorage interactions, and JavaScript syntax. Identify potential maintainability issues, unnecessary code duplication, and integration risks. Recommend improvements while preserving existing functionality and avoiding unnecessary architectural changes.

**Purpose:** To improve code quality, maintainability, and consistency across the application.

### Prompt 6: Documentation and Project Delivery

> Prepare professional project documentation for StockFlow – Smart Inventory & Order Management System. Document the project overview, technology stack, directory structure, major features, application setup instructions, LocalStorage data structure, and important business rules. Ensure that the documentation is understandable to developers who need to install, run, review, or maintain the project.

**Purpose:** To prepare clear technical documentation for project handover and submission.

## 4. Examples of AI-Assisted Code Corrections

### Example 1: Form Submission Event Handling

**Problem:**

The product form submission handler received the modal container instead of the actual HTML form element. This caused the following runtime error:

```javascript
TypeError: Failed to construct 'FormData':
parameter 1 is not of type 'HTMLFormElement'.
```

**Incorrect implementation:**

```javascript
const formData = getProductFormData(event.currentTarget);
```

**Corrected implementation:**

```javascript
const form = event.target;

if (!(form instanceof HTMLFormElement)) {
    throw new Error("Invalid product form.");
}

const formData = getProductFormData(form);
```

**Improvement:** The corrected implementation explicitly identifies and validates the submitted form before extracting its data.

### Example 2: Product Management Event Integration

**Problem:**

The product management interface contained controls that were not consistently connected to their corresponding JavaScript event handlers.

**Improvement:**

The event-handling implementation was reviewed and corrected to ensure that product-related buttons and form submissions triggered the appropriate application functionality.

## 5. AI-Generated Suggestions That Required Correction

During development, an initial event-handling implementation used `event.currentTarget` to retrieve the product form.

However, the submit listener was attached to the modal container rather than directly to the form. Consequently, `event.currentTarget` referenced a `div` element instead of an `HTMLFormElement`.

The resulting error was identified through browser console inspection.

The implementation was corrected by using `event.target` and validating that the referenced element was an actual HTML form before creating the `FormData` object.

This demonstrated the importance of reviewing AI-generated code against the actual DOM structure and application event flow rather than accepting suggestions without verification.

## 6. Testing and Verification

AI-assisted implementations were evaluated through application-level testing and debugging.

The following functionality was checked during development:

- Product creation and editing workflows.
- CSV product import functionality using a test CSV file.
- Form submission and browser console error diagnosis.
- Integration between application interface elements and JavaScript event handlers.
- JavaScript syntax and module consistency during the code review process.

Issues identified during testing were investigated and corrected before proceeding.

## 7. Developer Responsibility

AI was used strictly as a development assistant, not as a replacement for understanding or verification.

The development process involved:

- Reviewing AI-generated code before integration.
- Understanding the purpose and behavior of implemented functions.
- Adapting generated code to the existing project architecture.
- Identifying incorrect suggestions through debugging.
- Testing implemented functionality in the browser.
- Maintaining responsibility for the final codebase and project decisions.

## 8. Conclusion

AI assistance helped improve development efficiency, troubleshoot implementation issues, and prepare technical documentation for StockFlow.

However, all generated suggestions were treated as proposals requiring review and verification. The final application was developed through an iterative process of implementation, testing, debugging, and refinement.

**Project:** StockFlow – Smart Inventory & Order Management System  
**Developer:** Raufir Alam Ayan  
**Technology:** HTML5, CSS3, Vanilla JavaScript (ES6+), LocalStorage  
**AI Assistance:** ChatGPT and opencode
