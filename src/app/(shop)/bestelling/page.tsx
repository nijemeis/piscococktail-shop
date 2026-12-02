import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow, Icon } from "@/components/Icons";
import { OrderLookupForm } from "@/components/forms/OrderLookupForm";

export const metadata: Metadata = { title: "Mijn bestelling", description: "Bekijk de status van je bestelling bij PiscoCocktail.nl.", robots: { index: false } };

export default function MyOrderPage() {
  return (
    <div className="wrap-narrow" style={{ paddingBlock: "56px 88px" }}>
      <div className="stack">
        <span style={{ color: "var(--teal)" }}><Icon name="account" size={44} /></span>
        <Eyebrow>Mijn bestelling</Eyebrow>
        <h1 className="h-page">Waar is mijn pisco?</h1>
        <p className="lead">Je hebt geen account nodig. Vul je bestelnummer en het e-mailadres in waarmee je hebt besteld, en je ziet de status en de track &amp; trace van je pakket.</p>
        <div className="box"><OrderLookupForm /></div>
        <p className="muted">Je bestelnummer staat in je bevestigingsmail. Kom je er niet uit? <Link href="/contact" className="link-strong">Neem contact met ons op</Link>.</p>
      </div>
    </div>
  );
}
