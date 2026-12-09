"use client";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { fish, fortunes, greetings, words, type Stop } from "./content";
import { addUnique, pick, vietnamDay, type Progress } from "./progress";
import { tone } from "./audio";
import type { Moment } from "./scenes";
import FortuneActivity from "./fortune/FortuneActivity";
import type { ActivityId } from "../contracts/loc";
import { activityDefinitions } from "../contracts/activities";

type Props = {
  stop: Stop; state: Progress; update: Dispatch<SetStateAction<Progress>>;
  sound: boolean; share: (text: string) => Promise<void>;
  moment: (moment: Moment) => void; travel: (id: string) => void; draft: string;
};

function useTimer() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function clear() { if (timer.current !== null) clearTimeout(timer.current); }
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  return { clear, schedule: (fn: () => void, ms: number) => { clear(); timer.current = setTimeout(fn, ms); } };
}

function Result({ children }: { children: React.ReactNode }) {
  return <div className="result" role="status">{children}</div>;
}

function Shake({ action, title }: { action: () => void; title: string }) {
  const [hint, setHint] = useState("");
  const handler = useRef<((event: DeviceMotionEvent) => void) | null>(null);
  const mounted = useRef(false);
  const lastTrigger = useRef(0);
  const baseline = useRef<{ beta: number; gamma: number } | null>(null);
  const timer = useTimer();
  function stop() {
    if (handler.current) window.removeEventListener("devicemotion", handler.current);
    window.removeEventListener("deviceorientation", orientationHandler);
    handler.current = null;
    baseline.current = null;
    timer.clear();
  }
  function trigger() {
    const now = Date.now();
    if (now - lastTrigger.current < 1200) return;
    lastTrigger.current = now;
    stop(); setHint(""); action();
  }
  function orientationHandler(event: DeviceOrientationEvent) {
    if (event.beta == null || event.gamma == null) return;
    if (!baseline.current) { baseline.current = { beta: event.beta, gamma: event.gamma }; return; }
    const delta = Math.hypot(event.beta - baseline.current.beta, event.gamma - baseline.current.gamma);
    if (delta >= 12) trigger();
    else baseline.current = { beta: event.beta, gamma: event.gamma };
  }
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (handler.current) window.removeEventListener("devicemotion", handler.current);
      window.removeEventListener("deviceorientation", orientationHandler);
    };
  }, []);
  async function enable() {
    stop();
    try {
      const motion = window.DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
      if (!window.isSecureContext || !motion) throw new Error("unavailable");
      if (motion.requestPermission && await motion.requestPermission() !== "granted") throw new Error("denied");
      if (!mounted.current) return;
      setHint("Nghiêng nhẹ hoặc lắc nhẹ trong 8 giây tới.");
      handler.current = event => {
        const { acceleration } = event;
        if (!acceleration || Math.hypot(acceleration.x ?? 0, acceleration.y ?? 0, acceleration.z ?? 0) < 2.5) return;
        trigger();
      };
      window.addEventListener("devicemotion", handler.current);
      window.addEventListener("deviceorientation", orientationHandler);
      timer.schedule(() => { stop(); setHint("Chưa nhận được chuyển động. Dùng nút chạm hoặc kéo để tiếp tục."); }, 8000);
    } catch {
      if (mounted.current) setHint("Cảm biến chưa sẵn sàng. Bạn có thể chạm nút bên trái.");
    }
  }
  return <><div className="action-row"><button className="primary" data-scene-action onClick={() => { stop(); setHint(""); action(); }}>{title}</button>
    <button className="outline" onClick={() => void enable()}>Dùng cảm biến lắc</button></div>
    {hint && <p className="subtle" role="status">{hint}</p>}</>;
}

function Letters({ update, share, sound }: Props) {
  const [word, setWord] = useState<keyof typeof words>();
  return <><div className="choice-list">{(Object.keys(words) as (keyof typeof words)[]).map(item =>
    <button className="option" aria-pressed={item === word} key={item} onClick={() => {
      setWord(item); tone(2, sound); update(p => ({ ...p, letters: addUnique(p.letters, item) }));
    }}>{item}</button>)}</div>
    {word && <Result><div className="calligraphy">{word}</div><p>{words[word]}</p>
      <button className="outline" onClick={() => void share(`Chữ ${word} đầu xuân · ${words[word]}`)}>Chia sẻ chữ</button></Result>}
  </>;
}

