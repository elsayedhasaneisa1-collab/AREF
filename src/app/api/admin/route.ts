import { db, pool, dbMeta } from "@/db";
import { settings, questions, challenges, attempts, feedback, accounts, userSessions, adminSessions, rateBuckets } from "@/db/schema";
import { eq, desc, count, lt, sql } from "drizzle-orm";
import { requireAdmin, getSettings, errorResponse, cleanText, ApiError, readBody, privateJson, refreshPublic, refreshChallenge, cleanupExpired } from "@/lib/server";
import { cleanSocialLinks } from "@/lib/socials";
import type { SiteSettings } from "@/lib/data";
import { randomBytes } from "node:crypto";
export const dynamic = "force-dynamic";
export async function GET() { try {
  await requireAdmin(); const total = sql<number>`jsonb_array_length(${challenges.questions})`.mapWith(Number);
  const now = new Date();
  const [config,bank,challengeRows,attemptRows,inbox,[totalChallenges],[totalPlayers],[registered],[expiredUsers],[expiredAdmins],[expiredRates],sizeRow] = await Promise.all([
    getSettings(),db.select().from(questions).limit(500),
    db.select({id:challenges.id,ownerName:challenges.ownerName,title:challenges.title,active:challenges.active,isPublic:challenges.isPublic,createdAt:challenges.createdAt,expiresAt:challenges.expiresAt,total}).from(challenges).orderBy(desc(challenges.createdAt)).limit(200),
    db.select({id:attempts.id,name:attempts.name,avatar:attempts.avatar,score:attempts.score,duration:attempts.duration,createdAt:attempts.createdAt,challengeId:attempts.challengeId,title:challenges.title,total}).from(attempts).innerJoin(challenges,eq(attempts.challengeId,challenges.id)).orderBy(desc(attempts.createdAt)).limit(1000),
    db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(200),
    db.select({value:count()}).from(challenges),db.select({value:count()}).from(attempts),db.select({value:count()}).from(accounts),
    db.select({value:count()}).from(userSessions).where(lt(userSessions.expiresAt,now)),
    db.select({value:count()}).from(adminSessions).where(lt(adminSessions.expiresAt,now)),
    db.select({value:count()}).from(rateBuckets).where(lt(rateBuckets.expiresAt,now)),
    db.execute<{ bytes: number }>(sql`select pg_database_size(current_database())::bigint as bytes`).catch(() => ({ rows: [{ bytes: 0 }] })),
  ]);
  const dbSizeBytes = Number(sizeRow.rows[0]?.bytes || 0);
  const expiredCount = expiredUsers.value + expiredAdmins.value + expiredRates.value;
  return privateJson({
    settings:config,questions:bank,challenges:challengeRows,attempts:attemptRows,feedback:inbox,
    stats:{challenges:totalChallenges.value,players:totalPlayers.value,accounts:registered.value},
    resources:{provider:dbMeta.host,isSupabase:dbMeta.isSupabase,dbSizeBytes,expiredCount,poolTotal:pool.totalCount,poolIdle:pool.idleCount,poolWaiting:pool.waitingCount},
  });
} catch(error) { return errorResponse(error); } }
export async function POST(request: Request) { try {
  await requireAdmin(); const body = await readBody(request);
  if (body.action === "settings") {
    const input = body.settings as Partial<SiteSettings>; if (!input || typeof input!=="object") throw new ApiError("راجع الإعدادات.");
    const current = await getSettings();
    const next: SiteSettings = {...current,siteName:cleanText(input.siteName,35,"اسم الموقع"),heroTitle:cleanText(input.heroTitle,60,"العنوان"),heroAccent:cleanText(input.heroAccent,60,"العنوان المميز"),heroDescription:cleanText(input.heroDescription,240,"الوصف"),announcement:input.announcement?cleanText(input.announcement,220,"التنبيه"):"",maxQuestions:Math.min(30,Math.max(5,Math.round(Number(input.maxQuestions)||15))),socialLinks:cleanSocialLinks(input.socialLinks || [])};
    for (const key of ["allowCustom","readyBank","soundEnabled","voiceEnabled","publicLeaderboard","sitePaused"] as const) next[key] = input[key]===true;
    await db.insert(settings).values({id:1,value:next}).onConflictDoUpdate({target:settings.id,set:{value:next}}); refreshPublic(true);
  } else if (body.action === "question") {
    const q = body.question as Record<string,unknown>; if (!q || !Array.isArray(q.options) || q.options.length!==4) throw new ApiError("السؤال محتاج ٤ اختيارات.");
    const options = q.options.map((value)=>cleanText(value,80,"الاختيار")); if (new Set(options).size!==4) throw new ApiError("كل اختيار لازم يكون مختلف.");
    const value = {id:q.id?cleanText(q.id,80,"كود السؤال"):`q-${randomBytes(6).toString("hex")}`,text:cleanText(q.text,160,"السؤال"),category:cleanText(q.category,40,"التصنيف"),options};
    await db.insert(questions).values(value).onConflictDoUpdate({target:questions.id,set:value}); refreshPublic();
  } else if (body.action === "deleteQuestion") {
    await db.delete(questions).where(eq(questions.id,cleanText(body.id,80))); refreshPublic();
  } else if (body.action === "toggleChallenge") {
    const id = cleanText(body.id,30);
    await db.update(challenges).set({active:body.active===true}).where(eq(challenges.id,id)); refreshChallenge(id); refreshPublic();
  } else if (body.action === "deleteChallenge") {
    const id = cleanText(body.id,30);
    await db.delete(challenges).where(eq(challenges.id,id)); refreshChallenge(id); refreshPublic();
  } else if (body.action === "deleteAttempt" || body.action === "deleteFeedback" || body.action === "readFeedback") {
    const id = Number(body.id); if (!Number.isSafeInteger(id) || id<1 || id>2147483647) throw new ApiError("اختار عنصر صحيح.");
    if (body.action === "deleteAttempt") {
      const [removed] = await db.delete(attempts).where(eq(attempts.id,id)).returning({challengeId:attempts.challengeId});
      if (removed) refreshChallenge(removed.challengeId);
      refreshPublic();
    }
    else if (body.action === "deleteFeedback") await db.delete(feedback).where(eq(feedback.id,id));
    else await db.update(feedback).set({status:body.unread === true ? "new" : "read"}).where(eq(feedback.id,id));
  } else if (body.action === "cleanup") {
    const cleaned = await cleanupExpired();
    refreshPublic(true);
    return privateJson({ok:true,cleaned});
  } else throw new ApiError("العملية دي غير متاحة.");
  return privateJson({ok:true});
} catch(error) { return errorResponse(error); } }
