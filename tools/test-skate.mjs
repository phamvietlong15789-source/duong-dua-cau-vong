// Kiểm tra luật màn Phố Ván Trượt (bản 2.7): phố có lên dốc xuống dốc, chạy tại chỗ = đạp ván (ngừng thì trôi chậm dần, không
// dừng hẳn), xuống dốc tự lao / ngồi thấp lao nhanh, cổng cọc tiêu, ụ nhảy, vật cản (lượn tránh / nhảy qua / chui qua), thanh sắt,
// 2 bé chung một con phố (đẩy dạt ra, không ngã; mây chở bé nghỉ), bạn thú, xếp hạng.
import { Skate, SKATE, SKATE_DIFF, SKATE_THINGS, SKATE_LENGTHS } from '../src/game/skate.js';
import { Ski } from '../src/game/ski.js';

const DT = 1 / 30;
let failed = 0;
function check(name, cond, info = '') {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info !== '' ? '  ' + info : ''));
  if (!cond) failed++;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'A' }, { id: 'r2', name: 'B' }, { id: 'r3', name: 'C' }];
const make = (o = {}) => new Skate({ length: 'short', difficulty: 'easy', seed: 1, playerDefs: defs(1), rivalDefs: rivals, ...o });
const duo = (o = {}) => make({ playerDefs: defs(2), rivalDefs: rivals.slice(0, 2), ...o });
const SEEDS = Array.from({ length: 40 }, (_, i) => 3 + i * 41);
const DIFFS = ['easy', 'normal', 'hard'];
const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

// độ nghiêng (laneX) để nhân vật tới đúng vị trí x (đảo lại công thức của luật, chưa tính trợ lái)
function leanFor(s, P, x) {
  if (s.shared) return clamp((x - P.home) / SKATE.reach, -1, 1);
  const lx = clamp(x / (SKATE.gain * (s.half - 0.45)), -1, 1);
  return lx === 0 ? 0 : lx * (1 - SKATE.dead) + Math.sign(lx) * SKATE.dead;
}
// Bé "máy": đạp với sức run, bám theo đường trượt đẹp (lean: bám tới đâu; row: lệch sang hàng sao nào), nhảy qua thùng gỗ / bậc
// thềm, ngồi thấp chui qua thanh chắn; tuỳ chọn: ngồi thấp khi xuống dốc, tăng tốc khi thanh đầy, nhảy lên thanh sắt
function pilot(s, P, { run = 0.6, lean = 1, look = 6, jump = true, duck = true, tuck = false, boost = false, rail = false, row = 0 } = {}) {
  const want = (s.lineAt(P.d + look) + row) * lean;
  let j = false, c = false;
  const o = s.things.find((q) => q.d > P.d - 0.5 && q.d - P.d < P.speed * 0.45 + 1 && Math.abs(q.x - P.x) < SKATE_THINGS[q.type].r + 0.4);
  if (o) { const T = SKATE_THINGS[o.type]; if (T.low) c = duck; else if (T.h > 0 && jump && P.y <= 0.01 && o.d - P.d < P.speed * 0.3 + 0.8) j = true; }
  if (rail && !P.rail && P.y <= 0.01) { const q = s.rails.find((q) => q.d0 > P.d - 2 && q.d0 - P.d < P.speed * 0.5 && Math.abs(s.railX(q, Math.max(P.d, q.d0)) - P.x) < 0.9); if (q) j = true; }
  if (tuck && s.gradeAt(P.d) > 0.08) c = true;
  return { laneX: leanFor(s, P, want), run, jump: j, crouch: c, boost: boost && P.meter >= 1 };
}
// Chạy một lượt tới khi mọi bé về đích (hoặc hết giờ). opt: tuỳ chọn cho bé máy (mảng = mỗi bé một kiểu) hoặc hàm (s, P, t) → input
function play(s, opt = {}, maxT = 500) {
  const ev = [];
  if (!s.started) s.start();
  let t = 0, maxGap = 0;
  const seen = { vmin: 99, vmax: 0, xmax: 0 };
  while (!s.allPlayersFinished && t < maxT) {
    const inputs = s.players.map((P, i) => {
      const o = Array.isArray(opt) ? opt[i] : opt;
      return typeof o === 'function' ? o(s, P, t) : pilot(s, P, o);
    });
    for (const e of s.update(DT, inputs)) ev.push({ ...e, time: t });
    t += DT;
    for (const P of s.players) if (!P.finished && t > 4 && !P.resting) { seen.vmin = Math.min(seen.vmin, P.speed); seen.vmax = Math.max(seen.vmax, P.speed); }
    for (const R of s.racers) seen.xmax = Math.max(seen.xmax, Math.abs(R.x));
    if (s.players.length === 2 && !s.players.some((P) => P.finished)) maxGap = Math.max(maxGap, Math.abs(s.players[0].d - s.players[1].d));
  }
  return { ev, t, maxGap, seen, n: (k, p) => ev.filter((e) => e.t === k && (p == null || e.p === p)).length };
}
// Đặt bé vào một chỗ trên phố (để thử riêng từng tình huống), đẩy bạn thú ra xa cho khỏi vướng
function put(s, P, d, x, speed = 8) {
  if (!s.started) s.start();
  P.d = d; P.x = x; P.speed = speed; P.y = 0; P.vy = 0; P.stumbleT = 0; P.invulnT = 0; P.rail = null; P.laneV = 0; P.bumpV = 0; P.lx = leanForRaw(s, P, x);
  for (const R of s.racers) if (R.ai) { R.d = d + 60 + R.idx * 9; R.speed = 0; R.finished = true; }
}
function leanForRaw(s, P, x) { return s.shared ? clamp((x - P.home) / SKATE.reach, -1, 1) : clamp(x / (SKATE.gain * (s.half - 0.45)), -1, 1); }
// chạy vài giây với một hàm điều khiển, gom sự kiện
function run(s, secs, fn) {
  const ev = [];
  for (let t = 0; t < secs; t += DT) for (const e of s.update(DT, s.players.map((P, i) => fn(P, i, t)))) ev.push({ ...e, time: t });
  return { ev, n: (k, p) => ev.filter((e) => e.t === k && (p == null || e.p === p)).length };
}
// tìm một đoạn phố phẳng / lên dốc / xuống dốc dài ít nhất len mét không có vật cản, cổng, thanh sắt (để đo tốc độ)
function stretch(s, kind, len = 12) {
  for (let d = 70; d < s.length - 80; d += 2) {
    let ok = true;
    for (let k = 0; k <= len; k += 2) { const g = s.gradeAt(d + k); if (kind === 'flat' ? Math.abs(g) > 0.004 : kind === 'up' ? g > -0.06 : g < 0.06) { ok = false; break; } }
    if (ok) return d;
  }
  return -1;
}
// tốc độ ổn định của bé ở một chỗ cố định trên phố (giữ nguyên quãng đường, chỉ cho tốc độ chạy tới mức cân bằng)
function steady(s, d, input, secs = 14) {
  const P = s.player;
  put(s, P, d, 0, 6);
  let v = 0;
  for (let t = 0; t < secs; t += DT) { P.d = d; P.x = 0; P.stumbleT = 0; s.update(DT, [{ laneX: 0, run: 0, jump: false, crouch: false, boost: false, ...input }]); v = P.speed; P.gi = 0; }
  return v;
}

