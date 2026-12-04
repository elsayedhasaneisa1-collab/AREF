import { db } from "@/db";
import { attempts } from "@/db/schema";
import { asc, count, desc, eq, sql } from "drizzle-orm";
import { ApiError, errorResponse, findChallenge, ownsChallenge, privateJson } from "@/lib/server";
export const dynamic = "force-dynamic";
export async function GET(request: Request, context: { params: Promise<{id:string}> }) { try {
  const challenge = await findChallenge((await context.params).id);
  if (!challenge || !(await ownsChallenge(request,challenge))) throw new ApiError("استوديو النتائج لصاحب التحدي بس. افتحه من نفس الجهاز أو من حسابك.",403);
  const [ranked, [summary], histogram] = await Promise.all([
    db.select({ id:attempts.id,name:attempts.name,avatar:attempts.avatar,score:attempts.score,answers:attempts.answers,duration:attempts.duration,createdAt:attempts.createdAt }).from(attempts).where(eq(attempts.challengeId,challenge.id)).orderBy(desc(attempts.score),asc(attempts.duration),asc(attempts.createdAt)).limit(100),
    db.select({ total:count(),average:sql<number>`coalesce(avg(${attempts.score}),0)`.mapWith(Number) }).from(attempts).where(eq(attempts.challengeId,challenge.id)),
    db.execute<{ question:number; selected:number; total:number }>(sql`select (j.position-1)::int as question, j.option::int as selected, count(*)::int as total from ${attempts} cross join lateral jsonb_array_elements_text(${attempts.answers}) with ordinality j(option,position) where ${attempts.challengeId} = ${challenge.id} group by 1,2`),
  ]);
  return privateJson({id:challenge.id,title:challenge.title,ownerName:challenge.ownerName,isPublic:challenge.isPublic,active:challenge.active,questions:challenge.questions,total:summary.total,average:Math.round(summary.average / challenge.questions.length * 100),players:ranked,breakdown:histogram.rows});
} catch(error) { return errorResponse(error); } }
