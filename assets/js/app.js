
/* ============================================
   STOCKFLOW - MAIN APPLICATION
   STEP 08: PRODUCT MANAGEMENT INTEGRATION

   Includes:
   - STEP 05: Navigation and responsive sidebar
   - STEP 06: LocalStorage initialization
   - STEP 08: Product Management initialization
============================================ */

import { initializeStorage } from "./services/storage.js";

import {
    initializeProductsModule,
    refreshProductsPage
} from "./modules/products.js";

import {
    initializeProductsModule
} from "./modules/products.js";


/* --------------------------------------------
   1. DOM ELEMENT REFERENCES
-------------------------------------------- */

const app = document.getElementById("app");

const sidebar = document.getElementById("sidebar");

const sidebarToggle = document.getElementById("sidebar-toggle");

const pageTitle = document.getElementById("page-title");

const pageDescription = document.getElementById("page-description");

const navigationLinks = document.querySelectorAll(
    "[data-navigation]"
);

const pageViews = document.querySelectorAll(
    "[data-view]"
);


/* --------------------------------------------
   2. APPLICATION PAGE CONFIGURATION
-------------------------------------------- */

const pages = {
    dashboard: {
        title: "Dashboard",
        description: "Overview of your inventory and business performance."
    },

    products: {
        title: "Products",
        description: "Manage your products, prices, categories, and stock."
    },

    inventory: {
        title: "Inventory",
        description: "Monitor stock levels and manage inventory adjustments."
    },

    orders: {
        title: "Orders",
        description: "Manage customer orders and order statuses."
    },

    activity: {
        title: "Activity Log",
        description: "Review recent actions and changes in your system."
    }
};


/* --------------------------------------------
   3. RESPONSIVE CONFIGURATION
-------------------------------------------- */

const mobileBreakpoint = window.matchMedia(
    "(max-width: 1024px)"
);

let sidebarBackdrop = null;


/* --------------------------------------------
   4. VALIDATE APPLICATION STRUCTURE
-------------------------------------------- */

function validateApplication() {
    const requiredElements = [
        {
            name: "#app",
            element: app
        },
        {
            name: "#sidebar",
            element: sidebar
        },
        {
            name: "#sidebar-toggle",
            element: sidebarToggle
        },
        {
            name: "#page-title",
            element: pageTitle
        },
        {
            name: "#page-description",
            element: pageDescription
        }
    ];

    const missingElements = requiredElements
        .filter((item) => !item.element)
        .map((item) => item.name);

    if (missingElements.length > 0) {
        console.error(
            "StockFlow initialization failed. Missing elements:",
            missingElements
        );

        return false;
    }

    if (navigationLinks.length === 0) {
        console.error(
            "StockFlow initialization failed. No navigation links found."
        );

        return false;
    }

    if (pageViews.length === 0) {
        console.error(
            "StockFlow initialization failed. No page views found."
        );

        return false;
    }

    return true;
}


/* --------------------------------------------
   5. LOCALSTORAGE INITIALIZATION
-------------------------------------------- */

function initializeApplicationData() {
    try {
        initializeStorage();

        console.log(
            "StockFlow: LocalStorage initialized successfully."
        );

        return true;

    } catch (error) {
        console.error(
            "StockFlow: Failed to initialize LocalStorage.",
            error
        );

        alert(
            "StockFlow could not initialize its local data. " +
            "Please check browser storage permissions and reload the page."
        );

        return false;
    }
}


/* --------------------------------------------
   6. GET CURRENT PAGE FROM URL HASH
-------------------------------------------- */

function getCurrentPage() {
    const pageFromHash = window.location.hash
        .replace("#", "")
        .trim()
        .toLowerCase();

    if (pages[pageFromHash]) {
        return pageFromHash;
    }

    return "dashboard";
}


/* --------------------------------------------
   7. UPDATE NAVIGATION UI
-------------------------------------------- */

function updateNavigation(page) {

    // Update active navigation links.
    navigationLinks.forEach((link) => {
        const isActive =
            link.dataset.navigation === page;

        link.classList.toggle(
            "active",
            isActive
        );

        if (isActive) {
            link.setAttribute(
                "aria-current",
                "page"
            );
        } else {
            link.removeAttribute("aria-current");
        }
    });


    // Show the selected page and hide the others.
    pageViews.forEach((view) => {
        const isActive =
            view.dataset.view === page;

        view.classList.toggle(
            "is-active",
            isActive
        );

        view.hidden = !isActive;
    });


    // Update the topbar title and description.
    pageTitle.textContent = pages[page].title;

    pageDescription.textContent =
        pages[page].description;
}


/* --------------------------------------------
   8. NAVIGATE BETWEEN PAGES
-------------------------------------------- */

function navigateToPage(page, options = {}) {
    const {
        updateHash = true
    } = options;

    if (!pages[page]) {
        console.warn(
            `StockFlow: Unknown page "${page}".`
        );

        page = "dashboard";
    }


    updateNavigation(page);


    // Keep the URL synchronized with navigation.
    if (updateHash) {
        const nextHash = `#${page}`;

        if (window.location.hash !== nextHash) {
            window.location.hash = nextHash;
        }
    }


    // Close the mobile sidebar after navigation.
    if (mobileBreakpoint.matches) {
        closeSidebar();
    }


    // Refresh products when the Products page is opened.
    if (page === "products") {
    refreshProductsPage();
    } {
        refreshProductsPageIfAvailable();
    }
}


/* --------------------------------------------
   9. SIDEBAR OPEN
-------------------------------------------- */

