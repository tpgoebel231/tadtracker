import { mountConsent } from "./analytics";
const MARK = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M3 19c4-1 5-9 10-9s5 6 10 4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="13" r="2.5" fill="#FFD166"/></svg>';

const PAGES = [
  { id: "start", label: "Start", href: "" },
  { id: "bewerten", label: "Bewerten", href: "bewerten" },
  { id: "bewertungen", label: "Bewertungen", href: "bewertungen" },
  { id: "ueber", label: "Über", href: "ueber" },
];

export function mountLayout(page) {
  const depth = document.body.dataset.depth === "1" ? "../" : "./";
  const root = (p) => depth + p + (p ? "/" : "");
  if (location.hostname.endsWith("github.io")) {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
  }
  const header = document.getElementById("site-header");
  header.innerHTML =
    '<div class="wrap nav">' +
    '<a class="logo" href="' + root("") + '" aria-label="TAD Tracker, Startseite"><span class="mark">' + MARK + '</span><span>TAD <span class="t">Tracker</span></span></a>' +
    '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-tabs" aria-label="Menü">☰</button>' +
    '<ul class="tabs" id="site-tabs">' +
    PAGES.map((p) => '<li><a href="' + root(p.href) + '"' + (p.id === page ? ' aria-current="page"' : "") + ">" + p.label + "</a></li>").join("") +
    "</ul></div>";
  const btn = header.querySelector(".menu-btn");
  const tabs = header.querySelector(".tabs");
  btn.addEventListener("click", () => {
    const open = tabs.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });

  const footer = document.getElementById("site-footer");
  footer.innerHTML =
    '<div class="wrap"><span>TAD Tracker · ein Community-Projekt von <a href="https://techtalktobi.com/">Tobias Goebel</a></span>' +
    '<span class="foot-links"><a href="https://techtalktobi.com/de/privacy">Datenschutz</a><a href="#consent-banner" data-consent-open>Cookie-Einstellungen</a></span></div>';

  document.querySelectorAll("[data-root]").forEach((a) => {
    a.setAttribute("href", root(a.getAttribute("data-root")));
  });
  mountConsent();
}
