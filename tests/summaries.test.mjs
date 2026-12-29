import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-summaries-"));
  fs.writeFileSync(path.join(dir, "summaries-data.mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/summaries-data.ts"), "utf8"));
  mod = await import(path.join(dir, "summaries-data.mts"));
});

const item = (section, extra = {}) => ({ section, text: "Text " + section, commentCount: 97, model: "test", generatedAt: new Date(2026, 11, 29, 12).toISOString(), ...extra });
const fallback = (id) => ({ Standardsituationen: "Standard situations" })[id] || id;

test("keeps display order and drops malformed entries", () => {
  const parsed = mod.parseSummaries({ summaries: [item("a"), null, item("b", { text: " " }), item("general")] });
  assert.deepEqual(parsed.map((s) => s.section), ["a", "b"].slice(0, 1).concat("general"));
});

test("empty or invalid responses give no summaries", () => {
  for (const body of [null, {}, { summaries: [] }, { summaries: {} }, { error: "not_found" }, "x"]) {
    assert.deepEqual(mod.parseSummaries(body), []);
  }
});

test("labels come from config sections, with groups and general fallback", () => {
  const config = { sections: [{ id: "standard", labels: { de: "Standardsituationen", en: "Standard situations" } }] };
  assert.equal(mod.summaryLabel("standard", config, "de", (id) => id), "Standardsituationen");
  assert.equal(mod.summaryLabel("standard", config, "en", (id) => id), "Standard situations");
  assert.equal(mod.summaryLabel("standard", { sections: { standard: { de: "Standard", en: "Standard EN" } } }, "en", (id) => id), "Standard EN");
  assert.equal(mod.summaryLabel("Standardsituationen", { groups: ["Standardsituationen"] }, "en", fallback), "Standard situations");
  assert.equal(mod.summaryLabel("general", config, "de", fallback), "Allgemeine Kommentare");
  assert.equal(mod.summaryLabel("general", null, "en", fallback), "General comments");
});

test("formats the AI metadata line in both languages", () => {
  const [s] = mod.parseSummaries({ summaries: [item("a")] });
  assert.equal(mod.summaryMeta(s, "de"), "KI-Zusammenfassung aus 97 Kommentaren, Stand 29.12.2026");
  assert.equal(mod.summaryMeta(s, "en"), "AI summary of 97 comments, updated Dec 29, 2026");
  assert.equal(mod.summaryMeta({ ...s, commentCount: 1 }, "en"), "AI summary of 1 comment, updated Dec 29, 2026");
  assert.equal(mod.summaryMeta({ ...s, generatedAt: "bad" }, "de"), "KI-Zusammenfassung aus 97 Kommentaren");
});

test("replaces long dashes in generated text", () => {
  assert.equal(mod.plainText("Gut \u2014 sehr gut \u2013 meistens"), "Gut, sehr gut, meistens");
});