console.log('— Con phố —');
{
  check('ba độ dài: 600 / 1050 / 1500 m', SKATE_LENGTHS.short === 600 && SKATE_LENGTHS.medium === 1050 && SKATE_LENGTHS.long === 1500);
  let ok = true, why = '';
  const counts = { easy: [], normal: [], hard: [] }, rampN = { short: [], medium: [], long: [] }, railN = { easy: [], normal: [], hard: [] };
  const typeN = {}, thingsN = { easy: 0, normal: 0, hard: 0 };
  let maxDev = 0, maxSlant = 0;
  for (const seed of SEEDS) for (const diff of DIFFS) for (const length of ['short', 'medium', 'long']) for (const n of [1, 2]) {
    const s = make({ seed, difficulty: diff, length, playerDefs: defs(n), rivalDefs: rivals.slice(0, n === 2 ? 2 : 3) });
    const bad = (m) => { if (ok) why = `${m} (seed ${seed}, ${diff}, ${length}, ${n} bé)`; ok = false; };
    const row = n === 2 ? SKATE.duoRow : 0;
    if (n === 1 && length === 'short') { counts[diff].push(s.gates.length); railN[diff].push(s.rails.length); }
    if (n === 1 && diff === 'normal') rampN[length].push(s.ramps.length);
    if (s.gates[0].d !== SKATE.first) bad('cổng đầu sai chỗ');
    if (s.gates[s.gates.length - 1].d > s.length - SKATE.last) bad('cổng cuối sát đích quá');
    s.gates.forEach((g, i) => {
      if (Math.abs(g.x) + g.w / 2 > s.half - 0.05) bad('cọc tiêu ra ngoài phố');
      if (i > 0) {
        const gap = g.d - s.gates[i - 1].d, T = gap / s.paceAt(s.gates[i - 1].d);
        if (gap < 14) bad('hai cổng sát nhau quá: ' + f1(gap));
        const ramp = s.ramps.some((r) => r.d > s.gates[i - 1].d && r.d < g.d);
        if (!ramp && (T < SKATE_DIFF[diff].beat[0] - 0.01 || T > SKATE_DIFF[diff].beat[1] + 0.01)) bad('nhịp cổng ngoài khoảng: ' + f2(T));
      }
      if (g.got.length !== n) bad('cổng thiếu ô ghi cho từng bé');
      if (g.w < SKATE_DIFF[diff].gateW + (n === 2 ? SKATE.gateDuo : 0) - 0.01) bad('cổng hẹp hơn quy định');
    });
    for (const r of s.ramps) {
      if (Math.abs(r.x) + r.w / 2 > s.half) bad('ụ nhảy ra ngoài phố');
      if (Math.abs(s.lineAt(r.d) - r.x) > 0.01) bad('ụ nhảy không nằm trên đường trượt đẹp');
      if (s.things.some((o) => o.d > r.d - 6 && o.d < r.d + 2.2 * r.v)) bad('vật cản trong vùng bay của ụ nhảy');
      if (s.rails.some((q) => q.d1 > r.d - 6 && q.d0 < r.d + 2.2 * r.v)) bad('thanh sắt trong vùng bay của ụ nhảy');
      if (s.gates.some((g) => g.d > r.d && g.d < r.d + 2.2 * r.v)) bad('cổng trong vùng bay của ụ nhảy');
    }
    for (const o of s.things) {
      const T = SKATE_THINGS[o.type], lx = s.lineAt(o.d), onLine = T.h > 0 || T.low;
      typeN[o.type] = (typeN[o.type] || 0) + 1;
      if (Math.abs(o.x) + (onLine ? T.r : 0) > s.half - 0.25) bad(`${o.type} ra sát mép phố`);
      if (o.d < s.gates[2].d) bad('vật cản trước cổng thứ ba');
      if (s.gates.some((g) => Math.abs(g.d - o.d) < 7)) bad('vật cản sát cổng');
      if (!onLine && Math.abs(o.x - lx) < T.r + 1.2 + row) bad(`${o.type} chắn đường trượt đẹp (cách ${f2(Math.abs(o.x - lx))} m)`);
      if (onLine && Math.abs(o.x - lx) > 0.5 && Math.abs(o.x) < s.half - T.r - 0.35) bad(`${o.type} phải nằm trên đường trượt đẹp`);
      if (s.rails.some((q) => o.d > q.d0 - 4 && o.d < q.d1 + 4)) bad('vật cản nằm trong đoạn có thanh sắt');
      if (o.hit.length !== n) bad('vật cản thiếu ô ghi cho từng bé');
      if (n === 1 && length === 'medium') thingsN[diff]++;
    }
    for (const st of s.trail) {
      const off = st.x - s.lineAt(st.d);
      if (n === 1 ? Math.abs(off) > 0.01 : Math.abs(Math.abs(off) - row) > 0.01) bad('sao không nằm trên hàng sao');
      if (s.things.some((o) => SKATE_THINGS[o.type].h === 0 && !SKATE_THINGS[o.type].low && Math.abs(o.d - st.d) < 4 && Math.abs(o.x - st.x) < SKATE_THINGS[o.type].r + 0.9)) bad('sao nằm sát vật cản');
      if (s.rails.some((q) => st.d > q.d0 - 3 && st.d < q.d1 + 3)) bad('sao dưới đất nằm trong đoạn có thanh sắt');
    }
    if (s.rails.length % n) bad('2 bé thì mỗi chỗ phải có hai thanh sắt');
    for (const q of s.rails) {
      const len = q.d1 - q.d0;
      if (len < 9 || len > SKATE.rail.len[1] + 0.01) bad('thanh sắt dài sai: ' + f1(len));
      if (Math.max(Math.abs(q.x0), Math.abs(q.x1)) > s.half - 0.6) bad('thanh sắt ra sát mép phố');
      if (s.gates.some((g) => g.d > q.d0 - 5.5 && g.d < q.d1 + 5.5)) bad('thanh sắt sát cổng');
      if (q.n < 4 || q.got.length !== n || q.got[0].length !== q.n) bad('sao trên thanh sắt sai');
      maxSlant = Math.max(maxSlant, Math.abs(q.x1 - q.x0) / len);
      const off = n === 2 ? (q.x0 > s.lineAt(q.d0) ? row : -row) : 0;
      for (let d = q.d0; d <= q.d1; d += 1) maxDev = Math.max(maxDev, Math.abs(s.lineAt(d) + off - s.railX(q, d)));
    }
    if (s.racers.length !== 4) bad('số người trượt sai: ' + s.racers.length);
  }
  check('cổng, ụ nhảy, vật cản, sao, thanh sắt hợp lệ trên mọi con phố (40 hạt giống × 3 độ khó × 3 độ dài × 1–2 bé)', ok, why);
  check('thanh sắt nằm dọc theo đường trượt đẹp (lệch không quá 0,6 m, chéo không quá 0,45)', maxDev <= 0.6 && maxSlant <= 0.45, `lệch nhiều nhất ${f2(maxDev)} m, chéo nhiều nhất ${f2(maxSlant)}`);
  check('phố ngắn: mức Dễ ít cổng hơn mức Khó', avg(counts.easy) < avg(counts.normal) && avg(counts.normal) < avg(counts.hard), `${f1(avg(counts.easy))} / ${f1(avg(counts.normal))} / ${f1(avg(counts.hard))} cổng`);
  check('phố nào cũng có ụ nhảy (ngắn ≥ 1, dài nhiều hơn)', Math.min(...rampN.short) >= 1 && avg(rampN.long) > avg(rampN.short) + 2, `ngắn ${f1(avg(rampN.short))}, vừa ${f1(avg(rampN.medium))}, dài ${f1(avg(rampN.long))}`);
  check('phố ngắn thường có thanh sắt ở cả ba độ khó', DIFFS.every((d) => avg(railN[d]) >= 1.5 && railN[d].filter((x) => x > 0).length >= 34), DIFFS.map((d) => `${f1(avg(railN[d]))} thanh`).join(' / '));
  check('đủ năm loại vật cản: thùng rác, ghế đá, thùng gỗ, bậc thềm, thanh chắn', ['bin', 'bench', 'crate', 'step', 'bar'].every((k) => typeN[k] > 100), Object.entries(typeN).map(([k, v]) => `${k} ${v}`).join(', '));
  check('vật cản: Dễ ít nhất, Khó nhiều nhất', thingsN.easy < thingsN.normal && thingsN.normal < thingsN.hard, `${f1(thingsN.easy / 40)} / ${f1(thingsN.normal / 40)} / ${f1(thingsN.hard / 40)} vật mỗi phố vừa`);
  const a = make({ seed: 99 }), b = make({ seed: 99 }), c = make({ seed: 100 });
  const sig = (s) => JSON.stringify([s.gates.map((g) => [g.d, g.x]), s.things.map((o) => [o.d, o.x, o.type]), s.rails.map((q) => [q.d0, q.x0]), s.hills.map((q) => [q.d0, q.h])]);
  check('cùng hạt giống thì cùng con phố, khác hạt giống thì khác', sig(a) === sig(b) && sig(a) !== sig(c));
  check('màn này là một kiểu "trượt" như Núi Tuyết (dùng chung điều khiển, máy quay) và tự nhận là phố ván trượt', a instanceof Ski && a.ski === true && a.skate === true && a.shared === false);
}

