import { db } from "@/db";
import { attempts } from "@/db/schema";
import { after } from "next/server";
import { getSettings, findChallenge, getProfile, ownsChallenge, cleanName, ApiError, errorResponse, rateLimit, readBody, privateJson, refreshPublic, refreshChallenge, hash } from "@/lib/server";
import { isAvatar } from "@/lib/data";
import { notifyNewAttempt } from "@/lib/push";
export const dynamic = "force-dynamic";
export async function POST(request: Request, context: { params: Promise<{id:string}> }) { try {
  const body = await readBody(request,4096); await rateLimit(request,"play",18,90);
  const {id} = await context.params; const [config,challenge,profile] = await Promise.all([getSettings(),findChallenge(id),getProfile()]);
  if (config.sitePaused) throw new ApiError("اللعب متوقف مؤقتًا. ارجع لنا قريب!",503);
  if (!challenge) throw new ApiError("التحدي مش موجود.",404);
  if (!challenge.active || (challenge.expiresAt && challenge.expiresAt<new Date())) throw new ApiError("التحدي ده خلص أو اتوقف.",410);
  const name = cleanName(body.name); const avatar = isAvatar(body.avatar) ? body.avatar : null;
  if (!avatar) throw new ApiError("اختار أفاتار قبل تسليم إجاباتك.");
  if (!Array.isArray(body.answers) || body.answers.length!==challenge.questions.length || body.answers.some((answer)=>!Number.isInteger(answer)||answer<(challenge.timer? -1:0)||answer>3)) throw new ApiError("إجاباتك مش مكتملة.");
  const answers = body.answers as number[]; const score = challenge.questions.reduce((sum,q,i)=>sum+(q.answer===answers[i]?1:0),0);
  const duration = typeof body.duration === "number" && Number.isFinite(body.duration) ? Math.max(0,Math.min(86400,Math.round(body.duration))) : 0;
  const [entry] = await db.insert(attempts).values({challengeId:challenge.id,name,avatar,playerKey:hash(profile?.id || name.toLocaleLowerCase("ar")),answers,score,duration}).onConflictDoNothing().returning({id: attempts.id});
  if (!entry) throw new ApiError("المشاركة دي مسجلة بالفعل. اختار اسم مميز لو أنت لاعب تاني.",409);
  const percent = Math.round(score/challenge.questions.length*100);
  refreshChallenge(challenge.id);
  if (challenge.isPublic) refreshPublic();
  after(async () => { await notifyNewAttempt(challenge.id,challenge.title,name,percent,challenge.ownerName).catch(()=>{}); });
  // الخصوصية: المشارك يستلم درجته فقط. تفاصيل كل سؤال (صح/غلط والإجابة الصحيحة) تُرسل لصاحب التحدي وحده.
  const isOwner = await ownsChallenge(request, challenge);
  const review = isOwner
    ? challenge.questions.map((q,i)=>({text:q.text,chosen:answers[i]===-1?"الوقت خلص":q.options[answers[i]],correct:q.options[q.answer],isCorrect:q.answer===answers[i]}))
    : undefined;
  return privateJson({score,total:challenge.questions.length,percent,name,avatar,ownerName:challenge.ownerName,isOwner,...(review ? {review} : {})});
} catch(error) { return errorResponse(error); } }
