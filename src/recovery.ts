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

/** Personal link on the current language's rate page. Older links without a version open the current version. */
export function recoveryLink(code: string, lang: string, version?: string): string {
  return "https://tadtracker.org" + (lang === "en" ? "/en/rate/" : lang === "nl" ? "/nl/beoordelen/" : "/bewerten/") + "?code=" + encodeURIComponent(code) +
    (version ? "&version=" + encodeURIComponent(version) : "");
}

/** localStorage key prefix; the full key is tadtracker.recoveryCode.<version>. */
export const RECOVERY_STORAGE_PREFIX = "tadtracker.recoveryCode.";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function storageKey(version: string): string {
  return RECOVERY_STORAGE_PREFIX + version;
}

function browserStorage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** Stored code for a version in display form (TAD-XXXX-XXXX-XXXX), or "" if none or invalid. */
export function readStoredRecoveryCode(version: string, storage: StorageLike | null = browserStorage()): string {
  if (!storage || !version) return "";
  try {
    const normalized = normalizeRecoveryCode(storage.getItem(storageKey(version)));
    return normalized ? formatRecoveryCode(normalized) : "";
  } catch {
    return "";
  }
}

/** Remember a code for a version. Returns the stored display form, or "" if the code is invalid. */
export function storeRecoveryCode(version: string, code: unknown, storage: StorageLike | null = browserStorage()): string {
  const normalized = normalizeRecoveryCode(code);
  if (!storage || !version || !normalized) return "";
  const formatted = formatRecoveryCode(normalized);
  try {
    storage.setItem(storageKey(version), formatted);
  } catch {
    /* storage blocked: nothing to remember */
  }
  return formatted;
}

export function forgetStoredRecoveryCode(version: string, storage: StorageLike | null = browserStorage()): void {
  if (!storage || !version) return;
  try {
    storage.removeItem(storageKey(version));
  } catch {
    /* ignore */
  }
}
