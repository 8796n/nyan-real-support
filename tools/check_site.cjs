"use strict";

// Run after build_pages.py. Only the generated pages and their local assets are served.
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { chromium } = require("playwright");
const origin = "https://support.nyanreal.jp";
const github = "https://github.com/8796n/nyan-real-";
const products = ["key-studio", "vdd", "firmware-kit", "media-player"];
const home = lang => lang === "ja" ? "/" : "/en/";
const product = (key, lang) => "/" + key + home(lang);
const pages = new Set(["ja", "en"].flatMap(lang => [
  home(lang), "/spatial-wall/manual/" + lang + "/",
  ...[...products, "vr-bridge"].map(key => product(key, lang))
]));

async function localPage(browser, options, check) {
  const context = await browser.newContext({ ...options, serviceWorkers: "block" });
  const errors = [];
  await context.routeWebSocket("**/*", socket => {
    errors.push(socket.url());
    return socket.close();
  });
  await context.route("**/*", async route => {
    const req = route.request();
    const { origin: host, pathname, search } = new URL(req.url());
    const asset = /^\/assets\/[a-z0-9-]+\.(css|js|webp|png|jpg)$/.test(pathname);
    const image = /^\/spatial-wall\/manual\/(ja|en)\/manual-images\/[a-z-]+\.png$/.test(pathname);
    if (host !== origin || req.method() !== "GET" || !(pages.has(pathname) || asset || image) ||
        (search && !(asset && /^\?v=[a-z0-9.-]+$/i.test(search)))) {
      errors.push(req.url());
      return route.abort();
    }
    const path = join(__dirname, "..", pathname, pages.has(pathname) ? "index.html" : "");
    try {
      await route.fulfill({ path });
    } catch (error) {
      errors.push(error.message);
      await route.abort();
    }
  });
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  try {
    await check(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const links = (page, selector) => page.locator(selector).evaluateAll(nodes => nodes.map(a => a.href));

async function layout(page, lang) {
  const url = page.url();
  assert.equal(await page.locator("html").getAttribute("lang"), lang, url);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url);
  assert.deepEqual(await links(page, "header a.brand"), [origin + home(lang)], url);
  assert.equal(await page.locator(".search, #matches, script[src*='spatial-wall-search']").count(), 0, url);
  const actions = await links(page, "header .actions a, main .button, footer a");
  assert.ok(!actions.some(href => /\/spatial-wall\/(?:en\/)?(?:contact|download|manual)\//.test(href)), url);
  assert.equal(await page.locator("#theme").getAttribute("aria-pressed"), "true", url);
}

async function switchLanguage(page, path) {
  // The language URL follows in-page navigation on the hashchange event.
  const language = page.locator('header a.language[href="' + path + '"]');
  await Promise.all([page.waitForURL(origin + path), language.click()]);
}

async function checkSite(page) {
  await page.goto(origin + "/");
  await page.locator("#theme").click();
  for (const lang of ["ja", "en"]) {
    await layout(page, lang);
    const cards = await links(page, "main a.product-card");
    const expected = [...products, "spatial-wall"].map(key => origin + product(key, lang));
    assert.deepEqual(cards.sort(), expected.sort());
    await page.locator(".products summary").click();
    assert.ok(await page.locator(".products nav").isVisible());
    await page.keyboard.press("Escape");
    assert.ok(await page.locator(".products nav").isHidden());
    if (lang === "ja") await switchLanguage(page, home("en"));
  }
  await page.goto(origin + "/spatial-wall/manual/ja/#steamvr");
  assert.equal(await page.locator("#theme").getAttribute("aria-pressed"), "true");
  await page.locator(".brand").click();
  await layout(page, "ja");
  for (const key of products) {
    await page.goto(origin + "/");
    await page.locator('a.product-card[href="' + product(key, "ja") + '"]').click();
    for (const lang of ["ja", "en"]) {
      assert.equal(new URL(page.url()).pathname, product(key, lang));
      await layout(page, lang);
      const primary = await links(page, "main .product-actions a.primary");
      assert.equal(await page.locator("main #support").count(), Number(key !== "media-player"), key);
      if (key === "media-player") {
        assert.ok(await page.locator("main #availability").isVisible());
        assert.equal(await page.locator("main .button, main a[download]").count(), 0);
      } else {
        const action = {
          "key-studio": "https://key.nyanreal.jp/",
          "vdd": github + "vdd/releases/tag/",
          "firmware-kit": github + "firmware-kit/blob/main/README" + (lang === "en" ? ".en.md" : ".md")
        }[key];
        assert.equal(primary.length, 1, key);
        assert.ok(key === "vdd" ? primary[0].startsWith(action) : primary[0] === action, primary[0]);
        const contact = key === "key-studio" ? github + "support/issues/new?template=key-studio.yml"
                                             : github + key + "/issues";
        assert.ok((await links(page, "main a")).includes(contact), contact);
      }
      if (lang === "ja") {
        const anchor = key === "media-player" ? "" : "#support";
        if (anchor) await page.locator('nav.contents a[href="#support"]').click();
        await switchLanguage(page, product(key, "en") + anchor);
      }
    }
  }
}

async function checkRedirects(page) {
  for (const lang of ["ja", "en"]) {
    const target = origin + "/spatial-wall/manual/" + lang + "/#steamvr";
    await page.goto(origin + product("vr-bridge", lang), { waitUntil: "commit" });
    await page.waitForURL(target);
    assert.ok(await page.locator("article #steamvr").isVisible(), target);
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const width of [320, 390, 1280]) {
      await localPage(browser, { viewport: { width, height: 820 }, colorScheme: "light" }, checkSite);
      console.log("OK site ja/en", width);
    }
    for (const javaScriptEnabled of [true, false]) {
      await localPage(browser, { javaScriptEnabled }, checkRedirects);
      console.log("OK VR Bridge ja/en, JS", javaScriptEnabled);
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
