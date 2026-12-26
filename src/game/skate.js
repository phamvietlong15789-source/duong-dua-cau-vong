// Luật màn Phố Ván Trượt (bản 2.7): trượt ván trên phố đi bộ ngày hội. Dùng chung "máy" với Núi Tuyết (ski.js: lượn tự do không
// chia làn, cổng, ụ nhảy, vật cản, va chạm, bạn thú, xếp hạng) — ở đây chỉ đổi những gì khác:
//   • phố phẳng, có đoạn lên dốc và xuống dốc. Ván không tự chạy nhanh: bé CHẠY TẠI CHỖ = đạp chân đẩy ván; ngừng chạy thì ván trôi
//     chậm dần (không dừng hẳn); xuống dốc thì ván tự lao, ngồi thấp lao nhanh hơn; lên dốc phải đạp mới giữ được tốc độ;
//   • cổng là hai cọc tiêu cắm cờ; vật cản của phố: thùng rác, ghế đá (lượn tránh) · thùng gỗ, bậc thềm (nhảy qua) · thanh chắn
//     (ngồi thấp chui qua);
//   • thanh sắt: bật nhảy lên là trượt dọc theo thanh, lấy một chuỗi sao; không nhảy thì đi cạnh thanh, không được sao, không sao cả;
//   • 2 bé: chung một con phố rộng hơn. Sao, cổng, vật cản tính riêng cho từng bé (bé đi trước lấy rồi bé đi sau vẫn lấy được);
//     hai bé chạm nhau thì đẩy dạt ra, không ngã;
//   • 2 bé: bé ngừng đạp lâu (hoặc ra khỏi khung hình) trong lúc bạn đã đi xa thì mây chở bé theo sau bạn; chạy tại chỗ lại là trượt tiếp.
import { clamp } from '../shared/util.js';
import { Ski, SKI, toward } from './ski.js';

