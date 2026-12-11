import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("server gameplay verifier validates skill activities and grants one atomic reward", { timeout: 30000 }, async () => {
  const db = new PGlite();
  const [a,b] = [1,2].map(n => `41000000-0000-0000-0000-${String(n).padStart(12,"0")}`);
  const run = (sql, params=[]) => db.query(sql, params);
  const assume = id => db.exec(`reset role; set role authenticated; set request.jwt.claim.sub to '${id}'`);
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const activities = {
    market: ["leaves","rice","filling","fold","tie"],
    lion: ["Tùng","Cắc","Tùng","Tùng","Cắc"],
    fishing: ["cast","reel"],
    lim: ["Mời người ngồi lại","Hẹn người mùa xuân"],
    choi: ["Bánh chưng","Cây nêu"],
    treasure: ["Dưới đèn lồng","Cạnh cây nêu"],
  };
  try {
    await db.exec(`create role authenticated; create role anon; create role service_role bypassrls; create schema auth;
      create table auth.users(id uuid primary key,raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated,anon;`);
    for (const name of ["202612090001_loc_foundation.sql","202612090002_wallet_auth_rewards.sql","202612090003_account_progress_inventory.sql","202612090004_guard_activity_reward_authority.sql","202612090005_social_shop_admin.sql","202612100001_shared_ai_limits.sql","202612100006_online_hardening.sql","202612100007_rpc_security_and_volatility.sql","202612110001_gameplay_reward_verifier.sql","202612110002_fortune_journal.sql"])
      await db.exec(await readFile(`supabase/migrations/${name}`,"utf8"));
    await run("insert into auth.users(id) values($1),($2)",[a,b]);
    await assume(a);

    const results = {};
    for (const [activity, sequence] of Object.entries(activities)) {
      const { rows } = await run("select * from loc_begin_activity($1)",[activity]);
      const nonce = rows[0].activity_nonce;
      const wrong = await run("select * from loc_submit_activity_event($1,$2,$3,$4)",[activity,nonce,crypto.randomUUID(),"client-says-win"]);
      assert.equal(wrong.rows[0].accepted,false,`${activity} rejects a fabricated result string`);
      await assert.rejects(run("select * from loc_claim_activity_reward($1,$2)",[activity,nonce]),/activity_not_completed/);
      let fishingWait = 0;
      for (let i=0; i<sequence.length; i++) {
        if (activity === "fishing" && i === 1) await delay(fishingWait+250);
        else if (i === sequence.length-1) await delay(1050);
        const eventKey = crypto.randomUUID();
        const submitted = await run("select * from loc_submit_activity_event($1,$2,$3,$4)",[activity,nonce,eventKey,sequence[i]]);
        assert.equal(submitted.rows[0].accepted,true,`${activity} action ${i+1} is accepted`);
        if (activity === "fishing" && i === 0) fishingWait = Number(submitted.rows[0].wait_ms);
        if (i === sequence.length-1) {
          assert.equal(submitted.rows[0].completed,true);
          assert.deepEqual(await run("select * from loc_submit_activity_event($1,$2,$3,$4)",[activity,nonce,eventKey,sequence[i]]),submitted);
          await assert.rejects(run("select * from loc_submit_activity_event($1,$2,$3,$4)",[activity,nonce,eventKey,"forged-replay"]),/idempotency_conflict/);
        }
      }
      results[activity] = nonce;
    }

    await assume(b);
    await assert.rejects(run("select * from loc_claim_activity_reward('market',$1)",[results.market]),/activity_session_invalid/);
    await assert.rejects(run("select * from loc_submit_activity_event('market',$1,$2,'leaves')",[results.market,crypto.randomUUID()]),/activity_session_invalid/);
    await assume(a);
    const itemIds = { market:"reward-banh-chung",lion:"reward-trong-lan",fishing:"reward-ca-xuan",lim:"reward-dai-lua",choi:"reward-the-choi",treasure:"reward-den-lang" };
    let expectedBalance = 120;
    for (const activity of Object.keys(activities)) {
      let receipts;
      if (activity === "market") {
        const sameSession = await Promise.all([
          run("select * from loc_claim_activity_reward($1,$2)",[activity,results[activity]]),
          run("select * from loc_claim_activity_reward($1,$2)",[activity,results[activity]]),
        ]);
        receipts = sameSession.map(result => result.rows[0]);
        assert.equal(receipts.filter(receipt => !receipt.replayed).length,1);
        assert.equal(receipts.filter(receipt => receipt.replayed).length,1);
      } else {
        receipts = [(await run("select * from loc_claim_activity_reward($1,$2)",[activity,results[activity]])).rows[0]];
      }
      expectedBalance += 5;
      assert.equal(receipts[0].reward,5);
      assert.equal(receipts[0].item_id,itemIds[activity]);
      assert.equal(Number(receipts[0].balance),expectedBalance);
      assert.equal(Number((await run("select quantity from loc_inventory where player_id=$1 and item_id=$2",[a,itemIds[activity]])).rows[0].quantity),1);
    }
    assert.equal(Number((await run("select balance from loc_wallets where player_id=$1",[a])).rows[0].balance),expectedBalance);
    assert.equal(Number((await run("select count(*) from loc_ledger where player_id=$1 and kind='activity_reward'",[a])).rows[0].count),6);
    const replay = await run("select * from loc_claim_activity_reward('market',$1)",[results.market]);
    assert.equal(replay.rows[0].replayed,true);
    assert.equal(Number(replay.rows[0].balance),expectedBalance);
    await assert.rejects(run("select * from loc_begin_activity('market')"),/activity_daily_cooldown/);
    await assert.rejects(run("select * from loc_begin_activity('bau')"),/activity_not_rewardable/);
    await assert.rejects(run("update loc_wallets set balance=balance+999 where player_id=$1",[a]),/permission denied/);
    await db.exec("reset role; set role anon");
    await assert.rejects(run("select * from loc_activity_events"),/permission denied/);
  } finally { await db.close(); }
});
