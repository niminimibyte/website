-- BLURT! grows from 100 to 120 numbered boxes, matching Fifty Shades of Blue.
-- Box 120 of both games is reserved for Sagar: marked sold in person with that
-- note, so it can't be bought and "Mark as unsold" in admin frees it.
-- Safe to run more than once.

alter table public.boxes drop constraint if exists boxes_number_check;
alter table public.boxes add constraint boxes_number_check check (number between 1 and 120);

insert into public.boxes (game, number)
select 'blurt', n from generate_series(101, 120) n
on conflict (game, number) do nothing;

update public.boxes set status = 'sold_in_person', held_until = null, updated_at = now()
 where number = 120 and status = 'available';
insert into public.box_claims (game, number, order_id, note, claimed_at)
select game, 120, null, 'Reserved for Sagar', now() from public.boxes
 where number = 120 and status = 'sold_in_person'
on conflict (game, number) do nothing;
insert into public.box_events (game, number, action, remark)
select c.game, 120, 'sold_in_person', 'Reserved for Sagar' from public.box_claims c
 where c.number = 120 and c.note = 'Reserved for Sagar'
   and not exists (select 1 from public.box_events e where e.game = c.game and e.number = 120 and e.remark = 'Reserved for Sagar');

select b.game, count(*) as boxes, max(b.number) as highest,
       (select status from public.boxes x where x.game = b.game and x.number = 120) as box_120
  from public.boxes b group by b.game order by b.game;
