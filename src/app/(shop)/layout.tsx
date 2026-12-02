import { CartProvider } from "@/components/cart/CartProvider";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { AgeGate } from "@/components/chrome/AgeGate";
import { Icon } from "@/components/Icons";
import { getContent } from "@/lib/content";
import { getBrands } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [content, brands] = await Promise.all([getContent(), getBrands()]);
  const c = content.company;
  return (
    <CartProvider>
      <a href="#main" className="skip-link">Naar de inhoud</a>
      <div className="topbar">
        <div className="wrap topbar-in">
          <div className="topbar-group">
            {content.topbar.map((t, i) => (
              <span key={t} className={i > 0 ? "hide-sm" : undefined}><span style={{ color: "var(--lime)" }}><Icon name="check" size={16} /></span>{t}</span>
            ))}
          </div>
          <div className="topbar-group">
            <a href={`tel:${c.phoneHref}`} className="hide-sm">{c.phone}</a>
            <a href={`mailto:${c.email}`} className="hide-sm">{c.email}</a>
            <span className="nix">NIX18</span>
          </div>
        </div>
      </div>
      <Header brands={brands.map((b) => ({ name: b.name, slug: b.slug, kind: b.kind, productCount: b.productCount }))} />
      <div className="cloth-strip" aria-hidden="true" />
      <main id="main">{children}</main>
      <Footer content={content} brands={brands} />
      <AgeGate />
    </CartProvider>
  );
}
