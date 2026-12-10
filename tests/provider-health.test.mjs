import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
const data = source => "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const compile = path => ts.transpileModule(readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const config = data(compile("src/lib/runtime-config.ts"));
const { probeProvider } = await import(data(compile("src/lib/provider-health.ts").replace('"./runtime-config"',JSON.stringify(config))));
const env={SUPABASE_URL:"https://fixture.supabase.co",SUPABASE_PUBLISHABLE_KEY:"sb_publishable_private-fixture"};
test("read-only provider probes distinguish schema absence, invalid keys and outages without disclosing bodies",async()=>{
 const requests=[];
 const missing=await probeProvider(env,async (url,init)=>{
  requests.push({url,init});
  return url.includes("/settings") ? Response.json({external:{secret:"never-return"}}) : Response.json({code:"PGRST205",details:"private provider details"},{status:404});
 });
 assert.equal(missing.auth,"reachable");assert.equal(missing.catalog,"schema-missing");assert.equal(missing.anonymousChecksPassed,false);
 assert.ok(!JSON.stringify(missing).match(/private-fixture|provider details|never-return/));
 assert.ok(requests.every(({init})=>init.headers.apikey===env.SUPABASE_PUBLISHABLE_KEY&&!init.headers.Authorization&&init.cache==="no-store"&&!init.method));
 assert.ok(requests[1].url.endsWith("select=item_id&enabled=eq.true&limit=1"));
 const rejected=await probeProvider(env,async()=>Response.json({},{status:401}));assert.equal(rejected.auth,"unauthorized");
 const down=await probeProvider(env,async()=>{throw new Error("secret error")});assert.equal(down.auth,"unavailable");
 const passed=await probeProvider(env,async()=>Response.json([]));assert.equal(passed.anonymousChecksPassed,true);
});
