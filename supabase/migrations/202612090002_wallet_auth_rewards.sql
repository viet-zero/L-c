-- Auth-backed profile bootstrap and guarded, capped activity rewards.
-- The 202612090001 migration remains immutable; this migration upgrades it.

create table public.loc_activity_nonces (
  nonce uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.loc_wallets(player_id) on delete cascade,
  activity_id text not null check (activity_id ~ '^[a-z0-9_-]{1,48}$'),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '5 minutes',
  consumed_at timestamptz,
  check (expires_at > issued_at)
);
create index loc_activity_nonces_player on public.loc_activity_nonces(player_id, issued_at desc);

create table public.loc_activity_rewards (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.loc_wallets(player_id),
  nonce uuid not null unique references public.loc_activity_nonces(nonce),
  activity_id text not null,
  reward integer not null check (reward between 1 and 25),
  vietnam_date date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  created_at timestamptz not null default now()
);
create index loc_activity_rewards_daily on public.loc_activity_rewards(player_id, vietnam_date);

create table public.loc_user_blocks (
  blocker_id uuid not null references public.loc_profiles(id) on delete cascade,
  blocked_id uuid not null references public.loc_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.loc_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references public.loc_profiles(id),
  event_type text not null check (event_type in ('wallet.transfer', 'reward.activity', 'reward.daily')),
  reference_id text not null,
  created_at timestamptz not null default now(),
  unique (event_type, reference_id)
);
create table public.loc_notification_outbox (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references public.loc_profiles(id),
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

alter table public.loc_ledger drop constraint loc_ledger_kind_check;
alter table public.loc_ledger add constraint loc_ledger_kind_check
  check (kind in ('welcome', 'daily_envelope', 'transfer', 'activity_reward'));
alter table public.loc_ledger add column activity_reward_id bigint references public.loc_activity_rewards(id);
alter table public.loc_wallets add constraint loc_wallet_balance_max check (balance <= 9007199254740991);
alter table public.loc_ledger add constraint loc_ledger_reference_check check (
  (kind = 'transfer' and transfer_id is not null and activity_reward_id is null)
  or (kind = 'activity_reward' and transfer_id is null and activity_reward_id is not null)
  or (kind in ('welcome', 'daily_envelope') and transfer_id is null and activity_reward_id is null)
);
create unique index loc_ledger_activity_reward_once on public.loc_ledger(activity_reward_id)
  where activity_reward_id is not null;

-- Auth users receive a private profile and wallet through the trusted trigger.
create function public.loc_handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.loc_profiles(id) values (new.id) on conflict do nothing;
  insert into public.loc_wallets(player_id, balance) values (new.id, 120) on conflict do nothing;
  if found then
    insert into public.loc_ledger(player_id, amount, kind) values (new.id, 120, 'welcome');
  end if;
  return new;
end;
$$;
create trigger loc_auth_user_created after insert on auth.users
  for each row execute function public.loc_handle_new_user();

alter table public.loc_activity_nonces enable row level security;
alter table public.loc_activity_rewards enable row level security;
alter table public.loc_user_blocks enable row level security;
alter table public.loc_audit_events enable row level security;
alter table public.loc_notification_outbox enable row level security;
revoke all on public.loc_activity_nonces, public.loc_activity_rewards, public.loc_user_blocks,
  public.loc_audit_events, public.loc_notification_outbox from anon, authenticated;
grant select, update on public.loc_notification_outbox to service_role;
grant select on public.loc_audit_events to service_role;
grant select on public.loc_activity_rewards, public.loc_user_blocks to authenticated;
create policy loc_own_activity_rewards on public.loc_activity_rewards for select to authenticated
  using (player_id = (select auth.uid()));
create policy loc_own_blocks on public.loc_user_blocks for select to authenticated
  using (blocker_id = (select auth.uid()));

create function public.loc_begin_activity(activity text)
returns table(activity_nonce uuid, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity is null or activity !~ '^[a-z0-9_-]{1,48}$' then raise exception 'invalid_activity'; end if;
  perform public.loc_open_wallet();
  if (select count(*) from public.loc_activity_nonces n
      where n.player_id = actor and n.issued_at > now() - interval '1 minute') >= 12 then
    raise exception 'activity_rate_limited';
  end if;
  return query insert into public.loc_activity_nonces(player_id, activity_id)
    values (actor, activity) returning nonce, loc_activity_nonces.expires_at;
end;
$$;

create function public.loc_claim_activity_reward(activity text, activity_nonce uuid)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  claim public.loc_activity_nonces;
  reward_amount integer := 5;
  daily_total integer;
  reward_row_id bigint;
  resulting_balance bigint;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity is null or activity !~ '^[a-z0-9_-]{1,48}$' or activity_nonce is null then
    raise exception 'invalid_activity_claim';
  end if;
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id = actor for update;
  select * into claim from public.loc_activity_nonces
    where nonce = activity_nonce and player_id = actor for update;
  if not found or claim.activity_id <> activity or claim.consumed_at is not null or claim.expires_at <= now() then
    raise exception 'activity_nonce_invalid';
  end if;
  select coalesce(sum(reward), 0) into daily_total from public.loc_activity_rewards
    where player_id = actor and vietnam_date = (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  if daily_total + reward_amount > 100 then raise exception 'activity_reward_daily_limit'; end if;

  update public.loc_activity_nonces set consumed_at = now() where nonce = activity_nonce;
  insert into public.loc_activity_rewards(player_id, nonce, activity_id, reward)
    values (actor, activity_nonce, activity, reward_amount) returning id into reward_row_id;
  update public.loc_wallets set balance = balance + reward_amount, updated_at = now()
    where player_id = actor returning balance into resulting_balance;
  insert into public.loc_ledger(player_id, activity_reward_id, amount, kind)
    values (actor, reward_row_id, reward_amount, 'activity_reward');
  insert into public.loc_audit_events(actor_id, event_type, reference_id)
    values (actor, 'reward.activity', reward_row_id::text);
  return resulting_balance;
end;
$$;

-- Transactional outbox: workers can deliver notifications after commit.
create function public.loc_enqueue_transfer_events()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.sender_id is not null and new.recipient_id is not null then
    insert into public.loc_audit_events(actor_id, event_type, reference_id)
      values (new.sender_id, 'wallet.transfer', new.id::text);
    insert into public.loc_notification_outbox(recipient_id, event_type, payload)
      values (new.recipient_id, 'wallet.transfer.received', jsonb_build_object('transferId', new.id));
  end if;
  return new;
end;
$$;
create trigger loc_transfer_outbox after insert on public.loc_transfers
  for each row execute function public.loc_enqueue_transfer_events();

create function public.loc_enqueue_reward_events()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'daily_envelope' then
    insert into public.loc_audit_events(actor_id, event_type, reference_id)
      values (new.player_id, 'reward.daily', new.id::text);
    insert into public.loc_notification_outbox(recipient_id, event_type, payload)
      values (new.player_id, 'wallet.reward.daily', jsonb_build_object('ledgerId', new.id));
  elsif new.kind = 'activity_reward' then
    insert into public.loc_notification_outbox(recipient_id, event_type, payload)
      values (new.player_id, 'wallet.reward.activity', jsonb_build_object('ledgerId', new.id));
  end if;
  return new;
end;
$$;
create trigger loc_reward_outbox after insert on public.loc_ledger
  for each row execute function public.loc_enqueue_reward_events();

-- Replace the foundation RPC so recipient blocks and short-window limits are enforced server-side.
create or replace function public.loc_send_gift(target uuid, coins integer, idempotency_key uuid, note text default '')
returns public.loc_transfers language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); receipt public.loc_transfers; actor_balance bigint;
  daily_spend bigint; locked_wallets integer;
  day_start timestamptz := date_trunc('day', now(), 'Asia/Ho_Chi_Minh');
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if target is null or target = actor or coins is null or coins not between 1 and 2000
    or idempotency_key is null or note is null or char_length(note) > 140 then raise exception 'invalid_gift'; end if;
  perform 1 from public.loc_wallets where player_id in (actor, target) order by player_id for update;
  get diagnostics locked_wallets = row_count;
  if locked_wallets <> 2 then raise exception 'wallet_unavailable'; end if;
  select * into receipt from public.loc_transfers where sender_id = actor and request_key = idempotency_key;
  if found then
    if receipt.recipient_id <> target or receipt.amount <> coins or receipt.greeting <> note then raise exception 'idempotency_conflict'; end if;
    return receipt;
  end if;
  if exists (select 1 from public.loc_user_blocks b where
    (b.blocker_id = actor and b.blocked_id = target) or (b.blocker_id = target and b.blocked_id = actor)) then
    raise exception 'recipient_blocked';
  end if;
  if (select count(*) from public.loc_transfers t where t.sender_id = actor
      and t.created_at > now() - interval '1 minute') >= 10 then raise exception 'transfer_rate_limited'; end if;
  select balance into actor_balance from public.loc_wallets where player_id = actor;
  if actor_balance < coins then raise exception 'insufficient_balance'; end if;
  select coalesce(sum(amount), 0) into daily_spend from public.loc_transfers
    where sender_id = actor and created_at >= day_start;
  if daily_spend + coins > 5000 then raise exception 'daily_limit'; end if;
  insert into public.loc_transfers(sender_id, recipient_id, amount, greeting, request_key)
    values (actor, target, coins, note, idempotency_key) returning * into receipt;
  update public.loc_wallets set balance = balance - coins, updated_at = now() where player_id = actor;
  update public.loc_wallets set balance = balance + coins, updated_at = now() where player_id = target;
  insert into public.loc_ledger(player_id, transfer_id, amount, kind)
    values (actor, receipt.id, -coins, 'transfer'), (target, receipt.id, coins, 'transfer');
  return receipt;
end;
$$;

revoke all on function public.loc_handle_new_user() from public, anon, authenticated;
revoke all on function public.loc_send_gift(uuid, integer, uuid, text) from public, anon;
revoke all on function public.loc_begin_activity(text) from public, anon;
revoke all on function public.loc_claim_activity_reward(text, uuid) from public, anon;
grant execute on function public.loc_begin_activity(text) to authenticated;
grant execute on function public.loc_claim_activity_reward(text, uuid) to authenticated;
grant execute on function public.loc_send_gift(uuid, integer, uuid, text) to authenticated;

