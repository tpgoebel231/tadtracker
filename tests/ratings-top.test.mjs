import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("ratings top places version and status before the jump button and section navigation", () => {
  const src = read("src/results.ts");
  const start = src.indexOf('<div class="results-top">');
  assert.ok(start >= 0);
  const parts = ['id="f-version"', 'id="f-version-hint"', 'class="results-top-meta"', 'class="btn p jump-btn"', '<nav class="section-nav"'];
  let prev = start;
  for (const part of parts) {
    const at = src.indexOf(part, start);
    assert.ok(at > prev, part);
    prev = at;
  }
  const css = read("src/style.css");
  assert.doesNotMatch(css, /\.results-top\{[^}]*grid-template-columns/);
  assert.match(css, /\.results-version-pick\{[^}]*max-width:360px/);
});

test("home and About Discord buttons use the renamed channel", () => {
  for (const rel of ["index.html", "en/index.html", "ueber/index.html", "en/about/index.html"]) {
    const html = read(rel);
    assert.ok(html.includes("Discord: #tad-fsd"), rel);
    assert.doesNotMatch(html, /#fsd\b/, rel);
    assert.ok(html.includes('href="https://discord.gg/BXxCesG2d"'), rel);
  }
});

test("home readiness heading is translated on the German and Dutch pages", () => {
  assert.ok(read("index.html").includes('<aside id="readiness-widget" aria-label="Bereit für Unsupervised?">'));
  assert.ok(read("en/index.html").includes('<aside id="readiness-widget" aria-label="Unsupervised Readiness">'));
  assert.ok(read("nl/index.html").includes('<aside id="readiness-widget" aria-label="Klaar voor Unsupervised?">'));
  assert.ok(read("src/readiness.ts").includes('de: "Bereit für Unsupervised?", en: "Unsupervised Readiness", nl: "Klaar voor Unsupervised?"'));
});
