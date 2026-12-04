"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icon";
import { useExperience } from "./experience-context";
import { socialPlatforms } from "@/lib/data";
import { Avatar } from "./avatars";
export function Brand({ compact = false }: { compact?: boolean }) { const { site } = useExperience(); return <Link href="/" className={`brand ${compact ? "compact" : ""}`} aria-label="مين عارفك — الرئيسية"><span className="brand-mark"><i /><i /><b /></span><span><strong>{site.settings.siteName}</strong>{!compact && <small>للصحاب… واللي فاكرين نفسهم صحاب</small>}</span></Link>; }
export function Header({ minimal = false }: { minimal?: boolean }) {
  const { setPanel, sound, toggleSound, profile } = useExperience(); const [menu, setMenu] = useState(false);
  return <header className="site-header"><div className="container header-inner"><Brand /><nav className={menu ? "main-nav open" : "main-nav"} aria-label="التنقل الرئيسي"><Link className="nav-home" href="/" onClick={() => setMenu(false)}>الرئيسية<span /></Link><Link href="/#how-it-works" onClick={() => setMenu(false)}>إزاي نلعب؟</Link><Link href="/#features" onClick={() => setMenu(false)}>ليه عارف؟</Link><Link href="/#leaderboard" onClick={() => setMenu(false)}>لوحة الأبطال <Icon name="trophy" size={15} /></Link></nav><div className="header-actions"><button className={`icon-button profile-button ${profile ? "signed-in" : ""}`} title={profile ? "حسابي" : "تسجيل الدخول — اختياري"} aria-label={profile ? "حسابي" : "تسجيل الدخول"} onClick={() => setPanel("account")}>{profile ? <Avatar id={profile.avatar} size={26} /> : <Icon name="user" size={18} />}</button><button className="icon-button sound-button" onClick={toggleSound} aria-label={sound ? "كتم الصوت" : "تشغيل الصوت"} title={sound ? "كتم الصوت" : "تشغيل الصوت"}><Icon name={sound ? "volume" : "muted"} size={19} /><span className={`sound-dot ${sound ? "on" : ""}`} /></button><button className="button button-dark header-create" onClick={() => setPanel("create")}>{minimal ? "اعمل تحديك" : "ابدأ التحدي"}<Icon name="arrow" size={17} /></button><button className="icon-button menu-button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="القائمة"><Icon name={menu ? "x" : "menu"} /></button></div></div></header>;
}
export function Footer() {
  const { site, setPanel, reducedMotion, toggleMotion } = useExperience();
  const links = site.settings.socialLinks || [];
  const year = new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false });
  const wa = `https://wa.me/201128351702?text=${encodeURIComponent("السلام عليكم 👋، جيت من موقع «مين عارفك؟» وحبيت أتواصل معاك بخصوص المشروع.")}`;
  return <footer className="site-footer">
    <div className="footer-banner"><img src="/images/footer-band.jpg" alt="" width={1920} height={600} loading="lazy" /><div className="footer-banner-inner container"><div className="footer-banner-copy"><span className="footer-kicker"><i />الصحوبية مش بالكلام…</span><h2>النتيجة بتتكلم.<span>وابدأ حكايتكم دلوقتي.</span></h2><p>أسئلة على مزاجك، لينك واحد يلّم الشلّة، ومشهد بيعلن مين حافظك بجد. كل ده ببلاش ومن غير تسجيل إجباري.</p><div className="footer-banner-actions"><button className="button button-green" onClick={() => setPanel("create")}>اعمل تحديك <Icon name="arrow" size={17} /></button><button className="button footer-ghost" onClick={() => setPanel("join")}>معايا كود</button></div></div></div></div>
    <div className="footer-main container">
      <div className="footer-brand-col"><Brand compact /><p>لعبة صحوبية عربية للصحاب: أسئلة عنك، تحدي بين الشلة، ونتيجة بتقول مين عارفك أكتر. أسئلة جاهزة ومخصصة، حساب اختياري، وبدون تحميل.</p><p className="footer-topics">تحدي الصحاب · مين يعرفك أكثر · اختبار الصداقة · تحدي الشلة · أسئلة وأجوبة · لعبة عربية أونلاين</p>{links.length > 0 && <nav className="footer-socials" aria-label="حساباتنا على السوشيال ميديا"><span>تابعنا</span>{links.map((link) => <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={socialPlatforms[link.platform]} title={socialPlatforms[link.platform]}><Icon name={link.platform} size={18} /></a>)}</nav>}</div>
      <div className="footer-col"><h3>اللعب</h3><button onClick={() => setPanel("create")}>اعمل تحديك</button><button onClick={() => setPanel("join")}>معايا كود</button><button onClick={() => setPanel("history")}>تحدياتي</button><button onClick={() => setPanel("account")}>حسابي</button></div>
      <div className="footer-col"><h3>الموقع</h3><Link href="/#how-it-works">إزاي نلعب؟</Link><Link href="/#features">المميزات</Link><Link href="/#leaderboard">لوحة الأبطال</Link><button onClick={() => setPanel("feedback")}>الشكاوى والاقتراحات</button></div>
      <div className="footer-col"><h3>قانوني</h3><Link href="/guide">شرح الموقع</Link><Link href="/privacy">سياسة الخصوصية</Link><Link href="/terms">شروط الاستخدام</Link><Link href="/terms">حماية ملفات المشروع</Link><button onClick={toggleMotion}><Icon name="leaf" size={14} />{reducedMotion ? "تشغيل الحركات" : "تقليل الحركة"}</button></div>
    </div>
    <div className="footer-credit container"><span className="credit-line" dir="ltr">&lt;Developed by ="<a href={wa} target="_blank" rel="noopener noreferrer" title="تواصل عبر واتساب">EL-sayed Hasan™</a>" andPowerd=true/&gt;</span><span className="footer-copy">© {year} {site.settings.siteName} · كل الحقوق محفوظة</span><button className="footer-top-link" onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" })}><Icon name="arrowUp" size={15} />فوق</button></div>
  </footer>;
}
export function Modal({ title, subtitle, children, onClose, wide = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDivElement>(null); const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null; const oldOverflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    const first = dialog.current?.querySelector<HTMLElement>("input, button, select, textarea, [tabindex='0']"); first?.focus();
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return; const items = [...(dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), select, textarea, a[href], [tabindex='0']") || [])].filter((el) => el.offsetParent !== null);
      const start = items[0]; const end = items[items.length - 1]; if (event.shiftKey && document.activeElement === start) { event.preventDefault(); end?.focus(); } else if (!event.shiftKey && document.activeElement === end) { event.preventDefault(); start?.focus(); }
    };
    document.addEventListener("keydown", handle); return () => { document.removeEventListener("keydown", handle); document.body.style.overflow = oldOverflow; previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div ref={dialog} className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><div><span className="eyebrow">شوية لعب… شوية حقيقة</span><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button close-button" onClick={onClose} aria-label="إغلاق"><Icon name="x" /></button></div>{children}</div></div>;
}
export function ErrorMessage({ message }: { message: string }) { return message ? <div className="error-message" role="alert"><Icon name="flag" size={18} />{message}</div> : null; }
export function Loading({ text = "عارف بيجهّز الحكاية…" }: { text?: string }) { return <div className="loading-state"><span className="loading-dots"><i /><i /><i /></span><p>{text}</p></div>; }
export function Confetti() { return <div className="confetti" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 23) % 100}%`, background: ["#b5ce65", "#df8853", "#f4e0a7", "#596148"][i % 4], animationDelay: `${(i % 9) * .13}s`, animationDuration: `${2 + (i % 4) * .4}s`, rotate: `${i * 31}deg` }} />)}</div>; }
