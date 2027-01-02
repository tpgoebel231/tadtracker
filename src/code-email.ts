import { apiOrigin, esc, getOrCreateDeviceId } from "./data";
import { normalizeRecoveryCode } from "./recovery";

const de = {
  title: "Dein persönlicher Code",
  note: "Behalte deinen Code für dich. Wer ihn kennt, kann deine Bewertung ändern.",
  none: "Deinen persönlichen Code erhältst du, sobald du deine erste Bewertung für diese Version gespeichert hast. Danach kannst du ihn dir hier per E-Mail schicken.",
  copy: "Kopieren",
  open: "Schick ihn mir per E-Mail",
  close: "E-Mail-Formular schließen",
  email: "Deine E-Mail-Adresse",
  placeholder: "name@example.org",
  optInVersion: "Benachrichtige mich, wenn eine neue TAD-Version bewertbar ist",
  optInWeekly: "Wöchentlicher Community-Newsletter",
  consent: "Wenn du ein Häkchen setzt, bekommst du eine separate Bestätigungsmail (Double Opt-in). Wir speichern deine E-Mail-Adresse nur, wenn du dich anmeldest und die Anmeldung bestätigst.",
  privacy: "Datenschutz",
  send: "Code senden",
  sending: "Wird gesendet ...",
  invalid: "Bitte gib eine gültige E-Mail-Adresse ein.",
  limited: "Zu viele Anfragen. Bitte versuche es später noch einmal.",
  error: "Der Code konnte gerade nicht gesendet werden. Bitte versuche es später noch einmal.",
  success: "Dein Code wurde an {email} gesendet.",
  successOptIn: "Bitte bestätige außerdem deine Anmeldung in der separaten Bestätigungsmail.",
};

export type CodeEmailText = typeof de;

const en: CodeEmailText = {
  title: "Your personal code",
  note: "Keep your code to yourself. Anyone who knows it can change your rating.",
  none: "You will receive your personal code as soon as you save your first rating for this version. You can then email it to yourself here.",
  copy: "Copy",
  open: "Email it to me",
  close: "Close email form",
  email: "Your email address",
  placeholder: "name@example.org",
  optInVersion: "Notify me when a new TAD version can be rated",
  optInWeekly: "Weekly community newsletter",
  consent: "If you tick a box, you will receive a separate confirmation email (double opt-in). We only store your email address if you subscribe and confirm your subscription.",
  privacy: "Privacy",
  send: "Send code",
  sending: "Sending ...",
  invalid: "Please enter a valid email address.",
  limited: "Too many requests. Please try again later.",
  error: "The code could not be sent right now. Please try again later.",
  success: "Your code has been sent to {email}.",
  successOptIn: "Please also confirm your subscription in the separate confirmation email.",
};

// TODO_NL: No Dutch string files on main yet. Add Dutch translations for every key below.
// Until then, Dutch visitors see the English text.
export const TODO_NL_CODE_EMAIL_KEYS: Record<keyof CodeEmailText, string> = {
  title: "codeEmail.nl.title",
  note: "codeEmail.nl.note",
  none: "codeEmail.nl.none",
  copy: "codeEmail.nl.copy",
  open: "codeEmail.nl.open",
  close: "codeEmail.nl.close",
  email: "codeEmail.nl.email",
  placeholder: "codeEmail.nl.placeholder",
  optInVersion: "codeEmail.nl.optInVersion",
  optInWeekly: "codeEmail.nl.optInWeekly",
  consent: "codeEmail.nl.consent",
  privacy: "codeEmail.nl.privacy",
  send: "codeEmail.nl.send",
  sending: "codeEmail.nl.sending",
  invalid: "codeEmail.nl.invalid",
  limited: "codeEmail.nl.limited",
  error: "codeEmail.nl.error",
  success: "codeEmail.nl.success",
  successOptIn: "codeEmail.nl.successOptIn",
};
const nl: CodeEmailText = en;

const STRINGS = { de, en, nl };

export function codeEmailTexts(lang: string): CodeEmailText {
  return lang === "en" || lang === "nl" ? STRINGS[lang] : STRINGS.de;
}

