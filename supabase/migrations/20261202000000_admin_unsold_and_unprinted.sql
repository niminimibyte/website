-- Admin: mark a sold box as unsold again (with an optional remark), and flag
-- boxes sold in person whose number wasn't printed on the box.

alter table public.box_claims
  add column if not exists number_not_printed boolean not null default false;

-- A log of manual changes on the admin page, so a remark is never lost.
create table if not exists public.box_events (
  id bigint generated always as identity primary key,
  game text not null,
  number integer not null,
  action text not null check (action in ('sold_in_person', 'marked_unsold')),
  remark text,
  number_not_printed boolean not null default false,
  order_id uuid,
  created_at timestamptz not null default now(),
  created_by text default (auth.jwt() ->> 'email')
);
alter table public.box_events enable row level security;
create policy "admin reads box events" on public.box_events for select using (public.is_admin());

-- Mark sold in person, now with "number not printed".
drop function if exists public.admin_mark_sold_in_person(text, integer, text, boolean);
create function public.admin_mark_sold_in_person(
  p_game text, p_number integer, p_note text default null, p_force boolean default false,
  p_not_printed boolean default false
) returns text
language plpgsql security definer set search_path = public as $$
declare v_box public.boxes;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_box from public.boxes where game = p_game and number = p_number for update;
  if not found then raise exception 'NO_SUCH_BOX'; end if;
  if v_box.status = 'sold_online' then return 'sold_online'; end if;
  if v_box.status = 'held' and v_box.held_until >= now() and not p_force then return 'held'; end if;

  update public.boxes set status = 'sold_in_person', held_until = null, updated_at = now()
   where game = p_game and number = p_number;
  insert into public.box_claims (game, number, order_id, note, number_not_printed, claimed_at)
  values (p_game, p_number, null, p_note, coalesce(p_not_printed, false), now())
  on conflict (game, number) do update
    set order_id = null, note = excluded.note, number_not_printed = excluded.number_not_printed, claimed_at = now();
  insert into public.box_events (game, number, action, remark, number_not_printed)
  values (p_game, p_number, 'sold_in_person', p_note, coalesce(p_not_printed, false));
  return 'ok';
end;
$$;

-- Mark a sold box (online or in person) as unsold, with an optional remark.
-- For a box sold online, the order keeps its record and gets a note.
drop function if exists public.admin_make_available(text, integer);
create function public.admin_make_available(p_game text, p_number integer, p_remark text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_box public.boxes;
  v_claim public.box_claims;
  v_label text;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_box from public.boxes where game = p_game and number = p_number for update;
  if not found then raise exception 'NO_SUCH_BOX'; end if;
  if v_box.status = 'available' then return 'ok'; end if;
  select * into v_claim from public.box_claims where game = p_game and number = p_number;

  update public.boxes set status = 'available', held_until = null, updated_at = now()
   where game = p_game and number = p_number;
  delete from public.box_claims where game = p_game and number = p_number;

  if v_claim.order_id is not null then
    v_label := case p_game when 'blurt' then 'BLURT!' else '50 Shades of Blue' end || ' No. ' || p_number;
    update public.orders
       set admin_note = coalesce(admin_note || E'\n', '') || v_label || ' marked unsold on ' ||
           to_char(now() at time zone 'Asia/Kolkata', 'DD Mon YYYY') ||
           coalesce(': ' || nullif(trim(p_remark), ''), '.')
     where id = v_claim.order_id;
  end if;

  insert into public.box_events (game, number, action, remark, order_id)
  values (p_game, p_number, 'marked_unsold', nullif(trim(p_remark), ''), v_claim.order_id);
  return 'ok';
end;
$$;

revoke all on function public.admin_mark_sold_in_person(text, integer, text, boolean, boolean) from public, anon;
revoke all on function public.admin_make_available(text, integer, text) from public, anon;
grant execute on function public.admin_mark_sold_in_person(text, integer, text, boolean, boolean) to authenticated;
grant execute on function public.admin_make_available(text, integer, text) to authenticated;
