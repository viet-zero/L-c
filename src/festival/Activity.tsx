"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { greetings, words, type Stop } from "./content";
import { addUnique, pick, vietnamDay, type Progress } from "./progress";
import { playSfx, tone } from "./audio";
import type { Moment } from "./scenes";
import AtlasSprite from "./AtlasSprite";
import Shake from "./MotionAction";
import Fishing from "./fishing/FishingActivity";
import { createWish } from "./ritual/wishes";
import { initialRitualState, transitionRitual } from "./ritual/actions";
import { petMoodAt, updatePet, type PetState } from "./ritual/pet";
import FortuneActivity from "./fortune/FortuneActivity";
import type { ActivityId } from "../contracts/loc";
import { activityDefinitions } from "../contracts/activities";
import BauCuaMark, { type BauCuaAnimal } from "./BauCuaMark";
import { useServerReward, type ServerActionResult } from "./useServerReward";

type Props = {
  stop: Stop; state: Progress; update: Dispatch<SetStateAction<Progress>>;
  online?: boolean; ownerId?: string | null; claimDaily?: () => Promise<{ claimed: boolean; balance: number }>;
  onRewardBalance?: (balance: number) => void;
  submitRewardEvent?: (action: string) => Promise<ServerActionResult>;
  restartRewardSession?: () => Promise<void>;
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
function Market({ state, update, sound, online, claimDaily, submitRewardEvent }: Props) {
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [received, setReceived] = useState(false);
  const day = vietnamDay();
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimMessage, setClaimMessage] = useState("");
  const claimed = online ? received : state.giftDate === day;
  async function envelope() {
    if (claiming || claimed) return;
    setClaiming(true); setClaimError("");
    try {
      if (online) {
        if (!claimDaily) throw new Error("Ví trực tuyến chưa sẵn sàng.");
        const result = await claimDaily();
        setClaimMessage(result.claimed ? "Máy chủ đã xác nhận lì xì 20 Xu Lộc." : "Bạn đã nhận lì xì hôm nay.");
      } else {
        update(p => p.giftDate === day ? p : { ...p, coins: p.coins + 20, giftDate: day });
      }
      setReceived(true); tone(4, sound);
    } catch (error) { setClaimError(error instanceof Error ? error.message : "Chưa xác nhận được lì xì."); }
    finally { setClaiming(false); }
  }
  async function wrap(item: string) {
    if (wrapping[step] !== item) { setWrong(true); return; }
    const event = ["leaves", "rice", "filling", "fold", "tie"][step];
    if (submitRewardEvent && !(await submitRewardEvent(event)).accepted) return;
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
    <div className="gift-strip"><AtlasSprite atlas="items" index={1} label="Bao lì xì" size={38} /><div><b>Lì xì từ Chợ Tết</b><small>Mỗi ngày một bao · 20 Xu Lộc</small></div>
      <button className="outline" disabled={claimed || claiming} onClick={() => void envelope()}>{claiming ? "Đang xác nhận…" : claimed ? "Đã nhận hôm nay" : "Mở lì xì"}</button></div>
    {claimError && <p role="alert">{claimError}</p>}
    {received && <Result>{claimMessage || greetings[0]}</Result>}</>;
}

const rhythm = ["Tùng", "Cắc", "Tùng", "Tùng", "Cắc"];
function Lion({ sound, update, submitRewardEvent, restartRewardSession }: Props) {
  const [mode, setMode] = useState<"ready" | "listen" | "play" | "win">("ready");
  const [beat, setBeat] = useState("");
  const [index, setIndex] = useState(0);
  const timer = useTimer();
  function play(index: number) {
    if (index === rhythm.length) { setBeat(""); setMode("play"); return; }
    const hit = rhythm[index];
    setBeat(hit);
    playSfx("lion", sound);
    timer.schedule(() => play(index + 1), 650);
  }
  return <><div className="rhythm-display" role="status">{beat || (mode === "play" ? `${index}/${rhythm.length} nhịp` : <AtlasSprite atlas="items" index={14} label="Trống hội" size={48} />)}</div>
    <div className="action-row">
      <button className="primary" disabled={mode === "listen"} onClick={() => { setIndex(0); setMode("listen"); play(0); }}>Xem nhịp mẫu</button>
      {mode === "play" && ["Tùng", "Cắc"].map(hit => <button className="outline" key={hit} onClick={async () => {
        playSfx("lion", sound);
        if (rhythm[index] !== hit) { await restartRewardSession?.(); setIndex(0); setMode("ready"); return; }
        if (submitRewardEvent && !(await submitRewardEvent(hit)).accepted) return;
        if (index + 1 === rhythm.length) {
        setMode("win"); playSfx("firework", sound); update(p => ({ ...p, treasures: addUnique(p.treasures, "Trống lân") }));
        } else setIndex(index + 1);
      }}>{hit}</button>)}
    </div>
    {mode === "ready" && <p className="subtle">Xem nhịp mẫu rồi gõ lại theo đúng thứ tự.</p>}
      {mode === "win" && <Result><p>Lân đã vào sân! Bạn nhận một trống lân lưu niệm.</p><p>Điểm nhịp: {rhythm.length}/{rhythm.length}</p>
        <button className="outline" onClick={() => { setMode("ready"); setIndex(0); setBeat(""); }}>Chơi lại</button>
      </Result>}
  </>;
}

const faces: readonly { name: BauCuaAnimal }[] = ["Bầu", "Cua", "Tôm", "Cá", "Gà", "Nai"].map(name => ({ name: name as BauCuaAnimal }));
function BauCua({ sound, update }: Props) {
  const [selected, select] = useState<typeof faces[number]>();
  const [roll, setRoll] = useState<(typeof faces[number])[]>([]);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  function restart() { setRoll([]); setRound(0); setScore(0); setFinished(false); setStarted(false); }
  function throwDice() {
    if (!selected || finished) return;
    const result = Array.from({ length: 3 }, () => pick(faces));
    const points = result.filter(face => face.name === selected.name).length;
    setRoll(result); setScore(value => value + points); setRound(value => value + 1); tone(1, sound);
    if (round === 2) {
      setFinished(true);
      update(p => ({ ...p, treasures: addUnique(p.treasures, "Huy hiệu Bầu Cua · kỷ niệm, không chuyển nhượng") }));
    }
  }
  return <>
    <p className="subtle">Chọn một linh vật rồi đoán ba lượt. Mỗi mặt trùng được 1 điểm. Không đặt cược và không sử dụng Xu Lộc hay vật phẩm chuyển nhượng.</p>
    {!started ? <><div className="choice-list bau-cua-faces">{faces.map(face => <button className="option" key={face.name} aria-pressed={face === selected}
      onClick={() => { select(face); setRoll([]); }}><BauCuaMark animal={face.name} />{face.name}</button>)}</div>
      <button className="primary" disabled={!selected} onClick={() => { setStarted(true); setRound(0); setScore(0); setRoll([]); }}>Bắt đầu ván</button></>
      : <><p role="status">Lượt {Math.min(round + 1, 3)}/3 · Điểm {score}</p>
        {!finished && <button className="primary" onClick={throwDice}>Lắc ba mặt · lượt {round + 1}</button>}
        {roll.length > 0 && <div className="result"><div className="dice" aria-label={`Ba mặt: ${roll.map(face => face.name).join(", ")}`}>{roll.map((face, index) => <BauCuaMark key={`${face.name}-${index}`} animal={face.name} size={42} />)}</div>
          <p>Trùng hình {selected?.name} trên {roll.filter(face => face.name === selected?.name).length}/3 mặt.</p></div>}
        {finished && <Result><h3>Kết thúc ván · {score} điểm</h3><p>Bạn nhận huy hiệu lưu niệm không chuyển nhượng.</p>
          <button className="outline" onClick={restart}>Chơi lại</button></Result>}
      </>}
  </>;
}

function Wish({ stop, state, update, sound, moment, draft }: Props) {
  const [text, setText] = useState(draft);
  const [saved, setSaved] = useState("");
  const [withLetter, setWithLetter] = useState(false);
  const [publicOptIn, setPublicOptIn] = useState(false);
  const [wishError, setWishError] = useState("");
  const tree = stop.id === "tree";
  const letter = state.letters.at(-1);
  function save(event: FormEvent) {
    event.preventDefault();
    const wish = createWish({ id: crypto.randomUUID(), text, place: stop.name, createdAt: new Date().toISOString(), makePublic: publicOptIn });
    if (!wish) { setWishError("Điều ước trống, quá dài hoặc có vẻ chứa thông tin riêng tư. Hãy sửa nội dung trước khi lưu."); return; }
    const value = wish.text;
    update(p => ({ ...p, wishes: [...p.wishes, { ...wish, letter: withLetter ? letter : undefined }].slice(-50) }));
    moment("wish");
    setText(""); setSaved(value); setWishError(""); tone(4, sound);
  }
  return <form onSubmit={save}>
    <label className="field-label" htmlFor="wish-text">Điều ước của bạn</label>
    <textarea id="wish-text" maxLength={140} value={text} onChange={event => setText(event.target.value)} rows={3} placeholder="Năm mới, mình mong…" />
    {!tree && !text && state.fishBlessing && <button className="outline" type="button" onClick={() => setText(state.fishBlessing)}>Dùng lời chúc vừa câu</button>}
    {letter && !tree && <label className="attach-letter"><input type="checkbox" checked={withLetter} onChange={event => setWithLetter(event.target.checked)} /> Gắn chữ {letter} lên đèn</label>}
    <label className="attach-letter"><input type="checkbox" checked={publicOptIn} onChange={event => setPublicOptIn(event.target.checked)} /> Tôi đồng ý đánh dấu điều ước để công khai</label>
    <p className="subtle">Mặc định là riêng tư. Bản chơi khách hiện lưu trên thiết bị; điều ước được đánh dấu công khai chưa đồng bộ lên máy chủ.</p>
    {wishError && <p role="alert" className="subtle">{wishError}</p>}
    <button className="primary" disabled={!text.trim()}>{tree ? "Buộc dải lụa" : "Thả hoa đăng"}</button>
    {saved && <Result><div className="wish-glow"><AtlasSprite atlas="items" index={tree ? 8 : 7} label={tree ? "Dải lụa đào" : "Hoa đăng"} size={44} /></div><p>{saved}</p>
      <p>{tree ? "Dải lụa đã treo trên cành đào." : "Hoa đăng đang trôi trên hồ sen."}</p></Result>}
  </form>;
}

function Incense({ sound, moment }: Props) {
  const [ritual, dispatch] = useReducer(transitionRitual, initialRitualState);
  const lit = ritual.completed.includes("incense");
  const offered = useRef(new Set<string>());
  const timer = useTimer();
  function offer(action: "incense" | "flower" | "bell" | "candle" | "lotus") {
    if (offered.current.has(action)) return;
    offered.current.add(action);
    dispatch({ type: "COMPLETE", action });
    moment(action === "incense" || action === "candle" ? "lit" : "wish");
    tone(action === "bell" ? 0 : action === "lotus" ? 4 : 2, sound);
  }
  function cancelHold() { timer.clear(); dispatch({ type: "HOLD_CANCEL" }); }
  return <><div className="incense" data-lit={lit}><span /><span /><span /><i /></div>
    <button className="primary" data-scene-action disabled={lit} onPointerDown={() => {
      dispatch({ type: "HOLD_START" }); timer.schedule(() => offer("incense"), 600);
    }} onPointerUp={cancelHold} onPointerLeave={cancelHold} onPointerCancel={cancelHold} onClick={() => offer("incense")}>
      {lit ? "Hương đã thắp" : "Chạm hoặc giữ để thắp hương"}
    </button>
    <div className="ritual-display" data-actions={ritual.completed.join(" ")} aria-live="polite">
      {ritual.completed.includes("flower") && <span className="ritual-flower">❀</span>}
      {ritual.completed.includes("bell") && <span className="ritual-bell">♢</span>}
      {ritual.completed.includes("candle") && <span className="ritual-candle" role="img" aria-label="Nến đã thắp" />}
      {ritual.completed.includes("lotus") && <span className="ritual-lotus">✿</span>}
      {ritual.completed.includes("incense") && <span className="ritual-smoke">≈</span>}
    </div>
    <div className="action-row">{(["flower", "bell", "candle", "lotus"] as const).map((action, index) =>
      <button className="outline" key={action} disabled={ritual.completed.includes(action)} onClick={() => offer(action)}>
        <AtlasSprite atlas="props" index={[12, 15, 10, 11][index]} label="" size={40} />{["Dâng hoa", "Thỉnh chuông", "Thắp nến", "Thả hoa đăng"][index]}
      </button>)}</div>
    {lit && <Result>Gửi một lời bình an đến những người bạn nhớ.</Result>}
    <p className="subtle">Hoạt động tượng trưng, dành cho một phút tĩnh lặng. Đã thực hiện {ritual.completed.length}/5 nghi thức.</p></>;
}

function Luck({ sound, share, moment }: Props) {
  const [message, setMessage] = useState("");
  const [joy, setJoy] = useState(0);
  function bless() { setMessage(pick(greetings)); setJoy(value => Math.min(100, value + 17)); moment("shake"); tone(3, sound); }
  return <><div className="thantai-scene" aria-label="Cảnh Thần Tài, cây tiền và tụ bảo bồn" data-blessing={joy > 0}>
      <div className="wealth-host"><AtlasSprite atlas="npc" index={1} label="Thần Tài chibi" size={82} /><span>Thần Tài</span></div>
      <div className="money-tree" aria-hidden="true"><AtlasSprite atlas="props" index={1} label="Cây mai tài lộc" size={100} /><span className="tree-trunk">♣</span><i>◈</i><i>✦</i><i>◈</i><i>✦</i></div>
      <div className="treasure-basin"><AtlasSprite atlas="props" index={8} label="Tụ bảo bồn" size={70} /></div>
      <div className="money-rain" aria-hidden="true">{joy > 0 && Array.from({ length: 9 }, (_, index) => <i key={`${joy}-${index}`} style={{ "--coin-index": index } as React.CSSProperties}>◈</i>)}</div>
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
function Puzzle({ stop, update, sound, submitRewardEvent }: Props) {
  const id = stop.id as keyof typeof puzzles;
  const rounds = puzzles[id];
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const round = rounds[index];
  const reward = { lim: "Dải lụa ngày hội", choi: "Thẻ Chòi Xuân", treasure: "Đèn lồng cổng làng" }[id];
  function replay() { setIndex(0); setWrong(false); setStarted(false); setFinished(false); setScore(0); }
  return <>{id !== "treasure" && <p className="subtle">{id === "lim"
    ? "Quan họ là lối hát đối đáp của vùng Kinh Bắc. Đây là trò nối lời do LỘC sáng tác."
    : "Bài Chòi miền Trung kết hợp trò chơi thẻ và diễn xướng. Đây là trò ghép thẻ do LỘC sáng tác."}</p>}
    {!started ? <><p className="subtle">Hướng dẫn: đọc hai câu gợi ý, chọn đáp án đúng để ghi điểm và nhận vật phẩm lưu niệm.</p>
      <button className="primary" onClick={() => setStarted(true)}>Bắt đầu · 0/{rounds.length} điểm</button></>
      : round && !finished ? <><p role="status">Lượt {index + 1}/{rounds.length} · Điểm {score}</p><p className="riddle">{round.line}</p>
      <div className="choice-list">{round.options.map(option => <button className="option" key={option} onClick={async () => {
        if (option !== round.answer) { setWrong(true); return; }
        if (submitRewardEvent && !(await submitRewardEvent(option)).accepted) return;
        setWrong(false); tone(3, sound); setScore(value => value + 1); setIndex(index + 1);
        if (index === rounds.length - 1) { setFinished(true); update(p => ({ ...p, treasures: addUnique(p.treasures, reward) })); }
      }}>{option}</button>)}</div>
      {wrong && <p className="subtle" role="status">Đọc lại gợi ý và thử một lựa chọn khác nhé.</p>}
    </> : finished && <Result><h3>Kết thúc · {score}/{rounds.length} điểm</h3><p>Bạn đã nhận {reward.toLocaleLowerCase("vi")}.</p>
      <button className="outline" onClick={replay}>Chơi lại</button></Result>}
  </>;
}

function Pet({ state, update, sound }: Props) {
  const [name, setName] = useState(state.petName);
  const [status, setStatus] = useState("");
  const [pet, setPet] = useState<PetState>({ name: state.petName, careCount: state.petCare, mood: "idle" });
  const [outfit, setOutfit] = useState(state.petOutfit || "áo xuân đỏ");
  const [item, setItem] = useState(state.petItems.at(-1) || "khăn lụa");
  const timer = useTimer();
  useEffect(() => {
    const wake = () => setPet(current => ({ ...current, mood: petMoodAt(current, Date.now()) }));
    const interval = setInterval(wake, 30_000);
    return () => clearInterval(interval);
  }, []);
  function care(message: string, type: "FEED" | "PET") {
    const at = Date.now();
    setPet(current => updatePet(current, { type, at }));
    update(p => ({ ...p, petCare: updatePet({ name: p.petName, careCount: p.petCare, mood: "idle" }, { type, at }).careCount }));
    setStatus(message); playSfx("pet", sound);
    timer.schedule(() => setPet(current => updatePet(current, { type: "RESTORE" })), 3000);
  }
  function saveOutfit(value: string) { setOutfit(value); update(p => ({ ...p, petOutfit: value })); }
  function saveItem(value: string) { setItem(value); update(p => ({ ...p, petItems: addUnique(p.petItems, value) })); }
  return <><div className={`pet-portrait pet-${pet.mood}`}><AtlasSprite atlas="npc" index={pet.mood === "happy" ? 7 : 6} label={`Linh vật dê ${state.petName}`} size={160} />
      <span className="pet-costume">{outfit} · {item}</span></div>
    <p className="subtle">“Chào bạn! Mình là {state.petName}. Chúc bạn một mùa xuân vui vẻ.”</p>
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
    <div className="action-row"><button className="primary" onClick={() => care("Bé Mùi đang nhấm nháp lá non.", "FEED")}>Cho ăn</button>
      <button className="outline" onClick={() => care("Bé Mùi vui vẻ chạy quanh vườn.", "PET")}>Vuốt ve</button></div>
    <div className="pet-wardrobe"><label>Trang phục<select value={outfit} onChange={event => saveOutfit(event.target.value)}><option>áo xuân đỏ</option><option>áo xanh ngọc</option><option>áo vàng mai</option></select></label>
      <label>Vật phẩm<select value={item} onChange={event => saveItem(event.target.value)}><option>khăn lụa</option><option>nơ đào</option><option>chuông nhỏ</option></select></label></div>
    <p className="subtle">Tâm trạng: {pet.mood === "happy" ? "vui vẻ" : pet.mood === "sleep" ? "đang ngủ" : "thảnh thơi"} · {pet.mood === "sleep" ? "Bé Mùi nghỉ ngơi, không mất tiến độ chăm sóc." : "Chúc năm mới nhiều niềm vui!"}</p>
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
  const definition = activityDefinitions[props.stop.id];
  const reward = useServerReward(props.stop.id, props.ownerId ?? null, Boolean(props.online && definition.rewardPolicy === "skill-xu"), props.onRewardBalance);
  const submitRewardEvent = definition.rewardPolicy === "skill-xu" ? reward.submit : undefined;
  const restartRewardSession = definition.rewardPolicy === "skill-xu" ? reward.restartSession : undefined;
  return <><Component {...props} submitRewardEvent={submitRewardEvent} restartRewardSession={restartRewardSession} />
    {props.online && definition.rewardPolicy === "skill-xu" && reward.status && <div className={`server-reward server-reward-${reward.status.kind}`} role="status">
      <span>{reward.status.message}</span>{reward.status.retryable && <button className="outline" type="button" onClick={reward.retry}>Thử đồng bộ thưởng</button>}
    </div>}
  </>;
}

