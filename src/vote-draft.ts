/** Unsaved rating form entries after a failed save, stored per software version. */
export const VOTE_DRAFT_PREFIX = "tadtracker.voteDraft.";

type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type VoteDraft = {
  version: string;
  country: string;
  region: string;
  road: string;
  ratings: Record<string, { score: number | null; comment: string }>;
  unsupervised: string;
  generalComment: string;
  recoveryCode: string;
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

export function saveVoteDraft(version: string, value: any, s: DraftStorage | null = storage()): boolean {
  if (!s || !version) return false;
  try {
    const ratings: VoteDraft["ratings"] = {};
    if (value?.ratings && typeof value.ratings === "object") {
      for (const [id, entry] of Object.entries(value.ratings as Record<string, any>)) {
        if (!entry || typeof entry !== "object") continue;
        ratings[id] = {
          score: Number.isInteger(entry.score) && entry.score >= 0 && entry.score <= 10 ? entry.score : null,
          comment: str(entry.comment),
        };
      }
    }
    const previous = readVoteDraft(version, s);
    const draft: VoteDraft = {
      version,
      country: str(value.country),
      region: str(value.region),
      road: str(value.road),
      ratings,
      unsupervised: value.unsupervised === "ja" || value.unsupervised === "nein" ? value.unsupervised : "",
      generalComment: str(value.generalComment),
      recoveryCode: str(value.recoveryCode),
      savedAt: Math.max(Date.now(), (previous?.savedAt ?? 0) + 1),
    };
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
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object" || Array.isArray(d) || d.version !== version) return null;
    if (!d.ratings || typeof d.ratings !== "object" || Array.isArray(d.ratings)) return null;
    return d as VoteDraft;
  } catch {
    return null;
  }
}

export function clearVoteDraft(version: string, s: DraftStorage | null = storage()): void {
  if (!s || !version) return;
  try {
    s.removeItem(voteDraftKey(version));
  } catch {
    /* storage blocked */
  }
}

/** Most recently saved draft among the available versions. */
export function latestVoteDraft(versions: string[], s: DraftStorage | null = storage()): VoteDraft | null {
  let latest: VoteDraft | null = null;
  for (const version of versions) {
    const d = readVoteDraft(version, s);
    if (d && (!latest || Number(d.savedAt) >= Number(latest.savedAt))) latest = d;
  }
  return latest;
}
