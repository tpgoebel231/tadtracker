export type Lang = "de" | "en" | "nl";

export function getLang(): Lang {
  const lang = document.documentElement.lang.toLowerCase();
  if (lang.startsWith("nl")) return "nl";
  return lang.startsWith("en") ? "en" : "de";
}

/** Dutch uses a comma as decimal separator, like German. */
export function usesDecimalComma(lang: Lang): boolean {
  return lang !== "en";
}

export type PageId = "start" | "bewerten" | "bewertungen" | "rollout" | "ueber" | "privacy";

// Route paths relative to site root (empty string = root /)
export const PAGE_PATHS: Record<Lang, Record<PageId, string>> = {
  de: {
    start: "",
    bewerten: "bewerten",
    bewertungen: "bewertungen",
    rollout: "rollout",
    ueber: "ueber",
    privacy: "datenschutz",
  },
  en: {
    start: "en",
    bewerten: "en/rate",
    bewertungen: "en/ratings",
    rollout: "en/rollout",
    ueber: "en/about",
    privacy: "en/privacy",
  },
  nl: {
    start: "nl",
    bewerten: "nl/beoordelen",
    bewertungen: "nl/beoordelingen",
    rollout: "nl/rollout",
    ueber: "nl/over",
    privacy: "nl/privacy",
  },
};

export const NAV_LABELS: Record<Lang, Record<PageId, string>> = {
  de: {
    start: "Start",
    bewerten: "Bewerten",
    bewertungen: "Bewertungen",
    rollout: "Rollout",
    ueber: "Über",
    privacy: "Datenschutz",
  },
  en: {
    start: "Home",
    bewerten: "Rate",
    bewertungen: "Ratings",
    rollout: "Rollout",
    ueber: "About",
    privacy: "Privacy",
  },
  nl: {
    start: "Home",
    bewerten: "Beoordelen",
    bewertungen: "Beoordelingen",
    rollout: "Uitrol",
    ueber: "Over",
    privacy: "Privacy",
  },
};

// Crisp inline SVG flags (avoid emoji flags which render as text on Windows/Linux)
export const FLAG_DE_SVG =
  '<svg class="flag-svg" width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">' +
  '<rect width="20" height="4.67" y="0" fill="#1F1F1F"/>' +
  '<rect width="20" height="4.67" y="4.67" fill="#DD0000"/>' +
  '<rect width="20" height="4.67" y="9.33" fill="#FFCE00"/>' +
  "</svg>";

export const FLAG_UK_SVG =
  '<svg class="flag-svg" width="20" height="14" viewBox="0 0 60 42" aria-hidden="true">' +
  '<rect width="60" height="42" fill="#012169"/>' +
  '<path d="M0,0 L60,42 M60,0 L0,42" stroke="#FFF" stroke-width="8"/>' +
  '<path d="M0,0 L60,42 M60,0 L0,42" stroke="#C8102E" stroke-width="4"/>' +
  '<path d="M30,0 V42 M0,21 H60" stroke="#FFF" stroke-width="12"/>' +
  '<path d="M30,0 V42 M0,21 H60" stroke="#C8102E" stroke-width="7"/>' +
  "</svg>";

export const FLAG_NL_SVG =
  '<svg class="flag-svg" width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">' +
  '<rect width="20" height="14" fill="#21468B"/>' +
  '<rect width="20" height="4.67" y="0" fill="#AE1C28"/>' +
  '<rect width="20" height="4.67" y="4.67" fill="#FFFFFF"/>' +
  "</svg>";

export const GROUP_LABELS: Record<Lang, Record<string, string>> = {
  de: {
    Standardsituationen: "Standardsituationen",
    Ausnahmesituationen: "Ausnahmesituationen",
    Gesamtwertungen: "Gesamtwertungen",
  },
  en: {
    Standardsituationen: "Standard situations",
    Ausnahmesituationen: "Edge cases",
    Gesamtwertungen: "Overall ratings",
  },
  nl: {
    Standardsituationen: "Dagelijkse rijsituaties",
    Ausnahmesituationen: "Uitzonderlijke situaties",
    Gesamtwertungen: "Algemeen oordeel",
  },
};

