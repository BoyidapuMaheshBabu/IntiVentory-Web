create or replace function public.archive_product(p_product_id uuid)
returns public.products
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_product public.products;
begin
  update public.products
     set is_archived = true,
         updated_at = now()
   where id = p_product_id
     and owner_id = auth.uid()
  returning * into v_product;

  if not found then
    raise exception 'product not found';
  end if;

  return v_product;
end;
$$;

create or replace function public.restore_product(p_product_id uuid)
returns public.products
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_product public.products;
begin
  update public.products
     set is_archived = false,
         updated_at = now()
   where id = p_product_id
     and owner_id = auth.uid()
  returning * into v_product;

  if not found then
    raise exception 'product not found';
  end if;

  return v_product;
end;
$$;

create or replace function public.delete_product_if_empty(p_product_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- Lock the product row so a concurrent add_purchase/consume cannot
  -- insert history between the history check and the delete.
  perform 1
  from public.products
  where id = p_product_id
    and owner_id = auth.uid()
  for update;

  if not found then
    raise exception 'product not found';
  end if;

  if exists (
    select 1
    from public.activities
    where product_id = p_product_id
  ) then
    raise exception 'product has activity history and cannot be deleted';
  end if;

  delete from public.products
  where id = p_product_id
    and owner_id = auth.uid();
end;
$$;

revoke all on function public.archive_product(uuid) from public;
grant execute on function public.archive_product(uuid) to authenticated;

revoke all on function public.restore_product(uuid) from public;
grant execute on function public.restore_product(uuid) to authenticated;

revoke all on function public.delete_product_if_empty(uuid) from public;
grant execute on function public.delete_product_if_empty(uuid) to authenticated;
