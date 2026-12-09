/** Stable content IDs for the fifteen fish currently in the game. */
export const fishCatalog = [
  { id: "golden-carp", name: "Cá Chép Vàng", asset: "/assets/fish-golden-carp.svg", description: "Chúc những dự định nhỏ gặp dòng nước thuận." },
  { id: "pink-lotus", name: "Cá Sen Hồng", asset: "/assets/fish-pink-lotus.svg", description: "Chúc trong lòng luôn có một góc bình yên." },
  { id: "new-moon", name: "Cá Trăng Non", asset: "/assets/fish-new-moon.svg", description: "Chúc bạn ngủ ngon và bắt đầu ngày mai thật nhẹ." },
  { id: "apricot-scale", name: "Cá Vảy Mai", asset: "/assets/fish-apricot-scale.svg", description: "Chúc niềm vui đơm nụ quanh nhà." },
  { id: "purple-cloud", name: "Cá Mây Tía", asset: "/assets/fish-purple-cloud.svg", description: "Chúc điều mong đợi đến đúng lúc." },
  { id: "red-silk", name: "Cá Lụa Đỏ", asset: "/assets/fish-red-silk.svg", description: "Chúc tình thân luôn bền chặt." },
  { id: "jade-spots", name: "Cá Đốm Ngọc", asset: "/assets/fish-jade-spots.svg", description: "Chúc bạn tìm được niềm vui trong điều giản dị." },
  { id: "spring-rain", name: "Cá Mưa Xuân", asset: "/assets/fish-spring-rain.svg", description: "Chúc việc bạn vun trồng có ngày xanh tốt." },
  { id: "blue-lake", name: "Cá Lam Hồ", asset: "/assets/fish-blue-lake.svg", description: "Chúc những chuyến đi đều có đường về." },
  { id: "wind-bell", name: "Cá Chuông Gió", asset: "/assets/fish-wind-bell.svg", description: "Chúc bạn có người lắng nghe mỗi khi cần." },
  { id: "peach-blossom", name: "Cá Hoa Đào", asset: "/assets/fish-peach-blossom.svg", description: "Chúc mỗi lần gặp lại đều thêm một chuyện vui." },
  { id: "bronze-cloud", name: "Cá Vân Đồng", asset: "/assets/fish-bronze-cloud.svg", description: "Chúc bàn tay chăm chỉ tìm được việc mình yêu." },
  { id: "silver-star", name: "Cá Sao Bạc", asset: "/assets/fish-silver-star.svg", description: "Chúc bạn luôn nhìn thấy một ánh đèn nơi xa." },
  { id: "dragon-gate", name: "Cá Vũ Môn", asset: "/assets/fish-dragon-gate.svg", description: "Chúc lần thử tiếp theo vững vàng hơn lần trước." },
  { id: "divine-carp", name: "Cá Chép Thần", asset: "/assets/fish-divine-carp.svg", description: "Chúc cả làng một mùa xuân ấm áp và trọn vẹn." },
] as const;
export type FishId = typeof fishCatalog[number]["id"];

