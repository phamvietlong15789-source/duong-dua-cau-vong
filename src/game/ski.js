// Luật của các màn "trượt": Núi Tuyết (bản 2.6) và Phố Ván Trượt (bản 2.7 — skate.js kế thừa lớp Ski ở đây, chỉ đổi địa hình,
// cách lấy tốc độ, vật cản). Núi Tuyết: trượt tuyết đổ dốc — không chạy nữa, xuống dốc là tự trượt.
//   • nghiêng / bước sang trái, phải: lượn sang bên đó (nghiêng nhiều lượn nhiều, không chia làn);
//   • ngồi thấp: thu người lao nhanh · bật nhảy: nhảy qua ụ tuyết, khúc gỗ; ở ụ nhảy thì bay xa;
//   • giơ hai tay: chống gậy đẩy, tăng tốc (khi thanh sao đã đầy) · chạy tại chỗ ở vạch xuất phát: lấy đà;
//   • trượt giữa hai lá cờ để lấy sao (hụt cổng chỉ mất sao); va người tuyết / cây / khúc gỗ thì ngã lăn rồi tự dậy trượt tiếp;
//   • không ai bị loại; về đích xếp hạng với bạn thú. 2 bé: mỗi bé một đường trượt cạnh nhau, cổng và vật cản giống hệt nhau.
//   • (bản 2.7) các nhân vật không còn đi xuyên qua nhau: chạm nhẹ thì đẩy nhau dạt ra, va mạnh thì bên bị tông ngã (xem _collide).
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
// bump — va chạm giữa các nhân vật (bản 2.7). r: nửa bề ngang một người (hai người chạm nhau khi cách ngang dưới 2r) · len: cách
// nhau theo chiều dọc dưới chừng này mới chạm · sep: đang chồng lên nhau thì tách ra nhanh cỡ nào (m/giây) · push: chạm nhẹ thì
// mỗi bên bị đẩy dạt ngang nhanh chừng này (m/giây) · slow: chạm nhẹ thì còn bao nhiêu phần tốc độ · hard: tông đuôi khi nhanh
// hơn người trước từ chừng này m/giây là "va mạnh" · slam: ép ngang nhanh từ chừng này m/giây là "va mạnh" · ram / side: bên tông
// (đuôi / ngang) còn bao nhiêu phần tốc độ — tông bạn không có lợi · cool: sau một lần va, bao lâu mới tính lần va kế · wob:
// loạng choạng bao lâu (lúc đó lái kém đi, còn steer phần) · top: lệch nhau theo chiều cao hơn chừng này thì không chạm (nhảy qua
// đầu nhau được) · land: đang rơi xuống mà cao hơn người kia từ chừng này là "đáp trúng nhau" · kid: hai bé chạm nhau thì chỉ
// đẩy dạt ra (nhân với push), không bao giờ ngã · kidSoft: hai bé chạm nhau thì loạng choạng và chậm lại chỉ bằng chừng này phần
// so với chạm bạn thú (anh chị em đứng cạnh nhau trước camera nên hay chạm — không nên thành hình phạt) · hide: bạn thú đã tụt ra
// sau lưng mọi bé quá chừng này mét thì không còn được vẽ ra (sát camera, che mất đường) — lúc đó bạn ấy cũng không va vào bé
// (bé chỉ va vào thứ bé nhìn thấy)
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
  bump: { r: 0.55, len: 1.45, sep: 6, push: 4.2, slow: 0.95, hard: 3.0, slam: 5.2, ram: 0.62, side: 0.78, cool: 0.6, wob: 0.6, steer: 0.35, top: 0.9, land: 0.35, kid: 0.8, kidSoft: 0.4, hide: 0.8 },
};
// Theo độ khó: speed tốc độ · gateW cổng rộng bao nhiêu · beat hai cổng cách nhau mấy giây trượt · assist "trợ lái": bé nghiêng về
// phía cổng là game kéo thêm về giữa cổng (0 = không) · things có nhiều vật cản không · jumps phần vật cản phải nhảy qua ·
// pace / skill: bạn thú nhanh cỡ nào, khéo cỡ nào
export const SKI_DIFF = {
  easy: { speed: 0.9, gateW: 3.8, beat: [3.3, 4.0], assist: 0.6, things: 0.7, jumps: 0.35, pace: [0.958, 1.048], skill: [0.5, 0.75] },
  normal: { speed: 1, gateW: 3.3, beat: [2.6, 3.2], assist: 0.25, things: 0.8, jumps: 0.4, pace: [0.998, 1.118], skill: [0.65, 0.88] },
  hard: { speed: 1.1, gateW: 2.8, beat: [2.1, 2.6], assist: 0, things: 1, jumps: 0.55, pace: [1.048, 1.138], skill: [0.8, 0.95] },
};
// Vật cản trên đường trượt. r: nửa bề ngang va chạm · h: nhảy cao hơn chừng này là qua (0 = không nhảy qua được) · fall: va là ngã
// · low: vật chắn ngang tầm đầu — ngồi thấp mới chui qua được (màn Phố Ván Trượt)
export const SKI_THINGS = {
  snowman: { r: 0.8, h: 0, fall: true }, // người tuyết: lượn tránh
  tree: { r: 0.75, h: 0, fall: true }, // cây thông nhỏ: lượn tránh
  log: { r: 1.6, h: 0.45, fall: true }, // khúc gỗ phủ tuyết nằm ngang: nhảy qua hoặc lượn tránh
  mogul: { r: 1.2, h: 0.3, fall: false }, // ụ tuyết: nhảy qua; không nhảy thì bị nảy lên, chậm lại một chút
};
const NO_INPUT = { laneX: 0, run: 0, jump: false, crouch: false, boost: false };
export const S = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const G = (t) => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));
export const lerp = (a, b, k) => a + (b - a) * k;
export const toward = (a, b, step) => (a < b ? Math.min(b, a + step) : Math.max(b, a - step));
// tốc độ trượt tự nhiên ứng với độ dốc g
export const skiSpeed = (g) => lerp(SKI.v[0], SKI.v[1], clamp((g - SKI.g[0]) / (SKI.g[1] - SKI.g[0]), 0, 1));

