import { trackEvent } from "./analytics";
import { codeEmailMarkup, mountCodeEmail } from "./code-email";
import { currentVersion, initialVersion, rememberVersionInUrl, requestedVersion, updateVersionLinks, versionHint, versionsFromConfig } from "./versions";
import {
  countScored, firstUnscored, minScoredFromConfig, minScoredMessage, scoredCounterText, voteErrorText, voteSaveText, rateLimitErrorText, retryWaitText,
} from "./min-scored";
import { cleanupVoteDrafts, clearVoteDraft, readVoteDraft, saveVoteDraft, type VoteDraft } from "./vote-draft";
import {
  DEFAULT_VERSIONS, TAD_COMMENT_MAX, TAD_CRITERIA, TAD_GROUPS, TAD_ROADS,
  apiOrigin, emptyRatings, esc, getOrCreateDeviceId, versionLabel,
} from "./data";
import {
  applyConfigCatalog, countryById, regionLabelFor, sortedCountries,
} from "./country-catalog";
import {
  ROAD_LABELS, UI, criterionText, getLang, groupLabel,
} from "./i18n";
import {
  forgetStoredRecoveryCode, formatRecoveryCode, normalizeRecoveryCode, readStoredRecoveryCode, recoveryLink, storeRecoveryCode,
} from "./recovery";

const RECOVERY_TEXT = {
  de: {
    title: "Meine Bewertung abrufen",
    note: "Hast du schon einmal bewertet und deinen persönlichen Code gespeichert? Gib ihn hier ein, dann wird deine Bewertung geladen und du kannst sie ansehen oder ändern.",
    label: "Persönlicher Code",
    placeholder: "TAD-XXXX-XXXX-XXXX",
    button: "Abrufen",
    loading: "Bewertung wird geladen ...",
    loaded: "Deine gespeicherte Bewertung wurde geladen. Du kannst sie ansehen oder ändern und erneut absenden. Dabei wird die bisherige Bewertung überschrieben.",
    notFound: "Code nicht gefunden. Bitte prüfe, ob du ihn richtig eingegeben hast.",
    limited: "Zu viele Versuche. Bitte warte ein paar Minuten und versuche es dann noch einmal.",
    error: "Die Bewertung konnte gerade nicht abgerufen werden. Bitte versuche es später noch einmal.",
    empty: "Bitte gib deinen persönlichen Code ein.",
    boxTitle: "Dein persönlicher Code",
    boxNote: "Mit diesem Code kannst du deine Bewertung später auf jedem Gerät abrufen und ändern. Bewahre ihn gut auf, wer ihn hat, kann die Bewertung ändern.",
    linkLabel: "Dein persönlicher Link",
    copy: "Kopieren",
    copied: "Kopiert",
    copyFail: "Bitte markieren und kopieren",
    storedLabel: "Dein Code für diese Version:",
    storedLoad: "Meine Bewertung laden",
    storedNote: "Dieser Browser hat deinen Code für diese Version gespeichert.",
  },
  nl: {
    title: "Mijn beoordeling ophalen",
    note: "Heb je al eerder een beoordeling gegeven en je persoonlijke code bewaard? Vul de code hier in om je beoordeling te bekijken of te wijzigen.",
    label: "Persoonlijke code",
    placeholder: "TAD-XXXX-XXXX-XXXX",
    button: "Ophalen",
    loading: "Beoordeling laden...",
    loaded: "Je opgeslagen beoordeling is geladen. Je kunt deze bekijken of wijzigen en opnieuw versturen. De nieuwe beoordeling overschrijft je vorige beoordeling.",
    notFound: "Code niet gevonden. Controleer of je hem goed hebt ingevuld.",
    limited: "Te veel pogingen. Wacht een paar minuten en probeer het dan opnieuw.",
    error: "Je beoordeling kan op dit moment niet worden opgehaald. Probeer het later opnieuw.",
    empty: "Vul je persoonlijke code in.",
    boxTitle: "Je persoonlijke code",
    boxNote: "Met deze code kun je je beoordeling later op elk apparaat ophalen en wijzigen. Bewaar hem goed: iedereen die de code heeft, kan je beoordeling wijzigen.",
    linkLabel: "Je persoonlijke link",
    copy: "Kopiëren",
    copied: "Gekopieerd",
    copyFail: "Selecteer en kopieer zelf",
    storedLabel: "Je code voor deze versie:",
    storedLoad: "Mijn beoordeling laden",
    storedNote: "Deze browser heeft je code voor deze versie opgeslagen.",
  },
  en: {
    title: "Retrieve my rating",
    note: "Have you rated before and saved your personal code? Enter it here to load your rating so you can view or change it.",
    label: "Personal code",
    placeholder: "TAD-XXXX-XXXX-XXXX",
    button: "Retrieve",
    loading: "Loading your rating ...",
    loaded: "Your saved rating has been loaded. You can view or change it and submit it again. This will overwrite your previous rating.",
    notFound: "Code not found. Please check that you entered it correctly.",
    limited: "Too many attempts. Please wait a few minutes and try again.",
    error: "Your rating could not be retrieved right now. Please try again later.",
    empty: "Please enter your personal code.",
    boxTitle: "Your personal code",
    boxNote: "With this code you can retrieve and change your rating later on any device. Keep it safe, whoever has the code can change the rating.",
    linkLabel: "Your personal link",
    copy: "Copy",
    copied: "Copied",
    copyFail: "Please select and copy",
    storedLabel: "Your code for this version:",
    storedLoad: "Load my rating",
    storedNote: "This browser has saved your code for this version.",
  },
};

