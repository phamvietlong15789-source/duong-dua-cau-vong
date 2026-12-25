// Luật cuộc đua: sinh đường đua, vật lý chạy/nhảy/trượt, va chạm nhẹ nhàng, đối thủ máy, xếp hạng.
// Hỗ trợ 1 hoặc 2 bé (mỗi bé một đường riêng, vật cản giống hệt nhau) và luật riêng theo chủ đề.
import { LANES } from './world.js';
import { clamp, damp, rng } from '../shared/util.js';

export const MIN_SPEED = 2.5;
export const MAX_SPEED = 15;
export const BOOST_ADD = 6.5;
export const STARS_FOR_BOOST = 8;
export const LENGTHS = { short: 650, medium: 1300, long: 1950 };
export const FULL = 9; // vật cản chắn cả 3 làn
const GAPS = { easy: [38, 50], normal: [30, 42], hard: [24, 34] };
const RIVAL_BASE = { easy: [8.6, 10.2], normal: [10.4, 12.2], hard: [12.2, 13.8] };
const RIVAL_SKILL = { easy: [0.55, 0.8], normal: [0.7, 0.9], hard: [0.82, 0.97] };
const WEIGHTS = {
  easy: { fullLog: 3, fullBar: 3, log: 2, bar: 2, boxes2: 1, box: 2, stars: 2, mixed: 0 },
  normal: { fullLog: 2, fullBar: 2, log: 2, bar: 2, boxes2: 2, box: 2, stars: 1, mixed: 1 },
  hard: { fullLog: 1, fullBar: 1, log: 2, bar: 2, boxes2: 3, box: 1, stars: 1, mixed: 2 },
};
const NO_INPUT = { lane: 0, run: 0, jump: false, crouch: false, boost: false };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// địa hình: lên dốc thì cùng sức chạy sẽ chậm hơn, xuống dốc nhanh hơn, ngồi xuống khi xuống dốc thì trượt nhanh hơn nữa
const UPHILL = 0.24, DOWNHILL = 0.16, DOWNSLIDE = 0.2;
// Đồi thật (bản 2.5): đường đua có độ cao theo quãng đường. Mỗi quả đồi lên mềm (dài up mét) rồi xuống mềm (dài down mét),
// cao h mét; độ cao của đường = tổng các quả đồi. ref: độ dốc (mét cao / mét dài) được coi là "dốc hết cỡ" trong luật tốc độ
// (slope = ±1) · cover: phần quãng đường là dốc · first / last: đầu và cuối đường để phẳng · gap: hai đồi cách nhau ít nhất
// chừng này mét · max: nhiều nhất bao nhiêu đỉnh (bằng số ô trong shader). Kiểu đồi: low = gò thấp · high = đồi cao ·
// wave = đồi đôi lượn sóng (2 đỉnh liền nhau, lap: đồi sau bắt đầu khi đồi trước mới xuống được một phần) ·
// slide = leo ngắn rồi dốc trượt dài. w: hay gặp cỡ nào.
export const HILL = {
  ref: 0.17, cover: [0.4, 0.45], first: 60, last: 70, gap: 14, max: 12, steep: 0.38, // steep: chỗ dốc nhất của đoạn lên không quá chừng này
  kinds: {
    low: { up: [24, 30], down: [24, 30], h: [2.7, 3.3], w: 1.0 },
    high: { up: [50, 60], down: [46, 56], h: [8, 10], w: 1.3 },
    wave: { up: [32, 38], down: [30, 36], h: [4.4, 5.4], w: 0.9, n: 2, lap: 0.35 },
    slide: { up: [38, 44], down: [92, 108], h: [8.5, 10], w: 1.0 },
  },
};
// số đỉnh đồi theo chiều dài đường: 650 m → 3, 1300 m → 7, 1950 m → 10, các chặng hành trình 450–950 m → 2–5
export const hillCount = (L) => Math.min(HILL.max, Math.max(2, Math.round((L - 130) / 175)));
const hillS = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const hillG = (t) => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));
// Đua 2 bé: một bé đứng yên lâu (hoặc ra khỏi khung hình) trong lúc bạn còn chạy thì bé đó "nghỉ": một đám mây chở
// nhân vật bay theo sau bạn (không va vật cản, không nhặt sao), bạn chạy hết sức không phải chờ. Bản 2.4: mây không còn lao
// lên đuổi bạn — ở gần thì bay chậm hơn bạn một chút nên bé nghỉ tụt dần ra sau; tụt tới chừng far mét thì bay bằng bạn để
// camera vẫn thấy cả hai bé; không bao giờ vượt bạn. Bé chạy tại chỗ lại (hoặc bật nhảy) là mây hạ xuống.
// run: sức chạy dưới mức này là đứng yên · after: đứng yên bao lâu thì nghỉ · away: ra khỏi khung hình bao lâu thì nghỉ ·
// back / backT: chạy lại mạnh cỡ nào, bao lâu thì vào lại · slow: ở gần bạn thì mây bay bằng bao nhiêu phần tốc độ của bạn ·
// far: mây giữ cách sau bạn chừng này mét · keep: ở xa hơn far thì mây bay nhỉnh hơn bạn tối đa chừng này phần (rất ít, mắt
// thường không thấy) để từ từ về lại chừng far mét · home: bạn về đích rồi thì mây đưa bé về đích ít nhất chừng này m/giây ·
// y: mây cao bao nhiêu (hop: gặp hộp quà / cổng chắn ở làn mình thì mây bay vọt lên cao chừng này để vượt qua, không đi xuyên)
export const REST = { run: 0.12, after: 2.5, away: 1.0, back: 0.3, backT: 0.4, slow: 0.85, far: 10, keep: 0.08, home: 6, y: 0.9, hop: 2.35 };
// Thung Lũng Khủng Long: lội vào vũng bùn thì chạy chậm lại (không ngã); nhảy qua hoặc chạy sang làn khác để tránh.
// slow: tốc độ còn lại bao nhiêu · linger: ra khỏi bùn rồi còn chậm thêm bao lâu · full / lane: dài bao nhiêu mét
export const MUD = { slow: 0.55, linger: 0.3, full: 3.2, lane: 7 };
// Vật phẩm trên đường (mọi màn đua): bé chạm vào là dùng ngay, không cần động tác mới. t: dùng được bao nhiêu giây.
// shoe: Giày Gió — chạy nhanh hơn (ít nhất min m/giây rồi cộng thêm add) · shield: Khiên Bong Bóng — va vật cản / lội bùn
// không sao, zombie không túm được · magnet: Nam Châm — hút mọi ngôi sao trong reach mét phía trước · dino: cưỡi Khủng Long Con —
// chạy nhanh, húc bay vật cản, lội bùn không chậm. gap: khoảng cách giữa hai vật phẩm (mét)
export const ITEMS = { shoe: { t: 6, add: 3.2, min: 12 }, shield: { t: 8 }, magnet: { t: 8, reach: 7 }, dino: { t: 6, add: 4.2, min: 12.5 }, gap: [105, 150], h: 1.05 };
export const ITEM_KINDS = ['shoe', 'shield', 'magnet', 'dino'];
// Khủng Long Vua (chặng cuối hành trình): chạy cạnh đường, cách mép làn phải x mét, không vào làn của bé, không va vật cản.
// Phần lớn đường đua thì chạy ngay trước bé dẫn đầu chừng lead mét (để bé luôn thấy bạn ấy bên cạnh; tốc độ trong khoảng min–max);
// đoạn cuối (từ final của đường) chạy đều tốc độ last — bé chạy đều, ít va vật cản là vượt được và về trước.
export const KING = { x: 2.9, lead: 3, min: 6, max: 17, final: 0.82, last: 10.4 };
// Màn Chạy Trốn Zombie: đàn zombie đuổi phía sau mỗi bé (khoảng cách tính bằng mét)
export const CHASE = { start: 12, catch: 1.3, reset: 10, grace: 2.5, trip: 1.4, close: 6, max: 30, steal: 3, base: { easy: 7.6, normal: 8.8, hard: 10.2 } };
const slopeFactor = (slope, sliding) => (slope >= 0 ? 1 - UPHILL * slope : 1 + (DOWNHILL + (sliding ? DOWNSLIDE : 0)) * -slope);

