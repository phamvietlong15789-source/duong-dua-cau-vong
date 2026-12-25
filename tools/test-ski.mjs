// Kiểm tra luật màn Núi Tuyết (bản 2.6): đường trượt (cổng cờ, ụ nhảy, vật cản, vệt sao), địa hình luôn xuống dốc, lượn theo độ
// nghiêng của bé, trợ lái ở mức Dễ, ngồi thấp / chống gậy / lấy đà, nhảy qua khúc gỗ, ụ nhảy, ngã rồi tự dậy, không ai bị loại,
// 2 bé trượt cạnh nhau, bạn thú, xếp hạng.
import { Ski, SKI, SKI_DIFF, SKI_THINGS, SKI_LENGTHS, skiSpeed } from '../src/game/ski.js';

const DT = 1 / 30;
let failed = 0;
function check(name, cond, info = '') {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info !== '' ? '  ' + info : ''));
  if (!cond) failed++;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'A' }, { id: 'r2', name: 'B' }, { id: 'r3', name: 'C' }];
const make = (o = {}) => new Ski({ length: 'short', difficulty: 'easy', seed: 1, playerDefs: defs(1), rivalDefs: rivals, ...o });
const SEEDS = Array.from({ length: 40 }, (_, i) => 3 + i * 41);
const DIFFS = ['easy', 'normal', 'hard'];
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

// độ nghiêng (laneX) để nhân vật tới đúng vị trí x (đảo lại công thức của luật, chưa tính trợ lái)
function leanFor(ski, x) {
  const lx = clamp(x / (SKI.gain * (ski.half - 0.45)), -1, 1);
  return lx === 0 ? 0 : lx * (1 - SKI.dead) + Math.sign(lx) * SKI.dead;
}
// Bé "máy": bám theo đường trượt đẹp (lean = bám tới đâu: 1 là đúng hẳn, 0 là đứng thẳng), nhảy qua khúc gỗ / ụ tuyết
function pilot(ski, P, { lean = 1, look = 6, jump = true, tuck = false, boost = false, rampJump = false, noise = 0, t = 0 } = {}) {
  const want = ski.lineAt(P.d + look) * lean + (noise ? Math.sin(t * 2.3 + P.track) * noise : 0);
  let j = false;
  if (jump && P.y <= 0.01) {
    const o = ski.things.find((q) => q.d > P.d && q.d - P.d < P.speed * 0.3 + 0.8 && SKI_THINGS[q.type].h > 0 && Math.abs(q.x - P.x) < SKI_THINGS[q.type].r + 0.4);
    if (o) j = true;
  }
  if (rampJump && P.y <= 0.01) { const r = ski.ramps.find((q) => q.d > P.d && q.d - P.d < P.speed * 0.2); if (r) j = true; }
  return { laneX: leanFor(ski, want), run: 0, jump: j, crouch: tuck, boost: boost && P.meter >= 1 };
}
// Chạy một lượt tới khi mọi bé về đích (hoặc hết giờ). opt: tuỳ chọn cho bé máy (mảng = mỗi bé một kiểu) hoặc hàm (ski, P, t) → input
function play(ski, opt = {}, maxT = 400) {
  const ev = [];
  ski.start();
  let t = 0, maxGap = 0;
  const seen = { vmin: 99, vmax: 0, xmax: 0 };
  while (!ski.allPlayersFinished && t < maxT) {
    const inputs = ski.players.map((P, i) => {
      const o = Array.isArray(opt) ? opt[i] : opt;
      return typeof o === 'function' ? o(ski, P, t) : pilot(ski, P, { ...o, t });
    });
    for (const e of ski.update(DT, inputs)) ev.push({ ...e, time: t });
    t += DT;
    for (const P of ski.players) if (!P.finished && t > 4) { seen.vmin = Math.min(seen.vmin, P.speed); seen.vmax = Math.max(seen.vmax, P.speed); seen.xmax = Math.max(seen.xmax, Math.abs(P.x)); }
    if (ski.players.length === 2 && !ski.players.some((P) => P.finished)) maxGap = Math.max(maxGap, Math.abs(ski.players[0].d - ski.players[1].d));
  }
  return { ev, t, maxGap, seen, n: (k, p) => ev.filter((e) => e.t === k && (p == null || e.p === p)).length };
}

