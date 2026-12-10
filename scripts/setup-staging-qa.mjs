// Operator-only staging setup. Key values arrive on stdin and stay in memory.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes, randomUUID } from "node:crypto";
import process from "node:process";
import console from "node:console";
const projectRef = "btglolctzfhcuaaqugfj";
const origin = `https://${projectRef}.supabase.co`;
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = process.env;
if (env.LOC_ENVIRONMENT !== "staging" || env.LOC_TEST_PROJECT_REF !== projectRef || env.LOC_ALLOW_TEST_MUTATIONS !== projectRef || (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) !== origin) throw new Error("Refusing setup outside authorized staging");
if (process.argv.includes("--plan")) {
  console.log(JSON.stringify({ projectRef, accounts: 2, domain: "loc.invalid", operatorConfirmed: true, sendsEmail: false, grantsAdmin: false, passwords: "ignored .env.local only after success", privilegedKey: "stdin memory only", preservesDatabaseAndAudit: true }));
  process.exit(0);
}
if (env.LOC_APPROVE_CREATE_QA !== projectRef) throw new Error("Explicit approval for two persistent QA Auth accounts is required");
const names = ["LOC_TEST_EMAIL_A", "LOC_TEST_PASSWORD_A", "LOC_TEST_EMAIL_B", "LOC_TEST_PASSWORD_B"];
if (names.some(name => env[name])) { console.log(JSON.stringify({ skipped: true, reason: "Existing test credentials preserved" })); process.exit(0); }
let input = "";
for await (const chunk of process.stdin) input += chunk;
const at = [input.indexOf("{"), input.indexOf("[")].filter(i => i >= 0).sort((a, b) => a - b)[0];
let payload;
try { payload = JSON.parse(input.slice(at)); } catch { throw new Error("Expected structured key stream; no values printed"); }
const keys = Array.isArray(payload) ? payload : payload.api_keys ?? payload.keys ?? [];
const publicKey = keys.find(k => k.type === "publishable" && k.api_key?.startsWith("sb_publishable_"))?.api_key;
const serviceKey = keys.find(k => k.name === "service_role" && k.api_key?.split(".").length === 3)?.api_key;
if (!publicKey || !serviceKey) throw new Error("Expected usable publishable and operator keys in memory");
try { if (JSON.parse(Buffer.from(serviceKey.split(".")[1], "base64url").toString()).role !== "service_role") throw new Error(); } catch { throw new Error("Operator key must identify service_role"); }
const settings = await fetch(origin + "/auth/v1/settings", { headers: { apikey: publicKey }, signal: globalThis.AbortSignal.timeout(10000) });
if (!settings.ok) throw new Error("Publishable key failed the Auth connectivity check");
mkdirSync("test-results", { recursive: true });
const journalPath = "test-results/staging-qa-setup.private.json";
const journal = existsSync(journalPath) ? JSON.parse(readFileSync(journalPath, "utf8")) : (() => {
  const run = randomUUID();
  return { projectRef, run, accounts: ["A", "B"].map(label => ({ label, email: `loc-qa-${label.toLowerCase()}-${run.slice(0, 12)}@loc.invalid`, password: randomBytes(30).toString("base64url") })) };
})();
if (journal.projectRef !== projectRef || journal.accounts.some(a => !a.password || !a.email.endsWith("@loc.invalid"))) throw new Error("Unexpected private QA setup journal");
const save = () => writeFileSync(journalPath, JSON.stringify(journal), { mode: 0o600 });
save();
for (const account of journal.accounts) {
  if (account.id) continue;
  const response = await fetch(origin + "/auth/v1/admin/users", {
    method: "POST", signal: globalThis.AbortSignal.timeout(15000),
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: account.email, password: account.password, email_confirm: true, user_metadata: { display_name: `QA LỘC ${account.label}` }, app_metadata: { loc_staging_qa: true, loc_qa_run: journal.run } }),
  });
  if (!response.ok) throw new Error(`QA creation HTTP ${response.status}; local recovery journal retained privately`);
  const user = await response.json(); account.id = user.id ?? user.user?.id;
  if (typeof account.id !== "string" || !/^[0-9a-f-]{36}$/i.test(account.id)) throw new Error("Unexpected Auth receipt");
  save();
}
let local = readFileSync(".env.local", "utf8");
const assignments = { SUPABASE_PUBLISHABLE_KEY: publicKey };
for (const a of journal.accounts) { assignments[`LOC_TEST_EMAIL_${a.label}`] = a.email; assignments[`LOC_TEST_PASSWORD_${a.label}`] = a.password; }
for (const [name, value] of Object.entries(assignments)) {
  if (env[name]) continue;
  const pattern = new RegExp(`^${name}=.*$`, "m"); local = pattern.test(local) ? local.replace(pattern, `${name}=${value}`) : local.trimEnd() + `\n${name}=${value}\n`;
}
writeFileSync(".env.local", local, { mode: 0o600 });
const evidence = { projectRef, run: journal.run, accounts: journal.accounts.map(({ label, id }) => ({ label, id, operatorConfirmed: true, stagingQa: true })), publishableKeyVerified: true, emailDeliveryTested: false, adminGranted: false };
writeFileSync(journalPath, JSON.stringify(evidence), { mode: 0o600 });
mkdirSync("docs/evidence/supabase-live", { recursive: true });
writeFileSync("docs/evidence/supabase-live/qa-setup.json", JSON.stringify(evidence, null, 2) + "\n");
console.log(JSON.stringify({ projectRef, accountsReady: 2, credentials: "ignored .env.local", privilegedKeyPersisted: false, emailDeliveryTested: false, adminGranted: false }));
