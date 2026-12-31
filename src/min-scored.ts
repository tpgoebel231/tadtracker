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
  if (lang === "en") return scored + " of " + total + " criteria rated (at least " + min + ")";
  if (lang === "nl") return scored + " van " + total + " criteria beoordeeld (minstens " + min + ")";
  return scored + " von " + total + " Kriterien benotet (mindestens " + min + ")";
}

export function minScoredMessage(total: number, min: number, lang: string): string {
  if (lang === "en") return "Please rate at least " + min + " of the " + total + " criteria.";
  if (lang === "nl") return "Beoordeel minstens " + min + " van de " + total + " criteria.";
  return "Bitte mindestens " + min + " der " + total + " Kriterien benoten.";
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

const NL_MESSAGES: Record<string, string> = {
  "Bitte nicht bei jedem Kriterium dieselbe Note vergeben. Die Stimme wurde nicht gespeichert.":
    "Geef niet elk criterium hetzelfde cijfer. Je beoordeling is niet opgeslagen.",
  "Diese Bewertung weicht in mehreren Kriterien stark vom bisherigen Mittelwert ab und wurde nicht gespeichert. Bitte prüfe deine Noten.":
    "Deze beoordeling wijkt bij meerdere criteria sterk af van het huidige gemiddelde en is niet opgeslagen. Controleer je cijfers.",
  "Kommentar muss Text sein.":
    "Een opmerking mag alleen uit tekst bestaan.",
  "Ungültige Anfrage.":
    "Ongeldig verzoek.",
  "Wiederherstellungscode ist ungültig.":
    "Je persoonlijke code is ongeldig.",
  "Gerätekennung fehlt oder ist ungültig.":
    "De apparaat-ID ontbreekt of is ongeldig.",
  "Unbekannte Version.":
    "Onbekende versie.",
  "Bitte ein Land wählen.":
    "Kies een land.",
  "Bitte eine Region wählen.":
    "Kies een regio.",
  "Bitte Stadt, Land oder Autobahn wählen.":
    "Kies binnen de bebouwde kom, buiten de bebouwde kom of snelweg.",
  "Bitte die Frage READY FOR UNSUPERVISED? mit Ja oder Nein beantworten.":
    "Beantwoord de vraag \"Klaar voor Unsupervised?\" met Ja of Nee.",
  "Bewertungen fehlen.":
    "Je hebt nog geen cijfers gegeven.",
  "Bitte jedes Kriterium bewerten oder als zu selten getestet markieren.":
    "Beoordeel elk criterium of kies te weinig getest.",
  "Bewertungen müssen ganze Zahlen von 0 bis 10 sein, oder zu selten getestet.":
    "Geef een heel cijfer van 0 tot en met 10 of kies te weinig getest.",
  "Unbekanntes Kriterium.":
    "Onbekend criterium.",
  "Diese Herkunft darf die Bewertung nicht aufrufen.":
    "Vanaf deze website kunnen geen beoordelingen worden verstuurd.",
  "Zu viele Anfragen. Bitte kurz warten.":
    "Te veel verzoeken. Wacht even.",
  "Zu viele Versuche. Bitte kurz warten.":
    "Te veel pogingen. Wacht even.",
  "Zu viele Stimmen von diesem Netz. Bitte kurz warten.":
    "Er zijn te veel beoordelingen via dit netwerk verstuurd. Wacht even.",
  "Code unbekannt.":
    "Code niet gevonden.",
  "Die Bewertung ist auf diesem Server noch nicht eingerichtet.":
    "Op deze server kun je nog geen beoordelingen geven.",
  "Die Anfrage ist zu groß.":
    "Het verzoek is te groot.",
  "Bitte JSON senden.":
    "Ongeldig verzoekformaat.",
  "Bitte die Angaben prüfen.":
    "Controleer je invoer.",
  "Etwas ist schiefgelaufen.":
    "Er is iets misgegaan.",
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
    network: "Je beoordeling is niet opgeslagen, omdat we via deze internetverbinding net veel beoordelingen hebben ontvangen. Op mobiele netwerken delen veel mensen dezelfde verbinding. Probeer het later opnieuw of schakel over van mobiele data naar wifi.",
    device: "Je hebt te vaak kort achter elkaar opgeslagen. Wacht een paar minuten en probeer het dan opnieuw.",
    restored: "Je eerdere antwoorden zijn teruggezet.",
  },
};

export function voteSaveText(lang: string) {
  return lang === "nl" ? VOTE_SAVE_TEXT.nl : lang === "en" ? VOTE_SAVE_TEXT.en : VOTE_SAVE_TEXT.de;
}

