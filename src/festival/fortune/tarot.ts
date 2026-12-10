/** Original Vietnamese entertainment-only readings; not a translation of a commercial guidebook. */
const major = [
  ["Kẻ Lữ Hành", "Bước vào trải nghiệm mới với sự tò mò, đồng thời nhìn kỹ giới hạn an toàn."],
  ["Nhà Khởi Xướng", "Bạn có thể bắt đầu bằng những kỹ năng và công cụ mình thật sự có."],
  ["Người Gìn Giữ", "Lắng nghe trực giác như một tín hiệu để đặt thêm câu hỏi, không phải mệnh lệnh."],
  ["Mẫu Thân", "Nuôi dưỡng một ý tưởng bằng sự chăm chút và thời gian đều đặn."],
  ["Người Dẫn Đường", "Một nguyên tắc rõ ràng giúp nhóm phối hợp mà vẫn tôn trọng khác biệt."],
  ["Người Thầy", "Tìm một nguồn học đáng tin rồi tự đối chiếu với trải nghiệm của bạn."],
  ["Đôi Ngả", "Gọi tên điều quan trọng với bạn trước khi đưa ra lựa chọn."],
  ["Cỗ Xe", "Giữ nhịp và hướng đi, thay vì cố kiểm soát mọi yếu tố."],
  ["Sức Mềm", "Sự kiên nhẫn và tử tế có thể giúp bạn đi qua một cuộc đối thoại khó."],
  ["Ngọn Đèn Đơn", "Tạm lùi để suy nghĩ; khi cần, hãy tìm người đáng tin để cùng trao đổi."],
  ["Vòng Chuyển Động", "Hoàn cảnh có thể đổi; chuẩn bị phương án linh hoạt trong tầm tay."],
  ["Cán Cân", "Xem lại dữ kiện và trách nhiệm của từng bên trước khi kết luận."],
  ["Khoảng Dừng", "Thử đổi góc nhìn và cho mình thời gian trước một quyết định quan trọng."],
  ["Chuyển Mùa", "Khép lại một việc theo cách nhẹ nhàng để dành chỗ cho điều tiếp theo."],
  ["Điều Hòa", "Tìm một nhịp vừa sức giữa nghỉ ngơi và nỗ lực."],
  ["Chiếc Bóng", "Nhận diện thói quen đang níu bạn; chọn một thay đổi nhỏ thay vì tự trách."],
  ["Tòa Tháp", "Khi kế hoạch đổi khác, ưu tiên an toàn và xây lại từ điều còn vững."],
  ["Ngôi Sao", "Một hy vọng có thể thành mục tiêu khi được chia thành bước cụ thể."],
  ["Ánh Trăng", "Thông tin chưa rõ thì nên kiểm tra thêm, đừng vội xem nỗi lo là sự thật."],
  ["Mặt Trời", "Ghi nhận niềm vui hiện tại và chia sẻ công sức đã làm nên nó."],
  ["Tiếng Gọi", "Nhìn lại điều đã học rồi chọn một hướng đi phù hợp với hiện tại."],
  ["Vòng Tròn Hoàn Tất", "Đánh dấu chặng đã hoàn thành và chọn bước tiếp theo theo khả năng."],
] as const;
const suits = [
  { key: "Gậy", field: "ý tưởng và động lực", sign: "🔥", theme: "tinh thần khởi xướng" },
  { key: "Cốc", field: "cảm xúc và kết nối", sign: "💧", theme: "sự quan tâm" },
  { key: "Kiếm", field: "suy nghĩ và giao tiếp", sign: "🌬️", theme: "sự sáng rõ" },
  { key: "Xu", field: "việc thực tế và nguồn lực", sign: "🌿", theme: "sự chăm chút" },
] as const;
const ranks = [
  ["Át", "một khởi đầu"], ["Hai", "một lựa chọn cần cân nhắc"], ["Ba", "sự phối hợp"], ["Bốn", "nền tảng và nghỉ ngơi"],
  ["Năm", "một va chạm cần lắng nghe"], ["Sáu", "sự giúp đỡ và điều chỉnh"], ["Bảy", "kiên trì trước thử thách"], ["Tám", "luyện tập đều đặn"],
  ["Chín", "nhìn lại giới hạn của mình"], ["Mười", "chia sẻ trách nhiệm"], ["Tiểu Đồng", "tò mò học hỏi"], ["Kỵ Sĩ", "hành động có định hướng"],
  ["Hoàng Hậu", "nuôi dưỡng sự trưởng thành"], ["Hoàng Đế", "tạo cấu trúc ổn định"],
] as const;

export const tarotCards = [
  ...major.map(([title, interpretation], index) => ({
    id: `tarot-major-${String(index).padStart(2, "0")}`, number: index, name: title,
    arcana: "Ẩn chính" as const, symbol: ["✧","☼","☾","♛","♜","❖","♡","➤","∞","⌕","◉","⚖","◌","❀","⚗","⛓","⌂","☆","☽","☀","↻","◎"][index]!,
    interpretation, action: "Chọn một hành động nhỏ, có thể đổi lại nếu sau này bạn thấy không phù hợp.",
    status: "published" as const, source: "Diễn giải và minh họa vector do LỘC sáng tác; dùng biểu tượng Tarot phổ quát, không sao chép bộ bài/guidebook cụ thể.",
  })),
  ...suits.flatMap((suit, suitIndex) => ranks.map(([rank, cue], rankIndex) => {
    const index = 22 + suitIndex * ranks.length + rankIndex;
    return {
      id: `tarot-${["wands", "cups", "swords", "coins"][suitIndex]}-${String(rankIndex + 1).padStart(2, "0")}`, number: index,
      name: `${rank} ${suit.key}`, arcana: "Ẩn phụ" as const, suit: suit.key, symbol: suit.sign,
      interpretation: `Trong lĩnh vực ${suit.field}, lá này gợi ${cue}: hãy xét xem điều đó có đúng với hoàn cảnh thật của bạn không.`,
      action: `Dành ít phút cho ${suit.theme}: ghi lại điều đang thuận lợi và một bước vừa sức tiếp theo.`,
      status: "published" as const, source: "Diễn giải và minh họa vector do LỘC sáng tác; dùng biểu tượng Tarot phổ quát, không sao chép bộ bài/guidebook cụ thể.",
    };
  })),
];

export type TarotCard = (typeof tarotCards)[number];
