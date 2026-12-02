-- Admin: after cancelling or refunding an order, put its box numbers back on sale.
create or replace function public.admin_release_order_boxes(p_order_id uuid)
returns integer
language plpgsql security definer set search_path = public as $$
declare released integer;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if not exists (select 1 from public.orders where id = p_order_id and status in ('cancelled','refunded')) then
    raise exception 'ORDER_NOT_CANCELLED';
  end if;
  update public.boxes b set status = 'available', held_until = null, updated_at = now()
    from public.box_claims c
   where c.game = b.game and c.number = b.number and c.order_id = p_order_id;
  get diagnostics released = row_count;
  delete from public.box_claims where order_id = p_order_id;
  return released;
end;
$$;
revoke all on function public.admin_release_order_boxes(uuid) from public, anon;
grant execute on function public.admin_release_order_boxes(uuid) to authenticated;
