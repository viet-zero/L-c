-- Account identity, private progress synchronization, friends and item economy.
-- Guest coin balances are intentionally never accepted by any RPC in this migration.

alter table public.loc_profiles
  add column public_id text,
  add column display_name text not null default 'Người chơi mới',
  add column avatar_id text not null default 'spring-01' check (avatar_id ~ '^spring-[0-9]{2}$'),
  add column public_space_enabled boolean not null default false,
  add column allow_friend_visits boolean not null default false;
create unique index loc_profiles_public_id_key on public.loc_profiles(public_id);

create table public.loc_progress (
  player_id uuid primary key references public.loc_profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);
create table public.loc_guest_imports (
  guest_id uuid primary key,
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  imported_at timestamptz not null default now()
);
create table public.loc_lookup_limits (
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  window_start timestamptz not null,
  lookups integer not null check (lookups > 0),
  primary key (player_id, window_start)
);

create table public.loc_friend_requests (
  id bigint generated always as identity primary key,
  requester_id uuid not null references public.loc_profiles(id) on delete cascade,
  recipient_id uuid not null references public.loc_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  check (requester_id <> recipient_id),
  unique (requester_id, recipient_id)
);
create table public.loc_friendships (
  player_low uuid not null references public.loc_profiles(id) on delete cascade,
  player_high uuid not null references public.loc_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_low, player_high),
  check (player_low < player_high)
);

create table public.loc_item_catalog (
  item_id text primary key check (item_id ~ '^[a-z0-9_-]{1,48}$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  price integer not null check (price between 0 and 100000),
  category text not null default 'Trang trí' check (char_length(category) between 1 and 40),
  description text not null default '',
  asset text not null default '/assets/items-atlas.webp',
  tradeable boolean not null default true,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.loc_inventory (
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  item_id text not null references public.loc_item_catalog(item_id),
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (player_id, item_id)
);
create table public.loc_shop_orders (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.loc_profiles(id),
  item_id text not null references public.loc_item_catalog(item_id),
  quantity integer not null check (quantity between 1 and 99),
  amount integer not null check (amount >= 0),
  request_key uuid not null,
  created_at timestamptz not null default now(),
  unique (player_id, request_key)
);
create table public.loc_item_gifts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.loc_profiles(id),
  recipient_id uuid not null references public.loc_profiles(id),
  item_id text not null references public.loc_item_catalog(item_id),
  quantity integer not null check (quantity between 1 and 99),
  message text not null default '' check (char_length(message)<=140),
  request_key uuid not null,
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id),
  unique (sender_id, request_key)
);
create table public.loc_social_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.loc_profiles(id) on delete cascade,
  reported_id uuid not null references public.loc_profiles(id) on delete cascade,
  category text not null check (category in ('spam','harassment','inappropriate','other')),
  details text not null check (char_length(details) between 1 and 500),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);
create table public.loc_notification_reads (
  notification_id bigint not null references public.loc_notification_outbox(id) on delete cascade,
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (notification_id,player_id)
);
insert into public.loc_item_catalog(item_id,display_name,price,tradeable) values
  ('lantern-red','Đèn lồng đỏ',35,true),('spring-blossom','Cành hoa xuân',50,true),
  ('lucky-charm','Dây lộc may',80,true),('tea-set','Bộ trà ngày Tết',120,true)
on conflict(item_id) do nothing;
update public.loc_item_catalog set category='Trang trí',description='Một món trang trí nhỏ mang sắc xuân Việt.',asset='/assets/items-atlas.webp';

alter table public.loc_ledger drop constraint loc_ledger_kind_check;
alter table public.loc_ledger add constraint loc_ledger_kind_check
  check (kind in ('welcome', 'daily_envelope', 'transfer', 'activity_reward', 'purchase'));
alter table public.loc_ledger add column shop_order_id uuid references public.loc_shop_orders(id);
alter table public.loc_ledger drop constraint loc_ledger_reference_check;
alter table public.loc_ledger add constraint loc_ledger_reference_check check (
  (kind = 'transfer' and transfer_id is not null and activity_reward_id is null and shop_order_id is null)
  or (kind = 'activity_reward' and transfer_id is null and activity_reward_id is not null and shop_order_id is null)
  or (kind = 'purchase' and transfer_id is null and activity_reward_id is null and shop_order_id is not null)
  or (kind in ('welcome', 'daily_envelope') and transfer_id is null and activity_reward_id is null and shop_order_id is null)
);
create unique index loc_ledger_shop_order_once on public.loc_ledger(shop_order_id) where shop_order_id is not null;

