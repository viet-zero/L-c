/** Stable content IDs for the fifteen fish currently in the game. */
export const fishCatalog = [
  { id: "golden-carp", name: "Cá Chép Vàng", asset: "/assets/fish-atlas.webp", atlasIndex: 0, description: "Chúc những dự định nhỏ gặp dòng nước thuận." },
  { id: "pink-lotus", name: "Cá Sen Hồng", asset: "/assets/fish-atlas.webp", atlasIndex: 1, description: "Chúc trong lòng luôn có một góc bình yên." },
  { id: "new-moon", name: "Cá Trăng Non", asset: "/assets/fish-atlas.webp", atlasIndex: 2, description: "Chúc bạn ngủ ngon và bắt đầu ngày mai thật nhẹ." },
  { id: "apricot-scale", name: "Cá Vảy Mai", asset: "/assets/fish-atlas.webp", atlasIndex: 3, description: "Chúc niềm vui đơm nụ quanh nhà." },
  { id: "purple-cloud", name: "Cá Mây Tía", asset: "/assets/fish-atlas.webp", atlasIndex: 4, description: "Chúc điều mong đợi đến đúng lúc." },
  { id: "red-silk", name: "Cá Lụa Đỏ", asset: "/assets/fish-atlas.webp", atlasIndex: 5, description: "Chúc tình thân luôn bền chặt." },
  { id: "jade-spots", name: "Cá Đốm Ngọc", asset: "/assets/fish-atlas.webp", atlasIndex: 6, description: "Chúc bạn tìm được niềm vui trong điều giản dị." },
  { id: "spring-rain", name: "Cá Mưa Xuân", asset: "/assets/fish-atlas.webp", atlasIndex: 7, description: "Chúc việc bạn vun trồng có ngày xanh tốt." },
  { id: "blue-lake", name: "Cá Lam Hồ", asset: "/assets/fish-atlas.webp", atlasIndex: 8, description: "Chúc những chuyến đi đều có đường về." },
  { id: "wind-bell", name: "Cá Chuông Gió", asset: "/assets/fish-atlas.webp", atlasIndex: 9, description: "Chúc bạn có người lắng nghe mỗi khi cần." },
  { id: "peach-blossom", name: "Cá Hoa Đào", asset: "/assets/fish-atlas.webp", atlasIndex: 10, description: "Chúc mỗi lần gặp lại đều thêm một chuyện vui." },
  { id: "bronze-cloud", name: "Cá Vân Đồng", asset: "/assets/fish-atlas.webp", atlasIndex: 11, description: "Chúc bàn tay chăm chỉ tìm được việc mình yêu." },
  { id: "silver-star", name: "Cá Sao Bạc", asset: "/assets/fish-atlas.webp", atlasIndex: 12, description: "Chúc bạn luôn nhìn thấy một ánh đèn nơi xa." },
  { id: "dragon-gate", name: "Cá Vũ Môn", asset: "/assets/fish-atlas.webp", atlasIndex: 13, description: "Chúc lần thử tiếp theo vững vàng hơn lần trước." },
  { id: "divine-carp", name: "Cá Chép Thần", asset: "/assets/fish-atlas.webp", atlasIndex: 14, description: "Chúc cả làng một mùa xuân ấm áp và trọn vẹn." },
] as const;
export type FishId = typeof fishCatalog[number]["id"];

