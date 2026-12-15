// Luật màn "Sân Khấu Nhảy": bài nhạc chia đoạn theo phách
//  - intro: chuẩn bị + đếm 3-2-1
//  - free: nhảy tự do, phách nào bé có vận động thì được 1 sao
//  - freeze: nhạc dừng bất ngờ, bé đứng im như tượng thì được thưởng
//  - follow: thẻ động tác hiện lên, bạn thú làm mẫu, bé làm theo
//  - memo (chỉ mức Khó): "nhớ bài" — bạn thú làm mẫu 3 động tác, rồi bé làm lại đúng thứ tự, không có thẻ nhắc
//  - pose: tạo dáng kết thúc
// Ba mức:
//  - Dễ: 6 động tác cơ bản, mỗi động tác 4 phách (như các bản trước).
//  - Vừa: thêm 9 động tác tay chân, mỗi động tác 2 phách, có báo trước động tác kế tiếp.
//  - Khó: động tác đơn 2 phách xen động tác GHÉP (hai động tác cùng lúc, 4 phách) + đoạn nhớ bài.
// Chấm rộng tay cho trẻ nhỏ: không bao giờ trừ điểm, chỉ khen. Mức Vừa / Khó: làm đúng ngay nửa đầu ô nhịp thì thưởng thêm "đúng nhịp".
import { clamp, rng } from '../shared/util.js';
import { MOVES, MIRROR } from './dancemoves.js';

export { MOVES };
export const BPM = 112;
export const LEVELS = { easy: 'Dễ', normal: 'Vừa', hard: 'Khó' };
const POOL = ['up', 'left', 'right', 'squat', 'jump', 'stomp'];
const POOL2 = ['up', 'left', 'right', 'squat', 'jump', 'armL', 'armR', 'tee', 'clap', 'kneeL', 'kneeR', 'kickL', 'kickR', 'bow'];
// động tác ghép: hai động tác làm cùng lúc
const COMBOS = [['squat', 'up'], ['squat', 'tee'], ['left', 'armR'], ['right', 'armL'], ['kneeL', 'armR'], ['kneeR', 'armL'], ['tee', 'kneeL'], ['tee', 'kneeR'], ['kneeL', 'clap'], ['kneeR', 'clap'], ['jump', 'clap']];
const MEMO_POOL = ['up', 'squat', 'jump', 'tee', 'clap', 'armL', 'armR', 'kneeL', 'kneeR', 'left', 'right', 'bow'];
const CYCLES = { easy: { short: 2, medium: 4, long: 6 }, normal: { short: 2, medium: 4, long: 6 }, hard: { short: 2, medium: 3, long: 4 } };
const TARGET_SEC = { short: 60, medium: 110, long: 160 }; // độ dài mong muốn khi nhảy theo bài của bé
export const SLOT = 4; // số phách cho mỗi động tác mẫu ở mức Dễ
const FOLLOW_BEATS = 24;
const MEMO_N = 3, MEMO_WATCH = 8, MEMO_BEATS = 20; // nhớ bài: 2 phách dặn dò + 3 động tác mẫu × 2 phách, rồi 12 phách cho bé làm lại
const FREEZE_GRACE = 2; // phách đầu khi nhạc dừng: cho bé kịp dừng lại
const LATE = 0.75; // mức Vừa / Khó: làm trễ sang đầu ô sau vẫn tính (camera và bé đều cần chút thời gian)

// 6 động tác mức Dễ: không lặp liền nhau, luôn có cả nghiêng trái và phải
function easyMoves(R, last) {
  const moves = [];
  const bag = POOL.slice().sort(() => R() - 0.5);
  for (let i = 0; i < 6; i++) {
    let m = bag[i % bag.length];
    if (m === last) m = bag[(i + 1) % bag.length];
    moves.push(m);
    last = m;
  }
  if (!moves.includes('left')) moves[1] = 'left';
  if (!moves.includes('right')) moves[4] = 'right';
  return moves;
}
// chuỗi động tác đơn cho mức Vừa / Khó: không lặp liền nhau, hay "đổi bên" (trái rồi phải), không đòi bật nhảy ngay sau khi ngồi / cúi
function quickMoves(R, n, last) {
  const out = [];
  let mirrorNext = null;
  for (let i = 0; i < n; i++) {
    let m = mirrorNext;
    mirrorNext = null;
    for (let tries = 0; !m && tries < 30; tries++) {
      const c = POOL2[Math.floor(R() * POOL2.length)];
      if (c === last || out.slice(-5).includes(c)) continue;
      if (c === 'jump' && (last === 'squat' || last === 'bow')) continue;
      m = c;
    }
    if (!m) m = POOL2.find((c) => c !== last);
    if (MIRROR[m] && MIRROR[m] !== last && R() < 0.6) mirrorNext = MIRROR[m];
    out.push(m);
    last = m;
  }
  return out;
}

