/* =========================================================================
   NÚT "VỀ TRANG CHỦ" — tự gắn vào mọi trang (trừ trang chủ), góc trên bên trái
   - Trang có sẵn nút Quay lại (#backButton / #backBtn): đặt nút 🏠 ngay cạnh nút đó, cùng kiểu dáng.
   - Trang không có (game, mô phỏng…): nút 🏠 nổi cố định ở góc trên bên trái.
   Được auth.js tự nạp; trang không dùng auth.js thì nhúng: <script src="/home-button.js" defer></script>
   ========================================================================= */
(function () {
  "use strict";
  if (window.__hdlgHomeBtn) return;
  window.__hdlgHomeBtn = true;
  try { if (window.parent !== window) return; } catch (e) { return; }      // không hiện trong iframe
  var page = (location.pathname.split("/").pop() || "").toLowerCase();
  if (page === "" || page === "index.html" || page === "index") return;    // trang chủ: không cần

  var HOME = "/index.html";
  var CSS =
    ".hdlg-home-wrap{display:inline-flex;align-items:center;gap:8px;flex:none}" +
    ".hdlg-home-wrap>*{margin:0!important}" +
    ".hdlg-home-inline{flex:none!important;min-width:36px;white-space:nowrap;display:inline-flex!important;align-items:center;justify-content:center;gap:6px;text-decoration:none;cursor:pointer}" +
    ".hdlg-home-fixed{position:fixed;z-index:9990;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));" +
      "display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 13px 0 11px;border-radius:999px;" +
      "background:rgba(10,24,56,.82);color:#eaf2ff;border:1.5px solid rgba(125,211,252,.7);" +
      "box-shadow:0 6px 18px rgba(0,0,0,.35);font:700 13px 'Segoe UI',Roboto,Arial,sans-serif;text-decoration:none;" +
      "backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:transform .15s,border-color .15s;-webkit-tap-highlight-color:transparent}" +
    ".hdlg-home-fixed:hover{transform:translateY(-1px);border-color:#fde047}" +
    ".hdlg-home-fixed .i{font-size:18px;line-height:1}" +
    "@media (max-width:700px){.hdlg-home-fixed{height:36px;width:36px;padding:0;justify-content:center}.hdlg-home-fixed .t{display:none}}" +
    ".hdlg-home-chip{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px 0 11px;border-radius:999px;flex:none;" +
      "background:rgba(10,24,56,.85);color:#eaf2ff;border:1.5px solid rgba(125,211,252,.7);font:700 13px 'Segoe UI',Roboto,Arial,sans-serif;text-decoration:none}" +
    ".hdlg-home-chip:hover{border-color:#fde047}.hdlg-home-chip .i{font-size:17px;line-height:1}" +
    "@media (max-width:700px){.hdlg-home-inline .t,.hdlg-home-chip .t{display:none}.hdlg-home-chip{width:36px;height:36px;padding:0;justify-content:center}}" +
    "body.hdlg-has-home-fixed{scroll-padding-top:56px}";

  var EXITS = ["#backButton", "#backBtn", "#btnExitGame", "#bExit", ".back-btn", "button.back"];
  function findExit() {
    for (var i = 0; i < EXITS.length; i++) {
      var els = document.querySelectorAll(EXITS[i]);
      for (var j = 0; j < els.length; j++) {
        var r = els[j].getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.top < Math.max(200, innerHeight * 0.55) && r.left < innerWidth * 0.6) return els[j];
      }
    }
    return null;
  }
  function makeBtn(cls, label) {
    var a = document.createElement("a");
    a.id = "hdlgHomeBtn"; a.href = HOME; a.title = "Về trang chủ"; a.setAttribute("aria-label", "Về trang chủ");
    a.className = cls;
    a.innerHTML = '<span class="i">🏠</span>' + (label ? '<span class="t">Trang chủ</span>' : "");
    return a;
  }
  function wrapWith(target, a, before) {
    var wrap = document.createElement("span");
    wrap.className = "hdlg-home-wrap";
    target.parentNode.insertBefore(wrap, target);
    if (before) { wrap.appendChild(a); wrap.appendChild(target); } else { wrap.appendChild(target); wrap.appendChild(a); }
  }

  var styled = false;
  function mount(final) {
    if (document.getElementById("hdlgHomeBtn")) return true;
    if (!styled) { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); styled = true; }

    // 1) Có nút Quay lại / Thoát / Về bài học ở phía trên → đặt 🏠 ngay cạnh, cùng kiểu dáng
    var back = findExit();
    if (back) {
      var hasLabel = (back.textContent || "").replace(/\s|←|‹|<|&lt;/g, "").length > 1;
      wrapWith(back, makeBtn((back.className || "") + " hdlg-home-inline", hasLabel));
      return true;
    }
    if (!final) return false;               // chờ trang (game) dựng xong giao diện rồi thử lại

    // 2) Có thanh tiêu đề sát mép trên → gắn 🏠 vào đầu thanh, không che chữ
    var hd = document.querySelector("body > header, .game-header, .topbar");
    var first = hd && hd.firstElementChild;
    if (first && hd.getBoundingClientRect().top < 20 && first.getBoundingClientRect().left < innerWidth * 0.4) {
      wrapWith(first, makeBtn("hdlg-home-chip", true), true);
      return true;
    }

    // 3) Còn lại: nút nổi cố định góc trên bên trái
    var a = makeBtn("hdlg-home-fixed", true);
    document.body.appendChild(a);
    document.body.classList.add("hdlg-has-home-fixed");
    return true;
  }
  function start() {
    if (mount(false)) return;
    var tries = 0, t = setInterval(function () {
      if (mount(++tries >= 6 && document.readyState === "complete")) clearInterval(t);
    }, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* Trong game: nạp math-format.js để hiện công thức dạng toán học (phân số dọc, căn, chỉ số) */
(function () {
  if (window.HDLGMath || !/\/games\//.test(location.pathname) || document.querySelector('script[src*="math-format.js"]')) return;
  var s = document.createElement("script"); s.src = "/games/math-format.js";
  (document.head || document.documentElement).appendChild(s);
})();

/* Trong game có thanh HUD thông số (#telemetryLine1): tự đẩy HUD xuống dưới header khi header rớt 2 dòng
   (tránh nút Kết Cục / Cốt truyện / Trang chủ đè lên thanh nhiệm vụ trên mọi cỡ màn hình) */
(function () {
  "use strict";
  if (window.__hdlgHudGuard || !/\/games\//.test(location.pathname)) return;
  window.__hdlgHudGuard = true;

  function findHudWrap(tel) {
    var cur = tel;
    while (cur && cur.parentElement && cur.parentElement !== document.body) {
      cur = cur.parentElement;
    }
    return cur && cur.parentElement === document.body ? cur : null;
  }

  function initHudGuard() {
    var tel = document.getElementById("telemetryLine1");
    if (!tel) return;
    var hudWrap = findHudWrap(tel);
    if (!hudWrap) return;

    // Thu thập các khối thanh trên cùng (body > header ở 40 game chuẩn, hoặc khối chứa btnExitGame / btnNotebook ở force_real_life_game)
    var topBars = [];
    var header = document.querySelector("body > header");
    if (header) topBars.push(header);
    ["btnExitGame", "btnNotebook"].forEach(function (id) {
      var el = document.getElementById(id);
      var topEl = el ? findHudWrap(el) : null;
      if (topEl && topEl !== hudWrap && topBars.indexOf(topEl) < 0) topBars.push(topEl);
    });
    if (!topBars.length) return;

    // Thu gọn nhẹ padding/gap header ở màn hình vừa để hạn chế rớt dòng không cần thiết
    if (!document.getElementById("hdlgHudGuardCss")) {
      var st = document.createElement("style");
      st.id = "hdlgHudGuardCss";
      st.textContent =
        "@media (max-width:1200px){" +
          "body > header{padding-left:10px!important;padding-right:10px!important;row-gap:6px!important}" +
          "body > header button,body > header .hdlg-home-inline{padding-left:10px!important;padding-right:10px!important}" +
        "}" +
        "@media (max-width:1080px){" +
          "body > header,body > header > div{gap:5px!important}" +
          "body > header button,body > header .hdlg-home-inline{padding:4px 8px!important;font-size:11.5px!important}" +
        "}";
      document.head.appendChild(st);
    }

    var stageMenu = document.getElementById("stageMenu");
    var toast = document.getElementById("toast");
    var rafId = 0;

    function applyPositions() {
      rafId = 0;
      try {
        var maxBottom = 0;
        for (var i = 0; i < topBars.length; i++) {
          var r = topBars[i].getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.top < 120 && r.bottom > maxBottom) {
            maxBottom = r.bottom;
          }
        }
        if (maxBottom <= 0) return;
        var nextTop = Math.max(64, Math.ceil(maxBottom + 8));
        hudWrap.style.top = nextTop + "px";
        if (stageMenu) stageMenu.style.top = Math.max(56, Math.ceil(maxBottom + 6)) + "px";
        if (toast) {
          var tr = hudWrap.getBoundingClientRect();
          if (tr.height > 0) toast.style.top = Math.ceil(tr.bottom + 10) + "px";
        }
      } catch (err) {
        console.warn("[HUD guard] Loi cap nhat vi tri HUD:", err);
      }
    }

    function scheduleSync() {
      if (!rafId) rafId = requestAnimationFrame(applyPositions);
    }

    applyPositions();
    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(scheduleSync);
      topBars.forEach(function (tb) { ro.observe(tb); });
      ro.observe(hudWrap);
    }
    if (typeof MutationObserver === "function") {
      var mo = new MutationObserver(scheduleSync);
      topBars.forEach(function (tb) {
        mo.observe(tb, { attributes: true, childList: true, subtree: true });
      });
    }
    window.addEventListener("resize", scheduleSync);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleSync, function (err) {
        console.warn("[HUD guard] fonts.ready warning:", err);
      });
    }
    // Đồng bộ lại sau khi home-button.js chèn xong nút Trang chủ
    setTimeout(scheduleSync, 300);
    setTimeout(scheduleSync, 900);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHudGuard);
  } else {
    initHudGuard();
  }
})();
