// Unit tests for src/country-catalog.ts. Run: node --test tests/
// The src/*.ts files are copied to a temp dir as .mts because package.json is "type": "commonjs".
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const src = path.resolve(import.meta.dirname, "../src");
let mod;
let live;

before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-catalog-"));
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".ts"))) {
    const text = fs.readFileSync(path.join(src, f), "utf8").replace(/from "(\.\/[^"]+)"/g, 'from "$1.mts"');
    fs.writeFileSync(path.join(dir, f.replace(/\.ts$/, ".mts")), text);
  }
  mod = await import(path.join(dir, "country-catalog.mts"));
  live = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "fixtures/live-config.json"), "utf8"));
});

const APPROVED = ["BE", "CH", "CZ", "DE", "DK", "EE", "FI", "HR", "IT", "LT", "LV", "NL", "SI", "SK"];

function pr157Shape(base) {
  const cfg = structuredClone(base);
  const dates = { BE: "2026-06-10", CH: "2026-12-21", DE: "2026-12-22" };
  cfg.countries = cfg.countries.map((c) => ({ ...c, approvedOn: dates[c.id] ?? "2026-01-01" }));
  cfg.allCountries = [
    ...cfg.countries.map((c) => ({ id: c.id, label: c.label, name: { de: c.label, en: c.id === "DE" ? "Germany" : c.id }, approvedOn: c.approvedOn })),
    { id: "AT", label: "Österreich", name: { de: "Österreich", en: "Austria", nl: "Oostenrijk" }, approvedOn: null },
  ];
  return cfg;
}

test("fallback before config is the local 15-country list including Sweden", () => {
  assert.equal(mod.catalogFromBackend(), false);
  assert.deepEqual(mod.getCatalog().map((c) => c.id).sort(), [...APPROVED, "SE"].sort());
  const se = mod.countryById("SE");
  assert.deepEqual(se.name, { de: "Schweden", en: "Sweden", nl: "Zweden" });
  assert.equal(se.regions.length, 21);
  assert.equal(se.regions.find((r) => r.id === "SE-AB").en, "Stockholm");
  assert.equal(mod.regionLabelFor("SE", "de"), "Provinz (Län)");
  assert.equal(mod.regionLabelFor("SE", "en"), "County (Län)");
  assert.equal(mod.regionLabelFor("SE", "nl"), "Provincie (län)");
});

test("current live shape: 14 countries, ids unchanged, localized names", () => {
  const cat = mod.parseConfigCatalog(live);
  assert.deepEqual(cat.map((c) => c.id).sort(), APPROVED);
  const de = cat.find((c) => c.id === "DE");
  assert.equal(de.name.en, "Germany");
  assert.equal(de.regions.find((r) => r.id === "Bayern").en, "Bavaria");
  for (const c of cat) {
    assert.deepEqual(c.regions.map((r) => r.id), live.regions[c.id]);
  }
});

test("PR #157 shape with approvedOn and allCountries", () => {
  const cat = mod.parseConfigCatalog(pr157Shape(live));
  assert.deepEqual(cat.map((c) => c.id).sort(), APPROVED);
  assert.ok(!cat.some((c) => c.id === "AT"));
});

test("newly approved country appears with German and English names", () => {
  const cfg = pr157Shape(live);
  cfg.countries.push({ id: "AT", label: "Österreich", approvedOn: "2027-01-15" });
  cfg.regions.AT = ["AT-1", "AT-2", "AT-3"];
  assert.equal(mod.applyConfigCatalog(cfg), true);
  assert.equal(mod.catalogFromBackend(), true);
  const at = mod.countryById("AT");
  assert.deepEqual(at.name, { de: "Österreich", en: "Austria", nl: "Oostenrijk" });
  assert.deepEqual(at.regions.find((r) => r.id === "AT-2"), { id: "AT-2", de: "Kärnten", en: "Carinthia", nl: "Carinthia" });
  assert.ok(mod.sortedCountries("en").some((c) => c.name.en === "Austria"));
  assert.equal(mod.regionDisplayName("AT", "AT-2", "en"), "Carinthia");
});

test("config-provided localized names win over local tables", () => {
  const cfg = structuredClone(live);
  cfg.countries = cfg.countries.map((c) => (c.id === "DE" ? { ...c, name: { de: "Deutschland X", en: "Germany X", nl: "Duitsland" } } : c));
  cfg.regions.DE = cfg.regions.DE.map((id) => (id === "Bayern" ? { id, de: "Bayern X", en: "Bavaria X" } : id));
  const cat = mod.parseConfigCatalog(cfg);
  const de = cat.find((c) => c.id === "DE");
  assert.deepEqual(de.name, { de: "Deutschland X", en: "Germany X", nl: "Duitsland" });
  assert.deepEqual(de.regions.find((r) => r.id === "Bayern"), { id: "Bayern", de: "Bayern X", en: "Bavaria X", nl: "Beieren" });
});

test("unknown ids fall back to the id", () => {
  const cfg = structuredClone(live);
  cfg.countries.push({ id: "ZZ", label: "Fantasieland" });
  cfg.regions.ZZ = ["ZZ-1"];
  const zz = mod.parseConfigCatalog(cfg).find((c) => c.id === "ZZ");
  assert.deepEqual(zz.name, { de: "Fantasieland", en: "ZZ", nl: "ZZ" });
  assert.deepEqual(zz.regions[0], { id: "ZZ-1", de: "ZZ-1", en: "ZZ-1", nl: "ZZ-1" });
});

test("countries with empty approvedOn are skipped", () => {
  const cfg = pr157Shape(live);
  cfg.countries.push({ id: "AT", label: "Österreich", approvedOn: null });
  assert.ok(!mod.parseConfigCatalog(cfg).some((c) => c.id === "AT"));
});

test("unusable config returns null so the fallback stays", () => {
  assert.equal(mod.parseConfigCatalog(null), null);
  assert.equal(mod.parseConfigCatalog({}), null);
  assert.equal(mod.parseConfigCatalog({ countries: [] }), null);
  assert.equal(mod.parseConfigCatalog({ message: "Zu viele Anfragen." }), null);
});

test("Limburg resolves to the selected country", () => {
  mod.applyConfigCatalog(live);
  assert.equal(mod.findCountryForRegion("Limburg", "NL"), "NL");
  assert.equal(mod.findCountryForRegion("Limburg", "BE"), "BE");
});