console.log('— Đường trượt —');
{
  check('ba độ dài: 700 / 1200 / 1800 m', SKI_LENGTHS.short === 700 && SKI_LENGTHS.medium === 1200 && SKI_LENGTHS.long === 1800);
  let ok = true, why = '';
  const counts = { easy: [], normal: [], hard: [] }, rampN = { short: [], medium: [], long: [] }, beatT = { easy: [], normal: [], hard: [] };
  let thingsN = { easy: 0, normal: 0, hard: 0 }, jumpN = { easy: 0, normal: 0, hard: 0 };
  for (const seed of SEEDS) for (const diff of DIFFS) for (const length of ['short', 'medium', 'long']) for (const n of [1, 2]) {
    const s = make({ seed, difficulty: diff, length, playerDefs: defs(n), rivalDefs: rivals.slice(0, n === 2 ? 2 : 3) });
    const bad = (m) => { if (ok) why = `${m} (seed ${seed}, ${diff}, ${length}, ${n} bé)`; ok = false; };
    if (n === 1 && length === 'short') counts[diff].push(s.gates.length);
    if (n === 1 && diff === 'normal') rampN[length].push(s.ramps.length);
    if (s.gates[0].d !== SKI.first) bad('cổng đầu sai chỗ');
    if (s.gates[s.gates.length - 1].d > s.length - SKI.last) bad('cổng cuối sát đích quá');
    s.gates.forEach((g, i) => {
      if (Math.abs(g.x) + g.w / 2 > s.half - 0.05) bad('cờ ra ngoài đường trượt');
      if (i > 0) {
        const gap = g.d - s.gates[i - 1].d, T = gap / s.paceAt(s.gates[i - 1].d);
        if (gap < 20) bad('hai cổng sát nhau quá: ' + f1(gap));
        const ramp = s.ramps.some((r) => r.d > s.gates[i - 1].d && r.d < g.d);
        if (!ramp && n === 1) beatT[diff].push(T);
        if (!ramp && (T < SKI_DIFF[diff].beat[0] - 0.01 || T > SKI_DIFF[diff].beat[1] + 0.01)) bad('nhịp cổng ngoài khoảng: ' + f2(T));
      }
      if (g.got.length !== n) bad('cổng thiếu ô ghi cho từng bé');
    });
    if (Math.abs(s.gates[0].x) > 0.6 || Math.abs(s.gates[1].x) > 1.1) bad('hai cổng đầu phải gần giữa đường');
    for (const r of s.ramps) {
      if (Math.abs(r.x) + r.w / 2 > s.half) bad('ụ nhảy ra ngoài đường trượt');
      if (Math.abs(s.lineAt(r.d) - r.x) > 0.01) bad('ụ nhảy không nằm trên đường trượt đẹp');
      if (r.ring.d < r.d + 4 || r.ring.d > r.d + 14) bad('chùm sao sau ụ nhảy sai chỗ');
      // từ mép ụ tới hết chỗ tiếp đất không có vật cản, không có cổng
      if (s.things.some((o) => o.d > r.d - 6 && o.d < r.d + 2.2 * r.v)) bad('vật cản trong vùng bay của ụ nhảy');
      if (s.gates.some((g) => g.d > r.d && g.d < r.d + 2.2 * r.v)) bad('cổng trong vùng bay của ụ nhảy');
    }
    for (const o of s.things) {
      const T = SKI_THINGS[o.type], lx = s.lineAt(o.d);
      if (Math.abs(o.x) > s.half - 0.85) bad('vật cản ra sát mép');
      if (o.d < s.gates[2].d) bad('vật cản trước cổng thứ ba');
      if (s.gates.some((g) => Math.abs(g.d - o.d) < 8)) bad('vật cản sát cổng');
      if (T.h === 0 && Math.abs(o.x - lx) < T.r + 1.2) bad(`${o.type} chắn đường trượt đẹp (cách ${f2(Math.abs(o.x - lx))} m)`);
      if (T.h > 0 && Math.abs(o.x - lx) > 0.5 && Math.abs(o.x) < s.half - 1.95) bad('khúc gỗ / ụ tuyết phải nằm trên đường trượt đẹp');
      if (n === 1 && length === 'medium') { thingsN[diff]++; if (T.h > 0) jumpN[diff]++; }
    }
    for (const st of s.trail) {
      if (Math.abs(st.x - s.lineAt(st.d)) > 0.01) bad('sao không nằm trên đường trượt đẹp');
      if (s.things.some((o) => SKI_THINGS[o.type].h === 0 && Math.abs(o.d - st.d) < 4 && Math.abs(o.x - st.x) < SKI_THINGS[o.type].r + 0.9)) bad('sao nằm sát vật cản');
    }
    if (s.racers.length !== (n === 2 ? 4 : 4)) bad('số người trượt sai: ' + s.racers.length);
  }
  check('cổng, ụ nhảy, vật cản, sao hợp lệ trên mọi đường (40 hạt giống × 3 độ khó × 3 độ dài × 1–2 bé)', ok, why);
  check('đường ngắn: mức Dễ ít cổng hơn mức Khó', avg(counts.easy) < avg(counts.normal) && avg(counts.normal) < avg(counts.hard), `${f1(avg(counts.easy))} / ${f1(avg(counts.normal))} / ${f1(avg(counts.hard))} cổng`);
  check('nhịp cổng: Dễ thong thả nhất, Khó dồn dập nhất', avg(beatT.easy) > avg(beatT.normal) && avg(beatT.normal) > avg(beatT.hard), `${f2(avg(beatT.easy))} / ${f2(avg(beatT.normal))} / ${f2(avg(beatT.hard))} giây một cổng`);
  check('đường nào cũng có ụ nhảy (ngắn ≥ 1, dài nhiều hơn)', Math.min(...rampN.short) >= 1 && avg(rampN.long) > avg(rampN.short) + 2, `ngắn ${f1(avg(rampN.short))}, vừa ${f1(avg(rampN.medium))}, dài ${f1(avg(rampN.long))}`);
  check('vật cản: Dễ ít nhất, Khó nhiều nhất; phần phải nhảy qua tăng theo độ khó', thingsN.easy < thingsN.normal && thingsN.normal < thingsN.hard && jumpN.easy / thingsN.easy < jumpN.hard / thingsN.hard,
    `${f1(thingsN.easy / 40)} / ${f1(thingsN.normal / 40)} / ${f1(thingsN.hard / 40)} vật mỗi đường vừa; phải nhảy ${Math.round(100 * jumpN.easy / thingsN.easy)}% / ${Math.round(100 * jumpN.normal / thingsN.normal)}% / ${Math.round(100 * jumpN.hard / thingsN.hard)}%`);
  const a = make({ seed: 99 }), b = make({ seed: 99 }), c = make({ seed: 100 });
  check('cùng hạt giống thì cùng đường trượt, khác hạt giống thì khác', JSON.stringify(a.gates) === JSON.stringify(b.gates) && JSON.stringify(a.things) === JSON.stringify(b.things) && JSON.stringify(a.gates) !== JSON.stringify(c.gates));
  const e1 = make({ difficulty: 'easy' }), h1 = make({ difficulty: 'hard' }), e2 = make({ difficulty: 'easy', playerDefs: defs(2) });
  check('cổng mức Dễ rộng hơn mức Khó; 2 bé thì đường hẹp hơn một chút', e1.gateW > h1.gateW + 0.8 && e2.half < e1.half && e2.gateW < e1.gateW, `cổng ${e1.gateW} / ${h1.gateW} m; đường rộng ${e1.half * 2} m (1 bé), ${e2.half * 2} m (2 bé)`);
}