alter table public.loc_progress enable row level security;
alter table public.loc_guest_imports enable row level security;
alter table public.loc_lookup_limits enable row level security;
alter table public.loc_friend_requests enable row level security;
alter table public.loc_friendships enable row level security;
alter table public.loc_item_catalog enable row level security;
alter table public.loc_inventory enable row level security;
alter table public.loc_shop_orders enable row level security;
alter table public.loc_item_gifts enable row level security;
alter table public.loc_social_reports enable row level security;
alter table public.loc_notification_reads enable row level security;
revoke all on public.loc_progress, public.loc_guest_imports, public.loc_lookup_limits, public.loc_friend_requests, public.loc_friendships,
  public.loc_item_catalog, public.loc_inventory, public.loc_shop_orders, public.loc_item_gifts from anon, authenticated;
grant select on public.loc_progress, public.loc_inventory, public.loc_friend_requests, public.loc_friendships to authenticated;
grant select on public.loc_item_catalog to anon, authenticated;
create policy loc_own_progress on public.loc_progress for select to authenticated using (player_id = (select auth.uid()));
create policy loc_own_inventory on public.loc_inventory for select to authenticated using (player_id = (select auth.uid()));
create policy loc_own_friend_requests on public.loc_friend_requests for select to authenticated
  using (requester_id = (select auth.uid()) or recipient_id = (select auth.uid()));
create policy loc_own_friendships on public.loc_friendships for select to authenticated
  using ((select auth.uid()) in (player_low, player_high));
create policy loc_read_enabled_catalog on public.loc_item_catalog for select to anon, authenticated using (enabled);

create or replace function public.loc_assign_profile_id()
returns trigger language plpgsql security definer set search_path = '' as $$
declare candidate text;
begin
  if new.public_id is null then
    loop
      candidate := lpad((floor(random() * 100000000))::bigint::text, 8, '0');
      exit when not exists (select 1 from public.loc_profiles p where p.public_id = candidate);
    end loop;
    new.public_id := candidate;
  end if;
  return new;
end;
$$;
create trigger loc_profile_id_before_insert before insert on public.loc_profiles
  for each row execute function public.loc_assign_profile_id();

do $$
declare player record; candidate text;
begin
  for player in select id from public.loc_profiles where public_id is null loop
    loop
      candidate := lpad((floor(random() * 100000000))::bigint::text, 8, '0');
      exit when not exists (select 1 from public.loc_profiles p where p.public_id = candidate);
    end loop;
    update public.loc_profiles set public_id = candidate where id = player.id;
  end loop;
end;
$$;
alter table public.loc_profiles alter column public_id set not null;
create policy loc_own_profile_update on public.loc_profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant update (display_name, avatar_id) on public.loc_profiles to authenticated;
grant update (display_name, avatar_id, public_space_enabled, allow_friend_visits) on public.loc_profiles to authenticated;

create or replace function public.loc_handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare attempt integer := 0;
begin
  loop
    begin
      insert into public.loc_profiles(id, display_name)
        values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data->>'display_name'), 32), ''), 'Người chơi mới'))
        on conflict (id) do nothing;
      exit;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt >= 8 then raise; end if;
    end;
  end loop;
  insert into public.loc_wallets(player_id, balance) values (new.id, 120) on conflict do nothing;
  if found then insert into public.loc_ledger(player_id, amount, kind) values (new.id, 120, 'welcome'); end if;
  return new;
end;
$$;

create function public.loc_lookup_player(player_code text)
returns table(player_id uuid, public_id text, display_name text, avatar_id text)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); used integer; bucket timestamptz;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if player_code is null or player_code !~ '^[0-9]{8}$' then raise exception 'invalid_player_code'; end if;
  bucket := date_trunc('hour', now()) + floor(extract(minute from now()) / 5) * interval '5 minutes';
  delete from public.loc_lookup_limits l where l.player_id=actor and l.window_start < bucket - interval '6 hours';
  insert into public.loc_lookup_limits(player_id, window_start, lookups) values(actor, bucket, 1)
    on conflict on constraint loc_lookup_limits_pkey do update set lookups = public.loc_lookup_limits.lookups + 1 returning loc_lookup_limits.lookups into used;
  if used > 30 then raise exception 'rate_limited'; end if;
  return query select p.id, p.public_id, p.display_name, p.avatar_id from public.loc_profiles p where p.public_id = player_code;
