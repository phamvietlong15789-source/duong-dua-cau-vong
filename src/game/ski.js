// Luật màn Núi Tuyết (bản 2.6): trượt tuyết đổ dốc — không chạy nữa, xuống dốc là tự trượt.
//   • nghiêng / bước sang trái, phải: lượn sang bên đó (nghiêng nhiều lượn nhiều, không chia làn);
//   • ngồi thấp: thu người lao nhanh · bật nhảy: nhảy qua ụ tuyết, khúc gỗ; ở ụ nhảy thì bay xa;
//   • giơ hai tay: chống gậy đẩy, tăng tốc (khi thanh sao đã đầy) · chạy tại chỗ ở vạch xuất phát: lấy đà;
//   • trượt giữa hai lá cờ để lấy sao (hụt cổng chỉ mất sao); va người tuyết / cây / khúc gỗ thì ngã lăn rồi tự dậy trượt tiếp;
//   • không ai bị loại; về đích xếp hạng với bạn thú. 2 bé: mỗi bé một đường trượt cạnh nhau, cổng và vật cản giống hệt nhau.
// File này chỉ có luật (không vẽ gì) để thử được bằng máy. Cố ý mang cùng "hình dáng" với Race (players, racers, rank,
// results, terrainAt, heightAt, hills…) để dùng chung phần đếm ngược, bảng điểm, tạm dừng, bục nhận giải của các màn đua.
import { clamp, damp, rng } from '../shared/util.js';

export const SKI_LENGTHS = { short: 700, medium: 1200, long: 1800 };
// half: nửa bề ngang đường trượt (1 bé / 2 bé) · gapDuo: 2 bé thì hai đường cách nhau chừng này (bờ tuyết ở giữa) · edge: sát mép chừng này là tuyết dày, trượt chậm lại (edgeSlow)
// base: độ dốc nền (mét xuống / mét dài) · steep / bench: đoạn dốc đứng / đoạn thoải thêm vào nền (cứ per mét có một đoạn dài
// len mét, tụt thêm / đỡ lên k × len mét)
// v: tốc độ ở chỗ thoải nhất / dốc nhất (m/giây) ứng với độ dốc g · tuck: ngồi thấp nhanh hơn chừng này lần · boost / boostT: chống
// gậy đẩy thêm bao nhiêu m/giây, trong bao lâu · acc / dec: tăng / giảm tốc mỗi giây
// gain: nghiêng hết cỡ thì tới sát mép (hơi dư để bé không phải nghiêng hết cỡ) · lat: lượn theo người bé nhanh cỡ nào · vx: lượn
// ngang nhanh nhất · airSteer: trên không thì lái được bao nhiêu phần · dead: nghiêng ít hơn chừng này coi như đứng thẳng (lọc rung)
// lean: trợ lái chỉ kéo khi bé nghiêng về phía cổng ít nhất chừng này · grav / jumpV: cú nhảy thường
// rampV / rampNice / rampGrav: ụ nhảy hất lên (bật nhảy đúng lúc ở mép ụ thì bay cao hơn), rơi chậm hơn · niceWin: bật nhảy trong
// chừng này giây trước mép ụ là "nhảy đẹp" · fall / invuln / fallV: ngã lăn bao lâu, sau đó không ngã lại trong bao lâu, lúc ngã
// còn trượt chậm cỡ nào
export const SKI = {
  half: 5.2, halfDuo: 4.4, gapDuo: 1.1, edge: 0.6, edgeSlow: 0.74,
  base: 0.2, steep: { per: 260, k: [0.1, 0.145], len: [70, 95] }, bench: { per: 520, k: [0.075, 0.1], len: [60, 80] }, minGrade: 0.04,
  v: [9.5, 17.5], g: [0.08, 0.42], tuck: 1.16, boost: 4.5, boostT: 2.6, acc: 3.4, dec: 7,
  gain: 1.15, lat: 4.2, vx: 7.5, airSteer: 0.35, dead: 0.06, lean: 0.1,
  grav: 24, jumpV: 8.2, rampV: 9.6, rampNice: 11.4, rampGrav: 0.6, niceWin: 0.45,
  fall: 1.1, invuln: 1.7, fallV: 3,
  meterGate: 0.2, meterStar: 0.04, meterRing: 0.3, ringStars: 5, niceStars: 3,
  first: 46, last: 55, runout: 18, podium: 30,
  band: { near: 7, far: 21, lead: 0.1, trail: 0.32, max: 2.5 }, // 2 bé: bé đi trước chậm lại một chút, bé đi sau nhanh lên một chút để luôn thấy nhau
  // 2 bé: một bé ra khỏi khung hình quá away giây trong lúc bạn còn trượt thì mây chở bé theo sau bạn (không tính cổng, sao, va chạm);
  // bé vào lại khung hình back giây là trượt tiếp · y: mây bay cao bao nhiêu · home: bạn về đích rồi thì mây đưa bé về (m/giây)
  rest: { away: 1.0, back: 0.4, y: 0.9, far: 9, home: 7 },
};
// Theo độ khó: speed tốc độ · gateW cổng rộng bao nhiêu · beat hai cổng cách nhau mấy giây trượt · assist "trợ lái": bé nghiêng về
// phía cổng là game kéo thêm về giữa cổng (0 = không) · things có nhiều vật cản không · jumps phần vật cản phải nhảy qua ·
// pace / skill: bạn thú nhanh cỡ nào, khéo cỡ nào
export const SKI_DIFF = {
  easy: { speed: 0.9, gateW: 3.8, beat: [3.3, 4.0], assist: 0.6, things: 0.7, jumps: 0.35, pace: [0.94, 1.03], skill: [0.5, 0.75] },
  normal: { speed: 1, gateW: 3.3, beat: [2.6, 3.2], assist: 0.25, things: 0.8, jumps: 0.4, pace: [0.98, 1.1], skill: [0.65, 0.88] },
  hard: { speed: 1.1, gateW: 2.8, beat: [2.1, 2.6], assist: 0, things: 1, jumps: 0.55, pace: [1.03, 1.12], skill: [0.8, 0.95] },
};
// Vật cản trên đường trượt. r: nửa bề ngang va chạm · h: nhảy cao hơn chừng này là qua (0 = không nhảy qua được) · fall: va là ngã
export const SKI_THINGS = {
  snowman: { r: 0.8, h: 0, fall: true }, // người tuyết: lượn tránh
  tree: { r: 0.75, h: 0, fall: true }, // cây thông nhỏ: lượn tránh
  log: { r: 1.6, h: 0.45, fall: true }, // khúc gỗ phủ tuyết nằm ngang: nhảy qua hoặc lượn tránh
  mogul: { r: 1.2, h: 0.3, fall: false }, // ụ tuyết: nhảy qua; không nhảy thì bị nảy lên, chậm lại một chút
};
const NO_INPUT = { laneX: 0, run: 0, jump: false, crouch: false, boost: false };
const S = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const G = (t) => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));
const lerp = (a, b, k) => a + (b - a) * k;
const toward = (a, b, step) => (a < b ? Math.min(b, a + step) : Math.max(b, a - step));
// tốc độ trượt tự nhiên ứng với độ dốc g
export const skiSpeed = (g) => lerp(SKI.v[0], SKI.v[1], clamp((g - SKI.g[0]) / (SKI.g[1] - SKI.g[0]), 0, 1));

