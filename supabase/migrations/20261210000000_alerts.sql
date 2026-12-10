-- Problem alerts: at most one email per kind of problem per hour.
create table if not exists public.alert_log (
  kind text primary key,
  last_sent_at timestamptz not null
);
alter table public.alert_log enable row level security; -- no policies: only the service role touches it

create or replace function public.claim_alert(p_kind text, p_minutes integer default 60)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_claimed boolean;
begin
  insert into public.alert_log (kind, last_sent_at) values (p_kind, now())
  on conflict (kind) do update set last_sent_at = now()
   where alert_log.last_sent_at < now() - make_interval(mins => p_minutes)
  returning true into v_claimed;
  return coalesce(v_claimed, false);
end $$;
revoke all on function public.claim_alert(text, integer) from public, anon, authenticated;
grant execute on function public.claim_alert(text, integer) to service_role;

-- Daily summary of abandoned checkouts, 9:00 AM IST (03:30 UTC).
-- Replace <CRON_SECRET> with the CRON_SECRET Edge Function secret when running this.
create extension if not exists pg_net;
select cron.schedule('daily-digest', '30 3 * * *', $$
  select net.http_post(
    url := 'https://xfnmdnmhucqnycvrafvs.supabase.co/functions/v1/daily-digest',
    headers := '{"x-cron-secret": "<CRON_SECRET>"}'::jsonb
  );
$$);
