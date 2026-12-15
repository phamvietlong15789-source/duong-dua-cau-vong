// Kiểm tra luật màn Hồ Câu Cá bằng người chơi mô phỏng (không cần camera, không cần đồ hoạ)
import { Fishing, POND, SP } from '../src/game/fishing.js';

// kiểu chơi: react = giây phản xạ khi phao chìm · pow = lực quăng · stopRun = có dừng tay khi cá vùng không · reel = mức quay
function play({ diff = 'easy', length = 'short', players = 1, guide = true, seed = 5, style }) {
  const G = new Fishing({ players, length, difficulty: diff, seed, guide });
  const st = G.players.map(() => ({ biteT: -1, runT: -1, castWait: 0.8 }));
  const log = { ev: {}, t: 0, guideT: 0, phases: new Set() };
  const dt = 1 / 30;
  let rs = seed * 7 + 1;
  const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  for (let f = 0; f < 30 * 600 && !G.done; f++) {
    const inp = G.players.map((P, i) => {
      const s = st[i], S = typeof style === 'function' ? style(i) : style;
      const c = { up: false, aim: 0, cast: null, hook: false, reel: 0 };
      if (S.idle) return c;
      if (P.phase === 'ready') {
        s.castWait -= dt; c.up = s.castWait < 0.5;
        if (s.castWait <= 0) { c.cast = { pow: typeof S.pow === 'function' ? S.pow(rnd) : S.pow, aim: (rnd() - 0.5) * 1.6 }; s.castWait = 1.0; }
      } else if (P.phase === 'bite') {
        if (s.biteT < 0) s.biteT = 0;
        s.biteT += dt;
        if (s.biteT >= S.react) { c.hook = true; s.biteT = -1; }
      } else if (P.phase === 'fight') {
        const running = P.run && P.run.t >= 0;
        if (running) { s.runT = s.runT < 0 ? 0 : s.runT + dt; } else s.runT = -1;
        c.reel = running && S.stopRun && s.runT > (S.lag || 0.3) ? 0 : S.reel;
      } else if (P.phase === 'wait' && S.earlyHook && P.target && P.target.st === 'nibble') c.hook = rnd() < 0.05;
      if (P.phase !== 'bite') s.biteT = -1;
      return c;
    });
    for (const e of G.update(dt, inp)) log.ev[e.t] = (log.ev[e.t] || 0) + 1;
    for (const P of G.players) log.phases.add(P.phase);
    log.t += dt;
    if (G.guide) log.guideT += dt;
  }
  return { G, log };
}

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };
const sum = (P) => `${P.count} cá, ${P.stars} sao, ${P.junk} rác, hụt ${P.misses}, đứt ${P.snaps}, to nhất ${P.best ? P.best.name + ' ' + P.best.cm + ' cm' : '—'}`;
const good = { pow: (r) => 0.25 + r() * 0.75, react: 0.6, stopRun: true, reel: 0.8 };