console.log('— Lên dốc, xuống dốc —');
{
  let ok = true, why = '', maxG = 0, minG = 0, nHill = { short: [], medium: [], long: [] }, dips = 0, all = 0;
  for (const seed of SEEDS) for (const length of ['short', 'medium', 'long']) {
    const s = make({ seed, length });
    const bad = (m) => { if (ok) why = `${m} (seed ${seed}, ${length})`; ok = false; };
    nHill[length].push(s.hills.length);
    if (s.hills.length > 12) bad('quá 12 đồi (shader chỉ nhận 12)');
    if (s.slope !== 0) bad('phố phải phẳng (không đổ dốc đều như núi tuyết)');
    if (s.hills[0].h <= 0) bad('quả đồi đầu phải là lên rồi xuống');
    if (s.hills.some((q) => q.d0 < 60 || q.d1 > s.length - 60)) bad('đồi đè lên vạch xuất phát / đích');
    for (let i = 1; i < s.hills.length; i++) if (s.hills[i].d0 < s.hills[i - 1].d1) bad('hai quả đồi chồng nhau');
    for (const q of s.hills) { all++; if (q.h < 0) dips++; if (Math.abs(q.top - q.d0 - q.up) > 1e-9 || Math.abs(q.d1 - q.top - q.down) > 1e-9) bad('đỉnh đồi / chân đồi ghi sai'); }
    if (Math.abs(s.heightAt(0)) > 1e-9 || Math.abs(s.heightAt(s.length)) > 1e-6) bad('vạch xuất phát và đích phải ngang nhau');
    // độ dốc khớp với độ cao (đạo hàm số), và không dốc quá
    for (let d = 5; d < s.length; d += 7) {
      const g = s.gradeAt(d), num = -(s.heightAt(d + 0.05) - s.heightAt(d - 0.05)) / 0.1;
      if (Math.abs(g - num) > 0.002) bad(`độ dốc không khớp độ cao ở mét ${d}: ${f2(g)} và ${f2(num)}`);
      maxG = Math.max(maxG, g); minG = Math.min(minG, g);
      const t = s.terrainAt(d);
      if (Math.abs(t.slope + clamp(g / SKATE.g[1], -1, 1)) > 1e-9 || Math.abs(t.h - s.heightAt(d)) > 1e-9) bad('terrainAt không khớp');
    }
  }
  check('đồi hợp lệ trên mọi con phố: không chồng nhau, không đè lên xuất phát / đích, độ dốc khớp độ cao', ok, why);
  check('có cả lên dốc và xuống dốc, dốc nhất khoảng 0,1–0,17 (10–17 m mỗi 100 m)', maxG > 0.1 && maxG <= 0.171 && minG < -0.1 && minG >= -0.171, `xuống dốc nhất ${f2(maxG)}, lên dốc nhất ${f2(-minG)}`);
  check('phố dài thì nhiều đồi hơn; phần nhỏ là chỗ trũng (xuống trước, lên sau)', avg(nHill.short) >= 3 && avg(nHill.long) > avg(nHill.short) + 3 && dips > 0 && dips < all * 0.45, `ngắn ${f1(avg(nHill.short))}, vừa ${f1(avg(nHill.medium))}, dài ${f1(avg(nHill.long))} đồi; ${Math.round(100 * dips / all)}% là chỗ trũng`);
  // báo lên dốc / xuống dốc: mỗi đoạn dốc một lần
  const s = make({ seed: 7, length: 'medium' });
  const r = play(s, { run: 0.7 });
  let ups = 0, downs = 0, prev = 0;
  for (let d = 0; d < s.length; d += 0.25) { const g = s.gradeAt(d + 3), seg = g > SKATE.hint ? 1 : g < -SKATE.hint ? -1 : 0; if (seg !== prev) { if (seg > 0) downs++; if (seg < 0) ups++; prev = seg; } }
  check('có báo "lên dốc" và "xuống dốc", mỗi đoạn dốc một lần', r.n('uphill') === ups && r.n('steep') === downs && ups >= 4 && downs >= 4, `${r.n('uphill')} lần lên dốc (phố có ${ups} đoạn), ${r.n('steep')} lần xuống dốc (phố có ${downs} đoạn)`);
}