function makeRacer(def, isPlayer, lane, d, track) {
  return {
    def, isPlayer, lane, d, track, idx: 0, x: LANES[lane + 1], laneV: 0, y: 0, vy: 0, speed: 0, slideT: 0, stumbleT: 0, invulnT: 0, boostT: 0, mudT: 0,
    jumpBuf: 0, finished: false, finishTime: 0, ai: null, meter: 0, starCount: 0, bumps: 0, seg: -1, hseg: '',
    resting: false, stillT: 0, awayT: 0, restIn: 0, restSum: 0, // đua 2 bé: đang nghỉ trên mây, đứng yên bao lâu, nghỉ tổng cộng bao lâu
    fx: { shoe: 0, shield: 0, magnet: 0, dino: 0 }, itemCount: 0, // vật phẩm đang dùng (còn bao nhiêu giây), đã nhặt bao nhiêu
  };
}

export class Race {
  constructor({ length = 'short', difficulty = 'easy', seed = Date.now() & 0xffff, playerDefs, rivalDefs, physics, bounces = false, chase = false, mud = false, items = false, itemKinds = null, mudRate = 2, king = null, hills = 1 }) {
    this.length = typeof length === 'number' ? length : LENGTHS[length] || LENGTHS.short;
    this.diff = GAPS[difficulty] ? difficulty : 'easy';
    this.rand = rng(seed);
    this.grav = (physics && physics.grav) || 24;
    this.jumpV = (physics && physics.jumpV) || 8.6;
    this.airT = (2 * this.jumpV) / this.grav; // thời gian trên không của một cú nhảy
    this.apex = (this.jumpV * this.jumpV) / (2 * this.grav); // độ cao cú nhảy
    this.bounceV = Math.sqrt(2 * this.grav * 3.3); // bong bóng nâng lên cao ~3,3 m
    this.hasBounces = !!bounces;
    this.hillK = clamp(+hills || 0, 0, 1.4); // độ cao đồi: 1 = bình thường, hành trình: vùng đầu thấp hơn, vùng núi lửa cao hơn; 0 = đường phẳng
    this.hasMud = !!mud;
    this.mudRate = mudRate;
    this.muds = [];
    this.hasItems = !!items;
    this.itemKinds = itemKinds && itemKinds.length ? itemKinds : ITEM_KINDS;
    this.items = [];
    this.time = 0;
    this.started = false;
    this.practice = true;
    this.stars = [];
    this.obstacles = [];
    this.pads = [];
    this.bounces = [];
    this.players = playerDefs.map((def, t) => makeRacer(def, true, 0, 0, t));
    this.tracks = this.players.length;
    this.player = this.players[0];
    this.racers = [...this.players];
    const addRival = (def, lane, d, track) => {
      const r = makeRacer(def, false, lane, d, track);
      const [b0, b1] = RIVAL_BASE[this.diff];
      const [k0, k1] = RIVAL_SKILL[this.diff];
      r.ai = { base: b0 + this.rand() * (b1 - b0), skill: k0 + this.rand() * (k1 - k0), ph: this.rand() * 6, wob: 0.4 + this.rand() * 0.5, lastO: null, ok: true, dodge: lane, wander: 2 + this.rand() * 3 };
      this.racers.push(r);
    };
    if (this.tracks === 1) {
      const slots = [[-1, 1], [1, 1], [-1, 3.6], [1, 3.6]];
      rivalDefs.forEach((def, i) => addRival(def, slots[i % 4][0], slots[i % 4][1], 0));
    } else {
      // 2 bé: mỗi đường có thêm một bạn thú chạy ở làn ngoài
      rivalDefs.slice(0, 2).forEach((def, i) => addRival(def, i === 0 ? -1 : 1, 1, i));
    }
    this.kingR = null;
    if (king) { // Khủng Long Vua chạy cạnh đường bên phải (đua 2 bé: bên phải đường của bé phải)
      const K = makeRacer(king, false, 1, 0, this.tracks - 1);
      K.ai = { king: true, base: KING.last };
      K.x = LANES[2] + KING.x;
      this.racers.push(K);
      this.kingR = K;
    }
    this.racers.forEach((r, i) => { r.idx = i; });
    this.chase = chase ? this.players.map(() => ({ gap: CHASE.start, speed: 0, close: false, graceT: 0, tripT: 0, caught: 0, stolen: 0 })) : null;
    this._terrain();
    this._generate();
  }

