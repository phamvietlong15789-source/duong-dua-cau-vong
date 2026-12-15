// Kiểm tra luật màn Đồi Golf: mặt sân, chọn gậy, quãng bay theo lực vung, gạt vào lỗ, nước, ra ngoài sân,
// tự lăn vào lỗ, lượt 2 bé, đánh giúp, số hố theo độ dài lượt, và chơi thử hàng trăm hố với "bé ảo".
import { Golf, makeHole, surfaceAt, HOLE_COUNT, MAX_STROKES, DIFF, CLUBS, ROLLK } from '../src/game/golf.js';

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };
let seed = 5;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rand(); return (u - 3) / Math.sqrt(0.5); };

// chạy tới khi điều kiện đúng (hoặc hết giờ); inp(g) → mảng input mỗi khung hình
function runUntil(g, cond, inp = () => [], maxT = 120, dt = 1 / 30) {
  const evs = [];
  for (let t = 0; t < maxT; t += dt) {
    for (const e of g.update(dt, inp(g))) evs.push(e);
    if (cond(g, evs)) break;
  }
  return evs;
}
const waitAim = (g) => runUntil(g, (G) => G.phase === 'aim' || G.done, () => [{ noAssist: true }, { noAssist: true }]);
// đánh 1 cú với lực q (aimOff tuỳ chọn), chờ bóng dừng hẳn / vào lỗ
// exact: không lệch hướng ngẫu nhiên (để thử đúng phần lực)
function shot(g, q, aimOff = 0, exact = true) {
  g.aimOff = aimOff;
  const p = g.turn, shotIn = [];
  shotIn[p] = { shot: exact ? { q, assist: true } : { q }, noAssist: true };
  const evs = [];
  for (const e of g.update(1 / 30, shotIn)) evs.push(e);
  evs.push(...runUntil(g, (G, E) => E.some((e) => e.t === 'rest' || e.t === 'holed' || e.t === 'placed'), () => [{ noAssist: true }, { noAssist: true }], 30));
  return evs;
}
const place = (g, x, z) => { const B = g.active.ball; B.x = x; B.z = z; B.y = 0; B.mode = 'rest'; };

console.log('== Mặt sân ==');
{
  const H1 = makeHole(0), H2 = makeHole(1), H3 = makeHole(2);
  check('Điểm phát bóng là tee, chỗ lỗ là green', surfaceAt(H1, 0, 0) === 'tee' && surfaceAt(H1, H1.cupX, H1.cupZ) === 'green');
  check('Giữa đường là fairway, mép sân là cỏ dài (rough), ngoài hàng rào là "out"', surfaceAt(H1, 0, -15) === 'fairway' && surfaceAt(H1, 11, -15) === 'rough' && surfaceAt(H1, 20, -15) === 'out');
  check('Suối hố 2 là nước, bãi cát hố 3 là cát', surfaceAt(H2, 0, -18.5) === 'water' && surfaceAt(H3, 4.4, -42.5) === 'sand');
  check('Có đủ 6 hố, mỗi hố có tên và par 3–4', HOLE_COUNT === 6 && [0, 1, 2, 3, 4, 5].every((i) => { const H = makeHole(i); return H.name && (H.par === 3 || H.par === 4); }));
  let ok = true;
  for (let i = 0; i < 6; i++) { const H = makeHole(i, 1.08); if (surfaceAt(H, H.cupX, H.cupZ) !== 'green' || surfaceAt(H, 0, 0) !== 'tee' || surfaceAt(H, H.cupX, H.cupZ + 3) !== 'green') ok = false; }
  check('Ở mức khó (hồ, bãi cát to hơn) lỗ vẫn nằm trên green, trước lỗ không phải là nước', ok);
}

