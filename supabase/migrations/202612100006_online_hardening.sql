-- Additive hardening; never edits or resets previously applied migrations.
alter table public.loc_admin_content drop constraint loc_admin_content_created_by_fkey;
alter table public.loc_admin_content add constraint loc_admin_content_created_by_fkey foreign key (created_by) references public.loc_profiles(id);
alter table public.loc_admin_audit drop constraint loc_admin_audit_actor_id_fkey;
alter table public.loc_admin_audit add constraint loc_admin_audit_actor_id_fkey foreign key (actor_id) references public.loc_profiles(id);

create or replace function public.loc_public_profile(player_code text)
returns table(public_id text,display_name text,avatar_id text,progress jsonb,inventory jsonb)
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); profile public.loc_profiles; safe_progress jsonb; is_friend boolean;
begin
 select * into profile from public.loc_profiles p where p.public_id=player_code;
 if not found then raise exception 'recipient_not_found'; end if;
 if actor is distinct from profile.id then
   is_friend := actor is not null and exists(select 1 from public.loc_friendships f where f.player_low=least(actor,profile.id) and f.player_high=greatest(actor,profile.id));
   if (profile.allow_friend_visits and not is_friend) or (not profile.allow_friend_visits and not profile.public_space_enabled) then raise exception 'profile_private'; end if;
 end if;
 if actor is not null and exists(select 1 from public.loc_user_blocks b where (b.blocker_id=actor and b.blocked_id=profile.id) or (b.blocker_id=profile.id and b.blocked_id=actor)) then raise exception 'profile_private'; end if;
 select jsonb_build_object('visited',coalesce(p.data->'visited','[]'::jsonb),'letters',coalesce(p.data->'letters','[]'::jsonb),'fortunes',coalesce(p.data->'fortunes','[]'::jsonb),'fish',coalesce(p.data->'fish','{}'::jsonb),'treasures',coalesce(p.data->'treasures','[]'::jsonb),'wishes',coalesce(p.data->'wishes','[]'::jsonb),'petName',coalesce(p.data->'petName','"Bé Mùi"'::jsonb),'petCare',coalesce(p.data->'petCare','0'::jsonb)) into safe_progress from public.loc_progress p where p.player_id=profile.id;
 safe_progress:=coalesce(safe_progress,'{}'::jsonb);
 if actor is distinct from profile.id then
   safe_progress:=jsonb_set(safe_progress,'{wishes}',coalesce((select jsonb_agg(wish) from jsonb_array_elements(case when jsonb_typeof(safe_progress->'wishes')='array' then safe_progress->'wishes' else '[]'::jsonb end) wish where wish->>'visibility'='public'),'[]'::jsonb));
 end if;
 return query select profile.public_id,profile.display_name,profile.avatar_id,safe_progress,coalesce((select jsonb_agg(jsonb_build_object('item_id',i.item_id,'name',c.display_name,'category',c.category,'asset',c.asset,'quantity',i.quantity)) from public.loc_inventory i join public.loc_item_catalog c using(item_id) where i.player_id=profile.id and i.quantity>0),'[]'::jsonb);
end $$;
revoke all on function public.loc_public_profile(text) from public;
grant execute on function public.loc_public_profile(text) to anon,authenticated;

create or replace function public.loc_admin_write(content_kind text,content_slug text,content jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); next_version integer;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(coalesce(content_kind,'')||':'||coalesce(content_slug,''),0));
 if content_kind not in('map_skin','hotspot','background','npc','fortune','greeting','fish','item','event','reward') or content_slug is null or char_length(content_slug) not between 1 and 100 or jsonb_typeof(content) is distinct from 'object' then raise exception 'invalid_admin_content'; end if;
 if content_kind='item' and (coalesce(content->>'name','')='' or jsonb_typeof(content->'price') is distinct from 'number' or (content->>'price')::numeric<0 or trunc((content->>'price')::numeric)<>(content->>'price')::numeric or coalesce(content->>'category','') not in('outfit','decoration','pet_food','fish_tank','fish','collectible')) then raise exception 'invalid_item'; end if;
 select coalesce(max(version),0)+1 into next_version from public.loc_admin_content where content_type=content_kind and content_key=content_slug;
 insert into public.loc_admin_content(content_type,content_key,version,status,payload,created_by) values(content_kind,content_slug,next_version,'draft',content,actor);
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'draft.save',content_kind,content_slug,next_version); return next_version;
end $$;

