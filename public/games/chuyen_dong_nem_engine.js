/* =========================================================================
   CHÂN TRI — LÕI VẬT LÍ & CỐT TRUYỆN: CHUYỂN ĐỘNG NÉM (VẬT LÍ 10 · GDPT 2018)
   3 Bộ đề — 3 câu chuyện 3 chương liền mạch (nhân vật A, B, C có tính cách &
   mạch nhân–quả chặt chẽ), 9 cơ chế tương tác thực tiễn, mỗi đề 4 kết cục,
   lưu tiến trình thoát giữa chừng & xoay vòng đủ 3 đề.
   ========================================================================= */
(function (root) {
  "use strict";

  const G = 10; // m/s²
  const GAME_KEY = "chuyen-dong-nem";
  const DEFAULT_LESSON_ID = 1197;

  const fmtVN = (n, d) => Number(n).toFixed(d == null ? 1 : d).replace(".", ",");

  /* -----------------------------------------------------------------------
     1. 3 BỘ ĐỀ — MỖI ĐỀ LÀ MỘT CÂU CHUYỆN 3 CHƯƠNG LIỀN MẠCH CÓ NHÂN QUẢ
        - Đề A: "Đêm Lũ Cù Lao Tân Lộc" (Hứng thùng huyết thanh → Bay trực thăng thả tiếp tế → Vượt cầu sập cứu đê)
        - Đề B: "Ca Trực Đêm Ở Cảng Cái Cui" (Đậu xe cứu hỏa kẹt nòng → Vòm màn nước làm mát dưới dầm cao thế → Bù gió biển cứu bồn dung môi)
        - Đề C: "Sáng Chung Kết Robocon" (Giám định vết vỡ cảm biến → Đóng băng thời gian đón rổ → Cứu màn khai mạc dưới giàn đèn trần)
     ----------------------------------------------------------------------- */
  const GAME_SETS = [
    {
      code: "A",
      name: "Đêm Lũ Cù Lao Tân Lộc",
      icon: "🚁",
      theme: "rescue",
      bg: "/assets/games/chuyen_dong_nem/bg_rescue.webp",
      depthMap: "/assets/games/chuyen_dong_nem/bg_rescue_depth.webp",
      normalMap: "/assets/games/chuyen_dong_nem/bg_rescue_normal.webp",
      title: "🚁 Đêm Lũ Cù Lao Tân Lộc",
      subtitle: "Đội cứu hộ sông Hậu · 3 chương xuyên đêm giữ thuốc, thả tiếp tế và vượt cầu sập",
      introStory: "Mùa nước nổi năm nay dâng sớm hơn mọi năm, chia cắt hoàn toàn <b>cù lao Tân Lộc</b> giữa dòng sông Hậu. <b>Thanh Trúc</b> (học sinh lớp 10 quê ngay ở cù lao) xung phong đi cùng <b>Đội trưởng Minh Quân</b> trực chiến suốt đêm tại bến cứu hộ, sau khi nhận cuộc gọi bộ đàm khẩn của <b>Bác Bảy Đờn</b> từ trạm y tế ấp đang bị nước vây kín.",
      epilogue: "Năm giờ rưỡi sáng, ráng hồng vừa hửng lên trên mặt sông Hậu. Bao cát và máy bơm từ chuyến xe tải vượt rạch đã chặn đứng dòng nước rỉ qua chân đê, còn trong trạm y tế nổi, ca cấp cứu đêm qua nhờ thùng huyết thanh nguyên vẹn cũng đã ổn định. Qua bộ đàm, giọng Bác Bảy nghèn nghẹn: \"Cảm ơn chú Quân với con Trúc nhiều lắm — nhờ mấy đứa tính toán từng mét một mà cả ấp qua được đêm nay!\"",
      mentor:  { name: "Đội trưởng Minh Quân", role: "Chỉ huy cứu hộ sông Hậu", avatar: "rescue_mentor", chan: "📻 Kênh chỉ huy" },
      partner: { name: "Thanh Trúc", role: "Tình nguyện viên lớp 10", avatar: "rescue_student", chan: "🚐 Cabin xe / buồng lái" },
      ally:    { name: "Bác Bảy Đờn", role: "Trưởng ấp cù lao Tân Lộc", avatar: "rescue_ally", chan: "📡 Bộ đàm cù lao" },
      endings: {
        win:       { icon: "🏆", title: "Giữ trọn cù lao", desc: "Thùng huyết thanh đáp êm trên đệm hơi, kiện tiếp tế rơi gọn giữa mái trạm xá nổi và xe chở bao cát vượt qua nhịp cầu sập cứu vững con đê!", teaser: "Khi từng tọa độ rơi đều được tính chuẩn trước khi hành động…" },
        short:     { icon: "🌊", title: "Trôi theo dòng lũ", desc: "Tính thiếu tầm bay ngang hoặc đón lệch sớm khiến hàng cứu trợ hay xe tải hụt tầm, rơi xuống dòng nước xiết trước vạch an toàn.", teaser: "Chỉ lệch vài mét là lỡ hẹn giữa dòng nước lũ…" },
        obstacle:  { icon: "🪵", title: "Vướng chướng ngại trên sông", desc: "Cọc báo lũ, cột điện ngập nước hoặc trụ cầu bê tông gãy chắn ngay trên đường bay — cần kiểm tra lại độ cao quỹ đạo.", teaser: "Đừng quên vật cản nhô lên giữa lòng sông…" },
        overshoot: { icon: "💨", title: "Vượt quá điểm hẹn", desc: "Đậu xe quá sát giàn kho, gạt chốt thả trễ nhịp hoặc chọn đà quá mạnh khiến vật bay vọt qua hẳn khu vực đón an toàn.", teaser: "Vượt lố qua đích cũng làm hỏng chuyến cứu hộ…" }
      },
      stages: [
        {
          id: "A1",
          chapter: "CHƯƠNG 1 · 18h30 · BẾN PHÀ SÔNG HẬU",
          name: "Giữ trọn lô huyết thanh cuối cùng",
          icon: "🚐",
          mechanic: "catch_cart",
          mode: "horizontal",
          worldW: 54,
          worldH: 26,
          origin: { x: 4, y: 20 },
          windAx: 0,
          v0: 16,
          angle: 0,
          cartMinX: 12,
          cartMaxX: 48,
          cartDefaultX: 18,
          cartHalfW: 3.4,
          npcRole: "ally_dock",
          obstacles: [
            { kind: "pole", xMin: 21.4, xMax: 22.6, yMin: 0, yMax: 5.5, label: "Cọc báo lũ (5,5 m)" }
          ],
          variants: [
            { v0: 16, cartDefaultX: 18 },
            { v0: 19, cartDefaultX: 20 },
            { v0: 13, cartDefaultX: 40 }
          ],
          outcomeStories: {
            win: "Tiếng phanh xe đệm hơi rít nhẹ ngay vạch chuẩn. Vừa dứt 2 giây, thùng huyết thanh rơi \"bụp\" xuống đúng tâm nệm vàng, không vỡ một ống thuốc nào! Anh Quân bật bộ đàm gọi ra cù lao: \"Bác Bảy yên tâm, giữ được lô thuốc rồi!\"",
            short: "Ầm! Thùng huyết thanh lao xuống mép nước ngay trước mũi xe — chiếc xe đệm hơi đã đậu lùi quá xa về phía cuối cầu cảng, bỏ lỡ điểm rơi vài mét!",
            obstacle: "Rắc! Thùng thuốc quệt vào đầu cọc báo lũ ven bờ — may mà vỏ xốp chống sốc chưa vỡ hết, phải kiểm tra lại tọa độ đón ngay!",
            overshoot: "Vút qua trên đầu! Thùng huyết thanh bay vượt hẳn qua nóc xe đệm hơi rồi rơi phía sau — xe đã đậu quá sát chân giàn băng chuyền!"
          },
          hints: [
            "Thùng thuốc rời mép băng chuyền ở độ cao h₀ = 20 m (x₀ = 4 m) theo phương ngang nên thời gian rơi là t = √(2h₀ / g) và tầm bay ngang là L = v₀ · t.",
            "Tính thời gian rơi t = √(2·20 / 10) = 2,0 s. Nhân tốc độ v₀ trên cảm biến với 2,0 s rồi cộng x₀ = 4 m để ra đúng tọa độ x cần lái xe đệm hơi ra đón!"
          ]
        },
        {
          id: "A2",
          chapter: "CHƯƠNG 2 · 20h15 · GIỮA CÙ LAO TÂN LỘC",
          name: "Thả tiếp tế giữa tâm lũ",
          icon: "🚁",
          mechanic: "heli_drop",
          mode: "horizontal",
          worldW: 60,
          worldH: 26,
          origin: { x: 2, y: 20 },
          windAx: 0,
          v0: 18,
          angle: 0,
          npcRole: "ally_roof",
          presets: [
            { label: "Bay chậm · 12 m/s", v0: 12, icon: "🐢" },
            { label: "Bay tuần tra · 18 m/s", v0: 18, icon: "🚁" },
            { label: "Bay nhanh · 24 m/s", v0: 24, icon: "⚡" }
          ],
          target: { type: "ground_zone", xMin: 42.5, xMax: 49.5, xCenter: 46, y: 0, label: "Mái trạm y tế nổi" },
          obstacles: [
            { kind: "pole", xMin: 33.4, xMax: 34.6, yMin: 0, yMax: 5.5, label: "Cột điện ngập nước (5,5 m)" }
          ],
          variants: [
            { targetX: 46, poleX: 34, v0: 18 },
            { targetX: 50, poleX: 36, v0: 12 },
            { targetX: 48, poleX: 32, v0: 24 }
          ],
          outcomeStories: {
            win: "Kiện huyết thanh và lương thực trượt theo vòng cung tuyệt đẹp, hạ gọn ngay giữa chữ H trên mái trạm y tế nổi! Dưới ánh đèn pha trực thăng, Bác Bảy giơ hai tay lên trời vẫy gọi trong niềm vui vỡ òa.",
            short: "Mở chốt hơi sớm khi còn cách mái nhà một khoảng quá xa! Kiện hàng đáp xuống mặt nước ngập trước hiên trạm xá — trực thăng phải vòng lại lượt bay khác!",
            obstacle: "Kiện hàng va mạnh vào đầu cột điện ngập nước nhô lên trước trạm y tế! Cần đổi tốc độ bay hoặc căn lại đúng khoảng cách mở chốt.",
            overshoot: "Bấm thả muộn mất một nhịp! Theo quán tính ngang của trực thăng, kiện hàng bay vọt qua hẳn mái nhà nổi rồi rơi ra bãi nước sau lưng Bác Bảy!"
          },
          hints: [
            "Kiện hàng thả từ trực thăng đang bay ngang ở độ cao h₀ = 20 m vẫn giữ vận tốc ngang v₀ của máy bay: thời gian rơi t = √(2h₀/g) và tầm bay thêm L = v₀ · t.",
            "Vì t = √(2·20/10) = 2,0 s nên phải bấm THẢ trước khi tới tâm mái nhà đúng một khoảng Δx = 2 · v₀ (12 m/s → thả lúc Δx = 24 m; 18 m/s → 36 m; 24 m/s → 48 m)!"
          ]
        },
        {
          id: "A3",
          chapter: "CHƯƠNG 3 · 04h45 RẠNG SÁNG · RẠCH CÁI SƠN",
          name: "Chuyến xe vượt nhịp cầu sập cứu đê",
          icon: "🌉",
          mechanic: "ramp_jump",
          mode: "oblique",
          worldW: 54,
          worldH: 26,
          origin: { x: 8, y: 3.0 },
          windAx: 0,
          v0: 20,
          angle: 28,
          angleMin: 15,
          angleMax: 65,
          npcRole: "ally_bank",
          presets: [
            { label: "Số 2 · 16 m/s", v0: 16, icon: "🚚" },
            { label: "Số 3 · 20 m/s", v0: 20, icon: "⚡" },
            { label: "Số 4 · 24 m/s", v0: 24, icon: "🔥" }
          ],
          target: { type: "elevated_zone", xMin: 39.5, xMax: 47.5, xCenter: 43.5, y: 3.0, shelfXMin: 38.0, label: "Bờ đê tiếp đất" },
          obstacles: [
            { kind: "rock", xMin: 24.5, xMax: 27.5, yMin: 0, yMax: 9.0, label: "Trụ cầu gãy nhô cao (9,0 m)" }
          ],
          variants: [
            { targetX: 43.5, rockH: 9.0, solV: 20, solA: 56 },
            { targetX: 46.5, rockH: 8.5, solV: 20, solA: 45 },
            { targetX: 41.0, rockH: 9.2, solV: 20, solA: 59 }
          ],
          outcomeStories: {
            win: "Động cơ gầm vang giữa màn sương rạng sáng! Chiếc xe tải chở bao cát lao khỏi cầu dốc, vồng qua hẳn đỉnh trụ cầu gãy rồi tiếp đất vững vàng trên mố đê bờ bên kia giữa tiếng reo hò của bà con cù lao!",
            short: "Đà chạy chưa đủ hoặc góc cầu dốc dựng quá đứng khiến tầm bay ngang thu hẹp — chiếc xe không vươn tới được mép bờ bên kia!",
            obstacle: "Sém chút nữa thì gầm xe va thẳng vào khối trụ cầu bê tông gãy giữa dòng! Phải nâng góc mặt dốc cao hơn để đỉnh quỹ đạo vượt an toàn qua trụ cầu.",
            overshoot: "Đà xe quá mạnh khiến xe tải bay vọt qua cả bãi đệm cát an toàn bên kia bờ — cần giảm số ga hoặc nâng góc cầu để gom tầm tiếp đất lại!"
          },
          hints: [
            "Hai mố cầu cùng độ cao (y₀ = y_đích = 3 m) nên tầm bay xa là L = v₀² · sin(2α) / g, còn độ cao đỉnh H_max = 3 + (v₀ · sin α)² / (2g) phải cao hơn trụ cầu gãy.",
            "Chọn Số 3 (v₀ = 20 m/s) cho tầm cực đại 40 m, rồi kéo nâng tấm cầu dốc lên khoảng 45°–59° sao cho xe vừa vượt trụ cầu gãy giữa rạch vừa đáp đúng bãi đệm!"
          ]
        }
      ]
    },
    {
      code: "B",
      name: "Ca Trực Đêm Ở Cảng Cái Cui",
      icon: "🚒",
      theme: "fire",
      bg: "/assets/games/chuyen_dong_nem/bg_fire.webp",
      depthMap: "/assets/games/chuyen_dong_nem/bg_fire_depth.webp",
      normalMap: "/assets/games/chuyen_dong_nem/bg_fire_normal.webp",
      title: "🚒 Ca Trực Đêm Ở Cảng Cái Cui",
      subtitle: "Đội thủy lực & PCCC cảng · 3 chương khống chế lửa kho hàng, giải nhiệt ống khí & chặn cháy bồn dung môi",
      introStory: "Ca trực đêm đầu tiên của <b>Gia Huy</b> (thực tập sinh kỹ thuật lớp 10) tại bến cảng container Cái Cui bỗng hóa thành đêm trắng khẩn cấp. Chuông báo cháy rú vang từ kho lạnh Bến 2 — <b>Kỹ sư Hoàng Nam</b> lập tức kéo Huy ra tuyến đầu cùng <b>Chú Tư Hải</b> điều phối hiện trường, giữa lúc xe thang tiếp viện còn kẹt ngoài cổng cảng và giông gió biển đang kéo về.",
      epilogue: "Gần nửa đêm, cơn mưa rào từ cửa biển trút xuống hòa cùng làn hơi nước trắng xóa bốc lên từ bồn dung môi đã tắt ngúm lửa. Toàn bộ kho lạnh, đường ống khí và bến cảng container đều bình an vô sự. Chú Tư Hải bước tới đưa hai chai nước suối, cười khà khà: \"Đêm trực đầu tiên mà bình tĩnh như lính cựu vậy đó Huy — đúng là dân biết tính quỹ đạo nước có khác!\"",
      mentor:  { name: "Kỹ sư Hoàng Nam", role: "Trưởng ca thủy lực & PCCC", avatar: "fire_mentor", chan: "📻 Chỉ huy PCCC" },
      partner: { name: "Gia Huy", role: "Thực tập sinh lớp 10", avatar: "fire_student", chan: "🚒 Buồng lái xe PCCC" },
      ally:    { name: "Chú Tư Hải", role: "Đội trưởng điều độ cảng", avatar: "fire_ally", chan: "📡 Bộ đàm Bến 2" },
      endings: {
        win:       { icon: "💧", title: "Cứu trọn bến cảng", desc: "Tia nước vượt mái hiên dập tắt lửa tầng 3, vòm màn nước luồn gọn dưới dầm cao thế làm mát đường ống và vòi rồng bù gió cứu thành công bồn dung môi!", teaser: "Khi phương trình parabol dẫn lối cho từng dòng nước…" },
        short:     { icon: "🔥", title: "Tia nước hụt tầm", desc: "Đậu xe quá xa công trình hoặc chọn áp lực bơm yếu khiến dòng nước rơi xuống mặt sân trước khi chạm tới vùng cháy/bể giải nhiệt.", teaser: "Nước chưa vươn tới nơi đang cần nhất…" },
        obstacle:  { icon: "🧱", title: "Vướng mái hiên / trạm điện / tường chắn", desc: "Dòng nước đập thẳng vào mái hiên bê tông, chạm trạm biến áp, quẹt lên dầm điện cầu trục cao thế hoặc va vào tường ngăn cháy!", teaser: "Cẩn thận vật cản thấp lẫn dầm điện phía trên đầu…" },
        overshoot: { icon: "🌊", title: "Phun vọt qua mục tiêu", desc: "Đậu xe quá sát công trình hoặc cấp bơm quá mạnh khiến cột nước bay vọt qua sau ban công cháy hay tràn hẳn ra ngoài bể thu.", teaser: "Phun quá mạnh hay đậu quá sát đều trượt đích…" }
      },
      stages: [
        {
          id: "B1",
          chapter: "CHƯƠNG 1 · 22h10 · KHO LẠNH BẾN 2",
          name: "Khớp vòi kẹt cứng trước đám cháy tầng 3",
          icon: "🚒",
          mechanic: "park_truck",
          mode: "oblique",
          worldW: 48,
          worldH: 24,
          origin: { x: 14, y: 3.0 },
          windAx: 0,
          v0: 20,
          angle: 53,
          truckMinX: 2,
          truckMaxX: 22,
          truckDefaultX: 16,
          npcRole: "ally_dock",
          target: { type: "wall_window", xMin: 36.0, xMax: 41.0, xCenter: 38.0, yMin: 8.5, yMax: 13.0, yCenter: 10.75, label: "Ban công cháy tầng 3" },
          obstacles: [
            { kind: "awning", xMin: 27.5, xMax: 30.5, yMin: 0, yMax: 6.0, label: "Mái hiên nhà kho (6,0 m)" }
          ],
          variants: [
            { wallX: 36.0, awningX: 29.0, truckDefaultX: 16 },
            { wallX: 38.5, awningX: 31.5, truckDefaultX: 18 },
            { wallX: 34.0, awningX: 27.0, truckDefaultX: 15 }
          ],
          outcomeStories: {
            win: "Vừa gạt phanh tay đúng vạch và mở van, cột nước vẽ vòng cung trắng xóa vượt qua mái hiên đánh thẳng tâm ban công tầng 3! Ngọn lửa xì khói tắt lịm ngay trước khi kịp bén vào kho lạnh!",
            short: "Xe đậu quá xa mặt kho hàng — chùm nước rơi tụt xuống tầng trệt phía dưới, chưa chạm được lên ban công tầng 3 đang cháy ngùn ngụt!",
            obstacle: "Xoảng! Cột nước đập thẳng vào mái hiên bê tông cao 6 m làm bọt nước văng tung tóe — phải lùi hoặc tiến xe để chỉnh lại khoảng cách tiếp cận!",
            overshoot: "Xe đậu sát tòa nhà quá khiến tia nước vọt thẳng qua nóc ban công tầng 3 lên tận mái kho!"
          },
          hints: [
            "Đầu vòi phun cố định ở h₀ = 3 m với v₀ = 20 m/s, α = 53° (v₀ₓ = v₀·cos 53°, v₀ᵧ = v₀·sin 53°). Giải phương trình độ cao y(t) = 3 + v₀ᵧ·t − 5t² = 11 m để tìm thời gian bay t.",
            "Ta có v₀ₓ ≈ 12 m/s, v₀ᵧ ≈ 16 m/s ⇒ ở nhánh đi xuống t ≈ 2,58 s ⇒ quãng ngang Δx = v₀ₓ·t ≈ 31 m! Lấy tọa độ mặt tường trừ đi ~30–31 m sẽ ra đúng điểm đậu xe cứu hỏa!"
          ]
        },
        {
          id: "B2",
          chapter: "CHƯƠNG 2 · 22h45 · BỂ ĐIỀU ÁP TRUNG TÂM",
          name: "Vòm màn nước giải nhiệt dưới dầm cao thế",
          icon: "💦",
          mechanic: "fountain_arch",
          mode: "oblique",
          worldW: 44,
          worldH: 22,
          origin: { x: 4, y: 1.5 },
          windAx: 0,
          v0: 19,
          angle: 40,
          apexMin: 4,
          apexMax: 18,
          npcRole: "ally_valve",
          presets: [
            { label: "Bơm cấp 1 · 16 m/s", v0: 16, icon: "💧" },
            { label: "Bơm cấp 2 · 19 m/s", v0: 19, icon: "🌊" },
            { label: "Bơm cấp 3 · 22 m/s", v0: 22, icon: "⚡" }
          ],
          target: { type: "ground_zone", xMin: 32.5, xMax: 39.5, xCenter: 36, y: 1.0, label: "Bể thu nhiệt đường ống" },
          obstacles: [
            { kind: "wall", xMin: 18.5, xMax: 21.5, yMin: 0, yMax: 7.5, label: "Trạm biến áp (7,5 m)" }
          ],
          ceilingY: 14.5,
          apexGate: { x: 20.0, y: 11.2, r: 2.2 },
          variants: [
            { targetX: 36, gateY: 11.2, ceilY: 14.5, solV: 19, solA: 56 },
            { targetX: 34, gateY: 11.8, ceilY: 15.0, solV: 19, solA: 58 },
            { targetX: 38, gateY: 10.6, ceilY: 14.0, solV: 19, solA: 52 }
          ],
          outcomeStories: {
            win: "Vòm màn nước mát lạnh uốn lượn an toàn vượt qua khối trạm biến áp, luồn êm phía dưới dầm điện cao thế rồi đổ trọn vào bể thu nhiệt! Đồng hồ nhiệt đường ống lập tức hạ từ đỏ rực về mức xanh an toàn!",
            short: "Áp lực bơm hơi yếu hoặc vòm dựng quá cao làm dòng nước đổ hụt ngay trước thành bể thu nhiệt!",
            obstacle: "Nguy hiểm! Tia nước đập vào vách trạm biến áp 7,5 m hoặc bắn ngược lên dầm điện cầu trục cao thế phía trên — hệ thống rơ-le tự động ngắt bơm để bảo vệ cảng!",
            overshoot: "Áp lực bơm quá lớn khiến dòng nước bay vọt hẳn qua bể thu nhiệt, đổ tràn ra mặt đường cảng!"
          },
          hints: [
            "Độ cao đỉnh vòm nước tuân theo H_max = h₀ + (v₀ · sin α)² / (2g) và tầm xa phụ thuộc vào sin(2α). Cần giữ H_max lớn hơn trạm biến áp 7,5 m nhưng thấp hơn dầm điện cầu trục phía trên!",
            "Chọn Bơm cấp 2 (19 m/s) rồi kéo vòng đỉnh vòm nước lên khoảng 10,5 – 12,5 m (góc phun 48°–58°) để vừa vượt trạm biến áp, tránh dầm điện, vừa đổ gọn vào tâm bể thu nhiệt!"
          ]
        },
        {
          id: "B3",
          chapter: "CHƯƠNG 3 · 23h20 · KHU BỒN DUNG MÔI",
          name: "Bù gió biển ngược vượt tường ngăn cháy",
          icon: "🌬️",
          mechanic: "park_truck",
          mode: "oblique",
          worldW: 54,
          worldH: 26,
          origin: { x: 16, y: 3.0 },
          windAx: -1.5,
          v0: 22,
          angle: 60,
          truckMinX: 2,
          truckMaxX: 22,
          truckDefaultX: 16,
          npcRole: "ally_dock",
          target: { type: "ground_zone", xMin: 35.5, xMax: 42.5, xCenter: 39.0, y: 2.5, label: "Bồn dung môi sau tường" },
          obstacles: [
            { kind: "wall", xMin: 23.0, xMax: 26.0, yMin: 0, yMax: 13.5, label: "Tường bê tông ngăn cháy (13,5 m)" }
          ],
          variants: [
            { targetX: 39.0, wallX: 24.5, windAx: -1.5, truckDefaultX: 16 },
            { targetX: 42.0, wallX: 26.5, windAx: -1.5, truckDefaultX: 18 },
            { targetX: 37.0, wallX: 23.0, windAx: -1.8, truckDefaultX: 15 }
          ],
          outcomeStories: {
            win: "Giữa từng cơn gió biển thổi rát mặt, vòm nước từ vị trí đậu đã bù gió vút qua đỉnh tường bê tông 13,5 m rồi trút thẳng xuống khoang bồn dung môi! Hơi nước trắng xóa bốc cao, đám cháy lớn nhất cảng Cái Cui bị khống chế hoàn toàn!",
            short: "Gió biển thổi ngược quá rát kéo tụt chùm nước rơi xuống trước miệng bồn — cần lái xe cứu hỏa tiến gần bức tường thêm nữa!",
            obstacle: "Đậu xe lệch khoảng cách khiến dòng nước bị gió bẻ gập, đập thẳng vào mặt tường bê tông ngăn cháy 13,5 m!",
            overshoot: "Xe đậu quá sát tường nên dù có gió ngược, chùm nước vẫn bay vọt ra phía sau bồn dung môi — lùi xe lại một chút!"
          },
          hints: [
            "Do gió biển thổi ngược tạo gia tốc ngang aₓ < 0, phương trình ngang trở thành Δx = v₀ₓ·t + ½·aₓ·t² trong khi thời gian bay t vẫn tìm từ phương trình đứng y(t) = 3 + v₀ᵧ·t − 5t² = 2,5 m.",
            "Với v₀ = 22 m/s, α = 60°: v₀ₓ = 11 m/s, v₀ᵧ ≈ 19,1 m/s ⇒ t ≈ 3,84 s. Không gió đi 42,2 m, nhưng gió ngược kéo tụt ~11–13 m ⇒ tầm phun thực chỉ còn ~29–31 m! Đậu xe cách tâm bồn đúng khoảng đó."
          ]
        }
      ]
    },
    {
      code: "C",
      name: "Sáng Chung Kết Robocon",
      icon: "🤖",
      theme: "arena",
      bg: "/assets/games/chuyen_dong_nem/bg_arena.webp",
      depthMap: "/assets/games/chuyen_dong_nem/bg_arena_depth.webp",
      normalMap: "/assets/games/chuyen_dong_nem/bg_arena_normal.webp",
      title: "🤖 Sáng Chung Kết Robocon Nhà Thi Đấu",
      subtitle: "Đội kỹ thuật CLB Khoa học · 3 chương giải mã sự cố trước giờ khai mạc toàn thành phố",
      introStory: "Chỉ còn chưa đầy hai tiếng nữa là khai mạc giải <b>Robocon Bóng Rổ học sinh</b> tại Nhà thi đấu Đa năng, cả đội chủ nhà bỗng gặp liên tiếp ba sự cố hú vía! <b>Khánh Vy</b> (đội trưởng CLB Khoa học lớp 10) cùng <b>Thầy Đức Thịnh</b> và cậu bạn lập trình robot <b>Minh Khôi</b> phải chạy đua với đồng hồ: truy tìm nguyên nhân hộp cảm biến rơi vỡ, hiệu chuẩn rổ tự hành và giải cứu tiết mục khai mạc trước khi khán giả tràn vào sân.",
      epilogue: "Đúng 09h00, tiếng còi khai mạc vang rền khắp nhà thi đấu. Trong ánh đèn sân khấu rực rỡ, quả bóng từ tay robot chủ nhà vẽ một vòng cung hoàn mỹ sát dưới giàn đèn trần rồi rơi \"soạt\" vào giữa lưới trụ rổ tự hành — cả khán đài vỡ òa vỗ tay! Minh Khôi nhảy cẫng lên đập tay với Vy, còn thầy Thịnh mỉm cười: \"Thấy chưa, nắm chắc hai phương trình quỹ đạo thì sự cố phút chót cỡ nào cũng hóa thành màn trình diễn đỉnh cao!\"",
      mentor:  { name: "Thầy Đức Thịnh", role: "Trưởng ban kỹ thuật Robocon", avatar: "arena_mentor", chan: "🎙️ Bàn kỹ thuật sân" },
      partner: { name: "Khánh Vy", role: "Đội trưởng CLB Khoa học 10", avatar: "arena_student", chan: "💻 Trạm mô phỏng" },
      ally:    { name: "Minh Khôi", role: "Lập trình viên robot đội nhà", avatar: "arena_ally", chan: "🏀 Khu vực thi đấu" },
      endings: {
        win:       { icon: "🏆", title: "Khai mạc bùng nổ", desc: "Tìm đúng mô-tơ lỗi từ vết vỡ trên sàn, rổ tự hành đón bóng ngọt lịm và giàn đèn sân khấu được căn cao an toàn tuyệt đối!", teaser: "Khi công thức giải mã đúng mọi dấu vết trên sân…" },
        short:     { icon: "📉", title: "Tính hụt tầm rơi", desc: "Chọn hồ sơ tốc độ thấp hơn thực tế hoặc đặt rổ tự hành quá xa cuối sân khiến bóng rơi hụt trước vành rổ.", teaser: "Kiểm tra lại quãng ngang x = x₀ + v₀ₓ · t…" },
        obstacle:  { icon: "💡", title: "Va rào chắn / giàn đèn trần", desc: "Quả bóng va vào rào chắn kỹ thuật hoặc đập thẳng vào giàn đèn LED treo trần vì chưa nâng vượt đỉnh H_max!", teaser: "Đừng quên so đỉnh quỹ đạo H_max với giàn đèn trần…" },
        overshoot: { icon: "💥", title: "Lệch quá tầm rơi", desc: "Hồ sơ tốc độ lớn hơn dấu vết thực tế hoặc đặt rổ tự hành quá gần bệ phóng khiến quả bóng vọt qua trên đầu rổ!", teaser: "Vật bay vượt quá điểm cần đón…" }
      },
      stages: [
        {
          id: "C1",
          chapter: "CHƯƠNG 1 · 07h15 SÁNG · SÀN NHÀ THI ĐẤU",
          name: "Truy tìm lỗi thanh ray từ vết vỡ cảm biến",
          icon: "🔍",
          mechanic: "forensic_suspect",
          mode: "horizontal",
          worldW: 22,
          worldH: 10,
          origin: { x: 2, y: 5.0 },
          windAx: 0,
          v0: 12,
          angle: 0,
          npcRole: "ally_floor",
          presets: [
            { label: "Hồ sơ #1 · 8 m/s", v0: 8, icon: "📁" },
            { label: "Hồ sơ #2 · 10 m/s", v0: 10, icon: "📁" },
            { label: "Hồ sơ #3 · 12 m/s", v0: 12, icon: "📁" },
            { label: "Hồ sơ #4 · 15 m/s", v0: 15, icon: "📁" }
          ],
          target: { type: "ground_zone", xMin: 13.1, xMax: 14.9, xCenter: 14.0, y: 0, label: "Vết vỡ cảm biến (14 m)" },
          obstacles: [],
          variants: [
            { markX: 14.0, solV: 12 },
            { markX: 12.0, solV: 10 },
            { markX: 17.0, solV: 15 }
          ],
          outcomeStories: {
            win: "Bản tái dựng rơi trùng khít 100% tâm vết vỡ trên sàn gỗ! Minh Khôi thở phào rút đúng bo mạch mô-tơ vọt tốc ra thay mới — bảng chấm điểm tự động sáng xanh trở lại kịp giờ kiểm tra sân!",
            short: "Trong bản tái dựng, hộp cảm biến rơi gần chân cột ray hơn hẳn vết vỡ thực tế trên sàn — hồ sơ tốc độ này chậm hơn lúc xảy ra sự cố!",
            obstacle: "Quỹ đạo tái dựng lệch khỏi dấu vết hiện trường — hãy kiểm tra lại tọa độ vết vỡ bằng thước đo Laser trên mặt sàn.",
            overshoot: "Hộp cảm biến trong bản tái dựng bay vọt xa vượt qua khỏi vòng đánh dấu vết vỡ — tốc độ trong hồ sơ này lớn hơn tốc độ thật!"
          },
          hints: [
            "Hộp cảm biến tuột ngang khỏi thanh ray cao h₀ = 5,0 m (x₀ = 2 m): thời gian rơi là t = √(2h₀ / g) và vận tốc ngang khi rơi suy ngược từ v₀ = Δx / t.",
            "Tính t = √(2·5 / 10) = 1,0 s. Lấy tọa độ vết vỡ trên sàn trừ đi x₀ = 2 m rồi chia cho 1,0 s sẽ tìm ra đúng vận tốc v₀ của hồ sơ gây sự cố!"
          ]
        },
        {
          id: "C2",
          chapter: "CHƯƠNG 2 · 08h00 · BUỒNG HIỆU CHUẨN ROBOT",
          name: "Đóng băng thời gian đặt rổ đón bóng",
          icon: "⏱️",
          mechanic: "freeze_hoop",
          mode: "oblique",
          worldW: 20,
          worldH: 9.5,
          origin: { x: 1.5, y: 2.0 },
          windAx: 0,
          v0: 11.3137,
          angle: 45,
          hoopY: 3.05,
          hoopMinX: 6.0,
          hoopMaxX: 17.5,
          hoopDefaultX: 8.5,
          hoopHalfW: 0.95,
          npcRole: "ally_console",
          obstacles: [
            { kind: "barrier", xMin: 6.2, xMax: 6.8, yMin: 0, yMax: 3.8, label: "Rào kỹ thuật (3,8 m)" }
          ],
          variants: [
            { vx: 8.0, vy: 8.0, hoopDefaultX: 8.5 },
            { vx: 7.0, vy: 9.0, hoopDefaultX: 15.5 },
            { vx: 9.0, vy: 8.0, hoopDefaultX: 9.0 }
          ],
          outcomeStories: {
            win: "Vừa thả trôi thời gian, quả bóng rổ vẽ đường cong mượt mà rồi rơi thẳng \"soạt\" qua tâm vành rổ tự hành không chạm bảng! Minh Khôi hét to: \"Lưu tọa độ này vào bộ nhớ robot ngay Vy ơi!\"",
            short: "Trụ rổ tự hành đặt hơi xa về cuối sân nên quả bóng rơi tụt xuống phía trước vành rổ mất một đoạn!",
            obstacle: "Quả bóng va vào thanh rào kỹ thuật giữa sân — kiểm tra lại phương trình đường bay nhé!",
            overshoot: "Đặt rổ gần bệ phóng quá rồi! Quả bóng bay vọt qua hẳn phía trên đầu trụ rổ rồi nảy ra cuối sân!"
          },
          hints: [
            "Quả bóng rời tay ở (x₀ = 1,5 m; h₀ = 2,0 m) với hai thành phần vận tốc (v₀ₓ, v₀ᵧ). Bóng lọt rổ ở nhánh rơi xuống khi y(t) = 2,0 + v₀ᵧ·t − 5t² = 3,05 m.",
            "Giải phương trình bậc hai 5t² − v₀ᵧ·t + 1,05 = 0 lấy nghiệm t lớn hơn, rồi tính hoành độ x = 1,5 + v₀ₓ · t để kéo Trụ Rổ Tự Hành ra đúng điểm đón!"
          ]
        },
        {
          id: "C3",
          chapter: "CHƯƠNG 3 · 08h45 · 15 PHÚT TRƯỚC LỄ KHAI MẠC",
          name: "Giải cứu màn khai mạc dưới giàn đèn trần",
          icon: "💡",
          mechanic: "arena_coord",
          mode: "oblique",
          worldW: 22,
          worldH: 11.5,
          origin: { x: 1.5, y: 2.0 },
          windAx: 0,
          v0: 13.0,
          angle: 45,
          hoopY: 3.05,
          hoopMinX: 9.0,
          hoopMaxX: 20.0,
          hoopDefaultX: 11.5,
          hoopHalfW: 1.0,
          ceilingY: 5.0,
          ceilingMin: 4.8,
          ceilingMax: 9.2,
          ceilingSafeMax: 8.6,
          npcRole: "ally_console",
          obstacles: [
            { kind: "barrier", xMin: 8.8, xMax: 9.5, yMin: 0, yMax: 4.5, label: "Khung chắn tập luyện (4,5 m)" }
          ],
          variants: [
            { v0: 13.0, angle: 45, hoopDefaultX: 11.5, ceilDefault: 5.0 },
            { v0: 12.6, angle: 50, hoopDefaultX: 18.5, ceilDefault: 5.2 },
            { v0: 13.4, angle: 42, hoopDefaultX: 12.0, ceilDefault: 4.9 }
          ],
          outcomeStories: {
            win: "Quả bóng vút sát dưới giàn đèn LED rực sáng mà không chạm một bóng đèn nào, rồi cắm gọn vào tâm rổ tự hành! Cả tổ ánh sáng lẫn đội Robocon đồng loạt vỗ tay — sân đấu sẵn sàng 100% cho giờ G!",
            short: "Trụ rổ tự hành đặt quá xa cuối sân nên quả bóng rơi hụt ngay phía trước vành rổ!",
            obstacle: "Choang! Bóng đập thẳng vào giàn đèn LED treo trần (hoặc kéo đèn vượt quá dầm thép mái vòm 8,6 m)! Phải tính H_max rồi căn lại độ cao giàn đèn trước khi chạy thử!",
            overshoot: "Đặt rổ gần bệ phóng quá khiến quả bóng bay vọt qua trên đầu bảng rổ rồi bật xuống sàn gỗ!"
          },
          hints: [
            "Cần giải hai bước: (1) Tính đỉnh bay H_max = 2,0 + (v₀ · sin α)² / (2g) để nâng giàn đèn cao hơn H_max nhưng dưới dầm mái 8,6 m; (2) Giải y(t) = 3,05 m tìm điểm đón rổ.",
            "Tính H_max rồi kéo giàn đèn lên cao hơn H_max ít nhất 0,5 m (giữ ≤ 8,5 m). Tiếp theo tính nghiệm t lớn của 2 + v₀sinα·t − 5t² = 3,05 rồi kéo rổ tới x = 1,5 + v₀cosα·t!"
          ]
        }
      ]
    }
  ];

  /* -----------------------------------------------------------------------
     2. SINH KỊCH BẢN HỘI THOẠI ĐỘNG THEO SỐ LIỆU THỰC TẾ CỦA TỪNG LƯỢT CHƠI
        Mỗi dòng có: { who: "A"|"B"|"C", cam: "origin"|"hazard"|"obstacle"|"player"|"wide", mood, text }
     ----------------------------------------------------------------------- */
  function buildStageDialogues(set, st) {
    if (!st) return [];
    const id = st.id;
    if (id === "A1") {
      return [
        { who: "C", cam: "origin", mood: "urgent", text: "Alo chú Quân! Cù lao Tân Lộc bị nước cô lập hoàn toàn rồi! Trạm y tế xã vừa có ca cấp cứu nặng, ngoài bến còn thùng huyết thanh cuối cùng không chú?" },
        { who: "B", cam: "origin", mood: "urgent", text: "Anh Quân ơi chết rồi! Nước sông dâng mạnh làm sạt gờ khóa băng chuyền trên giàn kho cao 20 m — thùng huyết thanh đang trượt ngang sắp lao khỏi mép giàn!" },
        { who: "A", cam: "obstacle", mood: "calm", text: "Bình tĩnh Trúc! Không kịp leo thang lên giữ đâu. Mắt cảm biến đầu băng chuyền vừa báo thùng thuốc sẽ rời mép ở x₀ = 4 m với tốc độ ngang v₀ = " + st.v0 + " m/s." },
        { who: "B", cam: "player", mood: "think", text: "Dưới chân giàn còn chiếc xe đệm hơi cứu hộ! Nếu em lái xe ra đúng chỗ thùng thuốc rơi xuống thì tấm nệm sẽ đỡ trọn không vỡ một lọ nào!" },
        { who: "A", cam: "wide", mood: "calm", text: "Đúng ý anh! Từ độ cao h₀ = 20 m (g = 10 m/s²), tính thời gian rơi t = √(2h₀/g) rồi nhân v₀ = " + st.v0 + " m/s để biết tầm bay ngang L. Lái xe ra đúng tọa độ x₀ + L rồi mở băng chuyền ngay!" }
      ];
    }
    if (id === "A2") {
      return [
        { who: "B", cam: "origin", mood: "happy", text: "May quá, lô huyết thanh nguyên vẹn 100%! Nhưng bến phà dưới kia sóng lớn quá, xuồng máy không qua sông nổi anh Quân ơi!" },
        { who: "A", cam: "hazard", mood: "calm", text: "Mình đã cất cánh bằng trực thăng cứu hộ rồi. Phía dưới là cù lao Tân Lộc — Bác Bảy đang quơ đèn bão ngay trên mái trạm y tế nổi ở vị trí x = " + st.target.xCenter + " m kìa!" },
        { who: "C", cam: "hazard", mood: "urgent", text: "Tôi thấy đèn pha máy bay rồi hai đứa ơi! Sân trạm xá ngập sâu hơn hai thước không hạ cánh được đâu, hai đứa thả hàng thẳng xuống chữ H trên mái giùm bác!" },
        { who: "A", cam: "obstacle", mood: "think", text: "Nhớ cẩn thận cột điện ngập nước cao 5,5 m trước mái nhà nhé Trúc! Khi đang bay đều ở độ cao h₀ = 20 m mà mở chốt, kiện hàng giữ nguyên tốc độ ngang v₀ của máy bay nên sẽ bay thêm L = v₀ · t." },
        { who: "B", cam: "wide", mood: "calm", text: "Em rõ rồi! Em sẽ chọn tốc độ bay ổn định, nhìn đồng hồ khoảng cách Δx tới mái nhà nổi — hễ vừa khớp đúng tầm xa L là em bấm thả hàng liền!" }
      ];
    }
    if (id === "A3") {
      const rockH = st.obstacles[0] ? fmtVN(st.obstacles[0].yMax, 1) : "9,0";
      return [
        { who: "C", cam: "hazard", mood: "urgent", text: "Chú Quân, Trúc ơi! Nhờ thùng thuốc tối qua mà người bệnh qua cơn nguy kịch rồi… nhưng rạng sáng nay đoạn đê cuối ấp bỗng rỉ nước mạnh lắm, sắp vỡ tới nơi!" },
        { who: "B", cam: "obstacle", mood: "urgent", text: "Xe tải chở bao cát với máy bơm đã tới bờ rạch Cái Sơn rồi bác Bảy ơi — nhưng cây cầu sắt vừa bị lũ cuốn sập nhịp giữa, chừa nguyên khối trụ bê tông gãy cao " + rockH + " m chắn giữa dòng!" },
        { who: "A", cam: "origin", mood: "calm", text: "Đội công binh vừa kê xong bàn dốc kích thủy lực ở mố cầu bờ này (cao 3 m), đối diện đúng bãi đất bên kia bờ ở x = " + fmtVN(st.target.xCenter, 1) + " m cũng cao 3 m." },
        { who: "B", cam: "player", mood: "think", text: "Tức là mình có thể lấy đà cho xe tải phóng qua khoảng hở như bài toán ném xiên! Nhưng nếu góc dốc thấp quá xe sẽ chạm trụ cầu " + rockH + " m, còn mạnh ga quá lại vọt qua bãi đáp!" },
        { who: "A", cam: "wide", mood: "calm", text: "Chuẩn luôn! Em chọn số ga lấy tốc độ v₀ hợp lí rồi kéo nâng góc bàn dốc α sao cho đỉnh quỹ đạo vượt trụ cầu gãy " + rockH + " m và tầm xa L = v₀²·sin(2α)/g rơi gọn vào bãi đệm bờ bên kia!" }
      ];
    }
    if (id === "B1") {
      const wallX = fmtVN(st.target.xMin, 1);
      return [
        { who: "C", cam: "hazard", mood: "urgent", text: "Nam ơi! Khẩn cấp ở kho lạnh Bến 2! Tủ biến áp chập điện làm bùng lửa ở ban công tầng 3 (cao 8,5–13 m, mặt tường tại x = " + wallX + " m), xe thang số 1 lại đang kẹt ngoài cổng cảng!" },
        { who: "B", cam: "player", mood: "urgent", text: "Anh Nam ơi căng rồi! Em vừa kiểm tra xe cứu hỏa số 2 tại chỗ — khớp nâng thủy lực của vòi rồng bị kẹt chốt an toàn cứng ngắc ở góc α = 53° và áp lực v₀ = 20 m/s, không xoay nòng được!" },
        { who: "A", cam: "obstacle", mood: "calm", text: "Đừng cuống Huy! Khớp nòng kẹt nhưng bốn bánh xe vẫn lăn tốt. Dưới ban công lại có mái hiên nhà kho cao 6 m chìa ra chặn đường phun thấp." },
        { who: "B", cam: "player", mood: "think", text: "A! Nếu vòi phun cố định góc 53°, v₀ = 20 m/s (từ độ cao h₀ = 3 m) thì đường cong tia nước có hình dạng hoàn toàn xác định — chỉ cần em LÁI CẢ CHIẾC XE tiến hoặc lùi trên đường cảng để dịch chuyển điểm rơi!" },
        { who: "A", cam: "wide", mood: "calm", text: "Rất nhạy bén! Tính ngay khoảng ngang Δx từ đầu vòi tới chỗ tia nước cắt ban công tầng 3 (~11 m) ở nhánh rơi xuống, rồi lùi/tiến xe đậu cách mặt tường x = " + wallX + " m đúng Δx và mở van phun!" }
      ];
    }
    if (id === "B2") {
      const ceilY = fmtVN(st.ceilingY, 1);
      return [
        { who: "C", cam: "hazard", mood: "urgent", text: "Hoan hô hai anh em, đám cháy tầng 3 tắt rồi! Nhưng khoan thở phào — nhiệt bức xạ vẫn đang nung đỏ tuyến ống khí bên kia bể thu nhiệt (x = " + st.target.xCenter + " m), áp suất tăng nhanh lắm!" },
        { who: "A", cam: "origin", mood: "calm", text: "Ở mặt đất ngay cạnh mình có họng phun giải nhiệt khẩn cấp (x₀ = 4 m, h₀ = 1,5 m) với 3 cấp bơm. Ta phải phun một vòm màn nước đổ trọn vào bể thu nhiệt kia để hạ nhiệt đường ống!" },
        { who: "B", cam: "obstacle", mood: "urgent", text: "Khoan đã anh Nam! Giữa sân chắn nguyên khối trạm biến áp cao 7,5 m, mà ngay phía trên đầu ở độ cao " + ceilY + " m lại là dầm điện cầu trục đang mang điện cao thế!" },
        { who: "C", cam: "obstacle", mood: "urgent", text: "Chính xác đó Huy! Tia nước mà tạt vô trạm biến áp hay bắn chạm dầm điện cao thế " + ceilY + " m là chập điện nổ toàn cảng luôn!" },
        { who: "A", cam: "wide", mood: "calm", text: "Nên bài toán này phải khóa chặt độ cao đỉnh H_max = h₀ + (v₀·sinα)²/(2g)! Em chọn cấp bơm phù hợp rồi kéo trực tiếp vòng đỉnh vòm nước luồn giữa 7,5 m và " + ceilY + " m sao cho dòng nước rơi gọn vào bể x = " + st.target.xCenter + " m!" }
      ];
    }
    if (id === "B3") {
      const windAbs = fmtVN(Math.abs(st.windAx), 1);
      return [
        { who: "C", cam: "hazard", mood: "urgent", text: "Chết rồi Nam, Huy ơi! Giông gió biển vừa ập vô mạnh quá, thổi bay tàn lửa sang bốc cháy khoang hở bồn dung môi ở x = " + fmtVN(st.target.xCenter, 1) + " m sau bức tường bê tông ngăn cháy!" },
        { who: "B", cam: "obstacle", mood: "urgent", text: "Bức tường chắn lửa cao tới 13,5 m chắn kín tầm nhìn luôn! Mà gió biển thổi ngược rát mặt, máy đo khí tượng báo lực gió hãm ngang aₓ = −" + windAbs + " m/s²!" },
        { who: "A", cam: "player", mood: "calm", text: "Anh đã khóa sẵn vòi rồng xe áp lực cao ở góc cầu vồng α = 60° và v₀ = 22 m/s (từ h₀ = 3 m) để tia nước vọt hẳn qua đỉnh tường 13,5 m." },
        { who: "B", cam: "wide", mood: "think", text: "Nhưng gió ngược aₓ = −" + windAbs + " m/s² sẽ kéo tụt dòng nước lại một đoạn ½·|aₓ|·t² so với khi đứng gió! Nếu đậu xa như lúc nãy thì nước sẽ rơi hụt trước bồn dung môi!" },
        { who: "A", cam: "wide", mood: "calm", text: "Tính chuẩn lắm Huy! Tìm thời gian bay t xuống miệng bồn (y = 2,5 m), trừ đi quãng gió kéo ngược để ra tầm phun thực tế, rồi lái xe tiến lên đúng tọa độ đậu quyết định!" }
      ];
    }
    if (id === "C1") {
      const markX = fmtVN(st.target.xCenter, 1);
      return [
        { who: "C", cam: "hazard", mood: "urgent", text: "Chị Vy, thầy Thịnh ơi tiêu rồi! Chưa đầy hai tiếng nữa là khai mạc chung kết Robocon mà hộp cảm biến chấm điểm tự động trên thanh ray giàn đèn cao 5,0 m vừa rơi vỡ tan ngay trên sàn gỗ!" },
        { who: "B", cam: "origin", mood: "think", text: "Bình tĩnh Khôi! Mình xem hiện trường đã: hộp cảm biến trượt ngang khỏi thanh ray tại vị trí cột x₀ = 2,0 m, độ cao h₀ = 5,0 m, rồi chạm sàn để lại vết vỡ rõ nét ngay tại x = " + markX + " m." },
        { who: "C", cam: "hazard", mood: "urgent", text: "Camera hành trình bị ngược sáng trắng xóa đúng lúc rơi, trong hộp đen chỉ lưu 4 hồ sơ tốc độ chạy ngang của 4 mô-tơ ray (8, 10, 12 và 15 m/s). Không biết mô-tơ nào bị vọt tốc để thay bo mạch kịp giờ thi!" },
        { who: "A", cam: "wide", mood: "calm", text: "Không cần camera đâu hai đứa — chính vết vỡ trên sàn tại x = " + markX + " m là nhân chứng vật lí chính xác nhất! Đây là chuyển động ném ngang từ h₀ = 5,0 m (g = 10 m/s²)." },
        { who: "B", cam: "wide", mood: "calm", text: "Đúng rồi thầy! Em tính thời gian rơi t = √(2h₀/g), rồi chia quãng ngang Δx = " + markX + " − 2,0 cho t là suy ngược ra ngay tốc độ thật v₀ để chọn đúng hồ sơ và cho tái dựng hiện trường!" }
      ];
    }
    if (id === "C2") {
      return [
        { who: "C", cam: "origin", mood: "happy", text: "Đổi đúng bo mạch mô-tơ rồi, hệ thống chấm điểm chạy ngon ơ! Nhưng tới lượt robot bắn bóng của tụi mình gặp sự cố mới: trục bánh xe robot bị kẹt cứng tại vạch x₀ = 1,5 m!" },
        { who: "B", cam: "player", mood: "think", text: "Khoan lo Khôi! Theo luật đồng đội năm nay, robot phóng có thể đứng cố định, còn Trụ Rổ Tự Hành được quyền chạy dọc đường ray đón bóng rơi xuống ở độ cao vành rổ 3,05 m!" },
        { who: "A", cam: "origin", mood: "calm", text: "Thầy vừa kích hoạt chế độ mô phỏng đóng băng ngay khoảnh khắc bóng rời tay phóng (x₀ = 1,5 m, h₀ = 2,0 m). Cảm biến đo chính xác hai thành phần vận tốc đầu: v₀ₓ = " + fmtVN(st.vxFixed, 1) + " m/s và v₀ᵧ = " + fmtVN(st.vyFixed, 1) + " m/s." },
        { who: "C", cam: "obstacle", mood: "urgent", text: "Phía trước còn rào kỹ thuật cao 3,8 m nữa! Mình chỉ cần biết đúng hoành độ x mà quả bóng rơi cắt ngang độ cao vành rổ 3,05 m để nạp tọa độ cho Trụ Rổ Tự Hành." },
        { who: "B", cam: "wide", mood: "calm", text: "Để mình giải phương trình y(t) = 2,0 + " + fmtVN(st.vyFixed, 1) + "·t − 5t² = 3,05 lấy nghiệm ở nhánh đi xuống, nhân với v₀ₓ = " + fmtVN(st.vxFixed, 1) + " m/s rồi kéo Rổ Tự Hành ra đón cú swish!" }
      ];
    }
    // C3
    return [
      { who: "C", cam: "obstacle", mood: "urgent", text: "Mười lăm phút nữa là mở cổng đón khán giả vào lễ khai mạc rồi! Đội ánh sáng vừa hạ giàn đèn LED trần xuống thấp ngang mức " + fmtVN(st.ceilingY, 1) + " m để quay phóng sự — chắn ngay đường bay cú ném mở màn!" },
      { who: "B", cam: "origin", mood: "urgent", text: "Máy phóng tiết mục khai mạc đã khóa sẵn thông số chuẩn v₀ = " + fmtVN(st.v0, 1) + " m/s, góc α = " + st.angle + "° (từ x₀ = 1,5 m, h₀ = 2,0 m)! Nếu không nâng đèn kịp, bóng sẽ đập thẳng vỡ cả dàn đèn LED!" },
      { who: "A", cam: "obstacle", mood: "calm", text: "Chú ý giới hạn trên nhé hai đứa: phía trên giàn đèn là dầm thép mái vòm ở độ cao " + fmtVN(st.ceilingSafeMax, 1) + " m — kéo vượt quá mức đó sẽ kẹt ròng rọc ngay!" },
      { who: "C", cam: "player", mood: "think", text: "Vậy mình phải làm hai việc song song: tính đỉnh quỹ đạo H_max để kéo nâng giàn đèn vào khoảng an toàn (cao hơn H_max, thấp hơn " + fmtVN(st.ceilingSafeMax, 1) + " m), rồi đẩy Trụ Rổ Tự Hành ra đúng điểm bóng rơi xuống 3,05 m!" },
      { who: "B", cam: "wide", mood: "happy", text: "Nhất trí! Khôi giữ nút chạy thử, mình tính H_max và tọa độ rổ ngay bây giờ để cú ném khai mạc nhà thi đấu bùng nổ trọn vẹn!" }
    ];
  }

  /* Câu phản ứng bộ đàm ngắn xuất hiện trực tiếp trong cảnh 3D khi thao tác / chạy thử */
  function getLiveCallout(set, st, eventKind, extra) {
    if (eventKind === "launch") {
      const map = {
        A1: { who: "B", text: "Thùng huyết thanh rời mép giàn rồi! Giữ vững tay lái xe đệm hơi!" },
        A2: { who: "B", text: "Đã gạt chốt thả hàng! Kiện tiếp tế đang rơi về phía mái trạm xá!" },
        A3: { who: "A", text: "Giữ chặt tay lái Trúc ơi — xe tải đang lao lên cầu dốc!" },
        B1: { who: "B", text: "Đã chốt phanh tay! Mở van áp lực tối đa — phun nước!" },
        B2: { who: "B", text: "Mở van bơm giải nhiệt! Quan sát đỉnh vòm nước qua khe cao thế!" },
        B3: { who: "A", text: "Gió giật mạnh lắm Huy ơi — giữ áp suất vòi rồng vượt tường!" },
        C1: { who: "B", text: "Bắt đầu chạy mô phỏng tái dựng quỹ đạo theo hồ sơ đã chọn!" },
        C2: { who: "C", text: "Thả trôi thời gian! Xem quả bóng có rơi gọn vào vành rổ không!" },
        C3: { who: "C", text: "Phóng bóng khai mạc! Chú ý khoảng hở dưới giàn đèn trần!" }
      };
      return map[st.id] || { who: "A", text: "Bắt đầu chạy kiểm chứng!" };
    }
    if (eventKind === "apex") {
      const h = extra && extra.apexY != null ? fmtVN(extra.apexY, 2) : "";
      return { who: "A", text: `Đạt đỉnh quỹ đạo H_max = ${h} m (lúc này vᵧ = 0)!` };
    }
    if (eventKind === "win") {
      const map = {
        A1: { who: "C", text: "Hoan hô! Giữ được thùng huyết thanh rồi hai đứa ơi!" },
        A2: { who: "C", text: "Trúng phóc tâm chữ H rồi! Bà con cù lao cảm ơn đội cứu hộ!" },
        A3: { who: "C", text: "Xe qua bờ an toàn rồi! Cứu kịp con đê trước đỉnh triều!" },
        B1: { who: "C", text: "Chuẩn từng mét! Lửa ban công tầng 3 tắt lịm rồi!" },
        B2: { who: "C", text: "Tuyệt vời! Vòm nước luồn êm dưới dầm điện, ống khí hạ nhiệt ngay!" },
        B3: { who: "C", text: "Bồn dung môi an toàn rồi! Ca trực đêm xuất sắc quá hai anh em!" },
        C1: { who: "C", text: "Khớp từng centimet với vết vỡ! Tìm ra đúng mô-tơ lỗi rồi!" },
        C2: { who: "C", text: "SWISH! Rổ tự hành đón bóng ngọt lịm không chạm vành!" },
        C3: { who: "A", text: "Xuất sắc! Vượt êm dưới giàn đèn, lọt gọn tâm rổ — sẵn sàng khai mạc!" }
      };
      return map[st.id] || { who: "B", text: "Chính xác tuyệt đối!" };
    }
    if (eventKind === "obstacle") {
      return { who: "C", text: "Coi chừng! Chạm chướng ngại vật giữa đường rồi — tính lại độ cao quỹ đạo nhé!" };
    }
    return { who: "A", text: "Lệch điểm rơi một chút — xem bảng phân tích công thức rồi chỉnh lại ngay!" };
  }

  /* Dựng cấu hình chặng ứng với lượt hiện tại (đổi số liệu tự nhiên khi thử lại sau thất bại) */
  function buildStageVariant(baseStage, variantIdx, parentSet) {
    const st = JSON.parse(JSON.stringify(baseStage));
    const vars = st.variants;
    const vi = vars && vars.length ? (((variantIdx || 0) % vars.length) + vars.length) % vars.length : 0;
    st.variantIdx = vi;
    const v = vars && vars.length ? vars[vi] : null;
    if (v) {
      if (st.id === "A1") {
        st.v0 = v.v0;
        st.cartDefaultX = v.cartDefaultX;
        const tFall = Math.sqrt((2 * st.origin.y) / G);
        const xLand = st.origin.x + st.v0 * tFall;
        st.target = { type: "cart_catch", xMin: st.cartDefaultX - st.cartHalfW, xMax: st.cartDefaultX + st.cartHalfW, xCenter: st.cartDefaultX, y: 1.6, label: "Xe đệm hơi cứu hộ" };
        st.solution = { cartX: Number(xLand.toFixed(2)), v0: st.v0, angle: 0 };
      } else if (st.id === "A2") {
        st.v0 = v.v0;
        st.target.xCenter = v.targetX;
        st.target.xMin = v.targetX - 3.5;
        st.target.xMax = v.targetX + 3.5;
        st.obstacles[0].xMin = v.poleX - 0.6;
        st.obstacles[0].xMax = v.poleX + 0.6;
        const tFall = Math.sqrt((2 * st.origin.y) / G);
        st.solution = { v0: v.v0, angle: 0, dropX: Number((v.targetX - v.v0 * tFall).toFixed(2)) };
      } else if (st.id === "A3") {
        st.target.xCenter = v.targetX;
        st.target.xMin = v.targetX - 4.0;
        st.target.xMax = v.targetX + 4.0;
        st.target.shelfXMin = v.targetX - 5.2;
        st.obstacles[0].yMax = v.rockH;
        st.obstacles[0].label = `Trụ cầu gãy (${fmtVN(v.rockH, 1)} m)`;
        st.solution = { v0: v.solV, angle: v.solA };
      } else if (st.id === "B1") {
        st.target.xMin = v.wallX;
        st.target.xMax = v.wallX + 5.0;
        st.target.xCenter = v.wallX + 2.0;
        st.obstacles[0].xMin = v.awningX - 1.5;
        st.obstacles[0].xMax = v.awningX + 1.5;
        st.truckDefaultX = v.truckDefaultX;
        st.origin.x = v.truckDefaultX;
        st.solution = { truckX: Number((v.wallX - 30.8).toFixed(1)), v0: st.v0, angle: st.angle };
      } else if (st.id === "B2") {
        st.target.xCenter = v.targetX;
        st.target.xMin = v.targetX - 3.5;
        st.target.xMax = v.targetX + 3.5;
        st.apexGate.y = v.gateY;
        st.ceilingY = v.ceilY;
        st.solution = { v0: v.solV, angle: v.solA };
      } else if (st.id === "B3") {
        st.target.xCenter = v.targetX;
        st.target.xMin = v.targetX - 3.5;
        st.target.xMax = v.targetX + 3.5;
        st.obstacles[0].xMin = v.wallX - 1.5;
        st.obstacles[0].xMax = v.wallX + 1.5;
        st.windAx = v.windAx;
        st.truckDefaultX = v.truckDefaultX;
        st.origin.x = v.truckDefaultX;
        const rad = (st.angle * Math.PI) / 180;
        const vx0 = st.v0 * Math.cos(rad), vy0 = st.v0 * Math.sin(rad);
        const tLand = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * (st.origin.y - st.target.y))) / G;
        const range = vx0 * tLand + 0.5 * st.windAx * tLand * tLand;
        st.solution = { truckX: Number((v.targetX - range).toFixed(1)), v0: st.v0, angle: st.angle };
      } else if (st.id === "C1") {
        st.target.xCenter = v.markX;
        st.target.xMin = v.markX - 0.9;
        st.target.xMax = v.markX + 0.9;
        st.target.label = `Vết vỡ cảm biến (${v.markX} m)`;
        st.v0 = st.presets[0].v0;
        st.solution = { v0: v.solV, angle: 0 };
      } else if (st.id === "C2") {
        st.v0 = Number(Math.hypot(v.vx, v.vy).toFixed(4));
        st.angle = Number(((Math.atan2(v.vy, v.vx) * 180) / Math.PI).toFixed(2));
        st.vxFixed = v.vx;
        st.vyFixed = v.vy;
        st.hoopDefaultX = v.hoopDefaultX;
        const disc = v.vy * v.vy - 2 * G * (st.hoopY - st.origin.y);
        const tRim = (v.vy + Math.sqrt(Math.max(0, disc))) / G;
        const xRim = st.origin.x + v.vx * tRim;
        st.target = { type: "hoop", xMin: st.hoopDefaultX - st.hoopHalfW, xMax: st.hoopDefaultX + st.hoopHalfW, xCenter: st.hoopDefaultX, y: st.hoopY, label: "Trụ rổ tự hành" };
        st.solution = { hoopX: Number(xRim.toFixed(2)), v0: st.v0, angle: st.angle };
      } else if (st.id === "C3") {
        st.v0 = v.v0;
        st.angle = v.angle;
        st.hoopDefaultX = v.hoopDefaultX;
        st.ceilingY = v.ceilDefault;
        const rad = (st.angle * Math.PI) / 180;
        const vx = st.v0 * Math.cos(rad), vy = st.v0 * Math.sin(rad);
        const hMax = st.origin.y + (vy * vy) / (2 * G);
        const disc = vy * vy - 2 * G * (st.hoopY - st.origin.y);
        const tRim = (vy + Math.sqrt(Math.max(0, disc))) / G;
        const xRim = st.origin.x + vx * tRim;
        st.target = { type: "hoop", xMin: st.hoopDefaultX - st.hoopHalfW, xMax: st.hoopDefaultX + st.hoopHalfW, xCenter: st.hoopDefaultX, y: st.hoopY, label: "Trụ rổ tự hành" };
        st.solution = { hoopX: Number(xRim.toFixed(2)), ceilingY: Number(Math.min(st.ceilingSafeMax - 0.3, hMax + 1.0).toFixed(1)), v0: st.v0, angle: st.angle };
      }
    }
    st.dialogues = buildStageDialogues(parentSet || null, st);
    return st;
  }

  /* -----------------------------------------------------------------------
     3. BỘ MÔ PHỎNG VẬT LÍ CHÍNH XÁC CHO CẢ 9 CHẶNG
     ----------------------------------------------------------------------- */
  function simulateStage(stage, ctrl) {
    const c = ctrl || {};
    const st = JSON.parse(JSON.stringify(stage));
    let v0 = typeof c.v0 === "number" ? c.v0 : st.v0;
    let angleDeg = typeof c.angle === "number" ? c.angle : st.angle;
    let x0 = typeof c.launchX === "number" ? c.launchX : st.origin.x;

    if (st.mechanic === "catch_cart" && typeof c.cartX === "number") {
      st.target.xCenter = c.cartX;
      st.target.xMin = c.cartX - st.cartHalfW;
      st.target.xMax = c.cartX + st.cartHalfW;
    } else if (st.mechanic === "park_truck" && typeof c.truckX === "number") {
      x0 = c.truckX;
    } else if ((st.mechanic === "freeze_hoop" || st.mechanic === "arena_coord") && typeof c.hoopX === "number") {
      st.target.xCenter = c.hoopX;
      st.target.xMin = c.hoopX - st.hoopHalfW;
      st.target.xMax = c.hoopX + st.hoopHalfW;
    }
    if (st.mechanic === "arena_coord" && typeof c.ceilingY === "number") {
      st.ceilingY = c.ceilingY;
    }

    const rad = (angleDeg * Math.PI) / 180;
    const vx0 = v0 * Math.cos(rad);
    const vy0 = v0 * Math.sin(rad);
    const ax = st.windAx || 0;
    const y0 = st.origin.y;

    const dt = 0.004;
    const maxT = 10.0;
    const points = [];
    const strobes = [];
    let nextStrobe = 0.25;
    let apex = { x: x0, y: y0, t: 0, vx: vx0, vy: vy0 };
    let prevX = x0, prevY = y0;
    let passedApexGate = false;
    let outcome = "short";
    let hitInfo = { x: x0, y: y0, t: 0, vx: vx0, vy: vy0, speed: v0, obstacleLabel: "", ceilingHit: false, errX: 0, errY: 0 };

    const tgt = st.target;
    const shelfY = tgt.type === "elevated_zone" ? tgt.y : 0;
    const shelfXMin = tgt.type === "elevated_zone" ? (tgt.shelfXMin != null ? tgt.shelfXMin : tgt.xMin - 1.5) : Infinity;

    points.push({ t: 0, x: x0, y: y0, vx: vx0, vy: vy0 });

    if (st.mechanic === "arena_coord" && st.ceilingSafeMax != null && st.ceilingY > st.ceilingSafeMax) {
      return {
        outcome: "obstacle", x0, y0, v0, angleDeg, vx0, vy0, apex, passedApexGate: false,
        hit: { x: x0 + 5, y: st.ceilingY, t: 0.1, vx: vx0, vy: vy0, speed: v0, obstacleLabel: `Dầm thép mái vòm (${st.ceilingSafeMax} m)`, ceilingHit: true, errX: 0, errY: 0 },
        points: [{ t: 0, x: x0, y: y0, vx: vx0, vy: vy0 }, { t: 0.1, x: x0 + 1, y: y0 + 1, vx: vx0, vy: vy0 }],
        strobes: []
      };
    }

    let step = 0;
    for (let t = dt; t <= maxT; t += dt) {
      step++;
      const x = x0 + vx0 * t + 0.5 * ax * t * t;
      const y = y0 + vy0 * t - 0.5 * G * t * t;
      const vx = vx0 + ax * t;
      const vy = vy0 - G * t;

      if (y > apex.y) apex = { x, y, t, vx, vy };
      if (st.apexGate && Math.hypot(x - st.apexGate.x, y - st.apexGate.y) <= st.apexGate.r) passedApexGate = true;
      if (step % 3 === 0) points.push({ t, x, y, vx, vy });
      if (t >= nextStrobe) { strobes.push({ t, x, y, vx, vy }); nextStrobe += 0.25; }

      if (st.ceilingY != null && y >= st.ceilingY) {
        outcome = "obstacle";
        const ceilName = st.id === "B2" ? "Dầm điện cầu trục" : "Giàn đèn trần";
        hitInfo = { x, y: st.ceilingY, t, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: `${ceilName} (${fmtVN(st.ceilingY, 1)} m)`, ceilingHit: true, errX: x - tgt.xCenter, errY: 0 };
        points.push({ t, x, y: st.ceilingY, vx, vy });
        break;
      }

      let hitObs = null;
      for (let i = 0; i < (st.obstacles || []).length; i++) {
        const ob = st.obstacles[i];
        if (x >= ob.xMin && x <= ob.xMax && y >= ob.yMin && y <= ob.yMax) { hitObs = ob; break; }
      }
      if (hitObs) {
        outcome = "obstacle";
        hitInfo = { x, y, t, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: hitObs.label, ceilingHit: false, errX: x - tgt.xCenter, errY: y - hitObs.yMax };
        points.push({ t, x, y, vx, vy });
        break;
      }

      if (tgt.type === "cart_catch") {
        if (prevY >= tgt.y && y <= tgt.y && vy <= 0 && x >= tgt.xMin && x <= tgt.xMax) {
          outcome = "win";
          hitInfo = { x, y: tgt.y, t, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: x - tgt.xCenter, errY: 0 };
          points.push({ t, x, y: tgt.y, vx, vy });
          break;
        }
      } else if (tgt.type === "wall_window") {
        if (prevX < tgt.xMin && x >= tgt.xMin) {
          const frac = (tgt.xMin - prevX) / Math.max(1e-6, x - prevX);
          const yAtWall = prevY + frac * (y - prevY);
          const tAtWall = t - dt + frac * dt;
          if (yAtWall >= tgt.yMin && yAtWall <= tgt.yMax) outcome = "win";
          else if (yAtWall < tgt.yMin && yAtWall >= 0) outcome = "short";
          else outcome = "overshoot";
          hitInfo = { x: tgt.xMin, y: Math.max(0, yAtWall), t: tAtWall, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: 0, errY: yAtWall - tgt.yCenter };
          points.push({ t: tAtWall, x: tgt.xMin, y: Math.max(0, yAtWall), vx, vy });
          break;
        }
      } else if (tgt.type === "hoop") {
        if (prevY >= tgt.y && y <= tgt.y && vy < 0) {
          const frac = (prevY - tgt.y) / Math.max(1e-6, prevY - y);
          const xAtRim = prevX + frac * (x - prevX);
          const tAtRim = t - dt + frac * dt;
          if (xAtRim >= tgt.xMin && xAtRim <= tgt.xMax) {
            outcome = "win";
            hitInfo = { x: xAtRim, y: tgt.y, t: tAtRim, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: xAtRim - tgt.xCenter, errY: 0 };
            points.push({ t: tAtRim, x: xAtRim, y: tgt.y, vx, vy });
            break;
          }
        }
      } else if (tgt.type === "elevated_zone") {
        if (prevX < shelfXMin && x >= shelfXMin && y < shelfY && y >= 0) {
          outcome = "short";
          hitInfo = { x: shelfXMin, y, t, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "Thành bờ sông", ceilingHit: false, errX: shelfXMin - tgt.xCenter, errY: y - shelfY };
          points.push({ t, x: shelfXMin, y, vx, vy });
          break;
        }
        if (x >= shelfXMin && prevY >= shelfY && y <= shelfY && vy <= 0) {
          const frac = (prevY - shelfY) / Math.max(1e-6, prevY - y);
          const xLand = prevX + frac * (x - prevX);
          const tLand = t - dt + frac * dt;
          outcome = (xLand >= tgt.xMin && xLand <= tgt.xMax) ? "win" : (xLand < tgt.xMin ? "short" : "overshoot");
          hitInfo = { x: xLand, y: shelfY, t: tLand, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: xLand - tgt.xCenter, errY: 0 };
          points.push({ t: tLand, x: xLand, y: shelfY, vx, vy });
          break;
        }
      } else if (tgt.type === "ground_zone" && (tgt.y || 0) > 0) {
        if (x >= tgt.xMin && x <= tgt.xMax && prevY >= tgt.y && y <= tgt.y && vy <= 0) {
          const frac = (prevY - tgt.y) / Math.max(1e-6, prevY - y);
          const xLand = prevX + frac * (x - prevX);
          const tLand = t - dt + frac * dt;
          outcome = "win";
          hitInfo = { x: xLand, y: tgt.y, t: tLand, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: xLand - tgt.xCenter, errY: 0 };
          points.push({ t: tLand, x: xLand, y: tgt.y, vx, vy });
          break;
        }
      }

      if (y <= 0 || x > st.worldW + 8) {
        let xEnd = x, yEnd = Math.max(0, y), tEnd = t;
        if (y <= 0 && prevY > 0) {
          const frac = prevY / Math.max(1e-6, prevY - y);
          xEnd = prevX + frac * (x - prevX);
          yEnd = 0;
          tEnd = t - dt + frac * dt;
        }
        if (tgt.type === "ground_zone" && (tgt.y || 0) === 0 && xEnd >= tgt.xMin && xEnd <= tgt.xMax) outcome = "win";
        else if (xEnd < tgt.xMin) outcome = "short";
        else outcome = "overshoot";
        hitInfo = { x: xEnd, y: yEnd, t: tEnd, vx, vy, speed: Math.hypot(vx, vy), obstacleLabel: "", ceilingHit: false, errX: xEnd - tgt.xCenter, errY: yEnd - (tgt.yCenter || tgt.y || 0) };
        points.push({ t: tEnd, x: xEnd, y: yEnd, vx, vy });
        break;
      }

      prevX = x; prevY = y;
    }

    return { outcome, x0, y0, v0, angleDeg, vx0, vy0, apex, passedApexGate, hit: hitInfo, points, strobes };
  }

  /* -----------------------------------------------------------------------
     4. QUẢN LÍ RANDOM 3 ĐỀ + THOÁT GIỮA CHỪNG CHƠI TIẾP + XOAY VÒNG HẾT 3 ĐỀ
     ----------------------------------------------------------------------- */
  function createSetManager(storageAdapter, gameKey, setsCount, rng) {
    const n = setsCount || GAME_SETS.length;
    const key = gameKey || GAME_KEY;
    const rand = typeof rng === "function" ? rng : Math.random;
    const all = Array.from({ length: n }, (_, i) => i);

    function normalize(raw) {
      const st = raw && typeof raw === "object" ? Object.assign({}, raw) : {};
      st.done = Array.isArray(st.done) ? Array.from(new Set(st.done.filter(i => Number.isInteger(i) && i >= 0 && i < n))) : [];
      st.nb = st.nb && typeof st.nb === "object" ? st.nb : {};
      st.round = Number.isInteger(st.round) && st.round >= 1 ? st.round : 1;
      st.cleared = Number.isInteger(st.cleared) && st.cleared >= 0 ? st.cleared : 0;
      return st;
    }
    function load() { return normalize(storageAdapter.read(key)); }
    function save(st) { st.ts = Date.now(); storageAdapter.write(key, st); return st; }

    function chooseSet(opts) {
      const options = opts || {};
      const st = load();
      if (!options.setApplied && typeof options.querySet === "string" && options.querySet.length) {
        const qset = options.querySet.toUpperCase().charCodeAt(0) - 65;
        if (qset >= 0 && qset < n) {
          st.done = st.done.filter(i => i !== qset);
          if (st.cur !== qset) { st.cur = qset; st.prog = { stage: 0, won: [], score: [], hints: [] }; }
        }
      }
      const validCur = Number.isInteger(st.cur) && st.cur >= 0 && st.cur < n;
      if (!validCur || st.done.includes(st.cur)) {
        let pool = all.filter(i => !st.done.includes(i));
        if (!pool.length) { st.done = []; st.round += 1; pool = all.slice(); }
        st.cur = pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
        st.prog = { stage: 0, won: [], score: [], hints: [] };
      }
      save(st);
      return st;
    }

    function saveProgress(st, prog, endingsMap) {
      st.prog = { stage: prog.stage, won: (prog.won || []).slice(), score: (prog.score || []).slice(), hints: (prog.hints || []).slice() };
      const nb = {};
      if (endingsMap && typeof endingsMap === "object") Object.keys(endingsMap).forEach(k => { if (endingsMap[k]) nb[k] = 1; });
      st.nb[st.cur] = nb;
      return save(st);
    }

    function markCurrentSetCompleted(st) {
      if (!Number.isInteger(st.cur) || st.done.includes(st.cur)) return false;
      st.done.push(st.cur); st.last = st.cur; st.cleared = (st.cleared || 0) + 1;
      save(st);
      return true;
    }

    return { load, save, chooseSet, saveProgress, markCurrentSetCompleted };
  }

  function createBrowserStorageAdapter() {
    const COMPLETED_KEY = "hdlg_completed";
    function readCompleted() {
      try { const raw = localStorage.getItem(COMPLETED_KEY); return raw ? JSON.parse(raw) : null; }
      catch (e) { console.warn("[ChuyenDongNem] Không đọc được localStorage:", e); return null; }
    }
    function ensureBag(data) {
      if (Array.isArray(data)) {
        let o = data.find(v => v && typeof v === "object" && v._hdlg_sets);
        if (!o) { o = { _hdlg_sets: {} }; data.push(o); }
        return o._hdlg_sets;
      }
      if (!data._hdlg_sets || typeof data._hdlg_sets !== "object") data._hdlg_sets = {};
      return data._hdlg_sets;
    }
    function readBackup(gameKey) {
      const pbk = "hdlg_pg_" + gameKey, list = [];
      try { const ss = sessionStorage.getItem(pbk); if (ss) list.push(JSON.parse(ss)); }
      catch (e) { console.warn("[ChuyenDongNem] sessionStorage read:", e); }
      try {
        const m = document.cookie.match(new RegExp("(?:^|; )" + pbk + "=([^;]*)"));
        if (m) list.push(JSON.parse(decodeURIComponent(m[1])));
      } catch (e) { console.warn("[ChuyenDongNem] cookie read:", e); }
      return list;
    }
    function writeBackup(gameKey, st) {
      const pbk = "hdlg_pg_" + gameKey;
      const slim = { cur: st.cur, done: st.done, round: st.round, last: st.last, cleared: st.cleared, prog: st.prog, nb: st.nb, ts: st.ts || 0 };
      try { sessionStorage.setItem(pbk, JSON.stringify(slim)); }
      catch (e) { console.warn("[ChuyenDongNem] sessionStorage write:", e); }
      try {
        const secureAttr = location.protocol === "https:" ? "SameSite=None; Secure" : "SameSite=Lax";
        document.cookie = pbk + "=" + encodeURIComponent(JSON.stringify(slim)) + "; max-age=31536000; path=/; " + secureAttr;
      } catch (e) { console.warn("[ChuyenDongNem] cookie write:", e); }
    }
    return {
      read(gameKey) {
        const data = readCompleted();
        let fromLocal = null;
        if (data && typeof data === "object") {
          const bag = Array.isArray(data)
            ? ((data.find(v => v && typeof v === "object" && v._hdlg_sets) || {})._hdlg_sets || {})
            : (data._hdlg_sets || {});
          fromLocal = bag[gameKey] || null;
        }
        const cands = [fromLocal].concat(readBackup(gameKey)).filter(o => o && typeof o === "object" && Number.isInteger(o.cur));
        cands.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        return cands[0] || {};
      },
      write(gameKey, st) {
        try {
          let data = readCompleted();
          if (!data || typeof data !== "object") data = [];
          ensureBag(data)[gameKey] = st;
          localStorage.setItem(COMPLETED_KEY, JSON.stringify(data));
        } catch (e) { console.warn("[ChuyenDongNem] localStorage write:", e); }
        writeBackup(gameKey, st);
      }
    };
  }

  function buildPhysicsReport(stage, sim) {
    const rows = [];
    if (stage.mode === "horizontal") {
      const tFall = Math.sqrt((2 * sim.y0) / G);
      const lNeed = sim.v0 * tFall;
      rows.push(`<b>Chuyển động ném ngang (h₀ = ${sim.y0} m, v₀ = ${fmtVN(sim.v0, 1)} m/s, g = ${G} m/s²):</b> t = √(2h₀/g) = <b>${fmtVN(tFall, 2)} s</b> · Tầm bay ngang L = v₀·t = <b>${fmtVN(lNeed, 1)} m</b>.`);
    } else {
      const windStr = stage.windAx ? ` · Gió ngược aₓ = ${fmtVN(stage.windAx, 1)} m/s²` : "";
      rows.push(`<b>Chuyển động ném xiên (v₀ = ${fmtVN(sim.v0, 1)} m/s, α = ${fmtVN(sim.angleDeg, 1)}°, h₀ = ${sim.y0} m${windStr}):</b> v₀ₓ = <b>${fmtVN(sim.vx0, 1)} m/s</b>, v₀ᵧ = <b>${fmtVN(sim.vy0, 1)} m/s</b> · Đỉnh H_max = <b>${fmtVN(sim.apex.y, 2)} m</b>.`);
    }
    rows.push(`<b>Vị trí kết thúc:</b> x = <b>${fmtVN(sim.hit.x, 1)} m</b>, y = <b>${fmtVN(sim.hit.y, 1)} m</b> sau t = <b>${fmtVN(sim.hit.t, 2)} s</b> (v_chạm = ${fmtVN(sim.hit.speed, 1)} m/s).`);
    if (sim.hit.obstacleLabel) {
      rows.push(`<b>Điểm va chạm:</b> ${sim.hit.obstacleLabel}.`);
    }
    return rows.join("<br>");
  }

  const API = { G, GAME_KEY, DEFAULT_LESSON_ID, GAME_SETS, buildStageVariant, buildStageDialogues, getLiveCallout, simulateStage, createSetManager, createBrowserStorageAdapter, buildPhysicsReport };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.HDLGProjectileEngine = API;
})(typeof window !== "undefined" ? window : globalThis);
