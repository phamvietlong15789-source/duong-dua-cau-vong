// Kiểm tra luật đua 2 bé khi một bé dừng chạy (bản 2.2, tốc độ mây sửa ở bản 2.4): bé đứng yên lâu (hoặc ra khỏi khung hình)
// trong lúc bạn còn chạy thì được mây chở theo sau bạn; mây không lao lên đuổi bạn (ở gần thì chậm hơn bạn một chút, giữ cách
// bạn chừng 10 m); bạn chạy hết sức, không bị giữ lại; chạy tại chỗ lại là vào lại cuộc đua.
import { Race, REST, MIN_SPEED, FULL } from '../src/game/race.js';

const DT = 1 / 30;
let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info !== undefined && info !== '' ? '  ' + info : '')); };
const defs = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Bé ' + (i + 1) }));
const rivals = [{ id: 'r1', name: 'R1' }, { id: 'r2', name: 'R2' }];

// "bé tự lái": chạy hết sức, nhảy qua khúc gỗ, ngồi chui cổng, tránh hộp (như đối thủ máy chơi giỏi)
function pilot(race, P, run = 1) {
  let lane = P.lane, jump = false, crouch = false;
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
  return { lane, run, jump: run > 0 && jump, crouch: run > 0 && crouch, boost: false };
}

// chạy một cuộc đua; plan(t, i) → 'run' | 'stop' | 'away' | số (sức chạy 0..1) cho bé i ở giây thứ t
function simulate({ n = 2, plan, secs = 120, length = 'medium', chase = false, seed = 11, hook = null }) {
  const race = new Race({ length, difficulty: 'easy', seed, playerDefs: defs(n), rivalDefs: rivals, chase });
  race.start();
  const log = { ev: [], samples: [], race };
  for (let f = 0; f <= secs / DT; f++) {
    const t = f * DT;
    if (hook) hook(t, race);
    const inputs = race.players.map((P, i) => {
      const what = plan(t, i);
      if (what === 'stop') return { lane: P.lane, run: 0, jump: false, crouch: false, boost: false };
      if (what === 'away') return { lane: P.lane, run: 0, jump: false, crouch: false, boost: false, away: true };
      return pilot(race, P, typeof what === 'number' ? what : 1);
    });
    const bumps = race.players.map((P) => P.bumps), stars = race.players.map((P) => P.starCount);
    const ev = race.update(DT, inputs);
    for (const e of ev) if (e.t === 'rest' || e.t === 'unrest' || e.t === 'caught' || e.t === 'finish') log.ev.push({ ...e, at: +t.toFixed(2) });
    log.samples.push({ t, P: race.players.map((P, i) => ({ d: P.d, v: P.speed, y: P.y, lane: P.lane, resting: P.resting, bump: P.bumps > bumps[i], star: P.starCount > stars[i], fin: P.finished })) });
    if (race.allPlayersFinished && log.ev.filter((e) => e.t === 'finish').length >= n) { for (let k = 0; k < 60; k++) race.update(DT, inputs); break; }
  }
  return log;
}
const between = (L, a, b) => L.samples.filter((s) => s.t >= a && s.t < b);
const avg = (arr) => arr.reduce((x, y) => x + y, 0) / Math.max(1, arr.length);
// mây nhanh nhất bằng bao nhiêu lần tốc độ của bé đang chạy (so với lúc bé đó chạy nhanh nhất trong 1 giây vừa qua)
function cloudRatio(L, a, b) {
  let worst = 0;
  L.samples.forEach((s, k) => {
    if (s.t < a || s.t >= b || !s.P[1].resting) return;
    const recent = L.samples.slice(Math.max(0, k - 30), k + 1).map((x) => x.P[0].v);
    worst = Math.max(worst, s.P[1].v / Math.max(1, ...recent));
  });
  return worst;
}
// khoảng cách (bạn − bé nghỉ) giảm nhiều nhất bao nhiêu mét trong 2 giây — mây lao lên đuổi thì giảm rất nhanh
function maxClose(L, a, b) {
  const S = between(L, a, b).filter((s) => s.P[1].resting);
  let worst = 0;
  for (let k = 0; k < S.length; k++) {
    const j = S.findIndex((x) => x.t >= S[k].t + 2);
    if (j < 0) break;
    worst = Math.max(worst, (S[k].P[0].d - S[k].P[1].d) - (S[j].P[0].d - S[j].P[1].d));
  }
  return worst;
}