// Dựng lịch bài nhảy (đơn vị: phách)
// music: { bpm, beats } khi nhảy theo bài của bé — nhịp theo bài, số vòng theo độ dài lượt và độ dài bài
// (nhạc dừng lúc đứng im nên không tốn bài)
export function buildShow(lengthKey, seed, music = null, level = 'easy') {
  const R = rng(seed);
  if (!LEVELS[level]) level = 'easy';
  const hard = level === 'hard';
  const cycBeats = 8 + 6 + 8 + FOLLOW_BEATS + (hard ? MEMO_BEATS : 0), cycMusic = cycBeats - 6;
  let bpm = BPM, cycleN = CYCLES[level][lengthKey] || CYCLES[level].short;
  if (music) {
    bpm = music.bpm;
    const spb = 60 / bpm;
    const byTime = Math.round(((TARGET_SEC[lengthKey] || TARGET_SEC.short) / spb - 20) / cycBeats);
    const bySong = Math.floor((music.beats - 22) / cycMusic); // bài quá ngắn: vẫn 1 vòng, bài phát lại từ đầu
    cycleN = Math.max(1, Math.min(8, byTime, bySong));
  }
  const secs = [];
  let b = 0;
  const add = (type, beats, extra) => { secs.push({ type, b0: b, b1: b + beats, ...(extra || {}) }); b += beats; };
  add('intro', 8);
  let last = null;
  for (let c = 0; c < cycleN; c++) {
    add('free', 8, { after: c === 0 ? 'intro' : hard ? 'memo' : 'follow' });
    add('freeze', 5 + Math.floor(R() * 3));
    add('free', 8, { after: 'freeze' });
    if (level === 'easy') {
      const moves = easyMoves(R, last);
      last = moves[moves.length - 1];
      add('follow', moves.length * SLOT, { moves, slots: moves.map((m, i) => ({ b: i * SLOT, len: SLOT, moves: [m] })) });
    } else if (level === 'normal') {
      const moves = quickMoves(R, FOLLOW_BEATS / 2, last);
      last = moves[moves.length - 1];
      add('follow', FOLLOW_BEATS, { slots: moves.map((m, i) => ({ b: i * 2, len: 2, moves: [m] })) });
    } else {
      // Khó: 2 đơn – ghép – 2 đơn – ghép – ghép – 2 đơn (đơn 2 phách, ghép 4 phách)
      const singles = quickMoves(R, 6, last);
      const bag = COMBOS.slice().sort(() => R() - 0.5);
      const slots = [];
      let lb = 0, si = 0, ci = 0;
      for (const k of 'ssCssCCss') {
        if (k === 's') { slots.push({ b: lb, len: 2, moves: [singles[si++]] }); lb += 2; }
        else { slots.push({ b: lb, len: 4, moves: bag[ci++] }); lb += 4; }
      }
      last = singles[5];
      add('follow', FOLLOW_BEATS, { slots });
      const pool = MEMO_POOL.slice().sort(() => R() - 0.5);
      add('memo', MEMO_BEATS, { memo: pool.slice(0, MEMO_N) });
    }
  }
  add('free', 8, { after: hard ? 'memo' : 'follow', finale: true });
  add('pose', 4);
  return { bpm, beats: b, secs, music: !!music, level };
}

const blankP = () => ({
  stars: 0, moves: 0, movesTotal: 0, freezeOk: 0, freezeTotal: 0, energy: 0, streak: 0, onBeat: 0, memoFull: 0, memoTotal: 0,
  movedBeat: false, slotOk: false, stompAcc: 0, stillT: 0, judgeT: 0, happyT: 0,
  hold: {}, seen: {}, done: new Set(), mi: 0, memoPaid: {},
});

