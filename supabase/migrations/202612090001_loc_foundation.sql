-- Supabase: apply this migration to the Auth-enabled project before deploying wallet routes.
create table public.loc_profiles (
  id uuid primary key references auth.users(id),
  joined_at timestamptz not null default now()
);

create table public.loc_wallets (
  player_id uuid primary key references public.loc_profiles(id),
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table public.loc_transfers (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.loc_wallets(player_id),
  recipient_id uuid not null references public.loc_wallets(player_id),
  request_key uuid not null,
  amount integer not null check (amount between 1 and 2000),
  greeting text not null default '' check (char_length(greeting) <= 140),
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id),
  unique (sender_id, request_key)
);

create index loc_transfers_sender_day on public.loc_transfers(sender_id, created_at);
create index loc_transfers_recipient on public.loc_transfers(recipient_id);

create table public.loc_daily_envelopes (
  player_id uuid not null references public.loc_wallets(player_id),
  vietnam_date date not null,
  primary key (player_id, vietnam_date)
);

create table public.loc_ledger (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.loc_wallets(player_id),
  transfer_id uuid references public.loc_transfers(id),
  amount bigint not null check (amount <> 0),
  kind text not null check (kind in ('welcome', 'daily_envelope', 'transfer')),
  created_at timestamptz not null default now(),
  check ((kind = 'transfer') = (transfer_id is not null)),
  unique (transfer_id, player_id)
);

create index loc_ledger_player on public.loc_ledger(player_id, created_at desc);

alter table public.loc_profiles enable row level security;
alter table public.loc_wallets enable row level security;
alter table public.loc_transfers enable row level security;
alter table public.loc_daily_envelopes enable row level security;
alter table public.loc_ledger enable row level security;

create policy loc_own_profile on public.loc_profiles for select to authenticated
  using (id = (select auth.uid()));
create policy loc_own_wallet on public.loc_wallets for select to authenticated
  using (player_id = (select auth.uid()));
create policy loc_own_transfers on public.loc_transfers for select to authenticated
  using ((select auth.uid()) in (sender_id, recipient_id));
create policy loc_own_ledger on public.loc_ledger for select to authenticated
  using (player_id = (select auth.uid()));
create policy loc_own_envelopes on public.loc_daily_envelopes for select to authenticated
  using (player_id = (select auth.uid()));

revoke all on public.loc_profiles, public.loc_wallets, public.loc_transfers,
  public.loc_daily_envelopes, public.loc_ledger from anon, authenticated;
grant select on public.loc_profiles, public.loc_wallets, public.loc_transfers,
  public.loc_daily_envelopes, public.loc_ledger to authenticated;

create function public.loc_open_wallet()
returns public.loc_wallets language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  wallet public.loc_wallets;
begin
  if actor is null then
    raise exception 'authentication_required';
  end if;

  insert into public.loc_profiles (id) values (actor) on conflict do nothing;
  insert into public.loc_wallets (player_id, balance)
    values (actor, 120)
    on conflict (player_id) do nothing
    returning * into wallet;
  if found then
    insert into public.loc_ledger (player_id, amount, kind) values (actor, 120, 'welcome');
  else
    select * into strict wallet from public.loc_wallets where player_id = actor;
  end if;
  return wallet;
end;
$$;

create function public.loc_claim_envelope()
returns bigint language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  result bigint;
begin
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id = actor for update;

  insert into public.loc_daily_envelopes (player_id, vietnam_date)
    values (actor, (now() at time zone 'Asia/Ho_Chi_Minh')::date)
    on conflict do nothing;
  if found then
    update public.loc_wallets set balance = balance + 20, updated_at = now() where player_id = actor;
    insert into public.loc_ledger (player_id, amount, kind) values (actor, 20, 'daily_envelope');
  end if;

  select balance into strict result from public.loc_wallets where player_id = actor;
  return result;
end;
$$;

create function public.loc_send_gift(target uuid, coins integer, idempotency_key uuid, note text default '')
returns public.loc_transfers language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  receipt public.loc_transfers;
  actor_balance bigint;
  daily_spend bigint;
  locked_wallets integer;
  day_start timestamptz := date_trunc('day', now(), 'Asia/Ho_Chi_Minh');
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if target is null or target = actor or coins is null or coins not between 1 and 2000
    or idempotency_key is null or note is null or char_length(note) > 140 then
    raise exception 'invalid_gift';
  end if;

  -- The stable lock order covers sends in either direction and concurrent daily claims.
  perform 1 from public.loc_wallets
    where player_id in (actor, target)
    order by player_id for update;
  get diagnostics locked_wallets = row_count;
  if locked_wallets <> 2 then raise exception 'wallet_unavailable'; end if;

  select * into receipt from public.loc_transfers
    where sender_id = actor and request_key = idempotency_key;
  if found then
    if receipt.recipient_id <> target or receipt.amount <> coins or receipt.greeting <> note then
      raise exception 'idempotency_conflict';
    end if;
    return receipt;
  end if;

  select balance into actor_balance from public.loc_wallets where player_id = actor;
  if actor_balance < coins then raise exception 'insufficient_balance'; end if;
  select coalesce(sum(amount), 0) into daily_spend from public.loc_transfers
    where sender_id = actor and created_at >= day_start;
  if daily_spend + coins > 5000 then raise exception 'daily_limit'; end if;

  insert into public.loc_transfers (sender_id, recipient_id, amount, greeting, request_key)
    values (actor, target, coins, note, idempotency_key) returning * into receipt;
  update public.loc_wallets set balance = balance - coins, updated_at = now() where player_id = actor;
  update public.loc_wallets set balance = balance + coins, updated_at = now() where player_id = target;
  insert into public.loc_ledger (player_id, transfer_id, amount, kind)
    values (actor, receipt.id, -coins, 'transfer'), (target, receipt.id, coins, 'transfer');
  return receipt;
end;
$$;

revoke all on function public.loc_open_wallet() from public, anon;
revoke all on function public.loc_claim_envelope() from public, anon;
revoke all on function public.loc_send_gift(uuid, integer, uuid, text) from public, anon;
grant execute on function public.loc_open_wallet() to authenticated;
grant execute on function public.loc_claim_envelope() to authenticated;
grant execute on function public.loc_send_gift(uuid, integer, uuid, text) to authenticated;

create table public.loc_fortunes (
  slug text primary key,
  name text not null,
  verse text not null,
  action text not null,
  published boolean not null default false
);
alter table public.loc_fortunes enable row level security;
revoke all on public.loc_fortunes from anon, authenticated;
grant select on public.loc_fortunes to anon, authenticated;
create policy loc_read_published_fortunes on public.loc_fortunes for select to anon, authenticated using (published);