export const SKATE_LENGTHS = { short: 600, medium: 1050, long: 1500 };
// halfDuo: nửa bề ngang phố khi 2 bé chơi chung · home: 2 bé thì bé đứng thẳng là ở lệch giữa phố chừng này (bé trái bên trái, bé
// phải bên phải) · reach: 2 bé thì nghiêng hết cỡ là lệch khỏi chỗ đó chừng này mét · gateDuo: 2 bé thì cổng rộng thêm chừng này ·
// duoRow: 2 bé thì có hai hàng sao song song, mỗi hàng lệch khỏi đường trượt đẹp chừng này (mỗi bé một hàng, khỏi chen nhau)
// hill: đồi của phố — cứ per mét có một quả, cao h mét, lên trong up mét rồi xuống trong down mét; dip: phần đồi là "chỗ trũng"
// (xuống trước, lên sau)
// coast: ván tự trôi trên đường phẳng (m/giây) · vmin: chậm nhất · downK / upK: xuống dốc nhanh thêm / lên dốc chậm đi bao nhiêu
// m/giây cho mỗi 1 độ dốc · push: chạy tại chỗ hết sức thì nhanh thêm chừng này · fadeK: đang xuống dốc nhanh thì đạp ít tác dụng
// hơn · tuck / tuckG / tuckRun: xuống dốc (dốc từ tuckG) mà ngồi thấp thì lao nhanh gấp chừng này lần ván tự trôi, và ít nhất cũng
// nhanh như đang đạp với sức tuckRun (để bé được nghỉ chân mà vẫn nhanh) · ref: sức đạp "thường" dùng để rải cổng ·
// hint: dốc từ chừng này trở lên thì báo "lên dốc" / "xuống dốc"
// acc: đạp thì tăng tốc mỗi giây · roll: ngừng đạp thì chậm dần mỗi giây · upDrag: đang lên dốc mà ngừng đạp thì chậm nhanh hơn
// rampMin: ụ nhảy hất bé đi với ít nhất chừng này phần tốc độ thường (để bé đi chậm vẫn bay tới chùm sao)
// rail — thanh sắt. rate: khoảng giữa hai cổng (đủ dài) có thanh với xác suất này · every: cách nhau ít nhất mấy cổng · h: cao bao
// nhiêu · len: dài · gap: cứ chừng này mét một ngôi sao · hop: hết thanh thì nảy lên · stars: trượt được hơn nửa thanh thì thưởng
// thêm · min: trên thanh thì không chậm hơn chừng này · side: không nhảy thì thanh "gạt" bé sang cạnh chừng này · starH: sao nằm
// cao hơn thanh chừng này (vừa tầm người đang trượt trên thanh, cao hơn đầu người đi dưới đất)
// rest: như Núi Tuyết, thêm — after: bé không đạp quá chừng này giây (run dưới mức run) trong lúc bạn đã đi trước quá gap mét thì
// mây chở · runBack: chạy tại chỗ từ mức này (trong back giây) hoặc bật nhảy là trượt tiếp
export const SKATE = {
  ...SKI,
  half: 5.2, halfDuo: 6.2, gapDuo: 0, edge: 0, edgeSlow: 1,
  home: 1.6, reach: 5, gateDuo: 1.0, duoRow: 1.0,
  base: 0, minGrade: -1, g: [0.02, 0.17],
  hill: { per: 150, max: 10, h: [1.7, 3.3], up: [30, 44], down: [30, 46], dip: 0.3 },
  coast: 4.2, vmin: 2.6, downK: 46, upK: 13, push: 7.6, fadeK: 4, tuck: 1.33, tuckG: 0.03, tuckRun: 0.85, ref: 0.6, hint: 0.045,
  acc: 3.2, dec: 7, roll: 1.1, upDrag: 14,
  boost: 4.2, boostT: 2.6,
  rampMin: 0.92,
  rail: { rate: 0.5, every: 3, h: 0.45, len: [11, 15], gap: 2.2, hop: 4.2, stars: 3, min: 6.5, side: 0.5, starH: 1.25 },
  first: 40, last: 50, runout: 18, podium: 30,
  rest: { away: 1.0, back: 0.4, y: 0.9, far: 9, home: 6, after: 3.0, run: 0.12, gap: 6, runBack: 0.3 },
};
// Theo độ khó (như Núi Tuyết). pace ở đây là SỨC ĐẠP của bạn thú (0..1, như bé chạy tại chỗ nhẹ … hết sức) · railW: bé đáp lệch
// thanh sắt trong chừng này mét vẫn tính là lên được thanh
export const SKATE_DIFF = {
  easy: { speed: 0.92, gateW: 3.8, beat: [3.4, 4.1], assist: 0.6, things: 0.7, jumps: 0.4, pace: [0.3, 0.6], skill: [0.5, 0.75], railW: 1.0 },
  normal: { speed: 1, gateW: 3.3, beat: [2.8, 3.4], assist: 0.25, things: 0.85, jumps: 0.45, pace: [0.42, 0.75], skill: [0.65, 0.88], railW: 0.85 },
  hard: { speed: 1.08, gateW: 2.8, beat: [2.3, 2.8], assist: 0, things: 1, jumps: 0.55, pace: [0.58, 0.9], skill: [0.8, 0.95], railW: 0.7 },
};
// Vật cản trên phố. r: nửa bề ngang va chạm · h: nhảy cao hơn chừng này là qua (0 = không nhảy qua được) · low: chắn ngang tầm
// đầu, ngồi thấp mới chui qua được · fall: va là ngã
export const SKATE_THINGS = {
  bin: { r: 0.7, h: 0, fall: true }, // thùng rác: lượn tránh
  bench: { r: 1.0, h: 0, fall: true }, // ghế đá: lượn tránh
  crate: { r: 1.1, h: 0.5, fall: true }, // thùng gỗ: nhảy qua hoặc lượn tránh
  step: { r: 1.5, h: 0.28, fall: false }, // bậc thềm thấp nằm ngang: nhảy qua; không nhảy thì vấp, nảy lên, chậm lại một chút
  bar: { r: 1.7, h: 0, low: true, fall: true }, // thanh chắn ngang tầm đầu: ngồi thấp chui qua hoặc lượn tránh
};

