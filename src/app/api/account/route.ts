import { db } from "@/db";
import { accounts, challenges } from "@/db/schema";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { after } from "next/server";
import { isAvatar, normalizeChallengeId } from "@/lib/data";
import { getProfile, startUserSession, endUserSession, passwordMatches, passwordHash, cleanEmail, cleanName, errorResponse, ApiError, rateLimit, readBody, checkOrigin, privateJson, hash } from "@/lib/server";
import { notifyAdmins } from "@/lib/push";
export const dynamic = "force-dynamic";
const publicProfile = { id: accounts.id,email: accounts.email,name: accounts.name,avatar: accounts.avatar };
export async function GET() { try {
  const profile = await getProfile();
  const items = profile ? await db.select({ id:challenges.id,title:challenges.title,ownerName:challenges.ownerName,createdAt:challenges.createdAt,active:challenges.active,expiresAt:challenges.expiresAt }).from(challenges).where(eq(challenges.ownerId,profile.id)).orderBy(desc(challenges.createdAt)).limit(75) : [];
  return privateJson({ profile, challenges:items });
} catch(error) { return errorResponse(error); } }
export async function POST(request: Request) { try {
  const body = await readBody(request,4096);
  if (body.action === "profile") {
    const profile = await getProfile(); if (!profile) throw new ApiError("سجّل الدخول الأول.",401);
    await rateLimit(request,"edit-profile",15,60,profile.id);
    if (!isAvatar(body.avatar)) throw new ApiError("اختار أفاتار من القائمة.");
    const [updated] = await db.update(accounts).set({ name:cleanName(body.name),avatar:body.avatar }).where(eq(accounts.id,profile.id)).returning(publicProfile);
    return privateJson({ profile:updated });
  }
  if (body.action === "claim") {
    const profile = await getProfile(); if (!profile) throw new ApiError("سجّل الدخول الأول.",401);
    await rateLimit(request,"claim",10,60,profile.id);
    const id = normalizeChallengeId(String(body.id || "")); const token = typeof body.ownerToken === "string" && /^[a-f0-9]{64}$/.test(body.ownerToken) ? body.ownerToken : "";
    if (!id || !token) throw new ApiError("التحدي غير متاح للربط.",404);
    const [item] = await db.update(challenges).set({ ownerId:profile.id }).where(and(eq(challenges.id,id),eq(challenges.ownerToken,hash(token)),sql`(${isNull(challenges.ownerId)} OR ${challenges.ownerId} = ${profile.id})`)).returning({ id:challenges.id });
    if (!item) throw new ApiError("التحدي مش متاح للربط بهذا الحساب.",403);
    return privateJson({ ok:true });
  }
  if (body.action !== "register" && body.action !== "login") throw new ApiError("العملية دي غير متاحة.");
  await rateLimit(request,body.action === "register" ? "sign-up" : "login",body.action === "register" ? 6 : 12,900);
  const email = cleanEmail(body.email); await rateLimit(request,"email-auth",12,900,email);
  if (typeof body.password !== "string" || body.password.length<8 || body.password.length>128) throw new ApiError("اكتب كلمة مرور من ٨ إلى ١٢٨ حرف.");
  if (body.action === "register") {
    const name = cleanName(body.name); const avatar = isAvatar(body.avatar) ? body.avatar : "m1";
    const [profile] = await db.insert(accounts).values({ email,name,avatar,passwordHash:await passwordHash(body.password) }).onConflictDoNothing().returning(publicProfile);
    if (!profile) throw new ApiError("مش قدرنا نعمل الحساب. لو عندك حساب، جرّب الدخول.",409);
    await startUserSession(profile.id);
    after(async () => { await notifyAdmins({ title:"حساب جديد انضمّ للشلة",body:`${name} عمل حساب جديد.`,url:"/admin",tag:`user-${profile.id}` }).catch(() => {}); });
    return privateJson({ profile },201);
  }
  const [row] = await db.select({ ...publicProfile,passwordHash:accounts.passwordHash }).from(accounts).where(eq(accounts.email,email)).limit(1);
  if (!(await passwordMatches(body.password,row?.passwordHash)) || !row) throw new ApiError("البريد أو كلمة المرور غير صحيحة.",401);
  const { passwordHash: _secret,...profile } = row; await startUserSession(profile.id); return privateJson({ profile });
} catch(error) { return errorResponse(error); } }
export async function DELETE(request: Request) { try { checkOrigin(request); await endUserSession(); return privateJson({ ok:true }); } catch(error) { return errorResponse(error); } }
