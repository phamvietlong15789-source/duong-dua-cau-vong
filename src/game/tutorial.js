// Màn Tập động tác: danh sách động tác game nhận được, cách chấm, mẹo khi bé chưa làm được,
// và phần làm mẫu (tư thế hình que + tư thế bạn thú) theo thời gian.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a)); // 0 → 1 khi t đi từ a tới b

// số cổ tay đang giơ cao hơn mũi (0 / 0.5 / 1) — để thanh tiến độ nhích lên khi bé mới giơ được một tay
function wristsUp(pts) {
  if (!pts || !pts[0] || pts[0][2] < 0.5) return 0;
  const head = pts[0][1];
  let n = 0;
  for (const k of [5, 6]) if (pts[k] && pts[k][2] >= 0.5 && pts[k][1] < head) n++;
  return n / 2;
}

// Mỗi động tác: tên, cách làm (sub), dùng để làm gì (use), mẹo khi chưa được (tip), cách chấm (check), tiến độ (prog)
export const TUT_STEPS = [
  {
    id: 'stand', icon: 'stand', title: 'Đứng thẳng, nhìn vào màn hình', sub: 'Đứng yên một chút để máy nhận ra bé nhé', use: 'Chuẩn bị', min: 1.4,
    check: (c) => c.calibrated && c.present, prog: (c) => c.calibProgress,
  },
  {
    id: 'run', icon: 'run', title: 'Chạy tại chỗ thật nhanh!', sub: 'Nhấc gối lên cao và đánh tay thật mạnh', use: 'Để nhân vật chạy, và dậm chân khi nhảy múa',
    tip: 'Đánh tay mạnh hơn nữa, như đang chạy thi!',
    check: (c, s, dt) => (s.acc = (s.acc || 0) + (c.run > 0.45 ? dt : 0)) > 1.2, prog: (c, s) => (s.acc || 0) / 1.2,
  },
  {
    id: 'left', icon: 'leanL', title: 'Nghiêng sang TRÁI', sub: 'Nghiêng cả người, hoặc bước một bước sang trái', use: 'Để đổi làn đường',
    tip: 'Nghiêng nhiều hơn chút nữa, hoặc bước hẳn một bước sang trái',
    check: (c) => c.lane === -1, prog: (c) => clamp(-(c.laneX || 0) / 0.5, 0, 0.9),
  },
  {
    id: 'right', icon: 'leanR', title: 'Nghiêng sang PHẢI', sub: 'Nghiêng cả người, hoặc bước một bước sang phải', use: 'Để đổi làn đường',
    tip: 'Nghiêng nhiều hơn chút nữa, hoặc bước hẳn một bước sang phải',
    check: (c) => c.lane === 1, prog: (c) => clamp((c.laneX || 0) / 0.5, 0, 0.9),
  },
  {
    id: 'jump', icon: 'jump', title: 'Bật NHẢY thật cao!', sub: 'Nhún gối xuống trước, rồi bật lên cho cả hai chân rời đất', use: 'Để nhảy qua khúc gỗ, vật cản thấp',
    tip: 'Nhún gối thật sâu, rồi bật thật mạnh nhé!',
    check: (c, s) => c.jumpSeq > s.j0,
  },
  {
    id: 'crouch', icon: 'crouch', title: 'NGỒI xổm xuống!', sub: 'Gập gối, ngồi thấp xuống rồi giữ yên một chút', use: 'Để chui qua cổng',
    tip: 'Ngồi thấp hơn nữa, như ngồi lên một cái ghế nhỏ',
    check: (c) => c.crouch,
  },
  {
    id: 'hands', icon: 'hands', title: 'Giơ 2 TAY lên cao!', sub: 'Hai tay giơ thẳng, cao hơn đầu', use: 'Để tăng tốc khi gom đủ sao',
    tip: 'Giơ cả hai tay thật thẳng, cao hơn đầu nhé!',
    check: (c, s) => c.boostSeq > s.b0, prog: (c, s, pts) => wristsUp(pts) * 0.5,
  },
];

// ---------------- Hình que mẫu ----------------
// Kích thước theo chiều cao khung (0 = mép trên, 1 = mép dưới); x tính từ giữa khung, âm = bên trái màn hình
const B = { nose: 0.22, sh: 0.345, hip: 0.55, ank: 0.88, shw: 0.078, hipw: 0.046, up: 0.115, lo: 0.105, thigh: 0.165 };
export const GROUND_Y = 0.905;