end;
$$;

create function public.loc_send_gift_by_code(player_code text, coins integer, idempotency_key uuid, note text default '')
returns public.loc_transfers language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  select p.id into target from public.loc_profiles p where p.public_id = player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  return public.loc_send_gift(target, coins, idempotency_key, note);
end;
$$;

-- Replaying a successful claim after a lost response returns the current balance without paying twice.
create or replace function public.loc_claim_activity_reward(activity text, activity_nonce uuid)
returns bigint language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); claim public.loc_activity_nonces; reward_row public.loc_activity_rewards; result_balance bigint;
  reward_amount integer := 5; daily_total integer;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity is null or activity !~ '^[a-z0-9_-]{1,48}$' or activity_nonce is null then raise exception 'invalid_activity_claim'; end if;
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id=actor for update;
  select * into claim from public.loc_activity_nonces where nonce=activity_nonce and player_id=actor for update;
  if not found or claim.activity_id<>activity then raise exception 'activity_nonce_invalid'; end if;
  if claim.consumed_at is not null then
    select * into reward_row from public.loc_activity_rewards where nonce=activity_nonce and player_id=actor;
    if not found then raise exception 'activity_nonce_invalid'; end if;
    select w.balance into strict result_balance from public.loc_wallets w where w.player_id=actor;
    return result_balance;
  end if;
  if claim.expires_at<=now() then raise exception 'activity_nonce_invalid'; end if;
  select coalesce(sum(r.reward),0) into daily_total from public.loc_activity_rewards r
    where r.player_id=actor and r.vietnam_date=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
  if daily_total+reward_amount>100 then raise exception 'activity_reward_daily_limit'; end if;
  update public.loc_activity_nonces set consumed_at=now() where nonce=activity_nonce;
  insert into public.loc_activity_rewards(player_id,nonce,activity_id,reward) values(actor,activity_nonce,activity,reward_amount) returning * into reward_row;
  update public.loc_wallets set balance=balance+reward_amount,updated_at=now() where player_id=actor returning balance into result_balance;
  insert into public.loc_ledger(player_id,activity_reward_id,amount,kind) values(actor,reward_row.id,reward_amount,'activity_reward');
  insert into public.loc_audit_events(actor_id,event_type,reference_id) values(actor,'reward.activity',reward_row.id::text);
  return result_balance;
end;
$$;

create function public.loc_claim_envelope_result()
returns table(claimed boolean,balance bigint)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); inserted integer;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id=actor for update;
  insert into public.loc_daily_envelopes(player_id,vietnam_date)
    values(actor,(now() at time zone 'Asia/Ho_Chi_Minh')::date) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted=1 then
    update public.loc_wallets w set balance=w.balance+20,updated_at=now() where w.player_id=actor;
    insert into public.loc_ledger(player_id,amount,kind) values(actor,20,'daily_envelope');
  end if;
  return query select inserted=1,w.balance from public.loc_wallets w where w.player_id=actor;
end;
$$;

