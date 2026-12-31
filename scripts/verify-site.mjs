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
  "nl/index.html",
  "nl/beoordelen/index.html",
  "nl/beoordelingen/index.html",
  "nl/rollout/index.html",
  "nl/over/index.html",
  "nl/privacy/index.html",
];

for (const rel of htmlFiles) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes('rel="canonical"'), rel + ": missing canonical");
  assert.ok(html.includes('hreflang="de"'), rel + ": missing hreflang=de");
  assert.ok(html.includes('hreflang="en"'), rel + ": missing hreflang=en");
  assert.ok(html.includes('hreflang="nl"'), rel + ": missing hreflang=nl");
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
  const isEn = rel.startsWith("en/") || rel.startsWith("nl/");
  const expectedOg = isEn ? "https://tadtracker.org/og-en.png" : "https://tadtracker.org/og.png";
  assert.ok(html.includes('property="og:image" content="' + expectedOg + '"'), rel + ": wrong og:image");
  assert.ok(html.includes('name="twitter:image" content="' + expectedOg + '"'), rel + ": wrong twitter:image");
}

console.log("All " + htmlFiles.length + " pages + JS bundles passed verification (canonical, hreflang, GA4, contact, readiness, zero em/en dashes).");

// Privacy policy pages and links
const privacyPages = {
  de: { rel: "datenschutz/index.html", other: "en/privacy/", dates: "Stand: 30. Dezember 2026" },
  en: { rel: "en/privacy/index.html", other: "datenschutz/", dates: "Last updated: December 30, 2026" },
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
  const privacyLinks = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(?:Datenschutz|Privacy policy|privacy policy|Privacy|privacyverklaring)<\/a>/g)].map((m) => m[1]);
  for (const href of privacyLinks) {
    const expected = rel.startsWith("en/") ? "https://tadtracker.org/en/privacy/" : rel.startsWith("nl/") ? "https://tadtracker.org/nl/privacy/" : "https://tadtracker.org/datenschutz/";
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
  const objectSentence = "einen mit einem geheimen Schlüssel berechneten Hashwert deiner IP-Adresse in seiner Datenbank";
  assert.ok(html.includes(objectSentence), "datenschutz: missing IP hash sentence");
  const rest = html.replace(objectSentence, "");
  const formal = rest.match(/(?<![\p{L}])(?:Sie|Ihnen|Ihre?[a-z]*)(?![\p{L}])/gu) || [];
  assert.deepEqual(formal, [], "datenschutz: formal address remains");
  assert.ok(html.includes("<h2>Deine Rechte</h2>"), "datenschutz: missing informal rights heading");
}

// About pages: the introduction is a single paragraph in each language.
for (const [rel, heading, text] of [
  [
    "ueber/index.html",
    "Was ist der TAD Tracker?",
    "Im TAD Tracker bewerten Fahrerinnen und Fahrer von Tesla Assisted Driving (TAD), wie gut dieses überwachte Fahrerassistenzsystem der Stufe 2 bereits typische Fahr- und Verkehrssituationen meistert. Für jede neue Softwareversion wird neu bewertet. So zeigt der TAD Tracker laufend, wie sich die Bewertungen von Version zu Version entwickeln, und ist keine einmalige Momentaufnahme. Die Bewertungen sind subjektive Einschätzungen der Community."
  ],
  [
    "en/about/index.html",
    "What is TAD Tracker?",
    "On TAD Tracker, Tesla Assisted Driving (TAD) drivers rate how well this supervised Level 2 driver-assistance system already handles typical driving and traffic situations. Every new software version is rated afresh, so TAD Tracker continuously shows how ratings evolve from version to version rather than being a one-off snapshot. All ratings are subjective assessments by the community."
  ]
]) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes("<h2>" + heading + "</h2>\n<p>" + text + "</p>\n</section>"), rel + ": unexpected About introduction");
}

// About pages: built output includes the misuse-protection section.
for (const [rel, heading] of [["ueber/index.html","So schützen wir die Bewertungen"],["en/about/index.html","How we keep the ratings honest"]]) {
  const html = readFileSync(join(dist, rel), "utf8");
  assert.ok(html.includes('<section class="card" id="misuse-protection">\n<h2>' + heading + '</h2>'), rel + ": missing misuse-protection section");
}