export class Skate extends Ski {
  constructor(o) {
    super(o);
    this.skate = true;
    // 2 bé chung phố: bé trái đứng thẳng là ở bên trái giữa phố, bé phải ở bên phải
    this.players.forEach((P, t) => { P.home = this.shared ? (t ? 1 : -1) * this.K.home : 0; });
  }

  _layout(nR) {
    const K = this.K;
    this.shared = this.tracks === 2; // 2 bé: chung một con phố
    this.rows = this.shared ? [-K.duoRow, K.duoRow] : [0];
    this.half = this.shared ? K.halfDuo : K.half;
    this.gateW = this.D.gateW + (this.shared ? K.gateDuo : 0);
    if (!this.shared) return { px: [0], slots: [[-3.3, 1, 0], [3.3, 1, 0], [1.7, 3.2, 0]].slice(0, nR), bias: [-1.35, 1.35, 0.5] };
    return { px: [-K.home, K.home], slots: [[-4.5, 1.2, 0], [4.5, 1.2, 1]].slice(0, nR), bias: [-2.5, 2.5] };
  }
  _steer(P) {
    if (!this.shared) return super._steer(P);
    const half = this.half;
    return clamp(P.home + P.lx * this.K.reach, -half + 0.3, half - 0.3);
  }

  // ---------------- Địa hình: phố phẳng, thỉnh thoảng lên dốc rồi xuống dốc (hoặc xuống rồi lên) ----------------
  _terrain() {
    const K = this.K, R = this.rand, L = this.length, H = K.hill, rnd = ([a, b]) => a + R() * (b - a);
    this.slope = 0;
    const n = clamp(Math.round(L / H.per), 2, H.max);
    const a = 64, b = L - 70, cell = (b - a) / n;
    const hills = [];
    for (let i = 0; i < n; i++) {
      let up = rnd(H.up), down = rnd(H.down);
      const k = Math.min(1, (cell - 8) / (up + down));
      up *= k; down *= k;
      const dip = i > 0 && R() < H.dip; // chỗ trũng: xuống trước rồi lên lại (quả đầu tiên luôn là lên rồi xuống)
      const h = rnd(H.h) * k * (dip ? -0.8 : 1);
      const d0 = a + i * cell + R() * Math.max(0, cell - up - down - 8);
      hills.push({ d0, up, down, h, kind: dip ? 'dip' : 'hill', top: d0 + up, d1: d0 + up + down });
    }
    this.hills = hills;
    this._curves();
  }
  // ván tự trôi nhanh cỡ nào ở độ dốc g (dương = xuống dốc)
  roll(g) { const K = this.K; return Math.max(K.vmin, K.coast + g * (g > 0 ? K.downK : K.upK)); }
  // đang xuống dốc nhanh thì đạp ít tác dụng hơn
  fade(g) { return g > 0 ? Math.max(0.4, 1 - g * this.K.fadeK) : 1; }
  // xuống dốc mà ngồi thấp (sức 0..1: bé = 1, bạn thú = theo độ khéo) thì lao nhanh cỡ nào
  tuckV(g, k = 1) {
    const K = this.K, roll = this.roll(g), on = clamp((g - K.tuckG) / 0.015, 0, 1);
    return Math.max(roll * (1 + (K.tuck - 1) * k * on), roll + K.push * K.tuckRun * k * on * this.fade(g));
  }
  // tốc độ của một bé đạp "thường" tại quãng đường d (dùng để rải cổng, ụ nhảy theo nhịp)
  paceAt(d) { const K = this.K, g = this.gradeAt(d); return (this.roll(g) + K.push * K.ref * this.fade(g)) * this.D.speed; }
  steepAt() { return -1; }

