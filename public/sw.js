const cacheName = "loc-lang-xuan-v5-online-privacy";
const publicResponse = response => response.ok && !/private|no-store/i.test(response.headers.get("Cache-Control") ?? "");
const assets = [
  "lang-xuan-island.webp", "lang-xuan.webp", "market.webp", "letters.webp", "lion.webp", "lantern.webp",
  "loc-player.webp", "loc-goat.webp", "loc-scholar.webp", "loc-vendor.webp", "loc-192.png", "loc-512.png",
  "scene-fortune.webp", "scene-fishing.webp", "scene-incense.webp", "scene-luck.webp", "scene-pond-night.webp",
  "fish-atlas.webp", "npc-atlas.webp", "props-atlas.webp", "items-atlas.webp", "ui-frame.svg",
].map(name => "/assets/" + name);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(async cache => {
    await cache.addAll(["/loc.webmanifest", ...assets]);
    const page = await fetch("/", { credentials: "omit", cache: "no-store" });
    if (!publicResponse(page)) throw new Error("Could not cache the village");
    await cache.put("/", page.clone());
    const html = await page.text();
    const chunks = Array.from(new Set(
      Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g), match => match[1])
    ));
    await cache.addAll(chunks);
    await self.skipWaiting();
  }));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(async keys => {
    await Promise.all(keys.filter(key => key.startsWith("loc-lang-xuan-") && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  }));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== "GET" || request.headers.has("Authorization")) return;
  // Auth responses, account data, wallet, and all transaction APIs must remain network-only.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;
  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith(fetch(request).then(async response => {
      if (!url.search && publicResponse(response)) await (await caches.open(cacheName)).put("/", response.clone());
      return response;
    }).catch(async () => (await caches.match("/")) ?? Response.error()));
    return;
  }
  if (!url.pathname.startsWith("/_next/static/") && !url.pathname.startsWith("/assets/")) return;
  event.respondWith(caches.match(request).then(cached => cached ?? fetch(request).then(async response => {
    if (publicResponse(response)) await (await caches.open(cacheName)).put(request, response.clone());
    return response;
  })));
});
