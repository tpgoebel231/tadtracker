/** Recovery codes: TAD-XXXX-XXXX-XXXX, Crockford base32 without I, L, O, U (same rules as the backend). */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_CHARS = 12;

/** Trim, uppercase, ignore spaces and dashes, optional TAD prefix, O as 0, I/L as 1. Returns the 12-char body or null. */
export function normalizeRecoveryCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let text = value.trim().toUpperCase().replace(/[\s\-]/g, "");
  if (text.startsWith("TAD")) text = text.slice(3);
  text = text.replace(/O/g, "0").replace(/[IL]/g, "1");
  if (text.length !== CODE_CHARS) return null;
  for (const char of text) {
    if (!ALPHABET.includes(char)) return null;
  }
  return text;
}

export function formatRecoveryCode(normalized: string): string {
  return "TAD-" + normalized.slice(0, 4) + "-" + normalized.slice(4, 8) + "-" + normalized.slice(8, 12);
}

/** Personal link on the current language's rate page. */
export function recoveryLink(code: string, lang: string): string {
  return "https://tadtracker.org" + (lang === "en" ? "/en/rate/" : "/bewerten/") + "?code=" + encodeURIComponent(code);
}
