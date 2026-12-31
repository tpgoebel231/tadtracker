import { mountConsent } from "./analytics";
import { cleanupVoteDrafts } from "./vote-draft";
import { THEME_TOGGLE_HTML, mountTheme } from "./theme";
import {
  FLAG_DE_SVG, FLAG_NL_SVG, FLAG_UK_SVG, NAV_LABELS, PAGE_PATHS, type PageId, UI, getLang,
} from "./i18n";

const MARK = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M3 19c4-1 5-9 10-9s5 6 10 4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="13" r="2.5" fill="#FFD166"/></svg>';

const PAGE_ORDER: PageId[] = ["start", "bewerten", "bewertungen", "rollout", "ueber"];

export function mountLayout(page: PageId) {
  const lang = getLang();
  const t = UI[lang];
  const depthNum = Number(document.body.dataset.depth || "0");
  const prefix = depthNum === 0 ? "./" : "../".repeat(depthNum);
  const toRoot = (p: string) => prefix + (p ? p + "/" : "");

  if (location.hostname.endsWith("github.io")) {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
  }

  const deHref = toRoot(PAGE_PATHS.de[page]);
  const enHref = toRoot(PAGE_PATHS.en[page]);
  const nlHref = toRoot(PAGE_PATHS.nl[page]);

  const langSwitcher =
    '<div class="lang-switch" role="group" aria-label="' + t.langAria + '">' +
    '<a class="lang-btn' + (lang === "de" ? " active" : "") + '" href="' + deHref + '" hreflang="de" lang="de" aria-label="DE, Deutsch"' + (lang === "de" ? ' aria-current="true"' : "") + ">" + FLAG_DE_SVG + '<span class="lang-code">DE</span></a>' +
    '<a class="lang-btn' + (lang === "en" ? " active" : "") + '" href="' + enHref + '" hreflang="en" lang="en" aria-label="EN, English"' + (lang === "en" ? ' aria-current="true"' : "") + ">" + FLAG_UK_SVG + '<span class="lang-code">EN</span></a>' +
    '<a class="lang-btn' + (lang === "nl" ? " active" : "") + '" href="' + nlHref + '" hreflang="nl" lang="nl" aria-label="NL, Nederlands"' + (lang === "nl" ? ' aria-current="true"' : "") + ">" + FLAG_NL_SVG + '<span class="lang-code">NL</span></a>' +
    "</div>";

  const homeHref = toRoot(PAGE_PATHS[lang].start);
  const header = document.getElementById("site-header")!;
  header.innerHTML =
    '<div class="wrap nav">' +
    '<a class="logo" href="' + homeHref + '" aria-label="' + t.logoAria + '"><span class="mark">' + MARK + '</span><span>TAD <span class="t">Tracker</span></span></a>' +
    '<div class="nav-right">' +
    langSwitcher +
    THEME_TOGGLE_HTML +
    '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-tabs" aria-label="' + t.menuAria + '">☰</button>' +
    "</div>" +
    '<ul class="tabs" id="site-tabs">' +
    PAGE_ORDER.map((id) =>
      '<li><a href="' + toRoot(PAGE_PATHS[lang][id]) + '"' + (id === page ? ' aria-current="page"' : "") + ">" + NAV_LABELS[lang][id] + "</a></li>",
    ).join("") +
    "</ul></div>";

  mountTheme(header);
  cleanupVoteDrafts();
  const btn = header.querySelector<HTMLButtonElement>(".menu-btn")!;
  const tabs = header.querySelector<HTMLElement>(".tabs")!;
  btn.addEventListener("click", () => {
    const open = tabs.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });

  const footer = document.getElementById("site-footer")!;
  const ft = lang === "en"
    ? { about: "About", contact: "Contact", discord: "Discord", top: "Back to top" }
    : lang === "nl"
      ? { about: "Over", contact: "Contact", discord: "Discord", top: "Naar boven" }
      : { about: "Über", contact: "Kontakt", discord: "Discord", top: "Nach oben" };
  footer.innerHTML =
    '<div class="wrap"><span>' + t.footerPrefix + '<a href="https://techtalktobi.com/">Tobias Goebel</a></span>' +
    '<span class="foot-links">' +
    '<a href="' + toRoot(PAGE_PATHS[lang].ueber) + '">' + ft.about + "</a>" +
    '<a href="mailto:tobias+TAD@mail.grokbot.com">' + ft.contact + "</a>" +
    '<a href="https://discord.gg/BXxCesG2d" target="_blank" rel="noopener noreferrer">' + ft.discord + "</a>" +
    '<a href="' + toRoot(PAGE_PATHS[lang].privacy) + '">' + t.privacy + '</a><a href="#consent-banner" data-consent-open>' + t.cookieSettings + "</a>" +
    '<a href="#inhalt" class="back-to-top" data-back-to-top>' + ft.top + " ↑</a>" +
    "</span></div>";
  footer.querySelector("[data-back-to-top]")?.addEventListener("click", (e) => {
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  document.querySelectorAll<HTMLAnchorElement>("[data-root]").forEach((a) => {
    const target = a.getAttribute("data-root") || "";
    a.setAttribute("href", toRoot(target));
  });
  mountConsent();
}
