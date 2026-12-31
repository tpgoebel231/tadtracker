import { DEFAULT_VERSIONS, apiOrigin, esc, versionLabel } from "./data";
import { PAGE_PATHS, type Lang, getLang, usesDecimalComma } from "./i18n";

const NA: Record<Lang, string> = { de: "k. A.", en: "N/A", nl: "n.v.t." };

function pick(lang: Lang, texts: Record<Lang, string>): string {
  return texts[lang];
}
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
      label: pick(lang, { de: "Noch keine Stimmen", en: "No votes yet", nl: "Nog geen stemmen" }),
      detail: pick(lang, { de: "Gib die erste Bewertung ab.", en: "Be the first to submit a rating.", nl: "Geef de eerste beoordeling." }),
      percentText: pick(lang, NA),
      barWidth: 0,
    };
  }
  if (hidden || jaPercent == null || Number.isNaN(Number(jaPercent))) {
    return {
      tone: "empty",
      label: pick(lang, { de: "Zu wenige Stimmen", en: "Too few votes", nl: "Te weinig stemmen" }),
      detail: pick(lang, {
        de: `n = ${total}, mehr Stimmen für ein Urteil nötig.`,
        en: `n = ${total}, more votes needed for a verdict.`,
        nl: `n = ${total}, er zijn meer stemmen nodig voor een uitspraak.`,
      }),
      percentText: pick(lang, NA),
      barWidth: 0,
    };
  }
  const pct = Math.max(0, Math.min(100, Number(jaPercent)));
  const percentText = usesDecimalComma(lang) ? `${pct.toFixed(1).replace(".", ",")} %` : `${pct.toFixed(1)}%`;
  const detail = pick(lang, {
    de: `${ja} von ${total} ${total === 1 ? "Stimme sagt" : "Stimmen sagen"} Ja`,
    en: `${ja} of ${total} ${total === 1 ? "voter says" : "voters say"} Yes`,
    nl: `${ja} van de ${total} ${total === 1 ? "bestuurder zegt" : "bestuurders zeggen"} ja`,
  });

  if (pct < 25) {
    return {
      tone: "low",
      label: pick(lang, { de: "Nicht bereit", en: "Not ready", nl: "Niet klaar" }),
      detail,
      percentText,
      barWidth: pct,
    };
  }
  if (pct < 50) {
    return {
      tone: "midlow",
      label: pick(lang, { de: "Noch nicht bereit", en: "Not ready yet", nl: "Nog niet klaar" }),
      detail,
      percentText,
      barWidth: pct,
    };
  }
  if (pct < 75) {
    return {
      tone: "mid",
      label: pick(lang, { de: "Geteiltes Bild", en: "Mixed verdict", nl: "Verdeelde meningen" }),
      detail,
      percentText,
      barWidth: pct,
    };
  }
  return {
    tone: "high",
    label: pick(lang, { de: "Bereit", en: "Ready", nl: "Klaar" }),
    detail,
    percentText,
    barWidth: pct,
  };
}

export async function mountReadiness(root: HTMLElement | null) {
  if (!root) return;
  const lang = getLang();
  const ratingsHref = "./" + PAGE_PATHS[lang].bewertungen.split("/").pop() + "/";
  const titleText = pick(lang, { de: "Bereit für Unsupervised?", en: "Unsupervised Readiness", nl: "Klaar voor Unsupervised?" });
  const subText = pick(lang, {
    de: "Anteil der Fahrer, die TAD für bereit zum Fahren ohne Aufsicht halten",
    en: "Share of drivers who think TAD is ready to drive without supervision",
    nl: "Percentage bestuurders dat vindt dat TAD al zonder toezicht kan rijden",
  });
  const linkText = pick(lang, { de: "Alle Bewertungen ansehen", en: "View full ratings", nl: "Bekijk alle beoordelingen" });

  root.innerHTML =
    '<div class="card readiness-card skeleton-readiness" aria-live="polite">' +
    '<p class="readiness-kicker">' + esc(titleText) + "</p>" +
    '<div class="skeleton-line skeleton-big" aria-hidden="true"></div>' +
    '<p class="readiness-meta">' + pick(lang, { de: "Aktuelles Community-Urteil wird geladen...", en: "Loading live community verdict...", nl: "Het laatste oordeel van de community wordt geladen..." }) + "</p>" +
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
      '<span class="readiness-ver">' + esc(pick(lang, { de: "Aktuelle Version: ", en: "Current version: ", nl: "Huidige versie: " }) + vLabel) + "</span>" +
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
          esc(pick(lang, { de: "Bewertungen anderer Softwareversionen ansehen", en: "See ratings for other software versions", nl: "Bekijk beoordelingen van andere softwareversies" })) + "</a>"
        : "") +
      "</div>";
  } catch {
    root.innerHTML =
      '<div class="card readiness-card tone-empty">' +
      '<p class="readiness-kicker">' + esc(titleText) + "</p>" +
      '<p class="readiness-pct">' + pick(lang, NA) + "</p>" +
      '<p class="readiness-meta">' + pick(lang, { de: "Aktuelles Urteil ist gerade nicht verfügbar.", en: "Live verdict is currently unavailable.", nl: "Het laatste oordeel is op dit moment niet beschikbaar." }) + "</p>" +
      '<a class="readiness-link" href="' + ratingsHref + '">' + esc(linkText) + " →</a>" +
      "</div>";
  }
}