create function public.loc_merge_progress(existing_data jsonb, incoming_data jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  result jsonb := '{}'::jsonb;
  field text;
  merged jsonb;
  fish jsonb := '{}'::jsonb;
  fish_key text;
  fish_value integer;
  source jsonb;
begin
  foreach field in array array['visited','letters','fortunes','treasures'] loop
    select coalesce(jsonb_agg(to_jsonb(value) order by value), '[]'::jsonb) into merged
    from (select distinct value from jsonb_array_elements_text(coalesce(existing_data->field,'[]'::jsonb) || coalesce(incoming_data->field,'[]'::jsonb)) value) valueset;
    result := jsonb_set(result, array[field], merged, true);
  end loop;
  select coalesce(jsonb_agg(value order by value::text), '[]'::jsonb) into merged
    from (select distinct value from jsonb_array_elements(coalesce(existing_data->'wishes','[]'::jsonb) || coalesce(incoming_data->'wishes','[]'::jsonb)) value) wisheset;
  result := jsonb_set(result, '{wishes}', merged, true);
  for source in select value from (values (existing_data->'fish'), (incoming_data->'fish')) items(value) loop
    if jsonb_typeof(source) = 'object' then
      for fish_key, fish_value in select key, greatest(0, least(9999, value::text::integer)) from jsonb_each(source) loop
        fish := jsonb_set(fish, array[fish_key], to_jsonb(greatest(coalesce((fish->>fish_key)::integer,0),fish_value)), true);
      end loop;
    end if;
  end loop;
  result := jsonb_set(result, '{fish}', fish, true);
  result := jsonb_set(result, '{earlierWishes}', to_jsonb(greatest(coalesce((existing_data->>'earlierWishes')::integer,0),coalesce((incoming_data->>'earlierWishes')::integer,0))), true);
  result := jsonb_set(result, '{petCare}', to_jsonb(greatest(coalesce((existing_data->>'petCare')::integer,0),coalesce((incoming_data->>'petCare')::integer,0))), true);
  foreach field in array array['petName','fishBlessing'] loop
    if incoming_data ? field and jsonb_typeof(incoming_data->field) = 'string' then result := jsonb_set(result,array[field],to_jsonb(left(incoming_data->>field,80)),true);
    elsif existing_data ? field then result := jsonb_set(result,array[field],existing_data->field,true); end if;
  end loop;
  return result;
end;
$$;

create function public.loc_sync_progress(progress_data jsonb)
returns table(data jsonb, revision bigint, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); incoming jsonb;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if jsonb_typeof(progress_data) <> 'object' or octet_length(progress_data::text) > 65536 then raise exception 'invalid_progress'; end if;
  incoming := progress_data - 'coins' - 'giftDate' - 'balance' - 'wallet' - 'reward';
  incoming := jsonb_build_object(
    'visited',case when jsonb_typeof(incoming->'visited')='array' then incoming->'visited' else '[]'::jsonb end,
    'letters',case when jsonb_typeof(incoming->'letters')='array' then incoming->'letters' else '[]'::jsonb end,
    'fortunes',case when jsonb_typeof(incoming->'fortunes')='array' then incoming->'fortunes' else '[]'::jsonb end,
    'treasures',case when jsonb_typeof(incoming->'treasures')='array' then incoming->'treasures' else '[]'::jsonb end,
    'wishes',case when jsonb_typeof(incoming->'wishes')='array' then incoming->'wishes' else '[]'::jsonb end,
    'fish',case when jsonb_typeof(incoming->'fish')='object' then incoming->'fish' else '{}'::jsonb end,
    'earlierWishes',case when incoming->>'earlierWishes' ~ '^[0-9]{1,6}$' then incoming->>'earlierWishes' else '0' end,
    'petCare',case when incoming->>'petCare' ~ '^[0-9]{1,6}$' then incoming->>'petCare' else '0' end,
    'petName',case when jsonb_typeof(incoming->'petName')='string' then to_jsonb(left(incoming->>'petName',80)) else '"Bé Mùi"'::jsonb end,
    'fishBlessing',case when jsonb_typeof(incoming->'fishBlessing')='string' then to_jsonb(left(incoming->>'fishBlessing',180)) else '""'::jsonb end
  );
  insert into public.loc_progress(player_id,data) values (actor,public.loc_merge_progress('{}'::jsonb,incoming))
  on conflict (player_id) do update set data=public.loc_merge_progress(loc_progress.data,incoming), revision=loc_progress.revision+1, updated_at=now();
  return query select p.data,p.revision,p.updated_at from public.loc_progress p where p.player_id=actor;
end;
$$;

create function public.loc_import_guest_progress(guest_key uuid, progress_data jsonb)
returns table(imported boolean, data jsonb, revision bigint)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); inserted_id uuid;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if guest_key is null or jsonb_typeof(progress_data) <> 'object' then raise exception 'invalid_guest_import'; end if;
  insert into public.loc_guest_imports(guest_id,player_id) values (guest_key,actor) on conflict (guest_id) do nothing returning guest_id into inserted_id;
  if inserted_id is null then
    if not exists (select 1 from public.loc_guest_imports i where i.guest_id=guest_key and i.player_id=actor) then raise exception 'guest_already_linked'; end if;
    return query select false,p.data,p.revision from public.loc_progress p where p.player_id=actor;
    return;
  end if;
  return query select true,s.data,s.revision from public.loc_sync_progress(progress_data) s;
end;
$$;

