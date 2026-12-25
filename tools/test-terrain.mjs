// Kiểm tra địa hình đồi thật (bản 2.5): số đồi theo chiều dài đường, phần quãng đường là dốc, kiểu đồi, độ cao, độ dốc,
// đầu và cuối đường phẳng, tốc độ lên / xuống dốc, lời nhắc, vật cản trên dốc, các vùng hành trình dốc dần.
import { Race, HILL, hillCount, LENGTHS, FULL } from '../src/game/race.js';
import { STAGES, ZONES } from '../src/game/journey.js';

const DT = 1 / 30;
let failed = 0;
function check(name, cond, info = '') {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info !== '' ? '  ' + info : ''));
  if (!cond) failed++;
}
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'A' }, { id: 'r2', name: 'B' }];
const make = (o = {}) => new Race({ length: 'short', difficulty: 'easy', seed: 1, playerDefs: defs(1), rivalDefs: rivals, ...o });
const SEEDS = Array.from({ length: 80 }, (_, i) => 1 + i * 37);
// phần quãng đường nằm trên đồi (gộp các đoạn chồng nhau của đồi đôi)
function cover(r) {
  let c = 0, last = -1;
  for (const q of r.hills) { const a = Math.max(q.d0, last); if (q.d1 > a) c += q.d1 - a; last = Math.max(last, q.d1); }
  return c / r.length;
}
// các "cụm đồi" (đồi đôi là một cụm 2 đỉnh)
const feats = (r) => r.hills.filter((q) => q.part === 0).map((q) => q.kind);
// bé tự lái tránh vật cản (như các bài thử khác)
function pilot(race, P, run = 1, slide = false) {
  let lane = P.lane, jump = false, crouch = slide;
  const o = race.obstacles.find((x) => x.d > P.d - 0.5 && x.d < P.d + 14 && (x.lane === FULL || x.lane === P.lane));
  if (o) {
    const dist = o.d - P.d;
    if (o.type === 'log' && dist < 1.2 + P.speed * race.airT * 0.5 && P.y <= 0.01) jump = true;
    if (o.type === 'bar' && dist < 2.4 + P.speed * 0.12) crouch = true;
    if (o.type === 'box') {
      const blocked = new Set(race.obstacles.filter((x) => Math.abs(x.d - o.d) < 3 && x.type === 'box').map((x) => x.lane));
      const free = [-1, 0, 1].filter((l) => !blocked.has(l));
      if (free.length) lane = free.sort((a, b) => Math.abs(a - P.lane) - Math.abs(b - P.lane))[0];
    }
  }
  return { lane, run, jump, crouch, boost: false };
}
function runAll(race, { run = 1, secs = 400 } = {}) {
  race.start();
  const ev = [];
  let t = 0;
  for (; t < secs && !race.allPlayersFinished; t += DT) for (const e of race.update(DT, race.players.map((P) => pilot(race, P, run)))) ev.push(e);
  return { ev, t };
}

console.log('== Số đỉnh đồi theo chiều dài đường ==');
{
  const want = { short: 3, medium: 7, long: 10 };
  for (const [len, n] of Object.entries(want)) {
    const got = SEEDS.map((seed) => make({ length: len, seed }).hills.length);
    check(`Đường ${len} (${LENGTHS[len]} m): luôn đúng ${n} đỉnh đồi (bản 2.4: ${{ short: 1, medium: 3, long: '4–5' }[len]})`, got.every((x) => x === n), [...new Set(got)].join(','));
  }
  const st = STAGES.map((s, i) => make({ length: s.len, seed: 4100 + i * 97, hills: ZONES[s.zone].hill }).hills.length);
  check('9 chặng hành trình: mỗi chặng 2–5 đỉnh đồi, chặng dài hơn không ít đồi hơn', st.every((x, i) => x >= 2 && x <= 5 && (i === 0 || x >= st[i - 1])) && st[0] === 2 && st[8] === 5, st.join(', '));
  check('Không bao giờ quá số ô đồi của shader', [300, 650, 1950, 2600, 4000].every((L) => hillCount(L) <= HILL.max && make({ length: L }).hills.length <= HILL.max), [300, 650, 1950, 2600, 4000].map((L) => make({ length: L }).hills.length).join(', '));
}