  // ---------------- Vật cản và thanh sắt ----------------
  // thùng rác / ghế đá đứng lệch khỏi đường trượt đẹp (ai lượn đúng thì không vướng); thùng gỗ / bậc thềm / thanh chắn nằm ngay
  // trên đường đẹp (phải nhảy qua, chui qua); thanh sắt nằm dọc theo đường đẹp, ở giữa hai cổng. Ba cổng đầu chưa có gì.
  _things() {
    const K = this.K, R = this.rand, D = this.D, half = this.half, gates = this.gates, ramps = this.ramps, T = this.T, Q = K.rail;
    const zero = () => this.players.map(() => 0);
    const things = [], rails = [];
    let sinceRail = Q.every - 1;
    for (let i = 3; i < gates.length; i++) {
      const a = gates[i - 1], b = gates[i], gap = b.d - a.d;
      if (ramps.some((r) => r.d > a.d - 2 && r.d < b.d) || gap < 22) continue;
      sinceRail++;
      if (gap >= 24 && sinceRail >= Q.every && R() < Q.rate) {
        const len = Math.min(Q.len[0] + R() * (Q.len[1] - Q.len[0]), gap - 13), d0 = a.d + (gap - len) / 2, d1 = d0 + len;
        const n = Math.floor(len / Q.gap);
        // 2 bé: hai thanh song song, mỗi bé một thanh
        for (const off of this.rows) rails.push({ d0, d1, x0: this.lineAt(d0) + off, x1: this.lineAt(d1) + off, h: Q.h, n, got: this.players.map(() => new Uint8Array(n)), on: zero() });
        sinceRail = 0;
        continue;
      }
      if (R() > D.things) continue;
      const od = a.d + gap * (0.42 + R() * 0.16), lx = this.lineAt(od);
      if (R() < D.jumps) {
        const r = R(), type = r < 0.36 ? 'bar' : r < 0.7 ? 'crate' : 'step';
        things.push({ d: od, x: clamp(lx, -half + T[type].r + 0.3, half - T[type].r - 0.3), type, hit: zero() });
      } else {
        const type = R() < 0.55 ? 'bin' : 'bench', off = T[type].r + 1.4 + R() * 1.2 + (this.shared ? K.duoRow : 0);
        let x = lx + (R() < 0.5 ? -1 : 1) * off;
        if (Math.abs(x) > half - 0.9) x = lx - Math.sign(x - lx) * off; // sát mép quá thì đặt sang phía bên kia đường đẹp
        things.push({ d: od, x: clamp(x, -half + 0.9, half - 0.9), type, hit: zero() });
      }
    }
    this.rails = rails;
    this._placeThings(things);
    // đoạn có thanh sắt thì không có sao dẫn đường dưới đất (sao nằm trên thanh)
    this.trail = this.trail.filter((s) => !rails.some((q) => s.d > q.d0 - 3 && s.d < q.d1 + 3));
  }
  // ngôi sao thứ j trên thanh q nằm ở quãng đường nào
  railStarD(q, j) { return q.d0 + (j + 0.5) * ((q.d1 - q.d0) / q.n); }