  // Địa hình theo quãng đường: khúc cua trái/phải và đồi thật (bản 2.5). Làn đường, vật cản, va chạm giữ nguyên;
  // khúc cua chỉ uốn hình ảnh; đồi thì đường có độ cao thật (hình ảnh nâng lên / hạ xuống theo) và đổi tốc độ theo độ dốc.
  // Khúc cua và đồi xếp độc lập nên có lúc vừa cua vừa lên dốc.
  _terrain() {
    const R = this.rand, L = this.length;
    const curves = [];
    let d = 60 + 20 + R() * 50, dir = R() < 0.5 ? -1 : 1;
    for (;;) {
      const len = 55 + R() * 35;
      if (d + len > L - 70) break;
      if (R() < 0.75) dir = -dir; // thường đổi chiều so với khúc cua trước
      curves.push({ d0: d, d1: d + len, kind: dir < 0 ? 'left' : 'right', amt: 0.7 + R() * 0.3 });
      d += len + 70 + R() * 90;
    }
    this.curves = curves;
    this.hills = this.hillK > 0 ? this._hills() : [];
    // danh sách gộp (để xem / thử): khúc cua + từng đoạn lên dốc, xuống dốc
    this.terrain = [...curves, ...this.hills.flatMap((q) => [{ d0: q.d0, d1: q.d0 + q.up, kind: 'up', hill: q.kind }, { d0: q.d0 + q.up, d1: q.d1, kind: 'down', hill: q.kind }])]
      .sort((a, b) => a.d0 - b.d0);
  }

  // Xếp đồi: đúng hillCount(L) đỉnh, không có hai đồi cùng kiểu liền nhau, tổng chiều dài dốc nằm trong HILL.cover của đường.
  _hills() {
    const R = this.rand, L = this.length, K = HILL.kinds, k = this.hillK;
    const n = hillCount(L), room = L - HILL.first - HILL.last;
    const rnd = ([a, b]) => a + R() * (b - a);
    let best = null;
    for (let tries = 0; tries < 60; tries++) {
      // chọn kiểu cho từng đồi
      const seq = [];
      let left = n, prev = '';
      while (left > 0) {
        const names = Object.keys(K).filter((x) => x !== prev && (K[x].n || 1) <= left);
        const wt = names.map((x) => K[x].w * (x === 'high' || x === 'slide' ? 0.6 + 0.4 * k : 1)); // đường càng dốc càng hay gặp đồi cao
        let r = R() * wt.reduce((a, b) => a + b, 0), name = names[names.length - 1];
        for (let i = 0; i < names.length; i++) { r -= wt[i]; if (r < 0) { name = names[i]; break; } }
        seq.push(name); left -= K[name].n || 1; prev = name;
      }
      if (n >= 3 && !seq.includes('high') && !seq.includes('slide')) continue; // đường nào cũng có ít nhất một đồi lớn
      // kích thước từng đồi: hillK nhân vào chiều cao (đồi cao hơn và dốc hơn); đoạn lên quá dốc thì kéo dài ra cho vừa HILL.steep
      const feats = seq.map((name) => {
        const q = K[name], parts = [];
        let off = 0;
        for (let j = 0; j < (q.n || 1); j++) {
          const h = rnd(q.h) * k, up = Math.max(rnd(q.up), (1.5 * h) / HILL.steep), down = Math.max(rnd(q.down), (1.5 * h) / HILL.steep);
          if (j > 0) off -= parts[j - 1].down * q.lap;
          parts.push({ off, up, down, h });
          off += up + down;
        }
        return { name, parts, len: off };
      });
      const total = feats.reduce((a, f) => a + f.len, 0);
      const lo = HILL.cover[0] * L, hi = HILL.cover[1] * L;
      const f = total < lo ? lo / total : total > hi ? hi / total : 1; // co giãn cả chiều dài lẫn chiều cao (giữ nguyên độ dốc)
      const fits = total * f + (feats.length - 1) * HILL.gap <= room;
      const cand = { feats, f, score: Math.abs(Math.log(f)) + (fits ? 0 : 9) };
      if (!best || cand.score < best.score) best = cand;
      if (fits && f >= 0.9 && f <= 1.12) break; // vừa đẹp: đồi gần đúng cỡ chuẩn; không thì thử cách xếp khác, cuối cùng lấy cách gần chuẩn nhất
    }
    // đặt lên đường: chia phần đường phẳng còn lại cho các khoảng trước / giữa / sau các đồi
    const { feats } = best;
    let { f } = best;
    const m = feats.length;
    let total = feats.reduce((a, q) => a + q.len, 0) * f;
    if (total + (m - 1) * HILL.gap > room) { const g = (room - (m - 1) * HILL.gap) / total; f *= g; total *= g; } // đường quá ngắn: thu nhỏ cho vừa
    const slack = Math.max(0, room - total - (m - 1) * HILL.gap);
    const ws = Array.from({ length: m + 1 }, () => 0.5 + R());
    const wsum = ws.reduce((a, b) => a + b, 0);
    const out = [];
    let d = HILL.first + (slack * ws[0]) / wsum;
    feats.forEach((q, j) => {
      q.parts.forEach((p, i) => {
        const d0 = d + p.off * f, up = p.up * f, down = p.down * f;
        out.push({ d0, up, down, h: p.h * f, top: d0 + up, d1: d0 + up + down, kind: q.name, part: i });
      });
      d += q.len * f + HILL.gap + (slack * ws[j + 1]) / wsum;
    });
    return out;
  }

  // độ cao của mặt đường (mét) và độ dốc (mét cao / mét dài, dương = lên dốc) tại quãng đường d
  heightAt(d) {
    let y = 0;
    for (const q of this.hills) { if (d <= q.d0) break; if (d < q.d1) y += q.h * (hillS((d - q.d0) / q.up) - hillS((d - q.top) / q.down)); }
    return y;
  }
  gradeAt(d) {
    let g = 0;
    for (const q of this.hills) { if (d <= q.d0) break; if (d < q.d1) g += q.h * (hillG((d - q.d0) / q.up) / q.up - hillG((d - q.top) / q.down) / q.down); }
    return g;
  }

