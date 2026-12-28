// Unit tests for src/comment-counts.ts. Run: node --test tests/*.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-counts-"));
  fs.writeFileSync(path.join(dir, "comment-counts.mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/comment-counts.ts"), "utf8"));
  mod = await import(path.join(dir, "comment-counts.mts"));
});

test("reads the backend shape { counts: { general, c5, ... } }", () => {
  const counts = mod.parseCommentCounts({ counts: { general: 1, c5: 2, c6: 0 } });
  assert.deepEqual(counts, { general: 1, c5: 2, c6: 0 });
  assert.equal(mod.commentCountFor(counts, "c5"), 2);
  assert.equal(mod.commentCountFor(counts, "c6"), 0);
});

test("missing criterion is unknown, not zero", () => {
  const counts = mod.parseCommentCounts({ counts: { general: 1 } });
  assert.equal(mod.commentCountFor(counts, "c7"), null);
});

test("invalid bodies give null (counts unknown)", () => {
  for (const body of [null, undefined, {}, { counts: null }, { counts: [] }, { counts: "x" }, { error: "not_found" }]) {
    assert.equal(mod.parseCommentCounts(body), null, JSON.stringify(body));
  }
  assert.equal(mod.commentCountFor(null, "c5"), null);
});

test("invalid values are dropped", () => {
  const counts = mod.parseCommentCounts({ counts: { c5: -1, c6: 1.5, c7: "2", c8: 3 } });
  assert.deepEqual(counts, { c8: 3 });
});
