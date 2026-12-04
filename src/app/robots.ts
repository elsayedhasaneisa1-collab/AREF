import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/origin";
export default function robots(): MetadataRoute.Robots {
  const base = siteOrigin();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/challenge/*/results", "/challenge/*/opengraph-image", "/challenge/*/twitter-image"] },
      { userAgent: "Twitterbot", allow: "/", disallow: ["/api/", "/admin"] },
      { userAgent: "facebookexternalhit", allow: "/", disallow: ["/api/"] },
      { userAgent: "WhatsApp", allow: "/", disallow: ["/api/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