console.log('— Địa hình —');
{
  let ok = true, why = '', drops = [], gmax = 0, gmin = 9, steepShare = [];
  for (const seed of SEEDS) for (const length of ['short', 'medium', 'long']) {
    const s = make({ seed, length });
    const bad = (m) => { if (ok) why = `${m} (seed ${seed}, ${length})`; ok = false; };
    if (s.heightAt(0) !== 0) bad('đầu đường không ở độ cao 0');
    if (s.hills.length > 12) bad('quá 12 đoạn (shader chỉ nhận 12)');
    let prev = 0, steep = 0;
    for (let d = 1; d <= s.length; d += 1) {
      const h = s.heightAt(d), g = s.gradeAt(d);
      if (h >= prev) bad('có chỗ đi lên tại ' + d);
      if (Math.abs((prev - h) - s.gradeAt(d - 0.5)) > 0.004) bad('độ dốc không khớp độ cao tại ' + d);
      gmax = Math.max(gmax, g); gmin = Math.min(gmin, g);
      if (g > 0.3) steep++;
      prev = h;
    }
    steepShare.push(steep / s.length);
    drops.push(-s.heightAt(s.length) / s.length);
    const t0 = s.terrainAt(10), tS = s.terrainAt(s.hills.find((q) => q.kind === 'steep').top);
    if (!(t0.slope < 0 && t0.grade < 0 && tS.slope < t0.slope && t0.h < 0)) bad('terrainAt sai dạng');
    if (s.hills.some((q) => q.d0 < 80 || q.d1 > s.length - 60)) bad('đoạn dốc đè lên vạch xuất phát / đích');
    for (let i = 1; i < s.hills.length; i++) if (s.hills[i].d0 < s.hills[i - 1].d1) bad('hai đoạn dốc chồng nhau');
  }
  check('luôn xuống dốc, độ dốc khớp độ cao, không quá 12 đoạn, đầu và cuối đường dốc đều', ok, why);
  check('độ dốc: chỗ thoải nhất vẫn trượt được, chỗ dốc nhất không quá gắt', gmin >= SKI.minGrade && gmin < 0.1 && gmax > 0.36 && gmax <= SKI.g[1] + 0.005, `từ ${f1(gmin * 100)}% tới ${f1(gmax * 100)}%`);
  check('xuống trung bình 20–26 m mỗi 100 m; khoảng 1/7 tới 1/3 quãng đường là dốc đứng', Math.min(...drops) > 0.2 && Math.max(...drops) < 0.26 && avg(steepShare) > 0.14 && avg(steepShare) < 0.34, `${f1(avg(drops) * 100)} m / 100 m; dốc đứng ${Math.round(avg(steepShare) * 100)}%`);
  check('tốc độ tự nhiên tăng theo độ dốc', skiSpeed(SKI.g[0]) === SKI.v[0] && skiSpeed(SKI.g[1]) === SKI.v[1] && skiSpeed(0.3) > skiSpeed(0.2) && skiSpeed(0.2) > skiSpeed(0.1));
}

