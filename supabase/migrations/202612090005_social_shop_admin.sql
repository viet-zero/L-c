-- Wave 1 social mailbox, privacy settings, reports, and server controlled admin content.
-- Extends the existing 202612090003 account/friend/shop schema without duplicating it.

alter table public.loc_profiles
  add column if not exists public_space_enabled boolean not null default false,
  add column if not exists allow_friend_visits boolean not null default false;
alter table public.loc_item_catalog
  add column if not exists category text not null default 'collectible' check(category in ('outfit','decoration','pet_food','fish_tank','fish','collectible')),
  add column if not exists description text not null default '' check(char_length(description)<=300),
  add column if not exists asset text not null default '';
alter table public.loc_item_gifts add column if not exists greeting text not null default '' check(char_length(greeting)<=140);

create table public.loc_inbox (
 id bigint generated always as identity primary key,
 recipient_id uuid not null references public.loc_profiles(id) on delete cascade,
 sender_id uuid references public.loc_profiles(id) on delete set null,
 kind text not null check(kind in ('xu','item','friend','system')),
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create index loc_inbox_recipient on public.loc_inbox(recipient_id,created_at desc);
create table public.loc_user_reports (
 id bigint generated always as identity primary key,
 reporter_id uuid not null references public.loc_profiles(id) on delete cascade,
 reported_id uuid not null references public.loc_profiles(id) on delete cascade,
 category text not null check(category in ('harassment','spam','impersonation','other')),
 details text not null default '' check(char_length(details)<=500),
 status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
 created_at timestamptz not null default now(), check(reporter_id<>reported_id)
);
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

alter table public.loc_inbox enable row level security;
alter table public.loc_user_reports enable row level security;
alter table public.loc_admins enable row level security;
alter table public.loc_admin_content enable row level security;
alter table public.loc_admin_audit enable row level security;
revoke all on public.loc_inbox,public.loc_user_reports,public.loc_admins,public.loc_admin_content,public.loc_admin_audit from anon,authenticated;
grant select on public.loc_inbox,public.loc_user_reports to authenticated;
grant select on public.loc_admins to authenticated;
grant select on public.loc_admin_content to anon,authenticated;
create policy loc_inbox_owner on public.loc_inbox for select to authenticated using(recipient_id=(select auth.uid()));
create policy loc_report_owner on public.loc_user_reports for select to authenticated using(reporter_id=(select auth.uid()));
create policy loc_admin_owner on public.loc_admins for select to authenticated using(user_id=(select auth.uid()));
create policy loc_admin_published on public.loc_admin_content for select to anon,authenticated using(status='published');

create function public.loc_is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.loc_admins where user_id=auth.uid()); $$;
revoke all on function public.loc_is_admin() from public,anon;
grant execute on function public.loc_is_admin() to authenticated;
create policy loc_admin_content_read_all on public.loc_admin_content for select to authenticated using(public.loc_is_admin());

create function public.loc_inbox_transfer() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.loc_inbox(recipient_id,sender_id,kind,payload) values(new.recipient_id,new.sender_id,'xu',jsonb_build_object('amount',new.amount,'greeting',new.greeting,'transferId',new.id)); return new; end $$;
create trigger loc_transfer_inbox after insert on public.loc_transfers for each row execute function public.loc_inbox_transfer();
create function public.loc_inbox_item_gift() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.loc_inbox(recipient_id,sender_id,kind,payload) values(new.recipient_id,new.sender_id,'item',jsonb_build_object('giftId',new.id,'itemId',new.item_id,'quantity',new.quantity,'greeting',new.greeting)); return new; end $$;
create trigger loc_item_gift_inbox after insert on public.loc_item_gifts for each row execute function public.loc_inbox_item_gift();
create function public.loc_inbox_friend_request() returns trigger language plpgsql security definer set search_path='' as $$
declare recipient uuid;
begin
 if tg_op='INSERT' then recipient:=new.recipient_id; insert into public.loc_inbox(recipient_id,sender_id,kind,payload) values(recipient,new.requester_id,'friend',jsonb_build_object('event','request'));
 elsif old.accepted_at is null and new.accepted_at is not null then recipient:=new.requester_id; insert into public.loc_inbox(recipient_id,sender_id,kind,payload) values(recipient,new.recipient_id,'friend',jsonb_build_object('event','accepted'));
 end if; return new;
