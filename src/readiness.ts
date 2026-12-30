import { DEFAULT_VERSIONS, apiOrigin, esc, versionLabel } from "./data";
import { type Lang, getLang } from "./i18n";
import { provideSummaryConfig } from "./summaries";
import { currentVersion, versionsFromConfig } from "./versions";

export type ReadinessTone = "empty" | "low" | "midlow" | "mid" | "high";

export interface ReadinessVerdict {
  tone: ReadinessTone;
  label: string;
  detail: string;
  percentText: string;
  barWidth: number;
}

/**
 * Verdict thresholds for Unsupervised Readiness (share of "Ja" / "Yes" answers):
 * - 0 votes or hidden: empty ("Noch keine Stimmen" / "No votes yet", or "Zu wenige Stimmen" / "Too few votes")
 * - < 25%: low ("Nicht bereit" / "Not ready")
 * - 25% to < 50%: midlow ("Noch nicht bereit" / "Not ready yet")
 * - 50% to < 75%: mid ("Geteiltes Bild" / "Mixed verdict")
 * - >= 75%: high ("Bereit" / "Ready")
 */
export function getReadinessVerdict(
  jaPercent: number | null | undefined,
  ja: number,
  total: number,
  hidden: boolean,
  lang: Lang,
): ReadinessVerdict {
  if (!total || total <= 0) {
    return {
      tone: "empty",
      label: lang === "en" ? "No votes yet" : "Noch keine Stimmen",
      detail: lang === "en" ? "Be the first to submit a rating." : "Gib die erste Bewertung ab.",
      percentText: lang === "en" ? "N/A" : "k. A.",
      barWidth: 0,
    };
  }
  if (hidden || jaPercent == null || Number.isNaN(Number(jaPercent))) {
    return {
      tone: "empty",
      label: lang === "en" ? "Too few votes" : "Zu wenige Stimmen",
      detail: lang === "en" ? `n = ${total}, more votes needed for a verdict.` : `n = ${total}, mehr Stimmen für ein Urteil nötig.`,
      percentText: lang === "en" ? "N/A" : "k. A.",
      barWidth: 0,
    };
  }
  const pct = Math.max(0, Math.min(100, Number(jaPercent)));
  const percentText = lang === "en" ? `${pct.toFixed(1)}%` : `${pct.toFixed(1).replace(".", ",")} %`;
  const detail = lang === "en"
    ? `${ja} of ${total} ${total === 1 ? "voter says" : "voters say"} Yes`
    : `${ja} von ${total} ${total === 1 ? "Stimme sagt" : "Stimmen sagen"} Ja`;

  if (pct < 25) {
    return {
      tone: "low",
      label: lang === "en" ? "Not ready" : "Nicht bereit",
      detail,
      percentText,
      barWidth: pct,
    };
  }
  if (pct < 50) {
    return {
      tone: "midlow",
      label: lang === "en" ? "Not ready yet" : "Noch nicht bereit",
      detail,
      percentText,
      barWidth: pct,
    };
  }
  if (pct < 75) {
    return {
      tone: "mid",
      label: lang === "en" ? "Mixed verdict" : "Geteiltes Bild",
      detail,
      percentText,
      barWidth: pct,
    };
  }
  return {
    tone: "high",
    label: lang === "en" ? "Ready" : "Bereit",
    detail,
    percentText,
    barWidth: pct,
  };
}

export async function mountReadiness(root: HTMLElement | null) {
  if (!root) return;
  const lang = getLang();
  const ratingsHref = lang === "en" ? "./ratings/" : "./bewertungen/";
  const titleText = lang === "en" ? "Unsupervised Readiness" : "Bereit für Unsupervised?";
  const subText = lang === "en"
    ? "Share of drivers who think TAD is ready to drive without supervision"
    : "Anteil der Fahrer, die TAD für bereit zum Fahren ohne Aufsicht halten";
  const linkText = lang === "en" ? "View full ratings" : "Alle Bewertungen ansehen";

  root.innerHTML =
    '<div class="card readiness-card" aria-live="polite">' +
    '<p class="readiness-kicker">' + esc(titleText) + "</p>" +
    '<p class="readiness-pct is-loading">...</p>' +
    '<p class="readiness-meta">' + (lang === "en" ? "Loading live community verdict..." : "Aktuelles Community-Urteil wird geladen...") + "</p>" +
    "</div>";

  try {
    let version = DEFAULT_VERSIONS[0];
    let versions = DEFAULT_VERSIONS;
    try {
      const cfgRes = await fetch(apiOrigin() + "/api/tad?op=config");
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        provideSummaryConfig(cfg);
        versions = versionsFromConfig(cfg, DEFAULT_VERSIONS);
        version = currentVersion(versions, cfg);
      }
    } catch {
      /* fallback to default version */
    } finally {
      provideSummaryConfig(null);
    }
    const res = await fetch(apiOrigin() + "/api/tad?op=results&version=" + encodeURIComponent(version.id));
    if (!res.ok) throw new Error("fetch failed");
    const data = await res.json();
    const u = data.unsupervised || { ja: 0, nein: 0, total: 0, jaPercent: null, hidden: false };
    const verdict = getReadinessVerdict(u.jaPercent, Number(u.ja || 0), Number(u.total || 0), Boolean(u.hidden), lang);
    const vLabel = versionLabel(version, "");

    root.innerHTML =
      '<div class="card readiness-card tone-' + verdict.tone + '" aria-live="polite">' +
      '<div class="readiness-top">' +
      '<span class="readiness-kicker">' + esc(titleText) + "</span>" +
      '<span class="readiness-ver">' + esc((lang === "en" ? "Current version: " : "Aktuelle Version: ") + vLabel) + "</span>" +
      "</div>" +
      '<p class="readiness-pct">' + esc(verdict.percentText) + "</p>" +
      '<p class="readiness-badge tone-' + verdict.tone + '">' + esc(verdict.label) + "</p>" +
      '<div class="readiness-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(verdict.barWidth) + '" aria-label="' + esc(titleText) + '">' +
      '<div class="readiness-fill tone-' + verdict.tone + '" style="width:' + verdict.barWidth + '%"></div>' +
      "</div>" +
      '<p class="readiness-meta">' + esc(verdict.detail) + "</p>" +
      '<p class="readiness-sub">' + esc(subText) + "</p>" +
      '<a class="readiness-link" href="' + ratingsHref + '">' + esc(linkText) + " →</a>" +
      (versions.length > 1
        ? '<a class="readiness-other" id="readiness-other-versions" href="' + esc(ratingsHref + "?version=" + encodeURIComponent(versions.find((v) => v.id !== version.id).id)) + '">' +
          esc(lang === "en" ? "See ratings for other software versions" : "Bewertungen anderer Softwareversionen ansehen") + "</a>"
        : "") +
      "</div>";
  } catch {
    root.innerHTML =
      '<div class="card readiness-card tone-empty">' +
      '<p class="readiness-kicker">' + esc(titleText) + "</p>" +
      '<p class="readiness-pct">' + (lang === "en" ? "N/A" : "k. A.") + "</p>" +
      '<p class="readiness-meta">' + (lang === "en" ? "Live verdict is currently unavailable." : "Aktuelles Urteil ist gerade nicht verfügbar.") + "</p>" +
      '<a class="readiness-link" href="' + ratingsHref + '">' + esc(linkText) + " →</a>" +
      "</div>";
  }
}
