import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const cases = [
  {
    "rel": "ueber/index.html",
    "heading": "So schützen wir die Bewertungen",
    "intro": "Du brauchst weder ein Konto noch eine Anmeldung, um mitzumachen. So sorgen wir dafür, dass die Bewertungen fair bleiben:",
    "items": [
      "Pro Gerät und Softwareversion zählt eine Bewertung. Wenn du dieselbe Version noch einmal bewertest, ersetzt deine neue Bewertung die frühere.",
      "Wir begrenzen, wie viele Bewertungen in kurzer Zeit über dieselbe Verbindung gesendet werden können. Deine IP-Adresse wird beim Bewerten nicht in lesbarer Form gespeichert und nur kurz für diese Begrenzung aufbewahrt.",
      "Jede Bewertung durchläuft automatisch eine Plausibilitätsprüfung: Es muss eine Mindestanzahl an Kriterien bewertet sein, und die Prüfung erkennt ungewöhnliche Muster.",
      "Die Ergebnisse sind öffentlich und transparent, sodass du dir die Daten jederzeit ansehen kannst."
    ],
    "before": "<h2>Kontakt</h2>"
  },
  {
    "rel": "en/about/index.html",
    "heading": "How we keep the ratings honest",
    "intro": "You don't need an account or a login to take part. Here's how we help keep the ratings fair:",
    "items": [
      "There is one rating per device and software version. If you rate the same version again, your new rating replaces your earlier one.",
      "We limit how many ratings can be sent from the same connection in a short time. When you submit a rating, your IP address is not stored in readable form and is only kept briefly for this limit.",
      "Every rating goes through an automatic plausibility check, which requires a minimum number of rated criteria and looks for unusual patterns.",
      "The results are public and transparent, so anyone can view the data."
    ],
    "before": "<h2>Contact</h2>"
  }
];

for (const c of cases) {
  test(c.rel + " briefly explains protection against misuse", () => {
    for (const dir of ["", "dist"]) {
      const file = path.join(root, dir, c.rel);
      if (dir && !fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, "utf8");
      const start = html.indexOf('<section class="card" id="misuse-protection">');
      assert.ok(start >= 0, file + ": missing protection section");
      assert.equal(html.split('id="misuse-protection"').length - 1, 1);
      const end = html.indexOf("</section>", start);
      const section = html.slice(start, end);
      assert.ok(section.includes("<h2>" + c.heading + "</h2>"));
      assert.ok(section.includes("<p>" + c.intro + "</p>"));
      const items = [...section.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]);
      assert.deepEqual(items, c.items);
      assert.ok(start < html.indexOf(c.before), file + ": section should precede Contact");
      const text = section.replace(/<[^>]+>/g, " ");
      assert.doesNotMatch(text, /[\d\u2013\u2014]/);
      assert.doesNotMatch(text, /HMAC|hash|moder/i);
      assert.doesNotMatch(section, /<a\b/i);
      if (c.rel.startsWith("ueber/")) assert.doesNotMatch(text, /(?<![\p{L}])(?:Sie|Ihnen|Ihre?[a-z]*)(?![\p{L}])/u);
    }
  });
}
