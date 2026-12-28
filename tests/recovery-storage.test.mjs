// Unit tests for the stored recovery code helpers in src/recovery.ts. Run: node --test tests/*.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let mod;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-recovery-store-"));
  fs.writeFileSync(path.join(dir, "recovery.mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/recovery.ts"), "utf8"));
  mod = await import(path.join(dir, "recovery.mts"));
});

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test("stores the code under tadtracker.recoveryCode.<version> in display form", () => {
  const s = fakeStorage();
  assert.equal(mod.storeRecoveryCode("tad-14.3.13", "tad 7kq4 m2xp 9rtv", s), "TAD-7KQ4-M2XP-9RTV");
  assert.equal(s.map.get("tadtracker.recoveryCode.tad-14.3.13"), "TAD-7KQ4-M2XP-9RTV");
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", s), "TAD-7KQ4-M2XP-9RTV");
});

test("codes are kept separately per version", () => {
  const s = fakeStorage();
  mod.storeRecoveryCode("tad-14.3.13", "TAD-7KQ4-M2XP-9RTV", s);
  assert.equal(mod.readStoredRecoveryCode("tad-15.0.0", s), "");
  mod.storeRecoveryCode("tad-15.0.0", "TAD-1234-5678-9ABC", s);
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", s), "TAD-7KQ4-M2XP-9RTV");
  assert.equal(mod.readStoredRecoveryCode("tad-15.0.0", s), "TAD-1234-5678-9ABC");
});

test("a newer code for the same version replaces the old one", () => {
  const s = fakeStorage();
  mod.storeRecoveryCode("tad-14.3.13", "TAD-7KQ4-M2XP-9RTV", s);
  mod.storeRecoveryCode("tad-14.3.13", "TAD-1234-5678-9ABC", s);
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", s), "TAD-1234-5678-9ABC");
});

test("invalid codes are not stored, invalid stored values read as empty", () => {
  const s = fakeStorage({ "tadtracker.recoveryCode.tad-14.3.13": "garbage" });
  assert.equal(mod.storeRecoveryCode("tad-14.3.13", "nope", s), "");
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", s), "");
});

test("forget removes only that version", () => {
  const s = fakeStorage();
  mod.storeRecoveryCode("tad-14.3.13", "TAD-7KQ4-M2XP-9RTV", s);
  mod.storeRecoveryCode("tad-15.0.0", "TAD-1234-5678-9ABC", s);
  mod.forgetStoredRecoveryCode("tad-14.3.13", s);
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", s), "");
  assert.equal(mod.readStoredRecoveryCode("tad-15.0.0", s), "TAD-1234-5678-9ABC");
});

test("missing or blocked storage does not throw", () => {
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", null), "");
  assert.equal(mod.readStoredRecoveryCode("tad-14.3.13", blocked), "");
  assert.equal(mod.storeRecoveryCode("tad-14.3.13", "TAD-7KQ4-M2XP-9RTV", blocked), "TAD-7KQ4-M2XP-9RTV");
  mod.forgetStoredRecoveryCode("tad-14.3.13", blocked);
});
