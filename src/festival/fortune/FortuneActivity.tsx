"use client";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { addUnique, type Progress } from "../progress";
import type { Moment } from "../scenes";
import { creativeDeck, fortuneCategories, iChingDeck, tarotDeck, themedDeck } from "./decks";
import { readHexagram, tossLine, type HexagramReading, type LineSum } from "./engine";
import { emptyJournal, makeFortuneEntry, readFortuneJournal, toggleFavorite, writeFortuneJournal, type FortuneJournal } from "./journal";
import styles from "./fortune.module.css";

type Props = {
  update: Dispatch<SetStateAction<Progress>>;
  state: Progress;
  sound: boolean;
  share: (text: string) => Promise<void>;
  moment: (moment: Moment) => void;
};
const lineLabel = (line: LineSum) => line === 6 ? "Âm động" : line === 7 ? "Dương tĩnh" : line === 8 ? "Âm tĩnh" : "Dương động";

export default function FortuneActivity({ update, state, share, moment }: Props) {
  const [mode, setMode] = useState<"creative" | "iching" | "romance" | "theme">("creative");
  const [result, setResult] = useState<string>();
  const [selectedCategory, setSelectedCategory] = useState("lots");
  const [lineIndex, setLineIndex] = useState(0);
  const [lines, setLines] = useState<LineSum[]>([]);
  const [reading, setReading] = useState<HexagramReading>();
  const [journal, setJournal] = useState<FortuneJournal>(emptyJournal);
  const [aiText, setAiText] = useState("");
  const [aiStatus, setAiStatus] = useState("");
  const [isRattling, setIsRattling] = useState(false);
  useEffect(() => setJournal(readFortuneJournal()), []);
  function saveEntry(title: string, category: string, detail: string) {
    const entry = makeFortuneEntry(title, category, detail);
    const next = { ...journal, entries: [entry, ...journal.entries].slice(0, 50) };
    setJournal(next); writeFortuneJournal(next);
  }
  function favorite(id: string) {
    const next = toggleFavorite(journal, id);
    setJournal(next); writeFortuneJournal(next);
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
    moment("draw");
    update(value => ({ ...value, fortunes: addUnique(value.fortunes, card.name) }));
    saveEntry(card.name, "Khai Xuân sáng tác", card.text ?? card.interpretation ?? "");
  }
  function castLine() {
    const line = tossLine();
    const next = [...lines, line];
    setLines(next);
    moment("draw");
    if (next.length === 6) {
      const result = readHexagram(next);
      setReading(result);
      update(value => ({ ...value, fortunes: addUnique(value.fortunes, `Kinh Dịch · mã cấu trúc ${result.primaryIndex}`) }));
      saveEntry(`Kinh Dịch · mã cấu trúc ${result.primaryIndex}`, "Kinh Dịch · kết quả cấu trúc chưa duyệt nguồn", `Hào động: ${result.changedLines.join(", ") || "không có"}; quẻ biến mã ${result.changedIndex}.`);
    } else setLineIndex(next.length);
  }
  function switchMode(next: "creative" | "iching" | "romance" | "theme") {
    setMode(next); setResult(undefined); setLines([]); setReading(undefined); setLineIndex(0); setAiText(""); setAiStatus("");
  }
  const card = creativeDeck.cards.find(item => item.id === result);
  const themedCard = themedDeck.cards.find(item => item.id === result);
  const activeEntry = journal.entries.find(entry => entry.title === (card?.name ?? themedCard?.name));
  return <>
    <div className="choice-list" role="group" aria-label="Chọn bộ quẻ">
      <button className="option" aria-pressed={mode === "creative"} onClick={() => switchMode("creative")}>Quẻ Khai Xuân · sáng tác</button>
      <button className="option" aria-pressed={mode === "iching"} onClick={() => switchMode("iching")}>Gieo 3 đồng xu · 6 hào</button>
      <button className="option" aria-pressed={mode === "theme"} onClick={() => switchMode("theme")}>Xin xăm & quẻ vui theo chủ đề</button>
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
        setResult(drawn.id); setAiText(""); setAiStatus(""); shakeAnimation(); moment("draw");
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
      <div className={styles.draft}><b>Tarot 78 lá:</b> bộ dữ liệu đang là bản nháp, chưa phát hành nếu thiếu nguồn/quyền và hình ảnh được duyệt.</div>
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
        <span className="overline">KẾT QUẢ CẤU TRÚC · CHƯA CÓ DIỄN GIẢI NGUỒN DUYỆT</span>
        <h3>Mã cấu trúc {reading.primaryIndex}</h3><p>Mã cấu trúc biến: {reading.changedIndex}</p><p className="subtle">Mã nhị phân 0–63 theo hào từ dưới lên; thứ tự Văn Vương đang được biên soạn.</p>
        <p>Hào động: {reading.changedLines.length ? reading.changedLines.join(", ") : "không có"} (đếm từ dưới lên).</p>
        <p>Chưa hiển thị nguyên văn hay lời đoán. Bộ 64 quẻ đang là bản nháp cho tới khi có nguồn và quyền sử dụng được duyệt.</p>
        <button className="outline" onClick={() => void share(`Mình vừa gieo một quẻ vui tại Thiên Cơ Các: mã cấu trúc ${reading.primaryIndex}, mã biến ${reading.changedIndex}. Đây là hoạt động giải trí, chưa kèm diễn giải.`)}>Chia sẻ kết quả</button>
      </div>}
      {reading && <button className="outline" onClick={() => { setLines([]); setReading(undefined); setLineIndex(0); }}>Gieo lượt mới</button>}
      <p className="subtle">Kinh Dịch, Tarot và các bộ mở rộng chưa được phát hành nếu thiếu nguồn nội dung/quyền sử dụng. Trải nghiệm chỉ mang tính giải trí, không dự báo chắc chắn.</p>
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
    <div className={styles.draft}><b>Tarot 78 lá:</b> {tarotDeck.status === "draft" ? "đang chờ dữ liệu, hình ảnh và quyền sử dụng được duyệt." : "đã được duyệt."}</div>
    <div className={styles.draft}><b>Quẻ chủ đề:</b> nội dung sáng tác đã biên tập; các bộ trích dẫn truyền thống chỉ được bật khi xác minh nguồn.</div>
  </>;
}
