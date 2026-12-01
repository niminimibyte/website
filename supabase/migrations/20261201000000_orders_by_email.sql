-- Buyers sign in with an email code, so their verified email can see orders placed with it,
-- including ones placed before they had an account.
create policy "customer reads orders by email" on public.orders for select
  using (lower(customer_email) = lower(coalesce(auth.jwt() ->> 'email', '')));
create policy "customer reads items by email" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and lower(o.customer_email) = lower(coalesce(auth.jwt() ->> 'email', ''))));
