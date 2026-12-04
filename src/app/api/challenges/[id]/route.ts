import { db } from "@/db";
import { challenges, attempts } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { normalizeChallengeId } from "@/lib/data";
import { ApiError, errorResponse, getSettings, findChallenge, ownsChallenge, privateJson, readBody, rateLimit, refreshPublic, refreshChallenge } from "@/lib/server";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

function cachedPublicChallenge(id: string) {
  return unstable_cache(async () => {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id)).limit(1);
    if (!challenge) return null;
    const leaders = challenge.isPublic
      ? await db.select({ id:attempts.id,name:attempts.name,avatar:attempts.avatar,score:attempts.score,duration:attempts.duration,createdAt:attempts.createdAt }).from(attempts).where(eq(attempts.challengeId,challenge.id)).orderBy(desc(attempts.score),asc(attempts.duration),asc(attempts.createdAt)).limit(10)
      : [];
    return {
      id: challenge.id, ownerName: challenge.ownerName, title: challenge.title,
      questions: challenge.questions.map(({ answer: _private, ...question }) => question),
      timer: challenge.timer, isPublic: challenge.isPublic, active: challenge.active,
      expiresAt: challenge.expiresAt ? challenge.expiresAt.toISOString() : null,
      ownerToken: challenge.ownerToken, ownerId: challenge.ownerId, leaders,
    };
  }, ["aref-challenge-public-v1", id], { revalidate: 15, tags: [`aref-challenge-${id}`] })();
}

export async function GET(request: Request, context: Context) { try {
  const id = normalizeChallengeId((await context.params).id);
  if (!id) throw new ApiError("التحدي ده مش موجود. اتأكد من الكود وجرب تاني.",404);
  const [cached, config] = await Promise.all([cachedPublicChallenge(id), getSettings()]);
  if (!cached) throw new ApiError("التحدي ده مش موجود. اتأكد من الكود وجرب تاني.",404);
  const isOwner = await ownsChallenge(request, { ownerToken: cached.ownerToken, ownerId: cached.ownerId });
  const leaders = isOwner && !cached.isPublic
    ? await db.select({ id:attempts.id,name:attempts.name,avatar:attempts.avatar,score:attempts.score,duration:attempts.duration,createdAt:attempts.createdAt }).from(attempts).where(eq(attempts.challengeId,cached.id)).orderBy(desc(attempts.score),asc(attempts.duration),asc(attempts.createdAt)).limit(10)
    : cached.leaders;
  const expiresAt = cached.expiresAt ? new Date(cached.expiresAt) : null;
  const payload = {
    id:cached.id, ownerName:cached.ownerName, title:cached.title, questions:cached.questions,
    timer:cached.timer, isPublic:cached.isPublic,
    active:cached.active && !config.sitePaused && (!expiresAt || expiresAt > new Date()),
    expiresAt:cached.expiresAt, isOwner, leaders,
    voiceEnabled:config.voiceEnabled, soundEnabled:config.soundEnabled,
  };
  if (isOwner) return privateJson(payload);
  return Response.json(payload, { headers: { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=30" } });
} catch(error) { return errorResponse(error); } }

export async function PATCH(request: Request, context: Context) { try {
  const body = await readBody(request,1024); await rateLimit(request,"edit-challenge",20,60);
  const challenge = await findChallenge((await context.params).id);
  if (!challenge || !(await ownsChallenge(request,challenge))) throw new ApiError("التحكم لصاحب التحدي بس.",403);
  const update: {active?:boolean;isPublic?:boolean} = {};
  if (typeof body.active === "boolean") update.active = body.active;
  if (typeof body.isPublic === "boolean") update.isPublic = body.isPublic;
  if (!Object.keys(update).length) throw new ApiError("مفيش تغيير يتسجل.");
  await db.update(challenges).set(update).where(eq(challenges.id,challenge.id));
  refreshChallenge(challenge.id); refreshPublic();
  return privateJson({ok:true});
} catch(error) { return errorResponse(error); } }
