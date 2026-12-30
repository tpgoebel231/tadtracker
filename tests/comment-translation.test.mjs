import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
import { build } from "esbuild";
import os from "node:os";

const outfile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cmt-tr-")), "comment-translation.mjs");
await build({ entryPoints: [path.join(root, "src/comment-translation.ts")], bundle: true, format: "esm", outfile, logLevel: "silent" });
const mod = await import(outfile);

test("German comment on the English page is shown translated with a note", () => {
  const view = mod.commentView({ comment: "Fährt gut", lang: "de", tr: { de: "Fährt gut", en: "Drives well" } }, "en");
  assert.equal(view.translated, true);
  assert.equal(view.text, "Drives well");
  assert.equal(view.original, "Fährt gut");
  assert.equal(view.note, "Automatically translated from German.");
  assert.equal(view.showOriginal, "Show original");
  assert.equal(view.showTranslation, "Show translation");
});

test("English comment on the German page is shown translated", () => {
  const view = mod.commentView({ comment: "Drives well", lang: "en", tr: { de: "Fährt gut", en: "Drives well" } }, "de");
  assert.equal(view.text, "Fährt gut");
  assert.equal(view.note, "Automatisch übersetzt aus dem Englischen.");
  assert.equal(view.showOriginal, "Original anzeigen");
  assert.equal(view.showTranslation, "Übersetzung anzeigen");
});

test("Czech comment names the language on both pages", () => {
  const c = { comment: "Jezdí dobře", lang: "cs", tr: { de: "Fährt gut", en: "Drives well" } };
  assert.equal(mod.commentView(c, "de").note, "Automatisch übersetzt aus dem Tschechischen.");
  assert.equal(mod.commentView(c, "en").note, "Automatically translated from Czech.");
  assert.equal(mod.languageName("xx", "de"), "einer anderen Sprache");
  assert.equal(mod.languageName("xx", "en"), "another language");
});

test("same language or missing translation shows the original as before", () => {
  assert.equal(mod.commentView({ comment: "Fährt gut", lang: "de", tr: { de: "Fährt gut", en: "Drives well" } }, "de").translated, false);
  assert.equal(mod.commentView({ comment: "Fährt gut" }, "en").translated, false);
  assert.equal(mod.commentView({ comment: "Fährt gut", lang: "de" }, "en").translated, false);
  assert.equal(mod.commentHtml({ comment: "<b>x</b>" }, "en"), "<p>&lt;b&gt;x&lt;/b&gt;</p>");
});

test("translated HTML escapes text and carries both versions for the toggle", () => {
  const html = mod.commentHtml({ comment: "a < b", lang: "de", tr: { de: "a < b", en: "a < b \"q\"" } }, "en");
  assert.ok(html.includes("data-original=\"a &lt; b\""));
  assert.ok(html.includes("data-tr-toggle"));
  assert.ok(html.includes("Automatically translated from German."));
  assert.ok(!html.includes("a < b"));
});

test("results dialog renders comments through the translation helper", () => {
  const src = read("src/results.ts");
  assert.ok(src.includes("commentHtml(c, lang)"));
  assert.ok(src.includes("toggleComment(toggle)"));
  assert.ok(!src.includes("'<li><p>' + esc(c.comment)"));
});

test("privacy pages mention the one-time translation by Google", () => {
  const de = read("datenschutz/index.html");
  const en = read("en/privacy/index.html");
  assert.ok(de.includes("jeder Kommentar einmal an Google (Gemini API) gesendet, um ihn maschinell ins Deutsche, Englische und Niederländische zu übersetzen, und die Übersetzungen werden zusammen mit dem Kommentar gespeichert."));
  assert.ok(en.includes("each comment is sent once to Google (Gemini API) to be machine translated into German, English and Dutch, and the translations are stored with the comment."));
  for (const html of [de, en]) assert.ok(!/[\u2013\u2014]/.test(html));
});
