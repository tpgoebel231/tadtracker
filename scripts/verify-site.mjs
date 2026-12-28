import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const dist = resolve("dist");
const htmlFiles = [
  "index.html",
  "bewerten/index.html",
  "bewertungen/index.html",
  "rollout/index.html",
  "ueber/index.html",
  "en/index.html",
  "en/rate/index.html",
  "en/ratings/index.html",
  "en/rollout/index.html",
  "en/about/index.html",
];

for (const rel of htmlFiles) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes('rel="canonical"'), rel + ": missing canonical");
  assert.ok(html.includes('hreflang="de"'), rel + ": missing hreflang=de");
  assert.ok(html.includes('hreflang="en"'), rel + ": missing hreflang=en");
  assert.ok(html.includes('hreflang="x-default"'), rel + ": missing hreflang=x-default");
  assert.ok(html.includes("G-J5PPHY5586"), rel + ": missing GA4 tag");
  assert.ok(!/[\u2013\u2014]/.test(html), rel + ": contains em or en dash!");
}

// Check built JS files too for em/en dashes
const assetsDir = join(dist, "assets");
for (const f of readdirSync(assetsDir)) {
  if (!f.endsWith(".js")) continue;
  const content = readFileSync(join(assetsDir, f), "utf8");
  assert.ok(!/[\u2013\u2014]/.test(content), "assets/" + f + ": contains em or en dash!");
}

// Verify Contact info on both About pages
for (const rel of ["ueber/index.html", "en/about/index.html"]) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes("https://x.com/tpgoebel"), rel + ": missing X link");
  assert.ok(html.includes("mailto:tobias+TAD@mail.grokbot.com"), rel + ": missing mailto link");
}

// Verify readiness widget on both Home pages
for (const rel of ["index.html", "en/index.html"]) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes('id="readiness-widget"'), rel + ": missing readiness widget");
}

// Verify "TeslaTobi" links to the YouTube channel on both About pages
for (const rel of ["ueber/index.html", "en/about/index.html"]) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes('<a href="https://www.youtube.com/@TeslaTobi" target="_blank" rel="noopener noreferrer">TeslaTobi</a>'), rel + ": TeslaTobi is not linked to the YouTube channel");
}

console.log("All " + htmlFiles.length + " pages + JS bundles passed verification (canonical, hreflang, GA4, contact, readiness, zero em/en dashes).");
