import { db } from "@/db";
import { attempts, challenges, questions } from "@/db/schema";
import { getSettings, errorResponse } from "@/lib/server";
import { desc, eq, count, and, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
export const dynamic = "force-dynamic";
const publicSite = unstable_cache(async () => {
  const settings = await getSettings(); const total = sql<number>`jsonb_array_length(${challenges.questions})`.mapWith(Number);
  const [bank, leaders, [challengeCount], [playerCount]] = await Promise.all([
    db.select().from(questions).orderBy(questions.category,questions.id).limit(120),
    settings.publicLeaderboard ? db.select({id:attempts.id,name:attempts.name,avatar:attempts.avatar,score:attempts.score,total,ownerName:challenges.ownerName,createdAt:attempts.createdAt}).from(attempts).innerJoin(challenges,eq(attempts.challengeId,challenges.id)).where(and(eq(challenges.isPublic,true),eq(challenges.active,true))).orderBy(desc(sql`${attempts.score}::float / greatest(${total},1)`),desc(attempts.createdAt)).limit(6) : [],
    db.select({value:count()}).from(challenges), db.select({value:count()}).from(attempts),
  ]);
  return {settings,questions:bank,leaders,stats:{challenges:challengeCount.value,players:playerCount.value}};
}, ["aref-public-v4"], {revalidate:60,tags:["aref-site","aref-settings"]});
export async function GET() { try { return Response.json(await publicSite(),{headers:{"Cache-Control":"public, max-age=0, s-maxage=60, stale-while-revalidate=300"}}); } catch(error) { return errorResponse(error); } }
