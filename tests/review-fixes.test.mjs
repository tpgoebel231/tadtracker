import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("privacy pages describe the stored IP hash and its retention in all languages", () => {
  for (const [rel, phrases] of [
    ["datenschutz/index.html", ["einen mit einem geheimen Schlüssel berechneten Hashwert deiner IP-Adresse in seiner Datenbank", "höchstens 24 Stunden", "löscht ihn danach", "nicht in lesbarer Form", "Stand: 30. Dezember 2026"]],
    ["en/privacy/index.html", ["keyed hash of your IP address in its database for at most 24 hours and then deletes it", "not stored in readable form", "Last updated: December 30, 2026"]],
    ["nl/privacy/index.html", ["een met een geheime sleutel berekende hashwaarde van je IP-adres", "verwijdert hij die na uiterlijk 24 uur", "niet in leesbare vorm", "Laatst bijgewerkt: 30 december 2026"]],
  ]) {
    const html = read(rel);
    for (const phrase of phrases) assert.ok(html.includes(phrase), rel + ": missing " + phrase);
    assert.doesNotMatch(html, /im Arbeitsspeicher, um die Zahl|in memory to limit|in het werkgeheugen om het aantal/);
    assert.doesNotMatch(html, /[\u2013\u2014]/);
  }
});

test("home and ratings pages reserve space for API content in all languages", () => {
  for (const [home, ratings] of [["index.html", "bewertungen/index.html"], ["en/index.html", "en/ratings/index.html"], ["nl/index.html", "nl/beoordelingen/index.html"]]) {
    const h = read(home), r = read(ratings);
    assert.match(h, /<aside id="readiness-widget"[^>]*><div class="card readiness-card skeleton-readiness"/);
    assert.ok(h.indexOf('id="home-summaries-loading"') > h.indexOf('id="readiness-widget"'));
    assert.ok(h.indexOf('id="home-summaries-loading"') < h.indexOf('<div class="home-discord">'));
    assert.match(r, /<div id="tad-results"><div class="results-initial" data-skeleton role="status">/);
    assert.match(r, /class="skeleton-results-body"/);
    assert.equal((h.match(/<section/g) || []).length, (h.match(/<\/section>/g) || []).length);
    assert.equal((r.match(/<section/g) || []).length, (r.match(/<\/section>/g) || []).length);
  }
  const css = read("src/style.css");
  assert.match(css, /\.skeleton-readiness\{min-height:/);
  assert.match(css, /\.results-top-meta\{min-height:/);
});

test("the form initially restores only the selected version's draft", () => {
  const form = read("src/form.ts");
  assert.doesNotMatch(form, /latestVoteDraft/);
  assert.match(form, /const d = readVoteDraft\(state\.versionId\);\s+if \(d && d\.version === state\.versionId\) \{\s+restoreDraft\(d\);/);
  assert.match(form, /response\.status === 429 \? rateLimitErrorText\(.*response\.headers\.get\("Retry-After"\)/);
});

test("dark theme detail styles are defined only once", () => {
  const css = read("src/style.css");
  assert.equal(css.split("/* dark theme details */").length - 1, 1);
  assert.equal(css.split('html[data-theme="dark"] ::placeholder').length - 1, 1);
  assert.equal(css.split('html[data-theme="dark"] ::selection').length - 1, 1);
});