function openSidebar() {
    if (mobileBreakpoint.matches) {
        sidebar.classList.add("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.add("is-visible");
        }

        sidebarToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        return;
    }

    // On desktop, opening the sidebar means
    // removing its collapsed state.
    app.classList.remove("sidebar-collapsed");

    sidebarToggle.setAttribute(
        "aria-expanded",
        "true"
    );
}


/* --------------------------------------------
   10. SIDEBAR CLOSE
-------------------------------------------- */

function closeSidebar() {
    if (mobileBreakpoint.matches) {
        sidebar.classList.remove("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove("is-visible");
        }

        sidebarToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        return;
    }

    // Do not change desktop collapsed state here.
    // Desktop collapse is controlled by the toggle.
}


/* --------------------------------------------
   11. SIDEBAR TOGGLE
-------------------------------------------- */

function toggleSidebar() {
    if (mobileBreakpoint.matches) {
        const isOpen = sidebar.classList.contains("is-open");

        if (isOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }

        return;
    }


    const isCollapsed =
        app.classList.contains("sidebar-collapsed");

    if (isCollapsed) {
        openSidebar();
    } else {
        app.classList.add("sidebar-collapsed");

        sidebarToggle.setAttribute(
            "aria-expanded",
            "false"
        );
    }
}


/* --------------------------------------------
   12. INITIALIZE NAVIGATION EVENTS
-------------------------------------------- */

function initializeNavigation() {

    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();

            const page = link.dataset.navigation;

            navigateToPage(page);
        });
    });


    // Handle browser back and forward navigation.
    window.addEventListener("hashchange", () => {
        const page = getCurrentPage();

        navigateToPage(page, {
            updateHash: false
        });
    });
}


/* --------------------------------------------
   13. INITIALIZE SIDEBAR BACKDROP
-------------------------------------------- */

function initializeBackdrop() {

    sidebarBackdrop = document.querySelector(
        ".sidebar-backdrop"
    );

    if (!sidebarBackdrop) {
        sidebarBackdrop = document.createElement("div");

        sidebarBackdrop.className = "sidebar-backdrop";

        sidebarBackdrop.setAttribute(
            "aria-hidden",
            "true"
        );

        app.appendChild(sidebarBackdrop);
    }


    sidebarBackdrop.addEventListener("click", () => {
        closeSidebar();
    });
}


/* --------------------------------------------
   14. INITIALIZE SIDEBAR BUTTON
-------------------------------------------- */

function initializeSidebarToggle() {
    sidebarToggle.addEventListener("click", () => {
        toggleSidebar();
    });
}


/* --------------------------------------------
   15. KEYBOARD NAVIGATION
-------------------------------------------- */

function initializeKeyboardNavigation() {
    document.addEventListener("keydown", (event) => {

        if (event.key !== "Escape") {
            return;
        }

        // Close mobile sidebar.
        if (
            mobileBreakpoint.matches &&
            sidebar.classList.contains("is-open")
        ) {
            closeSidebar();
        }
    });
}


/* --------------------------------------------
   16. HANDLE RESPONSIVE CHANGES
-------------------------------------------- */

function handleResponsiveChange() {

    if (mobileBreakpoint.matches) {

        // Remove desktop-only collapsed state.
        app.classList.remove("sidebar-collapsed");

        // Ensure the sidebar starts closed on mobile.
        sidebar.classList.remove("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove("is-visible");
        }

        sidebarToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    } else {

        // Remove mobile-only classes on desktop.
        sidebar.classList.remove("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove("is-visible");
        }

        // Do not force the desktop sidebar open or closed.
        // Preserve the user's current desktop state.

        const isCollapsed =
            app.classList.contains("sidebar-collapsed");

        sidebarToggle.setAttribute(
            "aria-expanded",
            String(!isCollapsed)
        );
    }
}


/* --------------------------------------------
   17. INITIALIZE RESPONSIVE BEHAVIOR
-------------------------------------------- */

function initializeResponsiveBehavior() {

    handleResponsiveChange();

    if (typeof mobileBreakpoint.addEventListener === "function") {
        mobileBreakpoint.addEventListener(
            "change",
            handleResponsiveChange
        );
    } else {
        // Fallback for older browsers.
        mobileBreakpoint.addListener(
            handleResponsiveChange
        );
    }
}


/* --------------------------------------------
   18. INITIALIZE DEFAULT PAGE
-------------------------------------------- */

function initializeDefaultPage() {
    const initialPage = getCurrentPage();

    navigateToPage(initialPage, {
        updateHash: false
    });
}


/* --------------------------------------------
   19. APPLICATION INITIALIZATION
-------------------------------------------- */

function initializeApp() {

    // Step 1: Validate the required HTML structure.
    if (!validateApplication()) {
        return;
    }


    // Step 2: Initialize LocalStorage and seed data.
    const dataReady = initializeApplicationData();


    // Step 3: Initialize navigation and sidebar.
    initializeNavigation();

    initializeBackdrop();

    initializeSidebarToggle();

    initializeKeyboardNavigation();

    initializeResponsiveBehavior();


    // Step 4: Display the correct initial page.
    initializeDefaultPage();


    // Step 5: Initialize Product Management.
    // This must happen after LocalStorage initialization.
    if (dataReady) {
        initializeProductsModule();
    }


    console.log(
        "StockFlow application initialized successfully."
    );
}


/* --------------------------------------------
   20. START APPLICATION
-------------------------------------------- */

initializeApp();
