-- Order alert emails: marks when the "new order" email went to the admins,
-- so the browser confirm call and the gateway webhook never both send one.
alter table public.orders add column if not exists admin_notified_at timestamptz;
-- Orders that were already paid before this count as notified, so they never trigger an email.
update public.orders set admin_notified_at = coalesce(paid_at, now())
 where admin_notified_at is null and status <> 'pending_payment';