  // ---------------- Tốc độ ----------------
  _startSpeed(P) { return 2 + 5 * clamp(P.push, 0, 1); }
  _want(P) {
    const K = this.K, g = this.gradeAt(P.d), roll = this.roll(g);
    let v = roll + K.push * (P.tuck ? 0 : P.runA) * this.fade(g); // ngồi thấp thì không đạp được
    if (P.tuck && g > K.tuckG) v = this.tuckV(g);
    if (P.rail) v = Math.max(v, K.rail.min);
    return v * this.D.speed;
  }
  _accel(P, input, vt, behind, down) {
    const K = this.K;
    if (down) return K.dec;
    if (vt > P.speed) return K.acc * (1 + behind); // (2 bé: bé đang tụt lại thì lấy lại tốc độ nhanh hơn)
    if (P.y > 0.05 || P.rail) return 0.4; // đang bay / đang trượt trên thanh: gần như giữ nguyên tốc độ
    const g = this.gradeAt(P.d);
    return K.roll + (g < 0 ? -g * K.upDrag : 0); // ngừng đạp: ván trôi chậm dần; đang lên dốc thì chậm nhanh hơn
  }
  // báo trước chỗ sắp lên dốc / xuống dốc (mỗi đoạn dốc một lần)
  _hints(P, i, ev) {
    const g = this.gradeAt(P.d + 3), H = this.K.hint;
    const seg = g > H ? 1 : g < -H ? -1 : 0;
    if (seg === P.hi) return;
    P.hi = seg;
    if (seg) ev.push({ t: seg > 0 ? 'steep' : 'uphill', p: i });
  }
  // (2 bé) bé không đạp lúc này có bị coi là "đang nghỉ" không: đang xuống dốc, đang ngồi thấp, đang bay, đang trên thanh sắt thì không
  _idle(P, input) { return !input.crouch && this.gradeAt(P.d) <= 0.03 && P.y <= 0.05 && !P.rail; }

  // ---------------- Thanh sắt ----------------
  // nhân vật đang rơi xuống ngang tầm thanh, ngay trên một thanh (lệch không quá w) → thanh đó; không thì null
  _railCatch(R, w) {
    if (R.vy > 0 || (R.y <= 0 && !R.landed)) return null; // phải là đang rơi xuống (vừa bật nhảy lên)
    let best = null, bd = w;
    for (const q of this.rails) {
      if (R.d < q.d0 - 0.6 || R.d > q.d1 - 1.2 || R.y > q.h + 0.14) continue;
      const dx = Math.abs(R.x - this.railX(q, R.d));
      if (dx <= bd) { bd = dx; best = q; }
    }
    return best;
  }
  // không nhảy: thanh "gạt" nhẹ nhân vật sang bên gần hơn để đi cạnh thanh (không ngã, không mất gì)
  _railGuide(R, dt) {
    const side = this.K.rail.side;
    for (const q of this.rails) {
      if (R.d < q.d0 - 0.4 || R.d > q.d1 + 0.4 || R.y >= q.h - 0.1) continue;
      const rx = this.railX(q, R.d), dx = R.x - rx;
      if (Math.abs(dx) < side) R.x = toward(R.x, rx + (dx >= 0 ? 1 : -1) * side, 5 * dt);
    }
  }
  _rails(P, i, prevD, down, ev, dt) {
    const K = this.K;
    if (P.rail) {
      const q = P.rail;
      // sao trên thanh: trượt tới đâu lấy tới đó
      for (let j = 0; j < q.n; j++) {
        const sd = this.railStarD(q, j);
        if (q.got[i][j] || sd < P.railFrom - 0.6 || sd > P.d) continue;
        q.got[i][j] = 1; P.starCount++;
        this._fill(P, K.meterStar * 1.5, i, ev);
        ev.push({ t: 'gstar', p: i, q, j });
      }
      if (P.d >= q.d1) this._offRail(P, i, ev, false);
      return;
    }
    // đi ngang qua một thanh mà chưa hề nhảy lên (thanh nào ở chỗ đó cũng chưa): báo để nhắc bé lần sau bật nhảy
    for (P.qi = P.qi || 0; P.qi < this.rails.length && this.rails[P.qi].d1 < P.d; P.qi++) {
      const o = this.rails[P.qi];
      if (!o.on[i] && Math.abs(P.x - o.x1) < 2.2 && !P.resting && !this.rails.some((r) => r.d0 === o.d0 && (r.on[i] || (r !== o && r.miss && r.miss[i])))) { o.miss = o.miss || []; o.miss[i] = 1; ev.push({ t: 'railmiss', p: i, q: o }); }
    }
    if (down || P.finished) return;
    const q = this._railCatch(P, this.D.railW);
    if (q) {
      P.rail = q; P.railFrom = P.d; P.y = q.h; P.vy = 0; P.landed = 0; P.air = null; P.airG = 1; P.jumpBuf = 0;
      const first = !q.on[i]; // lần đầu lên thanh này (bé có thể bật nhảy trên thanh rồi đáp lại chính thanh đó)
      if (first) { q.on[i] = 1; P.grinds++; }
      ev.push({ t: 'grind', p: i, q, first });
      return;
    }
    this._railGuide(P, dt);
  }
  // rời thanh: hết thanh thì nảy nhẹ lên rồi đáp xuống; jumped = bé tự bật nhảy ra giữa chừng (hoặc về đích)
  _offRail(R, i, ev, jumped) {
    const q = R.rail, Q = this.K.rail;
    if (!q) return;
    R.rail = null;
    R.y = Math.max(R.y, q.h);
    if (!jumped) { R.vy = Q.hop; R.airG = 1; }
    if (!R.isPlayer) return;
    let n = 0;
    for (let j = 0; j < q.n; j++) n += q.got[i][j];
    R.railN = n;
    const full = n >= Math.ceil(q.n / 2) && q.on[i] < 2; // lấy được hơn nửa số sao trên thanh: thưởng thêm (mỗi thanh một lần)
    if (full) { q.on[i] = 2; R.starCount += Q.stars; this._fill(R, 0.12, i, ev); }
    if (ev) ev.push({ t: 'railend', p: i, q, full, n });
  }