create function public.loc_request_friend(player_code text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target uuid; request_id bigint; low_id uuid; high_id uuid;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  select id into target from public.loc_profiles where public_id=player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  if target=actor then raise exception 'invalid_friend'; end if;
  if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=target) or (blocker_id=target and blocked_id=actor)) then raise exception 'recipient_blocked'; end if;
  low_id := least(actor,target); high_id := greatest(actor,target);
  if exists(select 1 from public.loc_friendships where player_low=low_id and player_high=high_id) then raise exception 'already_friends'; end if;
  if (select count(*) from public.loc_friend_requests where requester_id=actor and created_at>now()-interval '1 hour')>=20 then raise exception 'friend_rate_limited'; end if;
  update public.loc_friend_requests set accepted_at=now() where requester_id=target and recipient_id=actor and accepted_at is null;
  if found then
    insert into public.loc_friendships(player_low,player_high) values(low_id,high_id) on conflict do nothing;
    return 0;
  end if;
  insert into public.loc_friend_requests(requester_id,recipient_id) values(actor,target)
    on conflict(requester_id,recipient_id) do update set created_at=excluded.created_at returning id into request_id;
  return request_id;
end;
$$;

create function public.loc_list_friends()
returns table(public_id text,display_name text,avatar_id text)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication_required'; end if;
  return query select p.public_id,p.display_name,p.avatar_id from public.loc_friendships f
    join public.loc_profiles p on p.id=case when f.player_low=actor then f.player_high else f.player_low end
    where actor in(f.player_low,f.player_high) order by p.display_name;
end;
$$;

create function public.loc_list_friend_requests()
returns table(request_id bigint,player_code text,display_name text,avatar_id text,direction text,created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication_required'; end if;
  return query select r.id,p.public_id,p.display_name,p.avatar_id,case when r.recipient_id=actor then 'incoming' else 'outgoing' end,r.created_at
    from public.loc_friend_requests r join public.loc_profiles p on p.id=case when r.recipient_id=actor then r.requester_id else r.recipient_id end
    where (r.requester_id=actor or r.recipient_id=actor) and r.accepted_at is null order by r.created_at desc limit 100;
end;
$$;

create function public.loc_accept_friend(request_id bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); requester uuid;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  update public.loc_friend_requests set accepted_at=now() where id=request_id and recipient_id=actor and accepted_at is null returning requester_id into requester;
  if requester is null then raise exception 'friend_request_not_found'; end if;
  if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=requester) or (blocker_id=requester and blocked_id=actor)) then raise exception 'recipient_blocked'; end if;
  insert into public.loc_friendships(player_low,player_high) values(least(actor,requester),greatest(actor,requester)) on conflict do nothing;
  return true;
end;
$$;

