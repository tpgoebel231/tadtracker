export type Summary = { section: string; text: string; commentCount: number; generatedAt: string };

const DASHES = /\s*[\u2013\u2014]\s*/g;

export function plainText(value: string): string {
  return value.replace(DASHES, ", ").trim();
}

export function parseSummaries(body: unknown): Summary[] {
  if (!body || typeof body !== "object") return [];
  const list = (body as { summaries?: unknown }).summaries;
  if (!Array.isArray(list)) return [];
  const out: Summary[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const { section, text, commentCount, generatedAt } = item as Record<string, unknown>;
    if (typeof section !== "string" || !section || typeof text !== "string" || !text.trim()) continue;
    out.push({
      section,
      text: plainText(text),
      commentCount: typeof commentCount === "number" && Number.isInteger(commentCount) && commentCount >= 0 ? commentCount : -1,
      generatedAt: typeof generatedAt === "string" ? generatedAt : "",
    });
  }
  return out;
}

function pick(value: unknown, lang: string): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const v = (value as Record<string, unknown>)[lang];
    if (typeof v === "string") return v.trim();
  }
  return "";
}

/** Label from op=config sections (or groups). Falls back to the built-in group names. */
export function summaryLabel(section: string, config: any, lang: string, fallback: (id: string) => string): string {
  if (section === "general") return lang === "en" ? "General comments" : lang === "nl" ? "Algemene opmerkingen" : "Allgemeine Kommentare";
  for (const source of [config?.sections, config?.groups]) {
    if (Array.isArray(source)) {
      for (const entry of source) {
        if (typeof entry === "string" && entry === section) return plainText(fallback(section) || section);
        if (entry && typeof entry === "object" && entry.id === section) {
          const label = pick(entry.labels, lang) || pick(entry.label, lang) || pick(entry.name, lang) || pick(entry.title, lang);
          if (label) {
            // A single untranslated German label still gets the built-in English name.
            const translated = fallback(label);
            return plainText(translated && translated !== label ? translated : label);
          }
          return plainText(fallback(section) || section);
        }
      }
    } else if (source && typeof source === "object" && Object.prototype.hasOwnProperty.call(source, section)) {
      const label = pick(source[section], lang);
      if (label) {
        const translated = fallback(label);
        return plainText(translated && translated !== label ? translated : label);
      }
    }
  }
  return plainText(fallback(section) || section);
}

const NL_MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function summaryDate(value: string, lang: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.getDate(), month = d.getMonth(), year = d.getFullYear();
  if (lang === "en") return EN_MONTHS[month] + " " + day + ", " + year;
  if (lang === "nl") return day + " " + NL_MONTHS[month] + " " + year;
  return String(day).padStart(2, "0") + "." + String(month + 1).padStart(2, "0") + "." + year;
}

export function summaryMeta(item: Summary, lang: string): string {
  const date = summaryDate(item.generatedAt, lang);
  const n = item.commentCount;
  if (lang === "en") {
    const base = n < 0 ? "AI summary" : "AI summary of " + n + (n === 1 ? " comment" : " comments");
    return base + (date ? ", updated " + date : "");
  }
  if (lang === "nl") {
    const base = n < 0 ? "AI-samenvatting" : "AI-samenvatting van " + n + (n === 1 ? " opmerking" : " opmerkingen");
    return base + (date ? ", bijgewerkt op " + date : "");
  }
  const base = n < 0 ? "KI-Zusammenfassung" : "KI-Zusammenfassung aus " + n + (n === 1 ? " Kommentar" : " Kommentaren");
  return base + (date ? ", Stand " + date : "");
}