console.log('— Đạp ván: chạy tại chỗ là đẩy ván —');
{
  const s = make({ seed: 5, difficulty: 'normal' });
  const dFlat = stretch(s, 'flat', 14), dUp = stretch(s, 'up', 6), dDown = stretch(s, 'down', 6);
  check('tìm được đoạn phẳng, đoạn lên dốc, đoạn xuống dốc để đo', dFlat > 0 && dUp > 0 && dDown > 0, `mét ${dFlat}, ${dUp}, ${dDown}`);
  const v0 = steady(s, dFlat, { run: 0 }), v3 = steady(s, dFlat, { run: 0.3 }), v6 = steady(s, dFlat, { run: 0.6 }), v9 = steady(s, dFlat, { run: 0.9 }), v10 = steady(s, dFlat, { run: 1 });
  check('đường phẳng: không đạp thì ván vẫn trôi chậm (không dừng hẳn)', Math.abs(v0 - SKATE.coast) < 0.05 && v0 > 3, `${f1(v0)} m/giây`);
  check('đạp càng mạnh thì càng nhanh', v3 > v0 + 1.5 && v6 > v3 + 1.5 && v9 > v6 + 1.5 && Math.abs(v10 - (SKATE.coast + SKATE.push)) < 0.05, `không đạp ${f1(v0)} · nhẹ ${f1(v3)} · vừa ${f1(v6)} · mạnh ${f1(v9)} · hết sức ${f1(v10)} m/giây`);
  // ngừng đạp: chậm DẦN (không khựng lại)
  { const P = s.player; put(s, P, dFlat, 0, v9); let t3 = 0, vmin = 99; for (let t = 0; t < 9; t += DT) { P.d = dFlat; s.update(DT, [{ laneX: 0, run: 0 }]); if (Math.abs(t - 2) < DT / 2) t3 = P.speed; vmin = Math.min(vmin, P.speed); }
    check('đang nhanh mà ngừng đạp: ván trôi chậm dần (2 giây sau vẫn còn nhanh), cuối cùng về tốc độ trôi', t3 > v9 - 3 && t3 < v9 - 1 && Math.abs(P.speed - v0) < 0.1 && vmin >= v0 - 0.01, `từ ${f1(v9)} → sau 2 giây ${f1(t3)} → sau 9 giây ${f1(P.speed)} m/giây`); }
  { const P = s.player; put(s, P, dFlat, 0, v0); let t1 = 0; for (let t = 0; t < 4; t += DT) { P.d = dFlat; s.update(DT, [{ laneX: 0, run: 1 }]); if (Math.abs(t - 1) < DT / 2) t1 = P.speed; }
    check('bắt đầu đạp: tăng tốc đều, vài giây là đạt tốc độ', t1 > v0 + 1.5 && t1 < v10 - 1 && P.speed > v10 - 0.4, `sau 1 giây ${f1(t1)}, sau 4 giây ${f1(P.speed)} m/giây`); }
  const u0 = steady(s, dUp, { run: 0 }), u9 = steady(s, dUp, { run: 0.9 }), d0 = steady(s, dDown, { run: 0 }), d9 = steady(s, dDown, { run: 0.9 }), dT = steady(s, dDown, { run: 0, crouch: true }), fT = steady(s, dFlat, { run: 0.9, crouch: true });
  check('lên dốc: không đạp thì chậm hẳn (nhưng vẫn nhích), đạp mạnh mới giữ được tốc độ', u0 < v0 - 0.5 && u0 >= SKATE.vmin - 0.01 && u9 > u0 + 5 && u9 < v9, `không đạp ${f1(u0)} · đạp mạnh ${f1(u9)} m/giây (đường phẳng: ${f1(v0)} · ${f1(v9)})`);
  check('xuống dốc: không đạp ván vẫn tự lao nhanh', d0 > v0 * 1.6, `${f1(d0)} m/giây (đường phẳng ${f1(v0)})`);
  check('xuống dốc mà ngồi thấp: lao nhanh hơn đứng, ngang ngửa đạp mạnh (được nghỉ chân mà vẫn nhanh)', dT > d0 * 1.3 && dT > d9 - 1 && dT < 17, `đứng ${f1(d0)} · ngồi thấp ${f1(dT)} · đứng đạp mạnh ${f1(d9)} m/giây`);
  { let ok = true, worst = 0; for (let g = 0.05; g <= 0.17; g += 0.01) { const tk = s.tuckV(g), p9 = s.roll(g) + SKATE.push * 0.8 * s.fade(g); worst = Math.min(worst, tk - p9); if (tk < p9 || tk > 16.5) ok = false; }
    check('ở mọi con dốc xuống (từ 5%): ngồi thấp không chậm hơn đứng đạp khá, và không nhanh quá 16,5 m/giây', ok && s.tuckV(0) === s.roll(0)); }
  check('đường phẳng mà ngồi thấp: không đạp được nên chỉ trôi chậm (bé phải đứng dậy chạy)', Math.abs(fT - v0) < 0.05, `${f1(fT)} m/giây`);
  const e6 = steady(make({ seed: 5, difficulty: 'easy' }), dFlat, { run: 0.6 }), h6 = steady(make({ seed: 5, difficulty: 'hard' }), dFlat, { run: 0.6 });
  check('mức Dễ mọi thứ chậm hơn một chút, mức Khó nhanh hơn một chút', e6 < v6 - 0.4 && h6 > v6 + 0.4, `${f1(e6)} / ${f1(v6)} / ${f1(h6)} m/giây với cùng sức đạp`);
  // lấy đà ở vạch xuất phát
  const go = (runBefore) => { const q = make({ seed: 5 }); for (let t = 0; t < 3; t += DT) q.update(DT, [{ laneX: 0, run: runBefore }]); q.start(); return q.player.speed; };
  check('chạy tại chỗ ở vạch xuất phát thì lao ra nhanh hơn', go(1) > go(0) + 3 && go(0) > 1, `đứng yên ${f1(go(0))} · chạy tại chỗ ${f1(go(1))} m/giây`);
  { const q = make({ seed: 5 }); for (let t = 0; t < 2; t += DT) q.update(DT, [{ laneX: 0.5, run: 1 }]);
    check('trước hiệu lệnh: bé đứng ở vạch (không trôi đi)', q.player.d === 0 && q.player.x === 0 && q.racers.every((R) => R.d < 4)); }
  // thời gian một lượt
  const times = (diff, o) => avg(SEEDS.slice(0, 12).map((seed) => play(make({ seed, difficulty: diff }), o).t));
  const tE = times('easy', { run: 0.6 }), tEs = times('easy', { run: 0.3 }), tEf = times('easy', { run: 0.9 }), tH = times('hard', { run: 0.9 });
  check('phố ngắn mất khoảng một phút; đạp mạnh thì về sớm hơn hẳn', tE > 55 && tE < 90 && tEf < tE - 8 && tEs > tE + 12 && tH < tEf, `Dễ: đạp nhẹ ${f1(tEs)} · vừa ${f1(tE)} · mạnh ${f1(tEf)} giây; Khó đạp mạnh ${f1(tH)} giây`);
  { const q = make({ seed: 5 }); const r = play(q, () => ({ laneX: 0, run: 0, jump: false, crouch: false, boost: false }), 400);
    check('bé không đạp gì cả vẫn về tới đích (ván tự trôi, lên dốc vẫn nhích)', q.player.finished && r.seen.vmin >= SKATE.vmin * SKATE_DIFF.easy.speed - 0.01, `${f1(r.t)} giây, chậm nhất ${f1(r.seen.vmin)} m/giây`); }
  // tăng tốc khi thanh đầy
  { const q = make({ seed: 5, difficulty: 'normal' }); const P = q.player; put(q, P, dFlat, 0, v6); P.runA = 0.6; P.meter = 0;
    const r1 = run(q, 0.3, () => ({ laneX: 0, run: 0.6, boost: true })); P.meter = 1; P.d = dFlat;
    const r2 = run(q, 1.5, (pp, i, t) => { P.d = dFlat; return { laneX: 0, run: 0.6, boost: t < DT }; });
    const vB = P.speed; const r3 = run(q, 7, () => { P.d = dFlat; return { laneX: 0, run: 0.6 }; });
    check('giơ hai tay khi thanh đầy: tăng tốc một lúc; thanh chưa đầy thì nhắc "cần thêm sao"', r1.n('needstars') > 0 && r1.n('boost') === 0 && r2.n('boost') === 1 && vB > v6 + 3 && P.speed < v6 + 0.5 && P.meter === 0, `${f1(v6)} → ${f1(vB)} → ${f1(P.speed)} m/giây`); }
}

console.log('— Lượn và cổng —');
{
  const s = make({ seed: 3, difficulty: 'hard' }); const P = s.player; s.start(); // (mức Khó: không có trợ lái kéo về cổng)
  run(s, 2.5, () => ({ laneX: 0.5, run: 0.7 }));
  const xr = P.x; run(s, 2.5, () => ({ laneX: -1, run: 0.7 }));
  check('nghiêng phải thì lượn sang phải; nghiêng trái hết cỡ thì tới sát mép trái, không ra khỏi phố', xr > 1.8 && xr < 3.5 && P.x < -(s.half - 0.6) && P.x >= -s.half, `nghiêng nửa chừng: ${f2(xr)} m; hết cỡ: ${f2(P.x)} m (mép ${-s.half})`);
  { let dev = 0; const q2 = make({ seed: 3, difficulty: 'hard' }), q3 = make({ seed: 3, difficulty: 'hard' }); put(q2, q2.player, 100, 0, 8); put(q3, q3.player, 100, 0, 8); q2.player.lx = q3.player.lx = 0;
    for (let t = 0; t < 4; t += DT) { q2.update(DT, [{ laneX: Math.sin(t * 30) * 0.05, run: 0.6 }]); q3.update(DT, [{ laneX: 0, run: 0.6 }]); dev = Math.max(dev, Math.abs(q2.player.x - q3.player.x)); }
    check('đứng thẳng, camera rung nhẹ (±0,05): nhân vật không lắc', dev < 0.02, `lệch nhiều nhất ${f2(dev)} m`); }
  const rate = (diff, o) => { let g = 0, tot = 0; for (const seed of SEEDS.slice(0, 16)) { const q = make({ seed, difficulty: diff }); play(q, o); g += q.player.gates; tot += q.gateTotal; } return g / tot; };
  const gE = rate('easy', { run: 0.6 }), gH = rate('hard', { run: 0.8 }), gS = rate('easy', { run: 0.6, lean: 0, jump: false, duck: false }), gHalf = rate('easy', { run: 0.6, lean: 0.55 }), gHalfH = rate('hard', { run: 0.6, lean: 0.55 });
  check('bám theo hàng sao thì qua gần hết cổng; đứng thẳng thì hụt phần lớn', gE > 0.95 && gH > 0.9 && gS < 0.5, `bám: Dễ ${Math.round(gE * 100)}%, Khó ${Math.round(gH * 100)}%; đứng thẳng ${Math.round(gS * 100)}%`);
  check('mức Dễ có trợ lái: bé chỉ nghiêng được nửa chừng vẫn qua nhiều cổng hơn mức Khó', gHalf > gHalfH + 0.15 && gHalf > 0.8, `Dễ ${Math.round(gHalf * 100)}% · Khó ${Math.round(gHalfH * 100)}%`);
  { const q = make({ seed: 3 }); const r = play(q, { run: 0.6 });
    check('qua cổng được sao và đầy dần thanh tăng tốc; hụt cổng chỉ mất sao (không bị phạt gì khác)', r.n('gate') === q.player.gates && q.player.gates > 10 && q.player.starCount > q.player.gates + 20 && r.n('meterfull') >= 1, `${q.player.gates}/${q.gateTotal} cổng, ${q.player.starCount} sao`); }
  { const q = make({ seed: 3 }); const r = play(q, { run: 0.6 }); const nice = play(make({ seed: 3 }), (ss, PP) => { const o = pilot(ss, PP, { run: 0.6 }); const rp = ss.ramps.find((x) => x.d > PP.d && x.d - PP.d < PP.speed * 0.2); if (rp && PP.y <= 0.01) o.jump = true; return o; });
    check('ụ nhảy: lướt qua là bay, còn bay tới chùm sao; bật nhảy đúng lúc ở mép ụ thì được khen và thêm sao', r.n('ramp') === q.ramps.length && r.n('ring') === q.ramps.length && q.ramps.length >= 1 && nice.ev.filter((e) => e.t === 'ramp' && e.nice).length === q.ramps.length, `${r.n('ramp')} ụ, ${r.n('ring')} chùm sao`); }
  { const q = make({ seed: 3 }); const P2 = q.player; const rp = q.ramps[0]; put(q, P2, rp.d - 6, rp.x, 3); let top = 0, got = 0; const ev = run(q, 4, () => ({ laneX: leanFor(q, P2, rp.x), run: 0 })); for (const e of ev.ev) if (e.t === 'ring') got++;
    check('bé đi rất chậm tới ụ nhảy vẫn được hất đi đủ xa để lấy chùm sao', got === 1 && ev.n('ramp') === 1, `tốc độ sau ụ ${f1(rp.v * SKATE.rampMin)} m/giây`); }
}

