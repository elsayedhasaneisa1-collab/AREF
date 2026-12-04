import Link from "next/link";
import { Icon } from "@/components/icon";
import { Header, Footer } from "@/components/ui";
export default function NotFound() {
  return <><Header minimal /><main className="legal-page container"><div className="game-card empty-state crash-card"><span className="empty-icon"><Icon name="search" size={34} /></span><h1>الصفحة دي مش موجودة</h1><p>يمكن الرابط اتغيّر أو التحدي خلص. جرّب ترجع للرئيسية أو تفتح تحدي جديد.</p><div className="button-row"><Link className="button button-dark" href="/">الرئيسية <Icon name="home" size={17} /></Link><Link className="button button-outline" href="/privacy">سياسة الخصوصية</Link></div></div></main><Footer /></>;
}
