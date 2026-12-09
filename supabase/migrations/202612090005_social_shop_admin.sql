-- Wave 1 admin content/versioning and small additions to the existing 003 social/shop schema.
-- Friend, report, inbox, inventory, and shop tables/RPCs already live in 202612090003_account_progress_inventory.sql.

alter table public.loc_social_reports add column status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed'));
create table public.loc_admins(user_id uuid primary key references public.loc_profiles(id) on delete cascade,granted_at timestamptz not null default now());
create table public.loc_admin_content (
 id bigint generated always as identity primary key,
 content_type text not null check(content_type in ('map_skin','hotspot','background','npc','fortune','greeting','fish','item','event','reward')),
 content_key text not null check(char_length(content_key) between 1 and 100),
 version integer not null check(version>0),
 status text not null check(status in ('draft','published','rolled_back')),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 created_by uuid not null references public.loc_admins(user_id), created_at timestamptz not null default now(),
 unique(content_type,content_key,version)
);
create unique index loc_admin_single_published on public.loc_admin_content(content_type,content_key) where status='published';
create table public.loc_admin_audit (
 id bigint generated always as identity primary key,
 actor_id uuid not null references public.loc_admins(user_id), action text not null,
 content_type text, content_key text, version integer, details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.loc_admins enable row level security;
alter table public.loc_admin_content enable row level security;
alter table public.loc_admin_audit enable row level security;
revoke all on public.loc_admins,public.loc_admin_content,public.loc_admin_audit from anon,authenticated;
grant select on public.loc_admins to authenticated;
grant select on public.loc_admin_content to anon,authenticated;
create policy loc_admin_self on public.loc_admins for select to authenticated using(user_id=(select auth.uid()));
create policy loc_content_published on public.loc_admin_content for select to anon,authenticated using(status='published');

create function public.loc_is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.loc_admins where user_id=auth.uid()); $$;
revoke all on function public.loc_is_admin() from public,anon;
grant execute on function public.loc_is_admin() to authenticated;
create policy loc_admin_content_read_all on public.loc_admin_content for select to authenticated using(public.loc_is_admin());

create or replace function public.loc_unblock_player(player_code text) returns boolean language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid;
begin
 if actor is null then raise exception 'authentication_required'; end if;
 select id into target from public.loc_profiles where public_id=player_code;
 if target is null then raise exception 'recipient_not_found'; end if;
 delete from public.loc_user_blocks where blocker_id=actor and blocked_id=target;
 return true;
end $$;

-- Friend request notifications share the existing outbox/read-receipt contract.
create function public.loc_enqueue_friend_events() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  insert into public.loc_notification_outbox(recipient_id,event_type,payload) values(new.recipient_id,'friend.request.received',jsonb_build_object('playerId',(select public_id from public.loc_profiles where id=new.requester_id)));
 elsif old.accepted_at is null and new.accepted_at is not null then
  insert into public.loc_notification_outbox(recipient_id,event_type,payload) values(new.requester_id,'friend.request.accepted',jsonb_build_object('playerId',(select public_id from public.loc_profiles where id=new.recipient_id)));
 end if;
 return new;
end $$;
create trigger loc_friend_request_outbox after insert or update on public.loc_friend_requests for each row execute function public.loc_enqueue_friend_events();

create or replace function public.loc_enqueue_item_gift()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.loc_notification_outbox(recipient_id,event_type,payload)
  values(new.recipient_id,'inventory.gift.received',jsonb_build_object('giftId',new.id,'itemId',new.item_id,'quantity',new.quantity,'message',new.message));
  return new;
end;
$$;

create or replace function public.loc_enqueue_transfer_events()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.sender_id is not null and new.recipient_id is not null then
    insert into public.loc_audit_events(actor_id,event_type,reference_id)
    values(new.sender_id,'wallet.transfer',new.id::text);
    insert into public.loc_notification_outbox(recipient_id,event_type,payload)
    values(new.recipient_id,'wallet.transfer.received',jsonb_build_object('transferId',new.id,'message',new.greeting));
  end if;
  return new;
end;
$$;