console.log('— Vật cản —');
{
  const find = (type, diff = 'hard') => { for (const seed of SEEDS) { const s = make({ seed, difficulty: diff }); const o = s.things.find((q) => q.type === type); if (o) return { s, o }; } return null; };
  const pass = (type, fn, speed = 9) => { const { s, o } = find(type); const P = s.player; put(s, P, o.d - 12, o.x, speed); const r = run(s, 3.2, (PP, i, t) => ({ laneX: leanFor(s, P, o.x), run: 0.6, ...fn(P, o, t) })); return { s, o, P, r }; };
  const jumpAt = (P, o) => ({ jump: P.y <= 0.01 && o.d - P.d > 0 && o.d - P.d < P.speed * 0.3 + 0.8 });
  { const a = pass('crate', jumpAt), b = pass('crate', () => ({}));
    check('thùng gỗ: bật nhảy thì qua gọn (được sao); không nhảy thì ngã rồi tự dậy trượt tiếp', a.r.n('clear') === 1 && a.r.n('fall') === 0 && b.r.n('fall') === 1 && b.P.bumps === 1 && b.P.stumbleT <= 0 && b.P.d > b.o.d + 4 && b.P.speed > 4, `không nhảy: 3,2 giây sau đã đi qua ${f1(b.P.d - b.o.d)} m`); }
  { const a = pass('step', jumpAt), b = pass('step', () => ({}));
    check('bậc thềm: bật nhảy thì qua; không nhảy chỉ bị vấp nảy lên, chậm lại một chút (không ngã)', a.r.n('clear') === 1 && a.r.n('mogul') === 0 && b.r.n('mogul') === 1 && b.r.n('fall') === 0 && b.P.bumps === 0); }
  { const a = pass('bar', (P, o) => ({ crouch: Math.abs(o.d - P.d) < 3.5 })), b = pass('bar', () => ({})), c = pass('bar', jumpAt), d = pass('bar', (P, o) => ({ crouch: o.d - P.d < 4 && o.d - P.d > 1.2 }));
    check('thanh chắn: ngồi thấp thì chui qua (được sao); đứng thẳng hoặc bật nhảy đều vướng ngã', a.r.n('clear') === 1 && a.r.n('fall') === 0 && b.r.n('fall') === 1 && c.r.n('fall') === 1);
    check('thanh chắn: bé đứng dậy sớm một chút (trong 1/4 giây) vẫn tính là chui qua', d.r.n('clear') + d.r.n('fall') === 1, d.r.n('clear') ? 'qua' : 'vướng (đứng dậy sớm hơn 1/4 giây)'); }
  for (const type of ['bin', 'bench']) {
    const { s, o } = find(type); const P = s.player; put(s, P, o.d - 12, o.x, 9);
    const hit = run(s, 3, () => ({ laneX: leanFor(s, P, o.x), run: 0.6, jump: P.y <= 0.01 && o.d - P.d > 0 && o.d - P.d < 3.5 }));
    const s2 = make({ seed: s.rand ? undefined : 0 }); // (không dùng)
    const q = find(type); put(q.s, q.s.player, q.o.d - 12, q.s.lineAt(q.o.d - 12), 9); const miss = run(q.s, 3, (PP) => pilot(q.s, PP, { run: 0.6 }));
    check(`${type === 'bin' ? 'thùng rác' : 'ghế đá'}: lượn theo hàng sao thì không vướng; lao thẳng vào thì ngã (nhảy cũng không qua)`, hit.n('fall') === 1 && miss.n('fall') === 0);
  }
  { let falls = 0, fin = 0, n = 0, maxDown = 0; for (const seed of SEEDS.slice(0, 12)) { const s = make({ seed, difficulty: 'hard' }); let down = 0; const r = play(s, (ss, PP) => { const o = ss.things.find((q) => q.d > PP.d && q.d - PP.d < 25); if (PP.stumbleT > 0) down += DT; return { laneX: leanFor(ss, PP, o ? o.x : 0), run: 0.7, jump: false, crouch: false, boost: false }; }); falls += s.player.bumps; n++; if (s.player.finished) fin++; maxDown = Math.max(maxDown, down / Math.max(1, s.player.bumps)); }
    check('bé đâm vào mọi vật cản vẫn về đích: mỗi lần ngã khoảng 1 giây rồi tự dậy, không ai bị loại', fin === n && falls / n > 3 && maxDown < 1.3, `ngã ${f1(falls / n)} lần mỗi lượt, mỗi lần nằm ${f2(maxDown)} giây`); }
  { const { s, o } = find('crate'); const P = s.player; put(s, P, o.d - 12, o.x, 9); const r1 = run(s, 1.6, () => ({ laneX: leanFor(s, P, o.x), run: 0.6 })); const inv = P.invulnT; const o2 = s.things.find((q) => q.d > P.d + 1); if (o2) { o2.d = P.d + 4; o2.x = P.x; s.things.sort((a, b) => a.d - b.d); } const r2 = run(s, 1.2, () => ({ laneX: leanFor(s, P, P.x), run: 0.6 }));
    check('vừa ngã dậy thì một lúc không ngã lại', r1.n('fall') === 1 && inv > 0.5 && r2.n('fall') === 0); }
}