export class Dance {
  constructor({ players = 1, length = 'short', seed = 1, music = null, level = 'easy' }) {
    this.n = players;
    this.show = buildShow(length, seed, music, level);
    this.level = this.show.level;
    this.late = this.level === 'easy' ? 0 : LATE;
    this.spb = 60 / this.show.bpm;
    this.t = 0;
    this.beat = 0;
    this.sec = null;
    this.secIdx = -1;
    this.slot = -1;
    this.beatInt = -1;
    this.done = false;
    this.judged = new Set(); // các lần đứng im / ô nhịp đã chấm (không chấm lại khi tua hay chơi tiếp)
    this.pending = []; // ô động tác vừa hết nhưng còn được làm trễ một chút
    this.players = Array.from({ length: players }, blankP);
  }

  get length() { return this.show.beats * this.spb; }
  sectionAt(b) { return this.show.secs.find((s) => b >= s.b0 && b < s.b1) || null; }
  get curSlot() {
    const s = this.sec;
    return s && s.type === 'follow' && this.slot >= 0 ? s.slots[this.slot] || null : null;
  }
  // các động tác của ô hiện tại (1 động tác, hoặc 2 nếu là động tác ghép)
  get slotMoves() { const sl = this.curSlot; return sl ? sl.moves : null; }
  get move() { const m = this.slotMoves; return m ? m[0] : null; }
  // đoạn nhớ bài: 'watch' (bạn thú làm mẫu) | 'recall' (bé làm lại) | null
  get memoPhase() {
    const s = this.sec;
    if (!s || s.type !== 'memo') return null;
    return this.beat - s.b0 < MEMO_WATCH ? 'watch' : 'recall';
  }
  // động tác bạn thú đang làm mẫu trong đoạn nhớ bài (null nếu không)
  get memoDemo() {
    const s = this.sec;
    if (!s || s.type !== 'memo') return null;
    const k = Math.floor((this.beat - s.b0 - 2) / 2);
    return this.beat - s.b0 >= 2 && k >= 0 && k < MEMO_N && this.beat - s.b0 < MEMO_WATCH ? s.memo[k] : null;
  }
  // tiến độ ô nhịp hiện tại 0..1
  get slotProg() {
    const s = this.sec;
    if (!s) return 0;
    const lb = this.beat - s.b0, sl = this.curSlot;
    if (sl) return clamp((lb - sl.b) / sl.len, 0, 1);
    if (s.type === 'memo') return lb < MEMO_WATCH ? clamp(lb / MEMO_WATCH, 0, 1) : clamp((lb - MEMO_WATCH) / (MEMO_BEATS - MEMO_WATCH), 0, 1);
    return clamp(lb / (s.b1 - s.b0), 0, 1);
  }
  get freezing() { return !!this.sec && this.sec.type === 'freeze'; }

  // Đưa thời gian bài nhạc về đầu ô nhịp / đầu động tác / đầu lần đứng im (dùng khi chơi tiếp sau tạm dừng)
  rewindToBar() {
    const s = this.sec;
    let b = Math.floor(this.beat / 4) * 4;
    if (s) {
      if (s.type === 'follow') b = s.b0 + (this.curSlot ? this.curSlot.b : 0);
      else if (s.type === 'freeze') { b = s.b0; for (const P of this.players) { P.stillT = 0; P.judgeT = 0; } }
      else if (s.type === 'memo') { b = s.b0; for (const P of this.players) P.mi = 0; }
      else if (b < s.b0) b = s.b0;
    }
    this.t = b * this.spb;
    this.beat = b;
    this.beatInt = Math.floor(b) - 1;
    this.pending = [];
    for (const P of this.players) { P.stompAcc = 0; P.hold = {}; P.seen = {}; }
  }

