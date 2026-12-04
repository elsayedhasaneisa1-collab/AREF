import { socialPlatforms, type SocialLink, type SocialPlatform } from "@/lib/data";
import { ApiError } from "@/lib/server";
const hosts: Record<SocialPlatform,string[]> = {
  instagram:["instagram.com"], facebook:["facebook.com","fb.com"], tiktok:["tiktok.com"], telegram:["t.me","telegram.me"], xSocial:["x.com","twitter.com"], youtube:["youtube.com","youtu.be"], whatsapp:["wa.me","whatsapp.com"], threads:["threads.net","threads.com"],
};
export function cleanSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value) || value.length>8) throw new ApiError("اختار لحد ٨ روابط سوشيال.");
  const seen = new Set<SocialPlatform>();
  return value.map((item: unknown) => {
    if (!item || typeof item!=="object" || !("platform" in item) || !("url" in item) || typeof item.platform!=="string" || !Object.hasOwn(socialPlatforms,item.platform) || typeof item.url!=="string" || item.url.length>360) throw new ApiError("راجع رابط السوشيال.");
    const platform = item.platform as SocialPlatform; if (seen.has(platform)) throw new ApiError("ضيف رابط واحد بس لكل منصة."); seen.add(platform);
    let url: URL; try { url = new URL(item.url.trim()); } catch { throw new ApiError(`اكتب رابط ${socialPlatforms[platform]} كامل.`); }
    if (url.protocol!=="https:" || url.username || url.password || url.port || !hosts[platform].some((host)=>url.hostname===host || url.hostname.endsWith(`.${host}`))) throw new ApiError(`رابط ${socialPlatforms[platform]} لازم يكون HTTPS وعلى نفس المنصة.`);
    return {platform,url:url.href};
  });
}
