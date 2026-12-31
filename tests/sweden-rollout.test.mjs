import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let rollout, maps, countries;
before(async () => {
  const src = path.resolve(import.meta.dirname, "../src");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-rollout-"));
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".ts"))) {
    const text = fs.readFileSync(path.join(src, f), "utf8").replace(/from "(\.\/[^"]+)"/g, 'from "$1.mts"');
    fs.writeFileSync(path.join(dir, f.replace(/\.ts$/, ".mts")), text);
  }
  rollout = await import(path.join(dir, "rollout-data.mts"));
  maps = await import(path.join(dir, "europe-map-svg.mts"));
  countries = await import(path.join(dir, "countries-data.mts"));
});

test("Sweden is approved from 28 December 2026 in all three languages", () => {
  const se = rollout.ROLLOUT_COUNTRIES.filter((c) => c.iso2 === "SE");
  assert.equal(se.length, 1);
  assert.deepEqual(se[0].name, { de: "Schweden", en: "Sweden", nl: "Zweden" });
  assert.equal(se[0].approvalDate, "2026-12-28");
  assert.deepEqual(se[0].dateLabel, { de: "28.12.2026", en: "28 Dec 2026", nl: "28 december 2026" });
  assert.equal(se[0].euMember, true);
  assert.equal(se[0].sourceLabel, "Allt om Elbil");
  assert.equal(se[0].sourceUrl, "https://alltomelbil.se/klart-sverige-godkanner-teslas-avancerade-forarassistanssystem-tad/");
});

test("approved countries agree across rollout data, map and rating fallback", () => {
  const approved = rollout.ROLLOUT_COUNTRIES.map((c) => c.iso2).sort();
  assert.equal(approved.length, 15);
  assert.equal(rollout.ROLLOUT_COUNTRIES.filter((c) => c.euMember).length, 14);
  assert.deepEqual(maps.EUROPE_MAP_PATHS.filter((p) => p.isApproved).map((p) => p.iso2).sort(), approved);
  assert.deepEqual(countries.APPROVED_COUNTRIES.map((c) => c.id).sort(), approved);
});
