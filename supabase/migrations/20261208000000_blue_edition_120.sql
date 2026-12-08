-- Fifty Shades of Blue grows from 100 to 120 numbered boxes. BLURT! stays at 100.
-- Widens the number check per game and adds Fifty Shades boxes 101 to 120 as available.
-- Safe to run more than once.

alter table public.boxes drop constraint if exists boxes_number_check;
alter table public.boxes add constraint boxes_number_check check (
  (game = 'blurt' and number between 1 and 100) or
  (game = 'blue'  and number between 1 and 120)
);

insert into public.boxes (game, number)
select 'blue', n from generate_series(101, 120) n
on conflict (game, number) do nothing;

-- Check: blue should show 120 rows with a max of 120, blurt 100 and 100.
select game, count(*) as boxes, max(number) as highest from public.boxes group by game order by game;
