"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icon";
import { registerServiceWorker, enablePush, disablePush, getPushStatus } from "@/lib/notifications";
import { readLocal, writeLocal } from "@/lib/client";

export function PWAInit() {
  useEffect(() => { void registerServiceWorker(); }, []);
  return null;
}

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export function useInstallApp() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone) setInstalled(true);
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as BeforeInstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt); window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  const install = async () => { if (!prompt) return false; await prompt.prompt(); const choice = await prompt.userChoice; setPrompt(null); return choice.outcome === "accepted"; };
  return { canPrompt: !!prompt, installed, install };
}

const installPerks = [
  "إشعارات فورية أول ما صاحبك يجاوب تحديك",
  "يفتح في ثانية وكأنه تطبيق حقيقي على موبايلك",
  "تتابع الترتيب والنتائج من غير ما تدور على اللينك",
  "مشاركة أسرع لتحدياتك على واتساب والسوشيال",
  "تجربة كاملة الشاشة من غير تشتيت المتصفح",
  "أيقونة ثابتة تخليك ترجع للعبة والشلة بضغطة"
];

export function InstallAppCard({ compact = false, onToast }: { compact?: boolean; onToast?: (t: string) => void }) {
  const { canPrompt, installed, install } = useInstallApp();
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => { setDismissed(readLocal("aref-install-dismissed", false)); }, []);
  if (installed) return <div className="install-card installed"><Icon name="check" size={20} /><div><strong>التطبيق متثبت عندك 🎉</strong><p>عارف هيبقى أقرب لك، والإشعارات هتوصل أسرع.</p></div></div>;
  if (dismissed && compact) return null;
  const handleInstall = async () => { if (canPrompt) { const ok = await install(); if (ok) onToast?.("تمام! التطبيق اتثبت على جهازك."); } else onToast?.("من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق» وخليك قريب من الشلة."); };
  return <div className={`install-card ${compact ? "install-card-compact" : ""}`}>
    <div className="install-head"><span className="install-icon"><Icon name="download" size={22} /></span><div><span className="eyebrow">خلّي عارف في جيبك</span><h3>حمّل التطبيق… ومتفوّتش ولا إجابة!</h3><p>عشان كل تحدي، كل نتيجة، وكل ضحكة توصلك في وقتها.</p></div>{compact && <button className="icon-button" aria-label="إخفاء" onClick={() => { setDismissed(true); writeLocal("aref-install-dismissed", true); }}><Icon name="x" size={16} /></button>}</div>
    <ul className="install-perks">{installPerks.map((p) => <li key={p}><Icon name="check" size={15} />{p}</li>)}</ul>
    <button className="button button-dark button-full" onClick={handleInstall}><Icon name="download" size={18} />{canPrompt ? "ثبّت التطبيق دلوقتي" : "اعرف إزاي تثبّته"}</button>
    {!canPrompt && <p className="fine-print">على iPhone: افتح من Safari ثم مشاركة ← إضافة إلى الشاشة الرئيسية.</p>}
  </div>;
}

export function SharePanel({ url, title, text, compact = false }: { url: string; title: string; text: string; compact?: boolean }) {
  const encodedUrl = encodeURIComponent(url); const encodedText = encodeURIComponent(`${text}\n${url}`);
  const links = [
    { name: "واتساب", icon: "whatsapp", href: `https://wa.me/?text=${encodedText}`, className: "share-wa" },
    { name: "فيسبوك", icon: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, className: "share-fb" },
    
    { name: "تيليجرام", icon: "telegram", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(text)}`, className: "share-tg" },
    { name: "X", icon: "xSocial", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodedUrl}`, className: "share-x" },
  ];
  return <div aria-label={`شارك ${title}`} className={`share-panel ${compact ? "share-panel-compact" : ""}`}>
    {!compact && <div className="share-pitch"><Icon name="sparkles" size={18} /><p><strong>هو ده إيه؟</strong> تحدي هيكشف مين حافظك بجد ومين بيألف! ابعته بالشكل اللي يخلي الكل يقول «استنوا… هثبت لكم» 😏</p></div>}
    <div className="share-grid">{links.map((l) => <a key={l.name} href={l.href} target="_blank" rel="noreferrer" className={`share-chip ${l.className}`}><Icon name={l.icon} size={17} />{l.name}</a>)}</div>
    {!compact && <p className="share-sample" dir="rtl">نص مقترح: <q>{text}</q></p>}
  </div>;
}

export function NotificationToggle({ role, challengeId, ownerToken, onToast }: { role: "admin" | "owner"; challengeId?: string; ownerToken?: string; onToast: (t: string) => void }) {
  const [status, setStatus] = useState<{ supported: boolean; subscribed: boolean }>({ supported: true, subscribed: false });
  const [busy, setBusy] = useState(false);
  useEffect(() => { let active=true; getPushStatus(role,{challengeId,ownerToken}).then((value)=>{if(active)setStatus(value);}).catch(()=>{});return()=>{active=false;}; }, [role,challengeId,ownerToken]);
  const toggle = async () => {
    setBusy(true);
    try {
      if (!status.supported) { onToast("التنبيهات محتاجة متصفح داعم. على iPhone افتح التطبيق بعد تثبيته من Safari."); return; }
      if (status.subscribed) { await disablePush(role, { challengeId, ownerToken }); setStatus((s) => ({ ...s, subscribed: false })); onToast("الإشعارات اتقفلت على الجهاز ده."); }
      else { await enablePush(role, { challengeId, ownerToken }); setStatus((s) => ({ ...s, subscribed: true })); onToast(role === "admin" ? "تمام! هيوصلك إشعار بكل تحدي جديد أو إجابة." : "تمام! أول ما حد يجاوب تحديك هيوصلك إشعار."); }
    } catch (e) { onToast((e as Error).message); }
    finally { setBusy(false); }
  };
  const label = role === "admin" ? "إشعارات الإدارة" : "نبّهني لما حد يجاوب";
  return <button className={`notify-toggle ${status.subscribed ? "on" : ""}`} onClick={toggle} disabled={busy}><Icon name={status.subscribed ? "check" : "bell"} size={17} />{busy ? "لحظة…" : status.subscribed ? `${label} مفعّلة` : label}</button>;
}
