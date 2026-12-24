"use strict";

// Preferences belong to this tab. The page still works if storage is blocked.
function preference(key, value) {
  try {
    if (value === undefined) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, value);
  } catch {
    return null;
  }
}

const mode = preference("nyan-real:theme");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const theme = document.querySelector("#theme");
let dark = mode === "dark" || (mode !== "light" && systemTheme.matches);

function applyTheme() {
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.hidden = false;
}

theme.addEventListener("click", () => {
  dark = !dark;
  applyTheme();
  preference("nyan-real:theme", dark ? "dark" : "light");
});
applyTheme();

const products = document.querySelector(".products");
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !event.isComposing && products.open) {
    products.open = false;
    products.querySelector("summary").focus();
  }
});
for (const type of ["click", "focusin"]) {
  document.addEventListener(type, event => {
    if (!products.contains(event.target)) products.open = false;
  });
}

// Product guides use the same section IDs in both languages.
// Spatial Wall also maps legacy manual anchors in its own navigation code.
if (document.querySelector("main.article")) {
  const other = document.querySelector(".language");
  const base = other.getAttribute("href");
  function matchSection() {
    const target = document.getElementById(location.hash.slice(1));
    other.setAttribute("href", base + (target?.matches("article h2[id]") ? location.hash : ""));
  }
  addEventListener("hashchange", matchSection);
  matchSection();
}