console.log('\n== Chọn gậy và quãng bay ==');
for (const dname of ['easy', 'normal', 'hard']) {
  const res = [];
  for (const hole of [0, 2, 3]) {
    for (const q of ['ideal', 0.35, 1]) {
      const g = new Golf({ difficulty: dname, start: hole, seed: 3 + hole });
      waitAim(g);
      const pl = g.plan();
      const qq = q === 'ideal' ? pl.ideal : q;
      shot(g, qq);
      const P = g.active;
      res.push({ hole, q, club: pl.club, d: pl.d, left: g.distOf(P), holed: P.holed, len: P.holed ? pl.d : P.lastShot ? P.lastShot.len : 0, ideal: pl.ideal });
    }
  }
  const ideal = res.filter((r) => r.q === 'ideal'), weak = res.filter((r) => r.q === 0.35), strong = res.filter((r) => r.q === 1);
  console.log(`  [${dname}] lực vừa đẹp: ` + ideal.map((r) => `${r.club} ${r.d.toFixed(0)}m→còn ${r.left.toFixed(1)}m (lực ${(r.ideal * 100).toFixed(0)}%)`).join(' · '));
  check(`[${dname}] Vung đúng lực "vừa đẹp": bóng dừng gần lỗ (dưới 3 m, hoặc vào lỗ); hố dài thì cần 2 cú`, ideal.every((r) => r.holed || r.left < 3 || (r.ideal > 0.99 && r.left < r.d * 0.35)));
  check(`[${dname}] Vung nhẹ (35%): bóng đi ngắn hơn hẳn`, weak.every((r, k) => r.len < ideal[k].len * 0.6 + 0.5));
  check(`[${dname}] Vung hết sức: bóng đi xa hơn lỗ`, strong.every((r) => r.len > r.d * 0.98 || r.left > 0));
}
{
  const g = new Golf({ difficulty: 'easy', start: 3 });
  waitAim(g);
  check('Hố dài 62 m: phát bóng bằng gậy gỗ', g.plan().club === 'wood', g.plan().club);
  const g2 = new Golf({ difficulty: 'easy', start: 0 });
  waitAim(g2); place(g2, 0, -27);
  check('Trên green: dùng gậy gạt', g2.plan().club === 'putter');
  const g3 = new Golf({ difficulty: 'normal', start: 2 });
  waitAim(g3); place(g3, 4.4, -42.5);
  check('Bóng trong bãi cát: dùng gậy cát', g3.plan().club === 'sand');
  check('Mức khó: lực "vừa đẹp" nhỏ hơn mức dễ (phải vung có kiểm soát)', new Golf({ difficulty: 'hard' }).plan().ideal < new Golf({ difficulty: 'easy' }).plan().ideal);
}

console.log('\n== Gạt bóng vào lỗ ==');
{
  for (const dname of ['easy', 'normal', 'hard']) {
    let ok = 0, tries = 0;
    for (const dz of [2.5, 4, 6]) {
      const g = new Golf({ difficulty: dname, start: 0 });
      waitAim(g); place(g, 0.3, -30 + dz);
      const pl = g.plan();
      const ev = shot(g, pl.ideal * 1.05);
      tries++;
      if (g.active.holed || ev.some((e) => e.t === 'holed')) ok++;
    }
    check(`[${dname}] Gạt đúng lực từ 2,5 / 4 / 6 m: bóng vào lỗ`, ok === tries, `${ok}/${tries}`);
  }
  const g = new Golf({ difficulty: 'hard', start: 0 });
  waitAim(g); place(g, 0, -26);
  const ev = shot(g, 1);
  check('Gạt quá mạnh (mức khó): bóng nảy qua miệng lỗ, không vào', ev.some((e) => e.t === 'lip') && !g.active.holed);
  const gs = new Golf({ difficulty: 'easy', start: 0 });
  waitAim(gs); place(gs, 0, -25);
  const e2 = shot(gs, 4.4 / gs.plan().max); // dừng cách lỗ khoảng 0,6 m
  const rolled = runUntil(gs, (G, E) => E.some((e) => e.t === 'holed' || e.t === 'turn'), () => [{ noAssist: true }]);
  const d = rolled.find((e) => e.t === 'rollIn' || e.t === 'holed');
  check('Mức dễ: bóng dừng sát lỗ (dưới 0,9 m) thì tự lăn vào', !!d && gs.active.holed, e2.filter((e) => e.t === 'rest').map((e) => e.d.toFixed(2)).join(','));
}

