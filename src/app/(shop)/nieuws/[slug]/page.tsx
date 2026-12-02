import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { imgSrc } from "@/lib/image-urls";
import { TextPage } from "@/components/TextPage";

async function load(slug: string) {
  const p = await db.post.findUnique({ where: { slug } });
  return p?.published ? p : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await load((await params).slug);
  if (!p) notFound();
  return (
    <TextPage eyebrow={p.publishedAt.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })} title={p.title} text={p.body}>
      {p.imageKey && <img src={imgSrc(p.imageKey, 1600)} alt="" style={{ borderRadius: 22, marginTop: 28 }} />}
      <p style={{ marginTop: 32 }}><Link href="/nieuws" className="link-strong">← Alle nieuws</Link></p>
    </TextPage>
  );
}
