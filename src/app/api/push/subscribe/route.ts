import { db } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAdmin, readBody, ApiError, errorResponse, findChallenge, ownsChallenge, privateJson, rateLimit } from "@/lib/server";
export const dynamic = "force-dynamic";
const exact = ["fcm.googleapis.com","android.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com"];
function validEndpoint(value: unknown) {
  if (typeof value!=="string" || value.length>1700) throw new ApiError("رابط الإشعارات مش مدعوم.");
  let url: URL; try { url = new URL(value); } catch { throw new ApiError("رابط الإشعارات مش مدعوم."); }
  if (url.protocol!=="https:" || url.username || url.password || url.port || url.hash || url.pathname.length<4 || !(exact.includes(url.hostname) || url.hostname.endsWith(".web.push.apple.com") || url.hostname.endsWith(".notify.windows.com"))) throw new ApiError("مزود الإشعارات ده مش مدعوم.");
  return url.href;
}
async function scopeFor(request: Request, body: Record<string,unknown>) {
  if (body.role === "admin") { await requireAdmin(); return {role:"admin",scope:"",challengeId:null}; }
  if (body.role !== "owner" || typeof body.challengeId!=="string") throw new ApiError("حدد التحدي.");
  const challenge = await findChallenge(body.challengeId); if (!challenge || !(await ownsChallenge(request,challenge))) throw new ApiError("الإشعارات لصاحب التحدي بس.",403);
  return {role:"owner",scope:challenge.id,challengeId:challenge.id};
}
export async function POST(request: Request) { try {
  const body = await readBody(request,7500); await rateLimit(request,"push-subscribe",25,60); const scope = await scopeFor(request,body);
  const sub = body.subscription as {endpoint?:unknown;keys?:{p256dh?:unknown;auth?:unknown}} | undefined;
  const endpoint = validEndpoint(body.action === "status" ? body.endpoint : sub?.endpoint);
  if (body.action === "status") {
    const [entry] = await db.select({id:pushSubscriptions.id}).from(pushSubscriptions).where(and(eq(pushSubscriptions.endpoint,endpoint),eq(pushSubscriptions.role,scope.role),eq(pushSubscriptions.scope,scope.scope))).limit(1);
    return privateJson({subscribed:!!entry});
  }
  const p256dh = sub?.keys?.p256dh; const auth = sub?.keys?.auth;
  if (typeof p256dh!=="string" || !/^[A-Za-z0-9_-]{87}$/.test(p256dh) || Buffer.from(p256dh,"base64url")[0]!==4 || typeof auth!=="string" || !/^[A-Za-z0-9_-]{22}$/.test(auth)) throw new ApiError("مفاتيح الإشعارات غير صحيحة.");
  await db.insert(pushSubscriptions).values({endpoint,p256dh,auth,...scope}).onConflictDoUpdate({target:[pushSubscriptions.endpoint,pushSubscriptions.role,pushSubscriptions.scope],set:{p256dh,auth}});
  return privateJson({ok:true});
} catch(error) { return errorResponse(error); } }
export async function DELETE(request: Request) { try {
  const body = await readBody(request,3500); await rateLimit(request,"push-remove",25,60); const scope=await scopeFor(request,body); const endpoint=validEndpoint(body.endpoint);
  await db.delete(pushSubscriptions).where(and(eq(pushSubscriptions.endpoint,endpoint),eq(pushSubscriptions.role,scope.role),eq(pushSubscriptions.scope,scope.scope)));
  return privateJson({ok:true});
} catch(error) { return errorResponse(error); } }
