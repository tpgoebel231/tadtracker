
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const urls = {
  de: "https://976160aa.sibforms.com/v2/serve/MUIFAKyTrvhWJCz4Psyuy2UL-HNFU1gzctyCfFfUfpgDMOFeuWzt9Y9HtzWNl4o6IGRyZLcN9V1jiQN6j3V3lkUvTtc3n8_pN90VUwpRPZU00Ljp7DyWP-LGQHIgc9Fl7jX97qi2qLXRlj10npKXC4l5mo_RspKMsV0v4GPh-YhXPEyIKFMTqidAajjbqNtAtFI09oQ_O-3jaf-39g==",
  en: "https://976160aa.sibforms.com/v2/serve/MUIFAIZxwobtchBTRHp_tyi-Q9Lfav3BHTx8KVpIT1r0oopOKL21vKcfbH8imiwn4xXry2XJgb4WWzG5ATpZXpOTmyeIS3FhSONyuB7R1pWTc3sbJvGHGb3Oms1oxaFrJqH0EgatrGIIPGG4GggKH38M7_QZ5MWfhnsYkXE8M3i5PgFz23NlvVmjhda2cBbeTN8-Rp3faoOvr-S-Rg==",
};

const pages = [
  { rel: "index.html", lang: "de", before: "readiness-widget" },
  { rel: "en/index.html", lang: "en", before: "readiness-widget" },
  { rel: "bewertungen/index.html", lang: "de", before: "tad-results", compact: true },
  { rel: "en/ratings/index.html", lang: "en", before: "tad-results", compact: true },
];

for (const page of pages) {
  test(page.rel + " embeds the hosted email signup at the bottom", () => {
    const html = read(page.rel);
    const start = html.indexOf('<section class="newsletter-box"');
    assert.ok(start > html.indexOf('id="' + page.before + '"'));
    const end = html.indexOf("</main>");
    assert.ok(start < end && end < html.indexOf('<footer class="site-footer"'));
    const section = html.slice(start, end);
    const frames = section.match(/<iframe\b[^>]*>/g) || [];
    assert.equal(frames.length, 1);
    assert.ok(frames[0].includes('src="' + urls[page.lang] + '"'));
    assert.match(frames[0], /loading="lazy"/);
    assert.match(frames[0], /title="[^"]+"/);
    assert.doesNotMatch(section, /<form\b|<input\b/i);
    assert.doesNotMatch(section, /[\u2013\u2014]/);
    assert.ok(section.includes(page.lang === "de" ? ">Updates per Mail</h2>" : ">Updates by email</h2>"));
    const depth = page.rel.split("/").length - 1;
    const prefix = depth === 0 ? "./" : "../".repeat(depth);
    assert.ok(section.includes('href="' + prefix + (page.lang === "de" ? "datenschutz/" : "en/privacy/") + '"'));
    assert.equal(html.includes('<div class="wrap newsletter compact-ratings">'), Boolean(page.compact));
  });
}
