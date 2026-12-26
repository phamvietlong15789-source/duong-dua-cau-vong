// Kiểm tra va chạm giữa các nhân vật (bản 2.7) ở hai màn trượt — Núi Tuyết và Phố Ván Trượt:
//   • chạm nhẹ: hai bên bị đẩy dạt ra, loạng choạng, chậm lại một chút;
//   • va mạnh (tông đuôi khi nhanh hơn nhiều, lao ngang vào nhau, đáp từ trên cao xuống trúng nhau): bên BỊ tông ngã rồi tự dậy, bên
//     tông khựng lại — tông bạn không có lợi;
//   • mức Dễ: bé chỉ bị đẩy, không ngã vì va chạm; hai bé với nhau (chung một con phố): chỉ đẩy dạt ra, không bao giờ ngã;
//   • Núi Tuyết 2 bé: mỗi bé một đường trượt riêng nên hai bé không chạm nhau, chỉ chạm bạn thú trên đường của mình;
//   • bạn thú biết né và phanh: bé trượt bình thường thì hiếm khi bị tông.
import { Ski, SKI, SKI_THINGS } from '../src/game/ski.js';
import { Skate, SKATE, SKATE_THINGS } from '../src/game/skate.js';

const DT = 1 / 30;
let failed = 0;
function check(name, cond, info = '') {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info !== '' ? '  ' + info : ''));
  if (!cond) failed++;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'A' }, { id: 'r2', name: 'B' }, { id: 'r3', name: 'C' }];
const SEEDS = Array.from({ length: 40 }, (_, i) => 3 + i * 41);
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
const B = SKI.bump, W = 2 * B.r;
const WORLDS = { 'Núi Tuyết': Ski, 'Phố Ván Trượt': Skate };
const make = (Cls, o = {}) => new Cls({ length: 'short', difficulty: 'normal', seed: 5, playerDefs: defs(1), rivalDefs: rivals, ...o });

// Dựng một tình huống: đặt vài nhân vật vào chỗ định sẵn, những người còn lại coi như đã về đích (không dính vào)
function stage(s, ...who) {
  s.start();
  for (const R of s.racers) if (!who.includes(R)) { R.finished = true; R.d = 400 + R.idx * 9; R.speed = 0; }
  return s;
}
function place(R, d, x, speed, extra = {}) {
  Object.assign(R, { d, x, speed, y: 0, vy: 0, laneV: 0, bumpV: 0, wobT: 0, bumpT: 0, stumbleT: 0, invulnT: 0, finished: false, resting: false, rail: null, air: null, airG: 1 }, extra);
  return R;
}
// Cho các nhân vật trượt theo ý bài thử (không có bạn thú tự lái): mỗi bước di chuyển rồi xét va chạm, gom sự kiện
function sim(s, secs, steer, each) {
  const ev = [];
  for (let t = 0; t < secs; t += DT) {
    for (const R of s.racers) {
      if (R.finished) continue;
      R.stumbleT -= DT; R.invulnT -= DT;
      const xt = steer(R, t);
      s._glide(R, DT, R.stumbleT > 0 ? R.x : xt == null ? R.x : xt);
      R.landed = 0;
    }
    const e0 = ev.length;
    s._collide(DT, ev);
    for (let k = e0; k < ev.length; k++) ev[k].time = t;
    if (each) each(t);
  }
  return { ev, n: (k) => ev.filter((e) => e.t === k).length };
}

