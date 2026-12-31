/** Unsaved rating form entries after a failed save, stored per software version. */
export const VOTE_DRAFT_PREFIX = "tadtracker.voteDraft.";
export const VOTE_DRAFT_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
type EnumerableStorage = DraftStorage & Pick<Storage, "length" | "key">;

export type VoteDraft = {
  version: string;
  country: string;
  region: string;
  road: string;
  ratings: Record<string, { score: number | null; comment: string }>;
  unsupervised: string;
  generalComment: string;
  /** Based on a rating retrieved with a personal code. The code itself is kept only in the dedicated recovery storage. */
  recovered: boolean;
  savedAt: number;
};

export function voteDraftKey(version: string): string {
  return VOTE_DRAFT_PREFIX + version;
}

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Build a clean draft from known fields only, so no recovery code or other extra data is kept. */
function sanitize(d: any, version: string): VoteDraft | null {
  if (!d || typeof d !== "object" || Array.isArray(d) || d.version !== version) return null;
  if (!d.ratings || typeof d.ratings !== "object" || Array.isArray(d.ratings)) return null;
  if (typeof d.savedAt !== "number" || !Number.isFinite(d.savedAt)) return null;
  if (Date.now() - d.savedAt >= VOTE_DRAFT_MAX_AGE) return null;
  const ratings: VoteDraft["ratings"] = {};
  for (const [id, entry] of Object.entries(d.ratings as Record<string, any>)) {
    if (!entry || typeof entry !== "object") continue;
    ratings[id] = {
      score: Number.isInteger(entry.score) && entry.score >= 0 && entry.score <= 10 ? entry.score : null,
      comment: str(entry.comment),
    };
  }
  return {
    version,
    country: str(d.country),
    region: str(d.region),
    road: str(d.road),
    ratings,
    unsupervised: d.unsupervised === "ja" || d.unsupervised === "nein" ? d.unsupervised : "",
    generalComment: str(d.generalComment),
    recovered: d.recovered === true || Boolean(str(d.recoveryCode)),
    savedAt: d.savedAt,
  };
}

function discard(s: DraftStorage, version: string): void {
  try {
    s.removeItem(voteDraftKey(version));
  } catch {
    /* storage blocked */
  }
}

export function saveVoteDraft(version: string, value: any, s: DraftStorage | null = storage()): boolean {
  if (!s || !version) return false;
  try {
    // Never copy the recovery code into the draft, even if the caller passes one.
    const draft = sanitize({ ...value, version, savedAt: Date.now() }, version);
    if (!draft) return false;
    draft.recovered = value.recovered === true;
    s.setItem(voteDraftKey(version), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function readVoteDraft(version: string, s: DraftStorage | null = storage()): VoteDraft | null {
  if (!s || !version) return null;
  try {
    const raw = s.getItem(voteDraftKey(version));
    if (!raw) return null;
    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      discard(s, version);
      return null;
    }
    const draft = sanitize(parsed, version);
    if (!draft) {
      discard(s, version);
      return null;
    }
    // Older drafts contained the recovery code: keep it only in its own storage and rewrite the draft.
    if (Object.prototype.hasOwnProperty.call(parsed, "recoveryCode")) {
      if (typeof parsed.recoveryCode === "string" && parsed.recoveryCode) {
        const key = "tadtracker.recoveryCode." + version;
        if (!s.getItem(key)) s.setItem(key, parsed.recoveryCode);
      }
      try {
        s.setItem(voteDraftKey(version), JSON.stringify(draft));
      } catch {
        discard(s, version);
      }
    }
    return draft;
  } catch {
    return null;
  }
}

export function clearVoteDraft(version: string, s: DraftStorage | null = storage()): void {
  if (!s || !version) return;
  discard(s, version);
}

/** Remove expired drafts and migrate older ones, including drafts for versions no longer offered. */
export function cleanupVoteDrafts(s: EnumerableStorage | null = storage()): void {
  if (!s) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const key = s.key(i);
      if (key && key.startsWith(VOTE_DRAFT_PREFIX)) keys.push(key);
    }
    for (const key of keys) readVoteDraft(key.slice(VOTE_DRAFT_PREFIX.length), s);
  } catch {
    /* storage blocked */
  }
}
