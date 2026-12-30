/**
 * Display of machine-translated comments.
 * GET op=comments adds optional `lang` (ISO 639-1 of the original) and `tr: { de, en, nl? }`
 * when a stored translation matches the current comment text.
 */
import type { Lang } from "./i18n";

type Names = Record<string, { de: string; en: string; nl: string }>;

// German names are given in the dative form used after "aus dem".
const LANGUAGE_NAMES: Names = {
  de: { de: "Deutschen", en: "German", nl: "Duits" },
  en: { de: "Englischen", en: "English", nl: "Engels" },
  cs: { de: "Tschechischen", en: "Czech", nl: "Tsjechisch" },
  sk: { de: "Slowakischen", en: "Slovak", nl: "Slowaaks" },
  nl: { de: "Niederländischen", en: "Dutch", nl: "Nederlands" },
  fr: { de: "Französischen", en: "French", nl: "Frans" },
  it: { de: "Italienischen", en: "Italian", nl: "Italiaans" },
  pl: { de: "Polnischen", en: "Polish", nl: "Pools" },
  es: { de: "Spanischen", en: "Spanish", nl: "Spaans" },
  pt: { de: "Portugiesischen", en: "Portuguese", nl: "Portugees" },
  da: { de: "Dänischen", en: "Danish", nl: "Deens" },
  sv: { de: "Schwedischen", en: "Swedish", nl: "Zweeds" },
  no: { de: "Norwegischen", en: "Norwegian", nl: "Noors" },
  nb: { de: "Norwegischen", en: "Norwegian", nl: "Noors" },
  fi: { de: "Finnischen", en: "Finnish", nl: "Fins" },
  hu: { de: "Ungarischen", en: "Hungarian", nl: "Hongaars" },
  sl: { de: "Slowenischen", en: "Slovenian", nl: "Sloveens" },
  hr: { de: "Kroatischen", en: "Croatian", nl: "Kroatisch" },
  ro: { de: "Rumänischen", en: "Romanian", nl: "Roemeens" },
  bg: { de: "Bulgarischen", en: "Bulgarian", nl: "Bulgaars" },
  et: { de: "Estnischen", en: "Estonian", nl: "Ests" },
  lv: { de: "Lettischen", en: "Latvian", nl: "Lets" },
  lt: { de: "Litauischen", en: "Lithuanian", nl: "Litouws" },
  el: { de: "Griechischen", en: "Greek", nl: "Grieks" },
  ga: { de: "Irischen", en: "Irish", nl: "Iers" },
  lb: { de: "Luxemburgischen", en: "Luxembourgish", nl: "Luxemburgs" },
  tr: { de: "Türkischen", en: "Turkish", nl: "Turks" },
  ru: { de: "Russischen", en: "Russian", nl: "Russisch" },
  uk: { de: "Ukrainischen", en: "Ukrainian", nl: "Oekraïens" },
};

export function languageName(code: string, pageLang: Lang): string {
  const entry = LANGUAGE_NAMES[String(code || "").toLowerCase()];
  if (entry) return entry[pageLang];
  if (pageLang === "en") return "another language";
  return pageLang === "nl" ? "een andere taal" : "einer anderen Sprache";
}

export type CommentLike = {
  comment: string;
  lang?: string;
  tr?: { de?: string; en?: string; nl?: string };
};

export type CommentView = {
  translated: boolean;
  text: string;
  original: string;
  note: string;
  showOriginal: string;
  showTranslation: string;
};

const LABELS: Record<Lang, { note: (name: string) => string; showOriginal: string; showTranslation: string }> = {
  de: {
    note: (name) => `Automatisch übersetzt aus dem ${name}.`,
    showOriginal: "Original anzeigen",
    showTranslation: "Übersetzung anzeigen",
  },
  en: {
    note: (name) => `Automatically translated from ${name}.`,
    showOriginal: "Show original",
    showTranslation: "Show translation",
  },
  nl: {
    note: (name) => `Automatisch vertaald uit het ${name}.`,
    showOriginal: "Origineel tonen",
    showTranslation: "Vertaling tonen",
  },
};

function usable(value: unknown): value is string {
  return typeof value === "string" && Boolean(value.trim());
}

/** Decide what to show for one comment on a page in pageLang. */
export function commentView(c: CommentLike, pageLang: Lang): CommentView {
  const original = typeof c.comment === "string" ? c.comment : "";
  const srcLang = typeof c.lang === "string" ? c.lang.toLowerCase() : "";
  const trs = c.tr && typeof c.tr === "object" ? c.tr : {};
  let tr: string | undefined = trs[pageLang];
  // Dutch pages fall back to the English translation while no Dutch translation is stored yet.
  if (pageLang === "nl" && !usable(tr) && srcLang !== "en" && usable(trs.en)) {
    tr = trs.en;
  }
  const translated = Boolean(srcLang && srcLang !== pageLang && usable(tr) && tr !== original);
  if (!translated) {
    return { translated: false, text: original, original, note: "", showOriginal: "", showTranslation: "" };
  }
  const labels = LABELS[pageLang];
  const name = languageName(srcLang, pageLang);
  return {
    translated: true,
    text: tr as string,
    original,
    note: labels.note(name),
    showOriginal: labels.showOriginal,
    showTranslation: labels.showTranslation,
  };
}

function escapeHtml(value: string): string {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch] as string));
}

/** HTML for the comment text plus, when translated, the muted note with the toggle. */
export function commentHtml(c: CommentLike, pageLang: Lang): string {
  const view = commentView(c, pageLang);
  if (!view.translated) return "<p>" + escapeHtml(view.original) + "</p>";
  return '<p data-tr-text data-translation="' + escapeHtml(view.text) + '" data-original="' + escapeHtml(view.original) + '">' +
    escapeHtml(view.text) + "</p>" +
    '<p class="cmt-tr-note"><span>' + escapeHtml(view.note) + "</span> " +
    '<button type="button" class="cmt-tr-toggle" data-tr-toggle data-showing="translation" aria-pressed="false"' +
    ' data-show-original="' + escapeHtml(view.showOriginal) + '" data-show-translation="' + escapeHtml(view.showTranslation) + '">' +
    escapeHtml(view.showOriginal) + "</button></p>";
}

/** Toggle one translated comment between translation and original. */
export function toggleComment(button: HTMLElement): void {
  const li = button.closest("li");
  const text = li ? li.querySelector<HTMLElement>("[data-tr-text]") : null;
  if (!text) return;
  const showingOriginal = button.dataset.showing === "original";
  if (showingOriginal) {
    text.textContent = text.dataset.translation || "";
    button.dataset.showing = "translation";
    button.textContent = button.dataset.showOriginal || "";
    button.setAttribute("aria-pressed", "false");
  } else {
    text.textContent = text.dataset.original || "";
    button.dataset.showing = "original";
    button.textContent = button.dataset.showTranslation || "";
    button.setAttribute("aria-pressed", "true");
  }
}