  // { curve: −1..1 (âm = cua trái) · slope: −1..1 (dương = lên dốc; ±1 = dốc từ HILL.ref trở lên) · grade: độ dốc thật · h: độ cao }
  // khúc cua chuyển mềm trong 12 m ở hai đầu mỗi đoạn
  terrainAt(d) {
    let curve = 0;
    for (const s of this.curves) {
      if (d < s.d0 - 12) break;
      if (d > s.d1 + 12) continue;
      const w = smooth(s.d0 - 12, s.d0 + 12, d) * (1 - smooth(s.d1 - 12, s.d1 + 12, d));
      curve += (s.kind === 'left' ? -1 : 1) * w * s.amt;
    }
    const grade = this.gradeAt(d);
    return { curve: clamp(curve, -1, 1), slope: clamp(grade / HILL.ref, -1, 1), grade, h: this.heightAt(d) };
  }
  // khúc cua đang chạy qua (−1 nếu không)
  segAt(d) {
    for (let i = 0; i < this.curves.length; i++) { const s = this.curves[i]; if (d >= s.d0 && d < s.d1) return i; }
    return -1;
  }
  // đang lên hay xuống quả đồi nào: { i, kind: 'up' | 'down', hill } (null nếu đang ở chỗ phẳng)
  hillAt(d) {
    const g = this.gradeAt(d);
    if (Math.abs(g) < 0.03) return null;
    let i = -1;
    for (let j = 0; j < this.hills.length; j++) { const q = this.hills[j]; if (d >= q.d0 && d < q.d1 && (g > 0 ? d < q.top : d >= q.top)) i = j; }
    return i < 0 ? null : { i, kind: g > 0 ? 'up' : 'down', hill: this.hills[i] };
  }

  _generate() {
    const R = this.rand, L = this.length;
    const [g0, g1] = GAPS[this.diff];
    const Wt = { ...WEIGHTS[this.diff], bubble: this.hasBounces ? 2 : 0, mud: this.hasMud ? this.mudRate : 0 };
    const names = Object.keys(Wt);
    const total = names.reduce((a, k) => a + Wt[k], 0);
    const pick = () => { let r = R() * total; for (const k of names) { r -= Wt[k]; if (r < 0) return k; } return 'stars'; };
    const lane = () => Math.floor(R() * 3) - 1;
    const other = (a) => { const opts = [-1, 0, 1].filter((l) => l !== a); return opts[Math.floor(R() * opts.length)]; };
    const ob = (d, l, type) => this.obstacles.push({ d, lane: l, type, hit: 0, passed: 0, hitT: [-9, -9], color: Math.floor(R() * 5) });
    const star = (d, l, h) => this.stars.push({ d, lane: l, h, taken: 0 });
    const line = (d0, l, n, h = 0.9, step = 2.2) => { for (let i = 0; i < n; i++) star(d0 + i * step, l, h); };
    // vòng cung sao phía trên vật cản, kéo giãn theo độ cao và độ dài cú nhảy của chủ đề
    const hs = this.apex / 1.54, ts = this.airT / 0.717;
    const arc = (d, l) => { [[-2.6, 1.3], [-1.2, 2.0], [0, 2.3], [1.2, 2.0], [2.6, 1.3]].forEach(([dd, h]) => star(d + dd * ts, l, 0.9 + (h - 0.9) * hs)); };
    const intro = ['fullLog', 'fullBar', 'box'];
    if (this.hasBounces) intro.push('bubble');
    if (this.hasMud) intro.push('mud');
    let d = 48, k = 0;
    while (d < L - 30) {
      let pat = k < intro.length ? intro[k] : pick();
      // đoạn xuống dốc rõ: chỉ có cổng (ngồi xuống là vừa chui vừa trượt nhanh) và hàng sao
      // (mấy vật cản làm quen đầu đường thì giữ nguyên, kể cả khi rơi vào đoạn xuống dốc)
      if (k >= intro.length && this.terrainAt(d).slope < -0.45) pat = ['fullBar', 'bar', 'stars', 'stars'][Math.floor(R() * 4)];
      switch (pat) {
        case 'fullLog': ob(d, FULL, 'log'); arc(d, lane()); break;
        case 'fullBar': ob(d, FULL, 'bar'); line(d - 4.4, lane(), 5, 0.55); break;
        case 'log': { const a = lane(); ob(d, a, 'log'); arc(d, a); line(d - 8, other(a), 4); break; }
        case 'bar': { const a = lane(); ob(d, a, 'bar'); line(d - 4.4, a, 5, 0.55); break; }
        case 'boxes2': { const free = k < intro.length ? 1 : lane(); for (const l of [-1, 0, 1]) if (l !== free) ob(d, l, 'box'); line(d - 6, free, 5); break; }
        case 'box': { const a = k < intro.length ? 0 : lane(); ob(d, a, 'box'); line(d - 6, other(a), 5); break; }
        case 'mixed': { const ls = [-1, 0, 1].sort(() => R() - 0.5); ob(d, ls[0], 'log'); ob(d, ls[1], 'bar'); ob(d, ls[2], 'box'); arc(d, ls[0]); break; }
        case 'mud': {
          // vũng bùn: chắn cả đường (nhảy qua, có vòng sao phía trên) hoặc một làn (chạy sang làn khác có hàng sao)
          if (k >= intro.length && R() < 0.4) { this.muds.push({ d, lane: FULL, len: MUD.full, hit: 0 }); arc(d, lane()); }
          else { const a = k < intro.length ? 0 : lane(); this.muds.push({ d, lane: a, len: MUD.lane, hit: 0 }); line(d - 4, other(a), 5); }
          break;
        }
        case 'bubble': {
          // bong bóng nâng: giẫm lên là bay cao, sao xếp theo đường bay
          const a = k < intro.length ? 0 : lane();
          this.bounces.push({ d, lane: a, used: 0, popT: [-9, -9] });
          const T = (2 * this.bounceV) / this.grav;
          for (let i = 1; i <= 6; i++) { const t = (T * i) / 7; star(d + 10 * t, a, Math.max(0.9, this.bounceV * t - 0.5 * this.grav * t * t + 0.8)); }
          line(d - 7, a, 3);
          break;
        }
        default: { let l = lane(); for (let i = 0; i < 9; i++) { if (i % 3 === 0 && i) l = other(l); star(d - 8 + i * 2.2, l, 0.9); } }
      }
      const gap = g0 + R() * (g1 - g0);
      if (k % 4 === 2) this.pads.push({ d: d + gap * 0.5, lane: lane(), used: 0 });
      d += gap;
      k++;
    }
    // khúc cua: hàng sao ở làn phía trong để bé nghiêng người lấy
    for (const sg of this.curves) {
      const l = sg.kind === 'left' ? -1 : 1;
      for (let x = sg.d0 + 10; x < sg.d1 - 8; x += 3.2) {
        if (this.obstacles.some((o) => Math.abs(o.d - x) < 5 && (o.lane === l || o.lane === FULL))) continue;
        if (this.stars.some((st) => Math.abs(st.d - x) < 1.5 && st.lane === l)) continue;
        star(x, l, 0.9);
      }
    }
    this.obstacles.sort((a, b) => a.d - b.d);
    this.muds.sort((a, b) => a.d - b.d);
    if (this.hasItems) this._placeItems();
    this.stars.sort((a, b) => a.d - b.d);
  }

