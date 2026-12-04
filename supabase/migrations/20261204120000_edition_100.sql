-- Launch edition shrinks from 125 to 100 numbered boxes per game.
-- Removes boxes 101 to 125, but only if none of them has ever been held or sold.
-- If any of those numbers is taken, it stops with an error and changes nothing.
-- Safe to run more than once.

do $$
begin
  if exists (select 1 from public.boxes where number > 100 and status <> 'available') then
    raise exception 'EDITION_100: a box numbered above 100 is held or sold; nothing was changed';
  end if;
  if exists (select 1 from public.order_items oi, jsonb_each_text(oi.box_numbers) bn where bn.value::int > 100) then
    raise exception 'EDITION_100: an order references a box numbered above 100; nothing was changed';
  end if;
end $$;

delete from public.boxes where number > 100 and status = 'available';

alter table public.boxes drop constraint if exists boxes_number_check;
alter table public.boxes add constraint boxes_number_check check (number between 1 and 100);
