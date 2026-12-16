// Luật màn Đồi Golf: sân 6 hố ngắn; bóng bay theo lực vung thật, nảy rồi lăn trên cỏ, green, cát;
// rơi xuống nước hoặc bay ra ngoài sân thì đặt lại (không phạt thêm gậy); đếm gậy, tính sao theo par.
// Game tự chọn gậy theo khoảng cách như người chơi thật (gậy gỗ, gậy sắt, gậy ngắn, gậy cát, gậy gạt).
// Toạ độ mỗi hố: điểm phát bóng ở (0, 0), lỗ ở phía trước (z âm), x dương = bên phải khi nhìn từ điểm phát bóng về cờ. Đơn vị: mét.
import { clamp, damp, rng } from '../shared/util.js';

export const G = 9.8;
export const MAX_STROKES = 6; // quá 6 gậy thì bóng tự lăn vào lỗ
const INTRO = 3.4, REST = 0.85, HOLED = 2.9, DROP = 1.3, LASTPAUSE = 0.6;
export const HOLES_BY_LENGTH = { short: 2, medium: 3, long: 6 };

// Độ khó: k = cú vung mạnh nhất đi xa gấp k lần khoảng cách còn lại (k nhỏ = dễ), kp như vậy cho cú gạt;
// lỗ to hơn lỗ thật cho bé, bóng chậm thì rơi vào lỗ; gần lỗ (gimme) thì tự lăn vào; hz: độ to của hồ nước, bãi cát
// spread / pspread: bóng lệch hướng ngẫu nhiên (độ) với cú vung / cú gạt, như ngoài đời; vung quá mạnh (trên 85% lực) thì lệch thêm `over`
export const DIFF = {
  easy: { k: 1.18, kp: 1.8, cupR: 0.36, capV: 4.2, gimme: 0.9, hz: 0.82, lie: false, assist: 20, spread: 1.5, over: 1.5, pspread: 0.8 },
  normal: { k: 1.3, kp: 1.9, cupR: 0.3, capV: 3.2, gimme: 0.45, hz: 1, lie: true, assist: 24, spread: 3, over: 3, pspread: 1.6 },
  hard: { k: 1.45, kp: 2.0, cupR: 0.24, capV: 2.5, gimme: 0, hz: 1.08, lie: true, assist: 30, spread: 4.5, over: 3.5, pspread: 2.4 },
};
// Mặt sân: roll = độ hãm khi lăn (m/s²), bv / bh = giữ lại bao nhiêu vận tốc dọc / ngang khi nảy
export const SURF = {
  tee: { roll: 7, bv: 0.3, bh: 0.55 },
  fairway: { roll: 7, bv: 0.3, bh: 0.55 },
  rough: { roll: 13, bv: 0.2, bh: 0.42 },
  green: { roll: 3.4, bv: 0.22, bh: 0.45 },
  sand: { roll: 45, bv: 0.02, bh: 0.1 },
};
export const CLUBS = {
  wood: { name: 'Gậy gỗ', ang: 18, cap: 46, full: true },
  iron: { name: 'Gậy sắt', ang: 28, cap: 35, full: true },
  wedge: { name: 'Gậy ngắn', ang: 44, cap: 15, full: true },
  sand: { name: 'Gậy cát', ang: 50, cap: 14, full: true },
  putter: { name: 'Gậy gạt', full: false },
};

