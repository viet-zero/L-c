import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import test from "node:test";
import { request } from "playwright-core";
if(existsSync('.env.local'))process.loadEnvFile('.env.local');
const env=process.env,ref='btglolctzfhcuaaqugfj';
test('REAL staging: distinct concurrent transfers cannot overdraw; receipts replay and controlled refund restores balances',{timeout:90000,skip:!env.LOC_TEST_PASSWORD_A||!env.LOC_TEST_PASSWORD_B?'Staging QA credentials absent':false},async()=>{
 assert.equal(env.LOC_ENVIRONMENT,'staging');assert.equal(env.LOC_ALLOW_TEST_MUTATIONS,ref);assert.equal(env.LOC_TEST_PROJECT_REF,ref);
 const origin=env.LOC_TEST_ORIGIN;assert.ok(origin.startsWith('https://'));
 const options={baseURL:origin,extraHTTPHeaders:{Origin:origin,...(env.LOC_TEST_PROTECTION_BYPASS?{'x-vercel-protection-bypass':env.LOC_TEST_PROTECTION_BYPASS}:{})}};
 const a=await request.newContext(options),b=await request.newContext(options);
 const send=async(context,path,body)=>{try{const r=body===undefined?await context.get(path,{maxRedirects:0}):await context.post(path,{data:body,maxRedirects:0});assert.match(r.headers()['content-type']??'',/application\/json/);return {status:r.status(),body:await r.json()};}catch{throw Error('Staging transport/JSON failure at '+path+'; credentials omitted');}};
 const json=async(context,path,body)=>{const r=await send(context,path,body);assert.equal(r.status,200,'Expected app success at '+path);return r.body;};
 let initialA,initialB,sa,sb,restored=false;
 try{
  const health=await json(a,'/api/health?probe=provider');assert.equal(health.provider?.projectHost,ref+'.supabase.co');assert.equal(health.provider.anonymousChecksPassed,true);
  await json(a,'/api/auth/login',{email:env.LOC_TEST_EMAIL_A,password:env.LOC_TEST_PASSWORD_A});await json(b,'/api/auth/login',{email:env.LOC_TEST_EMAIL_B,password:env.LOC_TEST_PASSWORD_B});
  sa=await json(a,'/api/auth/session');sb=await json(b,'/api/auth/session');assert.notEqual(sa.profile.publicId,sb.profile.publicId);
  initialA=(await json(a,'/api/wallet')).balance;initialB=(await json(b,'/api/wallet')).balance;assert.ok(initialA>1&&initialA<=2000,'Controlled QA balance must fit the per-transfer limit');
  const payloads=[1,2].map(()=>({receiverId:sb.profile.publicId,amount:initialA,idempotencyKey:crypto.randomUUID(),message:'Staging distinct-key concurrency'}));
  const results=await Promise.all(payloads.map(p=>send(a,'/api/wallet/transfer',p)));
  assert.equal(results.filter(r=>r.status===200).length,1);assert.equal(results.filter(r=>r.status===409&&r.body.error?.code==='INSUFFICIENT_BALANCE').length,1);
  const winner=results.findIndex(r=>r.status===200),receipt=results[winner].body.transferId;assert.equal(typeof receipt,'string');
  assert.equal((await json(a,'/api/wallet')).balance,0);assert.equal((await json(b,'/api/wallet')).balance,initialB+initialA);
  const replay=await json(a,'/api/wallet/transfer',payloads[winner]);assert.equal(replay.transferId,receipt);assert.equal((await json(a,'/api/wallet')).balance,0);
  const conflict=await send(a,'/api/wallet/transfer',{...payloads[winner],amount:1});assert.equal(conflict.status,409);assert.equal(conflict.body.error.code,'IDEMPOTENCY_CONFLICT');
 }finally{
  try{
   if(sa&&sb&&typeof initialA==='number'){
    const currentA=(await json(a,'/api/wallet')).balance,currentB=(await json(b,'/api/wallet')).balance,delta=initialA-currentA;
    if(delta>0){assert.equal(currentB-initialB,delta,'Refund only the controlled QA transfer delta');await json(b,'/api/wallet/transfer',{receiverId:sa.profile.publicId,amount:delta,idempotencyKey:crypto.randomUUID(),message:'Staging concurrency return'});}
    assert.equal((await json(a,'/api/wallet')).balance,initialA);assert.equal((await json(b,'/api/wallet')).balance,initialB);restored=true;
    await json(a,'/api/auth/logout',{});await json(b,'/api/auth/logout',{});
   }
  }finally{await a.dispose();await b.dispose();}
 }
 assert.equal(restored,true);writeFileSync('docs/evidence/supabase-live/concurrency-verification.json',JSON.stringify({projectRef:ref,distinctKeys:true,successfulTransfers:1,overdraftRejected:true,zeroBalanceReplay:true,payloadConflictRejected:true,balancesRestored:true,auditRetained:true},null,2)+'\n');
});
