/**
 * Dutch product and brand texts, replacing the (mostly English) texts that came over
 * from WooCommerce. Applied once with:
 *   npx tsx scripts/translations-nl.ts
 * Only the fields listed here are written. After this, run the importer WITHOUT
 * --overwrite, or it puts the English texts back.
 */
import { db } from "../src/lib/db";

type Texts = { shortDescription?: string; description?: string; tastingNotes?: string; servingTips?: string };

const QUEBRANTA_DM = `Zachte aroma's, maar in de mond laat deze pisco zich van zijn beste kant zien, met een mooie alcoholische warmte. Doet denken aan hooi, banaan, lucuma, passievrucht, chocola, rozijnen, kruiden, sinaasappelschil, droog gras, appel, siroop, noten, vanille, perzik en citrus.

Smaak – Zoet, fluweelzacht en in balans.
Geur – Licht alcoholisch, met fruitige tonen.
Kleur – Zuiver en helder, met een mooie glans.
Textuur – Egaal en heel verfijnd.`;

const ACHOLADO_DM = {
  description: "Acholado is een blend van pisco's van verschillende druiven. Deze wordt gemaakt van Italia, Quebranta en Torontel.",
  tastingNotes: `Een samenspel van muskaataroma's, die doen denken aan banaan, perzik, vanille, siroop, citrus, jasmijn en limoen.

Kleur – Zuiver, met een heldere glans.
Textuur – Egaal en heel verfijnd.`,
};

const TORONTEL_DM = {
  description: "Net als de Italia van dit merk een absolute topper! Zo lekker en aromatisch dat je met een derde Torontel en twee derde ginger ale (op ijs natuurlijk) al een Chilcano maakt, zonder dat je limoen nodig hebt.",
  tastingNotes: `Smaak – Zoete aanzet, in balans en royaal van alcohol. Citrus en frisse zuren zoals citroen, en zoete tonen van chocola en toffee.
Geur – Een schone neus met aroma's uit de muskaatfamilie: elegante, fijne tonen van tropisch fruit zoals mango en rijpe ananas, en witte bloemen zoals jasmijn, magnolia, kamille en geranium.
Kleur – Heel helder en glanzend.
Textuur – Egaal en heel verfijnd.`,
};

const HDA_CLASICO_NOTES = `Kleur – Kleurloos, helder en glanzend.
Geur – Fruitig en expressief. Aroma's van tropisch fruit zoals ananas en rijpe banaan, met lucuma, steenvruchten zoals perzik, en witte bloemen zoals jasmijn.
Smaak – Smaakvol, zacht en in balans, met een achtergrond van rijp fruit en bloemen. Een fijne, lange afdronk.`;

const TG_ACHOLADO = {
  description: `Een heerlijke blend van Quebranta en Italia maakt deze geweldige Acholado. Pisco van topkwaliteit!

Pisco gemaakt van de most van verschillende aromatische druivensoorten, die samen zorgen voor een heel bijzondere smaak. 42% alcohol.`,
  tastingNotes: "Een lichtzoete pisco met een mooi evenwicht tussen aroma en frisheid. Een vleugje eucalyptus en kaneel, medium geroosterd, rond en zacht, met een subtiele, aanhoudende afdronk.",
};