console.log('— Trượt và lượn —');
{
  // bé bám đúng đường đẹp: qua gần hết cổng, không ngã, về đích
  for (const diff of DIFFS) {
    let got = 0, tot = 0, falls = 0, times = [], fin = 0, edge = 0;
    for (const seed of SEEDS.slice(0, 20)) {
      const s = make({ seed, difficulty: diff });
      const r = play(s, { lean: 1 });
      got += s.player.gates; tot += s.gateTotal; falls += s.player.bumps; times.push(s.player.finishTime); if (s.player.finished) fin++;
      edge += r.n('edge');
    }
    check(`${diff}: bám đúng đường thì qua ≥ 97% cổng, không ngã, không chạm tuyết dày, về đích`, got / tot >= 0.97 && falls === 0 && fin === 20 && edge === 0, `${got}/${tot} cổng, ngã ${falls}, ${f1(avg(times))} giây (đường ngắn)`);
  }
  // đứng thẳng không nghiêng: vẫn trượt hết đường, nhưng hụt phần lớn cổng
  for (const diff of ['easy', 'hard']) {
    let got = 0, tot = 0, fin = 0, tmax = 0;
    for (const seed of SEEDS.slice(0, 20)) {
      const s = make({ seed, difficulty: diff });
      play(s, () => ({ laneX: 0, run: 0 }));
      got += s.player.gates; tot += s.gateTotal; if (s.player.finished) fin++; tmax = Math.max(tmax, s.player.finishTime);
    }
    check(`${diff}: đứng thẳng không nghiêng vẫn về đích (không ai bị loại) nhưng hụt phần lớn cổng`, fin === 20 && got / tot < 0.4 && tmax < 110, `${got}/${tot} cổng, chậm nhất ${f1(tmax)} giây`);
  }
  // trợ lái mức Dễ: chỉ nghiêng nhẹ về phía cổng (1/3 mức cần) là qua; mức Khó thì không
  const part = (diff, lean) => { let got = 0, tot = 0; for (const seed of SEEDS.slice(0, 20)) { const s = make({ seed, difficulty: diff }); play(s, { lean, jump: true }); got += s.player.gates; tot += s.gateTotal; } return got / tot; };
  const pe = part('easy', 0.35), pn = part('normal', 0.35), ph = part('hard', 0.35);
  check('nghiêng nhẹ (1/3 mức cần): Dễ qua ≥ 90% cổng nhờ trợ lái, Thường ít hơn, Khó ít nhất', pe >= 0.9 && pn < pe && ph < pn && ph < 0.5, `${Math.round(pe * 100)}% / ${Math.round(pn * 100)}% / ${Math.round(ph * 100)}%`);
  // nghiêng ngược phía cổng: trợ lái không kéo (bé phải tự nghiêng đúng phía)
  { let got = 0, tot = 0; for (const seed of SEEDS.slice(0, 20)) { const s = make({ seed }); play(s, { lean: -0.5, jump: true }); got += s.player.gates; tot += s.gateTotal; }
    check('Dễ: nghiêng ngược phía cổng thì hụt (trợ lái không trượt hộ)', got / tot < 0.25, `${got}/${tot} cổng`); }
  // rung camera nhỏ khi bé đứng thẳng: nhân vật gần như không lắc
  { const s = make({ difficulty: 'hard' }); s.start(); let xmax = 0, t = 0;
    for (let i = 0; i < 300; i++) { s.update(DT, [{ laneX: Math.sin(t * 9) * 0.05, run: 0 }]); t += DT; xmax = Math.max(xmax, Math.abs(s.player.x)); }
    check('đứng thẳng, camera rung nhẹ (±0,05): nhân vật không lắc', xmax < 0.02, `lệch nhiều nhất ${f2(xmax)} m`); }
  // nghiêng hết cỡ: tới sát mép, vào tuyết dày thì chậm lại, không ra khỏi đường trượt
  { const s = make({ difficulty: 'hard' }); s.start(); let ev = [], t = 0;
    for (let i = 0; i < 240; i++) { ev.push(...s.update(DT, [{ laneX: 1, run: 0 }])); t += DT; }
    const v1 = s.player.speed, x1 = s.player.x;
    const s2 = make({ difficulty: 'hard' }); s2.start();
    for (let i = 0; i < 240; i++) s2.update(DT, [{ laneX: 0.3, run: 0 }]);
    check('nghiêng hết cỡ: tới sát mép nhưng không ra ngoài; tuyết dày làm chậm lại và có báo', x1 <= s.half && x1 > s.half - SKI.edge && v1 < s2.player.speed * 0.85 && ev.some((e) => e.t === 'edge'), `x ${f2(x1)} m, ${f1(v1)} so với ${f1(s2.player.speed)} m/giây`); }
  // lượn theo độ nghiêng: nghiêng nhiều thì lượn xa hơn, đổi bên trong khoảng 1 giây
  { const s = make({ difficulty: 'hard', seed: 5 }); s.start();
    for (let i = 0; i < 90; i++) s.update(DT, [{ laneX: 0.3, run: 0 }]);
    const xa = s.player.x;
    for (let i = 0; i < 90; i++) s.update(DT, [{ laneX: 0.6, run: 0 }]);
    const xb = s.player.x;
    let n = 0; while (s.player.x > -xa && n < 200) { s.update(DT, [{ laneX: -0.6, run: 0 }]); n++; }
    check('nghiêng nhiều lượn xa hơn; đổi từ phải sang trái mất khoảng 1 giây', xa > 0.8 && xb > xa * 1.7 && n * DT > 0.5 && n * DT < 1.6, `nghiêng 0,3 → ${f2(xa)} m; 0,6 → ${f2(xb)} m; đổi bên ${f2(n * DT)} giây`); }
}

console.log('— Tốc độ: ngồi thấp, chống gậy, lấy đà —');
{
  const run = (o, seed = 11, diff = 'normal') => { const s = make({ seed, difficulty: diff }); const r = play(s, o); return { s, r, t: s.player.finishTime }; };
  const a = run({ lean: 1 }), b = run({ lean: 1, tuck: true });
  check('ngồi thấp suốt đường về đích nhanh hơn rõ (8–16%)', b.t < a.t * 0.93 && b.t > a.t * 0.84, `${f1(a.t)} → ${f1(b.t)} giây`);
  const c = run({ lean: 1, boost: true });
  check('chống gậy (giơ 2 tay khi thanh sao đầy) về đích nhanh hơn; mỗi lần đẩy dùng hết thanh sao', c.t < a.t - 1 && c.r.n('boost') >= 2 && c.r.n('boost') <= 8, `${f1(a.t)} → ${f1(c.t)} giây, đẩy ${c.r.n('boost')} lần`);
  { const s = make({ difficulty: 'normal' }); s.start(); const ev = s.update(DT, [{ laneX: 0, boost: true }]);
    check('thanh sao chưa đầy mà giơ tay: báo "cần thêm sao", không tăng tốc', ev.some((e) => e.t === 'needstars') && s.player.boostT <= 0); }
  const e = run({ lean: 1 }, 11, 'easy'), h = run({ lean: 1 }, 11, 'hard');
  check('tốc độ theo độ khó: Dễ chậm nhất, Khó nhanh nhất', e.r.seen.vmax < a.r.seen.vmax && a.r.seen.vmax < h.r.seen.vmax, `nhanh nhất ${f1(e.r.seen.vmax)} / ${f1(a.r.seen.vmax)} / ${f1(h.r.seen.vmax)} m/giây; chậm nhất ${f1(e.r.seen.vmin)} m/giây`);
  check('tốc độ trong khoảng vừa sức bé (Dễ 8–17 m/giây khi không ngã)', e.r.seen.vmin > 7.5 && e.r.seen.vmax < 17.5);
  // lấy đà: chạy tại chỗ trước hiệu lệnh thì xuất phát nhanh hơn
  const lead = (runV) => { const s = make({ seed: 4 }); for (let i = 0; i < 60; i++) s.update(DT, [{ laneX: 0, run: runV }]); const d0 = s.player.d; s.start(); for (let i = 0; i < 90; i++) s.update(DT, [{ laneX: 0, run: runV }]); return { d0, d: s.player.d }; };
  const l0 = lead(0), l1 = lead(1);
  check('trước hiệu lệnh nhân vật đứng yên ở vạch; chạy tại chỗ lấy đà thì 3 giây đầu đi xa hơn 6–16 m', l0.d0 === 0 && l1.d0 === 0 && l1.d - l0.d > 6 && l1.d - l0.d < 16, `${f1(l0.d)} m → ${f1(l1.d)} m`);
  check('không lấy đà vẫn tự trượt (không cần chạy)', l0.d > 12);
}