console.log('\n== Bé phải dừng hẳn ở giây 10, bé trái vẫn chạy ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && t >= 10 && t < 40 ? 'stop' : 'run') });
  const rest = L.ev.find((e) => e.t === 'rest' && e.p === 1);
  check('Bé phải được lên mây sau 2,5 giây đứng yên (thêm ~1 giây camera nhận ra bé dừng)', rest && rest.at > 12 && rest.at < 13.5, rest ? `lúc ${rest.at} giây` : 'không lên mây');
  check('Bé trái không bao giờ lên mây', !L.ev.some((e) => e.t === 'rest' && e.p === 0));
  const base = avg(between(L, 4, 10).map((s) => s.P[0].v));
  const during = avg(between(L, 16, 40).map((s) => s.P[0].v));
  check('Bé trái chạy hết sức, không bị giữ lại chờ bạn', during > 0.85 * base && during > 10, `trước ${base.toFixed(1)} m/giây · lúc bạn nghỉ ${during.toFixed(1)} m/giây (bản cũ ~3 m/giây)`);
  const ratio = cloudRatio(L, 0, 40);
  check('Mây không lao lên đuổi bạn: không lúc nào nhanh hơn bé đang chạy quá 10% (bản 2.3: gần gấp đôi)', ratio <= 1.1, `nhanh nhất ${(ratio * 100).toFixed(0)}% tốc độ bé trái`);
  const close = maxClose(L, 0, 40);
  check('Bé nghỉ không được kéo lên gần bạn (khoảng cách giảm dưới 5 m trong 2 giây bất kỳ; bản 2.3: 15–20 m)', close < 5, `giảm nhiều nhất ${close.toFixed(1)} m / 2 giây`);
  const gaps = between(L, 17, 40).map((s) => s.P[0].d - s.P[1].d);
  const end = gaps[gaps.length - 1];
  check('Mây ở sau bé trái, không bao giờ vượt; xa nhất dưới 28 m nên camera thấy cả hai (camera lùi được tới 30 m)', Math.min(...gaps) >= 1.45 && Math.max(...gaps) < 28, `${Math.min(...gaps).toFixed(1)}–${Math.max(...gaps).toFixed(1)} m`);
  check('Nghỉ lâu thì mây giữ cách bé trái chừng 10 m (8–13 m)', end >= 8 && end <= 13, `cuối lúc nghỉ: ${end.toFixed(1)} m`);
  const ride = between(L, 17, 40).map((s) => s.P[1]);
  check('Bé trên mây không va vật cản, không nhặt sao', !ride.some((p) => p.bump || p.star));
  check('Bé trên mây bay cao khỏi mặt đường', ride.every((p) => p.y > 0.7), `${Math.min(...ride.map((p) => p.y)).toFixed(2)} m`);
  // mây không đi xuyên hộp quà / cổng chắn: lúc ngang qua vật cản ở làn mình thì mây đã ở trên cao
  const R = L.race; // (bản 2.5: so với làn của bé đúng lúc đó, không phải làn lúc hết cuộc đua)
  let through = 0, over = 0;
  for (const s of between(L, 17, 40)) {
    const p = s.P[1];
    for (const o of R.obstacles) if (o.type !== 'log' && Math.abs(o.d - p.d) < 0.6 && (o.lane === FULL || o.lane === p.lane)) { if (p.y < 1.9) through++; else over++; }
  }
  check('Gặp hộp quà, cổng chắn thì mây bay vọt qua, không đi xuyên', over > 0 && through === 0, `vượt qua ${over} khung hình, đi xuyên ${through}`);
  const back = L.ev.find((e) => e.t === 'unrest' && e.p === 1);
  check('Chạy tại chỗ lại là vào lại cuộc đua ngay (dưới 0,6 giây)', back && back.at >= 40 && back.at < 40.6, back ? `lúc ${back.at} giây` : 'chưa vào lại');
  const land = between(L, 40, 42).find((s) => !s.P[1].resting && s.P[1].y <= 0.01);
  check('Vào lại thì mây hạ xuống, bé đáp xuống đường trong 1 giây', land && land.t < 41.2, land ? `đáp lúc ${land.t.toFixed(2)} giây` : 'chưa đáp');
  const after = between(L, 40, 46).map((s) => s.P[1]);
  check('Vừa vào lại không bị va vật cản ngay (được che chắn một chút)', !between(L, 40, 41.8).some((s) => s.P[1].bump));
  check('Vào lại rồi bé chạy tiếp bình thường', avg(after.slice(-60).map((p) => p.v)) > 9, `${avg(after.slice(-60).map((p) => p.v)).toFixed(1)} m/giây`);
  const fin = L.ev.filter((e) => e.t === 'finish').map((e) => e.p);
  // vào lại rồi thì đua tiếp như bình thường (có trợ lực đuổi kịp như cũ) nên ai về trước cũng được
  check('Cả hai bé đều về đích', fin.length === 2, JSON.stringify(fin));
  const near = between(L, 47, 60).map((s) => Math.abs(s.P[0].d - s.P[1].d));
  check('Vào lại rồi hai bé chạy gần nhau như cũ', Math.max(...near) < 6, `cách nhau tối đa ${Math.max(...near).toFixed(1)} m`);
  check('Đếm được thời gian nghỉ (~27 giây)', Math.abs(L.race.players[1].restSum - 27.3) < 1.5, `${L.race.players[1].restSum.toFixed(1)} giây`);
}

