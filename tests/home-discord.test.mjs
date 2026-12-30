import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

for (const [rel, lead, label] of [
  ["index.html", "Diskutier mit in der Community", "Diskutiere mit auf Discord: #tad-fsd"],
  ["en/index.html", "Join the discussion in the community", "Join the discussion on Discord: #tad-fsd"],
]) {
  test(rel + " shows the Discord button below the home summaries", () => {
    const html = read(rel);
    const start = html.indexOf('<div class="home-discord">');
    const newsletter = html.indexOf('<div class="wrap newsletter">');
    assert.ok(start > html.indexOf('id="readiness-widget"'));
    assert.ok(start < newsletter);
    const block = html.slice(start, newsletter);
    assert.equal((html.match(/class="discord-btn"/g) || []).length, 1);
    assert.match(block, /<a class="discord-btn" href="https:\/\/discord\.gg\/BXxCesG2d" target="_blank" rel="noopener noreferrer">/);
    assert.ok(block.includes('class="discord-logo"'));
    assert.ok(block.includes("<span>" + label + "</span>"));
    assert.ok(block.indexOf(lead) >= 0 && block.indexOf(lead) < block.indexOf("<a "));
    assert.doesNotMatch(block, /[\u2013\u2014]/);
    assert.match(read("src/start.ts"), /hero\.after\(section\)/);
    assert.match(read("src/layout.ts"), /https:\/\/discord\.gg\/BXxCesG2d/);
  });
}
