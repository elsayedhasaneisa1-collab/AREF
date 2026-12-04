import { db } from "@/db";
import { challenges } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { normalizeChallengeId } from "@/lib/data";
import { unstable_cache } from "next/cache";
import sharp from "sharp";
import { join } from "node:path";

export async function previewDetails(value: string) {
  const id = normalizeChallengeId(value); if (!id) return null;
  return unstable_cache(async () => {
    const [row] = await db.select({id:challenges.id,ownerName:challenges.ownerName,title:challenges.title,total:sql<number>`jsonb_array_length(${challenges.questions})`.mapWith(Number),timer:challenges.timer}).from(challenges).where(eq(challenges.id,id)).limit(1);
    return row ?? null;
  }, ["aref-preview-meta-v1", id], { revalidate: 600, tags: [`aref-challenge-${id}`] })();
}
type Details = NonNullable<Awaited<ReturnType<typeof previewDetails>>>;
const W=1200,H=630;
function art(dark:boolean) { const bg=dark?"#293225":"#f9f7ee",line=dark?"#485640":"#d4dbc2",pad=dark?"#343f2d":"#e9edd8", ink=dark?"#aabb8a":"#768a52";
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${ink}" opacity=".23"/></pattern></defs><rect width="1200" height="630" fill="${bg}"/><rect x="36" y="33" width="1128" height="564" rx="31" fill="none" stroke="${line}" stroke-width="2"/><rect x="38" y="35" width="477" height="560" rx="27" fill="url(#dots)"/><path d="M505 36v560" stroke="${line}" stroke-dasharray="3 9" stroke-width="2"/><circle cx="273" cy="314" r="191" fill="${pad}"/><circle cx="273" cy="314" r="209" fill="none" stroke="${line}" stroke-width="2" stroke-dasharray="7 11"/><path d="M73 183c-17-18-3-42 19-41 3-39 59-48 74-13 22-9 53 9 47 32 29 1 29 25 0 25H82Z" fill="#faf8ef" stroke="#c7d1ae" stroke-width="2"/><path d="M382 491c-12-15-3-34 15-33 4-24 44-29 56-7 21-6 39 6 39 24 19 1 21 18 0 19h-105Z" fill="#faf8ef" stroke="#c7d1ae" stroke-width="2"/><path d="m113 405 6 15 16 6-16 5-6 15-5-15-16-5 16-6Z" fill="#dfb775"/><path d="m410 140 7 17 18 7-18 6-7 18-6-18-17-6 17-7Z" fill="#d3dcaa" stroke="${ink}" stroke-width="2"/>
<g transform="translate(122 156) scale(.8)" stroke="#283022" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="182" cy="430" rx="107" ry="12" fill="#1f261b" stroke="none" opacity=".16"/><path d="M116 293c-10 43-10 67-2 95m117-87 13 90M72 184c-34 32-67 15-62-19m277 43c40-1 59 28 40 58" fill="none" stroke-width="10"/><path d="M12 173c-11-4-18-23-14-32 2-5 8 7 12 11-8-32 4-36 10-7 4-30 14-24 10 5 13-19 19-11 11 5-6 18-14 22-29 18Z" fill="#fffdf6" stroke-width="3"/><path d="M321 261c16-9 30 12 20 19l-10 3-6-9-8 3c-5-5-3-12 4-16Z" fill="#fffdf6" stroke-width="3"/>
<path d="M54 158c-24-27-12-62 23-72 1-36 37-58 71-37 16-38 56-45 83-10 37-18 68 3 68 41 36 1 53 34 36 64 33 29 17 69-8 78 9 36-17 67-51 67-5 34-43 50-71 28-26 25-65 20-80-8-39 5-60-19-52-51-41-15-48-63-19-100Z" fill="#c3d771" stroke-width="4"/><path d="M69 121c2-12 12-20 20-22m69-36c8-14 25-20 34-17" stroke="#e8edb8" stroke-width="5" fill="none"/><ellipse cx="153" cy="141" rx="25" ry="35" fill="#fffdf6" stroke-width="3"/><ellipse cx="220" cy="136" rx="25" ry="35" fill="#fffdf6" stroke-width="3"/><ellipse cx="162" cy="145" rx="9" ry="16" fill="#283022" stroke="none"/><ellipse cx="228" cy="140" rx="9" ry="16" fill="#283022" stroke="none"/><circle cx="165" cy="139" r="3.4" fill="#fffdf6" stroke="none"/><circle cx="231" cy="134" r="3.4" fill="#fffdf6" stroke="none"/><path d="m131 93 20-7m59-4 23 5" fill="none" stroke-width="4"/><ellipse cx="116" cy="181" rx="13" ry="6" fill="#df8853" stroke="none"/><ellipse cx="257" cy="176" rx="13" ry="6" fill="#df8853" stroke="none"/><path d="M151 190q36 16 72-5c-8 47-57 49-72 5Z" fill="#283022" stroke-width="3"/><path d="M161 194q27 9 52-2l-7 13q-19 10-36 0Z" fill="#fffdf6" stroke="none"/><path d="M103 379c-10 2-28 17-39 29-8 10-3 21 13 20l63-1c12 0 17-8 14-18l-8-30c-16-8-22 3-43 0Zm129 2c-16 5-15 22-13 35 4 14 22 15 35 11l62-12c15-3 11-14-1-20l-38-15c-16-6-30-4-45 1Z" fill="#e08b57" stroke-width="4"/><path d="m66 416 84 1m72 2 98-16m-206-16 17 4m114 9 10-13" fill="none" stroke-width="4"/></g>
<rect x="572" y="74" width="533" height="4" rx="2" fill="${line}"/><path d="M570 505h536" stroke="${line}" stroke-width="2" stroke-dasharray="4 8"/><rect x="837" y="523" width="270" height="49" rx="14" fill="${dark?"#c3d771":"#2b3225"}"/>
</svg>`); }
function xml(text:string) { return text.replace(/[&<>"']/g,(ch)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[ch]||ch)); }
async function caption(text:string,fontSize:number,top:number,right:number,width:number,color:string,headline=false,boxHeight?:number) {
  const draw = (size:number) => sharp({text:{text:`<span foreground="${color}">${xml(text)}</span>`,font:`${headline ? "Baloo Bhaijaan 2" : "Tajawal"} Bold ${size}`,fontfile:join(process.cwd(),"public/fonts", headline ? "baloo-bold.ttf" : "tajawal-bold.ttf"),width,align:"right",rgba:true,dpi:72,wrap:"word-char"}}).png().toBuffer({resolveWithObject:true});
  let result = await draw(fontSize);
  if (boxHeight && result.info.height>boxHeight) result = await draw(Math.max(17,Math.floor(fontSize*boxHeight/result.info.height)));
  return {input:result.data,top,left:right-result.info.width};
}
async function render(details:Details|null) {
  const dark=!!details; const ink=dark?"#fbf9ee":"#283122", muted=dark?"#cedaaf":"#596844", accent=dark?"#d6e6ac":"#6e8446";
  const shortTitle = details?.title.trim().replace(/\s+/g," "); const owner = details?.ownerName.trim().replace(/\s+/g," ");
  const title=details ? (shortTitle && shortTitle.length>64 ? shortTitle.slice(0,62)+"…" : shortTitle || "تحدي الصحوبية") : "مين عارفك؟";
  const clips = await Promise.all([
    caption(details?"مين عارفك؟   /   دعوة خاصة":"لعبة الصحوبية بالعربي",26,93,1100,520,accent),
    ...(owner ? [caption(`${owner} بيتحدّاك`,34,151,1100,525,accent,true,61)] : []),
    caption(title,details ? (title.length>37?56:64):85,details?226:164,1100,555,ink,true,details?150:126),
    caption(details?"فاكر إنك حافظ التفاصيل؟ ورّينا وخلّي الشلّة تحكم!":"الصحوبية مش بالكلام… النتيجة هتقول!",31,details?378:316,1100,530,muted,true,65),
    caption(details?`${details.total.toLocaleString("ar-EG")} أسئلة   ·   ${details.timer ? `${details.timer.toLocaleString("ar-EG")} ثانية للسؤال` : "من غير تسجيل"}`:"أسئلة على مزاجك  ·  دعوة للشلّة  ·  لحظة الحقيقة",25,455,1100,535,accent),
    caption(details?"اقبل التحدّي ←":"اعمل تحدّيك ←",26,531,1077,215,dark?"#2b3225":"#fffef9"),
    caption(details ? "بطاقة دعوة · EL-sayed Hasan™" : "اتعملت للصحاب · EL-sayed Hasan™",20,538,795,345,muted),
  ]);
  return await sharp(art(dark),{density:72}).resize(W,H).composite(clips).png({compressionLevel:8}).toBuffer();
}
export const homePreview = unstable_cache(async () => (await render(null)).toString("base64"),["home-preview-v5"],{revalidate:86400});
const cachedChallengeImage = unstable_cache(async (details:Details) => (await render(details)).toString("base64"),["challenge-preview-v5"],{revalidate:3600});
export async function challengePreview(id:string) { const details=await previewDetails(id); return details ? cachedChallengeImage(details) : null; }
