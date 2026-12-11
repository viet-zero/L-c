import { appOrigin, readProviderConfig } from "./runtime-config";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ACCESS_COOKIE = "loc-access";
const REFRESH_COOKIE = "loc-refresh";
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };

export type ApiCode = "AUTH_REQUIRED" | "FORBIDDEN" | "INVALID_INPUT" | "NOT_FOUND" | "INSUFFICIENT_BALANCE" | "DAILY_LIMIT" | "IDEMPOTENCY_CONFLICT" | "RATE_LIMITED" | "UNAVAILABLE" | "INTERNAL";
export class ApiFault extends Error {
  constructor(readonly code: ApiCode, message: string, readonly status = 400) { super(message); }
}

export function apiError(error: unknown) {
  const requestId = crypto.randomUUID();
  const known = error instanceof ApiFault ? error : new ApiFault("INTERNAL", "Đã có lỗi hệ thống.", 500);
  console.error(JSON.stringify({ event: "api.error", requestId, code: known.code, status: known.status }));
  return NextResponse.json({ error: { code: known.code, message: known.message, requestId } }, { status: known.status, headers: { "Cache-Control": "no-store, private", "X-Request-Id": requestId } });
}
export function apiJson(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store, private" } });
}
export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  let expected: string;
  try { expected = appOrigin(request.url); } catch { throw new ApiFault("UNAVAILABLE", "Địa chỉ ứng dụng chưa được cấu hình.", 503); }
  if (!origin || origin !== expected) throw new ApiFault("FORBIDDEN", "Yêu cầu không cùng nguồn.", 403);
}

export function supabaseConfig() {
  try { return readProviderConfig(); }
  catch { throw new ApiFault("UNAVAILABLE", "Dịch vụ tài khoản chưa được cấu hình hợp lệ.", 503); }
}
type ProviderError = { message?: string; msg?: string; error_description?: string; code?: string; error_code?: string };
export async function providerRequest<T>(path: string, init: RequestInit = {}, accessToken?: string): Promise<T> {
  const { url, key } = supabaseConfig();
  let response: Response;
  try {
    response = await fetch(`${url}${path}`, { ...init, cache: "no-store", signal: init.signal ?? AbortSignal.timeout(10000), headers: {
      apikey: key, "Content-Type": "application/json", ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...init.headers,
    } });
  } catch { throw new ApiFault("UNAVAILABLE", "Không kết nối được dịch vụ trực tuyến.", 503); }
  const body = await response.json().catch(() => ({})) as T & ProviderError;
  if (!response.ok) throw providerFault(response.status, body);
  return body;
}
function providerFault(status: number, body: ProviderError): ApiFault {
  const message = body.error_code ?? (body.code && body.code !== "P0001" ? body.code : undefined) ?? body.message ?? body.msg ?? body.error_description ?? "provider_error";
  if (["invalid_credentials", "user_not_found", "invalid_grant"].includes(message)) return new ApiFault("AUTH_REQUIRED", "Email hoặc mật khẩu không đúng.", 401);
  if (message === "email_exists") return new ApiFault("INVALID_INPUT", "Email này đã được đăng ký.", 409);
  if (status === 429) return new ApiFault("RATE_LIMITED", "Bạn thao tác quá nhanh. Hãy thử lại sau.", 429);
  if (status >= 500) return new ApiFault("UNAVAILABLE", "Dịch vụ trực tuyến đang gián đoạn.", 503);
  if (message === "activity_not_completed") return new ApiFault("FORBIDDEN", "Máy chủ chưa xác nhận hoàn thành trò chơi.", 409);
  if (["activity_session_invalid", "activity_not_rewardable"].includes(message)) return new ApiFault("FORBIDDEN", "Phiên chơi không hợp lệ hoặc đã hết hạn.", 409);
  if (["activity_daily_cooldown", "activity_reward_daily_limit"].includes(message)) return new ApiFault("DAILY_LIMIT", "Bạn đã nhận thưởng hoạt động này hôm nay.", 429);
  if (message === "fishing_window_missed") return new ApiFault("INVALID_INPUT", "Phao đã trôi qua. Hãy bắt đầu lượt câu mới.", 409);
  if (message === "invalid_activity_event") return new ApiFault("INVALID_INPUT", "Bước chơi không hợp lệ.", 400);
  if (message.includes("insufficient_balance")) return new ApiFault("INSUFFICIENT_BALANCE", "Số dư không đủ.", 409);
  if (message.includes("insufficient_items")) return new ApiFault("INVALID_INPUT", "Kho không có đủ vật phẩm.", 409);
  if (message.includes("daily_limit")) return new ApiFault("DAILY_LIMIT", "Bạn đã đạt hạn mức hôm nay.", 429);
  if (message.includes("idempotency_conflict")) return new ApiFault("IDEMPOTENCY_CONFLICT", "Khóa giao dịch đã được dùng cho yêu cầu khác.", 409);
  if (message.includes("rate_limited")) return new ApiFault("RATE_LIMITED", "Bạn thao tác quá nhanh.", 429);
  if (["wallet_unavailable", "recipient_not_found", "item_not_found", "notification_not_found"].some(code => message.includes(code))) return new ApiFault("NOT_FOUND", "Không tìm thấy thông tin yêu cầu.", 404);
  if (["recipient_blocked", "item_not_tradeable", "friend_blocked"].some(code => message.includes(code))) return new ApiFault("FORBIDDEN", "Thao tác này hiện không được phép.", 403);
  if (status === 401 || status === 403) return new ApiFault(status === 401 ? "AUTH_REQUIRED" : "FORBIDDEN", "Bạn không thể thực hiện yêu cầu này.", status);
  return new ApiFault("INVALID_INPUT", message === "weak_password" ? "Mật khẩu chưa đáp ứng yêu cầu." : "Thông tin gửi lên chưa hợp lệ.", status >= 400 ? status : 400);
}