function makeSkier(def, isPlayer, x, d, track) {
  return {
    def, isPlayer, track, idx: 0, x, d, y: 0, vy: 0, speed: 0, laneV: 0, lx: 0, lane: 0, tuck: false, airG: 1, air: null, landed: 0,
    slideT: 0, stumbleT: 0, invulnT: 0, boostT: 0, mudT: 0, jumpBuf: 0, jumpAt: -9, edgeT: 0, push: 0, pulled: 0, backT: 0,
    finished: false, finishTime: 0, ai: null, meter: 0, starCount: 0, bumps: 0, gates: 0, missed: 0, combo: 0, bestCombo: 0, airs: 0,
    gi: 0, si: 0, ti: 0, ri: 0, steepSeen: -1,
    resting: false, stillT: 0, awayT: 0, restSum: 0, fx: { shoe: 0, shield: 0, magnet: 0, dino: 0 }, itemCount: 0, // (để dùng chung bảng điểm với các màn đua)
  };
}

export class Ski {
  constructor({ length = 'short', difficulty = 'easy', seed = Date.now() & 0xffff, playerDefs, rivalDefs = [] }) {
    this.ski = true;
    this.length = typeof length === 'number' ? length : SKI_LENGTHS[length] || SKI_LENGTHS.short;
    this.diff = SKI_DIFF[difficulty] ? difficulty : 'easy';
    this.D = SKI_DIFF[this.diff];
    this.rand = rng(seed);
    this.grav = SKI.grav; this.jumpV = SKI.jumpV;
    this.airT = (2 * SKI.jumpV) / SKI.grav;
    this.time = 0;
    this.started = false;
    this.practice = true;
    this.chase = null; this.kingR = null;
    // (các mảng của màn đua thường — để trống, phần vẽ dùng chung không vẽ gì)
    this.stars = []; this.obstacles = []; this.pads = []; this.bounces = []; this.muds = []; this.items = [];
    this.players = playerDefs.map((def, t) => makeSkier(def, true, 0, 0, t));
    this.tracks = this.players.length;
    this.half = this.tracks === 2 ? SKI.halfDuo : SKI.half;
    this.gateW = this.D.gateW * (this.tracks === 2 ? 0.88 : 1);
    this.player = this.players[0];
    this.racers = [...this.players];
    // bạn thú: mỗi bạn một sức khác nhau, rải đều từ chậm nhất tới nhanh nhất của độ khó
    const nR = Math.min(rivalDefs.length, this.tracks === 1 ? 3 : 2);
    const order = Array.from({ length: nR }, (_, i) => i);
    for (let i = nR - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const addRival = (def, x, d, track, i) => {
      const r = makeSkier(def, false, x, d, track);
      const [p0, p1] = this.D.pace, [k0, k1] = this.D.skill;
      r.ai = { pace: p0 + ((order[i] + this.rand()) / nR) * (p1 - p0), skill: k0 + this.rand() * (k1 - k0), ph: this.rand() * 6, gate: -1, err: 0, dodge: 0, seen: null, ok: true, base: 12 };
      this.racers.push(r);
    };
    if (this.tracks === 1) {
      const slots = [[-3.3, 1], [3.3, 1], [1.7, 3.2]];
      rivalDefs.slice(0, 3).forEach((def, i) => addRival(def, slots[i][0], slots[i][1], 0, i));
    } else rivalDefs.slice(0, 2).forEach((def, i) => addRival(def, i === 0 ? -2.6 : 2.6, 1.2, i, i)); // 2 bé: mỗi đường thêm một bạn thú
    this.racers.forEach((r, i) => { r.idx = i; });
    this._terrain();
    this._course();
  }

  // ---------------- Địa hình: dốc nền + các đoạn dốc đứng / đoạn thoải + khúc cua ----------------
  _terrain() {
    const R = this.rand, L = this.length, rnd = ([a, b]) => a + R() * (b - a);
    this.slope = SKI.base;
    const hills = [];
    // đoạn dốc đứng: tụt hẳn xuống h mét trong len mét (không lên lại); đoạn thoải: nền "đỡ" lên h mét nên gần như phẳng
    const nSteep = Math.max(2, Math.round(L / SKI.steep.per)), nBench = Math.max(1, Math.round(L / SKI.bench.per));
    const kinds = [];
    for (let i = 0; i < nSteep; i++) kinds.push('steep');
    for (let i = 0; i < nBench; i++) kinds.push('bench');
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    if (kinds[0] === 'steep' && kinds.includes('bench')) { const j = kinds.indexOf('bench'); [kinds[0], kinds[j]] = [kinds[j], kinds[0]]; } // đoạn đầu thoải cho bé làm quen
    // rải đều dọc đường, chừa đoạn đầu và đoạn cuối
    const a = 90, b = L - 110, cell = (b - a) / kinds.length;
    kinds.forEach((kind, i) => {
      const q = SKI[kind], len = Math.min(rnd(q.len), cell - 8), h = len * rnd(q.k);
      const d0 = a + i * cell + R() * Math.max(0, cell - len - 8);
      hills.push({ d0, up: len, down: 1e7, h: kind === 'steep' ? -h : h, kind, top: d0 + len / 2, d1: d0 + len });
    });
    this.hills = hills.sort((p, q) => p.d0 - q.d0);
    // khúc cua (cả cảnh uốn sang trái / phải như các màn đua): chỉ để nhìn, cổng cờ vẫn tính theo giữa đường trượt
    this.curves = [];
    let d = 70 + R() * 50, dir = R() < 0.5 ? -1 : 1;
    while (d < L - 150) {
      const len = 60 + R() * 50;
      this.curves.push({ d0: d, d1: d + len, c: dir * (0.55 + R() * 0.45) });
      dir = R() < 0.75 ? -dir : dir;
      d += len + 60 + R() * 90;
    }
  }

  heightAt(d) {
    let h = -this.slope * d;
    for (const q of this.hills) h += q.h * S((d - q.d0) / q.up);
    return h;
  }
  // độ dốc tại đó: dương = xuống dốc (mét xuống trên mỗi mét trượt)
  gradeAt(d) {
    let g = this.slope;
    for (const q of this.hills) g -= (q.h * G((d - q.d0) / q.up)) / q.up;
    return Math.max(SKI.minGrade, g);
  }
  curveAt(d) {
    for (const c of this.curves) if (d > c.d0 && d < c.d1) return c.c * S((d - c.d0) / 14) * (1 - S((d - c.d1 + 14) / 14));
    return 0;
  }
  // (cùng dạng với Race.terrainAt: slope âm = xuống dốc, tính theo "dốc hết cỡ")
  terrainAt(d) {
    const grade = this.gradeAt(d);
    return { curve: this.curveAt(d), slope: -clamp(grade / SKI.g[1], 0, 1), grade: -grade, h: this.heightAt(d) };
  }
  steepAt(d) { return this.hills.findIndex((q) => q.kind === 'steep' && d > q.d0 + q.up * 0.12 && d < q.d1); }
  // tốc độ trượt thường (không ngồi thấp, không tăng tốc) tại quãng đường d
  paceAt(d) { return skiSpeed(this.gradeAt(d)) * this.D.speed; }

  // ---------------- Đường trượt: cổng cờ, vệt sao dẫn đường, vật cản, ụ nhảy ----------------
  _course() {
    const R = this.rand, L = this.length, D = this.D, half = this.half, rnd = ([a, b]) => a + R() * (b - a);
    const gates = [], ramps = [], things = [], trail = [];
    const W = this.gateW, offMax = half - W / 2 - 0.3, offMin = Math.max(W / 2 - 0.15, offMax * 0.45);
    this.offMax = offMax; this.offMin = offMin;
    // cổng cờ: lượn trái — phải theo nhịp; thỉnh thoảng có một ụ nhảy ngay sau cổng
    let d = SKI.first, side = R() < 0.5 ? -1 : 1, k = 0, sinceRamp = 2, fixX = null;
    const rampEvery = this.diff === 'easy' ? 6 : 5;
    while (d < L - SKI.last) {
      // hai cổng đầu gần giữa đường và rộng hơn để bé làm quen; cổng ngay sau ụ nhảy nằm thẳng hướng bay
      const x = fixX != null ? fixX : k < 2 ? side * (0.5 + 0.5 * k) : side * (offMin + R() * (offMax - offMin));
      const g = { d, x, w: W + (k < 2 || fixX != null ? 0.7 : 0), k, side: x > 0 ? 1 : 0, got: this.players.map(() => 0) };
      gates.push(g);
      if (fixX != null) side = x >= 0 ? 1 : -1;
      fixX = null;
      k++; sinceRamp++;
      const v = this.paceAt(d);
      let gap = rnd(D.beat) * v;
      if (sinceRamp >= rampEvery && k > 2 && d + 4.6 * v < L - SKI.last) {
        // ụ nhảy: mép ụ cách cổng chừng 1 giây trượt, chùm sao trên không ngay sau mép ụ; chừa chỗ bay và tiếp đất
        const lip = d + clamp(0.95 * v, 11, 17);
        const rx = clamp(g.x * 0.75, -offMax, offMax);
        ramps.push({ d: lip, x: rx, w: 3.4, len: 5, v, ring: { d: lip + 0.6 * v, got: this.players.map(() => 0) }, used: this.players.map(() => 0) });
        gap = lip - d + 2.7 * v;
        fixX = rx;
        sinceRamp = 0;
      }
      d += gap;
      if (R() < 0.85) side = -side;
    }
    this.gates = gates; this.ramps = ramps;
    this.gateTotal = gates.length;
    // đường trượt "đẹp": đi qua giữa các cổng và các ụ nhảy, lượn mềm giữa hai điểm
    const pts = [{ d: 0, x: 0 }];
    for (const g of gates) { pts.push({ d: g.d, x: g.x }); const r = ramps.find((q) => q.d > g.d && q.d < g.d + 18); if (r) pts.push({ d: r.d, x: r.x }); }
    pts.push({ d: L + 40, x: 0 });
    this.path = pts;
    const inAir = (sd) => ramps.some((r) => sd > r.d - 7 && sd < r.d + 2.2 * r.v); // đoạn vào ụ, bay và tiếp đất
    // vệt sao nhỏ dẫn tới từng cổng
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i];
      const n = Math.max(0, Math.floor((b.d - a.d - 12) / 7.5));
      for (let j = 1; j <= n; j++) {
        const sd = a.d + 6 + j * ((b.d - a.d - 12) / (n + 1));
        if (!inAir(sd)) trail.push({ d: sd, x: this.lineAt(sd), h: 0.75, got: this.players.map(() => 0) });
      }
    }
    this.trail = trail;
    // vật cản: người tuyết / cây thông đứng lệch khỏi đường đẹp (ai lượn đúng thì không vướng); khúc gỗ / ụ tuyết nằm ngay trên
    // đường đẹp (phải nhảy qua). Ba cổng đầu chưa có vật cản.
    for (let i = 3; i < gates.length; i++) {
      const a = gates[i - 1], b = gates[i];
      if (ramps.some((r) => r.d > a.d - 2 && r.d < b.d) || b.d - a.d < 22) continue;
      if (R() > D.things) continue;
      const od = a.d + (b.d - a.d) * (0.42 + R() * 0.16), lx = this.lineAt(od);
      if (R() < D.jumps) {
        const type = R() < 0.5 ? 'log' : 'mogul';
        things.push({ d: od, x: clamp(lx, -half + 1.9, half - 1.9), type, hit: this.players.map(() => 0) });
      } else {
        const type = R() < 0.6 ? 'snowman' : 'tree', T = SKI_THINGS[type];
        const off = T.r + 1.4 + R() * 1.2;
        let x = lx + (R() < 0.5 ? -1 : 1) * off;
        if (Math.abs(x) > half - 0.9) x = lx - Math.sign(x - lx) * off; // sát mép quá thì đặt sang phía bên kia đường đẹp
        things.push({ d: od, x: clamp(x, -half + 0.9, half - 0.9), type, hit: this.players.map(() => 0) });
      }
    }
    // chùm sao phải bám theo đường trượt, tránh xa vật cản
    this.trail = trail.filter((s) => !things.some((o) => Math.abs(o.d - s.d) < 4 && Math.abs(o.x - s.x) < SKI_THINGS[o.type].r + 0.9 && SKI_THINGS[o.type].h === 0));
    this.things = things.sort((p, q) => p.d - q.d);
  }
  // đường trượt đẹp tại quãng đường d (lượn mềm giữa hai điểm liền nhau)
  lineAt(d) {
    const p = this.path;
    let i = 1;
    while (i < p.length - 1 && p[i].d < d) i++;
    const a = p[i - 1], b = p[i];
    return lerp(a.x, b.x, S((d - a.d) / Math.max(1, b.d - a.d)));
  }

  start() {
    this.started = true; this.practice = false; this.time = 0;
    for (const P of this.players) P.speed = 3 + 8 * clamp(P.push, 0, 1); // lấy đà: chạy tại chỗ ở vạch xuất phát thì lao ra nhanh hơn
    for (const R of this.racers) if (R.ai) R.speed = 6 + this.rand() * 3;
  }

  // inputs[i] = { laneX (−1..1), run (0..1), jump, crouch, boost }
  update(dt, inputs) {
    const ev = [];
    if (this.started) this.time += dt;
    this.players.forEach((P, i) => this._player(P, inputs[i] || NO_INPUT, i, dt, ev));
    for (const R of this.racers) if (R.ai) this._ai(R, dt);
    return ev;
  }

  _player(P, input, i, dt, ev) {
    // trước hiệu lệnh: đứng ở vạch, nghiêng thử được (nhân vật nghiêng theo), chạy tại chỗ để lấy đà
    const raw = clamp(input.laneX || 0, -1, 1);
    const lx = Math.abs(raw) < SKI.dead ? 0 : (raw - Math.sign(raw) * SKI.dead) / (1 - SKI.dead);
    P.lx = damp(P.lx, lx, 12, dt);
    if (!this.started) { P.push = damp(P.push, clamp(input.run || 0, 0, 1), 3, dt); P.tuck = !!input.crouch; return; }
    if (this.tracks === 2 && this._rest(P, this.players[1 - i], input, i, dt, ev)) return; // bé ra khỏi khung hình: mây chở theo bạn
    const D = this.D, half = this.half, prevD = P.d;
    P.stumbleT -= dt; P.invulnT -= dt; P.boostT -= dt; P.jumpBuf -= dt;
    if (P.finished) { this._glide(P, dt, P.x); return; }
    const down = P.stumbleT > 0;
    // --- lượn: nhân vật trượt tới chỗ ứng với độ nghiêng của bé ---
    let xt = clamp(P.lx * SKI.gain * (half - 0.45), -half + 0.3, half - 0.3);
    // trợ lái: bé nghiêng về phía cổng (hoặc cổng nằm gần giữa đường) thì kéo thêm về giữa cổng
    const g = this.gates[P.gi];
    P.pulled = 0;
    if (D.assist > 0 && g && g.d - P.d < 28) {
      const toGate = g.x - xt;
      if (Math.abs(g.x) < 1 || P.lx * Math.sign(g.x) > SKI.lean) {
        P.pulled = D.assist * clamp(1 - (g.d - P.d - 5) / 23, 0, 1);
        xt += toGate * P.pulled;
      }
    }
    if (down) xt = P.x;
    // --- tốc độ: theo độ dốc; ngồi thấp, chống gậy thì nhanh hơn; tuyết dày sát mép thì chậm ---
    let vt = this.paceAt(P.d);
    P.tuck = !!input.crouch && P.y <= 0.05 && !down;
    if (P.tuck) vt *= SKI.tuck;
    if (P.boostT > 0) vt += SKI.boost;
    const deep = Math.abs(P.x) > half - SKI.edge && P.y <= 0.05;
    if (deep) { vt *= SKI.edgeSlow; if (P.edgeT <= 0) ev.push({ t: 'edge', p: i }); P.edgeT = 2.5; } else P.edgeT -= dt;
    let behind = 0;
    if (this.tracks === 2) { // 2 bé: giữ hai bé gần nhau
      const O = this.players[1 - i], B = SKI.band;
      if (!O.finished) { const gap = P.d - O.d, k = clamp((Math.abs(gap) - B.near) / (B.far - B.near), 0, B.max); vt *= gap > 0 ? 1 - B.lead * k : 1 + B.trail * k; if (gap < 0) behind = k; }
    }
    if (down) vt = SKI.fallV;
    let acc = (vt > P.speed ? SKI.acc : SKI.dec) * (1 + behind); // bé đang tụt lại thì lấy lại tốc độ nhanh hơn
    if (this.time < 3 && vt > P.speed) acc *= 1 + 1.5 * clamp(input.run || 0, 0, 1); // mấy giây đầu: chạy tại chỗ thì tăng tốc nhanh hơn
    P.speed = toward(P.speed, vt, acc * dt);
    // --- chống gậy tăng tốc ---
    if (input.boost) {
      if (P.meter >= 1 && !down) { P.meter = 0; P.boostT = SKI.boostT; P.speed += 1.5; ev.push({ t: 'boost', p: i }); }
      else if (P.boostT <= 0) ev.push({ t: 'needstars', p: i });
    }
    // --- nhảy ---
    if (input.jump) { P.jumpBuf = 0.3; P.jumpAt = this.time; }
    if (P.jumpBuf > 0 && P.y <= 0.01 && !down) { P.vy = SKI.jumpV; P.airG = 1; P.jumpBuf = 0; ev.push({ t: 'jump', p: i }); }
    this._glide(P, dt, xt);
    if (P.landed) { ev.push({ t: 'land', p: i, big: P.landed > 1 }); P.landed = 0; }
    // --- ụ nhảy: lướt qua là bị hất lên; bật nhảy đúng lúc ở mép ụ thì bay cao và xa hơn ---
    for (; P.ri < this.ramps.length && this.ramps[P.ri].d < prevD; P.ri++);
    const rp = this.ramps[P.ri];
    if (rp && prevD < rp.d && P.d >= rp.d && Math.abs(P.x - rp.x) < rp.w / 2 && !down) {
      const nice = P.y > 0.05 || this.time - P.jumpAt < SKI.niceWin; // bé vừa bật nhảy (hoặc đang nhảy) lúc qua mép ụ
      P.vy = nice ? SKI.rampNice : SKI.rampV; P.y = Math.max(P.y, 0.02); P.airG = SKI.rampGrav; P.air = { nice }; P.airs++;
      rp.used[i] = nice ? 2 : 1;
      if (nice) { P.starCount += SKI.niceStars; P.meter = Math.min(1, P.meter + 0.15); }
      ev.push({ t: 'ramp', p: i, r: rp, nice });
    }
    // chùm sao trên không sau ụ nhảy: còn đang bay khi tới nơi là lấy hết
    for (const r of this.ramps) {
      const q = r.ring;
      if (q.got[i] || prevD >= q.d || P.d < q.d) continue;
      if (P.air && Math.abs(P.x - r.x) < 2.2) {
        q.got[i] = 1; P.starCount += SKI.ringStars; this._fill(P, SKI.meterRing, i, ev);
        ev.push({ t: 'ring', p: i, r });
      } else q.got[i] = -1;
    }
    // --- cổng cờ ---
    while (P.gi < this.gates.length && P.d >= this.gates[P.gi].d) {
      const q = this.gates[P.gi++];
      if (Math.abs(P.x - q.x) <= q.w / 2 - 0.05) {
        q.got[i] = 1; P.gates++; P.combo++; P.bestCombo = Math.max(P.bestCombo, P.combo); P.starCount++;
        this._fill(P, SKI.meterGate, i, ev);
        ev.push({ t: 'gate', p: i, g: q, combo: P.combo });
      } else { q.got[i] = -1; P.missed++; P.combo = 0; ev.push({ t: 'miss', p: i, g: q }); }
    }
    // --- vệt sao ---
    for (; P.si < this.trail.length && this.trail[P.si].d < prevD - 1.2; P.si++);
    for (let k = P.si; k < this.trail.length && this.trail[k].d < P.d + 1.2; k++) {
      const s = this.trail[k];
      if (!s.got[i] && Math.abs(s.x - P.x) < 1.0 && Math.abs(P.y + 0.6 - s.h) < 1.3) { s.got[i] = 1; P.starCount++; this._fill(P, SKI.meterStar, i, ev); ev.push({ t: 'sstar', p: i, s }); }
    }
    // --- vật cản ---
    for (; P.ti < this.things.length && this.things[P.ti].d < prevD - 2; P.ti++);
    for (let k = P.ti; k < this.things.length && this.things[k].d < P.d + 1; k++) {
      const o = this.things[k], T = SKI_THINGS[o.type];
      if (o.hit[i] || prevD > o.d + 0.6 || P.d < o.d - 0.6) continue;
      if (Math.abs(P.x - o.x) > T.r) continue;
      if (T.h > 0 && P.y > T.h) { o.hit[i] = 2; P.starCount++; ev.push({ t: 'clear', p: i, o }); continue; } // nhảy qua gọn
      if (down || P.invulnT > 0) continue;
      o.hit[i] = 1;
      // (2 bé: bé đang tụt lại phía sau thì sau khi ngã được "miễn ngã" lâu hơn, để không ngã liên tiếp rồi bị bỏ xa)
      if (T.fall) { P.stumbleT = SKI.fall; P.invulnT = SKI.fall + SKI.invuln * (1 + behind); P.bumps++; P.combo = 0; P.boostT = 0; ev.push({ t: 'fall', p: i, o }); }
      else { P.vy = Math.max(P.vy, 4.6); P.y = Math.max(P.y, 0.02); P.airG = 1; P.speed *= behind > 0 ? 0.92 : 0.82; ev.push({ t: 'mogul', p: i, o }); }
    }
    // --- đoạn dốc đứng: báo một lần ---
    const st = this.steepAt(P.d);
    if (st >= 0 && st !== P.steepSeen) { P.steepSeen = st; ev.push({ t: 'steep', p: i }); }
    // --- về đích ---
    if (P.d >= this.length) { P.finished = true; P.finishTime = this.time; P.tuck = false; ev.push({ t: 'finish', p: i }); }
  }
  // 2 bé: bé ra khỏi khung hình trong lúc bạn còn trượt → mây chở bé đi theo đường trượt đẹp, ngay sau bạn; không tính cổng, sao,
  // va chạm. Bé vào lại khung hình là trượt tiếp ngay tại chỗ đó. (Trượt tuyết không cần chạy nên đứng yên không bị coi là nghỉ.)
  _rest(P, O, input, i, dt, ev) {
    const Q = SKI.rest;
    if (!P.finished) {
      if (!P.resting) {
        P.awayT = input.away ? P.awayT + dt : 0;
        if (P.awayT >= Q.away && !O.finished && !O.resting && O.awayT <= 0) {
          P.resting = true; P.backT = 0; P.stumbleT = 0; P.boostT = 0; P.jumpBuf = 0; P.tuck = false; P.air = null; P.airG = 1; P.vy = 0; P.combo = 0;
          ev.push({ t: 'rest', p: i, away: true });
        }
      } else {
        P.backT = input.away ? 0 : P.backT + dt;
        if (P.backT >= Q.back) { P.resting = false; P.awayT = 0; P.invulnT = Math.max(P.invulnT, 1.8); ev.push({ t: 'unrest', p: i }); }
      }
    }
    if (!P.resting) return false;
    if (!P.finished) P.restSum += dt;
    const gap = O.d - P.d;
    // ở sát / trước bạn thì chậm lại cho bạn vượt; tụt xa thì bay nhỉnh hơn bạn một chút; bạn về đích rồi thì mây đưa bé về đích
    let want = O.finished ? Math.max(Q.home, this.paceAt(P.d) * 0.8) : gap < 2 ? O.speed * 0.5 : gap < Q.far ? O.speed * 0.9 : O.speed * 1.1;
    if (P.finished) want = 0;
    P.speed = damp(P.speed, want, want < P.speed ? 5 : 3, dt);
    const nx = damp(P.x, P.finished ? P.x : this.lineAt(P.d + 5), 2.5, dt);
    P.laneV = (nx - P.x) / Math.max(dt, 1e-3);
    P.x = nx;
    P.d += P.speed * dt;
    P.y = damp(P.y, Q.y, 5, dt); P.vy = 0;
    // cổng, sao, ụ nhảy, vật cản đi qua trong lúc nghỉ: bỏ qua (không được sao, không bị tính hụt, không ngã)
    for (; P.gi < this.gates.length && this.gates[P.gi].d <= P.d; P.gi++) this.gates[P.gi].got[i] = -2;
    for (const r of this.ramps) if (!r.ring.got[i] && r.ring.d <= P.d) r.ring.got[i] = -1;
    if (!P.finished && P.d >= this.length) { P.finished = true; P.finishTime = this.time; ev.push({ t: 'finish', p: i }); }
    if (P.finished && P.d > this.length + SKI.runout * 0.6) P.speed = 0;
    return true;
  }

  _fill(P, add, i, ev) {
    const was = P.meter >= 1;
    P.meter = Math.min(1, P.meter + add);
    if (!was && P.meter >= 1) ev.push({ t: 'meterfull', p: i });
  }

  // chuyển động chung cho bé và bạn thú: lượn tới xt, trượt tới, bay / rơi; về đích rồi thì trượt chậm dần rồi dừng
  _glide(R, dt, xt) {
    if (R.finished) { // phanh đều để dừng hẳn ở cuối bãi dừng
      const left = this.length + SKI.runout - R.d;
      R.speed = left <= 0.3 ? 0 : Math.max(0, R.speed - (R.speed * R.speed) / (2 * left) * dt);
      R.tuck = false;
    }
    const air = R.y > 0.05;
    const vmax = Math.min(SKI.vx, 2 + R.speed * 0.5) * (R.tuck ? 0.85 : 1);
    const vx = clamp((xt - R.x) * SKI.lat, -vmax, vmax) * (air ? SKI.airSteer : 1);
    R.laneV = damp(R.laneV, vx, 10, dt);
    R.x = clamp(R.x + R.laneV * dt, -this.half, this.half);
    R.d += R.speed * dt;
    if (R.y > 0 || R.vy > 0) {
      R.vy -= SKI.grav * (R.airG || 1) * dt;
      R.y += R.vy * dt;
      if (R.y <= 0) { R.landed = R.air ? 2 : 1; R.y = 0; R.vy = 0; R.air = null; R.airG = 1; }
    }
  }

  // Bạn thú: bám theo đường trượt đẹp, thỉnh thoảng hụt cổng / va vật cản; nhanh chậm theo bé để cuộc đua luôn sát nút
  _ai(R, dt) {
    if (!this.started) return;
    const A = R.ai, half = this.half;
    R.stumbleT -= dt; R.invulnT -= dt;
    if (R.finished) { this._glide(R, dt, R.x); return; }
    const down = R.stumbleT > 0, prevD = R.d;
    // nhắm cổng kế tiếp: bạn khéo thì đi giữa cổng, bạn vụng thì lệch ra ngoài
    for (; R.gi < this.gates.length && this.gates[R.gi].d < R.d; R.gi++);
    if (A.gate !== R.gi) {
      A.gate = R.gi;
      const g = this.gates[R.gi];
      A.err = !g ? 0 : this.rand() < A.skill ? (this.rand() - 0.5) * (g.w - 1.4) : (this.rand() < 0.5 ? -1 : 1) * (g.w / 2 + 0.4 + this.rand());
    }
    let xt = clamp(this.lineAt(R.d + 7) + A.err + Math.sin(this.time * 0.9 + A.ph) * 0.3, -half + 0.7, half - 0.7);
    // không trượt chồng lên bé: đang ở sát bé (trước / sau vài mét) thì dạt sang một bên cho bé thấy đường
    const Pn = this.players[Math.min(R.track, this.players.length - 1)], dd = R.d - Pn.d;
    if (Math.abs(dd) < 8 && !Pn.finished) {
      const dx = xt - Pn.x, k = 1 - Math.abs(dd) / 8;
      if (Math.abs(dx) < 1.7) xt = clamp(xt + (dx >= 0 ? 1 : -1) * (1.7 - Math.abs(dx)) * k, -half + 0.6, half - 0.6);
    }
    // vật cản phía trước: nhảy qua (nếu nhảy được) hoặc lượn tránh
    for (; R.ti < this.things.length && this.things[R.ti].d < prevD - 2; R.ti++);
    A.dodge = damp(A.dodge, 0, 2.5, dt);
    for (let k = R.ti; k < this.things.length && this.things[k].d < R.d + 15; k++) {
      const o = this.things[k], T = SKI_THINGS[o.type];
      if (o.d < R.d - 0.5 || (Math.abs(o.x - xt) > T.r + 0.6 && Math.abs(o.x - R.x) > T.r + 0.6)) continue;
      if (A.seen !== o) { A.seen = o; A.ok = this.rand() < A.skill + 0.12; }
      if (!A.ok) break; // bạn vụng: không kịp tránh
      if (T.h > 0) { if (o.d - R.d < R.speed * 0.32 && R.y <= 0.01 && !down) { R.vy = SKI.jumpV; R.airG = 1; } }
      else A.dodge = (xt >= o.x ? 1 : -1) * Math.max(0, T.r + 1.1 - Math.abs(xt - o.x));
      break;
    }
    xt = clamp(xt + A.dodge, -half + 0.5, half - 0.5);
    if (down) xt = R.x;
    const grade = this.gradeAt(R.d);
    let vt = this.paceAt(R.d) * A.pace;
    // đi trước bé xa quá thì chậm lại, tụt sau xa quá thì nhanh lên
    const P = this.players[Math.min(R.track, this.players.length - 1)];
    if (!P.finished) { const gap = R.d - P.d; vt *= gap > 14 ? 0.86 : gap > 7 ? 0.94 : gap < -16 ? 1.12 : gap < -8 ? 1.05 : 1; }
    if (down) vt = SKI.fallV;
    A.base = damp(A.base, vt, 1, dt);
    R.speed = toward(R.speed, vt, (vt > R.speed ? SKI.acc : SKI.dec) * dt);
    R.tuck = grade > 0.2 && !down && R.y <= 0.05;
    this._glide(R, dt, xt);
    R.landed = 0;
    // ụ nhảy
    for (; R.ri < this.ramps.length && this.ramps[R.ri].d < prevD; R.ri++);
    const rp = this.ramps[R.ri];
    if (rp && prevD < rp.d && R.d >= rp.d && Math.abs(R.x - rp.x) < rp.w / 2 && !down) { R.vy = SKI.rampV; R.y = Math.max(R.y, 0.02); R.airG = SKI.rampGrav; R.air = { nice: false }; }
    // va vật cản
    for (let k = R.ti; k < this.things.length && this.things[k].d < R.d + 1; k++) {
      const o = this.things[k], T = SKI_THINGS[o.type];
      if (prevD > o.d + 0.6 || R.d < o.d - 0.6 || Math.abs(R.x - o.x) > T.r || (T.h > 0 && R.y > T.h) || down || R.invulnT > 0) continue;
      if (T.fall) { R.stumbleT = SKI.fall; R.invulnT = SKI.fall + SKI.invuln; R.bumps++; } else { R.vy = Math.max(R.vy, 4.6); R.y = Math.max(R.y, 0.02); R.speed *= 0.82; R.invulnT = 0.5; }
    }
    if (R.d >= this.length) { R.finished = true; R.finishTime = this.time; }
  }

  rank(P = this.player) {
    let r = 1;
    for (const R of this.racers) {
      if (R === P) continue;
      if (P.finished) { if (R.finished && R.finishTime < P.finishTime) r++; } else if (R.finished || R.d > P.d) r++;
    }
    return r;
  }
  get allPlayersFinished() { return this.players.every((p) => p.finished); }
  // Thứ hạng cuối: ai chưa về đích thì ước tính thời gian về
  results() {
    const est = (R) => (R.finished ? R.finishTime : this.time + (this.length - R.d) / Math.max(5, R.ai ? R.ai.base : R.speed));
    return this.racers.map((R) => ({ R, t: est(R) })).sort((a, b) => a.t - b.t).map((x, i) => ({ ...x, place: i + 1 }));
  }
  get progress() { return clamp(this.player.d / this.length, 0, 1); }
}