console.log('— Nhảy, ụ nhảy, vật cản —');
{
  // đặt bé ngay trước một vật cản loại cho trước rồi xem chuyện gì xảy ra
  const meet = (type, { jump = false, diff = 'hard' } = {}) => {
    for (const seed of SEEDS) {
      const s = make({ seed, difficulty: diff, length: 'long' });
      const o = s.things.find((q) => q.type === type);
      if (!o) continue;
      s.start();
      s.things = [o]; // chỉ để lại đúng vật cản đang thử
      const P = s.player; P.d = o.d - 14; P.x = o.x; P.speed = 12; P.gi = s.gates.findIndex((g) => g.d > P.d); if (P.gi < 0) P.gi = s.gates.length;
      P.ti = 0; P.si = s.trail.length; P.ri = s.ramps.length;
      const ev = []; let minV = 99, t = 0, downT = 0, upAt = null;
      for (let i = 0; i < 150; i++) {
        const j = jump && P.y <= 0.01 && o.d - P.d > 0 && o.d - P.d < P.speed * 0.3 + 0.8;
        ev.push(...s.update(DT, [{ laneX: leanFor(s, o.x), run: 0, jump: j }]));
        t += DT;
        if (P.stumbleT > 0) downT += DT; else if (downT > 0 && upAt == null) upAt = t;
        if (P.d > o.d) minV = Math.min(minV, P.speed);
      }
      return { ev, P, minV, downT, o, has: (k) => ev.some((e) => e.t === k) };
    }
    return null;
  };
  const sm = meet('snowman'), tr = meet('tree');
  check('va người tuyết: ngã lăn khoảng 1 giây, chậm còn chưa tới một nửa rồi tự dậy trượt tiếp', sm && sm.has('fall') && Math.abs(sm.downT - SKI.fall) < 0.1 && sm.minV < 6.5 && sm.P.speed > 11 && sm.P.bumps === 1, sm ? `nằm ${f2(sm.downT)} giây, chậm nhất ${f1(sm.minV)} m/giây, sau đó ${f1(sm.P.speed)} m/giây` : 'không có người tuyết');
  check('va cây thông: cũng ngã rồi tự dậy', tr && tr.has('fall') && tr.P.speed > 9);
  const lg0 = meet('log'), lg1 = meet('log', { jump: true });
  check('khúc gỗ: không nhảy thì ngã; bật nhảy thì qua gọn và được 1 sao', lg0 && lg0.has('fall') && lg1 && !lg1.has('fall') && lg1.has('clear') && lg1.P.starCount >= 1);
  const mg0 = meet('mogul'), mg1 = meet('mogul', { jump: true });
  check('ụ tuyết: không nhảy thì bị nảy lên, chậm lại một chút nhưng không ngã; nhảy thì qua gọn', mg0 && mg0.has('mogul') && !mg0.has('fall') && mg0.P.bumps === 0 && mg1 && mg1.has('clear') && !mg1.has('mogul'));
  // vừa ngã dậy thì không ngã lại ngay
  { const s = make({ seed: 3, difficulty: 'hard' }); s.start(); const P = s.player; P.d = 200; P.speed = 12; P.gi = s.gates.length; P.si = s.trail.length; P.ri = s.ramps.length;
    s.things = [{ d: 212, x: 0, type: 'snowman', hit: [0] }, { d: 219, x: 0, type: 'snowman', hit: [0] }, { d: 300, x: 0, type: 'snowman', hit: [0] }]; P.ti = 0;
    const ev = []; for (let i = 0; i < 360; i++) ev.push(...s.update(DT, [{ laneX: 0, run: 0 }]));
    check('vừa ngã dậy thì chưa ngã lại ngay (vật cản thứ hai sát đó được bỏ qua), vật cản xa hơn vẫn tính', ev.filter((e) => e.t === 'fall').length === 2 && P.bumps === 2, `ngã ${P.bumps} lần / 3 người tuyết`); }
  // nhảy thường
  { const s = make({ difficulty: 'normal' }); s.start(); const P = s.player; for (let i = 0; i < 60; i++) s.update(DT, [{ laneX: 0, run: 0 }]);
    let ymax = 0, n = 0, ev = s.update(DT, [{ laneX: 0, jump: true }]); const d0 = P.d;
    while ((P.y > 0 || n < 2) && n < 90) { ev.push(...s.update(DT, [{ laneX: 0 }])); ymax = Math.max(ymax, P.y); n++; }
    check('bật nhảy: cao khoảng 1,4 m, bay khoảng 0,7 giây, có báo nhảy và tiếp đất', ev.some((e) => e.t === 'jump') && ev.some((e) => e.t === 'land' && !e.big) && ymax > 1.2 && ymax < 1.6 && n * DT > 0.55 && n * DT < 0.85, `cao ${f2(ymax)} m, ${f2(n * DT)} giây, bay ${f1(P.d - d0)} m`); }
  // ụ nhảy: lướt qua là bay; bật nhảy ở mép ụ thì bay cao và xa hơn, thêm sao; chùm sao trên không
  const ramp = (mode, diff = 'easy') => {
    const s = make({ seed: 21, difficulty: diff, length: 'medium' }); s.start();
    const r = s.ramps[1], P = s.player; P.d = r.d - 30; P.x = r.x; P.speed = s.paceAt(r.d); P.gi = s.gates.findIndex((g) => g.d > P.d); P.si = s.trail.length; P.ti = s.things.length; P.ri = 0;
    const stars0 = P.starCount; let ymax = 0, airT = 0, ev = [], dLand = 0;
    for (let i = 0; i < 200; i++) {
      const j = mode === 'jump' && r.d - P.d > 0 && r.d - P.d < P.speed * 0.2 && P.y <= 0.01;
      const x = mode === 'side' ? r.x + (r.x > 0 ? -3 : 3) : r.x;
      const e = s.update(DT, [{ laneX: leanFor(s, x), run: 0, jump: j }]); ev.push(...e);
      if (P.air) { airT += DT; ymax = Math.max(ymax, P.y); }
      if (e.some((q) => q.t === 'land' && q.big)) dLand = P.d - r.d;
    }
    return { ev, ymax, airT, dLand, stars: P.starCount - stars0 - P.gates, r, P, has: (k) => ev.some((e) => e.t === k) };
  };
  const r0 = ramp('glide'), r1 = ramp('jump'), r2 = ramp('side');
  check('ụ nhảy: chỉ cần lướt qua là bay (cao ≥ 2,5 m, hơn 1 giây), lấy chùm sao trên không', r0.has('ramp') && r0.ymax > 2.5 && r0.airT > 1 && r0.has('ring') && r0.stars >= SKI.ringStars, `cao ${f1(r0.ymax)} m, ${f2(r0.airT)} giây, xa ${f1(r0.dLand)} m, +${r0.stars} sao`);
  check('bật nhảy đúng lúc ở mép ụ: bay cao và xa hơn, thêm sao thưởng', r1.has('ramp') && r1.ev.find((e) => e.t === 'ramp').nice && r1.ymax > r0.ymax + 0.8 && r1.dLand > r0.dLand + 1.5 && r1.stars >= r0.stars + SKI.niceStars, `cao ${f1(r1.ymax)} m, xa ${f1(r1.dLand)} m, +${r1.stars} sao`);
  check('đi vòng bên cạnh ụ nhảy: không bay, không có chùm sao, không bị phạt', !r2.has('ramp') && !r2.has('ring') && !r2.has('fall') && r2.r.ring.got[0] === -1);
  check('tiếp đất sau ụ nhảy trước khi tới cổng kế tiếp (kể cả cú nhảy đẹp ở mức Khó)', (() => { const q = ramp('jump', 'hard'); const next = q.P && q.r && q.dLand; const s = make({ seed: 21, difficulty: 'hard', length: 'medium' }); const g = s.gates.find((x) => x.d > s.ramps[1].d); return next > 0 && q.dLand < g.d - s.ramps[1].d; })());
  // bé "máy" nhảy qua mọi khúc gỗ, ụ tuyết: không ngã lần nào trên đường dài mức Khó
  { let falls = 0, clears = 0, jumps = 0; for (const seed of SEEDS.slice(0, 12)) { const s = make({ seed, difficulty: 'hard', length: 'long' }); const r = play(s, { lean: 1, jump: true }); falls += s.player.bumps; clears += r.n('clear'); jumps += s.things.filter((o) => SKI_THINGS[o.type].h > 0).length; }
    check('Khó, đường dài: bám đường và nhảy đúng lúc thì qua hết khúc gỗ / ụ tuyết, không ngã', falls === 0 && clears >= jumps * 0.97, `${clears}/${jumps} lần nhảy qua, ngã ${falls}`); }
  { let falls = 0, fin = 0; for (const seed of SEEDS.slice(0, 12)) { const s = make({ seed, difficulty: 'hard', length: 'long' }); play(s, { lean: 1, jump: false }); falls += s.player.bumps; if (s.player.finished) fin++; }
    check('Khó, đường dài: không bao giờ nhảy thì ngã nhiều lần nhưng vẫn về đích', falls >= 12 && fin === 12, `ngã ${falls} lần trong 12 lượt`); }
}