create function public.loc_remove_friend(player_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target uuid;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  select id into target from public.loc_profiles where public_id=player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  delete from public.loc_friendships where player_low=least(actor,target) and player_high=greatest(actor,target);
  delete from public.loc_friend_requests where (requester_id=actor and recipient_id=target) or (requester_id=target and recipient_id=actor);
  return true;
end;
$$;

create function public.loc_block_player(player_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target uuid;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  select id into target from public.loc_profiles where public_id=player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  if target=actor then raise exception 'invalid_block'; end if;
  insert into public.loc_user_blocks(blocker_id,blocked_id) values(actor,target) on conflict do nothing;
  delete from public.loc_friendships where player_low=least(actor,target) and player_high=greatest(actor,target);
  delete from public.loc_friend_requests where (requester_id=actor and recipient_id=target) or (requester_id=target and recipient_id=actor);
  return true;
end;
$$;

create function public.loc_create_report(player_code text,report_category text,report_details text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target uuid; report_id bigint;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if report_category not in ('spam','harassment','inappropriate','other') or char_length(trim(report_details)) not between 1 and 500 then raise exception 'invalid_report'; end if;
  select id into target from public.loc_profiles where public_id=player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  if target=actor then raise exception 'invalid_report'; end if;
  if (select count(*) from public.loc_social_reports where reporter_id=actor and created_at>now()-interval '1 day')>=5 then raise exception 'report_rate_limited'; end if;
  insert into public.loc_social_reports(reporter_id,reported_id,category,details) values(actor,target,report_category,trim(report_details)) returning id into report_id;
  return report_id;
end;
$$;

create function public.loc_public_profile(player_code text)
returns table(public_id text,display_name text,avatar_id text,progress jsonb)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); owner_id uuid; profile public.loc_profiles; safe_progress jsonb;
begin
  select * into profile from public.loc_profiles p where p.public_id=player_code;
  if not found then raise exception 'recipient_not_found'; end if;
  owner_id := profile.id;
  if actor is distinct from owner_id and not profile.public_space_enabled then
    if actor is null or not profile.allow_friend_visits or not exists(select 1 from public.loc_friendships f where f.player_low=least(actor,owner_id) and f.player_high=greatest(actor,owner_id)) then raise exception 'profile_private'; end if;
  end if;
  if actor is not null and exists(select 1 from public.loc_user_blocks b where (b.blocker_id=actor and b.blocked_id=owner_id) or (b.blocker_id=owner_id and b.blocked_id=actor)) then raise exception 'profile_private'; end if;
  select jsonb_build_object('visited',coalesce(p.data->'visited','[]'::jsonb),'letters',coalesce(p.data->'letters','[]'::jsonb),'fortunes',coalesce(p.data->'fortunes','[]'::jsonb),'fish',coalesce(p.data->'fish','{}'::jsonb),'treasures',coalesce(p.data->'treasures','[]'::jsonb),'wishes',coalesce(p.data->'wishes','[]'::jsonb),'petName',coalesce(p.data->'petName','"Bé Mùi"'::jsonb),'petCare',coalesce(p.data->'petCare','0'::jsonb))
    into safe_progress from public.loc_progress p where p.player_id=owner_id;
  return query select profile.public_id,profile.display_name,profile.avatar_id,coalesce(safe_progress,'{}'::jsonb);
end;
$$;

create function public.loc_list_inbox()
returns table(id bigint,kind text,payload jsonb,created_at timestamptz,read_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication_required'; end if;
  return query select o.id,
    case when o.event_type like 'wallet.reward.%' or o.event_type='wallet.transfer.received' then 'xu'
      when o.event_type='inventory.gift.received' then 'item' else 'notice' end,
    case when o.event_type='wallet.transfer.received' then o.payload || jsonb_build_object('amount',coalesce(t.amount,0),'senderId',sender.public_id)
      when o.event_type like 'wallet.reward.%' then o.payload || jsonb_build_object('amount',coalesce(l.amount,0)) else o.payload end,
    o.created_at,r.read_at
    from public.loc_notification_outbox o
    left join public.loc_notification_reads r on r.notification_id=o.id and r.player_id=actor
    left join public.loc_transfers t on t.id=(o.payload->>'transferId')::uuid
    left join public.loc_profiles sender on sender.id=t.sender_id
    left join public.loc_ledger l on l.id=(o.payload->>'ledgerId')::bigint
    where o.recipient_id=actor order by o.created_at desc limit 100;
end;
$$;

create function public.loc_mark_inbox(notification_id bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if not exists(select 1 from public.loc_notification_outbox o where o.id=notification_id and o.recipient_id=actor) then raise exception 'notification_not_found'; end if;
  insert into public.loc_notification_reads(notification_id,player_id) values(notification_id,actor) on conflict do nothing;
  return true;
end;
$$;

create function public.loc_enqueue_item_gift()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.loc_notification_outbox(recipient_id,event_type,payload) values(new.recipient_id,'inventory.gift.received',jsonb_build_object('giftId',new.id,'itemId',new.item_id,'quantity',new.quantity));
  return new;
end;
$$;
create trigger loc_item_gift_outbox after insert on public.loc_item_gifts for each row execute function public.loc_enqueue_item_gift();

create function public.loc_shop_purchase(item text, item_count integer, idempotency_key uuid)
returns table(order_id uuid,balance bigint)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); item_price integer; total integer; current_balance bigint; order_row public.loc_shop_orders;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if item is null or item_count not between 1 and 99 or idempotency_key is null then raise exception 'invalid_purchase'; end if;
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id=actor for update;
  select * into order_row from public.loc_shop_orders where player_id=actor and request_key=idempotency_key;
  if found then
    if order_row.item_id<>item or order_row.quantity<>item_count then raise exception 'idempotency_conflict'; end if;
    select w.balance into current_balance from public.loc_wallets w where w.player_id=actor;
    return query select order_row.id,current_balance; return;
  end if;
  select price into item_price from public.loc_item_catalog where item_id=item and enabled;
  if item_price is null then raise exception 'item_not_found'; end if;
  total := item_price*item_count;
  select w.balance into current_balance from public.loc_wallets w where w.player_id=actor;
  if current_balance<total then raise exception 'insufficient_balance'; end if;
  insert into public.loc_shop_orders(player_id,item_id,quantity,amount,request_key) values(actor,item,item_count,total,idempotency_key) returning * into order_row;
  update public.loc_wallets w set balance=w.balance-total,updated_at=now() where w.player_id=actor returning w.balance into current_balance;
  insert into public.loc_inventory(player_id,item_id,quantity) values(actor,item,item_count)
    on conflict(player_id,item_id) do update set quantity=loc_inventory.quantity+excluded.quantity,updated_at=now();
  insert into public.loc_ledger(player_id,amount,kind,shop_order_id) values(actor,-total,'purchase',order_row.id);
  return query select order_row.id,current_balance;
end;
$$;

create function public.loc_gift_item(player_code text,item text,item_count integer,idempotency_key uuid,note text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target uuid; gift public.loc_item_gifts; held integer;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if player_code !~ '^[0-9]{8}$' or item_count not between 1 and 99 or idempotency_key is null or note is null or char_length(note)>140 then raise exception 'invalid_item_gift'; end if;
  select id into target from public.loc_profiles where public_id=player_code;
  if target is null then raise exception 'recipient_not_found'; end if;
  if actor=target then raise exception 'invalid_item_gift'; end if;
  if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=target) or (blocker_id=target and blocked_id=actor)) then raise exception 'recipient_blocked'; end if;
  perform 1 from public.loc_profiles where id in(actor,target) order by id for update;
  select * into gift from public.loc_item_gifts where sender_id=actor and request_key=idempotency_key;
  if found then
    if gift.recipient_id<>target or gift.item_id<>item or gift.quantity<>item_count or gift.message<>note then raise exception 'idempotency_conflict'; end if;
    return gift.id;
  end if;
  if not exists(select 1 from public.loc_item_catalog where item_id=item and enabled and tradeable) then raise exception 'item_not_tradeable'; end if;
  select quantity into held from public.loc_inventory where player_id=actor and item_id=item for update;
  if coalesce(held,0)<item_count then raise exception 'insufficient_items'; end if;
  insert into public.loc_item_gifts(sender_id,recipient_id,item_id,quantity,message,request_key) values(actor,target,item,item_count,note,idempotency_key) returning * into gift;
  update public.loc_inventory set quantity=quantity-item_count,updated_at=now() where player_id=actor and item_id=item;
  insert into public.loc_inventory(player_id,item_id,quantity) values(target,item,item_count)
    on conflict(player_id,item_id) do update set quantity=loc_inventory.quantity+excluded.quantity,updated_at=now();
  return gift.id;
end;
$$;

-- Friend list and inventory are readable by their owner only. No direct client writes are granted.
revoke all on function public.loc_assign_profile_id() from public,anon,authenticated;
revoke all on function public.loc_lookup_player(text),public.loc_send_gift_by_code(text,integer,uuid,text),public.loc_sync_progress(jsonb),public.loc_import_guest_progress(uuid,jsonb),public.loc_request_friend(text),public.loc_accept_friend(bigint),public.loc_list_friends(),public.loc_list_friend_requests(),public.loc_remove_friend(text),public.loc_block_player(text),public.loc_create_report(text,text,text),public.loc_public_profile(text),public.loc_list_inbox(),public.loc_mark_inbox(bigint),public.loc_shop_purchase(text,integer,uuid),public.loc_gift_item(text,text,integer,uuid,text),public.loc_claim_envelope_result() from public,anon;
grant execute on function public.loc_lookup_player(text),public.loc_send_gift_by_code(text,integer,uuid,text),public.loc_sync_progress(jsonb),public.loc_import_guest_progress(uuid,jsonb),public.loc_request_friend(text),public.loc_accept_friend(bigint),public.loc_list_friends(),public.loc_list_friend_requests(),public.loc_remove_friend(text),public.loc_block_player(text),public.loc_create_report(text,text,text),public.loc_public_profile(text),public.loc_list_inbox(),public.loc_mark_inbox(bigint),public.loc_shop_purchase(text,integer,uuid),public.loc_gift_item(text,text,integer,uuid,text),public.loc_claim_envelope_result() to authenticated;
grant execute on function public.loc_public_profile(text) to anon;
grant select on public.loc_shop_orders,public.loc_item_gifts to service_role;
