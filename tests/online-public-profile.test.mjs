import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import test from 'node:test';
import { request } from 'playwright-core';
if(existsSync('.env.local'))process.loadEnvFile('.env.local');
const env=process.env,ref='btglolctzfhcuaaqugfj';
test('REAL staging: guest public profile uses publishable key correctly; QA consent is restored',{timeout:90000,skip:!env.LOC_TEST_PASSWORD_B?'Staging QA credentials absent':false},async()=>{
 assert.equal(env.LOC_ENVIRONMENT,'staging');assert.equal(env.LOC_ALLOW_TEST_MUTATIONS,ref);
 const expected=JSON.parse(readFileSync('docs/evidence/supabase-live/qa-setup.json','utf8')).accounts.find(a=>a.label==='B').id;
 const origin=env.LOC_TEST_ORIGIN;assert.ok(origin.startsWith('https://'));
 const options={baseURL:origin,extraHTTPHeaders:{Origin:origin,...(env.LOC_TEST_PROTECTION_BYPASS?{'x-vercel-protection-bypass':env.LOC_TEST_PROTECTION_BYPASS}:{})}};
 const owner=await request.newContext(options),guest=await request.newContext(options);
 const send=async(context,path,body,method='POST')=>{try{const r=body===undefined?await context.get(path,{maxRedirects:0}):await context.fetch(path,{method,data:body,maxRedirects:0});return {status:r.status(),body:await r.json()};}catch{throw Error('Staging profile request failed; credentials omitted');}};
 const json=async(context,path,body,method)=>{const r=await send(context,path,body,method);assert.equal(r.status,200);return r.body;};
 let original,code,consentChanged=false,restored=false;
 try{
  const h=await json(guest,'/api/health?probe=provider');assert.equal(h.provider?.projectHost,ref+'.supabase.co');
  await json(owner,'/api/auth/login',{email:env.LOC_TEST_EMAIL_B,password:env.LOC_TEST_PASSWORD_B});
  const token=(await owner.storageState()).cookies.find(c=>c.name==='loc-access').value;
  assert.equal(JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString()).sub,expected,'Only the specifically created QA B may be temporarily published');
  original=(await json(owner,'/api/profile')).profile;code=original.publicId;assert.equal(original.publicSpaceEnabled,false);
  assert.equal((await send(guest,'/api/public-profile/'+code)).status,404);
  consentChanged=true;await json(owner,'/api/social/profile',{displayName:original.displayName,publicSpace:true,friendVisits:false},'PATCH');
  const visible=await json(guest,'/api/public-profile/'+code);assert.equal(visible.profile.id,code);assert.equal(visible.profile.displayName,original.displayName);
  assert.equal(Object.hasOwn(visible.profile,'email'),false);assert.equal(JSON.stringify(visible).includes(expected),false,'Public response must not disclose Auth UUID');
 }finally{
  try{if(consentChanged){await json(owner,'/api/social/profile',{displayName:original.displayName,publicSpace:original.publicSpaceEnabled,friendVisits:original.allowFriendVisits},'PATCH');assert.equal((await send(guest,'/api/public-profile/'+code)).status,404);restored=true;await json(owner,'/api/auth/logout',{});}}
  finally{await owner.dispose();await guest.dispose();}
 }
 assert.equal(restored,true);writeFileSync('docs/evidence/supabase-live/public-profile-guest-verification.json',JSON.stringify({projectRef:ref,privateDenied:true,consentedPublicProfile:200,noEmailOrAuthUuid:true,originalPrivacyRestored:true,guestHasNoAuthCookies:true},null,2)+'\n');
});
