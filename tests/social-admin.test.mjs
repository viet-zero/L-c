import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("social, inbox, public space, shop catalog publishing, and admin authorization", { timeout: 30000 }, async () => {
  const db = new PGlite();
  const [a,b] = [1,2].map(n=>`30000000-0000-0000-0000-${String(n).padStart(12,"0")}`);
  const run=(sql,params=[])=>db.query(sql,params);
  const assume=id=>db.exec(`reset role; set role authenticated; set request.jwt.claim.sub to '${id}'`);
  try {
    await db.exec(`create role authenticated; create role anon; create role service_role; create schema auth;
      create table auth.users(id uuid primary key,raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated,anon;`);
    for(const path of ["202612090001_loc_foundation.sql","202612090002_wallet_auth_rewards.sql","202612090003_account_progress_inventory.sql","202612090004_guard_activity_reward_authority.sql","202612090005_social_shop_admin.sql"])
      await db.exec(await readFile(`supabase/migrations/${path}`,"utf8"));
    await run("insert into auth.users(id) values($1),($2)",[a,b]);
    const profiles=(await run("select id,public_id from loc_profiles order by id")).rows;
    const codeA=profiles.find(row=>row.id===a).public_id, codeB=profiles.find(row=>row.id===b).public_id;
    await assume(a);
    await run("select loc_request_friend($1)",[codeB]);
    const request=(await run("select id from loc_friend_requests where requester_id=$1",[a])).rows[0].id;
    await assume(b); await run("select loc_accept_friend($1)",[request]);
    assert.equal(Number((await run("select count(*) from loc_friendships")).rows[0].count),1);
    await assume(b);
    const notice=(await run("select payload from loc_list_inbox() order by created_at desc limit 1")).rows[0];
    assert.equal(notice.payload.playerId,codeA);

    await assume(a);
    await run("select loc_send_gift_by_code($1,15,$2,'An vui')",[codeB,"30000000-0000-0000-0000-000000000011"]);
    await assume(b);
    const xuNotice=(await run("select * from loc_list_inbox() where kind='xu' order by created_at desc limit 1")).rows[0];
    assert.equal(xuNotice.payload.amount,15);
    assert.equal(xuNotice.payload.message,"An vui");
    await assume(a);
    await run("select loc_shop_purchase('lantern-red',2,$1)",["30000000-0000-0000-0000-000000000012"]);
    await run("select loc_shop_purchase('lantern-red',2,$1)",["30000000-0000-0000-0000-000000000012"]);
    assert.equal(Number((await run("select quantity from loc_inventory where player_id=$1 and item_id='lantern-red'",[a])).rows[0].quantity),2);
    await run("select loc_gift_item($1,'lantern-red',1,$2,'Tặng bạn')",[codeB,"30000000-0000-0000-0000-000000000013"]);
    await run("update loc_profiles set public_space_enabled=true,allow_friend_visits=true,display_name='Chủ nhà' where id=$1",[a]);
    await run("select loc_sync_progress($1::jsonb)",[JSON.stringify({fish:{"Cá Chép":2},fortunes:["Hoa khai kiến phúc"],wishes:[{text:"Bình an"}],petName:"Bé Mùi"})]);
    await assume(b);
    const publicProfile=(await run("select * from loc_public_profile($1)",[codeA])).rows[0];
    assert.equal(publicProfile.progress.petName,"Bé Mùi");
    assert.equal(publicProfile.inventory[0].item_id,"lantern-red");
    const giftInbox=(await run("select * from loc_list_inbox() where kind='item' order by created_at desc limit 1")).rows[0];
    assert.equal(giftInbox.payload.itemId,"lantern-red");
    assert.equal(giftInbox.payload.message,"Tặng bạn");
    await run("select loc_mark_inbox($1)",[giftInbox.id]);
    assert.ok((await run("select read_at from loc_list_inbox() where id=$1",[giftInbox.id])).rows[0].read_at);
    await assert.rejects(run("select loc_admin_write('item','blocked-item','{}'::jsonb)"),/admin_required/);
    await assert.rejects(run("select loc_admin_rollback('item','spring-banner',1)"),/admin_required/);

    await db.exec("reset role"); await run("insert into loc_admins(user_id) values($1)",[a]); await assume(a);
    const version=Number((await run("select loc_admin_write('item','spring-banner','{\"category\":\"decoration\",\"name\":\"Banner xuân\",\"price\":25,\"description\":\"\",\"asset\":\"\"}'::jsonb)")).rows[0].loc_admin_write);
    await run("select loc_admin_publish('item','spring-banner',$1)",[version]);
    assert.equal(Number((await run("select price from loc_item_catalog where item_id='spring-banner'")).rows[0].price),25);
    await assert.rejects(run("select loc_admin_publish('item','spring-banner',99)"),/draft_not_found/);
    const nextVersion=Number((await run("select loc_admin_write('item','spring-banner','{\"category\":\"decoration\",\"name\":\"Banner xuân mới\",\"price\":30,\"description\":\"\",\"asset\":\"\"}'::jsonb)")).rows[0].loc_admin_write);
    await run("select loc_admin_publish('item','spring-banner',$1)",[nextVersion]);
    assert.equal(Number((await run("select price from loc_item_catalog where item_id='spring-banner'")).rows[0].price),30);
    await run("select loc_admin_rollback('item','spring-banner',$1)",[version]);
    assert.equal(Number((await run("select price from loc_item_catalog where item_id='spring-banner'")).rows[0].price),25);
    const versions=(await run("select version,status from loc_admin_content where content_key='spring-banner' order by version")).rows;
    assert.equal(versions.find(row=>row.version===version).status,"published");
    assert.equal(versions.find(row=>row.version===nextVersion).status,"rolled_back");
    assert.equal(Number((await run("select count(*) from loc_admin_audit_list() where content_key='spring-banner'")).rows[0].count),6);
  } finally { await db.close(); }
});
