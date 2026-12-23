"use strict";

// Preferences belong to this tab. The page still works if storage is blocked.
function preference(name, value) {
  const key = "spatial-wall:" + name;
  try {
    if (value === undefined) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, value);
  } catch {
    return null;
  }
}

const systems = ["windows", "macos", "gnome", "pi"];
const mode = preference("theme");
const savedSystem = preference("os");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const theme = document.querySelector("#theme");
const environment = document.querySelector("#environment");
const language = document.querySelector("a.language[href]");
const alternate = language?.getAttribute("href").split("#")[0];
let dark = mode === "dark" || (mode !== "light" && systemTheme.matches);
let os = systems.includes(savedSystem) ? savedSystem : "all";

function applyTheme() {
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.hidden = false;
}

function applySystem() {
  if (!environment) return;
  environment.hidden = false;
  for (const button of environment.querySelectorAll("button[data-pick]")) {
    button.setAttribute("aria-pressed", String(os === button.dataset.pick));
  }
  for (const part of document.querySelectorAll("section[data-os]")) {
    part.hidden = os !== "all" && os !== part.dataset.os;
  }
}

function followFragment() {
  let target = document.getElementById(location.hash.slice(1));
  const part = target?.closest("section[data-os]");
  // A shared link can point to a section hidden by a previous choice.
  if (part && os !== "all") os = part.dataset.os;
  applySystem();
  if (part) target.scrollIntoView();
  // Older manual links use language-specific aliases just before the heading.
  if (target?.matches(".manual-body a[id]:empty")) {
    let heading = target.parentElement.nextElementSibling;
    while (heading?.matches("p") && heading.querySelector("a[id]:empty")) {
      heading = heading.nextElementSibling;
    }
    if (heading?.matches("h2[id], h3[id]")) target = heading;
  }
  if (target?.id === "english") target = null;
  if (language && language.origin === location.origin) {
    language.setAttribute("href", alternate + (target ? "#" + target.id : ""));
  }
}

theme.addEventListener("click", () => {
  dark = !dark;
  applyTheme();
  preference("theme", dark ? "dark" : "light");
});
environment?.addEventListener("click", event => {
  const choice = event.target.closest("button[data-pick]");
  if (!choice) return;
  os = choice.dataset.pick;
  applySystem();
  preference("os", os);
  if (document.getElementById(location.hash.slice(1))?.closest("section[data-os][hidden]")) {
    history.replaceState(history.state, "", "#environment");
    followFragment();
  }
});
addEventListener("hashchange", followFragment);
applyTheme();
followFragment();

const products = document.querySelector(".products");
const search = document.querySelector(".search");
const input = search.querySelector("input");
const list = search.querySelector("#matches");
const statusText = list.querySelector("[role=status]");
const hits = Array.from(list.querySelectorAll(".hits a[href][data-topic]"));
const normalize = s => s.normalize("NFKC").toLowerCase().replace(/’/g, "'").replace(/[\s・()-]/g, "");
const index = hits.map(row => {
  const title = normalize(row.textContent);
  const terms = normalize(row.dataset.terms || "");
  const body = normalize(typeof articleText === "undefined" ? "" : articleText[row.dataset.topic] || "");
  return {row, title, terms, body};
});

function filter() {
  const query = normalize(input.value);
  if (!query) {
    list.hidden = true;
    return;
  }
  const words = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  const results = [];
  for (const {row, title, terms, body} of index) {
    const match = words.every(word => title.includes(word) || terms.includes(word) || body.includes(word));
    row.hidden = !match;
    if (match) {
      // The curated task aliases come before manual chapters on an equal match.
      const score = words.filter(w => terms.includes(w) || title.includes(w)).length
        + (title.includes(query) || terms.includes(query) ? 2 : Number(body.includes(query)));
      results.push({row, score});
    }
  }
  results.sort((a, b) => b.score - a.score);
  for (const {row} of results) list.querySelector(".hits").append(row);
  list.hidden = false;
  const ja = document.documentElement.lang === "ja";
  const count = results.length;
  statusText.textContent = count ? (ja ? count + "件の検索結果" : count + (count === 1 ? " result" : " results")) : statusText.dataset.empty;
}

search.hidden = false;
input.addEventListener("input", filter);
input.addEventListener("focus", filter);
input.addEventListener("click", filter);
list.addEventListener("click", event => {
  if (event.target.closest("a[href]")) list.hidden = true;
});
search.addEventListener("keydown", event => {
  if (event.isComposing || list.hidden) return;
  const rows = Array.from(list.querySelectorAll(".hits a:not([hidden])"));
  if (event.key === "Enter" && event.target === input) {
    event.preventDefault();
    rows[0]?.click();
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const controls = [input, ...rows];
    const target = controls.indexOf(event.target) + (event.key === "ArrowDown" ? 1 : -1);
    controls[(target + controls.length) % controls.length].focus();
  }
});
document.addEventListener("keydown", event => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "/" && event.target !== input) {
    event.preventDefault();
    input.focus();
    input.select();
  }
  if (event.key === "Escape") {
    if (products.open) {
      products.open = false;
      products.querySelector("summary").focus();
    }
    if (!list.hidden) {
      event.preventDefault();
      input.focus();
      list.hidden = true;
    }
  }
});
for (const type of ["click", "focusin"]) {
  document.addEventListener(type, event => {
    if (!products.contains(event.target)) products.open = false;
    if (!search.contains(event.target)) list.hidden = true;
  });
}
