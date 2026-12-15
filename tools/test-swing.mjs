// Kiểm tra bộ nhận cú vung golf (vung mạnh, gạt nhẹ) bằng điểm khớp mô phỏng, ở 30 / 15 / 10 khung hình mỗi giây
import { MotionTracker } from '../src/motion/tracker.js';
import { GolfSwing, encodeSwing, decodeSwing, blankSwing } from '../src/motion/swing.js';

const BASE = {
  0: [0.5, 0.22], 11: [0.56, 0.33], 12: [0.44, 0.33], 13: [0.58, 0.44], 14: [0.42, 0.44],
  15: [0.585, 0.54], 16: [0.415, 0.54], 23: [0.54, 0.55], 24: [0.46, 0.55],
  25: [0.535, 0.71], 26: [0.465, 0.71], 27: [0.535, 0.87], 28: [0.465, 0.87],
};
const S = 0.22, SY = 0.33; // chiều dài thân và độ cao vai của người mẫu
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / Math.sqrt(0.5); };
const mj = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (10 - 15 * u + 6 * u * u); }; // chuyển động mượt (minimum jerk)
// toạ độ golf (gốc giữa vai, đơn vị thân, x dương = bên phải màn hình đã lật gương) → toạ độ ảnh gốc
const toImg = (X, Y) => [0.5 - X * S, SY + Y * S];
const R = 0.95; // bán kính vòng vung (vai → tay)
const onArc = (th) => [R * Math.sin(th), R * Math.cos(th)]; // th = 0: tay buông thẳng trước bụng; th > 0: sang phải màn hình

// hands(t) → [X, Y] (giữa hai tay) hoặc null (tay buông tự nhiên); gap: khoảng cách hai cổ tay (thân)
function run(hands, { fps = 30, dur = 5, noise = 0.003, gap = 0.14, apart = null } = {}) {
  const tr = new MotionTracker(), sw = new GolfSwing();
  const log = { n: 0, v: [], side: [], amp: [], lift: [], slow: 0, phases: new Set() };
  let s0 = 0;
  const total = Math.round((1.5 + dur) * fps);
  for (let f = 0; f <= total; f++) {
    const t = f / fps - 1.5;
    const P = {};
    for (const k in BASE) P[k] = [...BASE[k]];
    const h = t >= 0 ? hands(t) : null;
    if (h) {
      const g = apart ? apart(t) : gap;
      P[16] = toImg(h[0] + g / 2, h[1]); P[15] = toImg(h[0] - g / 2, h[1]); // cổ tay phải bé ở bên phải màn hình
      P[14] = [(P[12][0] + P[16][0]) / 2, (P[12][1] + P[16][1]) / 2 + 0.02]; P[13] = [(P[11][0] + P[15][0]) / 2, (P[11][1] + P[15][1]) / 2 + 0.02];
    }
    const lms = [];
    for (let i = 0; i < 33; i++) { const v = P[i] || [0.5, 0.5]; lms.push({ x: v[0] + gauss() * noise, y: v[1] + gauss() * noise, z: 0, visibility: P[i] ? 0.95 : 0.1 }); }
    const ms = (f / fps) * 1000;
    tr.update(lms, ms);
    const s = sw.update(lms, tr, ms);
    log.phases.add(s.phase);
    if (s.seq !== s0) { s0 = s.seq; log.n++; log.v.push(+s.v.toFixed(2)); log.side.push(s.side); log.amp.push(+s.amp.toFixed(2)); log.lift.push(+s.lift.toFixed(2)); }
    log.slow = s.slow;
  }
  return log;
}