  // Vật phẩm: cách nhau 105–150 m, đặt ở làn trống (không có vật cản / vũng bùn gần đó), các loại xoay vòng
  _placeItems() {
    const R = this.rand, L = this.length;
    const order = [...this.itemKinds].sort(() => R() - 0.5);
    const [g0, g1] = ITEMS.gap;
    let k = 0;
    for (let d = 88 + R() * 22; d < L - 60; d += g0 + R() * (g1 - g0)) {
      for (let tryN = 0; tryN < 5; tryN++, d += 6) {
        const free = [-1, 0, 1].filter((l) => !this.obstacles.some((o) => Math.abs(o.d - d) < 7 && (o.lane === l || o.lane === FULL))
          && !this.muds.some((m) => Math.abs(m.d - d) < m.len / 2 + 4 && (m.lane === l || m.lane === FULL))
          && !this.bounces.some((b) => Math.abs(b.d - d) < 6 && b.lane === l));
        if (!free.length) continue;
        const lane = free[Math.floor(R() * free.length)];
        this.items.push({ d, lane, kind: order[k++ % order.length], h: ITEMS.h, taken: 0, takenT: [-9, -9] });
        this.stars = this.stars.filter((st) => !(st.lane === lane && Math.abs(st.d - d) < 2.6));
        break;
      }
    }
  }

  // Đang lội trong vũng bùn? (đang nhảy trên không thì không)
  _inMud(R) {
    if (R.y > 0.25) return null;
    for (const m of this.muds) {
      if (m.d - m.len / 2 > R.d) break;
      if (m.d + m.len / 2 < R.d) continue;
      if (m.lane === FULL || Math.abs(R.x - LANES[m.lane + 1]) < 1.1) return m;
    }
    return null;
  }

  start() { this.started = true; this.practice = false; this.time = 0; }

