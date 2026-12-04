"use client";
import Link from "next/link";
import { Icon } from "@/components/icon";
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="legal-page container"><div className="game-card empty-state crash-card"><span className="empty-icon"><Icon name="flag" size={34} /></span><h1>عارف اتعقّد شوية… بس الموقع مش وقع</h1><p>حصل مشكلة صغيرة أثناء التحميل. جرّب تاني، ومعظم الصفحات هتشتغل عادي.</p><div className="button-row"><button className="button button-dark" onClick={reset}>جرّب تاني <Icon name="arrow" size={17} /></button><Link className="button button-outline" href="/">ارجع للرئيسية</Link></div>{error.digest && <span className="fine-print">رقم العطل: <b dir="ltr">{error.digest}</b></span>}</div></main>;
}
