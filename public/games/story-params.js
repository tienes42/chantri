/* HỌC ĐỂ LÀM GÌ — story-params.js (Nâng cấp theo CT GDPT 2018)
   1. Bổ sung vào cốt truyện mở đầu (#introStory):
      - 📘 Lý thuyết & Công thức trọng tâm (theo bài học mới)
      - 🎯 Chốt nhiệm vụ (Đọc xong cốt truyện cần làm gì?)
   2. Hội thoại mỗi chặng thêm 1 câu nhắc xem khung Nhiệm vụ chặng.
   3. Khung "🎯 Nhiệm vụ chặng" (góc dưới trái) tự mở mỗi chặng mới:
      ① Mục tiêu & Cách làm (rõ ràng ngay đầu) · ② Số liệu đề cho (gọn, không vỡ dòng) · ③ Công thức & Hướng tính (+ ④ Gợi ý 2 khi đã mở) · nút "Đã hiểu · Vào thao tác ▶".
      Hỗ trợ nhận dữ liệu trực tiếp qua window.__hdlgFeedNote(lines) để bỏ bảng SỔ GHI che màn hình trên canvas. */
(function () {
  "use strict";
  if (window.__hdlgStoryParams) return;
  window.__hdlgStoryParams = true;

  function G(n) {
    try { return Function("return typeof " + n + " !== 'undefined' ? " + n + " : undefined")(); }
    catch (e) { return undefined; }
  }
  function $(id) { return document.getElementById(id); }
  function logWarn(where, err) {
    if (window.console && typeof console.warn === "function") {
      console.warn("[story-params:" + where + "]", err && err.message ? err.message : err);
    }
  }

  function optStr(o) {
    if (o == null) return "";
    if (typeof o === "string" || typeof o === "number") return String(o);
    if (typeof o === "object") {
      return String(o.n || o.s || o.lab || o.name || o.l || o.t || o.title || o.text || o.v || "");
    }
    return "";
  }

  function labStr(lab, defVal) {
    if (typeof lab === "function") {
      try { return String(lab(defVal != null ? defVal : 0)); }
      catch (e) { logWarn("labStr", e); return "Thông số"; }
    }
    if (lab && typeof lab === "object") return optStr(lab);
    return String(lab == null ? "" : lab);
  }

  function cleanHtml(s) {
    if (!s) return "";
    if (typeof s === "object") s = optStr(s);
    return String(s)
      .replace(/<br\s*\/?>/gi, " · ")
      .replace(/<sub>([^<]+)<\/sub>/gi, "_$1")
      .replace(/<sup>([^<]+)<\/sup>/gi, "^($1)")
      .replace(/<\/?b[^>]*>/gi, "")
      .replace(/<\/?[a-z][^>]*>/gi, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\[object Object\]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Kênh nhận dữ liệu trực tiếp từ game (thay cho việc vẽ bảng SỔ GHI che canvas)
     + giữ móc fillText dự phòng cho các game cũ không gọi __hdlgFeedNote */
  var HOWTO = /^•?\s*(Đã|Bấm|Kéo|Nhấn|Chạm|Chọn|Gạt|Xoay|Thả|Mở|Đóng|Đặt|Click|Hãy)\b/i;
  var fedNotes = [];
  var fedNotesTime = 0;
  var bullets = new Map();
  var stageGoalText = "";

  window.__hdlgFeedNote = function (lines) {
    if (!Array.isArray(lines) || !lines.length) return;
    var parsed = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i];
      if (typeof raw !== "string") continue;
      if (/^\s{2,}/.test(raw) && !/^\s*•/.test(raw) && parsed.length) {
        parsed[parsed.length - 1] = parsed[parsed.length - 1] + " " + raw.trim();
        continue;
      }
      var item = raw.replace(/^\s*•\s*/, "").trim();
      if (!item || HOWTO.test(item)) continue;
      parsed.push(item);
    }
    if (parsed.length) {
      fedNotes = parsed.slice(0, 12);
      fedNotesTime = Date.now();
    }
  };

  var CP = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (CP && CP.fillText && !CP.fillText.__sp) {
    var ft = CP.fillText;
    CP.fillText = function (t) {
      if (typeof t === "string" && t.charCodeAt(0) === 0x2022 && /\d/.test(t) && t.length < 240) {
        bullets.set(t, Date.now());
        if (bullets.size > 120) bullets.delete(bullets.keys().next().value);
      }
      return ft.apply(this, arguments);
    };
    CP.fillText.__sp = true;
  }

  function boardNow() {
    var now = Date.now();
    if ((!fedNotes.length || now - fedNotesTime >= 4000) && !bullets.size) {
      var rg = G("renderGame");
      if (typeof rg === "function") {
        try { rg(); } catch (e) { logWarn("renderGame", e); }
      }
      now = Date.now();
    }
    if (fedNotes.length && now - fedNotesTime < 4000) {
      return fedNotes.slice(0, 10);
    }
    var out = [];
    bullets.forEach(function (t, s) {
      if (now - t < 2500 && !HOWTO.test(s)) out.push(s.replace(/^•\s*/, "").trim());
    });
    return out.slice(0, 10);
  }

  function normKey(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  /* Tách dòng l1 thông minh khi game chỉ dồn số liệu vào l1:
     không bao giờ cắt rời danh sách sau dấu hai chấm (vd: "nhiệt độ lốp: 6h 31°C · 8h 37°C") */
  function splitPackedLine(s) {
    var txt = cleanHtml(s);
    if (!txt) return [];
    if (txt.indexOf(" · ") < 0) return [txt];
    var parts = txt.split(" · ").map(function (x) { return x.trim(); }).filter(Boolean);
    var merged = [];
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (merged.length) {
        var prev = merged[merged.length - 1];
        /* Nếu đoạn trước mở danh sách bằng ":" và đoạn hiện tại không tự mở một vế mới (không có "=" hay ":") thì gộp lại */
        if (prev.indexOf(":") >= 0 && seg.indexOf(":") < 0 && !/[=≤≥<>]/.test(seg) && seg.length <= 28) {
          merged[merged.length - 1] = prev + " · " + seg;
          continue;
        }
      }
      merged.push(seg);
    }
    return merged;
  }

  function looksLikeTarget(l1) {
    if (!l1) return false;
    return /[≤≥<>]|trong\s*\[|từ\s+\d|cần\s|đạt\s|chở\s*≥|mới\s|không quá|tối đa|ít nhất|=\s*0\b/i.test(l1);
  }

  /* Gợi ý 1 miễn phí chỉ giữ công thức – che các con số kết quả bằng "?"
     shortcut: dò bằng regex trên câu chữ, có thể sót/che nhầm vài câu lạ; khi đó sửa thẳng câu gợi ý trong game. */
  var NUM = "\\d+(?:[.,]\\d+)*";
  var END = "(?![\\dA-Za-zÀ-ỹα-ωπ·×/*^√²³⁰¹⁴⁵⁶⁷⁸⁹⁻(]|[.,]\\d)(?!\\s*[·×/*^])";
  var CALC = /[·×\/√²³⁻*^+−]|\d\s*:\s*\d|\d[A-Za-zα-ωπ]/;
  function maskResults(t) {
    if (!t) return t;
    t = String(t);
    /* "<phép tính> = 333 N" → "<phép tính> = ? N" (chỉ khi vế ngay bên trái là một phép tính) */
    t = t.replace(new RegExp("(=|≈)(\\s*)(" + NUM + ")" + END, "g"), function (m, op, sp, n, off, str) {
      var left = str.slice(0, off), cut = -1, re = /[=≈≤≥<>⇒;]|[.,]\s/g, x;
      while ((x = re.exec(left))) cut = x.index + x[0].length;
      /* bỏ thẻ HTML và đơn vị dạng m/s, km/h, J/K để không nhầm là phép chia; "= 0" của phương trình thì giữ */
      left = left.slice(Math.max(cut, 0)).replace(/<[^>]*>/g, "").replace(/(\d\s+)[A-Za-zμ°²³]+\/[A-Za-z]+/g, "$1");
      return n !== "0" && /\d/.test(left) && CALC.test(left) ? op + sp + "?" : m;
    });
    /* "⇒ U ≈ 3.078 V", "⇒ ΣP ≤ 150 W" */
    t = t.replace(new RegExp("(⇒\\s*[^\\s=≈≤≥<>]+\\s*(?:=|≈|≤|≥|<|>)\\s*)(" + NUM + ")" + END, "g"), "$1?");
    /* "⇒ 34 ≤ n ≤ 40" */
    t = t.replace(new RegExp("(⇒\\s*)" + NUM + "(\\s*[≤<]\\s*[^\\s≤<]+\\s*[≤<]\\s*)" + NUM + END, "g"), "$1?$2?");
    /* "n nhỏ nhất là 4" */
    t = t.replace(new RegExp("((?:nhỏ|lớn) nhất là\\s*)" + NUM, "g"), "$1?");
    return t;
  }
  window.__hdlgMaskResults = maskResults;

  /* Trích xuất thông tin đầy đủ của chặng hiện tại */
  function extractStageGuide() {
    var GM = G("GM"), S = G("S"), KDc = G("KDc"), KD = G("KD"), PP = G("PP");
    var updateAux = G("updateAux"), updateHUD = G("updateHUD");
    if (typeof updateAux === "function") { try { updateAux(); } catch (e) { logWarn("updateAux", e); } }
    if (typeof updateHUD === "function") { try { updateHUD(); } catch (e) { logWarn("updateHUD", e); } }

    var c = (S && S.cfg) || {};
    var kd = null;
    try {
      if (typeof KDc === "function") kd = KDc();
      else if (Array.isArray(KD) && c && typeof c.i === "number") kd = KD[c.i];
    } catch (e) { logWarn("kd", e); kd = null; }

    /* 0. Mục tiêu chặng bằng tiếng Việt dễ hiểu (lấy từ câu mở đầu bối cảnh của chặng) */
    var goalText = "";
    try {
      if (kd && typeof kd.lines === "function") {
        var kl = kd.lines(c);
        if (Array.isArray(kl) && kl[0] && kl[0].text && !kl[0].__p) {
          goalText = cleanHtml(kl[0].text);
        }
      }
      if (!goalText && stageGoalText) goalText = stageGoalText;
    } catch (e) { logWarn("goal", e); }

    /* 1. Thông số để tính toán */
    var l1 = "";
    try {
      var h = GM && typeof GM.hud === "function" ? GM.hud() : null;
      if (h && typeof h.l1 === "string") l1 = h.l1;
      else if (kd && typeof kd.h1 === "function") l1 = kd.h1(c);
      else if ($("telemetryLine1")) l1 = $("telemetryLine1").textContent || "";
    } catch (e) { logWarn("hud", e); }
    l1 = cleanHtml(l1).replace(/^[^0-9A-Za-zÀ-ỹΔλμρπΩ−\-|(]+/, "").trim();

    var infoItems = [];
    try {
      if (kd && typeof kd.info === "function") {
        var inf = kd.info(c) || [];
        inf.forEach(function (item) {
          var s = cleanHtml(item).replace(/^•\s*/, "").trim();
          if (s) infoItems.push(s);
        });
      }
    } catch (e) { logWarn("info", e); }

    var bNow = boardNow().map(function (b) { return cleanHtml(b).replace(/^•\s*/, "").trim(); }).filter(Boolean);

    var targetText = "";
    var paramList = [];
    var seen = Object.create(null);
    function addParam(item) {
      var k = normKey(item);
      if (!k || seen[k]) return;
      seen[k] = true;
      paramList.push(item);
    }

    if (infoItems.length || bNow.length) {
      /* Game đã có danh sách dữ kiện riêng: đưa l1 làm dòng "Cần đạt" nổi bật nếu nó là điều kiện mục tiêu */
      if (l1 && looksLikeTarget(l1)) targetText = l1;
      else if (l1) addParam(l1);
      infoItems.forEach(addParam);
      bNow.forEach(addParam);
    } else if (l1) {
      splitPackedLine(l1).forEach(addParam);
    }

    var paramsText = paramList.join(" · ");
    if (!paramsText) paramsText = "Xem các số liệu hiển thị trên thanh trạng thái phía trên màn hình.";

    /* 2. Công thức & cách tính (từ Gợi ý 1 + điều kiện vùng xanh) */
    var greenText = "";
    /* Điều kiện vùng xanh là phần thưởng của Gợi ý 2 (thường ghi luôn đáp án) → chỉ hiện khi đã mua */
    var hintLv = (S && Array.isArray(S.hints) && typeof S.stage === "number") ? (S.hints[S.stage] || 0) : 0;
    if (hintLv >= 2) {
      try {
        if (GM && typeof GM.greenTag === "function") greenText = cleanHtml(GM.greenTag());
        else if (kd && kd.green) greenText = cleanHtml(kd.green);
      } catch (e) { logWarn("green", e); }
    }
    greenText = greenText.replace(/^🟢\s*/, "").trim();

    var hint1Text = "";
    try {
      var hts = null;
      if (GM && typeof GM.hintTexts === "function") hts = GM.hintTexts();
      else {
        var htFn = G("hintTexts");
        if (typeof htFn === "function") { hts = htFn(); if (Array.isArray(hts) && hts[0]) hts = [maskResults(hts[0])]; }
      }
      if (Array.isArray(hts) && hts[0]) hint1Text = cleanHtml(hts[0]);
      else if (kd && typeof kd.hint1 === "function") hint1Text = cleanHtml(maskResults(kd.hint1(c)));
      else if (kd && typeof kd.hints === "function") {
        var kh = kd.hints(c);
        if (Array.isArray(kh) && kh[0]) hint1Text = cleanHtml(maskResults(kh[0]));
      }
    } catch (e) { logWarn("hint1", e); }

    var formulaParts = [];
    if (greenText) formulaParts.push("Điều kiện đạt chuẩn: " + greenText);
    if (hint1Text && formulaParts.join(" ").indexOf(hint1Text) < 0) formulaParts.push("Hướng tính: " + hint1Text);
    var formulaText = formulaParts.join(" · ");
    if (!formulaText) formulaText = "Áp dụng công thức trọng tâm của bài học để tính giá trị phù hợp với thông số trên.";

    /* 3. Chốt lại nhiệm vụ (Cần chỉnh thông số gì, thao tác thế nào, bấm nút nào) */
    var pDesc = [];
    try {
      var P = (kd && Array.isArray(kd.P)) ? kd.P : (PP && c && typeof c.i === "number" && Array.isArray(PP[c.i]) ? PP[c.i] : null);
      if (P && P.length) {
        P.forEach(function (p) {
          if (!p) return;
          var label = cleanHtml(labStr(p.lab, p.def));
          if (!label) return;
          if (Array.isArray(p.opts) && p.opts.length) {
            var names = p.opts.map(optStr).filter(Boolean);
            if (names.length) {
              var sample = names.slice(0, 5).join(", ") + (names.length > 5 ? "…" : "");
              pDesc.push(label + " (" + sample + ")");
            } else {
              pDesc.push(label);
            }
          } else if (typeof p.min === "number" && typeof p.max === "number") {
            pDesc.push(label + " (" + p.min + "–" + p.max + (p.unit ? " " + p.unit : "") + ")");
          } else {
            pDesc.push(label);
          }
        });
      }
    } catch (e) { logWarn("controls", e); }

    var chint = "";
    try {
      if (GM && typeof GM.controlHint === "function") chint = cleanHtml(GM.controlHint());
      else if (kd && kd.hint) chint = cleanHtml(kd.hint);
      else if ($("controlHint")) chint = cleanHtml($("controlHint").textContent);
    } catch (e) { logWarn("controlHint", e); }
    chint = chint.replace(/^[^\wÀ-ỹ]+/, "").replace(/^(Cách chỉnh|Thao tác)\s*:\s*/i, "").trim();

    var execLabel = "Chạy thử ▶";
    try {
      if ($("executeBtnText") && $("executeBtnText").textContent.trim()) {
        execLabel = $("executeBtnText").textContent.trim();
      } else if (kd && kd.execLabel) {
        execLabel = cleanHtml(kd.execLabel);
      } else if ($("btnExecuteStage") && $("btnExecuteStage").textContent.trim()) {
        execLabel = $("btnExecuteStage").textContent.trim();
      } else if ($("btnFireLabel") && $("btnFireLabel").textContent.trim()) {
        execLabel = $("btnFireLabel").textContent.trim();
      }
    } catch (e) { logWarn("execLabel", e); }

    var actionText = "Dựa vào thông số và công thức trên, bạn hãy tính giá trị cần thiết";
    if (pDesc.length) actionText += " rồi chỉnh [" + pDesc.join(" · ") + "]";
    if (chint) actionText += " (" + chint + ")";
    actionText += ". Sau khi chỉnh xong, bấm nút «" + execLabel + "» ở góc dưới để kiểm tra kết quả!";

    return {
      goalText: cleanHtml(goalText),
      targetText: cleanHtml(targetText),
      paramsText: cleanHtml(paramsText),
      formulaText: cleanHtml(formulaText),
      actionText: cleanHtml(actionText),
      execLabel: execLabel,
      paramList: paramList,
      green: greenText,
      hint: hint1Text,
      controls: pDesc.map(cleanHtml),
      controlHint: chint
    };
  }

  window.__hdlgExtractStageGuide = extractStageGuide;

  /* Làm giàu mảng lời thoại của mỗi chặng */
  function enrichStageLines(L) {
    try {
      if (!Array.isArray(L) || !L.length) return L;
      if (L.some(function (x) { return x && x.__p; })) return L;

      /* Lưu câu mở đầu của chặng làm tóm tắt mục tiêu bằng tiếng Việt tự nhiên */
      stageGoalText = (L[0] && L[0].text) ? cleanHtml(L[0].text) : "";

      /* Mở khóa miễn phí Gợi ý 1 (Cách lập luận & thông số) cho người chơi */
      var S = G("S");
      if (S && Array.isArray(S.hints) && typeof S.stage === "number") {
        if (!S.hints[S.stage] || S.hints[S.stage] < 1) S.hints[S.stage] = 1;
      }

      var who = L.some(function (x) { return x && x.who === "A"; }) ? "A"
              : L.some(function (x) { return x && x.who === "F"; }) ? "F"
              : (L[L.length - 1] && L[L.length - 1].who) || "A";

      fedNotes = [];
      fedNotesTime = 0;
      bullets.clear();
      /* Chi tiết (mục tiêu, số liệu, cách chơi) nằm trong khung Nhiệm vụ chặng tự mở – lời thoại chỉ nhắc 1 câu */
      return L.concat([{ who: who, __p: 1, text: "🎯 Khung «Nhiệm vụ chặng» ở góc dưới bên trái đã tóm tắt rõ: mục tiêu, cách thao tác, số liệu đề cho và công thức tính." }]);
    } catch (e) {
      logWarn("enrichStageLines", e);
      return L;
    }
  }

  window.__hdlgEnrichStageLines = enrichStageLines;

  var MISSION_INNER =
    "<div class='font-extrabold text-emerald-300 mb-0.5'>🎯 Vào chơi bạn làm gì?</div>" +
    "<div>Mỗi chặng, khung <b>🎯 Nhiệm vụ chặng</b> tự mở ở góc dưới bên trái: <b>đọc mục tiêu &amp; cách làm → xem số liệu → tính → chỉnh trên màn hình → bấm nút ▶</b>.</div>";

  /* Làm giàu cốt truyện mở đầu (#introStory) để chốt rõ lý thuyết bài học mới & việc cần làm */
  function enrichIntroStoryHtml(rawHtml) {
    try {
      var html = String(rawHtml || "");
      if (!html || html.indexOf("hdlg-intro-summary") >= 0) return html;

      var GM = G("GM"), LESSON = G("LESSON") || G("FALLBACK_LESSON") || {};
      var lessons = [];
      try {
        if (GM && typeof GM.summaryLessons === "function") {
          lessons = GM.summaryLessons() || [];
        }
      } catch (e) { logWarn("summaryLessons", e); }

      var formulaItems = [];
      if (Array.isArray(lessons) && lessons.length) {
        lessons.slice(0, 4).forEach(function (it) {
          if (Array.isArray(it) && it.length >= 2) {
            formulaItems.push("<li><b class='text-amber-200'>" + it[0] + ":</b> " + it[1] + "</li>");
          }
        });
      } else if (Array.isArray(LESSON.formulas) && LESSON.formulas.length) {
        LESSON.formulas.slice(0, 4).forEach(function (f) {
          if (typeof f === "string") formulaItems.push("<li>• " + f + "</li>");
          else if (f && f.name && f.formula) formulaItems.push("<li><b class='text-amber-200'>" + f.name + ":</b> " + f.formula + "</li>");
        });
      }

      var theoryBlock = formulaItems.length
        ? "<div class='mt-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-amber-400/40 text-[11.5px] leading-relaxed'>" +
            "<div class='font-extrabold text-amber-300 mb-1'>📘 Kiến thức & Công thức trọng tâm (theo bài học mới):</div>" +
            "<ul class='space-y-1 text-slate-200'>" + formulaItems.join("") + "</ul>" +
          "</div>"
        : "";

      var missionBlock =
        "<div class='hdlg-intro-summary mt-2 p-2.5 rounded-xl bg-emerald-950/75 border border-emerald-400/50 text-[11.5px] leading-relaxed text-emerald-100'>" +
          MISSION_INNER +
        "</div>";

      return html + theoryBlock + missionBlock;
    } catch (e) {
      logWarn("enrichIntroStory", e);
      return rawHtml;
    }
  }

  window.__hdlgEnrichIntroStory = enrichIntroStoryHtml;

  /* Bảng nổi "🎯 Nhiệm vụ chặng" trong lúc thiết lập (setup) */
  var panelOpen = false;
  function closeQuickGuide() {
    panelOpen = false;
    var card = $("hdlgQuickGuideCard");
    if (card) card.classList.remove("open");
    positionQuickGuide();
  }

  /* Tự động căn vị trí khung Nhiệm vụ chặng để KHÔNG đè lên thanh nút đáy (Làm lại / Tính nhanh / Chạy) trên điện thoại */
  function positionQuickGuide() {
    var wrap = $("hdlgQuickGuideWrap");
    if (!wrap) return;
    var bar = $("gameplayActionBar");
    if (bar && bar.classList.contains("hidden")) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "";
    var btn = $("hdlgQuickGuideBtn");
    var card = $("hdlgQuickGuideCard");
    var barRect = bar ? bar.getBoundingClientRect() : null;
    var btnW = btn ? Math.max(btn.getBoundingClientRect().width || 0, 148) : 148;
    var needsLift = barRect && barRect.width > 0 && (window.innerWidth <= 760 || barRect.left < 12 + btnW + 10);
    if (needsLift) {
      var liftBottom = Math.max(58, Math.round(window.innerHeight - barRect.top + 8));
      wrap.style.bottom = liftBottom + "px";
      if (card) {
        var tel = $("telemetryCard") || $("telemetryCardWrap") || document.querySelector("header");
        var topBound = tel ? Math.max(52, tel.getBoundingClientRect().bottom + 10) : 110;
        var btnH = btn ? Math.max(btn.getBoundingClientRect().height || 0, 34) : 34;
        var avail = Math.max(170, Math.round(barRect.top - topBound - btnH - 22));
        card.style.setProperty("--hdlg-qg-maxh", Math.min(avail, Math.round(window.innerHeight * 0.56)) + "px");
      }
    } else {
      wrap.style.bottom = "14px";
      if (card) card.style.removeProperty("--hdlg-qg-maxh");
    }
  }

  function ensureQuickGuideUI() {
    if ($("hdlgQuickGuideWrap")) return;
    if (!document.body) return;

    var st = document.createElement("style");
    st.textContent =
      "#hdlgQuickGuideWrap{position:fixed;left:12px;bottom:14px;z-index:28;max-width:min(94vw,445px);font-family:'Be Vietnam Pro','Segoe UI',system-ui,sans-serif;pointer-events:auto}" +
      "#hdlgQuickGuideBtn{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(180deg,#0f172a,#1e293b);color:#fde68a;border:2px solid #f59e0b;border-radius:999px;padding:6px 13px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.55);cursor:pointer}" +
      "#hdlgQuickGuideBtn:hover{filter:brightness(1.12)}" +
      "#hdlgQuickGuideCard{display:none;flex-direction:column;margin-bottom:8px;background:rgba(9,18,36,.97);color:#f1f5f9;border:2px solid #38bdf8;border-radius:16px;padding:10px 12px;font-size:12px;line-height:1.45;box-shadow:0 12px 30px rgba(0,0,0,.72);backdrop-filter:blur(8px);max-height:var(--hdlg-qg-maxh,58vh);overflow:hidden}" +
      "#hdlgQuickGuideCard.open{display:flex}" +
      "#hdlgQGHead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;border-bottom:1px solid rgba(148,163,184,.25);padding-bottom:5px;flex:none}" +
      "#hdlgQGBody{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-right:2px;flex:1 1 auto;min-height:0}" +
      "#hdlgQGFoot{margin-top:8px;padding-top:7px;border-top:1px solid rgba(148,163,184,.22);flex:none}" +
      "#hdlgQuickGuideGo{width:100%;padding:7px 12px;border:0;border-radius:11px;background:linear-gradient(90deg,#0284c7,#10b981);color:#fff;font-size:12px;font-weight:900;letter-spacing:.01em;cursor:pointer;box-shadow:0 4px 12px rgba(16,185,129,.35)}" +
      "#hdlgQuickGuideGo:hover{filter:brightness(1.08)}" +
      ".hdlg-qg-sec{margin-bottom:8px}.hdlg-qg-sec:last-child{margin-bottom:2px}" +
      ".hdlg-qg-lbl{font-weight:900;display:block;margin-bottom:3px;font-size:12px}" +
      ".hdlg-qg-goal{color:#e2e8f0;margin-bottom:5px}" +
      ".hdlg-qg-target{display:block;background:rgba(16,185,129,.16);border:1px solid rgba(52,211,153,.45);color:#a7f3d0;border-radius:10px;padding:5px 8px;margin-bottom:6px;font-weight:700}" +
      ".hdlg-qg-steps{background:rgba(14,165,233,.12);border:1px solid rgba(56,189,248,.35);border-radius:10px;padding:6px 8px 6px 22px;margin:0;list-style:decimal;color:#e0f2fe}" +
      ".hdlg-qg-steps li{margin:2px 0}" +
      "#hdlgQuickGuideCard ul{margin:0;padding-left:17px;list-style:disc}#hdlgQuickGuideCard ul li{margin:2px 0}" +
      "@media (max-width:720px){#hdlgQuickGuideWrap{left:10px;bottom:10px;max-width:calc(100vw - 20px)}#hdlgQuickGuideCard{padding:9px 10px;font-size:11.5px;max-height:var(--hdlg-qg-maxh,56vh)}#hdlgQuickGuideGo{padding:7px 10px;font-size:11.5px}#hdlgQuickGuideBtn{padding:5px 11px;font-size:11.5px}}" +
      "@media (max-height:480px){#hdlgQuickGuideCard{padding:7px 9px;font-size:10.5px;max-height:var(--hdlg-qg-maxh,54vh)}#hdlgQuickGuideGo{padding:5px 9px;font-size:10.5px}}";
    document.head.appendChild(st);

    var wrap = document.createElement("div");
    wrap.id = "hdlgQuickGuideWrap";
    wrap.innerHTML =
      "<div id='hdlgQuickGuideCard'>" +
        "<div id='hdlgQGHead'>" +
          "<strong id='hdlgQGTitle' style='color:#38bdf8;font-size:13px'>🎯 Nhiệm vụ chặng</strong>" +
          "<button type='button' id='hdlgQuickGuideClose' aria-label='Thu gọn' style='background:rgba(148,163,184,.16);border:0;border-radius:999px;width:24px;height:24px;color:#cbd5e1;font-weight:900;font-size:13px;cursor:pointer;line-height:1'>✕</button>" +
        "</div>" +
        "<div id='hdlgQGBody'></div>" +
        "<div id='hdlgQGFoot'>" +
          "<button type='button' id='hdlgQuickGuideGo'>✅ Đã hiểu · Vào thao tác ▶</button>" +
        "</div>" +
      "</div>" +
      "<button type='button' id='hdlgQuickGuideBtn'>🎯 Nhiệm vụ chặng</button>";
    document.body.appendChild(wrap);

    $("hdlgQuickGuideBtn").addEventListener("click", function () {
      panelOpen = !panelOpen;
      updateQuickGuidePanel();
    });
    $("hdlgQuickGuideClose").addEventListener("click", closeQuickGuide);
    $("hdlgQuickGuideGo").addEventListener("click", closeQuickGuide);
    window.addEventListener("resize", positionQuickGuide);
    positionQuickGuide();
  }

  function updateQuickGuidePanel() {
    try {
      var GM = G("GM"), stFn = G("stageLines");
      if (!GM && typeof stFn !== "function") return;
      ensureQuickGuideUI();
      var g = extractStageGuide();
      var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
      var lis = function (a) { return a.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join(""); };
      var no = 0, NUM = "①②③④";
      var sec = function (color, label, inner) {
        return "<div class='hdlg-qg-sec'><span class='hdlg-qg-lbl' style='color:" + color + "'>" + NUM[no++] + " " + label + "</span>" + inner + "</div>";
      };

      /* Khối ①: Mục tiêu & Cách làm (đưa lên đầu để mở ra là biết chơi ngay) */
      var steps = [];
      if (g.controls.length === 1) {
        steps.push("Chỉnh: " + g.controls[0] + ".");
      } else if (g.controls.length === 2) {
        steps.push("Chỉnh 2 thông số: " + g.controls[0] + " và " + g.controls[1] + ".");
      } else if (g.controls.length > 2) {
        steps.push("Chỉnh: " + g.controls.join(" · ") + ".");
      }
      if (g.controlHint) steps.push("Thao tác trên màn hình: " + g.controlHint);
      steps.push("Chỉnh xong, bấm nút «" + g.execLabel + "» ở đáy màn hình để kiểm tra.");

      var missionHtml =
        (g.goalText ? "<div class='hdlg-qg-goal'>" + esc(g.goalText) + "</div>" : "") +
        (g.targetText ? "<div class='hdlg-qg-target'>🎯 Cần đạt: " + esc(g.targetText) + "</div>" : "") +
        "<ol class='hdlg-qg-steps'>" + lis(steps) + "</ol>";

      var stage = $("stageTitleLabel") ? cleanHtml($("stageTitleLabel").textContent).replace(/[▼▾]/g, "").trim() : "";
      if ($("hdlgQGTitle")) $("hdlgQGTitle").textContent = "🎯 Nhiệm vụ " + (stage || "chặng");
      if ($("hdlgQGBody")) {
        $("hdlgQGBody").innerHTML =
          sec("#38bdf8", "Mục tiêu & Cách làm", missionHtml) +
          sec("#fcd34d", "Số liệu đề cho", g.paramList.length ? "<ul>" + lis(g.paramList) + "</ul>" : "<div>" + esc(g.paramsText) + "</div>") +
          (g.hint ? sec("#c084fc", "Công thức & Hướng tính", "<div>" + esc(g.hint) + "</div>") : "") +
          (g.green ? sec("#4ade80", "Điều kiện đạt (Gợi ý 2 đã mở)", "<div>" + esc(g.green) + "</div>") : "");
      }
      var card = $("hdlgQuickGuideCard");
      if (card) card.classList.toggle("open", !!panelOpen);
      if (window.HDLGMath && typeof window.HDLGMath.render === "function" && card) {
        window.HDLGMath.render(card);
      }
      positionQuickGuide();
    } catch (e) {
      logWarn("updateQuickGuidePanel", e);
    }
  }

  function patch() {
    var GM = G("GM");
    var patched = false;

    if (GM && typeof GM.stageLines === "function" && !GM.__params) {
      var origSL = GM.stageLines;
      GM.stageLines = function () {
        var L = origSL.apply(this, arguments);
        return enrichStageLines(L);
      };
      if (typeof GM.introStory === "function") {
        var origIS = GM.introStory;
        GM.introStory = function () {
          return enrichIntroStoryHtml(origIS.apply(this, arguments));
        };
      }
      if (typeof GM.hintTexts === "function") {
        var origHT = GM.hintTexts;
        GM.hintTexts = function () {
          var a = origHT.apply(this, arguments);
          if (Array.isArray(a) && a[0]) { a = a.slice(); a[0] = maskResults(a[0]); }
          return a;
        };
      }
      GM.__params = true;
      patched = true;
    }

    var globalSL = G("stageLines");
    if (!GM && typeof globalSL === "function" && !globalSL.__params) {
      try {
        window.stageLines = function () {
          var L = globalSL.apply(this, arguments);
          return enrichStageLines(L);
        };
        window.stageLines.__params = true;
        patched = true;
      } catch (e) { logWarn("patchGlobalSL", e); }
    }

    if (patched) {
      var introEl = $("introStory");
      if (introEl && introEl.innerHTML && introEl.innerHTML.indexOf("hdlg-intro-summary") < 0) {
        introEl.innerHTML = enrichIntroStoryHtml(introEl.innerHTML);
      }
      /* game đã tự chèn bản cũ (dài) trước khi file này tải xong → thay bằng bản ngắn */
      var oldBlock = introEl && introEl.querySelector(".hdlg-intro-summary");
      if (oldBlock) oldBlock.innerHTML = MISSION_INNER;
      setTimeout(updateQuickGuidePanel, 200);
      watchActionBar();
    }
    return patched;
  }

  /* Tự mở khung Nhiệm vụ khi vào chặng mới (thanh nút chơi hiện ra); ẩn tạm khi đang thoại / chạy / xem kết quả */
  var lastStageKey = null;
  function watchActionBar() {
    var bar = $("gameplayActionBar");
    if (!bar || bar.__hdlgObs || !window.MutationObserver) return;
    bar.__hdlgObs = true;
    new MutationObserver(function () {
      if (bar.classList.contains("hidden")) {
        var card = $("hdlgQuickGuideCard");
        if (card) card.classList.remove("open");
        positionQuickGuide();
        return;
      }
      var S = G("S");
      var key = ($("stageTitleLabel") ? $("stageTitleLabel").textContent : "") + "|" + (S && S.stage);
      if (key !== lastStageKey) {
        lastStageKey = key;
        panelOpen = true;
        fedNotes = [];
        fedNotesTime = 0;
        bullets.clear();
      }
      positionQuickGuide();
      setTimeout(updateQuickGuidePanel, 60); /* chờ game nạp dữ liệu chặng hiện tại */
    }).observe(bar, { attributes: true, attributeFilter: ["class"] });
    /* mua gợi ý xong (đóng bảng gợi ý) → cập nhật khung để hiện thêm điều kiện đạt */
    var hm = $("hintModal");
    if (hm) new MutationObserver(function () {
      if (hm.classList.contains("hidden") && !bar.classList.contains("hidden")) updateQuickGuidePanel();
    }).observe(hm, { attributes: true, attributeFilter: ["class"] });
  }

  if (!patch()) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", patch);
    addEventListener("load", patch);
  }
})();
