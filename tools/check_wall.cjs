"use strict";

// Run after building the site. Playwright serves local files at the production
// paths so absolute links and sessionStorage work without a server or network.
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { chromium } = require("playwright");
const origin = "https://support.nyanreal.jp";
const base = lang => "/spatial-wall/" + (lang === "en" ? "en/" : "");
const manual = lang => "/spatial-wall/manual/" + lang + "/";

async function localPage(browser, options, run) {
  const context = await browser.newContext({ ...options, serviceWorkers: "block" });
  const errors = [];
  await context.routeWebSocket("**/*", socket => {
    errors.push("Unexpected WebSocket: " + socket.url());
    return socket.close();
  });
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const { pathname } = url;
    // Never fall back to the network, including for scripts, images and searches.
    const local = /^\/(assets|spatial-wall)\/[a-zA-Z0-9_./-]*$/.test(pathname);
    if (url.origin !== origin || !local || request.method() !== "GET" ||
        (url.search && !/^\?v=[a-z0-9.-]+$/i.test(url.search))) {
      errors.push("Unexpected request: " + request.url());
      return route.abort();
    }
    const path = join(__dirname, "..", pathname, pathname.endsWith("/") ? "index.html" : "");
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
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function layout(page) {
  assert.equal(new URL(page.url()).search, "", page.url());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            "Horizontal overflow on " + page.url());
}

async function navigate(page, path, action) {
  await Promise.all([page.waitForURL(origin + path), action()]);
  await layout(page);
}

