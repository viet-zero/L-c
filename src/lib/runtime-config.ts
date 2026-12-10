type Environment = Record<string, string | undefined>;
const loopback = (hostname: string) => ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
export function readProviderConfig(env: Environment = process.env) {
  const rawUrl = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || env.SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!rawUrl || !key || /YOUR_|CHANGE_ME|REPLACE_ME/.test(rawUrl + key)) throw new Error("provider_config_missing");
  let url: URL;
  try { url = new URL(rawUrl); } catch { throw new Error("provider_url_invalid"); }
  if (url.username || url.password || url.search || url.hash || (url.pathname !== "/" && url.pathname !== "")) throw new Error("provider_url_invalid");
  if (url.protocol !== "https:" && !(env.LOC_ENVIRONMENT !== "production" && url.protocol === "http:" && loopback(url.hostname))) throw new Error("provider_https_required");
  if (key.startsWith("sb_secret_")) throw new Error("privileged_provider_key_forbidden");
  if (key.split(".").length === 3) {
    try { const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()); if (payload.role !== "anon") throw new Error("privileged_provider_key_forbidden"); }
    catch { throw new Error("privileged_provider_key_forbidden"); }
  } else if (!key.startsWith("sb_publishable_")) throw new Error("public_provider_key_invalid");
  return { url: url.origin, key };
}
export function appOrigin(requestUrl: string, env: Environment = process.env) {
  const requested = new URL(requestUrl);
  const configured = env.APP_ORIGIN || (env.VERCEL_ENV === "preview" && (env.VERCEL_BRANCH_URL || env.VERCEL_URL) ? "https://" + (env.VERCEL_BRANCH_URL || env.VERCEL_URL) : undefined);
  if (!configured) {
    if (["staging", "production"].includes(env.LOC_ENVIRONMENT ?? "") || !loopback(requested.hostname)) throw new Error("app_origin_missing");
    return requested.origin;
  }
  const origin = new URL(configured);
  if (origin.username || origin.password || origin.search || origin.hash || origin.pathname !== "/") throw new Error("app_origin_invalid");
  if (origin.protocol !== "https:" && !(env.LOC_ENVIRONMENT !== "production" && loopback(origin.hostname) && origin.protocol === "http:")) throw new Error("app_https_required");
  return origin.origin;
}
export function providerAvailable(env: Environment = process.env) { try { readProviderConfig(env); return true; } catch { return false; } }
