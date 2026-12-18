create table public.activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  kind text not null
    constraint activities_kind_check
    check (kind in ('purchase', 'consume')),
  quantity_base bigint not null
    constraint activities_quantity_base_check
    check (quantity_base > 0),
  unit_entered text not null
    constraint activities_unit_entered_check
    check (unit_entered in ('g', 'kg', 'ml', 'L', 'units')),
  amount_paise bigint,
  created_at timestamptz not null default now(),
  constraint activities_amount_kind_check
    check (
      (kind = 'purchase' and amount_paise is not null and amount_paise >= 0)
      or (kind = 'consume' and amount_paise is null)
    )
);

create index activities_owner_product_created_at_idx
  on public.activities (owner_id, product_id, created_at desc);

create index activities_owner_kind_created_at_idx
  on public.activities (owner_id, kind, created_at desc);

alter table public.activities enable row level security;

-- V1: immutable activity ledger. No UPDATE or DELETE policies are defined
-- intentionally; with RLS enabled, those operations are denied by default.
create policy "owners can select own activities"
  on public.activities for select
  using (auth.uid() = owner_id);

create policy "owners can insert own activities"
  on public.activities for insert
  with check (auth.uid() = owner_id);

create or replace function public.add_purchase(
  p_product_id uuid,
  p_quantity numeric,
  p_unit text,
  p_amount_paise bigint
)
returns table (
  activity_id uuid,
  product_id uuid,
  kind text,
  quantity_base bigint,
  unit_entered text,
  amount_paise bigint,
  created_at timestamptz,
  new_balance bigint
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_found_id uuid;
  v_dimension text;
  v_owner_id uuid;
  v_raw_quantity numeric;
  v_quantity_base bigint;
  v_new_balance bigint;
  v_activity_id uuid;
  v_activity_product_id uuid;
  v_activity_kind text;
  v_activity_quantity_base bigint;
  v_activity_unit_entered text;
  v_activity_amount_paise bigint;
  v_activity_created_at timestamptz;
begin
  select p.id, p.dimension, p.owner_id
    into v_found_id, v_dimension, v_owner_id
  from public.products as p
  where p.id = p_product_id;

  if not found then
    raise exception 'product not found';
  end if;

  if p_unit is null or p_unit not in ('g', 'kg', 'ml', 'L', 'units') then
    raise exception 'invalid unit: %', p_unit;
  end if;

  if not (
    (v_dimension = 'mass' and p_unit in ('g', 'kg'))
    or (v_dimension = 'liquid' and p_unit in ('ml', 'L'))
    or (v_dimension = 'count' and p_unit = 'units')
  ) then
    raise exception 'invalid unit for product dimension';
  end if;

  case p_unit
    when 'g' then v_raw_quantity := p_quantity * 1;
    when 'kg' then v_raw_quantity := p_quantity * 1000;
    when 'ml' then v_raw_quantity := p_quantity * 1;
    when 'L' then v_raw_quantity := p_quantity * 1000;
    when 'units' then v_raw_quantity := p_quantity * 1;
  end case;

  if v_raw_quantity is not null
    and v_raw_quantity != floor(v_raw_quantity) then
    raise exception 'quantity cannot be represented in base units';
  end if;

  v_quantity_base := v_raw_quantity::bigint;

  if v_quantity_base is null or v_quantity_base <= 0 then
    raise exception 'quantity must be greater than zero';
  end if;

  if p_amount_paise is null then
    raise exception 'amount is required';
  end if;

  if p_amount_paise < 0 then
    raise exception 'amount must be zero or positive';
  end if;

  update public.products as p
    set balance = p.balance + v_quantity_base,
        updated_at = now()
  where p.id = p_product_id
    and p.owner_id = auth.uid()
  returning p.balance into v_new_balance;

  if not found then
    raise exception 'product not found';
  end if;

  insert into public.activities as a (
    owner_id,
    product_id,
    kind,
    quantity_base,
    unit_entered,
    amount_paise,
    created_at
  )
  values (
    auth.uid(),
    p_product_id,
    'purchase',
    v_quantity_base,
    p_unit,
    p_amount_paise,
    now()
  )
  returning
    a.id,
    a.product_id,
    a.kind,
    a.quantity_base,
    a.unit_entered,
    a.amount_paise,
    a.created_at
  into
    v_activity_id,
    v_activity_product_id,
    v_activity_kind,
    v_activity_quantity_base,
    v_activity_unit_entered,
    v_activity_amount_paise,
    v_activity_created_at;

  return query
  select
    v_activity_id,
    v_activity_product_id,
    v_activity_kind,
    v_activity_quantity_base,
    v_activity_unit_entered,
    v_activity_amount_paise,
    v_activity_created_at,
    v_new_balance;
end;
$$;

create or replace function public.consume(
  p_product_id uuid,
  p_quantity numeric,
  p_unit text
)
returns table (
  activity_id uuid,
  product_id uuid,
  kind text,
  quantity_base bigint,
  unit_entered text,
  amount_paise bigint,
  created_at timestamptz,
  new_balance bigint
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_found_id uuid;
  v_dimension text;
  v_owner_id uuid;
  v_raw_quantity numeric;
  v_quantity_base bigint;
  v_new_balance bigint;
  v_activity_id uuid;
  v_activity_product_id uuid;
  v_activity_kind text;
  v_activity_quantity_base bigint;
  v_activity_unit_entered text;
  v_activity_amount_paise bigint;
  v_activity_created_at timestamptz;
begin
  select p.id, p.dimension, p.owner_id
    into v_found_id, v_dimension, v_owner_id
  from public.products as p
  where p.id = p_product_id;

  if not found then
    raise exception 'product not found';
  end if;

  if p_unit is null or p_unit not in ('g', 'kg', 'ml', 'L', 'units') then
    raise exception 'invalid unit: %', p_unit;
  end if;

  if not (
    (v_dimension = 'mass' and p_unit in ('g', 'kg'))
    or (v_dimension = 'liquid' and p_unit in ('ml', 'L'))
    or (v_dimension = 'count' and p_unit = 'units')
  ) then
    raise exception 'invalid unit for product dimension';
  end if;

  case p_unit
    when 'g' then v_raw_quantity := p_quantity * 1;
    when 'kg' then v_raw_quantity := p_quantity * 1000;
    when 'ml' then v_raw_quantity := p_quantity * 1;
    when 'L' then v_raw_quantity := p_quantity * 1000;
    when 'units' then v_raw_quantity := p_quantity * 1;
  end case;

  if v_raw_quantity is not null
    and v_raw_quantity != floor(v_raw_quantity) then
    raise exception 'quantity cannot be represented in base units';
  end if;

  v_quantity_base := v_raw_quantity::bigint;

  if v_quantity_base is null or v_quantity_base <= 0 then
    raise exception 'quantity must be greater than zero';
  end if;

  update public.products as p
    set balance = p.balance - v_quantity_base,
        updated_at = now()
  where p.id = p_product_id
    and p.owner_id = auth.uid()
    and p.balance >= v_quantity_base
  returning p.balance into v_new_balance;

  if not found then
    raise exception 'insufficient stock';
  end if;

  insert into public.activities as a (
    owner_id,
    product_id,
    kind,
    quantity_base,
    unit_entered,
    amount_paise,
    created_at
  )
  values (
    auth.uid(),
    p_product_id,
    'consume',
    v_quantity_base,
    p_unit,
    null,
    now()
  )
  returning
    a.id,
    a.product_id,
    a.kind,
    a.quantity_base,
    a.unit_entered,
    a.amount_paise,
    a.created_at
  into
    v_activity_id,
    v_activity_product_id,
    v_activity_kind,
    v_activity_quantity_base,
    v_activity_unit_entered,
    v_activity_amount_paise,
    v_activity_created_at;

  return query
  select
    v_activity_id,
    v_activity_product_id,
    v_activity_kind,
    v_activity_quantity_base,
    v_activity_unit_entered,
    v_activity_amount_paise,
    v_activity_created_at,
    v_new_balance;
end;
$$;

-- Slice 1 defined create_product without explicit execute grants; lock down
-- all three RPCs to authenticated callers by revoking the default PUBLIC grant.
revoke all on function public.create_product(text, text, text, text)
  from public;
grant execute on function public.create_product(text, text, text, text)
  to authenticated;

revoke all on function public.add_purchase(uuid, numeric, text, bigint)
  from public;
grant execute on function public.add_purchase(uuid, numeric, text, bigint)
  to authenticated;

revoke all on function public.consume(uuid, numeric, text)
  from public;
grant execute on function public.consume(uuid, numeric, text)
  to authenticated;
