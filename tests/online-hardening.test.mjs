import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
test("complete migration chain: private wishes, revocable admin, valid publishing and economic authority", {timeout:30000}, async () => {
 const db=new PGlite(); const a="40000000-0000-0000-0000-000000000001", b="40000000-0000-0000-0000-000000000002";
 const run=(sql,params=[])=>db.query(sql,params); const role=id=>db.exec("reset role; set role authenticated; set request.jwt.claim.sub to '"+id+"'");
 try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key,raw_user_meta_data jsonb not null default '{}'::jsonb); create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated;");
  const files=(await readdir("supabase/migrations")).filter(name=>name.endsWith(".sql")).sort();
  for(const file of files) await db.exec(await readFile("supabase/migrations/"+file,"utf8"));
  await run("insert into auth.users(id) values($1),($2)",[a,b]);
  const code=(await run("select public_id from loc_profiles where id=$1",[a])).rows[0].public_id;
  const unguarded=(await run("select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='r' and relname like 'loc_%' and not relrowsecurity")).rows;
  assert.deepEqual(unguarded,[]);
  assert.equal((await run("select has_function_privilege('authenticated','loc_claim_activity_reward(text,uuid)','execute') allowed")).rows[0].allowed,true);
  assert.equal((await run("select has_function_privilege('anon','loc_claim_activity_reward(text,uuid)','execute') allowed")).rows[0].allowed,false);
  assert.equal((await run("select has_function_privilege('service_role','loc_claim_activity_reward(text,uuid)','execute') allowed")).rows[0].allowed,false);
  await role(a); await run("update loc_profiles set public_space_enabled=true,allow_friend_visits=false where id=$1",[a]);
  await run("select loc_sync_progress($1::jsonb)",[JSON.stringify({wishes:[{text:"Private",visibility:"private"},{text:"Legacy"},{text:"Shared",visibility:"public"}]})]);
  await db.exec("reset role; set role anon; set request.jwt.claim.sub to ''");
  const visible=(await run("select progress from loc_public_profile($1)",[code])).rows[0].progress;
  assert.deepEqual(visible.wishes.map(w=>w.text),["Shared"]);
  await role(a); assert.equal((await run("select progress from loc_public_profile($1)",[code])).rows[0].progress.wishes.length,3);
  await run("update loc_profiles set allow_friend_visits=true where id=$1",[a]);
  await role(b); await assert.rejects(run("select * from loc_public_profile($1)",[code]),/profile_private/);
  await assert.rejects(run("insert into loc_admins(user_id) values($1)",[b]),/permission denied/);
  await db.exec("reset role"); await run("insert into loc_admins(user_id) values($1)",[a]); await role(a);
  await assert.rejects(run("select loc_admin_write('item','bad',$1::jsonb)",[JSON.stringify({name:"Missing price",category:"decoration"})]),/invalid_item/);
  const v=(await run("select loc_admin_write('item','free-item',$1::jsonb) v",[JSON.stringify({name:"Free",price:0,category:"collectible"})])).rows[0].v;
  await run("select loc_admin_publish('item','free-item',$1)",[v]);
  const key=crypto.randomUUID(); await run("select loc_shop_purchase('free-item',1,$1)",[key]); await run("select loc_shop_purchase('free-item',1,$1)",[key]);
  assert.equal((await run("select quantity from loc_inventory where player_id=$1 and item_id='free-item'",[a])).rows[0].quantity,1);
  await db.exec("reset role"); await run("delete from loc_admins where user_id=$1",[a]); await role(a);
  assert.equal((await run("select loc_is_admin() yes")).rows[0].yes,false);
  await assert.rejects(run("select loc_admin_write('greeting','denied','{}')"),/admin_required/);
  await db.exec("reset role"); assert.ok((await run("select * from loc_admin_audit where actor_id=$1",[a])).rows.length>=2);
 } finally {await db.close();}
});
