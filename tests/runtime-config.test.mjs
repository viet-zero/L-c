import test from "node:test";
import assert from "node:assert/strict";
import { readProviderConfig, providerAvailable, appOrigin } from "../src/lib/runtime-config.ts";
import { checkConfig } from "../scripts/check-config.mjs";
const env = { LOC_ENVIRONMENT: "staging", APP_ORIGIN: "https://staging.example", SUPABASE_URL: "https://project.supabase.co", SUPABASE_ANON_KEY: "sb_publishable_fixture" };
test("runtime configuration rejects missing, placeholder, privileged or insecure provider credentials", () => {
  assert.ok(checkConfig(env).ok); assert.equal(providerAvailable({}), false);
  for (const key of ["sb_secret_fixture", "sb_publishable_REPLACE_ME", "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify({role:"service_role"})).toString("base64url") + ".signature"]) {
    assert.throws(() => readProviderConfig({ ...env, SUPABASE_ANON_KEY: key }));
  }
  assert.throws(() => readProviderConfig({...env,SUPABASE_URL:"http://public.example"}));
  assert.throws(() => readProviderConfig({...env,SUPABASE_URL:"https://name:password@project.supabase.co"}));
  assert.equal(appOrigin("https://spoof.example/path",env), "https://staging.example");
  assert.throws(() => appOrigin("https://spoof.example", {LOC_ENVIRONMENT:"production"}));
  assert.equal(appOrigin("http://localhost:3000"), "http://localhost:3000");
  assert.equal(appOrigin("https://spoof.example",{LOC_ENVIRONMENT:"staging",VERCEL_ENV:"preview",VERCEL_BRANCH_URL:"branch.example"}), "https://branch.example");
  const report = checkConfig({...env,NEXT_PUBLIC_OPENAI_API_KEY:"must-not-print-this"});
  assert.equal(report.ok,false); assert.ok(!JSON.stringify(report).includes("must-not-print-this"));
});

test("all supported publishable key names map to apikey configuration without leaking values", () => {
  for (const name of ["SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY"]) {
    const values={LOC_ENVIRONMENT:"staging",APP_ORIGIN:"https://staging.example",SUPABASE_URL:"https://btglolctzfhcuaaqugfj.supabase.co",[name]:"sb_publishable_fixture"};
    assert.equal(readProviderConfig(values).key,"sb_publishable_fixture");
    assert.ok(checkConfig(values).ok);
    assert.ok(!JSON.stringify(checkConfig(values)).includes("sb_publishable_fixture"));
  }
  assert.equal(checkConfig({...env,SUPABASE_PUBLISHABLE_KEY:"sb_publishable_other"}).ok,false);
});