end $$;
create trigger loc_friend_request_inbox after insert or update on public.loc_friend_requests for each row execute function public.loc_inbox_friend_request();

create function public.loc_block_player(player_code text) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid;
begin if actor is null then raise exception 'authentication_required'; end if; select id into target from public.loc_profiles where public_id=player_code; if target is null or target=actor then raise exception 'invalid_block'; end if;
 insert into public.loc_user_blocks(blocker_id,blocked_id) values(actor,target) on conflict do nothing;
 delete from public.loc_friendships where player_low=least(actor,target) and player_high=greatest(actor,target);
 delete from public.loc_friend_requests where (requester_id=actor and recipient_id=target) or (requester_id=target and recipient_id=actor);
end $$;
create function public.loc_unblock_player(player_code text) returns void language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where public_id=player_code; if target is null then raise exception 'recipient_not_found'; end if; delete from public.loc_user_blocks where blocker_id=auth.uid() and blocked_id=target; end $$;
create function public.loc_report_player(player_code text,report_category text,report_details text default '') returns bigint language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid; report_id bigint;
begin if actor is null then raise exception 'authentication_required'; end if; select id into target from public.loc_profiles where public_id=player_code;
 if target is null or target=actor or report_category not in('harassment','spam','impersonation','other') or char_length(coalesce(report_details,''))>500 then raise exception 'invalid_report'; end if;
 insert into public.loc_user_reports(reporter_id,reported_id,category,details) values(actor,target,report_category,coalesce(report_details,'')) returning id into report_id; return report_id;
