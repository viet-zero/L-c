import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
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
  const ja=await json(a,'/api/fortune/journal'),jb=await json(b,'/api/fortune/journal');assert.equal(ja.ownerId,sa.profile.id);assert.equal(jb.ownerId,sb.profile.id);
  const entry={id:'wave4-'+crypto.randomUUID(),title:'QA private journal',category:'Tarot',detail:'Isolated staging acceptance entry',favorite:true,createdAt:new Date().toISOString()};
  await json(a,'/api/fortune/journal',{ownerId:sa.profile.id,entries:[entry]});
  assert.equal((await json(a2,'/api/fortune/journal')).entries.find(x=>x.id===entry.id)?.favorite,true);
  assert.equal((await json(b,'/api/fortune/journal')).entries.some(x=>x.id===entry.id),false);
  const foreign=await send(b,'/api/fortune/journal',{ownerId:sa.profile.id,entries:[entry]});assert.equal(foreign.status(),403,'Stale A payload with B cookies must be refused');
  assert.equal((await json(b,'/api/fortune/journal')).entries.some(x=>x.id===entry.id),false);
  await json(a2,'/api/fortune/journal',{ownerId:sa.profile.id,entries:[{...entry,favorite:false}]});
  assert.equal((await json(a,'/api/fortune/journal')).entries.find(x=>x.id===entry.id)?.favorite,false);
  const token=(await a.storageState()).cookies.find(x=>x.name==='loc-access')?.value;assert.ok(token);
  const headers={apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'};
  const provider='https://'+ref+'.supabase.co/rest/v1/loc_fortune_journal';
  const hidden=await fetch(provider+'?select=entry_id&player_id=eq.'+sb.profile.id,{headers});assert.equal(hidden.status,200);assert.equal((await hidden.json()).length,0);
  const forged=await fetch(provider,{method:'POST',headers,body:JSON.stringify({player_id:sb.profile.id,entry_id:entry.id,title:'Denied',category:'QA',detail:'Denied',created_at:entry.createdAt})});assert.equal(forged.status,403);
  writeFileSync('docs/evidence/wave4a/online-journal-verification.json',JSON.stringify({at:new Date().toISOString(),origin,status:'PASS',separateSessions:true,ownerMismatchDenied:true,crossAccountRlsReadHidden:true,crossAccountRlsWriteDenied:true,favoriteSyncBothDirections:true,emailDeliveryTested:false,physicalDeviceTested:false},null,2)+'\n');
 }finally{for(const ctx of [a,b,a2]){try{await send(ctx,'/api/auth/logout',{});}catch{/* Context disposal remains mandatory. */}await ctx.dispose();}}
});
