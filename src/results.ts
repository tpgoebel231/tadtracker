import {
  DEFAULT_VERSIONS, TAD_CRITERIA, TAD_GROUPS, TAD_ROADS,
  apiOrigin, esc, fmt, versionLabel,
} from "./data";
import {
  applyConfigCatalog, countryById, findCountryForRegion, regionDisplayName, regionLabelFor, sortedCountries,
} from "./country-catalog";
import {
  ROAD_LABELS, UI, criterionText, getLang, groupLabel, usesDecimalComma,
} from "./i18n";
import { getReadinessVerdict } from "./readiness";
import { commentCountFor, parseCommentCounts } from "./comment-counts";
import { commentHtml, toggleComment } from "./comment-translation";
import { mountSummaries, provideSummaryConfig } from "./summaries";
import { initialVersion, rememberVersionInUrl, requestedVersion, updateVersionLinks, versionHint, versionsFromConfig } from "./versions";

const GENERAL_CRITERION_ID = "general";

async function apiGet(path, fallbackMsg) {
  const response = await fetch(apiOrigin() + path);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || fallbackMsg);
  return body;
}

function barClass(mean) {
  if (mean < 4) return "low";
  if (mean < 7) return "mid";
  return "high";
}

export function mountResults(root) {
  const lang = getLang();
  const t = UI[lang];
  const generalLabel = lang === "en" ? "General comments" : lang === "nl" ? "Algemene opmerkingen" : "Allgemeine Kommentare";
  const generalSubtitle = lang === "en"
    ? "General community comments on this version"
    : lang === "nl"
      ? "Algemene indrukken van bestuurders over deze versie"
      : "Allgemeine Kommentare der Community zu dieser Version";
  const en = lang === "en";
  const nl = lang === "nl";
  const txt = {
    jump: en ? "↓ To the ratings" : nl ? "↓ Naar de beoordelingen" : "↓ Zu den Bewertungen",
    ratings: en ? "Ratings" : nl ? "Beoordelingen" : "Bewertungen",
    summary: en ? "Summary" : nl ? "Samenvatting" : "Zusammenfassung",
    comments: en ? "Comments" : nl ? "Opmerkingen" : "Kommentare",
    navAria: en ? "On this page" : nl ? "Op deze pagina" : "Auf dieser Seite",
    filter: en || nl ? "Filters" : "Filter",
    road: en ? "Road type" : nl ? "Soort weg" : "Straßentyp",
    unsup: en ? "READY FOR UNSUPERVISED?" : nl ? "Klaar voor Unsupervised?" : "Bereit für Unsupervised?",
    scale: (en ? "How to read the scale: " : nl ? "Betekenis van de cijfers: " : "So ist die Skala zu lesen: ") + t.scaleNote1.replace(/^[^:]+:\s*/, ""),
    rate: en ? "Rate now" : nl ? "Nu beoordelen" : "Jetzt bewerten",
    rateHref: en ? "../rate/" : nl ? "../beoordelen/" : "../bewerten/",
    loading: en ? "Loading ratings..." : nl ? "Beoordelingen worden geladen..." : "Bewertungen werden geladen...",
  };
  const dec = (n: number) => usesDecimalComma(lang) ? fmt(n) : Number(n).toFixed(1);

  const state = { versions: DEFAULT_VERSIONS, version: DEFAULT_VERSIONS[0].id, country: "", region: "", road: "" };

  function setCommentCount(button, count) {
    if (!button || !button.isConnected) return;
    if (button.dataset.comments === GENERAL_CRITERION_ID) {
      button.textContent = generalLabel + " (" + count + ")";
    } else {
      button.textContent = t.commentsCount(count);
    }
  }

  /** One request for all comment counts. On failure the labels stay plain (count unknown), with no per-criterion requests. */
  async function fillCommentCounts(container, snap, isCurrent) {
    const params = new URLSearchParams({ op: "commentcounts", version: snap.version });
    if (snap.country) params.set("country", snap.country);
    if (snap.region) params.set("region", snap.region);
    if (snap.road) params.set("road", snap.road);
    let counts = null;
    try {
      counts = parseCommentCounts(await apiGet("/api/tad?" + params.toString(), t.loadError));
    } catch {
      counts = null;
    }
    if (!isCurrent() || !counts) return;
    container.querySelectorAll("[data-comments]").forEach((b) => {
      const n = commentCountFor(counts, b.dataset.comments);
      if (n !== null) setCommentCount(b, n);
    });
  }

  const skeletonCard = '<div class="card skeleton-card"><div class="skeleton-line skeleton-wide"></div><div class="skeleton-line"></div><div class="skeleton-line skeleton-wide"></div></div>';
  const resultsSkeleton = '<div class="skeleton-results-body" role="status"><span class="sr">' + esc(txt.loading) + '</span><div aria-hidden="true" class="skeleton-stack">' + skeletonCard + skeletonCard + skeletonCard + "</div></div>";
  const summarySkeleton = '<div class="skeleton-result-summaries" aria-hidden="true">' + skeletonCard + "</div>";
  const commentsSkeleton = '<div class="skeleton-comments" aria-hidden="true">' + skeletonCard + "</div>";

  root.innerHTML =
    '<div class="results-top">' +
    '<div class="results-version-pick"><label class="fld" for="f-version">' + esc(t.version) + '</label><select id="f-version" aria-describedby="f-version-hint"></select><p class="scale-note version-hint" id="f-version-hint" aria-live="polite"></p></div>' +
    '<p class="results-top-meta"><span id="top-count"></span><span id="top-readiness" class="top-readiness"></span></p>' +
    '<a class="btn p jump-btn" href="#bewertungen">' + esc(txt.jump) + "</a>" +
    "</div>" +
    '<nav class="section-nav" aria-label="' + esc(txt.navAria) + '"><ul>' +
    '<li><a href="#bewertungen">' + esc(txt.ratings) + "</a></li>" +
    '<li><a href="#zusammenfassung">' + esc(txt.summary) + "</a></li>" +
    '<li><a href="#kommentare">' + esc(txt.comments) + "</a></li>" +
    "</ul></nav>" +
    '<section class="ratings-section" id="bewertungen" aria-labelledby="ratings-heading">' +
    '<h2 class="section-heading" id="ratings-heading">' + esc(txt.ratings) + "</h2>" +
    '<p class="scale-note scale-legend" id="scale-legend">' + esc(txt.scale) + "</p>" +
    '<details class="card filter-panel" id="filter-panel">' +
    '<summary class="filter-summary"><span>' + esc(txt.filter) + '</span> <span class="filter-count" id="filter-count" hidden></span></summary>' +
    '<div class="filters">' +
    '<div><label class="fld" for="f-country">' + esc(t.country) + '</label><select id="f-country"><option value="">' + esc(t.all) + "</option></select></div>" +
    '<div><label class="fld" for="f-region" id="f-region-label">' + esc(regionLabelFor("", lang)) + '</label><select id="f-region"></select></div>' +
    '<div><label class="fld" for="f-road">' + esc(txt.road) + '</label><select id="f-road"><option value="">' + esc(t.all) + "</option>" +
    TAD_ROADS.map((r) => '<option value="' + r.id + '">' + esc(ROAD_LABELS[lang][r.id] || r.label) + "</option>").join("") + "</select></div>" +
    "</div></details>" +
    '<p class="msg-err" id="results-error" role="alert" hidden style="margin-top:16px"></p>' +
    '<div id="results-body" class="stack" aria-live="polite">' + resultsSkeleton + "</div>" +
    "</section>" +
    '<section class="summary-slot" id="zusammenfassung" aria-label="' + esc(txt.summary) + '">' + summarySkeleton + "</section>" +
    '<section class="comments-slot" id="kommentare" aria-label="' + esc(txt.comments) + '">' + commentsSkeleton + "</section>" +
    '<div class="page-cta"><a class="btn p" href="' + txt.rateHref + '">' + esc(txt.rate) + "</a></div>";

  const $ = (s) => root.querySelector(s);
  const vSel = $("#f-version"), cSel = $("#f-country"), rSel = $("#f-region"), roadSel = $("#f-road");

  function selectedVersion() {
    return state.versions.find((v) => v.id === state.version) ?? state.versions[0];
  }
  function renderVersions() {
    vSel.innerHTML = state.versions.map((v) => '<option value="' + esc(v.id) + '"' + (v.id === state.version ? " selected" : "") + ">" + esc(versionLabel(v, state.country)) + "</option>").join("");
    vSel.value = state.version;
    const hint = versionHint(selectedVersion(), lang);
    const hintEl = $("#f-version-hint");
    hintEl.textContent = hint;
    hintEl.hidden = !hint;
  }
  function renderCountries() {
    const countries = sortedCountries(lang);
    if (state.country && !countries.some((c) => c.id === state.country)) {
      state.country = "";
      state.region = "";
    }
    cSel.innerHTML = '<option value="">' + esc(t.all) + "</option>" +
      countries.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === state.country ? " selected" : "") + ">" + esc(c.name[lang]) + "</option>").join("");
  }
  function renderRegions() {
    const countries = sortedCountries(lang);
    $("#f-region-label").textContent = regionLabelFor(state.country, lang);
    const opt = (r) => '<option value="' + esc(r.id) + '"' + (r.id === state.region ? " selected" : "") + ">" + esc(r[lang]) + "</option>";
    if (state.country && countryById(state.country)) {
      const sorted = [...countryById(state.country).regions].sort((a, b) => a[lang].localeCompare(b[lang], lang));
      rSel.innerHTML = '<option value="">' + esc(t.all) + "</option>" + sorted.map(opt).join("");
    } else {
      rSel.innerHTML = '<option value="">' + esc(t.all) + "</option>" +
        countries.map((c) => {
          const sorted = [...c.regions].sort((a, b) => a[lang].localeCompare(b[lang], lang));
          return '<optgroup label="' + esc(c.name[lang]) + '">' + sorted.map(opt).join("") + "</optgroup>";
        }).join("");
    }
  }
  renderVersions();
  renderCountries();
  renderRegions();

  let token = 0;
  const summarySections = new Map<string, HTMLElement>();
  let summaryVersion = state.version;
  let summaryStarted = false;
  const requestedSummaries = new Set<string>();
  const pendingSummaries = new Set<string>();
  function showSummary(version: string) {
    summaryVersion = version;
    if (summaryStarted && !requestedSummaries.has(version)) {
      requestedSummaries.add(version);
      pendingSummaries.add(version);
      void mountSummaries((section) => {
        summarySections.set(version, section);
        pendingSummaries.delete(version);
        if (summaryVersion === version) placeSummaries();
      }, true, Promise.resolve(version)).finally(() => {
        if (!pendingSummaries.delete(version)) return;
        if (summaryVersion === version) $("#zusammenfassung").querySelector(".skeleton-result-summaries")?.remove();
      });
    }
    placeSummaries();
  }
  function placeSummaries() {
    const summarySection = summarySections.get(summaryVersion);
    document.getElementById("community-summaries")?.remove();
    const slot = $("#zusammenfassung");
    slot.querySelector(".skeleton-result-summaries")?.remove();
    if (summarySection) slot.appendChild(summarySection);
    else if (!summaryStarted || pendingSummaries.has(summaryVersion)) slot.innerHTML = summarySkeleton;
  }
  async function load() {
    const mine = ++token;
    if (summaryVersion !== state.version) showSummary(state.version);
    const err = $("#results-error");
    err.hidden = true;
    const params = new URLSearchParams({ op: "results", version: state.version });
    if (state.country) params.set("country", state.country);
    if (state.region) params.set("region", state.region);
    if (state.road) params.set("road", state.road);
    try {
      const data = await apiGet("/api/tad?" + params.toString(), t.loadError);
      if (mine !== token) return;
      render(data);
    } catch (e) {
      if (mine !== token) return;
      $("#results-body").innerHTML = "";
      $("#kommentare").innerHTML = "";
      $("#top-count").textContent = "";
      $("#top-readiness").textContent = "";
      placeSummaries();
      err.textContent = e instanceof TypeError ? t.loadError : (e.message || t.unavailable);
      err.hidden = false;
    }
  }

  function render(results) {
    const u = results.unsupervised || { ja: 0, nein: 0, total: 0, jaPercent: null, hidden: false };
    const verdict = getReadinessVerdict(u.jaPercent, Number(u.ja || 0), Number(u.total || 0), Boolean(u.hidden), lang);
    let html = "";
    $("#top-count").textContent = String(versionLabel(selectedVersion(), state.country)) + " · " + t.votesCount(results.voteCount);
    const readinessText = u.hidden
      ? t.tooFewVotes(u.total)
      : verdict.label + " · " + t.unsupLine(u.jaPercent, u.ja, u.total);
    $("#top-readiness").innerHTML = '<span class="readiness-badge tone-' + verdict.tone + '">' + esc(txt.unsup) + "</span> " + esc(readinessText);
    let commentsHtml = '<div class="card"><h2 style="font-size:21px">' + esc(generalLabel) + "</h2>" +
      '<p class="scale-note">' + esc(generalSubtitle) + "</p>" +
      '<button type="button" class="linkbtn" data-comments="' + GENERAL_CRITERION_ID + '">' + esc(generalLabel) + "</button></div>";
    $("#kommentare").innerHTML = commentsHtml;
    for (const group of TAD_GROUPS) {
      html += '<div class="group"><h3>' + esc(groupLabel(group, lang)) + '</h3><ul class="crit-list">' +
        TAD_CRITERIA.filter((c) => c.group === group).map((item) => {
          const stat = results.criteria.find((row) => row.id === item.id);
          let body;
          if (!stat || stat.average == null) {
            body = '<p class="stat">' + esc(t.tooFewVotes(stat?.count ?? 0)) + "</p>";
          } else {
            const sd = stat.stdev ?? 0;
            const left = Math.max(0, stat.average - sd);
            const right = Math.min(10, stat.average + sd);
            const cls = barClass(stat.average);
            body = '<div class="bar" aria-hidden="true"><div class="sd ' + cls + '" style="left:' + left * 10 + "%;width:" + Math.max(2, (right - left) * 10) + '%"></div>' +
              '<div class="dot ' + cls + '" style="left:' + stat.average * 10 + '%"></div></div>' +
              '<p class="stat"><b>' + dec(stat.average) + "</b> / 10 · SD " + dec(sd) + " · n = " + stat.count + "</p>";
          }
          return '<li class="crit"><p class="crit-text">' + esc(criterionText(item.id, item.text, lang)) + "</p>" + body +
            '<button type="button" class="linkbtn" data-comments="' + item.id + '">' + esc(t.comments) + "</button></li>";
        }).join("") + "</ul></div>";
    }
    $("#results-body").innerHTML = html;
    placeSummaries();
    const mine = token;
    fillCommentCounts(root, { ...state }, () => mine === token);
    updateFilterCount();
  }

  vSel.addEventListener("change", () => {
    if (!state.versions.some((v) => v.id === vSel.value)) return;
    state.version = vSel.value;
    renderVersions();
    rememberVersionInUrl(state.version);
    changeFilters();
  });
  cSel.addEventListener("change", () => { state.country = cSel.value; state.region = ""; renderRegions(); renderVersions(); changeFilters(); });
  rSel.addEventListener("change", () => {
    state.region = rSel.value;
    if (state.region) {
      const country = findCountryForRegion(state.region, state.country);
      if (country) { state.country = country; cSel.value = country; }
      renderRegions();
      renderVersions();
    }
    changeFilters();
  });
  roadSel.addEventListener("change", () => { state.road = roadSel.value; changeFilters(); });

  let filtersTouched = false;
  function changeFilters() {
    if (!configLoaded) {
      filtersTouched = true;
      ++token;
    }
    document.querySelectorAll<HTMLDialogElement>("dialog.cmt").forEach((d) => { d.close(); d.remove(); });
    $("#results-body").innerHTML = resultsSkeleton;
    if (configLoaded) load();
  }

  const filterPanel = $("#filter-panel") as HTMLDetailsElement;
  const desktopFilters = window.matchMedia("(min-width: 700px)");
  const syncFilterPanel = () => { if (desktopFilters.matches) filterPanel.open = true; };
  filterPanel.open = desktopFilters.matches;
  desktopFilters.addEventListener("change", syncFilterPanel);
  filterPanel.addEventListener("toggle", () => { if (desktopFilters.matches && !filterPanel.open) filterPanel.open = true; });
  function updateFilterCount() {
    const n = [state.country, state.region, state.road].filter(Boolean).length;
    const badge = $("#filter-count");
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-comments]");
    if (b) openComments(b.dataset.comments, b);
  });

  async function openComments(criterionId, opener) {
    const filters = { version: state.version, country: state.country, region: state.region, road: state.road };
    const isGeneral = criterionId === GENERAL_CRITERION_ID;
    const item = isGeneral ? null : TAD_CRITERIA.find((c) => c.id === criterionId);
    const critLabel = isGeneral ? generalSubtitle : (item ? criterionText(item.id, item.text, lang) : "");
    const dlgTitle = isGeneral ? generalLabel : t.comments;
    const dlg = document.createElement("dialog");
    dlg.className = "cmt";
    dlg.setAttribute("aria-labelledby", "tad-comments-title");
    dlg.innerHTML = '<div class="dlg-head"><h2 id="tad-comments-title">' + esc(dlgTitle) + '</h2><button type="button" class="chip" data-close>' + esc(t.close) + "</button></div>" +
      '<p class="scale-note">' + esc(critLabel + " · " + String(versionLabel(selectedVersion(), state.country))) + '</p><div data-list><p class="scale-note">' + esc(t.loadingComments) + "</p></div>";
    document.body.appendChild(dlg);
    dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => {
      const toggle = (e.target as HTMLElement).closest<HTMLElement>("[data-tr-toggle]");
      if (toggle) toggleComment(toggle);
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { dlg.remove(); opener.focus(); });
    dlg.showModal();
    try {
      const collected = [];
      let offset = 0;
      for (;;) {
        const params = new URLSearchParams({ op: "comments", version: filters.version, criterion: criterionId, offset: String(offset) });
        if (filters.country) params.set("country", filters.country);
        if (filters.region) params.set("region", filters.region);
        if (filters.road) params.set("road", filters.road);
        const page = await apiGet("/api/tad?" + params.toString(), t.loadError);
        collected.push(...page.items);
        if (page.nextOffset == null) break;
        offset = page.nextOffset;
      }
      setCommentCount(opener, collected.length);
      dlg.querySelector("[data-list]").innerHTML = collected.length === 0
        ? '<p class="scale-note">' + esc(t.noComments) + "</p>"
        : '<ul class="cmt-list">' + collected.map((c) => {
            const cCountry = c.country || state.country || findCountryForRegion(c.region) || "";
            const rName = cCountry ? regionDisplayName(cCountry, c.region, lang) : c.region;
            return '<li>' + commentHtml(c, lang) + '<p class="meta">' + esc(rName) + " · " + esc(ROAD_LABELS[lang][c.road] || c.road) + "</p></li>";
          }).join("") + "</ul>";
    } catch {
      // A failed request (for example the rate limit) is not "no comments".
      dlg.querySelector("[data-list]").innerHTML = '<p class="scale-note">' + esc(t.loadError) + "</p>";
    }
  }

  const linkedVersion = requestedVersion(location.search);
  let configLoaded = false;
  if (!linkedVersion) {
    load();
    startSummaries();
  }
  apiGet("/api/tad?op=config", t.loadError)
    .then((config) => {
      provideSummaryConfig(config);
      if (applyConfigCatalog(config)) {
        renderCountries();
        renderRegions();
      }
      state.versions = versionsFromConfig(config, DEFAULT_VERSIONS);
      const chosen = initialVersion(state.versions, config, linkedVersion);
      const changed = chosen && chosen.id !== state.version;
      if (chosen) state.version = chosen.id;
      renderVersions();
      updateVersionLinks(state.version);
      configLoaded = true;
      startSummaries();
      if (!linkedVersion && (changed || filtersTouched)) load();
      else if (linkedVersion) load();
    })
    .catch(() => {
      provideSummaryConfig(null);
      configLoaded = true;
      renderVersions();
      updateVersionLinks(state.version);
      startSummaries();
      if (linkedVersion || filtersTouched) load();
    });

  function startSummaries() {
    summaryStarted = true;
    showSummary(state.version);
  }
}
