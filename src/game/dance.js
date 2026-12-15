// Luật màn "Sân Khấu Nhảy": bài nhạc chia đoạn theo phách
//  - intro: chuẩn bị + đếm 3-2-1
//  - free: nhảy tự do, phách nào bé có vận động thì được 1 sao
//  - freeze: nhạc dừng bất ngờ, bé đứng im như tượng thì được thưởng
//  - follow: thẻ động tác hiện lên, bạn thú làm mẫu, bé làm theo trong 1 ô nhịp (4 phách)
//  - pose: tạo dáng kết thúc
// Chấm rộng tay cho trẻ nhỏ: không bao giờ trừ điểm, chỉ khen.
import { clamp, rng } from '../shared/util.js';

export const BPM = 112;
export const MOVES = {
  up: { icon: 'hands', t: 'Giơ hai tay lên!', sub: 'Giơ thật cao như bạn thú' },
  left: { icon: 'leanL', t: 'Nghiêng sang trái!', sub: 'Nghiêng người về bên trái' },
  right: { icon: 'leanR', t: 'Nghiêng sang phải!', sub: 'Nghiêng người về bên phải' },
  squat: { icon: 'crouch', t: 'Ngồi xuống!', sub: 'Ngồi xổm thật thấp' },
  jump: { icon: 'jump', t: 'Bật nhảy!', sub: 'Nhún chân bật lên' },
  stomp: { icon: 'run', t: 'Dậm chân thật nhanh!', sub: 'Chạy tại chỗ theo nhạc' },
};
const POOL = ['up', 'left', 'right', 'squat', 'jump', 'stomp'];
const CYCLES = { short: 2, medium: 4, long: 6 };
const TARGET_SEC = { short: 60, medium: 110, long: 160 }; // độ dài mong muốn khi nhảy theo bài của bé
export const SLOT = 4; // số phách cho mỗi động tác mẫu
const FREEZE_GRACE = 2; // phách đầu khi nhạc dừng: cho bé kịp dừng lại

// Dựng lịch bài nhảy (đơn vị: phách)
// music: { bpm, beats } khi nhảy theo bài của bé — nhịp theo bài, số vòng theo độ dài lượt và độ dài bài
// (mỗi vòng ~40 phách có nhạc + một lần đứng im; nhạc dừng lúc đứng im nên không tốn bài)
export function buildShow(lengthKey, seed, music = null) {
  const R = rng(seed);
  let bpm = BPM, cycleN = CYCLES[lengthKey] || CYCLES.short;
  if (music) {
    bpm = music.bpm;
    const spb = 60 / bpm;
    const byTime = Math.round(((TARGET_SEC[lengthKey] || TARGET_SEC.short) / spb - 20) / 46);
    const bySong = Math.floor((music.beats - 22) / 40); // bài quá ngắn: vẫn 1 vòng, bài phát lại từ đầu
    cycleN = Math.max(1, Math.min(8, byTime, bySong));
  }
  const secs = [];
  let b = 0;
  const add = (type, beats, extra) => { secs.push({ type, b0: b, b1: b + beats, ...(extra || {}) }); b += beats; };
  add('intro', 8);
  let last = null;
  for (let c = 0; c < cycleN; c++) {
    add('free', 8, { after: c === 0 ? 'intro' : 'follow' });
    add('freeze', 5 + Math.floor(R() * 3));
    add('free', 8, { after: 'freeze' });
    // 6 động tác, không lặp liền nhau, luôn có cả nghiêng trái và phải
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
    add('follow', moves.length * SLOT, { moves });
  }
  add('free', 8, { after: 'follow', finale: true });
  add('pose', 4);
  return { bpm, beats: b, secs, music: !!music };
}

const blankP = () => ({
  stars: 0, moves: 0, movesTotal: 0, freezeOk: 0, freezeTotal: 0, energy: 0, streak: 0,
  movedBeat: false, slotOk: false, stompAcc: 0, stillT: 0, judgeT: 0, happyT: 0,
});

export class Dance {
  constructor({ players = 1, length = 'short', seed = 1, music = null }) {
    this.n = players;
    this.show = buildShow(length, seed, music);
    this.spb = 60 / this.show.bpm;
    this.t = 0;
    this.beat = 0;
    this.sec = null;
    this.secIdx = -1;
    this.slot = -1;
    this.beatInt = -1;
    this.done = false;
    this.judged = new Set(); // các lần đứng im / ô nhịp đã chấm (không chấm lại khi tua hay chơi tiếp)
    this.players = Array.from({ length: players }, blankP);
  }

