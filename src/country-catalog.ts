import type { Lang } from "./i18n";
import { APPROVED_COUNTRIES, COUNTRY_BY_ID } from "./countries-data";
import { EUROPE_COUNTRY_NAME, EUROPE_REGION_NAMES } from "./europe-names";
import { nlCountryName, nlRegionLabel, nlRegionName } from "./nl-names";

/**
 * Country and region list for the rating and results pages.
 *
 * The list itself comes from the backend (GET /api/tad?op=config): "countries" is the list of
 * approved countries and "regions" maps each country id to its region ids. When the backend
 * approves a new country, it shows up here without a frontend change.
 *
 * Display names, in order of preference:
 *   1. a localized name in the config, if the backend ever sends one,
 *   2. the local name tables (countries-data.ts, then europe-names.ts for the other European countries),
 *   3. the backend's German "label" on German pages,
 *   4. the id.
 * Region ids are kept exactly as the backend sends them, because they are what the POST must contain.
 *
 * If the config cannot be loaded or has no usable country list, the hardcoded
 * APPROVED_COUNTRIES list from countries-data.ts is used instead.
 */

export interface CatalogRegion {
  id: string;
  de: string;
  en: string;
  nl: string;
}

export interface CatalogCountry {
  id: string;
  name: { de: string; en: string; nl: string };
  regions: CatalogRegion[];
}

type Rec = Record<string, unknown>;

