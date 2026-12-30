/** Software versions come from the backend config. The caller supplies the fallback list. */
export type VersionEntry = {
  id: string;
  labels: Record<string, string>;
  [key: string]: any;
};

function parts(v: any): number[] | null {
  const text = String(v?.id ?? "");
  const match = text.match(/\d+(?:\.\d+)+/) || Object.values(v?.labels || {}).join(" ").match(/\d+(?:\.\d+)+/);
  return match ? match[0].split(".").map(Number) : null;
}

function compare(a: VersionEntry, b: VersionEntry): number {
  const x = parts(a), y = parts(b);
  if (!x || !y) return x ? -1 : y ? 1 : 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (y[i] ?? 0) - (x[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** Newest first. The fallback is used only when the config has no usable versions. */
export function versionsFromConfig(config: any, fallback: any[]): any[] {
  if (!Array.isArray(config?.versions)) return fallback;
  const seen = new Set<string>();
  const list = config.versions.filter((v) => {
    if (!v || typeof v.id !== "string" || !v.id.trim() || seen.has(v.id)) return false;
    seen.add(v.id);
    return true;
  });
  return list.length ? [...list].sort(compare) : fallback;
}

/** An explicitly marked current version wins; otherwise the newest one is current. */
export function currentVersion(versions: any[], config?: any): any {
  const marked = config?.defaultVersionId ?? config?.currentVersionId ?? config?.defaultVersion ?? config?.currentVersion;
  if (typeof marked === "string") {
    const found = versions.find((v) => v.id === marked);
    if (found) return found;
  }
  return versions.find((v) => v.current === true || v.isCurrent === true || v.isDefault === true || v.default === true) ?? versions[0];
}

export function requestedVersion(search: string): string {
  return new URLSearchParams(search).get("version")?.trim() ?? "";
}

export function initialVersion(versions: any[], config: any, requested: string): any {
  return (requested && versions.find((v) => v.id === requested)) || currentVersion(versions, config);
}

/* Date hints only. These entries never add a version that the backend config does not list. */
const KNOWN_SINCE: Record<string, { de: string; en: string; nl: string }> = {
  "tad-14.2.2.5": { de: "Im Einsatz seit April 2026", en: "In use since April 2026", nl: "In gebruik sinds april 2026" },
  "tad-14.2.2.6": { de: "Im Einsatz seit Sommer 2026", en: "In use since summer 2026", nl: "In gebruik sinds de zomer van 2026" },
  "tad-14.2.2.7": { de: "Im Einsatz seit 10. November 2026", en: "In use since November 10, 2026", nl: "In gebruik sinds 10 november 2026" },
  "tad-14.3.13": { de: "Im Einsatz seit 4. Dezember 2026", en: "In use since December 4, 2026", nl: "In gebruik sinds 4 december 2026" },
};

const HINT_FIELDS = [
  "inUseSince", "in_use_since", "inUseFrom", "since", "availableSince", "availableFrom",
  "inUse", "usedSince", "releasedOn", "releaseDate", "releasedAt", "startsOn", "startDate",
  "from", "period", "hint", "hints",
];

function localize(value: any, lang: string): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const chosen = value[lang] ?? value.en ?? value.de;
    if (typeof chosen === "string") return chosen.trim();
    const start = value.from ?? value.since ?? value.start;
    if (typeof start === "string") return start.trim();
  }
  return "";
}

function formatHint(raw: string, lang: string): string {
  const text = raw.replace(/[\u2013\u2014]/g, ",").trim();
  if (!text) return "";
  const prefix = lang === "en" ? "In use since " : lang === "nl" ? "In gebruik sinds " : "Im Einsatz seit ";
  const date = text.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?(?:T.*)?$/);
  if (date) {
    const year = Number(date[1]), month = Number(date[2]), day = date[3] ? Number(date[3]) : 1;
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day) {
      const formatted = new Intl.DateTimeFormat(lang === "en" ? "en-US" : lang === "nl" ? "nl-NL" : "de-DE", {
        timeZone: "UTC", year: "numeric", month: "long", ...(date[3] ? { day: "numeric" } : {}),
      }).format(d);
      return prefix + formatted;
    }
  }
  if (/^(in use|im einsatz|seit |since |from |ab )/i.test(text)) {
    if (/^since /i.test(text)) return "In use since " + text.slice(6);
    if (/^seit /i.test(text)) return "Im Einsatz seit " + text.slice(5);
    if (/^from /i.test(text)) return "In use since " + text.slice(5);
    if (/^ab /i.test(text)) return "Im Einsatz seit " + text.slice(3);
    return text;
  }
  if (lang === "de" && /^summer \d{4}$/i.test(text)) return prefix + text.replace(/^summer/i, "Sommer");
  if (lang === "en" && /^summer /i.test(text)) return prefix + "summer " + text.slice(7);
  if (lang === "nl" && /^summer \d{4}$/i.test(text)) return prefix + text.replace(/^summer/i, "de zomer van");
  const translated: Record<string, string> = {
    january: "Januar", february: "Februar", march: "März", april: "April", may: "Mai", june: "Juni",
    july: "Juli", august: "August", september: "September", october: "Oktober", november: "November", december: "Dezember",
  };
  const monthMatch = text.match(/^([A-Za-z]+) (\d{4})$/);
  if (lang === "de" && monthMatch && translated[monthMatch[1].toLowerCase()]) {
    return prefix + translated[monthMatch[1].toLowerCase()] + " " + monthMatch[2];
  }
  const nlMonths: Record<string, string> = {
    january: "januari", february: "februari", march: "maart", april: "april", may: "mei", june: "juni",
    july: "juli", august: "augustus", september: "september", october: "oktober", november: "november", december: "december",
  };
  if (lang === "nl" && monthMatch && nlMonths[monthMatch[1].toLowerCase()]) {
    return prefix + nlMonths[monthMatch[1].toLowerCase()] + " " + monthMatch[2];
  }
  return prefix + text;
}

export function versionHint(version: any, lang: string): string {
  if (!version) return "";
  const l = lang === "en" ? "en" : lang === "nl" ? "nl" : "de";
  // The backend stores representative dates for releases whose exact day is unknown.
  if ((version.id === "tad-14.2.2.5" && version.releasedOn === "2026-04-01") ||
      (version.id === "tad-14.2.2.6" && version.releasedOn === "2026-06-01")) {
    return KNOWN_SINCE[version.id][l];
  }
  for (const field of HINT_FIELDS) {
    const raw = localize(version[field], l);
    if (raw) return formatHint(raw, l);
  }
  return Object.prototype.hasOwnProperty.call(KNOWN_SINCE, version.id) ? KNOWN_SINCE[version.id][l] : "";
}

/** Keep the chosen version when switching language. */
export function updateVersionLinks(versionId: string) {
  document.querySelectorAll<HTMLAnchorElement>(".lang-switch a").forEach((a) => {
    const url = new URL(a.getAttribute("href") || "", location.href);
    url.searchParams.set("version", versionId);
    a.setAttribute("href", url.pathname + url.search + url.hash);
  });
}

/** Reflect later changes in the address bar without adding history entries. */
export function rememberVersionInUrl(versionId: string, dropCode = false) {
  updateVersionLinks(versionId);
  try {
    const url = new URL(location.href);
    url.searchParams.set("version", versionId);
    if (dropCode) url.searchParams.delete("code");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch {
    /* the selection still works without updating the URL */
  }
}