async function check(page, lang, scheme) {
  const home = base(lang);
  const other = lang === "ja" ? "en" : "ja";
  const open = () => page.goto(origin + home);
  const press = key => page.keyboard.press(key);
  const follow = (selector, path) => navigate(page, path, () => page.locator(selector).first().click());
  const article = topic => follow('article a[href="' + home + topic + '/"]', home + topic + "/");
  const card = topic => follow('.task[href="' + home + topic + '/"]', home + topic + "/");
  const selected = async os => {
    const visible = page.locator("section[data-os]:visible");
    assert.equal(await visible.count(), 1, "Expected one OS on " + page.url());
    assert.equal(await visible.getAttribute("data-os"), os);
  };

  await open();
  await layout(page);
  const input = page.locator(".field input");
  await press("/");
  assert.ok(await input.evaluate(el => el === document.activeElement));
  await input.fill("zzzzzz");
  assert.equal(await page.locator(".hits a:visible").count(), 0);
  await press("Escape");
  assert.ok(await page.locator("#matches").isHidden());

  const steamvr = manual(lang) + "#steamvr";
  for (const term of ["VR Bridge", "SteamVR"]) {
    await input.fill(term);
    assert.equal(await page.locator(".hits a:visible").first().getAttribute("href"), steamvr);
  }
  await press("Escape");
  await follow('.faq a[href="' + steamvr + '"]', steamvr);
  assert.ok(await page.locator("article #steamvr").isVisible());
  await open();

  for (const term of ["BOOTH", lang === "ja" ? "価格" : "pricing"]) {
    await input.fill(term);
    assert.equal(await page.locator(".hits a:visible").first().getAttribute("href"), home + "trial/#purchase", term);
  }
  await follow(".hits a:visible", home + "trial/#purchase");
  await follow('article a[href$="contact/#orders"]', home + "contact/#orders");
  await follow('article a[href$="trial/#register"]', home + "trial/#register");
  await open();

  const cases = [
    ["1 Pro+", "devices"], ["VDD", "virtual-display"], ["QR", "qr"],
    [lang === "ja" ? "更新履歴" : "release notes", "download"],
    [lang === "ja" ? "labwc パッチ" : "labwc patch", "features"],
    ["表示する画面なし", "no-picture"], ["仮想ディスプレイ", "virtual-display"],
    ["Windows 映らない", "no-picture"], ["macOS black screen", "no-picture"],
    ["スマホからの操作を受け付ける", "qr"], ["Accept remote control from a phone", "qr"],
    [lang === "en" ? "black screen" : "真っ黒", "no-picture"]
  ];
  for (const [term, target] of cases) {
    await input.fill(term);
    const first = page.locator(".hits a:visible").first();
    assert.ok(await first.isVisible(), "Missing search result for " + term);
    assert.equal(new URL(await first.getAttribute("href"), origin).pathname, home + target + "/", term);
  }
  await press("ArrowDown");
  await navigate(page, home + "no-picture/", () => press("Enter"));
  const recovery = page.url();

  await open();
  await card("troubleshoot");
  await article("no-picture");
  assert.equal(page.url(), recovery);

  await open();
  await card("compatibility");
  // A saved platform should not hide a package reached from a search result.
  await page.locator('[data-pick="windows"]').press("Space");
  await selected("windows");
  for (const [term, os, hidden] of [["DMG", "macos", "ZIP"], ["ZIP", "windows", "DMG"]]) {
    const url = home + "download/#" + os;
    await input.fill(term);
    assert.equal(await page.locator(".hits a:visible").first().getAttribute("href"), url);
    await navigate(page, url, () => press("Enter"));
    await page.locator("article #" + os).waitFor({ state: "visible" });
    await selected(os);
    const text = await page.locator("article").innerText();
    assert.ok(text.includes(term) && !text.includes(hidden), term);
  }
  await open();
  await card("compatibility");
  for (const os of ["windows", "gnome", "pi", "macos"]) {
    await page.locator('[data-pick="' + os + '"]').press("Space");
    await selected(os);
  }
  for (const step of ["download", "guide", "trial", "guide", "no-picture", "virtual-display"]) {
    await article(step);
  }
  await page.locator("#theme").press("Enter");
  await follow(".language", base(other) + "virtual-display/");
  await page.reload();
  await selected("macos");
  assert.equal(await page.locator("#theme").getAttribute("aria-pressed"), String(scheme === "light"));
  await input.fill("3DoF");
  await navigate(page, base(other) + "troubleshoot/#tracking", () => press("Enter"));
  await follow(".language", home + "troubleshoot/#tracking");
  assert.equal(await page.locator("html").getAttribute("lang"), lang);

  // The first fragment is loaded with the page. The others change in place.
  for (const os of ["windows", "macos", "gnome", "pi"]) {
    await page.goto(origin + home + "guide/#" + os);
    await page.locator("#" + os).waitFor({ state: "visible" });
    await layout(page);
  }

  await input.fill("1 Pro+");
  await navigate(page, home + "devices/", () => press("Enter"));
  assert.match(await page.locator("article").innerText(), /XREAL 1 Pro\+/);
  // This shortcut occurs in the manual body, outside the search labels.
  await input.fill("Ctrl+Alt+H");
  const chapter = manual(lang) + "#controlling-it";
  const hit = '.hits a[href="' + chapter + '"]';
  assert.ok(await page.locator(hit).isVisible(), "Missing full-text manual result");
  await follow(hit, chapter);
  assert.ok(await page.locator("article table").first().isVisible());
  await page.locator("details.contents > summary").click();
  await layout(page);
  const section = "#audio-wall";
  await follow('details.contents a[href$="' + section + '"]', manual(lang) + section);
  await follow(".language", manual(other) + section);
  assert.ok(await page.locator(section).isVisible());
  for (const [alias, id] of [["#_40", "tested-configurations-and-known-limitations"],
                             ["#phone-remote", "phone-remote-remote"]]) {
    await page.goto(origin + manual("ja") + alias);
    await follow(".language", manual("en") + "#" + id);
    assert.ok(await page.locator("#" + id).isVisible());
  }
}

async function noScript(page, lang) {
  const home = base(lang);
  await page.goto(origin + home);
  await page.locator('.task[href="' + home + 'guide/"]').click();
  await page.locator('article a[href="' + home + 'no-picture/"]').click();
  assert.equal(await page.locator("section[data-os]:visible").count(), 4);
  await page.goto(origin + manual(lang));
  await page.locator("details.contents > summary").click();
  assert.ok(await page.locator("details.contents > ul").isVisible());
  await layout(page);
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const lang of ["ja", "en"]) {
      for (const [width, colorScheme] of [[390, "dark"], [1280, "light"]]) {
        const options = { viewport: { width, height: 820 }, colorScheme };
        await localPage(browser, options, page => check(page, lang, colorScheme));
        console.log("OK", lang, width, colorScheme);
      }
      await localPage(browser, { javaScriptEnabled: false }, page => noScript(page, lang));
      console.log("OK", lang, "no JS");
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