// q: drop (hạ hông, gập gối 0..1), lift (bật khỏi mặt đất), lean (nghiêng thân, rad; âm = sang trái màn hình), shift (dịch hông),
//    armL/armR (góc giơ tay: 0 = buông, PI = thẳng lên), elL/elR (gập khuỷu, tay đưa vào trước ngực 0..1),
//    kneeL/kneeR (nhấc gối khi chạy 0..1), tuck (co chân khi bay 0..1),
//    kickL/kickR (đá thẳng chân sang bên 0..1), bow (cúi người, vai hạ xuống gần hông 0..1) — hai mục sau dùng cho màn nhảy mức Vừa / Khó
// Trả về 13 điểm [x, y, hiện] theo thứ tự TRACKED (mũi, vai T/P, khuỷu T/P, cổ tay T/P, hông T/P, gối T/P, cổ chân T/P), đã lật gương
export function stickPoints(q, aspect = 4 / 3) {
  const drop = q.drop || 0, lift = q.lift || 0, th = q.lean || 0, shift = q.shift || 0, tuck = q.tuck || 0;
  const hipY = B.hip + 0.15 * drop - lift;
  const cos = Math.cos(th), sin = Math.sin(th);
  const up = 1 - 0.7 * (q.bow || 0); // cúi người: phần thân trên ngắn lại khi nhìn từ phía trước
  const rot = (dx, dy) => [shift + dx * cos - dy * up * sin, hipY + dx * sin + dy * up * cos];
  const dir = (dx, dy) => [dx * cos - dy * sin, dx * sin + dy * cos];
  const nose = rot(0, B.nose - B.hip);
  const sh = { [-1]: rot(-B.shw, B.sh - B.hip), [1]: rot(B.shw, B.sh - B.hip) };
  const arm = (side, a, e) => {
    const S = sh[side];
    const u = dir(side * Math.sin(a), Math.cos(a));
    const E = [S[0] + u[0] * B.up, S[1] + u[1] * B.up];
    const b = a - e * 2.1; // gập khuỷu: cẳng tay quay vào phía trước ngực
    const v = dir(side * Math.sin(b), Math.cos(b));
    return [E, [E[0] + v[0] * B.lo, E[1] + v[1] * B.lo]];
  };
  const [LE, LW] = arm(-1, q.armL == null ? 0.22 : q.armL, q.elL || 0);
  const [RE, RW] = arm(1, q.armR == null ? 0.22 : q.armR, q.elR || 0);
  const leg = (side, k, kick = 0) => {
    const hx = shift * 0.6 + side * B.hipw;
    const H = [hx, hipY];
    let K, A;
    if (kick > 0) { // đá thẳng chân sang bên
      const a = kick * 0.8, len = B.ank - B.hip;
      A = [hx + side * Math.sin(a) * len, hipY + Math.cos(a) * len];
      K = [(hx + A[0]) / 2, (hipY + A[1]) / 2];
    } else if (k > 0) { // nhấc gối (chạy tại chỗ): gối lên gần ngang hông, cẳng chân buông xuống
      const ky = hipY + B.thigh * (1 - 0.8 * k);
      K = [hx + side * 0.004, ky];
      A = [hx, ky + B.thigh * (1 - 0.3 * k)];
    } else {
      const ay = B.ank - lift - 0.05 * tuck;
      A = [hx + side * 0.004, ay];
      K = [hx + side * (0.006 + 0.06 * drop + 0.03 * tuck), (hipY + ay) / 2];
    }
    return [H, K, A];
  };
  const [LH, LK, LA] = leg(-1, q.kneeL || 0, q.kickL || 0);
  const [RH, RK, RA] = leg(1, q.kneeR || 0, q.kickR || 0);
  const sx = 1 / aspect; // đổi đơn vị "chiều cao" sang tỉ lệ chiều ngang khung
  const P = (p) => [0.5 + p[0] * sx, p[1], 1];
  return [nose, sh[-1], sh[1], LE, RE, LW, RW, LH, RH, LK, RK, LA, RA].map(P);
}

