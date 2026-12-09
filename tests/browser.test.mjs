import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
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
    browser = await chromium.launch({ channel: "msedge" });
    console.log(`Browser: Edge ${browser.version()} / Windows; mobile viewport 390x844 and desktop 1440x1000; emulation only.`);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const artifacts = process.env.LOC_TEST_ARTIFACTS || "docs/evidence/screenshots";
    await mkdir(artifacts, { recursive: true });
    await page.addInitScript(() => {
      if (window.DeviceMotionEvent) Object.defineProperty(window.DeviceMotionEvent, "requestPermission", { value: async () => "denied", configurable: true });
    });
    await page.goto(origin);
    const wallet = await context.request.get(origin + "/api/wallet");
    assert.equal(wallet.status(), 401);
    assert.match(wallet.headers()["cache-control"], /no-store/);
    const crossOrigin = await context.request.post(origin + "/api/auth/login", { headers: { Origin: "https://invalid.example" }, data: {} });
    assert.equal(crossOrigin.status(), 403);
    const events = await context.request.get(origin + "/api/events");
    assert.equal(events.headers()["cache-control"], "no-store");
    assert.ok(["active", "upcoming", "ended"].includes((await events.json()).status));
    await page.locator(".map-actors canvas").waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.getByLabel("Thời điểm trong làng").selectOption("day");
    await page.screenshot({ path: join(artifacts, "map-390.png") });
    assert.equal(await page.locator(".map-pin").count(), 14);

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
    assert.equal(await button("Đã nhận hôm nay").isDisabled(), true);
    await press("Nhà Ông Đồ ↗");
    await press("An");
    await shown("Giữ cho lòng bình an giữa những thay đổi.");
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
    await press("Mang lời cá đến Bến Hoa Đăng ↗");
    assert.ok((await scene.getByLabel("Điều ước của bạn").inputValue()).startsWith("Chúc"));
    await scene.getByLabel("Gắn chữ An lên đèn").check();
    await press("Thả hoa đăng");
    await shown("✦ Dấu Du Xuân");
    await close();

    await page.getByRole("button", { name: "Xem mọi điểm dừng", exact: false }).click();
    assert.equal(await page.locator(".stop-card").count(), 14);
    const visit = action => page.locator(".stop-card").filter({ hasText: action }).click();

    await visit("Gõ trống múa lân");
    await press("Xem nhịp mẫu");
    await choices("Tùng", "Cắc", "Tùng", "Tùng", "Cắc");
    await shown("Lân đã vào sân! Bạn nhận một trống lân lưu niệm.");
    await close();
    await visit("Treo điều ước");
    await scene.getByLabel("Điều ước của bạn").fill("Gặp lại bạn cũ");
    await press("Buộc dải lụa");
    await shown("Dải lụa đã treo trên cành đào.");
    await close();
    await visit("Rút quẻ Khai Xuân");
    await press("Chạm ống xăm");
    await shown("QUẺ SÁNG TÁC · KHÔNG PHẢI DỰ ĐOÁN");
    await press("Gieo 3 đồng xu · 6 hào");
    for (let i = 1; i <= 6; i++) await press(`Gieo hào ${i}/6`);
    await scene.getByRole("heading", { name: /Mã cấu trúc \d+/ }).waitFor();
    await page.screenshot({ path: join(artifacts, "fortune-390.png") });
    await press("Rút chỉ đỏ · vui");
    await press("Rút số duyên vui");
    await press("Chia sẻ thiệp");
    await close();
    await visit("Lắc cây tài lộc");
    await press("Dùng cảm biến lắc");
    await scene.getByText("Cảm biến chưa sẵn sàng. Bạn có thể dùng nút chạm.", { exact: true }).waitFor();
    await press("Chạm cây tài lộc");
    await button("Chia sẻ lời chúc").waitFor();
    await close();
    await visit("Thắp hương tượng trưng");
    await press("Chạm lư hương");
    await scene.locator(".scene-smoke").waitFor({ state: "attached" });
    await choices("Dâng hoa", "Thỉnh chuông", "Thắp nến", "Thả hoa đăng");
    await scene.getByText(/Đã thực hiện 5\/5 nghi thức/).waitFor();
    await close();
    await visit("Chơi bầu cua");
    await choices("🦀 Cua", "Lắc ba mặt");
    await scene.getByText(/Trùng hình Cua trên/).waitFor();
    await close();
    await visit("Nối lời ngày hội");
    await choices("Mời người ngồi lại", "Hẹn người mùa xuân");
    await shown("Bạn đã nhận dải lụa ngày hội.");
    await close();
    await visit("Ghép thẻ Bài Chòi");
    await choices("Bánh chưng", "Cây nêu");
    await shown("Bạn đã nhận thẻ chòi xuân.");
    await close();
    await visit("Chăm Bé Mùi");
    await press("Cho ăn");
    await shown("Lượt chăm sóc 1");
    await page.screenshot({ path: join(artifacts, "pet-390.png") });
    await close();
    await visit("Tìm bảo vật");
    await choices("Dưới đèn lồng", "Cạnh cây nêu");
    await shown("Bạn đã nhận đèn lồng cổng làng.");
    await close();

    await page.getByText("14/14", { exact: true }).waitFor();
    const utility = name => page.getByRole("button", { name, exact: true });
    const dialog = page.getByRole("dialog");
    const savedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem("loc-progress-v2")));
    await utility("Tùy chọn").first().click();
    await dialog.getByLabel(/Khung cảnh làng/).selectOption("lakeside");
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
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("loc-progress-v2"))), savedProgress);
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
    await desktop.close();
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.kill();
  }
});
