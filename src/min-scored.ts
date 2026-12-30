/** Minimum number of scored criteria. "Too rarely tested" (null) does not count; 0 is a valid score. */
export function minScoredFromConfig(value: unknown, total: number): number {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  return Math.ceil(total / 2);
}

export function isScored(entry: { score?: unknown } | null | undefined): boolean {
  const s = entry?.score;
  return typeof s === "number" && Number.isInteger(s) && s >= 0 && s <= 10;
}

export function countScored(ids: string[], ratings: Record<string, { score?: unknown }>): number {
  return ids.filter((id) => isScored(ratings[id])).length;
}

export function firstUnscored(ids: string[], ratings: Record<string, { score?: unknown }>): string | null {
  return ids.find((id) => !isScored(ratings[id])) ?? null;
}

export function scoredCounterText(scored: number, total: number, min: number, lang: string): string {
  return lang === "en"
    ? scored + " of " + total + " criteria rated (at least " + min + ")"
    : scored + " von " + total + " Kriterien benotet (mindestens " + min + ")";
}

export function minScoredMessage(total: number, min: number, lang: string): string {
  return lang === "en"
    ? "Please rate at least " + min + " of the " + total + " criteria."
    : "Bitte mindestens " + min + " der " + total + " Kriterien benoten.";
}

const EN_MESSAGES: Record<string, string> = {
  "Bitte nicht bei jedem Kriterium dieselbe Note vergeben. Die Stimme wurde nicht gespeichert.":
    "Please do not give every criterion the same score. Your rating was not saved.",
  "Diese Bewertung weicht in mehreren Kriterien stark vom bisherigen Mittelwert ab und wurde nicht gespeichert. Bitte prüfe deine Noten.":
    "This rating differs greatly from the current average on several criteria and was not saved. Please check your scores.",
  "Kommentar muss Text sein.": "A comment must be text.",
  "Ungültige Anfrage.": "Invalid request.",
  "Wiederherstellungscode ist ungültig.": "The recovery code is invalid.",
  "Gerätekennung fehlt oder ist ungültig.": "The device identifier is missing or invalid.",
  "Unbekannte Version.": "Unknown version.",
  "Bitte ein Land wählen.": "Please choose a country.",
  "Bitte eine Region wählen.": "Please choose a region.",
  "Bitte Stadt, Land oder Autobahn wählen.": "Please choose city, rural roads or highway.",
  "Bitte die Frage READY FOR UNSUPERVISED? mit Ja oder Nein beantworten.": "Please answer the READY FOR UNSUPERVISED? question with Yes or No.",
  "Bewertungen fehlen.": "Ratings are missing.",
  "Bitte jedes Kriterium bewerten oder als zu selten getestet markieren.": "Please rate every criterion or mark it as too rarely tested.",
  "Bewertungen müssen ganze Zahlen von 0 bis 10 sein, oder zu selten getestet.": "Ratings must be whole numbers from 0 to 10, or too rarely tested.",
  "Unbekanntes Kriterium.": "Unknown criterion.",
  "Diese Herkunft darf die Bewertung nicht aufrufen.": "This website is not allowed to submit ratings.",
  "Zu viele Anfragen. Bitte kurz warten.": "Too many requests. Please wait a moment.",
  "Zu viele Versuche. Bitte kurz warten.": "Too many attempts. Please wait a moment.",
  "Zu viele Stimmen von diesem Netz. Bitte kurz warten.": "Too many ratings from this network. Please wait a moment.",
  "Code unbekannt.": "Code not found.",
  "Die Bewertung ist auf diesem Server noch nicht eingerichtet.": "Ratings are not set up on this server yet.",
  "Die Anfrage ist zu groß.": "The request is too large.",
  "Bitte JSON senden.": "Invalid request format.",
  "Bitte die Angaben prüfen.": "Please check your entries.",
  "Etwas ist schiefgelaufen.": "Something went wrong.",
};

