import Link from "next/link";
import type { SiteContent } from "@/lib/content";
import type { BrandData } from "@/lib/catalog";
import { Social } from "@/components/Icons";
import { NewsletterForm } from "./NewsletterForm";

export function Newsletter({ content }: { content: SiteContent }) {
  return (
    <section className="newsletter" aria-labelledby="nl-title">
      <div className="wrap newsletter-in">
        <div style={{ flex: "1 1 380px" }}>
          <h2 id="nl-title">{content.newsletter.title}</h2>
          <p className="muted">{content.newsletter.text}</p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}

export function Footer({ content, brands }: { content: SiteContent; brands: BrandData[] }) {
  const c = content.company;
  const socials = (["instagram", "facebook", "linkedin"] as const).filter((s) => c[s]);
  return (
    <>
      <div className="cloth-runner" aria-hidden="true" />
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-col">
            <img src="/brand/logo-white.png" alt="PiscoCocktail.nl" className="footer-logo" width={266} height={22} />
            <p>{content.footer.tagline}</p>
            {socials.length > 0 && (
              <div className="social">
                {socials.map((s) => <a key={s} href={c[s]} aria-label={s[0].toUpperCase() + s.slice(1)} rel="noopener" target="_blank"><Social name={s} /></a>)}
              </div>
            )}
          </div>
          <div className="footer-col">
            <strong>Merken</strong>
            {brands.map((b) => <Link key={b.slug} href={`/merken/${b.slug}`}>{b.name}{b.kind === "wine" ? " (wijn)" : ""}</Link>)}
          </div>
          <div className="footer-col">
            <strong>Informatie</strong>
            <Link href="/cocktails">Cocktailrecepten</Link>
            <Link href="/over-pisco">Over pisco</Link>
            <Link href="/nieuws">Nieuws</Link>
            <Link href="/horeca">Horeca &amp; zakelijk</Link>
            <Link href="/verzending">Verzending &amp; retour</Link>
            <Link href="/voorwaarden">Algemene voorwaarden</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
          <div className="footer-col">
            <strong>Contact</strong>
            <span>{c.street}<br />{c.postcode} {c.city}</span>
            <a href={`tel:${c.phoneHref}`}>{c.phone}</a>
            <a href={`mailto:${c.email}`}>{c.email}</a>
            <Link href="/contact">Contactformulier</Link>
          </div>
        </div>
        <div className="wrap footer-legal">
          <span>{c.name} is een merknaam van {c.legalName} · KvK {c.kvk} · BTW {c.vat} · {c.street}, {c.postcode} {c.city}</span>
          <span><strong>NIX18</strong> — Wij verkopen geen alcohol aan personen onder de 18 jaar.</span>
        </div>
      </footer>
    </>
  );
}
