// Kiểm tra bộ nhận diện động tác bằng chuỗi điểm khớp mô phỏng (không cần camera)
import { MotionTracker } from '../src/motion/tracker.js';

const BASE = {
  0: [0.5, 0.22], 11: [0.56, 0.33], 12: [0.44, 0.33], 13: [0.58, 0.44], 14: [0.42, 0.44],
  15: [0.585, 0.54], 16: [0.415, 0.54], 23: [0.54, 0.55], 24: [0.46, 0.55],
  25: [0.535, 0.71], 26: [0.465, 0.71], 27: [0.535, 0.87], 28: [0.465, 0.87],
};
const UPPER = [0, 11, 12, 13, 14, 15, 16];
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / Math.sqrt(0.5); };
const ramp = (t, a, b, d = 0.3) => Math.max(0, Math.min(1, (t - a) / d)) * Math.max(0, Math.min(1, (b - t) / d));

function pose(t) {
  const P = {};
  for (const k in BASE) P[k] = [...BASE[k]];
  const running = (t > 2 && t < 6) || (t > 18 && t < 22);
  if (running) {
    const s = Math.sin(2 * Math.PI * 2.5 * t);
    P[25][1] -= 0.07 * Math.max(0, s); P[26][1] -= 0.07 * Math.max(0, -s);
    P[27][1] -= 0.06 * Math.max(0, s); P[28][1] -= 0.06 * Math.max(0, -s);
    P[15][1] -= 0.05 * Math.max(0, -s); P[16][1] -= 0.05 * Math.max(0, s);
    P[13][1] -= 0.02 * Math.max(0, -s); P[14][1] -= 0.02 * Math.max(0, s);
    const bob = 0.01 * Math.abs(Math.sin(2 * Math.PI * 5 * t));
    for (const k in P) P[k][1] -= bob;
  }
  // nghiêng trái (bên trái người chơi = bên phải ảnh gốc)
  const lean = ramp(t, 8, 10) - ramp(t, 10.3, 12);
  if (lean !== 0) {
    for (const k of UPPER) P[k][0] += 0.05 * lean;
    P[11][1] += 0.02 * lean; P[12][1] -= 0.02 * lean;
  }
  // nhảy
  for (const j0 of [12.5, 20.0]) {
    if (t > j0 && t < j0 + 0.45) { const u = (t - j0) / 0.45; const h = 0.08 * 4 * u * (1 - u); for (const k in P) P[k][1] -= h; }
  }
  // ngồi xổm
  const cr = ramp(t, 14.3, 15.6, 0.25);
  if (cr > 0) { for (const k of [...UPPER, 23, 24]) P[k][1] += 0.1 * cr; P[25][1] += 0.03 * cr; P[26][1] += 0.03 * cr; }
  // giơ hai tay
  if (t > 16.3 && t < 17.3) { P[15] = [0.56, 0.12]; P[16] = [0.44, 0.12]; P[13] = [0.58, 0.2]; P[14] = [0.42, 0.2]; }
  // giơ tay phải ngang ngực (con trỏ)
  if (t > 22.5) { P[16] = [0.36 - (t - 22.5) * 0.05, 0.36]; P[14] = [0.4, 0.42]; }
  const out = [];
  for (let i = 0; i < 33; i++) {
    const v = P[i] || [0.5, 0.5];
    const n = UPPER.includes(i) || i >= 23 ? 0.0035 : 0.003;
    out.push({ x: v[0] + gauss() * n, y: v[1] + gauss() * n, z: 0, visibility: P[i] ? 0.95 : 0.1 });
  }
  return out;
}

const tr = new MotionTracker();
const log = [];
let lastJ = 0, lastB = 0;
const events = [];
for (let f = 0; f <= 24 * 30; f++) {
  const t = f / 30;
  if (f === 6) tr.startCalibration();
  const s = tr.update(pose(t), t * 1000);
  if (s.jumpSeq !== lastJ) { events.push(`${t.toFixed(2)}s NHẢY`); lastJ = s.jumpSeq; }
  if (s.boostSeq !== lastB) { events.push(`${t.toFixed(2)}s TĂNG TỐC`); lastB = s.boostSeq; }
  log.push({ t, ...s });
}
const at = (t) => log[Math.round(t * 30)];
const segs = [
  ['Đứng yên 1.5s', 1.5], ['Chạy 3s', 3], ['Chạy 5.5s', 5.5], ['Đứng 7.5s', 7.5], ['Nghiêng trái 9s', 9],
  ['Thẳng lại 10.2s', 10.2], ['Nghiêng phải 11s', 11], ['Thẳng 12.3s', 12.3], ['Ngồi 15s', 15], ['Đứng dậy 15.9s', 15.9],
  ['Giơ tay 16.8s', 16.8], ['Chạy 19s', 19], ['Chạy 21s', 21], ['Tay phải 23s', 23.0], ['Tay phải 23.9s', 23.9],
];
for (const [name, t] of segs) {
  const s = at(t);
  console.log(name.padEnd(18), `run=${s.run.toFixed(2)} lane=${s.lane} crouch=${s.crouch} air=${s.air} calib=${s.calibrated} cursor=${s.cursor ? s.cursor.x.toFixed(2) + ',' + s.cursor.y.toFixed(2) : '-'} hint=${s.hint}`);
}
console.log('Sự kiện:', events.join(' | '));
console.log('Số bước:', log[log.length - 1].steps);
const crouchFrames = log.filter((s) => s.crouch).map((s) => s.t);
console.log('Ngồi từ', crouchFrames[0]?.toFixed(2), 'đến', crouchFrames[crouchFrames.length - 1]?.toFixed(2), 'số khung:', crouchFrames.length);
const laneLog = []; let ln = 0;
for (const s of log) if (s.lane !== ln) { laneLog.push(`${s.t.toFixed(2)}s→${s.lane}`); ln = s.lane; }
console.log('Đổi làn:', laneLog.join(' '));

// Kiểm tra tự động
const fail = [];
if (at(1.5).run > 0.15) fail.push('đứng yên mà vẫn chạy');
if (at(3).run < 0.6 || at(5.5).run < 0.6) fail.push('chạy tại chỗ chưa đủ mạnh');
if (at(7.5).run > 0.2) fail.push('dừng chạy chưa giảm tốc');
if (at(9).lane !== -1) fail.push('nghiêng trái chưa đổi làn');
if (at(11).lane !== 1) fail.push('nghiêng phải chưa đổi làn');
if (at(12.3).lane !== 0) fail.push('chưa về làn giữa');
if (!at(15).crouch || at(15.9).crouch) fail.push('ngồi xổm sai');
if (log[log.length - 1].jumpSeq !== 2) fail.push('số lần nhảy = ' + log[log.length - 1].jumpSeq + ' (mong đợi 2)');
if (log[log.length - 1].boostSeq !== 1) fail.push('số lần tăng tốc = ' + log[log.length - 1].boostSeq);
if (crouchFrames.some((t) => t < 14.2 || t > 15.9)) fail.push('ngồi nhầm ngoài khoảng');
if (!at(23).cursor) fail.push('không có con trỏ tay');
console.log(fail.length ? 'LỖI: ' + fail.join('; ') : 'TẤT CẢ ĐẠT ✓');
process.exit(fail.length ? 1 : 0);