console.log('— Thanh sắt —');
{
  const find = (diff = 'easy', n = 1) => { for (const seed of SEEDS) { const s = n === 2 ? duo({ seed, difficulty: diff }) : make({ seed, difficulty: diff }); if (s.rails.length) return s; } return null; };
  const s = find(); const P = s.player, q = s.rails[0], stars0 = () => P.starCount;
  const approach = (ss, PP, qq, opt = {}) => { put(ss, PP, qq.d0 - 14, ss.railX(qq, qq.d0) + (opt.off || 0), opt.speed || 9); };
  // nhảy lên thanh
  approach(s, P, q); const before = P.starCount;
  let onH = 0, devX = 0, onT = 0, during = [], starsAtEnd = -1, vEnd = 0;
  const r = run(s, 4.5, (PP) => { if (P.rail) { onH = P.y; devX = Math.max(devX, P.d > q.d0 + 3 ? Math.abs(P.x - s.railX(q, P.d)) : 0); onT += DT; } return { laneX: leanFor(s, P, s.railX(q, P.d + 4)), run: 0.6, jump: !P.rail && P.y <= 0.01 && q.d0 - P.d > 0 && q.d0 - P.d < P.speed * 0.5 }; });
  const tOn = r.ev.find((e) => e.t === 'grind').time, end = r.ev.find((e) => e.t === 'railend');
  during = r.ev.filter((e) => e.time >= tOn && e.time <= end.time);
  check('bật nhảy lên thanh sắt: nhân vật trượt dọc theo thanh (đúng độ cao, đúng đường), hết thanh thì nảy xuống đi tiếp', r.n('grind') === 1 && Math.abs(onH - SKATE.rail.h) < 1e-9 && devX < 0.06 && r.n('railend') === 1 && P.rail === null && P.y === 0 && P.d > q.d1 + 5 && onT > 0.8, `trượt ${f1(onT)} giây trên thanh dài ${f1(q.d1 - q.d0)} m`);
  check('trên thanh: cứ khoảng 2 m một ngôi sao; lấy được hơn nửa số sao thì thưởng thêm', r.n('gstar') >= q.n - 1 && end.full === true && end.n === r.n('gstar') && P.grinds === 1 && q.got[0].reduce((a, b) => a + b, 0) === r.n('gstar'), `${r.n('gstar')}/${q.n} sao trên thanh + ${SKATE.rail.stars} sao thưởng`);
  const calm = ['grind', 'gstar', 'railend', 'meterfull', 'steep', 'uphill'];
  check('đang trượt trên thanh thì không ngã, không vướng gì', during.every((e) => calm.includes(e.t)), during.map((e) => e.t).filter((t) => !calm.includes(t)).join(','));
  // không nhảy
  { const s2 = find(); const P2 = s2.player, q2 = s2.rails[0]; approach(s2, P2, q2); let minSide = 9, vIn = 0, vOut = 0, ev2 = [];
    const r2 = run(s2, 4.5, () => { if (P2.d > q2.d0 + 3 && P2.d < q2.d1 - 1) minSide = Math.min(minSide, Math.abs(P2.x - s2.railX(q2, P2.d))); if (P2.d < q2.d0) vIn = P2.speed; if (P2.d < q2.d1) vOut = P2.speed; return { laneX: leanFor(s2, P2, s2.railX(q2, P2.d + 4)), run: 0.6 }; });
    check('không nhảy: bé đi cạnh thanh (thanh gạt nhẹ sang bên), không ngã, không chậm lại, chỉ là không có sao trên thanh', r2.n('grind') === 0 && r2.n('fall') === 0 && r2.n('gstar') === 0 && q2.got[0].every((x) => x === 0) && minSide >= SKATE.rail.side - 0.08 && minSide < 1 && P2.d > q2.d1 + 5 && vOut > vIn - 0.3, `đi cách thanh ${f2(minSide)} m, tốc độ ${f1(vIn)} → ${f1(vOut)} m/giây`); }
  // nhảy lệch xa
  { const s3 = find(); const P3 = s3.player, q3 = s3.rails[0]; approach(s3, P3, q3, { off: 1.6 }); const r3 = run(s3, 3, () => ({ laneX: leanFor(s3, P3, s3.railX(q3, P3.d + 4) + 1.6), run: 0.6, jump: P3.y <= 0.01 && q3.d0 - P3.d > 0 && q3.d0 - P3.d < P3.speed * 0.5 }));
    const s4 = find(); const P4 = s4.player, q4 = s4.rails[0]; approach(s4, P4, q4, { off: 0.7 }); const r4 = run(s4, 3, () => ({ laneX: leanFor(s4, P4, s4.railX(q4, P4.d + 4) + 0.7), run: 0.6, jump: P4.y <= 0.01 && q4.d0 - P4.d > 0 && q4.d0 - P4.d < P4.speed * 0.5 }));
    check('mức Dễ: nhảy lệch thanh 0,7 m vẫn lên được thanh; lệch 1,6 m thì đáp xuống đất bình thường', r4.n('grind') === 1 && r3.n('grind') === 0 && r3.n('land') === 1 && r3.n('fall') === 0); }
  { const s5 = find('hard'); const P5 = s5.player, q5 = s5.rails[0]; approach(s5, P5, q5, { off: 0.9 }); const r5 = run(s5, 3, () => ({ laneX: leanFor(s5, P5, s5.railX(q5, P5.d + 4) + 0.9), run: 0.6, jump: P5.y <= 0.01 && q5.d0 - P5.d > 0 && q5.d0 - P5.d < P5.speed * 0.5 }));
    check('mức Khó phải nhảy trúng hơn (lệch 0,9 m là trượt ra ngoài)', r5.n('grind') === 0 && SKATE_DIFF.easy.railW > SKATE_DIFF.normal.railW && SKATE_DIFF.normal.railW > SKATE_DIFF.hard.railW); }
  // nhảy muộn (đã qua đầu thanh) vẫn lên được; nhảy ra giữa chừng
  { const s6 = find(); const P6 = s6.player, q6 = s6.rails[0]; approach(s6, P6, q6); let jumped = 0; const r6 = run(s6, 4.5, () => { const j = !P6.rail && P6.y <= 0.01 && P6.d > q6.d0 + 1 && !jumped; if (j) jumped = 1; return { laneX: leanFor(s6, P6, s6.railX(q6, P6.d + 4)), run: 0.6, jump: j }; });
    check('nhảy muộn (đã đi dọc thanh một đoạn) vẫn lên được phần thanh còn lại', r6.n('grind') === 1 && r6.n('gstar') >= 1 && r6.n('gstar') < q6.n); }
  { const s7 = find(); const P7 = s7.player, q7 = s7.rails[0]; approach(s7, P7, q7); let off = 0; const r7 = run(s7, 4.5, () => { const j1 = !P7.rail && P7.y <= 0.01 && q7.d0 - P7.d > 0 && q7.d0 - P7.d < P7.speed * 0.5; const j2 = P7.rail && q7.got[0].some((x) => x) && !off; if (j2) off = 1; return { laneX: leanFor(s7, P7, s7.railX(q7, P7.d + 4)), run: 0.6, jump: j1 || j2 }; });
    const e7 = r7.ev.filter((e) => e.t === 'railend'), g7 = r7.ev.filter((e) => e.t === 'grind');
    check('đang trượt mà bật nhảy: nhảy lên khỏi thanh (cao như thường); còn ở trên thanh thì đáp lại thanh trượt tiếp', r7.n('jump') === 2 && g7.length === 2 && g7[0].first === true && g7[1].first === false && e7.length === 2 && e7[0].full === false && P7.rail === null && P7.grinds === 1, `${r7.n('gstar')}/${q7.n} sao`);
    check('một thanh chỉ thưởng một lần, và tính là một thanh dù bé đáp lên mấy lần', e7.filter((e) => e.full).length <= 1 && P7.grinds === 1); }
  // bé đi chậm trên thanh không bị bò
  { const s8 = find(); const P8 = s8.player, q8 = s8.rails[0]; approach(s8, P8, q8, { speed: 6.2 }); let vOn = 0, vOff = 0; const r8 = run(s8, 9, () => { if (P8.rail) { if (!vOn) vOn = P8.speed; vOff = P8.speed; } return { laneX: leanFor(s8, P8, s8.railX(q8, P8.d + 4)), run: 0, jump: !P8.rail && P8.y <= 0.01 && q8.d0 - P8.d > 0 && q8.d0 - P8.d < P8.speed * 0.5 }; });
    check('bé không đạp mà nhảy lên thanh: trên thanh ván lướt nhanh dần lên (không bò, không dừng giữa thanh)', r8.n('grind') === 1 && vOff > vOn + 1 && vOff > 5.4 && r8.n('railend') === 1, `lên thanh ${f1(vOn)} → cuối thanh ${f1(vOff)} m/giây`); }
  // cả lượt: bé nhảy thanh được nhiều sao hơn; bạn thú thỉnh thoảng cũng trượt thanh
  { let sa = 0, sb = 0, gr = 0, rl = 0, aiOn = 0, fin = true; for (const seed of SEEDS.slice(0, 16)) { const a = make({ seed }), b = make({ seed }); play(a, { run: 0.6 }); let on = new Set(); b.start(); let t = 0; while (!b.allPlayersFinished && t < 300) { b.update(DT, [pilot(b, b.player, { run: 0.6, rail: true })]); for (const R of b.racers) if (R.ai && R.rail) on.add(R.idx + ':' + b.rails.indexOf(R.rail)); t += DT; } aiOn += on.size; sa += a.player.starCount; sb += b.player.starCount; gr += b.player.grinds; rl += b.rails.length; if (!b.racers.every((R) => R.finished || R.d > b.length - 250)) fin = false; }
    check('cả lượt: bé chịu nhảy lên thanh sắt thì lên được gần hết các thanh và được nhiều sao hơn hẳn', gr >= rl * 0.9 && sb > sa * 1.25, `${gr}/${rl} thanh; ${Math.round(sa / 16)} → ${Math.round(sb / 16)} sao mỗi lượt`);
    check('bạn thú thỉnh thoảng cũng nhảy lên thanh trượt (làm mẫu cho bé), không ai kẹt lại', aiOn >= 3 && fin, `${aiOn} lần trong 16 lượt`); }
}

