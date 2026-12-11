import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import test from "node:test";
import { setTimeout } from "node:timers/promises";
import { chromium } from "playwright-core";

async function openPort() {
  const socket = createServer();
  await new Promise((ready, fail) => { socket.once("error", fail); socket.listen(0, "127.0.0.1", ready); });
  const { port } = socket.address();
  await new Promise((done, fail) => socket.close(error => error ? fail(error) : done()));
  return port;
}

test("Edge: complete 14 guest activities, keep progress across skins and reload offline", { timeout: 120000 }, async () => {
  const port = await openPort();
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath,
    [resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(port)],
    { stdio: "ignore", windowsHide: true });
  let browser;
  try {
    for (let attempt = 0; ; attempt++) {
      const ready = await fetch(origin).then(res => res.ok).catch(() => false);
      if (ready) break;
      if (attempt === 150 || server.exitCode !== null) throw new Error("Next production build unavailable. Run npm run build first.");
      await setTimeout(100);
    }
    browser = await chromium.launch({ channel: process.env.LOC_BROWSER_CHANNEL || "msedge" });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const artifacts = process.env.LOC_TEST_ARTIFACTS || "test-results/screenshots";
    await mkdir(artifacts, { recursive: true });
    const capture = async name => {
      await page.locator(".scene-painting").evaluate(image => image.decode());
      await page.locator(".scene-load-status").waitFor({ state: "hidden" });
      await page.evaluate(() => {
        window.scrollTo(0, 0);
        const scene = document.querySelector(".location-scene");
        if (!scene) throw new Error("Activity scene is not open");
        const height = scene.scrollHeight;
        scene.dataset.captureOriginalStyle = scene.getAttribute("style") ?? "";
        Object.assign(scene.style, { position: "absolute", inset: "0 auto auto 0", height: `${height}px`, overflow: "visible" });
        scene.scrollTop = 0;
      });
      try {
        await page.locator(".location-scene").screenshot({ path: join(artifacts, `activity-${name}-390.png`), animations: "disabled" });
      } finally {
        await page.evaluate(() => {
          const scene = document.querySelector(".location-scene");
          if (!scene) return;
          const original = scene.dataset.captureOriginalStyle ?? "";
          if (original) scene.setAttribute("style", original); else scene.removeAttribute("style");
          delete scene.dataset.captureOriginalStyle;
        });
      }
    };
    await page.goto(origin);
    const events = await context.request.get(origin + "/api/events");
    assert.equal(events.headers()["cache-control"], "no-store");
    assert.ok(["active", "upcoming", "ended"].includes((await events.json()).status));
    await page.locator(".map-actors canvas").waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.getByLabel("Thời điểm trong làng").selectOption("day");
    await page.screenshot({ path: join(artifacts, "map-390.png"), fullPage: true });
    assert.equal(await page.locator(".map-layer button").count() >= 14, true);
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `map has horizontal overflow at ${width}px`);
      const header = await page.evaluate(() => {
        const nav = document.querySelector(".main-nav");
        const tools = document.querySelector(".header-tools");
        return {
          navOverflow: nav.scrollWidth > nav.clientWidth,
          toolsRight: tools.getBoundingClientRect().right,
          navItems: [...nav.children].map(item => { const box = item.getBoundingClientRect(); return [box.left, box.right]; }),
        };
      });
      assert.equal(header.navOverflow, false, `map navigation overflows at ${width}px`);
      assert.ok(header.toolsRight <= width, `header tools clip at ${width}px`);
      assert.ok(header.navItems.every(([left, right]) => left >= 0 && right <= width), `map navigation clips at ${width}px`);
      assert.equal(await page.locator(".map-layer button").count() >= 14, true);
      await page.screenshot({ path: join(artifacts, `map-${width}.png`), fullPage: true });
    }
    await page.setViewportSize({ width: 390, height: 844 });

    const scene = page.locator(".location-scene");
    const button = name => scene.getByRole("button", { name, exact: true });
    const press = name => button(name).click();
    const close = () => press("Về bản đồ");
    const shown = text => scene.getByText(text, { exact: true }).waitFor();
    const choices = async (...names) => { for (const name of names) await press(name); };

    await page.getByRole("button", { name: "Phóng to", exact: true }).click();
    assert.match(await page.locator(".map-layer").getAttribute("style"), /scale\(1\.25\)/);
    await page.getByRole("button", { name: "Đưa bản đồ về giữa", exact: true }).click();
    await page.getByRole("button", { name: "Chợ Tết · Gói bánh chưng", exact: true }).click();
    await choices("Lá dong", "Gạo nếp", "Nhân đậu và thịt", "Gập lá", "Buộc lạt");
    await shown("Bánh đã gói xong!");
    await press("Mở lì xì");
    await capture("market");
    assert.equal(await button("Đã nhận hôm nay").isDisabled(), true);
    await press("Nhà Ông Đồ ↗");
    await press("An");
    await shown("Giữ cho lòng bình an giữa những thay đổi.");
    await capture("letters");
    await press("Long Ngư Hồ ↗");
    await scene.locator(".scene-painting").evaluate(image => image.decode());
    await scene.locator(".scene-field").evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
    });
    await page.screenshot({ path: join(artifacts, "fishing-390.png") });
    await press("Thả cần ở đây");
    await press("Đang đợi cá · Kéo sớm sẽ hụt");
    await press("Cá bơi mất · Thử lại");
    await press("Kéo cần!");
    await press("Đưa vào hồ cá");
    await capture("fishing");
    await press("Mang lời cá đến Bến Hoa Đăng ↗");
    assert.ok((await scene.getByLabel("Điều ước của bạn").inputValue()).startsWith("Chúc"));
    await scene.getByLabel("Gắn chữ An lên đèn").check();
    await press("Thả hoa đăng");
    await shown("✦ Dấu Du Xuân");
    await capture("lantern");
    await close();

    await page.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
    assert.equal(await page.locator(".stop-card").count(), 14);
    const visit = action => page.locator(".stop-card").filter({ hasText: action }).click();

    await visit("Gõ trống múa lân");
    await press("Xem nhịp mẫu");
    await choices("Tùng", "Cắc", "Tùng", "Tùng", "Cắc");
    await shown("Lân đã vào sân! Bạn nhận một trống lân lưu niệm.");
    await capture("lion");
    await close();
    await visit("Treo điều ước");
    await scene.getByLabel("Điều ước của bạn").fill("Gặp lại bạn cũ");
    await press("Buộc dải lụa");
    await shown("Dải lụa đã treo trên cành đào.");
    await capture("tree");
    await close();
    await visit("Rút quẻ Khai Xuân");
    await press("Chạm ống xăm");
    await shown("QUẺ SÁNG TÁC");
    await press("Dùng AI giải nghĩa");
    await shown("AI chưa sẵn sàng; đang dùng lời giải nghĩa tĩnh.");
    await press("☆ Lưu yêu thích");
    await press("Xin xăm & quẻ vui theo chủ đề");
    await press("Xin xăm sáng tác");
    await press("Lắc ống và rút quẻ");
    await scene.locator(".overline").filter({ hasText: "NỘI DUNG SÁNG TÁC" }).waitFor();
    await press("Dùng AI giải nghĩa");
    await shown("AI chưa sẵn sàng; đang dùng lời giải nghĩa tĩnh.");
    await scene.getByRole("heading", { name: "Lịch sử quẻ" }).waitFor();
    await press("Tarot vui LỘC · 78 lá sáng tác");
    await press("Rút một lá Tarot");
    await scene.locator(".tarot-result svg").waitFor();
    await scene.getByText("TAROT VUI · TRANH SÁNG TÁC", { exact: true }).waitFor();
    await press("Dùng AI giải nghĩa");
    await shown("AI chưa sẵn sàng; đang dùng lời giải nghĩa tĩnh.");
    await press("Ba lá · tình huống / góc nhìn / bước nhỏ");
    await press("Rút trải bài ba lá");
    assert.equal(await scene.locator(".tarot-result article").count(), 3);
    await press("Chia sẻ trải bài");
    await scene.getByRole("button", { name: /Lưu yêu thích/ }).first().click();
    await press("Gieo 3 đồng xu · 6 hào");
    for (let i = 1; i <= 6; i++) await press(`Gieo hào ${i}/6`);
    await scene.getByRole("heading", { name: /Quẻ \d+ ·/ }).waitFor();
    await page.screenshot({ path: join(artifacts, "fortune-390.png") });
    await capture("fortune");
    await press("Rút chỉ đỏ · vui");
    await press("Rút số duyên vui");
    await press("Chia sẻ thiệp");
    await close();
    await visit("Lắc cây tài lộc");
    await press("Chạm cây tài lộc");
    await button("Chia sẻ lời chúc").waitFor();
    await capture("luck");
    await close();
    await visit("Thắp hương tượng trưng");
    await press("Chạm lư hương");
    await scene.locator(".scene-smoke").waitFor({ state: "attached" });
    await choices("Dâng hoa", "Thỉnh chuông", "Thắp nến", "Thả hoa đăng");
    await scene.getByText(/Đã thực hiện 5\/5 nghi thức/).waitFor();
    await capture("incense");
    await close();
    await visit("Chơi bầu cua");
    await choices("Cua", "Bắt đầu ván");
    for (let i = 1; i <= 3; i++) await press(`Lắc ba mặt · lượt ${i}`);
    await scene.getByText(/Kết thúc ván · \d+ điểm/).waitFor();
    await capture("bau");
    await close();
    await visit("Nối lời ngày hội");
    await press("Bắt đầu · 0/2 điểm");
    await choices("Mời người ngồi lại", "Hẹn người mùa xuân");
    await shown("Bạn đã nhận dải lụa ngày hội.");
    await capture("lim");
    await close();
    await visit("Ghép thẻ Bài Chòi");
    await press("Bắt đầu · 0/2 điểm");
    await choices("Bánh chưng", "Cây nêu");
    await shown("Bạn đã nhận thẻ chòi xuân.");
    await capture("choi");
    await close();
    await visit("Chăm Bé Mùi");
    await press("Cho ăn");
    await shown("Lượt chăm sóc 1");
    await page.screenshot({ path: join(artifacts, "pet-390.png") });
    await capture("pet");
    await close();
    await visit("Tìm bảo vật");
    await press("Bắt đầu · 0/2 điểm");
    await choices("Dưới đèn lồng", "Cạnh cây nêu");
    await shown("Bạn đã nhận đèn lồng cổng làng.");
    await capture("treasure");
    for (const name of ["market","letters","fishing","lantern","lion","tree","fortune","luck","incense","bau","lim","choi","pet","treasure"]) {
      assert.ok((await stat(join(artifacts, `activity-${name}-390.png`))).size > 20_000, `missing screenshot for ${name}`);
    }
    await close();

    await page.getByText("14/14", { exact: true }).waitFor();
    const utility = name => page.getByRole("button", { name, exact: true });
    const dialog = page.getByRole("dialog");
    await utility("Tùy chọn").first().click();
    await dialog.getByLabel(/Khung cảnh làng/).selectOption("lakeside");
    await dialog.getByLabel(/Nhạc nền/).check();
    await dialog.getByLabel(/Không gian nhạc/).selectOption("festival");
    await dialog.getByLabel("Âm lượng nhạc nền").fill("30");
    await dialog.getByLabel(/Hiệu ứng âm thanh/).check();
    await dialog.getByLabel("Âm lượng hiệu ứng").fill("70");
    await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
    await page.getByText("Làng Xuân ven hồ", { exact: true }).waitFor();
    await page.getByLabel("Thời điểm trong làng").selectOption("night");
    await visit("Câu nguyện ước");
    assert.match(await scene.locator(".scene-painting").getAttribute("src"), /scene-pond-night/);
    await scene.locator(".scene-painting").evaluate(image => image.decode());
    await page.screenshot({ path: join(artifacts, "pond-night-390.png") });
    await close();
    assert.equal(await scene.count(), 0);
    await page.reload();
    await page.getByText("Đã nhận Dấu Du Xuân", { exact: true }).waitFor();
    await utility("Sổ du xuân").click();
    await dialog.getByRole("button", { name: "Điều ước", exact: true }).click();
    await dialog.getByText("Bến Hoa Đăng · Chữ An", { exact: true }).waitFor();
    await dialog.getByRole("button", { name: "Hồ cá", exact: true }).click();
    await dialog.getByText(/Đã gặp 1\/15/).waitFor();
    await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload();
    await page.getByText("Đã nhận Dấu Du Xuân", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
    await visit("Câu nguyện ước");
    await scene.locator(".scene-painting").evaluate(image => image.decode());
    await press("Thả cần ở đây"); await press("Kéo cần!"); await press("Thả về hồ");
    await close();
    await context.setOffline(false);
    for (const [width, height] of [[320,740],[390,844],[768,1024],[1440,1000],[844,390]]) {
      await page.setViewportSize({ width, height });
      await page.goto(origin);
      await page.locator(".map-actors canvas").waitFor();
      await page.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
      await page.locator(".stop-card").filter({ hasText: "Câu nguyện ước" }).click();
      await page.locator(".location-scene").waitFor();
      await page.locator(".scene-painting").evaluate(image => image.decode());
      const layout = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        header: [...document.querySelectorAll(".scene-bar > *")].map(el => {
          const box = el.getBoundingClientRect(); return [box.left, box.right];
        }),
        art: document.querySelector(".scene-landscape")?.getBoundingClientRect().width ?? 0,
      }));
      assert.ok(layout.width <= width, `scene has horizontal overflow at ${width}px`);
      assert.ok(layout.header.every(([left, right]) => left >= 0 && right <= width), `scene header clips at ${width}px`);
      assert.ok(layout.header.slice(0, -1).every((box, index) => box[1] <= layout.header[index + 1][0]), `scene header controls overlap at ${width}px`);
      assert.ok(layout.art > 0 && layout.art <= width, `scene art is outside the viewport at ${width}px`);
      if (width === 320) await page.screenshot({ path: join(artifacts, "scene-fortune-320.png"), fullPage: true });
      await page.getByRole("button", { name: "Về bản đồ", exact: true }).click();
    }
    await context.close();
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const desktopPage = await desktop.newPage();
    desktopPage.on("pageerror", error => errors.push(error.message));
    await desktopPage.goto(origin);
    await desktopPage.locator(".map-actors canvas").waitFor();
    await desktopPage.screenshot({ path: join(artifacts, "map-desktop.png") });
    // Browser back works even when the initial page had no scene query.
    await desktopPage.locator(".stop-card").filter({ hasText: "Xin chữ đầu xuân" }).click();
    await desktopPage.goBack();
    await desktopPage.locator(".location-scene").waitFor({ state: "detached" });
    await desktopPage.goto(origin + "/?scene=not-real");
    await desktopPage.getByText("Không tìm thấy cảnh này. Đã trở về bản đồ làng.", { exact: true }).waitFor();
    await desktopPage.goto(origin);
    await desktopPage.locator(".map-actors canvas").waitFor();
    await desktopPage.screenshot({ path: join(artifacts, "map-1440.png"), fullPage: true });
    await desktop.close();
    // API fixtures exercise client isolation only; they are never used by production code.
    const fixtureContext = await browser.newContext({ viewport:{width:390,height:844}, serviceWorkers:"block" });
    const fixturePage = await fixtureContext.newPage();
    const guest = {coins:120,letters:["Guest"],wishes:[{text:"Guest private",place:"Tree"}]};
    await fixturePage.addInitScript(value=>localStorage.setItem("loc-progress-v2",JSON.stringify(value)),guest);
    let identity = "A", imports = 0;
    await fixturePage.route("**/api/**",async route=>{
      const url=new URL(route.request().url()); const path=url.pathname;
      const profile={id:identity,publicId:identity==="A"?"11111111":"22222222",displayName:"Account "+identity,avatarId:"spring-01"};
      let value={};
      if(path==="/api/auth/session") value={status:identity?"authenticated":"guest",onlineAvailable:true,profile,wallet:{balance:120}};
      else if(path==="/api/auth/logout") {identity="";value={signedOut:true};}
      else if(path==="/api/wallet/daily") value={claimed:true,balance:140};
      else if(path==="/api/progress") value={progress:{letters:[identity+" riêng"],wishes:[]},revision:1};
      else if(path==="/api/progress/import") {imports++;value={imported:true,progress:{letters:["A riêng","Guest"],wishes:[]},revision:1};}
      else if(path==="/api/events") value={config:{start:"2027-01-01T00:00:00Z",end:"2027-02-01T00:00:00Z",timezone:"Asia/Ho_Chi_Minh"},serverNow:"2026-12-10T00:00:00Z"};
      await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(value)});
    });
    await fixturePage.goto(origin);
    await fixturePage.getByRole("button",{name:"Tài khoản",exact:true}).waitFor();
    await fixturePage.waitForFunction(()=>Boolean(localStorage.getItem("loc-guest-owner:"+localStorage.getItem("loc-guest-id")))) ;
    const originalGuest=await fixturePage.evaluate(()=>localStorage.getItem("loc-progress-v2"));
    assert.deepEqual(JSON.parse(originalGuest).letters,["Guest"]);
    await fixturePage.locator(".stop-card").filter({hasText:"Gói bánh chưng"}).click();
    await fixturePage.getByRole("button",{name:"Mở lì xì",exact:true}).click();
    await fixturePage.getByText("Máy chủ đã xác nhận lì xì 20 Xu Lộc.",{exact:true}).waitFor();
    await fixturePage.getByRole("button",{name:"Về bản đồ",exact:true}).click();
    await fixturePage.getByRole("button",{name:"140 Xu Lộc, mở ví",exact:true}).waitFor();
    await fixturePage.getByRole("button",{name:"Tài khoản",exact:true}).click();
    await fixturePage.getByRole("button",{name:"Đăng xuất",exact:true}).click();
    await fixturePage.getByRole("dialog").getByRole("button",{name:"Đóng",exact:true}).click();
    assert.equal(await fixturePage.evaluate(()=>localStorage.getItem("loc-progress-v2")),originalGuest);
    identity="B";
    await fixturePage.reload();
    await fixturePage.getByRole("button",{name:"Tài khoản",exact:true}).waitFor();
    await fixturePage.getByRole("button",{name:"Sổ du xuân",exact:true}).click();
    await fixturePage.getByText("Chữ đã xin",{exact:true}).waitFor();
    await fixturePage.getByRole("dialog").getByText(/B riêng/).waitFor();
    assert.ok(!(await fixturePage.getByRole("dialog").textContent()).includes("A riêng"));
    assert.equal(imports,1);
    await fixturePage.screenshot({path:join(artifacts,"account-isolation-fixture-390.png")});
    await fixtureContext.close();


    const quality = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const qualityPage = await quality.newPage();
    qualityPage.on("pageerror", error => errors.push(error.message));
    await qualityPage.route("**/assets/activity-tree-wish.webp", async route => {
      await setTimeout(900);
      await route.continue();
    });
    await qualityPage.goto(origin);
    await qualityPage.locator(".map-actors canvas").waitFor();
    await qualityPage.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
    await qualityPage.locator(".stop-card").filter({ hasText: "Treo điều ước" }).click();
    await qualityPage.getByText("Đang mở cảnh…", { exact: true }).waitFor();
    await qualityPage.locator(".scene-painting").evaluate(image => image.decode());
    await qualityPage.getByRole("button", { name: "Buộc dải lụa", exact: true }).waitFor();
    await qualityPage.screenshot({ path: join(artifacts, "slow-load-tree-390.png"), fullPage: true });
    await qualityPage.unroute("**/assets/activity-tree-wish.webp");

    await qualityPage.route("**/assets/activity-hoi-lim.webp", route => route.abort());
    await qualityPage.goto(origin);
    await qualityPage.locator(".map-actors canvas").waitFor();
    await qualityPage.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
    await qualityPage.locator(".stop-card").filter({ hasText: "Nối lời ngày hội" }).click();
    await qualityPage.waitForFunction(() => document.querySelector(".scene-painting")?.getAttribute("src")?.includes("lang-xuan-island.webp"));
    await qualityPage.locator(".scene-painting").evaluate(image => image.decode());
    await qualityPage.getByRole("button", { name: "Bắt đầu · 0/2 điểm", exact: true }).waitFor();
    await qualityPage.screenshot({ path: join(artifacts, "asset-fallback-390.png"), fullPage: true });
    await quality.close();
    assert.deepEqual(errors, []);
  } finally {
    try {
      await browser?.close();
    } finally {
      if (server.exitCode === null && server.signalCode === null) {
        await new Promise(resolveExit => {
          server.once("close", resolveExit);
          if (!server.kill()) resolveExit();
        });
      }
    }
  }
});