  // inputs: mảng (mỗi bé một phần tử) { lane, run (0..1), jump, crouch, boost, away (camera không thấy bé) }
  update(dt, inputs) {
    const ev = [];
    if (this.started) this.time += dt;
    const duo = this.tracks === 2;
    // --- các bé ---
    this.players.forEach((P, i) => {
      const input = inputs[i] || NO_INPUT;
      if (duo && this._rest(P, this.players[1 - i], input, i, dt, ev)) return; // đang nghỉ trên mây
      P.lane = clamp(input.lane | 0, -1, 1);
      let want = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * clamp(input.run, 0, 1);
      if (input.jump) P.jumpBuf = 0.28;
      if (P.jumpBuf > 0 && P.y <= 0.01 && P.stumbleT <= 0) {
        P.vy = this.jumpV; P.jumpBuf = 0; P.slideT = 0; ev.push({ t: 'jump', p: i });
      }
      P.jumpBuf -= dt;
      if (input.crouch) {
        if (P.y > 0.3) P.vy = Math.min(P.vy, -9); // đang trên không thì đáp nhanh
        else { if (P.slideT <= 0) ev.push({ t: 'slide', p: i }); P.slideT = Math.max(P.slideT, P.slideT > 0 ? 0.25 : 0.85); }
      }
      if (input.boost && !this.practice) {
        if (P.meter >= 1) { P.meter = 0; P.boostT = 3.2; ev.push({ t: 'boost', p: i }); }
        else ev.push({ t: 'needstars', p: i });
      }
      const tr = this.terrainAt(P.d);
      if (P.mudT > 0) want *= MUD.slow;
      if (P.slideT > 0 && tr.slope > -0.3) want *= 0.92;
      want *= slopeFactor(tr.slope, P.slideT > 0);
      // vật phẩm: Giày Gió / cưỡi Khủng Long Con chạy nhanh hơn; hết giờ thì báo
      const fast = P.fx.dino > 0 ? ITEMS.dino : P.fx.shoe > 0 ? ITEMS.shoe : null;
      if (fast && this.started && !P.finished) want = Math.max(want, fast.min) + fast.add;
      for (const k of ITEM_KINDS) if (P.fx[k] > 0) { P.fx[k] -= dt; if (P.fx[k] <= 0) { P.fx[k] = 0; ev.push({ t: 'itemend', p: i, kind: k }); } }
      if (this.started && !P.finished) { // vào khúc cua / đoạn lên dốc / xuống dốc mới: báo để bảng điểm nhắc bé
        const si = this.segAt(P.d);
        if (si !== P.seg) { P.seg = si; if (si >= 0) ev.push({ t: 'terrain', p: i, kind: this.curves[si].kind }); }
        const hp = this.hillAt(P.d), key = hp ? hp.i + hp.kind : '';
        if (key !== P.hseg) {
          P.hseg = key;
          if (hp) ev.push({ t: 'terrain', p: i, kind: hp.kind, hill: hp.hill.kind, h: hp.hill.h, len: hp.kind === 'up' ? hp.hill.up : hp.hill.down });
        }
      }
      if (duo && this.started) {
        // giữ hai bé chạy gần nhau: bé đi sau được trợ lực, bé dẫn đầu chậm lại một chút (bạn đang nghỉ trên mây thì không phải chờ)
        const O = this.players[1 - i];
        if (!O.finished && !P.finished && !O.resting) {
          const gap = O.d - P.d;
          if (gap > 1) want *= 1 + clamp((gap - 1) / 8, 0, 0.4);
          else if (gap < -3) { want *= 1 - clamp((-gap - 3) / 8, 0, 0.45); if (gap < -10) want = Math.min(want, O.speed + 0.3); }
        }
      }
      this._physics(P, dt, this.started && !P.finished ? want : (P.finished ? (this.chase ? 0 : Math.max(4, P.speed * 0.98)) : want));
    });

    // --- đối thủ máy ---
    for (const R of this.racers) if (!R.isPlayer) this._ai(R, dt);

    if (!this.started) return ev;

    // --- đàn zombie đuổi theo: bé chạy chậm hoặc va vật cản thì zombie đến gần; ở xa thì zombie nhanh lên một chút ---
    if (this.chase) {
      const zb = CHASE.base[this.diff];
      this.players.forEach((P, i) => {
        const C = this.chase[i];
        if (P.finished) { C.speed = 0; C.gap += 5 * dt; return; } // về đích: cổng đóng, zombie dừng lại ngoài cổng
        if (P.resting) { C.speed = P.speed; C.gap = Math.max(C.gap, CHASE.reset); C.close = false; C.graceT = Math.max(C.graceT, 1); return; } // bé ngồi mây: zombie không với tới
        C.tripT -= dt;
        // vừa vấp ngã thì nằm im một chút; bé đã bị đuổi kịp nhiều lần thì zombie chậm dần (bé nhỏ chạy chậm vẫn vui)
        C.speed = C.tripT > 0 ? 0 : (zb - Math.min(1.8, C.caught * 0.45) + clamp((C.gap - 14) * 0.22, 0, 4.5)) * slopeFactor(this.terrainAt(P.d - C.gap).slope, false);
        C.gap = Math.min(CHASE.max, C.gap + (P.speed - C.speed) * dt);
        C.graceT -= dt;
        if (C.gap < CHASE.close && !C.close) { C.close = true; ev.push({ t: 'zclose', p: i }); }
        else if (C.gap > CHASE.close + 3) C.close = false;
        if (C.gap <= CHASE.catch && P.fx.shield > 0) { // Khiên Bong Bóng: zombie chạm vào bong bóng thì bị nảy ra, ngã lăn
          C.gap = CHASE.catch + 3.5; C.tripT = 0.9; C.graceT = Math.max(C.graceT, 1);
          ev.push({ t: 'zbounce', p: i });
        } else if (C.gap <= CHASE.catch) {
          if (C.graceT <= 0) {
            // bị đuổi kịp: zombie giật vài ngôi sao rồi vấp ngã, cả đàn tụt lại phía sau
            const lost = Math.min(P.starCount, CHASE.steal);
            P.starCount -= lost; P.meter = Math.max(0, P.meter - lost / STARS_FOR_BOOST);
            C.caught++; C.stolen += lost; C.graceT = CHASE.grace; C.tripT = CHASE.trip; C.gap = CHASE.reset;
            P.stumbleT = Math.max(P.stumbleT, 0.4); // bị túm áo: loạng choạng một chút (thấy zombie ngã phía sau)
            ev.push({ t: 'caught', p: i, lost });
          } else C.gap = CHASE.catch;
        }
      });
    }

    // --- va chạm, đệm tăng tốc, bong bóng nâng (bé đang ngồi mây bay qua hết; Khủng Long Vua chạy ngoài đường) ---
    for (const R of this.racers) {
      if (R.resting || R === this.kingR) continue;
      const bit = 1 << R.idx;
      for (const o of this.obstacles) {
        if (o.d < R.d - 1) continue;
        if (o.d > R.d + 1) break;
        if (o.hit & bit || Math.abs(o.d - R.d) > 0.75) continue;
        if (o.lane !== FULL && Math.abs(R.x - LANES[o.lane + 1]) > 1.15) continue;
        const clear = o.type === 'log' ? R.y > 0.42 : o.type === 'bar' ? (R.slideT > 0 || R.y > 1.95) : R.y > 2.05;
        if (clear) {
          if (R.isPlayer && !(o.passed & bit)) { o.passed |= bit; ev.push({ t: 'nice', p: R.track }); }
          continue;
        }
        if (R.invulnT > 0) continue;
        if (R.fx.dino > 0) { // cưỡi Khủng Long Con: húc bay vật cản, không chậm lại
          o.hit |= bit; o.hitT[R.track] = this.time;
          (o.smashT || (o.smashT = [-9, -9]))[R.track] = this.time;
          if (R.isPlayer) ev.push({ t: 'smash', p: R.track, o });
          continue;
        }
        if (R.fx.shield > 0) { // Khiên Bong Bóng: nảy qua vật cản, không ngã
          o.hit |= bit; o.hitT[R.track] = this.time;
          if (R.isPlayer) ev.push({ t: 'shieldhit', p: R.track, o });
          continue;
        }
        o.hit |= bit; o.hitT[R.track] = this.time;
        R.stumbleT = 1.0; R.invulnT = 1.6; R.boostT = 0; R.slideT = 0;
        if (R.isPlayer) { R.bumps++; ev.push({ t: 'bump', p: R.track }); }
      }
      const md = this.hasMud && !(R.fx.shield > 0 || R.fx.dino > 0) ? this._inMud(R) : null; // khiên / khủng long con lội bùn không chậm
      if (md) {
        R.mudT = MUD.linger;
        if (!(md.hit & bit)) { md.hit |= bit; if (R.isPlayer) ev.push({ t: 'mud', p: R.track, full: md.lane === FULL }); }
      }
      for (const p of this.pads) {
        if (Math.abs(p.d - R.d) < 1.2 && Math.abs(R.x - LANES[p.lane + 1]) < 1.1 && !(p.used & bit)) {
          p.used |= bit;
          R.boostT = Math.max(R.boostT, 1.6);
          if (R.isPlayer) ev.push({ t: 'pad', p: R.track });
        }
      }
      for (const b of this.bounces) {
        if (Math.abs(b.d - R.d) < 1.0 && Math.abs(R.x - LANES[b.lane + 1]) < 1.1 && R.y < 0.3 && !(b.used & bit)) {
          b.used |= bit; b.popT[R.track] = this.time;
          R.vy = this.bounceV; R.slideT = 0; R.jumpBuf = 0;
          if (R.isPlayer) ev.push({ t: 'bounce', p: R.track });
        }
      }
    }
    // --- sao (bé đang ngồi mây không nhặt) ---
    for (const P of this.players) {
      if (P.resting) continue;
      const bit = 1 << P.track;
      const reach = P.fx.magnet > 0 && !P.finished ? ITEMS.magnet.reach : 0; // Nam Châm: hút cả sao ở làn khác, trên cao
      const cy = P.slideT > 0 ? 0.45 : P.y + 0.8;
      for (const s of this.stars) {
        if (s.d < P.d - 1.2) continue;
        if (s.d > P.d + Math.max(1.2, reach)) break;
        if (s.taken & bit) continue;
        const near = Math.abs(s.d - P.d) < 1.2 && Math.abs(P.x - LANES[s.lane + 1]) < 1.05 && Math.abs(cy - s.h) < 1.0;
        if (near || reach) {
          s.taken |= bit; P.starCount++;
          if (!near) (s.magT || (s.magT = [-9, -9]))[P.track] = this.time; // sao bay về phía bé
          const before = P.meter;
          P.meter = Math.min(1, P.meter + 1 / STARS_FOR_BOOST);
          ev.push({ t: 'star', p: P.track, s, mag: !near });
          if (before < 1 && P.meter >= 1) ev.push({ t: 'meterfull', p: P.track });
        }
      }
      // vật phẩm: chạm vào là dùng ngay
      for (const it of this.items) {
        if (it.d < P.d - 1.3) continue;
        if (it.d > P.d + 1.3) break;
        if (it.taken & bit || P.finished) continue;
        if (Math.abs(P.x - LANES[it.lane + 1]) < 1.15 && Math.abs(cy - it.h) < 1.3) {
          it.taken |= bit; it.takenT[P.track] = this.time;
          P.fx[it.kind] = ITEMS[it.kind].t; P.itemCount++;
          if (it.kind === 'dino') { P.slideT = 0; P.stumbleT = 0; }
          ev.push({ t: 'item', p: P.track, kind: it.kind, it });
        }
      }
    }
    // --- về đích ---
    for (const R of this.racers) {
      if (!R.finished && R.d >= this.length) {
        R.finished = true;
        R.finishTime = this.time - (R.d - this.length) / Math.max(1, R.speed);
        for (const k of ITEM_KINDS) R.fx[k] = 0;
        if (R.isPlayer) ev.push({ t: 'finish', p: R.track });
      }
    }
    return ev;
  }

