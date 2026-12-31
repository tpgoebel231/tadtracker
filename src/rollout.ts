import "./style.css";
import { mountLayout } from "./layout";
import { esc } from "./data";
import { getLang } from "./i18n";
import { EUROPE_MAP_PATHS, EUROPE_MAP_VIEWBOX } from "./europe-map-svg";
import {
  EU_TCMV_SOURCE, EUROPE_COUNTRY_NAMES, ROLLOUT_AS_OF, ROLLOUT_COUNTRIES,
} from "./rollout-data";

mountLayout("rollout");

const root = document.getElementById("rollout-root");
if (root) {
  const lang = getLang();
  const approvedByIso = new Map(ROLLOUT_COUNTRIES.map((c) => [c.iso2, c]));
  const euApprovedCount = ROLLOUT_COUNTRIES.filter((c) => c.euMember).length;

  const txt = lang === "en"
    ? {
        statTotal: "European countries approved",
        statEu: "EU Member States (+ Switzerland)",
        statAsOf: "Data as of",
        mapTitle: "Tesla Assisted Driving (TAD) approvals across Europe",
        mapHint: "Hover or tap a country on the map for details.",
        legendApproved: "TAD approved",
        legendOther: "Not yet approved",
        defaultInfo: ROLLOUT_COUNTRIES.length + " European countries have approved TAD nationally. Select a country to see details.",
        notApproved: "Not yet nationally approved for TAD",
        approvedOn: "Approved on",
        tableHeading: "Approved countries and dates",
        colCountry: "Country",
        colDate: "Approval date",
        colAuthority: "Authority / basis",
        colSource: "Source",
        euTitle: "EU-wide type approval status",
        euBody:
          "On " + EU_TCMV_SOURCE.dateEn +
          ", EU Member States voted in favour of EU-wide type approval for Tesla Assisted Driving (TAD) in the Technical Committee Motor Vehicles (TCMV). Formal adoption by the European Commission, publication in the Official Journal of the EU, and the subsequent RDW amendment are still pending. Until that takes effect, approvals apply nationally in the countries listed above.",
        l2Title: "Driver assistance (Level 2), not a robotaxi",
        l2Body:
          "Tesla Assisted Driving (TAD) is an SAE Level 2 driver-assistance system. The driver remains legally responsible at all times, must continuously monitor traffic, and must be ready to take over immediately. It is not an autonomous vehicle or robotaxi.",
      }
    : lang === "nl"
    ? {
        statTotal: "Europese landen waar TAD is goedgekeurd",
        statEu: "EU-lidstaten (+ Zwitserland)",
        statAsOf: "Laatst bijgewerkt",
        mapTitle: "Goedkeuringen voor Tesla Assisted Driving (TAD) in Europa",
        mapHint: "Ga met je muis over een land of tik erop voor meer informatie.",
        legendApproved: "TAD goedgekeurd",
        legendOther: "Nog niet goedgekeurd",
        defaultInfo: "In " + ROLLOUT_COUNTRIES.length + " Europese landen is TAD landelijk goedgekeurd. Kies een land op de kaart voor meer informatie.",
        notApproved: "TAD is hier nog niet landelijk goedgekeurd",
        approvedOn: "Goedgekeurd op",
        tableHeading: "Landen en data van goedkeuring",
        colCountry: "Land",
        colDate: "Datum van goedkeuring",
        colAuthority: "Instantie / grondslag",
        colSource: "Bron",
        euTitle: "Stand van zaken: typegoedkeuring voor de hele EU",
        euBody:
          "Op " + EU_TCMV_SOURCE.dateNl +
          " hebben de EU-lidstaten in het Technisch Comité Motorvoertuigen (TCMV) vóór een EU-brede typegoedkeuring van Tesla Assisted Driving (TAD) gestemd. De Europese Commissie moet het besluit nog formeel vaststellen en publiceren in het Publicatieblad van de EU, waarna de RDW de goedkeuring nog moet aanpassen. Tot die tijd gelden de landelijke goedkeuringen in de hierboven genoemde landen.",
        l2Title: "Rijhulpsysteem (Level 2), geen robotaxi",
        l2Body:
          "Tesla Assisted Driving (TAD) is een rijhulpsysteem van SAE Level 2. De bestuurder blijft te allen tijde wettelijk verantwoordelijk, moet het verkeer voortdurend in de gaten houden en moet direct kunnen ingrijpen. Het gaat niet om een autonome auto of een robotaxi.",
      }
    : {
        statTotal: "Europäische Länder mit Genehmigung",
        statEu: "EU-Mitgliedstaaten (+ Schweiz)",
        statAsOf: "Stand der Daten",
        mapTitle: "Genehmigungen für Tesla Assisted Driving (TAD) in Europa",
        mapHint: "Fahre über ein Land oder tippe es an, um Details zu sehen.",
        legendApproved: "TAD genehmigt",
        legendOther: "Noch nicht genehmigt",
        defaultInfo: ROLLOUT_COUNTRIES.length + " europäische Länder haben TAD national genehmigt. Wähle ein Land auf der Karte für Details.",
        notApproved: "Noch keine nationale TAD-Genehmigung",
        approvedOn: "Genehmigt am",
        tableHeading: "Genehmigte Länder und Daten",
        colCountry: "Land",
        colDate: "Genehmigungsdatum",
        colAuthority: "Behörde / Grundlage",
        colSource: "Quelle",
        euTitle: "Stand der EU-weiten Typgenehmigung",
        euBody:
          "Am " + EU_TCMV_SOURCE.dateDe +
          " haben die EU-Mitgliedstaaten im Technischen Ausschuss für Kraftfahrzeuge (TCMV) für eine EU-weite Typgenehmigung von Tesla Assisted Driving (TAD) gestimmt. Die formelle Annahme durch die Europäische Kommission, die Veröffentlichung im Amtsblatt der EU und die anschließende Anpassung durch die RDW stehen noch aus. Bis dahin gelten die nationalen Genehmigungen der oben aufgeführten Länder.",
        l2Title: "Fahrerassistenz (Level 2), kein Robotaxi",
        l2Body:
          "Tesla Assisted Driving (TAD) ist ein Fahrerassistenzsystem nach SAE Level 2. Die Person am Steuer bleibt jederzeit rechtlich verantwortlich, muss den Verkehr dauerhaft überwachen und sofort eingreifen können. Es handelt sich nicht um autonomes Fahren oder ein Robotaxi.",
      };

  const svgPaths = EUROPE_MAP_PATHS.map((p) => {
    const info = approvedByIso.get(p.iso2);
    const label = info
      ? info.name[lang]
      : (EUROPE_COUNTRY_NAMES[p.iso2]?.[lang] || p.iso2);
    const cls = !p.isEurope
      ? "map-bg"
      : p.isApproved
        ? "map-country approved"
        : "map-country";
    const attrs = p.isEurope
      ? ' data-iso="' + p.iso2 + '" tabindex="' + (p.isApproved ? "0" : "-1") + '" role="img" aria-label="' + esc(label + (info ? " (" + info.dateLabel[lang] + ")" : "")) + '"'
      : ' aria-hidden="true"';
    const title = p.isEurope
      ? "<title>" + esc(info ? label + ": " + info.dateLabel[lang] : label) + "</title>"
      : "";
    return '<path class="' + cls + '" d="' + p.d + '"' + attrs + ">" + title + "</path>";
  }).join("");

  const rows = ROLLOUT_COUNTRIES.map((c) => {
    const noteHtml = c.note ? '<span class="rollout-note">' + esc(c.note[lang]) + "</span>" : "";
    return (
      "<tr>" +
      '<td><strong>' + esc(c.name[lang]) + "</strong>" + (c.euMember ? "" : ' <span class="tag-noneu">' + (lang === "nl" ? "buiten de EU" : "Non-EU") + '</span>') + "</td>" +
      '<td><time datetime="' + c.approvalDate + '">' + esc(c.dateLabel[lang]) + "</time></td>" +
      "<td>" + esc(c.authority[lang]) + noteHtml + "</td>" +
      '<td><a class="src-link" href="' + esc(c.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(c.sourceLabel) + " ↗</a></td>" +
      "</tr>"
    );
  }).join("");

  root.innerHTML =
    '<div class="rollout-stats">' +
    '<div class="card stat-tile"><span class="stat-num">' + ROLLOUT_COUNTRIES.length + '</span><span class="stat-lbl">' + esc(txt.statTotal) + "</span></div>" +
    '<div class="card stat-tile"><span class="stat-num">' + euApprovedCount + ' / 27</span><span class="stat-lbl">' + esc(txt.statEu) + "</span></div>" +
    '<div class="card stat-tile"><span class="stat-num stat-date">' + esc(ROLLOUT_AS_OF[lang]) + '</span><span class="stat-lbl">' + esc(txt.statAsOf) + "</span></div>" +
    "</div>" +
    '<section class="card map-card">' +
    '<div class="map-head"><h2>' + esc(txt.mapTitle) + '</h2><p class="scale-note">' + esc(txt.mapHint) + "</p></div>" +
    '<div class="map-wrap">' +
    '<svg class="europe-svg" viewBox="' + EUROPE_MAP_VIEWBOX + '" role="img" aria-label="' + esc(txt.mapTitle) + '">' +
    '<rect class="map-sea" x="0" y="0" width="900" height="680" rx="18"/>' +
    svgPaths +
    "</svg>" +
    "</div>" +
    '<div class="map-foot">' +
    '<div class="map-legend">' +
    '<span class="leg-item"><span class="leg-swatch approved"></span>' + esc(txt.legendApproved) + "</span>" +
    '<span class="leg-item"><span class="leg-swatch other"></span>' + esc(txt.legendOther) + "</span>" +
    "</div>" +
    '<p class="map-info" id="map-info" aria-live="polite">' + esc(txt.defaultInfo) + "</p>" +
    "</div>" +
    "</section>" +
    '<section class="card">' +
    "<h2>" + esc(txt.tableHeading) + "</h2>" +
    '<div class="table-scroll"><table class="rollout-table"><thead><tr>' +
    "<th>" + esc(txt.colCountry) + "</th>" +
    "<th>" + esc(txt.colDate) + "</th>" +
    "<th>" + esc(txt.colAuthority) + "</th>" +
    "<th>" + esc(txt.colSource) + "</th>" +
    "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
    "</section>" +
    '<section class="card prose">' +
    "<h2>" + esc(txt.euTitle) + "</h2>" +
    "<p>" + esc(txt.euBody) + ' (<a href="' + esc(EU_TCMV_SOURCE.url) + '" target="_blank" rel="noopener noreferrer">' + esc(EU_TCMV_SOURCE.label) + " ↗</a>)</p>" +
    "<h2>" + esc(txt.l2Title) + "</h2>" +
    "<p>" + esc(txt.l2Body) + "</p>" +
    "</section>";

  const infoEl = root.querySelector<HTMLElement>("#map-info")!;
  function showIso(iso: string | null) {
    if (!iso) {
      infoEl.textContent = txt.defaultInfo;
      return;
    }
    const c = approvedByIso.get(iso);
    if (c) {
      infoEl.textContent = c.name[lang] + ": " + txt.approvedOn + " " + c.dateLabel[lang] + " (" + c.sourceLabel + ")";
    } else {
      const name = EUROPE_COUNTRY_NAMES[iso]?.[lang] || iso;
      infoEl.textContent = name + ": " + txt.notApproved;
    }
  }

  root.querySelectorAll<SVGPathElement>(".map-country[data-iso]").forEach((el) => {
    const iso = el.dataset.iso || null;
    el.addEventListener("mouseenter", () => showIso(iso));
    el.addEventListener("focus", () => showIso(iso));
    el.addEventListener("click", () => showIso(iso));
  });
}
