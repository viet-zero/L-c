import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { request } from "playwright-core";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const required = ["LOC_TEST_ORIGIN","LOC_TEST_PROJECT_REF","LOC_ALLOW_TEST_MUTATIONS","LOC_TEST_EMAIL_A","LOC_TEST_PASSWORD_A","LOC_TEST_EMAIL_B","LOC_TEST_PASSWORD_B"];
const missing = required.filter(name=>!process.env[name]);
test("REAL staging: two accounts, concurrent transfer replay, daily claim, guest import, friends, shop and gifts", { timeout:90000, skip:missing.length ? "Real services not configured: " + missing.join(", ") : false }, async()=>{
 const env=process.env, origin=env.LOC_TEST_ORIGIN;
 assert.equal(env.LOC_ENVIRONMENT,"staging","Only an explicitly selected staging environment may run this test");
 assert.ok(origin.startsWith("https://")); assert.equal(env.LOC_ALLOW_TEST_MUTATIONS,env.LOC_TEST_PROJECT_REF);
 assert.equal(new URL(env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL).hostname,env.LOC_TEST_PROJECT_REF+".supabase.co");
 const options={baseURL:origin,extraHTTPHeaders:{Origin:origin,...(env.LOC_TEST_PROTECTION_BYPASS?{"x-vercel-protection-bypass":env.LOC_TEST_PROTECTION_BYPASS}:{})}};
 const a=await request.newContext(options),b=await request.newContext(options),anonymous=await request.newContext(options);
 const send=async(context,path,body)=>{
  try {
   for(let attempt=0;attempt<8;attempt++){
    const result=body===undefined?await context.get(path,{maxRedirects:0}):await context.post(path,{data:body,maxRedirects:0});
    const location=result.headers().location;
    const target=location?new URL(location,origin):null;
    // A Vercel SSO challenge is issued before the function executes. Retry only this transient protection response.
    if(result.status()===302&&target?.hostname==='vercel.com'&&target.pathname==='/sso-api'&&attempt<7){await new Promise(done=>setTimeout(done,750));continue;}
    if(result.status()===302)console.error(JSON.stringify({event:'test.redirect',path,status:result.status(),redirectHost:target?.hostname,redirectPath:target?.pathname,bypassConfigured:Boolean(env.LOC_TEST_PROTECTION_BYPASS)}));
    return result;
   }
  }
  catch { throw new Error("Staging transport failed at "+path+"; request credentials omitted"); }
 };
 const json=async(context,path,body)=>{
  const result=await send(context,path,body);
  assert.equal(result.ok(),true,"Expected success from "+path+"; status="+result.status());
  assert.match(result.headers()["content-type"]??"",/application\/json/,"Expected app JSON; check Vercel Deployment Protection and the private test bypass setting");
  assert.match(result.headers()["cache-control"],/no-store/); return result.json();
 };
 try {
  const health=await json(a,"/api/health?probe=provider"); assert.equal(health.environment,"staging");
  assert.equal(health.provider?.projectHost,env.LOC_TEST_PROJECT_REF+".supabase.co","Live app must use the authorized staging database before any account mutations");
  assert.equal(health.provider?.anonymousChecksPassed,true);
  await json(a,"/api/auth/login",{email:env.LOC_TEST_EMAIL_A,password:env.LOC_TEST_PASSWORD_A});
  await json(b,"/api/auth/login",{email:env.LOC_TEST_EMAIL_B,password:env.LOC_TEST_PASSWORD_B});
  const sa=await json(a,"/api/auth/session"),sb=await json(b,"/api/auth/session");
  assert.equal(sa.status,"authenticated"); assert.equal(sb.status,"authenticated"); assert.notEqual(sa.profile.id,sb.profile.id);
  const state=await a.storageState(); assert.ok(state.cookies.filter(c=>c.name.startsWith("loc-")).every(c=>c.httpOnly&&c.secure));
  assert.equal((await send(anonymous,"/api/wallet")).status(),401);
  const initialA=(await json(a,"/api/wallet")).balance, initialB=(await json(b,"/api/wallet")).balance;
  assert.ok(initialA>=101,"Test account A needs at least 101 Xu before the controlled transfer");
  const publicKey=env.SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||env.SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert.ok(publicKey?.startsWith("sb_publishable_"),"Direct RLS verification requires the staging publishable key");
  const token=state.cookies.find(cookie=>cookie.name==="loc-access")?.value;
  const other=(await b.storageState()).cookies.find(cookie=>cookie.name==="loc-access")?.value;
  const subject=value=>JSON.parse(Buffer.from(value.split(".")[1],"base64url").toString()).sub;
  const ownId=subject(token),otherId=subject(other),provider=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL;
  const headers={apikey:publicKey,Authorization:"Bearer "+token,"Content-Type":"application/json"};
  const ownRows=await fetch(provider+"/rest/v1/loc_wallets?select=player_id,balance",{headers});
  assert.equal(ownRows.status,200);const ownWallets=await ownRows.json();assert.equal(ownWallets.length,1);assert.equal(ownWallets[0].player_id,ownId);
  const foreign=await fetch(provider+"/rest/v1/loc_wallets?select=player_id&player_id=eq."+otherId,{headers});
  assert.equal(foreign.status,200);assert.equal((await foreign.json()).length,0,"RLS must hide account B's wallet from A");
  const forbidden=await fetch(provider+"/rest/v1/loc_wallets?player_id=eq."+ownId,{method:"PATCH",headers,body:JSON.stringify({balance:initialA})});
  assert.ok([401,403].includes(forbidden.status),"Direct wallet writes must be denied even for the owner");
  const transfer={receiverId:sb.profile.publicId,amount:100,message:"Staging acceptance",idempotencyKey:crypto.randomUUID()};
  const first=await json(a,"/api/wallet/transfer",transfer),retry=await json(a,"/api/wallet/transfer",transfer);
  assert.equal(typeof first.transferId,"string","Transfer must return a real server receipt");
  assert.equal(first.transferId,retry.transferId);
  const concurrent={...transfer,amount:1,idempotencyKey:crypto.randomUUID()};
  const results=await Promise.all([json(a,"/api/wallet/transfer",concurrent),json(a,"/api/wallet/transfer",concurrent)]);
  assert.equal(results[0].transferId,results[1].transferId);
  assert.equal((await json(a,"/api/wallet")).balance,initialA-101);
  assert.equal((await json(b,"/api/wallet")).balance,initialB+101);
  // Return the test transfer through the same public transactional API; keep the audit history.
  await json(b,"/api/wallet/transfer",{receiverId:sa.profile.publicId,amount:101,message:"Staging test return",idempotencyKey:crypto.randomUUID()});
  assert.equal((await json(a,"/api/wallet")).balance,initialA);
  await json(a,"/api/wallet/history?limit=2");
  const before=(await json(a,"/api/wallet")).balance;
  const imported=await json(a,"/api/progress/import",{guestId:crypto.randomUUID(),progress:{letters:["An"],coins:999999}});
  assert.equal(imported.progress.coins,undefined); assert.equal((await json(a,"/api/wallet")).balance,before);
  await json(a,"/api/wallet/daily",{}); assert.equal((await json(a,"/api/wallet/daily",{})).claimed,false);
  await json(a,"/api/friends"); await json(a,"/api/inventory");
  const catalog=await json(a,"/api/shop/catalog"); assert.ok(Array.isArray(catalog.items));
  const item=catalog.items.find(item=>item.item_id==="lantern-red");
  assert.ok(item,"The test catalog must contain lantern-red");
  const purchase={itemId:item.item_id,quantity:1,idempotencyKey:crypto.randomUUID()};
  const order1=await json(a,"/api/shop/purchase",purchase),order2=await json(a,"/api/shop/purchase",purchase);
  assert.equal(typeof order1.order_id,"string","Purchase must return a server order ID");
  assert.equal(order1.order_id,order2.order_id);
  const gift={receiverId:sb.profile.publicId,itemId:item.item_id,quantity:1,message:"Staging gift",idempotencyKey:crypto.randomUUID()};
  const gift1=await json(a,"/api/social/gifts",gift),gift2=await json(a,"/api/social/gifts",gift);
  assert.equal(typeof gift1.giftId,"string","Gift must return a server receipt");
  assert.equal(gift1.giftId,gift2.giftId);
  const friends=await json(a,"/api/friends");
  if(!friends.friends.some(friend=>friend.id===sb.profile.id)) {
    await json(a,"/api/friends",{playerId:sb.profile.id});
    const incoming=await json(b,"/api/friends"); const invite=incoming.requests.find(invite=>invite.playerId===sa.profile.id&&invite.direction==="incoming");
    if(invite) await json(b,"/api/friends/accept",{requestId:invite.id});
    assert.ok((await json(a,"/api/friends")).friends.some(friend=>friend.id===sb.profile.id));
  }
  assert.equal((await send(a,"/api/rewards/claim",{activityId:"market",nonce:crypto.randomUUID()})).status(),409);
  const nonAdmin=await json(b,"/api/admin/session"); assert.equal(nonAdmin.isAdmin,false,"Test account B must remain non-admin");
  assert.equal((await send(b,"/api/admin/content")).status(),403);
  const refreshed=await request.newContext({...options,storageState:{cookies:state.cookies.filter(cookie=>cookie.name!=="loc-access"),origins:state.origins}});
  try {
    const renewed=await json(refreshed,"/api/auth/session");assert.equal(renewed.status,"authenticated");assert.equal(renewed.profile.publicId,sa.profile.publicId);
    const cookies=(await refreshed.storageState()).cookies;
    assert.ok(cookies.some(cookie=>cookie.name==="loc-access"&&cookie.httpOnly&&cookie.secure),"Real refresh must restore a secure access cookie");
    await json(refreshed,"/api/auth/logout",{});assert.equal((await json(refreshed,"/api/auth/session")).status,"guest");
  } finally {await refreshed.dispose();}
  await json(b,"/api/auth/logout",{});assert.equal((await json(b,"/api/auth/session")).status,"guest");
 } finally {await a.dispose();await b.dispose();await anonymous.dispose();}
});
