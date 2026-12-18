create or replace function public.home_month_spending()
returns table (
  total_paise bigint,
  month_start timestamptz,
  month_end timestamptz
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_month_start_ist timestamp;
  v_month_start timestamptz;
  v_month_end timestamptz;
  v_total_paise bigint;
begin
  -- Month boundaries in Asia/Kolkata (IST, UTC+05:30, no DST).
  v_month_start_ist := date_trunc('month', now() at time zone 'Asia/Kolkata');
  v_month_start := v_month_start_ist at time zone 'Asia/Kolkata';
  v_month_end := (v_month_start_ist + interval '1 month') at time zone 'Asia/Kolkata';

  -- RLS on activities + SECURITY INVOKER + explicit owner_id = auth.uid()
  -- ensure only the caller's records are summed.
  -- Consume records have kind = 'consume' and amount_paise NULL; excluded.
  -- Archived products' purchase records are still counted: the query reads
  -- activities by owner and never joins/filters products.is_archived.
  -- The exclusive month_end bound and <= now() guard include only
  -- current-month records up to the current instant.
  select coalesce(sum(a.amount_paise), 0)::bigint
    into v_total_paise
  from public.activities as a
  where a.owner_id = auth.uid()
    and a.kind = 'purchase'
    and a.created_at >= v_month_start
    and a.created_at < v_month_end
    and a.created_at <= now();

  return query
  select v_total_paise, v_month_start, v_month_end;
end;
$$;

-- Revoke default function execute grants from PUBLIC and anon so only
-- signed-in users can call this owner-scoped aggregate.
revoke all on function public.home_month_spending() from public;
revoke all on function public.home_month_spending() from anon;
grant execute on function public.home_month_spending() to authenticated;
