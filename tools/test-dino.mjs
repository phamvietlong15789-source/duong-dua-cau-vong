// Kiểm tra bản 2.3: vũng bùn (màn Thung Lũng Khủng Long), 4 vật phẩm (mọi màn đua), Khủng Long Vua, chấm sao hành trình 9 chặng.
import { Race, FULL, MUD, ITEMS, ITEM_KINDS, KING, MIN_SPEED, MAX_SPEED } from '../src/game/race.js';
import { STAGES, ZONES, goalText, goalMet, scoreStage, blankProgress, cleanProgress, unlocked, nextStage, record, totalStars, conquered } from '../src/game/journey.js';
import { LANES } from '../src/game/world.js';

const DT = 1 / 30;
let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info !== undefined && info !== '' ? '  ' + info : '')); };
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'R1' }, { id: 'r2', name: 'R2' }, { id: 'r3', name: 'R3' }];
const make = (o = {}) => new Race({ length: 'medium', difficulty: 'easy', seed: 21, playerDefs: defs(o.n || 1), rivalDefs: rivals, ...o });

// bé tự lái: nhảy gỗ, chui cổng, tránh hộp; tuỳ chọn tránh bùn / chạy về phía vật phẩm / không né gì
function pilot(race, P, { run = 0.8, mud = true, items = false, dodge = true, seekMud = false } = {}) {
  let lane = P.lane, jump = false, crouch = false;
  const it = items && race.items.find((x) => x.d > P.d - 0.5 && x.d < P.d + 40 && !(x.taken & (1 << P.track)));
  if (it) lane = it.lane;
  const o = race.obstacles.find((x) => x.d > P.d - 0.5 && x.d < P.d + 14 && (x.lane === FULL || x.lane === lane));
  if (o && dodge) {
    const dist = o.d - P.d;
    if (o.type === 'log' && dist < 1.2 + P.speed * race.airT * 0.5 && P.y <= 0.01) jump = true;
    if (o.type === 'bar' && dist < 2.4 + P.speed * 0.12) crouch = true;
    if (o.type === 'box') { const bl = new Set(race.obstacles.filter((x) => Math.abs(x.d - o.d) < 3 && x.type === 'box').map((x) => x.lane)); const free = [-1, 0, 1].filter((l) => !bl.has(l)); if (free.length) lane = free.sort((a, b) => Math.abs(a - P.lane) - Math.abs(b - P.lane))[0]; }
  }
  if (seekMud) { const sm = race.muds.find((x) => x.d + x.len / 2 > P.d && x.d - x.len / 2 < P.d + 25); if (sm && sm.lane !== FULL) lane = sm.lane; }
  const m = mud && race.muds.find((x) => x.d + x.len / 2 > P.d && x.d - x.len / 2 < P.d + 12 && (x.lane === FULL || x.lane === lane));
  if (m && (!o || o.d > m.d)) { if (m.lane === FULL) { if (m.d - m.len / 2 - P.d < 1.6 && P.y <= 0.01) jump = true; } else lane = [-1, 0, 1].filter((l) => l !== m.lane).sort((a, b) => Math.abs(a - P.lane) - Math.abs(b - P.lane))[0]; }
  return { lane, run, jump, crouch, boost: false };
}
function run(race, opts, secs = 200, each) {
  race.start();
  const ev = [];
  for (let f = 0; f < secs / DT && !race.allPlayersFinished; f++) {
    const inputs = race.players.map((P, i) => pilot(race, P, typeof opts === 'function' ? opts(f * DT, i) : opts));
    const e = race.update(DT, inputs);
    for (const x of e) ev.push({ ...x, at: f * DT, d: race.players[x.p] ? race.players[x.p].d : 0 });
    if (each) each(f * DT, e);
  }
  return ev;
}