export const CRITERION_EN: Record<string, string> = {
  c5: "Safe driving at an appropriate speed (respecting signs, road conditions and traffic)",
  c6: "Smooth and safe lane changes in moderate traffic",
  c7: "Smooth and safe lane changes in heavy traffic (bumper to bumper)",
  c8: "Smooth and safe right and left turns",
  c9: "Smooth and safe left turns across multiple lanes with oncoming traffic",
  c10: "Smooth and safe driving through hairpin bends",
  c11: "Smooth and safe stopping and accelerating",
  c12: "Smooth and safe behaviour at stop signs",
  c13: "Smooth and safe driving through roundabouts",
  c14: "Smooth and safe reaction to slowing traffic ahead",
  c15: "Smooth and safe merging onto busy expressways or highways",
  c16: "Smooth and safe reaction to cars merging into your lane",
  c17: "Smooth and safe behaviour around pedestrians",
  c18: "Correct behaviour at red traffic lights",
  c19: "Correct use of turn signals",
  c20: "Correct behaviour at flashing amber or out-of-order traffic lights",
  c21: "Correct lane selection and navigation planning",
  c22: "Reliable automatic pull-away after activation",
  c23: "Reliable automatic parking at the end of a trip",
  c24: "Prompt and safe parking into spaces (Auto Park)",
  c25: "Considerate and safe vehicle positioning when stopped",
  c26: "Smooth and safe pothole avoidance",
  c27: "Smooth and safe U-turns",
  c28: "Sensible and safe navigation through car parks",
  c29: "Smooth and safe navigation through roadworks and barriers",
  c30: "Smooth and safe reaction to blocked lanes ahead (city traffic)",
  c31: "Smooth and safe reaction to blocked lanes ahead (highway)",
  c32: "Smooth and safe avoidance of obstacles ahead (animals, objects, parked cars)",
  c33: "Smooth and safe puddle avoidance",
  c34: "Smooth and safe reversing for corrections",
  c35: "Correct behaviour around emergency vehicles",
  c36: "Correct behaviour when traffic is directed by police or hand signals",
  c37: "Smooth and safe waiting for a vehicle reversing into a space ahead, keeping timely distance",
  c39: "Trips without pressing the accelerator pedal",
  c40: "Trips without necessary interventions",
  c41: "Driving in rain",
  c42: "Driving at night",
  c43: "Appropriate driver monitoring",
};

export const CRITERION_NL: Record<string, string> = {
  c5: "Veilig rijden met een gepaste snelheid (afgestemd op verkeersborden, wegomstandigheden en verkeer)",
  c6: "Soepel en veilig wisselen van rijstrook bij matig druk verkeer",
  c7: "Soepel en veilig wisselen van rijstrook in druk verkeer (bumper aan bumper)",
  c8: "Soepel en veilig rechts en links afslaan",
  c9: "Soepel en veilig links afslaan over meerdere rijstroken bij tegemoetkomend verkeer",
  c10: "Soepel en veilig door haarspeldbochten rijden",
  c11: "Soepel en veilig stoppen en optrekken",
  c12: "Soepel en veilig stoppen en weer optrekken bij stopborden",
  c13: "Soepel en veilig over rotondes rijden",
  c14: "Soepel en veilig reageren op verkeer voor je dat afremt",
  c15: "Soepel en veilig invoegen op drukke autowegen of snelwegen",
  c16: "Soepel en veilig reageren als andere auto's invoegen op jouw rijstrook",
  c17: "Soepel en veilig rijden in de buurt van voetgangers",
  c18: "Correct handelen bij rood licht",
  c19: "Correct richting aangeven",
  c20: "Correct handelen bij knipperende oranje of defecte verkeerslichten",
  c21: "Tijdig voorsorteren en de juiste rijstrook kiezen voor je route",
  c22: "Betrouwbaar automatisch wegrijden na activering",
  c23: "Betrouwbaar automatisch parkeren aan het einde van een rit",
  c24: "Vlot en veilig inparkeren (Auto Park)",
  c25: "Veilig stilstaan op een plek waar je andere weggebruikers niet hindert",
  c26: "Soepel en veilig gaten in het wegdek ontwijken",
  c27: "Soepel en veilig keren met een U-bocht",
  c28: "Logisch en veilig rondrijden op parkeerterreinen",
  c29: "Soepel en veilig langs wegwerkzaamheden en afzettingen rijden",
  c30: "Soepel en veilig reageren op geblokkeerde rijstroken voor je (in de stad)",
  c31: "Soepel en veilig reageren op geblokkeerde rijstroken voor je (op de snelweg)",
  c32: "Soepel en veilig obstakels op de weg ontwijken (dieren, voorwerpen, geparkeerde auto's)",
  c33: "Soepel en veilig plassen ontwijken",
  c34: "Soepel en veilig achteruitrijden om de positie te corrigeren",
  c35: "Correct handelen bij voorrangsvoertuigen",
  c36: "Correct handelen wanneer de politie of iemand anders met handgebaren het verkeer regelt",
  c37: "Soepel en veilig wachten op een voertuig voor je dat achteruit inparkeert en daarbij op tijd afstand houden",
  c39: "Ritten zonder het gaspedaal in te trappen",
  c40: "Ritten zonder dat je zelf hoeft in te grijpen",
  c41: "Rijden bij regen",
  c42: "Rijden in het donker",
  c43: "Evenwichtige controle van de bestuurder",
};

