-- Box 123 of both games is reserved for Ritika: marked sold in person with the
-- note "Reserved for Ritika", so it can't be bought. Boxes run to 120 today, so
-- this widens the number check to 200 and adds box 123 only. Boxes 121, 122 and
-- 124 to 200 are not added here, so they stay off sale.
-- When they are released, insert them with "on conflict (game, number) do nothing"
-- and 123 (like 120, Sagar's) keeps its reservation.
-- Safe to run more than once.

alter table public.boxes drop constraint if exists boxes_number_check;
alter table public.boxes add constraint boxes_number_check check (number between 1 and 200);

insert into public.boxes (game, number, status)
values ('blurt', 123, 'sold_in_person'), ('blue', 123, 'sold_in_person')
on conflict (game, number) do nothing;
insert into public.box_claims (game, number, order_id, note, claimed_at)
select game, number, null, 'Reserved for Ritika', now() from public.boxes
 where number = 123 and status = 'sold_in_person'
on conflict (game, number) do nothing;
insert into public.box_events (game, number, action, remark)
select c.game, c.number, 'sold_in_person', 'Reserved for Ritika' from public.box_claims c
 where c.number = 123 and c.note = 'Reserved for Ritika'
   and not exists (select 1 from public.box_events e
                    where e.game = c.game and e.number = 123 and e.remark = 'Reserved for Ritika');

-- Check: two rows for 123, both sold_in_person / Reserved for Ritika, and highest_other = 120.
select b.game, b.number, b.status, c.note,
       (select max(number) from public.boxes x where x.game = b.game and x.number <> 123) as highest_other
  from public.boxes b left join public.box_claims c using (game, number)
 where b.number = 123 order by b.game;