  // Đua 2 bé: bắt đầu / thôi nghỉ; đang nghỉ thì mây chở bé bay theo sau bạn. Trả về true khi bé đang nghỉ (không chạy luật thường).
  _rest(P, O, input, i, dt, ev) {
    if (this.started && !this.practice && !P.finished) {
      const run = clamp(input.run || 0, 0, 1);
      if (!P.resting) {
        P.stillT = run < REST.run && !input.jump ? P.stillT + dt : 0;
        P.awayT = input.away ? P.awayT + dt : 0;
        const otherRuns = !O.finished && !O.resting && O.stillT < 1 && O.awayT <= 0; // chỉ nghỉ khi bạn còn đang chạy
        if (otherRuns && (P.stillT >= REST.after || P.awayT >= REST.away)) {
          P.resting = true; P.restIn = 0; P.slideT = 0; P.stumbleT = 0; P.boostT = 0; P.jumpBuf = 0;
          for (const k of ITEM_KINDS) P.fx[k] = 0;
          ev.push({ t: 'rest', p: i, away: P.awayT >= REST.away });
        }
      } else {
        P.restIn = run >= REST.back && !input.away ? P.restIn + dt : 0;
        if (P.restIn >= REST.backT || (input.jump && !input.away)) { // chạy tại chỗ / bật nhảy: mây hạ xuống, vào lại cuộc đua
          P.resting = false; P.stillT = 0; P.awayT = 0; P.vy = 0; P.invulnT = Math.max(P.invulnT, 1.8);
          ev.push({ t: 'unrest', p: i });
        }
      }
    }
    if (!P.resting) return false;
    if (this.started && !P.finished) P.restSum += dt;
    // mây không lao lên đuổi bạn: ở gần thì bay bằng REST.slow tốc độ của bạn nên tụt dần ra sau; tụt tới REST.far mét thì bay
    // bằng bạn; xa hơn thì bay nhỉnh hơn bạn rất ít (tối đa REST.keep) để từ từ về lại REST.far mét. Đang ở trước / ngang bạn thì
    // đứng chờ bạn vượt qua. Bạn về đích rồi mà bé còn trên đường thì mây đưa bé về đích (ít nhất REST.home m/giây), về sau bạn.
    const gap = O.d - P.d;
    const home = O.finished && !P.finished;
    const k = REST.slow + (1 - REST.slow) * smooth(REST.far - 2, REST.far, gap) + REST.keep * smooth(REST.far, REST.far + 4, gap);
    let want = gap < 1.5 ? 0 : O.speed * k;
    if (home) want = Math.max(want, REST.home);
    P.speed = damp(P.speed, Math.min(want, MAX_SPEED + BOOST_ADD), want < P.speed ? 6 : 3.5, dt); // bạn chậm lại thì mây chậm theo ngay
    const lim = home ? Math.max(O.d - 1.5, this.length + 1) : O.d - 1.5; // không vượt bạn (về đích thì cho qua vạch)
    if (P.d + P.speed * dt > lim) P.speed = Math.max(0, (lim - P.d) / Math.max(dt, 1e-3));
    if (this.started && !this.practice) P.d += P.speed * dt;
    const nx = damp(P.x, LANES[P.lane + 1], 11, dt);
    P.laneV = (nx - P.x) / Math.max(dt, 1e-3);
    P.x = nx;
    // khúc gỗ thấp thì mây bay qua; hộp quà, cổng chắn ở làn mình thì mây vọt lên cao rồi hạ xuống
    let yT = REST.y;
    const look = Math.max(4, P.speed * 0.5);
    for (const o of this.obstacles) {
      if (o.d < P.d - 1.2) continue;
      if (o.d > P.d + look) break;
      if (o.type !== 'log' && (o.lane === FULL || Math.abs(P.x - LANES[o.lane + 1]) < 1.3)) yT = REST.hop;
    }
    P.y = damp(P.y, yT, yT > P.y ? 7 : 3, dt); P.vy = 0;
    P.slideT = 0; P.stumbleT = 0; P.boostT = 0; P.jumpBuf = 0; P.invulnT = Math.max(P.invulnT, 0.3);
    return true;
  }