console.log('\n== Vũng bùn (Thung Lũng Khủng Long) ==');
{
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const all = seeds.map((seed) => make({ mud: true, seed }));
  const counts = all.map((r) => r.muds.length);
  check('Màn khủng long có vũng bùn trên mọi đường đua (dài vừa)', counts.every((c) => c >= 2), counts.join(', '));
  check('Có cả bùn chắn cả đường (nhảy qua) lẫn bùn một làn (tránh)', all.some((r) => r.muds.some((m) => m.lane === FULL)) && all.some((r) => r.muds.some((m) => m.lane !== FULL)));
  check('Màn khác không có vũng bùn', make({ seed: 3 }).muds.length === 0);
  const clash = all.some((r) => r.muds.some((m) => r.obstacles.some((o) => Math.abs(o.d - m.d) < m.len / 2 + 2 && (o.lane === m.lane || o.lane === FULL || m.lane === FULL))));
  check('Vũng bùn không nằm chồng lên vật cản khác', !clash);
  // lội thẳng vào bùn
  const r = make({ mud: true, seed: 4 });
  let v0 = 0, vmin = 99, inMud = false, stumble = false;
  const ev = run(r, { mud: false, seekMud: true, run: 0.8 }, 150, () => {
    const P = r.players[0];
    if (r._inMud(P)) { if (!inMud) { inMud = true; v0 = P.speed; } vmin = Math.min(vmin, P.speed); if (P.stumbleT > 0) stumble = true; }
  });
  check('Lội vào bùn thì chậm lại rõ rệt', inMud && vmin < v0 * 0.8, `${v0.toFixed(1)} → ${vmin.toFixed(1)} m/giây`);
  check('Lội bùn không bị ngã (chỉ chậm)', !stumble);
  check('Mỗi vũng bùn chỉ báo một lần', ev.filter((e) => e.t === 'mud').length === r.muds.length, `${ev.filter((e) => e.t === 'mud').length}/${r.muds.length}`);
  // tránh bùn: không lội lần nào
  const r2 = make({ mud: true, seed: 4 });
  const ev2 = run(r2, { mud: true, run: 0.8 }, 120);
  check('Nhảy qua / chạy sang làn khác thì không dính bùn', ev2.filter((e) => e.t === 'mud').length === 0, `${ev2.filter((e) => e.t === 'mud').length} lần`);
  // bạn thú máy cũng biết tránh bùn (phần lớn)
  const rs = all.map((race) => { run(race, { run: 0.8 }, 150); return race; });
  const rivalMud = rs.reduce((a, race) => a + race.muds.reduce((b, m) => b + [1, 2, 3].filter((k) => m.hit & (1 << k)).length, 0), 0);
  const rivalChances = rs.reduce((a, race) => a + race.muds.length * 3, 0);
  check('Bạn thú máy tránh được phần lớn vũng bùn', rivalMud / rivalChances < 0.4, `dính ${rivalMud}/${rivalChances} lần`);
}

