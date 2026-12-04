-- ============================================================================
--  مين عارفك؟ — مخطط Supabase الكامل وحماية الموارد (Idempotent — آمن لإعادة التشغيل)
--  الخطوات: Supabase Dashboard → SQL Editor → New query → الصق الملف كله → Run
--  بيانات الإدارة داخل جدول `admins`، ومفاتيح الإشعارات داخل `app_keys`.
--  متغير البيئة المطلوب على Vercel هو `SUPABASE_DB_URL` فقط (+ `SITE_URL` للنطاق).
-- ============================================================================

begin;

-- 1) تفعيل pgcrypto داخل extensions لتشفير كلمات مرور الإدارة
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- 2) الجداول الأساسية مع قيود حماية المساحة (CHECK Quotas)
create table if not exists public.site_settings (
  id integer primary key,
  value jsonb not null
);

create table if not exists public.questions (
  id text primary key check (length(id) <= 80),
  text text not null check (length(text) between 1 and 180),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  category text not null check (length(category) between 1 and 50)
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 40),
  email text not null unique check (length(email) between 3 and 200),
  password_hash text not null,
  avatar text not null default 'm1' check (length(avatar) <= 10),
  created_at timestamp without time zone not null default now()
);

create table if not exists public.user_sessions (
  token text primary key,
  user_id uuid not null references public.accounts(id) on delete cascade,
  expires_at timestamp without time zone not null
);

create table if not exists public.challenges (
  id text primary key check (length(id) between 4 and 20),
  owner_name text not null check (length(owner_name) between 1 and 40),
  title text not null check (length(title) between 1 and 90),
  owner_token text not null,
  owner_id uuid references public.accounts(id) on delete set null,
  questions jsonb not null check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 1 and 30),
  timer integer not null default 0 check (timer in (0, 15, 30)),
  is_public boolean not null default false,
  active boolean not null default true,
  expires_at timestamp without time zone,
  created_at timestamp without time zone not null default now()
);

create table if not exists public.attempts (
  id serial primary key,
  challenge_id text not null references public.challenges(id) on delete cascade,
  name text not null check (length(name) between 1 and 40),
  avatar text not null default 'm1' check (length(avatar) <= 10),
  player_key text,
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) between 1 and 30),
  score integer not null check (score >= 0 and score <= 30),
  duration integer not null default 0 check (duration >= 0 and duration <= 86400),
  created_at timestamp without time zone not null default now()
);

create table if not exists public.admins (
  email text primary key check (length(email) between 3 and 200),
  password_hash text not null,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamp without time zone not null default now(),
  updated_at timestamp without time zone not null default now()
);

create table if not exists public.admin_sessions (
  token text primary key,
  email text,
  expires_at timestamp without time zone not null,
  created_at timestamp without time zone not null default now()
);

create table if not exists public.app_keys (
  id integer primary key check (id = 1),
  vapid_public text not null,
  vapid_private text not null,
  created_at timestamp without time zone not null default now()
);

create table if not exists public.push_subscriptions (
  id serial primary key,
  endpoint text not null check (length(endpoint) <= 1800),
  p256dh text not null check (length(p256dh) <= 120),
  auth text not null check (length(auth) <= 60),
  role text not null check (role in ('admin', 'owner')),
  challenge_id text,
  scope text not null default '',
  created_at timestamp without time zone not null default now()
);

create table if not exists public.feedback (
  id serial primary key,
  kind text not null check (kind in ('suggestion', 'complaint', 'question')),
  name text check (name is null or length(name) <= 40),
  email text check (email is null or length(email) <= 200),
  message text not null check (length(message) between 10 and 1200),
  status text not null default 'new' check (status in ('new', 'read')),
  created_at timestamp without time zone not null default now()
);

create table if not exists public.rate_buckets (
  key text primary key,
  hits integer not null default 1 check (hits >= 1),
  expires_at timestamp without time zone not null
);

