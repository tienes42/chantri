/* =========================================================================
   GAME-MAP.JS — BẢNG GẮN BÀI HỌC ↔ GAME (NGUỒN DUY NHẤT CHO TOÀN WEB)
   Dùng bởi: lesson.js (nút "Bắt đầu trải nghiệm"), grade-progress.js (Bảng tiến trình),
             assistant.js (Trợ lý Tri), games/simulation.html (chuyển hướng game).
   Gắn game theo TÊN BÀI hoặc MÃ CHƯƠNG (topic), không theo id (id đổi mỗi lần nhập lại CSDL).
   Thêm game mới: 1) thêm vào HDLG_GAME_META  2) thêm 1 dòng vào RULES.
   API: HDLGResolveGame(lesson, subject, grade) → {game_type, game_title, game_description, url} | null
        HDLGGameURL(lesson, subject, grade)     → link game, hoặc trang "sắp ra mắt" nếu bài chưa có game
   ========================================================================= */
(function () {
  "use strict";
  if (window.HDLGResolveGame) return;

  const HDLG_GAME_META = {
    "game_do_luong": {
      "file": "games/game_do_luong.html",
      "title": "Bé Đo Giỏi – Đo độ dài và Thời gian",
      "desc": "Thực hành đo độ dài, xem đồng hồ, tính thời gian và quy đổi đơn vị đo qua các thử thách trực quan."
    },
    "store_management": {
      "file": "games/store_management.html",
      "title": "Ông Chủ Tập Sự – Toán Kinh Tế, Hàm Số & Thống Kê",
      "desc": "Vận dụng phép tính, tỉ số phần trăm, phương trình, hệ phương trình, hàm số và thống kê để điều hành cửa hàng tối ưu lợi nhuận."
    },
    "function-challenge": {
      "file": "games/function-challenge.html",
      "title": "Trạm Điều Hành Đạo Hàm – Toán 11 (CT GDPT 2018)",
      "desc": "Khám phá ý nghĩa hình học và vật lí của đạo hàm, tiếp tuyến, vận tốc tức thời và quy tắc tính đạo hàm."
    },
    "game_ung_dung_dao_ham": {
      "file": "games/game_ung_dung_dao_ham.html",
      "title": "Biệt Đội Cực Trị – Ứng dụng Đạo hàm Khảo sát & Vẽ Đồ thị Hàm số",
      "desc": "Xét tính đơn điệu, tìm cực trị, giá trị lớn nhất – nhỏ nhất, đường tiệm cận và khảo sát đồ thị hàm số thực tế."
    },
    "game_toa_do_oxyz": {
      "file": "games/game_toa_do_oxyz.html",
      "title": "Đội Định Vị Hình Học – Vectơ & Phương pháp Tọa độ",
      "desc": "Vận dụng vectơ, tích vô hướng, hệ trục tọa độ và phương trình đường thẳng, mặt phẳng, mặt cầu trong định vị không gian."
    },
    "game_nguyen_ham": {
      "file": "games/game_nguyen_ham.html",
      "title": "Trạm Tích Lũy – Nguyên Hàm & Tích Phân Ứng Dụng",
      "desc": "Tính nguyên hàm, tích phân xác định, bài toán quãng đường s = ∫v(t)dt, diện tích hình phẳng và thể tích vật thể."
    },
    "game_on_tap_thpt": {
      "file": "games/game_on_tap_thpt.html",
      "title": "Mô Hình Hóa Toán THPT – Mũ Lôgarit, Thống Kê & Xác Suất Bayes",
      "desc": "Giải quyết các bài toán tối ưu thực tiễn, lãi kép mũ – lôgarit, khoảng biến thiên – phương sai và xác suất có điều kiện."
    },
    "game_dodai": {
      "file": "games/game_dodai.html",
      "title": "Thợ Mộc Học Việc – Đo Chiều Dài & Sai Số Phép Đo",
      "desc": "Chọn thước đo có GHĐ và ĐCNN phù hợp, đọc kết quả chính xác và đổi đơn vị đo chiều dài để gia công gỗ."
    },
    "game_khoiluong": {
      "file": "games/game_khoiluong.html",
      "title": "Tạp Hóa Cô Tám – Đo Khối Lượng & Quy Đổi Đơn Vị",
      "desc": "Sử dụng các loại cân, ước lượng khối lượng, đổi đơn vị g – kg – tạ – tấn và tính tải trọng xe chở hàng."
    },
    "game_nhietdo": {
      "file": "games/game_nhietdo.html",
      "title": "Ca Đêm Kho Lạnh – Đo Nhiệt Độ & Thang Nhiệt Độ Celsius – Kelvin",
      "desc": "Đọc nhiệt kế, quy đổi giữa thang nhiệt độ Celsius (°C), Fahrenheit (°F), Kelvin (K) và điều chỉnh kho bảo quản lạnh."
    },
    "game_luc": {
      "file": "games/game_luc.html",
      "title": "Cứu Hộ Đêm Mưa – Lực, Biểu Diễn Lực & Biến Dạng Lò Xo",
      "desc": "Xác định phương, chiều, độ lớn của lực kéo cứu hộ và độ giãn lò xo theo định luật Hooke."
    },
    "game_trong_luong_nang_luong": {
      "file": "games/game_trong_luong_nang_luong.html",
      "title": "Trọng Lực & Năng Lượng – Trọng lượng P = 10m & Bảo toàn năng lượng",
      "desc": "Tính trọng lượng P = 10m, phân tích sự truyền năng lượng, định luật bảo toàn năng lượng và chuyển động thiên thể."
    },
    "game_lucmasat": {
      "file": "games/game_lucmasat.html",
      "title": "Kiểm Định Lốp Xe – Lực Ma Sát & Lực Cản Môi Trường",
      "desc": "Khảo sát lực ma sát trượt, ma sát nghỉ, lực cản của nước/không khí và kiểm định độ bám đường an toàn."
    },
    "game_speed": {
      "file": "games/game_speed.html",
      "title": "Giao Hàng Đúng Giờ – Tốc Độ Chuyển Động v = s / t",
      "desc": "Tính tốc độ v = s/t, đọc đồ thị quãng đường – thời gian, đổi đơn vị km/h ↔ m/s và giữ khoảng cách an toàn giao thông."
    },
    "game_amthanh": {
      "file": "games/game_amthanh.html",
      "title": "Cảng Container Cảnh Báo – Sóng Âm, Độ To, Độ Cao & Phản Xạ Âm",
      "desc": "Điều chỉnh biên độ (độ to dB), tần số (độ cao Hz), tính khoảng cách bằng tiếng vang và chống ô nhiễm tiếng ồn."
    },
    "game_anhsang": {
      "file": "games/game_anhsang.html",
      "title": "Điện Mặt Trời – Ánh Sáng, Tia Sáng & Sự Phản Xạ Ánh Sáng",
      "desc": "Căn chỉnh góc tới i và góc phản xạ i' = i để điều hướng chùm tia sáng hội tụ về tấm pin mặt trời."
    },
    "game_guongphang": {
      "file": "games/game_guongphang.html",
      "title": "Gương An Ninh – Ảnh Của Vật Qua Gương Phẳng",
      "desc": "Dựng ảnh ảo qua gương phẳng, xác định vùng quan sát và bố trí gương cầu/gương phẳng tại khúc cua hầm xe."
    },
    "game_anhsangmau": {
      "file": "games/game_anhsangmau.html",
      "title": "Chiếu Sáng Đô Thị – Tán Sắc Ánh Sáng & Màu Sắc Các Vật",
      "desc": "Phân tích ánh sáng trắng qua lăng kính, phối hợp các ánh sáng màu cơ bản và khảo sát màu sắc vật dưới ánh sáng màu."
    },
    "game_namcham": {
      "file": "games/game_namcham.html",
      "title": "Nam Châm & Từ Trường – Cực Từ & Đường Sức Từ",
      "desc": "Xác định cực Bắc (N) – Nam (S) của nam châm, tương tác giữa các cực từ và hình dạng đường sức từ."
    },
    "game_nam_cham_dien": {
      "file": "games/game_nam_cham_dien.html",
      "title": "Nam Châm Điện & Từ Trường Trái Đất – La Bàn & Lực Từ F ∝ N·I",
      "desc": "Sử dụng la bàn định hướng theo từ trường Trái Đất và điều chỉnh số vòng dây N, dòng điện I của nam châm điện."
    },
    "simulation_classic:khoi-luong-rieng": {
      "file": "games/simulation_classic.html?topic=khoi-luong-rieng",
      "title": "Xưởng Đúc & Kiểm Định Vật Liệu – Khối Lượng Riêng D = m / V",
      "desc": "Đo khối lượng m và thể tích V bằng cân và bình chia độ để xác định khối lượng riêng D = m/V và trọng lượng riêng d = 10D."
    },
    "simulation:luc-day-archimedes": {
      "file": "games/simulation.html?topic=luc-day-archimedes",
      "title": "Bến Sông: Thuyền Chở Hàng – Lực Đẩy Archimedes FA = d · V",
      "desc": "Tính toán lực đẩy Archimedes FA = d·V và mớn nước của thuyền khi chở hàng qua sông nước ngọt và ra biển nước mặn."
    },
    "game_chat_luu": {
      "file": "games/game_chat_luu.html",
      "title": "Trung Tâm Thủy Lực – Áp Suất p = F / S, Áp Suất Chất Lỏng & Khí Quyển",
      "desc": "Khảo sát áp suất trên một bề mặt p = F/S, áp suất chất lỏng p = d·h, máy nén thủy lực và lực cản chất lưu."
    },
    "game_moment_luc_don_bay": {
      "file": "games/game_moment_luc_don_bay.html",
      "title": "Xưởng Đòn Bẩy – Moment Lực M = F · d & Quy Tắc Đòn Bẩy",
      "desc": "Vận dụng tác dụng làm quay của lực, tính moment lực M = F·d và điều kiện cân bằng đòn bẩy F₁·d₁ = F₂·d₂."
    },
    "game_dien": {
      "file": "games/game_dien.html",
      "title": "Thợ Điện Khu Phố – Sự Nhiễm Điện, Dòng Điện, Mạch Điện & Đo I, U",
      "desc": "Lắp mạch điện đơn giản, khảo sát các tác dụng của dòng điện và dùng ampe kế, vôn kế đo cường độ dòng điện I, hiệu điện thế U."
    },
    "game_nhietnang": {
      "file": "games/game_nhietnang.html",
      "title": "Chuyến Giao Nóng Mùa Đông – Năng Lượng Nhiệt, Truyền Nhiệt & Nở Vì Nhiệt",
      "desc": "Phân tích nội năng, 3 hình thức truyền nhiệt (dẫn nhiệt, đối lưu, bức xạ nhiệt) và sự nở vì nhiệt của chất rắn, lỏng, khí."
    },
    "game_congsuat": {
      "file": "games/game_congsuat.html",
      "title": "Tời Điện Nhà Phố – Công Cơ Học A = F · s & Công Suất P = A / t",
      "desc": "Tính công cơ học A = F·s và công suất P = A/t để vận hành hệ thống tời nâng vật liệu xây dựng an toàn, hiệu quả."
    },
    "game_co_nang_khuc_xa": {
      "file": "games/game_co_nang_khuc_xa.html",
      "title": "Năng Lượng & Ánh Sáng – Cơ Năng, Khúc Xạ Ánh Sáng & Phản Xạ Toàn Phần",
      "desc": "Khảo sát sự chuyển hóa động năng – thế năng, định luật khúc xạ ánh sáng n₁sin i = n₂sin r và góc giới hạn phản xạ toàn phần."
    },
    "game_quanghoc": {
      "file": "games/game_quanghoc.html",
      "title": "Góc Máy Nét Căng – Thấu Kính Hội Tụ, Thấu Kính Phân Kì & Kính Lúp",
      "desc": "Điều chỉnh tiêu cự f và khoảng cách vật d để tạo ảnh rõ nét qua thấu kính hội tụ, thấu kính phân kì và kính lúp."
    },
    "game_ohm": {
      "file": "games/game_ohm.html",
      "title": "Cứu Bảng Hiệu LED – Điện Trở & Định Luật Ohm I = U / R",
      "desc": "Tính toán điện trở dây dẫn R = ρℓ/S và chọn điện trở hạn dòng theo định luật Ohm I = U/R để bảo vệ mạch đèn LED."
    },
    "game_doanmachnoitiep": {
      "file": "games/game_doanmachnoitiep.html",
      "title": "Thợ Đèn Nối Tiếp – Đoạn Mạch Nối Tiếp (I = I₁ = I₂, Rtd = R₁ + R₂)",
      "desc": "Thiết kế và tính toán cường độ dòng điện, hiệu điện thế và điện trở tương đương trong đoạn mạch mắc nối tiếp."
    },
    "game_doanmachsongsong": {
      "file": "games/game_doanmachsongsong.html",
      "title": "Mạng Điện Nhà Mình – Đoạn Mạch Song Song (U = U₁ = U₂, 1/Rtd = 1/R₁ + 1/R₂)",
      "desc": "Lắp đặt và cân bằng tải cho mạng điện sinh hoạt mắc song song đảm bảo các thiết bị hoạt động đúng hiệu điện thế định mức."
    },
    "game_congsuatdien": {
      "file": "games/game_congsuatdien.html",
      "title": "Săn Watt – Năng Lượng Điện W = UIt, Công Suất P = UI & Định Luật Joule – Lenz",
      "desc": "Tính công suất tiêu thụ điện P = U·I = I²R, nhiệt lượng tỏa ra Q = I²Rt và số tiền điện tiêu thụ (kWh)."
    },
    "game_dientu": {
      "file": "games/game_dientu.html",
      "title": "Điện Về Bản – Cảm Ứng Điện Từ, Dòng Điện Xoay Chiều & Máy Biến Áp",
      "desc": "Khảo sát điều kiện xuất hiện dòng điện cảm ứng, nguyên tắc máy phát điện xoay chiều và truyền tải điện năng bằng máy biến áp."
    },
    "game_robot": {
      "file": "games/game_robot.html",
      "title": "Robot Giao Hàng – Độ Dịch Chuyển, Vận Tốc & Chuyển Động Thẳng Đều",
      "desc": "Lập trình lộ trình cho robot giao hàng bằng độ dịch chuyển d, vận tốc v và đồ thị độ dịch chuyển – thời gian (d – t)."
    },
    "game_giatoc": {
      "file": "games/game_giatoc.html",
      "title": "Đường Đua Neon – Gia Tốc, Chuyển Động Biến Đổi Đều, Rơi Tự Do & Chuyển Động Ném",
      "desc": "Tính gia tốc a = Δv/Δt, quãng đường s = v₀t + ½at², vận tốc v² - v₀² = 2as, sự rơi tự do và tầm bay xa của chuyển động ném."
    },
    "game_chuyen_dong_nem": {
      "file": "games/game_chuyen_dong_nem.html",
      "title": "Đại Đội Quỹ Đạo 2.5D – Chuyển Động Ném Ngang & Ném Xiên",
      "desc": "Trải nghiệm mô phỏng 2.5D trực quan với 3 bộ đề thực tiễn (Cứu trợ lũ lụt Miền Tây, Cứu hỏa cảng đêm, Robot bóng rổ): làm chủ phương trình quỹ đạo, tầm xa L, độ cao cực đại H_max và lực cản gió."
    },
    "force_real_life_game": {
      "file": "games/force_real_life_game.html",
      "title": "Đêm Nhạc Hội Trường – Tổng Hợp Lực, Cân Bằng Lực & Lực Ma Sát Trên Mặt Nghiêng",
      "desc": "Phân tích lực kéo trên mặt phẳng nghiêng, tổng hợp hai lực đồng quy, cân bằng lực căng dây cáp và nguyên lý phanh ABS."
    },
    "game_newton": {
      "file": "games/game_newton.html",
      "title": "Trạm Hỏa Tinh – Ba Định Luật Newton, Trọng Lực & Lực Căng Dây",
      "desc": "Vận dụng quán tính (Định luật 1), gia tốc a = F/m (Định luật 2) và cặp lực – phản lực (Định luật 3 Newton) trong trạm vũ trụ."
    },
    "game_nang_luong": {
      "file": "games/game_nang_luong.html",
      "title": "Trạm Điều Phối Năng Lượng – Công A = F·s·cosα, Cơ Năng & Hiệu Suất",
      "desc": "Tính công cơ học, công suất, động năng Wđ = ½mv², thế năng Wt = mgh, định luật bảo toàn cơ năng và hiệu suất H."
    },
    "game_dong_luong": {
      "file": "games/game_dong_luong.html",
      "title": "Phòng Thí Nghiệm Va Chạm – Động Lượng p = mv & Định Luật Bảo Toàn Động Lượng",
      "desc": "Khảo sát xung lượng của lực F·Δt = Δp, định luật bảo toàn động lượng trong va chạm đàn hồi, va chạm mềm và chuyển động bằng phản lực."
    },
    "game_chuyen_dong_tron_lo_xo": {
      "file": "games/game_chuyen_dong_tron_lo_xo.html",
      "title": "Xưởng Cơ Học Lưu Động – Chuyển Động Tròn Đều, Lực Hướng Tâm, Moment Lực & Định Luật Hooke",
      "desc": "Tính tốc độ góc ω, gia tốc hướng tâm aht = v²/r, lực hướng tâm, quy tắc moment lực cân bằng vật rắn và lực đàn hồi F = k|Δℓ|."
    },
    "game_dao_dong": {
      "file": "games/game_dao_dong.html",
      "title": "Viện Nhịp Điệu – Dao Động Điều Hòa, Con Lắc, Năng Lượng & Cộng Hưởng",
      "desc": "Điều chỉnh biên độ A, tần số góc ω, pha ban đầu φ, chu kì con lắc lò xo – con lắc đơn và khảo sát hiện tượng cộng hưởng."
    },
    "game_song_co": {
      "file": "games/game_song_co.html",
      "title": "Viện Âm Vang – Sóng Cơ Học, Bước Sóng λ = v/f, Sóng Ngang & Sóng Dọc",
      "desc": "Đo bước sóng λ = v·T = v/f, tốc độ truyền sóng, độ lệch pha và sự truyền năng lượng của sóng cơ học."
    },
    "game_song_dien_tu_giao_thoa_tu_dien": {
      "file": "games/game_song_dien_tu_giao_thoa_tu_dien.html",
      "title": "Đội Săn Sóng – Sóng Điện Từ, Giao Thoa Sóng Cơ, Giao Thoa Ánh Sáng Young & Sóng Dừng",
      "desc": "Xác định cực đại – cực tiểu giao thoa sóng cơ, khoảng vân giao thoa ánh sáng i = λD/a, điều kiện sóng dừng và phổ sóng điện từ."
    },
    "game_dien_truong": {
      "file": "games/game_dien_truong.html",
      "title": "Xưởng Tia Lửa – Định Luật Coulomb & Cường Độ Điện Trường E = k|Q|/r²",
      "desc": "Tính lực tương tác tĩnh điện Coulomb F = k|q₁q₂|/r², vectơ cường độ điện trường và nguyên lý chồng chất điện trường."
    },
    "game_dien_truong_deu": {
      "file": "games/game_dien_truong_deu.html",
      "title": "Phòng Lái Tia – Điện Trường Đều E = U/d & Quỹ Đạo Hạt Mang Điện",
      "desc": "Điều khiển hiệu điện thế U giữa hai bản phẳng song song để lái chùm hạt mang điện chuyển động theo quỹ đạo parabol trúng đích."
    },
    "game_dien_the": {
      "file": "games/game_dien_the.html",
      "title": "Biệt Đội Electron-Volt – Thế Năng Điện, Điện Thế, Hiệu Điện Thế & Tụ Điện W = ½CU²",
      "desc": "Tính công của lực điện A = qEd = qU, điện thế V, điện dung của tụ điện C = Q/U và năng lượng điện trường trong tụ điện."
    },
    "game_dong_dien": {
      "file": "games/game_dong_dien.html",
      "title": "Xưởng Mạch Đồng – Cường Độ Dòng Điện I = Snve, Định Luật Ohm Toàn Mạch I = E/(R+r)",
      "desc": "Khảo sát dòng điện không đổi, sự phụ thuộc điện trở vào nhiệt độ, suất điện động E, định luật Ohm toàn mạch và đo E, r của nguồn điện."
    },
    "game_vat_ly_nhiet_khi_ly_tuong": {
      "file": "games/game_vat_ly_nhiet_khi_ly_tuong.html",
      "title": "Biệt Đội Nhiệt Động – Vật Lí Nhiệt (ΔU = A+Q, c, λ, L) & Khí Lí Tưởng (pV = nRT)",
      "desc": "Thực hành đo nhiệt dung riêng c, nhiệt nóng chảy riêng λ, nhiệt hóa hơi riêng L và kiểm nghiệm định luật Boyle, Charles, phương trình pV = nRT."
    },
    "game_tu_truong": {
      "file": "games/game_tu_truong.html",
      "title": "Viện Nam Châm – Từ Trường, Cảm Ứng Từ B & Lực Từ F = BILsinθ",
      "desc": "Xác định quy tắc bàn tay trái, độ lớn lực từ F = BILsinθ tác dụng lên đoạn dây dẫn mang dòng điện và cân từ trường."
    },
    "game_cam_ung_dien_tu": {
      "file": "games/game_cam_ung_dien_tu.html",
      "title": "Trạm Cảm Ứng – Từ Thông Φ = NBScosα, Định Luật Faraday & Định Luật Lenz",
      "desc": "Tính từ thông Φ và suất điện động cảm ứng e_c = -ΔΦ/Δt khi cho khung dây quay hoặc dịch chuyển trong từ trường."
    },
    "game_mach_xoay_chieu": {
      "file": "games/game_mach_xoay_chieu.html",
      "title": "Đội Điều Độ Xoay Chiều – Dòng Điện Xoay Chiều, Giá Trị Hiệu Dụng & Hệ Số Công Suất cosφ",
      "desc": "Tính giá trị hiệu dụng I = I₀/√2, U = U₀/√2, chu kì, tần số và công suất tiêu thụ P = UIcosφ của mạch điện xoay chiều."
    },
    "game_mach_rlc": {
      "file": "games/game_mach_rlc.html",
      "title": "Trạm Dò Sóng – Mạch RLC Nối Tiếp, Cộng Hưởng Điện, Máy Biến Áp & Sóng Điện Từ",
      "desc": "Điều chỉnh tổng trở Z, tần số cộng hưởng điện ZL = ZC, tỉ số máy biến áp U₁/U₂ = N₁/N₂ và giảm hao phí truyền tải điện năng."
    },
    "game_hat_nhan": {
      "file": "games/game_hat_nhan.html",
      "title": "Trạm Đồng Vị – Cấu Trúc Hạt Nhân, Phản Ứng Phân Hạch – Nhiệt Hạch & Định Luật Phóng Xạ",
      "desc": "Cân bằng phương trình phản ứng hạt nhân, tính chu kì bán rã T, độ phóng xạ H = λN và ứng dụng đồng vị phóng xạ an toàn."
    },
    "game_thuyet_tuong_doi": {
      "file": "games/game_thuyet_tuong_doi.html",
      "title": "Trạm Ánh Sáng – Hệ Thức Einstein E = mc², Độ Hụt Khối Δm & Năng Lượng Liên Kết",
      "desc": "Tính độ hụt khối Δm, năng lượng liên kết Wlk = Δm·c², năng lượng liên kết riêng và hệ thức tương đối tính Einstein."
    },
    "game_quang_dien": {
      "file": "games/game_quang_dien.html",
      "title": "Xưởng Photon – Lượng Tử Ánh Sáng ε = hf, Hiện Tượng Quang Điện & Mẫu Nguyên Tử Bohr",
      "desc": "Khảo sát năng lượng photon ε = hc/λ, giới hạn quang điện λ₀ và sự chuyển mức năng lượng electron trong nguyên tử."
    }
  };

  HDLG_GAME_META["game_gia_tri_lon_nhat_nho_nhat"] = {
    "file": "games/game_gia_tri_lon_nhat_nho_nhat.html",
    "title": "Đỉnh Cao Tối Ưu – Giá Trị Lớn Nhất & Nhỏ Nhất Của Hàm Số",
    "desc": "Vận dụng quy tắc tìm giá trị lớn nhất, nhỏ nhất trên đoạn để thiết kế bao bì, quy hoạch công trình và tối ưu chi phí vận tải."
  };

  /* Thí nghiệm 3D trực tiếp trong Phòng Lab Hóa học 3D (phong_labhoahoc.html) */
  const CHEM_LAB_META = {
    "iron_o2": ["Lab Hóa 3D – Đốt dây sắt trong khí oxi", "Nung đỏ dây sắt rồi đưa vào bình O₂: sắt cháy sáng chói, bắn tia lửa tạo Fe₃O₄."],
    "red_p_air": ["Lab Hóa 3D – Đo lượng oxi trong không khí bằng photpho đỏ", "Đốt P đỏ trong bình khí để kiểm chứng oxi chiếm khoảng 1/5 thể tích không khí."],
    "s_burn": ["Lab Hóa 3D – Đốt lưu huỳnh trong oxi (SO₂)", "Quan sát lưu huỳnh cháy lửa xanh rực trong O₂, tạo khí SO₂ làm quỳ ẩm hóa đỏ."],
    "mg_burn": ["Lab Hóa 3D – Magie cháy sáng chói", "Đốt magie trên đèn cồn tạo ánh sáng trắng chói và oxit MgO."],
    "h2_pop": ["Lab Hóa 3D – Điều chế khí H₂ và thử tiếng nổ 'bụp'", "Cho Zn tác dụng HCl sinh khí H₂ và thử độ tinh khiết bằng que đóm đang cháy."],
    "volcano_exp": ["Lab Hóa 3D – Núi lửa hóa học (NH₄)₂Cr₂O₇", "Nhiệt phân amoni đicromat tự oxi hóa – khử tạo núi tro xanh lục Cr₂O₃."],
    "thermite_exp": ["Lab Hóa 3D – Phản ứng Nhiệt nhôm (Al + Fe₂O₃)", "Khử oxit sắt(III) bằng bột nhôm ở nhiệt độ cao theo nguyên lý hàn đường ray."],
    "nacl_balance": ["Lab Hóa 3D – Cân muối và pha nước muối sinh lý 0,9%", "Thực hành trừ bì cân điện tử, cân 0,9 g NaCl và pha dung dịch chuẩn 100 mL."],
    "silver_mirror": ["Lab Hóa 3D – Phản ứng tráng bạc của glucozơ", "Tạo thuốc thử Tollens và đun nhẹ với glucozơ tạo lớp bạc sáng như gương."],
    "biuret": ["Lab Hóa 3D – Phản ứng màu Biure của protein", "Nhận biết liên kết peptit trong lòng trắng trứng bằng NaOH và CuSO₄ tạo phức tím."],
    "protein_coag": ["Lab Hóa 3D – Đông tụ protein bằng nhiệt và axit", "Quan sát protein đông tụ khi đun nóng và phản ứng màu vàng với HNO₃ đặc."],
    "sulfate_halide": ["Lab Hóa 3D – Nhận biết ion SO₄²⁻, Cl⁻, I⁻", "Dùng BaCl₂ và AgNO₃ tạo các kết tủa đặc trưng BaSO₄, AgCl, AgI."],
    "amphoteric": ["Lab Hóa 3D – Hiđroxit lưỡng tính Al(OH)₃, Zn(OH)₂", "Quan sát kết tủa keo trắng tan trong kiềm dư và so sánh với NH₃ dư."],
    "hydroxides": ["Lab Hóa 3D – Kết tủa hiđroxit Cu²⁺, Fe²⁺, Fe³⁺", "So sánh màu sắc đặc trưng của kết tủa hiđroxit kim loại chuyển tiếp và nhiệt phân Cu(OH)₂."],
    "fake_blood": ["Lab Hóa 3D – Phức chất 'Máu giả' FeCl₃ + KSCN", "Khảo sát sự tạo phức đỏ máu đặc trưng giữa ion Fe³⁺ và phối tử SCN⁻."],
    "golden_rain": ["Lab Hóa 3D – Kết tinh lại 'Mưa vàng' PbI₂", "Hòa tan PbI₂ khi đun nóng và quan sát tinh thể vàng óng kết tinh khi để nguội."],
    "breathalyzer": ["Lab Hóa 3D – Phản ứng nhận biết cồn bằng K₂Cr₂O₇", "Ancol etylic khử đicromat da cam thành Cr³⁺ xanh lục trong môi trường axit."],
    "polyol": ["Lab Hóa 3D – Nhận biết ancol đa chức bằng Cu(OH)₂", "So sánh khả năng hòa tan Cu(OH)₂ tạo phức xanh lam thẫm của glixerol, saccarozơ và etanol."],
    "glucose_fehling": ["Lab Hóa 3D – Glucozơ khử Cu(OH)₂ tạo Cu₂O đỏ gạch", "Quan sát phức xanh lam ở nhiệt độ thường và kết tủa đỏ gạch Cu₂O khi đun nóng."],
    "phenol_aniline": ["Lab Hóa 3D – Nhận biết phenol và anilin bằng nước brom", "Nước brom đỏ cam mất màu ngay lập tức kèm kết tủa trắng đục."],
    "starch_iodine": ["Lab Hóa 3D – Hồ tinh bột với dung dịch iot", "Quan sát màu xanh tím đặc trưng mất đi khi đun nóng và hiện lại khi để nguội."],
    "ester_sapon": ["Lab Hóa 3D – Xà phòng hóa etyl axetat", "Đun nóng este tách lớp với dung dịch NaOH quan sát quá trình thủy phân tạo muối tan."],
    "h2o2_mno2": ["Lab Hóa 3D – Phân hủy H₂O₂ với xúc tác MnO₂", "Khảo sát vai trò chất xúc tác MnO₂ sinh khí O₂ làm bùng cháy que đóm còn tàn đỏ."],
    "chromate": ["Lab Hóa 3D – Chuyển dịch cân bằng cromat ⇄ đicromat", "Thay đổi nồng độ H⁺ và OH⁻ để quan sát cân bằng đổi màu vàng ⇄ da cam."],
    "water_soft": ["Lab Hóa 3D – Làm mềm nước cứng bằng soda (Na₂CO₃)", "Kết tủa ion Ca²⁺, Mg²⁺ thành CaCO₃, MgCO₃ giúp làm mềm nước cứng."],
    "descaling": ["Lab Hóa 3D – Tẩy cặn đá vôi CaCO₃ bằng axit và giấm", "So sánh tốc độ phản ứng của đá vôi với axit yếu CH₃COOH và axit mạnh HCl."],
    "ammonium": ["Lab Hóa 3D – Nhận biết ion amoni và phân đạm", "Đun muối amoni với kiềm giải phóng khí NH₃ làm giấy quỳ ẩm hóa xanh."],
    "metal_acid": ["Lab Hóa 3D – Dãy hoạt động kim loại Mg, Zn, Fe, Cu", "So sánh tốc độ sủi bọt H₂ với HCl và phản ứng của Cu với HNO₃ đặc."],
    "cu_nh3": ["Lab Hóa 3D – Phức chất đồng [Cu(NH₃)₄]²⁺ (Nước Svayde)", "Nhỏ từ từ NH₃ vào CuSO₄ thấy kết tủa xanh rồi tan tạo phức xanh lam thẫm."],
    "acetylene": ["Lab Hóa 3D – Điều chế C₂H₂ và làm mất màu nước brom", "Phản ứng CaC₂ với nước sinh axetilen, dẫn khí sục vào ống nước brom mất màu."],
    "kmno4_redox": ["Lab Hóa 3D – Phản ứng oxi hóa khử với thuốc tím KMnO₄", "Quan sát ion MnO₄⁻ tím bị khử mất màu bởi Fe²⁺ và SO₃²⁻ trong môi trường axit."],
    "cuso4_anh": ["Lab Hóa 3D – Nhận biết nước bằng CuSO₄ khan", "So sánh CuSO₄ khan trắng trong cồn tuyệt đối và hóa xanh khi gặp nước."],
    "indicators": ["Lab Hóa 3D – Ba chất chỉ thị axit, bazơ và thang pH", "Thử quỳ tím, phenolphtalein, metyl da cam trong môi trường axit, kiềm và trung tính."],
    "oxide_acid": ["Lab Hóa 3D – Hòa tan oxit bazơ CuO, Fe₂O₃ bằng axit", "Quan sát dung dịch muối đồng xanh và muối sắt(III) vàng nâu khi đun với HCl."],
    "sodium_water": ["Lab Hóa 3D – Kim loại kiềm Natri tác dụng với nước", "Thả mẩu Na vào cốc nước có phenolphtalein: Na chạy tròn, sủi H₂, dung dịch hóa hồng."],
    "sugar_snake": ["Lab Hóa 3D – Tính háo nước của H₂SO₄ đặc ('Con rắn than')", "Rót H₂SO₄ đặc vào đường kính quan sát phản ứng than hóa sinh cột than xốp."],
    "thiosulfate": ["Lab Hóa 3D – Tốc độ phản ứng Na₂S₂O₃ + HCl theo nhiệt độ", "So sánh tốc độ tạo vẩn đục lưu huỳnh giữa ống nghiệm nguội và ống nghiệm đun nóng."],
    "javel": ["Lab Hóa 3D – Tính tẩy màu của nước Javel và cảnh báo khí Cl₂", "Thử tác dụng tẩy màu của Javel và cảnh báo không trộn Javel với axit."],
    "halogens": ["Lab Hóa 3D – Halogen mạnh đẩy halogen yếu (Cl₂, Br₂, I₂)", "So sánh tính oxi hóa giảm dần trong nhóm VIIA và nhận biết I₂ bằng hồ tinh bột."],
    "metal_trees": ["Lab Hóa 3D – 'Cây bạc' và đinh sắt mạ đồng", "Kim loại mạnh đẩy kim loại yếu ra khỏi dung dịch muối AgNO₃ và CuSO₄."],
    "limewater_co2": ["Lab Hóa 3D – Thổi CO₂ vào nước vôi trong", "Quan sát kết tủa CaCO₃ xuất hiện rồi tan dần khi sục dư CO₂."],
    "heat_dissolve": ["Lab Hóa 3D – Quá trình hòa tan tỏa nhiệt và thu nhiệt", "Đo sự thay đổi nhiệt độ khi hòa tan NaOH rắn (tỏa nhiệt) và NH₄Cl rắn (thu nhiệt)."],
    "cobalt": ["Lab Hóa 3D – Cân bằng phức Coban(II) đổi màu theo nhiệt", "Đun nóng và để nguội dung dịch CoCl₂ quan sát chuyển dịch màu hồng ⇄ xanh lam."],
    "iodine_subl": ["Lab Hóa 3D – Sự thăng hoa của tinh thể iot", "Đun nóng tinh thể I₂ quan sát hơi tím bốc lên và kết tinh lại khi gặp lạnh."],
    "titration": ["Lab Hóa 3D – Chuẩn độ axit – bazơ với phenolphtalein", "Nhỏ từ từ HCl vào bình NaOH có chất chỉ thị đến đúng điểm tương đương mất màu hồng."]
  };

  const CHEM_GROUP_META = {
    "combustion": ["Phòng Lab Hóa học 3D – Thí nghiệm Đốt cháy và Khí", "Thực hành các thí nghiệm 3D về oxi, sự cháy, điều chế và thử tính chất chất khí."],
    "solution": ["Phòng Lab Hóa học 3D – Thí nghiệm Dung dịch và Tốc độ", "Thực hành pha chế dung dịch, đo nhiệt độ, thang pH, chuẩn độ và tốc độ phản ứng."],
    "inorganic": ["Phòng Lab Hóa học 3D – Thí nghiệm Hóa vô cơ", "Thực hành phản ứng kim loại, oxit, axit, bazơ, muối, halogen và phức chất trong không gian 3D."],
    "organic": ["Phòng Lab Hóa học 3D – Thí nghiệm Hóa hữu cơ", "Thực hành nhận biết hiđrocacbon, ancol, phenol, glucozơ, tinh bột, este và protein trong không gian 3D."],
    "all": ["Phòng Lab Hóa học 3D – Thực hành 50 thí nghiệm trực quan", "Tự do pha chế 94 hóa chất hoặc chọn làm theo 50 bài thí nghiệm 3D bám sát chương trình."]
  };

  /* [môn, lớp, "đầu tên bài (chữ thường)" hoặc "mã chương topic", game]
     Game có nhiều đề (A/B/C, mỗi đề một nội dung): ghi "game:set=B" để mở đúng đề của bài đó.
     Duyệt từ trên xuống, dòng khớp đầu tiên thắng → luật theo TÊN BÀI đặt trước luật theo CHƯƠNG. */
  const RULES = [
    // ---------- VẬT LÝ 6 ----------
    ["physics", 6, "bài 1: đo chiều dài", "game_dodai"],
    ["physics", 6, "bài 2: đo khối lượng", "game_khoiluong"],
    ["physics", 6, "bài 4: thang nhiệt độ celsius", "game_nhietdo"],
    ["physics", 6, "bài 7: biến dạng của lò xo", "game_luc"],
    ["physics", 6, "bài 8: trọng lực", "game_trong_luong_nang_luong:set=A"],              // thang máy, khinh khí cầu, thả hàng
    ["physics", 6, "bài 10: lực ma sát và lực cản", "game_lucmasat"],
    ["physics", 6, "bài 11: năng lượng và sự truyền năng lượng", "game_trong_luong_nang_luong:set=C"], // đèn, pin mặt trời, điện cho bản
    ["physics", 6, "bài 12: bảo toàn năng lượng", "game_trong_luong_nang_luong:set=C"],
    // ---------- VẬT LÝ 7 ----------
    ["physics", 7, "bài 1: tốc độ chuyển động", "game_speed"],
    ["physics", 7, "bài 5: mô tả sóng âm", "game_amthanh"],
    ["physics", 7, "bài 9: sự phản xạ ánh sáng", "game_anhsang"],
    ["physics", 7, "bài 10: ảnh của vật qua gương phẳng", "game_guongphang"],
    ["physics", 7, "bài 11: nam châm", "game_namcham"],
    ["physics", 7, "bài 13: từ trường trái đất", "game_nam_cham_dien:set=A"],          // la bàn, lạc trong rừng
    ["physics", 7, "bài 14: nam châm điện", "game_nam_cham_dien:set=B"],               // cần cẩu, rơ-le
    // ---------- VẬT LÝ 8 ----------
    ["physics", 8, "bài 1: khối lượng riêng", "simulation_classic:khoi-luong-rieng"],
    ["physics", 8, "bài 3: tác dụng của chất lỏng lên vật đặt trong nó", "simulation:luc-day-archimedes"],
    ["physics", 8, "bài 4: áp suất trên một bề mặt", "game_chat_luu:set=C"],           // máy nén thủy lực p = F/S
    ["physics", 8, "bài 5: áp suất chất lỏng", "game_chat_luu:set=A"],                 // trạm cấp nước
    ["physics", 8, "bài 6: tác dụng làm quay của lực", "game_moment_luc_don_bay:set=A"],
    ["physics", 8, "bài 7: đòn bẩy và ứng dụng", "game_moment_luc_don_bay:set=B"],     // bập bênh, xà beng
    ["physics", 8, "bài 10: mạch điện đơn giản", "game_dien"],
    ["physics", 8, "bài 13: sự truyền nhiệt", "game_nhietnang"],
    // ---------- VẬT LÝ 9 ----------
    ["physics", 9, "bài 1: công và công suất", "game_congsuat"],
    ["physics", 9, "bài 2: động năng. thế năng. cơ năng", "game_co_nang_khuc_xa:set=A"],
    ["physics", 9, "bài 3: khúc xạ ánh sáng", "game_co_nang_khuc_xa:set=B"],
    ["physics", 9, "bài 4: phản xạ toàn phần", "game_co_nang_khuc_xa:set=C"],          // cáp quang
    ["physics", 9, "bài 5: tán sắc ánh sáng", "game_anhsangmau"],
    ["physics", 9, "bài 6: thấu kính hội tụ", "game_quanghoc"],
    ["physics", 9, "bài 8: điện trở. định luật ohm", "game_ohm"],
    ["physics", 9, "bài 9: đoạn mạch nối tiếp", "game_doanmachnoitiep"],
    ["physics", 9, "bài 10: đoạn mạch song song", "game_doanmachsongsong"],
    ["physics", 9, "bài 11: năng lượng điện và công suất điện", "game_congsuatdien"],
    ["physics", 9, "bài 12: cảm ứng điện từ", "game_dientu"],
    // ---------- VẬT LÝ 10 ----------
    ["physics", 10, "bài 4: độ dịch chuyển", "game_robot"],
    ["physics", 10, "bài 6: đồ thị độ dịch chuyển", "game_robot"],
    ["physics", 10, "bài 7: gia tốc", "game_giatoc"],
    ["physics", 10, "bài 10: chuyển động ném", "game_chuyen_dong_nem"],
    ["physics", 10, "bài 11: tổng hợp và phân tích lực", "force_real_life_game"],
    ["physics", 10, "bài 12: định luật 1 và định luật 2 newton", "game_newton"],
    ["physics", 10, "bài 17: công và công suất", "game_nang_luong:set=A"],              // xe điện, từng kWh
    ["physics", 10, "bài 18: động năng và thế năng", "game_nang_luong:set=B"],          // thế năng ↔ động năng
    ["physics", 10, "bài 19: cơ năng và định luật bảo toàn cơ năng", "game_nang_luong:set=B"],
    ["physics", 10, "bài 20: động lượng", "game_dong_luong:set=A"],                     // thử va chạm, xung lượng
    ["physics", 10, "bài 21: định luật bảo toàn động lượng", "game_dong_luong:set=C"],  // các loại va chạm
    ["physics", 10, "bài 24: moment lực", "game_chuyen_dong_tron_lo_xo:set=A"],
    ["physics", 10, "bài 27: khối lượng riêng và áp suất chất lỏng", "game_chat_luu:set=A"],
    ["physics", 10, "l10-ch06-chuyen-dong-tron", "game_chuyen_dong_tron_lo_xo:set=B"],
    ["physics", 10, "l10-ch07-bien-dang-ap-suat", "game_chuyen_dong_tron_lo_xo:set=C"], // biến dạng, Hooke
    // ---------- VẬT LÝ 11 ----------
    ["physics", 11, "bài 5: dao động tắt dần", "game_dao_dong:set=C"],                   // chống rung, cộng hưởng
    ["physics", 11, "l11-ch01-dao-dong", "game_dao_dong:set=B"],                         // con lắc, lò xo
    ["physics", 11, "bài 6: mô tả sóng", "game_song_co:set=A"],
    ["physics", 11, "bài 7: sóng ngang, sóng dọc", "game_song_co:set=C"],               // sóng địa chấn P/S
    ["physics", 11, "bài 8: sóng điện từ", "game_song_dien_tu_giao_thoa_tu_dien:set=C"],
    ["physics", 11, "bài 9: giao thoa sóng cơ", "game_song_dien_tu_giao_thoa_tu_dien:set=B"],
    ["physics", 11, "bài 10: giao thoa ánh sáng", "game_song_dien_tu_giao_thoa_tu_dien:set=A"], // khe Young
    ["physics", 11, "bài 11: sóng dừng", "game_song_dien_tu_giao_thoa_tu_dien:set=B"],
    ["physics", 11, "bài 13: khái niệm điện trường", "game_dien_truong"],
    ["physics", 11, "bài 14: điện trường đều", "game_dien_truong_deu:set=A"],
    ["physics", 11, "bài 16: điện thế và hiệu điện thế", "game_dien_the:set=A"],
    ["physics", 11, "bài 18: cường độ dòng điện", "game_dong_dien:set=A"],
    ["physics", 11, "bài 19: điện trở. định luật ohm", "game_dong_dien:set=A"],   // game Ohm lớp 11 (có R phụ thuộc nhiệt độ), không phải game_ohm lớp 9
    ["physics", 11, "bài 20: nguồn điện và suất điện động", "game_dong_dien:set=A"],
    ["physics", 11, "bài 21: định luật ohm cho toàn mạch", "game_dong_dien:set=A"],
    ["physics", 11, "bài 22: năng lượng và công suất điện", "game_dong_dien:set=B"],  // A = UIt
    // ---------- VẬT LÝ 12 ----------
    ["physics", 12, "bài 2: nội năng", "game_vat_ly_nhiet_khi_ly_tuong:set=B"],         // ΔU = A + Q
    ["physics", 12, "bài 3: nhiệt độ", "game_vat_ly_nhiet_khi_ly_tuong"],
    ["physics", 12, "l12-ch01-vat-li-nhiet", "game_vat_ly_nhiet_khi_ly_tuong:set=A"],   // chuyển thể, c, λ, L
    ["physics", 12, "l12-ch02-khi-li-tuong", "game_vat_ly_nhiet_khi_ly_tuong:set=C"],   // pV/T
    ["physics", 12, "bài 13: cảm ứng từ và lực từ", "game_tu_truong:set=A"],            // lực Ampère
    ["physics", 12, "bài 14: từ thông. hiện tượng cảm ứng điện từ", "game_cam_ung_dien_tu"],
    ["physics", 12, "bài 15: đại cương về dòng điện xoay chiều", "game_mach_xoay_chieu:set=A"],
    ["physics", 12, "bài 16: máy biến áp", "game_mach_rlc:set=C"],                      // anten, truyền tải thủy điện
    ["physics", 12, "bài 18: hệ thức einstein", "game_thuyet_tuong_doi"],
    ["physics", 12, "bài 19: phản ứng hạt nhân", "game_hat_nhan:set=A"],
    ["physics", 12, "bài 20: phản ứng phân hạch", "game_hat_nhan:set=B"],               // nhà máy, tokamak
    ["physics", 12, "bài 21: hiện tượng phóng xạ", "game_hat_nhan:set=C"],              // iốt, định tuổi
    ["physics", 12, "bài 22: độ phóng xạ", "game_hat_nhan:set=C"],
    // ---------- TOÁN ----------
    ["math", 1, "l1-cd07-do-dai", "game_do_luong:set=A"],
    ["math", 1, "bài 34: xem giờ đúng", "game_do_luong:set=B"],
    ["math", 1, "bài 35: các ngày trong tuần", "game_do_luong:set=C"],
    ["math", 1, "bài 36: thực hành xem lịch và giờ", "game_do_luong:set=C"],
    ["math", 10, "bài 15: hàm số", "store_management"],
    ["math", 10, "bài 16: hàm số bậc hai", "store_management"],
    ["math", 11, "l11-ch09-dao-ham", "function-challenge"],
    ["math", 12, "bài 1: tính đơn điệu và cực trị", "game_ung_dung_dao_ham:set=B"],
    ["math", 12, "bài 3: đường tiệm cận", "game_ung_dung_dao_ham:set=C"],
    ["math", 12, "bài 4: khảo sát sự biến thiên", "game_ung_dung_dao_ham:set=B"],
    ["math", 12, "l12-ch01-ung-dung-dao-ham", "game_gia_tri_lon_nhat_nho_nhat"],
    ["math", 12, "l12-ch02-vecto-khong-gian", "game_toa_do_oxyz:set=A"],
    ["math", 12, "bài 15: phương trình đường thẳng trong không gian", "game_toa_do_oxyz:set=C"],
    ["math", 12, "bài 16: công thức tính góc", "game_toa_do_oxyz:set=C"],
    ["math", 12, "l12-ch05-phuong-phap-toa-do-khong-gian", "game_toa_do_oxyz:set=B"], // mặt phẳng, mặt cầu
    ["math", 12, "l12-ch04-nguyen-ham-tich-phan", "game_nguyen_ham"],
    ["math", 12, "l12-ch06-xac-suat-co-dieu-kien", "game_on_tap_thpt:set=C"],           // phân loại thanh long bằng Bayes
    // ---------- HÓA HỌC 6 ----------
    ["chemistry", 6, "bài 2: tính chất của chất", "chem_lab:iodine_subl"],
    ["chemistry", 6, "bài 3: oxygen", "chem_lab:iron_o2"],
    ["chemistry", 6, "bài 4: không khí", "chem_lab:red_p_air"],
    ["chemistry", 6, "bài 10: dung dịch", "chem_lab:nacl_balance"],
    ["chemistry", 6, "l6-ch04-hon-hop-va-tach-chat", "chem_lab:golden_rain"],
    ["chemistry", 6, "l6-ch02-oxygen-va-khong-khi", "chem_lab:group=combustion"],
    ["chemistry", 6, "l6-ch01-cac-the-cua-chat", "chem_lab:group=solution"],
    ["chemistry", 6, "l6-ch03-vat-lieu-nhien-lieu-thuc-pham", "chem_lab:group=combustion"],
    // ---------- HÓA HỌC 7 ----------
    ["chemistry", 7, "bài 4: nguyên tố kim loại", "chem_lab:mg_burn"],
    ["chemistry", 7, "bài 7: sự tạo thành ion", "chem_lab:sulfate_halide"],
    ["chemistry", 7, "l7-ch01-nguyen-tu-bang-tuan-hoan", "chem_lab:group=inorganic"],
    ["chemistry", 7, "l7-ch02-phan-tu-don-chat-hop-chat", "chem_lab:group=inorganic"],
    ["chemistry", 7, "l7-ch03-lien-ket-hoa-tri-cthh", "chem_lab:group=inorganic"],
    // ---------- HÓA HỌC 8 ----------
    ["chemistry", 8, "bài 1: sử dụng một số hóa chất", "chem_lab:nacl_balance"],
    ["chemistry", 8, "bài 2: biến đổi vật lí", "chem_lab:cuso4_anh"],
    ["chemistry", 8, "bài 3: phản ứng hóa học và năng lượng", "chem_lab:heat_dissolve"],
    ["chemistry", 8, "bài 5: dung dịch và nồng độ", "chem_lab:nacl_balance"],
    ["chemistry", 8, "bài 8: tốc độ phản ứng", "chem_lab:thiosulfate"],
    ["chemistry", 8, "bài 9: acid", "chem_lab:h2_pop"],
    ["chemistry", 8, "bài 10: base và thang ph", "chem_lab:indicators"],
    ["chemistry", 8, "bài 11: oxide", "chem_lab:oxide_acid"],
    ["chemistry", 8, "bài 12: muối", "chem_lab:descaling"],
    ["chemistry", 8, "bài 13: phân bón hóa học", "chem_lab:ammonium"],
    ["chemistry", 8, "l8-ch01-phan-ung-hoa-hoc", "chem_lab:h2o2_mno2"],
    ["chemistry", 8, "l8-ch02-hop-chat-thong-dung", "chem_lab:group=inorganic"],
    // ---------- HÓA HỌC 9 ----------
    ["chemistry", 9, "bài 1: tính chất chung của kim loại", "chem_lab:iron_o2"],
    ["chemistry", 9, "bài 2: dãy hoạt động hóa học", "chem_lab:metal_acid"],
    ["chemistry", 9, "bài 3: tách kim loại", "chem_lab:thermite_exp"],
    ["chemistry", 9, "bài 4: sự khác nhau cơ bản giữa phi kim", "chem_lab:s_burn"],
    ["chemistry", 9, "bài 7: alkene", "chem_lab:acetylene"],
    ["chemistry", 9, "bài 9: ethylic alcohol", "chem_lab:breathalyzer"],
    ["chemistry", 9, "bài 10: acetic acid", "chem_lab:descaling"],
    ["chemistry", 9, "bài 11: lipid và chất béo", "chem_lab:ester_sapon"],
    ["chemistry", 9, "bài 12: glucose", "chem_lab:silver_mirror"],
    ["chemistry", 9, "bài 13: tinh bột", "chem_lab:starch_iodine"],
    ["chemistry", 9, "bài 14: protein", "chem_lab:biuret"],
    ["chemistry", 9, "hoa9_ch1", "chem_lab:group=inorganic"],
    ["chemistry", 9, "hoa9_ch2", "chem_lab:group=organic"],
    ["chemistry", 9, "hoa9_ch3", "chem_lab:group=organic"],
    ["chemistry", 9, "hoa9_ch4", "chem_lab:group=organic"],
    // ---------- HÓA HỌC 10 ----------
    ["chemistry", 10, "bài 11: số oxi hóa", "chem_lab:kmno4_redox"],
    ["chemistry", 10, "bài 12: lập phương trình hóa học của phản ứng oxi hóa", "chem_lab:kmno4_redox"],
    ["chemistry", 10, "bài 13: enthalpy", "chem_lab:heat_dissolve"],
    ["chemistry", 10, "bài 14: tính biến thiên enthalpy", "chem_lab:heat_dissolve"],
    ["chemistry", 10, "bài 15: phương trình tốc độ phản ứng", "chem_lab:thiosulfate"],
    ["chemistry", 10, "bài 16: các yếu tố ảnh hưởng đến tốc độ", "chem_lab:thiosulfate"],
    ["chemistry", 10, "bài 17: vị trí, cấu hình electron và tính chất vật lí của các đơn chất nhóm viia", "chem_lab:iodine_subl"],
    ["chemistry", 10, "bài 18: tính chất hóa học và điều chế các đơn chất nhóm viia", "chem_lab:halogens"],
    ["chemistry", 10, "bài 19: hydrogen halide", "chem_lab:sulfate_halide"],
    ["chemistry", 10, "bài 20: muối halide", "chem_lab:javel"],
    ["chemistry", 10, "bài 21: ôn tập và bài toán tổng hợp nhóm halogen", "chem_lab:halogens"],
    ["chemistry", 10, "hoa10_ch1", "chem_lab:group=inorganic"],
    ["chemistry", 10, "hoa10_ch2", "chem_lab:group=inorganic"],
    ["chemistry", 10, "hoa10_ch3", "chem_lab:group=inorganic"],
    ["chemistry", 10, "hoa10_ch4", "chem_lab:group=inorganic"],
    ["chemistry", 10, "hoa10_ch5", "chem_lab:group=solution"],
    ["chemistry", 10, "hoa10_ch6", "chem_lab:group=solution"],
    ["chemistry", 10, "hoa10_ch7", "chem_lab:group=inorganic"],
    // ---------- HÓA HỌC 11 ----------
    ["chemistry", 11, "bài 1: khái niệm về cân bằng hóa học", "chem_lab:chromate"],
    ["chemistry", 11, "bài 2: chuyển dịch cân bằng hóa học", "chem_lab:cobalt"],
    ["chemistry", 11, "bài 3: sự điện li, ph của dung dịch", "chem_lab:titration"],
    ["chemistry", 11, "bài 5: ammonia và muối ammonium", "chem_lab:ammonium"],
    ["chemistry", 11, "bài 6: một số hợp chất của nitrogen", "chem_lab:volcano_exp"],
    ["chemistry", 11, "bài 7: sulfur và sulfur dioxide", "chem_lab:s_burn"],
    ["chemistry", 11, "bài 8: sulfuric acid", "chem_lab:sugar_snake"],
    ["chemistry", 11, "bài 14: hydrocarbon không no", "chem_lab:acetylene"],
    ["chemistry", 11, "bài 17: alcohol", "chem_lab:polyol"],
    ["chemistry", 11, "bài 18: phenol", "chem_lab:phenol_aniline"],
    ["chemistry", 11, "bài 19: hợp chất carbonyl", "chem_lab:silver_mirror"],
    ["chemistry", 11, "bài 20: carboxylic acid", "chem_lab:descaling"],
    ["chemistry", 11, "hoa11_ch1", "chem_lab:group=solution"],
    ["chemistry", 11, "hoa11_ch2", "chem_lab:group=inorganic"],
    ["chemistry", 11, "hoa11_ch3", "chem_lab:group=organic"],
    ["chemistry", 11, "hoa11_ch4", "chem_lab:group=organic"],
    ["chemistry", 11, "hoa11_ch5", "chem_lab:group=organic"],
    ["chemistry", 11, "hoa11_ch6", "chem_lab:group=organic"],
    // ---------- HÓA HỌC 12 ----------
    ["chemistry", 12, "bài 1: ester", "chem_lab:ester_sapon"],
    ["chemistry", 12, "bài 2: lipid và chất béo", "chem_lab:ester_sapon"],
    ["chemistry", 12, "bài 3: xà phòng", "chem_lab:ester_sapon"],
    ["chemistry", 12, "bài 4: giới thiệu về carbohydrate", "chem_lab:glucose_fehling"],
    ["chemistry", 12, "bài 5: saccharose", "chem_lab:polyol"],
    ["chemistry", 12, "bài 6: tinh bột", "chem_lab:starch_iodine"],
    ["chemistry", 12, "bài 7: amine", "chem_lab:phenol_aniline"],
    ["chemistry", 12, "bài 8: amino acid", "chem_lab:biuret"],
    ["chemistry", 12, "bài 9: peptide, protein", "chem_lab:protein_coag"],
    ["chemistry", 12, "bài 12: thế điện cực", "chem_lab:metal_trees"],
    ["chemistry", 12, "bài 14: cấu tạo và tính chất vật lí, tính chất hóa học của kim loại", "chem_lab:metal_acid"],
    ["chemistry", 12, "bài 15: tách kim loại", "chem_lab:thermite_exp"],
    ["chemistry", 12, "bài 16: sự ăn mòn kim loại", "chem_lab:metal_trees"],
    ["chemistry", 12, "bài 17: nguyên tố nhóm ia", "chem_lab:sodium_water"],
    ["chemistry", 12, "bài 18: một số hợp chất quan trọng của kim loại kiềm", "chem_lab:amphoteric"],
    ["chemistry", 12, "bài 19: nguyên tố nhóm iia", "chem_lab:limewater_co2"],
    ["chemistry", 12, "bài 20: nước cứng", "chem_lab:water_soft"],
    ["chemistry", 12, "bài 21: đại cương về kim loại chuyển tiếp", "chem_lab:hydroxides"],
    ["chemistry", 12, "bài 22: sơ lược về phức chất", "chem_lab:fake_blood"],
    ["chemistry", 12, "bài 23: một số tính chất và ứng dụng của phức chất", "chem_lab:cu_nh3"],
    ["chemistry", 12, "hoa12_ch1", "chem_lab:group=organic"],
    ["chemistry", 12, "hoa12_ch2", "chem_lab:group=organic"],
    ["chemistry", 12, "hoa12_ch3", "chem_lab:group=organic"],
    ["chemistry", 12, "hoa12_ch4", "chem_lab:group=organic"],
    ["chemistry", 12, "hoa12_ch5", "chem_lab:group=inorganic"],
    ["chemistry", 12, "hoa12_ch6", "chem_lab:group=inorganic"],
    ["chemistry", 12, "hoa12_ch7", "chem_lab:group=inorganic"],
    ["chemistry", 12, "hoa12_ch8", "chem_lab:group=inorganic"]
  ];


  function chooseKey(s, g, topic, title) {
    const ti = String(title || "").trim().toLowerCase();
    const tp = String(topic || "").trim().toLowerCase();
    for (const [rSubj, rGrade, rKey, rGame] of RULES) {
      if (s === rSubj && g === rGrade && (ti.includes(rKey) || tp === rKey)) return rGame;
    }
    return null;
  }

  // game_type cũ còn sót trong CSDL của các game trên: bỏ qua, chỉ tin RULES
  const LEGACY_UNMAPPED_GAMES = new Set([
    "store_management", "store-management", "function-challenge", "function_challenge",
    "game_ung_dung_dao_ham", "game_toa_do_oxyz", "game_nguyen_ham", "game_on_tap_thpt",
    "game_do_luong", "game_trong_luong_nang_luong", "game_co_nang_khuc_xa",
    "game_chuyen_dong_tron_lo_xo", "game_song_dien_tu_giao_thoa_tu_dien",
    "game_vat_ly_nhiet_khi_ly_tuong", "game_mach_rlc", "game_quang_dien"
  ]);

  function resolve(lesson, subjFallback, gradeFallback) {
    if (!lesson) return null;
    const s = String(lesson.subject || subjFallback || "math").toLowerCase();
    const g = Number(lesson.grade || gradeFallback || 0);
    const GAME_ALIAS = { "function_challenge": "function-challenge", "store-management": "store_management" };

    let rawKey = chooseKey(s, g, lesson.topic, lesson.title);
    if (!rawKey && s === "chemistry") rawKey = "chem_lab:group=all";
    if (!rawKey && lesson.game_type) {
      const candidate = String(GAME_ALIAS[lesson.game_type] || lesson.game_type).trim().replace(/\.html$/i, "");
      if (candidate && !LEGACY_UNMAPPED_GAMES.has(candidate)) rawKey = candidate;
    }
    if (!rawKey) return null;

    if (String(rawKey).startsWith("chem_lab:")) {
      const target = String(rawKey).slice("chem_lab:".length);
      if (target.startsWith("group=")) {
        const grp = target.slice("group=".length) || "all";
        const gm = CHEM_GROUP_META[grp] || CHEM_GROUP_META.all;
        return {
          game_type: rawKey,
          game_title: gm[0],
          game_description: gm[1],
          url: `phong_labhoahoc.html?mode=lessons&group=${encodeURIComponent(grp)}&lesson_id=${encodeURIComponent(lesson.id || "")}`
        };
      }
      const cm = CHEM_LAB_META[target] || CHEM_GROUP_META.all;
      return {
        game_type: rawKey,
        game_title: cm[0],
        game_description: cm[1],
        url: `phong_labhoahoc.html?lesson=${encodeURIComponent(target)}&lesson_id=${encodeURIComponent(lesson.id || "")}`
      };
    }

    const [key, setParam] = String(rawKey).split(":set=");
    const meta = HDLG_GAME_META[key] || {
      file: key.startsWith("games/") ? key : `games/${key}.html`,
      title: lesson.game_title || `Trải nghiệm thực tế: ${lesson.title || key}`,
      desc: lesson.game_description || "Vận dụng kiến thức bài học vào giải quyết tình huống thực tiễn."
    };
    let url = meta.file;
    url += (url.includes("?") ? "&" : "?") + `lesson_id=${encodeURIComponent(lesson.id || "")}`;
    if (setParam !== undefined && setParam !== "") url += `&set=${encodeURIComponent(setParam)}`;
    return { game_type: rawKey, game_title: meta.title, game_description: meta.desc, url: url };
  }

  // Bài chưa có game → games/simulation.html, trang này sẽ hiện "sắp ra mắt"
  function gameURL(lesson, subjFallback, gradeFallback) {
    const info = resolve(lesson, subjFallback, gradeFallback);
    if (info) return info.url;
    const l = lesson || {};
    return `games/simulation.html?lesson_id=${encodeURIComponent(l.id || "")}` +
      `&topic=${encodeURIComponent(l.topic || "")}` +
      `&title=${encodeURIComponent(l.title || "")}` +
      `&subject=${encodeURIComponent(l.subject || subjFallback || "")}` +
      `&grade=${encodeURIComponent(l.grade || gradeFallback || "")}`;
  }

  window.HDLG_GAME_META = HDLG_GAME_META;
  window.HDLGResolveGame = resolve;
  window.HDLGGameURL = gameURL;
})();
