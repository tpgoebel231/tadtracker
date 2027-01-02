import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("personal code box is the first section of the rating form", () => {
  const form = read("src/form.ts");
  assert.match(form, /'<div class="stack">' \+\s*codeEmailMarkup\(lang\)/);
  assert.match(form, /mountCodeEmail\(/);
});

test("emailing a code starts with both subscription options unticked", () => {
  const source = read("src/code-email.ts");
  const checks = source.match(/<input type="checkbox"[^>]*>/g) ?? [];
  assert.equal(checks.length, 2);
  for (const check of checks) assert.doesNotMatch(check, /\bchecked\b/);
  assert.match(source, /\/api\/tad\?op=emailcode/);
  assert.doesNotMatch(source, /localStorage|sessionStorage|trackEvent/);
  assert.doesNotMatch(source, /[\u2013\u2014]/);
});

test("both privacy pages explain emailing the personal code", () => {
  assert.match(read("datenschutz/index.html"), /Wenn du dir deinen persönlichen Code per E-Mail schicken lässt.*einmalig.*Brevo.*bestätigst\./);
  assert.match(read("en/privacy/index.html"), /If you ask us to email you your personal code.*once.*Brevo.*confirm it\./);
});