for (const [name, Cls] of Object.entries(WORLDS)) {
  const K = Cls.K;
  console.log(`— ${name}: chạm nhẹ —`);
  {
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 100, 0, 9); place(R, 100.4, 0.8, 9);
    const v0 = P.speed; let minGap = 9, endGap = 0;
    const r = sim(s, 1.2, () => null, () => { minGap = Math.min(minGap, Math.abs(P.x - R.x)); endGap = Math.abs(P.x - R.x); });
    const e = r.ev[0];
    check('hai người sát nhau (cách ngang 0,8 m): có va chạm, hai bên bị đẩy dạt ra hai phía', r.n('touch') === 1 && r.n('crash') === 0 && P.x < -0.3 && R.x > 1.1 && endGap > W + 0.5, `sau 1,2 giây cách nhau ${f2(endGap)} m`);
    check('cả hai loạng choạng và chậm lại một chút (khoảng 5%)', P.hits === 1 && R.hits === 1 && Math.abs(P.speed - v0 * B.slow) < 0.02 && Math.abs(R.speed - v0 * B.slow) < 0.02 && e.p === 0 && e.p2 === -1 && e.kids === false && Math.abs(e.d - 100.2) < 0.5 && Math.abs(e.x - 0.4) < 0.5, `${f1(v0)} → ${f2(P.speed)} m/giây`);
    // loạng choạng: lái kém đi một lúc
    const s2 = make(Cls); const P2 = s2.player, R2 = s2.racers[1]; stage(s2, P2, R2); place(P2, 100, 0, 9); place(R2, 100.4, 0.8, 9);
    let w = 0; sim(s2, 0.1, () => null); w = P2.wobT; const xa = P2.x; sim(s2, 0.4, (X) => (X === P2 ? -4 : null));
    const s3 = make(Cls); const P3 = s3.player; stage(s3, P3); place(P3, 100, xa, 9); sim(s3, 0.4, () => -4);
    check('đang loạng choạng thì lái kém đi (khoảng 0,6 giây)', w > 0.4 && w <= B.wob && Math.abs(P2.x - xa) < Math.abs(P3.x - xa) * 0.75, `0,4 giây lượn được ${f2(Math.abs(P2.x - xa))} m (bình thường ${f2(Math.abs(P3.x - xa))} m)`);
  }
  {
    const none = (dx, dd, y = 0) => { const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R); place(P, 100, 0, 9, { y, vy: y ? 2.4 : 0 }); place(R, 100 + dd, dx, 9); return sim(s, 0.2, () => null).ev.length === 0; };
    check('không chạm khi: cách ngang đủ rộng, cách dọc đủ xa, hoặc một người đang ở hẳn trên cao (nhảy qua đầu nhau được)', none(W + 0.05, 0) && none(0, B.len + 0.1) && none(0, 0, B.top + 0.6) && !none(W - 0.2, 0.5) && !none(0.3, B.len - 0.3));
  }
  {
    // hai người cứ ép vào nhau: không dính liền thành một chuỗi va chạm
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R); place(P, 100, -0.4, 9); place(R, 100.3, 0.4, 9);
    let minGap = 9; const r = sim(s, 3, (X) => (X === P ? 2 : -2), (t) => { if (t > 0.3) minGap = Math.min(minGap, Math.abs(P.x - R.x)); });
    check('hai người cứ ép vào nhau: mỗi lần va cách nhau ít nhất 0,6 giây, không ai đi xuyên qua ai', r.ev.length >= 2 && r.ev.length <= 6 && r.ev.every((e, i) => i === 0 || e.time - r.ev[i - 1].time >= B.cool - DT) && minGap > W * 0.6 && r.n('crash') === 0, `${r.ev.length} lần trong 3 giây, gần nhau nhất ${f2(minGap)} m`);
  }
  {
    // sát mép đường
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R); place(P, 100, s.half - 0.9, 9); place(R, 100.2, s.half - 0.1, 9);
    let maxX = 0; sim(s, 1.5, (X) => (X === P ? s.half : null), () => { maxX = Math.max(maxX, Math.abs(P.x), Math.abs(R.x)); });
    check('bị ép ra sát mép: không ai văng ra khỏi đường, người ép bị đẩy ngược lại', maxX <= s.half + 1e-9 && Math.abs(P.x - R.x) > W * 0.7, `xa nhất ${f2(maxX)} m (mép ${s.half})`);
  }

  {
    // bạn thú đã tụt ra sau lưng bé (sát camera nên không còn được vẽ ra) thì không va vào bé
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 100, 0, 9); place(R, 98.6, 0.3, 9);
    const r = sim(s, 0.4, () => null);
    place(P, 100, 0, 9); place(R, 99.5, 0.3, 9);
    const r2 = sim(s, 0.2, () => null);
    place(P, 100, 0, 9); place(R, 98.6, 0.3, 9); const R2 = s.racers[2]; place(R2, 98.4, 0.8, 9);
    const r3 = sim(s, 0.2, () => null);
    check('bạn thú đã khuất sau lưng bé (không còn vẽ ra) thì không va vào bé — bé chỉ va vào thứ bé nhìn thấy; các bạn thú với nhau thì vẫn va', r.ev.length === 0 && r2.n('touch') === 1 && r2.ev[0].p === 0 && r3.n('touch') === 1 && r3.ev[0].p === -1 && K.bump.hide === 0.8);
  }

  console.log(`— ${name}: va mạnh —`);
  {
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 96, 0.1, 14); place(R, 100, 0, 8);
    let passed = false; const r = sim(s, 0.8, () => null, () => { if (P.d > R.d + 0.2 && Math.abs(P.x - R.x) < B.r) passed = true; });
    const e = r.ev.find((x) => x.t === 'crash');
    check('tông thẳng vào sau lưng khi nhanh hơn nhiều: người BỊ tông ngã, người tông khựng lại (mất gần 40% tốc độ)', !!e && e.kind === 'rear' && e.v === R.idx && e.by === P.idx && e.p === -1 && e.q === 0 && R.stumbleT > 0.5 && R.knocked === 1 && P.stumbleT <= 0 && P.speed < 14 * B.ram + 0.3 && !passed, `người tông: 14 → ${f1(P.speed)} m/giây`);
    const r2 = sim(s, 1.6, () => null);
    check('người bị tông ngã khoảng 1 giây rồi tự dậy; vừa dậy thì chưa ngã lại ngay', R.stumbleT <= 0 && R.invulnT > 0, `miễn ngã còn ${f1(R.invulnT)} giây`);
    place(P, R.d - 3, R.x, R.speed + 7); const r3 = sim(s, 0.6, () => null);
    check('tông tiếp người vừa ngã dậy: chỉ đẩy nhau ra, không ai ngã thêm', r3.n('crash') === 0 && r3.n('touch') >= 1 && R.stumbleT <= 0 && R.knocked === 1);
  }
  {
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 97, 0, 10); place(R, 100, 0, 8.5);
    let passed = false, minD = 9; const r = sim(s, 2.5, () => null, () => { if (Math.abs(P.x - R.x) < B.r) { minD = Math.min(minD, R.d - P.d); if (P.d > R.d) passed = true; } });
    check('áp sát từ phía sau khi chỉ nhanh hơn một chút: chỉ chạm nhẹ (người trước được hích lên), không ai ngã, không đi xuyên qua nhau', r.n('crash') === 0 && r.n('touch') >= 1 && !passed, `${r.n('touch')} lần chạm`);
  }
  {
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 100, -3.2, 12); place(R, 100.3, 0, 12);
    const r = sim(s, 1.2, (X) => (X === P ? 4 : null));
    const e = r.ev.find((x) => x.t === 'crash');
    check('lao ngang thật nhanh vào người đang đi thẳng: người bị lao vào ngã, người lao vào chậm lại', !!e && e.kind === 'slam' && e.v === R.idx && e.by === P.idx && R.knocked === 1 && P.speed < 12 * B.side + 0.3, e ? `người lao vào: 12 → ${f1(P.speed)} m/giây` : 'không có va mạnh');
    const s2 = make(Cls); const P2 = s2.player, R2 = s2.racers[1]; stage(s2, P2, R2); place(P2, 100, -1.6, 12); place(R2, 100.3, 1.6, 12);
    const r2 = sim(s2, 1.2, (X) => (X === P2 ? 0.2 : -0.2));
    check('hai người cùng lượn vào nhau (không ai lao quá nhanh): chỉ đẩy nhau ra, không ai ngã', r2.n('crash') === 0 && r2.n('touch') >= 1);
  }
  {
    const s = make(Cls); const P = s.player, R = s.racers[1]; stage(s, P, R);
    place(P, 99.2, 0.2, 10, { y: 1.5, vy: -4 }); place(R, 100, 0, 9);
    const r = sim(s, 0.6, () => null);
    const e = r.ev.find((x) => x.t === 'crash');
    check('đang rơi từ trên cao xuống trúng người khác: người ở dưới ngã, người rơi xuống nảy lên rồi đáp tiếp', !!e && e.kind === 'top' && e.v === R.idx && R.knocked === 1 && P.stumbleT <= 0);
    const s2 = make(Cls); const P2 = s2.player, R2 = s2.racers[1]; stage(s2, P2, R2); place(P2, 97.7, 0, 15, { y: 0.02, vy: K.jumpV }); place(R2, 100.5, 0, 6);
    let over = false; const r2 = sim(s2, 0.8, () => null, () => { if (P2.d > R2.d + B.len && P2.y > 0.2) over = true; });
    check('đang lao nhanh mà bật nhảy đúng lúc thì bay qua đầu người phía trước, không chạm', r2.ev.length === 0 && over, `bay cao ${f2(K.jumpV * K.jumpV / (2 * K.grav))} m, cần cao hơn ${B.top} m`);
  }

  console.log(`— ${name}: bé và độ khó —`);
  {
    const hit = (diff) => { const s = make(Cls, { difficulty: diff }); const P = s.player, R = s.racers[1]; stage(s, P, R); place(R, 96, 0.1, 14); place(P, 100, 0, 8); const r = sim(s, 0.8, () => null); return { s, P, R, r }; };
    const e = hit('easy'), n = hit('normal'), h = hit('hard');
    check('mức Dễ: bé bị tông mạnh cũng chỉ bị đẩy (không ngã); bên tông vẫn khựng lại', e.r.n('crash') === 0 && e.r.ev.some((x) => x.t === 'touch' && x.strong && x.p === 0) && e.P.stumbleT <= 0 && e.P.knocked === 0 && e.P.wobT > 0 && e.R.speed < 14 * B.ram + 0.3);
    check('mức Vừa và Khó: bé bị tông mạnh thì ngã khoảng 1 giây rồi tự dậy', [n, h].every((q) => q.r.n('crash') === 1 && q.r.ev.find((x) => x.t === 'crash').p === 0 && q.P.stumbleT > 0.4 && q.P.knocked === 1 && q.P.bumps === 0), `ngã ${f1(K.fall)} giây`);
    const kidHits = (diff) => { const s = make(Cls, { difficulty: diff }); const P = s.player, R = s.racers[1]; stage(s, P, R); place(P, 96, 0.1, 14); place(R, 100, 0, 8); return { r: sim(s, 0.8, () => null), P, R }; };
    const ke = kidHits('easy');
    check('mức Dễ: bé tông mạnh vào bạn thú thì bạn thú vẫn ngã, bé khựng lại (tông bạn không có lợi)', ke.r.n('crash') === 1 && ke.R.knocked === 1 && ke.P.speed < 14 * B.ram + 0.3 && ke.P.stumbleT <= 0);
  }
  {
    // người đã về đích, đang được mây chở, đang ngã: không gây va chạm mới
    const s = make(Cls, { playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) }); const P = s.players[0], R = s.racers.find((x) => x.ai && s.sameRoad(x, P)); stage(s, P, R);
    place(P, 100, 0, 9); place(R, 100.3, 0.5, 9, { finished: true }); const a = sim(s, 0.3, () => null).ev.length; R.finished = false;
    place(P, 100, 0, 9, { resting: true }); place(R, 100.3, 0.5, 9); const b = sim(s, 0.3, () => null).ev.length;
    place(P, 100, 0, 9, { stumbleT: 1 }); place(R, 100.3, 0.5, 9); const x0 = Math.abs(P.x - R.x); const c = sim(s, 0.3, () => null).ev.length;
    check('người đã về đích, bé đang được mây chở, người đang ngã: không tính va chạm (người đang ngã chỉ được tách ra)', a === 0 && b === 0 && c === 0 && Math.abs(P.x - R.x) > x0 + 0.2);
  }
}