// ---------------- 6 hố ----------------
// green, sand, water: hình bầu dục { x, z, rx, rz, rot } · fairway: đường giữa [x, z, nửa bề rộng] · bounds: giới hạn sân
const HOLE_DEFS = [
  { id: 1, name: 'Đồi Cỏ Xanh', par: 3, cup: [0, -30], green: { x: 0, z: -30.6, rx: 5.6, rz: 5, rot: 0 },
    fairway: [[0, -2, 4.6], [0.6, -12, 5.6], [-0.4, -22, 5.6], [0, -30, 5]], sand: [], water: [],
    bounds: { x0: -14, x1: 14, z0: 6, z1: -43 }, deco: { flowers: true } },
  { id: 2, name: 'Suối Cầu Gỗ', par: 3, cup: [1.5, -38], green: { x: 1.6, z: -38.6, rx: 5.6, rz: 5, rot: 0.15 },
    fairway: [[0, -2, 4.6], [0, -13, 5], [0.8, -26, 5.6], [1.5, -38, 5]], sand: [{ x: 6.6, z: -37, rx: 1.8, rz: 2.8, rot: 0.2 }],
    water: [{ x: 0, z: -18.5, rx: 15, rz: 2.3, rot: 0.06, creek: true }],
    bounds: { x0: -15, x1: 15, z0: 6, z1: -51 }, deco: { bridge: [-3.2, -18.5] } },
  { id: 3, name: 'Bãi Cát Vàng', par: 3, cup: [-2, -44], green: { x: -2, z: -44.6, rx: 6, rz: 5.2, rot: 0.2 },
    fairway: [[0, -2, 4.6], [0, -15, 5.6], [-1, -30, 5.6], [-2, -40, 5]],
    sand: [{ x: 4.4, z: -42.5, rx: 2.4, rz: 3.4, rot: 0.3 }, { x: -8, z: -45.5, rx: 2.2, rz: 3, rot: -0.2 }, { x: -1.2, z: -37.4, rx: 3.2, rz: 1.25, rot: 0.1 }, { x: 4, z: -24, rx: 1.8, rz: 2.6, rot: 0.15 }],
    water: [], bounds: { x0: -16, x1: 16, z0: 6, z1: -57 }, deco: { windmill: [11, -30] } },
  { id: 4, name: 'Đồi Dài', par: 4, cup: [3, -62], green: { x: 3.2, z: -62.6, rx: 6.4, rz: 5.4, rot: -0.15 },
    fairway: [[0, -2, 4.6], [-1, -18, 6], [0, -35, 6], [2, -50, 5.6], [3, -62, 5]],
    sand: [{ x: -5.2, z: -38, rx: 2.2, rz: 3.2, rot: 0.1 }, { x: 8.4, z: -60.5, rx: 2, rz: 3, rot: -0.2 }],
    water: [{ x: -11.5, z: -53, rx: 4.6, rz: 7, rot: 0.2 }], bounds: { x0: -17, x1: 17, z0: 6, z1: -76 }, deco: { hills: true } },
  { id: 5, name: 'Đảo Cờ', par: 3, cup: [0, -34], green: { x: 0, z: -34.8, rx: 5.6, rz: 5, rot: 0 },
    fairway: [[0, -2, 4.6], [0, -14, 5.2]], sand: [{ x: 6.4, z: -37, rx: 1.6, rz: 2.4, rot: -0.3 }],
    water: [{ x: 0, z: -24.2, rx: 12, rz: 5.2, rot: 0 }], bounds: { x0: -15, x1: 15, z0: 6, z1: -47 }, deco: { lilies: true } },
  { id: 6, name: 'Cổng Cầu Vồng', par: 4, cup: [-2, -58], green: { x: -2, z: -58.6, rx: 6.4, rz: 5.4, rot: 0.1 },
    fairway: [[0, -2, 4.6], [1, -20, 6], [0, -36, 6], [-2, -52, 5.6], [-2, -58, 5]],
    sand: [{ x: -5.4, z: -30, rx: 2, rz: 3, rot: 0.15 }, { x: 5.8, z: -40, rx: 2.2, rz: 3.2, rot: -0.1 }, { x: 4.2, z: -60, rx: 2, rz: 2.6, rot: 0.3 }],
    water: [{ x: 0, z: -48.5, rx: 15, rz: 1.8, rot: -0.05, creek: true }], bounds: { x0: -17, x1: 17, z0: 6, z1: -72 }, deco: { arch: -25, bridge: [4.5, -48.5] } },
];

const scaleEll = (e, s) => Object.assign({}, e, { rx: e.rx * s, rz: e.rz * s });
export function makeHole(idx, hz = 1) {
  const d = HOLE_DEFS[idx];
  const H = Object.assign({}, d, { idx, sand: d.sand.map((e) => scaleEll(e, hz)), water: d.water.map((e) => (e.creek ? Object.assign({}, e, { rz: e.rz * hz }) : scaleEll(e, hz))) });
  H.cupX = d.cup[0]; H.cupZ = d.cup[1];
  H.len = Math.round(Math.hypot(d.cup[0], d.cup[1]));
  return H;
}
export const HOLE_COUNT = HOLE_DEFS.length;
export const holeName = (idx) => HOLE_DEFS[idx].name;

