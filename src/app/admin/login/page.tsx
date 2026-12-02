import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Shop manager login", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="login admin">
      <div className="panel">
        <img src="/brand/logo.png" alt="PiscoCocktail.nl" style={{ height: 20, width: "auto" }} />
        <div className="help" style={{ marginTop: 6, letterSpacing: "0.14em", fontWeight: 700 }}>SHOP MANAGER</div>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </main>
  );
}
