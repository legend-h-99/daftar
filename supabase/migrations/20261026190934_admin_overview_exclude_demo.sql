-- Recorded from production supabase_migrations.schema_migrations (version 20261026190934) on 2026-11-28.
-- Production applied this migration before it existed in the repository (#101).
-- Exclude the demo account from the admin overview so the founder sees real numbers.
-- Demo ids are minted by authDemoLogin in supabase/functions/api/index.ts:
--   users: user_demo_<phone>, businesses: biz_demo_<phone>.
-- Only the WHERE filters change; the output keys, error section and grants stay as
-- in 20261004090000_admin_support.sql.
BEGIN;

CREATE OR REPLACE FUNCTION public.admin_overview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  -- Stored timestamps are naive UTC; Riyadh is UTC+3 all year.
  v_now timestamp := now() at time zone 'utc';
begin
  delete from "ApiErrorEvent" where "createdAt" < now() - interval '30 days';

  return jsonb_build_object(
    'users', (select count(*) from "User" where not starts_with(id, 'user_demo_')),
    'businesses', (select count(*) from "Business" where not starts_with(id, 'biz_demo_')),
    'onboardedUsers', (select count(*) from "User" where not starts_with(id, 'user_demo_') and "businessId" is not null),
    'googleUsers', (select count(*) from "User" where not starts_with(id, 'user_demo_') and "googleId" is not null),
    'unverifiedEmailUsers', (select count(*) from "User" where not starts_with(id, 'user_demo_') and "passwordHash" is not null and not coalesce("emailVerified", false)),
    'newUsers7d', (select count(*) from "User" where not starts_with(id, 'user_demo_') and "createdAt" >= v_now - interval '7 days'),
    'newUsers30d', (select count(*) from "User" where not starts_with(id, 'user_demo_') and "createdAt" >= v_now - interval '30 days'),
    'signupsByDay', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'count', coalesce(n, 0)) order by d), '[]'::jsonb)
      from generate_series(((v_now + interval '3 hours')::date - 13), (v_now + interval '3 hours')::date, interval '1 day') d
      left join (
        select ("createdAt" + interval '3 hours')::date as day, count(*) as n from "User"
        where "createdAt" >= v_now - interval '15 days' and not starts_with(id, 'user_demo_') group by 1
      ) s on s.day = d::date),
    'activeBusinesses7d', (
      select count(distinct "businessId") from (
        select "businessId" from "Invoice" where "createdAt" >= v_now - interval '7 days'
        union all select "businessId" from "Expense" where "createdAt" >= v_now - interval '7 days'
        union all select "businessId" from "Purchase" where "createdAt" >= v_now - interval '7 days'
      ) activity
      where not starts_with("businessId", 'biz_demo_')),
    'invoices', (select count(*) from "Invoice" where not starts_with("businessId", 'biz_demo_')),
    'invoices7d', (select count(*) from "Invoice" where "createdAt" >= v_now - interval '7 days' and not starts_with("businessId", 'biz_demo_')),
    'errors24h', (select count(*) from "ApiErrorEvent" where "createdAt" >= now() - interval '24 hours'),
    'errorsByPath', (
      select coalesce(jsonb_agg(jsonb_build_object('method', method, 'path', path, 'status', status, 'count', n, 'lastAt', last_at)
        order by n desc), '[]'::jsonb)
      from (
        select method, path, status, count(*) as n, max("createdAt") as last_at from "ApiErrorEvent"
        where "createdAt" >= now() - interval '24 hours' group by 1, 2, 3 order by 4 desc limit 10
      ) e),
    'recentAdminActions', (
      select coalesce(jsonb_agg(jsonb_build_object('action', a.action, 'result', a.result, 'targetEmail', u.email,
        'createdAt', a."createdAt") order by a."createdAt" desc), '[]'::jsonb)
      from (select * from "AdminAuditLog" order by "createdAt" desc limit 10) a
      left join "User" u on u.id = a."targetUserId")
  );
end;
$function$;

REVOKE ALL ON FUNCTION public.admin_overview() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_overview() TO service_role;

COMMIT;