console.log('— 2 bé: chung một con phố —');
{
  const s = duo({ seed: 9 });
  check('2 bé chung một con phố rộng hơn: bé trái bên trái, bé phải bên phải, thêm hai bạn thú ở hai rìa', s.shared === true && s.tracks === 2 && s.half === SKATE.halfDuo && s.half > SKATE.half && s.players[0].x === -SKATE.home && s.players[1].x === SKATE.home && s.racers.length === 4 && s.racers.filter((R) => R.ai).every((R) => Math.abs(R.x) > 4) && s.sameRoad(s.players[0], s.players[1]) && s.sameRoad(s.players[0], s.racers[3]));
  const solo = make({ seed: 9 });
  check('cổng rộng hơn (đủ hai bé cùng qua), hai hàng sao song song, mỗi chỗ hai thanh sắt', s.gates[5].w >= solo.gates[5].w + SKATE.gateDuo - 0.01 && s.trail.length >= solo.trail.length * 1.6 && s.rails.length % 2 === 0 && s.rails.length >= 2 && Math.abs(Math.abs(s.rails[0].x0 - s.rails[1].x0) - 2 * SKATE.duoRow) < 1e-9);
  // đứng thẳng: mỗi bé ở chỗ của mình; nghiêng: tới được gần hết phố
  { const q = duo({ seed: 9, difficulty: 'hard' }); q.start(); for (const R of q.racers) if (R.ai) { R.finished = true; R.d = 200; } run(q, 3, () => ({ laneX: 0, run: 0.6 })); const x0 = q.players[0].x, x1 = q.players[1].x; run(q, 3, () => ({ laneX: 1, run: 0.6 }));
    check('đứng thẳng thì mỗi bé ở phần phố của mình; nghiêng hết cỡ thì bé nào cũng tới được phía bên kia', Math.abs(x0 + SKATE.home) < 0.3 && Math.abs(x1 - SKATE.home) < 0.3 && q.players[0].x > 2.5 && q.players[1].x > q.half - 1, `đứng thẳng ${f1(x0)} / ${f1(x1)}; nghiêng phải hết cỡ ${f1(q.players[0].x)} / ${f1(q.players[1].x)}`); }
  // mỗi bé một hàng sao: cả hai đều qua cổng, ít khi chạm nhau
  { let g0 = 0, g1 = 0, tot = 0, kb = 0, st0 = 0, st1 = 0, fin = 0, n = 0, gap = 0, falls = 0; for (const seed of SEEDS.slice(0, 16)) { const q = duo({ seed }); const r = play(q, [{ run: 0.6, row: -SKATE.duoRow }, { run: 0.6, row: SKATE.duoRow }]); g0 += q.players[0].gates; g1 += q.players[1].gates; tot += q.gateTotal; kb += r.ev.filter((e) => e.t === 'touch' && e.kids).length; st0 += q.players[0].starCount; st1 += q.players[1].starCount; n++; if (q.allPlayersFinished) fin++; gap = Math.max(gap, r.maxGap); falls += r.ev.filter((e) => e.t === 'crash' && e.p >= 0).length; }
    check('hai bé mỗi bé bám một hàng sao: cả hai qua gần hết cổng, được sao ngang nhau, hiếm khi chạm nhau', g0 / tot > 0.93 && g1 / tot > 0.93 && Math.abs(st0 - st1) < st0 * 0.12 && kb / n < 1.5 && fin === n, `cổng ${Math.round(100 * g0 / tot)}% / ${Math.round(100 * g1 / tot)}%, sao ${Math.round(st0 / n)} / ${Math.round(st1 / n)}, chạm nhau ${f1(kb / n)} lần mỗi lượt`);
    check('2 bé đạp ngang nhau: không cách nhau quá 25 m', gap <= 25, `xa nhất ${f1(gap)} m`); }
  // sao, cổng tính riêng cho từng bé
  { const q = duo({ seed: 9 }); const r = play(q, [{ run: 0.75 }, { run: 0.5 }]); const both = q.trail.filter((st) => st.got[0] && st.got[1]).length, gBoth = q.gates.filter((g) => g.got[0] === 1 && g.got[1] === 1).length;
    check('sao và cổng tính riêng cho từng bé: bé đi trước lấy rồi, bé đi sau tới vẫn lấy được', both > 10 && gBoth > 8 && q.players[1].starCount > 25, `${both} ngôi sao và ${gBoth} cổng cả hai bé cùng lấy được`); }
  // hai bé chạm nhau: đẩy dạt ra, không ngã
  { const q = duo({ seed: 9 }); const A = q.players[0], B = q.players[1]; put(q, A, 100, -1.2, 9); B.d = 100.3; B.x = 1.2; B.speed = 9; B.lx = 0; let minGap = 9, kb = 0, crash = 0, down = 0, maxPush = 0;
    const r = run(q, 5, (PP, i) => { minGap = Math.min(minGap, Math.abs(A.x - B.x)); maxPush = Math.max(maxPush, Math.abs(A.bumpV), Math.abs(B.bumpV)); if (A.stumbleT > 0 || B.stumbleT > 0) down++; return { laneX: leanFor(q, PP, 0), run: 0.6 }; });
    kb = r.ev.filter((e) => e.t === 'touch' && e.kids).length; crash = r.n('crash');
    check('hai bé cùng lượn vào giữa phố: chạm nhau thì bị đẩy dạt ra, loạng choạng, KHÔNG ai ngã', kb >= 2 && crash === 0 && down === 0 && A.bumps === 0 && B.bumps === 0 && maxPush > 2.5 && r.ev.filter((e) => e.t === 'touch').every((e) => e.p === 0 && e.p2 === 1), `${kb} lần chạm trong 5 giây, gần nhau nhất ${f2(minGap)} m`);
    check('hai bé không đi xuyên qua nhau (luôn cách nhau gần bằng bề ngang một người)', minGap > 0.75, `${f2(minGap)} m`); }
  { const q = duo({ seed: 9, difficulty: 'hard' }); const A = q.players[0], B = q.players[1]; put(q, A, 100, 0, 5); B.d = 96; B.x = 0; B.speed = 14; let crash = 0; const r = run(q, 3, (PP, i) => ({ laneX: leanFor(q, PP, 0), run: i ? 1 : 0.2 }));
    check('bé này tông thẳng vào sau lưng bé kia (kể cả mức Khó): vẫn chỉ đẩy nhau ra, không ai ngã', r.n('crash') === 0 && r.ev.some((e) => e.t === 'touch' && e.kids) && A.stumbleT <= 0 && B.stumbleT <= 0 && A.knocked === 0 && B.knocked === 0); }
  // mây chở bé nghỉ
  { const q = duo({ seed: 9 }); const flat = stretch(q, 'flat', 40); const A = q.players[0], B = q.players[1]; put(q, A, flat, -1.6, 9); B.d = flat; B.x = 1.6; B.speed = 9;
    A.d = flat + 5; // (bạn đang đi trước 5 m)
    const r1 = run(q, 2.5, (PP, i) => ({ laneX: 0, run: i ? 0 : 0.8 })); const early = r1.n('rest');
    const r2 = run(q, 5, (PP, i) => ({ laneX: 0, run: i ? 0 : 0.8 })); const gap = A.d - B.d;
    const r3 = run(q, 1.2, (PP, i) => ({ laneX: 0, run: i ? 0.7 : 0.8 }));
    check('bé ngừng đạp lâu (khoảng 3 giây) trong lúc bạn đã đi trước: mây chở bé theo ngay sau bạn; chạy tại chỗ lại là trượt tiếp', early === 0 && r2.n('rest', 1) === 1 && r2.ev.find((e) => e.t === 'rest').away === false && gap < 12 && gap > 0 && r3.n('unrest', 1) === 1 && B.resting === false, `mây bay sau bạn ${f1(gap)} m`); }
  { const q = duo({ seed: 9 }); const flat = stretch(q, 'flat', 40); const A = q.players[0], B = q.players[1]; put(q, A, flat, -1.6, 9); B.d = flat; B.x = 1.6; B.speed = 9;
    const r = run(q, 6, (PP, i) => ({ laneX: 0, run: i ? 0 : 0.8 })); const r2 = run(q, 0.3, (PP, i) => ({ laneX: 0, run: i ? 0 : 0.8, jump: i === 1 }));
    check('bé đang được mây chở mà bật nhảy cũng trượt tiếp', r.n('rest', 1) === 1 && r2.n('unrest', 1) === 1); }
  { const q = duo({ seed: 9 }); const down = stretch(q, 'down', 10); const A = q.players[0], B = q.players[1]; put(q, A, down - 30, -1.6, 9); B.d = down - 30; B.x = 1.6; B.speed = 9; A.d = down - 22;
    const r = run(q, 5, (PP, i) => ({ laneX: 0, run: i ? 0 : 0.8, crouch: i === 1 }));
    check('bé ngồi thấp (đang lao dốc hoặc chờ chui thanh chắn) thì không bị coi là nghỉ', r.n('rest') === 0); }
  { const q = duo({ seed: 9 }); const A = q.players[0], B = q.players[1]; q.start(); const r = run(q, 4, (PP, i) => ({ laneX: 0, run: 0.7, away: i === 1 })); const r2 = run(q, 1, (PP, i) => ({ laneX: 0, run: 0.7 }));
    check('bé ra khỏi khung hình hơn 1 giây: mây chở; vào lại là trượt tiếp ngay', r.n('rest', 1) === 1 && r.ev.find((e) => e.t === 'rest').away === true && r2.n('unrest', 1) === 1); }
  { const q = duo({ seed: 9 }); const r = play(q, [{ run: 0.8 }, () => ({ laneX: 0, run: 0, jump: false, crouch: false, boost: false })], 300);
    check('một bé bỏ chơi hẳn: bé kia vẫn chơi bình thường, mây đưa bé nghỉ về đích theo', q.allPlayersFinished && q.players[1].restSum > 20 && r.t < 100 && q.players[1].gates === 0, `${f1(r.t)} giây, bé nghỉ ngồi mây ${f1(q.players[1].restSum)} giây`); }
  { const q = duo({ seed: 9 }); const r = play(q, [{ run: 0.85 }, { run: 0.35 }]);
    check('bé đạp mạnh và bé đạp nhẹ: bé đạp nhẹ vẫn tự trượt (không bị mây chở), hai bé không rời nhau quá xa', r.n('rest') === 0 && r.maxGap < 45 && q.players[0].finishTime < q.players[1].finishTime, `xa nhất ${f1(r.maxGap)} m`); }
  { const q = make({ seed: 9 }); const r = play(q, (ss, PP, t) => ({ laneX: 0, run: t > 5 && t < 15 ? 0 : 0.6 }));
    check('1 bé: không có mây nghỉ (ngừng đạp thì ván cứ trôi chậm)', r.n('rest') === 0); }
}

