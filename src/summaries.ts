import { DEFAULT_VERSIONS, TAD_CRITERIA, apiOrigin } from "./data";
import { type Lang, criterionText, getLang, groupLabel } from "./i18n";
import { parseSummaries, summaryLabel, summaryMeta } from "./summaries-data";
import { currentVersion, versionsFromConfig } from "./versions";

let resolveConfig: (config: any) => void = () => undefined;
const configPromise = new Promise<any>((resolve) => { resolveConfig = resolve; });

/** Pass on the config response the page already loads, so no extra config request is needed. */
export function provideSummaryConfig(config: any): void {
  resolveConfig(config || null);
}

let fetched = false;
const requested = new Set<string>();

function el(tag: string, className: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export async function mountSummaries(attach: (section: HTMLElement) => void, allRegions = false, initialVersion?: Promise<string>): Promise<void> {
  if (fetched && !initialVersion) return;
  fetched = true;
  const lang: Lang = getLang();
  try {
    const version = initialVersion ? await initialVersion : DEFAULT_VERSIONS[0].id;
    if (requested.has(version)) return;
    requested.add(version);
    const params = new URLSearchParams({ op: "summaries", version, lang });
    const response = await fetch(apiOrigin() + "/api/tad?" + params.toString());
    if (!response.ok) return;
    const summaries = parseSummaries(await response.json());
    if (!summaries.length) return;
    const config = await configPromise;

    const section = document.createElement("section");
    section.className = "community-summaries" + (allRegions ? " in-results" : "");
    section.id = "community-summaries";
    section.dataset.version = version;
    section.setAttribute("aria-labelledby", "community-summaries-title");
    const title = el("h2", "", lang === "en" ? "What the community says" : "Was die Community sagt");
    title.id = "community-summaries-title";
    section.appendChild(title);
    if (allRegions) {
      section.appendChild(el("p", "community-summaries-note", lang === "en"
        ? "These summaries cover all countries and regions for this version."
        : "Diese Zusammenfassungen beziehen sich auf alle Länder und Regionen für diese Version."));
    }
    const grid = el("div", "community-summaries-grid", "");
    const fallback = (id: string) => {
      const group = groupLabel(id, lang);
      if (group !== id) return group;
      const criterion = TAD_CRITERIA.find((c) => c.id === id);
      return criterion ? criterionText(criterion.id, criterion.text, lang) : id;
    };
    for (const item of summaries) {
      const article = document.createElement("details");
      article.className = "card community-summary";
      article.dataset.section = item.section;
      article.open = grid.childElementCount === 0;
      const heading = el("summary", "community-summary-toggle", "");
      heading.appendChild(el("h3", "", summaryLabel(item.section, config, lang, fallback)));
      article.appendChild(heading);
      article.appendChild(el("p", "community-summary-text", item.text));
      article.appendChild(el("p", "community-summary-meta", summaryMeta(item, lang)));
      grid.appendChild(article);
    }
    section.appendChild(grid);
    attach(section);
  } catch {
    /* Summaries are optional: show nothing if they cannot be loaded. */
  }
}

/** Home page: the current version from the config the readiness counter already loads. */
export async function currentSummaryVersion(): Promise<string> {
  const config = await configPromise;
  return currentVersion(versionsFromConfig(config, DEFAULT_VERSIONS), config).id;
}
