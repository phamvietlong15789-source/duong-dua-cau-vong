// Kiểm tra bộ nhận động tác tay (quăng cần, giật cần, quay máy câu) bằng điểm khớp mô phỏng, ở 30 / 15 / 10 khung hình mỗi giây
import { MotionTracker } from '../src/motion/tracker.js';
import { ArmGestures, encodeArm, decodeArm, blankArm } from '../src/motion/arms.js';

const BASE = {
  0: [0.5, 0.22], 11: [0.56, 0.33], 12: [0.44, 0.33], 13: [0.58, 0.44], 14: [0.42, 0.44],
  15: [0.585, 0.54], 16: [0.415, 0.54], 23: [0.54, 0.55], 24: [0.46, 0.55],
  25: [0.535, 0.71], 26: [0.465, 0.71], 27: [0.535, 0.87], 28: [0.465, 0.87],
};
const S = 0.22, SY = 0.33; // chiều dài thân và độ cao vai của người mẫu
let seed = 11;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / Math.sqrt(0.5); };
const mj = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (10 - 15 * u + 6 * u * u); }; // chuyển động mượt (minimum jerk)
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const REST = [0.415, 0.54];
const yAt = (k) => SY + k * S; // k thân dưới vai

// path(t) → vị trí cổ tay phải của bé (ảnh gốc, chưa lật gương); run: vừa chạy tại chỗ
function run(path, { fps = 30, dur = 4, noise = 0.0035, extra = null } = {}) {
  const tr = new MotionTracker(), ar = new ArmGestures();
  const log = { cast: 0, pows: [], aims: [], hook: 0, reelMax: 0, reelAvg: 0, upT: 0, n: 0 };
  let c0 = 0, h0 = 0;
  const total = Math.round((1.5 + dur) * fps);
  for (let f = 0; f <= total; f++) {
    const t = f / fps - 1.5;
    const P = {};
    for (const k in BASE) P[k] = [...BASE[k]];
    if (t >= 0) {
      const w = path(t);
      if (w) { P[16] = w; P[14] = mix(BASE[12], w, 0.5); }
      if (extra) extra(t, P);
    }
    const lms = [];
    for (let i = 0; i < 33; i++) { const v = P[i] || [0.5, 0.5]; lms.push({ x: v[0] + gauss() * noise, y: v[1] + gauss() * noise, z: 0, visibility: P[i] ? 0.95 : 0.1 }); }
    const ms = (f / fps) * 1000;
    tr.update(lms, ms);
    const a = ar.update(lms, tr, ms);
    if (a.castSeq !== c0) { c0 = a.castSeq; log.cast++; log.pows.push(+a.castPow.toFixed(2)); log.aims.push(+a.castAim.toFixed(2)); }
    if (a.hookSeq !== h0) { h0 = a.hookSeq; log.hook++; }
    if (t >= 0) { log.reelMax = Math.max(log.reelMax, a.reel); log.reelAvg += a.reel; log.n++; if (a.up) log.upT += 1 / fps; }
  }
  log.reelAvg /= Math.max(1, log.n);
  return log;
}

// giơ tay lên (0,6 giây), giữ 0,5 giây, vung xuống trong T giây
const TOP = [0.40, yAt(-1.2)], DOWN = [0.43, yAt(0.3)];
const castPath = (T, top = TOP) => (t) => {
  if (t < 0.6) return mix(REST, top, mj(t / 0.6));
  if (t < 1.1) return top;
  if (t < 1.1 + T) return mix(top, DOWN, mj((t - 1.1) / T));
  return DOWN;
};
const hookPath = (T) => (t) => (t < 1 ? [0.415, yAt(0.85)] : mix([0.415, yAt(0.85)], [0.42, yAt(-0.15)], mj((t - 1) / T)));
const reelPath = (r, hz) => (t) => [0.40 + r * S * Math.cos(2 * Math.PI * hz * t), yAt(0.55) + r * S * Math.sin(2 * Math.PI * hz * t)];

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };

for (const fps of [30, 15, 10]) {
  console.log(`\n== ${fps} khung hình/giây ==`);
  const strong = run(castPath(0.26), { fps }), mid = run(castPath(0.42), { fps }), soft = run(castPath(0.75), { fps });
  check('Quăng mạnh: nhận 1 lần, lực lớn', strong.cast === 1 && strong.pows[0] >= 0.85, JSON.stringify(strong.pows));
  check('Quăng vừa: nhận 1 lần, lực vừa', mid.cast === 1 && mid.pows[0] > 0.35 && mid.pows[0] < 0.8, JSON.stringify(mid.pows));
  check('Quăng nhẹ: nhận 1 lần, lực nhỏ', soft.cast === 1 && soft.pows[0] <= 0.32, JSON.stringify(soft.pows));
  check('Lực tăng theo độ mạnh của cú vung', strong.pows[0] > mid.pows[0] && mid.pows[0] > soft.pows[0]);
  check('Có nhận “đang giơ cần” trước khi quăng', strong.upT > 0.4, strong.upT.toFixed(2) + ' giây');
  const aL = run(castPath(0.4, [0.52, yAt(-1.2)]), { fps }), aR = run(castPath(0.4, [0.27, yAt(-1.1)]), { fps });
  check('Ngắm: tay đưa sang trái → lệch trái, sang phải → lệch phải', aL.cast === 1 && aR.cast === 1 && aL.aims[0] < -0.5 && aR.aims[0] > 0.5 && Math.abs(strong.aims[0]) < 0.35, `${aL.aims} / ${strong.aims} / ${aR.aims}`);
  const hk = run(hookPath(0.22), { fps }), hkSlow = run(hookPath(1.4), { fps });
  check('Giật cần nhanh: nhận 1 lần, không lẫn với quăng', hk.hook === 1 && hk.cast === 0, `giật ${hk.hook}, quăng ${hk.cast}`);
  check('Giơ tay chậm rãi: không tính là giật', hkSlow.hook === 0 && hkSlow.cast === 0);
  const r1 = run(reelPath(0.25, 2), { fps }), r2 = run(reelPath(0.18, 1.5), { fps }), r3 = run(reelPath(0.3, 2.5), { fps });
  check('Quay tay vòng vừa (2 vòng/giây): tính là quay', r1.reelAvg > 0.4 && r1.cast === 0, 'mức ' + r1.reelAvg.toFixed(2));
  check('Quay tay vòng nhỏ, chậm: vẫn nhận', r2.reelAvg > 0.08 && r2.reelAvg < r1.reelAvg, 'mức ' + r2.reelAvg.toFixed(2));
  check('Quay tay vòng to, nhanh: mức cao nhất', r3.reelAvg > 0.75 && r3.cast === 0, 'mức ' + r3.reelAvg.toFixed(2));
  const still = run(() => null, { fps });
  check('Đứng yên: không có gì', still.cast === 0 && still.hook === 0 && still.reelMax < 0.05);
  const jog = run((t) => [0.415, 0.54 - 0.06 * Math.max(0, Math.sin(2 * Math.PI * 2.5 * t))], { fps, extra: (t, P) => { P[15][1] -= 0.06 * Math.max(0, -Math.sin(2 * Math.PI * 2.5 * t)); } });
  check('Chạy tại chỗ đánh tay: không quăng, không giật', jog.cast === 0 && jog.hook === 0, 'quay ' + jog.reelAvg.toFixed(2));
  const lower = run((t) => (t < 0.6 ? mix(REST, TOP, mj(t / 0.6)) : t < 1.2 ? TOP : mix(TOP, DOWN, mj((t - 1.2) / 1.8))), { fps });
  check('Hạ tay xuống chậm: không tính là quăng', lower.cast === 0);
  const two = run((t) => (t < 2.2 ? castPath(0.35)(t) : castPath(0.35)(t - 2.2)), { fps, dur: 5 });
  check('Quăng 2 lần liên tiếp: nhận đủ 2', two.cast === 2, JSON.stringify(two.pows));
}
console.log('\n== Gói gửi từ điện thoại sang TV ==');
{
  const a = { up: true, aim: -0.37, hand: 0, castSeq: 12, castPow: 0.83, castAim: 0.41, hookSeq: 7, reel: 0.66 };
  const b = decodeArm(JSON.parse(JSON.stringify(encodeArm(a))));
  check('Mã hoá rồi giải mã ra đúng như cũ', JSON.stringify(a) === JSON.stringify(b), JSON.stringify(encodeArm(a)));
  check('Gói thiếu (trang điện thoại bản cũ) thì coi như không có động tác tay', JSON.stringify(decodeArm(undefined)) === JSON.stringify(blankArm()));
}
console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nĐỘNG TÁC TAY: TẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
