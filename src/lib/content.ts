import { cache } from "react";
import { db } from "./db";

/**
 * Site copy managed from /admin/content. Stored as one JSON document in the
 * Setting table (key "content"); the defaults below are deep-merged in, so a
 * fresh database renders the full design straight away.
 */

export type Usp = { icon: string; title: string; text: string };
export type Stat = { value: string; label: string };

export type SiteContent = {
  company: {
    name: string; legalName: string; street: string; postcode: string; city: string;
    phone: string; phoneHref: string; email: string; kvk: string; vat: string;
    instagram: string; facebook: string; linkedin: string;
  };
  topbar: string[];
  hero: { eyebrow: string; title: string; lead: string; primary: string; secondary: string; stats: Stat[]; featuredSlug: string; featuredNotes: string; image: string; imageAlt: string };
  usps: Usp[];
  brands: { eyebrow: string; title: string };
  toppers: { eyebrow: string; title: string };
  cocktails: { eyebrow: string; title: string; lead: string };
  story: { eyebrow: string; title: string; text: string; grapes: string[]; caption: string; image: string };
  horeca: { eyebrow: string; title: string; text: string; pageIntro: string; points: string[] };
  newsletter: { title: string; text: string };
  footer: { tagline: string };
  product: { shippingText: string; servingDefault: string; recipeTitle: string; recipeLine: string; recipeText: string; recipeSlug: string };
  pages: { shipping: string; terms: string; privacy: string; aboutPisco: string };
  business: { vatRate: number; collectEnabled: boolean; collectNote: string; maxPerLine: number };
};