function makeSkier(def, isPlayer, x, d, track) {
  return {
    def, isPlayer, track, idx: 0, x, d, y: 0, vy: 0, speed: 0, laneV: 0, lx: 0, lane: 0, tuck: false, airG: 1, air: null, landed: 0,
    slideT: 0, stumbleT: 0, invulnT: 0, boostT: 0, mudT: 0, jumpBuf: 0, jumpAt: -9, edgeT: 0, push: 0, pulled: 0, backT: 0,
    finished: false, finishTime: 0, ai: null, meter: 0, starCount: 0, bumps: 0, gates: 0, missed: 0, combo: 0, bestCombo: 0, airs: 0,
    gi: 0, si: 0, ti: 0, ri: 0, steepSeen: -1,
    // (bản 2.7) va chạm: bumpV đang bị đẩy dạt ngang (m/giây) · wobT còn loạng choạng bao lâu · bumpT bao lâu nữa mới tính lần va kế ·
    // hits số lần va vào bạn · knocked số lần bị tông ngã
    bumpV: 0, wobT: 0, bumpT: 0, hits: 0, knocked: 0,
    // (Phố Ván Trượt) rail: thanh sắt đang trượt trên đó · grinds: số thanh đã trượt · runA: sức đạp (đã làm mượt) · tuckT: vừa ngồi thấp
    rail: null, railN: 0, railFrom: 0, grinds: 0, runA: 0, tuckT: 0, hi: 0, home: 0,
    resting: false, stillT: 0, awayT: 0, restIn: 0, restSum: 0, fx: { shoe: 0, shield: 0, magnet: 0, dino: 0 }, itemCount: 0, // (để dùng chung bảng điểm với các màn đua)
  };
}

