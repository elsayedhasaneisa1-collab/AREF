"use client";
import { useId } from "react";
import { arabicNumber, avatarInfo } from "@/lib/data";
import { Avatar } from "./avatars";
import { Icon } from "./icon";
export type Style = "olive"|"parchment"|"dusk";
export type CardPerson = { id:number;name:string;avatar:string;score:number };
export type CardInfo = {id:string;title:string;ownerName:string;total:number;questionCount:number;people:CardPerson[];showNames:boolean;style:Style;shape:"square"|"story";solo?:boolean};
export const styles = {olive:{title:"فستقي",paper:"#e7edcf",ink:"#293726",accent:"#5f7844",panel:"#f4f7e8",line:"#b8c89d"},parchment:{title:"ورق دافي",paper:"#f3e8d5",ink:"#3c3027",accent:"#925d45",panel:"#fcf4e7",line:"#d7bba1"},dusk:{title:"ليل المسرح",paper:"#303b31",ink:"#f8f4e2",accent:"#d1dd9d",panel:"#3d4b3c",line:"#68775b"}} as const;
const place = ["الأول","الثاني","الثالث","الرابع","الخامس"];
export function StudioCard({info}:{info:CardInfo}) {
  const cardTitle=useId(); const theme=styles[info.style]; const percent=(score:number)=>Math.round(score/Math.max(1,info.questionCount)*100);
  return <figure aria-labelledby={cardTitle} className={`studio-card theme-${info.style} format-${info.shape}`} style={{"--card-paper":theme.paper,"--card-ink":theme.ink,"--card-accent":theme.accent,"--card-panel":theme.panel,"--card-line":theme.line} as React.CSSProperties}><div className="ticket-rail"><span><i/>مين عارفك؟</span><span dir="ltr">{info.id}</span></div><Icon name="sparkles" className="ticket-star" size={37}/><div className="ticket-title"><span>{info.solo?"وسام الصحوبية":"منصة الشلّة"}</span><h2 id={cardTitle}>{info.title}</h2><p>{info.ownerName} · {arabicNumber(info.questionCount)} أسئلة</p></div>{info.people.length ? <div className="ticket-people">{info.people.slice(0,info.shape==="story"?5:3).map((person,i)=><div key={person.id}><span className="ticket-place">{info.solo?<Icon name="trophy" size={19}/>:arabicNumber(i+1)}</span>{info.showNames?<Avatar id={person.avatar} size={35}/>:<span className="ticket-anon"><Icon name="user" size={17}/></span>}<strong>{info.showNames?person.name:info.solo?"صاحب التحدّي":`المركز ${place[i]}`}</strong><b>{arabicNumber(percent(person.score))}٪</b></div>)}</div>:<div className="ticket-empty"><Icon name="trophy" size={30}/><p>في انتظار أول اسم على المنصة.</p></div>}<figcaption><span><Icon name="users" size={15}/>{arabicNumber(info.total)} مشاركة</span><strong>العِشرة أكبر من رقم.</strong></figcaption></figure>;
}
function round(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string) {ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
export async function makeStudioImage(info:CardInfo):Promise<File> {
  await document.fonts.ready; await Promise.all([document.fonts.load('700 44px "Baloo"'),document.fonts.load('700 34px "Tajawal"')]);
  const w=1080;const h=info.shape==="story"?1920:1080;const canvas=document.createElement("canvas"); canvas.width=w;canvas.height=h;const context=canvas.getContext("2d");if(!context)throw new Error("الرسم مش متاح على جهازك.");const ctx:CanvasRenderingContext2D=context;const c=styles[info.style];
  ctx.fillStyle=c.paper;ctx.fillRect(0,0,w,h);ctx.strokeStyle=c.line;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(40,40,w-80,h-80,40);ctx.stroke();
  ctx.fillStyle=c.line;for(let y=107;y<h-90;y+=23)for(let x=85;x<226;x+=23){ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  function text(value:string,size:number,x:number,y:number,color:string,maxWidth:number,display=false,dir:CanvasDirection="rtl",alignment:CanvasTextAlign="right"){ctx.direction=dir;ctx.textAlign=alignment;ctx.font=`700 ${size}px ${display?'"Baloo"':'"Tajawal"'}, sans-serif`;ctx.fillStyle=color;ctx.fillText(value,x,y,maxWidth);}
  const line=(y:number)=>{ctx.strokeStyle=c.line;ctx.setLineDash([6,10]);ctx.beginPath();ctx.moveTo(94,y);ctx.lineTo(986,y);ctx.stroke();ctx.setLineDash([]);};
  text("مين عارفك؟",44,978,132,c.ink,380,true);text(info.id,29,101,128,c.accent,240,false,"ltr","left");line(166);
  const head=info.shape==="story"?284:235;
  text(info.solo?"وسام الصحوبية":"منصة الشلّة",39,974,head,c.accent,775,true);
  text(info.title,74,974,head+104,c.ink,872,true);
  text(`${info.ownerName}  ·  ${arabicNumber(info.questionCount)} أسئلة`,35,974,head+172,c.accent,864);
  const rowH=info.shape==="story"?148:112; const gap=19; const start=info.shape==="story"?555:460;
  info.people.slice(0,info.shape==="story"?5:3).forEach((person,i)=>{const y=start+i*(rowH+gap);round(ctx,109,y,862,rowH,23,c.panel);round(ctx,883,y+(rowH-65)/2,63,65,16,c.line);
    text(info.solo?"✧":arabicNumber(i+1),43,914,y+(rowH+27)/2,c.ink,48,true,"rtl","center");
    const av=avatarInfo(person.avatar);const mid=y+rowH/2;ctx.fillStyle=info.showNames?av.bg:c.paper;ctx.beginPath();ctx.arc(826,mid,30,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=info.showNames?av.hair:c.accent;ctx.beginPath();ctx.arc(826,mid-6,10,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(826,mid+12,16,9,0,Math.PI,2*Math.PI);ctx.fill();
    text(info.showNames?person.name:info.solo?"صاحب التحدّي":`المركز ${place[i]}`,45,767,y+(rowH+28)/2,c.ink,460,true);text(`${arabicNumber(Math.round(person.score/Math.max(1,info.questionCount)*100))}٪`,51,153,y+(rowH+30)/2,c.accent,204,true,"rtl","left");});
  if(!info.people.length)text("في انتظار أول اسم على المنصة",44,949,start+100,c.accent,825,true);
  if(info.shape==="story"){const bottom=1500;ctx.strokeStyle=c.line;ctx.beginPath();ctx.arc(w/2,bottom+46,89,0,Math.PI*2);ctx.stroke();text("✧",100,540,bottom+77,c.accent,125,false,"rtl","center");text("حكاية الشلّة لسه مكملة",39,540,bottom+166,c.ink,810,true,"rtl","center");}
  line(h-155);text("العِشرة أكبر من رقم.",40,975,h-89,c.ink,520,true);text(`${arabicNumber(info.total)} مشاركة`,32,100,h-89,c.accent,315,false,"rtl","left");
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob((value)=>value?resolve(value):reject(new Error("تعذّر تجهيز الصورة.")),"image/png"));return new File([blob],`aref-${info.id}-${info.shape}.png`,{type:"image/png"});
}
export function downloadStudioImage(file:File){const url=URL.createObjectURL(file);const link=document.createElement("a");link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
