// Unit tests for vote rate limit messages and failed-save drafts. Run: node --test tests/*.test.mjs
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let errors, drafts;
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tad-vote-draft-"));
  for (const name of ["min-scored", "vote-draft"]) {
    fs.writeFileSync(path.join(dir, name + ".mts"), fs.readFileSync(path.resolve(import.meta.dirname, "../src/" + name + ".ts"), "utf8"));
  }
  errors = await import(path.join(dir, "min-scored.mts"));
  drafts = await import(path.join(dir, "vote-draft.mts"));
});

const expected = {
  network: {
    de: "Deine Bewertung wurde nicht gespeichert, weil über diese Internetverbindung gerade viele Bewertungen eingegangen sind. Viele Menschen teilen sich unterwegs eine Verbindung. Bitte versuch es später noch einmal oder wechsle von mobilen Daten zu WLAN.",
    en: "Your rating was not saved because many ratings were recently sent over this internet connection. Many people share the same connection when using mobile networks. Please try again later or switch from mobile data to Wi-Fi.",
    nl: "Je beoordeling is niet opgeslagen, omdat we via deze internetverbinding net veel beoordelingen hebben ontvangen. Op mobiele netwerken delen veel mensen dezelfde verbinding. Probeer het later opnieuw of schakel over van mobiele data naar wifi.",
  },
  device: {
    de: "Du hast in kurzer Zeit sehr oft gespeichert. Bitte warte ein paar Minuten und versuch es dann noch einmal.",
    en: "You saved very often in a short time. Please wait a few minutes and then try again.",
    nl: "Je hebt te vaak kort achter elkaar opgeslagen. Wacht een paar minuten en probeer het dan opnieuw.",
  },
};

test("new rate limit codes map to localized messages", () => {
  for (const kind of ["network", "device"]) {
    for (const lang of ["de", "en", "nl"]) {
      const body = { error: "vote_rate_limited_" + kind, message: "backend text", retryAfter: 120 };
      assert.equal(errors.voteErrorText(body, lang, "fallback", 37, 19), expected[kind][lang]);
      assert.doesNotMatch(expected[kind][lang], /[\u2013\u2014]/);
    }
  }
});

test("older generic rate limits keep their previous message", () => {
  const body = { error: "rate_limited", message: "Zu viele Stimmen von diesem Netz. Bitte kurz warten." };
  assert.equal(errors.voteErrorText(body, "de", "fallback", 37, 19), body.message);
  assert.equal(errors.voteErrorText(body, "en", "fallback", 37, 19), "Too many ratings from this network. Please wait a moment.");
  assert.equal(errors.voteErrorText({}, "en", "fallback", 37, 19), "fallback");
  assert.equal(errors.voteSaveText("de").restored, "Deine Eingaben von vorhin sind wiederhergestellt.");
  assert.equal(errors.voteSaveText("en").restored, "Your earlier answers were restored.");
});

function fakeStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => map.has(k) ? map.get(k) : null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const answer = {
  country: "DE",
  region: "Bayern",
  road: "stadt",
  ratings: { c1: { score: 0, comment: "Erster Kommentar" }, c2: { score: null, comment: "" }, c3: { score: 9, comment: "Gut" } },
  unsupervised: "nein",
  generalComment: "Allgemeiner Kommentar",
  recoveryCode: "",
};

test("drafts are stored separately per version and cleared independently", () => {
  const s = fakeStorage();
  s.setItem("tadtracker.recoveryCode.tad-14.3.13", "TAD-7KQ4-M2XP-9RTV");
  assert.equal(drafts.saveVoteDraft("tad-14.2.2.7", { ...answer, unsupervised: "ja" }, s), true);
  assert.equal(drafts.saveVoteDraft("tad-14.3.13", answer, s), true);
  const old = JSON.parse(s.getItem(drafts.voteDraftKey("tad-14.2.2.7")));
  old.savedAt = 1;
  s.setItem(drafts.voteDraftKey("tad-14.2.2.7"), JSON.stringify(old));

  const d = drafts.readVoteDraft("tad-14.3.13", s);
  assert.equal(d.version, "tad-14.3.13");
  for (const key of Object.keys(answer)) assert.deepEqual(d[key], answer[key]);
  assert.equal(drafts.readVoteDraft("tad-14.2.2.7", s).unsupervised, "ja");
  assert.equal(drafts.latestVoteDraft(["tad-14.2.2.7", "tad-14.3.13"], s).version, "tad-14.3.13");

  drafts.clearVoteDraft("tad-14.3.13", s);
  assert.equal(drafts.readVoteDraft("tad-14.3.13", s), null);
  assert.equal(drafts.latestVoteDraft(["tad-14.2.2.7", "tad-14.3.13"], s).version, "tad-14.2.2.7");
  assert.equal(s.getItem("tadtracker.recoveryCode.tad-14.3.13"), "TAD-7KQ4-M2XP-9RTV");
});

test("corrupt or unavailable storage does not break the form", () => {
  const s = fakeStorage();
  for (const raw of ["{bad", "null", "[]", JSON.stringify({ version: "other", ratings: {} }), JSON.stringify({ version: "v1", ratings: [] })]) {
    s.setItem(drafts.voteDraftKey("v1"), raw);
    assert.equal(drafts.readVoteDraft("v1", s), null);
  }
  const blocked = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); },
    removeItem() { throw new Error("blocked"); },
  };
  assert.equal(drafts.saveVoteDraft("v1", answer, blocked), false);
  assert.equal(drafts.readVoteDraft("v1", blocked), null);
  assert.doesNotThrow(() => drafts.clearVoteDraft("v1", blocked));
  assert.equal(drafts.saveVoteDraft("v1", answer, null), false);
});
