// Động tác của màn Sân Khấu Nhảy.
//  - 6 động tác cơ bản (mức Dễ): nhận bằng bộ nhận diện sẵn có (giơ hai tay, nghiêng, ngồi, nhảy, dậm chân).
//  - 9 động tác tay chân (mức Vừa, Khó): nhận từ hình que của bé (vị trí cổ tay, gối, cổ chân so với vai và hông).
// "Trái / phải" tính theo bé: tay trái của bé là tay hiện ở bên trái màn hình (màn hình như tấm gương).
import { stickPoints } from './tutorial.js';
import { BONES, TRACKED } from '../motion/tracker.js';

// keys: phím cần bấm (gần như cùng lúc) khi chơi bằng bàn phím / remote · short: tên gọn dùng trong thẻ động tác ghép
export const MOVES = {
  up: { icon: 'hands', t: 'Giơ hai tay lên!', short: 'giơ hai tay', sub: 'Giơ thật cao như bạn thú', keys: ['ok'] },
  left: { icon: 'leanL', t: 'Nghiêng sang trái!', short: 'nghiêng trái', sub: 'Nghiêng người về bên trái', keys: ['left'] },
  right: { icon: 'leanR', t: 'Nghiêng sang phải!', short: 'nghiêng phải', sub: 'Nghiêng người về bên phải', keys: ['right'] },
  squat: { icon: 'crouch', t: 'Ngồi xuống!', short: 'ngồi xuống', sub: 'Ngồi xổm thật thấp', keys: ['down'] },
  jump: { icon: 'jump', t: 'Bật nhảy!', short: 'bật nhảy', sub: 'Nhún chân bật lên', keys: ['up'] },
  stomp: { icon: 'run', t: 'Dậm chân thật nhanh!', short: 'dậm chân', sub: 'Chạy tại chỗ theo nhạc', keys: null },
  armL: { t: 'Giơ tay TRÁI lên!', short: 'giơ tay trái', sub: 'Một tay giơ thật cao, tay kia buông xuống', keys: ['ok', 'left'], q: { armL: 2.9 } },
  armR: { t: 'Giơ tay PHẢI lên!', short: 'giơ tay phải', sub: 'Một tay giơ thật cao, tay kia buông xuống', keys: ['ok', 'right'], q: { armR: 2.9 } },
  tee: { t: 'Dang hai tay ngang!', short: 'dang tay ngang', sub: 'Hai tay duỗi thẳng sang hai bên như máy bay', keys: ['left', 'right'], q: { armL: 1.57, armR: 1.57 } },
  clap: { t: 'Vỗ tay trên đầu!', short: 'vỗ tay trên đầu', sub: 'Hai bàn tay chạm nhau phía trên đầu', keys: ['ok', 'up'], q: { armL: 2.9, armR: 2.9, elL: -0.6, elR: -0.6 } },
  kneeL: { t: 'Nhấc gối TRÁI!', short: 'nhấc gối trái', sub: 'Nhấc gối lên cao ngang hông', keys: ['up', 'left'], q: { kneeL: 1 } },
  kneeR: { t: 'Nhấc gối PHẢI!', short: 'nhấc gối phải', sub: 'Nhấc gối lên cao ngang hông', keys: ['up', 'right'], q: { kneeR: 1 } },
  kickL: { t: 'Đá chân sang TRÁI!', short: 'đá chân trái', sub: 'Đưa thẳng chân sang bên', keys: ['down', 'left'], q: { kickL: 1, armL: 0.7, armR: 0.7 } },
  kickR: { t: 'Đá chân sang PHẢI!', short: 'đá chân phải', sub: 'Đưa thẳng chân sang bên', keys: ['down', 'right'], q: { kickR: 1, armL: 0.7, armR: 0.7 } },
  bow: { t: 'Cúi chạm gối!', short: 'cúi chạm gối', sub: 'Cúi người, hai tay chạm đầu gối', keys: ['down', 'up'], q: { bow: 1, armL: 0.06, armR: 0.06 } },
};
export const NEW_MOVES = ['armL', 'armR', 'tee', 'clap', 'kneeL', 'kneeR', 'kickL', 'kickR', 'bow'];
export const MIRROR = { armL: 'armR', armR: 'armL', kneeL: 'kneeR', kneeR: 'kneeL', kickL: 'kickR', kickR: 'kickL', left: 'right', right: 'left' };

// Tư thế hình que mẫu của một hay nhiều động tác (để vẽ biểu tượng và để thử bộ nhận tư thế)
export function moveQ(moves) {
  const q = { armL: 0.22, armR: 0.22 };
  const list = [].concat(moves);
  for (const m of list) {
    if (MOVES[m] && MOVES[m].q) Object.assign(q, MOVES[m].q);
    else if (m === 'up') { q.armL = 2.85; q.armR = 2.85; }
    else if (m === 'left' || m === 'right') { const d = m === 'left' ? -1 : 1; q.lean = d * 0.3; q.shift = d * 0.035; }
    else if (m === 'squat') q.drop = 1;
    else if (m === 'jump') { q.lift = 0.1; q.tuck = 1; }
  }
  if (list.includes('squat') && q.armL < 0.5 && q.armR < 0.5) { q.elL = 0.9; q.elR = 0.9; } // ngồi: hai tay thu trước ngực (nếu tay không bận động tác khác)
  if (list.includes('jump') && q.armL < 0.5 && q.armR < 0.5) { q.armL = 2.75; q.armR = 2.75; }
  return q;
}

