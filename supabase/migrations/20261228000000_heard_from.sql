-- "How did you come across our games?", answered at checkout in the buyer's own
-- words. Orders from before this question have none. Safe to run more than once.
alter table public.orders add column if not exists heard_from text;