create function public.loc_admin_write(content_kind text,content_slug text,content jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); next_version integer;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 if content_kind not in('map_skin','hotspot','background','npc','fortune','greeting','fish','item','event','reward') or content_slug is null or char_length(content_slug) not between 1 and 100 or jsonb_typeof(content)<>'object' then raise exception 'invalid_admin_content'; end if;
 if content_kind='item' and (coalesce(content->>'name','')='' or jsonb_typeof(content->'price')<>'number' or (content->>'price')::numeric<0 or trunc((content->>'price')::numeric)<>(content->>'price')::numeric or coalesce(content->>'category','') not in('outfit','decoration','pet_food','fish_tank','fish','collectible')) then raise exception 'invalid_item'; end if;
 select coalesce(max(version),0)+1 into next_version from public.loc_admin_content where content_type=content_kind and content_key=content_slug;
 insert into public.loc_admin_content(content_type,content_key,version,status,payload,created_by) values(content_kind,content_slug,next_version,'draft',content,actor);
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'draft.save',content_kind,content_slug,next_version); return next_version;
end $$;
create function public.loc_admin_publish(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); candidate public.loc_admin_content; starts_at timestamptz; ends_at timestamptz;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 select * into candidate from public.loc_admin_content where content_type=content_kind and content_key=content_slug and version=target_version for update;
 if not found or candidate.status not in('draft','rolled_back') then raise exception 'draft_not_found'; end if;
 if candidate.content_type='item' and (coalesce(candidate.payload->>'name','')='' or jsonb_typeof(candidate.payload->'price')<>'number' or (candidate.payload->>'price')::numeric<0 or trunc((candidate.payload->>'price')::numeric)<>(candidate.payload->>'price')::numeric or coalesce(candidate.payload->>'category','') not in('outfit','decoration','pet_food','fish_tank','fish','collectible')) then raise exception 'invalid_item'; end if;
 if candidate.content_type='map_skin' and (jsonb_typeof(candidate.payload->'hotspots')<>'array' or coalesce(candidate.payload->>'background','')='') then raise exception 'invalid_map_skin'; end if;
 if candidate.content_type='hotspot' and (jsonb_typeof(candidate.payload->'x')<>'number' or jsonb_typeof(candidate.payload->'y')<>'number' or jsonb_typeof(candidate.payload->'w')<>'number' or jsonb_typeof(candidate.payload->'h')<>'number' or (candidate.payload->>'x')::numeric<0 or (candidate.payload->>'y')::numeric<0 or (candidate.payload->>'w')::numeric<=0 or (candidate.payload->>'h')::numeric<=0 or (candidate.payload->>'x')::numeric+(candidate.payload->>'w')::numeric>1 or (candidate.payload->>'y')::numeric+(candidate.payload->>'h')::numeric>1) then raise exception 'invalid_hotspot'; end if;
 if candidate.content_type='background' and coalesce(candidate.payload->>'asset','')='' then raise exception 'invalid_background'; end if;
 if candidate.content_type='npc' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'greeting','')='') then raise exception 'invalid_npc'; end if;
 if candidate.content_type='fortune' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'verse','')='' or coalesce(candidate.payload->>'action','')='') then raise exception 'invalid_fortune'; end if;
 if candidate.content_type='greeting' and coalesce(candidate.payload->>'text','')='' then raise exception 'invalid_greeting'; end if;
 if candidate.content_type='fish' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'blessing','')='') then raise exception 'invalid_fish'; end if;
 if candidate.content_type='event' then begin starts_at:=(candidate.payload->>'start')::timestamptz; ends_at:=(candidate.payload->>'end')::timestamptz; exception when others then raise exception 'invalid_event_time'; end; if starts_at>=ends_at or coalesce(candidate.payload->>'banner','')='' or jsonb_typeof(candidate.payload->'activities')<>'array' or not exists(select 1 from pg_catalog.pg_timezone_names where name=candidate.payload->>'timezone') then raise exception 'invalid_event'; end if; end if;
 if candidate.content_type='reward' and (jsonb_typeof(candidate.payload->'cap')<>'number' or (candidate.payload->>'cap')::integer<0 or (candidate.payload->>'cap')::integer>1000) then raise exception 'invalid_reward'; end if;
 update public.loc_admin_content set status='rolled_back' where content_type=content_kind and content_key=content_slug and status='published';
 update public.loc_admin_content set status='published' where id=candidate.id;
 if candidate.content_type='item' then insert into public.loc_item_catalog(item_id,display_name,price,tradeable,enabled,category,description,asset) values(candidate.content_key,candidate.payload->>'name',(candidate.payload->>'price')::integer,coalesce((candidate.payload->>'tradeable')::boolean,true),true,candidate.payload->>'category',coalesce(candidate.payload->>'description',''),coalesce(candidate.payload->>'asset','/assets/items-atlas.webp')) on conflict(item_id) do update set display_name=excluded.display_name,price=excluded.price,tradeable=excluded.tradeable,enabled=true,category=excluded.category,description=excluded.description,asset=excluded.asset;
 end if;
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'publish',content_kind,content_slug,target_version);
end $$;
create function public.loc_admin_rollback(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; perform public.loc_admin_publish(content_kind,content_slug,target_version); insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(auth.uid(),'rollback',content_kind,content_slug,target_version); end $$;
create function public.loc_admin_reports() returns setof public.loc_social_reports language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_social_reports order by created_at desc limit 200; end $$;
create function public.loc_admin_report_update(report_id bigint,new_status text) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; if new_status not in('reviewing','resolved','dismissed') then raise exception 'invalid_report_status'; end if; update public.loc_social_reports set status=new_status where id=report_id; insert into public.loc_admin_audit(actor_id,action,details) values(auth.uid(),'report.update',jsonb_build_object('reportId',report_id,'status',new_status)); end $$;
create function public.loc_admin_audit_list() returns setof public.loc_admin_audit language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_admin_audit order by created_at desc limit 200; end $$;

-- The existing public profile RPC returns consent-filtered progress. Extend it with verified inventory contents.
drop function public.loc_public_profile(text);
create function public.loc_public_profile(player_code text)
returns table(public_id text,display_name text,avatar_id text,progress jsonb,inventory jsonb)
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); profile public.loc_profiles; safe_progress jsonb;
begin
 select * into profile from public.loc_profiles p where p.public_id=player_code;
 if not found then raise exception 'recipient_not_found'; end if;
 if actor is distinct from profile.id and not profile.public_space_enabled and (actor is null or not profile.allow_friend_visits or not exists(select 1 from public.loc_friendships f where f.player_low=least(actor,profile.id) and f.player_high=greatest(actor,profile.id))) then raise exception 'profile_private'; end if;
 if actor is not null and exists(select 1 from public.loc_user_blocks b where (b.blocker_id=actor and b.blocked_id=profile.id) or (b.blocker_id=profile.id and b.blocked_id=actor)) then raise exception 'profile_private'; end if;
 select jsonb_build_object('visited',coalesce(p.data->'visited','[]'::jsonb),'letters',coalesce(p.data->'letters','[]'::jsonb),'fortunes',coalesce(p.data->'fortunes','[]'::jsonb),'fish',coalesce(p.data->'fish','{}'::jsonb),'treasures',coalesce(p.data->'treasures','[]'::jsonb),'wishes',coalesce(p.data->'wishes','[]'::jsonb),'petName',coalesce(p.data->'petName','"Bé Mùi"'::jsonb),'petCare',coalesce(p.data->'petCare','0'::jsonb)) into safe_progress from public.loc_progress p where p.player_id=profile.id;
 return query select profile.public_id,profile.display_name,profile.avatar_id,coalesce(safe_progress,'{}'::jsonb),coalesce((select jsonb_agg(jsonb_build_object('item_id',i.item_id,'name',c.display_name,'category',c.category,'asset',c.asset,'quantity',i.quantity)) from public.loc_inventory i join public.loc_item_catalog c using(item_id) where i.player_id=profile.id and i.quantity>0),'[]'::jsonb);
end $$;

revoke all on function public.loc_unblock_player(text),public.loc_is_admin(),public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text),public.loc_admin_audit_list() from public,anon;
grant execute on function public.loc_unblock_player(text) to authenticated;
grant execute on function public.loc_is_admin() to authenticated;
grant execute on function public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text),public.loc_admin_audit_list() to authenticated;
grant execute on function public.loc_public_profile(text) to anon,authenticated;
