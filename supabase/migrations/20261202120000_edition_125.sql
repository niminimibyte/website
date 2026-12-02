-- Launch edition grows from 115 to 125 numbered boxes per game.
-- Widens the number check and adds boxes 116 to 125 for both games as available.
-- Safe to run more than once.

alter table public.boxes drop constraint if exists boxes_number_check;
alter table public.boxes add constraint boxes_number_check check (number between 1 and 125);

insert into public.boxes (game, number)
select g, n from unnest(array['blurt','blue']) g, generate_series(116, 125) n
on conflict (game, number) do nothing;
