"use client";
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { addUnique, type Progress } from "../progress";
import type { Moment } from "../scenes";
import { creativeDeck, iChingDeck } from "./decks";
import { readHexagram, tossLine, type HexagramReading, type LineSum } from "./engine";

type Props = {
  update: Dispatch<SetStateAction<Progress>>;
  state: Progress;
  sound: boolean;
  share: (text: string) => Promise<void>;
  moment: (moment: Moment) => void;
};
const lineLabel = (line: LineSum) => line === 6 ? "Âm động" : line === 7 ? "Dương tĩnh" : line === 8 ? "Âm tĩnh" : "Dương động";

export default function FortuneActivity({ update, state, share, moment }: Props) {
  const [mode, setMode] = useState<"creative" | "iching" | "romance">("creative");
  const [result, setResult] = useState<string>();
  const [lineIndex, setLineIndex] = useState(0);
  const [lines, setLines] = useState<LineSum[]>([]);
  const [reading, setReading] = useState<HexagramReading>();
  function drawCreative() {
    const card = creativeDeck.cards[Math.floor(Math.random() * creativeDeck.cards.length)];
    if (!card) return;
    setResult(card.id);
    moment("draw");
    update(value => ({ ...value, fortunes: addUnique(value.fortunes, card.name) }));
  }
  function castLine() {
    const line = tossLine();
    const next = [...lines, line];
    setLines(next);
    moment("draw");
    if (next.length === 6) {
      setReading(readHexagram(next));
      update(value => ({ ...value, fortunes: addUnique(value.fortunes, `Kinh Dịch ${readHexagram(next).primaryIndex + 1}`) }));
    } else setLineIndex(next.length);
  }
  function switchMode(next: "creative" | "iching" | "romance") {
    setMode(next); setResult(undefined); setLines([]); setReading(undefined); setLineIndex(0);
  }
  const card = creativeDeck.cards.find(item => item.id === result);
  return <>
    <div className="choice-list" role="group" aria-label="Chọn bộ quẻ">
      <button className="option" aria-pressed={mode === "creative"} onClick={() => switchMode("creative")}>Quẻ Khai Xuân · sáng tác</button>
      <button className="option" aria-pressed={mode === "iching"} onClick={() => switchMode("iching")}>Gieo 3 đồng xu · 6 hào</button>
      <button className="option" aria-pressed={mode === "romance"} onClick={() => switchMode("romance")}>Miếu nhân duyên · vui</button>
    </div>
    {mode === "creative" ? <>
      <button className="primary" data-scene-action onClick={drawCreative}>Lắc ống xăm và rút quẻ</button>
      {card && <div className="result" role="status">
        <span className="overline">QUẺ SÁNG TÁC · KHÔNG PHẢI DỰ ĐOÁN</span><h3>{card.name}</h3>
        <p className="verse">{card.text}</p><p>{card.interpretation}</p><p><b>Việc nhỏ gợi ý:</b> {card.action}</p>
        <p><b>Học tập / công việc:</b> Chọn một bước vừa sức và dành thời gian tập trung cho nó.</p>
        <p><b>Tình cảm:</b> Lắng nghe và nói rõ điều mình trân trọng.</p>
        <p className="subtle">Nguồn: nội dung sáng tác của dự án. Chỉ để giải trí và suy ngẫm; không dùng để quyết định sức khỏe, tài chính hay việc hệ trọng.</p>
        <button className="outline" onClick={() => void share(`Quẻ Khai Xuân “${card.name}” · ${card.text} — lời gợi ý giải trí từ LỘC`)}>Chia sẻ quẻ</button>
      </div>}
      <p className="subtle">Quẻ đã lưu: {state.fortunes.filter(name => creativeDeck.cards.some(item => item.name === name)).join(" · ") || "chưa có"}</p>
    </> : mode === "iching" ? <>
      <p className="subtle">Gieo lần lượt từ hào dưới lên. Mỗi hào dùng tổng của ba đồng xu.</p>
      <div className="hexagram-lines" aria-label="Các hào từ dưới lên">
        {Array.from({ length: 6 }, (_, index) => {
          const line = lines[index];
          return <div key={index} className="hexagram-line"><span>Hào {index + 1}{index === 0 ? " · dưới" : index === 5 ? " · trên" : ""}</span><b>{line ? `${lineLabel(line)} (${line})` : "Chưa gieo"}</b></div>;
        })}
      </div>
      {!reading ? <button className="primary" data-scene-action onClick={castLine}>Gieo hào {lineIndex + 1}/6</button> : <div className="result" role="status">
        <span className="overline">KẾT QUẢ CẤU TRÚC · CHƯA CÓ DIỄN GIẢI NGUỒN DUYỆT</span>
        <h3>Quẻ số {reading.primaryIndex + 1}</h3><p>Quẻ biến: số {reading.changedIndex + 1}</p>
        <p>Hào động: {reading.changedLines.length ? reading.changedLines.join(", ") : "không có"} (đếm từ dưới lên).</p>
        <p>Chưa hiển thị nguyên văn hay lời đoán. Bộ 64 quẻ đang là bản nháp cho tới khi có nguồn và quyền sử dụng được duyệt.</p>
        <button className="outline" onClick={() => void share(`Mình vừa gieo một quẻ vui tại Thiên Cơ Các: quẻ ${reading.primaryIndex + 1}, quẻ biến ${reading.changedIndex + 1}. Đây là hoạt động giải trí, chưa kèm diễn giải.`)}>Chia sẻ kết quả</button>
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
        moment("draw");
      }}>{result ? "Rút số vui mới" : "Rút số duyên vui"}</button>
      <p className="subtle">Chỉ đỏ và hoa đào là biểu tượng trang trí. Đây không phải lời khẳng định hay tư vấn quan hệ.</p>
    </>}
  </>;
}
