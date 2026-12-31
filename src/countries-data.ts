import type { Lang } from "./i18n";

export interface RegionEntry {
  /** Canonical id sent to and stored by the backend API. */
  id: string;
  de: string;
  en: string;
}

export interface CountryEntry {
  /** ISO 3166-1 alpha-2 country code. */
  id: string;
  name: { de: string; en: string };
  regionLabel: { de: string; en: string };
  regions: RegionEntry[];
}

/**
 * Data-driven catalog of all European countries that have approved TAD.
 * To add a newly approved country, append one entry here and mirror its id + region ids in the backend catalog.
 */
export const APPROVED_COUNTRIES: CountryEntry[] = [
  {
    "id": "BE",
    "name": {
      "de": "Belgien",
      "en": "Belgium"
    },
    "regionLabel": {
      "de": "Provinz / Region",
      "en": "Province / Region"
    },
    "regions": [
      {
        "id": "Antwerp",
        "de": "Antwerpen",
        "en": "Antwerp"
      },
      {
        "id": "Brussels-Capital Region",
        "de": "Region Brüssel-Hauptstadt",
        "en": "Brussels-Capital Region"
      },
      {
        "id": "East Flanders",
        "de": "Ostflandern",
        "en": "East Flanders"
      },
      {
        "id": "Flemish Brabant",
        "de": "Flämisch-Brabant",
        "en": "Flemish Brabant"
      },
      {
        "id": "Hainaut",
        "de": "Hennegau",
        "en": "Hainaut"
      },
      {
        "id": "Liège",
        "de": "Lüttich",
        "en": "Liège"
      },
      {
        "id": "Limburg",
        "de": "Limburg",
        "en": "Limburg"
      },
      {
        "id": "Luxembourg",
        "de": "Luxemburg",
        "en": "Luxembourg"
      },
      {
        "id": "Namur",
        "de": "Namur",
        "en": "Namur"
      },
      {
        "id": "Walloon Brabant",
        "de": "Wallonisch-Brabant",
        "en": "Walloon Brabant"
      },
      {
        "id": "West Flanders",
        "de": "Westflandern",
        "en": "West Flanders"
      }
    ]
  },
  {
    "id": "CH",
    "name": {
      "de": "Schweiz",
      "en": "Switzerland"
    },
    "regionLabel": {
      "de": "Kanton",
      "en": "Canton"
    },
    "regions": [
      {
        "id": "Aargau",
        "de": "Aargau",
        "en": "Aargau"
      },
      {
        "id": "Appenzell Ausserrhoden",
        "de": "Appenzell Ausserrhoden",
        "en": "Appenzell Ausserrhoden"
      },
      {
        "id": "Appenzell Innerrhoden",
        "de": "Appenzell Innerrhoden",
        "en": "Appenzell Innerrhoden"
      },
      {
        "id": "Basel-Landschaft",
        "de": "Basel-Landschaft",
        "en": "Basel-Landschaft"
      },
      {
        "id": "Basel-Stadt",
        "de": "Basel-Stadt",
        "en": "Basel-Stadt"
      },
      {
        "id": "Bern",
        "de": "Bern",
        "en": "Bern"
      },
      {
        "id": "Freiburg",
        "de": "Freiburg",
        "en": "Fribourg"
      },
      {
        "id": "Genf",
        "de": "Genf",
        "en": "Geneva"
      },
      {
        "id": "Glarus",
        "de": "Glarus",
        "en": "Glarus"
      },
      {
        "id": "Graubünden",
        "de": "Graubünden",
        "en": "Graubünden"
      },
      {
        "id": "Jura",
        "de": "Jura",
        "en": "Jura"
      },
      {
        "id": "Luzern",
        "de": "Luzern",
        "en": "Lucerne"
      },
      {
        "id": "Neuenburg",
        "de": "Neuenburg",
        "en": "Neuchâtel"
      },
      {
        "id": "Nidwalden",
        "de": "Nidwalden",
        "en": "Nidwalden"
      },
      {
        "id": "Obwalden",
        "de": "Obwalden",
        "en": "Obwalden"
      },
      {
        "id": "Schaffhausen",
        "de": "Schaffhausen",
        "en": "Schaffhausen"
      },
      {
        "id": "Schwyz",
        "de": "Schwyz",
        "en": "Schwyz"
      },
      {
        "id": "Solothurn",
        "de": "Solothurn",
        "en": "Solothurn"
      },
      {
        "id": "St. Gallen",
        "de": "St. Gallen",
        "en": "St. Gallen"
      },
      {
        "id": "Tessin",
        "de": "Tessin",
        "en": "Ticino"
      },
      {
        "id": "Thurgau",
        "de": "Thurgau",
        "en": "Thurgau"
      },
      {
        "id": "Uri",
        "de": "Uri",
        "en": "Uri"
      },
      {
        "id": "Waadt",
        "de": "Waadt",
        "en": "Vaud"
      },
      {
        "id": "Wallis",
        "de": "Wallis",
        "en": "Valais"
      },
      {
        "id": "Zug",
        "de": "Zug",
        "en": "Zug"
      },
      {
        "id": "Zürich",
        "de": "Zürich",
        "en": "Zurich"
      }
    ]
  },
  {
    "id": "CZ",
    "name": {
      "de": "Tschechien",
      "en": "Czechia"
    },
    "regionLabel": {
      "de": "Region (Kraj)",
      "en": "Region (Kraj)"
    },
    "regions": [
      {
        "id": "Central Bohemian",
        "de": "Mittelböhmen",
        "en": "Central Bohemian"
      },
      {
        "id": "Hradec Králové",
        "de": "Königgrätz (Hradec Králové)",
        "en": "Hradec Králové"
      },
      {
        "id": "Karlovy Vary",
        "de": "Karlsbad (Karlovy Vary)",
        "en": "Karlovy Vary"
      },
      {
        "id": "Liberec",
        "de": "Reichenberg (Liberec)",
        "en": "Liberec"
      },
      {
        "id": "Moravian-Silesian",
        "de": "Mährisch-Schlesien",
        "en": "Moravian-Silesian"
      },
      {
        "id": "Olomouc",
        "de": "Olmütz (Olomouc)",
        "en": "Olomouc"
      },
      {
        "id": "Pardubice",
        "de": "Pardubice",
        "en": "Pardubice"
      },
      {
        "id": "Plzeň",
        "de": "Pilsen (Plzeň)",
        "en": "Plzeň"
      },
      {
        "id": "Prague",
        "de": "Prag",
        "en": "Prague"
      },
      {
        "id": "South Bohemian",
        "de": "Südböhmen",
        "en": "South Bohemian"
      },
      {
        "id": "South Moravian",
        "de": "Südmähren",
        "en": "South Moravian"
      },
      {
        "id": "Ústí nad Labem",
        "de": "Aussig (Ústí nad Labem)",
        "en": "Ústí nad Labem"
      },
      {
        "id": "Vysočina",
        "de": "Hochland (Vysočina)",
        "en": "Vysočina"
      },
      {
        "id": "Zlín",
        "de": "Zlín",
        "en": "Zlín"
      }
    ]
  },
  {
    "id": "DE",
    "name": {
      "de": "Deutschland",
      "en": "Germany"
    },
    "regionLabel": {
      "de": "Bundesland",
      "en": "State (Bundesland)"
    },
    "regions": [
      {
        "id": "Baden-Württemberg",
        "de": "Baden-Württemberg",
        "en": "Baden-Württemberg"
      },
      {
        "id": "Bayern",
        "de": "Bayern",
        "en": "Bavaria"
      },
      {
        "id": "Berlin",
        "de": "Berlin",
        "en": "Berlin"
      },
      {
        "id": "Brandenburg",
        "de": "Brandenburg",
        "en": "Brandenburg"
      },
      {
        "id": "Bremen",
        "de": "Bremen",
        "en": "Bremen"
      },
      {
        "id": "Hamburg",
        "de": "Hamburg",
        "en": "Hamburg"
      },
      {
        "id": "Hessen",
        "de": "Hessen",
        "en": "Hesse"
      },
      {
        "id": "Mecklenburg-Vorpommern",
        "de": "Mecklenburg-Vorpommern",
        "en": "Mecklenburg-Western Pomerania"
      },
      {
        "id": "Niedersachsen",
        "de": "Niedersachsen",
        "en": "Lower Saxony"
      },
      {
        "id": "Nordrhein-Westfalen",
        "de": "Nordrhein-Westfalen",
        "en": "North Rhine-Westphalia"
      },
      {
        "id": "Rheinland-Pfalz",
        "de": "Rheinland-Pfalz",
        "en": "Rhineland-Palatinate"
      },
      {
        "id": "Saarland",
        "de": "Saarland",
        "en": "Saarland"
      },
      {
        "id": "Sachsen",
        "de": "Sachsen",
        "en": "Saxony"
      },
      {
        "id": "Sachsen-Anhalt",
        "de": "Sachsen-Anhalt",
        "en": "Saxony-Anhalt"
      },
      {
        "id": "Schleswig-Holstein",
        "de": "Schleswig-Holstein",
        "en": "Schleswig-Holstein"
      },
      {
        "id": "Thüringen",
        "de": "Thüringen",
        "en": "Thuringia"
      }
    ]
  },
  {
    "id": "DK",
    "name": {
      "de": "Dänemark",
      "en": "Denmark"
    },
    "regionLabel": {
      "de": "Region",
      "en": "Region"
    },
    "regions": [
      {
        "id": "Capital Region of Denmark",
        "de": "Hauptstadtregion (Hovedstaden)",
        "en": "Capital Region of Denmark"
      },
      {
        "id": "Central Denmark",
        "de": "Mitteljütland (Midtjylland)",
        "en": "Central Denmark"
      },
      {
        "id": "North Denmark",
        "de": "Nordjütland (Nordjylland)",
        "en": "North Denmark"
      },
      {
        "id": "Southern Denmark",
        "de": "Süddänemark (Syddanmark)",
        "en": "Southern Denmark"
      },
      {
        "id": "Zealand",
        "de": "Seeland (Sjælland)",
        "en": "Zealand"
      }
    ]
  },
  {
    "id": "EE",
    "name": {
      "de": "Estland",
      "en": "Estonia"
    },
    "regionLabel": {
      "de": "Kreis (Maakond)",
      "en": "County (Maakond)"
    },
    "regions": [
      {
        "id": "Harju",
        "de": "Harju",
        "en": "Harju"
      },
      {
        "id": "Hiiu",
        "de": "Hiiu",
        "en": "Hiiu"
      },
      {
        "id": "Ida-Viru",
        "de": "Ida-Viru",
        "en": "Ida-Viru"
      },
      {
        "id": "Järva",
        "de": "Järva",
        "en": "Järva"
      },
      {
        "id": "Jõgeva",
        "de": "Jõgeva",
        "en": "Jõgeva"
      },
      {
        "id": "Lääne",
        "de": "Lääne",
        "en": "Lääne"
      },
      {
        "id": "Lääne-Viru",
        "de": "Lääne-Viru",
        "en": "Lääne-Viru"
      },
      {
        "id": "Pärnu",
        "de": "Pärnu",
        "en": "Pärnu"
      },
      {
        "id": "Põlva",
        "de": "Põlva",
        "en": "Põlva"
      },
      {
        "id": "Rapla",
        "de": "Rapla",
        "en": "Rapla"
      },
      {
        "id": "Saare",
        "de": "Saare",
        "en": "Saare"
      },
      {
        "id": "Tartu",
        "de": "Tartu",
        "en": "Tartu"
      },
      {
        "id": "Valga",
        "de": "Valga",
        "en": "Valga"
      },
      {
        "id": "Viljandi",
        "de": "Viljandi",
        "en": "Viljandi"
      },
      {
        "id": "Võru",
        "de": "Võru",
        "en": "Võru"
      }
    ]
  },
  {
    "id": "FI",
    "name": {
      "de": "Finnland",
      "en": "Finland"
    },
    "regionLabel": {
      "de": "Landschaft (Maakunta)",
      "en": "Region (Maakunta)"
    },
    "regions": [
      {
        "id": "Åland",
        "de": "Åland",
        "en": "Åland"
      },
      {
        "id": "Central Finland",
        "de": "Mittelfinnland",
        "en": "Central Finland"
      },
      {
        "id": "Central Ostrobothnia",
        "de": "Mittelösterbotten",
        "en": "Central Ostrobothnia"
      },
      {
        "id": "Kainuu",
        "de": "Kainuu",
        "en": "Kainuu"
      },
      {
        "id": "Kanta-Häme",
        "de": "Kanta-Häme",
        "en": "Kanta-Häme"
      },
      {
        "id": "Kymenlaakso",
        "de": "Kymenlaakso",
        "en": "Kymenlaakso"
      },
      {
        "id": "Lapland",
        "de": "Lappland",
        "en": "Lapland"
      },
      {
        "id": "North Karelia",
        "de": "Nordkarelien",
        "en": "North Karelia"
      },
      {
        "id": "North Ostrobothnia",
        "de": "Nordösterbotten",
        "en": "North Ostrobothnia"
      },
      {
        "id": "North Savo",
        "de": "Nordsavo",
        "en": "North Savo"
      },
      {
        "id": "Ostrobothnia",
        "de": "Österbotten",
        "en": "Ostrobothnia"
      },
      {
        "id": "Päijät-Häme",
        "de": "Päijät-Häme",
        "en": "Päijät-Häme"
      },
      {
        "id": "Pirkanmaa",
        "de": "Pirkanmaa",
        "en": "Pirkanmaa"
      },
      {
        "id": "Satakunta",
        "de": "Satakunta",
        "en": "Satakunta"
      },
      {
        "id": "South Karelia",
        "de": "Südkarelien",
        "en": "South Karelia"
      },
      {
        "id": "South Ostrobothnia",
        "de": "Südösterbotten",
        "en": "South Ostrobothnia"
      },
      {
        "id": "South Savo",
        "de": "Südsavo",
        "en": "South Savo"
      },
      {
        "id": "Southwest Finland",
        "de": "Südwestfinnland",
        "en": "Southwest Finland"
      },
      {
        "id": "Uusimaa",
        "de": "Uusimaa",
        "en": "Uusimaa"
      }
    ]
  },
  {
    "id": "HR",
    "name": {
      "de": "Kroatien",
      "en": "Croatia"
    },
    "regionLabel": {
      "de": "Gespanschaft (Županija)",
      "en": "County (Županija)"
    },
    "regions": [
      {
        "id": "Bjelovar-Bilogora",
        "de": "Bjelovar-Bilogora",
        "en": "Bjelovar-Bilogora"
      },
      {
        "id": "Brod-Posavina",
        "de": "Brod-Posavina",
        "en": "Brod-Posavina"
      },
      {
        "id": "City of Zagreb",
        "de": "Stadt Zagreb",
        "en": "City of Zagreb"
      },
      {
        "id": "Dubrovnik-Neretva",
        "de": "Dubrovnik-Neretva",
        "en": "Dubrovnik-Neretva"
      },
      {
        "id": "Istria",
        "de": "Istrien",
        "en": "Istria"
      },
      {
        "id": "Karlovac",
        "de": "Karlovac",
        "en": "Karlovac"
      },
      {
        "id": "Koprivnica-Križevci",
        "de": "Koprivnica-Križevci",
        "en": "Koprivnica-Križevci"
      },
      {
        "id": "Krapina-Zagorje",
        "de": "Krapina-Zagorje",
        "en": "Krapina-Zagorje"
      },
      {
        "id": "Lika-Senj",
        "de": "Lika-Senj",
        "en": "Lika-Senj"
      },
      {
        "id": "Međimurje",
        "de": "Međimurje",
        "en": "Međimurje"
      },
      {
        "id": "Osijek-Baranja",
        "de": "Osijek-Baranja",
        "en": "Osijek-Baranja"
      },
      {
        "id": "Požega-Slavonia",
        "de": "Požega-Slawonien",
        "en": "Požega-Slavonia"
      },
      {
        "id": "Primorje-Gorski Kotar",
        "de": "Primorje-Gorski Kotar",
        "en": "Primorje-Gorski Kotar"
      },
      {
        "id": "Šibenik-Knin",
        "de": "Šibenik-Knin",
        "en": "Šibenik-Knin"
      },
      {
        "id": "Sisak-Moslavina",
        "de": "Sisak-Moslavina",
        "en": "Sisak-Moslavina"
      },
      {
        "id": "Split-Dalmatia",
        "de": "Split-Dalmatien",
        "en": "Split-Dalmatia"
      },
      {
        "id": "Varaždin",
        "de": "Varaždin",
        "en": "Varaždin"
      },
      {
        "id": "Virovitica-Podravina",
        "de": "Virovitica-Podravina",
        "en": "Virovitica-Podravina"
      },
      {
        "id": "Vukovar-Srijem",
        "de": "Vukovar-Srijem",
        "en": "Vukovar-Srijem"
      },
      {
        "id": "Zadar",
        "de": "Zadar",
        "en": "Zadar"
      },
      {
        "id": "Zagreb County",
        "de": "Gespanschaft Zagreb",
        "en": "Zagreb County"
      }
    ]
  },
  {
    "id": "IT",
    "name": {
      "de": "Italien",
      "en": "Italy"
    },
    "regionLabel": {
      "de": "Region (Regione)",
      "en": "Region (Regione)"
    },
    "regions": [
      {
        "id": "Abruzzo",
        "de": "Abruzzen",
        "en": "Abruzzo"
      },
      {
        "id": "Aosta Valley",
        "de": "Aostatal",
        "en": "Aosta Valley"
      },
      {
        "id": "Apulia",
        "de": "Apulien",
        "en": "Apulia"
      },
      {
        "id": "Basilicata",
        "de": "Basilikata",
        "en": "Basilicata"
      },
      {
        "id": "Calabria",
        "de": "Kalabrien",
        "en": "Calabria"
      },
      {
        "id": "Campania",
        "de": "Kampanien",
        "en": "Campania"
      },
      {
        "id": "Emilia-Romagna",
        "de": "Emilia-Romagna",
        "en": "Emilia-Romagna"
      },
      {
        "id": "Friuli-Venezia Giulia",
        "de": "Friaul-Julisch Venetien",
        "en": "Friuli-Venezia Giulia"
      },
      {
        "id": "Lazio",
        "de": "Latium",
        "en": "Lazio"
      },
      {
        "id": "Liguria",
        "de": "Ligurien",
        "en": "Liguria"
      },
      {
        "id": "Lombardy",
        "de": "Lombardei",
        "en": "Lombardy"
      },
      {
        "id": "Marche",
        "de": "Marken",
        "en": "Marche"
      },
      {
        "id": "Molise",
        "de": "Molise",
        "en": "Molise"
      },
      {
        "id": "Piedmont",
        "de": "Piemont",
        "en": "Piedmont"
      },
      {
        "id": "Sardinia",
        "de": "Sardinien",
        "en": "Sardinia"
      },
      {
        "id": "Sicily",
        "de": "Sizilien",
        "en": "Sicily"
      },
      {
        "id": "Trentino-South Tyrol",
        "de": "Trentino-Südtirol",
        "en": "Trentino-South Tyrol"
      },
      {
        "id": "Tuscany",
        "de": "Toskana",
        "en": "Tuscany"
      },
      {
        "id": "Umbria",
        "de": "Umbrien",
        "en": "Umbria"
      },
      {
        "id": "Veneto",
        "de": "Venetien",
        "en": "Veneto"
      }
    ]
  },
  {
    "id": "LT",
    "name": {
      "de": "Litauen",
      "en": "Lithuania"
    },
    "regionLabel": {
      "de": "Bezirk (Apskritis)",
      "en": "County (Apskritis)"
    },
    "regions": [
      {
        "id": "Alytus",
        "de": "Alytus",
        "en": "Alytus"
      },
      {
        "id": "Kaunas",
        "de": "Kaunas",
        "en": "Kaunas"
      },
      {
        "id": "Klaipėda",
        "de": "Klaipėda",
        "en": "Klaipėda"
      },
      {
        "id": "Marijampolė",
        "de": "Marijampolė",
        "en": "Marijampolė"
      },
      {
        "id": "Panevėžys",
        "de": "Panevėžys",
        "en": "Panevėžys"
      },
      {
        "id": "Šiauliai",
        "de": "Šiauliai",
        "en": "Šiauliai"
      },
      {
        "id": "Tauragė",
        "de": "Tauragė",
        "en": "Tauragė"
      },
      {
        "id": "Telšiai",
        "de": "Telšiai",
        "en": "Telšiai"
      },
      {
        "id": "Utena",
        "de": "Utena",
        "en": "Utena"
      },
      {
        "id": "Vilnius",
        "de": "Vilnius",
        "en": "Vilnius"
      }
    ]
  },
  {
    "id": "LV",
    "name": {
      "de": "Lettland",
      "en": "Latvia"
    },
    "regionLabel": {
      "de": "Planungsregion",
      "en": "Planning Region"
    },
    "regions": [
      {
        "id": "Kurzeme",
        "de": "Kurland (Kurzeme)",
        "en": "Kurzeme"
      },
      {
        "id": "Latgale",
        "de": "Lettgallen (Latgale)",
        "en": "Latgale"
      },
      {
        "id": "Riga",
        "de": "Riga",
        "en": "Riga"
      },
      {
        "id": "Vidzeme",
        "de": "Livland (Vidzeme)",
        "en": "Vidzeme"
      },
      {
        "id": "Zemgale",
        "de": "Semgallen (Zemgale)",
        "en": "Zemgale"
      }
    ]
  },
  {
    "id": "NL",
    "name": {
      "de": "Niederlande",
      "en": "Netherlands"
    },
    "regionLabel": {
      "de": "Provinz (Provincie)",
      "en": "Province"
    },
    "regions": [
      {
        "id": "Drenthe",
        "de": "Drenthe",
        "en": "Drenthe"
      },
      {
        "id": "Flevoland",
        "de": "Flevoland",
        "en": "Flevoland"
      },
      {
        "id": "Friesland",
        "de": "Friesland",
        "en": "Friesland"
      },
      {
        "id": "Gelderland",
        "de": "Gelderland",
        "en": "Gelderland"
      },
      {
        "id": "Groningen",
        "de": "Groningen",
        "en": "Groningen"
      },
      {
        "id": "Limburg",
        "de": "Limburg",
        "en": "Limburg"
      },
      {
        "id": "North Brabant",
        "de": "Nordbrabant",
        "en": "North Brabant"
      },
      {
        "id": "North Holland",
        "de": "Nordholland",
        "en": "North Holland"
      },
      {
        "id": "Overijssel",
        "de": "Overijssel",
        "en": "Overijssel"
      },
      {
        "id": "South Holland",
        "de": "Südholland",
        "en": "South Holland"
      },
      {
        "id": "Utrecht",
        "de": "Utrecht",
        "en": "Utrecht"
      },
      {
        "id": "Zeeland",
        "de": "Zeeland",
        "en": "Zeeland"
      }
    ]
  },
  {
    "id": "SE",
    "name": {
      "de": "Schweden",
      "en": "Sweden"
    },
    "regionLabel": {
      "de": "Provinz (Län)",
      "en": "County (Län)"
    },
    "regions": [
      {
        "id": "SE-K",
        "de": "Blekinge",
        "en": "Blekinge"
      },
      {
        "id": "SE-W",
        "de": "Dalarna",
        "en": "Dalarna"
      },
      {
        "id": "SE-I",
        "de": "Gotland",
        "en": "Gotland"
      },
      {
        "id": "SE-X",
        "de": "Gävleborg",
        "en": "Gävleborg"
      },
      {
        "id": "SE-N",
        "de": "Halland",
        "en": "Halland"
      },
      {
        "id": "SE-Z",
        "de": "Jämtland",
        "en": "Jämtland"
      },
      {
        "id": "SE-F",
        "de": "Jönköping",
        "en": "Jönköping"
      },
      {
        "id": "SE-H",
        "de": "Kalmar",
        "en": "Kalmar"
      },
      {
        "id": "SE-G",
        "de": "Kronoberg",
        "en": "Kronoberg"
      },
      {
        "id": "SE-BD",
        "de": "Norrbotten",
        "en": "Norrbotten"
      },
      {
        "id": "SE-M",
        "de": "Skåne",
        "en": "Skåne"
      },
      {
        "id": "SE-AB",
        "de": "Stockholm",
        "en": "Stockholm"
      },
      {
        "id": "SE-D",
        "de": "Södermanland",
        "en": "Södermanland"
      },
      {
        "id": "SE-C",
        "de": "Uppsala",
        "en": "Uppsala"
      },
      {
        "id": "SE-S",
        "de": "Värmland",
        "en": "Värmland"
      },
      {
        "id": "SE-AC",
        "de": "Västerbotten",
        "en": "Västerbotten"
      },
      {
        "id": "SE-Y",
        "de": "Västernorrland",
        "en": "Västernorrland"
      },
      {
        "id": "SE-U",
        "de": "Västmanland",
        "en": "Västmanland"
      },
      {
        "id": "SE-O",
        "de": "Västra Götaland",
        "en": "Västra Götaland"
      },
      {
        "id": "SE-T",
        "de": "Örebro",
        "en": "Örebro"
      },
      {
        "id": "SE-E",
        "de": "Östergötland",
        "en": "Östergötland"
      }
    ]
  },
  {
    "id": "SI",
    "name": {
      "de": "Slowenien",
      "en": "Slovenia"
    },
    "regionLabel": {
      "de": "Statistische Region",
      "en": "Statistical Region"
    },
    "regions": [
      {
        "id": "Central Sava",
        "de": "Mittlere Save (Zasavska)",
        "en": "Central Sava (Zasavska)"
      },
      {
        "id": "Central Slovenia",
        "de": "Zentralslowenien (Osrednjeslovenska)",
        "en": "Central Slovenia (Osrednjeslovenska)"
      },
      {
        "id": "Coastal-Karst",
        "de": "Küstenland-Karst (Obalno-kraška)",
        "en": "Coastal-Karst (Obalno-kraška)"
      },
      {
        "id": "Drava",
        "de": "Draugebiet (Podravska)",
        "en": "Drava (Podravska)"
      },
      {
        "id": "Gorizia",
        "de": "Görz (Goriška)",
        "en": "Gorizia (Goriška)"
      },
      {
        "id": "Carinthia",
        "de": "Kärnten (Koroška)",
        "en": "Carinthia (Koroška)"
      },
      {
        "id": "Littoral-Inner Carniola",
        "de": "Innerkrain-Karst (Primorsko-notranjska)",
        "en": "Littoral-Inner Carniola (Primorsko-notranjska)"
      },
      {
        "id": "Lower Sava",
        "de": "Untere Save (Posavska)",
        "en": "Lower Sava (Posavska)"
      },
      {
        "id": "Mura",
        "de": "Murgebiet (Pomurska)",
        "en": "Mura (Pomurska)"
      },
      {
        "id": "Savinja",
        "de": "Sanngebiet (Savinjska)",
        "en": "Savinja (Savinjska)"
      },
      {
        "id": "Southeast Slovenia",
        "de": "Südostslowenien (Jugovzhodna Slovenija)",
        "en": "Southeast Slovenia (Jugovzhodna Slovenija)"
      },
      {
        "id": "Upper Carniola",
        "de": "Oberkrain (Gorenjska)",
        "en": "Upper Carniola (Gorenjska)"
      }
    ]
  },
  {
    "id": "SK",
    "name": {
      "de": "Slowakei",
      "en": "Slovakia"
    },
    "regionLabel": {
      "de": "Region (Kraj)",
      "en": "Region (Kraj)"
    },
    "regions": [
      {
        "id": "Banská Bystrica",
        "de": "Banská Bystrica",
        "en": "Banská Bystrica"
      },
      {
        "id": "Bratislava",
        "de": "Bratislava",
        "en": "Bratislava"
      },
      {
        "id": "Košice",
        "de": "Košice",
        "en": "Košice"
      },
      {
        "id": "Nitra",
        "de": "Nitra",
        "en": "Nitra"
      },
      {
        "id": "Prešov",
        "de": "Prešov",
        "en": "Prešov"
      },
      {
        "id": "Trenčín",
        "de": "Trenčín",
        "en": "Trenčín"
      },
      {
        "id": "Trnava",
        "de": "Trnava",
        "en": "Trnava"
      },
      {
        "id": "Žilina",
        "de": "Žilina",
        "en": "Žilina"
      }
    ]
  }
];

export const COUNTRY_BY_ID: Record<string, CountryEntry> = Object.fromEntries(
  APPROVED_COUNTRIES.map((c) => [c.id, c]),
);

export function sortedCountries(lang: Lang): CountryEntry[] {
  return [...APPROVED_COUNTRIES].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
}

export function countryName(id: string, lang: Lang): string {
  return COUNTRY_BY_ID[id]?.name[lang] ?? id;
}

export function regionLabelFor(countryId: string, lang: Lang): string {
  if (!countryId) return lang === "en" ? "Region / State" : "Region / Bundesland";
  return COUNTRY_BY_ID[countryId]?.regionLabel[lang] ?? "Region";
}

export function regionDisplayName(countryId: string, regionId: string, lang: Lang): string {
  const c = COUNTRY_BY_ID[countryId];
  const r = c?.regions.find((x) => x.id === regionId);
  return r ? r[lang] : regionId;
}

export function findCountryForRegion(regionId: string): string | undefined {
  return APPROVED_COUNTRIES.find((c) => c.regions.some((r) => r.id === regionId))?.id;
}