export function inEll(e, x, z, grow = 0) {
  const c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0), dx = x - e.x, dz = z - e.z;
  const u = (dx * c + dz * s) / (e.rx + grow), v = (-dx * s + dz * c) / (e.rz + grow);
  return u * u + v * v <= 1;
}
// khoảng cách tới mép đường cỏ fairway (âm = ở trong)
export function fairwayGap(H, x, z) {
  let best = 1e9;
  const F = H.fairway;
  for (let i = 0; i + 1 < F.length; i++) {
    const [ax, az, aw] = F[i], [bx, bz, bw] = F[i + 1];
    const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1;
    const u = clamp(((x - ax) * ex + (z - az) * ez) / L2, 0, 1);
    const d = Math.hypot(x - (ax + ex * u), z - (az + ez * u)) - (aw + (bw - aw) * u);
    if (d < best) best = d;
  }
  return best;
}
export const inBounds = (H, x, z, m = 0) => x >= H.bounds.x0 + m && x <= H.bounds.x1 - m && z <= H.bounds.z0 - m && z >= H.bounds.z1 + m;
// mặt sân tại (x, z): 'out' | 'water' | 'sand' | 'green' | 'tee' | 'fairway' | 'rough'
export function surfaceAt(H, x, z) {
  if (!inBounds(H, x, z)) return 'out';
  for (const w of H.water) if (inEll(w, x, z)) return 'water';
  for (const s of H.sand) if (inEll(s, x, z)) return 'sand';
  if (inEll(H.green, x, z)) return 'green';
  if (Math.abs(x) <= 2.2 && Math.abs(z) <= 1.6) return 'tee';
  if (fairwayGap(H, x, z) <= 0) return 'fairway';
  return 'rough';
}

// Bóng bay rồi lăn trên mặt phẳng một loại cỏ: tổng quãng đường / quãng bay (dùng để chọn lực cho từng gậy)
function flatTotal(ang, C, surf = 'fairway') {
  const a = (ang * Math.PI) / 180, v = Math.sqrt((C * G) / Math.sin(2 * a));
  let vh = v * Math.cos(a), vy = v * Math.sin(a);
  const S = SURF[surf];
  let x = C;
  for (let k = 0; k < 8; k++) { vy *= S.bv; vh *= S.bh; if (vy < 1.0) break; x += (2 * vy * vh) / G; } // nảy vài lần rồi lăn
  return (x + (vh * vh) / (2 * S.roll)) / C;
}
export const ROLLK = {};
for (const id of ['wood', 'iron', 'wedge', 'sand']) ROLLK[id] = flatTotal(CLUBS[id].ang, 20);

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const newBall = (x, z) => ({ x, y: 0, z, vx: 0, vy: 0, vz: 0, mode: 'rest', landed: false, lipped: false, sinkT: 0 });

export class Golf {
  // start: hố bắt đầu (0–5); length: số hố theo độ dài lượt; guide: cú đầu tiên có lời nhắc từng bước, đánh giúp sớm hơn
  constructor({ players = 1, length = 'short', difficulty = 'easy', start = 0, guide = false, seed = 1 }) {
    this.R = rng(seed | 0 || 1);
    this.n = players === 2 ? 2 : 1;
    this.dname = DIFF[difficulty] ? difficulty : 'easy';
    this.D = DIFF[this.dname];
    this.count = HOLES_BY_LENGTH[length] || HOLES_BY_LENGTH.short;
    this.order = Array.from({ length: this.count }, (_, k) => (((start | 0) + k) % HOLE_COUNT + HOLE_COUNT) % HOLE_COUNT);
    this.players = Array.from({ length: this.n }, (_, i) => ({
      i, strokes: 0, total: 0, par: 0, stars: 0, holes: [], ball: newBall(0, 0), holed: false,
      longest: 0, aces: 0, shotFrom: null, lastShot: null, side: 0,
    }));
    this.guide = !!guide;
    this.hi = -1; this.H = null;
    this.phase = 'start'; this.t = 0; this.turn = 0; this.aimOff = 0; this.waitT = 0; this.warned = false;
    this.done = false; this.events = [];
    this.shots = 0;
    this._nextHole();
  }

  get hole() { return this.H; }
  get active() { return this.players[this.turn]; }
  get cup() { return { x: this.H.cupX, z: this.H.cupZ }; }
  surface(x, z) { return surfaceAt(this.H, x, z); }
  distOf(P) { return dist(P.ball, this.cup); }

