import type { Lang } from "./i18n";

/**
 * Dutch display names for countries and regions.
 * Used only on Dutch pages; de/en names stay in countries-data.ts, europe-names.ts and rollout-data.ts.
 * Regions without a Dutch entry fall back to the English name (usually the local name).
 */

export const NL_COUNTRY_NAMES: Record<string, string> = {
  AD: "Andorra", AL: "Albanië", AT: "Oostenrijk", BA: "Bosnië en Herzegovina", BE: "België",
  BG: "Bulgarije", BY: "Belarus", CH: "Zwitserland", CY: "Cyprus", CZ: "Tsjechië",
  DE: "Duitsland", DK: "Denemarken", EE: "Estland", ES: "Spanje", FI: "Finland",
  FR: "Frankrijk", GB: "Verenigd Koninkrijk", GR: "Griekenland", HR: "Kroatië", HU: "Hongarije",
  IE: "Ierland", IS: "IJsland", IT: "Italië", LI: "Liechtenstein", LT: "Litouwen",
  LU: "Luxemburg", LV: "Letland", MC: "Monaco", MD: "Moldavië", ME: "Montenegro",
  MK: "Noord-Macedonië", MT: "Malta", NL: "Nederland", NO: "Noorwegen", PL: "Polen",
  PT: "Portugal", RO: "Roemenië", RS: "Servië", RU: "Rusland", SE: "Zweden",
  SI: "Slovenië", SK: "Slowakije", SM: "San Marino", TR: "Turkije", UA: "Oekraïne",
  VA: "Vaticaanstad", XK: "Kosovo", FO: "Faeröer",
};

/** Rollout map name that differs from the plain country name. */
export const NL_ROLLOUT_COUNTRY_NAMES: Record<string, string> = {
  RU: "Rusland (Europees deel)",
};

export const NL_REGION_LABELS: Record<string, string> = {
  BE: "Provincie / gewest",
  CH: "Kanton",
  CZ: "Regio",
  DE: "Deelstaat",
  DK: "Regio",
  EE: "Provincie",
  FI: "Landschap",
  HR: "Provincie",
  IT: "Regio",
  LT: "District",
  LV: "Regio",
  NL: "Provincie",
  SE: "Provincie (län)",
  SI: "Statistische regio",
  SK: "Regio",
};

export const NL_REGION_NAMES: Record<string, Record<string, string>> = {
  BE: {
    "Antwerp": "Antwerpen",
    "Brussels-Capital Region": "Brussels Hoofdstedelijk Gewest",
    "East Flanders": "Oost-Vlaanderen",
    "Flemish Brabant": "Vlaams-Brabant",
    "Hainaut": "Henegouwen",
    "Liège": "Luik",
    "Limburg": "Limburg",
    "Luxembourg": "Luxemburg",
    "Namur": "Namen",
    "Walloon Brabant": "Waals-Brabant",
    "West Flanders": "West-Vlaanderen",
  },
  CH: {
    "Freiburg": "Fribourg",
    "Genf": "Genève",
    "Luzern": "Luzern",
    "Neuenburg": "Neuchâtel",
    "Tessin": "Ticino",
    "Waadt": "Vaud",
    "Wallis": "Wallis",
    "Zürich": "Zürich",
  },
  CZ: {
    "Central Bohemian": "Midden-Bohemen",
    "Moravian-Silesian": "Moravië-Silezië",
    "Prague": "Praag",
    "South Bohemian": "Zuid-Bohemen",
    "South Moravian": "Zuid-Moravië",
  },
  DE: {
    "Berlin": "Berlijn",
    "Hessen": "Hessen",
    "Mecklenburg-Vorpommern": "Mecklenburg-Voor-Pommeren",
    "Bayern": "Beieren",
    "Niedersachsen": "Nedersaksen",
    "Nordrhein-Westfalen": "Noordrijn-Westfalen",
    "Rheinland-Pfalz": "Rijnland-Palts",
    "Sachsen": "Saksen",
    "Sachsen-Anhalt": "Saksen-Anhalt",
    "Thüringen": "Thüringen",
  },
  DK: {
    "Capital Region of Denmark": "Regio Hoofdstad",
    "Central Denmark": "Midden-Jutland",
    "North Denmark": "Noord-Jutland",
    "Southern Denmark": "Zuid-Denemarken",
    "Zealand": "Seeland",
  },
  FI: {
    "Central Finland": "Midden-Finland",
    "Central Ostrobothnia": "Midden-Ostrobothnië",
    "Lapland": "Lapland",
    "North Karelia": "Noord-Karelië",
    "North Ostrobothnia": "Noord-Ostrobothnië",
    "North Savo": "Noord-Savo",
    "Ostrobothnia": "Ostrobothnië",
    "South Karelia": "Zuid-Karelië",
    "South Ostrobothnia": "Zuid-Ostrobothnië",
    "South Savo": "Zuid-Savo",
    "Southwest Finland": "Zuidwest-Finland",
  },
  HR: {
    "City of Zagreb": "Zagreb (stad)",
    "Istria": "Istrië",
    "Požega-Slavonia": "Požega-Slavonië",
    "Split-Dalmatia": "Split-Dalmatië",
    "Zagreb County": "Zagreb (provincie)",
  },
  IT: {
    "Abruzzo": "Abruzzen",
    "Aosta Valley": "Valle d'Aosta",
    "Apulia": "Apulië",
    "Calabria": "Calabrië",
    "Campania": "Campanië",
    "Friuli-Venezia Giulia": "Friuli-Venezia Giulia",
    "Lazio": "Lazio",
    "Liguria": "Ligurië",
    "Lombardy": "Lombardije",
    "Marche": "Marche",
    "Piedmont": "Piëmont",
    "Sardinia": "Sardinië",
    "Sicily": "Sicilië",
    "Trentino-South Tyrol": "Trentino-Zuid-Tirol",
    "Tuscany": "Toscane",
    "Umbria": "Umbrië",
    "Veneto": "Veneto",
  },
  LV: {
    "Kurzeme": "Koerland",
    "Latgale": "Letgallen",
    "Vidzeme": "Vidzeme",
  },
  NL: {
    "North Brabant": "Noord-Brabant",
    "North Holland": "Noord-Holland",
    "South Holland": "Zuid-Holland",
  },
  SI: {
    "Central Sava": "Zasavska",
    "Central Slovenia": "Osrednjeslovenska",
    "Coastal-Karst": "Obalno-kraška",
    "Drava": "Podravska",
    "Gorizia": "Goriška",
    "Carinthia": "Koroška",
    "Littoral-Inner Carniola": "Primorsko-notranjska",
    "Lower Sava": "Posavska",
    "Mura": "Pomurska",
    "Savinja": "Savinjska",
    "Southeast Slovenia": "Jugovzhodna Slovenija",
    "Upper Carniola": "Gorenjska",
  },
};

export function nlCountryName(id: string): string | undefined {
  return NL_COUNTRY_NAMES[id];
}

export function nlRegionName(countryId: string, regionId: string): string | undefined {
  return NL_REGION_NAMES[countryId]?.[regionId];
}

export function nlRegionLabel(countryId: string): string | undefined {
  return NL_REGION_LABELS[countryId];
}

export type { Lang };
