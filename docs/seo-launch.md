# تجهيز الأرشفة والإطلاق

## Google Search Console (خطوات)
1. بعد النشر على `SITE_URL` الرسمي، افتح [Google Search Console](https://search.google.com/search-console) وأضف **Domain property** أو **URL prefix**.
2. لو اخترت التحقق بـ HTML tag: خد قيمة `content` وفكّها في `src/lib/seo.ts` → المتغيّر `googleSiteVerification`، ثم انشر. (المتغيّر موجود في الكود لتفادي أي env إضافي.)
3. Submit للـ sitemap: `https://YOUR-SITE/sitemap.xml`. ملف `robots.txt` بيشاور عليه بالفعل.
4. استخدم **URL Inspection** على الصفحة الرئيسية وصفحة `/terms` واطلب Indexing.
5. صفحات `/challenge/[id]` **noindex** مقصود (محتوى شخصي)، لكن صور المشاركة الخاصة بها تعمل على واتساب/فيسبوك/X/تيليجرام رغم ذلك.
6. بعد أول أرشفة، جرّب «Rich Results Test» للتأكد من قراءة WebSite / Organization / Person / SoftwareApplication / FAQPage.

## الكلمات المفتاحية
- قائمة الكلمات في `src/lib/seo.ts` (عربي + إنجليزي + اسم المطور: **EL-sayed Hasan** و«السيد حسن»).
- العناوين والوصف مضبوطين للعبارات: «مين عارفك»، «مين يعرفك أكثر»، «تحدي الصحاب»، «اختبار الصداقة»، «أسئلة وأجوبة للصحاب»، «لعبة صحوبية».
- المحتوى الظاهر يدعم الكلمات دي: الهيرو، مميزات الموقع، قسم الأسئلة والأجوبة، خطوط صاحب الموقع في البداية والنهاية.

## تفضيلات المشاركة (Open Graph)
- صورة الموقع: `/media/preview/site` (١٢٠٠×٦٣٠، كريمي + شخصية عارف + توقيع المطور).
- صورة كل تحدي: `/media/preview/[CODE]` (خلفية داكنة، اسم صاحب التحدي، عدد الأسئلة، توقيع المطور) — ولا تحتوي على أي إجابات.
- تحديث الكاش على فيسبوك من [Sharing Debugger](https://developers.facebook.com/tools/debug/) لو عدّلت الصورة.

## متغيرات البيئة
| الاسم | إلزامي | ملاحظات |
|---|---|---|
| `SUPABASE_DB_URL` | نعم | رابط Supabase Pooler (Transaction 6543 أو Session 5432) — ويُقبل `DATABASE_URL` كبديل |
| `SITE_URL` | مستحسن | نطاق HTTPS لإنتاج روابط مطلقة في المشاركة و`robots.txt`/`sitemap.xml` |
