import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Portail des communautés – Institut français du Togo",
    short_name: "Communautés IFT",
    description: "Annuaire, événements et impact des communautés tech accompagnées à Lomé.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F4EF",
    theme_color: "#123A8C",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