export class Ski {
  constructor({ length = 'short', difficulty = 'easy', seed = Date.now() & 0xffff, playerDefs, rivalDefs = [] }) {
    const C = this.constructor;
    const K = (this.K = C.K);
    this.T = C.THINGS;
    this.ski = true; // (màn "trượt": Núi Tuyết hoặc Phố Ván Trượt — main.js dùng chung phần điều khiển, máy quay)
    this.length = typeof length === 'number' ? length : C.LENGTHS[length] || C.LENGTHS.short;
    this.diff = C.DIFFS[difficulty] ? difficulty : 'easy';
    this.D = C.DIFFS[this.diff];
    this.rand = rng(seed);
    this.grav = K.grav; this.jumpV = K.jumpV;
    this.airT = (2 * K.jumpV) / K.grav;
    this.time = 0;
    this.started = false;
    this.practice = true;
    this.chase = null; this.kingR = null;
    // (các mảng của màn đua thường — để trống, phần vẽ dùng chung không vẽ gì)
    this.stars = []; this.obstacles = []; this.pads = []; this.bounces = []; this.muds = []; this.items = [];
    this.rails = [];
    this.tracks = playerDefs.length;
    const lay = this._layout(Math.min(rivalDefs.length, this.tracks === 1 ? 3 : 2));
    this.players = playerDefs.map((def, t) => makeSkier(def, true, lay.px[t] || 0, 0, t));
    this.player = this.players[0];
    this.racers = [...this.players];
    // bạn thú: mỗi bạn một sức khác nhau, rải đều từ chậm nhất tới nhanh nhất của độ khó
    const nR = lay.slots.length;
    const order = Array.from({ length: nR }, (_, i) => i);
    for (let i = nR - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    lay.slots.forEach(([x, d, track], i) => {
      const r = makeSkier(rivalDefs[i], false, x, d, track);
      const [p0, p1] = this.D.pace, [k0, k1] = this.D.skill;
      // bias: mỗi bạn giữ một "vệt" riêng lệch khỏi đường trượt đẹp chừng này mét (bản 2.7: có va chạm nên không dồn cả vào một vệt)
      r.ai = { pace: p0 + ((order[i] + this.rand()) / nR) * (p1 - p0), skill: k0 + this.rand() * (k1 - k0), ph: this.rand() * 6, gate: -1, err: 0, dodge: 0, seen: null, ok: true, base: 12, bias: lay.bias[i] || 0, sides: new Map(), brake: 0, shy: 0 };
      this.racers.push(r);
    });
    this.racers.forEach((r, i) => { r.idx = i; });
    this._terrain();
    this._course();
  }

  // Chỗ đứng lúc xuất phát. shared: mọi người chung một đường (Phố Ván Trượt 2 bé); không thì mỗi bé một đường riêng cạnh nhau.
  // Trả về px: vị trí ngang của từng bé · slots: [ngang, dọc, đường] của từng bạn thú · bias: "vệt" riêng của từng bạn thú
  _layout(nR) {
    const K = this.K;
    this.shared = false;
    this.rows = [0]; // hàng sao dẫn đường lệch khỏi đường trượt đẹp bao nhiêu (2 bé chung phố: hai hàng song song, mỗi bé một hàng)
    this.half = this.tracks === 2 ? K.halfDuo : K.half;
    this.gateW = this.D.gateW * (this.tracks === 2 ? 0.88 : 1);
    if (this.tracks === 1) return { px: [0], slots: [[-3.3, 1, 0], [3.3, 1, 0], [1.7, 3.2, 0]].slice(0, nR), bias: [-1.35, 1.35, 0.5] };
    return { px: [0, 0], slots: [[-2.6, 1.2, 0], [2.6, 1.2, 1]].slice(0, nR), bias: [-1.3, 1.3] }; // 2 bé: mỗi đường thêm một bạn thú
  }
  // hai nhân vật có ở chung một đường không (chỉ người chung đường mới chạm được nhau)
  sameRoad(A, B) { return this.shared || A.track === B.track; }

  // ---------------- Địa hình: dốc nền + các đoạn dốc đứng / đoạn thoải + khúc cua ----------------
  _terrain() {
    const K = this.K, R = this.rand, L = this.length, rnd = ([a, b]) => a + R() * (b - a);
    this.slope = K.base;
    const hills = [];
    // đoạn dốc đứng: tụt hẳn xuống h mét trong len mét (không lên lại); đoạn thoải: nền "đỡ" lên h mét nên gần như phẳng
    const nSteep = Math.max(2, Math.round(L / K.steep.per)), nBench = Math.max(1, Math.round(L / K.bench.per));
    const kinds = [];
    for (let i = 0; i < nSteep; i++) kinds.push('steep');
    for (let i = 0; i < nBench; i++) kinds.push('bench');
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    if (kinds[0] === 'steep' && kinds.includes('bench')) { const j = kinds.indexOf('bench'); [kinds[0], kinds[j]] = [kinds[j], kinds[0]]; } // đoạn đầu thoải cho bé làm quen
    // rải đều dọc đường, chừa đoạn đầu và đoạn cuối
    const a = 90, b = L - 110, cell = (b - a) / kinds.length;
    kinds.forEach((kind, i) => {
      const q = K[kind], len = Math.min(rnd(q.len), cell - 8), h = len * rnd(q.k);
      const d0 = a + i * cell + R() * Math.max(0, cell - len - 8);
      hills.push({ d0, up: len, down: 1e7, h: kind === 'steep' ? -h : h, kind, top: d0 + len / 2, d1: d0 + len });
    });
    this.hills = hills.sort((p, q) => p.d0 - q.d0);
    this._curves();
  }
  // khúc cua (cả cảnh uốn sang trái / phải như các màn đua): chỉ để nhìn, cổng vẫn tính theo giữa đường
  _curves() {
    const R = this.rand, L = this.length;
    this.curves = [];
    let d = 70 + R() * 50, dir = R() < 0.5 ? -1 : 1;
    while (d < L - 150) {
      const len = 60 + R() * 50;
      this.curves.push({ d0: d, d1: d + len, c: dir * (0.55 + R() * 0.45) });
      dir = R() < 0.75 ? -dir : dir;
      d += len + 60 + R() * 90;
    }
  }

  // mỗi "đồi" = lên h mét trong up mét kể từ d0, rồi xuống lại trong down mét (Núi Tuyết: down rất lớn = không lên lại).
  // Cùng công thức với shader uốn cảnh (materials.js: hillY) để nhân vật luôn đứng đúng trên mặt đường.
  heightAt(d) {
    let h = -this.slope * d;
    for (const q of this.hills) h += q.h * (S((d - q.d0) / q.up) - S((d - q.d0 - q.up) / q.down));
    return h;
  }
  // độ dốc tại đó: dương = xuống dốc (mét xuống trên mỗi mét trượt)
  gradeAt(d) {
    let g = this.slope;
    for (const q of this.hills) g -= q.h * (G((d - q.d0) / q.up) / q.up - G((d - q.d0 - q.up) / q.down) / q.down);
    return Math.max(this.K.minGrade, g);
  }
  curveAt(d) {
    for (const c of this.curves) if (d > c.d0 && d < c.d1) return c.c * S((d - c.d0) / 14) * (1 - S((d - c.d1 + 14) / 14));
    return 0;
  }
  // (cùng dạng với Race.terrainAt: slope âm = xuống dốc, tính theo "dốc hết cỡ")
  terrainAt(d) {
    const grade = this.gradeAt(d);
    return { curve: this.curveAt(d), slope: -clamp(grade / this.K.g[1], -1, 1), grade: -grade, h: this.heightAt(d) };
  }
  steepAt(d) { return this.hills.findIndex((q) => q.kind === 'steep' && d > q.d0 + q.up * 0.12 && d < q.d1); }
  // tốc độ trượt thường (không ngồi thấp, không tăng tốc) tại quãng đường d
  paceAt(d) { return skiSpeed(this.gradeAt(d)) * this.D.speed; }

  // ---------------- Đường trượt: cổng cờ, vệt sao dẫn đường, vật cản, ụ nhảy ----------------
  _course() {
    this._gates();
    this._things();
  }
  // cổng (lượn trái — phải theo nhịp), ụ nhảy ngay sau một số cổng, đường trượt "đẹp" nối các cổng, vệt sao dẫn tới từng cổng
  _gates() {
    const K = this.K, R = this.rand, L = this.length, D = this.D, half = this.half, rnd = ([a, b]) => a + R() * (b - a);
    const gates = [], ramps = [], trail = [];
    const W = this.gateW, offMax = half - W / 2 - 0.3, offMin = Math.max(W / 2 - 0.15, offMax * 0.45);
    this.offMax = offMax; this.offMin = offMin;
    let d = K.first, side = R() < 0.5 ? -1 : 1, k = 0, sinceRamp = 2, fixX = null;
    const rampEvery = this.diff === 'easy' ? 6 : 5;
    while (d < L - K.last) {
      // hai cổng đầu gần giữa đường và rộng hơn để bé làm quen; cổng ngay sau ụ nhảy nằm thẳng hướng bay
      const x = fixX != null ? fixX : k < 2 ? side * (0.5 + 0.5 * k) : side * (offMin + R() * (offMax - offMin));
      const g = { d, x, w: W + (k < 2 || fixX != null ? 0.7 : 0), k, side: x > 0 ? 1 : 0, got: this.players.map(() => 0) };
      gates.push(g);
      if (fixX != null) side = x >= 0 ? 1 : -1;
      fixX = null;
      k++; sinceRamp++;
      const v = this.paceAt(d);
      let gap = rnd(D.beat) * v;
      if (sinceRamp >= rampEvery && k > 2 && d + 4.6 * v < L - K.last) {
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
    this.inAir = inAir;
    // vệt sao nhỏ dẫn tới từng cổng
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i];
      const n = Math.max(0, Math.floor((b.d - a.d - 12) / 7.5));
      for (let j = 1; j <= n; j++) {
        const sd = a.d + 6 + j * ((b.d - a.d - 12) / (n + 1));
        if (!inAir(sd)) for (const off of this.rows) trail.push({ d: sd, x: this.lineAt(sd) + off, h: 0.75, got: this.players.map(() => 0) });
      }
    }
    this.trail = trail;
  }
  // vật cản: người tuyết / cây thông đứng lệch khỏi đường đẹp (ai lượn đúng thì không vướng); khúc gỗ / ụ tuyết nằm ngay trên
  // đường đẹp (phải nhảy qua). Ba cổng đầu chưa có vật cản.
  _things() {
    const R = this.rand, D = this.D, half = this.half, gates = this.gates, ramps = this.ramps, T = this.T;
    const things = [];
    for (let i = 3; i < gates.length; i++) {
      const a = gates[i - 1], b = gates[i];
      if (ramps.some((r) => r.d > a.d - 2 && r.d < b.d) || b.d - a.d < 22) continue;
      if (R() > D.things) continue;
      const od = a.d + (b.d - a.d) * (0.42 + R() * 0.16), lx = this.lineAt(od);
      if (R() < D.jumps) {
        const type = R() < 0.5 ? 'log' : 'mogul';
        things.push({ d: od, x: clamp(lx, -half + 1.9, half - 1.9), type, hit: this.players.map(() => 0) });
      } else {
        const type = R() < 0.6 ? 'snowman' : 'tree', Q = T[type];
        const off = Q.r + 1.4 + R() * 1.2;
        let x = lx + (R() < 0.5 ? -1 : 1) * off;
        if (Math.abs(x) > half - 0.9) x = lx - Math.sign(x - lx) * off; // sát mép quá thì đặt sang phía bên kia đường đẹp
        things.push({ d: od, x: clamp(x, -half + 0.9, half - 0.9), type, hit: this.players.map(() => 0) });
      }
    }
    this._placeThings(things);
  }
  _placeThings(things) {
    const T = this.T;
    // chùm sao phải bám theo đường trượt, tránh xa vật cản phải lượn tránh
    this.trail = this.trail.filter((s) => !things.some((o) => Math.abs(o.d - s.d) < 4 && Math.abs(o.x - s.x) < T[o.type].r + 0.9 && T[o.type].h === 0 && !T[o.type].low));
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
    for (const P of this.players) P.speed = this._startSpeed(P); // lấy đà: chạy tại chỗ ở vạch xuất phát thì lao ra nhanh hơn
    for (const R of this.racers) if (R.ai) R.speed = 6 + this.rand() * 3;
  }
  _startSpeed(P) { return 3 + 8 * clamp(P.push, 0, 1); }

  // inputs[i] = { laneX (−1..1), run (0..1), jump, crouch, boost }
  update(dt, inputs) {
    const ev = [];
    if (this.started) this.time += dt;
    this.players.forEach((P, i) => this._player(P, inputs[i] || NO_INPUT, i, dt, ev));
    for (const R of this.racers) if (R.ai) this._ai(R, dt);
    if (this.started) this._collide(dt, ev);
    return ev;
  }

  // chỗ nhân vật muốn tới, ứng với độ nghiêng của bé (nghiêng hết cỡ thì tới sát mép)
  _steer(P) {
    const K = this.K, half = this.half;
    return clamp(P.lx * K.gain * (half - 0.45), -half + 0.3, half - 0.3);
  }
  // tốc độ bé muốn đạt lúc này (chưa tính chống gậy, tuyết dày, "chờ bạn"). Núi Tuyết: theo độ dốc, ngồi thấp thì nhanh hơn.
  _want(P) {
    let v = this.paceAt(P.d);
    if (P.tuck) v *= this.K.tuck;
    return v;
  }
  // tăng / giảm tốc mỗi giây để tới tốc độ đó
  _accel(P, input, vt, behind) {
    const K = this.K;
    let acc = (vt > P.speed ? K.acc : K.dec) * (1 + behind); // bé đang tụt lại thì lấy lại tốc độ nhanh hơn
    if (this.time < 3 && vt > P.speed) acc *= 1 + 1.5 * clamp(input.run || 0, 0, 1); // mấy giây đầu: chạy tại chỗ thì tăng tốc nhanh hơn
    return acc;
  }

  _player(P, input, i, dt, ev) {
    const K = this.K;
    // trước hiệu lệnh: đứng ở vạch, nghiêng thử được (nhân vật nghiêng theo), chạy tại chỗ để lấy đà
    const raw = clamp(input.laneX || 0, -1, 1);
    const lx = Math.abs(raw) < K.dead ? 0 : (raw - Math.sign(raw) * K.dead) / (1 - K.dead);
    P.lx = damp(P.lx, lx, 12, dt);
    P.runA = damp(P.runA, clamp(input.run || 0, 0, 1), 6, dt);
    if (!this.started) { P.push = damp(P.push, clamp(input.run || 0, 0, 1), 3, dt); P.tuck = !!input.crouch; return; }
    if (this.tracks === 2 && this._rest(P, this.players[1 - i], input, i, dt, ev)) return; // bé ra khỏi khung hình: mây chở theo bạn
    const D = this.D, half = this.half, prevD = P.d;
    P.stumbleT -= dt; P.invulnT -= dt; P.boostT -= dt; P.jumpBuf -= dt; P.tuckT -= dt;
    if (P.finished) { this._glide(P, dt, P.x); return; }
    const down = P.stumbleT > 0;
    // --- lượn: nhân vật trượt tới chỗ ứng với độ nghiêng của bé ---
    let xt = this._steer(P);
    // trợ lái: bé nghiêng về phía cổng (hoặc cổng nằm gần giữa đường) thì kéo thêm về giữa cổng
    const g = this.gates[P.gi];
    P.pulled = 0;
    if (D.assist > 0 && g && g.d - P.d < 28) {
      let aim = g.x;
      if (this.rows.length > 1) { let best = 9; for (const off of this.rows) if (Math.abs(g.x + off - xt) < best) { best = Math.abs(g.x + off - xt); aim = g.x + off; } }
      const toGate = aim - xt;
      const gx = g.x - P.home; // cổng nằm bên nào so với chỗ bé đứng thẳng
      if (Math.abs(gx) < 1 || P.lx * Math.sign(gx) > K.lean) {
        P.pulled = D.assist * clamp(1 - (g.d - P.d - 5) / 23, 0, 1);
        xt += toGate * P.pulled;
      }
    }
    if (down) xt = P.x;
    // --- tốc độ ---
    P.tuck = !!input.crouch && P.y <= 0.05 && !down && !P.rail;
    if (P.tuck) P.tuckT = 0.25;
    let vt = this._want(P, input);
    if (P.boostT > 0) vt += K.boost;
    const deep = K.edge > 0 && Math.abs(P.x) > half - K.edge && P.y <= 0.05; // tuyết dày sát mép thì chậm
    if (deep) { vt *= K.edgeSlow; if (P.edgeT <= 0) ev.push({ t: 'edge', p: i }); P.edgeT = 2.5; } else P.edgeT -= dt;
    let behind = 0;
    if (this.tracks === 2) { // 2 bé: giữ hai bé gần nhau
      const O = this.players[1 - i], B = K.band;
      if (!O.finished) { const gap = P.d - O.d, k = clamp((Math.abs(gap) - B.near) / (B.far - B.near), 0, B.max); vt *= gap > 0 ? 1 - B.lead * k : 1 + B.trail * k; if (gap < 0) behind = k; }
    }
    if (down) vt = K.fallV;
    P.speed = toward(P.speed, vt, this._accel(P, input, vt, behind, down) * dt);
    // --- chống gậy tăng tốc ---
    if (input.boost) {
      if (P.meter >= 1 && !down) { P.meter = 0; P.boostT = K.boostT; P.speed += 1.5; ev.push({ t: 'boost', p: i }); }
      else if (P.boostT <= 0) ev.push({ t: 'needstars', p: i });
    }
    // --- nhảy ---
    if (input.jump) { P.jumpBuf = 0.3; P.jumpAt = this.time; }
    if (P.jumpBuf > 0 && (P.y <= 0.01 || P.rail) && !down) { P.vy = K.jumpV; P.airG = 1; P.jumpBuf = 0; if (P.rail) this._offRail(P, i, ev, true); ev.push({ t: 'jump', p: i }); }
    this._glide(P, dt, xt);
    this._rails(P, i, prevD, down, ev, dt);
    if (P.landed) { ev.push({ t: 'land', p: i, big: P.landed > 1 }); P.landed = 0; }
    // --- ụ nhảy: lướt qua là bị hất lên; bật nhảy đúng lúc ở mép ụ thì bay cao và xa hơn ---
    for (; P.ri < this.ramps.length && this.ramps[P.ri].d < prevD; P.ri++);
    const rp = this.ramps[P.ri];
    if (rp && prevD < rp.d && P.d >= rp.d && Math.abs(P.x - rp.x) < rp.w / 2 && !down) {
      const nice = P.y > 0.05 || this.time - P.jumpAt < K.niceWin; // bé vừa bật nhảy (hoặc đang nhảy) lúc qua mép ụ
      P.vy = nice ? K.rampNice : K.rampV; P.y = Math.max(P.y, 0.02); P.airG = K.rampGrav; P.air = { nice }; P.airs++;
      if (K.rampMin) P.speed = Math.max(P.speed, rp.v * K.rampMin); // (Phố Ván Trượt: ụ nhảy hất bé đi đủ nhanh để bay tới chùm sao)
      rp.used[i] = nice ? 2 : 1;
      if (nice) { P.starCount += K.niceStars; P.meter = Math.min(1, P.meter + 0.15); }
      ev.push({ t: 'ramp', p: i, r: rp, nice });
    }
    // chùm sao trên không sau ụ nhảy: còn đang bay khi tới nơi là lấy hết
    for (const r of this.ramps) {
      const q = r.ring;
      if (q.got[i] || prevD >= q.d || P.d < q.d) continue;
      if (P.air && Math.abs(P.x - r.x) < 2.2) {
        q.got[i] = 1; P.starCount += K.ringStars; this._fill(P, K.meterRing, i, ev);
        ev.push({ t: 'ring', p: i, r });
      } else q.got[i] = -1;
    }
    // --- cổng ---
    while (P.gi < this.gates.length && P.d >= this.gates[P.gi].d) {
      const q = this.gates[P.gi++];
      if (Math.abs(P.x - q.x) <= q.w / 2 - 0.05) {
        q.got[i] = 1; P.gates++; P.combo++; P.bestCombo = Math.max(P.bestCombo, P.combo); P.starCount++;
        this._fill(P, K.meterGate, i, ev);
        ev.push({ t: 'gate', p: i, g: q, combo: P.combo });
      } else { q.got[i] = -1; P.missed++; P.combo = 0; ev.push({ t: 'miss', p: i, g: q }); }
    }
    // --- vệt sao ---
    for (; P.si < this.trail.length && this.trail[P.si].d < prevD - 1.2; P.si++);
    for (let k = P.si; k < this.trail.length && this.trail[k].d < P.d + 1.2; k++) {
      const s = this.trail[k];
      if (!s.got[i] && Math.abs(s.x - P.x) < 1.0 && Math.abs(P.y + 0.6 - s.h) < 1.3) { s.got[i] = 1; P.starCount++; this._fill(P, K.meterStar, i, ev); ev.push({ t: 'sstar', p: i, s }); }
    }
    // --- vật cản ---
    for (; P.ti < this.things.length && this.things[P.ti].d < prevD - 2; P.ti++);
    for (let k = P.ti; k < this.things.length && this.things[k].d < P.d + 1; k++) {
      const o = this.things[k], T = this.T[o.type];
      if (o.hit[i] || prevD > o.d + 0.6 || P.d < o.d - 0.6) continue;
      if (Math.abs(P.x - o.x) > T.r) continue;
      if (T.low ? (P.tuck || P.tuckT > 0) : T.h > 0 && P.y > T.h) { o.hit[i] = 2; P.starCount++; ev.push({ t: 'clear', p: i, o }); continue; } // nhảy qua / chui qua gọn
      if (down || P.invulnT > 0) continue;
      o.hit[i] = 1;
      // (2 bé: bé đang tụt lại phía sau thì sau khi ngã được "miễn ngã" lâu hơn, để không ngã liên tiếp rồi bị bỏ xa)
      if (T.fall) { this._fall(P, behind); P.bumps++; ev.push({ t: 'fall', p: i, o }); }
      else { P.vy = Math.max(P.vy, 4.6); P.y = Math.max(P.y, 0.02); P.airG = 1; P.speed *= behind > 0 ? 0.92 : 0.82; ev.push({ t: 'mogul', p: i, o }); }
    }
    this._hints(P, i, ev);
    // --- về đích ---
    if (P.d >= this.length) { P.finished = true; P.finishTime = this.time; P.tuck = false; if (P.rail) this._offRail(P, i, ev, true); ev.push({ t: 'finish', p: i }); }
  }
  // ngã lăn rồi tự dậy; sau đó một lúc không ngã lại
  _fall(R, behind = 0) {
    const K = this.K;
    R.stumbleT = K.fall; R.invulnT = K.fall + K.invuln * (1 + behind); R.combo = 0; R.boostT = 0; R.wobT = 0; R.bumpV *= 0.4;
    if (R.rail) { R.rail = null; R.y = 0; R.vy = 0; }
  }
  // báo trước địa hình (mỗi đoạn một lần). Núi Tuyết: vào đoạn dốc đứng.
  _hints(P, i, ev) {
    const st = this.steepAt(P.d);
    if (st >= 0 && st !== P.steepSeen) { P.steepSeen = st; ev.push({ t: 'steep', p: i }); }
  }
  // thanh sắt để trượt (chỉ Phố Ván Trượt có; ở đây để trống)
  _rails() {}
  _offRail(P) { P.rail = null; }
  railX(q, d) { return q.x0 + (q.x1 - q.x0) * clamp((d - q.d0) / (q.d1 - q.d0), 0, 1); }

  // 2 bé: bé ra khỏi khung hình trong lúc bạn còn trượt → mây chở bé đi theo đường trượt đẹp, ngay sau bạn; không tính cổng, sao,
  // va chạm. Bé vào lại khung hình là trượt tiếp ngay tại chỗ đó. (Trượt tuyết không cần chạy nên đứng yên không bị coi là nghỉ;
  // Phố Ván Trượt phải đạp đẩy nên có thêm: bé không đạp lâu và đã tụt xa sau bạn thì cũng được mây chở — Q.after, Q.gap.)
  _rest(P, O, input, i, dt, ev) {
    const Q = this.K.rest;
    if (!P.finished) {
      const run = clamp(input.run || 0, 0, 1);
      if (!P.resting) {
        P.awayT = input.away ? P.awayT + dt : 0;
        // (đang xuống dốc, đang ngồi thấp, đang bay: không đếm nhưng cũng không xoá — bé vấp bậc thềm nảy lên không phải là "đang chơi")
        if (!Q.after || run >= Q.run || input.jump) P.stillT = 0; else if (this._idle(P, input)) P.stillT += dt;
        const still = Q.after && P.stillT >= Q.after && O.d - P.d > Q.gap; // không đạp đã lâu VÀ bạn đã đi trước đủ xa
        if ((P.awayT >= Q.away || still) && !O.finished && !O.resting && O.awayT <= 0) {
          P.resting = true; P.backT = 0; P.restIn = 0; P.stumbleT = 0; P.boostT = 0; P.jumpBuf = 0; P.tuck = false; P.air = null; P.airG = 1; P.vy = 0; P.combo = 0; P.rail = null; P.bumpV = 0; P.wobT = 0;
          P.restAway = P.awayT >= Q.away;
          ev.push({ t: 'rest', p: i, away: P.restAway });
        }
      } else {
        P.backT = input.away ? 0 : P.backT + dt;
        // ra khỏi khung hình thì chỉ cần vào lại; nghỉ vì không đạp thì phải chạy tại chỗ lại (hoặc bật nhảy)
        P.restIn = !input.away && run >= (Q.runBack || 0.3) ? P.restIn + dt : 0;
        const back = P.restAway ? P.backT >= Q.back : P.restIn >= Q.back || (input.jump && !input.away);
        if (back) { P.resting = false; P.awayT = 0; P.stillT = 0; P.invulnT = Math.max(P.invulnT, 1.8); ev.push({ t: 'unrest', p: i }); }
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
    if (P.finished && P.d > this.length + this.K.runout * 0.6) P.speed = 0;
    return true;
  }

  // bé không đạp lúc này có bị coi là "đang nghỉ" không (Phố Ván Trượt: đang xuống dốc, đang ngồi thấp, đang bay thì không)
  _idle() { return true; }

  _fill(P, add, i, ev) {
    const was = P.meter >= 1;
    P.meter = Math.min(1, P.meter + add);
    if (!was && P.meter >= 1) ev.push({ t: 'meterfull', p: i });
  }

  // chuyển động chung cho bé và bạn thú: lượn tới xt, trượt tới, bay / rơi; về đích rồi thì trượt chậm dần rồi dừng
  _glide(R, dt, xt) {
    const K = this.K;
    if (R.finished) { // phanh đều để dừng hẳn ở cuối bãi dừng
      const left = this.length + K.runout - R.d;
      R.speed = left <= 0.3 ? 0 : Math.max(0, R.speed - (R.speed * R.speed) / (2 * left) * dt);
      R.tuck = false;
    }
    R.wobT -= dt; R.bumpT -= dt;
    if (R.rail) { // đang trượt trên thanh sắt: đi đúng theo thanh, không lái được
      const q = R.rail, x0 = R.x;
      R.d += R.speed * dt;
      const rx = this.railX(q, R.d);
      R.x = Math.abs(R.x - rx) > 0.05 ? toward(R.x, rx, 7 * dt) : rx; // vừa đáp lệch một chút thì trượt dần vào giữa thanh
      R.laneV = damp(R.laneV, (R.x - x0) / Math.max(dt, 1e-3), 10, dt);
      R.y = q.h; R.vy = 0; R.bumpV = 0;
      return;
    }
    const air = R.y > 0.05;
    const vmax = Math.min(K.vx, 2 + R.speed * 0.5) * (R.tuck ? 0.85 : 1);
    // đang loạng choạng vì vừa va vào bạn: lái kém đi một lúc
    const vx = clamp((xt - R.x) * K.lat, -vmax, vmax) * (air ? K.airSteer : 1) * (R.wobT > 0 ? K.bump.steer : 1);
    R.laneV = damp(R.laneV, vx, 10, dt);
    R.bumpV = damp(R.bumpV, 0, 5, dt);
    R.x = clamp(R.x + (R.laneV + R.bumpV) * dt, -this.half, this.half);
    R.d += R.speed * dt;
    if (R.y > 0 || R.vy > 0) {
      R.vy -= K.grav * (R.airG || 1) * dt;
      R.y += R.vy * dt;
      if (R.y <= 0) { R.landed = R.air ? 2 : 1; R.y = 0; R.vy = 0; R.air = null; R.airG = 1; }
    }
  }

  // ---------------- Va chạm giữa các nhân vật (bản 2.7) ----------------
  // Hai người chung đường chạm nhau khi cách ngang dưới 2r, cách dọc dưới len và không ai đang ở hẳn trên đầu người kia.
  //   • chạm nhẹ: hai bên bị đẩy dạt ngang ra, loạng choạng (lái kém đi một lúc), chậm lại một chút;
  //   • va mạnh — tông đuôi khi nhanh hơn nhiều, ép ngang thật nhanh, hoặc đang rơi xuống trúng người kia: bên BỊ tông ngã lăn rồi
  //     tự dậy; bên tông khựng lại (mất nhiều tốc độ hơn), nên tông bạn không có lợi;
  //   • bé ở mức Dễ không ngã vì va chạm (chỉ bị đẩy mạnh hơn); hai bé chạm nhau thì chỉ đẩy dạt ra, không bao giờ ngã;
  //   • người đang ngã, đang được mây chở, đã về đích thì không va ai; bạn thú đã khuất sau lưng các bé (không còn vẽ ra) thì
  //     không va vào bé.
  _collide(dt, ev) {
    const B = this.K.bump, Rs = this.racers, half = this.half;
    if (!B) return;
    let dBack = 1e9; // bé đi sau cùng đang ở đâu: bạn thú tụt ra sau chỗ này thì đã khuất khỏi màn hình
    for (const P of this.players) dBack = Math.min(dBack, P.d);
    for (let a = 0; a < Rs.length; a++) for (let b = a + 1; b < Rs.length; b++) {
      const A = Rs[a], C = Rs[b];
      if (!this.sameRoad(A, C) || A.finished || C.finished || A.resting || C.resting) continue;
      if (A.isPlayer !== C.isPlayer && (A.isPlayer ? C : A).d < dBack - B.hide) continue; // bạn thú đã khuất sau lưng các bé: không va vào bé
      const dd = A.d - C.d, dx = A.x - C.x;
      if (Math.abs(dd) >= B.len || Math.abs(dx) >= 2 * B.r || Math.abs(A.y - C.y) > B.top) continue;
      const sx = dx > 0 ? 1 : dx < 0 ? -1 : (a + b) % 2 ? 1 : -1; // A nằm bên nào của C
      // --- tách hai người ra (dần dần, không giật): người đang trượt trên thanh sắt thì đứng yên, người kia nhường ---
      const pen = 2 * B.r - Math.abs(dx);
      const wa = A.rail ? 0 : C.rail ? 1 : 0.5;
      const step = Math.min(pen, B.sep * dt * 2);
      let ax = A.x + sx * step * wa, cx = C.x - sx * step * (1 - wa);
      // (sát mép đường: phần không dạt ra được thì người kia dạt nốt)
      if (Math.abs(ax) > half) { const over = Math.abs(ax) - half; ax = Math.sign(ax) * half; if (!C.rail) cx -= sx * over; }
      if (Math.abs(cx) > half) { const over = Math.abs(cx) - half; cx = Math.sign(cx) * half; if (!A.rail) ax = clamp(ax + sx * over, -half, half); }
      if (!A.rail) A.x = ax;
      if (!C.rail) C.x = cx;
      const fallen = A.stumbleT > 0 || C.stumbleT > 0;
      const lined = Math.abs(dx) < B.r * 1.25; // gần như thẳng hàng trước — sau
      const rear = dd < 0 ? A : C, front = rear === A ? C : A;
      const cv = rear.speed - front.speed; // > 0: người sau đang áp sát
      // người sau không đi xuyên qua người trước: còn chồng lên nhau nhiều thì không được nhanh hơn người trước
      if (lined && cv > 0 && !fallen) rear.speed = Math.max(front.speed, rear.speed - (cv + 2) * 6 * dt);
      if (fallen || A.bumpT > 0 || C.bumpT > 0) continue; // vừa va xong: chỉ tách ra, chưa tính lần va mới
      // --- kiểu va chạm ---
      const aA = -(A.laneV + A.bumpV) * sx, aC = (C.laneV + C.bumpV) * sx; // mỗi bên đang ép ngang về phía bên kia nhanh cỡ nào
      const up = A.y - C.y;
      let victim = null, rammer = null, kind = 'side';
      if (Math.abs(up) >= B.land && (up > 0 ? A : C).vy < -2.5) { rammer = up > 0 ? A : C; victim = up > 0 ? C : A; kind = 'top'; } // đáp trúng nhau
      else if (lined && cv > B.hard) { rammer = rear; victim = front; kind = 'rear'; } // tông đuôi
      else if (!lined && Math.max(aA, aC) > B.slam && Math.min(aA, aC) < B.slam * 0.45) { rammer = aA >= aC ? A : C; victim = rammer === A ? C : A; kind = 'slam'; } // một bên lao ngang vào bên kia
      const kids = A.isPlayer && C.isPlayer;
      // người vừa ngã dậy, hai bé với nhau, hoặc có người đang trượt trên thanh sắt: chỉ đẩy nhau ra, không ai ngã
      if (victim && (victim.invulnT > 0 || kids || A.rail || C.rail)) victim = rammer = null;
      const pk = kids ? B.kid : 1, soft = kids ? B.kidSoft : 1;
      if (A.ai) A.ai.shy = 2.4;
      if (C.ai) C.ai.shy = 2.4;
      A.bumpT = C.bumpT = B.cool;
      A.wobT = C.wobT = B.wob * soft;
      A.hits++; C.hits++;
      const x = (A.x + C.x) / 2, d = (A.d + C.d) / 2;
      // (p, p2: bé nào dính vào vụ va này — để phát tiếng, rung hình, hiện lời nhắc cho đúng bé; −1 = không có bé)
      const p = A.isPlayer ? A.idx : C.isPlayer ? C.idx : -1, p2 = kids ? C.idx : -1;
      if (!victim) {
        // chạm nhẹ: đẩy nhau dạt ra, chậm lại một chút; đang nối đuôi thì người trước được hích nhẹ lên
        if (!A.rail) A.bumpV += sx * B.push * pk;
        if (!C.rail) C.bumpV -= sx * B.push * pk;
        const slow = 1 - (1 - B.slow) * soft;
        if (!A.rail) A.speed *= slow;
        if (!C.rail) C.speed *= slow;
        if (lined && cv > 0) front.speed += Math.min(1.2, cv * 0.4);
        ev.push({ t: 'touch', a, b, p, p2, x, d, kids });
        continue;
      }
      // va mạnh
      const canFall = !(victim.isPlayer && this.diff === 'easy');
      const vs = victim === A ? sx : -sx; // bên bị tông văng về phía này
      victim.bumpV += vs * B.push * 1.5;
      rammer.bumpV -= vs * B.push * 0.6;
      rammer.speed *= kind === 'rear' ? B.ram : B.side;
      rammer.wobT = B.wob * 1.4;
      if (kind === 'top') { rammer.vy = Math.max(rammer.vy, 4.2); rammer.airG = 1; rammer.air = null; }
      if (kind === 'rear') victim.speed += Math.min(2, cv * 0.5);
      if (canFall) {
        this._fall(victim);
        victim.knocked++;
        victim.bumpV = vs * B.push * 0.8;
        ev.push({ t: 'crash', v: victim.idx, by: rammer.idx, p: victim.isPlayer ? victim.idx : -1, q: rammer.isPlayer ? rammer.idx : -1, kind, x, d });
      } else {
        // bé ở mức Dễ: chỉ bị đẩy mạnh, không ngã
        victim.speed *= 0.9; victim.wobT = B.wob * 1.4;
        ev.push({ t: 'touch', a, b, p, p2, x, d, kids, strong: true });
      }
    }
  }

  // "chờ bé": bạn thú đang đi trước bé gap mét (âm = đang ở sau) thì nhân tốc độ với bao nhiêu
  _aiBand(gap) { return gap > 14 ? 0.86 : gap > 7 ? 0.94 : gap < -16 ? 1.12 : gap < -8 ? 1.05 : 1; }
  // tốc độ bạn thú muốn đạt (chưa tính "chờ bé")
  _aiWant(R) { return this.paceAt(R.d) * R.ai.pace; }
  _aiTuck(R, grade) { return grade > 0.2; }

  // Bạn thú: bám theo đường trượt đẹp, thỉnh thoảng hụt cổng / va vật cản; nhanh chậm theo bé để cuộc đua luôn sát nút
  _ai(R, dt) {
    if (!this.started) return;
    const K = this.K, A = R.ai, half = this.half;
    R.stumbleT -= dt; R.invulnT -= dt; R.tuckT -= dt;
    if (R.finished) { this._glide(R, dt, R.x); return; }
    const down = R.stumbleT > 0, prevD = R.d;
    // nhắm cổng kế tiếp: bạn khéo thì đi giữa cổng, bạn vụng thì lệch ra ngoài
    for (; R.gi < this.gates.length && this.gates[R.gi].d < R.d; R.gi++);
    if (A.gate !== R.gi) {
      A.gate = R.gi;
      const g = this.gates[R.gi];
      // bạn khéo: đi trong cổng, theo vệt riêng của mình; bạn vụng: lệch hẳn ra ngoài cổng
      A.err = !g ? A.bias : this.rand() < A.skill ? clamp(A.bias + (this.rand() - 0.5) * 0.6, -(g.w / 2 - 0.45), g.w / 2 - 0.45) : (this.rand() < 0.5 ? -1 : 1) * (g.w / 2 + 0.4 + this.rand());
    }
    let xt = clamp(this.lineAt(R.d + 7) + A.err + Math.sin(this.time * 0.9 + A.ph) * 0.3, -half + 0.7, half - 0.7);
    xt = this._aiAim(R, xt, down);
    // vật cản phía trước: nhảy qua (nếu nhảy được), ngồi thấp chui qua (thanh chắn) hoặc lượn tránh
    for (; R.ti < this.things.length && this.things[R.ti].d < prevD - 2; R.ti++);
    A.dodge = damp(A.dodge, 0, 2.5, dt);
    let duck = false;
    for (let k = R.ti; k < this.things.length && this.things[k].d < R.d + 15; k++) {
      const o = this.things[k], T = this.T[o.type];
      if (o.d < R.d - 0.5 || (Math.abs(o.x - xt) > T.r + 0.6 && Math.abs(o.x - R.x) > T.r + 0.6)) continue;
      if (A.seen !== o) { A.seen = o; A.ok = this.rand() < A.skill + 0.12; }
      if (!A.ok) break; // bạn vụng: không kịp tránh
      if (T.low) { if (o.d - R.d < R.speed * 0.5) duck = true; }
      else if (T.h > 0) { if (o.d - R.d < R.speed * 0.32 && R.y <= 0.01 && !down) { R.vy = K.jumpV; R.airG = 1; } }
      else A.dodge = (xt >= o.x ? 1 : -1) * Math.max(0, T.r + 1.1 - Math.abs(xt - o.x));
      break;
    }
    xt = clamp(xt + A.dodge, -half + 0.5, half - 0.5);
    // (bản 2.7) giữ khoảng cách với người ở gần — bạn thú "biết né và phanh":
    //   • đang ở cạnh ai đó (ngang nhau hoặc sắp ngang nhau): ở yên bên mình, không lượn cắt ngang qua người ấy;
    //   • người ở phía trước nằm ngay trên đường mình định đi: chọn một bên để vượt rồi giữ bên đó (bạn khéo thì luôn né, bạn
    //     vụng thỉnh thoảng không kịp); với bé thì bạn nào cũng né, kể cả khi bé ở ngay phía sau (để bé thấy đường);
    //   • bé đang lượn về phía mình: dạt ra sớm hơn và chậm lại một nhịp cho bé lượn qua trước mặt;
    //   • thẳng hàng sau lưng ai đó mà đã sát: phanh lại chứ không tông; vừa chạm ai xong thì giữ xa hơn một lúc.
    let brake = 0, quick = 1;
    const B = K.bump;
    if (B) A.shy -= dt;
    if (B && !down) {
      const slowTo = (v) => { brake = brake ? Math.min(brake, v) : Math.max(1, v); };
      for (const O of this.racers) {
        if (O === R || !this.sameRoad(R, O) || O.finished || O.resting) continue;
        const ad = O.d - R.d; // > 0: O ở phía trước
        const kid = O.isPlayer;
        const fore = kid ? 8 : 7, aft = kid ? 8 : B.len + 0.6;
        if (ad > fore || ad < -aft) { A.sides.delete(O); continue; }
        let st = A.sides.get(O);
        if (!st) { st = { care: kid || this.rand() < A.skill + 0.15, side: 0 }; A.sides.set(O, st); }
        if (!st.care) continue;
        const shy = A.shy > 0 ? 0.8 : 0;
        const need = 2 * B.r + 0.5 + shy;
        const sideNow = Math.sign(R.x - O.x) || (R.idx > O.idx ? 1 : -1); // mình đang ở bên nào của người kia
        const come = kid ? Math.max(0, clamp(O.laneV, -5, 5) * sideNow) : 0; // bé đang lượn về phía mình nhanh cỡ nào
        const ox = O.x + sideNow * come * 0.3; // chỗ bé sắp tới
        const gapX = Math.abs(R.x - O.x);
        // "ở cạnh nhau": ngang nhau, hoặc sắp ngang nhau (người sau đang nhanh hơn). Với bé: bé còn cách phía sau dưới 4,5 m thì
        // cũng tính — bạn thú không lượn cắt ngang ngay trước mặt bé.
        const beside = ad > -Math.max(kid ? 4.5 : 0, B.len + 0.6 + Math.max(0, O.speed - R.speed) * 0.8) && ad < B.len + 0.6 + Math.max(0, R.speed - O.speed) * 0.6;
        if (beside) {
          const lim = ox + sideNow * need;
          if (sideNow * (xt - lim) < 0) xt = lim;
          st.side = sideNow;
        } else if (Math.abs(xt - ox) < need) {
          if (!st.side) st.side = gapX > 0.3 ? sideNow : Math.abs(xt - ox) > 0.2 ? Math.sign(xt - ox) : O.x > 0 ? -1 : 1;
          if (Math.abs(ox + st.side * need) > half - 0.5) st.side = -st.side; // bên đó hết chỗ thì vượt bên kia
          const near = clamp((ad >= 0 ? 1 - ad / fore : 1 + ad / aft) * 2.4, 0, 1); // càng gần càng phải tách đủ
          xt += (ox + st.side * need - xt) * near;
        } else st.side = 0;
        const behind = ad > 0 || (ad === 0 && R.idx > O.idx);
        // thẳng hàng sau lưng mà đã sát: không nhanh hơn người trước
        if (behind && ad < (kid ? 6 : 4.2) && gapX < 2 * B.r + 0.15 && R.speed > O.speed * 0.97) slowTo(O.speed * 0.97);
        // bé đang lượn sang phía mình, mình vừa chạm ai xong, hoặc bị kẹp giữa người kia và mép đường → tách ra theo chiều dọc:
        const squeezed = beside && gapX < need - 0.25 && Math.abs(R.x) > half - 0.75;
        if (gapX < need + 0.9 && (come > 1.5 || shy || squeezed)) {
          // với bé: mình đang nhỉnh hơn thì vọt lên cho thoáng, ngang hoặc ở sau thì chậm lại cho bé lượn qua trước mặt
          if (kid) { if (ad < -0.4 && ad > -3.2) quick = 1.15; else if (ad >= -0.4 && ad < B.len + 1.5) slowTo(O.speed * 0.8); }
          // với bạn thú khác: chỉ người ở sau / ngang phanh — người ở trước cứ đi, để hai bạn không cùng phanh chờ nhau
          else if (behind && ad < B.len + 1.5) slowTo(O.speed * 0.88);
        }
      }
      xt = clamp(xt, -half + 0.5, half - 0.5);
    }
    if (down) xt = R.x;
    const grade = this.gradeAt(R.d);
    let vt = this._aiWant(R);
    // đi trước bé xa quá thì chậm lại, tụt sau xa quá thì nhanh lên
    const P = this.players[Math.min(R.track, this.players.length - 1)];
    if (!P.finished) vt *= this._aiBand(R.d - P.d);
    vt *= quick;
    if (brake > 0) vt = Math.min(vt, brake);
    if (down) vt = K.fallV;
    A.base = damp(A.base, vt, 1, dt);
    A.brake = brake;
    R.speed = toward(R.speed, vt, (vt > R.speed ? K.acc : K.dec) * dt);
    R.tuck = (duck || this._aiTuck(R, grade)) && !down && R.y <= 0.05 && !R.rail;
    if (R.tuck) R.tuckT = 0.25;
    this._glide(R, dt, xt);
    this._aiRails(R, prevD, down, dt);
    R.landed = 0;
    // ụ nhảy
    for (; R.ri < this.ramps.length && this.ramps[R.ri].d < prevD; R.ri++);
    const rp = this.ramps[R.ri];
    if (rp && prevD < rp.d && R.d >= rp.d && Math.abs(R.x - rp.x) < rp.w / 2 && !down) { R.vy = K.rampV; R.y = Math.max(R.y, 0.02); R.airG = K.rampGrav; R.air = { nice: false }; }
    // va vật cản
    for (let k = R.ti; k < this.things.length && this.things[k].d < R.d + 1; k++) {
      const o = this.things[k], T = this.T[o.type];
      if (prevD > o.d + 0.6 || R.d < o.d - 0.6 || Math.abs(R.x - o.x) > T.r || (T.low ? R.tuck || R.tuckT > 0 : T.h > 0 && R.y > T.h) || down || R.invulnT > 0) continue;
      if (T.fall) { this._fall(R); R.bumps++; } else { R.vy = Math.max(R.vy, 4.6); R.y = Math.max(R.y, 0.02); R.speed *= 0.82; R.invulnT = 0.5; }
    }
    if (R.d >= this.length) { R.finished = true; R.finishTime = this.time; R.rail = null; }
  }
  _aiAim(R, xt) { return xt; }
  _aiRails() {}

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
Ski.K = SKI;
Ski.DIFFS = SKI_DIFF;
Ski.THINGS = SKI_THINGS;
Ski.LENGTHS = SKI_LENGTHS;