// cú vung mạnh: chuẩn bị 1 giây, lấy đà Tb giây lên tới góc thTop, dừng 0,15 giây, vung xuống + vung theo trong Td giây
const fullSwing = (Td, { side = 1, thTop = 2.3, thEnd = -2.0, Tb = 0.7, t0 = 1.0, again = 0 } = {}) => (t) => {
  for (let k = 0; k <= again; k++) {
    const s0 = t0 + k * (Tb + 0.15 + Td + 2.2);
    if (t < s0) return onArc(0);
    if (t < s0 + Tb) return onArc(side * thTop * mj((t - s0) / Tb));
    if (t < s0 + Tb + 0.15) return onArc(side * thTop);
    if (t < s0 + Tb + 0.15 + Td) return onArc(side * (thTop + (thEnd - thTop) * mj((t - s0 - Tb - 0.15) / Td)));
    if (t < s0 + Tb + 0.15 + Td + 0.6) return onArc(side * thEnd);
    if (k === again) return t < s0 + Tb + 0.15 + Td + 1.2 ? onArc(side * thEnd * 0.5) : onArc(0);
  }
  return onArc(0);
};
// cú gạt: tay buông, lắc ra sau D thân rồi đưa về qua trước bụng sang bên kia (như con lắc)
const putt = (D, T, { side = 1, t0 = 1.0 } = {}) => (t) => {
  const y = R;
  if (t < t0) return [0, y];
  if (t < t0 + T) return [side * D * mj((t - t0) / T), y - 0.05 * mj((t - t0) / T)];
  if (t < t0 + T + 0.1) return [side * D, y - 0.05];
  if (t < t0 + 2 * T + 0.1) { const u = mj((t - t0 - T - 0.1) / T); return [side * D * (1 - 2 * u), y - 0.05 + 0.05 * u]; }
  return [-side * D, y];
};

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };

