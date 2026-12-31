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
  old.savedAt = Date.now() - 60000;
  s.setItem(drafts.voteDraftKey("tad-14.2.2.7"), JSON.stringify(old));

  const d = drafts.readVoteDraft("tad-14.3.13", s);
  assert.equal(d.version, "tad-14.3.13");
  for (const key of Object.keys(answer).filter((k) => k !== "recoveryCode")) assert.deepEqual(d[key], answer[key]);
  assert.equal(drafts.readVoteDraft("tad-14.2.2.7", s).unsupervised, "ja");

  drafts.clearVoteDraft("tad-14.3.13", s);
  assert.equal(drafts.readVoteDraft("tad-14.3.13", s), null);
  assert.equal(drafts.readVoteDraft("tad-14.2.2.7", s).version, "tad-14.2.2.7");
  assert.equal(s.getItem("tadtracker.recoveryCode.tad-14.3.13"), "TAD-7KQ4-M2XP-9RTV");
});

test("drafts never store the recovery code and scrub codes from older drafts", () => {
  const s = fakeStorage();
  const code = "TAD-7KQ4-M2XP-9RTV";
  drafts.saveVoteDraft("v1", { ...answer, recoveryCode: code, recovered: true }, s);
  const raw = s.getItem(drafts.voteDraftKey("v1"));
  assert.equal(raw.includes(code), false);
  assert.equal("recoveryCode" in JSON.parse(raw), false);
  assert.equal(drafts.readVoteDraft("v1", s).recovered, true);

  s.setItem(drafts.voteDraftKey("legacy"), JSON.stringify({ ...answer, version: "legacy", recoveryCode: code, savedAt: Date.now() }));
  const legacy = drafts.readVoteDraft("legacy", s);
  assert.equal(legacy.generalComment, answer.generalComment);
  assert.equal(legacy.recovered, true);
  assert.equal(s.getItem(drafts.voteDraftKey("legacy")).includes(code), false);
  assert.equal(s.getItem("tadtracker.recoveryCode.legacy"), code);

  s.setItem("tadtracker.recoveryCode.other", "TAD-1234-5678-9ABC");
  s.setItem(drafts.voteDraftKey("other"), JSON.stringify({ ...answer, version: "other", recoveryCode: code, savedAt: Date.now() }));
  drafts.readVoteDraft("other", s);
  assert.equal(s.getItem("tadtracker.recoveryCode.other"), "TAD-1234-5678-9ABC");
});

test("drafts expire after seven days and cleanup removes expired drafts for every version", (t) => {
  const start = Date.now();
  t.mock.timers.enable({ apis: ["Date"], now: start });
  const s = fakeStorage();
  const storage = s;
  Object.defineProperty(s, "length", { get: () => s.map.size });
  s.key = (i) => [...s.map.keys()][i] ?? null;
  const week = 7 * 24 * 60 * 60 * 1000;
  drafts.saveVoteDraft("v1", answer, storage);
  drafts.saveVoteDraft("removed-version", answer, storage);
  storage.setItem("tadtracker.recoveryCode.v1", "TAD-7KQ4-M2XP-9RTV");
  t.mock.timers.setTime(start + week - 1);
  assert.equal(drafts.readVoteDraft("v1", storage).version, "v1");
  drafts.saveVoteDraft("fresh", answer, storage);
  t.mock.timers.setTime(start + week);
  assert.equal(drafts.readVoteDraft("v1", storage), null);
  assert.equal(storage.getItem(drafts.voteDraftKey("v1")), null);
  drafts.cleanupVoteDrafts(storage);
  assert.equal(storage.getItem(drafts.voteDraftKey("removed-version")), null);
  assert.equal(drafts.readVoteDraft("fresh", storage).version, "fresh");
  assert.equal(storage.getItem("tadtracker.recoveryCode.v1"), "TAD-7KQ4-M2XP-9RTV");
});

test("rate limit messages show the Retry-After wait rounded up in every language", () => {
  const cases = [[null, null], ["", null], ["bad", null], ["-5", null], ["0", 1], ["1", 1], ["60", 1], ["61", 2], ["3600", 60]];
  for (const [header, minutes] of cases) {
    for (const lang of ["de", "en", "nl"]) {
      const actual = errors.retryWaitText(header, lang);
      if (minutes === null) assert.equal(actual, null);
      else {
        const phrase = lang === "de" ? "in etwa " + minutes + (minutes === 1 ? " Minute" : " Minuten")
          : lang === "en" ? "in about " + minutes + (minutes === 1 ? " minute" : " minutes")
          : "over ongeveer " + minutes + (minutes === 1 ? " minuut" : " minuten");
        assert.equal(actual, phrase);
      }
    }
  }
  const now = Date.UTC(2026, 11, 30, 12, 0, 0);
  assert.equal(errors.retryWaitText(new Date(now + 150000).toUTCString(), "en", now), "in about 3 minutes");

  for (const lang of ["de", "en", "nl"]) {
    const wait = errors.retryWaitText("125", lang);
    for (const kind of ["network", "device"]) {
      const body = { error: "vote_rate_limited_" + kind, retryAfter: 600 };
      const original = errors.voteErrorText(body, lang, "fallback", 37, 19);
      const text = errors.rateLimitErrorText(body, lang, original, "125");
      assert.ok(text.includes(wait), text);
      assert.doesNotMatch(text, /ein paar Minuten|a few minutes|een paar minuten|[\u2013\u2014]/);
      assert.equal(errors.rateLimitErrorText(body, lang, original, null).includes(errors.retryWaitText("600", lang)), true);
      assert.equal(errors.rateLimitErrorText({ error: body.error }, lang, original, null), original);
      if (kind === "network") assert.equal(text.split(".")[0], original.split(".")[0]);
      if (kind === "device") assert.equal(text.split(".")[0], original.split(".")[0]);
    }
    assert.ok(errors.rateLimitErrorText({}, lang, "Limit.", "125").includes(wait));
  }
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