const SAME_EN = EN_MESSAGES["Bitte nicht bei jedem Kriterium dieselbe Note vergeben. Die Stimme wurde nicht gespeichert."];
const OUTLIER_EN = EN_MESSAGES["Diese Bewertung weicht in mehreren Kriterien stark vom bisherigen Mittelwert ab und wurde nicht gespeichert. Bitte prüfe deine Noten."];

/** Localized texts for vote rate limits and restored drafts, including Dutch for the /nl/ pages. */
export const VOTE_SAVE_TEXT: Record<"de" | "en" | "nl", { network: string; device: string; restored: string }> = {
  de: {
    network: "Deine Bewertung wurde nicht gespeichert, weil über diese Internetverbindung gerade viele Bewertungen eingegangen sind. Viele Menschen teilen sich unterwegs eine Verbindung. Bitte versuch es später noch einmal oder wechsle von mobilen Daten zu WLAN.",
    device: "Du hast in kurzer Zeit sehr oft gespeichert. Bitte warte ein paar Minuten und versuch es dann noch einmal.",
    restored: "Deine Eingaben von vorhin sind wiederhergestellt.",
  },
  en: {
    network: "Your rating was not saved because many ratings were recently sent over this internet connection. Many people share the same connection when using mobile networks. Please try again later or switch from mobile data to Wi-Fi.",
    device: "You saved very often in a short time. Please wait a few minutes and then try again.",
    restored: "Your earlier answers were restored.",
  },
  nl: {
    network: "Je beoordeling is niet opgeslagen, omdat er via deze internetverbinding net veel beoordelingen zijn binnengekomen. Onderweg delen veel mensen dezelfde verbinding. Probeer het later opnieuw of schakel over van mobiele data naar wifi.",
    device: "Je hebt in korte tijd heel vaak opgeslagen. Wacht een paar minuten en probeer het dan opnieuw.",
    restored: "Je eerdere antwoorden zijn hersteld.",
  },
};

export function voteSaveText(lang: string) {
  return lang === "nl" ? VOTE_SAVE_TEXT.nl : lang === "en" ? VOTE_SAVE_TEXT.en : VOTE_SAVE_TEXT.de;
}

/** Translate backend vote errors for the English page. Unknown messages are still shown. */
export function voteErrorText(body: any, lang: string, fallback: string, total: number, min: number): string {
  const message = body && typeof body.message === "string" ? body.message.trim() : "";
  const codes = [body?.code, body?.error, body?.reason].filter((c) => typeof c === "string").map((c: string) => c.toLowerCase());
  const code = codes.join(" ");
  // Map by backend code; older generic 429 responses keep their existing message below.
  if (codes.includes("vote_rate_limited_device")) return voteSaveText(lang).device;
  if (codes.includes("vote_rate_limited_network")) return voteSaveText(lang).network;
  if (lang !== "en") return message || fallback;
  if (message && EN_MESSAGES[message]) return EN_MESSAGES[message];
  const comment = message.match(/^Kommentare dürfen höchstens (\d+) Zeichen haben\.$/);
  if (comment) return "Comments can be at most " + comment[1] + " characters long.";

  const isMin = /min_?scored|too_few|minimum|not_enough|insufficient/.test(code) ||
    (/mindestens/i.test(message) && /Kriteri/i.test(message)) ||
    /zu wenige Kriterien/i.test(message);
  if (isMin) {
    const m = typeof body?.minScoredCriteria === "number" ? body.minScoredCriteria : min;
    return minScoredMessage(total, m, "en") + (/nicht gespeichert/i.test(message) ? " Your rating was not saved." : "");
  }
  if (/same_?score|identical/.test(code) || (/dieselbe|gleiche|gleichen|identisch/i.test(message) && /Note|Bewertung/i.test(message))) return SAME_EN;
  if (/outlier/.test(code) || /Ausrei[ßs]er|weicht.*ab/i.test(message)) return OUTLIER_EN;
  if (!message) return fallback;
  return fallback + " (" + message.replace(/[\u2013\u2014]/g, ",") + ")";
}
