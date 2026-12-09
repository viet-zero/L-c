-- Wave 1 social, inventory, shop, inbox, and versioned admin content.
-- Admin membership must be provisioned by a trusted database operator.

alter table public.loc_profiles
  add column if not exists display_name text not null default 'Khách du xuân' check (char_length(display_name) between 1 and 40),
  add column if not exists public_space_enabled boolean not null default false,
  add column if not exists allow_friend_visits boolean not null default false;

create table public.loc_admins (
  user_id uuid primary key references public.loc_profiles(id) on delete cascade,
  granted_at timestamptz not null default now()
);
create table public.loc_friendships (
  id bigint generated always as identity primary key,
  requester_id uuid not null references public.loc_profiles(id) on delete cascade,
  addressee_id uuid not null references public.loc_profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  check (requester_id <> addressee_id),
  unique (requester_id, addressee_id)
);
create index loc_friendships_addressee on public.loc_friendships(addressee_id,status);

create table public.loc_user_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.loc_profiles(id) on delete cascade,
  reported_id uuid not null references public.loc_profiles(id) on delete cascade,
  category text not null check (category in ('harassment','spam','impersonation','other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);

create table public.loc_catalog (
  sku text primary key check (sku ~ '^[a-z0-9_-]{1,64}$'),
  category text not null check (category in ('outfit','decoration','pet_food','fish_tank','fish','collectible')),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  asset text not null default '',
  price integer not null check (price >= 0),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.loc_inventory (
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  sku text not null references public.loc_catalog(sku),
  quantity integer not null default 0 check (quantity >= 0),
  acquired_at timestamptz not null default now(),
  primary key (player_id,sku)
);
create table public.loc_purchase_requests (
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  request_key uuid not null,
  sku text not null references public.loc_catalog(sku),
  quantity integer not null check (quantity between 1 and 99),
  price_each integer not null check (price_each >= 0),
  created_at timestamptz not null default now(),
  primary key (player_id,request_key)
);
create table public.loc_gifts (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.loc_profiles(id),
  recipient_id uuid not null references public.loc_profiles(id),
  sku text not null references public.loc_catalog(sku),
  quantity integer not null check (quantity between 1 and 99),
  greeting text not null default '' check (char_length(greeting) <= 140),
  request_key uuid not null,
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id),
  unique (sender_id,request_key)
);
create table public.loc_inbox (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references public.loc_profiles(id) on delete cascade,
  sender_id uuid references public.loc_profiles(id) on delete set null,
  kind text not null check (kind in ('xu','item','greeting','system')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index loc_inbox_recipient on public.loc_inbox(recipient_id,created_at desc);

create table public.loc_admin_content (
  id bigint generated always as identity primary key,
  content_type text not null check (content_type in ('map_skin','hotspot','background','npc','fortune','greeting','fish','item','event','reward')),
  content_key text not null check (char_length(content_key) between 1 and 100),
  version integer not null check (version > 0),
  status text not null check (status in ('draft','published','rolled_back')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_by uuid not null references public.loc_admins(user_id),
  created_at timestamptz not null default now(),
  unique (content_type,content_key,version)
);
create unique index loc_admin_content_single_published on public.loc_admin_content(content_type,content_key) where status='published';
create table public.loc_admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null references public.loc_admins(user_id),
  action text not null,
  content_type text,
  content_key text,
  version integer,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.loc_user_blocks enable row level security;
alter table public.loc_friendships enable row level security;
alter table public.loc_user_reports enable row level security;
alter table public.loc_catalog enable row level security;
alter table public.loc_inventory enable row level security;
alter table public.loc_purchase_requests enable row level security;
alter table public.loc_gifts enable row level security;
alter table public.loc_inbox enable row level security;
alter table public.loc_admins enable row level security;
alter table public.loc_admin_content enable row level security;
alter table public.loc_admin_audit enable row level security;
revoke all on public.loc_admins,public.loc_friendships,public.loc_user_reports,public.loc_catalog,
  public.loc_inventory,public.loc_purchase_requests,public.loc_gifts,public.loc_inbox,
  public.loc_admin_content,public.loc_admin_audit from anon,authenticated;
grant select on public.loc_user_blocks,public.loc_friendships,public.loc_user_reports,
  public.loc_catalog,public.loc_inventory,public.loc_gifts,public.loc_inbox to authenticated;
grant select on public.loc_admins to authenticated;
grant select on public.loc_admin_content to anon,authenticated;
create policy loc_read_admin_membership on public.loc_admins for select to authenticated using (user_id=(select auth.uid()));
create policy loc_read_friendships on public.loc_friendships for select to authenticated using ((select auth.uid()) in (requester_id,addressee_id));
create policy loc_read_own_reports on public.loc_user_reports for select to authenticated using (reporter_id=(select auth.uid()));
create policy loc_read_published_catalog on public.loc_catalog for select to authenticated using (published);
create policy loc_read_own_inventory on public.loc_inventory for select to authenticated using (player_id=(select auth.uid()));
create policy loc_read_own_gifts on public.loc_gifts for select to authenticated using ((select auth.uid()) in (sender_id,recipient_id));
create policy loc_read_own_inbox on public.loc_inbox for select to authenticated using (recipient_id=(select auth.uid()));
create policy loc_read_published_admin_content on public.loc_admin_content for select to anon,authenticated using (status='published');

create function public.loc_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.loc_admins where user_id=auth.uid());
$$;
revoke all on function public.loc_is_admin() from public,anon;
grant execute on function public.loc_is_admin() to authenticated;

create function public.loc_profile_lookup(target uuid)
returns table(id uuid,display_name text,public_space_enabled boolean,allow_friend_visits boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 return query select p.id,p.display_name,p.public_space_enabled,p.allow_friend_visits from public.loc_profiles p where p.id=target;
end $$;
revoke all on function public.loc_profile_lookup(uuid) from public,anon;
grant execute on function public.loc_profile_lookup(uuid) to authenticated;

create function public.loc_friend_request(target uuid) returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result_id bigint;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 if target is null or target=actor then raise exception 'invalid_friend'; end if;
 if not exists(select 1 from public.loc_profiles where id=target) then raise exception 'profile_not_found'; end if;
 if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=target) or (blocker_id=target and blocked_id=actor)) then raise exception 'user_blocked'; end if;
 if exists(select 1 from public.loc_friendships where requester_id=target and addressee_id=actor and status='pending') then
   update public.loc_friendships set status='accepted',accepted_at=now() where requester_id=target and addressee_id=actor returning id into result_id;
   return result_id;
 end if;
 insert into public.loc_friendships(requester_id,addressee_id) values(actor,target)
 on conflict(requester_id,addressee_id) do update set status=public.loc_friendships.status returning id into result_id;
 return result_id;
end $$;
create function public.loc_friend_accept(friendship_id bigint) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.loc_friendships set status='accepted',accepted_at=now() where id=friendship_id and addressee_id=auth.uid() and status='pending';
 if not found then raise exception 'friend_request_not_found'; end if;
end $$;
create function public.loc_friend_remove(friendship_id bigint) returns void language plpgsql security definer set search_path='' as $$
begin
 delete from public.loc_friendships where id=friendship_id and auth.uid() in (requester_id,addressee_id);
end $$;

create function public.loc_block_user(target uuid) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null then raise exception 'authentication_required'; end if;
 if target is null or target=actor then raise exception 'invalid_block'; end if;
 insert into public.loc_user_blocks(blocker_id,blocked_id) values(actor,target) on conflict do nothing;
 delete from public.loc_friendships where (requester_id=actor and addressee_id=target) or (requester_id=target and addressee_id=actor);
end $$;
create function public.loc_unblock_user(target uuid) returns void language plpgsql security definer set search_path='' as $$
begin delete from public.loc_user_blocks where blocker_id=auth.uid() and blocked_id=target; end $$;
create function public.loc_report_user(target uuid,report_category text,report_details text default '') returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); report_id bigint;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 if target is null or target=actor or report_category not in ('harassment','spam','impersonation','other') or char_length(coalesce(report_details,''))>500 then raise exception 'invalid_report'; end if;
 insert into public.loc_user_reports(reporter_id,reported_id,category,details) values(actor,target,report_category,coalesce(report_details,'')) returning id into report_id;
 return report_id;
end $$;

create function public.loc_purchase(sku_key text,item_count integer,request_id uuid) returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); product public.loc_catalog; spent bigint; old_req public.loc_purchase_requests;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 if request_id is null or item_count is null or item_count not between 1 and 99 then raise exception 'invalid_purchase'; end if;
 perform 1 from public.loc_wallets where player_id=actor for update;
 select * into old_req from public.loc_purchase_requests where player_id=actor and request_key=request_id;
 if found then if old_req.sku<>sku_key or old_req.quantity<>item_count then raise exception 'idempotency_conflict'; end if; return (select balance from public.loc_wallets where player_id=actor); end if;
 select * into product from public.loc_catalog where sku=sku_key and published for share;
 if not found then raise exception 'catalog_item_not_found'; end if;
 spent:=product.price*item_count;
 if (select balance from public.loc_wallets where player_id=actor)<spent then raise exception 'insufficient_balance'; end if;
 insert into public.loc_purchase_requests(player_id,request_key,sku,quantity,price_each) values(actor,request_id,sku_key,item_count,product.price);
 insert into public.loc_inventory(player_id,sku,quantity) values(actor,sku_key,item_count) on conflict(player_id,sku) do update set quantity=public.loc_inventory.quantity+excluded.quantity;
 if spent>0 then
  update public.loc_wallets set balance=balance-spent,updated_at=now() where player_id=actor returning balance into spent;
  insert into public.loc_ledger(player_id,amount,kind) values(actor,-product.price*item_count,'shop_purchase');
 end if;
 return (select balance from public.loc_wallets where player_id=actor);
end $$;

create function public.loc_gift_item(target uuid,sku_key text,item_count integer,note text,request_id uuid) returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); already public.loc_gifts; gift_id bigint;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 if target is null or target=actor or item_count not between 1 and 99 or request_id is null or char_length(coalesce(note,''))>140 then raise exception 'invalid_item_gift'; end if;
 if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=target) or (blocker_id=target and blocked_id=actor)) then raise exception 'recipient_blocked'; end if;
 perform 1 from public.loc_inventory where player_id in(actor,target) and sku=sku_key order by player_id for update;
 select * into already from public.loc_gifts where sender_id=actor and request_key=request_id;
 if found then if already.recipient_id<>target or already.sku<>sku_key or already.quantity<>item_count then raise exception 'idempotency_conflict'; end if; return already.id; end if;
 if coalesce((select quantity from public.loc_inventory where player_id=actor and sku=sku_key),0)<item_count then raise exception 'item_not_owned'; end if;
 update public.loc_inventory set quantity=quantity-item_count where player_id=actor and sku=sku_key;
 insert into public.loc_inventory(player_id,sku,quantity) values(target,sku_key,item_count) on conflict(player_id,sku) do update set quantity=public.loc_inventory.quantity+excluded.quantity;
 insert into public.loc_gifts(sender_id,recipient_id,sku,quantity,greeting,request_key) values(actor,target,sku_key,item_count,coalesce(note,''),request_id) returning id into gift_id;
 insert into public.loc_inbox(recipient_id,sender_id,kind,payload) values(target,actor,'item',jsonb_build_object('giftId',gift_id,'sku',sku_key,'quantity',item_count,'greeting',coalesce(note,'')));
 return gift_id;
