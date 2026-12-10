import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const bad = new Set();
function scan(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, item.name); if (item.isDirectory()) { scan(file); continue; }
    if (!/\.(js|json|map|html)$/.test(file)) continue;
    const body = readFileSync(file, "utf8");
    if (/sb_secret_[A-Za-z0-9_-]+/.test(body) || /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/.test(body)) bad.add(file);
    for (const token of body.matchAll(/eyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+/g)) {
      try { if (JSON.parse(Buffer.from(token[1], "base64url").toString()).role === "service_role") bad.add(file); } catch { /* Not a JWT payload. */ }
    }
    for (const name of ["OPENAI_API_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_DB_PASSWORD", "LOC_TEST_PASSWORD_A", "LOC_TEST_PASSWORD_B"]) {
      if (process.env[name]?.length >= 8 && body.includes(process.env[name])) bad.add(file);
    }
  }
}
scan(".next/static");
console.log(JSON.stringify({ ok: !bad.size, checked: "client static bundle", filesWithPossibleSecret: [...bad] }));
process.exitCode = bad.size ? 1 : 0;
