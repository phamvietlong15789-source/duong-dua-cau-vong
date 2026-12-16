// Kiểm tra bộ nhận cú vung golf ĐƠN GIẢN (bản 2.1): tay lên cao rồi vung xuống thật nhanh = đánh; cú gạt = lắc tay nhẹ ở thấp.
// Điểm khớp mô phỏng ở 30 / 15 / 10 khung hình mỗi giây: quay mặt, đứng nghiêng (chặt từ trên xuống), một tay, thuận tay trái,
// vung ngang, mất dấu tay giữa cú vung; và các động tác KHÔNG được tính.
import { MotionTracker } from '../src/motion/tracker.js';
import { GolfSwing, encodeSwing, decodeSwing, blankSwing } from '../src/motion/swing.js';

const BASE = {
  0: [0.5, 0.22], 11: [0.56, 0.33], 12: [0.44, 0.33], 13: [0.58, 0.44], 14: [0.42, 0.44],
  15: [0.585, 0.54], 16: [0.415, 0.54], 23: [0.54, 0.55], 24: [0.46, 0.55],
  25: [0.535, 0.71], 26: [0.465, 0.71], 27: [0.535, 0.87], 28: [0.465, 0.87],
};
const S = 0.22, SY = 0.33;
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / Math.sqrt(0.5); };
const mj = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (10 - 15 * u + 6 * u * u); };
const toImg = (X, Y) => [0.5 - X * S, SY + Y * S];
const R = 0.95;
const onArc = (th) => [R * Math.sin(th), R * Math.cos(th)];
const REST = { L: [-0.4, 0.95], R: [0.4, 0.95] }; // tay buông hai bên

// hands(t) → { L: [x, y] | null, R: [x, y] | null } (null = mất dấu tay ấy); mặc định tay buông
function run(hands, { fps = 30, dur = 5, noise = 0.003, sens = 'normal' } = {}) {
  const tr = new MotionTracker(), sw = new GolfSwing();
  sw.setSensitivity(sens);
  const log = { n: 0, big: 0, small: 0, low: 0, v: [], kinds: [], side: [], at: [] };
  let s0 = 0;
  const total = Math.round((1.5 + dur) * fps);
  for (let f = 0; f <= total; f++) {
    const t = f / fps - 1.5;
    const P = {};
    for (const k in BASE) P[k] = [...BASE[k]];
    const h = hands(Math.max(0, t)); // trước lúc bắt đầu: đứng yên ở tư thế đầu tiên
    const L = h.L === undefined ? REST.L : h.L, Rr = h.R === undefined ? REST.R : h.R;
    const vis = {};
    if (L) P[15] = toImg(L[0], L[1]); else vis[15] = 0.05;
    if (Rr) P[16] = toImg(Rr[0], Rr[1]); else vis[16] = 0.05;
    const lms = [];
    for (let i = 0; i < 33; i++) { const v = P[i] || [0.5, 0.5]; lms.push({ x: v[0] + gauss() * noise, y: v[1] + gauss() * noise, z: 0, visibility: vis[i] != null ? vis[i] : P[i] ? 0.95 : 0.1 }); }
    const ms = (f / fps) * 1000;
    tr.update(lms, ms);
    const s = sw.update(lms, tr, ms);
    if (s.seq !== s0) {
      s0 = s.seq; log.n++; log[s.kind]++; log.kinds.push(s.kind); log.v.push(+s.v.toFixed(2)); log.side.push(s.side); log.at.push(+t.toFixed(2));
    }
  }
  return log;
}
const both = (fn) => (t) => { const p = fn(t); return p ? { L: [p[0] - 0.07, p[1]], R: [p[0] + 0.07, p[1]] } : {}; };
// cú vung golf quay mặt vào màn hình: lấy đà 0,7 giây lên tới góc thTop, dừng 0,15 giây, vung + vung theo Td giây
const golf = (Td, { side = 1, thTop = 2.3, thEnd = -2.0, t0 = 1.0, ret = true } = {}) => (t) => {
  if (t < t0) return onArc(0);
  if (t < t0 + 0.7) return onArc(side * thTop * mj((t - t0) / 0.7));
  if (t < t0 + 0.85) return onArc(side * thTop);
  if (t < t0 + 0.85 + Td) return onArc(side * (thTop + (thEnd - thTop) * mj((t - t0 - 0.85) / Td)));
  if (t < t0 + 1.45 + Td || !ret) return onArc(side * thEnd);
  return onArc(side * thEnd * (1 - mj((t - t0 - 1.45 - Td) / 1.4))); // hạ tay từ từ về chỗ cũ
};
const bottomAt = (Td, thTop = 2.3, thEnd = -2.0) => { // lúc tay qua đáy vòng vung
  for (let u = 0; u <= 1; u += 0.001) if (thTop + (thEnd - thTop) * mj(u) <= 0) return 1.85 + u * Td;
  return 9;
};

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };

for (const fps of [30, 15, 10]) {
  console.log(`\n== ${fps} khung hình/giây ==`);
  const strong = run(both(golf(0.5)), { fps }), mid = run(both(golf(0.85)), { fps }), soft = run(both(golf(1.5)), { fps });
  check('Quay mặt, hai tay, vung mạnh: nhận 1 cú lớn', strong.big === 1 && strong.n === 1, JSON.stringify(strong.v));
  check('Quay mặt, hai tay, vung vừa: nhận 1 cú lớn', mid.big === 1 && mid.n === 1, JSON.stringify(mid.v));
  check('Quay mặt, hai tay, vung nhẹ: nhận 1 cú lớn', soft.big === 1 && soft.n === 1, JSON.stringify(soft.v));
  check('Tốc độ đo được tăng theo độ mạnh của cú vung', strong.v[0] > mid.v[0] && mid.v[0] > soft.v[0], `${strong.v[0]} > ${mid.v[0]} > ${soft.v[0]}`);
  const lag = strong.at[0] - bottomAt(0.5);
  check('Nhận ngay quanh lúc tay vung qua đáy (không trễ)', lag > -0.15 && lag < 0.2, `lệch ${lag.toFixed(2)} giây`);
  const one = run((t) => ({ R: golf(0.7)(t) }), { fps });
  check('Chỉ vung MỘT tay (tay kia buông): vẫn nhận', one.big === 1, JSON.stringify(one.v));
  const chop = run(both((t) => (t < 1 ? [0.05, 0.95] : t < 1.7 ? [0.05 + 0.15 * mj((t - 1) / 0.7), 0.95 - 1.75 * mj((t - 1) / 0.7)] : t < 1.85 ? [0.2, -0.8] : t < 2.35 ? [0.2 - 0.15 * mj((t - 1.85) / 0.5), -0.8 + 1.75 * mj((t - 1.85) / 0.5)] : [0.05, 0.95])), { fps });
  check('ĐỨNG NGHIÊNG (tay giơ thẳng lên sau đầu rồi bổ xuống): vẫn nhận', chop.big === 1, JSON.stringify(chop.v));
  const lefty = run(both(golf(0.7, { side: -1 })), { fps });
  check('Thuận tay trái (lấy đà sang trái màn hình): vẫn nhận, đúng bên', lefty.big === 1 && lefty.side[0] === -1, JSON.stringify(lefty.side));
  const flat = run(both((t) => (t < 1 ? [0.8, 0.65] : t < 1.35 ? [0.8 - 1.6 * mj((t - 1) / 0.35), 0.65] : [-0.8, 0.65])), { fps });
  check('Vung ngang thật nhanh ở ngang bụng (không giơ cao): vẫn nhận', flat.big === 1, JSON.stringify(flat.v));
  const half = run(both(golf(0.6, { thTop: 1.2, thEnd: -1.0 })), { fps });
  check('Vung nửa vòng (tay chỉ lên ngang hông): vẫn nhận', half.big === 1, JSON.stringify(half.v));
  // camera mất dấu tay đúng đoạn vung nhanh nhất (tay mờ): tay biến mất khi góc vung trong khoảng ±1,3 radian
  const blur = run((t) => {
    const p = golf(0.5)(t); const th = Math.atan2(p[0], p[1]);
    if (t > 1.85 && t < 1.85 + 0.5 && Math.abs(th) < 1.3) return { L: null, R: null };
    return { L: [p[0] - 0.07, p[1]], R: [p[0] + 0.07, p[1]] };
  }, { fps });
  check('Camera mất dấu tay ở đoạn vung nhanh nhất: vẫn nhận', blur.big === 1, JSON.stringify(blur.v));
  // giơ tay lên quá đầu ra khỏi khung hình 1,5 giây (camera không thấy tay) rồi mới bổ xuống
  const outTop = run((t) => {
    if (t < 1) return { L: [-0.07, 0.95], R: [0.07, 0.95] };
    if (t < 1.5) { const u = mj((t - 1) / 0.5), y = 0.95 - 1.6 * u; return y < -0.5 ? { L: null, R: null } : { L: [-0.07, y], R: [0.07, y] }; }
    if (t < 3.0) return { L: null, R: null };
    if (t < 3.4) { const u = mj((t - 3.0) / 0.4), y = -0.65 + 1.6 * u; return y < -0.5 ? { L: null, R: null } : { L: [-0.07 + 0.1 * u, y], R: [0.07 + 0.1 * u, y] }; }
    return { L: [0.03, 0.95], R: [0.17, 0.95] };
  }, { fps });
  check('Giơ tay ra khỏi khung hình 1,5 giây rồi mới bổ xuống: vẫn nhận', outTop.big === 1, JSON.stringify(outTop.v));
  for (const [sens, name] of [['low', 'thấp'], ['high', 'cao']]) {
    const a = run(both(golf(1.2)), { fps, sens }), b = run(both((t) => [0.1 * Math.sin(t * 2.5), 0.95]), { fps, sens });
    check(`Độ nhạy ${name}: vung nhẹ vẫn nhận, đứng đung đưa không tính`, a.big === 1 && b.n === 0, JSON.stringify(a.v));
  }
  const two = run(both((t) => (t < 4.2 ? golf(0.7)(t) : golf(0.7, { t0: 4.4 })(t))), { fps, dur: 8 });
  check('Vung 2 lần cách nhau vài giây: nhận đủ 2 cú', two.big === 2, JSON.stringify(two.at));
  const ret = run(both(golf(0.8)), { fps, dur: 6 });
  check('Vung xong hạ tay từ từ về chỗ cũ: chỉ tính 1 cú', ret.n === 1, JSON.stringify(ret.kinds));

  // cú gạt trên green: tay buông thấp, lắc nhẹ
  const putt = (D, T) => both((t) => (t < 1 ? [0, R] : t < 1 + T ? [D * mj((t - 1) / T), R - 0.04 * mj((t - 1) / T)] : t < 1.1 + T ? [D, R - 0.04] : t < 1.1 + 2 * T ? [D * (1 - 2 * mj((t - 1.1 - T) / T)), R - 0.04] : [-D, R]));
  const p1 = run(putt(0.3, 0.6), { fps }), p2 = run(putt(0.5, 0.45), { fps }), p3 = run(putt(0.2, 0.8), { fps });
  check('Lắc tay nhẹ ở thấp (gạt): nhận đúng 1 cú nhỏ, không phải cú lớn', p1.small === 1 && p1.big === 0, JSON.stringify(p1.kinds) + ' ' + JSON.stringify(p1.v));
  check('Gạt mạnh hơn (tay đi xa, nhanh): tốc độ lớn hơn', p2.n >= 1 && p2.v[0] > p1.v[0], `${p2.kinds} ${p2.v} > ${p1.v}`);
  check('Gạt rất nhẹ (tay lắc 0,2 thân): vẫn nhận cú nhỏ', p3.small === 1, JSON.stringify(p3.v));
  const pone = run((t) => { const p = putt(0.3, 0.5)(t); return { R: p.R }; }, { fps });
  check('Gạt bằng một tay: vẫn nhận cú nhỏ', pone.small === 1 && pone.big === 0, JSON.stringify(pone.v));
  // chỉ đưa tay từ chỗ này sang chỗ khác: không phải cú gạt
  const grip = run((t) => { const u = mj((t - 1) / 0.45); return { L: [-0.4 + 0.33 * u, 0.95], R: [0.4 - 0.33 * u, 0.95] }; }, { fps });
  check('Buông tay rồi chụm tay lại trước bụng: không có cú nào', grip.n === 0, JSON.stringify(grip.kinds));
  const grip2 = run((t) => { const u = mj((t - 1) / 0.45) - mj((t - 1.8) / 0.45); return { L: [-0.4 + 0.33 * u, 0.95], R: [0.4 - 0.33 * u, 0.95] }; }, { fps });
  check('Chụm tay lại rồi buông ra ngay: không có cú nào', grip2.n === 0, JSON.stringify(grip2.kinds));
  const gripSwing = run((t) => {
    if (t < 1) return {};
    if (t < 1.45) { const u = mj((t - 1) / 0.45); return { L: [-0.4 + 0.33 * u, 0.95], R: [0.4 - 0.33 * u, 0.95] }; }
    return both(golf(0.7, { t0: 1.6 }))(t);
  }, { fps });
  check('Buông tay → chụm tay → vung luôn: chỉ 1 cú lớn, không có cú nhỏ nào trước đó', gripSwing.n === 1 && gripSwing.big === 1, JSON.stringify(gripSwing.kinds));
  const shift = run(both((t) => [0.45 * mj((t - 1) / 0.5), 0.95 - 0.1 * mj((t - 1) / 0.5)]), { fps });
  check('Dời hai tay sang một bên rồi đứng yên: không có cú nào', shift.n === 0, JSON.stringify(shift.kinds));
  // vung nhanh mà tay không lên cao: cú nhỏ (game nhắc đưa tay cao hơn), không phải cú lớn
  const lowS = run(both((t) => [-0.6 * mj((t - 1) / 0.25), 0.95 - 0.05 * mj((t - 1) / 0.25)]), { fps });
  check('Vung nhanh ở ngang bụng một chiều: cú "thấp" (để nhắc đưa tay cao hơn)', lowS.low === 1 && lowS.n === 1 && lowS.v[0] >= 1.5, JSON.stringify(lowS.kinds) + ' ' + JSON.stringify(lowS.v));
  // tay chỉ lên tới bụng trên (chưa tới ngực) rồi bổ thẳng xuống nhanh: cú nhỏ (nhắc đưa tay cao hơn)
  const lowUp = run(both((t) => (t < 1 ? [0.3, 0.95] : t < 1.5 ? [0.3, 0.95 - 0.55 * mj((t - 1) / 0.5)] : t < 1.7 ? [0.3, 0.4] : [0.3 - 0.1 * mj((t - 1.7) / 0.2), 0.4 + 0.55 * mj((t - 1.7) / 0.2)])), { fps });
  check('Tay chỉ lên tới bụng trên rồi bổ xuống nhanh: cú "thấp" (nhắc đưa tay cao hơn)', lowUp.low === 1 && lowUp.big === 0, JSON.stringify(lowUp.kinds) + ' ' + JSON.stringify(lowUp.v));
  // còn vung chéo qua người từ bụng trên xuống bên kia thì đủ là một cú vung
  const lowX = run(both((t) => (t < 1 ? [0, 0.95] : t < 1.5 ? [0.3 * mj((t - 1) / 0.5), 0.95 - 0.55 * mj((t - 1) / 0.5)] : t < 1.7 ? [0.3, 0.4] : [0.3 - 0.8 * mj((t - 1.7) / 0.3), 0.4 + 0.55 * mj((t - 1.7) / 0.3)])), { fps });
  check('Vung chéo qua người từ bụng trên xuống bên kia: tính là cú lớn', lowX.big === 1, JSON.stringify(lowX.kinds) + ' ' + JSON.stringify(lowX.v));

  // những động tác KHÔNG được tính là cú lớn
  const none = (name, fn, opt = {}) => { const r = run(fn, { fps, ...opt }); check(name, r.big === 0, r.big ? JSON.stringify(r.v) : ''); return r; };
  const st = none('Đứng yên tay buông: không có cú nào', () => ({}));
  check('Đứng yên tay buông: cả cú nhỏ cũng không có', st.n === 0);
  none('Chụm tay đứng yên trước bụng: không có cú lớn', both(() => onArc(0)));
  none('Giơ tay lên từ từ rồi hạ xuống từ từ (vươn vai): không có cú lớn', both((t) => (t < 1 ? [0, 0.95] : t < 2.5 ? [0, 0.95 - 1.5 * mj((t - 1) / 1.5)] : t < 3.5 ? [0, -0.55] : [0, -0.55 + 1.5 * mj((t - 3.5) / 1.6)])));
  none('Vẫy tay trên cao: không có cú lớn', (t) => ({ R: [0.5 + 0.35 * Math.sin(t * 7), -0.7] }));
  none('Chạy tại chỗ đánh tay: không có cú lớn', (t) => ({ L: [-0.42 + 0.08 * Math.sin(t * 11), 0.72 + 0.2 * Math.sin(t * 11)], R: [0.42 - 0.08 * Math.sin(t * 11), 0.72 - 0.2 * Math.sin(t * 11)] }));
  none('Vỗ tay trước ngực: không có cú lớn', both((t) => [0, 0.42 + 0.03 * Math.sin(t * 9)]));
  none('Đung đưa tay nhè nhẹ: không có cú lớn', both((t) => [0.12 * Math.sin(t * 2.2), 0.95]));
}

console.log('\n== Gói tin điện thoại → TV ==');
{
  const s = { seen: true, phase: 'up', x: -0.42, y: 0.77, side: -1, seq: 5, v: 7.31, amp: 0.83, lift: 1.12, slow: 0, kind: 'small' };
  const back = decodeSwing(encodeSwing(s));
  check('Mã hoá rồi giải mã ra đúng như cũ', JSON.stringify({ ...back, why: undefined }) === JSON.stringify({ ...s, why: undefined }), JSON.stringify(encodeSwing(s)));
  check('Gói thiếu (trang điện thoại bản cũ) thì coi như chưa thấy tay', JSON.stringify(decodeSwing(undefined)) === JSON.stringify(blankSwing()));
  const old = decodeSwing([1, 4, 0, 90, 1, 3, 500, 80, 100, 0]);
  check('Gói của trang điện thoại bản 2.0 (10 số) vẫn đọc được, coi là cú lớn', old.seq === 3 && old.kind === 'big' && old.v === 5);
}

console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nTẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
