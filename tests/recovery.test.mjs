// Unit tests for src/recovery.ts (same normalization rules as the backend). Run: node --test tests/
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-recovery-"));
  const text = fs.readFileSync(path.resolve(import.meta.dirname, "../src/recovery.ts"), "utf8");
  fs.writeFileSync(path.join(dir, "recovery.mts"), text);
  mod = await import(path.join(dir, "recovery.mts"));
});

test("normalizes case, spaces, missing dashes and prefix", () => {
  for (const input of ["TAD-7KQ4-M2XP-9RTV", "tad-7kq4-m2xp-9rtv", "  tad 7kq4 m2xp 9rtv ", "7KQ4M2XP9RTV", "7kq4-m2xp-9rtv"]) {
    assert.equal(mod.normalizeRecoveryCode(input), "7KQ4M2XP9RTV", input);
  }
});

test("maps O to 0 and I/L to 1 like the backend", () => {
  assert.equal(mod.normalizeRecoveryCode("TAD-OKQ4-MI2P-9RTV"), "0KQ4M12P9RTV");
});

test("rejects wrong length, invalid chars and non-strings", () => {
  for (const input of ["", "bogus", "TAD-7KQ4-M2XP", "TAD-7KQ4-M2XP-9RTVX", "TAD-UKQ4-M2XP-9RTV", null, 42]) {
    assert.equal(mod.normalizeRecoveryCode(input), null, String(input));
  }
});

test("formats and builds personal links", () => {
  assert.equal(mod.formatRecoveryCode("7KQ4M2XP9RTV"), "TAD-7KQ4-M2XP-9RTV");
  assert.equal(mod.recoveryLink("TAD-7KQ4-M2XP-9RTV", "de"), "https://tadtracker.org/bewerten/?code=TAD-7KQ4-M2XP-9RTV");
  assert.equal(mod.recoveryLink("TAD-7KQ4-M2XP-9RTV", "en"), "https://tadtracker.org/en/rate/?code=TAD-7KQ4-M2XP-9RTV");
});
