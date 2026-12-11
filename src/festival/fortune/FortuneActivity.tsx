"use client";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { addUnique, type Progress } from "../progress";
import type { Moment } from "../scenes";
import { creativeDeck, drawWithoutReplacement, fortuneCategories, iChingDeck, tarotDeck, themedDeck } from "./decks";
import { ichingCards, kingWenFromIndex } from "./iching";
import { tarotCards } from "./tarot";
import TarotArt from "./TarotArt";
import { readHexagram, tossLine, type HexagramReading, type LineSum } from "./engine";
import { emptyJournal, makeFortuneEntry, readFortuneJournal, toggleFavorite, writeFortuneJournal, type FortuneJournal } from "./journal";
import styles from "./fortune.module.css";
import { playSfx } from "../audio";

type Props = {
  update: Dispatch<SetStateAction<Progress>>;
  state: Progress;
  sound: boolean;
  share: (text: string) => Promise<void>;
  moment: (moment: Moment) => void;
};
const lineLabel = (line: LineSum) => line === 6 ? "Âm động" : line === 7 ? "Dương tĩnh" : line === 8 ? "Âm tĩnh" : "Dương động";

export default function FortuneActivity({ update, state, sound, share, moment }: Props) {
  const [mode, setMode] = useState<"creative" | "iching" | "romance" | "theme" | "tarot">("creative");
  const [result, setResult] = useState<string>();
  const [selectedCategory, setSelectedCategory] = useState("lots");
  const [lineIndex, setLineIndex] = useState(0);
  const [lines, setLines] = useState<LineSum[]>([]);
  const [reading, setReading] = useState<HexagramReading>();
  const [journal, setJournal] = useState<FortuneJournal>(emptyJournal);
  const [tarotSpread, setTarotSpread] = useState<(typeof tarotCards)[number][]>([]);
  const [tarotCount, setTarotCount] = useState<1 | 3>(1);
  const journalOwner = useRef<string | null>(null);
  const [aiText, setAiText] = useState("");
  const [aiStatus, setAiStatus] = useState("");
  const [isRattling, setIsRattling] = useState(false);
  useEffect(() => {
    let active = true;
    let sequence = 0;
    const loadJournal = async () => {
      const current = ++sequence;
      journalOwner.current = null;
      setJournal(readFortuneJournal());
      try {
        const response = await fetch("/api/fortune/journal", { cache: "no-store" });
        if (!active || current !== sequence) return;
        if (response.status === 401) return;
        if (!response.ok) return;
        const data = await response.json() as { ownerId?: string; entries?: FortuneJournal["entries"] };
        if (!active || current !== sequence || !data.ownerId || !Array.isArray(data.entries)) return;
        journalOwner.current = data.ownerId;
        const local = readFortuneJournal(data.ownerId);
        const combined = new Map([...data.entries, ...local.entries].map(entry => [entry.id, entry]));
        const merged: FortuneJournal = {
          entries: [...combined.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50),
          favorites: [...new Set([...local.favorites, ...data.entries.filter(entry => entry.favorite).map(entry => entry.id)])],
        };
        setJournal(merged); writeFortuneJournal(merged, data.ownerId);
        if (local.entries.length) await syncJournal(merged);
      } catch { /* Keep the current device's journal when sync is unavailable. */ }
    };
    const onVisibility = () => { if (document.visibilityState === "visible") void loadJournal(); };
    void loadJournal();
    window.addEventListener("loc:account-session-changed", loadJournal);
    window.addEventListener("focus", loadJournal);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { active = false; window.removeEventListener("loc:account-session-changed", loadJournal); window.removeEventListener("focus", loadJournal); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);
  function syncJournal(next: FortuneJournal) {
    if (!journalOwner.current) return Promise.resolve();
    return fetch("/api/fortune/journal", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries: next.entries.map(entry => ({ ...entry, favorite: next.favorites.includes(entry.id) })) }) });
  }
  function persistJournal(next: FortuneJournal) {
    setJournal(next); writeFortuneJournal(next, journalOwner.current ?? undefined);
    void syncJournal(next).catch(() => {});
  }
  function saveEntry(title: string, category: string, detail: string) {
    const entry = makeFortuneEntry(title, category, detail);
    const next = { ...journal, entries: [entry, ...journal.entries].slice(0, 50) };
    persistJournal(next);
  }
  function favorite(id: string) {
    const next = toggleFavorite(journal, id);
    persistJournal(next);
  }
  function shakeAnimation() {
    setIsRattling(true);
    window.setTimeout(() => setIsRattling(false), 750);
  }
  async function askAI(cardId: string, fallback: string) {
    setAiText(""); setAiStatus("Đang thử AI giải nghĩa...");
    try {
      const response = await fetch("/api/fortune/interpret", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId }),
      });
      const value = await response.json() as { ok?: boolean; text?: string; fallback?: string };
      if (!response.ok || !value.ok || !value.text) {
        setAiText(value.fallback || fallback); setAiStatus("AI chưa sẵn sàng; đang dùng lời giải nghĩa tĩnh."); return;
      }
      setAiText(value.text); setAiStatus("Giải nghĩa AI · chỉ để giải trí và suy ngẫm.");
    } catch {
      setAiText(fallback); setAiStatus("AI chưa kết nối; đang dùng lời giải nghĩa tĩnh.");
    }
  }
  function drawCreative() {
    const card = creativeDeck.cards[Math.floor(Math.random() * creativeDeck.cards.length)];
    if (!card) return;
    setResult(card.id); setAiText(""); setAiStatus(""); shakeAnimation();
    moment("draw"); playSfx("draw", sound);
    update(value => ({ ...value, fortunes: addUnique(value.fortunes, card.name) }));
    saveEntry(card.name, "Khai Xuân sáng tác", card.text ?? card.interpretation ?? "");
  }
  function castLine() {
    const line = tossLine();
    const next = [...lines, line];
    setLines(next);
    moment("draw"); playSfx("draw", sound);
    if (next.length === 6) {
      const result = readHexagram(next);
      setReading(result);
      update(value => ({ ...value, fortunes: addUnique(value.fortunes, `Kinh Dịch · mã cấu trúc ${result.primaryIndex}`) }));
      saveEntry(`Kinh Dịch · mã cấu trúc ${result.primaryIndex}`, "Kinh Dịch · kết quả cấu trúc chưa duyệt nguồn", `Hào động: ${result.changedLines.join(", ") || "không có"}; quẻ biến mã ${result.changedIndex}.`);
    } else setLineIndex(next.length);
  }
  function switchMode(next: "creative" | "iching" | "romance" | "theme" | "tarot") {
    setMode(next); setResult(undefined); setLines([]); setReading(undefined); setLineIndex(0); setAiText(""); setAiStatus("");
  }
  const card = creativeDeck.cards.find(item => item.id === result);
  const themedCard = themedDeck.cards.find(item => item.id === result);
  const tarotCard = tarotSpread[0] ?? tarotCards.find(item => item.id === result);
  const primaryHexagram = reading ? ichingCards[reading.kingWenNumber - 1] : undefined;
  const changedNumber = reading ? kingWenFromIndex(reading.changedIndex) : undefined;
  const changedHexagram = changedNumber ? ichingCards[changedNumber - 1] : undefined;
  const activeEntry = journal.entries.find(entry => entry.title === (card?.name ?? themedCard?.name ?? tarotCard?.name));
  return <>
    <div className="choice-list" role="group" aria-label="Chọn bộ quẻ">
      <button className="option" aria-pressed={mode === "creative"} onClick={() => switchMode("creative")}>Quẻ Khai Xuân · sáng tác</button>
      <button className="option" aria-pressed={mode === "iching"} onClick={() => switchMode("iching")}>Gieo 3 đồng xu · 6 hào</button>
      <button className="option" aria-pressed={mode === "theme"} onClick={() => switchMode("theme")}>Xin xăm & quẻ vui theo chủ đề</button>
      <button className="option" aria-pressed={mode === "tarot"} onClick={() => switchMode("tarot")}>Tarot vui LỘC · 78 lá sáng tác</button>
      <button className="option" aria-pressed={mode === "romance"} onClick={() => switchMode("romance")}>Rút chỉ đỏ · vui</button>
    </div>
    {mode === "creative" ? <>
      <div className={styles.actionArt} aria-hidden="true"><span className={styles.tube} data-active={isRattling}>籤</span></div>
      <button className="primary" data-scene-action onClick={drawCreative}>Lắc ống xăm và rút quẻ</button>
      {card && <div className="result" role="status">
        <span className="overline">QUẺ SÁNG TÁC</span><h3>{card.name}</h3>
        <p className="verse">{card.text}</p><p>{card.interpretation}</p><p><b>Việc nhỏ gợi ý:</b> {card.action}</p>
        <p><b>Học tập / công việc:</b> Chọn một bước vừa sức và dành thời gian tập trung cho nó.</p>
        <p><b>Tình cảm:</b> Lắng nghe và nói rõ điều mình trân trọng.</p>
        <p className="subtle">Nội dung sáng tác của dự án, chỉ để giải trí và suy ngẫm. Không phải dự đoán hoặc căn cứ quyết định sức khỏe, tài chính, hay việc hệ trọng.</p>
        <button className="outline" onClick={() => void askAI(card.id, card.interpretation ?? "Một gợi ý nhẹ nhàng để tự suy ngẫm.")}>Dùng AI giải nghĩa</button>
        {aiStatus && <p className="subtle" role="status">{aiStatus}</p>}{aiText && <p className={styles.scroll}>{aiText}</p>}
        {activeEntry && <button className="outline" onClick={() => favorite(activeEntry.id)}>{journal.favorites.includes(activeEntry.id) ? "★ Đã yêu thích" : "☆ Lưu yêu thích"}</button>}
        <button className="outline" onClick={() => void share(`Quẻ Khai Xuân “${card.name}” · ${card.text} — lời gợi ý giải trí từ LỘC`)}>Chia sẻ quẻ</button>
      </div>}
      <p className="subtle">Quẻ đã lưu: {state.fortunes.filter(name => creativeDeck.cards.some(item => item.name === name)).join(" · ") || "chưa có"}</p>
    </> : mode === "theme" ? <>
      <div className="choice-list" role="group" aria-label="Chọn chủ đề quẻ">
        {fortuneCategories.map(category => <button key={category.id} className="option" aria-pressed={selectedCategory === category.id}
          onClick={() => { setSelectedCategory(category.id); setResult(undefined); setAiText(""); }}>{category.title}</button>)}
      </div>
      <div className={styles.actionArt} aria-hidden="true"><span className={styles.tube} data-active={isRattling}>籤</span></div>
      <button className="primary" data-scene-action onClick={() => {
        const pool = themedDeck.cards.filter(item => item.category === selectedCategory && item.status === "published");
        if (!pool.length) return;
        const drawn = pool[Math.floor(Math.random() * pool.length)];
        setResult(drawn.id); setAiText(""); setAiStatus(""); shakeAnimation(); moment("draw"); playSfx("draw", sound);
        saveEntry(drawn.name, fortuneCategories.find(item => item.id === selectedCategory)?.title ?? "Quẻ vui", drawn.interpretation ?? "");
      }}>Lắc ống và rút quẻ</button>
      {themedCard && <div className={`${styles.scroll} result`} role="status">
        <span className="overline">{fortuneCategories.find(item => item.id === themedCard.category)?.title} · NỘI DUNG SÁNG TÁC</span>
        <h3>{themedCard.name}</h3><p>{themedCard.interpretation}</p><p><b>Việc nhỏ gợi ý:</b> {themedCard.action}</p>
        <p className="subtle">Không phải lời dự đoán; không dùng để quyết định sức khỏe, tiền bạc hay vận mệnh.</p>
        <button className="outline" onClick={() => void askAI(themedCard.id, themedCard.interpretation ?? "")}>Dùng AI giải nghĩa</button>
        {aiStatus && <p className="subtle" role="status">{aiStatus}</p>}{aiText && <p>{aiText}</p>}
        {activeEntry && <button className="outline" onClick={() => favorite(activeEntry.id)}>{journal.favorites.includes(activeEntry.id) ? "★ Đã yêu thích" : "☆ Lưu yêu thích"}</button>}
        <button className="outline" onClick={() => void share(`${themedCard.name} · ${themedCard.interpretation} — nội dung giải trí sáng tác của LỘC`)}>Chia sẻ thiệp</button>
      </div>}
      <div className={styles.draft}><b>Tarot 78 lá:</b> lời gợi mở và tranh vector do LỘC sáng tác, không dùng ảnh quét bộ bài thương mại.</div>
    </> : mode === "tarot" ? <>
      <p className="subtle">78 lá với lời gợi mở và minh họa vector do LỘC sáng tác. Lá bài là công cụ giải trí và tự suy ngẫm, không dự đoán tương lai.</p>
      <div className="choice-list" role="group" aria-label="Số lá Tarot">
        <button className="option" aria-pressed={tarotCount === 1} onClick={() => { setTarotCount(1); setTarotSpread([]); }}>Một lá</button>
        <button className="option" aria-pressed={tarotCount === 3} onClick={() => { setTarotCount(3); setTarotSpread([]); }}>Ba lá · tình huống / góc nhìn / bước nhỏ</button>
      </div>
      <button className="primary" data-scene-action onClick={() => {
        const drawn = drawWithoutReplacement(tarotCards, tarotCount);
        setTarotSpread(drawn); setResult(drawn[0]?.id); setAiText(""); setAiStatus(""); shakeAnimation(); moment("draw"); playSfx("draw", sound);
        const saved = drawn.map((picked, index) => makeFortuneEntry(tarotCount === 1 ? picked.name : `Tarot ${index + 1}/3 · ${picked.name}`, `Tarot vui · ${picked.arcana}`, picked.interpretation));
        persistJournal({ ...journal, entries: [...saved, ...journal.entries].slice(0, 50) });
      }}>{tarotCount === 1 ? "Rút một lá Tarot" : "Rút trải bài ba lá"}</button>
      {tarotSpread.length > 0 && <div className="result tarot-result" role="status">
        {tarotSpread.map((picked, index) => <article key={picked.id}>
          <TarotArt card={picked} /><span className="overline">{tarotSpread.length === 3 ? ["TÌNH HUỐNG", "GÓC NHÌN", "BƯỚC NHỎ"][index] : picked.arcana} · LỜI GỢI MỞ SÁNG TÁC</span>
          <h3>{picked.name}</h3><p>{picked.interpretation}</p><p><b>Việc nhỏ gợi ý:</b> {picked.action}</p>
          <button className="outline" onClick={() => void askAI(picked.id, picked.interpretation)}>Dùng AI giải nghĩa</button>
          {aiStatus && tarotSpread[0]?.id === picked.id && <p className="subtle" role="status">{aiStatus}</p>}{aiText && tarotSpread[0]?.id === picked.id && <p>{aiText}</p>}
          {journal.entries.filter(entry => entry.title === picked.name || entry.title.endsWith(`· ${picked.name}`)).map(entry => <button key={entry.id} className="outline" onClick={() => favorite(entry.id)}>{journal.favorites.includes(entry.id) ? "★ Đã yêu thích" : "☆ Lưu yêu thích"}</button>)}
        </article>)}
        <p className="subtle">Không phải dự đoán hay lời khuyên y tế, tài chính, pháp lý.</p>
        <button className="outline" onClick={() => void share(`Trải Tarot vui LỘC: ${tarotSpread.map((picked, index) => `${index + 1}. ${picked.name} — ${picked.interpretation}`).join("; ")} · nội dung sáng tác để suy ngẫm, không dự đoán tương lai.`)}>Chia sẻ trải bài</button>
      </div>}
    </> : mode === "iching" ? <>
      <p className="subtle">Gieo lần lượt từ hào dưới lên. Mỗi hào dùng tổng của ba đồng xu.</p>
      <div className={styles.actionArt} aria-hidden="true">{[0, 1, 2].map(index => <span key={index} className={styles.coin} data-active={isRattling}>◎</span>)}</div>
      <div className="hexagram-lines" aria-label="Các hào từ dưới lên">
        {Array.from({ length: 6 }, (_, index) => {
          const line = lines[index];
          return <div key={index} className="hexagram-line"><span>Hào {index + 1}{index === 0 ? " · dưới" : index === 5 ? " · trên" : ""}</span><b>{line ? `${lineLabel(line)} (${line})` : "Chưa gieo"}</b></div>;
        })}
      </div>
      {!reading ? <button className="primary" data-scene-action onClick={() => { shakeAnimation(); castLine(); }}>Gieo hào {lineIndex + 1}/6</button> : <div className="result" role="status">
        <span className="overline">THỨ TỰ VĂN VƯƠNG · DIỄN GIẢI SÁNG TÁC</span>
        <h3>{primaryHexagram?.symbol} Quẻ {reading.kingWenNumber} · {primaryHexagram?.vietnamese} ({primaryHexagram?.pinyin})</h3>
        <p>{primaryHexagram?.interpretation}</p><p><b>Việc nhỏ gợi ý:</b> {primaryHexagram?.action}</p>
        <h4>{changedHexagram?.symbol} Quẻ biến {changedHexagram?.number} · {changedHexagram?.vietnamese}</h4><p>{changedHexagram?.interpretation}</p>
        <p className="subtle">Mã kỹ thuật hiện tại {reading.primaryIndex} → {reading.changedIndex}; quẻ được đối chiếu theo thứ tự Văn Vương và gieo hào từ dưới lên.</p>
        <p>Hào động: {reading.changedLines.length ? reading.changedLines.join(", ") : "không có"} (đếm từ dưới lên).</p>
        <p>Trải nghiệm dựa trên 64 tên quẻ thứ tự Văn Vương; phần diễn giải tiếng Việt là lời gợi mở sáng tác, không phải nguyên văn hay dự đoán.</p>
        <button className="outline" onClick={() => void share(`Mình vừa gieo ${primaryHexagram?.vietnamese}, quẻ biến ${changedHexagram?.vietnamese ?? "chưa xác định"} tại Thiên Cơ Các. Chỉ là hoạt động giải trí và suy ngẫm.`)}>Chia sẻ kết quả</button>
      </div>}
      {reading && <button className="outline" onClick={() => { setLines([]); setReading(undefined); setLineIndex(0); }}>Gieo lượt mới</button>}
      <p className="subtle">Tên quẻ đối chiếu bản Chu Dịch theo thứ tự Văn Vương; diễn giải tiếng Việt do dự án biên soạn. Trải nghiệm chỉ mang tính giải trí, không dự báo chắc chắn.</p>
      <span hidden>{iChingDeck.title}</span>
    </> : <>
      <div className="result" role="status" aria-live="polite">
        <div aria-hidden="true" style={{ color: "#a63238", fontSize: 32 }}>❀ ───── ❀</div>
        <h3>Chỉ đỏ đầu xuân</h3>
        <p>Con số duyên vui của lượt này: <b>{result ? result.replace("duyen-", "") : "—"}</b></p>
        <p>Con số được rút ngẫu nhiên để giải trí; không nói trước chuyện tình cảm hay tương lai.</p>
        {result && <button className="outline" onClick={() => void share(`Miếu nhân duyên gửi mình con số vui ${result.replace("duyen-", "")} · chỉ để giải trí.`)}>Chia sẻ thiệp</button>}
      </div>
      <button className="primary" data-scene-action onClick={() => {
        const number = Math.floor(Math.random() * 100) + 1;
        setResult(`duyen-${number}`);
        saveEntry(`Chỉ đỏ · số vui ${number}`, "Nhân duyên · giải trí", "Chỉ số ngẫu nhiên, không phải dự báo.");
        moment("draw");
      }}>{result ? "Rút số vui mới" : "Rút số duyên vui"}</button>
      <p className="subtle">Chỉ đỏ và hoa đào là biểu tượng trang trí. Đây không phải lời khẳng định hay tư vấn quan hệ.</p>
    </>}
    <section className={styles.journal} aria-label="Lịch sử quẻ">
      <h3>Lịch sử quẻ</h3>
      {journal.entries.length ? <ul className={styles.journalList}>{journal.entries.slice(0, 8).map(entry => <li className={styles.journalItem} key={entry.id}>
        <span>{entry.title}<small>{entry.category} · {new Date(entry.createdAt).toLocaleDateString("vi-VN")}</small></span>
        <button className="outline" onClick={() => favorite(entry.id)} aria-label={`${journal.favorites.includes(entry.id) ? "Bỏ yêu thích" : "Yêu thích"} ${entry.title}`}>{journal.favorites.includes(entry.id) ? "★" : "☆"}</button>
      </li>)}</ul> : <p className="subtle">Chưa có lượt rút nào được lưu trên thiết bị này.</p>}
      <h4>Mục yêu thích</h4>
      {journal.entries.filter(entry => journal.favorites.includes(entry.id)).length
        ? <ul className={styles.journalList}>{journal.entries.filter(entry => journal.favorites.includes(entry.id)).map(entry => <li className={styles.journalItem} key={`fav-${entry.id}`}>
          <span>{entry.title}<small>{entry.category}</small></span><button className="outline" onClick={() => favorite(entry.id)}>Bỏ lưu</button>
        </li>)}</ul>
        : <p className="subtle">Bạn chưa lưu mục yêu thích nào.</p>}
    </section>
    <div className={styles.draft}><b>{tarotDeck.title}:</b> {tarotDeck.cards.length} lá, minh họa SVG gốc và lời diễn giải sáng tác.</div>
    <div className={styles.draft}><b>Quẻ chủ đề:</b> nội dung sáng tác đã biên tập; các bộ trích dẫn truyền thống chỉ được bật khi xác minh nguồn.</div>
  </>;
}