-- 3) فهارس الأداء (Index Scans لتقليل استهلاك CPU وموارد Supabase)
create index if not exists user_sessions_expiry on public.user_sessions (expires_at);
create index if not exists admin_sessions_expiry on public.admin_sessions (expires_at);
create index if not exists rate_bucket_expiry on public.rate_buckets (expires_at);
create index if not exists challenges_owner_created on public.challenges (owner_id, created_at desc);
create index if not exists challenges_public_active on public.challenges (is_public, active, created_at desc);
create index if not exists challenges_expires on public.challenges (expires_at) where expires_at is not null;
create unique index if not exists attempt_name_challenge on public.attempts (challenge_id, name);
create unique index if not exists attempt_player_challenge on public.attempts (challenge_id, player_key);
create index if not exists attempt_rank on public.attempts (challenge_id, score desc, duration asc, created_at asc);
create unique index if not exists push_endpoint_role_scope on public.push_subscriptions (endpoint, role, scope);
create index if not exists push_role_challenge on public.push_subscriptions (role, challenge_id);
create index if not exists feedback_status_created on public.feedback (status, created_at desc);

-- 4) تفعيل RLS على كل الجداول (بدون أي سياسات = منع كامل للوصول العام عبر Data API)
alter table public.site_settings enable row level security;
alter table public.questions enable row level security;
alter table public.accounts enable row level security;
alter table public.user_sessions enable row level security;
alter table public.challenges enable row level security;
alter table public.attempts enable row level security;
alter table public.admins enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.app_keys enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.feedback enable row level security;
alter table public.rate_buckets enable row level security;

-- 5) دوال الإدارة وتنظيف الموارد داخل القاعدة
create or replace function public.aref_hash_admin(p_password text)
returns text language plpgsql security definer set search_path = public, extensions as $fn$
begin
  if p_password is null or length(p_password) < 8 then
    raise exception 'admin password must be at least 8 characters';
  end if;
  return extensions.crypt(p_password, extensions.gen_salt('bf', 10));
end;
$fn$;

create or replace function public.aref_verify_admin(p_email text, p_password text)
returns boolean language sql stable security definer set search_path = public, extensions as $fn$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(p_email)
      and p_password <> ''
      and length(p_password) <= 256
      and a.password_hash = extensions.crypt(p_password, a.password_hash)
  );
$fn$;

create or replace function public.aref_cleanup()
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare
  v_users int;
  v_admins int;
  v_rates int;
begin
  delete from public.user_sessions where expires_at < now();
  get diagnostics v_users = row_count;
  delete from public.admin_sessions where expires_at < now();
  get diagnostics v_admins = row_count;
  delete from public.rate_buckets where expires_at < now();
  get diagnostics v_rates = row_count;
  return jsonb_build_object('user_sessions', v_users, 'admin_sessions', v_admins, 'rate_buckets', v_rates);
end;
$fn$;

revoke all on function public.aref_hash_admin(text) from public;
revoke all on function public.aref_verify_admin(text, text) from public;
revoke all on function public.aref_cleanup() from public;

-- 6) سحب كل صلاحيات anon / authenticated (حماية إضافية للـ Data API في Supabase)
do $lock$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.accounts, public.user_sessions, public.admins, public.admin_sessions, public.app_keys, public.challenges, public.attempts, public.questions, public.site_settings, public.push_subscriptions, public.feedback, public.rate_buckets from anon';
    execute 'revoke all on sequence public.attempts_id_seq, public.push_subscriptions_id_seq, public.feedback_id_seq from anon';
    execute 'revoke all on function public.aref_hash_admin(text), public.aref_verify_admin(text, text), public.aref_cleanup() from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on table public.accounts, public.user_sessions, public.admins, public.admin_sessions, public.app_keys, public.challenges, public.attempts, public.questions, public.site_settings, public.push_subscriptions, public.feedback, public.rate_buckets from authenticated';
    execute 'revoke all on sequence public.attempts_id_seq, public.push_subscriptions_id_seq, public.feedback_id_seq from authenticated';
    execute 'revoke all on function public.aref_hash_admin(text), public.aref_verify_admin(text, text), public.aref_cleanup() from authenticated';
  end if;
end;
$lock$;

-- ----------------------------------------------------------------------------
--  7) إضافة الأدمن الأول (عدّل البريد وكلمة المرور واحذف -- ثم اضغط Run)
-- ----------------------------------------------------------------------------
-- insert into public.admins (email, password_hash, role)
-- values ('you@example.com', public.aref_hash_admin('PUT_A_STRONG_PASSWORD_HERE'), 'admin')
-- on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now();

-- ----------------------------------------------------------------------------
--  8) اختياري: جدولة تنظيف تلقائي كل ليلة عبر pg_cron (لو مفعّل في Supabase)
-- ----------------------------------------------------------------------------
-- select cron.schedule('aref-nightly-cleanup', '0 3 * * *', $$select public.aref_cleanup();$$);

commit;