  // ---------------- Bạn thú ----------------
  // "chờ bé" như các màn chạy đua: bé chạy nhanh chậm khác nhau nhiều nên bạn thú chờ / đuổi mạnh tay hơn ở Núi Tuyết
  _aiBand(gap) { return 1 + clamp(-gap / 70, -0.3, 0.25); }
  _aiTuck(R, grade) { return grade > 0.07; }
  _aiWant(R) {
    const K = this.K, A = R.ai, g = this.gradeAt(R.d), roll = this.roll(g);
    let v = roll + K.push * A.pace * this.fade(g);
    if (g > 0.07) v = Math.max(v, this.tuckV(g, A.skill)); // xuống dốc: bạn khéo ngồi thấp lao nhanh hơn
    if (R.rail) v = Math.max(v, K.rail.min);
    return v * this.D.speed;
  }
  // bạn khéo thỉnh thoảng nhảy lên thanh sắt trượt (làm mẫu cho bé xem) — chỉ khi quanh đó không có ai, khỏi tranh thanh với bé
  _aiAim(R, xt, down) {
    const A = R.ai, K = this.K;
    if (R.rail || down || !this.rails.length) return xt;
    A.qi = A.qi || 0;
    for (; A.qi < this.rails.length && this.rails[A.qi].d1 - 1.2 < R.d; A.qi++);
    const q = this.rails[A.qi];
    if (!q || q.d0 - R.d > 24) return xt;
    if (A.q !== q) {
      A.q = q;
      A.grind = this.rand() < A.skill * 0.7 && !this.racers.some((O) => O !== R && this.sameRoad(R, O) && O.d - R.d > -14 && O.d - R.d < 8);
    }
    if (!A.grind) return xt;
    if (R.d < q.d0 && q.d0 - R.d < R.speed * 0.55 && R.y <= 0.01 && Math.abs(R.x - q.x0) < 0.6) { R.vy = K.jumpV; R.airG = 1; }
    return this.railX(q, Math.max(q.d0, R.d + 2));
  }
  _aiRails(R, prevD, down, dt) {
    if (R.rail) { if (R.d >= R.rail.d1) this._offRail(R, -1, null, false); return; }
    if (down || R.finished) return;
    const q = this._railCatch(R, 0.8);
    if (q) { R.rail = q; R.y = q.h; R.vy = 0; R.landed = 0; R.air = null; R.airG = 1; return; }
    this._railGuide(R, dt);
  }
}
Skate.K = SKATE;
Skate.DIFFS = SKATE_DIFF;
Skate.THINGS = SKATE_THINGS;
Skate.LENGTHS = SKATE_LENGTHS;