  // t: giây kể từ đầu bài; inp[i]: { present, run, laneX, lane, crouch, handsUp, air, jumped, raised, still, flags: { armL, tee, … } }
  update(t, dt, inp) {
    const ev = [];
    if (this.done) return ev;
    t = Math.max(0, t);
    this.t = t;
    const b = t / this.spb;
    this.beat = b;
    const si = this.show.secs.findIndex((s) => b >= s.b0 && b < s.b1);
    if (si < 0) {
      if (b >= this.show.beats) { this.done = true; ev.push({ t: 'end' }); }
      return ev;
    }
    // sang đoạn mới
    if (si !== this.secIdx) {
      const prev = this.sec;
      if (prev && prev.type === 'freeze') this._endFreeze(ev, this.secIdx);
      if (prev && prev.type === 'follow') this._closeSlot(this.secIdx, this.slot, b); // ô cuối vẫn được làm trễ một chút sang đoạn sau
      if (prev && prev.type === 'memo') this._endMemo(ev, prev);
      this.secIdx = si;
      this.sec = this.show.secs[si];
      this.slot = -1;
      for (const P of this.players) { P.stillT = 0; P.judgeT = 0; P.mi = 0; P.hold = {}; }
      ev.push({ t: 'section', s: this.sec });
      if (this.sec.type === 'memo') {
        const fresh = !this.judged.has('m' + si);
        this.judged.add('m' + si);
        if (fresh) for (const P of this.players) { P.movesTotal += MEMO_N; P.memoTotal++; }
      }
    }
    const s = this.sec;
    const lb = b - s.b0;
    // ô nhịp động tác mẫu
    if (s.type === 'follow') {
      let k = s.slots.findIndex((sl) => lb >= sl.b && lb < sl.b + sl.len);
      if (k < 0) k = s.slots.length - 1;
      if (k !== this.slot) {
        if (this.slot >= 0) this._closeSlot(si, this.slot, b);
        this.slot = k;
        const key = si + ':' + k;
        const fresh = !this.judged.has(key);
        this.judged.add(key);
        for (const P of this.players) { P.slotOk = P.done.has(key); P.stompAcc = 0; if (fresh) P.movesTotal++; }
        const sl = s.slots[k], nx = s.slots[k + 1];
        ev.push({ t: 'move', move: sl.moves[0], moves: sl.moves, i: k, len: sl.len, next: nx ? nx.moves : null });
      }
    }
    this._flush(ev, false);
    // từng bé
    this.players.forEach((P, i) => {
      const c = inp[i] || {};
      const fl = c.flags || {};
      const posed = fl.armL || fl.armR || fl.tee || fl.clap || fl.kneeL || fl.kneeR || fl.kickL || fl.kickR || fl.bow;
      const moving = (c.run || 0) > 0.22 || c.handsUp || c.crouch || c.air || c.jumped || Math.abs(c.laneX || 0) > 0.45 || (this.level !== 'easy' && !!posed);
      P.energy = clamp(P.energy + (moving ? dt * 1.6 : -dt * 0.9), 0, 1);
      if (P.happyT > 0) P.happyT -= dt;
      // còn được làm trễ động tác của ô vừa hết?
      for (const q of this.pending) {
        if (!P.done.has(q.key) && this._match(q.moves, c, P, dt, true)) this._award(ev, P, i, q.key, q.moves, false);
      }
      if (s.type === 'free' || s.type === 'intro' || s.type === 'pose') {
        if (moving) P.movedBeat = true;
      } else if (s.type === 'follow') {
        const sl = s.slots[this.slot], lbs = lb - sl.b;
        if (!P.slotOk && lbs > 0.15 && this._match(sl.moves, c, P, dt, true)) {
          P.slotOk = true;
          this._award(ev, P, i, si + ':' + this.slot, sl.moves, this.level !== 'easy' && lbs <= Math.max(1, sl.len * 0.5) + 0.1);
        }
      } else if (s.type === 'memo') {
        if (lb >= MEMO_WATCH + 0.2 && P.mi < MEMO_N && this._match([s.memo[P.mi]], c, P, dt, true)) {
          const k = P.mi++;
          const paid = P.memoPaid[si] || 0;
          if (k >= paid) { P.memoPaid[si] = k + 1; P.moves++; P.stars += 4; P.happyT = 1; }
          ev.push({ t: 'memoOk', p: i, k, move: s.memo[k] });
          if (P.mi === MEMO_N) {
            if (paid < MEMO_N) { P.stars += 5; P.memoFull++; }
            P.happyT = 1.5;
            ev.push({ t: 'memoAll', p: i });
          }
        }
      } else if (s.type === 'freeze' && lb >= FREEZE_GRACE) {
        const still = c.still != null ? c.still : ((c.run || 0) < 0.2 && !c.air && !c.jumped);
        P.judgeT += dt;
        if (still) P.stillT += dt;
      }
    });
    // từng phách
    const bi = Math.floor(b);
    if (bi !== this.beatInt) {
      this.beatInt = bi;
      const local = bi - s.b0;
      ev.push({ t: 'beat', b: bi, local, type: s.type });
      if (s.type === 'intro' && local >= 5) ev.push({ t: 'count', n: 8 - local });
      if (s.type === 'memo') {
        if (local >= 2 && local < MEMO_WATCH && local % 2 === 0) ev.push({ t: 'memoShow', k: (local - 2) / 2, move: s.memo[(local - 2) / 2] });
        else if (local === MEMO_WATCH) ev.push({ t: 'memoRecall', n: MEMO_N });
      }
      if (s.type === 'free' || s.type === 'pose') {
        this.players.forEach((P, i) => {
          if (P.movedBeat && local > 0) {
            P.stars++; P.streak++;
            ev.push({ t: 'star', p: i });
            if (P.streak % 8 === 0) { P.stars += 2; P.happyT = 1; ev.push({ t: 'streak', p: i }); }
          } else if (local > 0) P.streak = 0;
          P.movedBeat = false;
        });
      }
    }
    return ev;
  }

