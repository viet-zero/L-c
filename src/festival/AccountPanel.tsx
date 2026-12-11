"use client";
import { useEffect, useRef, useState } from "react";
import { playerQr } from "@/lib/qr";

export type OnlineProfile = { id: string; publicId: string; displayName: string; avatarId: string };
type OnlineSession = { status: "guest" | "authenticated"; onlineAvailable: boolean; profile?: OnlineProfile; wallet?: { balance: number } };
type Entry = { id: string; amount: number; kind: string; createdAt: string };
type Props = { profile: OnlineProfile | null; onlineAvailable: boolean; balance: number | null; onChange: (session: OnlineSession) => void; recoveryMode: boolean };
const labels: Record<string, string> = { welcome: "Xu chào mừng", daily_envelope: "Lì xì", transfer: "Chuyển xu", activity_reward: "Thưởng hoạt động", purchase: "Mua vật phẩm" };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch(path, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", ...init?.headers } }); }
  catch { throw new Error("Mất kết nối. Giao dịch chưa được xác nhận; hãy thử lại với cùng yêu cầu."); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message ?? "Không thể hoàn thành yêu cầu.");
  return data as T;
}

function PlayerCode({ code }: { code: string }) {
  const matrix = playerQr(code);
  const path = matrix.flatMap((row, y) => row.map((dark, x) => dark ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("");
  return <svg className="player-qr" viewBox="0 0 29 29" role="img" aria-label={`Mã QR người chơi ${code}`} shapeRendering="crispEdges">
    <rect width="29" height="29" fill="#fff" /><path d={path} fill="#21171d" />
  </svg>;
}

export default function AccountPanel({ profile: initialProfile, onlineAvailable, balance: onlineBalance, onChange, recoveryMode }: Props) {
  const [profile, setProfile] = useState(initialProfile);
  const [pane, setPane] = useState<"login" | "signup" | "profile" | "recover">(initialProfile ? "profile" : recoveryMode ? "recover" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState(initialProfile?.displayName ?? "");
  const [avatarId, setAvatarId] = useState(initialProfile?.avatarId ?? "spring-01");
  const [newPassword, setNewPassword] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [amount, setAmount] = useState("20");
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const scanFrame = useRef(0);
  const transferAttempt = useRef<{ signature: string; key: string } | null>(null);

  useEffect(() => { setProfile(initialProfile); setPane(initialProfile ? "profile" : recoveryMode ? "recover" : "login"); setEntries([]); setPassword(""); setNewPassword(""); transferAttempt.current = null; }, [initialProfile?.id, recoveryMode]);
  useEffect(() => () => stopScan(), []);
  async function session() {
    const result = await request<OnlineSession>("/api/auth/session");
    setProfile(result.profile ?? null);
    if (result.profile) { setPane("profile"); setDisplayName(result.profile.displayName); setAvatarId(result.profile.avatarId); }
    onChange(result);
    window.dispatchEvent(new Event("loc:account-session-changed"));
    return result;
  }
  function fail(reason: unknown) { setError(reason instanceof Error ? reason.message : "Đã có lỗi."); setFeedback(""); }
  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setFeedback("");
    try {
      if (pane === "recover") {
        if (recoveryMode) {
          await request("/api/auth/password", { method: "PUT", body: JSON.stringify({ password: newPassword }) });
          setNewPassword(""); setFeedback("Đã cập nhật mật khẩu.");
        } else {
          await request("/api/auth/recovery", { method: "POST", body: JSON.stringify({ email }) });
          setFeedback("Nếu email này có tài khoản, hướng dẫn khôi phục đã được gửi.");
        }
      } else if (pane === "signup") {
        const result = await request<{ needsEmailConfirmation: boolean }>("/api/auth/signup", { method: "POST", body: JSON.stringify({ email, password, displayName }) });
        if (result.needsEmailConfirmation) setFeedback("Hãy mở email xác nhận để kích hoạt tài khoản. Sau đó đăng nhập bằng email này.");
        else await session();
      } else {
        await request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
        await session();
      }
    } catch (reason) { fail(reason); } finally { setBusy(false); }
  }
  async function signOut() {
    setBusy(true); setError("");
    try { await request("/api/auth/logout", { method: "POST", body: "{}" }); setProfile(null); setPane("login"); onChange({ status: "guest", onlineAvailable }); window.dispatchEvent(new Event("loc:account-session-changed")); setFeedback("Đã đăng xuất."); }
    catch (reason) { fail(reason); } finally { setBusy(false); }
  }
  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await request<{ profile: OnlineProfile }>("/api/profile", { method: "PATCH", body: JSON.stringify({ displayName, avatarId }) });
      const next = { status: "authenticated" as const, onlineAvailable: true, profile: result.profile, wallet: { balance: onlineBalance ?? 0 } };
      setProfile(result.profile); onChange(next); setFeedback("Đã lưu hồ sơ.");
    } catch (reason) { fail(reason); } finally { setBusy(false); }
  }
  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try { await request("/api/auth/password", { method: "PUT", body: JSON.stringify({ password: newPassword }) }); setNewPassword(""); setFeedback("Đã cập nhật mật khẩu."); }
    catch (reason) { fail(reason); } finally { setBusy(false); }
  }
  async function claimEnvelope() {
    setBusy(true); setError(""); setFeedback("");
    try { const result = await request<{ claimed: boolean; balance: number }>("/api/wallet/daily", { method: "POST", body: "{}" }); onChange({ status: "authenticated", onlineAvailable: true, profile: profile!, wallet: { balance: result.balance } }); setFeedback(result.claimed ? "Bạn nhận được 20 Xu Lộc lì xì." : "Bạn đã nhận lì xì hôm nay."); }
    catch (reason) { fail(reason); } finally { setBusy(false); }
  }
  async function loadHistory() {
    try { const result = await request<{ entries: Entry[] }>("/api/wallet/history?limit=10"); setEntries(result.entries); }
    catch (reason) { fail(reason); }
  }
  async function transfer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setFeedback("");
    const payload = { receiverId, amount: Number(amount), message };
    const signature = JSON.stringify(payload);
    if (!transferAttempt.current || transferAttempt.current.signature !== signature) transferAttempt.current = { signature, key: crypto.randomUUID() };
    try {
      const result = await request<{ transferId: string; balance: number }>("/api/wallet/transfer", { method: "POST", body: JSON.stringify({ ...payload, idempotencyKey: transferAttempt.current.key }) });
      transferAttempt.current = null;
      onChange({ status: "authenticated", onlineAvailable: true, profile: profile!, wallet: { balance: result.balance } });
      setFeedback("Đã gửi Xu Lộc."); setMessage(""); await loadHistory();
    } catch (reason) { fail(reason); }
    finally { setBusy(false); }
  }
  async function startScan() {
    setError("");
    try {
      const Barcode = (window as Window & { BarcodeDetector?: new (input: { formats: string[] }) => { detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
      if (!Barcode || !navigator.mediaDevices?.getUserMedia) throw new Error("Thiết bị chưa hỗ trợ quét QR. Hãy nhập ID 8 chữ số.");
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setScanning(true);
      if (video.current) video.current.srcObject = stream.current;
      const detector = new Barcode({ formats: ["qr_code"] });
      const scan = async () => {
        if (!video.current || !stream.current) return;
        try {
          const codes = await detector.detect(video.current);
          const found = codes.find(item => /^\d{8}$/.test(item.rawValue));
          if (found) { setReceiverId(found.rawValue); setFeedback(`Đã đọc ID ${found.rawValue}.`); stopScan(); return; }
        } catch { /* Keep scanning while the camera is open. */ }
        scanFrame.current = requestAnimationFrame(() => { void scan(); });
      };
      await video.current?.play();
      void scan();
    } catch (reason) { fail(reason); stopScan(); }
  }
  function stopScan() {
    cancelAnimationFrame(scanFrame.current);
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    setScanning(false);
    if (video.current) video.current.srcObject = null;
  }

  if (!onlineAvailable) return <section className="account-panel">
    <p className="dialog-intro">Tài khoản trực tuyến chưa được cấu hình.</p>
    <p>Khách vẫn chơi được trên thiết bị này. Khi Supabase được cấu hình, đăng nhập, ví và đồng bộ sẽ hoạt động.</p>
  </section>;

  if (!profile) return <section className="account-panel">
    {!recoveryMode && <div className="filters account-tabs">
      <button className="option" aria-pressed={pane === "login"} onClick={() => { setPane("login"); setError(""); }}>Đăng nhập</button>
      <button className="option" aria-pressed={pane === "signup"} onClick={() => { setPane("signup"); setError(""); }}>Tạo tài khoản</button>
    </div>}
    <form onSubmit={submitAuth}>
      {pane === "signup" && <><label className="field-label" htmlFor="account-name">Tên hiển thị</label><input id="account-name" autoComplete="nickname" maxLength={32} required value={displayName} onChange={event => setDisplayName(event.target.value)} /></>}
      {(pane !== "recover" || !recoveryMode) && <><label className="field-label" htmlFor="account-email">Email</label><input id="account-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
        {pane !== "recover" && <><label className="field-label" htmlFor="account-password">Mật khẩu</label><input id="account-password" type="password" autoComplete={pane === "signup" ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={password} onChange={event => setPassword(event.target.value)} /></>}</>}
      {pane === "recover" && recoveryMode && <><label className="field-label" htmlFor="new-password">Mật khẩu mới</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={newPassword} onChange={event => setNewPassword(event.target.value)} /></>}
      <div className="action-row"><button className="primary" disabled={busy}>{busy ? "Đang xử lý…" : pane === "signup" ? "Tạo tài khoản" : pane === "recover" ? recoveryMode ? "Đặt mật khẩu mới" : "Gửi email khôi phục" : "Đăng nhập"}</button>
        {!recoveryMode && pane === "login" && <button type="button" className="outline" onClick={() => { setPane("recover"); setError(""); }}>Quên mật khẩu?</button>}</div>
    </form>
    {error && <p className="account-error" role="alert">{error}</p>}{feedback && <p className="dialog-status" role="status">{feedback}</p>}
  </section>;

  return <section className="account-panel">
    <div className="account-player">
      <span className="account-avatar" aria-hidden="true">✿</span>
      <div><strong>{profile.displayName}</strong><small>ID người chơi · {profile.publicId}</small></div>
      <div className="account-qr"><PlayerCode code={profile.publicId} /><small>Quét để chuyển xu</small></div>
    </div>
    <form className="profile-form" onSubmit={saveProfile}>
      <label className="field-label" htmlFor="profile-display-name">Tên hiển thị</label>
      <input id="profile-display-name" minLength={2} maxLength={32} required value={displayName} onChange={event => setDisplayName(event.target.value)} />
      <label className="field-label" htmlFor="profile-avatar">Hình đại diện</label>
      <select id="profile-avatar" value={avatarId} onChange={event => setAvatarId(event.target.value)}>{Array.from({ length: 12 }, (_, index) => <option key={index} value={`spring-${String(index + 1).padStart(2, "0")}`}>Bạn xuân {index + 1}</option>)}</select>
      <button className="outline" disabled={busy}>Lưu hồ sơ</button>
    </form>
    {recoveryMode && <form onSubmit={changePassword}><label className="field-label" htmlFor="recovery-password">Mật khẩu mới</label><input id="recovery-password" type="password" minLength={8} maxLength={128} required value={newPassword} onChange={event => setNewPassword(event.target.value)} /><button className="primary" disabled={busy}>Cập nhật mật khẩu</button></form>}
    <div className="account-wallet"><strong>{(onlineBalance ?? 0).toLocaleString("vi-VN")} Xu Lộc</strong><button className="outline" disabled={busy} onClick={() => void claimEnvelope()}>Nhận lì xì hôm nay</button></div>
    <form className="transfer-form" onSubmit={transfer}>
      <h3>Chuyển Xu Lộc</h3>
      <label className="field-label" htmlFor="receiver-id">ID người nhận · 8 chữ số</label>
      <div className="account-inline"><input id="receiver-id" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} required value={receiverId} onChange={event => setReceiverId(event.target.value)} /><button className="outline" type="button" onClick={() => void startScan()}>Quét QR</button></div>
      <video className="account-scanner" ref={video} muted playsInline hidden={!scanning} />
      {scanning && <button className="outline" type="button" onClick={stopScan}>Đóng camera</button>}
      <label className="field-label" htmlFor="transfer-amount">Số Xu Lộc · tối đa 2.000 mỗi lần</label><input id="transfer-amount" type="number" min={1} max={2000} step={1} required value={amount} onChange={event => setAmount(event.target.value)} />
      <label className="field-label" htmlFor="transfer-note">Lời chúc (không bắt buộc)</label><input id="transfer-note" maxLength={140} value={message} onChange={event => setMessage(event.target.value)} />
      <button className="primary" disabled={busy}>Gửi Xu Lộc</button>
    </form>
    <div className="account-history"><div><h3>Lịch sử ví</h3><button className="outline" onClick={() => void loadHistory()}>Tải lịch sử</button></div>
      {entries.map(entry => <div className="account-history-row" key={entry.id}><span>{labels[entry.kind] ?? entry.kind}</span><b data-credit={entry.amount > 0}>{entry.amount > 0 ? "+" : ""}{entry.amount.toLocaleString("vi-VN")}</b></div>)}
      {!entries.length && <small>Chọn “Tải lịch sử” để xem giao dịch.</small>}
    </div>
    <button className="outline account-logout" disabled={busy} onClick={() => void signOut()}>Đăng xuất</button>
    {error && <p className="account-error" role="alert">{error}</p>}{feedback && <p className="dialog-status" role="status">{feedback}</p>}
    <p className="account-terms">Xu Lộc không quy đổi thành tiền thật, không mua bán và không dùng để cá cược.</p>
    <p className="account-terms">Mất kết nối? Chưa có thông báo thành công nghĩa là giao dịch chưa được xác nhận. Gửi lại cùng nội dung để dùng lại khóa chống trùng.</p>
  </section>;
}
