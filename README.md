# مين عارفك؟ — تحدي الصحوبية (Supabase + Next.js) 🌿

لعبة عربية بين الصحاب تعمل بالكامل على **Supabase** (بدون قاعدة بيانات محلية في الإنتاج) مع حماية موارد القاعدة للعمل بثبات حتى على الخطط المجانية وأوقات الذروة.

## الربط السريع بـ Supabase و Vercel
1. **Supabase:** افتح مشروعك → **SQL Editor → New query** → الصق محتوى **`supabase/schema.sql`** واضغط **Run**.
2. **حساب الإدارة:** في آخر `supabase/schema.sql` فكّ التعليق عن سطر `insert into public.admins ...` وعدّل الإيميل وكلمة المرور وشغّله مرة واحدة.
3. **رابط الاتصال:** من **Supabase → Connect → Transaction pooler (منفذ 6543) أو Session pooler (منفذ 5432)** انسخ الـ URI.
4. **Vercel:** اربط مستودع GitHub ثم أضف متغيّري البيئة:

| المتغير | إلزامي | القيمة |
|---|---|---|
| `SUPABASE_DB_URL` | نعم | رابط Supabase Pooler (`postgresql://postgres.[REF]:[PASS]@...pooler.supabase.com:6543/postgres`) |
| `SITE_URL` | مستحسن | رابط موقعك العام بعد النشر (`https://your-domain.com`) |

*(ملاحظة: الكود يقبل `DATABASE_URL` كبديل تلقائي لو كان مضافًا في بيئتك.)*

## حماية موارد Supabase المدمجة
- **حماية الاتصالات (Supavisor Ready):** مجمّع صغير (`max: 3` على Vercel، `allowExitOnIdle: true`، `idleTimeoutMillis: 10s`) يمنع استنزاف اتصالات Supabase.
- **درع ذاكرة + كاش متعدد الطبقات:**
  - درع Rate Limit في الذاكرة يوقف السبام والضغط العالي بـ **صفر استعلامات** على Supabase قبل الوصول لجدول `rate_buckets`.
  - كاش 60 ثانية للرئيسية (`/api/site`) + كاش 15 ثانية للتحديات (`/api/challenges/[id]`) + كاش 10 دقائق لمعاينات Open Graph، مع إبطال فوري عند أي تعديل أو إجابة جديدة.
  - كاش 10 ثواني لـ `/api/health` وتقليل التحديث التلقائي بالخلفية إلى 60 ثانية (فقط والتبويب ظاهر).
- **حماية المساحة والبيانات:**
  - `RLS` مفعّل على الـ 12 جدولًا بدون أي سياسات عامة + `REVOKE ALL` على `anon` و`authenticated` (إغلاق كامل لـ Data API).
  - قيود `CHECK` على أطوال النصوص وعدد الأسئلة وفهارس أداء لكل استعلام متكرر.
  - دالة `public.aref_cleanup()` + زر **"تنظيف الجلسات المنتهية والكاش"** داخل `/admin` ← تبويب **الأمان** مع مراقبة حجم القاعدة والاتصالات.

## أهم المسارات
- `/` الموقع، `/challenge/[CODE]` صفحة التحدّي، `/challenge/[CODE]/results` استوديو صاحب التحدّي.
- `/admin` لوحة الإدارة (مخفية من الواجهة العامة)، `/privacy`، `/terms`.
- `/sitemap.xml`، `/robots.txt`، `/manifest.webmanifest`، `/offline.html`.

## الحقوق
Developed by **EL-sayed Hasan™** — تواصل: [واتساب](https://wa.me/201128351702).
ممنوع نسخ أو إعادة نشر أي جزء من ملفات المشروع أو تصميمه دون إذن كتابي. التفاصيل في `/terms`.