console.log('\n== Phần quãng đường là dốc ==');
{
  for (const len of ['short', 'medium', 'long', 450, 700, 950]) {
    const cs = SEEDS.map((seed) => cover(make({ length: len, seed })));
    check(`Đường ${len}: dốc chiếm 40–45% quãng đường (bản 2.4: 16–24%)`, Math.min(...cs) >= 0.395 && Math.max(...cs) <= 0.455, `${(Math.min(...cs) * 100).toFixed(1)}–${(Math.max(...cs) * 100).toFixed(1)}%`);
  }
  let bad = 0;
  for (const len of ['short', 'medium', 'long', 450, 950]) for (const seed of SEEDS) {
    const r = make({ length: len, seed });
    for (let d = 0; d <= HILL.first; d += 2) if (r.heightAt(d) !== 0 || r.gradeAt(d) !== 0) bad++;
    for (let d = r.length - HILL.last; d <= r.length + 30; d += 2) if (r.heightAt(d) !== 0 || r.gradeAt(d) !== 0) bad++;
  }
  check(`Đầu đường (${HILL.first} m) và cuối đường (${HILL.last} m) luôn phẳng`, bad === 0, bad ? bad + ' điểm không phẳng' : '');
}

console.log('\n== Kiểu đồi và hình dáng ==');
{
  const seen = {}, hs = { low: [], high: [], wave: [], slide: [] };
  let adjacent = 0, noBig = 0, neg = 0, jump = 0, steep = 0, deriv = 0, order = 0, gapBad = 0;
  for (const len of ['short', 'medium', 'long']) for (const seed of SEEDS) {
    const r = make({ length: len, seed });
    const f = feats(r);
    f.forEach((k, i) => { seen[k] = (seen[k] || 0) + 1; if (i && f[i - 1] === k) adjacent++; });
    if (!f.includes('high') && !f.includes('slide')) noBig++;
    for (const q of r.hills) hs[q.kind].push(q.h);
    r.hills.forEach((q, i) => { if (i && q.d0 < r.hills[i - 1].d0) order++; });
    // các cụm đồi cách nhau ít nhất HILL.gap mét
    const starts = r.hills.filter((q) => q.part === 0);
    starts.forEach((q, i) => { if (i) { const prevEnd = Math.max(...r.hills.filter((x) => x.d0 < q.d0).map((x) => x.d1)); if (q.d0 - prevEnd < HILL.gap - 0.01) gapBad++; } });
    let prev = 0;
    for (let d = 0; d <= r.length; d += 0.5) {
      const h = r.heightAt(d), g = r.gradeAt(d);
      if (h < -1e-9) neg++;
      if (Math.abs(h - prev) > 0.5 * 0.45) jump++;
      if (Math.abs(g) > 0.42) steep++;
      if (Math.abs((r.heightAt(d + 0.05) - r.heightAt(d - 0.05)) / 0.1 - g) > 0.01) deriv++;
      prev = h;
    }
  }
  check('Gặp đủ 4 kiểu: gò thấp, đồi cao, đồi đôi, dốc trượt dài', ['low', 'high', 'wave', 'slide'].every((k) => seen[k] > 10), JSON.stringify(seen));
  check('Không có hai cụm đồi cùng kiểu liền nhau', adjacent === 0, String(adjacent));
  check('Đường nào cũng có ít nhất một đồi cao hoặc dốc trượt dài', noBig === 0, String(noBig));
  const rng = (a) => `${Math.min(...a).toFixed(1)}–${Math.max(...a).toFixed(1)} m`;
  check('Gò thấp cao khoảng 3 m (2–4,5 m)', Math.min(...hs.low) >= 2 && Math.max(...hs.low) <= 4.5, rng(hs.low));
  check('Đồi cao cao khoảng 8–10 m (6,4–12 m sau khi co giãn cho vừa đường)', Math.min(...hs.high) >= 6.4 && Math.max(...hs.high) <= 12, rng(hs.high));
  const mid = hs.high.filter((h) => h >= 7.2 && h <= 11.2).length / hs.high.length;
  check('Hầu hết đồi cao nằm trong khoảng 7–11 m', mid > 0.9, `${(mid * 100).toFixed(0)}%`);
  check('Đồi đôi: mỗi đỉnh 3,4–7 m; dốc trượt dài: 6,5–13 m', Math.min(...hs.wave) >= 3.4 && Math.max(...hs.wave) <= 7 && Math.min(...hs.slide) >= 6.5 && Math.max(...hs.slide) <= 13, `${rng(hs.wave)}; ${rng(hs.slide)}`);
  check('Mặt đường không âm, liền mạch, độ dốc không quá 42%', neg === 0 && jump === 0 && steep === 0, `âm ${neg}, gãy ${jump}, quá dốc ${steep}`);
  check('gradeAt đúng là độ dốc của heightAt; danh sách đồi xếp theo thứ tự; các cụm cách nhau ≥ ' + HILL.gap + ' m', deriv === 0 && order === 0 && gapBad === 0, `${deriv}, ${order}, ${gapBad}`);
  // đồi đôi: yên ngựa giữa hai đỉnh cao hơn mặt đất nhưng thấp hơn cả hai đỉnh
  let saddleOk = 0, saddleN = 0;
  for (const seed of SEEDS) {
    const r = make({ length: 'medium', seed });
    r.hills.forEach((q, i) => {
      if (q.kind !== 'wave' || q.part !== 1) return;
      const a = r.hills[i - 1];
      let lo = 99;
      for (let d = a.top; d <= q.top; d += 0.5) lo = Math.min(lo, r.heightAt(d));
      saddleN++;
      if (lo > 0.4 && lo < Math.min(r.heightAt(a.top), r.heightAt(q.top)) - 1) saddleOk++;
    });
  }
  check('Đồi đôi: giữa hai đỉnh là yên ngựa (thấp hơn hai đỉnh, cao hơn mặt đất)', saddleN > 10 && saddleOk === saddleN, `${saddleOk}/${saddleN}`);
  const flat = make({ hills: 0 });
  check('hills: 0 thì đường phẳng (để so sánh)', flat.hills.length === 0 && flat.heightAt(300) === 0 && flat.terrainAt(300).slope === 0);
}