  // gậy cho cú tiếp theo của bé P (giống người chơi thật: gần lỗ thì gạt, ở cát thì gậy cát…)
  clubFor(P) {
    const B = P.ball, d = this.distOf(P), lie = this.surface(B.x, B.z);
    if (lie === 'green' || (lie !== 'sand' && d < 5)) return 'putter';
    if (lie === 'sand' && d < 18) return 'sand';
    const need = this.D.k * d;
    for (const id of ['wedge', 'iron']) if (CLUBS[id].cap * ROLLK[id] >= need) return id;
    return 'wood';
  }
  // quãng đường xa nhất (lực 100%) của cú tiếp theo, và mức lực "vừa đẹp" để tới lỗ
  plan(P = this.active) {
    const B = P.ball, d = this.distOf(P), lie = this.surface(B.x, B.z), club = this.clubFor(P);
    if (club === 'putter') {
      const max = clamp(this.D.kp * d, 2.2, 30);
      return { club, d, lie, max, ideal: clamp(d / max, 0.05, 1) };
    }
    let f = 1;
    if (this.D.lie) f = lie === 'sand' ? 0.85 : lie === 'rough' ? 0.92 : 1;
    const max = Math.max(6, Math.min(this.D.k * d, CLUBS[club].cap * ROLLK[club]) * f);
    return { club, d, lie, max, ideal: clamp(d / max, 0.05, 1) };
  }
  // hướng bắn: thẳng về lỗ, cộng phần bé tự chỉnh (aimOff, radian, dương = lệch sang phải)
  aimDir(P = this.active) {
    const B = P.ball, cx = this.H.cupX - B.x, cz = this.H.cupZ - B.z, L = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(cx / L, -cz / L) + this.aimOff;
    return { x: Math.sin(a), z: -Math.cos(a), a };
  }

  _nextHole() {
    this.hi++;
    if (this.hi >= this.count) { this.phase = 'end'; this.done = true; this.events.push({ t: 'end' }); return; }
    this.H = makeHole(this.order[this.hi], this.D.hz);
    this.players.forEach((P, i) => {
      P.strokes = 0; P.holed = false; P.shotFrom = null;
      P.ball = newBall(this.n === 2 ? (i ? 0.75 : -0.75) : 0, 0);
    });
    this.phase = 'intro'; this.t = 0;
    this.events.push({ t: 'hole', idx: this.H.idx, k: this.hi, of: this.count, name: this.H.name, par: this.H.par, len: this.H.len });
  }

  _beginTurn() {
    // bé ở xa lỗ hơn đánh trước (luật golf thật); cú phát bóng đầu tiên: bé trái trước
    let best = -1, bd = -1;
    this.players.forEach((P, i) => {
      if (P.holed) return;
      const d = this.distOf(P) + (P.strokes === 0 ? 1000 - i : 0);
      if (d > bd + 1e-6) { bd = d; best = i; }
    });
    this.turn = best;
    this.aimOff = 0; this.waitT = 0; this.warned = false;
    this.phase = 'aim'; this.t = 0;
    const P = this.active, pl = this.plan(P);
    this.events.push({ t: 'turn', p: best, club: pl.club, d: pl.d, lie: pl.lie, first: P.strokes === 0 });
  }

