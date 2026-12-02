import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-cormorant", display: "swap" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], weight: "variable", variable: "--font-source", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PiscoCocktail.nl — pisco en wijn, direct uit Peru", template: "%s · PiscoCocktail.nl" },
  description: "De beste pisco van Nederland, rechtstreeks geïmporteerd van Peruaanse producenten. Pisco, Peruaanse wijn en cocktailrecepten, verzonden vanuit Leusden.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: { siteName: "PiscoCocktail.nl", locale: "nl_NL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#16232A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${cormorant.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
