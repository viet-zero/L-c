import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const transpile=path=>ts.transpileModule(readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const data=source=>"data:text/javascript;base64,"+Buffer.from(source).toString("base64");
const config=data(transpile("src/lib/runtime-config.ts"));
const cookiesModule=data("export const cookies=async()=>globalThis.__locCookieFixture;");
const responseModule=data("export const NextResponse={json:(body,init)=>Response.json(body,init)};");
const code=transpile("src/lib/supabase.ts").replace('"./runtime-config"',JSON.stringify(config)).replace('"next/headers"',JSON.stringify(cookiesModule)).replace('"next/server"',JSON.stringify(responseModule));
const server=await import(data(code));
test("Auth provider errors map correctly; provider outage preserves refresh credentials and logs stay redacted", async()=>{
 const savedFetch=globalThis.fetch, savedConsole=console.error;
 const old={url:process.env.SUPABASE_URL,key:process.env.SUPABASE_ANON_KEY,origin:process.env.APP_ORIGIN};
 const records=new Map([["loc-access","expired-fixture"],["loc-refresh","refresh-fixture-private"]]);
 const writes=[];
 globalThis.__locCookieFixture={get:name=>records.has(name)?{value:records.get(name)}:undefined,set:(name,value,options)=>{writes.push({name,value,options});records.set(name,value);}};
 process.env.SUPABASE_URL="https://fixture.supabase.co";process.env.SUPABASE_ANON_KEY="sb_publishable_fixture";process.env.APP_ORIGIN="https://app.example";
 try{
  const requests=[];
  globalThis.fetch=async (url,init)=>{requests.push(init);return Response.json({ok:true});};
  await server.providerRequest("/auth/v1/settings");
  await server.providerRequest("/rest/v1/loc_wallets",{},"user-jwt-fixture");
  assert.equal(requests[0].headers.apikey,"sb_publishable_fixture");
  assert.equal(requests[0].headers.Authorization,undefined,"A publishable key is not a bearer JWT");
  assert.equal(requests[1].headers.Authorization,"Bearer user-jwt-fixture");
  assert.ok(requests.every(init=>init.cache==="no-store"));
  globalThis.fetch=async()=>Response.json({code:"P0001",message:"insufficient_balance"},{status:400});
  await assert.rejects(server.providerRequest("/rest/v1/rpc/transfer"),error=>error.code==="INSUFFICIENT_BALANCE"&&error.status===409);
  for(const [message,code,status] of [
   ["activity_session_invalid","FORBIDDEN",409],["activity_not_completed","FORBIDDEN",409],
   ["activity_not_rewardable","FORBIDDEN",409],["activity_daily_cooldown","DAILY_LIMIT",429],
   ["activity_reward_daily_limit","DAILY_LIMIT",429],["fishing_window_missed","INVALID_INPUT",409],
   ["invalid_activity_event","INVALID_INPUT",400],
  ]){
   globalThis.fetch=async()=>Response.json({code:"P0001",message},{status:400});
   await assert.rejects(server.providerRequest("/rest/v1/rpc/loc_claim_activity_reward"),e=>e.code===code&&e.status===status);
  }
  globalThis.fetch=async url=>String(url).includes("/user")?Response.json({code:"bad_jwt"},{status:401}):Response.json({message:"outage"},{status:503});
  await assert.rejects(server.requireUser(),error=>error.code==="UNAVAILABLE");
  assert.equal(records.get("loc-refresh"),"refresh-fixture-private");assert.equal(writes.length,0);
  const logs=[];console.error=text=>logs.push(text);
  const response=server.apiError(new Error("password=must-never-leak"));const body=await response.json();
  assert.equal(response.headers.get("x-request-id"),body.error.requestId);
  assert.ok(!JSON.stringify(logs).includes("must-never-leak"));assert.ok(!JSON.stringify(body).includes("must-never-leak"));
 }finally{
  globalThis.fetch=savedFetch;console.error=savedConsole;delete globalThis.__locCookieFixture;
  for(const [name,value] of [["SUPABASE_URL",old.url],["SUPABASE_ANON_KEY",old.key],["APP_ORIGIN",old.origin]]){if(value===undefined)delete process.env[name];else process.env[name]=value;}
 }
});

test("public-profile guest requests never send a publishable key as a Bearer token", async()=>{
 const routeCode=transpile("src/app/api/public-profile/[publicId]/route.ts").replace('"@/lib/supabase"',JSON.stringify(data(code)));
 const route=await import(data(routeCode));
 const savedFetch=globalThis.fetch,savedLog=console.error;
 const old=Object.fromEntries(["SUPABASE_URL","SUPABASE_PUBLISHABLE_KEY"].map(name=>[name,process.env[name]]));
 process.env.SUPABASE_URL="https://fixture.supabase.co";process.env.SUPABASE_PUBLISHABLE_KEY="sb_publishable_route_fixture";
 try{
  const requests=[];globalThis.fetch=async(_url,init)=>{requests.push(init);return Response.json([{public_id:"12345678",display_name:"Public QA",avatar_id:"spring-01",progress:{},inventory:[]}]);};
  const context={params:Promise.resolve({publicId:"12345678"})};
  assert.equal((await route.GET(new Request("https://app.example/api/public-profile/12345678"),context)).status,200);
  assert.equal(requests[0].headers.apikey,"sb_publishable_route_fixture");assert.equal(requests[0].headers.Authorization,undefined);
  assert.equal((await route.GET(new Request("https://app.example/api/public-profile/12345678",{headers:{cookie:"loc-access=user-jwt-fixture"}}),context)).status,200);
  assert.equal(requests[1].headers.Authorization,"Bearer user-jwt-fixture");
  console.error=()=>{};globalThis.fetch=async()=>Response.json({message:"profile_private"},{status:400});
  assert.equal((await route.GET(new Request("https://app.example/api/public-profile/12345678"),context)).status,404);
 }finally{globalThis.fetch=savedFetch;console.error=savedLog;for(const [name,value]of Object.entries(old)){if(value===undefined)delete process.env[name];else process.env[name]=value;}}
});
