import { TAD_CRITERIA } from "./tad-criteria";

export { TAD_CRITERIA };
export const TAD_GROUPS = ["Standardsituationen", "Ausnahmesituationen", "Gesamtwertungen"];
export const TAD_UNSUPERVISED_LABEL = "READY FOR UNSUPERVISED?";
export const TAD_COMMENT_MAX = 500;
export const TAD_DEVICE_KEY = "tad.deviceId";
export const TAD_API = "https://tad-bewertung.apps.grok.bot";

export const TAD_COUNTRIES = [
  { id: "DE", label: "Deutschland" },
  { id: "CH", label: "Schweiz" },
];

export const TAD_REGIONS = {
  DE: [
    "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen",
    "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland",
    "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen",
  ],
  CH: [
    "Aargau", "Appenzell Ausserrhoden", "Appenzell Innerrhoden", "Basel-Landschaft", "Basel-Stadt", "Bern",
    "Freiburg", "Genf", "Glarus", "Graubünden", "Jura", "Luzern", "Neuenburg", "Nidwalden", "Obwalden",
    "Schaffhausen", "Schwyz", "Solothurn", "St. Gallen", "Tessin", "Thurgau", "Uri", "Waadt", "Wallis",
    "Zug", "Zürich",
  ],
};

export const TAD_ROADS = [
  { id: "stadt", label: "Stadt" },
  { id: "land", label: "Land" },
  { id: "autobahn", label: "Autobahn" },
];

export function apiOrigin() {
  const override = new URLSearchParams(location.search).get("api");
  if (override && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(override)) return override;
  return TAD_API;
}

export function getOrCreateDeviceId() {
  let existing = "";
  try {
    existing = window.localStorage.getItem(TAD_DEVICE_KEY)?.trim() ?? "";
  } catch {
    existing = "";
  }
  if (/^[A-Za-z0-9_-]{16,80}$/.test(existing)) return existing;
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  const id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  try {
    window.localStorage.setItem(TAD_DEVICE_KEY, id);
  } catch {
    /* storage blocked: the id lives only for this page view */
  }
  return id;
}

export function emptyRatings() {
  return Object.fromEntries(TAD_CRITERIA.map((item) => [item.id, { score: null, comment: "" }]));
}

export function versionLabel(version, country) {
  return country === "CH" ? version.labels.CH : version.labels.DE;
}

export const DEFAULT_VERSIONS = [{ id: "tad-14.3.13", labels: { DE: "TAD 14.3.13", CH: "TAD 14.3.13" } }];

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function fmt(n) {
  return Number(n).toFixed(1).replace(".", ",");
}
