/**
 * King Wen order checked against Legge's historical plate I. The lower/upper trigram grid below
 * is transcribed from the Recursive I Ching chart (CC BY-SA 4.0); that factual grid is attributed
 * and shared under CC BY-SA 4.0. All Vietnamese readings/actions are original LỘC copy.
 */
export type Trigram = "Càn" | "Chấn" | "Khảm" | "Cấn" | "Khôn" | "Tốn" | "Ly" | "Đoài";
const trigrams: readonly { name: Trigram; bits: string }[] = [
  { name: "Càn", bits: "111" }, { name: "Chấn", bits: "100" }, { name: "Khảm", bits: "010" }, { name: "Cấn", bits: "001" },
  { name: "Khôn", bits: "000" }, { name: "Tốn", bits: "011" }, { name: "Ly", bits: "101" }, { name: "Đoài", bits: "110" },
];
// Rows are lower trigrams; columns are upper trigrams, in the same order as `trigrams`.
const kingWen = [
  [1,34,5,26,11,9,14,43], [25,51,3,27,24,42,21,17], [6,40,29,4,7,59,64,47], [33,62,39,52,15,53,56,31],
  [12,16,8,23,2,20,35,45], [44,32,48,18,46,57,50,28], [13,55,63,22,36,37,30,49], [10,54,60,41,19,61,38,58],
] as const;
const names = [
  ["乾","Qián","Càn","Sáng tạo"],["坤","Kūn","Khôn","Tiếp nhận"],["屯","Zhūn","Truân","Khởi đầu gian nan"],["蒙","Méng","Mông","Học hỏi khi còn non"],
  ["需","Xū","Nhu","Chờ đúng lúc"],["訟","Sòng","Tụng","Bất đồng"],["師","Shī","Sư","Tổ chức tập thể"],["比","Bǐ","Tỷ","Gắn kết"],
  ["小畜","Xiǎo Chù","Tiểu Súc","Tích lũy từng chút"],["履","Lǚ","Lý","Bước đi thận trọng"],["泰","Tài","Thái","Thông thuận"],["否","Pǐ","Bĩ","Tắc nghẽn"],
  ["同人","Tóng Rén","Đồng Nhân","Cùng hợp tác"],["大有","Dà Yǒu","Đại Hữu","Có nhiều nguồn lực"],["謙","Qiān","Khiêm","Khiêm nhường"],["豫","Yù","Dự","Khơi dậy tinh thần"],
  ["隨","Suí","Tùy","Linh hoạt thích nghi"],["蠱","Gǔ","Cổ","Sửa điều tồn đọng"],["臨","Lín","Lâm","Tiến gần và quan sát"],["觀","Guān","Quan","Lùi lại để nhìn"],
  ["噬嗑","Shì Kè","Thệ Hạp","Gỡ nút thắt"],["賁","Bì","Bí","Chăm chút hình thức"],["剝","Bō","Bác","Buông phần đã cũ"],["復","Fù","Phục","Bắt đầu lại"],
  ["無妄","Wú Wàng","Vô Vọng","Chân thực, không cưỡng cầu"],["大畜","Dà Chù","Đại Súc","Tích lũy nội lực"],["頤","Yí","Di","Nuôi dưỡng đúng cách"],["大過","Dà Guò","Đại Quá","Gánh việc quá sức"],
  ["坎","Kǎn","Khảm","Đi qua vùng khó"],["離","Lí","Ly","Sáng rõ và gắn bó"],["咸","Xián","Hàm","Tác động qua lại"],["恆","Héng","Hằng","Bền bỉ"],
  ["遯","Dùn","Độn","Chủ động lùi bước"],["大壯","Dà Zhuàng","Đại Tráng","Sức mạnh cần tiết chế"],["晉","Jìn","Tấn","Tiến triển"],["明夷","Míng Yí","Minh Di","Giữ ánh sáng bên trong"],
  ["家人","Jiā Rén","Gia Nhân","Chăm sóc nếp nhà"],["睽","Kuí","Khuê","Khác biệt quan điểm"],["蹇","Jiǎn","Kiển","Chướng ngại cần trợ lực"],["解","Xiè","Giải","Tháo gỡ"],
  ["損","Sǔn","Tổn","Giảm điều không cần"],["益","Yì","Ích","Bồi đắp điều hữu ích"],["夬","Guài","Quải","Nói rõ điều cần thiết"],["姤","Gòu","Cấu","Cuộc gặp bất ngờ"],
  ["萃","Cuì","Tụy","Tập hợp nguồn lực"],["升","Shēng","Thăng","Tiến lên từng bậc"],["困","Kùn","Khốn","Giữ sức khi hạn chế"],["井","Jǐng","Tỉnh","Chăm nguồn lực chung"],
  ["革","Gé","Cách","Đổi mới có chuẩn bị"],["鼎","Dǐng","Đỉnh","Chuyển hóa và nuôi dưỡng"],["震","Zhèn","Chấn","Bình tĩnh trước bất ngờ"],["艮","Gèn","Cấn","Dừng đúng lúc"],
  ["漸","Jiàn","Tiệm","Phát triển từ từ"],["歸妹","Guī Mèi","Quy Muội","Cân nhắc cam kết"],["豐","Fēng","Phong","Đón nhận lúc đủ đầy"],["旅","Lǚ","Lữ","Ứng xử khi xa nhà"],
  ["巽","Xùn","Tốn","Kiên trì mềm dẻo"],["兌","Duì","Đoài","Niềm vui sẻ chia"],["渙","Huàn","Hoán","Gom lại điều phân tán"],["節","Jié","Tiết","Đặt giới hạn lành mạnh"],
  ["中孚","Zhōng Fú","Trung Phu","Nuôi dưỡng lòng tin"],["小過","Xiǎo Guò","Tiểu Quá","Cẩn trọng việc nhỏ"],["既濟","Jì Jì","Ký Tế","Hoàn tất và duy trì"],["未濟","Wèi Jì","Vị Tế","Việc còn dang dở"],
] as const;
// Original, non-predictive Vietnamese editorial notes keyed to the King Wen order above.
const readings = [
  "Khởi xướng có ích khi đi cùng sự bền bỉ và lời hứa được giữ.", "Lắng nghe nhu cầu chung; nâng đỡ người khác mà không quên giới hạn của mình.",
  "Khởi đầu thường lộn xộn; sắp lại ưu tiên và tìm người hỗ trợ phù hợp.", "Chưa rõ thì học hỏi, kiểm chứng và hỏi người có kinh nghiệm.",
  "Khoảng chờ có thể dùng để chuẩn bị; không cần ép điều chưa chín.", "Bất đồng nên được nói rõ bằng dữ kiện và ranh giới tôn trọng.",
  "Việc chung cần vai trò, mục tiêu và sự phối hợp rõ ràng.", "Kết nối bền hơn khi sự tin cậy được bồi đắp bằng việc làm.",
  "Tích lũy từng bước nhỏ có thể tạo nền tốt hơn một cú vội vàng.", "Đi qua tình huống nhạy cảm bằng sự cẩn trọng và lịch thiệp.",
  "Khi điều kiện thuận, chia sẻ cơ hội và giữ nhịp cân bằng.", "Nếu mọi thứ đang nghẽn, nhận diện điều nằm trong khả năng thay đổi.",
  "Cùng làm vì mục tiêu chung mà vẫn ghi nhận khác biệt của từng người.", "Có nhiều nguồn lực thì dùng có trách nhiệm và nghĩ đến người cùng hưởng lợi.",
  "Khiêm nhường giúp ta nghe thêm góc nhìn và nhìn rõ phần cần học.", "Tinh thần hào hứng sẽ hữu ích hơn khi có kế hoạch và điểm dừng.",
  "Thích nghi với điều phù hợp, nhưng giữ quyền tự quyết của mình.", "Việc tồn đọng cần được gọi tên, sửa từ nguyên nhân và theo dõi đến cùng.",
  "Tiếp cận vấn đề bằng quan sát kỹ trước khi hành động.", "Lùi một nhịp để nhìn toàn cảnh và kiểm tra giả định.",
  "Nút thắt có thể tháo bằng quy tắc minh bạch và quyết định nhất quán.", "Chăm chút cách trình bày, đồng thời giữ phần cốt lõi chân thật.",
  "Có điều cần buông để bảo toàn sức lực và những giá trị thiết yếu.", "Một khởi đầu mới có thể bắt đầu từ thói quen tốt nhỏ nhất.",
  "Làm điều chân thành, không cố ép kết quả vượt quá dữ kiện.", "Tích lũy năng lực và nghỉ ngơi trước khi nhận thêm trách nhiệm lớn.",
  "Nuôi dưỡng thân tâm bằng điều thiết thực, vừa sức và đều đặn.", "Khi gánh quá nhiều, chia việc và xin hỗ trợ thay vì cố chịu một mình.",
  "Đối diện điều khó theo từng phần, ưu tiên an toàn và nguồn lực đáng tin.", "Sự rõ ràng cần được gắn với điều mình trân trọng và chăm sóc.",
  "Kết nối nảy nở qua lắng nghe và phản hồi chân thành.", "Kiên trì với nhịp có thể duy trì; thói quen nhỏ thường quan trọng hơn bốc đồng.",
  "Lùi bước có thể là lựa chọn tỉnh táo khi điều kiện chưa phù hợp.", "Sức mạnh được dùng tốt nhất khi có kỷ luật và biết dừng đúng lúc.",
  "Ghi nhận tiến bộ, rồi xác định rõ bước tiếp theo thay vì tự mãn.", "Khi hoàn cảnh thiếu sáng rõ, giữ điều cốt lõi và tìm hỗ trợ an toàn.",
  "Nếp nhà bền khi trách nhiệm và sự quan tâm được chia sẻ công bằng.", "Khác biệt không nhất thiết phải biến thành đối đầu; tìm phần có thể cùng thống nhất.",
  "Trở ngại cần thêm thời gian, nguồn lực hoặc một con đường vòng hợp lý.", "Khi nút thắt được tháo, dành thời gian hồi phục và rút kinh nghiệm.",
  "Giảm việc dư thừa để bảo toàn điều quan trọng.", "Bồi đắp điều hữu ích bằng sự hợp tác và cách làm có thể duy trì.",
  "Nói điều cần thiết thẳng thắn, có trách nhiệm và không làm tổn thương người khác.", "Cuộc gặp hay cơ hội mới cần được nhìn bằng sự tỉnh táo, không vội cam kết.",
  "Gom người và nguồn lực quanh mục tiêu rõ, có chỗ cho mọi tiếng nói.", "Tiến bộ từng bậc giúp nền móng vững hơn việc nhảy cóc.",
  "Khi nguồn lực bị giới hạn, chăm sóc sức mình và tìm người có thể đồng hành.", "Nguồn lực chung cần được bảo dưỡng và chia sẻ công bằng.",
  "Thay đổi bền vững cần lý do rõ, thời điểm phù hợp và cách chuyển tiếp.", "Biến kinh nghiệm thành một cấu trúc có thể nuôi dưỡng người khác.",
  "Bất ngờ có thể làm ta giật mình; dừng lại, thở và kiểm tra tình hình.", "Dừng lại đúng lúc cũng là một hành động; chọn ranh giới giúp giữ cân bằng.",
  "Phát triển tự nhiên cần thời gian, sự chuẩn bị và quan hệ tin cậy.", "Cam kết quan trọng cần được cân nhắc kỹ, không chỉ vì áp lực xung quanh.",
  "Lúc bận rộn hoặc đủ đầy, chia sẻ công sức và dành thời gian nghỉ.", "Ở nơi xa lạ, ứng xử khiêm tốn và giữ những điều cần thiết bên mình.",
  "Bền bỉ, mềm dẻo và nhất quán có thể thuyết phục hơn cưỡng ép.", "Niềm vui chung lớn lên từ cuộc trò chuyện cởi mở và tôn trọng.",
  "Khi việc bị phân tán, thu hẹp ưu tiên rồi kết nối lại những phần cần thiết.", "Đặt giới hạn hợp lý giúp năng lượng được sử dụng có chủ đích.",
  "Lòng tin cần sự thành thật, nhất quán và thời gian kiểm chứng.", "Việc nhỏ cần chú ý; không nhất thiết gánh việc lớn khi chưa đủ điều kiện.",
  "Hoàn tất một chặng rồi duy trì kết quả bằng kiểm tra và chăm sóc định kỳ.", "Điều còn dang dở không đồng nghĩa thất bại; xem lại bước tiếp theo và tiếp tục học.",
] as const;
const actions = [
  "Chọn một việc bạn muốn khởi xướng và ghi rõ mốc xem lại.", "Hỏi một người liên quan xem họ cần được hỗ trợ điều gì.",
  "Viết ra ba ưu tiên và tìm một người có thể cùng tháo gỡ bước đầu.", "Tìm một nguồn đáng tin và ghi lại điều bạn còn muốn hỏi.",
  "Chuẩn bị một phương án dự phòng trong lúc chờ.", "Tóm tắt bất đồng bằng sự kiện và đề xuất một cuộc trao đổi bình tĩnh.",
  "Chia việc chung thành vai trò, thời hạn và cách báo tiến độ.", "Gửi lời cảm ơn cụ thể cho một người đã đồng hành.",
  "Đặt lịch 15 phút để làm phần nhỏ nhất của mục tiêu.", "Trước cuộc hẹn, nghĩ trước một câu hỏi lịch sự và một ranh giới cần giữ.",
  "Chia sẻ cơ hội hoặc ghi nhận công sức của người cùng làm.", "Ghi rõ điều đang cản trở và một việc có thể thử đổi.",
  "Thống nhất một mục tiêu chung rồi mời mọi người bổ sung ý kiến.", "Kiểm tra hệ quả của lựa chọn với những người cùng bị ảnh hưởng.",
  "Hỏi một người bạn tin cậy điều gì bạn có thể cải thiện.", "Chọn một hoạt động vui có giới hạn thời gian và nghỉ ngơi.",
  "Tách điều bạn có thể quyết định khỏi kỳ vọng của người khác.", "Chọn một việc tồn đọng và xử lý nguyên nhân đầu tiên.",
  "Quan sát thêm một lần rồi ghi lại điều bạn thực sự thấy.", "Rời màn hình vài phút và viết lại mục tiêu tổng thể.",
  "Xác định tiêu chí công bằng trước khi quyết định.", "Chỉnh một chi tiết trình bày nhưng giữ nguyên thông tin thật.",
  "Tạm hoãn một việc ít quan trọng để bảo vệ thời gian nghỉ.", "Bắt đầu lại bằng một thói quen kéo dài không quá mười phút.",
  "Kiểm tra một dữ kiện trước khi đồng ý hoặc từ chối.", "Đặt lịch nghỉ trước khi nhận thêm đầu việc.",
  "Chuẩn bị một bữa ăn, giấc ngủ hoặc khoảng nghỉ tử tế cho mình.", "Viết danh sách việc cần chia sẻ và nhờ giúp một việc cụ thể.",
  "Chia vấn đề thành phần an toàn, phần cần hỗ trợ và phần có thể chờ.", "Nói rõ một điều bạn trân trọng và một điều bạn cần.",
  "Lắng nghe trọn một lượt trước khi trả lời trong cuộc trò chuyện quan trọng.", "Chọn một khung giờ đều đặn cho việc bạn muốn duy trì.",
  "Từ chối hoặc lùi một cam kết chưa phù hợp với nguồn lực hiện tại.", "Trước khi hành động, viết một giới hạn bạn sẽ không vượt qua.",
  "Ghi lại một tiến bộ gần đây và một bước tiếp theo đo được.", "Tìm đến người hoặc dịch vụ đáng tin khi cần thêm trợ giúp.",
  "Chia sẻ lại một trách nhiệm trong nhà theo cách rõ ràng.", "Hỏi người khác điều gì là quan trọng nhất với họ trong việc này.",
  "Liệt kê nguồn lực còn thiếu và cách tìm từng nguồn.", "Sau khi giải quyết việc, dành thời gian nghỉ và rút một bài học.",
  "Bỏ hoặc ủy quyền một việc không còn phục vụ ưu tiên hiện tại.", "Đề nghị hợp tác với một mục tiêu đôi bên cùng có lợi.",
  "Nói thẳng điều bạn cần bằng câu bắt đầu từ trải nghiệm của mình.", "Tìm hiểu thêm trước khi nhận lời một đề nghị mới.",
  "Mời những người liên quan cùng thống nhất tiêu chí chung.", "Chia mục tiêu thành một cột mốc tuần này và một cột mốc sau đó.",
  "Xem lại ngân sách thời gian, tiền bạc hoặc sức lực trước khi nhận việc.", "Hỏi mọi người cách luân phiên sử dụng một nguồn lực chung.",
  "Viết lý do thay đổi và cách giảm xáo trộn cho người liên quan.", "Biến một điều bạn đã học thành hướng dẫn hữu ích cho nhóm.",
  "Tạm dừng một nhịp, quan sát xung quanh rồi mới phản ứng.", "Nói không với một việc nhỏ đang làm bạn quá tải.",
  "Theo dõi một mục tiêu trong vài tuần thay vì đòi kết quả ngay.", "Trước cam kết, làm rõ mong đợi và quyền lựa chọn của mỗi người.",
  "Đặt lịch nghỉ ngắn giữa một ngày nhiều việc.", "Chuẩn bị danh sách vật dụng cần thiết cho một chuyến đi gần.",
  "Thử cách nói mềm hơn nhưng vẫn giữ nguyên điều bạn muốn truyền đạt.", "Gửi một lời hỏi thăm và lắng nghe câu trả lời không ngắt lời.",
  "Dọn một việc đang phân tán sự chú ý và kết nối lại đầu mối cần thiết.", "Chọn một giới hạn thời gian hoặc ngân sách có thể thực hiện.",
  "Làm điều đã hứa và báo lại nếu bạn cần thêm thời gian.", "Kiểm tra kỹ một chi tiết nhỏ trước khi nộp hoặc gửi.",
  "Đánh dấu việc đã hoàn thành rồi lên lịch kiểm tra lại sau một tuần.", "Chọn bước gần nhất còn trong tầm tay thay vì kết luận quá sớm.",
] as const;

