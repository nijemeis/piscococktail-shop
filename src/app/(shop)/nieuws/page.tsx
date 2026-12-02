import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { imgSrc } from "@/lib/image-urls";
import { Eyebrow } from "@/components/Icons";

export const metadata: Metadata = { title: "Nieuws" };

function postDate(d: Date): string {
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}

export default async function NewsPage() {
  const posts = await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="page-head"><Eyebrow>Nieuws</Eyebrow><h1 className="h-page">Nieuws uit Peru en Leusden</h1></div>
      {posts.length === 0 && <p className="muted">Nog geen berichten.</p>}
      <div className="brand-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
        {posts.map((p) => (
          <Link key={p.id} href={`/nieuws/${p.slug}`} className="brand-card">
            <div className="brand-card-art" style={{ background: "var(--sand)", height: 200 }}>
              {p.imageKey ? <img src={imgSrc(p.imageKey, 900)} alt="" /> : null}
            </div>
            <div className="brand-card-body" style={{ display: "grid", gap: 8 }}>
              <span>{postDate(p.publishedAt)}</span>
              <strong>{p.title}</strong>
              <p className="muted" style={{ fontSize: 15 }}>{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