  _physics(R, dt, want) {
    if (R.stumbleT > 0) want *= 0.35;
    if (R.boostT > 0) want = Math.max(want, MAX_SPEED) + BOOST_ADD;
    R.speed = want > R.speed ? damp(R.speed, want, R.boostT > 0 ? 4 : 1.9, dt) : damp(R.speed, want, R.stumbleT > 0 ? 6 : 2.4, dt);
    if (this.started && !this.practice) R.d += R.speed * dt;
    const nx = damp(R.x, LANES[R.lane + 1], 11, dt);
    R.laneV = (nx - R.x) / Math.max(dt, 1e-3);
    R.x = nx;
    R.vy -= this.grav * dt;
    R.y += R.vy * dt;
    if (R.y <= 0) { R.y = 0; R.vy = 0; }
    R.slideT -= dt; R.stumbleT -= dt; R.invulnT -= dt; R.boostT -= dt; R.mudT -= dt;
  }

  _king(R, dt) {
    if (this.practice || !this.started) { this._physics(R, dt, 0); R.x = LANES[2] + KING.x; return; }
    const lead = this.players.reduce((a, P) => (P.d > a.d ? P : a), this.players[0]);
    let want = KING.last;
    if (!lead.finished && R.d < this.length * KING.final) want = clamp(lead.speed + (lead.d + KING.lead - R.d) * 0.8, KING.min, KING.max);
    else want *= slopeFactor(this.terrainAt(R.d).slope, false);
    this._physics(R, dt, want);
    R.lane = 1;
    R.x = LANES[2] + KING.x;
  }

  _ai(R, dt) {
    if (R === this.kingR) { this._king(R, dt); return; }
    const ai = R.ai;
    if (this.practice || !this.started) { this._physics(R, dt, 0); return; }
    const P = this.players[R.track] || this.player;
    const gap = P.d - R.d;
    let want = ai.base * (1 + clamp(gap / 70, -0.3, 0.25)) * (1 + 0.06 * Math.sin(this.time * ai.wob + ai.ph));
    if (P.finished) want = ai.base;
    want *= slopeFactor(this.terrainAt(R.d).slope, R.slideT > 0);
    // vật cản phía trước trong làn của mình
    let o = null;
    for (const x of this.obstacles) {
      if (x.d < R.d + 0.5) continue;
      if (x.d > R.d + 16) break;
      if (x.lane === FULL || x.lane === R.lane) { o = x; break; }
    }
    if (o && o !== ai.lastO) {
      ai.lastO = o;
      ai.ok = this.rand() < ai.skill;
      if (o.type === 'box') {
        const blocked = new Set(this.obstacles.filter((x) => Math.abs(x.d - o.d) < 3 && x.type === 'box').map((x) => x.lane));
        const free = [-1, 0, 1].filter((l) => !blocked.has(l));
        ai.dodge = free.length ? free.sort((a, b) => Math.abs(a - R.lane) - Math.abs(b - R.lane))[0] : R.lane;
      }
    }
    // vũng bùn phía trước: một làn thì tránh sang làn khác, cả đường thì nhảy qua
    let m = null;
    for (const x of this.muds) {
      if (x.d + x.len / 2 < R.d) continue;
      if (x.d - x.len / 2 > R.d + 14) break;
      if (x.lane === FULL || x.lane === R.lane) { m = x; break; }
    }
    if (m && m !== ai.lastM) { ai.lastM = m; ai.okM = this.rand() < ai.skill; }
    if (m && ai.okM) {
      const dist = m.d - m.len / 2 - R.d;
      if (m.lane === FULL) { if (dist < 1.4 && dist > -0.3 && R.y <= 0.01) { R.vy = this.jumpV; R.slideT = 0; } }
      else if (!o || o.d > m.d + m.len / 2) {
        const free = [-1, 0, 1].filter((l) => l !== m.lane && !this.obstacles.some((x) => x.type === 'box' && (x.lane === l || x.lane === FULL) && x.d > R.d && x.d < m.d + 6));
        if (free.length) R.lane = free.sort((a, b) => Math.abs(a - R.lane) - Math.abs(b - R.lane))[0];
      }
    }
    if (R.mudT > 0) want *= MUD.slow;
    if (o && ai.ok) {
      const dist = o.d - R.d;
      if (o.type === 'log' && dist < 1.2 + R.speed * this.airT * 0.5 && R.y <= 0.01) { R.vy = this.jumpV; R.slideT = 0; }
      if (o.type === 'bar' && dist < 2.4 + R.speed * 0.12) R.slideT = Math.max(R.slideT, 0.5);
      if (o.type === 'box' && dist < 12) R.lane = ai.dodge;
    }
    ai.wander -= dt;
    if (ai.wander < 0 && !o) {
      ai.wander = 2.5 + this.rand() * 4;
      const l = Math.floor(this.rand() * 3) - 1;
      const clearAhead = !this.obstacles.some((x) => x.d > R.d && x.d < R.d + 22 && (x.lane === l || x.lane === FULL) && x.type === 'box');
      if (clearAhead) R.lane = l;
    }
    this._physics(R, dt, want);
  }

  rank(P = this.player) {
    let r = 1;
    for (const R of this.racers) {
      if (R === P) continue;
      if (P.finished) { if (R.finished && R.finishTime < P.finishTime) r++; }
      else if (R.finished || R.d > P.d) r++;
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
