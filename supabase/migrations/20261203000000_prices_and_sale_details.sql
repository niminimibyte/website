-- New prices (in paise): BLURT! 799, 50 Shades of Blue 999, both games 1499.
update public.products set price_paise = 79900  where id = 'blurt';
update public.products set price_paise = 99900  where id = 'fifty-shades-of-blue';
update public.products set price_paise = 149900 where id = 'both-games';

-- Selling a box in person: where it was sold (a quick pick on the admin page) and the buyer's email.
alter table public.box_claims add column if not exists sold_via text;
alter table public.box_claims add column if not exists buyer_email text;
alter table public.box_events add column if not exists sold_via text;
alter table public.box_events add column if not exists buyer_email text;

drop function if exists public.admin_mark_sold_in_person(text, integer, text, boolean, boolean);
create function public.admin_mark_sold_in_person(
  p_game text, p_number integer, p_note text default null, p_force boolean default false,
  p_not_printed boolean default false, p_sold_via text default null, p_buyer_email text default null
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_box public.boxes;
  v_note text := nullif(trim(p_note), '');
  v_via text := nullif(trim(p_sold_via), '');
  v_email text := nullif(lower(trim(p_buyer_email)), '');
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_box from public.boxes where game = p_game and number = p_number for update;
  if not found then raise exception 'NO_SUCH_BOX'; end if;
  if v_box.status = 'sold_online' then return 'sold_online'; end if;
  if v_box.status = 'held' and v_box.held_until >= now() and not p_force then return 'held'; end if;

  update public.boxes set status = 'sold_in_person', held_until = null, updated_at = now()
   where game = p_game and number = p_number;
  insert into public.box_claims (game, number, order_id, note, number_not_printed, sold_via, buyer_email, claimed_at)
  values (p_game, p_number, null, v_note, coalesce(p_not_printed, false), v_via, v_email, now())
  on conflict (game, number) do update
    set order_id = null, note = excluded.note, number_not_printed = excluded.number_not_printed,
        sold_via = excluded.sold_via, buyer_email = excluded.buyer_email, claimed_at = now();
  insert into public.box_events (game, number, action, remark, number_not_printed, sold_via, buyer_email)
  values (p_game, p_number, 'sold_in_person', v_note, coalesce(p_not_printed, false), v_via, v_email);
  return 'ok';
end;
$$;

revoke all on function public.admin_mark_sold_in_person(text, integer, text, boolean, boolean, text, text) from public, anon;
grant execute on function public.admin_mark_sold_in_person(text, integer, text, boolean, boolean, text, text) to authenticated;