export function mountForm(root) {
  const lang = getLang();
  const t = UI[lang];
  const rt = RECOVERY_TEXT[lang];
  const generalTitle = lang === "en" ? "General comment on this version" : lang === "nl" ? "Algemene opmerking over deze versie" : "Allgemeiner Kommentar zu dieser Version";
  const fx = lang === "nl"
    ? {
        where: "Locatie", criteria: "Criteria", submit: "Versturen", navAria: "Onderdelen van het formulier",
        addComment: "Opmerking toevoegen", editComment: "Opmerking bewerken",
        partial: (n) => "Je hoeft niet alles in één keer in te vullen: na " + n + " beoordeelde criteria kun je je beoordeling versturen en later verdergaan met je persoonlijke code.",
        unsup: "Klaar voor Unsupervised?",
      }
    : lang === "en"
    ? {
        where: "Location", criteria: "Criteria", submit: "Submit", navAria: "Form sections",
        addComment: "Add comment", editComment: "Edit comment",
        partial: (n: number) => "You don't have to fill in everything at once: once " + n + " criteria are rated you can submit, and continue later with your recovery code.",
        unsup: "READY FOR UNSUPERVISED?",
      }
    : {
        where: "Ort", criteria: "Kriterien", submit: "Absenden", navAria: "Abschnitte des Formulars",
        addComment: "Kommentar hinzufügen", editComment: "Kommentar bearbeiten",
        partial: (n: number) => "Du musst nicht alles auf einmal ausfüllen: Ab " + n + " bewerteten Kriterien kannst du absenden und später mit deinem Wiederherstellungscode weitermachen.",
        unsup: "Bereit für Unsupervised?",
      };
  const generalNote = lang === "en"
    ? "Optional overall impression of this TAD version (plain text, max " + TAD_COMMENT_MAX + " characters)."
    : lang === "nl"
      ? "Je algemene indruk van deze TAD-versie (optioneel, alleen tekst, maximaal " + TAD_COMMENT_MAX + " tekens)."
      : "Optionaler Gesamteindruck zu dieser TAD-Version (Klartext, höchstens " + TAD_COMMENT_MAX + " Zeichen).";

  const state = {
    versions: DEFAULT_VERSIONS,
    versionId: DEFAULT_VERSIONS[0].id,
    country: "",
    region: "",
    road: "",
    ratings: emptyRatings(),
    unsupervised: "",
    generalComment: "",
    missing: [],
    busy: false,
    recoveryCode: "",
    recoveredVersion: "",
    minScored: Math.ceil(TAD_CRITERIA.length / 2),
  };

  root.innerHTML =
    '<div class="stack">' +
    codeEmailMarkup(lang) +
    '<p class="msg-ok" id="draft-restored" role="status" hidden></p>' +
    '<p class="scale-note partial-note" id="partial-note">' + esc(fx.partial(state.minScored)) + "</p>" +
    '<nav class="section-nav form-nav" aria-label="' + esc(fx.navAria) + '"><ul>' +
    '<li><a href="#form-version">' + esc(t.chooseVersion) + "</a></li>" +
    '<li><a href="#form-location">' + esc(fx.where) + "</a></li>" +
    '<li><a href="#form-criteria">' + esc(fx.criteria) + "</a></li>" +
    '<li><a href="#form-submit-area">' + esc(fx.submit) + "</a></li>" +
    "</ul></nav>" +
    '<section class="card" id="form-version"><h2>' + esc(t.chooseVersion) + "</h2>" +
    '<label class="fld" for="tad-version">' + esc(t.tadVersion) + "</label>" +
    '<select id="tad-version" aria-describedby="tad-version-hint"></select>' +
    '<p class="scale-note" id="tad-version-hint" aria-live="polite"></p>' +
    '<details class="version-history" id="tad-version-history" hidden><summary>' + esc(lang === "en" ? "When was each version in use?" : lang === "nl" ? "Wanneer was welke versie in gebruik?" : "Wann war welche Version im Einsatz?") + '</summary><ul id="tad-version-history-list"></ul></details></section>' +
    '<section class="stored-code" id="stored-code" role="region" aria-labelledby="stored-code-label" hidden></section>' +
    '<details class="card recover" id="tad-recover"><summary class="recover-summary"><h2 id="recover-title">' + esc(rt.title) + "</h2></summary>" +
    '<p class="scale-note">' + esc(rt.note) + "</p>" +
    '<p class="scale-note" id="recover-version"></p>' +
    '<form class="recover-form" id="recover-form" novalidate>' +
    '<label class="fld" for="recover-code">' + esc(rt.label) + "</label>" +
    '<div class="recover-row">' +
    '<input type="text" id="recover-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="' + esc(rt.placeholder) + '">' +
    '<button type="submit" class="btn s" id="recover-submit">' + esc(rt.button) + "</button>" +
    "</div></form>" +
    '<p class="msg-ok" id="recover-status" role="status" hidden></p>' +
    '<p class="msg-err" id="recover-error" role="alert" hidden></p>' +
    "</details>" +
    '<section class="card" id="form-location"><h2>' + esc(t.whereDrive) + "</h2>" +
    '<label class="fld" for="tad-country">' + esc(t.country) + "</label>" +
    '<select id="tad-country"><option value="">' + esc(t.pleaseChoose) + "</option>" +
    "</select>" +
    '<label class="fld" for="tad-region" id="tad-region-label">' + esc(regionLabelFor("", lang)) + "</label>" +
    '<select id="tad-region" disabled><option value="">' + esc(t.pleaseChoose) + "</option></select>" +
    '<fieldset id="tad-road" tabindex="-1"><legend class="fld">' + esc(t.mostlyDrive) + '</legend><div class="seg-btns">' +
    TAD_ROADS.map((r) => '<button type="button" class="chip" data-road="' + r.id + '" aria-pressed="false">' + esc(ROAD_LABELS[lang][r.id] || r.label) + "</button>").join("") +
    "</div></fieldset></section>" +
    '<section class="stack" style="margin-top:0" id="form-criteria">' +
    "<div><h2>" + esc(t.rateCriteria) + "</h2>" +
    '<p class="scale-note">' + esc(t.scaleNote1) + "</p>" +
    '<p class="scale-note">' + esc(t.scaleNote2) + "</p></div>" +
    TAD_GROUPS.map((group) =>
      '<div class="group"><h3>' + esc(groupLabel(group, lang)) + '</h3><ul class="crit-list">' +
      TAD_CRITERIA.filter((c) => c.group === group).map((item) => {
        const label = criterionText(item.id, item.text, lang);
        return (
          '<li class="crit" data-crit="' + item.id + '"><p class="crit-text" id="crit-' + item.id + '">' + esc(label) + "</p>" +
          '<div class="scores" role="group" aria-labelledby="crit-' + item.id + '">' +
          Array.from({ length: 11 }, (_, s) =>
            '<button type="button" class="score" data-score="' + s + '" aria-pressed="false" aria-label="' + esc(label) + ": " + s + '">' + s + "</button>",
          ).join("") +
          "</div>" +
          '<div><button type="button" class="rare" data-rare aria-pressed="true">' + esc(t.rareBtn) + "</button></div>" +
          '<details class="comment-toggle" data-comment-toggle="' + item.id + '"><summary>' + esc(fx.addComment) + "</summary>" +
          '<label class="clabel" for="comment-' + item.id + '">' + esc(t.commentLabel(TAD_COMMENT_MAX)) + "</label>" +
          '<textarea id="comment-' + item.id + '" maxlength="' + TAD_COMMENT_MAX + '"></textarea></details></li>'
        );
      }).join("") +
      "</ul></div>",
    ).join("") +
    '<div class="card unsup" id="tad-unsupervised" tabindex="-1"><h2 id="unsup-title">' + esc(fx.unsup) + "</h2>" +
    '<p class="scale-note">' + esc(t.unsupNote) + "</p>" +
    '<div class="seg-btns" role="group" aria-labelledby="unsup-title">' +
    '<button type="button" class="chip" data-unsup="ja" aria-pressed="false">' + esc(t.yes) + "</button>" +
    '<button type="button" class="chip" data-unsup="nein" aria-pressed="false">' + esc(t.no) + "</button></div></div>" +
    '<div class="card"><h2>' + esc(generalTitle) + "</h2>" +
    '<label class="clabel" for="tad-general-comment">' + esc(generalNote) + "</label>" +
    '<textarea id="tad-general-comment" maxlength="' + TAD_COMMENT_MAX + '"></textarea></div>' +
    '<p class="msg-ok" id="form-status" role="status" hidden></p>' +
    '<div class="code-box" id="recovery-box" role="region" aria-labelledby="recovery-box-title" hidden></div>' +
    '<div class="scored-counter" id="scored-counter" data-state="pending"><span id="scored-counter-text"></span><span class="scored-counter-note" id="scored-counter-note"></span></div>' +
    '<p class="msg-err form-error-box" id="form-error" role="alert" hidden></p>' +
    '<p class="scale-note" id="submit-version" style="margin-bottom:8px"></p>' +
    '<div id="form-submit-area"><button type="button" class="btn p" id="form-submit">' + esc(t.submit) + "</button></div>" +
    "</section></div>";

  const $ = (sel) => root.querySelector(sel);
  const versionSel = $("#tad-version");
  const countrySel = $("#tad-country");
  const regionSel = $("#tad-region");
  const generalInput = $("#tad-general-comment");

  function selectedVersion() {
    return state.versions.find((v) => v.id === state.versionId) ?? state.versions[0];
  }
  function selectedLabel() {
    return String(versionLabel(selectedVersion(), state.country));
  }
  function renderVersions() {
    versionSel.innerHTML = state.versions
      .map((v) => {
        const label = String(versionLabel(v, state.country));
        const hint = versionHint(v, lang);
        return '<option value="' + esc(v.id) + '"' + (v.id === state.versionId ? " selected" : "") +
          (hint ? ' title="' + esc(label + ", " + hint) + '"' : "") + ">" + esc(label) + "</option>";
      })
      .join("");
    versionSel.value = state.versionId;
    const hint = versionHint(selectedVersion(), lang);
    const hintEl = $("#tad-version-hint");
    hintEl.textContent = hint;
    hintEl.hidden = !hint;
    $("#tad-version-history").hidden = state.versions.length < 2;
    $("#tad-version-history-list").innerHTML = state.versions.map((v) => {
      const h = versionHint(v, lang);
      return "<li><strong>" + esc(versionLabel(v, state.country)) + "</strong>" + (h ? ": " + esc(h) : "") + "</li>";
    }).join("");
    const label = selectedLabel();
    $("#recover-version").textContent = (lang === "en" ? "Selected software version: " : lang === "nl" ? "Gekozen softwareversie: " : "Ausgewählte Softwareversion: ") + label;
    $("#submit-version").textContent = (lang === "en" ? "Your rating is for " : lang === "nl" ? "Je beoordeling geldt voor " : "Deine Bewertung gilt für ") + label + ".";
  }
  function renderCountries() {
    const countries = sortedCountries(lang);
    if (state.country && !countries.some((c) => c.id === state.country)) {
      state.country = "";
      state.region = "";
    }
    countrySel.innerHTML = '<option value="">' + esc(t.pleaseChoose) + "</option>" +
      countries.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === state.country ? " selected" : "") + ">" + esc(c.name[lang]) + "</option>").join("");
  }
  function renderRegions() {
    $("#tad-region-label").textContent = regionLabelFor(state.country, lang);
    const entry = state.country ? countryById(state.country) : null;
    const opts = entry
      ? [...entry.regions].sort((a, b) => a[lang].localeCompare(b[lang], lang))
      : [];
    regionSel.disabled = !entry;
    regionSel.innerHTML = '<option value="">' + esc(t.pleaseChoose) + "</option>" +
      opts.map((r) => '<option value="' + esc(r.id) + '"' + (r.id === state.region ? " selected" : "") + ">" + esc(r[lang]) + "</option>").join("");
  }
  function clearMissing(id) {
    state.missing = state.missing.filter((m) => m !== id);
    document.getElementById(id)?.classList.remove("missing");
  }
  function renderCrit(id) {
    const li = root.querySelector('[data-crit="' + id + '"]');
    const value = state.ratings[id];
    li.querySelectorAll(".score").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.score) === value.score)));
    li.querySelector("[data-rare]").setAttribute("aria-pressed", String(value.score === null));
  }

  renderVersions();
  renderCountries();
  renderRegions();

  /* Keep each version's unsaved entries separate while switching between versions. */
  const drafts = new Map<string, any>();
  let recovering = false;
  function syncVersionLock() {
    versionSel.disabled = state.busy || recovering;
  }
  function saveDraft() {
    drafts.set(state.versionId, {
      country: state.country,
      region: state.region,
      road: state.road,
      ratings: state.ratings,
      unsupervised: state.unsupervised,
      generalComment: state.generalComment,
      recoveryCode: state.recoveryCode,
      recoveredVersion: state.recoveredVersion,
      showCode: !$("#recovery-box").hidden,
    });
  }
  let draftsReady = false;
  let editedBeforeRestore = false;

  function showDraftRestored(show: boolean) {
    const el = $("#draft-restored");
    el.textContent = show ? voteSaveText(lang).restored : "";
    el.hidden = !show;
  }
  function persistDraft() {
    const recovered = Boolean(state.recoveryCode && state.recoveredVersion === state.versionId);
    saveVoteDraft(state.versionId, { ...state, recovered });
  }
  function draftForMemory(d: VoteDraft) {
    // Use the separately remembered code for this version so resubmitting updates the same rating.
    const code = d.recovered ? readStoredRecoveryCode(d.version) : "";
    return {
      ...d,
      recoveryCode: code,
      recoveredVersion: code ? d.version : "",
      showCode: false,
    };
  }
  function restoreDraft(d: VoteDraft) {
    const value = draftForMemory(d);
    applyVote({ ...value, version: d.version });
    state.recoveryCode = value.recoveryCode;
    state.recoveredVersion = value.recoveredVersion;
    showDraftRestored(true);
  }

  function switchVersion(next: string) {
    if (next === state.versionId) return;
    saveDraft();
    const persisted = draftsReady && !drafts.has(next) ? readVoteDraft(next) : null;
    if (persisted) drafts.set(next, draftForMemory(persisted));
    const draft = drafts.get(next);
    if (draftsReady) showDraftRestored(Boolean(readVoteDraft(next)));
    state.versionId = next;
    state.recoveryCode = draft?.recoveryCode ?? "";
    state.recoveredVersion = draft?.recoveredVersion ?? "";
    applyVote(draft
      ? { ...draft, version: next }
      : { version: next, country: state.country, region: state.region, road: state.road });
    $("#recover-code").value = "";
    $("#recovery-box").hidden = true;
    $("#recovery-box").innerHTML = "";
    showRecoverStatus("");
    showRecoverError("");
    showStatus("");
    showError("");
    renderStoredCode();
    if (draft?.showCode && draft.recoveryCode) showRecoveryBox(draft.recoveryCode);
  }

  versionSel.addEventListener("change", () => {
    if (state.busy || recovering || !state.versions.some((v) => v.id === versionSel.value)) {
      versionSel.value = state.versionId;
      return;
    }
    switchVersion(versionSel.value);
    rememberVersionInUrl(state.versionId, true);
  });
  countrySel.addEventListener("change", () => {
    state.country = countrySel.value;
    state.region = "";
    clearMissing("tad-country");
    clearMissing("tad-region");
    renderRegions();
    renderVersions();
  });
  regionSel.addEventListener("change", () => { state.region = regionSel.value; clearMissing("tad-region"); });
  generalInput.addEventListener("input", (e) => {
    state.generalComment = e.target.value.slice(0, TAD_COMMENT_MAX);
  });
  root.querySelectorAll("[data-road]").forEach((b) => b.addEventListener("click", () => {
    state.road = b.dataset.road;
    clearMissing("tad-road");
    root.querySelectorAll("[data-road]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  root.querySelectorAll("[data-unsup]").forEach((b) => b.addEventListener("click", () => {
    state.unsupervised = b.dataset.unsup;
    clearMissing("tad-unsupervised");
    root.querySelectorAll("[data-unsup]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  function syncCommentToggle(id: string) {
    const d = root.querySelector('[data-comment-toggle="' + id + '"]') as HTMLDetailsElement | null;
    if (!d) return;
    const has = Boolean(state.ratings[id].comment.trim());
    if (has) d.open = true;
    const sum = d.querySelector("summary");
    if (sum) sum.textContent = has ? fx.editComment : fx.addComment;
  }
  root.querySelectorAll("[data-crit]").forEach((li) => {
    const id = li.dataset.crit;
    li.querySelectorAll(".score").forEach((b) => b.addEventListener("click", () => {
      state.ratings[id].score = Number(b.dataset.score);
      renderCrit(id);
      clearCritHint();
      renderScoredCounter();
    }));
    li.querySelector("[data-rare]").addEventListener("click", () => {
      state.ratings[id].score = null;
      renderCrit(id);
      renderScoredCounter();
    });
    li.querySelector("textarea").addEventListener("input", (e) => {
      state.ratings[id].comment = e.target.value.slice(0, TAD_COMMENT_MAX);
      const d = root.querySelector('[data-comment-toggle="' + id + '"]');
      const sum = d?.querySelector("summary");
      if (sum) sum.textContent = state.ratings[id].comment.trim() ? fx.editComment : fx.addComment;
    });
  });

  const criteriaInOrder = TAD_GROUPS.flatMap((group) => TAD_CRITERIA.filter((c) => c.group === group).map((item) => item.id));
  let minHintShown = false;

  function clearCritHint() {
    root.querySelectorAll(".crit-needed").forEach((li) => {
      li.classList.remove("crit-needed");
      li.querySelector("[data-min-hint]")?.remove();
    });
  }

  function renderScoredCounter() {
    const total = TAD_CRITERIA.length;
    const scored = countScored(criteriaInOrder, state.ratings);
    const ok = scored >= state.minScored;
    const box = $("#scored-counter");
    box.dataset.state = ok ? "ok" : "pending";
    $("#scored-counter-text").textContent = scoredCounterText(scored, total, state.minScored, lang);
    $("#scored-counter-note").textContent = ok
      ? (lang === "en" ? "You have rated enough criteria." : lang === "nl" ? "Je hebt genoeg criteria beoordeeld." : "Du hast genug Kriterien benotet.")
      : (lang === "en" ? "Criteria marked as too rarely tested do not count." : lang === "nl" ? "Criteria die op \"te weinig getest\" staan, tellen niet mee." : "Als zu selten getestet markierte Kriterien zählen nicht.");
    if (ok && minHintShown) {
      minHintShown = false;
      clearCritHint();
      showError("");
    }
  }

  function showMinScoredHint(text) {
    minHintShown = true;
    showError(text);
    clearCritHint();
    const first = firstUnscored(criteriaInOrder, state.ratings);
    if (!first) return;
    const li = root.querySelector('[data-crit="' + first + '"]');
    if (!li) return;
    li.classList.add("crit-needed");
    const hint = document.createElement("p");
    hint.className = "crit-min-hint";
    hint.dataset.minHint = "";
    hint.textContent = text;
    li.querySelector(".crit-text").insertAdjacentElement("afterend", hint);
    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = li.getBoundingClientRect().top + window.scrollY - headerHeight - 24;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    li.querySelector(".score")?.focus({ preventScroll: true });
  }

  function scrollToField(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const header = document.querySelector(".site-header");
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 24;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    const focusable = target.matches("select, input, textarea, button") ? target : target.querySelector("select, button, input");
    focusable?.focus({ preventScroll: true });
  }

  function showError(text) {
    const el = $("#form-error");
    el.textContent = text;
    el.hidden = !text;
  }
  function showStatus(text) {
    const el = $("#form-status");
    el.textContent = text;
    el.hidden = !text;
  }

  let started = false;
  const markStarted = () => {
    if (started) return;
    started = true;
    trackEvent("tad_vote_started");
  };
  ["input", "change", "click"].forEach((type) => root.addEventListener(type, markStarted, { capture: true }));


  function showRecoverStatus(text) {
    const el = $("#recover-status");
    el.textContent = text;
    el.hidden = !text;
  }
  function showRecoverError(text) {
    const el = $("#recover-error");
    el.textContent = text;
    el.hidden = !text;
  }

  function applyVote(vote) {
    if (vote.version && state.versions.some((v) => v.id === vote.version)) state.versionId = vote.version;
    state.country = typeof vote.country === "string" ? vote.country : "";
    state.region = typeof vote.region === "string" ? vote.region : "";
    state.road = typeof vote.road === "string" ? vote.road : "";
    state.unsupervised = vote.unsupervised === "ja" || vote.unsupervised === "nein" ? vote.unsupervised : "";
    state.generalComment = typeof vote.generalComment === "string" ? vote.generalComment.slice(0, TAD_COMMENT_MAX) : "";
    state.ratings = emptyRatings();
    const ratings = vote.ratings && typeof vote.ratings === "object" ? vote.ratings : {};
    TAD_CRITERIA.forEach((c) => {
      const entry = ratings[c.id];
      if (!entry || typeof entry !== "object") return;
      const score = entry.score;
      state.ratings[c.id].score = Number.isInteger(score) && score >= 0 && score <= 10 ? score : null;
      state.ratings[c.id].comment = typeof entry.comment === "string" ? entry.comment.slice(0, TAD_COMMENT_MAX) : "";
    });
    state.missing = [];
    ["tad-country", "tad-region", "tad-road", "tad-unsupervised"].forEach((id) => {
      const el = document.getElementById(id);
      el.classList.remove("missing");
      el.removeAttribute("aria-invalid");
    });
    renderCountries();
    renderRegions();
    renderVersions();
    root.querySelectorAll("[data-road]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.road === state.road)));
    root.querySelectorAll("[data-unsup]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.unsup === state.unsupervised)));
    TAD_CRITERIA.forEach((c) => {
      renderCrit(c.id);
      const ta = document.getElementById("comment-" + c.id);
      if (ta) ta.value = state.ratings[c.id].comment;
      syncCommentToggle(c.id);
    });
    generalInput.value = state.generalComment;
    clearCritHint();
    minHintShown = false;
    renderScoredCounter();
  }

  let codeEmail: ReturnType<typeof mountCodeEmail> | undefined;
  function renderStoredCode() {
    codeEmail?.update();
    const box = $("#stored-code");
    const code = readStoredRecoveryCode(state.versionId);
    if (code) openRecover();
    if (!code) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const link = recoveryLink(code, lang, state.versionId);
    box.innerHTML =
      '<p class="stored-line"><span id="stored-code-label">' + esc((lang === "en" ? "Your code for " : lang === "nl" ? "Je code voor " : "Dein Code für ") + selectedLabel() + ":") + '</span> <code class="stored-value" id="stored-code-value">' + esc(code) + "</code>" +
      '<button type="button" class="stored-copy" data-stored-copy="code">' + esc(rt.copy) + "</button></p>" +
      '<p class="stored-line stored-link-line"><span class="stored-link-label">' + esc(rt.linkLabel) + ':</span> <a class="stored-link" id="stored-link-value" href="' + esc(link) + '">' + esc(link) + "</a>" +
      '<button type="button" class="stored-copy" data-stored-copy="link">' + esc(rt.copy) + "</button></p>" +
      '<div class="stored-actions"><button type="button" class="btn s stored-load" id="stored-load">' + esc(rt.storedLoad) + "</button></div>" +
      '<p class="stored-note">' + esc(rt.storedNote) + "</p>";
    box.hidden = false;
    box.querySelector('[data-stored-copy="code"]').addEventListener("click", (e) => copyText(code, e.currentTarget));
    box.querySelector('[data-stored-copy="link"]').addEventListener("click", (e) => copyText(link, e.currentTarget));
    $("#stored-load").addEventListener("click", async () => {
      const load = $("#stored-load");
      load.disabled = true;
      $("#recover-code").value = code;
      await retrieve(code, true);
      if (load.isConnected) load.disabled = false;
    });
  }

  async function retrieve(raw, fromStored = false, preferDraft = false) {
    if (!configLoaded) await configReady;
    if (state.busy || recovering) return false;
    showRecoverStatus("");
    showRecoverError("");
    const input = $("#recover-code");
    if (!String(raw ?? "").trim()) {
      showRecoverError(rt.empty);
      input.focus();
      return false;
    }
    const normalized = normalizeRecoveryCode(raw);
    if (!normalized) {
      if (fromStored) {
        forgetStoredRecoveryCode(state.versionId);
        renderStoredCode();
      } else {
        showRecoverError(rt.notFound);
      }
      return false;
    }
    const code = formatRecoveryCode(normalized);
    input.value = code;
    const button = $("#recover-submit");
    button.disabled = true;
    recovering = true;
    syncVersionLock();
    showRecoverStatus(rt.loading);
    try {
      const requestedVersion = state.versionId;
      const url = apiOrigin() + "/api/tad?op=recover&code=" + encodeURIComponent(code) + "&version=" + encodeURIComponent(requestedVersion);
      const response = await fetch(url, { method: "GET" });
      if (response.status === 404 || response.status === 400) {
        showRecoverStatus("");
        const stored = readStoredRecoveryCode(requestedVersion);
        if (stored && normalizeRecoveryCode(stored) === normalized) {
          forgetStoredRecoveryCode(requestedVersion);
          renderStoredCode();
          if (fromStored) return false;
        }
        showRecoverError(rt.notFound);
        return false;
      }
      if (response.status === 429) {
        showRecoverStatus("");
        const wait = retryWaitText(response.headers.get("Retry-After"), lang);
        showRecoverError(wait ? (lang === "en" ? "Too many attempts. Please try again " + wait + "." : lang === "nl" ? "Te veel pogingen. Probeer het " + wait + " opnieuw." : "Zu viele Versuche. Bitte versuche es " + wait + " noch einmal.") : rt.limited);
        return false;
      }
      if (!response.ok) {
        showRecoverStatus("");
        showRecoverError(rt.error);
        return false;
      }
      const vote = await response.json();
      if ((vote.version && vote.version !== requestedVersion) || state.versionId !== requestedVersion) {
        showRecoverStatus("");
        showRecoverError(rt.notFound);
        return false;
      }
      applyVote({ ...vote, version: requestedVersion });
      // Reopening a personal link keeps newer answers whose save failed.
      const unsaved = preferDraft ? readVoteDraft(requestedVersion) : null;
      const storedDraftCode = readStoredRecoveryCode(requestedVersion);
      const sameRating = !unsaved?.recovered || (storedDraftCode && normalizeRecoveryCode(storedDraftCode) === normalized);
      const keepDraft = Boolean(unsaved && !editedBeforeRestore && sameRating);
      if (keepDraft && unsaved) applyVote({ ...unsaved, version: requestedVersion });
      showDraftRestored(keepDraft);
      state.recoveryCode = code;
      state.recoveredVersion = requestedVersion;
      storeRecoveryCode(requestedVersion, code);
      updateVersionLinks(state.versionId);
      renderStoredCode();
      showStatus("");
      showError("");
      $("#recovery-box").hidden = true;
      showRecoverStatus(rt.loaded);
      return true;
    } catch {
      showRecoverStatus("");
      showRecoverError(rt.error);
      return false;
    } finally {
      button.disabled = false;
      recovering = false;
      syncVersionLock();
    }
  }

  const recoverDetails = $("#tad-recover") as HTMLDetailsElement;
  function openRecover() { if (recoverDetails) recoverDetails.open = true; }

  $("#recover-form").addEventListener("submit", (e) => {
    e.preventDefault();
    retrieve($("#recover-code").value);
  });

  async function copyText(text, button) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }
    button.textContent = ok ? rt.copied : rt.copyFail;
    setTimeout(() => { button.textContent = rt.copy; }, 2000);
  }

  function showRecoveryBox(code) {
    const box = $("#recovery-box");
    const link = recoveryLink(code, lang, state.versionId);
    box.innerHTML =
      '<h2 id="recovery-box-title">' + esc(rt.boxTitle) + "</h2>" +
      '<div class="code-row"><code class="code-value" id="recovery-code-value">' + esc(code) + "</code>" +
      '<button type="button" class="btn s code-copy" data-copy="code">' + esc(rt.copy) + "</button></div>" +
      '<p class="code-link-label">' + esc(rt.linkLabel) + "</p>" +
      '<div class="code-row"><a class="code-link" id="recovery-link-value" href="' + esc(link) + '">' + esc(link) + "</a>" +
      '<button type="button" class="btn s code-copy" data-copy="link">' + esc(rt.copy) + "</button></div>" +
      '<p class="code-note">' + esc(rt.boxNote) + "</p>";
    box.hidden = false;
    box.querySelector('[data-copy="code"]').addEventListener("click", (e) => copyText(code, e.currentTarget));
    box.querySelector('[data-copy="link"]').addEventListener("click", (e) => copyText(link, e.currentTarget));
  }

  $("#form-submit").addEventListener("click", async () => {
    if (state.busy || recovering) return;
    if (!configLoaded) await configReady;
    if (state.busy || recovering) return;
    showError("");
    showStatus("");
    clearCritHint();
    minHintShown = false;
    const gaps = [
      ["tad-country", !state.country],
      ["tad-region", !state.region],
      ["tad-road", !state.road],
      ["tad-unsupervised", state.unsupervised !== "ja" && state.unsupervised !== "nein"],
    ];
    const open = gaps.filter(([, gap]) => gap).map(([id]) => id);
    state.missing = open;
    ["tad-country", "tad-region", "tad-road", "tad-unsupervised"].forEach((id) => {
      const el = document.getElementById(id);
      el.classList.toggle("missing", open.includes(id));
      if (el.matches("select, fieldset")) {
        if (open.includes(id)) el.setAttribute("aria-invalid", "true");
        else el.removeAttribute("aria-invalid");
      }
    });
    if (open.length || !state.country || !state.road) {
      persistDraft();
      showError(lang === "en"
        ? "Please fill in country, region, primary road type and the Yes/No question."
        : lang === "nl"
          ? "Kies je land en regio, geef aan waar je meestal rijdt en beantwoord de ja-of-neevraag."
          : "Bitte Land, Region, überwiegend gefahrene Straßen und die Ja/Nein-Frage ausfüllen.");
      if (open[0]) scrollToField(open[0]);
      return;
    }
    if (countScored(criteriaInOrder, state.ratings) < state.minScored) {
      persistDraft();
      showMinScoredHint(minScoredMessage(TAD_CRITERIA.length, state.minScored, lang));
      return;
    }
    const submit = $("#form-submit");
    state.busy = true;
    submit.disabled = true;
    syncVersionLock();
    const submittedVersion = state.versionId;
    let saved = false;
    try {
      const response = await fetch(apiOrigin() + "/api/tad", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          deviceId: getOrCreateDeviceId(),
          versionId: submittedVersion,
          country: state.country,
          region: state.region,
          road: state.road,
          unsupervised: state.unsupervised,
          generalComment: state.generalComment,
          ratings: state.ratings,
          ...(state.recoveryCode && state.recoveredVersion === submittedVersion ? { recoveryCode: state.recoveryCode } : {}),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const text = voteErrorText(body, lang, t.saveError, TAD_CRITERIA.length, state.minScored);
        throw new Error(response.status === 429 ? rateLimitErrorText(body, lang, text, response.headers.get("Retry-After")) : text);
      }
      saved = true;
      clearVoteDraft(submittedVersion);
      showDraftRestored(false);
      const voteParams: Record<string, string> = { version: submittedVersion, country: state.country };
      if (state.region) voteParams.region = state.region;
      trackEvent("tad_vote_submitted", voteParams);
      showStatus(body.updated ? t.savedUpdate : t.savedNew);
      const issued = typeof body.recoveryCode === "string" ? normalizeRecoveryCode(body.recoveryCode) : null;
      if (issued) {
        const code = formatRecoveryCode(issued);
        state.recoveryCode = code;
        state.recoveredVersion = submittedVersion;
        showRecoveryBox(code);
        storeRecoveryCode(submittedVersion, code);
        renderStoredCode();
      }
    } catch (err) {
      // A successful response already cleared the draft; don't recreate it if displaying the result fails.
      if (!saved) persistDraft();
      showError(err instanceof Error && !(err instanceof TypeError) ? err.message : t.saveError);
      const errEl = $("#form-error");
      const rect = errEl.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        errEl.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      }
    } finally {
      state.busy = false;
      submit.disabled = false;
      syncVersionLock();
    }
  });

  let configLoaded = false;
  const linkedVersion = requestedVersion(location.search);
  const configReady = fetch(apiOrigin() + "/api/tad?op=config")
    .then((r) => r.json())
    .then((config) => {
      state.minScored = minScoredFromConfig(config?.minScoredCriteria, TAD_CRITERIA.length);
      renderScoredCounter();
      const partial = $("#partial-note");
      if (partial) partial.textContent = fx.partial(state.minScored);
      if (applyConfigCatalog(config)) {
        renderCountries();
        renderRegions();
      }
      state.versions = versionsFromConfig(config, DEFAULT_VERSIONS);
      const initial = currentVersion(state.versions, config);
      const next = initialVersion(state.versions, config, linkedVersion);
      if (next && next.id !== state.versionId) {
        // Preserve entries typed before the configuration arrived unless a link selects another version.
        if (linkedVersion || !initial) switchVersion(next.id);
        else state.versionId = next.id;
      }
      renderVersions();
      updateVersionLinks(state.versionId);
      renderStoredCode();
    })
    .catch(() => undefined)
    .finally(() => { configLoaded = true; });

  versionSel.disabled = true;
  configReady.then(() => syncVersionLock());

  codeEmail = mountCodeEmail(
    root,
    lang,
    () => readStoredRecoveryCode(state.versionId) ||
      (state.recoveredVersion === state.versionId ? state.recoveryCode : ""),
    copyText,
  );
  renderScoredCounter();
  renderStoredCode();

  // Keep a failed-save draft up to date when the visitor changes answers before trying again.
  ["input", "change", "click"].forEach((type) => root.addEventListener(type, (e) => {
    const target = e.target as Element | null;
    if (!target || !target.closest) return;
    if (target.closest("#tad-recover, #recovery-box, #stored-code, #tad-version")) return;
    const edited = type === "click"
      ? Boolean(target.closest("[data-score], [data-rare], [data-road], [data-unsup]"))
      : Boolean(target.matches("#tad-country, #tad-region, textarea"));
    if (!edited) return;
    if (!draftsReady) editedBeforeRestore = true;
    else if (readVoteDraft(state.versionId)) persistDraft();
  }));

  cleanupVoteDrafts();
  const initialRecoveryCode = (window as Window & { tadRecoveryUrlCode?: string | null }).tadRecoveryUrlCode;
  const urlCode = initialRecoveryCode ?? new URLSearchParams(location.search).get("code");
  configReady.then(() => {
    state.versions.forEach((v) => {
      if (v.id === state.versionId) return;
      if (drafts.has(v.id) && editedBeforeRestore) return;
      const d = readVoteDraft(v.id);
      if (d) drafts.set(v.id, draftForMemory(d));
    });
    if (!editedBeforeRestore) {
      // Other versions keep their own drafts until the visitor selects that version.
      const d = readVoteDraft(state.versionId);
      if (d && d.version === state.versionId) {
        restoreDraft(d);
        $("#recovery-box").hidden = true;
        updateVersionLinks(state.versionId);
        renderStoredCode();
        saveDraft();
      }
    }
    draftsReady = true;
  });

  if (urlCode !== null && urlCode.trim()) {
    openRecover();
    $("#recover-code").value = urlCode.trim();
    configReady.catch(() => undefined).then(() => {
      if (linkedVersion && linkedVersion !== state.versionId) {
        showRecoverError(lang === "en"
          ? "This software version is not available. Please choose the software version for your code."
          : lang === "nl"
            ? "Deze softwareversie is niet beschikbaar. Kies de softwareversie die bij je code hoort."
            : "Diese Softwareversion ist nicht verfügbar. Bitte wähle die Softwareversion zu deinem Code.");
        return false;
      }
      return retrieve(urlCode, false, true);
    }).then((ok) => {
      if (ok) scrollToField("tad-recover");
    });
  }
}
