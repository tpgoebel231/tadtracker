import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { stripTypeScriptTypes } from "node:module";

const root = path.resolve(import.meta.dirname, "..");
function pages(dir = path.join(root, "dist"), prefix = "") {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = prefix + entry.name;
    if (entry.isDirectory()) found.push(...pages(full, rel + "/"));
    else if (entry.name.endsWith(".html")) {
      const html = fs.readFileSync(full, "utf8");
      if (html.includes('id="site-header"')) found.push({ rel, html });
    }
  }
  return found;
}

function initial(html, saved, blocked = false) {
  const match = html.match(/<script id="tad-theme-init">([\s\S]*?)<\/script>/);
  assert.ok(match, "missing theme initialization script");
  const attrs = {};
  const meta = {};
  vm.runInNewContext(match[1], {
    localStorage: { getItem(key) { if (blocked) throw new Error("blocked"); return key === "tad.theme" ? saved : null; } },
    document: {
      documentElement: { setAttribute(k, v) { attrs[k] = v; } },
      querySelector() { return { setAttribute(k, v) { meta[k] = v; } }; },
    },
  });
  return { attrs, meta };
}

test("every built page applies the saved theme before paint, defaulting to light", () => {
  const all = pages();
  assert.ok(all.length >= 12);
  for (const { rel, html } of all) {
    const head = html.slice(0, html.indexOf("</head>"));
    const init = head.indexOf('id="tad-theme-init"');
    assert.ok(init > head.indexOf('<meta name="color-scheme"'), rel);
    assert.ok(init < head.indexOf("<!-- Google Analytics"), rel);
    assert.deepEqual({ ...initial(html, null).attrs }, { "data-theme": "light" }, rel);
    assert.deepEqual({ ...initial(html, "unexpected").attrs }, { "data-theme": "light" }, rel);
    assert.deepEqual({ ...initial(html, "dark", true).attrs }, { "data-theme": "light" }, rel);
    const dark = initial(html, "dark");
    assert.equal(dark.attrs["data-theme"], "dark", rel);
    assert.equal(dark.meta.content, "dark", rel);
  }
});

function loadTheme() {
  const source = fs.readFileSync(path.join(root, "src/theme.ts"), "utf8");
  const js = stripTypeScriptTypes(source).replaceAll("export const ", "const ").replaceAll("export function ", "function ") + "\nObject.assign(exports, { THEME_TOGGLE_HTML, mountTheme });";
  const exports = {};
  return { js, exports };
}

for (const [lang, dark, light] of [
  ["de", "Dunkles Design", "Helles Design"],
  ["en", "Dark mode", "Light mode"],
  ["nl", "Donkere modus", "Lichte modus"],
]) {
  test("theme toggle stores and restores the choice with " + lang + " labels", () => {
    const saved = new Map();
    const listeners = {};
    const attrs = {};
    const meta = {};
    const button = {
      setAttribute(k, v) { attrs[k] = v; },
      addEventListener(k, fn) { listeners[k] = fn; },
    };
    const document = {
      documentElement: { lang, dataset: { theme: "light" } },
      querySelector(sel) { return { setAttribute(k, v) { meta[sel] = v; } }; },
    };
    const window = { addEventListener(k, fn) { listeners[k] = fn; } };
    const localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) };
    const { js, exports } = loadTheme();
    vm.runInNewContext(js, { exports, module: { exports }, document, window, localStorage });
    exports.mountTheme({ querySelector: () => button });
    assert.equal(attrs["aria-label"], dark);
    listeners.click();
    assert.equal(document.documentElement.dataset.theme, "dark");
    assert.equal(saved.get("tad.theme"), "dark");
    assert.equal(attrs["aria-label"], light);
    assert.equal(meta['meta[name="color-scheme"]'], "dark");
    listeners.click();
    assert.equal(document.documentElement.dataset.theme, "light");
    assert.equal(saved.get("tad.theme"), "light");
    assert.equal(attrs["aria-label"], dark);
    listeners.storage({ key: "tad.theme", newValue: "dark" });
    assert.equal(document.documentElement.dataset.theme, "dark");
  });
}

test("theme toggle is mounted directly after the language switcher", () => {
  const layout = fs.readFileSync(path.join(root, "src/layout.ts"), "utf8");
  assert.match(layout, /langSwitcher \+\s*THEME_TOGGLE_HTML \+/);
  assert.match(layout, /mountTheme\(header\)/);
  const css = fs.readFileSync(path.join(root, "src/style.css"), "utf8");
  assert.match(css, /color-scheme:var\(--scheme\)/);
  assert.match(css, /--scheme:light/);
  assert.match(css, /--scheme:dark/);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
});