// ---------------- Phần làm mẫu theo thời gian ----------------
// Trả về: q (tư thế hình que), anim (tham số animate cho bạn thú), y (bạn thú bật lên), cap (chú thích dưới hình que)
export function demoFrame(id, t) {
  const q = { armL: 0.22, armR: 0.22 };
  const anim = { mode: 'dance', beat: t * 1.2, energy: 0.15 };
  let y = 0, cap = '';
  switch (id) {
    case 'run': {
      const s = Math.sin((t / 0.62) * Math.PI * 2);
      q.kneeL = Math.max(0, s); q.kneeR = Math.max(0, -s);
      q.armL = q.armR = 0.3;
      q.elL = 0.2 + 0.8 * Math.max(0, -s); q.elR = 0.2 + 0.8 * Math.max(0, s); // tay đánh ngược với chân
      q.lift = Math.abs(s) * 0.012;
      anim.mode = 'run'; anim.speed = 7;
      cap = 'Gối cao, đánh tay mạnh';
      break;
    }
    case 'left': case 'right': {
      const d = id === 'left' ? -1 : 1, u = t % 2.6;
      const L = u < 0.3 ? 0 : u < 0.8 ? seg(u, 0.3, 0.8) : u < 2.0 ? 1 : 1 - seg(u, 2.0, 2.5);
      q.lean = d * 0.3 * L; q.shift = d * 0.035 * L;
      if (d < 0) q.armR = 0.22 + 0.6 * L; else q.armL = 0.22 + 0.6 * L;
      anim.lean = d * L;
      cap = d < 0 ? 'Nghiêng sang trái…' : 'Nghiêng sang phải…';
      break;
    }
    case 'jump': {
      // 0–0.5 đứng · 0.5–1.0 nhún gối · 1.0–1.55 bay lên · 1.55–1.9 tiếp đất · còn lại đứng
      const u = t % 2.8;
      cap = 'Nhún gối rồi bật lên!';
      if (u >= 0.5 && u < 1.0) {
        const k = seg(u, 0.5, 0.95);
        q.drop = 0.8 * k; q.armL = q.armR = 0.22 + 0.3 * k;
        anim.squat = 0.75 * k;
        cap = '1. Nhún gối xuống';
      } else if (u >= 1.0 && u < 1.55) {
        const f = (u - 1.0) / 0.55, h = 4 * f * (1 - f);
        q.lift = 0.12 * h; q.tuck = h; q.armL = q.armR = 2.75;
        anim.air = true; y = 0.5 * h;
        cap = '2. Bật lên thật cao!';
      } else if (u >= 1.55 && u < 1.9) {
        const k = 1 - seg(u, 1.55, 1.9);
        q.drop = 0.55 * k; q.armL = q.armR = 0.22 + 0.4 * k;
        anim.squat = 0.5 * k;
        cap = '3. Tiếp đất nhẹ nhàng';
      }
      break;
    }
    case 'crouch': {
      const u = t % 3.0;
      const k = u < 0.5 ? 0 : u < 0.95 ? seg(u, 0.5, 0.95) : u < 2.3 ? 1 : 1 - seg(u, 2.3, 2.75);
      q.drop = k; q.armL = q.armR = 0.22 + 0.35 * k; q.elL = q.elR = 0.9 * k;
      anim.squat = k;
      cap = k > 0.9 ? 'Ngồi thấp… giữ yên' : 'Gập gối, ngồi xuống';
      break;
    }
    case 'hands': {
      const u = t % 2.6;
      const k = u < 0.4 ? 0 : u < 0.9 ? seg(u, 0.4, 0.9) : u < 2.0 ? 1 : 1 - seg(u, 2.0, 2.45);
      q.armL = q.armR = 0.22 + (2.85 - 0.22) * k;
      anim.armL = anim.armR = 0.15 + 2.3 * k;
      if (k > 0.95) anim.handsUp = true;
      cap = 'Giơ thẳng 2 tay lên!';
      break;
    }
    default: { // đứng thẳng
      q.lift = Math.sin(t * 2.2) * 0.003;
      anim.mode = 'idle';
      cap = 'Đứng thẳng, đứng yên';
    }
  }
  return { q, anim, y, cap };
}

// Bàn phím / remote: bạn thú lần lượt làm từng động tác, bảng phím sáng dòng tương ứng
export const KEY_DEMO = ['left', 'right', 'jump', 'crouch', 'hands', 'run'];
export const KEY_SLOT = 2.8; // giây cho mỗi động tác
