import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
test("service worker keeps API, tokens and private responses out of shared caches", async () => {
  const handlers = {}; const saved = []; const fetches = []; let response;
  const caches = { open: async () => ({ put: async (key) => saved.push(typeof key === "string" ? key : key.url), addAll: async () => {} }), match: async () => new Response("anonymous") };
  const self = { location: { origin: "https://village.example" }, addEventListener: (name, fn) => { handlers[name] = fn; }, skipWaiting: async () => {} };
  vm.runInNewContext(readFileSync("public/sw.js","utf8"), { self, caches, URL, Response, fetch: async (...args) => { fetches.push(args); return response.clone(); } });
  for (const path of ["/api/wallet", "/api/auth/session", "/auth/callback?token_hash=secret", "/community", "/admin"]) {
    let intercepted = false; handlers.fetch({ request: new Request("https://village.example" + path), respondWith: () => {intercepted=true;} }); assert.equal(intercepted,false);
  }
  let pending; response = new Response("private account",{headers:{"Cache-Control":"no-store, private"}});
  handlers.fetch({request: new Request("https://village.example/assets/private.webp"),respondWith: task=>{pending=task;}}); await pending;
  assert.equal(saved.length,0);
  response = new Response('<html>anonymous</html>');
  let install; handlers.install({waitUntil: task=>{install=task;}}); await install;
  assert.equal(fetches.at(-1)[1].credentials,"omit"); assert.ok(saved.includes("/"));
  saved.length=0; let intercepted=false;
  handlers.fetch({request:new Request("https://village.example/assets/a.webp",{headers:{Authorization:"Bearer private"}}),respondWith:()=>{intercepted=true;}});
  assert.equal(intercepted,false); assert.equal(saved.length,0);
});
