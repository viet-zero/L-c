import { existsSync } from "node:fs";
import { readProviderConfig, appOrigin } from "../src/lib/runtime-config.ts";
export function checkConfig(env = process.env) {
  const problems = [];
  const names = ["LOC_ENVIRONMENT", "APP_ORIGIN", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY", "OPENAI_API_KEY", "OPENAI_MODEL", "SUPABASE_SERVICE_ROLE_KEY", "AI_RATE_LIMIT_HMAC_KEY", "VERCEL_ENV", "VERCEL_BRANCH_URL", "VERCEL_URL"];
  const variables = Object.fromEntries(names.map(name => [name, env[name] ? "present" : "unset"]));
  if (!["development", "staging", "production"].includes(env.LOC_ENVIRONMENT)) problems.push("LOC_ENVIRONMENT must be development, staging or production");
  try { readProviderConfig(env); } catch (e) { problems.push(e.message); }
  try { appOrigin("https://configuration-check.invalid", env); } catch { problems.push("APP_ORIGIN must be an explicit valid origin"); }
  if (env.LOC_ENVIRONMENT !== "development" && !(env.APP_ORIGIN?.startsWith("https://") || (env.VERCEL_ENV === "preview" && (env.VERCEL_BRANCH_URL || env.VERCEL_URL)))) problems.push("Hosted environments require HTTPS APP_ORIGIN");
  if (Boolean(env.OPENAI_API_KEY) !== Boolean(env.OPENAI_MODEL)) problems.push("Set both optional AI variables, or neither");
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_URL !== env.SUPABASE_URL) problems.push("Supabase URL aliases disagree");
  const configuredKeys = ["SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY", "SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"].map(name => env[name]).filter(Boolean);
  if (new Set(configuredKeys).size > 1) problems.push("Supabase key aliases disagree; configure one canonical public key variable");
  for (const name of Object.keys(env)) if (name.startsWith("NEXT_PUBLIC_") && /SECRET|PASSWORD|SERVICE_ROLE|OPENAI_API_KEY/.test(name)) problems.push("Forbidden public secret variable: " + name);
  return { ok: !problems.length, variables, problems };
}
if (process.argv[1]?.endsWith("check-config.mjs")) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const result = checkConfig(); console.log(JSON.stringify(result, null, 2)); process.exitCode = result.ok ? 0 : 1;
}