console.log('\n== Bé phải dừng hẳn tới cuối cuộc đua ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && t >= 8 ? 'stop' : 'run'), length: 'short' });
  const fin = L.ev.filter((e) => e.t === 'finish');
  check('Bé nghỉ được mây chở về đích, sau bạn (không thắng nhờ mây)', fin.length === 2 && fin[0].p === 0 && fin[1].p === 1, JSON.stringify(fin.map((e) => [e.p, e.at])));
  const P = L.race.players;
  check('Về đích sau bạn ít nhất 0,2 giây', P[1].finishTime > P[0].finishTime + 0.2, `${P[0].finishTime.toFixed(1)} / ${P[1].finishTime.toFixed(1)} giây`);
  check('Xếp hạng: bé nghỉ đứng sau bé chạy', L.race.rank(P[1]) > L.race.rank(P[0]), `hạng ${L.race.rank(P[0])} và ${L.race.rank(P[1])}`);
  check('Bạn về đích rồi thì mây đưa bé về đích trong ít giây', P[1].finishTime - P[0].finishTime < 4, `sau bạn ${(P[1].finishTime - P[0].finishTime).toFixed(1)} giây`);
  const Lz = simulate({ plan: (t, i) => (i === 1 && t >= 8 ? 'stop' : 'run'), length: 'short', chase: true });
  const fz = Lz.ev.filter((e) => e.t === 'finish');
  check('Trốn Zombie (bạn dừng hẳn sau vạch đích): mây vẫn đưa bé nghỉ qua vạch đích', fz.length === 2 && fz[1].p === 1, JSON.stringify(fz.map((e) => [e.p, e.at])));
}

console.log('\n== Bé dừng khi đang ở xa sau bạn (25 m) ==');
{
  let moved = false;
  const L = simulate({
    plan: (t, i) => (i === 1 && t >= 10 ? 'stop' : 'run'), secs: 40,
    hook: (t, race) => { const [A, B] = race.players; if (!moved && B.resting) { B.d = A.d - 25; moved = true; } },
  });
  const rest = L.ev.find((e) => e.t === 'rest' && e.p === 1);
  const g0 = between(L, rest.at + 0.1, rest.at + 0.2)[0], g1 = between(L, rest.at + 8, rest.at + 8.1)[0];
  const d0 = g0.P[0].d - g0.P[1].d, d1 = g1.P[0].d - g1.P[1].d;
  check('Mây không lao lên kéo bé lại gần bạn, chỉ nhích lại rất chậm (dưới 1 m/giây; bản 2.3: về sát 4 m trong ~2,5 giây)', d0 - d1 < 8 && d1 > 12, `${d0.toFixed(1)} m → sau 8 giây ${d1.toFixed(1)} m`);
  const ratio = cloudRatio(L, rest.at, 40);
  check('Không lúc nào nhanh hơn bé đang chạy quá 10%', ratio <= 1.1, `nhanh nhất ${(ratio * 100).toFixed(0)}%`);
}

console.log('\n== Bé đang dẫn trước thì dừng ==');
{
  // bé phải chạy hết sức, bé trái chạy vừa sức → bé phải dẫn; rồi bé phải dừng
  const L = simulate({ plan: (t, i) => (i === 1 ? (t >= 12 ? 'stop' : 'run') : 0.55), secs: 60 });
  const at12 = between(L, 11.9, 12)[0];
  check('Lúc dừng bé phải đang dẫn trước', at12 && at12.P[1].d > at12.P[0].d, at12 ? `dẫn ${(at12.P[1].d - at12.P[0].d).toFixed(1)} m` : '');
  const rest = L.ev.find((e) => e.t === 'rest' && e.p === 1);
  check('Bé phải vẫn được lên mây', !!rest, rest ? `lúc ${rest.at} giây` : '');
  const late = between(L, 30, 60).filter((s) => s.P[1].resting);
  check('Mây đứng chờ cho bạn vượt rồi bay sau lưng bạn, không bao giờ vượt bạn', late.length > 0 && late.every((s) => s.P[1].d <= s.P[0].d - 1.4), late.length ? `cách ${Math.min(...late.map((s) => s.P[0].d - s.P[1].d)).toFixed(1)} m trở lên` : '');
}

