import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PiscoCocktail.nl — pisco en wijn uit Peru",
    short_name: "PiscoCocktail",
    description: "De beste pisco van Nederland, direct geïmporteerd uit Peru.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#16232A",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