console.log('— Sao, thanh tăng tốc, cổng —');
{
  const s = make({ seed: 8, difficulty: 'normal', length: 'medium' });
  const r = play(s, { lean: 1 });
  const P = s.player;
  check('mỗi cổng qua được 1 sao; hụt cổng không bị trừ gì', r.n('gate') === P.gates && r.n('miss') === P.missed && P.gates + P.missed === s.gateTotal && P.starCount >= P.gates);
  check('vệt sao dẫn đường: bám đường thì nhặt được ≥ 90%', r.n('sstar') >= s.trail.length * 0.9, `${r.n('sstar')}/${s.trail.length} sao`);
  check('thanh tăng tốc đầy nhờ cổng và sao (có báo đầy)', r.n('meterfull') >= 1 && P.meter === 1);
  check('chuỗi cổng liên tiếp được đếm', P.bestCombo >= 5 && P.bestCombo <= s.gateTotal, `dài nhất ${P.bestCombo}`);
  const s2 = make({ seed: 8, difficulty: 'normal', length: 'medium' });
  play(s2, () => ({ laneX: 0, run: 0 }));
  check('đứng thẳng: ít sao hơn hẳn, chuỗi cổng ngắn', s2.player.starCount < P.starCount * 0.5 && s2.player.bestCombo < P.bestCombo, `${s2.player.starCount} so với ${P.starCount} sao`);
  check('có báo đoạn dốc đứng, mỗi đoạn một lần', r.n('steep') === s.hills.filter((q) => q.kind === 'steep').length, `${r.n('steep')} lần`);
  check('về đích: có báo, ghi thời gian, sau đó trượt chậm dần rồi dừng hẳn trong bãi dừng', (() => {
    for (let i = 0; i < 400; i++) s.update(DT, [{ laneX: 0 }]);
    return r.n('finish') === 1 && P.finishTime > 30 && P.speed === 0 && P.d > s.length + 6 && P.d <= s.length + SKI.runout + 0.5;
  })(), `dừng ở ${f1(P.d - s.length)} m sau vạch đích`);
}