  // inputs[i]: { shot: { q, assist } | null, aimRate (rad/giây), aimStep (rad), busy (đang lấy đà), present, noAssist }
  update(dt, inputs = []) {
    const ev = (this.events = []);
    if (this.done) return ev;
    this.t += dt;
    switch (this.phase) {
      case 'intro':
        if (this.t >= INTRO) this._beginTurn();
        break;
      case 'aim': {
        const P = this.active, inp = inputs[this.turn] || {};
        if (inp.shot) { this._shoot(P, inp.shot.q, inp.shot); break; }
        if (!inp.busy) { // chỉnh hướng: nghiêng người (aimAbs: lệch bao nhiêu theo độ nghiêng) hoặc bấm phím (aimStep)
          if (inp.aimAbs != null) this.aimOff = damp(this.aimOff, clamp(inp.aimAbs, -0.45, 0.45), 4, dt);
          else this.aimOff = clamp(this.aimOff + (inp.aimRate || 0) * dt + (inp.aimStep || 0), -0.45, 0.45);
        }
        if (!inp.noAssist && inp.present !== false) {
          this.waitT += dt;
          const at = this.guide ? 14 : this.D.assist;
          if (!this.warned && this.waitT > at - 4) { this.warned = true; ev.push({ t: 'assistSoon', p: this.turn }); }
          if (this.waitT > at && !inp.busy) { const pl = this.plan(P); this._shoot(P, pl.ideal * 0.97, { assist: true }); }
        }
        break;
      }
      case 'fly': case 'roll': case 'auto':
        this._stepBall(dt);
        break;
      case 'drop':
        if (this.t >= DROP) {
          const P = this.active, B = P.ball;
          B.x = P.dropAt.x; B.z = P.dropAt.z; B.y = 0; B.vx = B.vy = B.vz = 0; B.mode = 'rest';
          ev.push({ t: 'placed', p: this.turn });
          this.phase = 'stop'; this.t = 0;
        }
        break;
      case 'stop':
        if (this.t >= REST) this._afterRest();
        break;
      case 'holed': {
        const B = this.active.ball;
        B.sinkT += dt;
        if (this.t >= HOLED) {
          if (this.players.every((P) => P.holed)) { this.phase = 'last'; this.t = 0; ev.push({ t: 'holeEnd', k: this.hi }); }
          else this._beginTurn();
        }
        break;
      }
      case 'last':
        if (this.t >= LASTPAUSE) this._nextHole();
        break;
      default: break;
    }
    return ev;
  }

  _shoot(P, q, o = {}) {
    q = clamp(q || 0, 0.03, 1);
    const B = P.ball, pl = this.plan(P), D = this.D;
    // lệch hướng một chút như ngoài đời (cú đánh giúp thì không lệch)
    let err = 0;
    if (!o.assist) {
      const sd = pl.club === 'putter' ? D.pspread : D.spread + D.over * Math.max(0, (q - 0.85) / 0.15);
      let u = 0; for (let k = 0; k < 6; k++) u += this.R();
      err = (((u - 3) / Math.sqrt(0.5)) * sd * Math.PI) / 180;
    }
    this.aimOff += err;
    const dir = this.aimDir(P);
    this.aimOff -= err;
    P.strokes++; this.shots++;
    P.shotFrom = { x: B.x, z: B.z, club: pl.club, lie: pl.lie };
    B.landed = false; B.lipped = false;
    if (pl.club === 'putter') {
      const v0 = this._v0For(B, dir, q * pl.max);
      B.vx = dir.x * v0; B.vz = dir.z * v0; B.vy = 0; B.mode = 'roll'; B.landed = true;
      this.phase = 'roll';
    } else {
      const C = (q * pl.max) / ROLLK[pl.club];
      const a = (CLUBS[pl.club].ang * Math.PI) / 180, v = Math.sqrt((C * G) / Math.sin(2 * a));
      B.vx = dir.x * v * Math.cos(a); B.vz = dir.z * v * Math.cos(a); B.vy = v * Math.sin(a); B.mode = 'fly';
      this.phase = 'fly';
    }
    this.t = 0;
    const wasGuide = this.guide;
    this.guide = false;
    this.events.push({ t: 'shot', p: P.i, club: pl.club, q, d: pl.d, ideal: pl.ideal, assist: !!o.assist, cam: !!o.cam, stroke: P.strokes });
    if (wasGuide) this.events.push({ t: 'guideDone' });
  }

  // cú gạt: vận tốc đầu để bóng lăn đúng R mét theo hướng dir (cộng dồn độ hãm của từng loại cỏ trên đường lăn)
  _v0For(B, dir, R) {
    let v2 = 0;
    for (let s = 0; s < R - 1e-9; s += 0.1) {
      const ds = Math.min(0.1, R - s), x = B.x + dir.x * (s + ds / 2), z = B.z + dir.z * (s + ds / 2);
      const sf = surfaceAt(this.H, x, z);
      v2 += 2 * (SURF[sf] || SURF.rough).roll * ds;
    }
    return Math.sqrt(v2);
  }

