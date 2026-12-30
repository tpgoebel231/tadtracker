/**
 * Display of machine-translated comments.
 * GET op=comments adds optional `lang` (ISO 639-1 of the original) and `tr: { de, en }`
 * when a stored translation matches the current comment text.
 */
import type { Lang } from "./i18n";

type Names = Record<string, { de: string; en: string }>;

// German names are given in the dative form used after "aus dem".
const LANGUAGE_NAMES: Names = {
  de: { de: "Deutschen", en: "German" },
  en: { de: "Englischen", en: "English" },
  cs: { de: "Tschechischen", en: "Czech" },
  sk: { de: "Slowakischen", en: "Slovak" },
  nl: { de: "Niederländischen", en: "Dutch" },
  fr: { de: "Französischen", en: "French" },
  it: { de: "Italienischen", en: "Italian" },
  pl: { de: "Polnischen", en: "Polish" },
  es: { de: "Spanischen", en: "Spanish" },
  pt: { de: "Portugiesischen", en: "Portuguese" },
  da: { de: "Dänischen", en: "Danish" },
  sv: { de: "Schwedischen", en: "Swedish" },
  no: { de: "Norwegischen", en: "Norwegian" },
  nb: { de: "Norwegischen", en: "Norwegian" },
  fi: { de: "Finnischen", en: "Finnish" },
  hu: { de: "Ungarischen", en: "Hungarian" },
  sl: { de: "Slowenischen", en: "Slovenian" },
  hr: { de: "Kroatischen", en: "Croatian" },
  ro: { de: "Rumänischen", en: "Romanian" },
  bg: { de: "Bulgarischen", en: "Bulgarian" },
  et: { de: "Estnischen", en: "Estonian" },
  lv: { de: "Lettischen", en: "Latvian" },
  lt: { de: "Litauischen", en: "Lithuanian" },
  el: { de: "Griechischen", en: "Greek" },
  ga: { de: "Irischen", en: "Irish" },
  lb: { de: "Luxemburgischen", en: "Luxembourgish" },
  tr: { de: "Türkischen", en: "Turkish" },
  ru: { de: "Russischen", en: "Russian" },
  uk: { de: "Ukrainischen", en: "Ukrainian" },
};

export function languageName(code: string, pageLang: Lang): string {
  const entry = LANGUAGE_NAMES[String(code || "").toLowerCase()];
  if (entry) return entry[pageLang];
  return pageLang === "en" ? "another language" : "einer anderen Sprache";
}

export type CommentLike = {
  comment: string;
  lang?: string;
  tr?: { de?: string; en?: string };
};

export type CommentView = {
  translated: boolean;
  text: string;
  original: string;
  note: string;
  showOriginal: string;
  showTranslation: string;
};

/** Decide what to show for one comment on a page in pageLang. */
export function commentView(c: CommentLike, pageLang: Lang): CommentView {
  const original = typeof c.comment === "string" ? c.comment : "";
  const srcLang = typeof c.lang === "string" ? c.lang.toLowerCase() : "";
  const tr = c.tr && typeof c.tr === "object" ? c.tr[pageLang] : undefined;
  const translated = Boolean(srcLang && srcLang !== pageLang && typeof tr === "string" && tr.trim());
  if (!translated) {
    return { translated: false, text: original, original, note: "", showOriginal: "", showTranslation: "" };
  }
  const name = languageName(srcLang, pageLang);
  return {
    translated: true,
    text: tr as string,
    original,
    note: pageLang === "en" ? `Automatically translated from ${name}.` : `Automatisch übersetzt aus dem ${name}.`,
    showOriginal: pageLang === "en" ? "Show original" : "Original anzeigen",
    showTranslation: pageLang === "en" ? "Show translation" : "Übersetzung anzeigen",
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