console.log('— Hai bé —');
{
  let ok = true, why = '', gaps = [], gapsIdle = [];
  for (const seed of SEEDS.slice(0, 16)) for (const diff of ['easy', 'hard']) {
    const s = make({ seed, difficulty: diff, playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) });
    const r = play(s, [{ lean: 1 }, { lean: 1, tuck: true }]);
    gaps.push(r.maxGap);
    const bad = (m) => { if (ok) why = `${m} (seed ${seed}, ${diff})`; ok = false; };
    if (!s.players.every((P) => P.finished)) bad('có bé không về đích');
    if (s.players[0].gates < s.gateTotal * 0.9 || s.players[1].gates < s.gateTotal * 0.85) bad(`hụt nhiều cổng: ${s.players[0].gates}, ${s.players[1].gates} / ${s.gateTotal}`);
    if (s.racers.filter((R) => !R.isPlayer).map((R) => R.track).sort().join() !== '0,1') bad('mỗi đường phải có một bạn thú');
    if (r.seen.xmax > s.half) bad('ra khỏi đường trượt');
    // một bé đứng im (hoặc ra khỏi khung hình): bé kia vẫn trượt, hai bé không cách nhau quá xa
    const s2 = make({ seed, difficulty: diff, playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) });
    const r2 = play(s2, [{ lean: 1, tuck: true, boost: true }, () => ({ laneX: 0, run: 0 })]);
    gapsIdle.push(r2.maxGap);
    if (!s2.players.every((P) => P.finished)) bad('bé đứng im không về đích');
  }
  check('2 bé: cả hai về đích, cùng một đường (cổng, vật cản giống nhau), mỗi đường một bạn thú', ok, why);
  check('2 bé trượt giỏi ngang nhau: không cách nhau quá 25 m', Math.max(...gaps) < 25, `xa nhất ${f1(Math.max(...gaps))} m`);
  check('một bé trượt hết sức (ngồi thấp, chống gậy suốt), một bé đứng im và ngã ở mọi khúc gỗ: vẫn không cách nhau quá 45 m', Math.max(...gapsIdle) < 45, `xa nhất ${f1(Math.max(...gapsIdle))} m, trung bình ${f1(avg(gapsIdle))} m`);
  const s = make({ seed: 2, playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) });
  play(s, [{ lean: 1, tuck: true }, { lean: 1 }]);
  const res = s.results();
  check('xếp hạng 2 bé + 2 bạn thú: đủ 4 hạng, thời gian tăng dần', res.length === 4 && res.every((x, i) => x.place === i + 1 && (i === 0 || x.t >= res[i - 1].t)) && s.rank(s.players[0]) >= 1);
}

console.log('— Hai bé: một bé ra khỏi khung hình —');
{
  const mk = () => make({ seed: 5, difficulty: 'normal', length: 'medium', playerDefs: defs(2), rivalDefs: rivals.slice(0, 2) });
  // bé phải rời khung hình từ giây 10 tới giây 25 rồi vào lại
  const s = mk(); s.start();
  const ev = []; let t = 0, restAt = null, backAt = null, gapMax = 0, starsAtRest = 0, starsWhile = 0, bumpsWhile = 0, yMax = 0, ahead = false;
  while (!s.allPlayersFinished && t < 300) {
    const away = t > 10 && t < 25;
    const e = s.update(DT, [pilot(s, s.players[0], { lean: 1 }), away ? { laneX: 0, run: 0, away: true } : pilot(s, s.players[1], { lean: 1 })]);
    for (const q of e) ev.push({ ...q, time: t });
    const P = s.players[1], O = s.players[0];
    if (e.some((q) => q.t === 'rest')) { restAt = t; starsAtRest = P.starCount; bumpsWhile = -P.bumps; }
    if (e.some((q) => q.t === 'unrest')) { backAt = t; bumpsWhile += P.bumps; }
    if (P.resting) { gapMax = Math.max(gapMax, O.d - P.d); yMax = Math.max(yMax, P.y); starsWhile = Math.max(starsWhile, P.starCount - starsAtRest); if (t > restAt + 4 && P.d > O.d + 0.5) ahead = true; }
    t += DT;
  }
  const P = s.players[1];
  check('bé ra khỏi khung hình khoảng 1 giây (bạn còn trượt): mây chở bé theo, có báo', restAt != null && restAt > 10.9 && restAt < 11.3 && ev.some((q) => q.t === 'rest' && q.away && q.p === 1), restAt != null ? `sau ${f2(restAt - 10)} giây` : '');
  check('trong lúc mây chở: bay cao khoảng 0,9 m, đi ngay sau bạn (không vượt, không tụt quá 15 m), không ngã, không nhặt sao', yMax > 0.8 && yMax < 1 && !ahead && gapMax < 15 && starsWhile === 0 && bumpsWhile === 0, `cao ${f2(yMax)} m, tụt xa nhất ${f1(gapMax)} m, sao +${starsWhile}, ngã +${bumpsWhile}${ahead ? ', có lúc vượt bạn' : ''}`);
  check('bé vào lại khung hình: chưa tới nửa giây là trượt tiếp, có báo, phần nghỉ được ghi lại', backAt != null && backAt - 25 < 0.5 && Math.abs(P.restSum - (backAt - restAt)) < 0.2 && !P.resting, backAt != null ? `sau ${f2(backAt - 25)} giây; nghỉ ${f1(P.restSum)} giây` : '');
  check('cổng đi qua trong lúc nghỉ: không được sao, cũng không bị tính là hụt', s.gates.filter((g) => g.got[1] === -2).length >= 3 && P.gates + P.missed + s.gates.filter((g) => g.got[1] === -2).length === s.gateTotal, `${s.gates.filter((g) => g.got[1] === -2).length} cổng bỏ qua, ${P.gates} cổng lấy sao`);
  check('sau đó cả hai bé đều về đích', s.players.every((Q) => Q.finished));
  // cả hai cùng ra khỏi khung hình: không ai lên mây (game sẽ tạm dừng)
  { const z = mk(); z.start(); let any = false; for (let i = 0; i < 150; i++) { z.update(DT, [{ laneX: 0, away: true }, { laneX: 0, away: true }]); if (z.players.some((Q) => Q.resting)) any = true; }
    check('cả hai bé cùng ra khỏi khung hình: không ai lên mây (để game tạm dừng)', !any); }
  // bé nghỉ tới cuối: bạn về đích rồi thì mây đưa bé về đích sau bạn
  { const z = mk(); z.start(); let tt = 0; while (!z.allPlayersFinished && tt < 300) { z.update(DT, [pilot(z, z.players[0], { lean: 1 }), { laneX: 0, away: tt > 8 }]); tt += DT; }
    check('bé nghỉ tới hết đường: mây đưa bé về đích sau bạn, không ai bị bỏ lại', z.allPlayersFinished && z.players[1].finishTime > z.players[0].finishTime && z.players[1].finishTime - z.players[0].finishTime < 8, `về sau bạn ${f1(z.players[1].finishTime - z.players[0].finishTime)} giây`); }
  // 1 bé: không có mây (ra khỏi khung hình thì game tạm dừng)
  { const z = make({ seed: 5 }); z.start(); let any = false; for (let i = 0; i < 150; i++) { z.update(DT, [{ laneX: 0, away: true }]); if (z.player.resting) any = true; }
    check('1 bé: không có mây nghỉ', !any); }
}

