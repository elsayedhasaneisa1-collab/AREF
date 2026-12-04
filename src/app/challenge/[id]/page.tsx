import type { Metadata } from "next";
import { headers } from "next/headers";
import { siteOrigin } from "@/lib/origin";
import { previewDetails } from "@/lib/previews";
import ChallengeClient from "./challenge-client";
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata> {
  const {id}=await params; const origin=siteOrigin(await headers());
  const details=await previewDetails(id).catch(()=>null);
  if (!details) return { title:"التحدّي غير متاح",description:"تأكد من لينك التحدّي أو اعمل تحدّي جديد للشلة.",alternates:{canonical:null},robots:{index:false,follow:true} };
  const canonical=`${origin}/challenge/${details.id}`; const image=`${origin}/media/preview/${details.id}?v=5`;
  const title=`${details.ownerName} بيتحدّاك — ${details.title}`;
  const description=`👀 فاكر إنك تعرف ${details.ownerName} بجد؟ جاوب ${details.total.toLocaleString("ar-EG")} أسئلة، وشوف عارف هيقول إيه في لحظة الحقيقة. من غير تسجيل إجباري!`;
  const alt=`دعوة تحدّي باسم ${details.ownerName}، ${details.total} أسئلة`;
  return {
    title, description, alternates:{canonical}, robots:{index:false,follow:true,googleBot:{index:false,follow:true}},
    keywords:[`${details.ownerName}`,`${details.title}`,"تحدي الصحاب","مين يعرفك أكثر","اختبار الصداقة","لعبة صحوبية","تحدي الشلة","أسئلة عني","من يعرفك اكثر","friendship quiz","who knows me better","EL-sayed Hasan"],
    authors:[{name:"EL-sayed Hasan",url:"https://wa.me/201128351702"}],
    openGraph:{title,description,url:canonical,siteName:"مين عارفك؟",type:"website",locale:"ar_EG",images:[{url:image,secureUrl:image.startsWith("https:")?image:undefined,width:1200,height:630,type:"image/png",alt}]},
    twitter:{card:"summary_large_image",title,description,images:[{url:image,alt}]},
    other:{"profile:first_name":"EL-sayed","profile:last_name":"Hasan"},
  };
}
export default function Page() { return <ChallengeClient/>; }
