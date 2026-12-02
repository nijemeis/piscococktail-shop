import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { Eyebrow, Icon } from "@/components/Icons";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const metadata: Metadata = { title: "Horeca & zakelijk", description: "Pisco en Peruaanse wijn voor restaurants, cocktailbars, slijterijen en distributeurs. Vraag de zakelijke prijslijst aan." };

export default async function HorecaPage() {
  const content = await getContent();
  const h = content.horeca;
  const c = content.company;
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="story" style={{ paddingBlock: "48px 0", alignItems: "flex-start" }}>
        <div className="story-copy">
          <Eyebrow>{h.eyebrow}</Eyebrow>
          <h1 className="h-page">{h.title}</h1>
          <p className="lead">{h.pageIntro}</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
            {h.points.map((pt) => <li key={pt} className="row" style={{ flexWrap: "nowrap", fontSize: 17 }}><span style={{ color: "var(--teal)" }}><Icon name="check" size={20} /></span>{pt}</li>)}
          </ul>
          <p className="muted">Liever direct bellen? <a href={`tel:${c.phoneHref}`} className="link-strong">{c.phone}</a></p>
        </div>
        <div id="prijslijst" className="box" style={{ flex: "1 1 440px", minWidth: 0, scrollMarginTop: 110 }}>
          <h2 className="h-card" style={{ marginBottom: 16 }}>Vraag de prijslijst aan</h2>
          <InquiryForm kind="horeca" />
        </div>
      </div>
    </div>
  );
}
