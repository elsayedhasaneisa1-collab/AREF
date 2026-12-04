import { homePreview, challengePreview } from "@/lib/previews";
import { normalizeChallengeId } from "@/lib/data";
export const runtime = "nodejs";
export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  try {
    const valid = normalizeChallengeId(id); const image = id === "site" ? await homePreview() : valid ? await challengePreview(valid) : null;
    if (!image) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
    const content = new Uint8Array(Buffer.from(image,"base64"));
    return new Response(content,{headers:{"Content-Type":"image/png","Content-Length":String(content.byteLength),"Cache-Control":id === "site" ? "public, max-age=3600, s-maxage=86400" : "public, max-age=120, s-maxage=900, stale-while-revalidate=120","X-Robots-Tag":"noindex"}});
  } catch(error) { console.error("Preview rendering failed", error instanceof Error ? error.message : "unknown"); return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}}); }
}