console.log('— 2 bé —');
{
  // Núi Tuyết: mỗi bé một đường riêng
  const s = make(Ski, { playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) }); const [A, C] = s.players, R0 = s.racers.find((x) => x.ai && x.track === 0), R1 = s.racers.find((x) => x.ai && x.track === 1);
  stage(s, A, C, R0, R1);
  place(A, 100, 0, 9); place(C, 100.2, 0.2, 9); place(R1, 300, 0, 9); place(R0, 350, 0, 9);
  const a1 = sim(s, 0.5, () => null);
  place(A, 100, 0, 9); place(R1, 100.3, -0.3, 9); place(C, 300, 0, 9); place(R0, 350, 0, 9);
  const a2 = sim(s, 0.5, () => null);
  const a = { ev: [...a1.ev, ...a2.ev] };
  place(A, 100, 0, 9); place(R0, 100.3, 0.4, 9); place(C, 200, 0, 9); place(R1, 250, 0, 9);
  const b = sim(s, 0.5, () => null);
  check('Núi Tuyết 2 bé: mỗi bé một đường trượt riêng — hai bé không chạm nhau, bé không chạm bạn thú ở đường bên kia; chỉ chạm bạn thú trên đường của mình', s.shared === false && !s.sameRoad(A, C) && a.ev.length === 0 && b.n('touch') === 1 && b.ev[0].p === 0 && b.ev[0].kids === false);
}
{
  // Phố Ván Trượt: chung một con phố
  const s = make(Skate, { playerDefs: defs(2), rivalDefs: rivals.slice(0, 2), difficulty: 'hard' }); const [A, C] = s.players; stage(s, A, C);
  place(A, 100, -0.4, 9); place(C, 100.3, 0.4, 9);
  const v0 = 9; const r = sim(s, 0.12, () => null); const e = r.ev[0];
  check('Phố Ván Trượt 2 bé: chung một con phố — hai bé chạm nhau thì bị đẩy dạt ra', s.shared === true && r.n('touch') === 1 && e.kids === true && e.p === 0 && e.p2 === 1 && A.bumpV < -2 && C.bumpV > 2);
  check('hai bé chạm nhau nhẹ tay hơn chạm bạn thú: đẩy yếu hơn, loạng choạng ngắn hơn, gần như không mất tốc độ', Math.abs(A.bumpV) < B.push * B.kid + 0.01 && A.wobT <= B.wob * B.kidSoft && A.speed > v0 * 0.975, `đẩy ${f1(Math.abs(A.bumpV))} m/giây (bạn thú: ${B.push}), loạng choạng ${f2(A.wobT + 0.12)} giây (bạn thú: ${B.wob}), tốc độ ${f1(v0)} → ${f2(A.speed)}`);
  const hard = (setup, steer) => { const q = make(Skate, { playerDefs: defs(2), rivalDefs: rivals.slice(0, 2), difficulty: 'hard' }); const [X, Y] = q.players; stage(q, X, Y); setup(X, Y); const rr = sim(q, 1.2, steer || (() => null)); return rr.n('crash') === 0 && rr.n('touch') >= 1 && X.stumbleT <= 0 && Y.stumbleT <= 0 && X.knocked + Y.knocked === 0; };
  check('hai bé với nhau KHÔNG BAO GIỜ ngã vì va chạm — kể cả tông đuôi thật mạnh, lao ngang thật nhanh, hay đáp xuống trúng nhau (mức Khó)',
    hard((X, Y) => { place(X, 96, 0.1, 15); place(Y, 100, 0, 6); }) && hard((X, Y) => { place(X, 100, -3.2, 12); place(Y, 100.3, 0, 12); }, (R) => (R.idx === 0 ? 4 : null)) && hard((X, Y) => { place(X, 99.2, 0.2, 10, { y: 1.5, vy: -4 }); place(Y, 100, 0, 9); }));
  const q = make(Skate, { playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) }); const P = q.players[1], R = q.racers.find((x) => x.ai && x.track === 0); stage(q, P, R); place(P, 100, 0, 9); place(R, 100.3, 0.5, 9);
  check('chung phố: bé nào cũng có thể chạm bạn thú nào', q.sameRoad(P, R) && sim(q, 0.3, () => null).n('touch') === 1);
}
{
  // thanh sắt: người đang trượt trên thanh không bị xô khỏi thanh
  let s = null; for (const seed of SEEDS) { const q = make(Skate, { seed }); if (q.rails.length) { s = q; break; } }
  const P = s.player, R = s.racers[1], q = s.rails[0]; stage(s, P, R);
  const d = q.d0 + 2; place(P, d, s.railX(q, d), 9, { rail: q, y: q.h }); place(R, d + 0.3, s.railX(q, d) + 0.6, 9);
  let dev = 0; const r = sim(s, 1, (X) => (X === R ? s.railX(q, R.d) : null), () => { if (P.rail) dev = Math.max(dev, Math.abs(P.x - s.railX(q, P.d))); });
  check('đang trượt trên thanh sắt mà bị người khác ép vào: người trên thanh không bị xô khỏi thanh, người kia bị đẩy ra; không ai ngã', dev < 0.02 && r.n('crash') === 0 && r.n('touch') >= 1 && Math.abs(R.x - s.railX(q, R.d)) > W * 0.7 && P.rail === q);
}

