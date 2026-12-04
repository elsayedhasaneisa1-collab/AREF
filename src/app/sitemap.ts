import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/origin";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteOrigin(); const updated = new Date();
  const pages = ["", "/guide", "/privacy", "/terms", "/#how-it-works", "/#features", "/#leaderboard", "/#app", "/#faq"];
  return pages.map((path) => ({ url: `${base}${path}`, lastModified: updated, changeFrequency: path === "" ? "daily" : "monthly", priority: path === "" ? 1 : path.startsWith("/#") ? 0.9 : 0.5 }));
}
