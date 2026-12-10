create table if not exists public.loc_ai_rate_limits (
  scope_hash text not null,
  window_seconds integer not null check (window_seconds in (60, 86400)),
  window_start bigint not null,
  calls integer not null check (calls > 0),
  primary key (scope_hash, window_seconds, window_start)
);
alter table public.loc_ai_rate_limits enable row level security;
revoke all on public.loc_ai_rate_limits from public, anon, authenticated;
grant all on public.loc_ai_rate_limits to service_role;

create or replace function public.loc_consume_ai_budget(p_scope_hash text, p_limit integer, p_window_seconds integer)
returns table(allowed boolean, used integer)
language plpgsql security definer set search_path = '' as $$
declare bucket bigint; current_count integer;
begin
  if auth.role() <> 'service_role' then raise exception 'service_role_required'; end if;
  if p_scope_hash is null or length(p_scope_hash) < 32 or length(p_scope_hash) > 128
     or p_limit < 1 or p_limit > 10000 or p_window_seconds not in (60, 86400) then
    raise exception 'invalid_ai_budget';
  end if;
  bucket := floor(extract(epoch from statement_timestamp()) / p_window_seconds)::bigint;
  insert into public.loc_ai_rate_limits(scope_hash, window_seconds, window_start, calls)
    values (p_scope_hash, p_window_seconds, bucket, 1)
    on conflict (scope_hash, window_seconds, window_start) do update
      set calls = public.loc_ai_rate_limits.calls + 1
    returning public.loc_ai_rate_limits.calls into current_count;
  delete from public.loc_ai_rate_limits where window_seconds = p_window_seconds and window_start < bucket - 2;
  return query select current_count <= p_limit, current_count;
end;
$$;
revoke all on function public.loc_consume_ai_budget(text, integer, integer) from public, anon, authenticated;
grant execute on function public.loc_consume_ai_budget(text, integer, integer) to service_role;
