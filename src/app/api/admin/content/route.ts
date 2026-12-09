import { apiRoute, requireAdmin } from "@/lib/api-handler";
import { requireSameOrigin, requireUser, rest, rpc } from "@/lib/supabase";

export async function GET(request: Request) {
  return apiRoute(async () => {
    const { accessToken } = await requireAdmin();
    const url = new URL(request.url);
    const filters = new URLSearchParams({ select: "id,content_type,content_key,version,status,payload,created_by,created_at", order: "content_type,content_key,version.desc", limit: "500" });
    if (url.searchParams.has("type")) filters.set("content_type", `eq.${url.searchParams.get("type")}`);
    return rest(`loc_admin_content?${filters}`, accessToken);
  });
}
export async function POST(request: Request) {
  return apiRoute(async () => {
    requireSameOrigin(request);
    const { accessToken } = await requireAdmin();
    const body = await request.json() as { type?: unknown; key?: unknown; payload?: unknown };
    if (typeof body.type !== "string" || typeof body.key !== "string" || !body.payload || typeof body.payload !== "object" || Array.isArray(body.payload)) throw new Error("invalid_admin_content");
    const version = await rpc<number>("loc_admin_write", accessToken, { content_kind: body.type, content_slug: body.key, content: body.payload });
    return { version };
  }, 201);
}
export async function PATCH(request: Request) {
  return apiRoute(async () => {
    requireSameOrigin(request);
    const { accessToken } = await requireAdmin();
    const body = await request.json() as { action?: unknown; type?: unknown; key?: unknown; version?: unknown };
    if (!['publish','rollback'].includes(String(body.action)) || typeof body.type !== 'string' || typeof body.key !== 'string' || !Number.isSafeInteger(body.version)) throw new Error("invalid_admin_action");
    const fn = body.action === "publish" ? "loc_admin_publish" : "loc_admin_rollback";
    await rpc(fn, accessToken, { content_kind: body.type, content_slug: body.key, target_version: body.version });
    return { publishedVersion: body.version };
  });
}
