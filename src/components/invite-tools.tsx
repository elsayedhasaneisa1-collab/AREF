"use client";
import { useState, useEffect } from "react";
import { Icon } from "./icon";
import { SharePanel } from "./pwa";
import { copyText } from "@/lib/client";
import { useExperience } from "./experience-context";
export function InviteTools({id,title,ownerName,caption,compact=false}:{id:string;title:string;ownerName:string;caption?:string;compact?:boolean}) {
  const [url,setUrl]=useState(""); const [qrOpen,setQrOpen]=useState(false); const [qr,setQr]=useState("");const [qrError,setQrError]=useState(false); const {toast}=useExperience();
  useEffect(()=>{setUrl(`${location.origin}/challenge/${id}`);setQr("");setQrError(false);},[id]);
  useEffect(()=>{if(!qrOpen||!url)return;let active=true;import("qrcode").then((code)=>code.toDataURL(url,{width:240,margin:2,color:{dark:"#2b3225",light:"#fffef9"}})).then((source)=>{if(active)setQr(source);}).catch(()=>{if(active)setQrError(true);});return()=>{active=false;};},[qrOpen,url]);
  const text=caption||`👀 ${ownerName} عامل تحدّي! اللي بيقول «أنا حافظك» يدخل يثبتها… النتيجة على المسرح 🎬💚`;
  async function copy(message:string){try{await copyText(message);toast("اتنسخ. الشلّة مستنياك!");}catch(e){toast((e as Error).message);}}
  if(!url)return null;
  return <div className="invite-tools"><div className="challenge-code-plate"><span><Icon name="flag" size={15}/>كود التحدي — انسخوه، هتحتاجوه 🥰</span><strong dir="ltr">{id}</strong><button type="button" onClick={()=>void copy(id)}><Icon name="copy" size={15}/>انسخ الكود</button></div><div className="copy-field"><input value={url} readOnly dir="ltr" aria-label="رابط التحدّي" onFocus={(e)=>e.target.select()}/><button type="button" className="button button-dark" onClick={()=>void copy(url)}><Icon name="copy" size={17}/>نسخ الرابط</button></div><SharePanel url={url} title={title} text={text} compact={compact}/><div className="invite-actions"><button type="button" className="button button-outline button-small" onClick={()=>void copy(`${text}\n${url}`)}><Icon name="chat" size={16}/>نسخ الرسالة</button><button type="button" className="button button-outline button-small" aria-expanded={qrOpen} onClick={()=>setQrOpen(!qrOpen)}><Icon name="qr" size={17}/>{qrOpen?"إخفاء QR":"كود QR"}</button><button type="button" className="button button-outline button-small" onClick={async()=>{if (!navigator.share) {await copy(`${text}\n${url}`);return;}try{await navigator.share({title,text,url});}catch(e){if((e as Error).name!=="AbortError")await copy(`${text}\n${url}`);}}}><Icon name="share" size={16}/>مشاركة الجهاز</button></div>{qrOpen&&<div className="qr-plate">{qr?<><img src={qr} alt="كود QR لدعوة التحدي" width={156} height={156}/><a className="text-link" href={qr} download={`aref-invite-${id}.png`}><Icon name="download" size={15}/>تحميل الكود</a></>:<p>{qrError?"تعذّر عمل الكود. تقدر تنسخ اللينك بدلًا منه.":"بنجهّز كود الدعوة…"}</p>}</div>}</div>;
}
