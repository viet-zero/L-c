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
  { id: "tree", name: "Cây Đào Ước Nguyện", action: "Treo điều ước", icon: "❀", art: "activity-tree-wish", category: "Thư giãn", notes: "Buộc một dải lụa tượng trưng lên cây đào." },
  { id: "fishing", name: "Long Ngư Hồ", action: "Câu nguyện ước", icon: "◒", npc: "Cá Chép Thần", art: "scene-fishing", category: "Trò chơi", notes: "Canh lúc phao chìm và kéo cần để nhận lời chúc.", greeting: "Cá mang theo lời chúc. Canh lúc phao chìm nhé!" },
  { id: "fortune", name: "Thiên Cơ Các", action: "Rút quẻ Khai Xuân", icon: "✧", art: "scene-fortune", category: "Phong tục", notes: "Lắc ống xăm hoặc chạm để rút quẻ sáng tác." },
  { id: "luck", name: "Miếu Thần Tài", action: "Lắc cây tài lộc", icon: "◈", npc: "Thần Tài", art: "scene-luck", category: "Thư giãn", notes: "Lắc điện thoại hoặc chạm cây để nhận lời chúc.", greeting: "Lộc đầu năm là một lời chúc và một việc tốt con có thể làm." },
  { id: "incense", name: "Miếu An Nhiên", action: "Thắp hương tượng trưng", icon: "♨", art: "scene-incense", category: "Thư giãn", notes: "Dành phút yên lặng để tưởng nhớ và gửi lời bình an." },
  { id: "bau", name: "Chiếu Bầu Cua", action: "Chơi bầu cua", icon: "⚄", art: "activity-bau-cua", category: "Trò chơi", notes: "Đoán hình trong ba mặt xúc xắc. Chơi vui không đặt cược." },
  { id: "lim", name: "Bến Quan Họ", action: "Nối lời ngày hội", icon: "♫", art: "activity-hoi-lim", category: "Trò chơi", notes: "Ghép lời chào và lời đáp, lấy cảm hứng từ Hội Lim.", source: lim },
  { id: "choi", name: "Chòi Xuân", action: "Ghép thẻ Bài Chòi", icon: "♧", art: "activity-bai-choi", category: "Trò chơi", notes: "Đọc câu gợi rồi chọn thẻ trong trò làm quen với Bài Chòi.", source: baiChoi },
  { id: "pet", name: "Vườn Bé Mùi", action: "Chăm Bé Mùi", icon: "❥", npc: "Bé Mùi", art: "activity-be-mui", category: "Thư giãn", notes: "Đặt tên, cho ăn và vuốt ve bạn đồng hành.", greeting: "Be… mình đi du xuân cùng nhau nhé!" },
  { id: "treasure", name: "Cổng Làng", action: "Tìm bảo vật", icon: "✦", art: "activity-cong-lang", category: "Trò chơi", notes: "Đọc gợi ý và tìm món đồ giấu quanh cổng làng." },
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
export const greetingCatalog = [
  { id: "family", title: "Gia đình", items: [
    { text: "Chúc cả nhà có thêm nhiều bữa cơm vui và những lần ngồi bên nhau thật lâu.", from: "Lời chúc xuân" },
    { text: "Mong người thân luôn mạnh khỏe, được lắng nghe và có thời gian nghỉ ngơi.", from: "Lời chúc xuân" },
    { text: "Năm mới, chúc mái nhà mình giữ được sự ấm áp cả trong những ngày bận rộn.", from: "Lời chúc xuân" },
    { text: "Cảm ơn gia đình vì luôn là nơi mình có thể trở về và làm lại từ đầu.", from: "Lời chúc xuân" },
  ] },
  { id: "friends", title: "Bạn bè", items: [
    { text: "Chúc tình bạn mình thêm nhiều chuyến đi vui và những cuộc trò chuyện thật lòng.", from: "Lời chúc xuân" },
    { text: "Mong năm nay bạn gặp nhiều người tốt và vẫn nhớ gọi mình kể chuyện nhé.", from: "Lời chúc xuân" },
    { text: "Cảm ơn vì đã ở đây; chúc bạn có một năm nhiều niềm vui vừa vặn với mình.", from: "Lời chúc xuân" },
    { text: "Chúc bạn đi đâu cũng có đồng đội tử tế và đường về bình yên.", from: "Lời chúc xuân" },
  ] },
  { id: "love", title: "Tình yêu", items: [
    { text: "Chúc chúng mình luôn thành thật, biết lắng nghe và cùng nhau tôn trọng ranh giới.", from: "Lời chúc xuân" },
    { text: "Mong mỗi ngày bình thường cạnh nhau cũng có một điều đáng quý để nhớ.", from: "Lời chúc xuân" },
    { text: "Chúc người mình thương luôn được là chính mình và được yêu thương dịu dàng.", from: "Lời chúc xuân" },
    { text: "Năm mới, mình mong ta cùng tạo thêm nhiều kỷ niệm nhỏ mà vui.", from: "Lời chúc xuân" },
  ] },
  { id: "study", title: "Học tập", items: [
    { text: "Chúc bạn học được điều hữu ích và biết nghỉ khi đầu óc cần một khoảng thở.", from: "Lời chúc xuân" },
    { text: "Mỗi ngày hiểu thêm một chút cũng là tiến bộ; chúc bạn bền lòng với nhịp riêng.", from: "Lời chúc xuân" },
    { text: "Chúc những câu hỏi hay dẫn bạn đến kiến thức mới và người thầy tốt.", from: "Lời chúc xuân" },
    { text: "Mong bạn tự hào về nỗ lực của mình, dù kết quả đến nhanh hay chậm.", from: "Lời chúc xuân" },
  ] },
  { id: "work", title: "Công việc", items: [
    { text: "Chúc bạn có cộng sự đáng tin, mục tiêu rõ ràng và thời gian sống ngoài công việc.", from: "Lời chúc xuân" },
    { text: "Mong công sức của bạn được ghi nhận và lịch làm việc có chỗ cho giờ nghỉ.", from: "Lời chúc xuân" },
    { text: "Chúc bạn gặp cơ hội phù hợp và đủ bình tĩnh để cân nhắc lựa chọn.", from: "Lời chúc xuân" },
    { text: "Việc lớn rồi sẽ thành từng bước nhỏ; chúc bạn hoàn thành từng bước theo sức mình.", from: "Lời chúc xuân" },
  ] },
  { id: "peace", title: "Bình an", items: [
    { text: "Chúc bạn có một góc yên tĩnh để nghỉ ngơi và một người để sẻ chia khi cần.", from: "Lời chúc xuân" },
    { text: "Mong những ngày tới có nhiều khoảnh khắc nhẹ nhàng và những điều giản dị đáng vui.", from: "Lời chúc xuân" },
    { text: "Chúc bạn được an toàn, được chăm sóc và có quyền nói lời từ chối khi cần.", from: "Lời chúc xuân" },
    { text: "Khi mọi thứ nhiều tiếng ồn, mong bạn tìm được nhịp thở và sự trợ giúp phù hợp.", from: "Lời chúc xuân" },
  ] },
  { id: "wealth", title: "Tài lộc", items: [
    { text: "Chúc bạn gặp cơ hội tốt, tính toán sáng suốt và chia sẻ thành quả một cách vui vẻ.", from: "Lời chúc xuân" },
    { text: "Mong kế hoạch tài chính của bạn có mục tiêu rõ và khoảng dự phòng an toàn.", from: "Lời chúc xuân" },
    { text: "Chúc công sức được đền đáp xứng đáng và niềm vui không chỉ nằm ở con số.", from: "Lời chúc xuân" },
    { text: "Năm mới thêm nhiều dịp học hỏi, làm việc tử tế và trân trọng điều đang có.", from: "Lời chúc xuân" },
  ] },
  { id: "humor", title: "Hài hước", items: [
    { text: "Chúc năm mới pin luôn đầy, còn việc gấp tự biết xếp hàng.", from: "Lời chúc vui" },
    { text: "Mong bánh chưng không tăng cân và deadline biết tự xin nghỉ Tết.", from: "Lời chúc vui" },
    { text: "Chúc ví không quên mật khẩu và tủ lạnh luôn nhớ đường về của đồ ăn.", from: "Lời chúc vui" },
    { text: "Năm mới cười nhiều nhé; chuyện khó thì chia nhỏ, bánh ngon thì chia đều.", from: "Lời chúc vui" },
  ] },
  { id: "gen-z", title: "Gen Z", items: [
    { text: "Chúc bạn năm mới nhiều mood tốt, ít drama và luôn có quyền out khỏi điều không hợp.", from: "Lời chúc vui" },
    { text: "Mong mọi plan có buffer, mọi ngày có niềm vui và bạn vẫn là main character đời mình.", from: "Lời chúc vui" },
    { text: "Năm mới không cần flex quá đà; bình yên, ngủ đủ và tự tin là quá slay rồi.", from: "Lời chúc vui" },
    { text: "Chúc bạn gặp đúng vibe, giữ boundaries xịn và không so highlight của mình với ai.", from: "Lời chúc vui" },
  ] },
  { id: "encouragement", title: "Động viên", items: [
    { text: "Bạn không cần giải quyết tất cả hôm nay; chọn một bước nhỏ là đủ để bắt đầu.", from: "Lời động viên" },
    { text: "Chậm lại không xóa đi những gì bạn đã cố gắng. Nghỉ một chút cũng là chăm sóc mình.", from: "Lời động viên" },
    { text: "Bạn có thể nhờ giúp đỡ; không cần phải tự gánh mọi việc một mình.", from: "Lời động viên" },
    { text: "Mong bạn đối xử với mình bằng sự kiên nhẫn vẫn dành cho người mình thương.", from: "Lời động viên" },
  ] },
  { id: "poetry", title: "Thơ & câu đối", items: [
    { text: "Xuân gieo hạt nhỏ bên thềm / Chăm từng ngày tốt, ấm êm nở cành.", from: "Thơ sáng tác" },
    { text: "Mai vàng hé nắng sân nhà / Người trao lời chúc, thiết tha nghĩa tình.", from: "Thơ sáng tác" },
    { text: "Tâm an vun gốc, lộc lành kết hoa / Nhà vui sum họp, gần xa thuận hòa.", from: "Câu đối sáng tác" },
    { text: "Việc lành bền chí, xuân thêm sáng / Lời thật thương nhau, Tết mãi vui.", from: "Câu đối sáng tác" },
  ] },
  { id: "npc-fish", title: "Cá thần & NPC", items: [
    { text: "Cá Chép Thần chúc bạn gặp dòng nước thuận và vẫn nhớ tự chèo thuyền nhé!", from: "Cá Chép Thần" },
    { text: "Thần Tài gửi lời chúc: làm việc có kế hoạch, vui vừa túi và sẻ chia điều tốt.", from: "Thần Tài" },
    { text: "Ông Đồ chúc bạn giữ một chữ hay trong lòng rồi biến nó thành việc làm mỗi ngày.", from: "Ông Đồ" },
    { text: "Bé Mùi chúc bạn ăn ngon, ngủ đủ, được vuốt ve và có người chơi cùng.", from: "Bé Mùi" },
  ] },
] as const;
export const greetings = greetingCatalog.flatMap(group => group.items.map(item => item.text));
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
