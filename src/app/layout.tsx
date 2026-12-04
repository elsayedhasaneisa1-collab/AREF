import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { siteOrigin } from "@/lib/origin";
import { ExperienceProvider } from "@/components/experience-context";
import { SiteDialogs } from "@/components/site-dialogs";
import { PWAInit } from "@/components/pwa";
import { SeoSchema } from "@/components/seo-schema";
import { author, keywords, siteName, googleSiteVerification } from "@/lib/seo";
import "./globals.css";
import "./studio.css";
export const dynamic = "force-dynamic";
const title="مين عارفك؟ — تحدي الصحوبية: مين يعرفك أكثر؟";
const description="لعبة صحوبية عربية: اعمل تحدّي أسئلة عنك، ابعته لصحابك على واتساب والسوشيال، واكتشف مين عارفك بجد ومين بيألف. أسئلة جاهزة ومخصّصة، نتائج درامية، وبطاقة مشاركة باسمك.";
export async function generateMetadata():Promise<Metadata> {
  const origin=siteOrigin(await headers()); const image=`${origin}/media/preview/site?v=5`;
  return {
    metadataBase:new URL(origin), title:{default:title,template:`%s | ${siteName}`}, description,
    applicationName:siteName, manifest:"/manifest.webmanifest", generator:"Next.js",
    keywords, authors:[{name:author.name,url:author.url}], creator:author.name, publisher:siteName,
    category:"games", classification:"لعبة اجتماعية عربية للصحاب",
    alternates:{canonical:`${origin}/`,languages:{"ar":"/","x-default":"/"}},
    verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
    robots:{index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large","max-snippet":-1,"max-video-preview":-1}},
    icons:{icon:"/icon.svg",apple:"/icons/icon-192.png",other:{rel:"apple-touch-icon",url:"/icons/icon-192.png"}},
    appleWebApp:{capable:true,statusBarStyle:"default",title:siteName},
    formatDetection:{telephone:false,email:false,address:false},
    openGraph:{title,description,url:`${origin}/`,siteName,locale:"ar_EG",type:"website",images:[{url:image,secureUrl:image.startsWith("https:")?image:undefined,width:1200,height:630,type:"image/png",alt:"مين عارفك؟ — شخصية عارف الكرتونية وبطاقة تحدي الصحوبية"}]},
    twitter:{card:"summary_large_image",title,description,site:"@elsayedhasan",creator:"@elsayedhasan",images:[{url:image,alt:"بطاقة موقع مين عارفك"}]},
    other:{"profile:first_name":"EL-sayed","profile:last_name":"Hasan","article:author":author.url},
  };
}
export const viewport: Viewport = {width:"device-width",initialScale:1,themeColor:"#faf9f3",colorScheme:"light"};
export default function RootLayout({children}:{children:ReactNode}) { return <html lang="ar" dir="rtl"><body><SeoSchema/><ExperienceProvider>{children}<SiteDialogs/><PWAInit/></ExperienceProvider></body></html>; }
