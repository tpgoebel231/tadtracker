import "./style.css";
import { mountLayout } from "./layout";
import { mountReadiness } from "./readiness";
import { currentSummaryVersion, mountSummaries } from "./summaries";

mountLayout("start");
const readiness = document.getElementById("readiness-widget");
mountReadiness(readiness);
if (readiness) {
  void mountSummaries((section) => {
    document.getElementById("home-summaries-loading")?.remove();
    const hero = readiness.closest(".hero");
    if (hero) hero.after(section);
    else readiness.after(section);
  }, false, currentSummaryVersion()).finally(() => {
    document.getElementById("home-summaries-loading")?.remove();
  });
}
