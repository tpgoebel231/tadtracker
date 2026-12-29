// Unit tests for src/min-scored.ts. Run: node --test tests/*.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-min-"));
  fs.writeFileSync(path.join(dir, "min-scored.mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/min-scored.ts"), "utf8"));
  mod = await import(path.join(dir, "min-scored.mts"));
});

test("minimum comes from config, otherwise half of the criteria rounded up", () => {
  assert.equal(mod.minScoredFromConfig(undefined, 37), 19);
  assert.equal(mod.minScoredFromConfig(null, 36), 18);
  assert.equal(mod.minScoredFromConfig(20, 37), 20);
  assert.equal(mod.minScoredFromConfig("20", 37), 19);
  assert.equal(mod.minScoredFromConfig(-1, 37), 19);
  assert.equal(mod.minScoredFromConfig(2.5, 37), 19);
});

test("score 0 counts, too rarely tested does not", () => {
  const ids = ["a", "b", "c", "d"];
  const ratings = { a: { score: 0 }, b: { score: null }, c: { score: 10 }, d: { score: "skip" } };
  assert.equal(mod.countScored(ids, ratings), 2);
  assert.equal(mod.firstUnscored(ids, ratings), "b");
  assert.equal(mod.firstUnscored(["a"], ratings), null);
});

test("counter and hint copy in German and English", () => {
  assert.equal(mod.scoredCounterText(12, 37, 19, "de"), "12 von 37 Kriterien benotet (mindestens 19)");
  assert.equal(mod.scoredCounterText(12, 37, 19, "en"), "12 of 37 criteria rated (at least 19)");
  assert.equal(mod.minScoredMessage(37, 19, "de"), "Bitte mindestens 19 der 37 Kriterien benoten.");
  assert.equal(mod.minScoredMessage(37, 19, "en"), "Please rate at least 19 of the 37 criteria.");
});

test("backend errors are kept in German and translated in English", () => {
  const same = "Bitte nicht bei jedem Kriterium dieselbe Note vergeben. Die Stimme wurde nicht gespeichert.";
  const outlier = "Diese Bewertung weicht in mehreren Kriterien stark vom bisherigen Mittelwert ab und wurde nicht gespeichert. Bitte prüfe deine Noten.";
  const fb = "Could not save your rating.";
  assert.equal(mod.voteErrorText({ message: same }, "de", "x", 37, 19), same);
  assert.match(mod.voteErrorText({ message: same }, "en", fb, 37, 19), /same score/);
  assert.match(mod.voteErrorText({ message: outlier }, "en", fb, 37, 19), /differs greatly/);
  assert.equal(mod.voteErrorText({ message: "Bitte mindestens 19 der 37 Kriterien benoten." }, "en", fb, 37, 19), "Please rate at least 19 of the 37 criteria.");
  assert.equal(mod.voteErrorText({ error: "error", code: "min_scored", message: "Bitte mindestens 19 der 37 Kriterien benoten. Die Stimme wurde nicht gespeichert." }, "en", fb, 37, 19), "Please rate at least 19 of the 37 criteria. Your rating was not saved.");
  assert.equal(mod.voteErrorText({ code: "min_scored_criteria", message: "x" }, "en", fb, 37, 19), "Please rate at least 19 of the 37 criteria.");
  assert.match(mod.voteErrorText({ error: "outlier" }, "en", fb, 37, 19), /differs greatly/);
  assert.equal(mod.voteErrorText({ message: "Kommentare dürfen höchstens 500 Zeichen haben." }, "en", fb, 37, 19), "Comments can be at most 500 characters long.");
  assert.equal(mod.voteErrorText({ message: "Neuer Fehler." }, "en", fb, 37, 19), fb + " (Neuer Fehler.)");
  assert.equal(mod.voteErrorText({}, "en", fb, 37, 19), fb);
});
