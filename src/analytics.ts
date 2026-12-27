// Google Analytics 4 consent banner and event helpers for the TAD Tracker.
// The gtag.js tag and the Consent Mode v2 defaults (all storage denied) are in each page's <head>.
export const CONSENT_KEY = "tad.analyticsConsent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readChoice(): string {
  try {
    return localStorage.getItem(CONSENT_KEY) || "";
  } catch {
    return "";
  }
}

function saveChoice(value: string) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage blocked: the choice lasts for this page view only */
  }
}

function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, "." + host, ".tadtracker.org"];
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0].trim();
    if (!/^_ga/.test(name)) return;
    domains.forEach((d) => {
      document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
    });
  });
}

function updateConsent(granted: boolean) {
  try {
    window.gtag?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
  } catch {
    /* analytics must never break the page */
  }
}

export function trackEvent(name: string, params: Record<string, string> = {}) {
  try {
    window.gtag?.("event", name, params);
  } catch {
    /* analytics must never break the page */
  }
}

function reserveSpace(banner: HTMLElement) {
  // Keep the page content (for example the submit button) scrollable above the banner.
  const apply = () => {
    document.body.style.paddingBottom = banner.hidden ? "" : banner.offsetHeight + "px";
  };
  apply();
  window.addEventListener("resize", apply);
  new MutationObserver(apply).observe(banner, { attributes: true, attributeFilter: ["hidden"] });
}

export function mountConsent() {
  const banner = document.getElementById("consent-banner");
  if (!banner) return;
  const choice = readChoice();
  if (choice !== "granted" && choice !== "denied") banner.hidden = false;
  reserveSpace(banner);

  banner.querySelectorAll<HTMLButtonElement>("[data-consent]").forEach((b) => {
    b.addEventListener("click", () => {
      const granted = b.dataset.consent === "granted";
      saveChoice(granted ? "granted" : "denied");
      banner.hidden = true;
      updateConsent(granted);
      if (!granted) clearAnalyticsCookies();
    });
  });

  document.querySelectorAll<HTMLElement>("[data-consent-open]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      banner.hidden = false;
      banner.querySelector<HTMLButtonElement>("[data-consent]")?.focus();
    });
  });
}
