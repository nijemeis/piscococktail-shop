import Link from "next/link";
import { db } from "@/lib/db";
import { getContent, fill } from "@/lib/content";
import { getBrands, getProducts, kindLabel, productCountLabel } from "@/lib/catalog";
import { Eyebrow, Icon, type IconName } from "@/components/Icons";
import { Bottle, HeroBottles, LimeSlice, Mountains, Vineyard } from "@/components/Bottle";
import { Newsletter } from "@/components/chrome/Footer";
import { ToppersGrid } from "@/components/shop/ToppersGrid";
import { RecipeCard } from "@/components/shop/RecipeCard";
import { imgSrc, imgSrcSet } from "@/lib/image-urls";

export default async function HomePage() {
  const [content, brands, products, recipes] = await Promise.all([
    getContent(),
    getBrands(),
    getProducts(),
    db.recipe.findMany({ where: { published: true, featured: true }, orderBy: { sort: "asc" }, take: 3 }),
  ]);
  const h = content.hero;
  const featured = products.find((p) => p.slug === h.featuredSlug) ?? products[0];
  const vars = { brands: brands.length };
  const c = content.company;

  return (
    <>
      <section className="wrap hero">
        <img src="/brand/peru-outline.svg" alt="" className="hero-peru" aria-hidden="true" />
        <div className="hero-copy">
          <Eyebrow>{h.eyebrow}</Eyebrow>
          <h1 className="h-hero">{h.title}</h1>
          <p className="lead">{h.lead}</p>
          <div className="row hero-ctas" style={{ marginTop: 8 }}>
            <Link href="/shop?soort=pisco" className="btn cta">{h.primary} <Icon name="arrow" size={18} /></Link>
            <Link href="/cocktails" className="btn btn-outline">{h.secondary}</Link>
          </div>
          <div className="hero-stats">
            {h.stats.map((s) => <span key={s.label}><strong>{fill(s.value, vars)}</strong>{s.label}</span>)}
          </div>
        </div>
        <div className="hero-art">
          {h.image ? (
            <img className="art-photo" src={imgSrc(h.image, 1600)} srcSet={imgSrcSet(h.image)} sizes="(max-width: 900px) 100vw, 640px" alt={h.imageAlt} fetchPriority="high" />
          ) : (
            <>
              <LimeSlice />
              <div className="hero-ground" />
              <div className="hero-runner cloth-runner" aria-hidden="true" />
              <HeroBottles />
            </>
          )}
          {featured && (
            <div className="hero-card">
              <span className="k">Uitgelicht</span>
              <strong>{featured.title}</strong>
              {h.featuredNotes && <span>{h.featuredNotes}</span>}
              <Link href={`/product/${featured.slug}`} className="link-strong" style={{ fontSize: 15, marginTop: 4 }}>Ontdek deze pisco →</Link>
            </div>
          )}
        </div>
      </section>

      <section className="wrap" aria-label="Waarom PiscoCocktail.nl" style={{ paddingBottom: 72 }}>
        <div className="usp-grid">
          {content.usps.map((u) => (
            <div key={u.title} className="usp">
              <span className="usp-icon"><Icon name={u.icon as IconName} /></span>
              <div><strong>{u.title}</strong><span>{u.text}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 88 }} aria-labelledby="brands-title">
        <div className="between" style={{ marginBottom: 28 }}>
          <div>
            <Eyebrow>{content.brands.eyebrow}</Eyebrow>
            <h2 id="brands-title" className="h-section" style={{ marginTop: 6 }}>{content.brands.title}</h2>
          </div>
          <Link href="/merken" className="link-strong">Alle merken →</Link>
        </div>
        <div className="brand-grid scroller">
          {brands.map((b) => (
            <Link key={b.slug} href={`/merken/${b.slug}`} className="brand-card">
              <div className="brand-card-art" style={{ background: b.tint }}>
                <div style={{ marginBottom: -6 }}><Bottle kind={b.kind} label={b.labelColor} width={54} height={132} /></div>
              </div>
              <div className="brand-card-body">
                <strong>{b.name}</strong>
                <span>{kindLabel(b.kind)} · {productCountLabel(b.productCount)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="sand section" aria-labelledby="toppers-title">
        <div className="wrap">
          <ToppersGrid products={products} eyebrow={content.toppers.eyebrow} title={content.toppers.title} />
          <div style={{ display: "flex", justifyContent: "center", marginTop: 36 }}>
            <Link href="/shop" className="btn btn-outline">Naar de shop</Link>
          </div>
        </div>
      </section>

      <div className="cloth-strip" aria-hidden="true" />
      <section className="night section" style={{ paddingBlock: 96 }} aria-labelledby="cocktails-title">
        <Mountains />
        <div className="wrap">
          <div className="between" style={{ marginBottom: 40, gap: "16px 48px" }}>
            <div style={{ maxWidth: 620 }}>
              <Eyebrow tone="lime">{content.cocktails.eyebrow}</Eyebrow>
              <h2 id="cocktails-title" className="h-section" style={{ margin: "6px 0 12px", fontSize: "clamp(36px, 3.9vw, 55px)" }}>{content.cocktails.title}</h2>
              <p className="night-lead">{content.cocktails.lead}</p>
            </div>
            <Link href="/cocktails" className="link-strong">Alle recepten →</Link>
          </div>
          <div className="cocktail-grid">
            {recipes.map((r) => <RecipeCard key={r.id} r={r} />)}
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBlock: 96 }}>
        <div className="story">
          <div className="story-art">
            {content.story.image
              ? <img className="art-photo" src={imgSrc(content.story.image, 1600)} srcSet={imgSrcSet(content.story.image)} sizes="(max-width: 900px) 100vw, 600px" alt={content.story.caption} loading="lazy" />
              : <Vineyard />}
            <span className="pill-label">{content.story.caption}</span>
          </div>
          <div className="story-copy">
            <Eyebrow>{content.story.eyebrow}</Eyebrow>
            <h2 className="h-section">{content.story.title}</h2>
            <p className="body-lg">{content.story.text}</p>
            <ul className="chips">{content.story.grapes.map((g) => <li key={g}>{g}</li>)}</ul>
            <Link href="/over-pisco" className="link-strong" style={{ marginTop: 4 }}>Lees meer over pisco →</Link>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 96 }}>
        <div className="b2b">
          <div className="cloth-strip" aria-hidden="true" />
          <div className="b2b-copy">
            <Eyebrow tone="pale">{content.horeca.eyebrow}</Eyebrow>
            <h2>{content.horeca.title}</h2>
            <p>{content.horeca.text}</p>
          </div>
          <div className="b2b-ctas">
            <Link href="/horeca#prijslijst" className="btn btn-white">Vraag prijslijst aan</Link>
            <a href={`tel:${c.phoneHref}`} className="btn btn-ghost-white">Bel ons</a>
          </div>
        </div>
      </section>

      <Newsletter content={content} />
    </>
  );
}
