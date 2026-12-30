import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

let mod;
before(async () => {
  const src = path.resolve(import.meta.dirname, "../src");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-c43-"));
  const outfile = path.join(dir, "bundle.mjs");
  await build({
    stdin: {
      contents: 'export * from "./data"; export * from "./i18n"; export * from "./min-scored";',
      resolveDir: src,
      loader: "ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile,
  });
  mod = await import(pathToFileURL(outfile).href);
});

test("driver monitoring is the last overall criterion in German and English", () => {
  assert.equal(mod.TAD_CRITERIA.length, 38);
  assert.equal(new Set(mod.TAD_CRITERIA.map((c) => c.id)).size, 38);
  const overall = mod.TAD_CRITERIA.filter((c) => c.group === "Gesamtwertungen");
  assert.deepEqual(overall.map((c) => c.id), ["c39", "c40", "c41", "c42", "c43"]);
  assert.equal(mod.TAD_GROUPS.at(-1), "Gesamtwertungen");
  const c = overall.at(-1);
  assert.deepEqual(c, { id: "c43", row: 43, group: "Gesamtwertungen", text: "Angemessene Fahrerüberwachung", rare: false });
  assert.equal(mod.criterionText(c.id, c.text, "de"), "Angemessene Fahrerüberwachung");
  assert.equal(mod.criterionText(c.id, c.text, "en"), "Appropriate driver monitoring");
  assert.equal(mod.groupLabel(c.group, "en"), "Overall ratings");
  for (const item of mod.TAD_CRITERIA) assert.ok(mod.CRITERION_EN[item.id], item.id);
});

test("new and older votes can leave driver monitoring unrated", () => {
  const ratings = mod.emptyRatings();
  assert.deepEqual(ratings.c43, { score: null, comment: "" });
  const ids = mod.TAD_CRITERIA.map((c) => c.id);
  assert.equal(mod.countScored(ids, ratings), 0);
  ratings.c43.score = 0;
  assert.equal(mod.countScored(ids, ratings), 1);
  ratings.c43.score = 10;
  assert.equal(mod.countScored(ids, ratings), 1);

  const old = Object.fromEntries(ids.filter((id) => id !== "c43").slice(0, 19).map((id) => [id, { score: 7, comment: "" }]));
  assert.equal(mod.countScored(ids, old), 19);
  const min = mod.minScoredFromConfig(19, ids.length);
  assert.equal(min, 19);
  assert.equal(mod.minScoredFromConfig(undefined, ids.length), 19);
  assert.equal(mod.scoredCounterText(19, ids.length, min, "de"), "19 von 38 Kriterien benotet (mindestens 19)");
  assert.equal(mod.scoredCounterText(19, ids.length, min, "en"), "19 of 38 criteria rated (at least 19)");
});