function isRec(v: unknown): v is Rec {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function pair(v: unknown): Partial<Record<Lang, string>> {
  if (!isRec(v)) return {};
  const out: Partial<Record<Lang, string>> = {};
  const de = str(v.de);
  const en = str(v.en);
  const nl = str(v.nl);
  if (de) out.de = de;
  if (en) out.en = en;
  if (nl) out.nl = nl;
  return out;
}

/** Localized names that a config entry may carry, in several plausible shapes. */
function configNames(entry: unknown): Partial<Record<Lang, string>> {
  if (!isRec(entry)) return {};
  const out: Partial<Record<Lang, string>> = { ...pair(entry.names), ...pair(entry.labels), ...pair(entry.name) };
  const de = str(entry.de);
  const en = str(entry.en);
  const nl = str(entry.nl);
  if (de) out.de = de;
  if (en) out.en = en;
  if (nl) out.nl = nl;
  if (isRec(entry.name)) return out;
  return out;
}

function localCountryName(id: string, lang: Lang): string | undefined {
  if (lang === "nl") return nlCountryName(id) ?? COUNTRY_BY_ID[id]?.name.en ?? EUROPE_COUNTRY_NAME[id]?.en;
  return COUNTRY_BY_ID[id]?.name[lang] ?? EUROPE_COUNTRY_NAME[id]?.[lang];
}

function localRegionName(countryId: string, regionId: string, lang: Lang): string | undefined {
  const r = COUNTRY_BY_ID[countryId]?.regions.find((x) => x.id === regionId);
  if (lang === "nl") return nlRegionName(countryId, regionId) ?? (r ? r.en : EUROPE_REGION_NAMES[countryId]?.[regionId]?.en);
  return r ? r[lang] : EUROPE_REGION_NAMES[countryId]?.[regionId]?.[lang];
}

function fallbackCatalog(): CatalogCountry[] {
  return APPROVED_COUNTRIES.map((c) => ({
    id: c.id,
    name: { de: c.name.de, en: c.name.en, nl: nlCountryName(c.id) ?? c.name.en },
    regions: c.regions.map((r) => ({ id: r.id, de: r.de, en: r.en, nl: nlRegionName(c.id, r.id) ?? r.en })),
  }));
}

let catalog: CatalogCountry[] = fallbackCatalog();
let fromBackend = false;

export function catalogFromBackend(): boolean {
  return fromBackend;
}

export function getCatalog(): CatalogCountry[] {
  return catalog;
}

/** Region entry from config: either a plain id string or an object with an id and optional names. */
function readRegion(entry: unknown): { id: string; names: Partial<Record<Lang, string>> } | null {
  const plain = str(entry);
  if (plain) return { id: plain, names: {} };
  if (isRec(entry)) {
    const id = str(entry.id);
    if (id) return { id, names: configNames(entry) };
  }
  return null;
}

/**
 * Builds the catalog from an op=config response. Handles the current shape
 * (countries: [{id, label}], regions: {CC: [regionId]}), the PR #157 shape
 * (countries also carry approvedOn, plus allCountries with name.de/name.en),
 * and possible future shapes with localized names or region objects.
 * Returns null when the response has no usable country list.
 */
export function parseConfigCatalog(config: unknown): CatalogCountry[] | null {
  if (!isRec(config)) return null;

  const allById = new Map<string, Rec>();
  if (Array.isArray(config.allCountries)) {
    for (const c of config.allCountries) {
      if (isRec(c) && str(c.id)) allById.set(str(c.id)!, c);
    }
  }

  let list: unknown[] | null = null;
  if (Array.isArray(config.countries) && config.countries.length) {
    list = config.countries;
  } else if (isRec(config.countries) && Object.keys(config.countries).length) {
    list = Object.entries(config.countries).map(([id, v]) => (isRec(v) ? { ...v, id: str(v.id) ?? id } : { id, label: v }));
  } else if (allById.size) {
    // Only trust allCountries when approval dates are present, otherwise it includes unapproved countries.
    const withDates = [...allById.values()].filter((c) => "approvedOn" in c);
    if (withDates.length === allById.size) list = withDates.filter((c) => Boolean(str(c.approvedOn)));
  }
  if (!list) return null;

  const regionsMap = isRec(config.regions) ? config.regions : {};
  const out: CatalogCountry[] = [];
  const seen = new Set<string>();

  for (const raw of list) {
    const entry: Rec | null = isRec(raw) ? raw : str(raw) ? { id: str(raw) } : null;
    if (!entry) continue;
    const id = str(entry.id) ?? str(entry.code);
    if (!id || seen.has(id)) continue;
    // An explicit empty or null approvedOn means "not approved".
    if ("approvedOn" in entry && !str(entry.approvedOn)) continue;
    seen.add(id);

    const extra = allById.get(id);
    const names = { ...configNames(extra), ...configNames(entry) };
    const label = str(entry.label) ?? str(extra?.label);
    const name = {
      de: names.de ?? localCountryName(id, "de") ?? label ?? id,
      en: names.en ?? localCountryName(id, "en") ?? id,
      nl: names.nl ?? localCountryName(id, "nl") ?? id,
    };

    let regionEntries: unknown[] | null = null;
    if (Array.isArray(regionsMap[id])) regionEntries = regionsMap[id] as unknown[];
    else if (Array.isArray(entry.regions)) regionEntries = entry.regions as unknown[];
    else if (extra && Array.isArray(extra.regions)) regionEntries = extra.regions as unknown[];

    let regions: CatalogRegion[];
    if (regionEntries) {
      const seenR = new Set<string>();
      regions = [];
      for (const r of regionEntries) {
        const parsed = readRegion(r);
        if (!parsed || seenR.has(parsed.id)) continue;
        seenR.add(parsed.id);
        regions.push({
          id: parsed.id,
          de: parsed.names.de ?? localRegionName(id, parsed.id, "de") ?? parsed.id,
          en: parsed.names.en ?? localRegionName(id, parsed.id, "en") ?? parsed.id,
          nl: parsed.names.nl ?? localRegionName(id, parsed.id, "nl") ?? parsed.id,
        });
      }
    } else {
      // Config lists the country but no regions for it: use the local list if we have one.
      regions = (COUNTRY_BY_ID[id]?.regions ?? []).map((r) => ({ id: r.id, de: r.de, en: r.en, nl: nlRegionName(id, r.id) ?? r.en }));
    }

    out.push({ id, name, regions });
  }

  return out.length ? out : null;
}

/** Applies an op=config response. Returns true if the backend list is now in use. */
export function applyConfigCatalog(config: unknown): boolean {
  const parsed = parseConfigCatalog(config);
  if (!parsed) return false;
  catalog = parsed;
  fromBackend = true;
  return true;
}

export function sortedCountries(lang: Lang): CatalogCountry[] {
  return [...catalog].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
}

export function countryById(id: string): CatalogCountry | undefined {
  return catalog.find((c) => c.id === id);
}

export function regionLabelFor(countryId: string, lang: Lang): string {
  if (!countryId) return lang === "en" ? "Region / State" : lang === "nl" ? "Regio / provincie" : "Region / Bundesland";
  if (lang === "nl") return nlRegionLabel(countryId) ?? "Regio";
  return COUNTRY_BY_ID[countryId]?.regionLabel[lang] ?? "Region";
}

export function regionDisplayName(countryId: string, regionId: string, lang: Lang): string {
  const r = countryById(countryId)?.regions.find((x) => x.id === regionId);
  if (r) return r[lang];
  return localRegionName(countryId, regionId, lang) ?? regionId;
}

/** Country that owns a region id. Pass the selected country so shared ids (Limburg in BE and NL) resolve to it. */
export function findCountryForRegion(regionId: string, preferredCountry?: string): string | undefined {
  if (preferredCountry && countryById(preferredCountry)?.regions.some((r) => r.id === regionId)) return preferredCountry;
  return catalog.find((c) => c.regions.some((r) => r.id === regionId))?.id
    ?? APPROVED_COUNTRIES.find((c) => c.regions.some((r) => r.id === regionId))?.id;
}
