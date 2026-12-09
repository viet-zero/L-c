import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("baseline SQL: atomic transfer, replay, invalid amounts and RLS on PostgreSQL in memory", async () => {
  const db = new PGlite();
  const a = "10000000-0000-0000-0000-000000000001";
  const b = "10000000-0000-0000-0000-000000000002";
  const k = "10000000-0000-0000-0000-000000000003";
  const h = "10000000-0000-0000-0000-000000000004";
  const role = id => db.exec("reset role; set role authenticated; set request.jwt.claim.sub to '" + id + "'");
  const query = async (sql, params) => (await db.query(sql, params)).rows;
  const balance = async () => Number((await query("select balance from loc_wallets"))[0].balance);
  try {
    await db.exec(`
      create role authenticated;
      create role anon;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key, raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated, anon;
    `);
    await db.exec(await readFile("supabase/migrations/202612090001_loc_foundation.sql", "utf8"));
    await db.exec(await readFile("supabase/migrations/202612090002_wallet_auth_rewards.sql", "utf8"));
    await db.exec(await readFile("supabase/migrations/202612090003_account_progress_inventory.sql", "utf8"));
    await db.exec(await readFile("supabase/migrations/202612090004_guard_activity_reward_authority.sql", "utf8"));
    await db.exec(await readFile("supabase/seed.sql", "utf8"));
    await query("insert into auth.users (id) values ($1),($2)", [a, b]);
    await role(a);
    await query("select public.loc_open_wallet()");
    assert.equal(await balance(), 120);
    assert.equal(Number((await query("select public.loc_claim_envelope() as n"))[0].n), 140);
    assert.equal(Number((await query("select public.loc_claim_envelope() as n"))[0].n), 140);
    await role(b);
    await query("select public.loc_open_wallet()");
    assert.deepEqual(await query("select player_id from loc_wallets"), [{ player_id: b }]);
    await assert.rejects(query("update loc_wallets set balance = 9000"), /permission denied/);

    await role(a);
    const send = (target, amount, id) => query("select (loc_send_gift($1,$2,$3,'Chúc năm mới')).id", [target, amount, id]);
    const receipt = await send(b, 100, k);
    assert.deepEqual(await send(b, 100, k), receipt);
    await assert.rejects(send(b, 99, k), /idempotency_conflict/);
    await assert.rejects(send(b, 41, h), /insufficient_balance/);
    await assert.rejects(send(b, -1, h), /invalid_gift/);
    await assert.rejects(send(a, 1, h), /invalid_gift/);
    assert.equal(await balance(), 40);
    assert.deepEqual((await query("select amount from loc_ledger where kind='transfer'")).map(row => Number(row.amount)), [-100]);

    await role(b);
    assert.equal(await balance(), 220);
    assert.deepEqual((await query("select amount from loc_ledger where kind='transfer'")).map(row => Number(row.amount)), [100]);
    const nonce = (await query("select activity_nonce from loc_begin_activity('fishing')"))[0].activity_nonce;
    await assert.rejects(query("select loc_claim_activity_reward('fishing',$1)", [nonce]), /permission denied/);
    await db.exec("reset role; set role service_role");
    assert.equal(Number((await query("select loc_claim_activity_reward('fishing',$1) as n", [nonce]))[0].n), 225);
    await assert.rejects(query("select loc_claim_activity_reward('fishing',$1)", [nonce]), /activity_nonce_invalid/);
    await db.exec("reset role");
    assert.equal((await query("select * from loc_audit_events where event_type='wallet.transfer'")).length, 1);
    assert.equal((await query("select * from loc_notification_outbox where event_type='wallet.transfer.received'")).length, 1);
    await query("insert into loc_user_blocks(blocker_id,blocked_id) values ($1,$2)", [b, a]);
    await role(a);
    await assert.rejects(send(b, 1, crypto.randomUUID()), /recipient_blocked/);
    assert.equal(await balance(), 40);
    await assert.rejects(query("select * from loc_notification_outbox"), /permission denied/);
    await db.exec("reset role; set role anon");
    await assert.rejects(query("select * from loc_wallets"), /permission denied/);
    await assert.rejects(query("select public.loc_open_wallet()"), /permission denied/);
    assert.equal((await query("select slug from loc_fortunes")).length, 6);
  } finally {
    await db.close();
  }
});
