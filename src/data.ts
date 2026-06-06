import { Lesson, LeaderboardItem } from "./types";

export const DEFAULT_LESSONS: Lesson[] = [
  {
    id: "chuot_may_tinh",
    title: "Bài 1: Chuột máy tính thần kỳ",
    subtitle: "Nhấp, di chuyển, cuộn siêu vui",
    tag: "Cơ Bản & AI 🤖",
    icon: "🖱️",
    colorClass: "bg-brand-blue",
    borderClass: "border-blue-200 hover:border-brand-blue hover:bg-blue-50/50",
    bgHex: "#3A86FF",
    quizzes: [
      {
        type: "mcq",
        questionText: "Nút chuột bên TRÁI của chú chuột máy tính thường dùng để làm gì thế bé?",
        options: [
          { id: "A", text: "Để bấm chọn vật phẩm hoặc mở ứng dụng 👈" },
          { id: "B", text: "Để xóa bài vẽ của bé trên màn hình ✏️" },
          { id: "C", text: "Để cuộn màn hình lên xuống 📜" },
          { id: "D", text: "Để tắt loa âm thanh 🛑" }
        ],
        correctAnswer: "A",
        explanation: "Chính xác rồi! Nút chuột trái là trợ thủ đắc lực giúp bé nhấp chọn các biểu tượng thần kỳ trên màn hình đấy!"
      },
      {
        type: "mcq",
        questionText: "Bánh lăn ở chính giữa con chuột máy tính có tác dụng kỳ diệu nào nào?",
        options: [
          { id: "A", text: "Để bé gõ chữ viết văn bản ⌨️" },
          { id: "B", text: "Để cuộn trang màn hình lên hoặc xuống dễ dàng 📑" },
          { id: "C", text: "Để nghe nhạc thiếu nhi vui nhộn 🎵" },
          { id: "D", text: "Để tô màu sắc cho bức vẽ 🎨" }
        ],
        correctAnswer: "B",
        explanation: "Xuất sắc! Bánh lăn ở giữa giúp bé lướt trang sách điện tử và truyện tranh cực kỳ nhanh chóng mà không mỏi tay!"
      }
    ],
    subtitles: [
      { time: 0, char: "ROBO-MIO", text: "Chào mừng Bi đến với Đảo Máy Tính! Cầm chú chuột máy tính thần kỳ lên nào!", emoji: "🖱️" },
      { time: 10, char: "BI", text: "Ôi Mio ơi! Sao chú chuột này lại có dây dài và hai cái tai ngộ nghĩnh thế kia?", emoji: "👦" },
      { time: 25, char: "ROBO-MIO", text: "Haha đó là phím bấm Trái và Phải đấy! Bấm thử phím Trái xem chuyện gì nhé!", emoji: "⚡" },
      { time: 40, char: "BI", text: "A! Tớ bấm cái 'Click' và tệp hình ảnh Robo-Mio đã mở ra rồi nè! Thật kỳ diệu!", emoji: "🎉" },
      { time: 55, char: "ROBO-MIO", text: "Đúng vậy! Chuột Trái để chọn, bánh lăn ở giữa để lướt trang. Giờ hãy thử tài đố vui kiếm xu nhé!", emoji: "🪙" }
    ]
  },
  {
    id: "ban_phim_ma_thuat",
    title: "Bài 2: Bàn phím gõ nhanh siêu tốc",
    subtitle: "Các phím ma thuật quanh bé",
    tag: "Cơ Bản & AI ⌨️",
    icon: "⌨️",
    colorClass: "bg-amber-400",
    borderClass: "border-amber-200 hover:border-amber-400 hover:bg-amber-50/50",
    bgHex: "#FFBE0B",
    quizzes: [
      {
        type: "mcq",
        questionText: "Phím dài nhất trên bàn phím máy tính (Spacebar) dùng để làm gì nhỉ?",
        options: [
          { id: "A", text: "Để viết hoa toàn bộ chữ cái ❌" },
          { id: "B", text: "Để tạo một khoảng cách trống giữa hai từ 🌌" },
          { id: "C", text: "Để di chuyển xuống dòng mới ↩️" },
          { id: "D", text: "Để nhập mã quà tặng 🎁" }
        ],
        correctAnswer: "B",
        explanation: "Tuyệt vời! Phím cách giúp các chữ không dính sát vào nhau, giúp bài văn của bé rõ ràng, dễ đọc hơn!"
      }
    ],
    subtitles: [
      { time: 0, char: "ROBO-MIO", text: "Hãy nhìn chiếc bàn phím máy tính kia kìa Bi! Nó trông như một chiếc đàn piano nhiều phím!", emoji: "⌨️" },
      { time: 15, char: "BI", text: "Nhiều chữ cái quá Mio ơi! Làm sao tớ viết được chữ hoa chữ thường đây?", emoji: "👦" },
      { time: 30, char: "ROBO-MIO", text: "Đừng lo! Nhấn giữ nút Shift rồi gõ chữ để viết hoa, nhấn Spacebar để tạo khoảng cách!", emoji: "💡" },
      { time: 45, char: "BI", text: "Tớ viết được chữ 'MIO DE THUONG' rồi nè! Thật dễ dàng và vui sướng!", emoji: "✨" },
      { time: 55, char: "ROBO-MIO", text: "Tuyệt vời lắm Bi ơi! Bé hãy nhanh tay làm bài đố vui để nâng cao điểm sức mạnh nhé!", emoji: "🏆" }
    ]
  },
  {
    id: "an_toan_internet",
    title: "Bài 3: Khiên bảo vệ Internet",
    subtitle: "An toàn bảo mật trên không gian mạng",
    tag: "Cơ Bản & AI 🛡️",
    icon: "🛡️",
    colorClass: "bg-red-500",
    borderClass: "border-red-200 hover:border-brand-orange hover:bg-red-50/50",
    bgHex: "#FF007F",
    quizzes: [
      {
        type: "mcq",
        questionText: "Khi lướt Internet gặp một trang web yêu cầu nhập thông tin cá nhân hoặc có biểu tượng lạ, bé nên làm gì?",
        options: [
          { id: "A", text: "Tự điền thông tin của nhà mình ngay lập tức để trúng quà 🏠" },
          { id: "B", text: "Tắt trang đi ngay và nhờ Bố Mẹ hoặc Thầy Cô kiểm tra giúp 👪" },
          { id: "C", text: "Tự rủ các bạn cùng chơi chung xem ai trúng nhiều hơn 👦" },
          { id: "D", text: "Bấm liên tục vào tất cả các ô hiện ra trên màn hình 🛑" }
        ],
        correctAnswer: "B",
        explanation: "Bé rất thông minh! Hãy luôn hỏi ý kiến người lớn để bảo vệ thông tin gia đình và chiếc máy tính thân yêu khi lướt mạng nhé!"
      }
    ],
    subtitles: [
      { time: 0, char: "VY", text: "Mio ơi, tớ thấy một trang web lạ bảo tớ trúng thưởng một chiếc ô tô đồ chơi rất to!", emoji: "👧" },
      { time: 15, char: "ROBO-MIO", text: "Dừng lại ngay Vy ơi! Đó có thể là chiếc bẫy mạng giả mạo để lấy trộm mật khẩu nhà mình đấy!", emoji: "🛡️" },
      { time: 35, char: "VY", text: "Ôi nguy hiểm thế! Tớ cứ tưởng là thật chứ.", emoji: "🙀" },
      { time: 45, char: "ROBO-MIO", text: "Đúng vậy, luôn luôn báo cho Bố Mẹ hoặc thầy cô khi gặp bất cứ liên kết hay thông báo đáng ngờ nào nhé!", emoji: "💡" },
      { time: 55, char: "ROBO-MIO", text: "Để kiểm tra khiên bảo vệ của bé, cùng vượt qua bài trắc nghiệm thông thái sau nhé!", emoji: "🔑" }
    ]
  },
  {
    id: "lich_su_may_tinh",
    title: "Bài 4: Cỗ máy tính khổng lồ đầu tiên",
    subtitle: "Từ chiếc bàn tính cổ đến siêu máy tính hiện đại",
    tag: "Tranh Cát Lịch Sử ⏳",
    icon: "🏛️",
    colorClass: "bg-teal-500",
    borderClass: "border-teal-200 hover:border-teal-400 hover:bg-teal-50/50",
    bgHex: "#0D9488",
    quizzes: [
      {
        type: "mcq",
        questionText: "Những chiếc máy tính đầu tiên trên thế giới cách đây hàng chục năm có kích thước khổng lồ như thế nào?",
        options: [
          { id: "A", text: "Cực kỳ nhỏ gọn bỏ vừa túi quần của chúng mình 📱" },
          { id: "B", text: "To bằng cả một căn phòng lớn và nặng tới vài chục tấn 🏢" },
          { id: "C", text: "Mỏng nhẹ như một tờ giấy thủ công vẽ tranh của lớp học 📑" },
          { id: "D", text: "Không hề có bàn phím gõ chữ hay màn hình hiển thị 🖱️" }
        ],
        correctAnswer: "B",
        explanation: "Đúng thế! Thuở sơ khai máy tính vô cùng khổng lồ vì dùng các bóng đèn chân không lớn. Nhờ khoa học tiến bộ mới nhỏ xinh như ngày nay!"
      }
    ],
    subtitles: [
      { time: 0, char: "MIO TRANH CÁT", text: "Ngày xửa ngày xưa, loài người sử dụng những ngón tay và các viên sỏi để đếm số lượng...", emoji: "⏳" },
      { time: 15, char: "MIO TRANH CÁT", text: "Sau đó, chiếc bàn tính bằng gỗ ra đời giúp con người tính toán nhanh hơn một chút.", emoji: "🧮" },
      { time: 30, char: "MIO TRANH CÁT", text: "Đến năm 1946, cỗ máy ENIAC nặng 30 tấn, to như cả ngôi nhà lớn được phát minh!", emoji: "🏛️" },
      { time: 45, char: "MIO TRANH CÁT", text: "Trải qua nhiều thế hệ, máy tính giờ đây nhỏ xíu, nằm gọn trong tay của chúng ta.", emoji: "📱" },
      { time: 55, char: "MIO TRANH CÁT", text: "Chúng ta hãy cùng nhau ôn tập lịch sử thông qua các bài đố vui sau nhé!", emoji: "🪙" }
    ]
  },
  {
    id: "bach_dang_giang",
    title: "Bài 5: Trận Bạch Đằng lừng lẫy",
    subtitle: "Mưu kế cắm cọc gỗ của Ngô Quyền",
    tag: "Hào Khí Việt Nam ⚔️",
    icon: "⛵",
    colorClass: "bg-rose-500",
    borderClass: "border-rose-200 hover:border-rose-400 hover:bg-rose-50/50",
    bgHex: "#E11D48",
    quizzes: [
      {
        type: "mcq",
        questionText: "Mưu kế đóng cọc nhọn bịt sắt dưới lòng sông Bạch Đằng tận dụng nguyên lý tự nhiên tuyệt vời nào?",
        options: [
          { id: "A", text: "Lực thổi của gió mùa đông bắc mạnh mẽ 🌪️" },
          { id: "B", text: "Sự dâng lên và rút đi tuần hoàn của thủy triều nước sông 🌊" },
          { id: "C", text: "Địa hình của đất bùn trơn trượt trên bờ sông 🪵" },
          { id: "D", text: "Ánh sáng mặt trời phản chiếu gây lóa mắt quân địch ☀️" }
        ],
        correctAnswer: "B",
        explanation: "Hoàn hảo! Ngô Quyền đã cho cắm cọc nhọn dưới lòng sông, căn thời điểm thủy triều dâng ngập cọc để dẫn dụ giặc, và rút đi để tàu giặc va trúng cọc tiêu tan."
      }
    ],
    subtitles: [
      { time: 0, char: "MIO LỊCH SỬ", text: "Năm 938, Ngô Quyền chỉ huy quân dân ta đối phó với quân Nam Hán trên sông Bạch Đằng vĩ đại.", emoji: "⛵" },
      { time: 20, char: "MIO LỊCH SỬ", text: "Bằng mưu kế đóng cọc gỗ nhọn bịt sắt dưới lòng sông, chờ thủy triều lên xuống để dụ giặc...", emoji: "🪵" },
      { time: 40, char: "MIO LỊCH SỬ", text: "Thủy triều rút, thuyền giặc va trúng cọc gỗ nhanh chóng tiêu tan, ta giành chiến thắng vang dội mở ra kỷ nguyên độc lập!", emoji: "⚔️" },
      { time: 55, char: "MIO LỊCH SỬ", text: "Bé hãy cùng trả lời câu hỏi trắc nghiệm ôn tập tri thức lịch sử hào hùng của dân tộc mình nhé!", emoji: "🚩" }
    ]
  },
  {
    id: "hai_ba_trung",
    title: "Bài 6: Khởi nghĩa Hai Bà Trưng",
    subtitle: "Tiếng trống đồng Mê Linh hùng tráng",
    tag: "Hào Khí Việt Nam ⚔️",
    icon: "🐘",
    colorClass: "bg-purple-500",
    borderClass: "border-purple-200 hover:border-purple-400 hover:bg-purple-50/50",
    bgHex: "#A855F7",
    quizzes: [
      {
        type: "mcq",
        questionText: "Hình ảnh Hai Bà Trưng tiến quân lập công oanh liệt gắn liền với con vật oai dũng nào?",
        options: [
          { id: "A", text: "Cưỡi chiến mã hung dũng phi mã nhanh 🐎" },
          { id: "B", text: "Cưỡi hai chú voi chiến khổng lồ bừng bực khí thế 🐘" },
          { id: "C", text: "Cưỡi xe bọc thép thần kỳ 🚗" },
          { id: "D", text: "Cưỡi rồng phun nước che mưa 🐉" }
        ],
        correctAnswer: "B",
        explanation: "Quá oai phong! Hai Bà Trưng đã cưỡi những chú voi chiến oai phong lẫm liệt, phất cờ khởi nghĩa quét sạch giặc thù cứu nước!"
      }
    ],
    subtitles: [
      { time: 0, char: "MIO LỊCH SỬ", text: "Năm 40 sau Công Nguyên, Hai Bà Trưng phất cờ khởi nghĩa tại cửa sông Hát chống lại ách đô hộ của nhà Đông Hán.", emoji: "🐘" },
      { time: 20, char: "MIO LỊCH SỬ", text: "Tiếng trống đồng Mê Linh vang dội khắp bốn phương, khơi dậy tinh thần độc lập bất khuất của dân tộc ta.", emoji: " drum" },
      { time: 40, char: "MIO LỊCH SỬ", text: "Đoàn quân cưỡi voi lập chiến công lẫy lừng, giải phóng quận huyện giành lại tự chủ cho Tổ Quốc!", emoji: "⚔️" },
      { time: 55, char: "MIO LỊCH SỬ", text: "Hãy cùng rèn luyện khả năng ghi nhớ thông thái qua cuộc thi trắc nghiệm ngay nhé!", emoji: "✨" }
    ]
  }
];

export const LEADERBOARD_DATA: LeaderboardItem[] = [
  { rank: 1, name: "Bảo Vy", class: "Lớp 3A", school: "Trường Ánh Sáng", exp: 2450, emoji: "👧" },
  { rank: 2, name: "Hoàng Long", class: "Lớp 3C", school: "Trường Ánh Sáng", exp: 2100, emoji: "👦" },
  { rank: 3, name: "Khánh Linh", class: "Lớp 3A", school: "Trường Ánh Sáng", exp: 1850, emoji: "👧" },
];
