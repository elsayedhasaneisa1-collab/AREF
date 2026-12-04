import { db } from "@/db";
import { settings, admins, adminSessions, accounts, userSessions, challenges, rateBuckets } from "@/db/schema";
import { defaultSettings, normalizeChallengeId } from "@/lib/data";
import { eq, gt, and, lt, sql } from "drizzle-orm";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { unstable_cache, revalidateTag } from "next/cache";

export const NO_STORE = { "Cache-Control": "private, no-store" };
export function privateJson(value: unknown, status = 200) { return Response.json(value, { status, headers: NO_STORE }); }
export const getSettings = unstable_cache(async () => {
  const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  return { ...defaultSettings, ...row?.value };
}, ["aref-settings-v3"], { revalidate: 120, tags: ["aref-settings"] });
export function refreshPublic(content = false) { if (content) revalidateTag("aref-settings", { expire: 0 }); revalidateTag("aref-site", { expire: 0 }); }
export function refreshChallenge(id: string) { revalidateTag(`aref-challenge-${id.toUpperCase()}`, { expire: 0 }); }
export async function cleanupExpired() {
  const now = new Date();
  const [userDel, adminDel, rateDel] = await Promise.all([
    db.delete(userSessions).where(lt(userSessions.expiresAt, now)).returning({ token: userSessions.token }),
    db.delete(adminSessions).where(lt(adminSessions.expiresAt, now)).returning({ token: adminSessions.token }),
    db.delete(rateBuckets).where(lt(rateBuckets.expiresAt, now)).returning({ key: rateBuckets.key }),
  ]);
  return { userSessions: userDel.length, adminSessions: adminDel.length, rateBuckets: rateDel.length };
}
export function hash(value: string) { return createHash("sha256").update(value).digest("hex"); }
function equalSecret(a: string,b: string) { return timingSafeEqual(Buffer.from(hash(a),"hex"), Buffer.from(hash(b),"hex")); }
const derive = promisify(scrypt);
export async function passwordHash(password: string) { const salt = randomBytes(16).toString("hex"); return `${salt}:${(await derive(password,salt,64) as Buffer).toString("hex")}`; }
export async function passwordMatches(password: string, saved?: string) { const [salt,digest] = (saved || `${"0".repeat(32)}:${"0".repeat(128)}`).split(":"); const derived = await derive(password,salt,64) as Buffer; const expected = Buffer.from(digest || "","hex"); return !!saved && derived.length === expected.length && timingSafeEqual(derived,expected); }
export async function hasAdmin() { try { const result = await db.execute(sql`select exists(select 1 from ${admins}) as found`); return (result.rows[0] as {found?:boolean}|undefined)?.found === true; } catch { return false; } }
export async function verifyAdminLogin(email: string,password: string) {
  try { const result = await db.execute(sql`select public.aref_verify_admin(${email.toLowerCase()}, ${password}) as ok`); return (result.rows[0] as {ok?:boolean}|undefined)?.ok === true; }
  catch (error) { if ((error as {code?:string}).code === "42883") throw new ApiError("إعداد الإدارة غير مكتمل. شغّل ملف supabase/schema.sql على القاعدة أولًا.",503); throw error; }
}
const secureCookie = (expires: Date) => ({ httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", expires });
export async function isAdmin() {
  const token = (await cookies()).get("aref_admin")?.value; if (!token) return false;
  const [session] = await db.select({ token: adminSessions.token }).from(adminSessions).where(and(
    eq(adminSessions.token,hash(token)), gt(adminSessions.expiresAt,new Date()),
    sql`${adminSessions.createdAt} >= coalesce((select max(updated_at) from ${admins}), to_timestamp(0))`
  )).limit(1); return !!session;
}
export async function requireAdmin() { if (!(await isAdmin())) throw new ApiError("سجّل دخولك للإدارة الأول.",401); }
export async function startAdminSession(email: string) { const token = randomBytes(32).toString("hex"); const expires = new Date(Date.now() + 86400000); await db.delete(adminSessions).where(lt(adminSessions.expiresAt,new Date())); await db.insert(adminSessions).values({ token: hash(token), email, expiresAt: expires, createdAt: new Date() }); (await cookies()).set("aref_admin",token,secureCookie(expires)); }
export async function endAdminSession() { const jar = await cookies(); const token = jar.get("aref_admin")?.value; if (token) await db.delete(adminSessions).where(eq(adminSessions.token,hash(token))); jar.set("aref_admin","",secureCookie(new Date(0))); }
export async function getProfile() { const token = (await cookies()).get("aref_user")?.value; if (!token) return null; const [profile] = await db.select({ id: accounts.id,name: accounts.name,email: accounts.email,avatar: accounts.avatar }).from(userSessions).innerJoin(accounts,eq(userSessions.userId,accounts.id)).where(and(eq(userSessions.token,hash(token)),gt(userSessions.expiresAt,new Date()))).limit(1); return profile ?? null; }
export async function startUserSession(userId: string) { await endUserSession(); const token = randomBytes(32).toString("hex"); const expires = new Date(Date.now() + 30*86400000); if (Math.random()<.04) await db.delete(userSessions).where(lt(userSessions.expiresAt,new Date())); await db.insert(userSessions).values({ token: hash(token),userId,expiresAt: expires }); (await cookies()).set("aref_user",token,secureCookie(expires)); }
export async function endUserSession() { const jar = await cookies(); const token = jar.get("aref_user")?.value; if (token) await db.delete(userSessions).where(eq(userSessions.token,hash(token))); jar.set("aref_user","",secureCookie(new Date(0))); }
export type Challenge = typeof challenges.$inferSelect;
export async function findChallenge(value: string) { const id = normalizeChallengeId(value); if (!id) return null; const [row] = await db.select().from(challenges).where(eq(challenges.id,id)).limit(1); return row ?? null; }
export async function ownsChallenge(request: Request, challenge: Pick<Challenge,"ownerToken"|"ownerId">) { const auth = request.headers.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1]; if (auth && equalSecret(hash(auth),challenge.ownerToken)) return true; if (!challenge.ownerId) return false; return (await getProfile())?.id === challenge.ownerId; }
export class ApiError extends Error { constructor(message: string,public status = 400) { super(message); } }
export function errorResponse(error: unknown) { if (error instanceof ApiError) return privateJson({ error: error.message },error.status); console.error("Application request failed",error instanceof Error ? { name: error.name, code: (error as {code?:string}).code } : {}); return privateJson({ error:"حصلت مشكلة صغيرة. جرّب تاني بعد لحظة." },500); }
export function cleanText(value: unknown,max: number,label = "البيانات") { if (typeof value !== "string") throw new ApiError(`${label}: البيانات ناقصة.`); const text = value.normalize("NFC").trim(); if (!text || text.length>max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(text)) throw new ApiError(`${label}: اكتب من ١ إلى ${max} حرف.`); return text; }
export function cleanName(value: unknown) { return cleanText(value,30,"الاسم").replace(/\s+/g," "); }
export function cleanEmail(value: unknown) { const email = cleanText(value,190,"البريد الإلكتروني").toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError("اكتب بريد إلكتروني صحيح."); return email; }
const memoryShield = new Map<string, { hits: number; until: number }>();
export async function rateLimit(request: Request,scope: string,max = 30,seconds = 60,identity?: string) {
  const source = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").at(-1) || "local").trim().slice(0,90);
  const key = hash(`${scope}:${identity || source}`); const nowMs = Date.now(); const untilMs = nowMs + seconds*1000;
  // Tier 1: Fast in-memory shield stops floods/DDoS at zero Supabase queries
  if (memoryShield.size > 4000) {
    for (const [k, v] of memoryShield) { if (v.until <= nowMs) memoryShield.delete(k); if (memoryShield.size <= 3000) break; }
  }
  const mem = memoryShield.get(key);
  if (mem && mem.until > nowMs) {
    mem.hits += 1;
    if (mem.hits > max) throw new ApiError("محاولات كتير بسرعة. استنى شوية وجرّب تاني.",429);
  } else {
    memoryShield.set(key, { hits: 1, until: untilMs });
  }
  // Tier 2: Distributed Supabase enforcement across serverless instances
  const now = new Date(nowMs); const expiresAt = new Date(untilMs);
  const [row] = await db.insert(rateBuckets).values({ key,hits:1,expiresAt }).onConflictDoUpdate({ target:rateBuckets.key,set:{ hits:sql`CASE WHEN ${rateBuckets.expiresAt} <= ${now} THEN 1 ELSE LEAST(${rateBuckets.hits} + 1, ${max+1}) END`,expiresAt:sql`CASE WHEN ${rateBuckets.expiresAt} <= ${now} THEN ${expiresAt} ELSE ${rateBuckets.expiresAt} END` } }).returning({ hits:rateBuckets.hits });
  if (row.hits > max) {
    memoryShield.set(key, { hits: max + 1, until: untilMs });
    throw new ApiError("محاولات كتير بسرعة. استنى شوية وجرّب تاني.",429);
  }
  if (Math.random()<.025) await db.execute(sql`delete from ${rateBuckets} where key in (select key from ${rateBuckets} where expires_at < now() - interval '1 hour' limit 250)`);
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin"); const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site" || fetchSite === "same-site") throw new ApiError("الطلب ده لازم ييجي من نفس الموقع.",403);
  const url = new URL(request.url); const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const declared = process.env.SITE_URL; const expected = new Set([url.origin]);
  if (declared) { try { expected.add(new URL(declared).origin); } catch {} }
  if (forwardedHost && /^[a-z0-9.\-]+(?::\d{1,5})?$/i.test(forwardedHost)) expected.add(`${request.headers.get("x-forwarded-proto") === "http" ? "http" : "https"}://${forwardedHost}`);
  if (origin && !expected.has(origin)) throw new ApiError("الطلب ده لازم ييجي من نفس الموقع.",403);
}
export async function readBody(request: Request, max = 32000) {
  checkOrigin(request);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new ApiError("نوع البيانات غير مدعوم.",415);
  if (Number(request.headers.get("content-length")) > max) throw new ApiError("حجم البيانات كبير جدًا.",413);
  const reader = request.body?.getReader(); if (!reader) throw new ApiError("البيانات المرسلة غير صحيحة.");
  const decoder = new TextDecoder(); let json = ""; let total = 0;
  for (;;) { const {done,value} = await reader.read(); if (done) break; total += value.byteLength; if (total>max) { await reader.cancel(); throw new ApiError("حجم البيانات كبير جدًا.",413); } json += decoder.decode(value,{stream:true}); }
  try { const body = JSON.parse(json+decoder.decode()); if (!body || typeof body!=="object" || Array.isArray(body)) throw new Error(); return body as Record<string,unknown>; } catch { throw new ApiError("البيانات المرسلة غير صحيحة."); }
}
