"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import AtlasSprite from "./AtlasSprite";
import { fishCatalog } from "./fishing/catalog";
import EventBanner from "./festival-games/EventBanner";
import LocationScene from "./LocationScene";
import AccountPanel, { type OnlineProfile } from "./AccountPanel";
import WorldMap from "./WorldMap";
import { featured, greetingCatalog, greetings, stops, type Stop } from "./content";
import { initial, addUnique, mergeOnlineProgress, pick, readProgress, writeProgress } from "./progress";
import { configureAudio, tone, type MusicMood } from "./audio";
import { phases, useSky, type TimeSetting } from "./environment";
import { skins, validateSkins, type SkinId } from "./world";
import { journey, journeyReward } from "./journey";
import { sceneFor } from "./scenes";

type Modal = { kind: "journal" | "greeting" | "settings" | "account" };
type OnlineState = { status: "guest" | "authenticated"; onlineAvailable: boolean; profile?: OnlineProfile; wallet?: { balance: number } };
const categories = ["Tất cả", "Phong tục", "Trò chơi", "Thư giãn"];
const journalTabs = ["Dấu xuân", "Hồ cá", "Bảo vật", "Điều ước"];
const firstStops = featured.flatMap(id => stops.filter(stop => stop.id === id));

export default function Festival() {
  const [progress, setProgress] = useState(initial);
  const [onlineProfile, setOnlineProfile] = useState<OnlineProfile | null>(null);
  const [onlineBalance, setOnlineBalance] = useState<number | null>(null);
  const [onlineAvailable, setOnlineAvailable] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [sound, setSound] = useState(false);
  const [music, setMusic] = useState(false);
  const [musicVolume, setMusicVolume] = useState(18);
  const [effectsVolume, setEffectsVolume] = useState(55);
  const [musicMood, setMusicMood] = useState<MusicMood | "auto">("auto");
  const [reduced, setReduced] = useState(false);
  const [savePower, setSavePower] = useState(false);
  const [skin, setSkin] = useState<SkinId>("island");
  const [time, setTime] = useState<TimeSetting>("auto");
  const phase = useSky(time);
  const [destination, setDestination] = useState<Stop | null>(null);
  const [draft, setDraft] = useState("");
  const [modal, setModal] = useState<Modal | null>(null);
  const [journal, setJournal] = useState("Dấu xuân");
  const [category, setCategory] = useState("Tất cả");
  const [expanded, setExpanded] = useState(false);
  const [toast, setToast] = useState("");
  const [blessing, setBlessing] = useState<string>(greetings[0] ?? "");
  const [greetingGroup, setGreetingGroup] = useState<(typeof greetingCatalog)[number]["id"]>("family");
  const [shareFallback, setShareFallback] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressSyncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const importingProgress = useRef(false);
  const identity = useRef<string | null>(null);
  const sessionVersion = useRef(0);
  const [syncReady, setSyncReady] = useState(false);

  useEffect(() => {
    const skinIssues = validateSkins(["assets/lang-xuan-island.webp", "assets/lang-xuan.webp"]);
    if (skinIssues.length) {
      console.error("Invalid map skin configuration", skinIssues);
      setSkin("island");
    }
    setProgress(readProgress());
    try {
      setSound(localStorage.getItem("loc-sound") === "on");
      const storedMusic = localStorage.getItem("loc-music") === "on";
      const storedMood = localStorage.getItem("loc-music-mood");
      const musicVolumePreference = localStorage.getItem("loc-music-volume");
      const effectsVolumePreference = localStorage.getItem("loc-effects-volume");
      const storedMusicVolume = Number(musicVolumePreference);
      const storedEffectsVolume = Number(effectsVolumePreference);
      setMusic(storedMusic);
      if (["auto", "village", "temple", "festival"].includes(storedMood ?? "")) setMusicMood(storedMood as MusicMood | "auto");
      if (musicVolumePreference !== null && Number.isFinite(storedMusicVolume)) setMusicVolume(Math.min(60, Math.max(0, storedMusicVolume)));
      if (effectsVolumePreference !== null && Number.isFinite(storedEffectsVolume)) setEffectsVolume(Math.min(100, Math.max(0, storedEffectsVolume)));
      const setting = localStorage.getItem("loc-reduced");
      setReduced(setting ? setting === "on" : matchMedia("(prefers-reduced-motion: reduce)").matches);
      setSavePower(localStorage.getItem("loc-save-power") === "on");
      if (localStorage.getItem("loc-skin") === "lakeside") setSkin("lakeside");
      const storedTime = localStorage.getItem("loc-time");
      if (storedTime && Object.hasOwn(phases, storedTime)) setTime(storedTime as TimeSetting);
      configureAudio({ musicEnabled: storedMusic, effectsEnabled: localStorage.getItem("loc-sound") === "on",
        musicVolume: Math.min(60, Math.max(0, musicVolumePreference === null ? 18 : storedMusicVolume)) / 100,
        effectsVolume: Math.min(100, Math.max(0, effectsVolumePreference === null ? 55 : storedEffectsVolume)) / 100 });
    } catch { /* Default settings preserve the experience. */ }
    setHydrated(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => { if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scene = params.get("scene");
    const stop = stops.find(item => item.id === scene);
    if (stop) setDestination(stop);
    else if (scene) {
      notify("Không tìm thấy cảnh này. Đã trở về bản đồ làng.");
      params.delete("scene");
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    const onPopState = () => {
      const current = new URLSearchParams(window.location.search).get("scene");
      setDestination(stops.find(item => item.id === current) ?? null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    configureAudio({ mood: resolvedMood() });
  }, [destination?.id, musicMood]);
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void fetch("/api/auth/session", { cache: "no-store" }).then(response => response.json()).then(async (session: OnlineState) => {
      if (cancelled) return;
      setOnlineAvailable(Boolean(session.onlineAvailable));
      if (session.status === "authenticated" && session.profile) await applyOnlineSession(session);
    }).catch(() => { if (!cancelled) setOnlineAvailable(false); });
    return () => { cancelled = true; };
  }, [hydrated]);
  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("auth");
    if (!status) return;
    if (status === "recovery") { setRecoveryMode(true); setModal({ kind: "account" }); }
    else if (status === "confirmed") notify("Email đã xác nhận. Hãy đăng nhập để tiếp tục.");
    else notify("Liên kết tài khoản không hợp lệ hoặc đã hết hạn.");
    const params = new URLSearchParams(window.location.search);
    params.delete("auth");
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${params.size ? `?${params}` : ""}${window.location.hash}`);
  }, []);
  useEffect(() => { if (hydrated && !onlineProfile) writeProgress(progress); }, [progress, hydrated, onlineProfile]);
  useEffect(() => {
    if (!hydrated || !onlineProfile || !syncReady || importingProgress.current) return;
    const version = sessionVersion.current;
    const controller = new AbortController();
    if (progressSyncTimer.current) clearTimeout(progressSyncTimer.current);
    progressSyncTimer.current = setTimeout(() => {
      const snapshot = progress;
      void fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progress: snapshot }), cache: "no-store", signal: controller.signal })
        .then(response => response.ok ? response.json() : null)
        .then(result => {
          if (!result?.progress || version !== sessionVersion.current) return;
          setProgress(current => {
            const merged = mergeOnlineProgress(current, result.progress);
            return JSON.stringify(merged) === JSON.stringify(current) ? current : merged;
          });
        }).catch(() => {});
    }, 500);
    return () => { controller.abort(); if (progressSyncTimer.current) clearTimeout(progressSyncTimer.current); };
  }, [progress, onlineProfile, hydrated, syncReady]);
  const rideComplete = journey.every(item => item.done(progress));
  useEffect(() => {
    if (hydrated && rideComplete && !progress.treasures.includes(journeyReward)) {
      setProgress(current => ({ ...current, treasures: addUnique(current.treasures, journeyReward) }));
    }
  }, [hydrated, rideComplete, progress.treasures]);
  useEffect(() => {
    if (modal && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [modal]);

  function notify(message: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  }
  function open(modal: Modal) {
    setShareFallback("");
    setModal(modal);
  }
  async function applyOnlineSession(session: OnlineState) {
    setOnlineAvailable(session.onlineAvailable);
    if (session.status !== "authenticated" || !session.profile) {
      sessionVersion.current++; identity.current = null; setSyncReady(false);
      setOnlineProfile(null); setOnlineBalance(null); setProgress(readProgress()); return;
    }
    setOnlineBalance(session.wallet?.balance ?? null);
    if (identity.current === session.profile.id) { setOnlineProfile(session.profile); return; }
    const version = ++sessionVersion.current;
    identity.current = session.profile.id;
    setSyncReady(false); setOnlineProfile(session.profile); setProgress({ ...initial });
    importingProgress.current = true;
    try {
      const remoteResponse = await fetch("/api/progress", { cache: "no-store" });
      if (!remoteResponse.ok) throw new Error("sync_failed");
      let remote = (await remoteResponse.json()).progress ?? {};
      if (version !== sessionVersion.current) return;
      // Guest storage remains separate from authenticated account data.
      let guestId: string | null = null; let owner: string | null = null;
      try {
        guestId = localStorage.getItem("loc-guest-id");
        if (!guestId) { guestId = crypto.randomUUID(); localStorage.setItem("loc-guest-id", guestId); }
        owner = localStorage.getItem("loc-guest-owner:" + guestId);
      } catch { /* Account reads still work if guest storage is unavailable. */ }
      if (guestId && (!owner || owner === session.profile.id)) {
        const imported = await fetch("/api/progress/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ guestId, progress: readProgress() }), cache: "no-store" });
        if (version !== sessionVersion.current) return;
        if (imported.ok) {
          remote = (await imported.json()).progress ?? remote;
          try { localStorage.setItem("loc-guest-owner:" + guestId, session.profile.id); } catch { /* Server enforces import ownership. */ }
        } else notify("Chưa nhập được tiến độ khách. Tiến độ tài khoản vẫn được tải riêng.");
      }
      if (version === sessionVersion.current) {
        setProgress(mergeOnlineProgress({ ...initial }, remote)); setSyncReady(true);
      }
    } catch { if (version === sessionVersion.current) notify("Chưa đồng bộ được tài khoản. Hãy thử lại khi có mạng."); }
    finally { if (version === sessionVersion.current) importingProgress.current = false; }
  }
  async function claimOnlineDaily() {
    const account = identity.current;
    if (!account) throw new Error("Hãy đăng nhập lại để nhận lì xì.");
    const response = await fetch("/api/wallet/daily", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result?.error?.message ?? "Chưa xác nhận được lì xì.");
    if (identity.current !== account) throw new Error("Phiên tài khoản đã thay đổi.");
    if (typeof result.claimed !== "boolean" || !Number.isSafeInteger(result.balance)) throw new Error("Chưa xác nhận được số dư.");
    setOnlineBalance(result.balance); return result as {claimed: boolean; balance: number};
  }
  function visit(stop: Stop) {
    if (!destination) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    if (dialog.current?.open) dialog.current.close();
    setDraft(destination?.id === "fishing" && stop.id === "lantern" ? progress.fishBlessing : "");
    setToast("");
    setShareFallback("");
    tone(sceneFor(stop.id).sound, sound);
    setProgress(current => ({ ...current, visited: addUnique(current.visited, stop.id) }));
    setDestination(stop);
    const params = new URLSearchParams(window.location.search);
    params.set("scene", stop.id);
    window.history[destination ? "replaceState" : "pushState"]({ scene: stop.id }, "", `${window.location.pathname}?${params.toString()}${window.location.hash}`);
  }
  function closeScene() {
    setDestination(null);
    const params = new URLSearchParams(window.location.search);
    if (params.has("scene")) {
      if (window.history.state?.scene) window.history.back();
      else {
        params.delete("scene");
        const query = params.toString();
        window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
      }
    }
    setToast("");
    setShareFallback("");
    requestAnimationFrame(() => {
      if (returnFocus.current?.isConnected && returnFocus.current.getClientRects().length) returnFocus.current.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>(".map-window")?.focus({ preventScroll: true });
    });
  }
  function updateTime(value: TimeSetting) {
    setTime(value);
    try { localStorage.setItem("loc-time", value); } catch { /* Session preference still applies. */ }
  }
  function updateSkin(value: SkinId) {
    setSkin(value);
    try { localStorage.setItem("loc-skin", value); } catch { /* Session preference still applies. */ }
  }
  function setPreference(type: "sound" | "reduced", value: boolean) {
    if (type === "sound") { setSound(value); configureAudio({ effectsEnabled: value, effectsVolume: effectsVolume / 100, musicEnabled: music }, true); tone(3, value); }
    else setReduced(value);
    try { localStorage.setItem(`loc-${type}`, value ? "on" : "off"); } catch { /* Session preference still applies. */ }
  }
  function updateMusic(value: boolean) {
    setMusic(value);
    try { localStorage.setItem("loc-music", value ? "on" : "off"); } catch { /* In-memory preference still applies. */ }
    configureAudio({ musicEnabled: value, effectsEnabled: sound, musicVolume: musicVolume / 100,
      effectsVolume: effectsVolume / 100, mood: resolvedMood() }, true);
  }
  function resolvedMood(selected: MusicMood | "auto" = musicMood): MusicMood {
    if (selected !== "auto") return selected;
    if (["incense", "lantern", "fishing", "tree"].includes(destination?.id ?? "")) return "temple";
    if (["lion", "bau", "choi"].includes(destination?.id ?? "")) return "festival";
    return "village";
  }
  function updateMusicMood(value: MusicMood | "auto") {
    setMusicMood(value);
    try { localStorage.setItem("loc-music-mood", value); } catch { /* In-memory preference still applies. */ }
    configureAudio({ musicEnabled: music, effectsEnabled: sound, musicVolume: musicVolume / 100,
      effectsVolume: effectsVolume / 100, mood: resolvedMood(value) }, true);
  }
  function updateAudioVolume(type: "music" | "effects", value: number) {
    if (type === "music") { setMusicVolume(value); try { localStorage.setItem("loc-music-volume", String(value)); } catch { /* In-memory preference still applies. */ } }
    else { setEffectsVolume(value); try { localStorage.setItem("loc-effects-volume", String(value)); } catch { /* In-memory preference still applies. */ } }
    configureAudio({ musicEnabled: music, effectsEnabled: sound, musicVolume: (type === "music" ? value : musicVolume) / 100,
      effectsVolume: (type === "effects" ? value : effectsVolume) / 100, mood: resolvedMood() }, true);
  }
  function updateSavePower(value: boolean) {
    setSavePower(value);
    try { localStorage.setItem("loc-save-power", value ? "on" : "off"); } catch { /* Session preference still applies. */ }
  }
  async function share(text: string) {
    const payload = `${text}\n— LỘC · Vạn Giới Khai Xuân`;
    if (navigator.share) {
      try { await navigator.share({ title: "Lộc đầu xuân", text: payload }); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(payload);
      setShareFallback("");
      notify("Đã sao chép lời chúc.");
    } catch { setShareFallback(payload); }
  }
  const cards = expanded ? stops.filter(stop => category === "Tất cả" || stop.category === category) : firstStops;
  const nextStop = journey.find(item => !item.done(progress));

  return <div className="loc" data-reduced={reduced || savePower}>
    <div inert={Boolean(destination)}>
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#ban-do" aria-label="LỘC, về bản đồ"><span className="seal"><span>✿</span></span>
          <span><strong>LỘC</strong><small>VẠN GIỚI KHAI XUÂN</small></span></a>
        <nav className="main-nav" aria-label="Điều hướng hội xuân">
          <a href="#ban-do" className="nav-current">Bản đồ</a>
          <a href="#hoi-xuan" onClick={() => setExpanded(true)}>Hội xuân</a>
          <button onClick={() => open({ kind: "journal" })}>Sổ du xuân</button>
          <a href="/community">Bạn bè & cửa hàng</a>
        </nav>
        <div className="header-tools">
          {onlineProfile && <button className="account-open" onClick={() => open({ kind: "account" })}>Tài khoản</button>}
          <button className="balance" onClick={() => onlineProfile ? open({ kind: "account" }) : open({ kind: "journal" })} aria-label={`${(onlineProfile ? onlineBalance ?? 0 : progress.coins).toLocaleString("vi-VN")} Xu Lộc, mở ví`}>
            <span className="coin">◈</span><b>{(onlineProfile ? onlineBalance ?? 0 : progress.coins).toLocaleString("vi-VN")}</b> <span className="coin-label">Xu Lộc{onlineProfile ? "" : " khách"}</span>
          </button>
          {!onlineProfile && <button className="account-open" onClick={() => open({ kind: "account" })}>Đăng nhập</button>}
          <button className="icon-btn" onClick={() => open({ kind: "settings" })} aria-label="Tùy chọn">⚙</button>
        </div>
      </div>
    </header>

    <main className="wrap" id="ban-do">
      <div className="world-band"><div className="intro">
        <div>
          <p className="overline"><span>✧</span> TẾT ĐINH MÙI 2027</p>
          <h1>Vạn Giới <em>Khai Xuân</em></h1>
        </div>
        <div><p className="intro-copy">Dạo qua những mái đình, ghé chợ Tết rồi mang lời chúc xuống bến hoa đăng.</p><EventBanner /></div>
      </div>
      <WorldMap key={skin} onVisit={visit} visited={progress.visited} reduced={reduced || savePower} active={!destination}
        skin={skins[skin]} phase={phase} time={time} setTime={updateTime} suggested={nextStop?.id} />
      </div>
      <div className="map-footer">
        <span><span className="footer-dot">✦</span> <b>{progress.visited.length}/{stops.length}</b> điểm dừng đã ghé</span>
        <button onClick={() => open({ kind: "greeting" })}>Gửi lời chúc <span aria-hidden="true">↗</span></button>
      </div>
      <section className="journey-strip" aria-label="Chuyến du xuân">
        <div className="journey-title">
          <span aria-hidden="true">✦</span>
          <div><h2>Chuyến du xuân</h2><p>{rideComplete ? "Đã nhận Dấu Du Xuân" : "Ghé bốn điểm để nhận Dấu Du Xuân"}</p></div>
        </div>
        <div className="journey-stops">{journey.map((step, index) => {
          const stop = stops.find(item => item.id === step.id)!;
          return <button key={step.id} data-done={step.done(progress)} data-next={step.id === nextStop?.id} onClick={() => visit(stop)}>
            <span aria-hidden="true">{step.done(progress) ? "✓" : index + 1}</span>{step.title}
          </button>;
        })}</div>
      </section>

      <section className="activities-section" id="hoi-xuan" aria-labelledby="activities-title">
        <div className="section-head">
          <div><p className="overline">✧ &nbsp; ĐÓN TẾT CÙNG LỘC</p><h2 id="activities-title">Hội xuân làng Việt</h2></div>
          <button className="text-link" onClick={() => { setExpanded(!expanded); setCategory("Tất cả"); }}>
            {expanded ? "Thu gọn" : "Xem mọi điểm dừng"} <span aria-hidden="true">{expanded ? "↑" : "↗"}</span>
          </button>
        </div>
        {expanded && <div className="filters" aria-label="Lọc hoạt động">{categories.map(value =>
          <button className="option" key={value} onClick={() => setCategory(value)} aria-pressed={value === category}>{value}</button>
        )}</div>}
        <div className="card-grid">
          {cards.map(stop => <button key={stop.id} className="stop-card" onClick={() => visit(stop)}>
            <span className={`card-picture art-${stop.art}`}>
              <span className="card-type">{stop.category}</span>
              {progress.visited.includes(stop.id) && <span className="stamp" title="Đã ghé">✓</span>}
            </span>
            <span className="card-content">
              <span className="stop-name">{stop.name}</span>
              <strong>{stop.action}</strong><span className="card-note">{stop.notes}</span>
              <span className="card-go" aria-hidden="true">↗</span>
            </span>
          </button>)}
        </div>
      </section>
      <section className="festival-letter">
        <div className="letter-emblem" aria-hidden="true">✿</div>
        <div><h2>Gửi nhau một lời lành</h2><p>Chọn lời chúc đầu năm và gửi tới người bạn thương.</p></div>
        <button className="primary" onClick={() => open({ kind: "greeting" })}>Viết thiệp xuân <span aria-hidden="true">↗</span></button>
      </section>
    </main>
    <footer className="site-footer"><span>✿ &nbsp; LỘC</span><span>Vạn Giới Khai Xuân · Tết Việt 2027</span><button onClick={() => open({ kind: "settings" })}>Tùy chọn</button></footer>
    </div>
    {destination && <LocationScene online={Boolean(onlineProfile)} ownerId={onlineProfile?.id ?? null} claimDaily={claimOnlineDaily}
      onRewardBalance={balance => { if (onlineProfile?.id && identity.current === onlineProfile.id) setOnlineBalance(balance); }}
      key={`${destination.id}:${onlineProfile?.id ?? "guest"}`} stop={destination} progress={progress} update={setProgress}
      phase={phase} sound={sound} draft={draft} share={share} back={closeScene} visit={visit} message={toast} shareFallback={shareFallback} />}

    <dialog ref={dialog} className="activity-dialog" aria-labelledby="dialog-title"
      onClose={() => { setModal(null); setShareFallback(""); }} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      {modal && <div className="dialog-shell">
        <button className="close-btn" autoFocus onClick={() => dialog.current?.close()} aria-label="Đóng">×</button>
        <div className="dialog-body">
          <p className="overline">LỘC · VẠN GIỚI KHAI XUÂN</p>
          <h2 id="dialog-title">{modal.kind === "journal" ? "Sổ du xuân" : modal.kind === "settings" ? "Tùy chọn" : modal.kind === "account" ? "Tài khoản và ví" : "Thiệp chúc Tết"}</h2>
          {modal.kind === "account" && <AccountPanel profile={onlineProfile} onlineAvailable={onlineAvailable} balance={onlineBalance}
            recoveryMode={recoveryMode} onChange={session => { setRecoveryMode(false); void applyOnlineSession(session); }} />}
          {modal.kind === "journal" && <>
            <p className="dialog-intro">{(onlineProfile ? onlineBalance ?? 0 : progress.coins).toLocaleString("vi-VN")} Xu Lộc · {progress.visited.length}/{stops.length} điểm dừng</p>
            <div className="filters journal-tabs">{journalTabs.map(tab => <button key={tab} className="option" aria-pressed={journal === tab} onClick={() => setJournal(tab)}>{tab}</button>)}</div>
            {journal === "Dấu xuân" && <div className="journal-rows">
              {progress.visited.length ? stops.filter(stop => progress.visited.includes(stop.id)).map(stop => <button className="journal-row" key={stop.id} onClick={() => visit(stop)}><span>{stop.icon}</span>{stop.name}<i>↗</i></button>)
                : <p>Ghé một điểm trên bản đồ để ghi dấu đầu tiên.</p>}
              {progress.letters.length > 0 && <p><b>Chữ đã xin</b> · {progress.letters.join(", ")}</p>}
              {progress.fortunes.length > 0 && <p><b>Quẻ đã rút</b> · {progress.fortunes.join(", ")}</p>}
            </div>}
            {journal === "Hồ cá" && <div className="journal-rows"><p>Đã gặp {Object.keys(progress.fish).length}/{fishCatalog.length} loài cá thần.</p>
              <div className="personal-fish-pond" role="group" aria-label="Hồ cá cá nhân">
                {fishCatalog.filter(item => progress.fish[item.name]).map(item => <AtlasSprite key={item.id} atlas="fish" index={item.atlasIndex} label={item.name} size={45} />)}
                {!Object.keys(progress.fish).length && <span>Cá của bạn sẽ bơi ở đây khi được đưa vào hồ.</span>}
              </div>
              {fishCatalog.map(item => progress.fish[item.name] ? <div className="journal-row" key={item.id}><AtlasSprite atlas="fish" index={item.atlasIndex} label={item.name} size={48} />{item.name}<i>×{progress.fish[item.name]}</i></div> : null)}
              {!Object.keys(progress.fish).length && <p>Câu cá ở Long Ngư Hồ rồi đưa cá về đây.</p>}
            </div>}
            {journal === "Bảo vật" && <div className="journal-rows">
              {progress.treasures.length ? progress.treasures.map(item => <div className="journal-row" key={item}><AtlasSprite atlas="items" index={progress.treasures.indexOf(item) % 30} label="Bảo vật" size={48} />{item}</div>) : <p>Thử gói bánh, chơi hội hoặc tìm bảo vật bên cổng làng.</p>}
            </div>}
            {journal === "Điều ước" && <div className="journal-rows">
              {progress.wishes.length ? [...progress.wishes].reverse().map((wish, index) => {
                const originalIndex = progress.wishes.length - 1 - index;
                return <div className="journal-wish" key={wish.id ?? `${wish.place}-${originalIndex}`}>
                  <b>{wish.place}{wish.letter ? ` · Chữ ${wish.letter}` : ""}</b>
                  <small>{wish.visibility === "public" ? "Đã đồng ý công khai · chưa đồng bộ" : "Riêng tư"}</small>
                  <p>{wish.text}</p>
                  <button type="button" className="outline" aria-label="Xóa điều ước" onClick={() => setProgress(current => ({ ...current, wishes: current.wishes.filter((_, itemIndex) => itemIndex !== originalIndex) }))}>Xóa</button>
                </div>;
              }) : <p>Treo dải lụa hoặc thả hoa đăng để lưu điều ước.</p>}
              {progress.earlierWishes > 0 && <p>{progress.earlierWishes} lượt thả đèn từ bản trước.</p>}
            </div>}
          </>}
          {modal.kind === "greeting" && <form onSubmit={(event: FormEvent) => { event.preventDefault(); if (blessing.trim()) void share(blessing.trim()); }}>
            <label className="field-label" htmlFor="greeting-category">Nhóm lời chúc</label>
            <select id="greeting-category" value={greetingGroup} onChange={event => setGreetingGroup(event.target.value as typeof greetingGroup)}>
              {greetingCatalog.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}
            </select>
            <div className="choice-list greeting-suggestions" aria-label="Lời chúc gợi ý">
              {greetingCatalog.find(group => group.id === greetingGroup)?.items.map(item => <button type="button" className="option" key={item.text}
                aria-pressed={blessing === item.text} onClick={() => setBlessing(item.text)}><small>{item.from}</small><br />{item.text}</button>)}
            </div>
            <label className="field-label" htmlFor="greeting-text">Lời chúc của bạn</label>
            <textarea id="greeting-text" rows={3} maxLength={220} value={blessing} onChange={event => setBlessing(event.target.value)} />
            <div className="action-row"><button className="primary" disabled={!blessing.trim()}>Chia sẻ lời chúc</button>
              <button type="button" className="outline" onClick={() => setBlessing(pick(greetings.filter(value => value !== blessing)))}>Đổi gợi ý</button></div>
          </form>}
          {modal.kind === "settings" && <div className="settings">
            <label><span><b>Khung cảnh làng</b><small>Cùng các điểm đến và tiến độ du xuân.</small></span>
              <select value={skin} onChange={event => updateSkin(event.target.value as SkinId)}>
                {Object.entries(skins).map(([id, value]) => <option key={id} value={id}>{value.name}</option>)}
              </select>
            </label>
            <label><span><b>Nhạc nền</b><small>Nhạc tổng hợp gốc; chỉ phát sau thao tác bật trên thiết bị.</small></span><input type="checkbox" checked={music} onChange={event => updateMusic(event.target.checked)} /></label>
            <label><span><b>Không gian nhạc</b><small>Tự chọn theo địa điểm hoặc đặt thủ công.</small></span>
              <select value={musicMood} onChange={event => updateMusicMood(event.target.value as MusicMood | "auto")}>
                <option value="auto">Tự đổi theo cảnh</option><option value="village">Làng xuân vui vẻ</option>
                <option value="temple">Đền chùa & hồ nước</option><option value="festival">Hội xuân náo nhiệt</option>
              </select>
            </label>
            <label className="volume-setting"><span><b>Âm lượng nhạc</b><small>{musicVolume}%</small></span>
              <input aria-label="Âm lượng nhạc nền" type="range" min="0" max="60" value={musicVolume} onChange={event => updateAudioVolume("music", Number(event.target.value))} /></label>
            <label><span><b>Hiệu ứng âm thanh</b><small>Chuông, xu, rút quẻ, cá, lân và linh vật.</small></span><input type="checkbox" checked={sound} onChange={event => setPreference("sound", event.target.checked)} /></label>
            <label className="volume-setting"><span><b>Âm lượng hiệu ứng</b><small>{effectsVolume}%</small></span>
              <input aria-label="Âm lượng hiệu ứng" type="range" min="0" max="100" value={effectsVolume} onChange={event => updateAudioVolume("effects", Number(event.target.value))} /></label>
            <label><span><b>Giảm chuyển động</b><small>Tắt chuyển động nền và hiệu ứng dài.</small></span><input type="checkbox" checked={reduced} onChange={event => setPreference("reduced", event.target.checked)} /></label>
            <label><span><b>Tiết kiệm pin</b><small>Tạm dừng hoạt ảnh nhân vật và hiệu ứng nền.</small></span><input type="checkbox" checked={savePower} onChange={event => updateSavePower(event.target.checked)} /></label>
          </div>}
          {shareFallback && <div className="share-fallback"><label className="field-label" htmlFor="share-copy">Sao chép lời chúc bên dưới</label>
            <textarea id="share-copy" readOnly value={shareFallback} onFocus={event => event.currentTarget.select()} /></div>}
          <div className="dialog-status" role="status">{toast}</div>
        </div>
      </div>}
    </dialog>
    {!modal && !destination && toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

