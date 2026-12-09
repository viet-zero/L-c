import type { Location, LocationId } from "../contracts/loc";

const tet = "https://vietnam.travel/vi/things-to-do/tet-tradition-reunion-taste/";
const lim = "https://vietnam.travel/vi/things-to-do/top-festivals-vietnam/";
const baiChoi = "https://ich.unesco.org/en/RL/the-art-of-bi-chi-in-central-viet-nam-01222";

export type Stop = {
  id: LocationId; name: string; action: string; icon: string;
  art: string; category: string; notes: string; npc?: string; greeting?: string; source?: string;
};

export const stops = [
  { id: "letters", name: "Nhà Ông Đồ", action: "Xin chữ đầu xuân", icon: "✎", npc: "Ông Đồ", art: "letters", category: "Phong tục", notes: "Chọn một chữ gửi gắm cho năm mới.", greeting: "Con chọn một chữ gần với điều mình muốn vun đắp nhé." },
  { id: "market", name: "Chợ Tết", action: "Gói bánh chưng", icon: "❖", npc: "Cô Mai", art: "market", category: "Phong tục", notes: "Xếp lá, nếp và nhân trong gian bếp ngày Tết.", source: tet, greeting: "Nồi bánh sắp đỏ lửa rồi. Con giúp cô gói một chiếc nhé?" },
  { id: "lion", name: "Sân Hội Xuân", action: "Gõ trống múa lân", icon: "✺", npc: "Ông Địa", art: "lion", category: "Trò chơi", notes: "Nhớ nhịp trống để dẫn lân vào sân.", source: tet, greeting: "Lân đợi tiếng trống của con để vào sân đấy!" },
  { id: "lantern", name: "Bến Hoa Đăng", action: "Thả hoa đăng", icon: "✿", art: "lantern", category: "Thư giãn", notes: "Viết điều ước và gửi theo dòng nước." },
  { id: "tree", name: "Cây Đào Ước Nguyện", action: "Treo điều ước", icon: "❀", art: "letters", category: "Thư giãn", notes: "Buộc một dải lụa tượng trưng lên cây đào." },
  { id: "fishing", name: "Long Ngư Hồ", action: "Câu nguyện ước", icon: "◒", npc: "Cá Chép Thần", art: "lantern", category: "Trò chơi", notes: "Canh lúc phao chìm và kéo cần để nhận lời chúc.", greeting: "Cá mang theo lời chúc. Canh lúc phao chìm nhé!" },
  { id: "fortune", name: "Thiên Cơ Các", action: "Rút quẻ Khai Xuân", icon: "✧", art: "letters", category: "Phong tục", notes: "Lắc ống xăm hoặc chạm để rút quẻ sáng tác." },
  { id: "luck", name: "Miếu Thần Tài", action: "Lắc cây tài lộc", icon: "◈", npc: "Thần Tài", art: "market", category: "Thư giãn", notes: "Lắc điện thoại hoặc chạm cây để nhận lời chúc.", greeting: "Lộc đầu năm là một lời chúc và một việc tốt con có thể làm." },
  { id: "incense", name: "Miếu An Nhiên", action: "Thắp hương tượng trưng", icon: "♨", art: "lantern", category: "Thư giãn", notes: "Dành phút yên lặng để tưởng nhớ và gửi lời bình an." },
  { id: "bau", name: "Chiếu Bầu Cua", action: "Chơi bầu cua", icon: "⚄", art: "lion", category: "Trò chơi", notes: "Đoán hình trong ba mặt xúc xắc. Chơi vui không đặt cược." },
  { id: "lim", name: "Bến Quan Họ", action: "Nối lời ngày hội", icon: "♫", art: "lantern", category: "Trò chơi", notes: "Ghép lời chào và lời đáp, lấy cảm hứng từ Hội Lim.", source: lim },
  { id: "choi", name: "Chòi Xuân", action: "Ghép thẻ Bài Chòi", icon: "♧", art: "lion", category: "Trò chơi", notes: "Đọc câu gợi rồi chọn thẻ trong trò làm quen với Bài Chòi.", source: baiChoi },
  { id: "pet", name: "Vườn Bé Mùi", action: "Chăm Bé Mùi", icon: "❥", npc: "Bé Mùi", art: "market", category: "Thư giãn", notes: "Đặt tên, cho ăn và vuốt ve bạn đồng hành.", greeting: "Be… mình đi du xuân cùng nhau nhé!" },
  { id: "treasure", name: "Cổng Làng", action: "Tìm bảo vật", icon: "✦", art: "market", category: "Trò chơi", notes: "Đọc gợi ý và tìm món đồ giấu quanh cổng làng." },
] satisfies Stop[];