  get length() { return this.show.beats * this.spb; }
  sectionAt(b) { return this.show.secs.find((s) => b >= s.b0 && b < s.b1) || null; }
  // động tác hiện tại (trong đoạn làm theo)
  get move() {
    const s = this.sec;
    if (!s || s.type !== 'follow' || this.slot < 0) return null;
    return s.moves[this.slot] || null;
  }
  // tiến độ ô nhịp hiện tại 0..1
  get slotProg() {
    const s = this.sec;
    if (!s) return 0;
    const lb = this.beat - s.b0;
    if (s.type === 'follow') return clamp((lb - this.slot * SLOT) / SLOT, 0, 1);
    return clamp(lb / (s.b1 - s.b0), 0, 1);
  }
  get freezing() { return !!this.sec && this.sec.type === 'freeze'; }

  // Đưa thời gian bài nhạc về đầu ô nhịp / đầu động tác / đầu lần đứng im (dùng khi chơi tiếp sau tạm dừng)
  rewindToBar() {
    const s = this.sec;
    let b = Math.floor(this.beat / 4) * 4;
    if (s) {
      if (s.type === 'follow') b = s.b0 + Math.max(0, this.slot) * SLOT;
      else if (s.type === 'freeze') { b = s.b0; for (const P of this.players) { P.stillT = 0; P.judgeT = 0; } }
      else if (b < s.b0) b = s.b0;
    }
    this.t = b * this.spb;
    this.beat = b;
    this.beatInt = Math.floor(b) - 1;
    for (const P of this.players) P.stompAcc = 0;
  }

  // t: giây kể từ đầu bài; inp[i]: { present, run, laneX, lane, crouch, handsUp, air, jumped, keys, still }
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
      if (prev && prev.type === 'follow') this._endSlot(ev);
      this.secIdx = si;
      this.sec = this.show.secs[si];
      this.slot = -1;
      for (const P of this.players) { P.stillT = 0; P.judgeT = 0; }
      ev.push({ t: 'section', s: this.sec });
    }
    const s = this.sec;
    const lb = b - s.b0;
    // ô nhịp động tác mẫu
    if (s.type === 'follow') {
      const k = Math.min(s.moves.length - 1, Math.floor(lb / SLOT));
      if (k !== this.slot) {
        if (this.slot >= 0) this._endSlot(ev);
        this.slot = k;
        const key = si + ':' + k;
        const fresh = !this.judged.has(key);
        this.judged.add(key);
        for (const P of this.players) { P.slotOk = false; P.stompAcc = 0; if (fresh) P.movesTotal++; }
        ev.push({ t: 'move', move: s.moves[k], i: k });
      }
    }
    // từng bé
    this.players.forEach((P, i) => {
      const c = inp[i] || {};
      const moving = (c.run || 0) > 0.22 || c.handsUp || c.crouch || c.air || c.jumped || Math.abs(c.laneX || 0) > 0.45;
      P.energy = clamp(P.energy + (moving ? dt * 1.6 : -dt * 0.9), 0, 1);
      if (P.happyT > 0) P.happyT -= dt;
      if (s.type === 'free' || s.type === 'intro' || s.type === 'pose') {
        if (moving) P.movedBeat = true;
      } else if (s.type === 'follow' && !P.slotOk) {
        const lbs = lb - this.slot * SLOT;
        if (lbs > 0.15 && this._did(s.moves[this.slot], c, P, dt)) {
          P.slotOk = true; P.moves++; P.stars += 3; P.happyT = 1;
          ev.push({ t: 'moveOk', p: i, move: s.moves[this.slot] });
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

  // bé đã làm đúng động tác chưa (chấm rộng tay)
  _did(move, c, P, dt) {
    switch (move) {
      case 'up': return !!(c.handsUp || c.raised);
      case 'left': return (c.laneX || 0) < -0.4 || c.lane === -1;
      case 'right': return (c.laneX || 0) > 0.4 || c.lane === 1;
      case 'squat': return !!c.crouch;
      case 'jump': return !!(c.jumped || c.air) || (c.run || 0) > 0.8;
      case 'stomp':
        if ((c.run || 0) > 0.42) P.stompAcc += dt;
        return P.stompAcc > 0.35;
      default: return false;
    }
  }

  _endSlot(ev) {
    this.players.forEach((P, i) => { if (!P.slotOk) ev.push({ t: 'moveMiss', p: i }); });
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
