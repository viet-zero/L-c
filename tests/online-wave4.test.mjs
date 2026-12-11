import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { request } from 'playwright-core';
if(existsSync('.env.local'))process.loadEnvFile('.env.local');
const env=process.env,ref='btglolctzfhcuaaqugfj';
const required=['LOC_TEST_EMAIL_A','LOC_TEST_PASSWORD_A','LOC_TEST_EMAIL_B','LOC_TEST_PASSWORD_B','SUPABASE_PUBLISHABLE_KEY'];
test('REAL Wave4: private journal, cross-account guard and sync between independent sessions',{timeout:90000,skip:required.some(k=>!env[k])?'Staging QA credentials missing':false},async()=>{
 assert.equal(env.LOC_ENVIRONMENT,'staging');assert.equal(env.LOC_TEST_PROJECT_REF,ref);assert.equal(env.LOC_ALLOW_TEST_MUTATIONS,ref);
 const origin='https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app';assert.equal(env.LOC_TEST_ORIGIN,origin);
 const options={baseURL:origin,extraHTTPHeaders:{Origin:origin,...(env.LOC_TEST_PROTECTION_BYPASS?{'x-vercel-protection-bypass':env.LOC_TEST_PROTECTION_BYPASS}:{})}};
 const a=await request.newContext(options),b=await request.newContext(options),a2=await request.newContext(options);
 const send=async(ctx,path,body)=>{try{return body===undefined?await ctx.get(path,{maxRedirects:0}):await ctx.post(path,{data:body,maxRedirects:0});}catch{throw Error('Staging transport failed; credentials omitted');}};
 const json=async(ctx,path,body)=>{const r=await send(ctx,path,body);assert.equal(r.ok(),true,'App request failed at '+path+' status='+r.status());assert.match(r.headers()['content-type']||'',/application\/json/);assert.match(r.headers()['cache-control']||'',/no-store/);return r.json();};
 try{
  const health=await json(a,'/api/health?probe=provider');assert.equal(health.environment,'staging');assert.equal(health.provider?.projectHost,ref+'.supabase.co');assert.equal(health.provider.anonymousChecksPassed,true);
  for(const [ctx,label] of [[a,'A'],[a2,'A'],[b,'B']])await json(ctx,'/api/auth/login',{email:env['LOC_TEST_EMAIL_'+label],password:env['LOC_TEST_PASSWORD_'+label]});
  const sa=await json(a,'/api/auth/session'),sb=await json(b,'/api/auth/session');assert.notEqual(sa.profile.id,sb.profile.id);
  const ja=await json(a,'/api/fortune/journal'),jb=await json(b,'/api/fortune/journal');assert.equal(ja.ownerId,'8e8d8908-2ff7-4981-86f3-e263e81ebce5');assert.equal(jb.ownerId,'1b7a7f8f-49a9-41b9-88de-0af449ae5258');
  const entry={id:'wave4-'+crypto.randomUUID(),title:'QA private journal',category:'Tarot',detail:'Isolated staging acceptance entry',favorite:true,createdAt:new Date().toISOString()};
  await json(a,'/api/fortune/journal',{ownerId:ja.ownerId,entries:[entry]});
  assert.equal((await json(a2,'/api/fortune/journal')).entries.find(x=>x.id===entry.id)?.favorite,true);
  assert.equal((await json(b,'/api/fortune/journal')).entries.some(x=>x.id===entry.id),false);
  const foreign=await send(b,'/api/fortune/journal',{ownerId:ja.ownerId,entries:[entry]});assert.equal(foreign.status(),403,'Stale A payload with B cookies must be refused');
  assert.equal((await json(b,'/api/fortune/journal')).entries.some(x=>x.id===entry.id),false);
  await json(a2,'/api/fortune/journal',{ownerId:ja.ownerId,entries:[{...entry,favorite:false}]});
  assert.equal((await json(a,'/api/fortune/journal')).entries.find(x=>x.id===entry.id)?.favorite,false);
  const token=(await a.storageState()).cookies.find(x=>x.name==='loc-access')?.value;assert.ok(token);
  const headers={apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'};
  const provider='https://'+ref+'.supabase.co/rest/v1/loc_fortune_journal';
  const hidden=await fetch(provider+'?select=entry_id&player_id=eq.'+jb.ownerId,{headers});assert.equal(hidden.status,200);assert.equal((await hidden.json()).length,0);
  const forged=await fetch(provider,{method:'POST',headers,body:JSON.stringify({player_id:jb.ownerId,entry_id:entry.id,title:'Denied',category:'QA',detail:'Denied',created_at:entry.createdAt})});assert.equal(forged.status,403);
  writeFileSync('docs/evidence/wave4a/online-journal-verification.json',JSON.stringify({at:new Date().toISOString(),origin,status:'PASS',separateSessions:true,ownerMismatchDenied:true,crossAccountRlsReadHidden:true,crossAccountRlsWriteDenied:true,favoriteSyncBothDirections:true,emailDeliveryTested:false,physicalDeviceTested:false},null,2)+'\n');
 }finally{for(const ctx of [a,b,a2]){try{await send(ctx,'/api/auth/logout',{});}catch{/* Context disposal remains mandatory. */}await ctx.dispose();}}
});

test('REAL Wave4: six verified skill rewards, forged claims, replay and concurrent settlement',{timeout:150000,skip:required.some(k=>!env[k])?'Staging QA credentials missing':false},async()=>{
 assert.equal(env.LOC_ENVIRONMENT,'staging');assert.equal(env.LOC_TEST_PROJECT_REF,ref);assert.equal(env.LOC_ALLOW_TEST_MUTATIONS,ref);
 const origin='https://loc-staging-git-loc-wave2-online-viet-zero.vercel.app';assert.equal(env.LOC_TEST_ORIGIN,origin);
 const options={baseURL:origin,extraHTTPHeaders:{Origin:origin,...(env.LOC_TEST_PROTECTION_BYPASS?{'x-vercel-protection-bypass':env.LOC_TEST_PROTECTION_BYPASS}:{})}};
 const a=await request.newContext(options),b=await request.newContext(options);
 const send=async(ctx,path,body)=>{try{return body===undefined?await ctx.get(path,{maxRedirects:0}):await ctx.post(path,{data:body,maxRedirects:0});}catch{throw Error('Staging transport failed; credentials omitted');}};
 const json=async(ctx,path,body)=>{const r=await send(ctx,path,body);assert.equal(r.ok(),true,'App request failed at '+path+' status='+r.status());assert.match(r.headers()['content-type']||'',/application\/json/);assert.match(r.headers()['cache-control']||'',/no-store/);return r.json();};
 const sequences={market:['leaves','rice','filling','fold','tie'],lion:['Tùng','Cắc','Tùng','Tùng','Cắc'],fishing:['cast','reel'],lim:['Mời người ngồi lại','Hẹn người mùa xuân'],choi:['Bánh chưng','Cây nêu'],treasure:['Dưới đèn lồng','Cạnh cây nêu']};
 const items={market:'reward-banh-chung',lion:'reward-trong-lan',fishing:'reward-ca-xuan',lim:'reward-dai-lua',choi:'reward-the-choi',treasure:'reward-den-lang'};
 const privatePath='test-results/wave4-reward-nonces.json';
 let saved=existsSync(privatePath)?JSON.parse(readFileSync(privatePath,'utf8')):{};
 const receipts=[];let newRewards=0;
 try{
  const health=await json(a,'/api/health?probe=provider');assert.equal(health.provider?.projectHost,ref+'.supabase.co');assert.equal(health.provider.anonymousChecksPassed,true);
  for(const [ctx,label] of [[a,'A'],[b,'B']])await json(ctx,'/api/auth/login',{email:env['LOC_TEST_EMAIL_'+label],password:env['LOC_TEST_PASSWORD_'+label]});
  const session=await json(a,'/api/auth/session');assert.equal(session.profile.publicId,'51651692');
  const initial=(await json(a,'/api/wallet')).balance;
  assert.equal((await send(a,'/api/activity/finish',{activityId:'market',nonce:crypto.randomUUID()})).status(),409);
  assert.equal((await json(a,'/api/wallet')).balance,initial);
  for(const [activityId,actions] of Object.entries(sequences)){
   const begin=await send(a,'/api/activity/begin',{activityId});let nonce;
   if(begin.status()===429){assert.ok(saved[activityId]?.nonce,'Daily reward already consumed without a recorded test receipt');nonce=saved[activityId].nonce;}
   else{assert.equal(begin.status(),200,'Begin '+activityId);nonce=(await begin.json()).nonce;saved={...saved,[activityId]:{nonce,at:new Date().toISOString()}};writeFileSync(privatePath,JSON.stringify(saved));}
   assert.equal((await send(b,'/api/activity/finish',{activityId,nonce})).status(),409,'Other account must not claim nonce');
   const early=await send(a,'/api/activity/finish',{activityId,nonce});let receipt;
   if(early.status()===200){receipt=await early.json();if(!receipt.replayed)newRewards+=receipt.reward;}
   else{
    assert.equal(early.status(),409,'Fresh session cannot claim before server completion');
    const wrong=await json(a,'/api/activity/action',{activityId,nonce,eventKey:crypto.randomUUID(),action:'client-says-win'});assert.equal(wrong.accepted,false);
    let waitMs=0;
    for(let i=0;i<actions.length;i++){
     if(activityId==='fishing'&&i===1)await new Promise(ok=>setTimeout(ok,waitMs+250));
     else if(i===actions.length-1)await new Promise(ok=>setTimeout(ok,1100));
     const payload={activityId,nonce,eventKey:crypto.randomUUID(),action:actions[i]};
     const result=await json(a,'/api/activity/action',payload);assert.equal(result.accepted,true,'Accepted '+activityId+' step '+(i+1));
     if(activityId==='fishing'&&i===0)waitMs=result.waitMs;
     const retry=await json(a,'/api/activity/action',payload);assert.equal(retry.step,result.step);assert.equal(retry.completed,result.completed);
     if(i===actions.length-1){assert.equal(result.completed,true);assert.equal((await send(a,'/api/activity/action',{...payload,action:'forged-replay'})).status(),409);}
    }
    const result=await Promise.all([json(a,'/api/activity/finish',{activityId,nonce}),json(a,'/api/activity/finish',{activityId,nonce})]);
    assert.equal(result.filter(x=>!x.replayed).length,1);assert.equal(result.filter(x=>x.replayed).length,1);receipt=result.find(x=>!x.replayed);newRewards+=receipt.reward;
   }
   assert.equal(receipt.reward,5);assert.equal(receipt.itemId,items[activityId]);
   const replay=await json(a,'/api/rewards/claim',{activityId,nonce});assert.equal(replay.replayed,true);
   assert.equal((await send(a,'/api/activity/begin',{activityId})).status(),429,'Daily cooldown '+activityId);
   receipts.push({activityId,reward:receipt.reward,replayed:receipt.replayed,itemId:receipt.itemId});
  }
  assert.equal((await json(a,'/api/wallet')).balance,initial+newRewards);
  const inventory=await json(a,'/api/inventory');const list=Array.isArray(inventory)?inventory:inventory.items;
  assert.ok(Array.isArray(list));for(const itemId of Object.values(items)){const item=list.find(x=>x.itemId===itemId||x.item_id===itemId);assert.equal(Number(item?.quantity),1,'Unique collectible '+itemId);assert.ok(item.display_name&&!item.display_name.startsWith('reward-'));assert.equal(item.tradeable,false);}
  const beforeDaily=(await json(a,'/api/wallet')).balance;const daily=await json(a,'/api/wallet/daily',{});
  assert.equal(daily.balance,beforeDaily+(daily.claimed?20:0));assert.equal((await json(a,'/api/wallet/daily',{})).claimed,false);
  writeFileSync('docs/evidence/wave4a/online-gameplay-verification.json',JSON.stringify({at:new Date().toISOString(),origin,status:'PASS',verifiedActivities:receipts,forgedNonceDenied:true,crossAccountClaimDenied:true,preCompletionDenied:true,actionReplayAndConflict:true,concurrentClaimSingleAward:true,collectiblesUnique:true,newXuThroughVerifiedPlay:newRewards,dailyClaimed:daily.claimed,arbitrarySqlTopUp:false},null,2)+'\n');
 }finally{for(const ctx of [a,b]){try{await send(ctx,'/api/auth/logout',{});}catch{/* Dispose even after transport failure. */}await ctx.dispose();}}
});