  _stepBall(dt) {
    const P = this.active, B = P.ball, H = this.H, cup = this.cup, D = this.D;
    const h = 1 / 120;
    let left = Math.min(dt, 0.1);
    while (left > 1e-9 && (this.phase === 'fly' || this.phase === 'roll' || this.phase === 'auto')) {
      const st = Math.min(h, left);
      left -= st;
      if (B.mode === 'fly') {
        const px = B.x, pz = B.z;
        B.vy -= G * st; B.x += B.vx * st; B.y += B.vy * st; B.z += B.vz * st;
        if (B.y > 0) continue;
        B.y = 0;
        const s = surfaceAt(H, B.x, B.z);
        if (!B.landed) { B.landed = true; this.events.push({ t: 'land', p: P.i, s, carry: dist(B, P.shotFrom) }); }
        if (s !== 'out' && s !== 'water' && dist(B, cup) <= D.cupR * 1.15) { this._holed(P, { dunk: true }); return; } // rơi thẳng vào lỗ
        if (s === 'water') { this._water(P, { x: px, z: pz }, { x: B.vx, z: B.vz }); return; }
        if (s === 'out') { this._out(P, { x: px, z: pz }); return; }
        const S = SURF[s], vIn = -B.vy;
        B.vy = vIn * S.bv; B.vx *= S.bh; B.vz *= S.bh;
        this.events.push({ t: 'bounce', p: P.i, s, v: vIn });
        if (B.vy < 1.0) { B.vy = 0; B.mode = 'roll'; this.phase = 'roll'; }
      } else if (B.mode === 'roll' || B.mode === 'auto') {
        const sp = Math.hypot(B.vx, B.vz);
        const auto = B.mode === 'auto';
        const s = auto ? 'green' : surfaceAt(H, B.x, B.z);
        if (s === 'water') { this._water(P, { x: B.x - (B.vx / (sp || 1)) * 0.2, z: B.z - (B.vz / (sp || 1)) * 0.2 }, { x: B.vx, z: B.vz }); return; }
        const ns = auto ? sp : Math.max(0, sp - SURF[s].roll * st);
        const vx = sp > 0 ? (B.vx / sp) * ns : 0, vz = sp > 0 ? (B.vz / sp) * ns : 0;
        const x1 = B.x + vx * st, z1 = B.z + vz * st;
        // bóng lăn qua miệng lỗ: chậm thì rơi vào, nhanh quá thì nảy qua
        const ex = x1 - B.x, ez = z1 - B.z, L2 = ex * ex + ez * ez;
        const u = L2 > 0 ? clamp(((cup.x - B.x) * ex + (cup.z - B.z) * ez) / L2, 0, 1) : 0;
        const cd = Math.hypot(B.x + ex * u - cup.x, B.z + ez * u - cup.z);
        if (cd <= (auto ? 0.12 : D.cupR)) {
          if (auto || ns <= D.capV) { B.x += ex * u; B.z += ez * u; this._holed(P, B.how || {}); return; }
          if (!B.lipped) { B.lipped = true; B.vx = vx * 0.72; B.vz = vz * 0.72; this.events.push({ t: 'lip', p: P.i }); B.x = x1; B.z = z1; continue; }
        } else if (cd > 1) B.lipped = false;
        if (!inBounds(H, x1, z1, 0.3)) { // lăn tới hàng rào mép sân: dừng lại
          B.x = clamp(x1, H.bounds.x0 + 0.4, H.bounds.x1 - 0.4); B.z = clamp(z1, H.bounds.z1 + 0.4, H.bounds.z0 - 0.4);
          B.vx = B.vz = 0; this._rest(P); return;
        }
        B.x = x1; B.z = z1; B.vx = vx; B.vz = vz;
        if (ns <= 0.05) { B.vx = B.vz = 0; this._rest(P); return; }
      }
    }
  }

  _rest(P) {
    P.ball.mode = 'rest';
    this.phase = 'stop'; this.t = 0;
    const s = this.surface(P.ball.x, P.ball.z), d = this.distOf(P);
    const shot = P.shotFrom ? dist(P.ball, P.shotFrom) : 0;
    if (P.shotFrom && P.shotFrom.club !== 'putter') P.longest = Math.max(P.longest, shot);
    P.lastShot = { len: shot, club: P.shotFrom && P.shotFrom.club };
    this.events.push({ t: 'rest', p: P.i, s, d, len: shot, club: P.shotFrom && P.shotFrom.club });
  }