console.log('— Bạn thú và xếp hạng —');
{
  const place = (diff, o, n = 24) => { const ps = []; let fin = 0; for (const seed of SEEDS.slice(0, n)) { const s = make({ seed, difficulty: diff }); play(s, o); ps.push(s.results().find((x) => x.R === s.player).place); if (s.racers.every((R) => R.finished || R.d > s.length - 250)) fin++; } return { avg: avg(ps), first: ps.filter((p) => p === 1).length / n, last: ps.filter((p) => p === 4).length / n, fin }; };
  const good = place('easy', { lean: 1, tuck: true, boost: true }), okk = place('easy', { lean: 1 }), idle = place('easy', () => ({ laneX: 0, run: 0 }));
  check('Dễ: bé trượt giỏi (bám đường, ngồi thấp, chống gậy) thường về nhất', good.first >= 0.7, `về nhất ${Math.round(good.first * 100)}%, hạng trung bình ${f2(good.avg)}`);
  check('Dễ: bé chỉ bám đường (không ngồi thấp) vẫn thường vào ba hạng đầu', okk.avg <= 2.6 && okk.last <= 0.2, `hạng trung bình ${f2(okk.avg)}, về chót ${Math.round(okk.last * 100)}%`);
  check('Dễ: bé đứng thẳng không làm gì thì thường về sau các bạn', idle.avg > okk.avg && idle.avg >= 2.5, `hạng trung bình ${f2(idle.avg)}`);
  const hardGood = place('hard', { lean: 1, tuck: true, boost: true }), hardOk = place('hard', { lean: 1 });
  check('Khó: bạn thú nhanh hơn — chỉ bám đường thì khó về nhất, trượt giỏi mới có cửa', hardOk.first < okk.first + 0.01 && hardGood.avg < hardOk.avg, `bám đường: nhất ${Math.round(hardOk.first * 100)}%, hạng ${f2(hardOk.avg)}; trượt giỏi: nhất ${Math.round(hardGood.first * 100)}%, hạng ${f2(hardGood.avg)}`);
  check('bạn thú luôn bám sát cuộc đua (lúc bé về đích không ai còn cách đích quá 250 m)', good.fin === 24 && idle.fin === 24);
  // bạn thú cũng lượn qua cổng, thỉnh thoảng ngã, không ra khỏi đường trượt, không kẹt
  { let ok = true, bumps = 0, maxX = 0; for (const seed of SEEDS.slice(0, 16)) { const s = make({ seed, difficulty: 'normal', length: 'medium' }); s.start(); let t = 0;
      while (t < 240 && !s.racers.every((R) => R.finished)) { s.update(DT, [pilot(s, s.player, { lean: 1 })]); t += DT; for (const R of s.racers) if (R.ai) maxX = Math.max(maxX, Math.abs(R.x)); }
      if (!s.racers.every((R) => R.finished)) ok = false; bumps += s.racers.filter((R) => R.ai).reduce((a, R) => a + R.bumps, 0); }
    check('bạn thú: ai cũng về đích, ở trong đường trượt, thỉnh thoảng cũng ngã', ok && maxX <= SKI.half && bumps > 0, `ngã ${bumps} lần trong 16 lượt, lệch xa nhất ${f2(maxX)} m`); }
  const s = make({ seed: 6 });
  check('trước khi xuất phát: bé đứng ở vạch, bạn thú đứng quanh đó', s.player.d === 0 && s.racers.every((R) => R.d >= 0 && R.d < 4 && Math.abs(R.x) < s.half) && s.rank() >= 1);
  check('cùng dạng với luật đua (để dùng chung bảng điểm, tạm dừng, bục nhận giải)', s.ski === true && s.tracks === 1 && s.player === s.players[0] && s.chase == null && s.kingR == null && Array.isArray(s.hills) && typeof s.terrainAt === 'function' && typeof s.heightAt === 'function'
    && s.obstacles.length === 0 && s.stars.length === 0 && s.player.resting === false && s.player.fx.shield === 0 && s.progress === 0 && s.results().length === 4 && s.allPlayersFinished === false && s.practice === true);
}

console.log(failed ? `\n✗ ${failed} kiểm tra không đạt` : '\n✓ Tất cả kiểm tra luật trượt tuyết đều đạt');
process.exit(failed ? 1 : 0);
