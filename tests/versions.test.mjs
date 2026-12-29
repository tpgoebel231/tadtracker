// Unit tests for src/versions.ts. Run: node --test tests/*.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-versions-"));
  fs.writeFileSync(path.join(dir, "versions.mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/versions.ts"), "utf8"));
  mod = await import(path.join(dir, "versions.mts"));
});

const v = (id, label, extra = {}) => ({ id, labels: { DE: label }, ...extra });
const current = v("tad-14.3.13", "TAD 14.3.13");
const fallback = [current];
const four = [
  v("tad-14.2.2.5", "FSD (Supervised) 14.2.2.5"),
  v("tad-14.2.2.6", "FSD (Supervised) 14.2.2.6"),
  v("tad-14.2.2.7", "TAD 14.2.2.7"),
  current,
];

test("versions come from config, newest first, with a single fallback", () => {
  const config = { versions: four };
  const list = mod.versionsFromConfig(config, fallback);
  assert.deepEqual(list.map((x) => x.id), four.map((x) => x.id).reverse());
  assert.equal(config.versions[0].id, "tad-14.2.2.5");
  assert.equal(mod.currentVersion(list, config).id, "tad-14.3.13");
  assert.deepEqual(mod.versionsFromConfig({ versions: [current] }, fallback), [current]);
  for (const bad of [null, {}, { versions: [] }, { versions: "x" }, { versions: [null] }]) {
    assert.equal(mod.versionsFromConfig(bad, fallback), fallback);
  }
});

test("numeric ordering supports future versions", () => {
  const list = mod.versionsFromConfig({ versions: [current, v("tad-14.3.9", "TAD 14.3.9"), v("tad-14.10.1", "Next")] }, fallback);
  assert.deepEqual(list.map((x) => x.id), ["tad-14.10.1", "tad-14.3.13", "tad-14.3.9"]);
});

test("linked versions must be listed by the backend", () => {
  const list = mod.versionsFromConfig({ versions: four }, fallback);
  assert.equal(mod.requestedVersion("?version=tad-14.2.2.6"), "tad-14.2.2.6");
  assert.equal(mod.initialVersion(list, {}, "tad-14.2.2.6").id, "tad-14.2.2.6");
  assert.equal(mod.initialVersion(list, {}, "unknown").id, current.id);
  assert.equal(mod.initialVersion([current], {}, "tad-14.2.2.6").id, current.id);
});

test("in use hints are bilingual and prefer backend metadata", () => {
  assert.equal(mod.versionHint(four[0], "de"), "Im Einsatz seit April 2026");
  assert.equal(mod.versionHint(four[1], "en"), "In use since summer 2026");
  assert.equal(mod.versionHint(four[2], "de"), "Im Einsatz seit 10. November 2026");
  assert.equal(mod.versionHint(current, "en"), "In use since December 4, 2026");
  assert.equal(mod.versionHint(v("tad-15.0", "Next", { inUseSince: "2027-02" }), "en"), "In use since February 2027");
  assert.equal(mod.versionHint(v("tad-15.0", "Next", { since: { de: "Frühjahr 2027", en: "spring 2027" } }), "de"), "Im Einsatz seit Frühjahr 2027");
  assert.equal(mod.versionHint(v("tad-15.0", "Next"), "en"), "");
  assert.equal(mod.versionHint({ ...four[0], releasedOn: "2026-04-01" }, "en"), "In use since April 2026");
  assert.equal(mod.versionHint({ ...four[1], releasedOn: "2026-06-01" }, "de"), "Im Einsatz seit Sommer 2026");
  assert.equal(mod.versionHint({ ...current, releasedOn: "2026-12-04" }, "de"), "Im Einsatz seit 4. Dezember 2026");
});