  // tìm chỗ khô ráo gần nhất, lùi dần về phía cú đánh
  _dryPoint(from, back) {
    const H = this.H, L = Math.hypot(back.x, back.z) || 1, ux = back.x / L, uz = back.z / L;
    let x = from.x, z = from.z;
    for (let k = 0; k < 160; k++) {
      const s = surfaceAt(H, x, z);
      if (s !== 'water' && s !== 'out' && s !== 'sand') break;
      x += ux * 0.5; z += uz * 0.5;
    }
    x += ux * 1.0; z += uz * 1.0;
    x = clamp(x, H.bounds.x0 + 1.2, H.bounds.x1 - 1.2); z = clamp(z, H.bounds.z1 + 1.2, H.bounds.z0 - 1.2);
    if (surfaceAt(H, x, z) === 'water' && this.active.shotFrom) return { x: this.active.shotFrom.x, z: this.active.shotFrom.z };
    return { x, z };
  }
  _water(P, at, vel) {
    const B = P.ball, f = P.shotFrom || { x: 0, z: 0 };
    const back = Math.hypot(vel.x, vel.z) > 0.01 ? { x: -vel.x, z: -vel.z } : { x: f.x - at.x, z: f.z - at.z };
    P.dropAt = this._dryPoint(at, back);
    B.mode = 'splash'; B.y = 0; B.vx = B.vy = B.vz = 0;
    this.phase = 'drop'; this.t = 0;
    this.events.push({ t: 'water', p: P.i, x: B.x, z: B.z });
  }
  _out(P, at) {
    const H = this.H, B = P.ball, f = P.shotFrom || { x: 0, z: 0 };
    const x = clamp(at.x, H.bounds.x0 + 1.5, H.bounds.x1 - 1.5), z = clamp(at.z, H.bounds.z1 + 1.5, H.bounds.z0 - 1.5);
    P.dropAt = surfaceAt(H, x, z) === 'water' ? this._dryPoint({ x, z }, { x: f.x - x, z: f.z - z }) : { x, z };
    B.mode = 'gone'; B.vx = B.vy = B.vz = 0;
    this.phase = 'drop'; this.t = 0;
    this.events.push({ t: 'out', p: P.i });
  }

  _afterRest() {
    const P = this.active, B = P.ball, d = this.distOf(P);
    if (d <= this.D.gimme) return this._rollIn(P, { gimme: true });
    if (P.strokes >= MAX_STROKES) return this._rollIn(P, { auto: true });
    this._beginTurn();
  }
  // bóng tự lăn vào lỗ (gần lỗ ở mức dễ, hoặc đã quá 6 gậy)
  _rollIn(P, how) {
    const B = P.ball, d = this.distOf(P) || 0.01, sp = Math.max(1.6, d / 1.6);
    B.vx = ((this.H.cupX - B.x) / d) * sp; B.vz = ((this.H.cupZ - B.z) / d) * sp; B.mode = 'auto'; B.how = how;
    this.phase = 'auto'; this.t = 0;
    this.events.push({ t: 'rollIn', p: P.i, auto: !!how.auto, gimme: !!how.gimme });
  }

  _holed(P, how) {
    const B = P.ball, H = this.H;
    B.mode = 'sink'; B.sinkT = 0; B.vx = B.vy = B.vz = 0; B.x = H.cupX; B.z = H.cupZ; B.y = 0;
    P.holed = true;
    const strokes = P.strokes + (how.auto ? 1 : 0);
    const diff = strokes - H.par;
    const ace = strokes === 1;
    const stars = ace ? 5 : diff <= -1 ? 4 : diff === 0 ? 3 : diff === 1 ? 2 : 1;
    const label = ace ? 'Một gậy vào lỗ!!!' : diff <= -2 ? 'Siêu đỉnh! Ít hơn par 2 gậy' : diff === -1 ? 'Tuyệt vời! Ít hơn par 1 gậy' : diff === 0 ? 'Đúng par, giỏi lắm!' : 'Vào lỗ rồi!';
    P.total += strokes; P.par += H.par; P.stars += stars; if (ace) P.aces++;
    P.holes.push({ idx: H.idx, name: H.name, par: H.par, strokes, stars });
    this.phase = 'holed'; this.t = 0;
    this.events.push({ t: 'holed', p: P.i, strokes, par: H.par, stars, label, ace, diff, gimme: !!how.gimme, auto: !!how.auto, dunk: !!how.dunk });
  }

  // tóm tắt cho bảng kết quả
  summary() {
    return this.players.map((P) => ({ total: P.total, par: P.par, stars: P.stars, holes: P.holes.slice(), longest: P.longest, aces: P.aces }));
  }
}
