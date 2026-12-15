// Kiểm tra luật màn Sân Khấu Nhảy ở ba mức (Dễ / Vừa / Khó) bằng người chơi mô phỏng, và bộ nhận tư thế tay chân bằng hình que mẫu
import { Dance, buildShow, LEVELS } from '../src/game/dance.js';
import { MOVES, NEW_MOVES, moveQ, poseFlags, keyFlags } from '../src/game/dancemoves.js';
import { stickPoints } from '../src/game/tutorial.js';

let fail = 0;
const check = (name, ok, info) => { if (!ok) fail++; console.log((ok ? '  ✓ ' : '  ✗ ') + name + (info ? '  ' + info : '')); };
const blank = () => ({ present: true, run: 0, laneX: 0, lane: 0, crouch: false, handsUp: false, air: false, jumped: false, flags: {} });
function inputFor(moves, viaPose) {
  const c = blank();
  for (const m of moves || []) {
    if (m === 'up') c.handsUp = true;
    else if (m === 'left') { c.laneX = -0.7; c.lane = -1; } else if (m === 'right') { c.laneX = 0.7; c.lane = 1; }
    else if (m === 'squat') c.crouch = true;
    else if (m === 'jump') c.air = true;
    else if (m === 'stomp') c.run = 0.9;
    else if (!viaPose) c.flags[m] = true;
  }
  if (viaPose) c.flags = poseFlags(stickPoints(moveQ(moves), 4 / 3)); // đi qua bộ nhận tư thế thật
  return c;
}
// style: when = làm động tác sau khi ô bắt đầu bao nhiêu phách · free = có nhảy lúc tự do không · still = có đứng im lúc nhạc dừng không
function play(level, { when = 0.4, hold = 0.9, free = true, still = true, memo = true, viaPose = false, n = 1, length = 'short', seed = 11, music = null, wrong = false } = {}) {
  const D = new Dance({ players: n, length, seed, music, level });
  const ev = {};
  const dt = 1 / 30;
  for (let t = 0; t < D.length + 1 && !D.done; t += dt) {
    const b = t / D.spb, s = D.sectionAt(b);
    const inp = [];
    for (let i = 0; i < n; i++) {
      let c = blank();
      // ô động tác mà lúc này bé đang "làm" (làm trễ thì là ô trước, có thể đã sang đoạn sau)
      const f = when == null ? null : D.show.secs.find((x) => x.type === 'follow' && b >= x.b0 && b < x.b1 + 1.5);
      const sl = f ? f.slots.find((q) => b - f.b0 >= q.b + when && b - f.b0 < q.b + when + hold) : null;
      if (sl) { c = inputFor(wrong ? [] : sl.moves, viaPose); if (wrong) c.run = 0.5; } // làm sai: chỉ lắc lư tại chỗ
      else if (s && (s.type === 'free' || s.type === 'intro' || s.type === 'pose')) c.run = free ? 0.6 : 0;
      else if (s && s.type === 'freeze') c.run = still ? 0 : 0.7;
      else if (s && s.type === 'memo' && memo) {
        const lb = b - s.b0 - 8;
        if (lb >= 0.5) { const k = Math.floor((lb - 0.5) / 3); if (k < 3 && (lb - 0.5) % 3 < 1.2) c = inputFor([s.memo[memo === 'rev' ? 2 - k : k]], viaPose); }
      }
      inp.push(c);
    }
    for (const e of D.update(t, dt, inp)) ev[e.t] = (ev[e.t] || 0) + 1;
  }
  return { D, ev, P: D.players[0] };
}
const sum = (P) => `${P.stars} sao, động tác ${P.moves}/${P.movesTotal}, đúng nhịp ${P.onBeat}, đứng im ${P.freezeOk}/${P.freezeTotal}, nhớ bài ${P.memoFull}/${P.memoTotal}`;

