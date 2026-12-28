import {
  DEFAULT_VERSIONS, TAD_COUNTRIES, TAD_CRITERIA, TAD_GROUPS, TAD_REGIONS, TAD_ROADS, TAD_UNSUPERVISED_LABEL,
  apiOrigin, esc, versionLabel,
} from "./data";
import {
  COUNTRY_LABELS, REGION_TYPE_LABEL, ROAD_LABELS, UI, criterionText, getLang, groupLabel,
} from "./i18n";
import { getReadinessVerdict } from "./readiness";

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

async function countComments(criterionId, state, fallbackMsg) {
  let total = 0;
  let offset = 0;
  for (;;) {
    const params = new URLSearchParams({ op: "comments", version: state.version, criterion: criterionId, offset: String(offset) });
    if (state.country) params.set("country", state.country);
    if (state.region) params.set("region", state.region);
    if (state.road) params.set("road", state.road);
    const page = await apiGet("/api/tad?" + params.toString(), fallbackMsg);
    total += Array.isArray(page.items) ? page.items.length : 0;
    if (page.nextOffset == null) return total;
    offset = page.nextOffset;
  }
}

export function mountResults(root) {
  const lang = getLang();
  const t = UI[lang];
  const state = { versions: DEFAULT_VERSIONS, version: "tad-14.3.13", country: "", region: "", road: "" };

  function setCommentCount(button, count) {
    if (button && button.isConnected) button.textContent = t.commentsCount(count);
  }

  async function fillCommentCounts(container, snap, isCurrent) {
    const buttons = Array.from(container.querySelectorAll("[data-comments]"));
    let next = 0;
    const worker = async () => {
      while (next < buttons.length) {
        const b = buttons[next++];
        try {
          const n = await countComments(b.dataset.comments, snap, t.loadError);
          if (isCurrent()) setCommentCount(b, n);
        } catch {
          // Count unavailable: keep the plain label.
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  }

  root.innerHTML =
    '<div class="card filters">' +
    '<div><label class="fld" for="f-version" style="margin-top:0">' + esc(t.version) + '</label><select id="f-version"></select></div>' +
    '<div><label class="fld" for="f-country">' + esc(t.country) + '</label><select id="f-country"><option value="">' + esc(t.all) + "</option>" +
    TAD_COUNTRIES.map((c) => '<option value="' + c.id + '">' + esc(COUNTRY_LABELS[lang][c.id] || c.label) + "</option>").join("") + "</select></div>" +
    '<div><label class="fld" for="f-region" id="f-region-label">' + esc(REGION_TYPE_LABEL[lang].all) + '</label><select id="f-region"></select></div>' +
    '<div><label class="fld" for="f-road">' + esc(t.mostlyDrive) + '</label><select id="f-road"><option value="">' + esc(t.all) + "</option>" +
    TAD_ROADS.map((r) => '<option value="' + r.id + '">' + esc(ROAD_LABELS[lang][r.id] || r.label) + "</option>").join("") + "</select></div>" +
    "</div>" +
    '<p class="msg-err" id="results-error" role="alert" hidden style="margin-top:16px"></p>' +
    '<div id="results-body" class="stack" aria-live="polite"></div>';

  const $ = (s) => root.querySelector(s);
  const vSel = $("#f-version"), cSel = $("#f-country"), rSel = $("#f-region"), roadSel = $("#f-road");

  function renderVersions() {
    vSel.innerHTML = state.versions.map((v) => '<option value="' + esc(v.id) + '"' + (v.id === state.version ? " selected" : "") + ">" + esc(versionLabel(v, state.country)) + "</option>").join("");
  }
  function renderRegions() {
    $("#f-region-label").textContent = state.country === "DE"
      ? REGION_TYPE_LABEL[lang].DE
      : state.country === "CH"
        ? REGION_TYPE_LABEL[lang].CH
        : REGION_TYPE_LABEL[lang].all;
    const opt = (r) => '<option value="' + esc(r) + '"' + (r === state.region ? " selected" : "") + ">" + esc(r) + "</option>";
    rSel.innerHTML = '<option value="">' + esc(t.all) + "</option>" + (state.country
      ? TAD_REGIONS[state.country].map(opt).join("")
      : '<optgroup label="' + esc(COUNTRY_LABELS[lang].DE) + '">' + TAD_REGIONS.DE.map(opt).join("") +
        '</optgroup><optgroup label="' + esc(COUNTRY_LABELS[lang].CH) + '">' + TAD_REGIONS.CH.map(opt).join("") + "</optgroup>");
  }
  renderVersions();
  renderRegions();

  let token = 0;
  async function load() {
    const mine = ++token;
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
      err.textContent = e instanceof TypeError ? t.loadError : (e.message || t.unavailable);
      err.hidden = false;
    }
  }

  function render(results) {
    const u = results.unsupervised || { ja: 0, nein: 0, total: 0, jaPercent: null, hidden: false };
    const verdict = getReadinessVerdict(u.jaPercent, Number(u.ja || 0), Number(u.total || 0), Boolean(u.hidden), lang);
    let html = '<p class="count">' + esc(t.votesCount(results.voteCount)) + "</p>";
    html += '<div class="card"><h2 style="font-size:21px">' + TAD_UNSUPERVISED_LABEL + "</h2>" +
      (u.hidden
        ? '<p class="stat">' + esc(t.tooFewVotes(u.total)) + "</p>"
        : '<div class="unsup-inline"><span class="readiness-badge tone-' + verdict.tone + '">' + esc(verdict.label) + '</span><p class="stat">' + esc(t.unsupLine(u.jaPercent, u.ja, u.total)) + "</p></div>") +
      "</div>";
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
              '<p class="stat"><b>' + stat.average.toFixed(1) + "</b> / 10 · SD " + sd.toFixed(1) + " · n = " + stat.count + "</p>";
          }
          return '<li class="crit"><p class="crit-text">' + esc(criterionText(item.id, item.text, lang)) + "</p>" + body +
            '<button type="button" class="linkbtn" data-comments="' + item.id + '">' + esc(t.comments) + "</button></li>";
        }).join("") + "</ul></div>";
    }
    $("#results-body").innerHTML = html;
    const mine = token;
    fillCommentCounts($("#results-body"), { ...state }, () => mine === token);
  }

  vSel.addEventListener("change", () => { state.version = vSel.value; load(); });
  cSel.addEventListener("change", () => { state.country = cSel.value; state.region = ""; renderRegions(); renderVersions(); load(); });
  rSel.addEventListener("change", () => {
    state.region = rSel.value;
    if (state.region) {
      const country = Object.keys(TAD_REGIONS).find((id) => TAD_REGIONS[id].includes(state.region));
      if (country) { state.country = country; cSel.value = country; }
      renderRegions();
      renderVersions();
    }
    load();
  });
  roadSel.addEventListener("change", () => { state.road = roadSel.value; load(); });

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-comments]");
    if (b) openComments(b.dataset.comments, b);
  });

  async function openComments(criterionId, opener) {
    const item = TAD_CRITERIA.find((c) => c.id === criterionId);
    const critLabel = item ? criterionText(item.id, item.text, lang) : "";
    const dlg = document.createElement("dialog");
    dlg.className = "cmt";
    dlg.setAttribute("aria-labelledby", "tad-comments-title");
    dlg.innerHTML = '<div class="dlg-head"><h2 id="tad-comments-title">' + esc(t.comments) + '</h2><button type="button" class="chip" data-close>' + esc(t.close) + "</button></div>" +
      '<p class="scale-note">' + esc(critLabel) + '</p><div data-list><p class="scale-note">' + esc(t.loadingComments) + "</p></div>";
    document.body.appendChild(dlg);
    dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { dlg.remove(); opener.focus(); });
    dlg.showModal();
    try {
      const collected = [];
      let offset = 0;
      for (;;) {
        const params = new URLSearchParams({ op: "comments", version: state.version, criterion: criterionId, offset: String(offset) });
        if (state.country) params.set("country", state.country);
        if (state.region) params.set("region", state.region);
        if (state.road) params.set("road", state.road);
        const page = await apiGet("/api/tad?" + params.toString(), t.loadError);
        collected.push(...page.items);
        if (page.nextOffset == null) break;
        offset = page.nextOffset;
      }
      setCommentCount(opener, collected.length);
      dlg.querySelector("[data-list]").innerHTML = collected.length === 0
        ? '<p class="scale-note">' + esc(t.noComments) + "</p>"
        : '<ul class="cmt-list">' + collected.map((c) => '<li><p>' + esc(c.comment) + '</p><p class="meta">' + esc(c.region) + " · " + esc(ROAD_LABELS[lang][c.road] || c.road) + "</p></li>").join("") + "</ul>";
    } catch {
      dlg.querySelector("[data-list]").innerHTML = '<p class="scale-note">' + esc(t.noComments) + "</p>";
    }
  }

  apiGet("/api/tad?op=config", t.loadError)
    .then((config) => {
      if (config.versions?.length) {
        state.versions = config.versions;
        if (!state.versions.some((v) => v.id === state.version)) state.version = state.versions[0].id;
        renderVersions();
      }
    })
    .catch(() => undefined);

  load();
}