const PRODUCTS: Record<string, Texts> = {
  "don-merejo-acholado-700-ml": ACHOLADO_DM,
  "spirit-of-the-incas-acholado-700-ml": ACHOLADO_DM,
  "don-merejo-quebranta-500-ml": { tastingNotes: QUEBRANTA_DM },
  "don-merejo-quebranta-700-ml": { tastingNotes: QUEBRANTA_DM },
  "spirit-of-the-incas-quebranta-700-ml": { tastingNotes: QUEBRANTA_DM },
  "don-merejo-torontel-700-ml": TORONTEL_DM,
  "spirit-of-the-incas-torontel-700-ml": TORONTEL_DM,

  "el-alambique-quebranta-500-ml": {
    description: `De El Alambique Quebranta is een pareltje. Deze pisco won in 2004 een gouden medaille (de Golden Alambic) op het Concours Mondial de Bruxelles. Sindsdien is hij de huispisco van het Marriott hotel in Lima, en nu via PiscoCocktail.nl ook in Nederland te koop.

Gemaakt van uitsluitend Quebranta-druiven, met zorg gedurende het hele proces. Het resultaat is een heldere, transparante pisco met een intense glans.`,
    tastingNotes: `In de neus heerlijke aroma's van rijpe druiven, gedroogd fruit, amandel, lucuma en rijpe perzik, begeleid door een subtiel kruidige vanille.

In de mond een kleine, licht stevige aanzet. Daarna komen de druif en tonen van gedroogd fruit naar voren, met een prettige, lichte frisheid. Een lange afdronk waarin de alcohol mooi in balans blijft.`,
  },

  "hacienda-del-abuelo-acholado-clasico-700-ml": { description: "Druif: 50% Quebranta, 50% Italia.", tastingNotes: HDA_CLASICO_NOTES },
  "hacienda-del-abuelo-moscatel-clasico-700-ml": { description: "Druif: 50% Quebranta, 50% Italia.", tastingNotes: HDA_CLASICO_NOTES },
  "hacienda-del-abuelo-moscatel-premium-700-ml": {
    tastingNotes: `Kleur – Kleurloos, helder en glanzend.
Geur – Een intens en elegant parfum. Tropisch fruit zoals ananas, meloen, perzik en roze grapefruit, met bloemenhoning, jasmijn en acacia. Fijn en heel expressief.
Smaak – Smaakvol, zacht en in balans. Middelvol fruit met een achtergrond van bloemen. Een fijne, lang aanhoudende smaak.`,
  },
  "hacienda-del-abuelo-quebranta-clasico-700-ml": {
    tastingNotes: `Kleur – Zuiver, helder en kleurloos.
Geur – Subtiele aroma's van gemiddelde intensiteit, die doen denken aan rozijnen, rijpe banaan en lucuma.
Smaak – Warm en met karakter. Vol en goed gestructureerd, met een lange afdronk van rijpe banaan.`,
  },

  "intipalka-chardonnay": {
    description: "Een geelgroene wijn. Nootachtige tonen van amandel, met peer en lindebloesem in de neus. Droog, met een prettige frisse zuurgraad, een rond en sappig mondgevoel en een frisse, lange afdronk. Een verfijnde wijn met een uitnodigende, fruitige smaak.",
  },
  "intipalka-gran-reserva-no-1": {
    description: `De topwijn van Intipalka: 24 maanden gerijpt op eiken vaten.

Druiven: 45% Cabernet Sauvignon, 45% Tannat, 10% Syrah.
Wijngaard: de Queirolo-wijngaard, aan de voet van de Andes, 500 meter boven zeeniveau en meer dan 50 kilometer van de kust. Ruim 800 hectare.
Bodem: deels diatomiet en verweerd gesteente van granietachtige oorsprong, deels diepe zandgrond met diatomiet, kalk en mineralen.

Handgeplukt, met een selectie van alleen perfecte trossen. Vergist met wilde gisten bij 25 tot 30 °C gedurende 7 dagen, gevolgd door een natuurlijke malolactische gisting. Daarna 24 maanden op eikenhouten vaten.`,
    tastingNotes: "Diep granaatrood. Aroma's van chocola, vanille, cacao, koffiebonen, kers en leer. Fluweelzacht in de mond, geconcentreerd, met elegante tannines.",
  },
  "intipalka-malbec": {
    shortDescription: "Donkerrood, met tonen van chocola, kersenjam, leer en drop. Warm in de mond, met kers en chocola. De perfecte partner bij vlees.",
  },
  "intipalka-reserva-cabernet-sauvignon-petit-verdot-2020": {
    description: "De helft van deze blend heeft zes maanden op eiken vaten gerijpt. Een prettig aroma van zwart fruit, leer, drop, rook en chocola. Een licht zoete aanzet in de mond. Een complexe, krachtige wijn met een goede structuur, waarin tannines en zuren mooi in balans zijn.",
  },
  "intipalka-sauvignon-blanc": {
    shortDescription: "Lichtgeel met groene randen. Een expressieve neus met citrus, appel en perzik. Verfrissend en levendig, met een goede zuurgraad, een lichte textuur en een lange, verfijnde afdronk.",
  },
  "intipalka-syrah": {
    shortDescription: "Robijnrood met violette tinten. Frisse aroma's van framboos en zoete specerijen, met de lichte vlezige toon die typisch is voor deze druif. Middelvol en goed gestructureerd, met een brede, frisse aanzet.",
  },
  "intipalka-syrah-rose": {
    description: `Druif: 100% Syrah.
Herkomst: Ica, Peru.
Bodem: diepe leemgrond, woestijnklimaat met grote verschillen tussen dag- en nachttemperatuur.
Hoogte: 500 meter boven zeeniveau.
Oogst: met de hand geplukt.
Rijping: 3 maanden op fles.
Alcohol: 12%.
Prijzen: zilveren medaille Expo Vino Wong 2015.

Kleur: helder lichtroze.`,
    tastingNotes: `Geur – Intens, met verse kersen en aardbeien.
Smaak – Een evenwichtige frisheid met tonen van rijp rood fruit. Een frisse, fruitige en aanhoudende afdronk.`,
    servingTips: `Schenk op 10 tot 12 °C.

Lekker bij zoetzure gerechten, Thais en ander Aziatisch eten, salades met tropisch fruit, zalm en brie.`,
  },
  "intipalka-tannat": {
    shortDescription: "Intens granaatrood. Aroma's van rood en zwart fruit, met kers en aardbei. Rijpe, ronde tannines, een natuurlijke frisheid en een mooie volheid. Verfijnd en lang.",
  },

  "tres-generaciones-acholado-500-ml": TG_ACHOLADO,
  "tres-generaciones-sacred-valley-acholado-750-ml": TG_ACHOLADO,
  "tres-generaciones-mosto-verde-quebranta-special-edition": {
    description: "Fijn, zacht en delicaat. Mosto verde wordt gestookt van druivenmost die nog niet helemaal is uitgegist. Daardoor is hij extra zacht en rond. 40% alcohol.",
    tastingNotes: `Een uitgebalanceerde structuur met aroma's van groen gras. Zacht in de neus en weelderig in de mond: rond en fluweelzacht, met een zachte, aanhoudende afdronk.

Smaak – Licht alcoholisch, zonder overheersende smaken. Heel fijn en delicaat, als fluweel.
Geur – Licht alcoholisch, met licht rijp fruit. Een heel fijne structuur, mooi in balans.`,
  },
};