end $$;
create function public.loc_remove_friend(player_code text) returns void language plpgsql security definer set search_path='' as $$
declare target uuid;
begin select id into target from public.loc_profiles where public_id=player_code; if target is null then raise exception 'recipient_not_found'; end if; delete from public.loc_friendships where player_low=least(auth.uid(),target) and player_high=greatest(auth.uid(),target); delete from public.loc_friend_requests where (requester_id=auth.uid() and recipient_id=target) or (requester_id=target and recipient_id=auth.uid()); end $$;
create function public.loc_set_space(is_public boolean,friend_visits boolean) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null then raise exception 'authentication_required'; end if; update public.loc_profiles set public_space_enabled=is_public,allow_friend_visits=friend_visits where id=auth.uid(); end $$;
create function public.loc_set_space_settings(is_public boolean,friend_visits boolean,new_display_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if new_display_name is null or char_length(trim(new_display_name)) not between 2 and 32 then raise exception 'invalid_profile'; end if;
 update public.loc_profiles set public_space_enabled=is_public,allow_friend_visits=friend_visits,display_name=trim(new_display_name) where id=auth.uid();
end $$;
create function public.loc_view_space(player_code text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare target uuid; result jsonb;
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 select id into target from public.loc_profiles where public_id=player_code and public_space_enabled;
 if target is null then raise exception 'space_unavailable'; end if;
 if target<>auth.uid() and (not exists(select 1 from public.loc_profiles where id=target and allow_friend_visits) or not exists(select 1 from public.loc_friendships where player_low=least(auth.uid(),target) and player_high=greatest(auth.uid(),target))) then raise exception 'space_private'; end if;
 select jsonb_build_object('publicId',p.public_id,'displayName',p.display_name,'avatarId',p.avatar_id,'progress',coalesce(g.data,'{}'::jsonb),'inventory',coalesce((select jsonb_agg(jsonb_build_object('itemId',i.item_id,'name',c.display_name,'category',c.category,'asset',c.asset,'quantity',i.quantity)) from public.loc_inventory i join public.loc_item_catalog c using(item_id) where i.player_id=target and i.quantity>0),'[]'::jsonb)) into result from public.loc_profiles p left join public.loc_progress g on g.player_id=p.id where p.id=target;
 return result;
end $$;

create function public.loc_gift_item_message(player_code text,item text,item_count integer,idempotency_key uuid,note text default '') returns uuid language plpgsql security definer set search_path='' as $$
declare gift_id uuid;
begin
 if char_length(coalesce(note,''))>140 then raise exception 'invalid_item_gift'; end if;
 gift_id:=public.loc_gift_item(player_code,item,item_count,idempotency_key);
 update public.loc_item_gifts set greeting=coalesce(note,'') where id=gift_id and (greeting='' or greeting=coalesce(note,''));
 if not found then raise exception 'idempotency_conflict'; end if;
 update public.loc_inbox set payload=jsonb_set(payload,'{greeting}',to_jsonb(coalesce(note,'')),true) where (payload->>'giftId')=gift_id::text;
 return gift_id;
end $$;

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
 if candidate.content_type='item' then insert into public.loc_item_catalog(item_id,display_name,price,tradeable,enabled,category,description,asset) values(candidate.content_key,candidate.payload->>'name',(candidate.payload->>'price')::integer,coalesce((candidate.payload->>'tradeable')::boolean,true),true,candidate.payload->>'category',coalesce(candidate.payload->>'description',''),coalesce(candidate.payload->>'asset','')) on conflict(item_id) do update set display_name=excluded.display_name,price=excluded.price,tradeable=excluded.tradeable,enabled=true,category=excluded.category,description=excluded.description,asset=excluded.asset;
 end if;
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'publish',content_kind,content_slug,target_version);
end $$;
create function public.loc_admin_rollback(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; perform public.loc_admin_publish(content_kind,content_slug,target_version); insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(auth.uid(),'rollback',content_kind,content_slug,target_version); end $$;
create function public.loc_admin_reports() returns setof public.loc_user_reports language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_user_reports order by created_at desc limit 200; end $$;
create function public.loc_admin_report_update(report_id bigint,new_status text) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; if new_status not in('reviewing','resolved','dismissed') then raise exception 'invalid_report_status'; end if; update public.loc_user_reports set status=new_status where id=report_id; insert into public.loc_admin_audit(actor_id,action,details) values(auth.uid(),'report.update',jsonb_build_object('reportId',report_id,'status',new_status)); end $$;
create function public.loc_admin_audit_list() returns setof public.loc_admin_audit language plpgsql stable security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.loc_admins where user_id=auth.uid()) then raise exception 'admin_required'; end if; return query select * from public.loc_admin_audit order by created_at desc limit 200; end $$;

revoke all on function public.loc_block_player(text),public.loc_unblock_player(text),public.loc_report_player(text,text,text),public.loc_remove_friend(text),public.loc_set_space(boolean,boolean),public.loc_set_space_settings(boolean,boolean,text),public.loc_view_space(text),public.loc_gift_item_message(text,text,integer,uuid,text),public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text),public.loc_admin_audit_list() from public,anon;
grant execute on function public.loc_block_player(text),public.loc_unblock_player(text),public.loc_report_player(text,text,text),public.loc_remove_friend(text),public.loc_set_space(boolean,boolean),public.loc_set_space_settings(boolean,boolean,text),public.loc_view_space(text),public.loc_gift_item_message(text,text,integer,uuid,text) to authenticated;
grant execute on function public.loc_admin_write(text,text,jsonb),public.loc_admin_publish(text,text,integer),public.loc_admin_rollback(text,text,integer),public.loc_admin_reports(),public.loc_admin_report_update(bigint,text),public.loc_admin_audit_list() to authenticated;
