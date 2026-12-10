import type { TarotCard } from "./tarot";

const palette = ["#8c4650", "#d59b49", "#28675d", "#4d6288"];
/** All 78 illustrations are generated from this original, local SVG system; no remote art or tracking. */
export default function TarotArt({ card, size = 176 }: { card: TarotCard; size?: number }) {
  const suitColor = { "Gậy": "#9a4b3d", "Cốc": "#3a7280", "Kiếm": "#647086", "Xu": "#4c795f" };
  const cardSuit = "suit" in card ? card.suit : undefined;
  const hue = cardSuit ? suitColor[cardSuit] : palette[card.number % palette.length]!;
  const minorRank = card.number >= 22 ? (card.number - 22) % 14 : -1;
  const pipCount = minorRank < 0 ? 0 : minorRank < 10 ? minorRank + 1 : 3 + (minorRank % 3);
  const petals = Array.from({ length: 8 }, (_, index) => {
    const angle = index * 45;
    return <ellipse key={angle} cx="80" cy="56" rx="7" ry="20" transform={`rotate(${angle} 80 80)`} fill={index % 2 ? "#e7c875" : "#f2e4bd"} opacity=".88" />;
  });
  return <svg width={size} height={Math.round(size * 1.34)} viewBox="0 0 160 214" role="img" aria-label={`Hình minh họa sáng tác cho ${card.name}`}>
    <rect x="3" y="3" width="154" height="208" rx="15" fill="#fbf1da" stroke={hue} strokeWidth="4" />
    <rect x="10" y="10" width="140" height="194" rx="10" fill="none" stroke="#c79b58" strokeWidth="1.5" />
    <text x="80" y="31" textAnchor="middle" fontSize="10" fontFamily="serif" fill={hue}>{String(card.number + 1).padStart(2, "0")} · LỘC</text>
    <g transform="translate(0 22)"><circle cx="80" cy="80" r="48" fill={hue} opacity=".14" />{petals}
      {Array.from({ length: pipCount }, (_, index) => { const angle = (Math.PI * 2 * index) / pipCount - Math.PI / 2; return <circle key={index} cx={80 + Math.cos(angle) * 34} cy={80 + Math.sin(angle) * 34} r="2.7" fill={hue} />; })}
      <circle cx="80" cy="80" r="15" fill={hue} /><text x="80" y="86" textAnchor="middle" fontSize="19">{card.symbol}</text></g>
    <path d="M27 153h106" stroke="#c79b58" strokeWidth="1" />
    <text x="80" y="171" textAnchor="middle" fontSize="11" fontFamily="sans-serif" fontWeight="700" fill="#382c29">{card.name.length > 21 ? `${card.name.slice(0, 19)}…` : card.name}</text>
    <text x="80" y="190" textAnchor="middle" fontSize="8" fontFamily="sans-serif" fill="#725d51">TAROT VUI · TRANH SÁNG TÁC</text>
  </svg>;
}
