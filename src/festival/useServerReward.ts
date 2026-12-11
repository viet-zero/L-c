"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ActivityId } from "@/contracts/loc";

type Status = { kind: "ready" | "pending" | "success" | "error"; message: string; retryable?: boolean };
export type ServerActionResult = { accepted: boolean; waitMs?: number };
type StartReply = { nonce: string; expiresAt: string };
type EventReply = { accepted: boolean; completed: boolean; waitMs: number };
type FinishReply = { balance: number; reward: number; itemId: string | null; replayed: boolean };
class ResponseFault extends Error { constructor(message: string, readonly status: number) { super(message); } }

async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new ResponseFault(result?.error?.message ?? "Giao dịch thưởng đang gián đoạn.", response.status);
  return result as T;
}

export function useServerReward(activityId: ActivityId, ownerId: string | null, online: boolean, onBalance?: (balance: number) => void) {
  const start = useRef<Promise<string> | null>(null);
  const completedNonce = useRef<string | null>(null);
  const generation = useRef(0);
  const scope = `${ownerId ?? "guest"}:${online ? "online" : "offline"}`;
  const scopeRef = useRef(scope);
  if (scopeRef.current !== scope) {
    scopeRef.current = scope;
    generation.current++;
    start.current = null;
    completedNonce.current = null;
  }
  const [status, setStatus] = useState<Status | null>(null);

  const ensureSession = useCallback(() => {
    const requestGeneration = generation.current;
    if (!start.current) {
      if (requestGeneration === generation.current) setStatus({ kind: "pending", message: "Đang mở phiên chơi xác thực…" });
      start.current = post<StartReply>("/api/activity/begin", { activityId }).then(result => {
        if (requestGeneration !== generation.current) throw new Error("Phiên tài khoản đã thay đổi.");
        if (!result.nonce) throw new Error("Máy chủ chưa cấp được phiên chơi.");
        setStatus({ kind: "ready", message: "Phiên chơi đã sẵn sàng. Xu chỉ được ghi sau khi máy chủ xác minh kết quả." });
        return result.nonce;
      }).catch(error => {
        if (requestGeneration === generation.current) {
          start.current = null;
          setStatus({ kind: "error", message: error instanceof Error ? `${error.message} Bạn vẫn có thể chơi giải trí; lượt offline không nhận Xu online.` : "Mất kết nối; lượt offline không nhận Xu online." });
        }
        throw error;
      });
    }
    return start.current;
  }, [activityId]);

  const restartSession = useCallback(async () => {
    completedNonce.current = null;
    start.current = null;
    try { await ensureSession(); } catch { /* The local activity remains playable without online rewards. */ }
  }, [ensureSession]);

  useEffect(() => {
    setStatus(null);
    if (online && ownerId) void ensureSession().catch(() => {});
  }, [online, ownerId, ensureSession]);
  useEffect(() => () => { generation.current++; }, []);

  const finish = useCallback(async (nonce: string) => {
    const requestGeneration = generation.current;
    completedNonce.current = nonce;
    setStatus({ kind: "pending", message: "Đã hoàn thành. Đang ghi Xu và vật phẩm vào tài khoản…" });
    try {
      const receipt = await post<FinishReply>("/api/activity/finish", { activityId, nonce });
      if (requestGeneration !== generation.current) return;
      if (!Number.isSafeInteger(receipt.balance) || !Number.isSafeInteger(receipt.reward)) throw new Error("Biên nhận thưởng không hợp lệ.");
      onBalance?.(receipt.balance);
      completedNonce.current = null;
      start.current = null;
      setStatus({ kind: "success", message: `Máy chủ đã cộng ${receipt.reward} Xu Lộc${receipt.itemId ? " và vật phẩm kỷ niệm vào túi đồ" : ""}.` });
    } catch (error) {
      if (requestGeneration !== generation.current) return;
      setStatus({ kind: "error", retryable: true, message: error instanceof Error ? error.message : "Chưa xác nhận được giao dịch. Hãy thử đồng bộ lại." });
    }
  }, [activityId, onBalance]);

  const submit = useCallback(async (action: string): Promise<ServerActionResult> => {
    if (!online || !ownerId) return { accepted: true };
    const requestGeneration = generation.current;
    let nonce: string;
    try { nonce = await ensureSession(); }
    catch { return { accepted: true }; }
    if (requestGeneration !== generation.current) return { accepted: false };
    const eventKey = crypto.randomUUID();
    let result: EventReply | null = null;
    let error: unknown;
    for (let attempt = 0; attempt < 2 && !result; attempt++) {
      try { result = await post<EventReply>("/api/activity/action", { activityId, nonce, eventKey, action }); }
      catch (caught) { error = caught; }
      if (requestGeneration !== generation.current) return { accepted: false };
    }
    if (!result) {
      if (error instanceof ResponseFault && error.status < 500) {
        setStatus({ kind: "error", message: error.message });
        return { accepted: false };
      }
      setStatus({ kind: "error", message: `${error instanceof Error ? error.message : "Mất kết nối."} Bạn vẫn có thể chơi offline; Xu online chưa được ghi.` });
      return { accepted: true };
    }
    if (!result.accepted) {
      const waitMs = Number.isSafeInteger(result.waitMs) ? result.waitMs : 0;
      setStatus({ kind: "error", message: waitMs ? `Phao chưa tới lúc. Chờ ${Math.ceil(waitMs / 1000)} giây rồi kéo cần.` : "Máy chủ chưa chấp nhận bước này. Hãy thử lại đúng thứ tự." });
      return { accepted: false, waitMs };
    }
    setStatus({ kind: "pending", message: result.completed ? "Máy chủ đã xác nhận kết quả; đang chốt phần thưởng…" : "Bước chơi đã được máy chủ ghi nhận." });
    if (result.completed) await finish(nonce);
    return { accepted: true, waitMs: result.waitMs };
  }, [activityId, ensureSession, finish, online, ownerId]);

  const retry = useCallback(() => {
    const nonce = completedNonce.current;
    if (nonce) void finish(nonce);
  }, [finish]);

  return { submit, status, retry, restartSession };
}
