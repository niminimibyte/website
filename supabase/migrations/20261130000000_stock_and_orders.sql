-- Noisy Moves: numbered launch-edition stock, orders and admin access.
-- Run once in the Supabase SQL editor (or with `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Products and prices (prices in paise; the server never trusts the browser)
-- ---------------------------------------------------------------------------
create table public.products (
  id text primary key,                 -- same slugs as app/products.ts
  name text not null,
  price_paise integer not null check (price_paise > 0),
  games text[] not null                -- which numbered games one unit contains
);

insert into public.products (id, name, price_paise, games) values
  ('blurt',                'BLURT! (launch edition)',             79900,  array['blurt']),
  ('fifty-shades-of-blue', '50 Shades of Blue (launch edition)',  89900,  array['blue']),
  ('both-games',           'Both games (launch edition)',         129900, array['blurt','blue']);

-- ---------------------------------------------------------------------------
-- Numbered boxes. Public-readable: holds nothing personal.
-- ---------------------------------------------------------------------------
create table public.boxes (
  game text not null check (game in ('blurt','blue')),
  number integer not null check (number between 1 and 115),
  status text not null default 'available'
    check (status in ('available','held','sold_online','sold_in_person')),
  held_until timestamptz,
  updated_at timestamptz not null default now(),
  primary key (game, number)
);

insert into public.boxes (game, number)
select g, n from unnest(array['blurt','blue']) g, generate_series(1,115) n;

-- Private details of who holds or bought each box.
create table public.box_claims (
  game text not null,
  number integer not null,
  order_id uuid,
  note text,
  claimed_at timestamptz not null default now(),
  primary key (game, number),
  foreign key (game, number) references public.boxes (game, number)
);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001),
  created_at timestamptz not null default now(),
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','packed','shipped','delivered',
                      'expired','cancelled','needs_refund','refunded')),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  total_paise integer not null,
  hold_expires_at timestamptz not null,
  gateway text,
  gateway_order_id text unique,
  gateway_payment_id text,
  paid_at timestamptz,
  tracking_url text,
  admin_note text,
  user_id uuid                          -- set when a signed-in customer orders
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  price_paise integer not null,
  box_numbers jsonb not null            -- e.g. {"blurt": 12, "blue": 25}
);

-- ---------------------------------------------------------------------------
-- Admins (Nimisha). Add her email after running this file:
--   insert into public.admins (email) values ('you@example.com');
-- ---------------------------------------------------------------------------
create table public.admins (email text primary key);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.products    enable row level security;
alter table public.boxes       enable row level security;
alter table public.box_claims  enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.admins      enable row level security;

create policy "anyone reads products" on public.products for select using (true);
create policy "anyone reads boxes"    on public.boxes    for select using (true);
create policy "admin reads claims"    on public.box_claims  for select using (public.is_admin());
create policy "admin reads orders"    on public.orders      for select using (public.is_admin());
create policy "customer reads own orders" on public.orders  for select using (user_id = auth.uid());
create policy "admin updates orders"  on public.orders      for update using (public.is_admin());
create policy "admin reads items"     on public.order_items for select using (public.is_admin());
create policy "customer reads own items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "admin reads admins"    on public.admins      for select using (public.is_admin());
-- No insert/update policies on boxes, claims or items: all changes go through
-- the functions below, which check everything inside one transaction.

-- Live updates for the shop's number grid and the admin page.
alter publication supabase_realtime add table public.boxes, public.orders;

-- ---------------------------------------------------------------------------
-- Helper: a box can be taken if it is available or its hold has run out.
-- ---------------------------------------------------------------------------
create or replace function public.box_is_free(b public.boxes) returns boolean
language sql immutable as $$
  select b.status = 'available' or (b.status = 'held' and b.held_until < now());
$$;

-- Release holds that have run out and mark their orders expired.
create or replace function public.release_expired_holds() returns integer
language plpgsql security definer set search_path = public as $$
declare released integer;
begin
  update public.orders set status = 'expired'
   where status = 'pending_payment' and hold_expires_at < now();

  with freed as (
    update public.boxes set status = 'available', held_until = null, updated_at = now()
     where status = 'held' and held_until < now()
    returning game, number
  )
  delete from public.box_claims c using freed f
   where c.game = f.game and c.number = f.number
     and c.order_id in (select id from public.orders where status = 'expired');
  get diagnostics released = row_count;
  return released;
end;
$$;

-- ---------------------------------------------------------------------------
-- Checkout step 1: hold the chosen numbers and create a pending order.
-- p_items:    [{"product":"blurt","numbers":{"blurt":12}},
--              {"product":"blurt","numbers":{"blurt":"any"}},       -- we pick one
--              {"product":"both-games","numbers":{"blurt":7,"blue":44}}]
-- One item = one copy. For several copies, send several items. A number of
-- "any" (or null) gets a random free box, chosen here so it can't clash.
-- Returns the numbers actually held in "assigned", one object per item.
-- p_customer: {"name","email","phone","address_line1","address_line2",
--              "city","state","pincode"}
-- Called only by the checkout Edge Function (service role).
-- ---------------------------------------------------------------------------
create or replace function public.hold_boxes(
  p_items jsonb, p_customer jsonb, p_hold_minutes integer default 10, p_user_id uuid default null
) returns table (order_id uuid, order_number bigint, total_paise integer, hold_expires_at timestamptz, assigned jsonb)
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_order_number bigint;
  v_total integer := 0;
  v_expires timestamptz := now() + make_interval(mins => p_hold_minutes);
  v_item jsonb;
  v_product public.products;
  v_game text;
  v_number integer;
  v_box public.boxes;
  v_seen text[] := '{}';
  v_numbers jsonb;
  v_assigned jsonb := '[]'::jsonb;
  v_explicit text[];
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_array_length(p_items) > 20 then
    raise exception 'TOO_MANY_ITEMS';
  end if;

  -- numbers the buyer chose themselves, so a random pick never takes one
  select coalesce(array_agg(kv.key || ':' || kv.value), '{}') into v_explicit
    from jsonb_array_elements(p_items) it, jsonb_each_text(it->'numbers') kv
   where kv.value is not null and kv.value <> 'any';

  insert into public.orders (customer_name, customer_email, customer_phone,
      address_line1, address_line2, city, state, pincode, total_paise, hold_expires_at, user_id)
  values (p_customer->>'name', p_customer->>'email', p_customer->>'phone',
      p_customer->>'address_line1', nullif(p_customer->>'address_line2',''),
      p_customer->>'city', p_customer->>'state', p_customer->>'pincode', 0, v_expires, p_user_id)
  returning id, orders.order_number into v_order_id, v_order_number;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id = v_item->>'product';
    if not found then raise exception 'UNKNOWN_PRODUCT:%', v_item->>'product'; end if;

    -- every game in the product needs exactly one number
    if (select count(*) from jsonb_object_keys(v_item->'numbers')) <> array_length(v_product.games, 1) then
      raise exception 'NUMBERS_MISMATCH:%', v_product.id;
    end if;

    v_numbers := '{}'::jsonb;
    foreach v_game in array v_product.games loop
      if not (v_item->'numbers' ? v_game) then raise exception 'NUMBERS_MISMATCH:%', v_product.id; end if;

      if coalesce(v_item->'numbers'->>v_game, 'any') = 'any' then
        -- random free box, skipping rows another checkout is busy with
        select * into v_box from public.boxes b
         where b.game = v_game and public.box_is_free(b)
           and not ((v_game || ':' || b.number) = any (v_seen || v_explicit))
         order by random() limit 1
         for update skip locked;
        if not found then raise exception 'SOLD_OUT:%', v_game; end if;
        v_number := v_box.number;
      else
        v_number := (v_item->'numbers'->>v_game)::integer;
        if (v_game || ':' || v_number) = any (v_seen) then
          raise exception 'DUPLICATE_NUMBER:%:%', v_game, v_number;
        end if;
        select * into v_box from public.boxes
         where game = v_game and number = v_number for update;
        if not found then raise exception 'NO_SUCH_BOX:%:%', v_game, v_number; end if;
        if not public.box_is_free(v_box) then
          raise exception 'BOX_TAKEN:%:%', v_game, v_number;
        end if;
      end if;
      v_seen := v_seen || (v_game || ':' || v_number);
      v_numbers := v_numbers || jsonb_build_object(v_game, v_number);

      update public.boxes set status = 'held', held_until = v_expires, updated_at = now()
       where game = v_game and number = v_number;
      insert into public.box_claims (game, number, order_id, claimed_at)
      values (v_game, v_number, v_order_id, now())
      on conflict (game, number) do update
        set order_id = excluded.order_id, note = null, claimed_at = now();
    end loop;

    insert into public.order_items (order_id, product_id, price_paise, box_numbers)
    values (v_order_id, v_product.id, v_product.price_paise, v_numbers);
    v_assigned := v_assigned || jsonb_build_array(jsonb_build_object('product', v_product.id, 'numbers', v_numbers));
    v_total := v_total + v_product.price_paise;
  end loop;

  update public.orders set total_paise = v_total where id = v_order_id;
  return query select v_order_id, v_order_number, v_total, v_expires, v_assigned;
end;
$$;

-- Attach the payment gateway's order id after it is created.
create or replace function public.attach_gateway_order(p_order_id uuid, p_gateway text, p_gateway_order_id text)
returns void language sql security definer set search_path = public as $$
  update public.orders set gateway = p_gateway, gateway_order_id = p_gateway_order_id
   where id = p_order_id and status = 'pending_payment';
$$;

-- ---------------------------------------------------------------------------
-- Checkout step 2: payment confirmed (by the verify call or the webhook).
-- Safe to call twice. If a hold ran out and someone else took a number in
-- the meantime, the order is flagged needs_refund instead.
-- ---------------------------------------------------------------------------
create or replace function public.confirm_payment(p_gateway_order_id text, p_gateway_payment_id text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_order public.orders;
  v_conflict boolean := false;
  r record;
begin
  select * into v_order from public.orders where gateway_order_id = p_gateway_order_id for update;
  if not found then raise exception 'UNKNOWN_ORDER'; end if;
  if v_order.status in ('paid','packed','shipped','delivered') then return 'already_paid'; end if;
  if v_order.status = 'needs_refund' then return 'needs_refund'; end if;

  -- lock this order's boxes and check none went to someone else
  for r in
    select b.game, b.number, b.status, c.order_id
      from public.order_items i
      cross join lateral jsonb_each_text(i.box_numbers) bn(game, num)
      join public.boxes b on b.game = bn.game and b.number = bn.num::integer
      left join public.box_claims c on c.game = b.game and c.number = b.number
     where i.order_id = v_order.id
     for update of b
  loop
    if not (r.order_id = v_order.id and r.status = 'held')
       and not (r.status = 'available') then
      v_conflict := true;
    end if;
  end loop;

  if v_conflict then
    update public.orders set status = 'needs_refund', gateway_payment_id = p_gateway_payment_id,
           paid_at = now(), admin_note = coalesce(admin_note || E'\n', '') ||
           'A chosen number was taken before payment finished. Refund or offer another number.'
     where id = v_order.id;
    return 'needs_refund';
  end if;

  update public.boxes b set status = 'sold_online', held_until = null, updated_at = now()
    from public.order_items i
    cross join lateral jsonb_each_text(i.box_numbers) bn(game, num)
   where i.order_id = v_order.id and b.game = bn.game and b.number = bn.num::integer;

  insert into public.box_claims (game, number, order_id, claimed_at)
  select bn.game, bn.num::integer, v_order.id, now()
    from public.order_items i cross join lateral jsonb_each_text(i.box_numbers) bn(game, num)
   where i.order_id = v_order.id
  on conflict (game, number) do update set order_id = excluded.order_id, note = null;

  update public.orders set status = 'paid', gateway_payment_id = p_gateway_payment_id, paid_at = now()
   where id = v_order.id;
  return 'paid';
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: mark a box sold in person, or undo.
-- Returns 'ok', or 'held' (someone is paying for it right now; pass
-- p_force => true to take it anyway), or 'sold_online'.
-- ---------------------------------------------------------------------------
create or replace function public.admin_mark_sold_in_person(
  p_game text, p_number integer, p_note text default null, p_force boolean default false
) returns text
language plpgsql security definer set search_path = public as $$
declare v_box public.boxes;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_box from public.boxes where game = p_game and number = p_number for update;
  if not found then raise exception 'NO_SUCH_BOX'; end if;
  if v_box.status = 'sold_online' then return 'sold_online'; end if;
  if v_box.status = 'sold_in_person' then return 'ok'; end if;
  if v_box.status = 'held' and v_box.held_until >= now() and not p_force then return 'held'; end if;

  update public.boxes set status = 'sold_in_person', held_until = null, updated_at = now()
   where game = p_game and number = p_number;
  insert into public.box_claims (game, number, order_id, note, claimed_at)
  values (p_game, p_number, null, p_note, now())
  on conflict (game, number) do update set order_id = null, note = excluded.note, claimed_at = now();
  return 'ok';
end;
$$;

create or replace function public.admin_make_available(p_game text, p_number integer)
returns text
language plpgsql security definer set search_path = public as $$
declare v_box public.boxes;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_box from public.boxes where game = p_game and number = p_number for update;
  if not found then raise exception 'NO_SUCH_BOX'; end if;
  if v_box.status = 'sold_online' then return 'sold_online'; end if;  -- cancel the order instead
  update public.boxes set status = 'available', held_until = null, updated_at = now()
   where game = p_game and number = p_number;
  delete from public.box_claims where game = p_game and number = p_number;
  return 'ok';
end;
$$;

-- Admin: move an order along (paid -> packed -> shipped -> delivered).
create or replace function public.admin_set_order_status(p_order_id uuid, p_status text, p_tracking_url text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if p_status not in ('paid','packed','shipped','delivered','refunded','cancelled') then
    raise exception 'BAD_STATUS';
  end if;
  update public.orders
     set status = p_status, tracking_url = coalesce(p_tracking_url, tracking_url)
   where id = p_order_id;
end;
$$;

-- Who may call what.
revoke all on function public.hold_boxes(jsonb, jsonb, integer, uuid) from public, anon, authenticated;
revoke all on function public.attach_gateway_order(uuid, text, text) from public, anon, authenticated;
revoke all on function public.confirm_payment(text, text) from public, anon, authenticated;
revoke all on function public.release_expired_holds() from public, anon, authenticated;
grant execute on function public.hold_boxes(jsonb, jsonb, integer, uuid) to service_role;
grant execute on function public.attach_gateway_order(uuid, text, text) to service_role;
grant execute on function public.confirm_payment(text, text) to service_role;
grant execute on function public.release_expired_holds() to service_role;
revoke all on function public.admin_mark_sold_in_person(text, integer, text, boolean) from public, anon;
revoke all on function public.admin_make_available(text, integer) from public, anon;
revoke all on function public.admin_set_order_status(uuid, text, text) from public, anon;
grant execute on function public.admin_mark_sold_in_person(text, integer, text, boolean) to authenticated;
grant execute on function public.admin_make_available(text, integer) to authenticated;
grant execute on function public.admin_set_order_status(uuid, text, text) to authenticated;

-- Free up run-out holds every minute (pg_cron is built into Supabase).
create extension if not exists pg_cron;
select cron.schedule('release-expired-holds', '* * * * *', $$select public.release_expired_holds()$$);