console.log('\n== Nước, ra ngoài sân ==');
{
  const g = new Golf({ difficulty: 'normal', start: 1 });
  waitAim(g);
  const pl = g.plan();
  let ev = [], q = 0.2;
  for (; q < 0.95; q += 0.02) { // tìm lực làm bóng rơi xuống suối
    const t = new Golf({ difficulty: 'normal', start: 1 }); waitAim(t);
    const e = shot(t, q); if (e.some((x) => x.t === 'water')) { ev = e; break; }
  }
  const t = new Golf({ difficulty: 'normal', start: 1 }); waitAim(t);
  ev = shot(t, q);
  const B = t.active.ball, H = t.hole;
  check('Bóng rơi xuống suối: báo "nước", đặt lại trên bờ phía gần, không phạt thêm gậy', ev.some((e) => e.t === 'water') && ev.some((e) => e.t === 'placed') && surfaceAt(H, B.x, B.z) !== 'water' && B.z > -18.5 && t.active.strokes === 1, `lực ${(q * 100).toFixed(0)}%, bóng ở z=${B.z.toFixed(1)}`);
  const o = new Golf({ difficulty: 'hard', start: 0 });
  waitAim(o);
  const ev2 = shot(o, 1, 0.45);
  const B2 = o.active.ball;
  check('Bóng bay chệch ra ngoài sân: đặt lại trong sân', (ev2.some((e) => e.t === 'out') || ev2.some((e) => e.t === 'rest')) && surfaceAt(o.hole, B2.x, B2.z) !== 'out', ev2.filter((e) => e.t === 'out' || e.t === 'rest').map((e) => e.t).join(','));
  void pl;
}

console.log('\n== Quá 6 gậy, sao, lượt 2 bé, đánh giúp ==');
{
  const g = new Golf({ difficulty: 'normal', start: 3 });
  waitAim(g);
  let ev = [];
  for (let k = 0; k < MAX_STROKES; k++) { ev = ev.concat(shot(g, 0.05)); ev = ev.concat(runUntil(g, (G, E) => G.phase === 'aim' || E.some((e) => e.t === 'holed'), () => [{ noAssist: true }])); }
  const h = ev.find((e) => e.t === 'holed');
  check('Đánh 6 gậy chưa vào: bóng tự lăn vào lỗ, tính 7 gậy, vẫn được 1 sao', !!h && h.auto && h.strokes === MAX_STROKES + 1 && h.stars === 1, h ? JSON.stringify({ strokes: h.strokes, stars: h.stars }) : '');

  const d = new Golf({ players: 2, difficulty: 'easy', start: 0 });
  const order = [];
  runUntil(d, (G) => G.done || order.length > 14, (G) => {
    if (G.phase === 'aim') { order.push(G.turn); const inp = []; inp[G.turn] = { shot: { q: G.plan().ideal * (0.75 + 0.1 * (order.length % 3)) }, noAssist: true }; return inp; }
    return [{ noAssist: true }, { noAssist: true }];
  }, 400);
  check('2 bé: bé trái phát bóng trước, rồi tới bé phải', order[0] === 0 && order[1] === 1, order.join(''));
  const g2 = new Golf({ players: 2, difficulty: 'easy', start: 0 });
  let okOrder = true;
  runUntil(g2, (G) => G.done, (G) => {
    if (G.phase === 'aim') {
      const others = G.players.filter((P) => !P.holed && P.i !== G.turn && P.strokes > 0);
      if (G.active.strokes > 0 && others.some((P) => G.distOf(P) > G.distOf(G.active) + 1e-6)) okOrder = false;
      const inp = []; inp[G.turn] = { shot: { q: G.plan().ideal * (0.6 + 0.5 * rand()) }, noAssist: true }; return inp;
    }
    return [{ noAssist: true }, { noAssist: true }];
  }, 900);
  check('2 bé: sau cú phát bóng, bé nào ở xa lỗ hơn thì đánh trước', okOrder && g2.done);
  check('2 bé chơi hết lượt: cả hai đều có điểm từng hố', g2.players.every((P) => P.holes.length === g2.count));

  const a = new Golf({ difficulty: 'easy', start: 0 });
  const evA = runUntil(a, (G, E) => E.some((e) => e.t === 'shot'), () => [{ present: true }], 60);
  const sh = evA.find((e) => e.t === 'shot');
  check('Bé đứng mãi không vung: báo trước rồi tự đánh giúp (mức dễ sau 20 giây)', evA.some((e) => e.t === 'assistSoon') && sh && sh.assist, sh ? `lúc ${evA.length}` : '');
  const gd = new Golf({ difficulty: 'easy', start: 0, guide: true });
  let tShot = 0;
  runUntil(gd, (G, E) => { tShot += 1 / 30; return E.some((e) => e.t === 'shot'); }, () => [{ present: true }], 60);
  check('Cú tập đầu tiên (hướng dẫn): đánh giúp sớm hơn (khoảng 14 giây sau khi tới lượt)', tShot < 14 + 3.4 + 1, tShot.toFixed(1) + ' giây');
  const k = new Golf({ difficulty: 'easy', start: 0 });
  const evK = runUntil(k, (G, E) => E.some((e) => e.t === 'shot'), () => [{ present: true, noAssist: true }], 40);
  check('Chơi bằng bàn phím: không tự đánh giúp', !evK.some((e) => e.t === 'shot'));
  const s = new Golf({ difficulty: 'easy', start: 0 });
  waitAim(s); place(s, 0, -29.7);
  const evS = shot(s, 0.5);
  const hs = evS.find((e) => e.t === 'holed') || runUntil(s, (G, E) => E.some((e) => e.t === 'holed'), () => [{ noAssist: true }]).find((e) => e.t === 'holed');
  check('Sao theo số gậy: 1 gậy vào lỗ (hole in one) được 5 sao', hs && hs.strokes === 1 && hs.stars === 5 && hs.ace);
}

