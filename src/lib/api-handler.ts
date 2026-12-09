import { NextResponse } from "next/server";
import { apiError, ApiFault, mapRpcError } from "./supabase";

export async function apiRoute<T>(work: () => Promise<T>, status = 200) {
  try { return NextResponse.json(await work(), { status, headers: { "Cache-Control": "no-store, private" } }); }
  catch (error) {
    try { mapRpcError(error); } catch (mapped) { return apiError(mapped); }
    return apiError(new ApiFault("INTERNAL", "Đã có lỗi hệ thống.", 500));
  }
}
export function uuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
