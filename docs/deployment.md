# دليل نشر وحماية «مين عارفك؟» على Supabase + Vercel

## 1) إعداد Supabase (بدون قاعدة محلية)
1. أنشئ مشروعًا جديدًا على [Supabase](https://supabase.com).
2. افتح **SQL Editor → New query** وشغّل ملف **`supabase/schema.sql`** بالكامل (آمن لإعادة التشغيل في أي وقت).
3. لإنشاء حساب الإدارة (لا يوجد أي `env` للإدارة): عدّل البريد وكلمة المرور في آخر `supabase/schema.sql` وشغّل سطر:
   ```sql
   insert into public.admins (email, password_hash, role)
   values ('you@example.com', public.aref_hash_admin('PUT_A_STRONG_PASSWORD_HERE'), 'admin')
   on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now();
   ```
4. لتغيير كلمة مرور الإدارة لاحقًا (ويُلغى أي دخول قديم تلقائيًا):
   ```sql
   update public.admins
   set password_hash = public.aref_hash_admin('NEW_STRONG_PASSWORD'), updated_at = now()
   where email = 'you@example.com';
   ```
5. من **Project Settings → API → Data API** يمكنك إيقاف Data API بالكامل إن كان المشروع مخصصًا لهذا التطبيق فقط (المخطط أيضًا يغلق كل الجداول بـ RLS ويسحب صلاحيات `anon` و`authenticated`).

## 2) متغيّرات البيئة على Vercel
من **Vercel → Settings → Environment Variables** أضف:
- **`SUPABASE_DB_URL`**: انسخ رابط **Transaction pooler (منفذ 6543)** أو **Session pooler (منفذ 5432)** من Supabase → **Connect**.
- **`SITE_URL`**: رابط الموقع العام HTTPS (مثل `https://your-site.vercel.app`) لضمان روابط مطلقة في بطاقات Open Graph وخريطة الموقع.

> لا تحتاج أي متغيّر للإدارة أو لمفاتيح Push أو لـ `service_role`. مفاتيح إشعارات الويب تُولّد مرة واحدة وتُحفظ في جدول `app_keys` داخل Supabase.

## 3) كيف يحمي الموقع موارد Supabase؟
- **حد الاتصالات:** `max: 3` على Vercel مع `allowExitOnIdle: true` و`idleTimeoutMillis: 10s` و`query_timeout: 8s` — متوافق مع Supavisor (Transaction & Session).
- **توفير الاستعلامات والـ Egress:**
  - `/api/site`: كاش سيرفر + CDN لمدة 60 ثانية (`stale-while-revalidate=300`).
  - `/api/challenges/[id]`: كاش 15 ثانية للزوار مع إبطال فوري (`revalidateTag`) عند كل إجابة جديدة أو تعديل.
  - `/media/preview/[id]`: كاش لبيانات التحدي (10 دقائق) وصورة PNG نفسها (ساعة على السيرفر).
  - `/api/health`: كاش ذاكرة 10 ثوانٍ حتى لا تستهلك فحوصات الجاهزية اتصالات القاعدة.
- **حماية من الضغط والسبام:** درع ذاكرة سريع يرفض المحاولات المكررة فورًا (429) بدون أي كتابة في Supabase، مدعوم بجدول `rate_buckets` للحماية الموزّعة.
- **تنظيف المساحة:** من لوحة `/admin` ← تبويب **الأمان** يمكنك متابعة حجم القاعدة والاتصالات وتنظيف الجلسات المنتهية بضغطة، أو جدولة `select public.aref_cleanup();` عبر `pg_cron` في Supabase.

## تشفير الاتصال بـ Supabase (بدون أي متغيّر إضافي)
- الاتصال بقاعدة البيانات مشفّر دائمًا **مع تحقق كامل من الشهادة واسم المضيف** (`rejectUnauthorized: true`). لا يوجد أي متغيّر لإلغاء التحقق.
- شهادة جذر Supabase العامة (`Supabase Root 2021 CA`) مثبّتة في `src/db/supabase-ca.ts` بجانب شهادات النظام، لأن Supavisor لا يستخدم شهادة موثوقة افتراضيًا في Node. الشهادة عامة وليست سرًا، وصلاحيتها حتى **26 أبريل 2031**.
- عند انتهاء صلاحيتها أو تغيّرها: نزّل الشهادة الجديدة من **Supabase → Project Settings → Database → SSL Configuration → Download certificate**، وحدّث الثابت `SUPABASE_ROOT_CA` (مع بصمة SHA-256 وتاريخ الانتهاء في التعليق أعلى الملف).
- أي بارامتر `sslmode` في الرابط بيتشال تلقائيًا، فحتى `sslmode=no-verify` مش هيقدر يعطّل التحقق.
