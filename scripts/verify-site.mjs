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
  "datenschutz/index.html",
  "en/privacy/index.html",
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

// Verify language-specific OG/Twitter images on all 12 pages
for (const rel of htmlFiles) {
  const html = readFileSync(join(dist, rel), "utf8");
  const isEn = rel.startsWith("en/");
  const expectedOg = isEn ? "https://tadtracker.org/og-en.png" : "https://tadtracker.org/og.png";
  assert.ok(html.includes('property="og:image" content="' + expectedOg + '"'), rel + ": wrong og:image");
  assert.ok(html.includes('name="twitter:image" content="' + expectedOg + '"'), rel + ": wrong twitter:image");
}

console.log("All " + htmlFiles.length + " pages + JS bundles passed verification (canonical, hreflang, GA4, contact, readiness, zero em/en dashes).");

// Privacy policy pages and links
const privacyPages = {
  de: { rel: "datenschutz/index.html", other: "en/privacy/", dates: "Stand: 29. Dezember 2026" },
  en: { rel: "en/privacy/index.html", other: "datenschutz/", dates: "Last updated: December 29, 2026" },
};
for (const [lang, own] of Object.entries(privacyPages)) {
  const html = readFileSync(join(dist, own.rel), "utf8");
  assert.ok(html.includes('<html lang="' + lang + '">'), own.rel + ": wrong language");
  const base = lang === "de" ? "https://tadtracker.org/datenschutz/" : "https://tadtracker.org/en/privacy/";
  assert.ok(html.includes('<link rel="canonical" href="' + base + '">'), own.rel + ": wrong canonical");
  assert.ok(html.includes('<link rel="alternate" hreflang="de" href="https://tadtracker.org/datenschutz/">'), own.rel);
  assert.ok(html.includes('<link rel="alternate" hreflang="en" href="https://tadtracker.org/en/privacy/">'), own.rel);
  assert.ok(html.includes(own.dates), own.rel + ": missing date");
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  assert.ok(main.includes("Tobias Goebel") && main.includes("Brevo GmbH") && main.includes("Gemini API"), own.rel + ": incomplete privacy policy");
}
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
for (const url of ["https://tadtracker.org/datenschutz/", "https://tadtracker.org/en/privacy/"]) {
  assert.ok(sitemap.includes("<loc>" + url + "</loc>"), "sitemap: missing " + url);
}
for (const rel of htmlFiles) {
  const html = readFileSync(join(dist, rel), "utf8");
  const pageUrl = new URL("https://tadtracker.org/" + rel);
  const privacyLinks = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(?:Datenschutz|Privacy policy|privacy policy|Privacy)<\/a>/g)].map((m) => m[1]);
  for (const href of privacyLinks) {
    const expected = rel.startsWith("en/") ? "https://tadtracker.org/en/privacy/" : "https://tadtracker.org/datenschutz/";
    assert.equal(new URL(href, pageUrl).href, expected, rel + ": privacy link " + href);
  }
  if (html.includes('id="consent-banner"')) {
    assert.ok(privacyLinks.length > 0, rel + ": no privacy link");
  }
}
for (const f of ["", ...readdirSync(assetsDir).map((n) => "assets/" + n)]) {
  const targets = f ? [f] : htmlFiles;
  for (const rel of targets) {
    const content = readFileSync(join(dist, rel), "utf8");
    assert.ok(!/techtalktobi\.com\/(?:de\/)?privacy/.test(content), rel + ": old privacy link remains");
  }
}

// German privacy page addresses readers informally, like the rest of the site.
{
  const html = readFileSync(join(dist, "datenschutz/index.html"), "utf8");
  const objectSentence = "Sie speichert deine IP-Adresse nicht in ihrer Datenbank";
  assert.ok(html.includes(objectSentence), "datenschutz: missing Bewertungsfunktion sentence");
  const rest = html.replace(objectSentence, "");
  const formal = rest.match(/(?<![\p{L}])(?:Sie|Ihnen|Ihre?[a-z]*)(?![\p{L}])/gu) || [];
  assert.deepEqual(formal, [], "datenschutz: formal address remains");
  assert.ok(html.includes("<h2>Deine Rechte</h2>"), "datenschutz: missing informal rights heading");
}
