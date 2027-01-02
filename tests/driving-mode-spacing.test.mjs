import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("driving mode fieldset has the same top spacing as the other form labels", () => {
  const css = read("src/style.css");
  const label = css.match(/label\.fld,legend\.fld\{[^}]*margin-top:([^;}]+)/);
  const road = css.match(/(?:^|\n)#form-location #tad-road\{margin-top:([^;}]+)\}/);
  assert.ok(label);
  assert.ok(road);
  assert.equal(road[1], label[1]);
  assert.match(read("src/form.ts"), /<select id="tad-region"[\s\S]*?<fieldset id="tad-road" tabindex="-1"><legend class="fld">' \+ esc\(t\.mostlyDrive\)/);
});
