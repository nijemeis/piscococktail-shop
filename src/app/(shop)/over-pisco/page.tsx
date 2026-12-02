import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Over pisco", description: "Wat is pisco, hoe wordt het gemaakt en welke soorten zijn er?" };

export default async function AboutPiscoPage() {
  const content = await getContent();
  return (
    <TextPage eyebrow={content.story.eyebrow} title="Over pisco" text={content.pages.aboutPisco}>
      <ul className="chips" style={{ marginTop: 24 }}>{content.story.grapes.map((g) => <li key={g}>{g}</li>)}</ul>
      <div className="row" style={{ marginTop: 32 }}><Link href="/shop?soort=pisco" className="btn cta">Shop pisco</Link><Link href="/cocktails" className="btn btn-outline">Cocktailrecepten</Link></div>
    </TextPage>
  );
}
