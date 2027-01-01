# PiscoCocktail.nl on Coolify

The app is built from the repo's **Dockerfile**. Postgres and the uploaded photos live
**on the same Coolify server**. The catalogue comes over from the old WooCommerce site
with `npm run import:woo`, which runs inside the container. The importer reads the
public WooCommerce Store API, so it needs no WordPress login.

Steps marked **YOU** happen in the Coolify, Stripe or DNS UI. Claude can do the
Coolify steps through the API once the token in `~/.config/coolify/env` works (see the
end of this file).

> **Already in the repo:**
> - `Dockerfile` and `.dockerignore`.
> - `/api/health`.
> - `npm run start:prod`: migrations, then the base seed (shipping zone and three cocktail recipes, only what is missing), then the server.
> - The importer, and the 308 redirects for the old WordPress URLs (`next.config.ts` and the product page).

---

## 1. Postgres (YOU)

**+ New → Database → PostgreSQL 17** (the default image). Name it `piscococktail-db`.
Copy the **internal** URL:

```
postgresql://<user>:<pass>@<db-service>:5432/<dbname>?sslmode=disable
```

App and database talk over Coolify's private Docker network, so `sslmode=disable` is right.

## 2. The app (YOU)

**+ New → Application → Git repository** → the repo you push this project to, branch `main`.

- **Build Pack: Dockerfile**, base directory `/`.
- **Port: `3000`.**
- **Persistent storage:** add a volume mounted at **`/app/storage`**. It holds the
  product and brand photos. Without it, every deploy wipes them.
- **No pre-deployment command.** The image runs migrations itself at start.
- **Health check:** `/api/health` on port 3000.
- **Extra domains:** `piscococktail.be`, `.com` and `.de` (and their `www`) redirect to
  `piscococktail.nl` in `next.config.ts`. Add them under Domains too, so they get certificates.
- **Domains:** `https://piscococktail.nl,https://www.piscococktail.nl`. Leave the
  `www` → apex redirect on in Coolify. Traefik issues the certificates.

## 3. Environment variables (YOU)

| Key | Value |
|---|---|
| `DATABASE_URL` | internal Postgres URL from step 1 |
| `DIRECT_DATABASE_URL` | the same URL |
| `NODE_ENV` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `https://piscococktail.nl` (used in Stripe return URLs, emails, sitemap and JSON-LD) |
| `ADMIN_PASSWORD` | a long password for `/admin` (secret) |
| `AUTH_SECRET` | `openssl rand -hex 32` (secret). It signs the admin cookie and the order links in customer emails, so do not change it casually. |
| `ALLOW_LOCAL_STORAGE` | `true` |
| `STRIPE_SECRET_KEY` | `sk_live_…` (secret). Test with `sk_test_…` first if you like. |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from step 5 (secret) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | the mailbox for info@piscococktail.nl, or leave these empty and set `RESEND_API_KEY` |
| `EMAIL_FROM` | `PiscoCocktail.nl <info@piscococktail.nl>` |
| `SHOP_NOTIFY_EMAIL` | where new orders and contact/horeca messages go |
| `WOO_URL` | `https://piscococktail.nl`, but only **until DNS moves** (step 6). After that the old site is gone from that name; see step 4. |

## 4. Import the catalogue (YOU, or Claude through the API)

After the first deploy is healthy, open **Coolify → the app → Terminal** and run:

```bash
npm run import:woo -- --dry-run   # lists what it would do
npm run import:woo
npx tsx scripts/translations-nl.ts # Dutch product and brand texts (the shop's texts are mostly English)
```

This creates the brands (categories), the products, their photos, the two news posts
and the terms page, and reports counts. It is idempotent. Run it again to pick up
price and stock changes:

| Flag | Effect |
|---|---|
| (none) | Updates prices and stock, and leaves texts you edited in `/admin` alone |
| `--overwrite` | Also overwrites titles and texts |
| `--keep-prices` | Leaves prices alone too |

**Do this before switching DNS.** The importer reads from `WOO_URL`. If the old WordPress
needs to stay reachable after the switch, give it a temporary name
(for example `oud.piscococktail.nl`) and set `WOO_URL` to that.

Then check in `/admin`:
- **Products:** stock levels. Products with stock management off in WooCommerce come over as "not tracked".
- **Shipping:** the €6,95 rate and free shipping from €75 are placeholders. Only NL is enabled.
- **Pages & company:** KvK, VAT number and address.

## 5. Stripe (YOU)

1. Dashboard → **Settings → Payment methods**: turn on iDEAL, Bancontact and cards
   (Checkout shows whatever is on).
2. **Developers → Webhooks → Add endpoint:** `https://piscococktail.nl/api/stripe/webhook`
   with the events:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.expired`
   - `payment_intent.payment_failed`
   - `charge.refunded`
3. Copy the signing secret into `STRIPE_WEBHOOK_SECRET` and redeploy.

Refunds made in `/admin` (order → "Terugbetaald") go through Stripe and can put the
stock back.

## 6. Cutover (YOU)

1. **DNS:** point `piscococktail.nl` and `www` (A/AAAA) at the Coolify server.
2. **Smoke test:**
   - `/api/health` should return `{"ok":true,…,"payments":"stripe"}`.
   - Check a product page, `/admin` login, and one real iDEAL order of a cheap
     product. Refund it from `/admin`.
3. **Old URLs** redirect with 308:
   - `/product/<old-slug>/` goes to the new product page.
   - `/product-category/<brand>/` goes to `/merken/<brand>`.
   - `/cart`, `/checkout`, `/my-account`, `/algemene-voorwaarden` and the two blog posts are redirected too.
   - `wp-admin` and `wp-login` go to the home page.
4. **Shut WordPress down** once the new shop has run for a few days. The old site is
   compromised (tens of thousands of spam posts in its database), so don't keep it
   publicly reachable longer than needed, and do not copy its database or uploads
   folder anywhere.

## 7. Backups (YOU)

Coolify → the database → **Backups**: schedule a daily dump to S3-compatible storage.
The **volume is not covered** by that. Add a nightly Coolify scheduled task that tars
`/app/storage` into a second volume or copies it off the box. If the photos are ever
lost, `npm run import:woo` can fetch them again from the old site only while it still
exists. After that, re-upload them in `/admin`.

---

## Letting Claude operate Coolify

Create a token in Coolify → **Keys & Tokens → API tokens** (read/write) and store it
outside the repo and outside chat:

```bash
mkdir -p ~/.config/coolify && cat > ~/.config/coolify/env <<'EOT'
COOLIFY_URL=https://coolify.your-domain.tld
COOLIFY_TOKEN=…
EOT
chmod 600 ~/.config/coolify/env
```

With that in place Claude can create the resources, set environment variables, trigger
deploys, run the import and read the logs without the token appearing in the conversation.
