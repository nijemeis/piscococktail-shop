/**
 * Base data. Runs on every production start (idempotent: only fills what is
 * missing, never overwrites edits made in the shop manager).
 *   npx tsx prisma/seed.ts --base
 * Products, brands and news come from the WooCommerce import instead:
 *   npm run import:woo
 */
import { db } from "../src/lib/db";

const ZONES = [
  { key: "NL", name: "Nederland", countries: "NL", rateCents: 695, freeFromCents: 7500, transit: "1–2 werkdagen", sort: 0, active: true },
];

const RECIPES = [
  {
    name: "Pisco Sour",
    slug: "pisco-sour",
    minutes: 5,
    tint: "#F3E7C9",
    glass: "coupe",
    intro: "De nationale cocktail van Peru: zuur, zacht en romig met een schuimkraag.",
    summary: "Pisco · limoen · suikersiroop · eiwit · angostura",
    ingredients: "60 ml pisco (Quebranta of Acholado)\n30 ml vers geperst limoensap\n20 ml suikersiroop\n1 eiwit (of 20 ml aquafaba)\nAngostura bitters\nIjs",
    steps: "Doe pisco, limoensap, suikersiroop en eiwit in een shaker, zonder ijs.\nShake 10 seconden droog, zodat het eiwit opschuimt.\nVoeg ijs toe en shake nog 15 seconden flink.\nSchenk door een zeef in een gekoeld coupeglas.\nMaak af met drie druppels angostura op het schuim.",
    sort: 0,
  },
  {
    name: "Chilcano",
    slug: "chilcano",
    minutes: 2,
    tint: "#C5D86D",
    glass: "highball",
    intro: "Fris en makkelijk: pisco met ginger ale, limoen en een paar druppels bitter.",
    summary: "Pisco · ginger ale · limoen · angostura · ijs",
    ingredients: "50 ml pisco\n15 ml vers limoensap\nGinger ale\n2 druppels angostura\nIjs en een partje limoen",
    steps: "Vul een longdrinkglas met ijs.\nSchenk de pisco en het limoensap erover.\nVul aan met ginger ale en roer één keer.\nMaak af met angostura en een partje limoen.",
    sort: 1,
  },
  {
    name: "Peru Libre",
    slug: "peru-libre",
    minutes: 2,
    tint: "#E8C9A8",
    glass: "tumbler",
    intro: "Het Peruaanse antwoord op de Cuba Libre. Simpel, en verrassend lekker.",
    summary: "Pisco · cola · limoen · ijs",
    ingredients: "50 ml pisco\nCola\nEen half limoen\nIjs",
    steps: "Knijp de limoen uit boven een glas met ijs en doe het partje erbij.\nSchenk de pisco erover.\nVul aan met cola en roer kort.",
    sort: 2,
  },
];

async function main() {
  if ((await db.shippingZone.count()) === 0) {
    await db.shippingZone.createMany({ data: ZONES });
    console.log(`seed: ${ZONES.length} shipping zone(s)`);
  }
  for (const r of RECIPES) {
    const hit = await db.recipe.findUnique({ where: { slug: r.slug } });
    if (!hit) {
      await db.recipe.create({ data: r });
      console.log(`seed: recipe ${r.name}`);
    }
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