console.log('\n== Cả hai bé cùng dừng ==');
{
  const L = simulate({ plan: (t) => (t >= 10 && t < 30 ? 'stop' : 'run'), secs: 35 });
  check('Không bé nào lên mây (cả hai đều đứng yên thì chờ nhau như cũ)', !L.ev.some((e) => e.t === 'rest'));
  const v = avg(between(L, 16, 30).flatMap((s) => s.P.map((p) => p.v)));
  check('Cả hai chậm lại như đi bộ', v < MIN_SPEED * 1.6, `${v.toFixed(1)} m/giây`);
}

console.log('\n== Một bé đứng yên, bé kia cũng dừng sau đó ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 ? (t >= 10 ? 'stop' : 'run') : t >= 25 && t < 35 ? 'stop' : 'run'), secs: 50 });
  check('Chỉ bé dừng trước lên mây; bé dừng sau không lên mây', L.ev.filter((e) => e.t === 'rest').every((e) => e.p === 1));
  const s = between(L, 28, 35).filter((x) => x.P[1].resting);
  check('Bạn dừng thì mây cũng chậm theo, vẫn ở sau lưng bạn', s.length > 0 && s.every((x) => x.P[1].d < x.P[0].d), s.length ? `cách ${(s[s.length - 1].P[0].d - s[s.length - 1].P[1].d).toFixed(1)} m` : '');
}

console.log('\n== Bé ra khỏi khung hình khi bạn còn chạy ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && t >= 10 && t < 20 ? 'away' : 'run'), secs: 30 });
  const rest = L.ev.find((e) => e.t === 'rest' && e.p === 1);
  check('Ra khỏi khung hình 1 giây là lên mây (không phải dừng cả cuộc đua)', rest && rest.away && rest.at > 10.9 && rest.at < 11.4, rest ? `lúc ${rest.at} giây` : '');
  const back = L.ev.find((e) => e.t === 'unrest' && e.p === 1);
  check('Quay lại chạy là vào lại', back && back.at >= 20 && back.at < 20.6, back ? `lúc ${back.at} giây` : '');
  const L2 = simulate({ plan: (t, i) => (i === 1 && t >= 10 && t < 20 ? 'away' : t >= 9 && t < 20 ? 'stop' : 'run'), secs: 25 });
  check('Bạn cũng đang đứng yên thì không lên mây (game tạm dừng như cũ)', !L2.ev.some((e) => e.t === 'rest'));
}

console.log('\n== Đứng nghỉ ngắn (dưới 2 giây) ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && ((t >= 10 && t < 11.8) || (t >= 20 && t < 21.5)) ? 'stop' : 'run'), secs: 30 });
  check('Dừng ngắn để thở thì không lên mây', !L.ev.some((e) => e.t === 'rest'));
}

console.log('\n== Chạy rất chậm (vẫn đang chạy) ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && t >= 10 ? 0.25 : 'run'), secs: 40 });
  check('Bé vẫn chạy (dù chậm) thì không lên mây', !L.ev.some((e) => e.t === 'rest'));
}

console.log('\n== Một bé chơi ==');
{
  const L = simulate({ n: 1, plan: (t) => (t >= 10 && t < 30 ? 'stop' : 'run'), secs: 35 });
  check('Chơi một mình thì không bao giờ lên mây', !L.ev.some((e) => e.t === 'rest'));
}

console.log('\n== Trốn Zombie, bé phải dừng ==');
{
  const L = simulate({ plan: (t, i) => (i === 1 && t >= 10 && t < 45 ? 'stop' : 'run'), secs: 60, chase: true });
  const rest = L.ev.find((e) => e.t === 'rest' && e.p === 1);
  check('Bé phải được lên mây', !!rest, rest ? `lúc ${rest.at} giây` : '');
  const caught = L.ev.filter((e) => e.t === 'caught' && e.p === 1 && e.at > (rest ? rest.at : 99) && e.at < 45);
  check('Zombie không bắt được bé đang ngồi mây', caught.length === 0, JSON.stringify(caught));
  const C = L.race.chase[1];
  check('Đàn zombie vẫn ở phía sau bé', C.gap > 0, `${C.gap.toFixed(1)} m`);
}

console.log('\n== Trước khi xuất phát ==');
{
  const race = new Race({ length: 'short', difficulty: 'easy', seed: 3, playerDefs: defs(2), rivalDefs: rivals });
  const ev = [];
  for (let f = 0; f < 6 / DT; f++) ev.push(...race.update(DT, [{ lane: 0, run: 1 }, { lane: 0, run: 0 }]));
  check('Lúc đếm ngược / tập thử chưa có ai lên mây', !ev.some((e) => e.t === 'rest') && !race.players[1].resting);
}
console.log('\n(REST = ' + JSON.stringify(REST) + ')');
console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nTẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