const wrapping = ["Lá dong", "Gạo nếp", "Nhân đậu và thịt", "Gập lá", "Buộc lạt"];
function Market({ state, update, sound }: Props) {
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [received, setReceived] = useState(false);
  const day = vietnamDay();
  function wrap(item: string) {
    if (wrapping[step] !== item) { setWrong(true); return; }
    tone(2, sound); setWrong(false); setStep(step + 1);
    if (step === wrapping.length - 1) update(p => ({ ...p, treasures: addUnique(p.treasures, "Bánh chưng lá dong") }));
  }
  return <><p className="subtle">Ở nhiều gia đình, nồi bánh chưng là dịp quây quần trước giao thừa. Bánh tét có hình trụ và cũng thường xuất hiện trong mâm Tết.</p>
    <div className="step-line" aria-label={`Đã làm ${step}/5 bước`}>{wrapping.map((item, index) => <i key={item} data-done={index < step} />)}</div>
    {step < wrapping.length ? <>
      <p role="status">{wrong ? "Thử lại nhé. " : ""}Bước {step + 1}/5 · {["Lót khuôn", "Tạo lớp bánh", "Thêm phần giữa", "Bọc kín bánh", "Cố định bánh"][step]}</p>
      <div className="choice-list">{[wrapping[2], wrapping[4], wrapping[0], wrapping[3], wrapping[1]].map(item =>
        <button key={item} className="option" disabled={wrapping.indexOf(item) < step} onClick={() => wrap(item)}>{item}</button>)}</div>
    </> : <Result><h3>Bánh đã gói xong!</h3><p>Chiếc bánh đã vào túi bảo vật.</p><button className="outline" onClick={() => setStep(0)}>Gói thêm bánh</button></Result>}
    <div className="gift-strip"><span>🧧</span><div><b>Lì xì từ Chợ Tết</b><small>Mỗi ngày một bao · 20 Xu Lộc</small></div>
      <button className="outline" disabled={state.giftDate === day} onClick={() => {
        update(p => p.giftDate === day ? p : { ...p, coins: p.coins + 20, giftDate: day });
        setReceived(true); tone(4, sound);
      }}>{state.giftDate === day ? "Đã nhận hôm nay" : "Mở lì xì"}</button></div>
    {received && <Result>{greetings[0]}</Result>}</>;
}

const rhythm = ["Tùng", "Cắc", "Tùng", "Tùng", "Cắc"];
function Lion({ sound, update }: Props) {
  const [mode, setMode] = useState<"ready" | "listen" | "play" | "win">("ready");
  const [beat, setBeat] = useState("");
  const [index, setIndex] = useState(0);
  const timer = useTimer();
  function play(index: number) {
    if (index === rhythm.length) { setBeat(""); setMode("play"); return; }
    const hit = rhythm[index];
    setBeat(hit);
    tone(hit === "Tùng" ? 0 : 1, sound);
    timer.schedule(() => play(index + 1), 650);
  }
  return <><div className="rhythm-display" role="status">{beat || (mode === "play" ? `${index}/${rhythm.length} nhịp` : "🥁")}</div>
    <div className="action-row">
      <button className="primary" disabled={mode === "listen"} onClick={() => { setIndex(0); setMode("listen"); play(0); }}>Xem nhịp mẫu</button>
      {mode === "play" && ["Tùng", "Cắc"].map(hit => <button className="outline" key={hit} onClick={() => {
        tone(hit === "Tùng" ? 0 : 1, sound);
        if (rhythm[index] !== hit) { setIndex(0); setMode("ready"); return; }
        if (index + 1 === rhythm.length) {
          setMode("win"); update(p => ({ ...p, treasures: addUnique(p.treasures, "Trống lân") }));
        } else setIndex(index + 1);
      }}>{hit}</button>)}
    </div>
    {mode === "ready" && <p className="subtle">Xem nhịp mẫu rồi gõ lại theo đúng thứ tự.</p>}
    {mode === "win" && <Result>Lân đã vào sân! Bạn nhận một trống lân lưu niệm.</Result>}
  </>;
}

