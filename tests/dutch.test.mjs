// Dutch localization checks. Run: node --test tests/
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const pages = {
  "nl/index.html": ["https://tadtracker.org/nl/", "https://tadtracker.org/", "https://tadtracker.org/en/"],
  "nl/beoordelen/index.html": ["https://tadtracker.org/nl/beoordelen/", "https://tadtracker.org/bewerten/", "https://tadtracker.org/en/rate/"],
  "nl/beoordelingen/index.html": ["https://tadtracker.org/nl/beoordelingen/", "https://tadtracker.org/bewertungen/", "https://tadtracker.org/en/ratings/"],
  "nl/rollout/index.html": ["https://tadtracker.org/nl/rollout/", "https://tadtracker.org/rollout/", "https://tadtracker.org/en/rollout/"],
  "nl/over/index.html": ["https://tadtracker.org/nl/over/", "https://tadtracker.org/ueber/", "https://tadtracker.org/en/about/"],
  "nl/privacy/index.html": ["https://tadtracker.org/nl/privacy/", "https://tadtracker.org/datenschutz/", "https://tadtracker.org/en/privacy/"],
};

test("Dutch pages have lang, canonical, hreflang for all three languages, GA and no dashes", () => {
  for (const [rel, [nl, de, en]] of Object.entries(pages)) {
    const html = read(rel);
    assert.ok(html.includes('<html lang="nl">'), rel);
    assert.ok(html.includes('<link rel="canonical" href="' + nl + '">'), rel);
    assert.ok(html.includes('<link rel="alternate" hreflang="de" href="' + de + '">'), rel);
    assert.ok(html.includes('<link rel="alternate" hreflang="en" href="' + en + '">'), rel);
    assert.equal(html.split('<link rel="alternate" hreflang="nl" href="' + nl + '">').length, 2, rel + ": one nl hreflang");
    assert.ok(html.includes('hreflang="x-default"'), rel);
    assert.ok(html.includes('property="og:locale" content="nl_NL"'), rel);
    assert.ok(html.includes("G-J5PPHY5586"), rel + ": GA tag");
    assert.ok(html.includes('id="consent-banner"'), rel);
    assert.ok(!/[\u2013\u2014]/.test(html), rel + ": dash");
    assert.ok(!/data-root="en/.test(html), rel + ": link still points to English");
  }
});

test("German and English pages link to their Dutch counterpart", () => {
  for (const [nl, [nlUrl, de, en]] of Object.entries(pages)) {
    for (const url of [de, en]) {
      const rel = url.replace("https://tadtracker.org/", "") + "index.html";
      const html = read(rel);
      assert.ok(html.includes('<link rel="alternate" hreflang="nl" href="' + nlUrl + '">'), rel + " -> " + nl);
    }
  }
  const sitemap = read("public/sitemap.xml");
  for (const [, [nlUrl]] of Object.entries(pages)) assert.ok(sitemap.includes("<loc>" + nlUrl + "</loc>"), nlUrl);
});

test("Dutch copy uses informal je and the approved readiness wording", () => {
  assert.ok(read("nl/over/index.html").includes("<h2>Zo houden we de beoordelingen betrouwbaar</h2>"));
  assert.ok(read("nl/over/index.html").includes("Je hebt geen account nodig en hoeft niet in te loggen om mee te doen."));
  const privacy = read("nl/privacy/index.html");
  assert.ok(privacy.includes("naar het Duits, Engels en Nederlands"));
  assert.ok(!/(?<![\p{L}])(?:U|Uw)(?![\p{L}])/u.test(privacy.replace(/<[^>]+>/g, " ")), "formal U in Dutch privacy");
  assert.ok(read("src/i18n.ts").includes("0 = kan het helemaal niet, 8 = even goed als een mens, 9 = iets beter dan een mens, 10 = duidelijk beter dan een mens."));
  assert.ok(read("nl/rollout/index.html").includes("TAD-uitrol in Europa"));
  assert.ok(read("src/rollout.ts").includes("Rijhulpsysteem (Level 2), geen robotaxi"));
});

let i18n, comments, catalog;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-nl-"));
  for (const f of fs.readdirSync(path.join(root, "src")).filter((f) => f.endsWith(".ts"))) {
    const text = fs.readFileSync(path.join(root, "src", f), "utf8").replace(/from "(\.\/[^"]+)"/g, 'from "$1.mts"');
    fs.writeFileSync(path.join(dir, f.replace(/\.ts$/, ".mts")), text);
  }
  i18n = await import(path.join(dir, "i18n.mts"));
  comments = await import(path.join(dir, "comment-translation.mts"));
  catalog = await import(path.join(dir, "country-catalog.mts"));
  catalog.applyConfigCatalog(JSON.parse(read("tests/fixtures/live-config.json")));
});

