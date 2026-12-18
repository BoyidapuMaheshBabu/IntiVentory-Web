-- Supabase grants default EXECUTE on functions in public to anon/authenticated,
-- so revoking from PUBLIC alone is not enough. Trigger invocation does not
-- require the caller to hold EXECUTE on a trigger function - the auth.users
-- signup trigger continues to fire normally.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.handle_new_user() from anon;
revoke execute on function public.handle_new_user() from authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, created_at, updated_at)
  values (new.id, new.raw_user_meta_data->>'display_name', now(), now());
  return new;
end;
$$;
