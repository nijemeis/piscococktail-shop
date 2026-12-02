import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { Eyebrow, Icon } from "@/components/Icons";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const c = (await getContent()).company;
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="story" style={{ paddingBlock: "48px 0", alignItems: "flex-start" }}>
        <div className="story-copy">
          <Eyebrow>Contact</Eyebrow>
          <h1 className="h-page">Vragen? Neem contact op</h1>
          <p className="lead">Over een fles, een cocktail, een bestelling of een proeverij: we helpen je graag.</p>
          <div className="box" style={{ display: "grid", gap: 12 }}>
            <a href={`tel:${c.phoneHref}`} className="row" style={{ color: "var(--ink)" }}><Icon name="phone" />{c.phone}</a>
            <a href={`mailto:${c.email}`} className="row" style={{ color: "var(--ink)" }}><Icon name="mail" />{c.email}</a>
            <span className="row"><Icon name="temple" />{c.street}, {c.postcode} {c.city}</span>
            <p className="muted" style={{ fontSize: 14 }}>{c.legalName} · KvK {c.kvk} · BTW {c.vat}</p>
          </div>
        </div>
        <div className="box" style={{ flex: "1 1 440px", minWidth: 0 }}>
          <h2 className="h-card" style={{ marginBottom: 16 }}>Stuur een bericht</h2>
          <InquiryForm kind="contact" />
        </div>
      </div>
    </div>
  );
}
