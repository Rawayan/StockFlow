import { initializeStorage } from "./services/storage.js";

import {
  initializeDashboardModule,
  refreshDashboardPage
} from "./modules/dashboard.js";

import {
  initializeProductsModule,
  refreshProductsPage
} from "./modules/products.js";

import {
  initializeInventoryModule,
  refreshInventoryPage
} from "./modules/inventory.js";

import {
  initializeOrdersModule,
  refreshOrdersPage
} from "./modules/orders.js";

import {
  initializeActivityModule,
  refreshActivityPage
} from "./modules/activity.js";


/* --------------------------------------------
   1. DOM ELEMENTS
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
    description: "Overview of your inventory and business performance."
  },

  products: {
    title: "Products",
    description: "Manage your product catalog."
  },

  inventory: {
    title: "Inventory",
    description: "Monitor stock levels and manage stock adjustments."
  },

  orders: {
    title: "Orders",
    description: "Manage customer orders and order statuses."
  },

  activity: {
    title: "Activity Log",
    description: "Review recent system activities."
  }
};


/* --------------------------------------------
   3. RESPONSIVE SIDEBAR
-------------------------------------------- */

const mobileQuery = window.matchMedia("(max-width: 1024px)");

let sidebarBackdrop = document.querySelector(".sidebar-backdrop");


function createSidebarBackdrop() {
  if (sidebarBackdrop) return;

  sidebarBackdrop = document.createElement("div");

  sidebarBackdrop.className = "sidebar-backdrop";

  sidebarBackdrop.setAttribute("aria-hidden", "true");

  document.body.appendChild(sidebarBackdrop);

  sidebarBackdrop.addEventListener("click", closeSidebar);
}


function openSidebar() {
  if (!sidebar || !mobileQuery.matches) return;

  sidebar.classList.add("is-open");

  sidebarBackdrop?.classList.add("is-visible");

  document.body.classList.add("sidebar-open");
}


function closeSidebar() {
  if (!sidebar) return;

  if (mobileQuery.matches) {
    sidebar.classList.remove("is-open");

    sidebarBackdrop?.classList.remove("is-visible");

    document.body.classList.remove("sidebar-open");
  }
}


function toggleSidebar() {
  if (!sidebar) return;

  if (mobileQuery.matches) {
    if (sidebar.classList.contains("is-open")) {
      closeSidebar();
    } else {
      openSidebar();
    }

    return;
  }

  app?.classList.toggle("sidebar-collapsed");
}


/* --------------------------------------------
   4. REFRESH PAGE MODULES
-------------------------------------------- */

function refreshPageModule(page) {
  if (page === "dashboard") {
    refreshDashboardPage();
  }

  if (page === "products") {
    refreshProductsPage();
  }

  if (page === "inventory") {
    refreshInventoryPage();
  }

  if (page === "orders") {
    refreshOrdersPage();
  }

  if (page === "activity") {
    refreshActivityPage();
  }
}


/* --------------------------------------------
   5. NAVIGATE BETWEEN PAGES
-------------------------------------------- */

function navigateToPage(page) {
  if (!pages[page]) {
    page = "dashboard";
  }

  navigationLinks.forEach((link) => {
    const isActive = link.dataset.navigation === page;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  pageViews.forEach((view) => {
    const isActive = view.dataset.view === page;

    view.hidden = !isActive;

    view.classList.toggle("active", isActive);
  });

  if (pageTitle) {
    pageTitle.textContent = pages[page].title;
  }

  if (pageDescription) {
    pageDescription.textContent = pages[page].description;
  }

  refreshPageModule(page);

  closeSidebar();
}


/* --------------------------------------------
   6. HASH NAVIGATION
-------------------------------------------- */

function getPageFromHash() {
  const page = window.location.hash
    .replace("#", "")
    .trim();

  return pages[page] ? page : "dashboard";
}


function handleNavigationClick(event) {
  const link = event.target.closest("[data-navigation]");

  if (!link) return;

  event.preventDefault();

  const page = link.dataset.navigation;

  if (page && pages[page]) {
    window.location.hash = page;

    navigateToPage(page);
  }
}


function handleHashChange() {
  navigateToPage(getPageFromHash());
}


/* --------------------------------------------
   7. KEYBOARD AND VIEWPORT HANDLERS
-------------------------------------------- */

function handleKeyboard(event) {
  if (event.key === "Escape") {
    closeSidebar();
  }
}


function handleViewportChange() {
  closeSidebar();

  if (!mobileQuery.matches) {
    sidebar?.classList.remove("is-open");

    sidebarBackdrop?.classList.remove("is-visible");

    document.body.classList.remove("sidebar-open");
  }
}


/* --------------------------------------------
   8. VERIFY REQUIRED HTML ELEMENTS
-------------------------------------------- */

function verifyRequiredElements() {
  const requiredIds = [
    "app",
    "sidebar",
    "sidebar-toggle",
    "page-title",
    "page-description",

    // Dashboard
    "total-products",
    "total-orders",
    "total-revenue",
    "low-stock-products",
    "dashboard-low-stock-list",
    "low-stock-empty-state",
    "dashboard-recent-orders",
    "recent-orders-empty-state",
    "dashboard-top-products",
    "top-products-empty-state",

    // Other modules
    "products-content",
    "inventory-content",
    "orders-content",
    "activity-content",
    "modal-container"
  ];

  const missing = requiredIds.filter(
    (id) => !document.getElementById(id)
  );

  if (missing.length) {
    console.error(
      "StockFlow is missing required HTML elements:",
      missing
    );

    return false;
  }

  return true;
}


/* --------------------------------------------
   9. INITIALIZE NAVIGATION
-------------------------------------------- */

function initializeNavigation() {
  createSidebarBackdrop();

  sidebarToggle?.addEventListener(
    "click",
    toggleSidebar
  );

  document.addEventListener(
    "click",
    handleNavigationClick
  );

  document.addEventListener(
    "keydown",
    handleKeyboard
  );

  window.addEventListener(
    "hashchange",
    handleHashChange
  );

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener(
      "change",
      handleViewportChange
    );
  } else {
    mobileQuery.addListener(handleViewportChange);
  }

  navigateToPage(getPageFromHash());
}


/* --------------------------------------------
   10. INITIALIZE APPLICATION
-------------------------------------------- */

function initializeApplication() {
  if (!verifyRequiredElements()) return;

  try {
    initializeStorage();

    // STEP 12: Dashboard
    initializeDashboardModule();

    // Existing modules
    initializeProductsModule();
    initializeInventoryModule();
    initializeOrdersModule();
    initializeActivityModule();

    initializeNavigation();

    console.info(
      "StockFlow application initialized successfully."
    );

  } catch (error) {
    console.error(
      "StockFlow initialization failed:",
      error
    );
  }
}


/* --------------------------------------------
   11. APPLICATION START
-------------------------------------------- */

initializeApplication();