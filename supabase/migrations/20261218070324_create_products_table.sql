create table public.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  name_key text not null,
  category text not null
    constraint products_category_check
    check (category in (
      'food_kitchen',
      'home_care_cleaning',
      'personal_care_cosmetics',
      'others'
    )),
  dimension text not null
    constraint products_dimension_check
    check (dimension in ('mass', 'liquid', 'count')),
  unit text not null
    constraint products_unit_check
    check (unit in ('g', 'kg', 'ml', 'L', 'units')),
  balance bigint not null default 0
    constraint products_balance_check
    check (balance >= 0),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_unit_dimension_check
    check (
      (dimension = 'mass' and unit in ('g', 'kg'))
      or (dimension = 'liquid' and unit in ('ml', 'L'))
      or (dimension = 'count' and unit = 'units')
    )
);

create unique index products_owner_category_name_key_idx
  on public.products (owner_id, category, name_key);

alter table public.products enable row level security;

create policy "Users can view their own products"
  on public.products for select
  using (auth.uid() = owner_id);

create policy "Users can insert their own products"
  on public.products for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own products"
  on public.products for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete their own products"
  on public.products for delete
  using (auth.uid() = owner_id);

create or replace function public.create_product(
  p_name text,
  p_category text,
  p_dimension text,
  p_unit text
)
returns public.products
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_name text;
  v_name_key text;
  v_product public.products;
begin
  if p_category is null or p_category not in (
    'food_kitchen',
    'home_care_cleaning',
    'personal_care_cosmetics',
    'others'
  ) then
    raise exception 'invalid category: %', p_category
      using errcode = 'check_violation';
  end if;

  if p_dimension is null or p_dimension not in ('mass', 'liquid', 'count') then
    raise exception 'invalid dimension: %', p_dimension
      using errcode = 'check_violation';
  end if;

  if p_unit is null or p_unit not in ('g', 'kg', 'ml', 'L', 'units') then
    raise exception 'invalid unit: %', p_unit
      using errcode = 'check_violation';
  end if;

  if not (
    (p_dimension = 'mass' and p_unit in ('g', 'kg'))
    or (p_dimension = 'liquid' and p_unit in ('ml', 'L'))
    or (p_dimension = 'count' and p_unit = 'units')
  ) then
    raise exception 'unit % is invalid for dimension %', p_unit, p_dimension
      using errcode = 'check_violation';
  end if;

  v_name := btrim(regexp_replace(p_name, '[[:space:]]+', ' ', 'g'));
  v_name_key := lower(normalize(v_name, NFC));

  insert into public.products (
    owner_id,
    name,
    name_key,
    category,
    dimension,
    unit,
    balance,
    is_archived
  )
  values (
    auth.uid(),
    v_name,
    v_name_key,
    p_category,
    p_dimension,
    p_unit,
    0,
    false
  )
  returning * into v_product;

  return v_product;
exception
  when unique_violation then
    raise exception 'a product with this name already exists in this category'
      using errcode = 'unique_violation';
end;
$$;
