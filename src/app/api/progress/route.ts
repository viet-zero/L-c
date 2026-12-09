import { apiError, apiJson, parseJson, requireSameOrigin, requireUser, rest, rpc } from "@/lib/supabase";
export async function GET() {
  try {
    const { user, accessToken } = await requireUser();
    const rows = await rest<Array<{ data: Record<string, unknown>; revision: number; updated_at: string }>>(`loc_progress?select=data,revision,updated_at&player_id=eq.${user.id}&limit=1`, accessToken);
    return apiJson(rows[0] ? { progress: rows[0].data, revision: rows[0].revision, updatedAt: rows[0].updated_at } : { progress: null, revision: 0, updatedAt: null });
  } catch (error) { return apiError(error); }
}
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await parseJson<{ progress?: unknown }>(request);
    if (!body.progress || typeof body.progress !== "object" || Array.isArray(body.progress) || JSON.stringify(body.progress).length > 60000) throw new Error("invalid_progress");
    const { accessToken } = await requireUser();
    const rows = await rpc<Array<{ data: Record<string, unknown>; revision: number; updated_at: string }>>("loc_sync_progress", accessToken, { progress_data: body.progress });
    return apiJson({ progress: rows[0]?.data ?? {}, revision: rows[0]?.revision ?? 0, updatedAt: rows[0]?.updated_at ?? null });
  } catch (error) { return apiError(error); }
}