const BRANDS: Record<string, { story?: string; tagline?: string }> = {
  "spirit-of-the-incas": {
    story: "Spirit of the Incas is het eigen merk van PiscoCocktail.nl. Samen met Don Merejo brachten we deze premium pisco op de markt, met het iconische Machu Picchu-etiket.",
  },
  "tres-generaciones": {
    story: "Tres Generaciones is een traditionele wijngaard die al drie generaties in handen van dezelfde familie is. Doña Juanita, de oma van de huidige drie eigenaressen, maakte het een bekende naam in Peru.",
  },
  intipalka: {
    story: `Intipalka is een van de weinige wijnmerken uit Peru die wijn exporteren, en misschien op dit moment zelfs de enige.

"Intipalka" betekent "vallei van de zon" in het Quechua, de taal van het oude Incarijk. De naam verwijst naar de vallei van Ica, waar de wijnen en pisco's van Intipalka worden gemaakt. Al sinds de tijd van de Inca's staat die vallei bekend als bijzonder vruchtbaar landbouwgebied, dankzij de uitzonderlijke bodem en het klimaat.

Ica heeft een uniek microklimaat dat lijkt op dat van de beste wijngebieden ter wereld: veel zon overdag, voor de suikers in de druif, en koele nachten, voor de frisheid. Zo krijgen de druiven een mooi evenwicht tussen suiker en zuur, ideaal om wijn van te maken.

De wijngaarden liggen aan de voet van de Andes, zo'n 500 meter boven zeeniveau en ruim 50 kilometer van de kust. De diepe zandgrond laat de wijnstokken een beetje "lijden", waardoor ze druiven geven met geconcentreerde smaken en een intense kleur. Samen met druppelirrigatie levert dat Intipalka-wijnen met een bijzondere smaakrijkdom.

De druiven worden met de hand geplukt, zodat alleen de beste in de fles komen. Zo gaat het bij elke stap: met passie en vakmanschap, voor een wijn in perfect evenwicht.`,
  },
};

async function main() {
  let n = 0;
  for (const [slug, data] of Object.entries(PRODUCTS)) {
    const r = await db.product.updateMany({ where: { slug }, data });
    if (!r.count) console.warn(`product not found: ${slug}`);
    n += r.count;
  }
  for (const [slug, data] of Object.entries(BRANDS)) {
    const r = await db.brand.updateMany({ where: { slug }, data });
    if (!r.count) console.warn(`brand not found: ${slug}`);
  }
  console.log(`translated ${n} products, ${Object.keys(BRANDS).length} brands`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