console.log('— Cả lượt: bạn thú biết né và phanh —');
{
  const leanFor = (s, P, x, K) => { if (s.shared) return clamp((x - P.home) / K.reach, -1, 1); const lx = clamp(x / (K.gain * (s.half - 0.45)), -1, 1); return lx === 0 ? 0 : lx * (1 - K.dead) + Math.sign(lx) * K.dead; };
  // bé "máy": bám hàng sao, nhảy / chui qua vật cản; ram = cố lượn vào bạn thú gần nhất phía trước
  const pilot = (s, P, T, K, { run = 0.6, ram = false, lean = 1, wander = 0, t = 0 } = {}) => {
    let want = s.lineAt(P.d + 6) * lean + (wander ? Math.sin(t * 1.7 + 1) * wander : 0);
    if (ram) { const R = s.racers.filter((r) => !r.isPlayer && !r.finished && r.d > P.d - 1 && r.d - P.d < 9).sort((a, b) => a.d - b.d)[0]; if (R) want = R.x; }
    let j = false, c = false;
    const o = s.things.find((q) => q.d > P.d - 0.5 && q.d - P.d < P.speed * 0.45 + 1 && Math.abs(q.x - P.x) < T[q.type].r + 0.4);
    if (o) { const Q = T[o.type]; if (Q.low) c = true; else if (Q.h > 0 && P.y <= 0.01 && o.d - P.d < P.speed * 0.3 + 0.8) j = true; }
    return { laneX: leanFor(s, P, want, K), run, jump: j, crouch: c, boost: false };
  };
  const tally = (Cls, T, diff, opt, n = 24) => {
    const K = Cls.K; const o = { light: 0, strong: 0, down: 0, knock: 0, aiBump: 0, aiCrash: 0, time: 0, gates: 0, tot: 0, fin: 0, maxX: 0, n, rank: 0 };
    for (const seed of SEEDS.slice(0, n)) {
      const s = make(Cls, { seed, difficulty: diff }); s.start(); let t = 0; const P = s.player;
      while (!s.allPlayersFinished && t < 400) {
        for (const e of s.update(DT, [pilot(s, P, T, K, { ...opt, t })])) {
          if (e.t === 'touch') { if (e.p >= 0) { if (e.strong) o.strong++; else o.light++; } else o.aiBump++; }
          if (e.t === 'crash') { if (e.p >= 0) o.down++; else if (e.q >= 0) o.knock++; else o.aiCrash++; }
        }
        t += DT; for (const R of s.racers) o.maxX = Math.max(o.maxX, Math.abs(R.x) - s.half);
      }
      o.time += t; o.gates += P.gates; o.tot += s.gateTotal; o.rank += s.rank(); if (s.racers.every((R) => R.finished || R.d > s.length - 250)) o.fin++;
    }
    return o;
  };
  for (const [name, Cls] of Object.entries(WORLDS)) {
    const T = Cls === Ski ? SKI_THINGS : SKATE_THINGS;
    const e = tally(Cls, T, 'easy', {}), nn = tally(Cls, T, 'normal', {}), h = tally(Cls, T, 'hard', { run: 0.8 });
    const all = [e, nn, h];
    check(`${name}: bé bám hàng sao thì thỉnh thoảng mới chạm bạn (dưới 2 lần mỗi lượt), rất hiếm khi bị tông ngã`, all.every((o) => (o.light + o.strong) / o.n < 2 && o.down / o.n < 0.15), all.map((o) => `chạm ${f2((o.light + o.strong) / o.n)}, bị tông ngã ${f2(o.down / o.n)}`).join(' · '));
    check(`${name}: mức Dễ bé không bao giờ ngã vì va chạm`, e.down === 0 && tally(Cls, T, 'easy', { ram: true }).down === 0 && tally(Cls, T, 'easy', { wander: 2.2 }).down === 0);
    check(`${name}: không ai bị đẩy ra khỏi đường, không ai kẹt lại vì va chạm`, all.every((o) => o.maxX <= 1e-9 && o.fin === o.n));
    check(`${name}: bạn thú với nhau cũng có lúc chạm, thỉnh thoảng mới có bạn ngã vì va chạm (dưới 1 lần mỗi lượt)`, all.reduce((a, o) => a + o.aiBump + o.aiCrash, 0) > 0 && all.every((o) => o.aiCrash / o.n < 1), all.map((o) => `chạm ${f2(o.aiBump / o.n)}, ngã ${f2(o.aiCrash / o.n)}`).join(' · '));
    const clean = tally(Cls, T, 'normal', { run: 0.7 }), ram = tally(Cls, T, 'normal', { run: 0.7, ram: true });
    check(`${name}: bé cố tình lượn vào bạn thú thì va chạm nhiều hơn hẳn, tông ngã được bạn — nhưng không có lợi (không về sớm hơn, hụt nhiều cổng hơn)`, (ram.light + ram.strong) / ram.n > (clean.light + clean.strong) / clean.n + 0.5 && ram.knock > 0 && ram.time >= clean.time - 0.5 * ram.n && ram.gates / ram.tot < clean.gates / clean.tot - 0.03,
      `chạm ${f1((ram.light + ram.strong) / ram.n)} lần, tông ngã bạn ${f1(ram.knock / ram.n)} lần mỗi lượt; về đích ${f1(ram.time / ram.n)} giây (trượt gọn: ${f1(clean.time / clean.n)}); cổng ${Math.round(100 * ram.gates / ram.tot)}% (trượt gọn: ${Math.round(100 * clean.gates / clean.tot)}%)`);
    const wob = tally(Cls, T, 'normal', { run: 0.7, wander: 2.2 });
    check(`${name}: bé lượn lung tung (không theo hàng sao) thì chạm bạn nhiều hơn, nhưng vẫn hiếm khi bị tông ngã`, (wob.light + wob.strong) / wob.n < 5 && wob.down / wob.n < 0.3, `chạm ${f2((wob.light + wob.strong) / wob.n)}, bị tông ngã ${f2(wob.down / wob.n)} lần mỗi lượt`);
  }
}

console.log(failed ? `\n✗ ${failed} kiểm tra không đạt` : '\n✓ Tất cả kiểm tra va chạm đều đạt');
process.exit(failed ? 1 : 0);