console.log('\n== Vật phẩm (mọi màn đua) ==');
{
  const races = [1, 2, 3, 4, 5].map((seed) => make({ items: true, mud: seed % 2 === 0, seed }));
  const n = races.map((r) => r.items.length);
  check('Đường dài vừa có 7–12 vật phẩm', n.every((k) => k >= 7 && k <= 12), n.join(', '));
  check('Đủ 4 loại vật phẩm trên mỗi đường', races.every((r) => ITEM_KINDS.every((k) => r.items.some((it) => it.kind === k))));
  const bad = races.some((r) => r.items.some((it) => r.obstacles.some((o) => Math.abs(o.d - it.d) < 7 && (o.lane === it.lane || o.lane === FULL)) || r.muds.some((m) => Math.abs(m.d - it.d) < m.len / 2 + 4 && (m.lane === it.lane || m.lane === FULL))));
  check('Vật phẩm nằm ở làn trống (không sát vật cản, vũng bùn)', !bad);
  const gaps = races.flatMap((r) => r.items.slice(1).map((it, i) => it.d - r.items[i].d));
  check('Vật phẩm cách nhau 100–180 m', Math.min(...gaps) >= 100 && Math.max(...gaps) <= 180, `${Math.min(...gaps).toFixed(0)}–${Math.max(...gaps).toFixed(0)} m`);
  check('Không có sao trùng chỗ vật phẩm', !races.some((r) => r.items.some((it) => r.stars.some((s) => s.lane === it.lane && Math.abs(s.d - it.d) < 2.6))));
  check('Mặc định (không bật) thì không có vật phẩm', make({ seed: 2 }).items.length === 0);
  check('Chọn loại vật phẩm riêng (màn khủng long hay có Khủng Long Con)', make({ items: true, itemKinds: ['dino', 'dino', 'shoe'], seed: 7 }).items.every((it) => it.kind === 'dino' || it.kind === 'shoe'));

  // từng vật phẩm: chạy thẳng tới vật phẩm, không né vật cản
  const effect = (kind) => {
    const r = new Race({ length: 'long', difficulty: 'normal', seed: 31, playerDefs: defs(1), rivalDefs: rivals, items: true, itemKinds: [kind], mud: true });
    const P = r.players[0];
    const s = { pick: 0, end: 0, smash: 0, shield: 0, bumps: 0, bumpsOn: 0, fastV: [], normV: [], mag: 0, mudOn: 0, durs: [] };
    let t0 = -1;
    run(r, (t) => ({ run: 0.6, items: true, dodge: false, mud: false }), 260, (t, e) => {
      for (const x of e) {
        if (x.t === 'item') { s.pick++; t0 = t; }
        if (x.t === 'itemend') { s.end++; s.durs.push(t - t0); }
        if (x.t === 'smash') s.smash++;
        if (x.t === 'shieldhit') s.shield++;
        if (x.t === 'bump') { s.bumps++; if (P.fx[kind] > 0) s.bumpsOn++; }
        if (x.t === 'star' && x.mag) s.mag++;
        if (x.t === 'mud' && P.fx[kind] > 0) s.mudOn++;
      }
      if (P.y < 0.01 && P.stumbleT <= 0 && P.mudT <= 0 && P.boostT <= 0 && r.terrainAt(P.d).slope === 0) (P.fx[kind] > 0.5 ? s.fastV : s.normV).push(P.speed);
    });
    return s;
  };
  const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const shoe = effect('shoe');
  check('Giày Gió: nhặt được, chạy nhanh hơn rõ rệt', shoe.pick > 3 && avg(shoe.fastV) > avg(shoe.normV) + 3, `${avg(shoe.normV).toFixed(1)} → ${avg(shoe.fastV).toFixed(1)} m/giây`);
  check('Giày Gió: dùng được khoảng 6 giây rồi hết', shoe.durs.length && shoe.durs.every((d) => Math.abs(d - ITEMS.shoe.t) < 0.2), shoe.durs.map((d) => d.toFixed(1)).join(', '));
  const shield = effect('shield');
  check('Khiên Bong Bóng: va vật cản không ngã (nảy qua)', shield.shield > 0 && shield.bumpsOn === 0, `nảy qua ${shield.shield} lần, ngã khi có khiên ${shield.bumpsOn} lần`);
  check('Khiên Bong Bóng: lội bùn không bị chậm', shield.mudOn === 0);
  const magnet = effect('magnet');
  check('Nam Châm: hút được sao ở làn khác / trên cao', magnet.mag > 5, `${magnet.mag} sao bay về`);
  const dino = effect('dino');
  check('Khủng Long Con: húc bay vật cản, không ngã', dino.smash > 0 && dino.bumpsOn === 0, `húc bay ${dino.smash} vật cản`);
  check('Khủng Long Con: chạy nhanh hơn', avg(dino.fastV) > avg(dino.normV) + 3, `${avg(dino.normV).toFixed(1)} → ${avg(dino.fastV).toFixed(1)} m/giây`);
  check('Khủng Long Con: lội bùn không bị chậm', dino.mudOn === 0);

  // bạn thú máy không nhặt vật phẩm; 2 bé: mỗi bé nhặt trên đường của mình
  const r = make({ n: 2, items: true, seed: 9 });
  run(r, { run: 0.8, items: true }, 200);
  const taken = r.items.map((it) => it.taken);
  check('Hai bé: mỗi bé nhặt vật phẩm trên đường riêng', taken.every((t) => (t & 3) === 3), taken.join(','));
  check('Bạn thú máy không nhặt vật phẩm', r.racers.filter((R) => !R.isPlayer).every((R) => R.itemCount === 0));
  check('Về đích thì tắt hết vật phẩm', r.players.every((P) => ITEM_KINDS.every((k) => P.fx[k] === 0)));
  // bé đang nghỉ trên mây không nhặt vật phẩm
  const r2 = make({ n: 2, items: true, seed: 9 });
  run(r2, (t, i) => (i === 1 && t > 5 ? { run: 0, items: true } : { run: 0.8, items: true }), 200);
  const restPicked = r2.players[1].itemCount;
  check('Bé đang nghỉ trên mây không nhặt vật phẩm', restPicked <= 1, `${restPicked} vật phẩm (trước lúc nghỉ)`);

  // Trốn Zombie: khiên đẩy zombie ra
  const z = new Race({ length: 'medium', difficulty: 'hard', seed: 5, playerDefs: defs(1), rivalDefs: [], chase: true, items: true, itemKinds: ['shield'] });
  const P = z.players[0];
  let bounce = 0, caughtOn = 0;
  run(z, (t) => ({ run: 0.15, items: true }), 120, (t, e) => { for (const x of e) { if (x.t === 'zbounce') bounce++; if (x.t === 'caught' && P.fx.shield > 0) caughtOn++; } });
  check('Trốn Zombie: có khiên thì zombie bị nảy ra, không bắt được', bounce > 0 && caughtOn === 0, `nảy ra ${bounce} lần`);
}