end $$;

create function public.loc_set_space(enabled boolean,friend_visits boolean,new_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if new_name is null or char_length(trim(new_name)) not between 1 and 40 then raise exception 'invalid_profile'; end if;
 update public.loc_profiles set public_space_enabled=enabled,allow_friend_visits=friend_visits,display_name=trim(new_name) where id=auth.uid();
end $$;
create function public.loc_mark_inbox_read(inbox_id bigint) returns void language plpgsql security definer set search_path='' as $$
begin update public.loc_inbox set read_at=now() where id=inbox_id and recipient_id=auth.uid(); end $$;

create function public.loc_admin_write(content_kind text,content_slug text,content jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); next_version integer;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 if content_kind not in ('map_skin','hotspot','background','npc','fortune','greeting','fish','item','event','reward') or content_slug is null or char_length(content_slug) not between 1 and 100 or jsonb_typeof(content)<>'object' then raise exception 'invalid_admin_content'; end if;
 if content_kind='item' and (not content ? 'price' or jsonb_typeof(content->'price')<>'number' or (content->>'price')::numeric<0) then raise exception 'invalid_item_price'; end if;
 select coalesce(max(version),0)+1 into next_version from public.loc_admin_content where content_type=content_kind and content_key=content_slug;
 insert into public.loc_admin_content(content_type,content_key,version,status,payload,created_by) values(content_kind,content_slug,next_version,'draft',content,actor);
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'draft.save',content_kind,content_slug,next_version);
 return next_version;