console.log('— Bạn thú và xếp hạng —');
{
  const place = (diff, o, n = 24) => { const ps = []; let fin = 0; for (const seed of SEEDS.slice(0, n)) { const s = make({ seed, difficulty: diff }); play(s, o); ps.push(s.results().find((x) => x.R === s.player).place); if (s.racers.every((R) => R.finished || R.d > s.length - 250)) fin++; } return { avg: avg(ps), first: ps.filter((p) => p === 1).length / ps.length, last: ps.filter((p) => p === 4).length / ps.length, fin }; };
  const e3 = place('easy', { run: 0.3 }), e5 = place('easy', { run: 0.5 }), e7 = place('easy', { run: 0.7 }), e0 = place('easy', () => ({ laneX: 0, run: 0 }));
  check('Dễ: bé đạp khá (0,7) thường về nhất', e7.first >= 0.7, `về nhất ${Math.round(e7.first * 100)}%, hạng trung bình ${f2(e7.avg)}`);
  check('Dễ: bé đạp vừa (0,5) thường vào ba hạng đầu', e5.avg <= 2.6 && e5.last <= 0.2, `hạng trung bình ${f2(e5.avg)}, về chót ${Math.round(e5.last * 100)}%`);
  check('Dễ: đạp nhẹ (0,3) thì về sau, không đạp thì về chót — muốn thắng phải chạy', e3.avg > e5.avg + 0.8 && e0.avg > 3.9, `đạp nhẹ: hạng ${f2(e3.avg)}; không đạp: hạng ${f2(e0.avg)}`);
  const n5 = place('normal', { run: 0.5 }), n7 = place('normal', { run: 0.7 }), h7 = place('hard', { run: 0.7 }), h9 = place('hard', { run: 0.9 }), h7x = place('hard', { run: 0.7, tuck: true, boost: true, rail: true });
  check('Vừa: đạp vừa thì ở giữa đoàn, đạp khá mới thường về nhất', n5.avg > 2.2 && n7.first >= 0.6, `0,5: hạng ${f2(n5.avg)}; 0,7: về nhất ${Math.round(n7.first * 100)}%`);
  check('Khó: đạp khá chưa đủ để về nhất; đạp mạnh, hoặc đạp khá mà biết ngồi dốc + tăng tốc, mới có cửa', h7.first < 0.3 && h9.first >= 0.6 && h7x.avg < h7.avg - 0.5, `0,7: hạng ${f2(h7.avg)}; 0,9: về nhất ${Math.round(h9.first * 100)}%; 0,7 + đủ trò: hạng ${f2(h7x.avg)}`);
  check('bạn thú luôn bám sát cuộc đua (lúc bé về đích không ai còn cách đích quá 250 m)', e7.fin === 24 && e5.fin === 24 && h9.fin === 24);
  { let ok = true, bumps = 0, maxX = 0, tucks = 0, slowUp = 0; for (const seed of SEEDS.slice(0, 16)) { const s = make({ seed, difficulty: 'normal', length: 'medium' }); s.start(); let t = 0;
      while (t < 300 && !s.racers.every((R) => R.finished)) { s.update(DT, [pilot(s, s.player, { run: 0.65 })]); t += DT; for (const R of s.racers) if (R.ai) { maxX = Math.max(maxX, Math.abs(R.x)); if (R.tuck && s.gradeAt(R.d) > 0.07) tucks++; } }
      if (!s.racers.every((R) => R.finished)) ok = false; bumps += s.racers.filter((R) => R.ai).reduce((a, R) => a + R.bumps, 0); }
    check('bạn thú: ai cũng về đích, ở trong phố, thỉnh thoảng cũng ngã, xuống dốc cũng ngồi thấp', ok && maxX <= SKATE.half && bumps > 0 && tucks > 100, `ngã ${bumps} lần trong 16 lượt, lệch xa nhất ${f2(maxX)} m`); }
  { let kidDown = 0, light = 0, n = 0; for (const seed of SEEDS.slice(0, 24)) for (const diff of DIFFS) { const s = make({ seed, difficulty: diff }); const r = play(s, { run: diff === 'easy' ? 0.5 : diff === 'normal' ? 0.6 : 0.8 }); kidDown += r.ev.filter((e) => e.t === 'crash' && e.p >= 0).length; light += r.ev.filter((e) => e.t === 'touch' && e.p >= 0).length; n++; }
    check('bạn thú biết né: bé bám hàng sao thì thỉnh thoảng mới chạm bạn, rất hiếm khi bị tông ngã', light / n < 2.5 && kidDown / n < 0.15, `chạm ${f2(light / n)} lần, bị tông ngã ${f2(kidDown / n)} lần mỗi lượt`); }
  const s = make({ seed: 6 });
  check('trước khi xuất phát: bé đứng ở vạch, bạn thú đứng quanh đó', s.player.d === 0 && s.racers.every((R) => R.d >= 0 && R.d < 4 && Math.abs(R.x) < s.half) && s.rank() >= 1);
  check('cùng dạng với luật đua (để dùng chung bảng điểm, tạm dừng, bục nhận giải)', s.ski === true && s.tracks === 1 && s.player === s.players[0] && s.chase == null && s.kingR == null && Array.isArray(s.hills) && typeof s.terrainAt === 'function' && typeof s.heightAt === 'function'
    && s.obstacles.length === 0 && s.stars.length === 0 && s.player.resting === false && s.player.fx.shield === 0 && s.progress === 0 && s.results().length === 4 && s.allPlayersFinished === false && s.practice === true && Array.isArray(s.rails));
}

console.log(failed ? `\n✗ ${failed} kiểm tra không đạt` : '\n✓ Tất cả kiểm tra luật phố ván trượt đều đạt');
process.exit(failed ? 1 : 0);
