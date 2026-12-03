-- Waitlist for game No. 03. Visitors can add an email through join_waitlist();
-- nobody but an admin can read the list.
create table if not exists public.waitlist (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  game text not null default 'no-03',
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "admin reads waitlist" on public.waitlist for select using (public.is_admin());

create or replace function public.join_waitlist(p_email text, p_game text default 'no-03')
returns void language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email));
begin
  if e is null or e !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 254 then raise exception 'BAD_EMAIL'; end if;
  insert into public.waitlist (email, game) values (e, coalesce(nullif(trim(p_game), ''), 'no-03'))
  on conflict (email) do nothing;
end $$;
revoke all on function public.join_waitlist(text, text) from public;
grant execute on function public.join_waitlist(text, text) to anon, authenticated;