end $$;
create function public.loc_admin_publish(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); candidate public.loc_admin_content;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 select * into candidate from public.loc_admin_content where content_type=content_kind and content_key=content_slug and version=target_version for update;
 if not found or candidate.status not in ('draft','rolled_back') then raise exception 'draft_not_found'; end if;
 if candidate.content_type='item' and ((candidate.payload->>'price') is null or (candidate.payload->>'price')::numeric<0) then raise exception 'invalid_item_price'; end if;
 update public.loc_admin_content set status='rolled_back' where content_type=content_kind and content_key=content_slug and status='published';
 update public.loc_admin_content set status='published' where id=candidate.id;
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'publish',content_kind,content_slug,target_version);
end $$;
create function public.loc_admin_rollback(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if;
 perform public.loc_admin_publish(content_kind,content_slug,target_version);
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(auth.uid(),'rollback',content_kind,content_slug,target_version);
end $$;
create function public.loc_admin_reports() returns setof public.loc_user_reports language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_user_reports order by created_at desc limit 200; end $$;
create function public.loc_admin_report_update(report_id bigint,new_status text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if;
 if new_status not in ('reviewing','resolved','dismissed') then raise exception 'invalid_report_status'; end if;
 update public.loc_user_reports set status=new_status where id=report_id;
 insert into public.loc_admin_audit(actor_id,action,details) values(auth.uid(),'report.update',jsonb_build_object('reportId',report_id,'status',new_status));
end $$;

revoke all on function public.loc_friend_request(uuid),public.loc_friend_accept(bigint),public.loc_friend_remove(bigint),
 public.loc_block_user(uuid),public.loc_unblock_user(uuid),public.loc_report_user(uuid,text,text),public.loc_purchase(text,integer,uuid),
 public.loc_gift_item(uuid,text,integer,text,uuid),public.loc_set_space(boolean,boolean,text),public.loc_mark_inbox_read(bigint),
 public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text) from public,anon;
grant execute on function public.loc_friend_request(uuid),public.loc_friend_accept(bigint),public.loc_friend_remove(bigint),
 public.loc_block_user(uuid),public.loc_unblock_user(uuid),public.loc_report_user(uuid,text,text),public.loc_purchase(text,integer,uuid),
 public.loc_gift_item(uuid,text,integer,text,uuid),public.loc_set_space(boolean,boolean,text),public.loc_mark_inbox_read(bigint) to authenticated;
grant execute on function public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text) to authenticated;
alter table public.loc_ledger drop constraint loc_ledger_kind_check;
alter table public.loc_ledger add constraint loc_ledger_kind_check
  check (kind in ('welcome','daily_envelope','transfer','activity_reward','shop_purchase'));