console.log('\n== Khủng Long Vua (chặng cuối) ==');
{
  const king = { id: 'king', name: 'Khủng Long Vua', king: true };
  const K1 = new Race({ length: 950, difficulty: 'normal', seed: 4876, playerDefs: defs(1), rivalDefs: [], mud: true, items: true, king });
  const K = K1.kingR;
  check('Có Khủng Long Vua, chạy ngoài làn bên phải', K && K.x === LANES[2] + KING.x && K1.racers.length === 2);
  const gaps = [];
  let collide = false;
  run(K1, { run: 0.7 }, 200, () => { const P = K1.players[0]; if (P.d < K1.length * KING.final - 30 && P.d > 60 && !P.finished) gaps.push(K.d - P.d); if (K.stumbleT > 0 || K.mudT > 0) collide = true; });
  check('Vua không va vật cản, không lội bùn', !collide && K.bumps === 0);
  const sorted = [...gaps].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
  check('Trước đoạn cuối, Vua chạy ngay trước bé (thấy rõ bên cạnh)', med > 0 && med < 6 && sorted[Math.floor(sorted.length * 0.9)] < 12, `khoảng cách giữa ${med.toFixed(1)} m, 90% dưới ${sorted[Math.floor(sorted.length * 0.9)].toFixed(1)} m`);
  const res = K1.results(), me = res.find((x) => !!x.R.isPlayer), kr = res.find((x) => x.R === K);
  check('Bé chạy đều, ít va (sức 0,7) thì về trước Vua', me.t < kr.t, `bé ${me.t.toFixed(1)} giây · Vua ${kr.t.toFixed(1)} giây`);
  const K2 = new Race({ length: 950, difficulty: 'normal', seed: 4876, playerDefs: defs(1), rivalDefs: [], mud: true, items: true, king });
  run(K2, { run: 0.35 }, 260);
  const r2 = K2.results();
  check('Bé chạy chậm (sức 0,35) thì Vua về trước — vẫn về đích, vẫn được 1 sao', r2.find((x) => x.R.isPlayer).t > r2.find((x) => x.R === K2.kingR).t);
  const K3 = new Race({ length: 950, difficulty: 'normal', seed: 4876, playerDefs: defs(2), rivalDefs: [], king });
  check('Hai bé: Vua chạy bên phải đường của bé phải', K3.kingR.track === 1);
}

