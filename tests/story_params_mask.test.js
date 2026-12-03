// Chạy: node tests/story_params_mask.test.js — kiểm tra Gợi ý 1 chỉ che kết quả, giữ công thức & số liệu đề cho
const fs = require("fs"), assert = require("assert");
const src = fs.readFileSync(__dirname + "/../public/games/story-params.js", "utf8");
const window = {};
eval(src.slice(src.indexOf("  var NUM ="), src.indexOf("  window.__hdlgMaskResults")) + ";globalThis.mask = maskResults;");
const cases = [
  ["R = 6²/1 = 36 Ω", "R = 6²/1 = ? Ω"],
  ["Fms = μmg = 0,3·300·3,7 = 333 N.", "Fms = μmg = 0,3·300·3,7 = ? N."],
  ["0,9·6 ≤ 220/n ≤ 1,1·6 ⇒ 34 ≤ n ≤ 40.", "0,9·6 ≤ 220/n ≤ 1,1·6 ⇒ ? ≤ n ≤ ?."],
  ["Ví dụ B = 0,32 T ⇒ U ≈ 3.078 V.", "Ví dụ B = 0,32 T ⇒ U ≈ ? V."],
  ["l = g/(4π²f²) = 9,8/(39,5·0,4²) ≈ 1,55 m", "l = g/(4π²f²) = 9,8/(39,5·0,4²) ≈ ? m"],
  ["n ≥ 2·10,49/6 = 3,5, tức n nhỏ nhất là 4.", "n ≥ 2·10,49/6 = ?, tức n nhỏ nhất là ?."],
  ["I = Iđm = 0,4 A", "I = Iđm = 0,4 A"],                 // số liệu đề cho: giữ
  ["I<sub>đm</sub> = 0,4 A", "I<sub>đm</sub> = 0,4 A"],
  ["Từ I = U/R ⇒ U = I·R.", "Từ I = U/R ⇒ U = I·R."],       // công thức: giữ
  ["Muốn v nằm trong 21…23 m/s khi s = 140 m", "Muốn v nằm trong 21…23 m/s khi s = 140 m"], // đơn vị m/s không phải phép chia
  ["d² − L·d + L·f = 0 ⇒ d = (L ± √(L² − 4Lf))/2", "d² − L·d + L·f = 0 ⇒ d = (L ± √(L² − 4Lf))/2"],
  ["Muốn dừng đúng cửa: v·t = 120.", "Muốn dừng đúng cửa: v·t = 120."],
  ["Từ k·v/(2l) = 440 ⇒ v = 2l·f/k", "Từ k·v/(2l) = ? ⇒ v = 2l·f/k"],
  ["a phải từ 2s/T₂² = 0,278 đến", "a phải từ 2s/T₂² = ? đến"],
];
for (const [inp, want] of cases) assert.strictEqual(mask(inp), want, inp);
console.log("OK", cases.length, "cases");