const numberToBits = new Map<number, string>();
kingWen.forEach((row, lower) => row.forEach((number, upper) => numberToBits.set(number, trigrams[lower]!.bits + trigrams[upper]!.bits)));

export const ichingCards = names.map(([han, pinyin, vietnamese, gloss], index) => {
  const number = index + 1;
  const pattern = numberToBits.get(number)!;
  const lower = trigrams.find(t => pattern.startsWith(t.bits));
  const upper = trigrams.find(t => pattern.endsWith(t.bits));
  const bits = [...pattern].map(value => value === "1" ? 7 : 8);
  return {
    id: `hexagram-${String(number).padStart(2, "0")}`, number, han, pinyin, vietnamese, gloss,
    name: `${number}. ${vietnamese} (${pinyin})`, symbol: String.fromCodePoint(0x4dc0 + index),
    pattern, lower: lower?.name, upper: upper?.name,
    interpretation: `“${gloss}”: ${readings[index]} Đây là cách diễn giải hiện đại do LỘC biên soạn để suy ngẫm, không phải lời tiên đoán hoặc nguyên văn cổ.`,
    action: actions[index]!,
    source: "Chu Dịch, thứ tự Văn Vương; tên quẻ đối chiếu Legge, historical second-edition plate I; diễn giải tiếng Việt do LỘC biên soạn.",
    status: "published" as const,
    lines: bits,
  };
});

export function kingWenNumber(lines: readonly number[]): number | undefined {
  if (lines.length !== 6 || lines.some(line => ![6,7,8,9].includes(line))) return undefined;
  const pattern = lines.map(line => line === 7 || line === 9 ? "1" : "0").join("");
  // Match the lower and upper trigrams; the displayed number is King Wen order, not binary order.
  for (let lower = 0; lower < trigrams.length; lower++) for (let upper = 0; upper < trigrams.length; upper++) {
    if (trigrams[lower]!.bits + trigrams[upper]!.bits === pattern) return kingWen[lower]![upper];
  }
  return undefined;
}

export function kingWenFromIndex(binaryIndex: number): number | undefined {
  if (!Number.isInteger(binaryIndex) || binaryIndex < 0 || binaryIndex > 63) return undefined;
  const pattern = Array.from({ length: 6 }, (_, bit) => (binaryIndex & (1 << bit)) ? "1" : "0").join("");
  for (let lower = 0; lower < trigrams.length; lower++) for (let upper = 0; upper < trigrams.length; upper++) {
    if (trigrams[lower]!.bits + trigrams[upper]!.bits === pattern) return kingWen[lower]![upper];
  }
  return undefined;
}