console.log('== Bộ nhận tư thế tay chân (hình que mẫu) ==');
{
  let ok = true; const bad = [];
  for (const m of NEW_MOVES) { const f = poseFlags(stickPoints(moveQ(m), 4 / 3)); const on = Object.keys(f).filter((k) => f[k]); if (on.length !== 1 || on[0] !== m) { ok = false; bad.push(m + '→' + on.join('+')); } }
  check('9 tư thế mẫu: mỗi tư thế được nhận đúng tên, không lẫn sang tư thế khác', ok, bad.join(' '));
  const none = (q) => Object.values(poseFlags(stickPoints(q, 4 / 3))).every((v) => !v);
  check('Đứng thẳng, giơ hai tay, ngồi xổm, nghiêng người: không bị nhận nhầm thành động tác tay chân', none(moveQ([])) && none(moveQ('up')) && none(moveQ('squat')) && none(moveQ('left')) && none(moveQ('right')));
  check('Chạy tại chỗ (gối nhấc vừa phải): không tính là “nhấc gối”', none({ armL: 0.3, armR: 0.3, kneeL: 0.35 }) && none({ armL: 0.3, armR: 0.3, kneeR: 0.35 }));
  const small = stickPoints(moveQ('tee'), 4 / 3).map(([x, y, v]) => [0.5 + (x - 0.5) * 0.5, 0.25 + y * 0.5, v]);
  check('Bé đứng xa (hình nhỏ một nửa): vẫn nhận đúng', poseFlags(small).tee && !poseFlags(small).armL);
  const hid = stickPoints(moveQ('kneeL'), 4 / 3).map((p, i) => (i >= 9 ? [p[0], p[1], 0] : p));
  check('Không thấy chân: không đoán bừa động tác chân', !poseFlags(hid).kneeL && !poseFlags(hid).kickL && !poseFlags(hid).bow);
  const kf = keyFlags({ ok: 10, left: 10.3 }, 10.4), kf2 = keyFlags({ ok: 8, left: 10.3 }, 10.4);
  check('Bàn phím: bấm OK + ◀ gần nhau = giơ tay trái; bấm cách xa nhau thì không', kf.armL && !kf.tee && !kf2.armL);
}
console.log('== Lịch bài ==');
{
  let ok = true;
  for (const lv of Object.keys(LEVELS)) for (const len of ['short', 'medium', 'long']) for (let seed = 1; seed <= 20; seed++) {
    const s = buildShow(len, seed, null, lv);
    for (const f of s.secs.filter((x) => x.type === 'follow')) {
      let b = 0;
      for (const sl of f.slots) { if (sl.b !== b) ok = false; b += sl.len; for (const m of sl.moves) if (!MOVES[m]) ok = false; }
      if (b !== f.b1 - f.b0) ok = false;
      for (let i = 1; i < f.slots.length; i++) if (f.slots[i].moves.join() === f.slots[i - 1].moves.join()) ok = false;
    }
    for (const m of s.secs.filter((x) => x.type === 'memo')) if (new Set(m.memo).size !== 3 || lv !== 'hard') ok = false;
  }
  check('180 lịch bài: các ô động tác nối kín nhau, không lặp liền, chỉ mức Khó có đoạn nhớ bài', ok);
  const e = buildShow('short', 5, null, 'easy'), n = buildShow('short', 5, null, 'normal'), h = buildShow('short', 5, null, 'hard');
  const cnt = (s) => s.secs.filter((x) => x.type === 'follow').reduce((a, f) => a + f.slots.length, 0);
  check('Mức Dễ 4 phách / động tác; Vừa 2 phách; Khó có động tác ghép 4 phách', e.secs.find((x) => x.type === 'follow').slots.every((q) => q.len === 4 && q.moves.length === 1) && n.secs.find((x) => x.type === 'follow').slots.every((q) => q.len === 2) && h.secs.find((x) => x.type === 'follow').slots.filter((q) => q.moves.length === 2 && q.len === 4).length === 3, `số động tác lượt ngắn: Dễ ${cnt(e)}, Vừa ${cnt(n)}, Khó ${cnt(h)} + ${h.secs.filter((x) => x.type === 'memo').length * 3} nhớ bài`);
  const sec = (s) => Math.round((s.beats * 60) / s.bpm);
  check('Độ dài lượt ngắn', sec(e) >= 55 && sec(n) >= 55 && sec(h) <= 90, `Dễ ${sec(e)} giây, Vừa ${sec(n)} giây, Khó ${sec(h)} giây`);
  const m = buildShow('medium', 5, { bpm: 96, beats: 150 }, 'hard');
  check('Bài của bé ngắn (150 phách): số vòng không vượt quá độ dài bài', m.secs.filter((x) => x.type === 'memo').length === 2 && m.bpm === 96, `${m.secs.filter((x) => x.type === 'memo').length} vòng`);
}
console.log('== Mức Dễ: giống hệt bản trước ==');
{
  const Old = await import(process.env.DDCV_OLD_DANCE || '/nonexistent.mjs').catch(() => null); // so với luật bản trước (đặt biến DDCV_OLD_DANCE trỏ tới file dance.js cũ)
  if (!Old) console.log('  (bỏ qua: không có bản cũ để so)');
  else {
    let same = true;
    for (let seed = 1; seed <= 12; seed++) {
      const a = new Old.Dance({ players: 1, length: 'medium', seed }), b = new Dance({ players: 1, length: 'medium', seed, level: 'easy' });
      if (JSON.stringify(a.show.secs.map((s) => [s.type, s.b0, s.b1, s.moves])) !== JSON.stringify(b.show.secs.map((s) => [s.type, s.b0, s.b1, s.moves]))) same = false;
      const dt = 1 / 30;
      for (let t = 0; t < a.length + 1; t += dt) {
        const s = a.sectionAt(t / a.spb); let c = blank();
        if (s && s.type !== 'freeze' && s.type !== 'follow') c.run = 0.6;
        if (s && s.type === 'follow') { const k = Math.floor((t / a.spb - s.b0) / 4), lbs = t / a.spb - s.b0 - k * 4; if (lbs > 1 && lbs < 2.2 && k % 3 !== 2) c = inputFor([s.moves[k]]); }
        a.update(t, dt, [c]); b.update(t, dt, [c]);
      }
      const A = a.players[0], B = b.players[0];
      if (A.stars !== B.stars || A.moves !== B.moves || A.movesTotal !== B.movesTotal || A.freezeOk !== B.freezeOk) same = false;
    }
    check('12 bài: cùng lịch bài, cùng số sao, cùng số động tác với luật cũ', same);
  }
}
for (const lv of ['normal', 'hard']) {
  console.log(`== Mức ${LEVELS[lv]} ==`);
  const good = play(lv), pose = play(lv, { viaPose: true }), late = play(lv, { when: lv === 'normal' ? 2.25 : null }), idle = play(lv, { when: null, free: false, memo: false }), wrong = play(lv, { wrong: true, memo: false });
  const total = good.P.movesTotal;
  check('Bé làm đúng, kịp nhịp: đủ mọi động tác, đều được thưởng “đúng nhịp”', good.P.moves === total && good.P.onBeat >= total - (lv === 'hard' ? good.P.memoTotal * 3 : 0) && good.D.done, sum(good.P));
  check('Tư thế đi qua bộ nhận tư thế thật: kết quả như nhau', pose.P.moves === good.P.moves && pose.P.stars === good.P.stars, sum(pose.P));
  if (lv === 'normal') check('Làm trễ sang đầu ô sau (trễ 0,25 phách): vẫn tính, nhưng không có thưởng đúng nhịp', late.P.moves === total && late.P.onBeat === 0 && late.P.stars < good.P.stars, sum(late.P));
  const slow = play(lv, { when: lv === 'normal' ? 1.3 : 1.3, hold: 0.6 });
  check('Làm ở nửa sau ô nhịp: được tính động tác, ít thưởng đúng nhịp hơn', slow.P.moves >= total - (lv === 'hard' ? 6 : 0) - 2 && slow.P.onBeat < good.P.onBeat, sum(slow.P));
  check('Đứng im không làm gì: 0 động tác, không bị trừ điểm (chỉ có sao đứng im)', idle.P.moves === 0 && idle.P.stars === idle.P.freezeOk * 5 && idle.P.stars >= 0, sum(idle.P));
  check('Làm sai động tác: không tính, không trừ điểm', wrong.P.moves === 0 && wrong.P.stars > 0, sum(wrong.P));
  check('Có báo “lần sau nhé” cho ô bỏ lỡ, không báo cho ô đã làm', (idle.ev.moveMiss || 0) > 0 && !good.ev.moveMiss, `bỏ lỡ: ${idle.ev.moveMiss}`);
  if (lv === 'hard') {
    check('Nhớ bài: làm lại đúng thứ tự 3 động tác → thưởng cả chuỗi', good.P.memoFull === good.P.memoTotal && good.ev.memoAll === good.P.memoTotal && good.ev.memoShow === good.P.memoTotal * 3 && good.ev.memoRecall === good.P.memoTotal, `chuỗi trọn vẹn ${good.P.memoFull}/${good.P.memoTotal}`);
    const rev = play(lv, { memo: 'rev' });
    check('Nhớ sai thứ tự (làm ngược): không được thưởng cả chuỗi', rev.P.memoFull === 0 && rev.P.moves < good.P.moves, sum(rev.P));
    const noMemo = play(lv, { memo: false });
    check('Không làm đoạn nhớ bài: chỉ mất phần thưởng đó', noMemo.P.memoFull === 0 && noMemo.P.moves === good.P.moves - good.P.memoTotal * 3, sum(noMemo.P));
  }
  const duo = play(lv, { n: 2 });
  check('2 bé: chấm riêng từng bé', duo.D.players[0].moves === duo.D.players[1].moves && duo.D.players[1].moves === total);
  const D = new Dance({ players: 1, length: 'short', seed: 4, level: lv });
  const f = D.show.secs.find((s) => s.type === (lv === 'hard' ? 'memo' : 'follow'));
  D.update((f.b0 + 9.3) * D.spb, 1 / 30, [blank()]); D.rewindToBar();
  check('Tạm dừng rồi chơi tiếp: quay về đầu động tác / đầu đoạn nhớ bài', lv === 'hard' ? D.beat === f.b0 : D.beat === f.b0 + 8, `phách ${D.beat - f.b0}`);
}
console.log('== So sánh ba mức (cùng một bé làm đúng hết) ==');
{
  const r = ['easy', 'normal', 'hard'].map((lv) => play(lv, { when: lv === 'easy' ? 1 : 0.4 }).P);
  check('Mức càng cao càng nhiều động tác và nhiều sao hơn', r[0].movesTotal < r[1].movesTotal && r[1].stars > r[0].stars && r[2].stars > r[1].stars, r.map((p, i) => `${['Dễ', 'Vừa', 'Khó'][i]}: ${p.moves} động tác, ${p.stars} sao`).join(' · '));
}
console.log(fail ? `\nCÓ ${fail} MỤC CHƯA ĐẠT` : '\nMỨC NHẢY: TẤT CẢ ĐẠT');
process.exit(fail ? 1 : 0);