export function criterionText(id: string, deText: string, lang: Lang): string {
  if (lang === "en") return CRITERION_EN[id] || deText;
  if (lang === "nl") return CRITERION_NL[id] || CRITERION_EN[id] || deText;
  return deText;
}

export function groupLabel(group: string, lang: Lang): string {
  return GROUP_LABELS[lang][group] || group;
}

export const COUNTRY_LABELS: Record<Lang, Record<string, string>> = {
  de: { DE: "Deutschland", CH: "Schweiz" },
  en: { DE: "Germany", CH: "Switzerland" },
  nl: { DE: "Duitsland", CH: "Zwitserland" },
};

export const ROAD_LABELS: Record<Lang, Record<string, string>> = {
  de: { stadt: "Stadt", land: "Land", autobahn: "Autobahn" },
  en: { stadt: "City", land: "Rural", autobahn: "Highway" },
  nl: { stadt: "Binnen de bebouwde kom", land: "Buiten de bebouwde kom", autobahn: "Snelweg" },
};

export const REGION_TYPE_LABEL: Record<Lang, Record<string, string>> = {
  de: { DE: "Bundesland", CH: "Kanton", all: "Bundesland / Kanton" },
  en: { DE: "State (Bundesland)", CH: "Canton", all: "State / Canton" },
  nl: { DE: "Deelstaat", CH: "Kanton", all: "Deelstaat / kanton" },
};

