@AGENTS.md

# PiscoCocktail.nl webshop

- Copy of the Nije3D shop stack (`~/Public/Nije3d`), reshaped for pisco and wine. The design handoff is in `docs/design/`.
- Dev server: `npm run dev` on **port 3040**. Local database: `piscococktail`.
- All customer-facing copy is **Dutch**. Default texts are in `src/lib/content.ts`; they are editable in `/admin` and stored as JSON in the `Setting` table.
- Long texts are plain text, not HTML. Blank lines separate paragraphs, and a short line without ending punctuation renders as a heading (`blocks()` in `src/lib/text.ts`).
- Prices are integer cents, incl. 21% VAT and excise. Stock is decremented in `markOrderPaid` (`src/lib/order-service.ts`).
- Catalogue source: `scripts/import-woocommerce.ts` (WooCommerce Store API, no auth). The old WP database is spam-infected, so never import posts other than the listed ids, and never render imported HTML.
- Deploy: Coolify, see `docs/deploy-coolify.md`.
