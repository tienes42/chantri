/* HỌC ĐỂ LÀM GÌ — story-params.js (Nâng cấp theo CT GDPT 2018)
   1. Bổ sung vào cốt truyện mở đầu (#introStory):
      - 📘 Lý thuyết & Công thức trọng tâm (theo bài học mới)
      - 🎯 Chốt nhiệm vụ (Đọc xong cốt truyện cần làm gì?)
   2. Hội thoại mỗi chặng thêm 1 câu nhắc xem khung Nhiệm vụ chặng.
   3. Khung "🎯 Nhiệm vụ chặng" (góc dưới trái) tự mở mỗi chặng mới: Đề cho · Gợi ý cách tính · Việc của bạn (+ Điều kiện đạt khi đã mua Gợi ý 2).
      Mở khóa miễn phí Gợi ý 1. */
(function () {
  "use strict";
  if (window.__hdlgStoryParams) return;
  window.__hdlgStoryParams = true;

  function G(n) {
    try { return Function("return typeof " + n + " !== 'undefined' ? " + n + " : undefined")(); }
    catch (e) { return undefined; }
  }
  function $(id) { return document.getElementById(id); }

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
      try { return String(lab(defVal != null ? defVal : 0)); } catch (e) { return "Thông số"; }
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

  /* Ghi lại các dòng "• …" đang được vẽ trên canvas (bảng số liệu / sổ ghi của chặng) */
  var bullets = new Map();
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
  var HOWTO = /^•\s*(Đã|Bấm|Kéo|Nhấn|Chạm|Chọn|Gạt|Xoay|Thả|Mở|Đóng|Đặt|Click|Hãy)\b/i;
  function boardNow() {
    if (!bullets.size) {
      var rg = G("renderGame");
      if (typeof rg === "function") { try { rg(); } catch (e) {} }
    }
    var now = Date.now(), out = [];
    bullets.forEach(function (t, s) {
      if (now - t < 2500 && !HOWTO.test(s)) out.push(s.replace(/^•\s*/, "").trim());
    });
    return out.slice(0, 8);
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
    if (typeof updateAux === "function") { try { updateAux(); } catch (e) {} }
    if (typeof updateHUD === "function") { try { updateHUD(); } catch (e) {} }

    var c = (S && S.cfg) || {};
    var kd = null;
    try {
      if (typeof KDc === "function") kd = KDc();
      else if (Array.isArray(KD) && c && typeof c.i === "number") kd = KD[c.i];
    } catch (e) { kd = null; }

    /* 1. Thông số để tính toán */
    var paramParts = [];
    var l1 = "";
    try {
      var h = GM && typeof GM.hud === "function" ? GM.hud() : null;
      if (h && typeof h.l1 === "string") l1 = h.l1;
      else if (kd && typeof kd.h1 === "function") l1 = kd.h1(c);
      else if ($("telemetryLine1")) l1 = $("telemetryLine1").textContent || "";
    } catch (e) {}
    l1 = cleanHtml(l1).replace(/^[^0-9A-Za-zÀ-ỹΔλμρπΩ]+/, "").trim();
    if (l1) paramParts.push(l1);

    try {
      if (kd && typeof kd.info === "function") {
        var inf = kd.info(c) || [];
        inf.forEach(function (item) {
          var s = cleanHtml(item).replace(/^•\s*/, "").trim();
          if (s && paramParts.join(" ").indexOf(s) < 0) paramParts.push(s);
        });
      }
    } catch (e) {}

    var bNow = boardNow();
    bNow.forEach(function (b) {
      var s = cleanHtml(b);
      if (s && paramParts.join(" ").indexOf(s) < 0) paramParts.push(s);
    });

    var paramsText = paramParts.join(" · ");
    if (!paramsText) paramsText = "Xem các số liệu hiển thị trên thanh trạng thái phía trên màn hình.";

    /* 2. Công thức & cách tính (từ Gợi ý 1 + điều kiện vùng xanh) */
    var greenText = "";
    /* Điều kiện vùng xanh là phần thưởng của Gợi ý 2 (thường ghi luôn đáp án) → chỉ hiện khi đã mua */
    var hintLv = (S && Array.isArray(S.hints) && typeof S.stage === "number") ? (S.hints[S.stage] || 0) : 0;
    if (hintLv >= 2) try {
      if (GM && typeof GM.greenTag === "function") greenText = cleanHtml(GM.greenTag());
      else if (kd && kd.green) greenText = cleanHtml(kd.green);
    } catch (e) {}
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
    } catch (e) {}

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
            pDesc.push(label + " (từ " + p.min + " đến " + p.max + (p.unit ? " " + p.unit : "") + ")");
          } else {
            pDesc.push(label);
          }
        });
      }
    } catch (e) {}

    var chint = "";
    try {
      if (GM && typeof GM.controlHint === "function") chint = cleanHtml(GM.controlHint());
      else if (kd && kd.hint) chint = cleanHtml(kd.hint);
      else if ($("controlHint")) chint = cleanHtml($("controlHint").textContent);
    } catch (e) {}
    chint = chint.replace(/^[^\wÀ-ỹ]+/, "").trim();

    var execLabel = "Chạy thử ▶";
    try {
      if ($("executeBtnText") && $("executeBtnText").textContent.trim()) {
        execLabel = $("executeBtnText").textContent.trim();
      } else if (kd && kd.execLabel) {
        execLabel = cleanHtml(kd.execLabel);
      } else if ($("btnExecuteStage") && $("btnExecuteStage").textContent.trim()) {
        execLabel = $("btnExecuteStage").textContent.trim();
      }
    } catch (e) {}

    var actionText = "Dựa vào thông số và công thức trên, bạn hãy tính giá trị cần thiết";
    if (pDesc.length) actionText += " rồi chỉnh [" + pDesc.join(" · ") + "]";
    if (chint) actionText += " (" + chint + ")";
    actionText += ". Sau khi chỉnh xong, bấm nút «" + execLabel + "» ở góc dưới để kiểm tra kết quả!";

    return {
      paramsText: cleanHtml(paramsText),
      formulaText: cleanHtml(formulaText),
      actionText: cleanHtml(actionText),
      execLabel: execLabel,
      /* bản tách dòng cho khung Nhiệm vụ chặng */
      paramList: paramParts.map(cleanHtml).join(" · ").split(" · ").filter(function (s, i, a) { return s && a.indexOf(s) === i; }),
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

      /* Mở khóa miễn phí Gợi ý 1 (Cách lập luận & thông số) cho người chơi */
      var S = G("S");
      if (S && Array.isArray(S.hints) && typeof S.stage === "number") {
        if (!S.hints[S.stage] || S.hints[S.stage] < 1) S.hints[S.stage] = 1;
      }

      var who = L.some(function (x) { return x && x.who === "A"; }) ? "A"
              : L.some(function (x) { return x && x.who === "F"; }) ? "F"
              : (L[L.length - 1] && L[L.length - 1].who) || "A";

      bullets.clear();
      /* Chi tiết (đề cho, cần đạt, chỉnh gì) nằm trong khung Nhiệm vụ chặng tự mở – lời thoại chỉ nhắc 1 câu */
      return L.concat([{ who: who, __p: 1, text: "🎯 Khung «Nhiệm vụ chặng» ở góc dưới bên trái sẽ ghi sẵn: đề cho gì, cần đạt gì, chỉnh gì và bấm nút nào." }]);
    } catch (e) {
      return L;
    }
  }

  window.__hdlgEnrichStageLines = enrichStageLines;

  var MISSION_INNER =
    "<div class='font-extrabold text-emerald-300 mb-0.5'>🎯 Vào chơi bạn làm gì?</div>" +
    "<div>Mỗi chặng, khung <b>🎯 Nhiệm vụ chặng</b> tự mở ở góc dưới bên trái: <b>đọc đề → tính → chỉnh trên màn hình → bấm nút ▶</b>.</div>";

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
      } catch (e) {}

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
      return rawHtml;
    }
  }

  window.__hdlgEnrichIntroStory = enrichIntroStoryHtml;

  /* Bảng nổi "📋 Thông số & Nhiệm vụ" trong lúc thiết lập (setup) */
  var panelOpen = false;
  function ensureQuickGuideUI() {
    if ($("hdlgQuickGuideWrap")) return;
    if (!document.body) return;

    var st = document.createElement("style");
    st.textContent =
      "#hdlgQuickGuideWrap{position:fixed;left:12px;bottom:14px;z-index:28;max-width:min(92vw,440px);font-family:'Be Vietnam Pro','Segoe UI',system-ui,sans-serif;pointer-events:auto}" +
      "#hdlgQuickGuideBtn{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(180deg,#0f172a,#1e293b);color:#fde68a;border:2px solid #f59e0b;border-radius:999px;padding:6px 13px;font-size:12px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.55);cursor:pointer}" +
      "#hdlgQuickGuideBtn:hover{filter:brightness(1.12)}" +
      "#hdlgQuickGuideCard{display:none;margin-bottom:8px;background:rgba(9,18,36,.96);color:#f1f5f9;border:2px solid #38bdf8;border-radius:16px;padding:11px 13px;font-size:12px;line-height:1.48;box-shadow:0 12px 30px rgba(0,0,0,.7);backdrop-filter:blur(8px);max-height:52vh;overflow-y:auto}" +
      "#hdlgQuickGuideCard.open{display:block}" +
      ".hdlg-qg-sec{margin-bottom:7px}.hdlg-qg-sec:last-child{margin-bottom:0}" +
      ".hdlg-qg-lbl{font-weight:800;display:block;margin-bottom:2px}" +
      "#hdlgQuickGuideCard ul,#hdlgQuickGuideCard ol{margin:0;padding-left:18px}#hdlgQuickGuideCard ul{list-style:disc}#hdlgQuickGuideCard ol{list-style:decimal}#hdlgQuickGuideCard li{margin:1px 0}";
    document.head.appendChild(st);

    var wrap = document.createElement("div");
    wrap.id = "hdlgQuickGuideWrap";
    wrap.innerHTML =
      "<div id='hdlgQuickGuideCard'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;border-bottom:1px solid rgba(148,163,184,.25);padding-bottom:4px'>" +
          "<strong id='hdlgQGTitle' style='color:#38bdf8;font-size:13px'>🎯 Nhiệm vụ chặng</strong>" +
          "<button type='button' id='hdlgQuickGuideClose' aria-label='Thu gọn' style='background:none;border:0;color:#94a3b8;font-weight:900;font-size:14px;cursor:pointer'>✕</button>" +
        "</div>" +
        "<div id='hdlgQGBody'></div>" +
      "</div>" +
      "<button type='button' id='hdlgQuickGuideBtn'>🎯 Nhiệm vụ chặng</button>";
    document.body.appendChild(wrap);

    $("hdlgQuickGuideBtn").addEventListener("click", function () {
      panelOpen = !panelOpen;
      updateQuickGuidePanel();
    });
    $("hdlgQuickGuideClose").addEventListener("click", function () {
      panelOpen = false;
      var card = $("hdlgQuickGuideCard");
      if (card) card.classList.remove("open");
    });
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
      var sec = function (color, label, inner) { return "<div class='hdlg-qg-sec'><span class='hdlg-qg-lbl' style='color:" + color + "'>" + NUM[no++] + " " + label + "</span>" + inner + "</div>"; };
      var steps = g.controls.map(function (c) { return "Chỉnh " + c; });
      if (g.controlHint) steps.push("Cách chỉnh: " + g.controlHint);
      steps.push("Bấm nút «" + g.execLabel + "» ở dưới màn hình để kiểm tra.");
      var stage = $("stageTitleLabel") ? cleanHtml($("stageTitleLabel").textContent).replace(/[▼▾]/g, "").trim() : "";
      if ($("hdlgQGTitle")) $("hdlgQGTitle").textContent = "🎯 Nhiệm vụ " + (stage || "chặng");
      if ($("hdlgQGBody")) $("hdlgQGBody").innerHTML =
        sec("#fcd34d", "Đề cho", g.paramList.length ? "<ul>" + lis(g.paramList) + "</ul>" : "<div>" + esc(g.paramsText) + "</div>") +
        (g.green ? sec("#4ade80", "Điều kiện đạt (Gợi ý 2 đã mua)","<div>" + esc(g.green) + "</div>") : "") +
        (g.hint ? sec("#c084fc", "Gợi ý cách tính", "<div>" + esc(g.hint) + "</div>") : "") +
        sec("#38bdf8", "Việc của bạn", "<ol>" + lis(steps) + "</ol>");
      var card = $("hdlgQuickGuideCard");
      if (card) card.classList.toggle("open", !!panelOpen);
      if (window.HDLGMath && typeof window.HDLGMath.render === "function" && card) {
        window.HDLGMath.render(card);
      }
    } catch (e) {}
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
      } catch (e) {}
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
        return;
      }
      var S = G("S");
      var key = ($("stageTitleLabel") ? $("stageTitleLabel").textContent : "") + "|" + (S && S.stage);
      if (key !== lastStageKey) { lastStageKey = key; panelOpen = true; }
      setTimeout(updateQuickGuidePanel, 60); /* chờ game vẽ xong bảng số liệu của chặng */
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
