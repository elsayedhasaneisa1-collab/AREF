import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer } from "@/components/ui";
import { Icon } from "@/components/icon";

export const metadata: Metadata = {
  title: "شرح الموقع — إزاي تستخدم «مين عارفك؟»",
  description: "دليل سريع وواضح لشرح موقع «مين عارفك؟»: إزاي تعمل تحدّي لصحابك، تشاركه على السوشيال، تشوف إجاباتهم في استوديو النتائج، وتثبّته كتطبيق.",
  alternates: { canonical: "/guide" },
  keywords: ["شرح موقع مين عارفك", "إزاي نلعب مين عارفك", "دليل تحدي الصحاب", "اختبار الصداقة", "تحدي الشلة", "EL-sayed Hasan"],
  authors: [{ name: "EL-sayed Hasan" }],
  openGraph: {
    title: "شرح الموقع — دليل «مين عارفك؟»",
    description: "كل حاجة محتاج تعرفها في دقيقة: إنشاء التحدّي، المشاركة، مشهد النتيجة، واستوديو صحابك.",
    url: "/guide",
    images: [{ url: "/media/preview/site?v=5", width: 1200, height: 630, alt: "مين عارفك؟ — شرح الموقع" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "شرح الموقع — مين عارفك؟",
    description: "اعرف إزاي تعمل تحدّي لصحابك وتكشف مين حافظ تفاصيلك.",
    images: ["/media/preview/site?v=5"],
  },
};

const steps = [
  {
    icon: "edit",
    title: "١) اعمل تحدّيك في دقيقتين",
    text: "اضغط «ابدأ التحدي»، اكتب اسمك وعنوان التحدّي، واختار المدة والمؤقت. بعدها اكتب أسئلتك بنفسك (٣ أسئلة أو أكتر) مع ٤ اختيارات لكل سؤال وعلّم على الإجابة الصح. مسودتك بتتحفظ تلقائيًا لو قفلت الصفحة بالغلط.",
  },
  {
    icon: "share",
    title: "٢) شارك اللينك أو الكود مع الشلّة",
    text: "أول ما تنشر التحدّي هيظهر لك كود قصير، رابط ببطاقة معاينة فيها اسمك، كود QR للتحميل، وأزرار مشاركة جاهزة لواتساب وفيسبوك وتيليجرام وX. إجاباتك الصح مش بتظهر لحد قبل اللعب.",
  },
  {
    icon: "users",
    title: "٣) صحابك يجاوبوا بأفاتارهم",
    text: "صاحبك يفتح اللينك أو يدخل الكود، يكتب اسمه ويختار أفاتار من ٢٠ شخصية (١٠ شبابي و١٠ بناتي)، ويجاوب على أسئلتك من غير ما يحتاج يعمل حساب.",
  },
  {
    icon: "sparkles",
    title: "٤) مشهد النتيجة السينمائي",
    text: "السيرفر بيصحّح الإجابات بأمان، وبعدها بيتفتح الستار على «عارف» و«لمعة» في مشهد حواري بيتغيّر حسب الدرجة، مع بطاقة نتيجة قابلة للتحميل والمشاركة.",
  },
  {
    icon: "camera",
    title: "٥) استوديو نتائجك الخاص",
    text: "ادخل على «استوديو نتائجي» تشوف مين جاوب، تفاصيل إجابات كل صاحب، أنهي سؤال لخبط الشلّة، وتصمّم بطاقة ترتيب مربّعة أو ستوري ٩:١٦ (بإخفاء أو إظهار الأسماء) جاهزة للسكرين شوت أو التحميل.",
  },
  {
    icon: "bell",
    title: "٦) ثبّته كتطبيق وفعّل الإشعارات",
    text: "تقدر تثبّت «مين عارفك؟» على شاشة موبايلك كتطبيق PWA كامل الشاشة، وتفعّل الإشعارات عشان يوصلك تنبيه أول ما صاحبك يسلّم إجابته.",
  },
];

export default function GuidePage() {
  return (
    <>
      <Header minimal />
      <main className="legal-page container">
        <nav className="legal-breadcrumb">
          <Link href="/">الرئيسية</Link>
          <Icon name="chevron" size={14} />
          <span>شرح الموقع</span>
        </nav>

        <header className="legal-head">
          <span className="eyebrow"><i />دليل سريع للصحاب</span>
          <h1>شرح موقع «مين عارفك؟»</h1>
          <p>
            فكرة الموقع بسيطة: بدل الكلام الكتير، اعمل تحدّي بأسئلة عن تفاصيلك، ابعته لشلّتك، وخلي
            «عارف» يكشف مين حافظك بجد… ومين بيألف عليك! هنا شرح سريع لكل خطوة وميزة في الموقع.
          </p>
        </header>

        <div className="legal-grid">
          <section className="legal-card">
            {steps.map((step) => (
              <article key={step.title}>
                <span><Icon name={step.icon} size={20} /></span>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </section>

          <aside className="legal-aside">
            <div className="legal-note">
              <Icon name="user" size={22} />
              <h2>الحساب اختياري بالكامل</h2>
              <p>
                تقدر تعمل تحدّي وتلعب كضيف فورًا. ولو عملت حساب اختياري، تحدياتك بتفضل محفوظة
                وتقدر تفتح استوديو النتائج بتاعك من أي جهاز تاني.
              </p>
            </div>

            <div className="legal-note">
              <Icon name="lock" size={22} />
              <h2>خصوصية تحدّيك في إيدك</h2>
              <p>
                إنت اللي تختار الترتيب يكون خاص بيك أو علني للشلّة، وتقدر توقف استقبال الردود في
                أي لحظة، وبطاقة الترتيب تبدأ مخفية الأسماء عشان تشاركها بأمان.
              </p>
            </div>

            <div className="legal-note">
              <Icon name="shield" size={22} />
              <h2>من غير إعلانات ولا تعقيد</h2>
              <p>
                الموقع مجاني وسريع على الموبايل والكمبيوتر، بيشتغل بدون تحميل إجباري، وفيه خيار
                «تقليل الحركة» والتحكم في الصوت لراحتك.
              </p>
            </div>

            <Link className="button button-dark button-full" href="/">
              ابدأ أول تحدّي دلوقتي <Icon name="arrow" size={17} />
            </Link>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
