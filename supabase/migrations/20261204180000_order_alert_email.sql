-- Order alert emails: marks when the "new order" email went to the admins,
-- so the browser confirm call and the gateway webhook never both send one.
alter table public.orders add column if not exists admin_notified_at timestamptz;
