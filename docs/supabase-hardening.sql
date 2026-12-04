-- Optional after applying the Drizzle schema in an existing Supabase project.
-- These tables serve Next.js only. Do not apply to a database if another app depends on direct Data API access to them.
BEGIN;
REVOKE ALL ON TABLE public.accounts, public.user_sessions, public.admin_users, public.admin_sessions,
  public.challenges, public.app_keys, public.attempts, public.questions, public.site_settings, public.push_subscriptions,
  public.feedback, public.rate_buckets FROM anon, authenticated;
REVOKE ALL ON SEQUENCE public.attempts_id_seq, public.push_subscriptions_id_seq, public.feedback_id_seq FROM anon, authenticated;
COMMIT;
