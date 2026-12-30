type Theme = "light" | "dark";

const LABELS: Record<string, { dark: string; light: string }> = {
  de: { dark: "Dunkles Design", light: "Helles Design" },
  en: { dark: "Dark mode", light: "Light mode" },
  nl: { dark: "Donkere modus", light: "Lichte modus" },
};

export const THEME_TOGGLE_HTML =
  '<button class="theme-toggle" type="button" aria-label="Dunkles Design" title="Dunkles Design">' +
  '<svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
  '<svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>' +
  "</button>";

export function mountTheme(header: HTMLElement) {
  const button = header.querySelector<HTMLButtonElement>(".theme-toggle");
  if (!button) return;
  const root = document.documentElement;
  const labels = LABELS[root.lang.toLowerCase().split("-")[0]] || LABELS.de;

  function apply(theme: Theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#151A28" : "#FFF8F1");
    const label = theme === "dark" ? labels.light : labels.dark;
    button!.setAttribute("aria-label", label);
    button!.setAttribute("title", label);
  }

  apply(root.dataset.theme === "dark" ? "dark" : "light");
  button.addEventListener("click", () => {
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("tad.theme", next); } catch { /* Keep the choice for this page if storage is blocked. */ }
  });
  window.addEventListener("storage", (e) => {
    if (e.key === "tad.theme" || e.key === null) apply(e.newValue === "dark" ? "dark" : "light");
  });
  // Pages restored from the back/forward cache may hold an outdated theme.
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    try { apply(localStorage.getItem("tad.theme") === "dark" ? "dark" : "light"); } catch { /* Storage unavailable. */ }
  });
}