export const DEFAULT_CONTENT: SiteContent = {
  company: {
    name: "PiscoCocktail.nl",
    legalName: "FIA International VOF",
    street: "Fokkerstraat 12",
    postcode: "3833 LD",
    city: "Leusden",
    phone: "+31 6 45 43 89 43",
    phoneHref: "+31645438943",
    email: "info@piscococktail.nl",
    kvk: "50452592",
    vat: "NL822742324B01",
    instagram: "",
    facebook: "",
    linkedin: "",
  },
  topbar: ["Direct geïmporteerd uit Peru", "Verzonden vanuit Leusden"],
  hero: {
    eyebrow: "Pisco uit Peru",
    title: "Peru in een glas.",
    lead: "De beste pisco van Nederland, rechtstreeks geïmporteerd van producenten die we zelf hebben uitgekozen. Voor een perfecte Pisco Sour, een frisse Chilcano of gewoon puur.",
    primary: "Shop pisco",
    secondary: "Cocktailrecepten",
    stats: [
      { value: "{brands}", label: "merken" },
      { value: "8", label: "druivenrassen" },
      { value: "100%", label: "uit Peru" },
    ],
    featuredSlug: "spirit-of-the-incas-quebranta-700-ml",
    featuredNotes: "Hooi · banaan · lúcuma · passievrucht · chocolade · citrus",
    // Uploaded photo (image key) replacing the drawn bottles; empty shows the drawing.
    image: "",
    imageAlt: "",
  },
  usps: [
    { icon: "andes", title: "Direct uit Peru", text: "Zelf geïmporteerd, zonder tussenhandel." },
    { icon: "grapes", title: "Zelf geselecteerd", text: "Producenten die we persoonlijk kennen." },
    { icon: "llama", title: "Snel in huis", text: "Zorgvuldig verpakt vanuit Leusden." },
    { icon: "temple", title: "Ook voor horeca", text: "Zakelijke prijzen voor bar en slijterij." },
  ],
  brands: { eyebrow: "Onze merken", title: "Zes huizen, persoonlijk geselecteerd" },
  toppers: { eyebrow: "Onze toppers", title: "Favoriet bij onze klanten" },
  cocktails: {
    eyebrow: "Cocktails",
    title: "Maak ze thuis, zoals in Lima",
    lead: "Van de Pisco Sour, geboren in de Morris bar in Lima, tot de makkelijke Chilcano. Drie klassiekers om mee te beginnen.",
  },
  story: {
    eyebrow: "Het verhaal van pisco",
    title: "Van druif tot pisko",
    text: "Pisco is een druivendistillaat uit de wijngaarden van Peru, zoals die van Ica en Arequipa. Vroeger werd het bewaard in stenen kruiken; de naam „pisko” komt uit het Quechua. Er zijn acht toegestane druivenrassen:",
    grapes: ["Quebranta", "Italia", "Torontel", "Moscatel", "Mollar", "Negra Criolla", "Uvina", "Albilla"],
    caption: "Wijngaarden van Ica, Peru",
    image: "", // uploaded photo replacing the drawn vineyard
  },
  horeca: {
    eyebrow: "Zakelijk",
    title: "Voor horeca, slijterijen en distributeurs",
    text: "We leveren aan restaurants, cocktailbars en slijterijen door heel Nederland. Vraag onze zakelijke prijslijst aan of plan een proeverij.",
    pageIntro: "Peruaanse restaurants, cocktailbars en slijterijen in heel Nederland schenken onze pisco. We importeren zelf, dus we kunnen scherpe zakelijke prijzen geven en snel leveren vanuit Leusden.",
    points: [
      "Zakelijke staffelprijzen per doos",
      "Proeverij op locatie of bij ons in Leusden",
      "Hulp bij een Peruaanse cocktailkaart",
      "Levering door heel Nederland",
    ],
  },
  newsletter: { title: "Recepten en aanbiedingen in je inbox", text: "Eén keer per maand. Afmelden kan altijd." },
  footer: { tagline: "De beste pisco van Nederland, direct uit Peru." },
  product: {
    shippingText: "We verzenden vanuit Leusden met PostNL, meestal binnen 1–2 werkdagen. Bij de bezorging wordt je leeftijd gecontroleerd: alcohol geven we alleen af aan personen van 18 jaar of ouder.",
    servingDefault: "Puur op kamertemperatuur in een tulpglas, of als basis voor een Pisco Sour of Chilcano.",
    recipeTitle: "Maak er een Pisco Sour mee",
    recipeLine: "60 ml pisco · 30 ml limoen · 20 ml siroop · 1 eiwit",
    recipeText: "Droog shaken, dan met ijs. Afmaken met drie druppels angostura.",
    recipeSlug: "pisco-sour",
  },
  pages: {
    shipping:
      "Verzending\n\nWe verzenden je bestelling vanuit Leusden met PostNL, meestal binnen 1–2 werkdagen na je betaling. Je ontvangt een track-and-trace-code per e-mail zodra je pakket onderweg is.\n\nLeeftijdscontrole\n\nWe verkopen geen alcohol aan personen onder de 18 jaar. De bezorger controleert bij aflevering je leeftijd; ben je niet thuis of kun je je niet legitimeren, dan gaat het pakket terug.\n\nAfhalen\n\nWil je liever afhalen in Leusden? Kies dat bij het afrekenen, dan nemen we contact met je op om een moment af te spreken.\n\nRetourneren\n\nNiet tevreden? Ongeopende flessen kun je binnen 14 dagen na ontvangst retourneren. Stuur ons eerst een mail, dan ontvang je het aankoopbedrag terug zodra de flessen in goede staat bij ons binnen zijn. De kosten van het retourneren zijn voor jouw rekening.",
    terms: "",
    privacy:
      "Privacy\n\nWe gebruiken je gegevens alleen om je bestelling te verwerken en te bezorgen, en om je te mailen over je bestelling. Betalingen lopen via Stripe; wij zien en bewaren geen bank- of kaartgegevens.\n\nSchrijf je je in voor de nieuwsbrief, dan bewaren we je e-mailadres tot je je afmeldt. We delen je gegevens niet met anderen, behalve met de vervoerder (voor de bezorging) en de betaalprovider.\n\nWil je weten welke gegevens we van je hebben, of wil je dat we ze verwijderen? Mail ons op info@piscococktail.nl.",
    aboutPisco:
      "Pisco is een brandewijn die wordt gestookt van druiven uit vijf valleien aan de Peruaanse kust: Lima, Ica, Arequipa, Moquegua en Tacna. Het is de nationale drank van Peru en de basis van de Pisco Sour.\n\nWat pisco bijzonder maakt: er mag niets bij. Geen water om de sterkte bij te stellen, geen suiker, geen hout. De stoker moet in één keer, in een koperen ketel, precies op de gewenste sterkte uitkomen. Wat in de fles zit, is alleen druif.\n\nDe soorten\n\nPuro wordt gemaakt van één druivenras, meestal de niet-aromatische Quebranta. Aromatische pisco's van Italia, Torontel of Moscatel ruiken bloemig en fruitig. Acholado is een blend van meerdere rassen. Mosto Verde wordt gestookt voordat de most helemaal is uitgegist; zo blijft er meer fruit en zachtheid over, en er is veel meer druif nodig voor één fles.\n\nDe naam\n\nDe naam komt van het Quechua-woord pisqu (vogel) en van de stenen kruiken waarin de drank vroeger werd bewaard en vanuit de haven van Pisco werd verscheept.",
  },
  business: {
    vatRate: 21,
    collectEnabled: true,
    collectNote: "Afhalen in Leusden op afspraak",
    maxPerLine: 24,
  },
};

const KEY = "content";

type Json = Record<string, unknown>;
function isObj(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function deepMerge<T>(base: T, patch: unknown): T {
  if (!isObj(base) || !isObj(patch)) return (patch === undefined ? base : (patch as T));
  const out: Json = { ...(base as Json) };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    out[k] = isObj(out[k]) && isObj(v) ? deepMerge(out[k], v) : v;
  }
  return out as T;
}

export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    const row = await db.setting.findUnique({ where: { key: KEY } });
    if (!row) return DEFAULT_CONTENT;
    return deepMerge(DEFAULT_CONTENT, JSON.parse(row.json));
  } catch {
    return DEFAULT_CONTENT;
  }
});

export async function saveContent(patch: Json): Promise<void> {
  const row = await db.setting.findUnique({ where: { key: KEY } });
  const current = row ? (JSON.parse(row.json) as Json) : {};
  const next = deepMerge(current, patch);
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, json: JSON.stringify(next) }, update: { json: JSON.stringify(next) } });
}

/** Replace {placeholders} in a content string. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
