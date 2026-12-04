
/* ============================================
   STOCKFLOW - APPLICATION ENTRY POINT
   STEP 05: RESPONSIVE LAYOUT & NAVIGATION
============================================ */

/* --------------------------------------------
   1. APPLICATION ELEMENTS
-------------------------------------------- */

const app = document.getElementById("app");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const pageTitle = document.getElementById("page-title");
const pageDescription = document.getElementById("page-description");

const navigationLinks = document.querySelectorAll("[data-navigation]");
const pageViews = document.querySelectorAll("[data-view]");

/* --------------------------------------------
   2. PAGE CONFIGURATION
-------------------------------------------- */

const pages = {
    dashboard: {
        title: "Dashboard",
        description:
            "Overview of your inventory and business performance."
    },

    products: {
        title: "Products",
        description:
            "Add, edit, search, and manage your products."
    },

    inventory: {
        title: "Inventory",
        description:
            "Monitor stock levels and manage inventory movements."
    },

    orders: {
        title: "Orders",
        description:
            "Create orders and manage customer purchases."
    },

    activity: {
        title: "Activity Log",
        description:
            "Track important actions and changes in StockFlow."
    }
};

/* --------------------------------------------
   3. RESPONSIVE BREAKPOINT
-------------------------------------------- */

const mobileBreakpoint = window.matchMedia("(max-width: 1024px)");

/* --------------------------------------------
   4. SIDEBAR BACKDROP
-------------------------------------------- */

let sidebarBackdrop = document.getElementById("sidebar-backdrop");

if (app && !sidebarBackdrop) {
    sidebarBackdrop = document.createElement("button");

    sidebarBackdrop.type = "button";
    sidebarBackdrop.id = "sidebar-backdrop";
    sidebarBackdrop.className = "sidebar-backdrop";
    sidebarBackdrop.setAttribute("aria-label", "Close navigation menu");
    sidebarBackdrop.setAttribute("tabindex", "-1");

    app.appendChild(sidebarBackdrop);
}

/* --------------------------------------------
   5. VALIDATE APPLICATION ELEMENTS
-------------------------------------------- */

function validateApplication() {
    const requiredElements = {
        app,
        sidebar,
        sidebarToggle,
        pageTitle,
        pageDescription
    };

    const missingElements = Object.entries(requiredElements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length > 0) {
        console.error(
            "StockFlow initialization failed. Missing elements:",
            missingElements.join(", ")
        );

        return false;
    }

    return true;
}

/* --------------------------------------------
   6. DETERMINE CURRENT PAGE
-------------------------------------------- */

function getCurrentPage() {
    const hash = window.location.hash.replace("#", "").trim();

    if (hash && Object.prototype.hasOwnProperty.call(pages, hash)) {
        return hash;
    }

    return "dashboard";
}

/* --------------------------------------------
   7. UPDATE PAGE CONTENT
-------------------------------------------- */