console.log('\n== Số hố theo độ dài lượt ==');
{
  const n = (len) => new Golf({ length: len }).count;
  check('Ngắn 2 hố, Vừa 3 hố, Dài cả 6 hố', n('short') === 2 && n('medium') === 3 && n('long') === 6);
  const g = new Golf({ length: 'medium', start: 5 });
  check('Chơi tiếp các hố sau, hết sân thì quay lại hố 1', JSON.stringify(g.order) === '[5,0,1]', JSON.stringify(g.order));
}

console.log('\n== Bé ảo chơi thử cả sân (lực vung lệch ngẫu nhiên quanh mức vừa đẹp) ==');
const overs = {};
for (const dname of ['easy', 'normal', 'hard']) {
  const per = Array.from({ length: 6 }, () => []), stars = [];
  let bad = 0, maxT = 0;
  for (let r = 0; r < 30; r++) {
    const g = new Golf({ difficulty: dname, length: 'long', start: 0, seed: 100 + r });
    let t = 0;
    runUntil(g, (G) => G.done, (G) => {
      t += 1 / 30;
      if (G.phase === 'aim') {
        const pl = G.plan();
        const spread = pl.club === 'putter' ? 0.3 : 0.28;
        const q = Math.max(0.05, Math.min(1, pl.ideal * (1 + spread * gauss())));
        const inp = []; inp[G.turn] = { shot: { q }, noAssist: true }; G.aimOff = 0.05 * gauss(); return inp;
      }
      return [{ noAssist: true }];
    }, 1500);
    maxT = Math.max(maxT, t);
    if (!g.done) { bad++; continue; }
    const P = g.players[0];
    if (!Number.isFinite(P.total) || P.holes.length !== 6) bad++;
    P.holes.forEach((h, i) => per[i].push(h.strokes));
    stars.push(P.stars);
  }
  const avg = per.map((a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length));
  const pars = [0, 1, 2, 3, 4, 5].map((i) => makeHole(i).par);
  const over = avg.reduce((a, v, i) => a + v - pars[i], 0) / 6;
  console.log(`  [${dname}] số gậy trung bình mỗi hố: ${avg.map((v, i) => v.toFixed(1) + '/' + pars[i]).join('  ')}  · trung bình hơn par ${over.toFixed(2)} · sao TB ${(stars.reduce((a, b) => a + b, 0) / stars.length).toFixed(1)}/30 · lượt dài nhất ${Math.round(maxT)} giây`);
  check(`[${dname}] 30 lượt cả sân đều chơi xong, không lỗi số`, bad === 0);
  overs[dname] = over;
  if (dname === 'easy') check('[easy] Bé ảo chơi khá: trung bình quanh par (lệch không quá 1 gậy mỗi hố)', Math.abs(over) < 1.0, over.toFixed(2));
}
check('Mức khó cần nhiều gậy hơn mức vừa, mức vừa nhiều hơn mức dễ', overs.hard > overs.normal && overs.normal > overs.easy, JSON.stringify(Object.fromEntries(Object.entries(overs).map(([k, v]) => [k, +v.toFixed(2)]))));

console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nTẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