export const UI = {
  de: {
    logoAria: "TAD Tracker, Startseite",
    menuAria: "Menü",
    langAria: "Sprache wählen",
    footerPrefix: "TAD Tracker · ein Community-Projekt von ",
    privacy: "Datenschutz",
    cookieSettings: "Cookie-Einstellungen",
    // Form
    chooseVersion: "Version wählen",
    tadVersion: "Softwareversion",
    whereDrive: "Wo fährst du?",
    country: "Land",
    pleaseChoose: "Bitte wählen",
    mostlyDrive: "Überwiegend fahre ich",
    rateCriteria: "Kriterien bewerten",
    scaleNote1: "So sind die Bewertungen gedacht: 0 = vollständig unfähig, 8 = so gut wie ein Mensch, 9 = etwas besser als ein Mensch, 10 = deutlich besser als ein Mensch.",
    scaleNote2: 'Was du zu selten erlebt hast, markierst du als "zu selten getestet".',
    rareBtn: "zu selten getestet",
    commentLabel: (max: number) => `Kommentar (optional, höchstens ${max} Zeichen)`,
    unsupNote: "Hältst du diese Version für bereit, ohne Aufsicht zu fahren? Das ist eine Ja/Nein-Frage, keine Note.",
    yes: "Ja",
    no: "Nein",
    submit: "Stimme speichern",
    saving: "Speichert...",
    missingPrefix: "Bitte noch ausfüllen: ",
    missingRoad: "Straßentyp",
    missingUnsup: "Bereit für Unsupervised",
    needOneScore: "Bitte bewerte mindestens ein Kriterium mit einer Zahl von 0 bis 10.",
    savedUpdate: "Deine Stimme wurde aktualisiert.",
    savedNew: "Deine Stimme wurde gespeichert.",
    saveError: "Die Stimme konnte nicht gespeichert werden.",
    // Results
    version: "Softwareversion",
    all: "Alle",
    loadError: "Die Bewertungen konnten nicht geladen werden.",
    unavailable: "Ergebnisse nicht verfügbar.",
    votesCount: (n: number) => `${n} ${n === 1 ? "Stimme" : "Stimmen"} in dieser Auswahl.`,
    tooFewVotes: (n: number) => `n = ${n}, zu wenig Stimmen`,
    unsupLine: (pct: number, ja: number, total: number) => `Ja: ${String(pct).replace(".", ",")} Prozent (${ja} von ${total})`,
    comments: "Kommentare",
    commentsCount: (n: number) => `Kommentare (${n})`,
    close: "Schließen",
    loadingComments: "Kommentare werden geladen.",
    noComments: "Noch keine Kommentare.",
  },
  en: {
    logoAria: "TAD Tracker, Home",
    menuAria: "Menu",
    langAria: "Choose language",
    footerPrefix: "TAD Tracker · a community project by ",
    privacy: "Privacy",
    cookieSettings: "Cookie settings",
    // Form
    chooseVersion: "Choose version",
    tadVersion: "Software version",
    whereDrive: "Where do you drive?",
    country: "Country",
    pleaseChoose: "Please select",
    mostlyDrive: "I mostly drive on",
    rateCriteria: "Rate the criteria",
    scaleNote1: "How to use the scale: 0 = completely incapable, 8 = as good as a human, 9 = slightly better than a human, 10 = clearly better than a human.",
    scaleNote2: 'For situations you have rarely encountered, leave "too rarely tested" selected.',
    rareBtn: "too rarely tested",
    commentLabel: (max: number) => `Comment (optional, max ${max} characters)`,
    unsupNote: "Do you think this version is ready to drive without supervision? This is a Yes/No question, not a score.",
    yes: "Yes",
    no: "No",
    submit: "Save rating",
    saving: "Saving...",
    missingPrefix: "Please complete: ",
    missingRoad: "Road type",
    missingUnsup: "READY FOR UNSUPERVISED",
    needOneScore: "Please rate at least one criterion with a score from 0 to 10.",
    savedUpdate: "Your rating has been updated.",
    savedNew: "Your rating has been saved.",
    saveError: "Could not save your rating.",
    // Results
    version: "Software version",
    all: "All",
    loadError: "Could not load the ratings.",
    unavailable: "Results unavailable.",
    votesCount: (n: number) => `${n} ${n === 1 ? "vote" : "votes"} in this selection.`,
    tooFewVotes: (n: number) => `n = ${n}, too few votes`,
    unsupLine: (pct: number, ja: number, total: number) => `Yes: ${pct}% (${ja} of ${total})`,
    comments: "Comments",
    commentsCount: (n: number) => `Comments (${n})`,
    close: "Close",
    loadingComments: "Loading comments.",
    noComments: "No comments yet.",
  },
  nl: {
    logoAria: "TAD Tracker, naar de homepage",
    menuAria: "Menu",
    langAria: "Kies een taal",
    footerPrefix: "TAD Tracker · een communityproject van ",
    privacy: "Privacy",
    cookieSettings: "Cookie-instellingen",
    // Form
    chooseVersion: "Kies een versie",
    tadVersion: "Softwareversie",
    whereDrive: "Waar rijd je?",
    country: "Land",
    pleaseChoose: "Maak een keuze",
    mostlyDrive: "Op wat voor wegen rijd je meestal?",
    rateCriteria: "Beoordeel de criteria",
    scaleNote1: "Betekenis van de cijfers: 0 = kan het helemaal niet, 8 = even goed als een mens, 9 = iets beter dan een mens, 10 = duidelijk beter dan een mens.",
    scaleNote2: 'Heb je een situatie te weinig meegemaakt om er een oordeel over te geven? Laat die dan op "te weinig getest" staan.',
    rareBtn: "te weinig getest",
    commentLabel: (max: number) => `Opmerking (optioneel, maximaal ${max} tekens)`,
    unsupNote: "Vind je dat deze versie al zonder toezicht kan rijden? Dit is een ja-of-neevraag, geen cijfer.",
    yes: "Ja",
    no: "Nee",
    submit: "Beoordeling opslaan",
    saving: "Bezig met opslaan...",
    missingPrefix: "Dit ontbreekt nog: ",
    missingRoad: "Soort weg",
    missingUnsup: "Klaar voor Unsupervised",
    needOneScore: "Geef minstens één criterium een cijfer van 0 tot en met 10.",
    savedUpdate: "Je beoordeling is bijgewerkt.",
    savedNew: "Je beoordeling is opgeslagen.",
    saveError: "Je beoordeling kon niet worden opgeslagen.",
    // Results
    version: "Softwareversie",
    all: "Alle",
    loadError: "De beoordelingen konden niet worden geladen.",
    unavailable: "Resultaten niet beschikbaar.",
    votesCount: (n: number) => `${n} ${n === 1 ? "stem" : "stemmen"} in deze selectie.`,
    tooFewVotes: (n: number) => `n = ${n}, te weinig stemmen`,
    unsupLine: (pct: number, ja: number, total: number) => `Ja: ${String(pct).replace(".", ",")}% (${ja} van ${total})`,
    comments: "Opmerkingen",
    commentsCount: (n: number) => `Opmerkingen (${n})`,
    close: "Sluiten",
    loadingComments: "Opmerkingen laden...",
    noComments: "Nog geen opmerkingen.",
  },
} as const;