export const locations: readonly Location[] = stops.map(stop => ({
  id: stop.id, title: stop.name, sceneId: stop.id, activityIds: [stop.id], enabled: true,
}));

export const featured = ["market", "letters", "lion", "lantern"];
export const fortunes = [
  { name: "Hoa khai kiến phúc", verse: "Hoa xuân nở rộ bên thềm / Tâm an, trí sáng, ấm êm tháng ngày.", action: "Hỏi thăm một người bạn lâu ngày chưa gặp." },
  { name: "Thuyền qua bến mới", verse: "Gió đưa con nước qua cầu / Lòng bền tay lái, đường sâu hóa gần.", action: "Chia một việc lớn thành ba việc nhỏ và làm bước đầu." },
  { name: "Đèn sáng bên hiên", verse: "Một đèn soi ấm hiên nhà / Một lời tử tế đi xa dặm dài.", action: "Dành một lời cảm ơn cụ thể cho người đã giúp bạn." },
  { name: "Mai vàng báo xuân", verse: "Cành mai hé nụ vàng tươi / Việc hôm nay nhỏ, niềm vui dần đầy.", action: "Dành mười phút cho một thói quen bạn muốn giữ." },
  { name: "Sen đợi nắng lên", verse: "Nước êm ôm lấy cánh hồng / Từ từ một sớm sen bồng nắng lên.", action: "Dành một khoảng nghỉ cho mình hôm nay." },
  { name: "Bếp hồng sum họp", verse: "Nếp thơm qua một đêm dài / Bếp hồng đợi bước chân ai trở về.", action: "Hẹn một bữa cơm với người bạn muốn gặp." },
];
export const words = {
  An: "Giữ cho lòng bình an giữa những thay đổi.",
  Phúc: "Gieo điều tử tế trong những việc nhỏ mỗi ngày.",
  Tâm: "Làm việc bằng sự chân thành và chú ý.",
  Hiếu: "Dành thời gian và sự chăm sóc cho gia đình.",
  Lộc: "Trân trọng cơ hội và sẻ chia thành quả.",
  Kiên: "Bền lòng với điều bạn chọn vun đắp.",
};
export const greetings = [
  "Chúc bạn năm mới an yên, bữa cơm nhà luôn đầy tiếng cười.",
  "Chúc những điều bạn kiên trì vun trồng năm nay sẽ đơm hoa.",
  "Năm mới đủ sức khỏe để đi xa, đủ bình an để luôn muốn trở về.",
  "Chúc xuân này người thương mạnh khỏe, ngày thường thong thả và lòng luôn ấm.",
  "Chúc bạn dũng cảm với điều mới và dịu dàng với chính mình.",
];
export const fish = [
  ["Cá Chép Vàng", "🐟", "Chúc những dự định nhỏ gặp dòng nước thuận."],
  ["Cá Sen Hồng", "🐠", "Chúc trong lòng luôn có một góc bình yên."],
  ["Cá Trăng Non", "🌙", "Chúc bạn ngủ ngon và bắt đầu ngày mai thật nhẹ."],
  ["Cá Vảy Mai", "🌼", "Chúc niềm vui đơm nụ quanh nhà."],
  ["Cá Mây Tía", "💜", "Chúc điều mong đợi đến đúng lúc."],
  ["Cá Lụa Đỏ", "🎏", "Chúc tình thân luôn bền chặt."],
  ["Cá Đốm Ngọc", "💎", "Chúc bạn tìm được niềm vui trong điều giản dị."],
  ["Cá Mưa Xuân", "💧", "Chúc việc bạn vun trồng có ngày xanh tốt."],
  ["Cá Lam Hồ", "🐟", "Chúc những chuyến đi đều có đường về."],
  ["Cá Chuông Gió", "🔔", "Chúc bạn có người lắng nghe mỗi khi cần."],
  ["Cá Hoa Đào", "🌸", "Chúc mỗi lần gặp lại đều thêm một chuyện vui."],
  ["Cá Vân Đồng", "🟠", "Chúc bàn tay chăm chỉ tìm được việc mình yêu."],
  ["Cá Sao Bạc", "✨", "Chúc bạn luôn nhìn thấy một ánh đèn nơi xa."],
  ["Cá Vũ Môn", "🐉", "Chúc lần thử tiếp theo vững vàng hơn lần trước."],
  ["Cá Chép Thần", "🎏", "Chúc cả làng một mùa xuân ấm áp và trọn vẹn."],
] as const;