/** Localized wait from a Retry-After header (seconds or HTTP date), rounded up to whole minutes. */
export function retryWaitText(retryAfter: string | null | undefined, lang: string, now = Date.now()): string | null {
  if (typeof retryAfter !== "string") return null;
  const value = retryAfter.trim();
  if (!value) return null;
  let seconds: number;
  if (/^[0-9]+(?:[.][0-9]+)?$/.test(value)) {
    seconds = Number(value);
  } else if (/^[A-Za-z]{3},? /.test(value)) {
    const date = Date.parse(value);
    if (!Number.isFinite(date)) return null;
    seconds = Math.max(0, (date - now) / 1000);
  } else {
    return null;
  }
  if (!Number.isFinite(seconds)) return null;
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  if (!Number.isSafeInteger(minutes)) return null;
  if (lang === "en") return "in about " + minutes + (minutes === 1 ? " minute" : " minutes");
  if (lang === "nl") return "over ongeveer " + minutes + (minutes === 1 ? " minuut" : " minuten");
  return "in etwa " + minutes + (minutes === 1 ? " Minute" : " Minuten");
}

/** Keep the network and device explanations, replacing only the vague waiting time. */
export function rateLimitErrorText(body: any, lang: string, text: string, retryAfter: string | null): string {
  const fallback = body && (typeof body.retryAfter === "number" || typeof body.retryAfter === "string") ? String(body.retryAfter) : null;
  const wait = retryWaitText(retryAfter, lang) ?? retryWaitText(fallback, lang);
  if (!wait) return text;
  const saved = voteSaveText(lang);
  const replacements: Record<string, { device: string; network: string; deviceNew: string; networkNew: string; generic: string }> = {
    de: {
      device: "Bitte warte ein paar Minuten und versuch es dann noch einmal.",
      deviceNew: "Bitte versuch es " + wait + " noch einmal.",
      network: "Bitte versuch es später noch einmal",
      networkNew: "Bitte versuch es " + wait + " noch einmal",
      generic: " Bitte versuch es " + wait + " noch einmal.",
    },
    en: {
      device: "Please wait a few minutes and then try again.",
      deviceNew: "Please try again " + wait + ".",
      network: "Please try again later",
      networkNew: "Please try again " + wait,
      generic: " Please try again " + wait + ".",
    },
    nl: {
      device: "Wacht een paar minuten en probeer het dan opnieuw.",
      deviceNew: "Probeer het " + wait + " opnieuw.",
      network: "Probeer het later opnieuw",
      networkNew: "Probeer het " + wait + " opnieuw",
      generic: " Probeer het " + wait + " opnieuw.",
    },
  };
  const r = replacements[lang] ?? replacements.de;
  if (text === saved.device) return text.replace(r.device, r.deviceNew);
  if (text === saved.network) return text.replace(r.network, r.networkNew);
  return text + r.generic;
}

/** Translate backend vote errors for the English and Dutch pages. Unknown messages are still shown. */
export function voteErrorText(body: any, lang: string, fallback: string, total: number, min: number): string {
  const message = body && typeof body.message === "string" ? body.message.trim() : "";
  const codes = [body?.code, body?.error, body?.reason].filter((c) => typeof c === "string").map((c: string) => c.toLowerCase());
  const code = codes.join(" ");
  // Map by backend code; older generic 429 responses keep their existing message below.
  if (codes.includes("vote_rate_limited_device")) return voteSaveText(lang).device;
  if (codes.includes("vote_rate_limited_network")) return voteSaveText(lang).network;
  if (lang !== "en" && lang !== "nl") return message || fallback;
  const nl = lang === "nl";
  const table = nl ? NL_MESSAGES : EN_MESSAGES;
  if (message && table[message]) return table[message];
  const comment = message.match(/^Kommentare dürfen höchstens (\d+) Zeichen haben\.$/);
  if (comment) return nl ? "Opmerkingen mogen maximaal " + comment[1] + " tekens lang zijn." : "Comments can be at most " + comment[1] + " characters long.";

  const isMin = /min_?scored|too_few|minimum|not_enough|insufficient/.test(code) ||
    (/mindestens/i.test(message) && /Kriteri/i.test(message)) ||
    /zu wenige Kriterien/i.test(message);
  if (isMin) {
    const m = typeof body?.minScoredCriteria === "number" ? body.minScoredCriteria : min;
    const notSaved = /nicht gespeichert/i.test(message) ? (nl ? " Je beoordeling is niet opgeslagen." : " Your rating was not saved.") : "";
    return minScoredMessage(total, m, lang) + notSaved;
  }
  if (/same_?score|identical/.test(code) || (/dieselbe|gleiche|gleichen|identisch/i.test(message) && /Note|Bewertung/i.test(message))) {
    return table["Bitte nicht bei jedem Kriterium dieselbe Note vergeben. Die Stimme wurde nicht gespeichert."];
  }
  if (/outlier/.test(code) || /Ausrei[ßs]er|weicht.*ab/i.test(message)) {
    return table["Diese Bewertung weicht in mehreren Kriterien stark vom bisherigen Mittelwert ab und wurde nicht gespeichert. Bitte prüfe deine Noten."];
  }
  if (!message) return fallback;
  return fallback + " (" + message.replace(/[\u2013\u2014]/g, ",") + ")";
}
