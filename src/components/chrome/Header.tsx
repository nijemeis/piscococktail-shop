"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/cart/CartProvider";

type NavBrand = { name: string; slug: string; kind: string; productCount: number };

export function Header({ brands }: { brands: NavBrand[] }) {
  const { count, hydrated } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  const links = [
    { href: "/shop?soort=pisco", label: "Pisco", match: (p: string) => p === "/shop" && false },
    { href: "/shop?soort=wijn", label: "Wijn", match: () => false },
    { href: "/cocktails", label: "Cocktails", match: (p: string) => p.startsWith("/cocktails") },
    { href: "/horeca", label: "Horeca", match: (p: string) => p.startsWith("/horeca") },
    { href: "/nieuws", label: "Nieuws", match: (p: string) => p.startsWith("/nieuws") },
    { href: "/contact", label: "Contact", match: (p: string) => p.startsWith("/contact") },
  ];
  const cartLabel = `Winkelmand, ${hydrated ? count : 0} ${count === 1 ? "product" : "producten"}`;

  return (
    <header className="site-header">
      <div className="wrap header-in">
        <div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
          <button type="button" className="icon-btn menu-btn" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <Link href="/" className="logo" aria-label="PiscoCocktail.nl home"><img src="/brand/logo.png" alt="PiscoCocktail.nl" width={290} height={24} /></Link>
        </div>
        <nav className="main-nav" aria-label="Hoofdmenu">
          <div className="nav-drop">
            <button type="button" aria-haspopup="true" onClick={() => router.push("/merken")}>Merken <Icon name="chevron" size={14} /></button>
            <div className="nav-drop-menu">
              {brands.map((b) => (
                <Link key={b.slug} href={`/merken/${b.slug}`}>{b.name}<small>{b.kind === "wine" ? "wijn" : "pisco"}</small></Link>
              ))}
              <Link href="/merken" style={{ color: "var(--teal)" }}>Alle merken →</Link>
            </div>
          </div>
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={l.match(pathname) ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <div className="header-tools">
          <button type="button" className="icon-btn" aria-label="Zoeken" aria-expanded={searchOpen} onClick={() => setSearchOpen((o) => !o)}><Icon name="search" /></button>
          <Link href="/bestelling" className="icon-btn" aria-label="Mijn bestelling" title="Mijn bestelling" aria-current={pathname.startsWith("/bestelling") ? "page" : undefined}><Icon name="account" /></Link>
          <Link href="/mandje" className="cart-btn cta" aria-label={cartLabel}>
            <Icon name="cart" size={20} />
            <span className="cart-label">Mandje · </span>{hydrated ? count : 0}
          </Link>
        </div>
      </div>
      {searchOpen && (
        <div className="search-bar">
          <form className="wrap" action="/shop" role="search" onSubmit={() => setSearchOpen(false)}>
            <label htmlFor="q" className="sr-only">Zoek in de shop</label>
            <input ref={searchRef} id="q" name="q" type="search" className="input-pill" placeholder="Zoek op merk, druif of naam…" />
            <button type="submit" className="btn btn-dark">Zoeken</button>
          </form>
        </div>
      )}
      <div id="mobile-nav" className="mobile-nav" data-open={menuOpen}>
        <nav aria-label="Mobiel menu">
          <Link href="/shop">Shop</Link>
          <Link href="/merken">Merken</Link>
          {brands.map((b) => <Link key={b.slug} href={`/merken/${b.slug}`} className="sub">{b.name}</Link>)}
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href="/bestelling">Mijn bestelling</Link>
        </nav>
      </div>
    </header>
  );
}
