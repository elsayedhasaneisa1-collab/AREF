import { db } from "@/db";
import { feedback } from "@/db/schema";
import { ApiError, cleanEmail, cleanName, cleanText, errorResponse, privateJson, rateLimit, readBody, getProfile } from "@/lib/server";
export async function POST(request: Request) { try {
  const body = await readBody(request,6500);
  await rateLimit(request,"feedback",5,900);
  if (body.website) return privateJson({ ok:true },201);
  const kind = String(body.kind);
  if (!["suggestion","complaint","question"].includes(kind)) throw new ApiError("اختار نوع الرسالة الأول.");
  const message = cleanText(body.message,1200,"الرسالة"); if (message.length<10) throw new ApiError("احكيلنا التفاصيل في ١٠ حروف على الأقل.");
  const profile = await getProfile();
  await db.insert(feedback).values({ kind, name:body.name ? cleanName(body.name) : profile?.name || null, email:body.email ? cleanEmail(body.email) : null,message });
  return privateJson({ ok:true },201);
} catch(error) { return errorResponse(error); } }