const faces = [["🎃", "Bầu"], ["🦀", "Cua"], ["🦐", "Tôm"], ["🐟", "Cá"], ["🐓", "Gà"], ["🦌", "Nai"]] as const;
function BauCua({ sound }: Props) {
  const [selected, select] = useState<typeof faces[number]>();
  const [roll, setRoll] = useState<(typeof faces[number])[]>([]);
  return <><div className="choice-list">{faces.map(face => <button className="option" key={face[1]} aria-pressed={face === selected}
    onClick={() => { select(face); setRoll([]); }}>{face[0]} {face[1]}</button>)}</div>
    <button className="primary" disabled={!selected} onClick={() => {
      setRoll(Array.from({ length: 3 }, () => pick(faces))); tone(1, sound);
    }}>Lắc ba mặt</button>
    {roll.length > 0 && <Result><div className="dice">{roll.map(face => face[0]).join("  ")}</div>
      <p>Trùng hình {selected?.[1]} trên {roll.filter(face => face === selected).length}/3 mặt.</p></Result>}
  </>;
}

function Fishing({ update, share, sound, moment, travel }: Props) {
  const [mode, setMode] = useState<"ready" | "waiting" | "bite" | "miss" | "caught">("ready");
  const [catchFish, setCatch] = useState<typeof fish[number]>();
  const [choice, choose] = useState("");
  const timer = useTimer();
  const startPosition = useRef<number | null>(null);
  function cast() {
    setCatch(undefined); choose(""); setMode("waiting");
    moment("cast");
    timer.schedule(() => {
      setMode("bite"); moment("bite"); tone(3, sound);
      timer.schedule(() => { setMode("miss"); moment("idle"); }, 3200);
    }, 900 + Math.random() * 1200);
  }
  function interact() {
    if (mode === "waiting") { timer.clear(); setMode("miss"); moment("idle"); return; }
    if (mode !== "bite") { cast(); return; }
    timer.clear();
    const next = pick(fish);
    setCatch(next); setMode("caught"); moment("caught"); tone(4, sound);
    update(p => ({ ...p, fishBlessing: next[2] }));
  }
  const labels = { ready: "Thả cần", waiting: "Đang đợi cá · Kéo sớm sẽ hụt", bite: "Cá cắn! Kéo cần", miss: "Cá bơi mất · Thử lại", caught: "Câu thêm" };
  return <><div className="pond" data-mode={mode}
    onPointerDown={event => { startPosition.current = event.clientY; }}
    onPointerUp={event => {
      if (startPosition.current !== null && Math.abs(event.clientY - startPosition.current) > 25 && (mode !== "caught" || choice)) interact();
      startPosition.current = null;
    }}><span>{catchFish?.[1] ?? "✦"}</span></div>
    <div className="action-row"><button className="primary" data-scene-action onClick={interact} disabled={mode === "caught" && !choice}>{labels[mode]}</button></div>
    <p className="subtle">Chạm nút hoặc vuốt trên hồ. Kéo cần khi phao báo cá cắn.</p>
    {catchFish && <Result><h3>{catchFish[0]}</h3><p>{catchFish[2]}</p>
      {!choice ? <div className="action-row">
        <button className="outline" onClick={() => {
          choose("Đã đưa cá vào bộ sưu tập.");
          update(p => ({ ...p, fish: { ...p.fish, [catchFish[0]]: (p.fish[catchFish[0]] ?? 0) + 1 } }));
        }}>Đưa vào hồ cá</button>
        <button className="outline" onClick={() => choose("Cá đã bơi về hồ.")}>Thả về hồ</button>
      </div> : <p>{choice}</p>}
      <button className="outline" onClick={() => void share(catchFish[2])}>Chia sẻ lời chúc</button>
      <button className="outline" onClick={() => travel("lantern")}>Mang lời cá đến Bến Hoa Đăng ↗</button>
    </Result>}</>;
}

