import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

for (const rel of ["bewerten/index.html", "en/rate/index.html"]) {
  test(rel + " removes recovery codes from the URL before Google Analytics loads", () => {
    const html = fs.readFileSync(new URL("../" + rel, import.meta.url), "utf8");
    const marker = html.indexOf("// Keep personal recovery codes out of analytics page URLs.");
    const ga = html.indexOf("https://www.googletagmanager.com/gtag/js");
    assert.ok(marker > 0 && marker < ga);
    const start = html.lastIndexOf("<script>", marker) + "<script>".length;
    const end = html.indexOf("</script>", marker);
    const window = {};
    let replaced = "";
    const ctx = {
      window,
      URL,
      location: { href: "https://tadtracker.org/" + rel + "?code=TAD-0000-0000-0000&version=tad-14.3.13#inhalt" },
      history: { state: null, replaceState: (_s, _t, url) => { replaced = url; } },
    };
    vm.runInNewContext(html.slice(start, end), ctx);
    assert.equal(window.tadRecoveryUrlCode, "TAD-0000-0000-0000");
    assert.equal(replaced, "/" + rel + "?version=tad-14.3.13#inhalt");
  });
}
