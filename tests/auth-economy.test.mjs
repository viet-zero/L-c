import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("auth economy migrations: private wallets, idempotent transfer, guest import, profile, shop and gifting", { timeout: 30000 }, async () => {
  const db = new PGlite();
  const [a,b,c,g] = [1,2,3,4].map(n=>`20000000-0000-0000-0000-${String(n).padStart(12,"0")}`);
  const [requestKey,guestKey,shopKey,giftKey] = [11,12,13,14].map(n=>`20000000-0000-0000-0000-${String(n).padStart(12,"0")}`);
  const run = (sql,params=[]) => db.query(sql,params);
  const assume = id => db.exec(`reset role; set role authenticated; set request.jwt.claim.sub to '${id}'`);
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  try {
    await db.exec(`create role authenticated; create role anon; create role service_role bypassrls; create schema auth;
      create table auth.users(id uuid primary key,raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql as $$ select current_setting('request.jwt.claim.role',true) $$;
      grant usage on schema auth to authenticated,anon;`);
    const legacy="20000000-0000-0000-0000-000000000099";
    await run("insert into auth.users(id) values($1)",[legacy]);
    for (const path of (await readdir("supabase/migrations")).filter(name=>name.endsWith(".sql")).sort())
      await db.exec(await readFile(`supabase/migrations/${path}`,"utf8"));
    for(const name of ["loc_enqueue_friend_events","loc_enqueue_item_gift","loc_enqueue_reward_events","loc_enqueue_transfer_events"]) {
      const grants=(await run("select has_function_privilege('anon',$1,'execute') as anonymous,has_function_privilege('authenticated',$1,'execute') as client",[name+"()"]) ).rows[0];
      assert.equal(grants.anonymous,false);assert.equal(grants.client,false);
    }
    assert.equal(Number((await run("select count(*) from loc_profiles where id=$1",[legacy])).rows[0].count),0);
    await assume(legacy);
    await run("select loc_open_wallet()"); await run("select loc_open_wallet()");
    assert.equal(Number((await run("select balance from loc_wallets where player_id=$1",[legacy])).rows[0].balance),120);
    assert.equal(Number((await run("select count(*) from loc_ledger where player_id=$1 and kind='welcome'",[legacy])).rows[0].count),1);
    await db.exec("reset role");
    await run("insert into auth.users(id,raw_user_meta_data) values ($1,$4),($2,'{}'),($3,'{}'),($5,'{}')",[a,b,c,JSON.stringify({display_name:"Người A"}),g]);
    const allProfiles=(await run("select id,public_id from loc_profiles")).rows;
    const profileA=allProfiles.find(row=>row.id===a).public_id;
    const profileB=allProfiles.find(row=>row.id===b).public_id;
    await assume(a);
    await assert.rejects(run("select * from loc_consume_ai_budget($1,2,60)",["ab".repeat(32)]),/permission denied/);
    assert.match(profileA,/^\d{8}$/); assert.match(profileB,/^\d{8}$/); assert.notEqual(profileA,profileB);
    for (let lookup=0;lookup<30;lookup++) await run("select * from loc_lookup_player($1)",[profileB]);
    await assert.rejects(run("select * from loc_lookup_player($1)",[profileB]),/rate_limited/);
    const sent = await run("select (loc_send_gift_by_code($1,50,$2,'Chúc xuân')).id",[profileB,requestKey]);
    assert.deepEqual(await run("select (loc_send_gift_by_code($1,50,$2,'Chúc xuân')).id",[profileB,requestKey]),sent);
    await assert.rejects(run("select loc_send_gift_by_code($1,40,$2,'Chúc xuân')",[profileB,requestKey]),/idempotency_conflict/);
    await assert.rejects(run("select loc_send_gift_by_code($1,1000,$2,'')",[profileB,"20000000-0000-0000-0000-000000000015"]),/insufficient_balance/);
    await run("select loc_sync_progress($1::jsonb)",[JSON.stringify({coins:999999,giftDate:"2099-01-01",visited:["market"],fish:{carp:2}})]);
    const progress = (await run("select data from loc_progress where player_id=$1",[a])).rows[0].data;
    assert.equal(progress.visited[0],"market"); assert.deepEqual(progress.coins,undefined); assert.deepEqual(progress.giftDate,undefined);
    const importOnce=await run("select * from loc_import_guest_progress($1,$2::jsonb)",[guestKey,JSON.stringify({letters:["An"],coins:50000})]);
    assert.equal(importOnce.rows[0].imported,true);
    const importAgain=await run("select * from loc_import_guest_progress($1,$2::jsonb)",[guestKey,JSON.stringify({letters:["Phúc"],coins:50000})]);
    assert.equal(importAgain.rows[0].imported,false);
    const merged = (await run("select data from loc_progress where player_id=$1",[a])).rows[0].data;
    assert.deepEqual(merged.letters,["An"]);
    await db.exec("reset role; set role service_role; set request.jwt.claim.role to 'service_role'");
    const limiterKey="cd".repeat(32);
    assert.deepEqual((await run("select * from loc_consume_ai_budget($1,2,60)",[limiterKey])).rows[0],{allowed:true,used:1});
    assert.deepEqual((await run("select * from loc_consume_ai_budget($1,2,60)",[limiterKey])).rows[0],{allowed:true,used:2});
    assert.deepEqual((await run("select * from loc_consume_ai_budget($1,2,60)",[limiterKey])).rows[0],{allowed:false,used:3});
    assert.equal(Number((await run("select count(*) from loc_ai_rate_limits where scope_hash=$1",[limiterKey])).rows[0].count),1);
    await assume(a);
    await assert.rejects(run("select * from loc_ai_rate_limits"),/permission denied/);
    const claim=(await run("select * from loc_begin_activity('market')")).rows[0];
    await assert.rejects(run("select * from loc_claim_activity_reward('market',$1)",[claim.activity_nonce]),/activity_not_completed/);
    for (const [index,action] of ["leaves","rice","filling","fold","tie"].entries()) {
      if (index === 4) await delay(1050);
      const event=await run("select * from loc_submit_activity_event('market',$1,$2,$3)",[claim.activity_nonce,crypto.randomUUID(),action]);
      assert.equal(event.rows[0].accepted,true);
    }
    const reward1=(await run("select * from loc_claim_activity_reward('market',$1)",[claim.activity_nonce])).rows[0];
    const reward2=(await run("select * from loc_claim_activity_reward('market',$1)",[claim.activity_nonce])).rows[0];
    assert.equal(reward1.reward,5); assert.equal(reward2.replayed,true); assert.equal(reward1.item_id,"reward-banh-chung");
    assert.equal(Number((await run("select count(*) from loc_activity_rewards where player_id=$1",[a])).rows[0].count),1);
    await assume(a);
    const envelope1=(await run("select * from loc_claim_envelope_result()")).rows[0];
    const envelope2=(await run("select * from loc_claim_envelope_result()")).rows[0];
    assert.equal(envelope1.claimed,true); assert.equal(envelope2.claimed,false);
    assert.equal(Number((await run("select balance from loc_wallets where player_id=$1",[a])).rows[0].balance),95);
    await run("select loc_shop_purchase('lantern-red',2,$1)",[shopKey]);
    await run("select loc_shop_purchase('lantern-red',2,$1)",[shopKey]);
    assert.equal(Number((await run("select quantity from loc_inventory where player_id=$1 and item_id='lantern-red'",[a])).rows[0].quantity),2);
    await run("select loc_gift_item($1,'lantern-red',1,$2)",[profileB,giftKey]);
    await run("select loc_gift_item($1,'lantern-red',1,$2)",[profileB,giftKey]);
    assert.equal(Number((await run("select quantity from loc_inventory where player_id=$1 and item_id='lantern-red'",[a])).rows[0].quantity),1);
    await run("select loc_request_friend($1)",[profileB]);
    await assume(b);
    await run("select loc_accept_friend(1)");
    assert.equal((await run("select * from loc_list_friends()")).rows.length,1);
    await assume(c);
    const concurrent=await Promise.allSettled([
      run("select loc_send_gift_by_code($1,100,$2,'')",[profileB,"20000000-0000-0000-0000-000000000021"]),
      run("select loc_send_gift_by_code($1,100,$2,'')",[profileB,"20000000-0000-0000-0000-000000000022"]),
    ]);
    assert.equal(concurrent.filter(result=>result.status==="fulfilled").length,1);
    assert.equal(Number((await run("select balance from loc_wallets where player_id=$1",[c])).rows[0].balance),20);
    await db.exec("reset role; set role anon");
    await assert.rejects(run("select * from loc_wallets"),/permission denied/);
    await db.exec("reset role; set role authenticated; set request.jwt.claim.sub to '"+a+"'");
    await run("insert into loc_fortune_journal(player_id,entry_id,title,category,detail,favorite,created_at) values($1,'tarot-spread-1','Trải ba lá','Tarot','Gợi ý',true,now())",[a]);
    assert.equal((await run("select entry_id from loc_fortune_journal")).rows[0].entry_id,"tarot-spread-1");
    await db.exec("reset role; set role authenticated; set request.jwt.claim.sub to '"+b+"'");
    assert.equal((await run("select * from loc_fortune_journal")).rows.length,0);
    await assert.rejects(run("insert into loc_fortune_journal(player_id,entry_id,title,category,detail,created_at) values($1,'other','T','C','D',now())",[a]),/row-level security/);
    await db.exec("reset role");
    await run("insert into loc_item_catalog(item_id,display_name,price,enabled,tradeable) values('qa-private-collectible','Kỷ niệm riêng',0,false,false)");
    await run("insert into loc_inventory(player_id,item_id,quantity) values($1,'qa-private-collectible',1)",[a]);
    await assume(a);assert.equal((await run("select display_name from loc_item_catalog where item_id='qa-private-collectible'")).rows[0].display_name,"Kỷ niệm riêng");
    await assert.rejects(run("select * from loc_shop_purchase('qa-private-collectible',1,$1)",[crypto.randomUUID()]),/item_not_found/);
    await assume(b);assert.equal((await run("select * from loc_item_catalog where item_id='qa-private-collectible'")).rows.length,0);
    await db.exec("reset role; set role anon");assert.equal((await run("select * from loc_item_catalog where item_id='qa-private-collectible'")).rows.length,0);
  } finally { await db.close(); }
});