  _award(ev, P, i, key, moves, onBeat) {
    P.done.add(key);
    const combo = moves.length > 1;
    P.moves++;
    P.stars += combo ? 5 : 3;
    if (onBeat) { P.onBeat++; P.stars += combo ? 2 : 1; }
    P.happyT = 1;
    ev.push({ t: 'moveOk', p: i, move: moves[0], moves, onBeat, combo });
  }

  // ô vừa hết: mức Dễ chấm ngay; mức Vừa / Khó cho làm trễ thêm một chút rồi mới báo "lần sau nhé"
  _closeSlot(si, k, beat) {
    const s = this.show.secs[si];
    if (!s || !s.slots || k < 0) return;
    this.pending.push({ key: si + ':' + k, moves: s.slots[k].moves, end: beat + this.late });
  }
  _flush(ev, all) {
    if (!this.pending.length) return;
    const keep = [];
    for (const q of this.pending) {
      if (!all && this.beat < q.end) { keep.push(q); continue; }
      this.players.forEach((P, i) => { if (!P.done.has(q.key)) ev.push({ t: 'moveMiss', p: i }); });
    }
    this.pending = keep;
  }

  // bé có đang làm (các) động tác này không; ghép: mỗi động tác đều phải có trong vòng nửa giây gần đây
  _match(moves, c, P, dt, tick) {
    if (moves.length === 1) return this._is(moves[0], c, P, dt, tick);
    let all = true;
    for (const m of moves) {
      if (this._is(m, c, P, dt, tick)) P.seen[m] = this.t;
      if (P.seen[m] == null || this.t - P.seen[m] > 0.5) all = false;
    }
    return all;
  }

  // bé đã làm đúng động tác chưa (chấm rộng tay). tick: có cộng dồn thời gian giữ tư thế trong khung hình này không
  _is(move, c, P, dt, tick = true) {
    switch (move) {
      case 'up': return !!(c.handsUp || c.raised);
      case 'left': return (c.laneX || 0) < -0.4 || c.lane === -1;
      case 'right': return (c.laneX || 0) > 0.4 || c.lane === 1;
      case 'squat': return !!c.crouch;
      case 'jump': return !!(c.jumped || c.air) || (c.run || 0) > 0.8;
      case 'stomp':
        if (tick && (c.run || 0) > 0.42) P.stompAcc += dt;
        return P.stompAcc > 0.35;
      default: { // động tác tay chân: phải giữ tư thế một chút (tránh nhận nhầm lúc tay chân lướt qua)
        const on = !!(c.flags && c.flags[move]);
        if (tick) P.hold[move] = on ? (P.hold[move] || 0) + dt : 0;
        return on && (P.hold[move] || 0) >= 0.1;
      }
    }
  }

  _endMemo(ev, s) {
    this.players.forEach((P, i) => ev.push({ t: 'memoEnd', p: i, n: P.mi, of: MEMO_N, memo: s.memo }));
  }

  _endFreeze(ev, idx) {
    const fresh = !this.judged.has('f' + idx);
    this.judged.add('f' + idx);
    this.players.forEach((P, i) => {
      if (!fresh || P.judgeT < 0.3) return; // bị bỏ qua (tua) thì không chấm
      P.freezeTotal++;
      const ok = P.stillT / P.judgeT > 0.72;
      if (ok) { P.freezeOk++; P.stars += 5; P.happyT = 1.2; }
      ev.push({ t: ok ? 'freezeOk' : 'freezeFail', p: i });
    });
    ev.push({ t: 'resume' });
  }
}