export type AuthUser = { id: string; email?: string; user_metadata?: Record<string, unknown> };
export type AuthContext = { user: AuthUser; accessToken: string };
type Session = { access_token: string; refresh_token: string; expires_in?: number; expires_at?: number };
export async function saveSession(session: Session) {
  const store = await cookies();
  const maxAge = Math.max(60, (session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 3600)) - Math.floor(Date.now() / 1000));
  store.set(ACCESS_COOKIE, session.access_token, { ...cookieOptions, maxAge });
  store.set(REFRESH_COOKIE, session.refresh_token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
}
export async function clearSession() {
  const store = await cookies();
  store.set(ACCESS_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  store.set(REFRESH_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}
export async function requireUser(): Promise<AuthContext> {
  const store = await cookies();
  let accessToken = store.get(ACCESS_COOKIE)?.value;
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!accessToken && !refreshToken) throw new ApiFault("AUTH_REQUIRED", "Bạn cần đăng nhập để tiếp tục.", 401);
  try {
    if (accessToken) return { user: await providerRequest<AuthUser>("/auth/v1/user", {}, accessToken), accessToken };
  } catch (error) {
    if (!(error instanceof ApiFault) || error.status !== 401) throw error;
  }
  if (!refreshToken) { await clearSession(); throw new ApiFault("AUTH_REQUIRED", "Phiên đăng nhập đã hết hạn.", 401); }
  try {
    const renewed = await providerRequest<Session>("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) });
    if (!renewed.access_token || !renewed.refresh_token) throw new ApiFault("AUTH_REQUIRED", "Phiên đăng nhập đã hết hạn.", 401);
    await saveSession(renewed);
    const user = await providerRequest<AuthUser>("/auth/v1/user", {}, renewed.access_token);
    accessToken = renewed.access_token;
    return { user, accessToken };
  } catch (error) {
    if (error instanceof ApiFault && error.status === 503) throw error;
    await clearSession();
    throw new ApiFault("AUTH_REQUIRED", "Phiên đăng nhập đã hết hạn.", 401);
  }
}
export async function rest<T>(path: string, accessToken: string, init: RequestInit = {}) { return providerRequest<T>(`/rest/v1/${path}`, init, accessToken); }
export async function rpc<T>(name: string, accessToken: string, args: Record<string, unknown> = {}) {
  return rest<T>(`rpc/${name}`, accessToken, { method: "POST", body: JSON.stringify(args) });
}
export function mapRpcError(error: unknown): never {
  if (error instanceof ApiFault) throw error;
  const message = error instanceof Error ? error.message : "";
  if (message.includes("insufficient_balance")) throw new ApiFault("INSUFFICIENT_BALANCE", "Số dư không đủ.", 409);
  if (message.includes("activity_not_completed")) throw new ApiFault("FORBIDDEN", "Máy chủ chưa xác nhận hoàn thành trò chơi.", 409);
  if (message.includes("activity_session_invalid") || message.includes("activity_not_rewardable")) throw new ApiFault("FORBIDDEN", "Phiên chơi không hợp lệ hoặc đã hết hạn.", 409);
  if (message.includes("activity_daily_cooldown") || message.includes("activity_reward_daily_limit")) throw new ApiFault("DAILY_LIMIT", "Bạn đã nhận thưởng hoạt động này hôm nay.", 429);
  if (message.includes("fishing_window_missed")) throw new ApiFault("INVALID_INPUT", "Phao đã trôi qua. Hãy bắt đầu lượt câu mới.", 409);
  if (message.includes("invalid_activity_event")) throw new ApiFault("INVALID_INPUT", "Bước chơi không hợp lệ.", 400);
  if (message.includes("daily_limit")) throw new ApiFault("DAILY_LIMIT", "Bạn đã đạt hạn mức hôm nay.", 429);
  if (message.includes("idempotency_conflict")) throw new ApiFault("IDEMPOTENCY_CONFLICT", "Khóa giao dịch đã được dùng cho yêu cầu khác.", 409);
  if (message.includes("rate_limited")) throw new ApiFault("RATE_LIMITED", "Bạn thao tác quá nhanh.", 429);
  if (message.includes("wallet_unavailable") || message.includes("recipient_not_found")) throw new ApiFault("NOT_FOUND", "Không tìm thấy tài khoản nhận.", 404);
  throw error;
}
export async function parseJson<T extends Record<string, unknown>>(request: Request): Promise<T> {
  try { const body = await request.json(); if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error(); return body as T; }
  catch { throw new ApiFault("INVALID_INPUT", "Nội dung JSON không hợp lệ.", 400); }
}
export function validEmail(value: unknown): value is string { return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
