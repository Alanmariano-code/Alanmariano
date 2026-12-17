import { loadStoredValue, saveStoredValue } from "./storage.js";

const THEME_KEY = "nexus-calculator-theme";

function setTheme(theme, themeToggle) {
  const isLight = theme === "light";
  document.body.classList.toggle("light-theme", isLight);
  themeToggle.setAttribute("aria-label", isLight ? "Alternar para tema escuro" : "Alternar para tema claro");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isLight ? "#f1f2f8" : "#090a12");
  saveStoredValue(THEME_KEY, theme);
}

function initializeTheme(themeToggle) {
  const storedTheme = loadStoredValue(THEME_KEY, "dark");
  setTheme(storedTheme === "light" ? "light" : "dark", themeToggle);
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
    setTheme(nextTheme, themeToggle);
  });
}

export default initializeTheme;