export function validCodeEmail(value: string): boolean {
  const email = value.trim().toLowerCase();
  return email.length > 0 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function codeEmailMarkup(lang: string): string {
  const t = codeEmailTexts(lang);
  const privacy = lang === "en" || lang === "nl" ? "../privacy/" : "../datenschutz/";
  return (
    '<section class="top-code" id="top-code" aria-labelledby="top-code-title">' +
    '<h2 id="top-code-title">' + esc(t.title) + "</h2>" +
    '<div class="top-code-row" id="top-code-row" hidden>' +
    '<code class="top-code-value" id="top-code-value"></code>' +
    '<button type="button" class="btn s" id="top-code-copy">' + esc(t.copy) + "</button>" +
    '<button type="button" class="top-code-toggle" id="top-code-toggle" aria-expanded="false" aria-controls="top-code-form">' + esc(t.open) + "</button></div>" +
    '<p class="top-code-note" id="top-code-note"></p>' +
    '<form class="top-code-form" id="top-code-form" novalidate hidden>' +
    '<fieldset id="top-code-fields">' +
    '<label class="top-code-label" for="top-code-email">' + esc(t.email) + "</label>" +
    '<div class="top-code-email-row"><input type="email" id="top-code-email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" required aria-describedby="top-code-consent" placeholder="' + esc(t.placeholder) + '"></div>' +
    '<label class="top-code-check"><input type="checkbox" id="top-code-version"><span>' + esc(t.optInVersion) + "</span></label>" +
    '<label class="top-code-check"><input type="checkbox" id="top-code-weekly"><span>' + esc(t.optInWeekly) + "</span></label>" +
    '<p class="top-code-note" id="top-code-consent">' + esc(t.consent) + ' <a href="' + privacy + '">' + esc(t.privacy) + "</a></p>" +
    "</fieldset>" +
    '<p class="msg-err top-code-message" id="top-code-error" role="alert" hidden></p>' +
    '<p class="msg-ok top-code-message" id="top-code-success" role="status" aria-live="polite"></p>' +
    '<div class="top-code-actions"><button type="submit" class="btn p" id="top-code-send">' + esc(t.send) + "</button>" +
    '<button type="button" class="top-code-toggle" id="top-code-close">' + esc(t.close) + "</button></div>" +
    "</form></section>"
  );
}

export function mountCodeEmail(
  root: HTMLElement,
  lang: string,
  getCode: () => string,
  copy: (text: string, button: HTMLElement) => Promise<void>,
) {
  const t = codeEmailTexts(lang);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector("#" + id) as T;
  const row = $("top-code-row");
  const value = $("top-code-value");
  const note = $("top-code-note");
  const toggle = $("top-code-toggle");
  const form = $<HTMLFormElement>("top-code-form");
  const fields = $<HTMLFieldSetElement>("top-code-fields");
  const input = $<HTMLInputElement>("top-code-email");
  const version = $<HTMLInputElement>("top-code-version");
  const weekly = $<HTMLInputElement>("top-code-weekly");
  const send = $<HTMLButtonElement>("top-code-send");
  const error = $("top-code-error");
  const success = $("top-code-success");
  let current = "";
  let busy = false;
  let sent = false;
  let generation = 0;

  function clearEntry() {
    input.value = "";
    version.checked = false;
    weekly.checked = false;
  }
  function showError(text: string) {
    error.textContent = text;
    error.hidden = !text;
  }
  function setOpen(open: boolean) {
    form.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  function reset() {
    generation++;
    busy = false;
    sent = false;
    clearEntry();
    showError("");
    input.removeAttribute("aria-invalid");
    success.textContent = "";
    fields.hidden = false;
    fields.disabled = false;
    send.hidden = false;
    send.disabled = false;
    send.textContent = t.send;
    setOpen(false);
  }
  function update() {
    const code = getCode();
    if (normalizeRecoveryCode(code) !== normalizeRecoveryCode(current)) reset();
    current = code;
    row.hidden = !code;
    value.textContent = code;
    note.textContent = code ? t.note : t.none;
  }

  $("top-code-copy").addEventListener("click", (e) => {
    if (current) copy(current, e.currentTarget as HTMLElement);
  });
  toggle.addEventListener("click", () => {
    if (!current) return;
    if (!form.hidden) {
      if (sent) reset();
      else setOpen(false);
      return;
    }
    setOpen(true);
    input.focus();
  });
  $("top-code-close").addEventListener("click", () => {
    if (sent) reset();
    else setOpen(false);
    toggle.focus();
  });
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    if (error.textContent === t.invalid) showError("");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy || sent || !current) return;
    showError("");
    const email = input.value.trim();
    if (!validCodeEmail(email)) {
      showError(t.invalid);
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    const optInVersion = version.checked;
    const optInWeekly = weekly.checked;
    const requestGeneration = generation;
    busy = true;
    fields.disabled = true;
    send.disabled = true;
    send.textContent = t.sending;
    try {
      const response = await fetch(apiOrigin() + "/api/tad?op=emailcode", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          lang: lang === "en" || lang === "nl" ? lang : "de",
          deviceId: getOrCreateDeviceId(),
          optInVersion,
          optInWeekly,
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (requestGeneration !== generation) return;
      if (!response.ok || body?.ok !== true) {
        if (response.status === 429 || body?.error === "rate_limited") showError(t.limited);
        else if (response.status === 400 && body?.message === "E-Mail ungültig.") {
          showError(t.invalid);
          input.setAttribute("aria-invalid", "true");
        } else showError(t.error);
        return;
      }
      sent = true;
      fields.hidden = true;
      send.hidden = true;
      success.textContent = t.success.replace("{email}", email) +
        (optInVersion || optInWeekly ? " " + t.successOptIn : "");
      clearEntry();
    } catch {
      if (requestGeneration === generation) showError(t.error);
    } finally {
      if (requestGeneration === generation) {
        busy = false;
        fields.disabled = false;
        send.disabled = false;
        send.textContent = t.send;
        if (input.getAttribute("aria-invalid") === "true" && !form.hidden) input.focus();
      }
    }
  });

  update();
  return { update };
}
