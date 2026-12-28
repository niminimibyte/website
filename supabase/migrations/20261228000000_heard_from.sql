-- "How did you find our games?", asked at checkout. heard_from is the option the
-- buyer tapped; heard_from_detail is what they typed for "Somewhere else".
-- Orders from before this question have neither. Safe to run more than once.
alter table public.orders add column if not exists heard_from text;
alter table public.orders add column if not exists heard_from_detail text;