create or replace function public.loc_admin_publish(content_kind text,content_slug text,target_version integer) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); candidate public.loc_admin_content; starts_at timestamptz; ends_at timestamptz;
begin
 if actor is null or not exists(select 1 from public.loc_admins where user_id=actor) then raise exception 'admin_required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(coalesce(content_kind,'')||':'||coalesce(content_slug,''),0));
 select * into candidate from public.loc_admin_content where content_type=content_kind and content_key=content_slug and version=target_version for update;
 if not found or candidate.status not in('draft','rolled_back') then raise exception 'draft_not_found'; end if;
 if candidate.content_type='item' and (coalesce(candidate.payload->>'name','')='' or jsonb_typeof(candidate.payload->'price') is distinct from 'number' or (candidate.payload->>'price')::numeric<0 or trunc((candidate.payload->>'price')::numeric)<>(candidate.payload->>'price')::numeric or coalesce(candidate.payload->>'category','') not in('outfit','decoration','pet_food','fish_tank','fish','collectible')) then raise exception 'invalid_item'; end if;
 if candidate.content_type='map_skin' and (jsonb_typeof(candidate.payload->'hotspots') is distinct from 'array' or coalesce(candidate.payload->>'background','')='') then raise exception 'invalid_map_skin'; end if;
 if candidate.content_type='hotspot' and (jsonb_typeof(candidate.payload->'x') is distinct from 'number' or jsonb_typeof(candidate.payload->'y') is distinct from 'number' or jsonb_typeof(candidate.payload->'w') is distinct from 'number' or jsonb_typeof(candidate.payload->'h') is distinct from 'number' or (candidate.payload->>'x')::numeric<0 or (candidate.payload->>'y')::numeric<0 or (candidate.payload->>'w')::numeric<=0 or (candidate.payload->>'h')::numeric<=0 or (candidate.payload->>'x')::numeric+(candidate.payload->>'w')::numeric>1 or (candidate.payload->>'y')::numeric+(candidate.payload->>'h')::numeric>1) then raise exception 'invalid_hotspot'; end if;
 if candidate.content_type='background' and coalesce(candidate.payload->>'asset','')='' then raise exception 'invalid_background'; end if;
 if candidate.content_type='npc' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'greeting','')='') then raise exception 'invalid_npc'; end if;
 if candidate.content_type='fortune' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'verse','')='' or coalesce(candidate.payload->>'action','')='') then raise exception 'invalid_fortune'; end if;
 if candidate.content_type='greeting' and coalesce(candidate.payload->>'text','')='' then raise exception 'invalid_greeting'; end if;
 if candidate.content_type='fish' and (coalesce(candidate.payload->>'name','')='' or coalesce(candidate.payload->>'blessing','')='') then raise exception 'invalid_fish'; end if;
 if candidate.content_type='event' then begin starts_at:=(candidate.payload->>'start')::timestamptz; ends_at:=(candidate.payload->>'end')::timestamptz; exception when others then raise exception 'invalid_event_time'; end; if starts_at is null or ends_at is null or starts_at>=ends_at or coalesce(candidate.payload->>'banner','')='' or jsonb_typeof(candidate.payload->'activities') is distinct from 'array' or not exists(select 1 from pg_catalog.pg_timezone_names where name=candidate.payload->>'timezone') then raise exception 'invalid_event'; end if; end if;
 if candidate.content_type='reward' and (jsonb_typeof(candidate.payload->'cap') is distinct from 'number' or (candidate.payload->>'cap')::integer<0 or (candidate.payload->>'cap')::integer>1000) then raise exception 'invalid_reward'; end if;
 update public.loc_admin_content set status='rolled_back' where content_type=content_kind and content_key=content_slug and status='published';
 update public.loc_admin_content set status='published' where id=candidate.id;
 if candidate.content_type='item' then insert into public.loc_item_catalog(item_id,display_name,price,tradeable,enabled,category,description,asset) values(candidate.content_key,candidate.payload->>'name',(candidate.payload->>'price')::integer,coalesce((candidate.payload->>'tradeable')::boolean,true),true,candidate.payload->>'category',coalesce(candidate.payload->>'description',''),coalesce(candidate.payload->>'asset','/assets/items-atlas.webp')) on conflict(item_id) do update set display_name=excluded.display_name,price=excluded.price,tradeable=excluded.tradeable,enabled=true,category=excluded.category,description=excluded.description,asset=excluded.asset;
 end if;
 insert into public.loc_admin_audit(actor_id,action,content_type,content_key,version) values(actor,'publish',content_kind,content_slug,target_version);
end $$;

create or replace function public.loc_shop_purchase(item text, item_count integer, idempotency_key uuid)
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
  if total > 0 then insert into public.loc_ledger(player_id,amount,kind,shop_order_id) values(actor,-total,'purchase',order_row.id); end if;
  return query select order_row.id,current_balance;
end;
$$;