function navigateToPage(pageName) {
    if (!Object.prototype.hasOwnProperty.call(pages, pageName)) {
        console.warn(`StockFlow: Unknown page "${pageName}".`);
        return;
    }

    const page = pages[pageName];

    // Update page title.
    pageTitle.textContent = page.title;

    // Update page description.
    pageDescription.textContent = page.description;

    // Show the selected view and hide all other views.
    pageViews.forEach((view) => {
        const isActive = view.dataset.view === pageName;

        view.hidden = !isActive;
        view.classList.toggle("is-active", isActive);
    });

    // Update active navigation link.
    navigationLinks.forEach((link) => {
        const isActive = link.dataset.navigation === pageName;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Close mobile sidebar after navigation.
    if (mobileBreakpoint.matches) {
        closeSidebar();
    }
}

/* --------------------------------------------
   8. UPDATE URL HASH
-------------------------------------------- */

function updateNavigation(pageName) {
    if (!Object.prototype.hasOwnProperty.call(pages, pageName)) {
        return;
    }

    const targetHash = `#${pageName}`;

    if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
    } else {
        // Clicking the currently selected page should
        // still ensure the correct view is displayed.
        navigateToPage(pageName);
    }
}

/* --------------------------------------------
   9. SIDEBAR OPEN
   Mobile and tablet: Overlay sidebar.
   Desktop: No overlay required.
-------------------------------------------- */

function openSidebar() {
    if (!sidebar || !sidebarToggle) {
        return;
    }

    if (mobileBreakpoint.matches) {
        sidebar.classList.add("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.add("is-visible");
            sidebarBackdrop.setAttribute("aria-hidden", "false");
        }
    } else {
        app.classList.remove("sidebar-collapsed");
    }

    sidebarToggle.setAttribute("aria-expanded", "true");
}

/* --------------------------------------------
   10. SIDEBAR CLOSE
-------------------------------------------- */

function closeSidebar() {
    if (!sidebar || !sidebarToggle) {
        return;
    }

    sidebar.classList.remove("is-open");
    app.classList.remove("sidebar-collapsed");

    if (sidebarBackdrop) {
        sidebarBackdrop.classList.remove("is-visible");
        sidebarBackdrop.setAttribute("aria-hidden", "true");
    }

    sidebarToggle.setAttribute("aria-expanded", "false");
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

    // Desktop sidebar collapse.
    const isCollapsed = app.classList.toggle("sidebar-collapsed");

    sidebarToggle.setAttribute(
        "aria-expanded",
        String(!isCollapsed)
    );
}

/* --------------------------------------------
   12. NAVIGATION EVENT LISTENERS
-------------------------------------------- */

function initializeNavigation() {
    navigationLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();

            const pageName = link.dataset.navigation;

            if (!pageName) {
                return;
            }

            updateNavigation(pageName);
        });
    });

    // Sidebar toggle button.
    sidebarToggle.addEventListener("click", toggleSidebar);

    // Browser Back and Forward navigation.
    window.addEventListener("hashchange", () => {
        navigateToPage(getCurrentPage());
    });
}

/* --------------------------------------------
   13. SIDEBAR BACKDROP EVENT
-------------------------------------------- */

function initializeBackdrop() {
    if (!sidebarBackdrop) {
        return;
    }

    sidebarBackdrop.addEventListener("click", closeSidebar);
}

/* --------------------------------------------
   14. CLOSE SIDEBAR WITH ESCAPE KEY
-------------------------------------------- */

function initializeKeyboardNavigation() {
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });
}

/* --------------------------------------------
   15. HANDLE RESPONSIVE SCREEN CHANGES
-------------------------------------------- */

function handleResponsiveChange() {
    closeSidebar();

    if (!mobileBreakpoint.matches) {
        // Remove mobile-specific state when returning
        // to desktop layout.
        sidebar.classList.remove("is-open");

        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove("is-visible");
        }
    }
}

function initializeResponsiveBehavior() {
    // Modern browser API.
    if (typeof mobileBreakpoint.addEventListener === "function") {
        mobileBreakpoint.addEventListener(
            "change",
            handleResponsiveChange
        );
    } else {
        // Compatibility fallback for older browsers.
        mobileBreakpoint.addListener(handleResponsiveChange);
    }
}

/* --------------------------------------------
   16. INITIALIZE DEFAULT PAGE
-------------------------------------------- */

function initializeDefaultPage() {
    const currentPage = getCurrentPage();

    navigateToPage(currentPage);
}

/* --------------------------------------------
   17. APPLICATION INITIALIZATION
-------------------------------------------- */

function initializeApp() {
    if (!validateApplication()) {
        return;
    }

    initializeNavigation();
    initializeBackdrop();
    initializeKeyboardNavigation();
    initializeResponsiveBehavior();

    initializeDefaultPage();

    console.log("StockFlow application initialized successfully!");
}

// Start the application.
initializeApp();
