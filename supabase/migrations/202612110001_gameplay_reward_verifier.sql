-- Server-authoritative skill sessions. Client requests contain actions only;
-- this database derives completion, Xu and collectible items.
alter table public.loc_activity_nonces
  add column game_step integer not null default 0 check (game_step >= 0),
  add column game_completed_at timestamptz,
  add column fish_available_at timestamptz,
  add column game_event_count integer not null default 0 check (game_event_count >= 0);

alter table public.loc_activity_rewards
  add column item_id text references public.loc_item_catalog(item_id);

insert into public.loc_item_catalog(item_id, display_name, price, category, description, tradeable, enabled)
values
  ('reward-banh-chung', 'Bánh chưng khéo tay', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ trò gói bánh.', false, false),
  ('reward-trong-lan', 'Trống lân nhịp xuân', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ trò gõ trống.', false, false),
  ('reward-ca-xuan', 'Cá xuân đầu tiên', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ thử thách câu cá.', false, false),
  ('reward-dai-lua', 'Dải lụa Hội Lim', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ trò nối lời.', false, false),
  ('reward-the-choi', 'Thẻ Chòi Xuân', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ trò ghép thẻ.', false, false),
  ('reward-den-lang', 'Đèn lồng cổng làng', 0, 'Kỷ niệm', 'Vật phẩm không chuyển nhượng từ trò tìm bảo vật.', false, false)
on conflict (item_id) do update set display_name=excluded.display_name,price=0,category=excluded.category,
  description=excluded.description,tradeable=false,enabled=false;

create table public.loc_activity_events (
  nonce uuid not null references public.loc_activity_nonces(nonce) on delete cascade,
  player_id uuid not null references public.loc_profiles(id) on delete cascade,
  event_key uuid not null,
  action text not null check (char_length(action) between 1 and 100),
  accepted boolean not null,
  game_step integer not null,
  completed boolean not null,
  wait_ms integer not null default 0 check (wait_ms between 0 and 10000),
  created_at timestamptz not null default now(),
  primary key (nonce, event_key)
);
alter table public.loc_activity_events enable row level security;
revoke all on public.loc_activity_events from anon, authenticated;

create or replace function public.loc_begin_activity(activity text)
returns table(activity_nonce uuid, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); existing public.loc_activity_nonces;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity not in ('market','lion','fishing','lim','choi','treasure') then raise exception 'activity_not_rewardable'; end if;
  perform public.loc_open_wallet();
  -- Let a player recover a completed session if the finish response was lost.
  select * into existing from public.loc_activity_nonces n
    where n.player_id=actor and n.activity_id=activity and n.game_completed_at is not null
      and n.consumed_at is null and n.game_completed_at > now()-interval '24 hours'
    order by n.game_completed_at desc limit 1;
  if found then return query select existing.nonce,existing.expires_at; return; end if;
  if (select count(*) from public.loc_activity_nonces n where n.player_id=actor and n.issued_at>now()-interval '1 minute') >= 12 then
    raise exception 'activity_rate_limited';
  end if;
  if exists(select 1 from public.loc_activity_rewards r where r.player_id=actor and r.activity_id=activity
      and r.vietnam_date=(now() at time zone 'Asia/Ho_Chi_Minh')::date) then raise exception 'activity_daily_cooldown'; end if;
  return query insert into public.loc_activity_nonces(player_id,activity_id,expires_at)
    values(actor,activity,now()+interval '10 minutes') returning nonce,loc_activity_nonces.expires_at;
end;
$$;

create function public.loc_submit_activity_event(activity text, activity_nonce uuid, event_key uuid, action text)
returns table(accepted boolean, completed boolean, game_step integer, wait_ms integer)
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid(); session public.loc_activity_nonces; prior public.loc_activity_events;
  expected text[]; expected_action text; next_step integer; is_accepted boolean := false;
  did_complete boolean := false; delay_ms integer := 0; item_time timestamptz;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity_nonce is null or event_key is null or action is null or char_length(action)>100 then raise exception 'invalid_activity_event'; end if;
  select * into session from public.loc_activity_nonces n where n.nonce=activity_nonce and n.player_id=actor for update;
  if not found or session.activity_id<>activity then raise exception 'activity_session_invalid'; end if;
  select * into prior from public.loc_activity_events e where e.nonce=activity_nonce and e.event_key=loc_submit_activity_event.event_key;
  if found then
    if prior.action<>action then raise exception 'idempotency_conflict'; end if;
    return query select prior.accepted,prior.completed,prior.game_step,prior.wait_ms; return;
  end if;
  if session.consumed_at is not null or session.game_completed_at is not null or session.expires_at<=now() then raise exception 'activity_session_invalid'; end if;
  if session.game_event_count>=40 then raise exception 'activity_rate_limited'; end if;

  case activity
    when 'market' then expected := array['leaves','rice','filling','fold','tie'];
    when 'lion' then expected := array['Tùng','Cắc','Tùng','Tùng','Cắc'];
    when 'fishing' then expected := array['cast','reel'];
    when 'lim' then expected := array['Mời người ngồi lại','Hẹn người mùa xuân'];
    when 'choi' then expected := array['Bánh chưng','Cây nêu'];
    when 'treasure' then expected := array['Dưới đèn lồng','Cạnh cây nêu'];
    else raise exception 'activity_not_rewardable';
  end case;
  if session.game_step >= cardinality(expected) then raise exception 'activity_session_invalid'; end if;
  expected_action := expected[session.game_step+1];
  if activity='fishing' and session.game_step=1 then
    item_time := session.fish_available_at;
    if action='reel' and item_time is not null and now()<item_time then
      delay_ms := greatest(0,least(10000,ceil(extract(epoch from item_time-now())*1000)::integer));
      update public.loc_activity_nonces set game_event_count=game_event_count+1 where nonce=activity_nonce;
      insert into public.loc_activity_events(nonce,player_id,event_key,action,accepted,game_step,completed,wait_ms)
        values(activity_nonce,actor,event_key,action,false,session.game_step,false,delay_ms);
      return query select false,false,session.game_step,delay_ms; return;
    elsif action='reel' and item_time is not null and now()>item_time+interval '8 seconds' then
      update public.loc_activity_nonces set expires_at=now() where nonce=activity_nonce;
      raise exception 'fishing_window_missed';
    end if;
  end if;
  is_accepted := action=expected_action;
  next_step := session.game_step + case when is_accepted then 1 else 0 end;
  did_complete := is_accepted and next_step=cardinality(expected);
  if did_complete and activity='fishing' and now()-session.issued_at<interval '2 seconds' then is_accepted:=false; next_step:=session.game_step; did_complete:=false; end if;
  if did_complete and activity<>'fishing' and now()-session.issued_at<interval '1 second' then is_accepted:=false; next_step:=session.game_step; did_complete:=false; end if;
  if is_accepted and activity='fishing' and session.game_step=0 then
    item_time := now()+interval '2 seconds'+random()*interval '2 seconds';
    delay_ms := ceil(extract(epoch from item_time-now())*1000)::integer;
  end if;
  update public.loc_activity_nonces n set game_step=next_step,game_event_count=game_event_count+1,
    fish_available_at=case when activity='fishing' and session.game_step=0 and is_accepted then item_time else n.fish_available_at end,
    game_completed_at=case when did_complete then now() else n.game_completed_at end
    where n.nonce=activity_nonce;
  insert into public.loc_activity_events(nonce,player_id,event_key,action,accepted,game_step,completed,wait_ms)
    values(activity_nonce,actor,event_key,action,is_accepted,next_step,did_complete,delay_ms);
  return query select is_accepted,did_complete,next_step,delay_ms;
end;
$$;

drop function public.loc_claim_activity_reward(text, uuid);
create function public.loc_claim_activity_reward(activity text, activity_nonce uuid)
returns table(balance bigint, reward integer, item_id text, replayed boolean)
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid(); session public.loc_activity_nonces; reward_row public.loc_activity_rewards;
  reward_amount integer := 5; daily_total integer; resulting_balance bigint; collectible text;
begin
  if actor is null then raise exception 'authentication_required'; end if;
  if activity is null or activity_nonce is null then raise exception 'invalid_activity_claim'; end if;
  perform public.loc_open_wallet();
  perform 1 from public.loc_wallets where player_id=actor for update;
  select * into session from public.loc_activity_nonces n where n.nonce=activity_nonce and n.player_id=actor for update;
  if not found or session.activity_id<>activity then raise exception 'activity_session_invalid'; end if;
  if session.consumed_at is not null then
    select * into reward_row from public.loc_activity_rewards r where r.nonce=activity_nonce and r.player_id=actor;
    if not found then raise exception 'activity_session_invalid'; end if;
    select w.balance into strict resulting_balance from public.loc_wallets w where w.player_id=actor;
    return query select resulting_balance,reward_row.reward,reward_row.item_id,true; return;
  end if;
  if session.game_completed_at is null or session.game_completed_at>session.expires_at or session.game_completed_at<now()-interval '24 hours' then
    raise exception 'activity_not_completed';
  end if;
  if exists(select 1 from public.loc_activity_rewards r where r.player_id=actor and r.activity_id=activity
      and r.vietnam_date=(now() at time zone 'Asia/Ho_Chi_Minh')::date) then raise exception 'activity_daily_cooldown'; end if;
  select coalesce(sum(r.reward),0) into daily_total from public.loc_activity_rewards r
    where r.player_id=actor and r.vietnam_date=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
  if daily_total+reward_amount>100 then raise exception 'activity_reward_daily_limit'; end if;
  collectible := case activity when 'market' then 'reward-banh-chung' when 'lion' then 'reward-trong-lan'
    when 'fishing' then 'reward-ca-xuan' when 'lim' then 'reward-dai-lua'
    when 'choi' then 'reward-the-choi' when 'treasure' then 'reward-den-lang' else null end;
  if exists(select 1 from public.loc_activity_rewards r where r.player_id=actor and r.activity_id=activity) then collectible:=null; end if;
  update public.loc_activity_nonces set consumed_at=now() where nonce=activity_nonce;
  insert into public.loc_activity_rewards(player_id,nonce,activity_id,reward,item_id)
    values(actor,activity_nonce,activity,reward_amount,collectible) returning * into reward_row;
  update public.loc_wallets w set balance=w.balance+reward_amount,updated_at=now() where w.player_id=actor returning w.balance into resulting_balance;
  insert into public.loc_ledger(player_id,activity_reward_id,amount,kind) values(actor,reward_row.id,reward_amount,'activity_reward');
  if collectible is not null then
    insert into public.loc_inventory(player_id,item_id,quantity) values(actor,collectible,1)
      on conflict on constraint loc_inventory_pkey do update set quantity=greatest(loc_inventory.quantity,1),updated_at=now();
  end if;
  insert into public.loc_audit_events(actor_id,event_type,reference_id) values(actor,'reward.activity',reward_row.id::text);
  return query select resulting_balance,reward_row.reward,reward_row.item_id,false;
end;
$$;

revoke all on function public.loc_begin_activity(text),public.loc_submit_activity_event(text,uuid,uuid,text),public.loc_claim_activity_reward(text,uuid) from public,anon,service_role;
grant execute on function public.loc_begin_activity(text),public.loc_submit_activity_event(text,uuid,uuid,text),public.loc_claim_activity_reward(text,uuid) to authenticated;