console.log('\n== Hành trình 9 chặng: nhiệm vụ, sao, mở chặng, lưu tiến độ ==');
{
  check('9 chặng, 3 vùng, chặng cuối là Khủng Long Vua', STAGES.length === 9 && ZONES.length === 3 && STAGES[8].king && !STAGES.slice(0, 8).some((s) => s.king));
  check('Chặng sau dài hơn chặng trước', STAGES.every((s, i) => i === 0 || s.len > STAGES[i - 1].len), STAGES.map((s) => s.len).join(' < '));
  check('Mỗi vùng 3 chặng', [0, 1, 2].every((z) => STAGES.filter((s) => s.zone === z).length === 3));
  check('Lời nhiệm vụ ngắn, dễ hiểu', STAGES.every((s) => goalText(s.goal) && goalText(s.bonus) && goalText(s.goal).length < 32 && goalText(s.bonus).length < 32), STAGES.map((s) => goalText(s.goal)).join(' · '));
  const kid = (o) => ({ place: 4, stars: 0, bumps: 9, items: 0, beatKing: false, ...o });
  check('Về đích (không làm được nhiệm vụ nào) = 1 sao', scoreStage(STAGES[0], [kid()]).stars === 1);
  check('Làm được 1 nhiệm vụ = 2 sao, cả 2 = 3 sao', scoreStage(STAGES[0], [kid({ stars: 12, place: 4 })]).stars === 2 && scoreStage(STAGES[0], [kid({ stars: 12, place: 2 })]).stars === 3);
  check('Hai bé: bé nào làm được nhiệm vụ cũng tính', scoreStage(STAGES[0], [kid({ stars: 12, place: 4 }), kid({ place: 1 })]).stars === 3);
  check('Nhiệm vụ "Va vật cản không quá 2 lần"', goalMet({ kind: 'clean', n: 2 }, kid({ bumps: 2 })) && !goalMet({ kind: 'clean', n: 2 }, kid({ bumps: 3 })));
  check('Chặng Vua: về trước Vua mới đạt nhiệm vụ chính', scoreStage(STAGES[8], [kid({ beatKing: true })]).goal && !scoreStage(STAGES[8], [kid()]).goal);
  let p = blankProgress();
  check('Lúc đầu chỉ mở chặng 1', unlocked(p, 0) && !unlocked(p, 1) && nextStage(p) === 0);
  p = record(p, 0, { stars: 1, goal: false, bonus: false });
  check('Về đích chặng 1 (1 sao) là mở chặng 2', unlocked(p, 1) && !unlocked(p, 2) && nextStage(p) === 1);
  p = record(p, 0, { stars: 3, goal: true, bonus: true });
  p = record(p, 0, { stars: 2, goal: true, bonus: false });
  check('Giữ số sao tốt nhất, nhớ nhiệm vụ đã từng làm được', p.stars[0] === 3 && p.goals[0][0] && p.goals[0][1]);
  for (let i = 1; i < 9; i++) p = record(p, i, { stars: 1, goal: false, bonus: false });
  check('Qua hết 9 chặng: tổng sao, chưa thắng Vua thì chưa chinh phục', totalStars(p) === 11 && !conquered(p) && nextStage(p) === 8);
  p = record(p, 8, { stars: 2, goal: true, bonus: false });
  check('Thắng Vua là chinh phục thung lũng', conquered(p));
  const junk = cleanProgress({ stars: ['x', 9, -2, null], goals: 'abc' });
  check('Dữ liệu lưu bị hỏng thì tự sửa (không làm hỏng game)', junk.stars.length === 9 && junk.stars.every((s) => s >= 0 && s <= 3) && junk.goals.every((g) => g.length === 2), JSON.stringify(junk.stars));
  check('Không có dữ liệu lưu thì bắt đầu từ đầu', cleanProgress(null).stars.every((s) => s === 0));
}

console.log('\n(MUD = ' + JSON.stringify(MUD) + ', ITEMS = ' + JSON.stringify(ITEMS) + ', KING = ' + JSON.stringify(KING) + ')');
console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nTẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
