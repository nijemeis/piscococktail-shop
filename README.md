# PiscoCocktail.nl webshop

Storefront and shop manager for **piscococktail.nl**: pisco and Peruvian wine, sold
from Leusden. It replaces the old WordPress/WooCommerce site. Built from the Claude
Design handoff in `docs/design/`, on the same stack as the Nije3D shop:
- Next.js 16 (App Router) and TypeScript
- Prisma and PostgreSQL
- Stripe Checkout
- sharp for images
- Runs on Coolify: see [docs/deploy-coolify.md](docs/deploy-coolify.md).

**Storefront (in Dutch).**
- Home, with hero, brands, toppers, cocktails, the pisco story, horeca and newsletter sections.
- Shop with pisco/wine/sale filters, search and sort.
- Brand pages, and product pages with tasting notes, serving tips, JSON-LD and related products.
- Cart, checkout with iDEAL and other methods through Stripe, and an order page with a status timeline.
- Cocktail recipes, horeca contact, news, about pisco, shipping, terms and privacy.
- An 18+ age gate (NIX18).

**Shop manager (`/admin`).**
- Dashboard, orders (status, track & trace, notes, refunds via Stripe, restock) and messages.
- Products (photos, stock, sale prices, badges), brands, cocktails, news and shipping zones.
- All site copy, pages and company details, and the newsletter list.

## Run it locally

```bash
createdb piscococktail
cp .env.example .env    # fill in your Mac username in the two database URLs
npm install
npm run setup           # migrations, base seed, then the WooCommerce import
npm run dev             # http://localhost:3040, shop manager at /admin
```

Without Stripe keys, the checkout runs in **test mode**: "Betalen" marks the order paid
at once, so you can click through the whole flow. Without SMTP or Resend settings, emails
are printed to the terminal.

## Importing from WooCommerce

```bash
npm run import:woo -- --dry-run      # what would change
npm run import:woo                   # prices and stock; leaves edited texts alone
npm run import:woo -- --overwrite    # texts and titles too
npm run import:woo -- --keep-prices  # leave prices alone as well
```

The importer reads the public Store API of `WOO_URL`, so it needs no login. It is keyed on
WooCommerce ids and on the image URLs, so running it again never duplicates anything.
It strips all HTML to plain text. Only the two real blog posts and the terms page are taken
over: the old site's database is full of spam posts.

The product and brand texts were translated into Dutch afterwards (`scripts/translations-nl.ts`).
**Don't run the import with `--overwrite`** unless you want the old English texts back; a plain
run leaves texts alone.

## Money and stock

- Prices are integer cents, **including 21% VAT and excise**.
- Order numbers run from `PC-10001`.
- Stock goes down when an order is paid. Cancelling or refunding in `/admin` can put it back.
- A product with stock left empty is not tracked.
