import type { Metadata } from "next";
import { getZones, countryName } from "@/lib/shipping";
import { getContent } from "@/lib/content";
import { stripeEnabled } from "@/lib/stripe";
import { CheckoutForm } from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Afrekenen", robots: { index: false } };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ geannuleerd?: string }> }) {
  const [{ geannuleerd }, zones, content] = await Promise.all([searchParams, getZones(), getContent()]);
  const countries = [...new Set(zones.flatMap((z) => z.countries))].map((code) => ({ code, name: countryName(code) }));
  return (
    <div className="wrap">
      <div className="page-head"><h1 className="h-page">Afrekenen</h1></div>
      {geannuleerd && <p className="notice notice-info" style={{ marginBottom: 24 }}>De betaling is afgebroken. Je mandje staat nog klaar, je kunt het opnieuw proberen.</p>}
      <CheckoutForm
        zones={zones.map((z) => ({ key: z.key, name: z.name, countries: z.countries, rateCents: z.rateCents, freeFromCents: z.freeFromCents, transit: z.transit }))}
        countries={countries}
        collect={content.business.collectEnabled ? content.business.collectNote : null}
        mock={!stripeEnabled()}
      />
    </div>
  );
}