alter table public.loc_ledger drop constraint loc_ledger_reference_check;
alter table public.loc_ledger add constraint loc_ledger_reference_check check (
  (kind='transfer' and transfer_id is not null and activity_reward_id is null)
  or (kind='activity_reward' and transfer_id is null and activity_reward_id is not null)
  or (kind in ('welcome','daily_envelope','shop_purchase') and transfer_id is null and activity_reward_id is null)
);
create policy loc_admin_read_admin_content on public.loc_admin_content for select to authenticated using (public.loc_is_admin());
create function public.loc_admin_audit_list() returns setof public.loc_admin_audit language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_admin_audit order by created_at desc limit 200; end $$;
revoke all on function public.loc_admin_audit_list() from public,anon;
grant execute on function public.loc_admin_audit_list() to authenticated;
-- Public lookup IDs are distinct from Supabase auth UUIDs.
alter table public.loc_profiles add column if not exists public_id text not null default ('LOC-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));
create unique index if not exists loc_profiles_public_id on public.loc_profiles(public_id);
update public.loc_profiles p set display_name=coalesce(nullif(trim(u.raw_user_meta_data->>'display_name'),''),p.display_name)
from auth.users u where u.id=p.id and p.display_name='Khách du xuân';

create function public.loc_profile_lookup(target_public_id text)
returns table(public_id text,display_name text,public_space_enabled boolean,allow_friend_visits boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 return query select p.public_id,p.display_name,p.public_space_enabled,p.allow_friend_visits from public.loc_profiles p
 where upper(p.public_id)=upper(trim(target_public_id));
end $$;
revoke all on function public.loc_profile_lookup(text) from public,anon;
grant execute on function public.loc_profile_lookup(text) to authenticated;

create function public.loc_friend_list()
returns table(friendship_id bigint,public_id text,display_name text,status text,incoming boolean,allow_friend_visits boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 return query select f.id,p.public_id,p.display_name,f.status,(f.addressee_id=auth.uid()),p.allow_friend_visits
 from public.loc_friendships f join public.loc_profiles p on p.id=case when f.requester_id=auth.uid() then f.addressee_id else f.requester_id end
 where auth.uid() in(f.requester_id,f.addressee_id) order by f.created_at desc;
end $$;
create function public.loc_friend_request(target_public_id text) returns bigint language plpgsql security definer set search_path='' as $$
declare target uuid; actor uuid:=auth.uid(); result_id bigint;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id));
 if target is null or target=actor then raise exception 'invalid_friend'; end if;
 if exists(select 1 from public.loc_user_blocks where (blocker_id=actor and blocked_id=target) or (blocker_id=target and blocked_id=actor)) then raise exception 'user_blocked'; end if;
 if exists(select 1 from public.loc_friendships where requester_id=target and addressee_id=actor and status='pending') then
  update public.loc_friendships set status='accepted',accepted_at=now() where requester_id=target and addressee_id=actor returning id into result_id; return result_id;
 end if;
 insert into public.loc_friendships(requester_id,addressee_id) values(actor,target)
 on conflict(requester_id,addressee_id) do update set status=public.loc_friendships.status returning id into result_id;
 return result_id;
end $$;
create function public.loc_send_gift_public(target_public_id text,coins integer,idempotency_key uuid,note text default '') returns public.loc_transfers language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id)); if target is null then raise exception 'wallet_unavailable'; end if; return public.loc_send_gift(target,coins,idempotency_key,note); end $$;
create function public.loc_gift_item_public(target_public_id text,sku_key text,item_count integer,note text,request_id uuid) returns bigint language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id)); if target is null then raise exception 'profile_not_found'; end if; return public.loc_gift_item(target,sku_key,item_count,note,request_id); end $$;
create function public.loc_block_user_public(target_public_id text) returns void language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id)); if target is null then raise exception 'profile_not_found'; end if; perform public.loc_block_user(target); end $$;
create function public.loc_report_user_public(target_public_id text,report_category text,report_details text default '') returns bigint language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id)); if target is null then raise exception 'profile_not_found'; end if; return public.loc_report_user(target,report_category,report_details); end $$;
create function public.loc_set_space_public(enabled boolean,friend_visits boolean,new_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if new_name is null or char_length(trim(new_name)) not between 1 and 40 then raise exception 'invalid_profile'; end if;
 update public.loc_profiles set public_space_enabled=enabled,allow_friend_visits=friend_visits,display_name=trim(new_name) where id=auth.uid();
end $$;
create function public.loc_view_space(target_public_id text)
returns table(public_id text,display_name text,inventory jsonb)
language plpgsql stable security definer set search_path='' as $$
declare target uuid;
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 select id into target from public.loc_profiles where upper(public_id)=upper(trim(target_public_id)) and public_space_enabled;
 if target is null then raise exception 'space_unavailable'; end if;
 if target<>auth.uid() and (not exists(select 1 from public.loc_profiles where id=target and allow_friend_visits)
   or not exists(select 1 from public.loc_friendships where status='accepted' and ((requester_id=auth.uid() and addressee_id=target) or (addressee_id=auth.uid() and requester_id=target)))) then raise exception 'space_private'; end if;
 return query select p.public_id,p.display_name,coalesce((select jsonb_agg(jsonb_build_object('sku',i.sku,'quantity',i.quantity,'name',c.name,'category',c.category,'asset',c.asset)) from public.loc_inventory i join public.loc_catalog c using(sku) where i.player_id=target and i.quantity>0),'[]'::jsonb) from public.loc_profiles p where p.id=target;
end $$;

create or replace function public.loc_admin_publish(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); candidate public.loc_admin_content;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 select * into candidate from public.loc_admin_content where content_type=content_kind and content_key=content_slug and version=target_version for update;
 if not found or candidate.status not in ('draft','rolled_back') then raise exception 'draft_not_found'; end if;
 if candidate.content_type='item' and ((candidate.payload->>'price') is null or (candidate.payload->>'price')::numeric<0 or coalesce(candidate.payload->>'category','') not in ('outfit','decoration','pet_food','fish_tank','fish','collectible')) then raise exception 'invalid_item_price'; end if;
 update public.loc_admin_content set status='rolled_back' where content_type=content_kind and content_key=content_slug and status='published';
 update public.loc_admin_content set status='published' where id=candidate.id;
 if candidate.content_type='item' then
  insert into public.loc_catalog(sku,category,name,description,asset,price,published) values(candidate.content_key,candidate.payload->>'category',candidate.payload->>'name',coalesce(candidate.payload->>'description',''),coalesce(candidate.payload->>'asset',''),(candidate.payload->>'price')::integer,true)
  on conflict(sku) do update set category=excluded.category,name=excluded.name,description=excluded.description,asset=excluded.asset,price=excluded.price,published=true,updated_at=now();
 end if;
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'publish',content_kind,content_slug,target_version);
end $$;

revoke all on function public.loc_profile_lookup(uuid),public.loc_friend_request(uuid),public.loc_send_gift_public(text,integer,uuid,text),public.loc_gift_item_public(text,text,integer,text,uuid),public.loc_block_user_public(text),public.loc_report_user_public(text,text,text),public.loc_set_space_public(boolean,boolean,text),public.loc_view_space(text),public.loc_friend_list() from public,anon;
grant execute on function public.loc_profile_lookup(text),public.loc_friend_request(text),public.loc_send_gift_public(text,integer,uuid,text),public.loc_gift_item_public(text,text,integer,text,uuid),public.loc_block_user_public(text),public.loc_report_user_public(text,text,text),public.loc_set_space_public(boolean,boolean,text),public.loc_view_space(text),public.loc_friend_list() to authenticated;