console.log('== Bé chơi khá (Dễ, lượt ngắn 90 giây) ==');
{
  const { G, log } = play({ style: good });
  const P = G.players[0];
  check('Lượt kết thúc đúng giờ', G.done && log.t - log.guideT < 90 + 16, `tổng ${log.t.toFixed(0)} giây, trong đó lượt tập ${log.guideT.toFixed(0)} giây`);
  check('Lượt tập: bắt được con đầu tiên rồi mới tính giờ', log.ev.guideDone === 1 && log.guideT < 25);
  check('Câu được nhiều cá, không đứt dây ở mức Dễ', P.count >= 4 && P.snaps === 0, sum(P));
  check('Đi qua đủ các bước: quăng → chờ → cắn → kéo → khoe', ['ready', 'fly', 'wait', 'bite', 'fight', 'show', 'end'].every((p) => log.phases.has(p)));
}
console.log('== Quăng gần / quăng xa (Dễ, lượt dài, 6 lượt mỗi kiểu) ==');
{
  const avg = (pow) => {
    let cm = 0, n = 0, stars = 0, cnt = 0;
    for (let s = 1; s <= 6; s++) { const { G } = play({ style: { ...good, pow }, length: 'long', seed: s * 13, guide: false }); const P = G.players[0]; for (const c of P.list) if (!c.junk && !c.chest) { cm += c.cm; n++; } stars += P.stars; cnt += P.count; }
    return { cm: cm / Math.max(1, n), stars: stars / 6, cnt: cnt / 6 };
  };
  const near = avg(0.15), far = avg(0.95);
  check('Quăng xa thì cá to hơn hẳn', far.cm > near.cm * 1.5, `gần: ${near.cm.toFixed(0)} cm · xa: ${far.cm.toFixed(0)} cm`);
  check('Quăng xa được nhiều sao hơn dù ít con hơn', far.stars > near.stars, `gần: ${near.cnt.toFixed(1)} con / ${near.stars.toFixed(0)} sao · xa: ${far.cnt.toFixed(1)} con / ${far.stars.toFixed(0)} sao`);
}
console.log('== Bé nhỏ phản xạ chậm, cá vùng vẫn quay (Dễ) ==');
{
  const { G, log } = play({ style: { pow: 0.4, react: 2.2, stopRun: false, reel: 0.5 }, seed: 9 });
  const P = G.players[0];
  check('Vẫn câu được cá, không bao giờ mất cá vì đứt dây', P.count >= 3 && P.snaps === 0, sum(P) + `, căng dây ${log.ev.strain || 0} lần`);
}
console.log('== Cùng kiểu chơi ẩu ở mức Vừa và Khó ==');
{
  const a = play({ style: { pow: 0.7, react: 1.0, stopRun: false, reel: 0.9 }, diff: 'normal', seed: 3, length: 'long' });
  const e = play({ style: { pow: 0.5, react: 0.6, stopRun: true, reel: 0.8, earlyHook: true }, diff: 'normal', seed: 4, length: 'long' });
  check('Mức Vừa: giật sớm lúc cá mới rỉa thì cá chạy mất', (e.log.ev.early || 0) >= 2, `giật sớm ${e.log.ev.early || 0} lần, ${sum(e.G.players[0])}`);
  const b = play({ style: { pow: 0.7, react: 1.6, stopRun: false, reel: 0.9 }, diff: 'hard', seed: 3, length: 'long' });
  check('Mức Vừa: cá vùng mà vẫn quay thì có lúc đứt dây', a.G.players[0].snaps >= 1, sum(a.G.players[0]));
  check('Mức Khó: giật chậm thì hụt cá', b.G.players[0].misses >= 2, sum(b.G.players[0]));
  const c = play({ style: good, diff: 'hard', seed: 3, length: 'long' });
  check('Mức Khó mà chơi đúng cách thì vẫn câu tốt', c.G.players[0].count >= 8 && c.G.players[0].snaps === 0, sum(c.G.players[0]));
}
console.log('== Bé đứng im không làm gì ==');
{
  const { G, log } = play({ style: { idle: true } });
  const P = G.players[0];
  check('Lượt tập tự làm giúp từng bước, game không kẹt', G.done && log.ev.assist >= 2 && P.count >= 1, `giúp ${log.ev.assist} lần, lượt tập ${log.guideT.toFixed(0)} giây, tổng ${log.t.toFixed(0)} giây`);
}
console.log('== 2 bé cùng câu ==');
{
  const { G, log } = play({ players: 2, style: (i) => (i ? { pow: 0.3, react: 1.5, stopRun: false, reel: 0.5 } : good), seed: 21, length: 'medium' });
  const [A, B] = G.players;
  check('Cả hai bé đều câu được, mỗi bé một nửa hồ', A.count >= 5 && B.count >= 3 && A.list.length + B.list.length > 8, `trái: ${sum(A)} | phải: ${sum(B)}`);
  check('Phao của mỗi bé ở đúng nửa hồ của mình', A.zone[1] < 0 && B.zone[0] > 0 && A.fish.every((f) => f.x < 0.3) && B.fish.every((f) => f.x > -0.3));
  check('Kết thúc khi hết giờ (đợi bé đang kéo dở)', G.done && log.t < 150 + 60);
}
console.log('== Chơi lại (không có lượt tập) ==');
{
  const { G, log } = play({ style: good, guide: false, seed: 77 });
  check('Tính giờ ngay, hết giờ thì dừng', G.done && !log.ev.guideDone && log.t < 90 + 16, `${log.t.toFixed(0)} giây, ${sum(G.players[0])}`);
}
console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nLUẬT CÂU CÁ: TẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