test("all 38 criteria have Dutch text", () => {
  const ids = Object.keys(i18n.CRITERION_EN);
  assert.equal(ids.length, 38);
  for (const id of ids) {
    assert.ok(i18n.CRITERION_NL[id], id);
    assert.equal(i18n.criterionText(id, "x", "nl"), i18n.CRITERION_NL[id]);
  }
  assert.equal(i18n.CRITERION_NL.c43, "Evenwichtige controle van de bestuurder");
  assert.equal(i18n.criterionText("c5", "Deutsch", "de"), "Deutsch");
  assert.equal(i18n.groupLabel("Gesamtwertungen", "nl"), "Algemeen oordeel");
});

test("Dutch pages use Dutch country and region names", () => {
  const nl = catalog.sortedCountries("nl").find((c) => c.id === "NL");
  assert.equal(nl.name.nl, "Nederland");
  assert.equal(nl.regions.find((r) => r.id === "North Brabant").nl, "Noord-Brabant");
  assert.equal(nl.regions.find((r) => r.id === "South Holland").nl, "Zuid-Holland");
  const de = catalog.sortedCountries("nl").find((c) => c.id === "DE");
  assert.equal(de.name.nl, "Duitsland");
  assert.equal(de.regions.find((r) => r.id === "Bayern").nl, "Beieren");
  assert.equal(catalog.regionLabelFor("NL", "nl"), "Provincie");
  assert.equal(catalog.regionLabelFor("DE", "de"), "Bundesland");
});

test("Dutch copy uses consistent reviewed wording", () => {
  assert.equal(i18n.ROAD_LABELS.nl.stadt, "Binnen de bebouwde kom");
  assert.equal(i18n.ROAD_LABELS.nl.land, "Buiten de bebouwde kom");
  assert.equal(i18n.ROAD_LABELS.nl.autobahn, "Snelweg");
  assert.equal(i18n.UI.nl.rareBtn, "te weinig getest");
  assert.ok(i18n.UI.nl.scaleNote2.includes(i18n.UI.nl.rareBtn));
  assert.equal(i18n.NAV_LABELS.nl.rollout, "Uitrol");
  assert.equal(catalog.regionDisplayName("LV", "Kurzeme", "nl"), "Koerland");
  assert.equal(catalog.regionDisplayName("SI", "Upper Carniola", "nl"), "Gorenjska");
  for (const rel of Object.keys(pages)) {
    assert.ok(!/Communitybeoordelingen|Double opt-in|te zelden getest/.test(read(rel)), rel);
  }
});

test("comments on Dutch pages prefer Dutch, then English, then the original", () => {
  const german = { comment: "Fährt gut", lang: "de", tr: { de: "Fährt gut", en: "Drives well", nl: "Rijdt goed" } };
  let view = comments.commentView(german, "nl");
  assert.equal(view.text, "Rijdt goed");
  assert.equal(view.note, "Automatisch vertaald uit het Duits.");
  assert.equal(view.showOriginal, "Origineel tonen");
  assert.equal(view.showTranslation, "Vertaling tonen");

  view = comments.commentView({ ...german, tr: { de: "Fährt gut", en: "Drives well" } }, "nl");
  assert.equal(view.translated, true);
  assert.equal(view.text, "Drives well");
  assert.equal(view.note, "Automatisch vertaald uit het Duits.");

  view = comments.commentView({ comment: "Drives well", lang: "en", tr: { de: "Fährt gut", en: "Drives well" } }, "nl");
  assert.equal(view.translated, false);
  assert.equal(view.text, "Drives well");

  view = comments.commentView({ comment: "Rijdt goed", lang: "nl", tr: { de: "Fährt gut", en: "Drives well", nl: "Rijdt goed" } }, "nl");
  assert.equal(view.translated, false);

  view = comments.commentView({ comment: "Rijdt goed", lang: "nl", tr: { nl: "Rijdt goed" } }, "nl");
  assert.equal(view.translated, false);

  // German and English pages are unchanged.
  assert.equal(comments.commentView(german, "en").text, "Drives well");
  assert.equal(comments.commentView({ comment: "Drives well", lang: "en", tr: { de: "Fährt gut", en: "Drives well" } }, "de").note, "Automatisch übersetzt aus dem Englischen.");
});
