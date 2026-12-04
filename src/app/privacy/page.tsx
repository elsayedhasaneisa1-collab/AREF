import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer } from "@/components/ui";
import { Icon } from "@/components/icon";
export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "إيه البيانات اللي «مين عارفك؟» بيخزنها، وإزاي بتحميها، وحقوقك فيها — بلغة واضحة.",
  alternates: { canonical: "/privacy" },
  keywords: ["سياسة الخصوصية","شروط الاستخدام","حماية بيانات","مين عارفك","ملكية فكرية","قانون جرائم تقنية المعلومات","EL-sayed Hasan"],
  authors: [{ name: "EL-sayed Hasan" }],
  openGraph: { title: "سياسة الخصوصية — مين عارفك؟", description: "بياناتك مش لعبة. هتلاقي هنا إيه اللي بنخزنه وإيه اللي مش بنأخذه أصلًا.", url: "/privacy",
    images: [{ url: "/media/preview/site?v=5", width: 1200, height: 630, alt: "مين عارفك؟ — الهوية البصرية" }] },
  twitter: { card: "summary_large_image", title: "سياسة الخصوصية — مين عارفك؟", description: "بياناتك مش لعبة. اعرف إيه اللي بنخزنه وإيه اللي مش بنأخذه أصلًا.", images: ["/media/preview/site?v=5"] },
};
const points = [
  { icon: "flag", title: "البيانات اللي بنخزنها", text: "اسمك واسم التحدي وعدد الأسئلة وإجاباتك، كود التحدي، نتائج كل مشارك (الاسم والأفاتار والدرجة ومدة اللعب)، وبريدك وكلمة مرورك المشفّرة لو عملت حساب اختياري." },
  { icon: "lock", title: "اللي مش بنأخده أصلًا", text: "مفيش رقم تليفون، مفيش بيانات بنكية، مفيش موقع GPS، مفيش متابعات إعلانية، ومفيش بيع بيانات لأي جهة. مفيش حساب إجباري عشان تلعب." },
  { icon: "shield", title: "إزاي بنحمي البيانات", text: "التصحيح بيحصل على السيرفر مش في المتصفح، والإجابات الصح مش موجودة في رابط التحدي. جداول التطبيق مغلقة على RLS بدون أي سياسات للوصول العام، وفي حدود للطلبات وحماية من التكرار والفلود." },
  { icon: "eye", title: "إمتى بتشوف بياناتك", text: "المشارك بيشوف درجته النهائية بس؛ تفاصيل إجاباته الصح والغلط بتظهر لصاحب التحدي لوحده في استوديو خاص. الترتيب العام مش بيتعرض إلا لو صاحب التحدي فعّله بنفسه. وبطاقة المشاركة تبدأ مقفولة من غير أسماء." },
  { icon: "user", title: "حسابك الاختياري", text: "بريدك بيتخزن مشفّر (scrypt) وبيتستخدم للدخول بس. مفيش تحقق بريد ولا استرجاع كلمة مرور في النسخة دي، وتقدر تلعب كضيف في أي وقت." },
  { icon: "bell", title: "الإشعارات", text: "إشعارات Push بتشتغل بس بعد ما توافق عليها أنت. بنخزن بيانات الاشتراك (endpoint ومفاتيح التشفير) لحد ما تشيلها أو تغيّر الجهاز." },
  { icon: "chat", title: "الشكاوى والاقتراحات", text: "الرسايل بتوصل لإدارة الموقع بس، والبريد فيها اختياري عشان نقدر نرد. مفيش إجبار على بيانات تواصل." },
  { icon: "settings", title: "حقوقك", text: "تقدر تغيّر اسمك وأفاتارك، تشيل تحدياتك، توقف إشعاراتك، أو تستخدم الموقع بدون حساب خالص. لأي استفسار عن بياناتك استخدم «الشكاوى والاقتراحات» في الفوتر." },
];
export default function PrivacyPage() {
  return <><Header minimal /><main className="legal-page container">
    <nav className="legal-breadcrumb"><Link href="/">الرئيسية</Link><Icon name="chevron" size={14} /><span>سياسة الخصوصية</span></nav>
    <header className="legal-head"><span className="eyebrow"><i />آخر تحديث: ديسمبر ٢٠٢٦</span><h1>سياسة الخصوصية</h1><p>ملخص سريع: «مين عارفك؟» لعبة صحوبية. بنخزن أقل قدر ممكن من البيانات، مش بنبيعها لحد، وتحكّمك فيها كامل. تحت بالتفصيل إيه اللي بيحصل.</p></header>
    <div className="legal-grid">
      <section className="legal-card">{points.map((point) => <article key={point.title}><span><Icon name={point.icon} size={20} /></span><div><h2>{point.title}</h2><p>{point.text}</p></div></article>)}</section>
      <aside className="legal-aside">
        <div className="legal-note"><Icon name="shield" size={22} /><h2>الاستضافة والطرف التالت</h2><p>الموقع مستضاف على منصة نشر (مثل Vercel) وقاعدة البيانات على Supabase. البيانات بتتمرر عليهم لتشغيل الخدمة بس، ومش مسموح لأي طرف استخدامها لغرض تاني.</p></div>
        <div className="legal-note"><Icon name="bolt" size={22} /><h2>ملفات الكاش على جهازك</h2><p>بنحفظ محليًا على جهازك: الصوت، تقليل الحركة، مسودة التحدي، وتحدياتك المنشأة من الجهاز ده. تقدر تمسحها بمسح بيانات الموقع.</p></div>
        <div className="legal-note"><Icon name="flag" size={22} /><h2>لو عندك اعتراض</h2><p>ابعتلنا عبر «الشكاوى والاقتراحات» في الفوتر وحط بريدك لو عايز نرد عليك، وهنراجع طلبك فورًا.</p></div>
        <Link className="button button-dark button-full" href="/terms">اقرأ شروط الاستخدام <Icon name="arrow" size={17} /></Link>
      </aside>
    </div>
    <section className="legal-disclaimer"><Icon name="book" size={20} /><p><strong>تنويه:</strong> النص ده بلغة مبسطة لتجربة المستخدم، وهو وصف عملي لطريقة معالجة البيانات في هذا الموقع، ومش استشارة قانونية. أي تحديث في طريقة المعالجة هينعكس على الصفحة دي.</p></section>
  </main><Footer /></>;
}
