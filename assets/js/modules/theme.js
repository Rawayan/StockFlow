
/* ============================================
   STOCKFLOW - THEME MANAGEMENT
   DARK MODE AND THEME PERSISTENCE
============================================ */

import {
    showNotification
} from "../utils/helpers.js";


/* --------------------------------------------
   1. CONFIGURATION
-------------------------------------------- */

const THEME_STORAGE_KEY = "stockflow_theme";


/* --------------------------------------------
   2. GET SAVED THEME
-------------------------------------------- */

function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(
            THEME_STORAGE_KEY
        );

        return savedTheme === "dark" ? "dark" : "light";

    } catch (error) {
        console.warn(
            "StockFlow: Unable to read saved theme.",
            error
        );

        return "light";
    }
}


/* --------------------------------------------
   3. APPLY THEME
-------------------------------------------- */

function applyTheme(theme) {
    const selectedTheme =
        theme === "dark" ? "dark" : "light";

    document.documentElement.dataset.theme =
        selectedTheme;

    const themeButton = document.getElementById(
        "theme-toggle-button"
    );

    if (!themeButton) {
        return;
    }

    const isDark = selectedTheme === "dark";

    themeButton.textContent = isDark
        ? "☀ Light mode"
        : "☾ Dark mode";

    themeButton.setAttribute(
        "aria-pressed",
        String(isDark)
    );

    themeButton.setAttribute(
        "aria-label",
        isDark
            ? "Switch to light mode"
            : "Switch to dark mode"
    );

    themeButton.title = isDark
        ? "Switch to light mode"
        : "Switch to dark mode";
}


/* --------------------------------------------
   4. SAVE THEME
-------------------------------------------- */

function saveTheme(theme) {
    try {
        localStorage.setItem(
            THEME_STORAGE_KEY,
            theme
        );

        return true;

    } catch (error) {
        console.error(
            "StockFlow: Unable to save theme.",
            error
        );

        return false;
    }
}


/* --------------------------------------------
   5. CREATE THEME BUTTON
-------------------------------------------- */

function createThemeButton() {
    const topbarRight = document.querySelector(
        ".topbar-right"
    );

    if (!topbarRight) {
        console.error(
            "StockFlow: Topbar actions container was not found."
        );

        return null;
    }

    let themeButton = document.getElementById(
        "theme-toggle-button"
    );

    if (themeButton) {
        return themeButton;
    }

    themeButton = document.createElement("button");

    themeButton.type = "button";
    themeButton.id = "theme-toggle-button";

    themeButton.className =
        "secondary-button theme-toggle-button";

    themeButton.textContent = "☾ Dark mode";

    themeButton.setAttribute(
        "aria-pressed",
        "false"
    );

    const userProfile = topbarRight.querySelector(
        ".user-profile"
    );

    if (userProfile) {
        topbarRight.insertBefore(
            themeButton,
            userProfile
        );
    } else {
        topbarRight.appendChild(themeButton);
    }

    return themeButton;
}


/* --------------------------------------------
   6. HANDLE THEME TOGGLE
-------------------------------------------- */

function handleThemeToggle() {
    const currentTheme =
        document.documentElement.dataset.theme;

    const nextTheme =
        currentTheme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);

    const saved = saveTheme(nextTheme);

    if (saved) {
        showNotification(
            `${nextTheme === "dark" ? "Dark" : "Light"} mode enabled.`,
            "success",
            1800
        );
    } else {
        showNotification(
            "Theme changed, but your preference could not be saved.",
            "warning"
        );
    }
}


/* --------------------------------------------
   7. LISTEN FOR OTHER TABS
-------------------------------------------- */

function initializeThemeStorageListener() {
    window.addEventListener("storage", (event) => {
        if (event.key !== THEME_STORAGE_KEY) {
            return;
        }

        const nextTheme =
            event.newValue === "dark" ? "dark" : "light";

        applyTheme(nextTheme);
    });
}


/* --------------------------------------------
   8. INITIALIZE THEME MODULE
-------------------------------------------- */

function initializeThemeModule() {
    const savedTheme = getSavedTheme();

    applyTheme(savedTheme);

    const themeButton = createThemeButton();

    if (!themeButton) {
        return;
    }

    themeButton.addEventListener(
        "click",
        handleThemeToggle
    );

    initializeThemeStorageListener();

    console.info(
        "StockFlow: Theme module initialized."
    );
}


/* --------------------------------------------
   9. START MODULE
-------------------------------------------- */

initializeThemeModule();