function Wish({ stop, state, update, sound, moment, draft }: Props) {
  const [text, setText] = useState(draft);
  const [saved, setSaved] = useState("");
  const [withLetter, setWithLetter] = useState(false);
  const tree = stop.id === "tree";
  const letter = state.letters.at(-1);
  function save(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    update(p => ({ ...p, wishes: [...p.wishes, { text: value, place: stop.name, letter: withLetter ? letter : undefined }].slice(-50) }));
    moment("wish");
    setText(""); setSaved(value); tone(4, sound);
  }
  return <form onSubmit={save}>
    <label className="field-label" htmlFor="wish-text">Điều ước của bạn</label>
    <textarea id="wish-text" maxLength={140} value={text} onChange={event => setText(event.target.value)} rows={3} placeholder="Năm mới, mình mong…" />
    {!tree && !text && state.fishBlessing && <button className="outline" type="button" onClick={() => setText(state.fishBlessing)}>Dùng lời chúc vừa câu</button>}
    {letter && !tree && <label className="attach-letter"><input type="checkbox" checked={withLetter} onChange={event => setWithLetter(event.target.checked)} /> Gắn chữ {letter} lên đèn</label>}
    <p className="subtle">Chỉ bạn xem được điều ước trên trình duyệt này.</p>
    <button className="primary" disabled={!text.trim()}>{tree ? "Buộc dải lụa" : "Thả hoa đăng"}</button>
    {saved && <Result><div className="wish-glow">{tree ? "❀" : "🪷"}</div><p>{saved}</p>
      <p>{tree ? "Dải lụa đã treo trên cành đào." : "Hoa đăng đang trôi trên hồ sen."}</p></Result>}
  </form>;
}

function Incense({ sound, moment }: Props) {
  const [lit, setLit] = useState(false);
  const timer = useTimer();
  function light() { timer.clear(); setLit(true); moment("lit"); tone(2, sound); }
  return <><div className="incense" data-lit={lit}><span /><span /><span /><i /></div>
    <button className="primary" data-scene-action disabled={lit} onPointerDown={() => timer.schedule(light, 600)}
      onPointerUp={timer.clear} onPointerLeave={timer.clear} onPointerCancel={timer.clear} onClick={light}>
      {lit ? "Hương đã thắp" : "Chạm hoặc giữ để thắp hương"}
    </button>
    {lit && <Result>Gửi một lời bình an đến những người bạn nhớ.</Result>}
    <p className="subtle">Hoạt động tượng trưng, dành cho một phút tĩnh lặng.</p></>;
}

function Luck({ sound, share, moment }: Props) {
  const [message, setMessage] = useState("");
  const [joy, setJoy] = useState(0);
  function bless() { setMessage(pick(greetings)); setJoy(value => Math.min(100, value + 17)); moment("shake"); tone(3, sound); }
  return <><div className="thantai-scene" aria-label="Cảnh Thần Tài, cây tiền và tụ bảo bồn">
      <div className="money-tree" aria-hidden="true"><span className="tree-crown">✿</span><span className="tree-trunk">♣</span><i>◈</i><i>✦</i><i>◈</i><i>✦</i></div>
      <div className="treasure-basin" aria-hidden="true">◈ ◈ ◈</div>
      <div className="joy-meter"><label htmlFor="joy-meter">Thang đo vui vẻ · {joy}/100</label><meter id="joy-meter" min="0" max="100" value={joy}>{joy}</meter></div>
    </div><p className="subtle">Thang đo chỉ ghi nhận niềm vui trong cảnh, không dự báo tài lộc hay kết quả tương lai.</p>
    <Shake title="Chạm để rung cây tiền" action={bless} />
    {message && <Result><p>{message}</p><button className="outline" onClick={() => void share(message)}>Chia sẻ lời chúc</button></Result>}</>;
}

