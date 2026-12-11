import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import test from "node:test";
import { chromium } from "playwright-core";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env=process.env;
const required=["LOC_TEST_ORIGIN","LOC_TEST_EMAIL_A","LOC_TEST_PASSWORD_A","LOC_TEST_EMAIL_B","LOC_TEST_PASSWORD_B"];
test("REAL HTTPS browser: login A, wallet/history/QR, logout to guest, login B isolation and live shop",{timeout:120000,skip:required.some(name=>!env[name])?"Real staging QA credentials absent":false},async()=>{
 assert.equal(env.LOC_ENVIRONMENT,"staging");assert.equal(env.LOC_TEST_PROJECT_REF,"btglolctzfhcuaaqugfj");
 const origin=env.LOC_TEST_ORIGIN;assert.ok(origin.startsWith("https://"));
 const browser=await chromium.launch({channel:env.LOC_BROWSER_CHANNEL||"msedge"});let stage="initial navigation";
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block"});
  if(env.LOC_TEST_PROTECTION_BYPASS) await context.route(origin+"/**",route=>route.continue({headers:{...route.request().headers(),"x-vercel-protection-bypass":env.LOC_TEST_PROTECTION_BYPASS}}));
  const page=await context.newPage();page.setDefaultTimeout(20000);const errors=[];page.on("pageerror",()=>errors.push("JavaScript runtime error"));
  await page.goto(origin);await page.locator(".map-actors canvas").waitFor();
  const login=async label=>{
   await page.getByRole("button",{name:"Đăng nhập",exact:true}).click();const dialog=page.getByRole("dialog");
   await dialog.getByLabel("Email",{exact:true}).fill(env["LOC_TEST_EMAIL_"+label]);
   await dialog.getByLabel("Mật khẩu",{exact:true}).fill(env["LOC_TEST_PASSWORD_"+label]);
   const response=page.waitForResponse(r=>new URL(r.url()).pathname==="/api/auth/session"&&r.status()===200);
   await dialog.locator("button.primary").filter({hasText:"Đăng nhập"}).click();
   const session=await (await response).json();assert.equal(session.status,"authenticated");
   await dialog.getByRole("button",{name:"Đăng xuất",exact:true}).waitFor();assert.equal(await dialog.locator("#account-password").count(),0);
   return session;
  };
  stage="login A and wallet";const a=await login("A");
  const dialog=page.getByRole("dialog");await dialog.getByRole("button",{name:"Tải lịch sử",exact:true}).click();
  await dialog.locator(".account-history-row").first().waitFor();await dialog.getByRole("img",{name:"Mã QR người chơi "+a.profile.publicId,exact:true}).waitFor();
  await page.screenshot({path:"docs/evidence/supabase-live/online-account-A-390.png",fullPage:true});
  await dialog.getByRole("button",{name:"Đóng",exact:true}).click();
  await page.getByRole("button",{name:"Sổ du xuân",exact:true}).click();await page.getByRole("dialog").getByText("Chữ đã xin",{exact:true}).waitFor();
  await page.getByRole("dialog").getByRole("button",{name:"Đóng",exact:true}).click();
  stage="logout and guest restoration";await page.getByRole("button",{name:"Tài khoản",exact:true}).click();await page.getByRole("dialog").getByRole("button",{name:"Đăng xuất",exact:true}).click();
  await page.getByRole("dialog").getByRole("button",{name:"Đóng",exact:true}).click();await page.getByRole("button",{name:"120 Xu Lộc, mở ví",exact:true}).waitFor();
  stage="login B isolation";const b=await login("B");assert.notEqual(a.profile.publicId,b.profile.publicId);
  await page.getByRole("dialog").getByRole("button",{name:"Đóng",exact:true}).click();
  await page.getByRole("button",{name:"Sổ du xuân",exact:true}).click();assert.equal(await page.getByRole("dialog").getByText("Chữ đã xin",{exact:true}).count(),0,"Account B must not inherit A's letters");
  await page.screenshot({path:"docs/evidence/supabase-live/online-account-B-isolation-390.png",fullPage:true});
  await page.getByRole("dialog").getByRole("button",{name:"Đóng",exact:true}).click();
  if(env.LOC_TEST_GAMEPLAY_UI==='1'){
   stage="real market reward via UI";
   await page.goto(origin+'/?scene=market');
   await page.getByText('Phiên chơi đã sẵn sàng.',{exact:false}).waitFor();
   const actions=['Lá dong','Gạo nếp','Nhân đậu và thịt','Gập lá','Buộc lạt'];
   for(let i=0;i<actions.length;i++){
    if(i===actions.length-1)await new Promise(done=>setTimeout(done,1100));
    const response=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/activity/action'&&r.status()===200);
    const settlement=i===actions.length-1?page.waitForResponse(r=>new URL(r.url()).pathname==='/api/activity/finish'&&r.status()===200):null;
    await page.getByRole('button',{name:actions[i],exact:true}).click();
    assert.equal((await(await response).json()).accepted,true);
    if(settlement){const receipt=await(await settlement).json();assert.equal(receipt.reward,5);assert.equal(receipt.balance,b.wallet.balance+5);await page.getByText('Máy chủ đã cộng 5 Xu Lộc',{exact:false}).waitFor();}
    else await page.getByText('Bước '+(i+2)+'/5',{exact:false}).waitFor();
   }
   await page.screenshot({path:'docs/evidence/wave4a/online-reward-market-B-390.png',fullPage:true});
  }
  if(env.LOC_TEST_SCENE_ART==='1'){
   stage="cached scene art after account hydration";
   await page.goto(origin+'/?scene=market');
   await page.locator('.server-reward').waitFor();
   await page.locator('.scene-painting').evaluate(image=>image.decode());
   await page.locator('.scene-load-status').waitFor({state:'hidden'});
   await page.screenshot({path:'docs/evidence/wave4a/online-market-art-ready-390.png',fullPage:true});
  }
  stage="live community and shop";const catalogResponse=page.waitForResponse(r=>new URL(r.url()).pathname==="/api/shop/catalog"&&r.status()===200);
  await page.goto(origin+"/community");const catalog=await(await catalogResponse).json();assert.equal(catalog.items.length,4);
  await page.getByRole("button",{name:"Cửa hàng",exact:true}).click();await page.getByRole("heading",{name:"Danh mục vật phẩm",exact:true}).waitFor();
  await page.getByText(catalog.items[0].display_name,{exact:true}).waitFor();assert.equal(await page.getByRole("button",{name:"Mua",exact:true}).count(),4);
  await page.screenshot({path:"docs/evidence/supabase-live/online-shop-390.png",fullPage:true});
  if(env.LOC_TEST_GAMEPLAY_UI==='1'){
   stage="owned reward inventory label";
   await page.getByRole('button',{name:'Không gian',exact:true}).click();
   await page.getByText('Bánh chưng khéo tay × 1',{exact:true}).waitFor();
   await page.screenshot({path:'docs/evidence/wave4a/online-inventory-B-390.png',fullPage:true});
  }
  assert.deepEqual(errors,[]);writeFileSync("docs/evidence/supabase-live/browser-verification.json",JSON.stringify({origin,status:"PASS",accounts:[{label:"A",publicId:a.profile.publicId},{label:"B",publicId:b.profile.publicId}],guestRestored:true,accountIsolation:true,realCatalogItems:catalog.items.length,qrRendered:true,historyRendered:true,gameplayUiTested:env.LOC_TEST_GAMEPLAY_UI==='1',cachedSceneArtTested:env.LOC_TEST_SCENE_ART==='1',ownedCollectibleLabelTested:env.LOC_TEST_GAMEPLAY_UI==='1',emailDeliveryTested:false,runtimeErrors:errors},null,2)+"\n");
 }catch{throw new Error("Real browser check failed at "+stage+"; private request details omitted");}
 finally{await browser.close();}
});
