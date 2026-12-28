/** Comment counts from GET /api/tad?op=commentcounts: { counts: { general: n, c5: n, ... } }. */
export function parseCommentCounts(body: unknown): Record<string, number> | null {
  if (!body || typeof body !== "object") return null;
  const counts = (body as { counts?: unknown }).counts;
  if (!counts || typeof counts !== "object" || Array.isArray(counts)) return null;
  const out: Record<string, number> = {};
  for (const [id, value] of Object.entries(counts as Record<string, unknown>)) {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) out[id] = value;
  }
  return out;
}

/** Count for one criterion, or null when unknown (missing or invalid). */
export function commentCountFor(counts: Record<string, number> | null, id: string): number | null {
  if (!counts) return null;
  const value = counts[id];
  return typeof value === "number" ? value : null;
}
