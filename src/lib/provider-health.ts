import { readProviderConfig } from "./runtime-config";

type Check = "reachable" | "unauthorized" | "schema-missing" | "denied" | "unavailable";
// Anonymous, read-only probes. Never return provider bodies, key values or player records.
export async function probeProvider(env: Record<string, string | undefined> = process.env, send: typeof fetch = fetch) {
  const { url, key } = readProviderConfig(env);
  async function check(path: string, database = false): Promise<Check> {
    try {
      const response = await send(url + path, { cache: "no-store", signal: AbortSignal.timeout(3000), headers: { apikey: key } });
      if (response.ok) return "reachable";
      if (response.status === 401) return "unauthorized";
      if (response.status === 403) return "denied";
      if (database && response.status === 404) {
        const body = await response.json().catch(() => ({}));
        if (body?.code === "PGRST205" || body?.code === "42P01") return "schema-missing";
      }
      return "unavailable";
    } catch { return "unavailable"; }
  }
  const [auth, catalog] = await Promise.all([
    check("/auth/v1/settings"),
    check("/rest/v1/loc_item_catalog?select=item_id&enabled=eq.true&limit=1", true),
  ]);
  return { projectHost: new URL(url).hostname, auth, catalog, anonymousChecksPassed: auth === "reachable" && catalog === "reachable" };
}