console.log('\n== Tốc độ trên dốc ==');
{
  // chạy đều hết sức, không vật cản: đo tốc độ ổn định ở chỗ phẳng, giữa đoạn lên, giữa đoạn xuống (đứng và ngồi trượt)
  const r = make({ length: 'medium', seed: 5 });
  r.obstacles.length = 0; r.stars.length = 0; r.pads.length = 0; r.items.length = 0; r.muds.length = 0; r.bounces.length = 0;
  r.start();
  const P = r.player, sp = { flat: [], up: [], down: [] };
  for (let t = 0; t < 200 && !P.finished; t += DT) {
    r.update(DT, [{ lane: 0, run: 1, jump: false, crouch: false, boost: false }]);
    const s = r.terrainAt(P.d).slope;
    if (t > 4) (s > 0.9 ? sp.up : s < -0.9 ? sp.down : Math.abs(s) < 0.02 ? sp.flat : []).push(P.speed);
  }
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const vf = sp.flat.slice().sort((x, y) => x - y)[sp.flat.length >> 1], vu = Math.min(...sp.up), vd = Math.max(...sp.down); // chỗ phẳng: lấy tốc độ hay gặp nhất (trung vị)
  check('Lên dốc chậm lại, xuống dốc nhanh hơn chỗ phẳng', vu < vf * 0.9 && vd > vf * 1.05, `phẳng ${vf.toFixed(1)}, lên dốc chậm nhất ${vu.toFixed(1)}, xuống dốc nhanh nhất ${vd.toFixed(1)} m/giây`);
  const r2 = make({ length: 'medium', seed: 5 });
  r2.obstacles.length = 0; r2.stars.length = 0; r2.pads.length = 0; r2.items.length = 0; r2.muds.length = 0; r2.bounces.length = 0;
  r2.start();
  const Q = r2.player; let vs = 0;
  for (let t = 0; t < 200 && !Q.finished; t += DT) {
    const s = r2.terrainAt(Q.d).slope;
    r2.update(DT, [{ lane: 0, run: 1, jump: false, crouch: s < -0.3, boost: false }]);
    if (s < -0.9) vs = Math.max(vs, Q.speed);
  }
  check('Ngồi xuống khi xuống dốc thì trượt nhanh hơn nữa', vs > vd * 1.05, `đứng ${vd.toFixed(1)}, ngồi trượt ${vs.toFixed(1)} m/giây`);
  check('slope trong luật tốc độ luôn nằm trong −1..1', (() => { for (let d = 0; d < r.length; d += 1) { const s = r.terrainAt(d).slope; if (s < -1 || s > 1) return false; } return true; })());
  // thời gian chạy cả đường: có đồi và không đồi gần như nhau (lên chậm bù xuống nhanh)
  const ts = [1, 9, 17].map((seed) => [runAll(make({ seed, rivalDefs: [] })).t, runAll(make({ seed, rivalDefs: [], hills: 0 })).t]);
  const ratio = avg(ts.map(([a, b]) => a / b));
  check('Chạy hết đường có đồi không lâu hơn đường phẳng quá 8%', ratio < 1.08 && ratio > 0.9, `${ts.map(([a, b]) => `${a.toFixed(0)} / ${b.toFixed(0)} giây`).join('; ')} → ${(ratio * 100).toFixed(0)}%`);
}