for (const fps of [30, 15, 10]) {
  console.log(`\n== ${fps} khung hình/giây ==`);
  const strong = run(fullSwing(0.5), { fps }), mid = run(fullSwing(0.85), { fps }), soft = run(fullSwing(1.5), { fps });
  check('Vung mạnh: nhận 1 cú', strong.n === 1, JSON.stringify(strong.v));
  check('Vung vừa: nhận 1 cú', mid.n === 1, JSON.stringify(mid.v));
  check('Vung nhẹ: nhận 1 cú', soft.n === 1, JSON.stringify(soft.v));
  check('Tốc độ đo được tăng theo độ mạnh của cú vung', strong.v[0] > mid.v[0] && mid.v[0] > soft.v[0], `${strong.v[0]} > ${mid.v[0]} > ${soft.v[0]}`);
  check('Tốc độ vung mạnh đủ lớn (trên 9 thân/giây), vung nhẹ nhỏ (dưới 6)', strong.v[0] > 9 && soft.v[0] < 6);
  check('Cú vung to: lấy đà xa và tay lên cao', strong.amp[0] > 0.5 && strong.lift[0] > 0.9, `xa ${strong.amp[0]}, cao ${strong.lift[0]}`);
  check('Bé lấy đà sang phải màn hình → tay thuận bên phải', strong.side[0] === 1);
  const lefty = run(fullSwing(0.7, { side: -1 }), { fps });
  check('Bé thuận tay trái (lấy đà sang trái): vẫn nhận, đúng bên', lefty.n === 1 && lefty.side[0] === -1, JSON.stringify(lefty.v));
  const two = run(fullSwing(0.7, { again: 1 }), { fps, dur: 8 });
  check('Vung 2 lần liên tiếp: nhận đủ 2 cú', two.n === 2, JSON.stringify(two.v));
  const half = run(fullSwing(0.6, { thTop: 1.2, thEnd: -1.0 }), { fps });
  check('Vung nửa vòng (tay ngang hông): vẫn nhận, lấy đà thấp hơn', half.n === 1 && half.lift[0] < strong.lift[0], `cao ${half.lift}`);

  const p1 = run(putt(0.3, 0.6), { fps }), p2 = run(putt(0.5, 0.5), { fps }), p3 = run(putt(0.2, 0.9), { fps });
  check('Gạt nhẹ vừa: nhận 1 cú', p1.n === 1, JSON.stringify(p1.v));
  check('Gạt mạnh hơn: tốc độ lớn hơn', p2.n === 1 && p2.v[0] > p1.v[0], `${p2.v} > ${p1.v}`);
  check('Gạt rất nhẹ (tay lắc 0,2 thân): vẫn nhận, tốc độ nhỏ', p3.n === 1 && p3.v[0] < p1.v[0], JSON.stringify(p3.v));
  check('Cú gạt chậm hơn hẳn cú vung mạnh', p2.v[0] < mid.v[0] * 0.5);

  // vung xong, hạ tay từ từ về giữa (có lúc dừng giữa chừng) để chuẩn bị cú sau: không được tính thêm cú nào
  const settle = (t) => {
    const T0 = 1.0 + 0.7 + 0.15 + 0.7; // lúc vung xong
    if (t < T0 + 0.3) return fullSwing(0.7)(Math.min(t, T0));
    if (t < T0 + 1.1) return onArc(-2.0 + 1.4 * mj((t - T0 - 0.3) / 0.8));
    if (t < T0 + 1.6) return onArc(-0.6);
    return onArc(-0.6 * (1 - mj((t - T0 - 1.6) / 0.6)));
  };
  let extra = 0;
  for (let k = 0; k < 6; k++) { const r = run(settle, { fps }); if (r.n !== 1) extra++; }
  check('Vung xong hạ tay về chỗ cũ (6 lần thử): chỉ tính đúng 1 cú', extra === 0, extra ? `${extra} lần bị tính thừa` : '');

  // những động tác KHÔNG được tính là cú đánh
  const still = run(() => onArc(0), { fps });
  check('Chụm tay đứng yên: không có cú nào', still.n === 0);
  const rest = run(() => null, { fps });
  check('Buông tay tự nhiên: không có cú nào', rest.n === 0);
  const back = run((t) => (t < 1 ? onArc(0) : t < 1.8 ? onArc(2.0 * mj((t - 1) / 0.8)) : t < 3 ? onArc(2.0) : onArc(2.0 * (1 - mj((t - 3) / 1.5)))), { fps });
  check('Lấy đà rồi hạ tay về thật chậm (không vung qua): không tính', back.n === 0);
  const wave = run((t) => [0.7 * Math.sin(t * 6), -0.6], { fps, gap: 0.12 });
  check('Hai tay vẫy qua lại trên cao: không tính', wave.n === 0);
  const apartSwing = run(fullSwing(0.7), { fps, gap: 0.9 });
  check('Hai tay dang xa nhau (không cầm gậy) vung qua lại: không tính', apartSwing.n === 0);
  const jog = run((t) => [0.35 * Math.sin(t * 15), 0.75 + 0.15 * Math.cos(t * 15)], { fps, apart: (t) => 0.75 + 0.3 * Math.sin(t * 15) });
  check('Chạy tại chỗ đánh tay: không tính', jog.n === 0);
  const sway = run((t) => [0.12 * Math.sin(t * 2.2), 0.95], { fps });
  check('Chụm tay đung đưa nhè nhẹ (dưới 0,13 thân): không tính', sway.n === 0);
}

console.log('\n== Gói tin điện thoại → TV ==');
{
  const s = { seen: true, phase: 'back', x: -0.42, y: 0.77, side: -1, seq: 5, v: 7.31, amp: 0.83, lift: 1.12, slow: 2 };
  const back = decodeSwing(encodeSwing(s));
  check('Mã hoá rồi giải mã ra đúng như cũ', JSON.stringify(back) === JSON.stringify(s), JSON.stringify(encodeSwing(s)));
  check('Gói thiếu (trang điện thoại bản cũ) thì coi như chưa thấy tay', JSON.stringify(decodeSwing(undefined)) === JSON.stringify(blankSwing()));
}

console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nTẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
