import type { NextConfig } from "next";

// Other domains that lead to the shop. Everything goes to one address, so the cart, the
// admin login and search results aren't split. Each host also needs to be added in Coolify
// (for its certificate). The outer group matters: Next wraps the value in ^…$.
const OTHER_HOSTS = "(?:(?:www\\.)?piscococktail\\.(?:be|com|de)|www\\.piscococktail\\.nl)";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp", "@prisma/client", "nodemailer"],
  experimental: {
    serverActions: { bodySizeLimit: "30mb" },
  },
  async redirects() {
    // Old WordPress/WooCommerce URLs, so links and search results keep working after the switch.
    // /product/<old-slug>/ is handled in the product page (looked up in the database).
    const brand = (from: string, to: string) => ({ source: `/product-category/${from}/:rest*`, destination: `/merken/${to}`, permanent: true });
    return [
      { source: "/:path*", has: [{ type: "host", value: OTHER_HOSTS }], destination: "https://piscococktail.nl/:path*", permanent: true },
      brand("dm", "don-merejo"),
      brand("ea", "el-alambique"),
      brand("hda", "hacienda-del-abuelo"),
      brand("intipalka", "intipalka"),
      brand("si", "spirit-of-the-incas"),
      brand("tg", "tres-generaciones"),
      { source: "/product-category/:rest*", destination: "/shop", permanent: true },
      { source: "/winkel/:rest*", destination: "/shop", permanent: true },
      { source: "/cart", destination: "/mandje", permanent: true },
      { source: "/winkelmand", destination: "/mandje", permanent: true },
      { source: "/checkout", destination: "/afrekenen", permanent: true },
      { source: "/afrekenen/:rest+", destination: "/afrekenen", permanent: true },
      { source: "/my-account/:rest*", destination: "/", permanent: true },
      { source: "/mijn-account/:rest*", destination: "/", permanent: true },
      { source: "/contact-opnemen", destination: "/contact", permanent: true },
      { source: "/algemene-voorwaarden", destination: "/voorwaarden", permanent: true },
      { source: "/blog", destination: "/nieuws", permanent: true },
      { source: "/pisco-zo-puur", destination: "/nieuws/pisco-zo-puur", permanent: true },
      { source: "/peruaanse-restaurants-in-nederland-schenken-onze-pisco", destination: "/nieuws/peruaanse-restaurants-in-nederland-schenken-onze-pisco", permanent: true },
      // The spam the old site was serving: tell search engines it is gone for good.
      { source: "/wp-admin/:rest*", destination: "/", permanent: false },
      { source: "/wp-login.php", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