console.log('\n== Lời nhắc và vật cản trên dốc ==');
{
  const r = make({ length: 'medium', seed: 21, rivalDefs: [] });
  const { ev } = runAll(r);
  const ups = ev.filter((e) => e.t === 'terrain' && e.kind === 'up'), downs = ev.filter((e) => e.t === 'terrain' && e.kind === 'down');
  check('Mỗi đỉnh đồi báo đúng một lần lên dốc và một lần xuống dốc', ups.length === r.hills.length && downs.length === r.hills.length, `${ups.length} lên, ${downs.length} xuống, ${r.hills.length} đỉnh`);
  check('Lời báo có kèm kiểu đồi và độ cao', ups.every((e) => HILL.kinds[e.hill] && e.h > 1 && e.len > 10));
  check('Vẫn báo khúc cua', ev.some((e) => e.t === 'terrain' && (e.kind === 'left' || e.kind === 'right')) && r.curves.length >= 3, `${r.curves.length} khúc cua`);
  let introBad = 0, steepBad = 0, steepN = 0, mudless = 0;
  for (const seed of SEEDS) {
    const q = make({ length: 'medium', seed, mud: true });
    const firstFull = q.obstacles.filter((o) => o.lane === FULL).slice(0, 2).map((o) => o.type).join(',');
    if (firstFull !== 'log,bar') introBad++;
    if (!q.muds.length) mudless++;
    q.obstacles.forEach((o, i) => { if (i > 6 && q.terrainAt(o.d).slope < -0.6) { steepN++; if (o.type !== 'bar') steepBad++; } });
  }
  check('Mấy vật cản làm quen đầu đường giữ nguyên dù rơi vào đoạn dốc (khúc gỗ rồi cổng chắn; màn khủng long luôn có vũng bùn)', introBad === 0 && mudless === 0, `${introBad}, ${mudless}`);
  check('Đoạn xuống dốc rõ chỉ có cổng chắn (ngồi xuống là vừa chui vừa trượt)', steepN > 50 && steepBad === 0, `${steepN} vật cản, ${steepBad} không phải cổng`);
}

console.log('\n== Hành trình: càng về sau đồi càng cao ==');
{
  const zone = [0, 1, 2].map((z) => {
    const hs = [];
    STAGES.forEach((s, i) => { if (s.zone === z) for (const seed of SEEDS.slice(0, 30)) hs.push(Math.max(...make({ length: s.len, seed: seed + i, hills: ZONES[z].hill }).hills.map((q) => q.h))); });
    return hs.reduce((a, b) => a + b, 0) / hs.length;
  });
  check('Đỉnh cao nhất trung bình: Rừng Dương Xỉ < Hồ Cổ Dài < Núi Lửa', zone[0] < zone[1] - 0.5 && zone[1] < zone[2] - 0.5, zone.map((x) => x.toFixed(1) + ' m').join(' < '));
  const st = STAGES.map((s, i) => make({ length: s.len, seed: 4100 + i * 97, hills: ZONES[s.zone].hill }));
  check('9 chặng (đúng đường đua trong game): đều có đồi, dốc 40–45%', st.every((r) => r.hills.length >= 2 && cover(r) >= 0.395 && cover(r) <= 0.455), st.map((r) => `${r.hills.length}đỉnh/${Math.max(...r.hills.map((q) => q.h)).toFixed(0)}m`).join(' '));
  const zr = new Race({ length: 'short', difficulty: 'easy', seed: 3, playerDefs: defs(1), rivalDefs: [], chase: true });
  const { ev } = runAll(zr);
  check('Trốn Zombie trên đường đồi: bé chạy đều vẫn về đích, không bị bắt', zr.player.finished && !ev.some((e) => e.t === 'caught'), `bị bắt ${ev.filter((e) => e.t === 'caught').length} lần`);
}

console.log(failed ? `\nCÓ ${failed} MỤC CHƯA ĐẠT` : '\nĐỊA HÌNH ĐỒI: TẤT CẢ ĐẠT');
process.exit(failed ? 1 : 0);
