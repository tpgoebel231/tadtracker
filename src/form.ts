import { trackEvent } from "./analytics";
import {
  DEFAULT_VERSIONS, TAD_COMMENT_MAX, TAD_CRITERIA, TAD_GROUPS, TAD_ROADS,
  TAD_UNSUPERVISED_LABEL, apiOrigin, emptyRatings, esc, getOrCreateDeviceId, versionLabel,
} from "./data";
import {
  applyConfigCatalog, countryById, regionLabelFor, sortedCountries,
} from "./country-catalog";
import {
  ROAD_LABELS, UI, criterionText, getLang, groupLabel,
} from "./i18n";

export function mountForm(root) {
  const lang = getLang();
  const t = UI[lang];
  const generalTitle = lang === "en" ? "General comment on this version" : "Allgemeiner Kommentar zu dieser Version";
  const generalNote = lang === "en"
    ? "Optional overall impression of this TAD version (plain text, max " + TAD_COMMENT_MAX + " characters)."
    : "Optionaler Gesamteindruck zu dieser TAD-Version (Klartext, höchstens " + TAD_COMMENT_MAX + " Zeichen).";

  const state = {
    versions: DEFAULT_VERSIONS,
    versionId: "tad-14.3.13",
    country: "",
    region: "",
    road: "",
    ratings: emptyRatings(),
    unsupervised: "",
    generalComment: "",
    missing: [],
    busy: false,
  };

  root.innerHTML =
    '<div class="stack">' +
    '<section class="card"><h2>' + esc(t.chooseVersion) + "</h2>" +
    '<label class="fld" for="tad-version">' + esc(t.tadVersion) + "</label>" +
    '<select id="tad-version"></select></section>' +
    '<section class="card"><h2>' + esc(t.whereDrive) + "</h2>" +
    '<label class="fld" for="tad-country">' + esc(t.country) + "</label>" +
    '<select id="tad-country"><option value="">' + esc(t.pleaseChoose) + "</option>" +
    "</select>" +
    '<label class="fld" for="tad-region" id="tad-region-label">' + esc(regionLabelFor("", lang)) + "</label>" +
    '<select id="tad-region" disabled><option value="">' + esc(t.pleaseChoose) + "</option></select>" +
    '<fieldset id="tad-road" tabindex="-1"><legend class="fld">' + esc(t.mostlyDrive) + '</legend><div class="seg-btns">' +
    TAD_ROADS.map((r) => '<button type="button" class="chip" data-road="' + r.id + '" aria-pressed="false">' + esc(ROAD_LABELS[lang][r.id] || r.label) + "</button>").join("") +
    "</div></fieldset></section>" +
    '<section class="stack" style="margin-top:0">' +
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
          '<label class="clabel" for="comment-' + item.id + '">' + esc(t.commentLabel(TAD_COMMENT_MAX)) + "</label>" +
          '<textarea id="comment-' + item.id + '" maxlength="' + TAD_COMMENT_MAX + '"></textarea></li>'
        );
      }).join("") +
      "</ul></div>",
    ).join("") +
    '<div class="card unsup" id="tad-unsupervised" tabindex="-1"><h3 id="unsup-title">' + TAD_UNSUPERVISED_LABEL + "</h3>" +
    '<p class="scale-note">' + esc(t.unsupNote) + "</p>" +
    '<div class="seg-btns" role="group" aria-labelledby="unsup-title">' +
    '<button type="button" class="chip" data-unsup="ja" aria-pressed="false">' + esc(t.yes) + "</button>" +
    '<button type="button" class="chip" data-unsup="nein" aria-pressed="false">' + esc(t.no) + "</button></div></div>" +
    '<div class="card"><h3>' + esc(generalTitle) + "</h3>" +
    '<label class="clabel" for="tad-general-comment">' + esc(generalNote) + "</label>" +
    '<textarea id="tad-general-comment" maxlength="' + TAD_COMMENT_MAX + '"></textarea></div>' +
    '<p class="msg-err" id="form-error" role="alert" hidden></p>' +
    '<p class="msg-ok" id="form-status" role="status" hidden></p>' +
    '<div><button type="button" class="btn p" id="form-submit">' + esc(t.submit) + "</button></div>" +
    "</section></div>";

  const $ = (sel) => root.querySelector(sel);
  const versionSel = $("#tad-version");
  const countrySel = $("#tad-country");
  const regionSel = $("#tad-region");
  const generalInput = $("#tad-general-comment");

  function renderVersions() {
    versionSel.innerHTML = state.versions
      .map((v) => '<option value="' + esc(v.id) + '"' + (v.id === state.versionId ? " selected" : "") + ">" + esc(versionLabel(v, state.country)) + "</option>")
      .join("");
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

  versionSel.addEventListener("change", () => { state.versionId = versionSel.value; });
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
  root.querySelectorAll("[data-crit]").forEach((li) => {
    const id = li.dataset.crit;
    li.querySelectorAll(".score").forEach((b) => b.addEventListener("click", () => {
      state.ratings[id].score = Number(b.dataset.score);
      renderCrit(id);
    }));
    li.querySelector("[data-rare]").addEventListener("click", () => {
      state.ratings[id].score = null;
      renderCrit(id);
    });
    li.querySelector("textarea").addEventListener("input", (e) => {
      state.ratings[id].comment = e.target.value.slice(0, TAD_COMMENT_MAX);
    });
  });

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

  $("#form-submit").addEventListener("click", async () => {
    showError("");
    showStatus("");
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
      showError(lang === "en"
        ? "Please fill in country, region, primary road type and the Yes/No question."
        : "Bitte Land, Region, überwiegend gefahrene Straßen und die Ja/Nein-Frage ausfüllen.");
      if (open[0]) scrollToField(open[0]);
      return;
    }
    const submit = $("#form-submit");
    state.busy = true;
    submit.disabled = true;
    try {
      const response = await fetch(apiOrigin() + "/api/tad", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          deviceId: getOrCreateDeviceId(),
          versionId: state.versionId,
          country: state.country,
          region: state.region,
          road: state.road,
          unsupervised: state.unsupervised,
          generalComment: state.generalComment,
          ratings: state.ratings,
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || t.saveError);
      const voteParams: Record<string, string> = { version: state.versionId, country: state.country };
      if (state.region) voteParams.region = state.region;
      trackEvent("tad_vote_submitted", voteParams);
      showStatus(body.updated ? t.savedUpdate : t.savedNew);
    } catch (err) {
      showError(err instanceof Error && !(err instanceof TypeError) ? err.message : t.saveError);
    } finally {
      state.busy = false;
      submit.disabled = false;
    }
  });

  fetch(apiOrigin() + "/api/tad?op=config")
    .then((r) => r.json())
    .then((config) => {
      if (applyConfigCatalog(config)) {
        renderCountries();
        renderRegions();
      }
      if (config.versions?.length) {
        state.versions = config.versions;
        if (!state.versions.some((v) => v.id === state.versionId)) state.versionId = state.versions[0].id;
        renderVersions();
      }
    })
    .catch(() => undefined);
}
