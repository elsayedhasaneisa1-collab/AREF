import { db } from "@/db";
import { challenges, questions } from "@/db/schema";
import { getSettings, cleanText, cleanName, getProfile, ApiError, errorResponse, hash, rateLimit, readBody, privateJson, refreshPublic } from "@/lib/server";
import { notifyNewChallenge } from "@/lib/push";
import type { SavedQuestion } from "@/lib/data";
import { readyQuestionMap } from "@/lib/question-bank";
import { randomBytes } from "node:crypto";
import { inArray } from "drizzle-orm";
import { after } from "next/server";
export const dynamic = "force-dynamic";
export async function POST(request: Request) { try {
  const body = await readBody(request,42000); await rateLimit(request,"create",8,120);
  const [config,profile] = await Promise.all([getSettings(),getProfile()]);
  if (config.sitePaused) throw new ApiError("عارف بياخد استراحة صغيرة. ارجع لنا قريب!",503);
  const ownerName = cleanName(body.ownerName || profile?.name); const title = cleanText(body.title || `مين يعرف ${ownerName} أكتر؟`,70,"عنوان التحدي").replace(/\s+/g," ");
  if (!Array.isArray(body.questions) || body.questions.length<3 || body.questions.length>config.maxQuestions) throw new ApiError(`اختار من ٣ إلى ${config.maxQuestions} سؤال.`);
  const items = body.questions.map((item: unknown) => { if (!item || typeof item!=="object" || Array.isArray(item)) throw new ApiError("راجع الأسئلة قبل النشر."); return item as Record<string,unknown>; });
  const ids = items.flatMap((q) => typeof q.id === "string" && !q.id.startsWith("custom-") ? [cleanText(q.id,80,"كود السؤال")] : []);
  if (new Set(ids).size !== ids.length) throw new ApiError("ما ينفعش نفس السؤال يتكرر.");
  const dbIds = ids.filter((id) => !readyQuestionMap.has(id));
  const bank = dbIds.length ? await db.select().from(questions).where(inArray(questions.id,dbIds)) : [];
  const saved: SavedQuestion[] = items.map((item) => {
    const answer = item.answer; if (typeof answer!=="number" || !Number.isInteger(answer) || answer<0 || answer>3) throw new ApiError("حدّد الإجابة الصحيحة لكل سؤال.");
    const found = bank.find((q) => q.id === item.id) ?? (config.readyBank !== false && typeof item.id === "string" ? readyQuestionMap.get(item.id) : undefined);
    if (found) {
      if (JSON.stringify(item.options) !== JSON.stringify(found.options)) throw new ApiError("سؤال جاهز اتعدل من بنك الأسئلة. احذفه واختاره من جديد.",409);
      return {...found,answer};
    }
    if (typeof item.id === "string" && !item.id.startsWith("custom-")) throw new ApiError("سؤال جاهز لم يعد متاحًا. احذفه من المسودة.",409);
    if (!config.allowCustom) throw new ApiError("الأسئلة المخصصة مش متاحة حاليًا.");
    if (!Array.isArray(item.options) || item.options.length!==4) throw new ApiError("كل سؤال محتاج ٤ اختيارات.");
    const options = item.options.map((option: unknown)=>cleanText(option,80,"الاختيار"));
    if (new Set(options.map((option)=>option.toLocaleLowerCase())).size !== 4) throw new ApiError("الاختيارات لازم تكون مختلفة.");
    return {id:`custom-${randomBytes(6).toString("hex")}`,text:cleanText(item.text,160,"السؤال"),options,category:"سؤال خاص",answer};
  });
  if (new Set(saved.map((q)=>q.text.toLocaleLowerCase().replace(/\s+/g," "))).size!==saved.length) throw new ApiError("احذف السؤال المكرر قبل النشر.");
  const timer = [0,15,30].includes(Number(body.timer)) ? Number(body.timer) : 0; const days = [1,7,30].includes(Number(body.days)) ? Number(body.days) : 7;
  const id = randomBytes(5).toString("hex").toUpperCase(); const ownerToken = randomBytes(32).toString("hex");
  await db.insert(challenges).values({ id,ownerName,title,ownerToken:hash(ownerToken),ownerId:profile?.id,questions:saved,timer,isPublic:body.isPublic===true,expiresAt:new Date(Date.now()+days*86400000) });
  refreshPublic(); after(async () => { await notifyNewChallenge(ownerName,id).catch(()=>{}); });
  return privateJson({id,ownerToken,title,ownerName},201);
} catch(error) { return errorResponse(error); } }
