-- Boxes 62, 63, 72, 80 and 81 of both games are reserved for USA: marked sold
-- in person with the note "Reserved for USA", so they can't be bought and show
-- as taken on the site. "Mark as unsold" in admin frees any of them.
-- Only boxes that are still available are reserved; a box that is already sold
-- or held is left alone and shows up in the check at the end.
-- Safe to run more than once.

update public.boxes set status = 'sold_in_person', held_until = null, updated_at = now()
 where number in (62, 63, 72, 80, 81) and status = 'available';
insert into public.box_claims (game, number, order_id, note, claimed_at)
select game, number, null, 'Reserved for USA', now() from public.boxes
 where number in (62, 63, 72, 80, 81) and status = 'sold_in_person'
on conflict (game, number) do nothing;
insert into public.box_events (game, number, action, remark)
select c.game, c.number, 'sold_in_person', 'Reserved for USA' from public.box_claims c
 where c.number in (62, 63, 72, 80, 81) and c.note = 'Reserved for USA'
   and not exists (select 1 from public.box_events e
                    where e.game = c.game and e.number = c.number and e.remark = 'Reserved for USA');

-- Check: every row should read sold_in_person / Reserved for USA.
select b.game, b.number, b.status, c.note
  from public.boxes b left join public.box_claims c using (game, number)
 where b.number in (62, 63, 72, 80, 81)
 order by b.game, b.number;