const puzzles = {
  lim: [
    { line: "Khách đến chơi nhà…", options: ["Mời người ngồi lại", "Dọn hết bàn trà", "Khép cửa đi thôi"], answer: "Mời người ngồi lại" },
    { line: "Xuân sang trăm nẻo…", options: ["Hẹn người mùa xuân", "Cây khô chẳng lá", "Bếp nguội từ lâu"], answer: "Hẹn người mùa xuân" },
  ],
  choi: [
    { line: "Vuông xanh, buộc lạt, cả nhà thức trông nồi.", options: ["Cành mai", "Bánh chưng", "Chiếc nón"], answer: "Bánh chưng" },
    { line: "Thân tre đứng giữa sân, gió xuân làm dải đỏ bay.", options: ["Hoa đăng", "Chiếc trống", "Cây nêu"], answer: "Cây nêu" },
  ],
  treasure: [
    { line: "Dưới thứ giữ ánh sáng bên cổng làng, tìm một món đồ màu đỏ.", options: ["Bên giỏ tre", "Dưới đèn lồng", "Trên mái ngói"], answer: "Dưới đèn lồng" },
    { line: "Thứ cuối giấu cạnh cây cao buộc dải lụa ngày Tết.", options: ["Cạnh cây nêu", "Trong giếng", "Sau thuyền"], answer: "Cạnh cây nêu" },
  ],
};
function Puzzle({ stop, update, sound }: Props) {
  const id = stop.id as keyof typeof puzzles;
  const rounds = puzzles[id];
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(false);
  const round = rounds[index];
  const reward = { lim: "Dải lụa ngày hội", choi: "Thẻ Chòi Xuân", treasure: "Đèn lồng cổng làng" }[id];
  return <>{id !== "treasure" && <p className="subtle">{id === "lim"
    ? "Quan họ là lối hát đối đáp của vùng Kinh Bắc. Đây là trò nối lời do LỘC sáng tác."
    : "Bài Chòi miền Trung kết hợp trò chơi thẻ và diễn xướng. Đây là trò ghép thẻ do LỘC sáng tác."}</p>}
    {round ? <><p className="riddle">{round.line}</p>
      <div className="choice-list">{round.options.map(option => <button className="option" key={option} onClick={() => {
        if (option !== round.answer) { setWrong(true); return; }
        setWrong(false); tone(3, sound); setIndex(index + 1);
        if (index === rounds.length - 1) update(p => ({ ...p, treasures: addUnique(p.treasures, reward) }));
      }}>{option}</button>)}</div>
      {wrong && <p className="subtle" role="status">Đọc lại gợi ý và thử một lựa chọn khác nhé.</p>}
    </> : <Result><h3>Bạn đã nhận {reward.toLocaleLowerCase("vi")}.</h3><button className="outline" onClick={() => setIndex(0)}>Chơi lại</button></Result>}
  </>;
}

function Pet({ state, update, sound }: Props) {
  const [name, setName] = useState(state.petName);
  const [status, setStatus] = useState("");
  function care(message: string) {
    update(p => ({ ...p, petCare: p.petCare + 1 })); setStatus(message); tone(4, sound);
  }
  return <><div className="pet-portrait"><img src="/assets/loc-goat.webp" alt="Linh vật dê Bé Mùi" /></div>
    <p>Lượt chăm sóc {state.petCare}</p>
    <form className="name-form" onSubmit={event => {
      event.preventDefault();
      if (!name.trim()) return;
      update(p => ({ ...p, petName: name.trim() })); setStatus("Đã lưu tên bạn đồng hành.");
    }}>
      <label htmlFor="pet-name">Tên bạn đồng hành</label>
      <input id="pet-name" maxLength={24} value={name} onChange={event => setName(event.target.value)} />
      <button className="outline" disabled={!name.trim()}>Lưu tên</button>
    </form>
    <div className="action-row"><button className="primary" onClick={() => care("Bé Mùi đang nhấm nháp lá non.")}>Cho ăn</button>
      <button className="outline" onClick={() => care("Bé Mùi vui vẻ chạy quanh vườn.")}>Vuốt ve</button></div>
    {status && <Result>{status}</Result>}
  </>;
}

const activities: Record<ActivityId, React.ComponentType<Props>> = {
  letters: Letters, market: Market, lion: Lion, lantern: Wish, tree: Wish, fishing: Fishing,
  fortune: FortuneActivity, luck: Luck, incense: Incense, bau: BauCua, lim: Puzzle, choi: Puzzle,
  pet: Pet, treasure: Puzzle,
};
export default function Activity(props: Props) {
  const Component = activities[activityDefinitions[props.stop.id].id];
  return <Component {...props} />;
}

