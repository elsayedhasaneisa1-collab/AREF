import { headers } from "next/headers";
import { siteOrigin } from "@/lib/origin";
import { author, keywords, siteName } from "@/lib/seo";
const faqs = [
  ["لازم أعمل حساب عشان ألعب؟", "لأ، تقدر تعمل تحديك وتلعب كضيف. الحساب اختياري لو تحب توصل لتحدياتك من أجهزة تانية."],
  ["هل الأسئلة والإجابات جاهزة؟", "في قسم أسئلة وأجوبة جاهز، وصاحب التحدي يقدر يكتب أسئلته واختياراته وإجابته الصح بنفسه."],
  ["هل النتائج خاصة؟", "صاحب التحدي يختار ترتيب علني أو خاص، وتفاصيل إجابات كل مشارك تظهر له في استوديو النتائج فقط."],
  ["هل الموقع مجاني؟", "أيوه، اللعب وإنشاء التحديات ببلاش، ومفيش بيانات دفع ومفيش إعلانات."],
];
export async function SeoSchema() {
  const nonce = (await headers()).get("x-nonce") || undefined;
  const origin = siteOrigin(await headers());
  const graph = [
    { "@type": "WebSite", "@id": `${origin}/#website`, url: origin, name: siteName, inLanguage: "ar", description: "تحدي الصحوبية العربي: اسأل صحابك واكتشف مين عارفك بجد.", publisher: { "@id": `${origin}/#organization` }, keywords: keywords.join(", ") },
    { "@type": "Organization", "@id": `${origin}/#organization`, name: siteName, url: origin, logo: { "@type": "ImageObject", url: `${origin}/icons/icon-512.png`, width: 512, height: 512 }, founder: { "@id": `${origin}/#author` }, sameAs: [author.url] },
    { "@type": "Person", "@id": `${origin}/#author`, name: author.name, alternateName: author.alternateName, jobTitle: author.role, url: author.url, sameAs: [author.url], worksFor: { "@id": `${origin}/#organization` } },
    { "@type": "SoftwareApplication", name: siteName, applicationCategory: "GameApplication", operatingSystem: "Web, Android, iOS", url: origin, inLanguage: "ar", offers: { "@type": "Offer", price: "0", priceCurrency: "EGP" }, author: { "@id": `${origin}/#author` }, publisher: { "@id": `${origin}/#organization` }, description: "لعبة أسئلة بين الصحاب: اعمل تحديك، شاركه، واكتشف مين حافظ تفاصيلك." },
    { "@type": "FAQPage", "@id": `${origin}/#faq`, mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }} />;
}