const IDX = {};
TRACKED.forEach((id, i) => { IDX[id] = i; });
// Biểu tượng hình que (khung 100 × 100) vẽ từ tư thế mẫu
export function moveIcon(moves) {
  const pts = stickPoints(moveQ(moves), 1).map(([x, y]) => [50 + (x - 0.5) * 122, 50 + (y - 0.52) * 122]); // phóng to cho đầy khung
  const f = (v) => v.toFixed(1);
  let d = '';
  for (const [a, b] of BONES) d += `M${f(pts[IDX[a]][0])} ${f(pts[IDX[a]][1])}L${f(pts[IDX[b]][0])} ${f(pts[IDX[b]][1])}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="${f(pts[0][0])}" cy="${f(pts[0][1] - 2)}" r="9" fill="currentColor" stroke="none"/><path d="${d}"/></svg>`;
}

// Bé đang ở tư thế nào? pts: 13 điểm [x, y, hiện] của hình que (đã lật gương)
export function poseFlags(pts) {
  const f = { armL: false, armR: false, tee: false, clap: false, kneeL: false, kneeR: false, kickL: false, kickR: false, bow: false };
  if (!pts) return f;
  const ok = (k) => pts[k] && pts[k][2] > 0.5;
  if (!ok(1) || !ok(2)) return f;
  const LS = pts[1], RS = pts[2];
  const W = Math.max(0.03, Math.abs(RS[0] - LS[0]));
  const sy = (LS[1] + RS[1]) / 2;
  const hips = ok(7) && ok(8);
  const hy = hips ? (pts[7][1] + pts[8][1]) / 2 : sy + W * 1.45;
  // chiều dài thân: đơn vị đo, để bé đứng gần hay xa đều như nhau (lúc cúi người thân trông ngắn lại nên lấy thêm bề rộng vai làm mốc)
  const S = Math.max(0.04, hy - sy, 1.2 * W);
  const head = ok(0) ? pts[0][1] : sy - 0.35 * S;
  const wl = ok(5) ? pts[5] : null, wr = ok(6) ? pts[6] : null;
  // --- tay ---
  const upL = !!wl && wl[1] < sy - 0.6 * S, upR = !!wr && wr[1] < sy - 0.6 * S; // cổ tay cao hẳn hơn vai
  const lowL = !wl || wl[1] > sy + 0.15 * S, lowR = !wr || wr[1] > sy + 0.15 * S;
  f.armL = upL && lowR;
  f.armR = upR && lowL;
  const flat = (w, sh, out) => !!w && Math.abs(w[1] - sh[1]) < 0.34 * S && out * (w[0] - sh[0]) > 0.85 * W; // tay duỗi ngang ra ngoài
  f.tee = flat(wl, LS, -1) && flat(wr, RS, 1);
  f.clap = !!wl && !!wr && wl[1] < head + 0.05 * S && wr[1] < head + 0.05 * S && Math.abs(wl[0] - wr[0]) < 0.55 * W; // hai bàn tay chụm lại, cao ngang đầu trở lên
  // --- chân (cần thấy hông, gối, cổ chân) ---
  if (hips && ok(9) && ok(10)) {
    const liftL = (pts[9][1] - pts[7][1]) / S, liftR = (pts[10][1] - pts[8][1]) / S; // gối thấp hơn hông bao nhiêu (đứng thẳng ~0,8)
    f.kneeL = liftL < 0.55 && liftR > 0.62;
    f.kneeR = liftR < 0.55 && liftL > 0.62;
    if (ok(11) && ok(12)) {
      const outL = (pts[7][0] - pts[11][0]) / S, outR = (pts[12][0] - pts[8][0]) / S; // cổ chân đưa ra ngoài bao nhiêu
      f.kickL = outL > 0.5 && outR < 0.35 && !f.kneeL;
      f.kickR = outR > 0.5 && outL < 0.35 && !f.kneeR;
    }
    const ky = (pts[9][1] + pts[10][1]) / 2, low = hy + 0.72 * (ky - hy); // hai tay xuống tới gần đầu gối
    f.bow = !!wl && !!wr && ky - hy > 0.4 * S && wl[1] > low && wr[1] > low && !f.kneeL && !f.kneeR;
  }
  return f;
}

// Bàn phím / remote: động tác tay chân = bấm 2 phím gần như cùng lúc. recent: { phím: lúc bấm gần nhất }, now: giờ hiện tại (giây)
export function keyFlags(recent, now, win = 0.6) {
  const f = {};
  const hit = (k) => recent[k] != null && now - recent[k] <= win;
  for (const m of NEW_MOVES) f[m] = MOVES[m].keys.every(hit);
  return f;
}
const KEYNAME = [{ ok: 'OK', left: '◀', right: '▶', up: '▲', down: '▼' }, { ok: 'E', left: 'A', right: 'D', up: 'W', down: 'S' }];
// lời nhắc phím cho một (hay nhiều) động tác; p1 = true: phím của bé trái khi 2 bé chơi bàn phím
export function keyHint(moves, p1 = false) {
  const N = KEYNAME[p1 ? 1 : 0], set = [];
  for (const m of [].concat(moves)) {
    if (!MOVES[m].keys) return 'Bấm liên tục nhiều phím';
    for (const k of MOVES[m].keys) if (!set.includes(k)) set.push(k);
  }
  return 'Bấm ' + set.map((k) => N[k]).join(' + ');
}
