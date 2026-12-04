import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مين عارفك؟ — تحدي الصحوبية", short_name: "مين عارفك؟",
    description: "اعمل تحديك، ابعته لصحابك، واعرف مين حافظك بجد مع عارف. تحديات مرحة، نتائج درامية، ومشاركة سهلة.",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#faf9f3", theme_color: "#faf9f3", lang: "ar", dir: "rtl",
    categories: ["entertainment", "social", "games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}