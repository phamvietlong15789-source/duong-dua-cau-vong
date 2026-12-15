// Luật màn "Hồ Câu Cá" — câu như ngoài đời:
//  ready  : cầm cần, giơ tay lên rồi vung xuống để QUĂNG (vung mạnh thì mồi bay xa; hồ càng xa cá càng to)
//  fly    : mồi đang bay
//  wait   : phao nổi, cá lại gần, RỈA mồi (phao nhấp nháy) rồi CẮN (phao chìm)
//  bite   : phao chìm — phải GIẬT cần kịp lúc
//  fight  : QUAY máy câu để kéo cá về; cá VÙNG thì dừng quay kẻo căng dây
//  show   : cá lên bờ, khoe cá
// Chấm rộng tay cho trẻ nhỏ: mức Dễ không bao giờ đứt dây, giật sớm không sao. Con cá đầu tiên có hướng dẫn từng bước, chưa tính giờ.
import { clamp, rng, lerp, damp } from '../shared/util.js';

// far: cá sống ở đoạn nào của hồ (0 = sát cầu, 1 = xa nhất) · w: độ hay gặp · pull: sức kéo
export const SPECIES = [
  { id: 'ro', name: 'Cá Rô Nhí', cm: [12, 18], stars: 1, far: [0, 0.45], w: 5, pull: 0.15 },
  { id: 'vang', name: 'Cá Vàng', cm: [15, 24], stars: 1, far: [0, 0.5], w: 5, pull: 0.2 },
  { id: 'chep', name: 'Cá Chép Hồng', cm: [28, 42], stars: 2, far: [0.2, 0.7], w: 4, pull: 0.4 },
  { id: 'tre', name: 'Cá Trê Râu', cm: [32, 48], stars: 2, far: [0.25, 0.75], w: 3, pull: 0.5 },
  { id: 'noc', name: 'Cá Nóc Tròn', cm: [20, 30], stars: 3, far: [0.35, 0.85], w: 2.5, pull: 0.45 },
  { id: 'loc', name: 'Cá Lóc Vằn', cm: [45, 62], stars: 4, far: [0.5, 0.95], w: 2.5, pull: 0.65 },
  { id: 'cauvong', name: 'Cá Cầu Vồng', cm: [55, 72], stars: 6, far: [0.6, 1], w: 1.6, pull: 0.75 },
  { id: 'vua', name: 'Cá Vua', cm: [85, 105], stars: 10, far: [0.8, 1], w: 0.6, pull: 0.95 },
  { id: 'ung', name: 'Chiếc Ủng Cũ', junk: true, cm: [30, 30], stars: 1, far: [0, 0.6], w: 0.8, pull: 0.08 },
  { id: 'ruong', name: 'Rương Kho Báu', chest: true, cm: [40, 40], stars: 6, far: [0.55, 1], w: 0.45, pull: 0.3 },
];
export const SP = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
export const POND = { near: 3.5, far: 15, land: 1.5, maxAng: 0.56, kidZ: 0.55 };
const DIFF = {
  easy: { biteWin: 2.8, notice: 4.5, early: false, snap: false, runK: 0.6, maxWait: 5 },
  normal: { biteWin: 1.9, notice: 3.6, early: true, snap: true, runK: 0.85, maxWait: 7 },
  hard: { biteWin: 1.3, notice: 2.8, early: true, snap: true, runK: 1.05, maxWait: 9 },
};
const ROUND = { short: 90, medium: 150, long: 210 };
const FISH_N = 6;
const BANDS = [[0, 0.35], [0.3, 0.7], [0.65, 1]];

const blankP = (i, x0, zone) => ({
  i, x0, zone, phase: 'ready', t: 0, guide: false, assistT: 0,
  lure: { x: x0, z: -POND.near }, fly: null, pow: 0, aim: 0,
  fish: [], target: null, wt: 0, scanT: 0,
  hooked: null, d: 0, d0: 0, tension: 0, run: null, nextRun: 0, runs: 0, slackT: 0, strainN: 0,
  stars: 0, count: 0, junk: 0, casts: 0, misses: 0, snaps: 0, best: null, list: [], last: null, pend: null, pendT: 0,
});

export class Fishing {
  constructor({ players = 1, length = 'short', difficulty = 'easy', seed = 1, guide = true }) {
    this.n = players;
    this.D = DIFF[difficulty] || DIFF.easy;
    this.diff = DIFF[difficulty] ? difficulty : 'easy';
    this.length = ROUND[length] || ROUND.short;
    this.R = rng(seed);
    this.time = 0;
    this.guide = guide; // lượt tập: con cá đầu tiên có hướng dẫn, chưa tính giờ
    this.guideT = 0;
    this.over = false; this.overT = 0; this.done = false;
    this.players = [];
    for (let i = 0; i < players; i++) {
      const P = players === 2 ? blankP(i, i ? 2.3 : -2.3, i ? [0.5, 9] : [-9, -0.5]) : blankP(0, 0, [-7.5, 7.5]);
      P.guide = guide;
      for (let k = 0; k < FISH_N; k++) P.fish.push(this._spawn(P, k, k < 2 && guide ? 0.15 : null));
      this.players.push(P);
    }
  }

  get timeLeft() { return Math.max(0, this.length - this.time); }

  // Mỗi chỗ trong đàn thuộc một vùng hồ (gần / giữa / xa) để lúc nào cũng có cá nhỏ gần cầu và cá to ngoài xa
  _spawn(P, k, near = null) {
    const R = this.R;
    const band = near != null ? [near, near + 0.2] : BANDS[k % BANDS.length];
    const pool = near != null ? [SP.ro, SP.vang] : SPECIES.filter((s) => Math.min(s.far[1], band[1]) - Math.max(s.far[0], band[0]) >= 0.15);
    let tot = 0;
    for (const s of pool) tot += s.w;
    let r = R() * tot, sp = pool[0];
    for (const s of pool) { r -= s.w; if (r <= 0) { sp = s; break; } }
    const f0 = Math.max(band[0], near != null ? 0 : sp.far[0]), f1 = Math.min(band[1], near != null ? 1 : sp.far[1]);
    const d = POND.near + 0.3 + (POND.far - POND.near - 0.3) * lerp(f0, f1, R());
    const q = { x: lerp(P.zone[0] + 0.6, P.zone[1] - 0.6, R()), z: -d };
    const cm = Math.round(lerp(sp.cm[0], sp.cm[1], R()));
    return { sp, cm, x: q.x, z: q.z, hd: R() * 6.28, v: 0.5 + R() * 0.6, st: 'swim', t: 0, tx: q.x, tz: q.z, home: q, age: 0, nib: 0, wob: R() * 6 };
  }

  // inp[i]: { up, aim, cast: null | { pow, aim }, hook: bool, reel: 0..1 }
  update(dt, inp) {
    const ev = [];
    if (this.done) return ev;
    if (this.guide) {
      this.guideT += dt;
      // cả hai bé câu xong con cá tập (và khoe cá xong) thì mới bắt đầu tính giờ
      if (this.players.every((P) => !P.guide && P.phase !== 'show')) { this.guide = false; ev.push({ t: 'guideDone' }); }
    } else if (!this.over) {
      const before = this.timeLeft;
      this.time += dt;
      const left = this.timeLeft;
      if (left <= 10 && Math.ceil(left) !== Math.ceil(before) && left > 0) ev.push({ t: 'tick', n: Math.ceil(left) });
      if (this.time >= this.length) { this.over = true; ev.push({ t: 'timeup' }); }
    }
    for (const P of this.players) this._player(P, inp[P.i] || {}, dt, ev);
    if (this.over) {
      this.overT += dt;
      for (const P of this.players) {
        if (P.phase === 'end') continue;
        const busy = P.phase === 'fight' || P.phase === 'show' || P.phase === 'bite';
        if (!busy || this.overT > 14) { P.phase = 'end'; P.t = 0; P.target = null; P.hooked = null; }
      }
      if (this.players.every((P) => P.phase === 'end')) { this.done = true; ev.push({ t: 'end' }); }
    }
    return ev;
  }

  _setPhase(P, ph) { P.phase = ph; P.t = 0; P.assistT = 0; }

  _player(P, c, dt, ev) {
    const R = this.R, D = this.D, i = P.i;
    P.t += dt;
    this._fish(P, dt);
    if (P.phase === 'end') return;
    // lượt tập: bé loay hoay lâu quá thì game làm giúp một bước để không bị kẹt
    let assist = false;
    if (P.guide && ['ready', 'bite', 'fight'].includes(P.phase)) {
      P.assistT += dt;
      if (P.assistT > (P.phase === 'fight' ? 16 : 13)) assist = true;
    }

    // bé vung cần hơi sớm (lúc còn đang khoe cá): nhớ lại, cá khoe xong là quăng luôn
    if (c.cast && (P.phase === 'show' || P.phase === 'lost')) { P.pend = c.cast; P.pendT = 0; }
    else if (P.pend) { P.pendT += dt; if (P.pendT > 1.2) P.pend = null; }
    if (P.phase === 'ready') {
      let cast = c.cast || P.pend;
      P.pend = null;
      if (!cast && assist) { cast = { pow: 0.35, aim: 0 }; ev.push({ t: 'assist', p: i, what: 'cast' }); }
      if (cast && !this.over) {
        const pow = clamp(cast.pow, 0.05, 1), ang = clamp(cast.aim, -1, 1) * POND.maxAng;
        const dist = POND.near + (POND.far - POND.near) * Math.pow(pow, 0.9);
        const x = clamp(P.x0 + Math.sin(ang) * dist, P.zone[0] + 0.3, P.zone[1] - 0.3);
        const z = -Math.max(POND.near, Math.cos(ang) * dist);
        P.fly = { x0: P.x0, z0: -0.4, x1: x, z1: z, dur: 0.55 + 0.5 * pow };
        P.pow = pow; P.aim = cast.aim; P.casts++;
        P.lure.x = P.fly.x0; P.lure.z = P.fly.z0;
        this._setPhase(P, 'fly');
        ev.push({ t: 'cast', p: i, pow, dist: Math.hypot(x - P.x0, z) });
      }
    } else if (P.phase === 'fly') {
      const f = P.fly, u = clamp(P.t / f.dur, 0, 1);
      P.lure.x = lerp(f.x0, f.x1, u); P.lure.z = lerp(f.z0, f.z1, u);
      if (u >= 1) {
        this._setPhase(P, 'wait');
        P.wt = 0; P.scanT = 0.3; P.target = null;
        ev.push({ t: 'plop', p: i, x: P.lure.x, z: P.lure.z });
        if (D.early) { // mồi rơi trúng đầu cá thì cá giật mình bơi đi
          for (const f2 of P.fish) if (f2.st === 'swim' && Math.hypot(f2.x - P.lure.x, f2.z - P.lure.z) < 0.7) this._flee(P, f2);
        }
      }
    } else if (P.phase === 'wait') {
      P.wt += dt;
      const L = P.lure;
      // quay máy khi chưa có cá: thu dây về để quăng lại
      if ((c.reel || 0) > 0.3 && !(P.target && P.target.st === 'nibble')) {
        const dx = P.x0 - L.x, dz = -0.4 - L.z, d = Math.hypot(dx, dz) || 1;
        const sp = 2.2 * c.reel * dt;
        L.x += (dx / d) * sp; L.z += (dz / d) * sp;
        if (d < POND.land + 0.3) { if (P.target) this._flee(P, P.target); P.target = null; this._setPhase(P, 'ready'); ev.push({ t: 'retrieve', p: i }); return; }
      }
      let T = P.target;
      if (T && (T.st === 'gone' || T.st === 'flee')) T = P.target = null;
      if (!T) {
        P.scanT -= dt;
        if (P.scanT <= 0) {
          P.scanT = 0.5;
          let best = null, bd = 1e9;
          for (const f of P.fish) {
            if (f.st !== 'swim' || f.age < 0.8) continue;
            const d = Math.hypot(f.x - L.x, f.z - L.z);
            if (d < bd) { bd = d; best = f; }
          }
          const guideNow = P.guide && P.wt > 1.2;
          if (best && (bd < D.notice || P.wt > D.maxWait || guideNow)) {
            best.st = 'come'; best.t = 0; best.delay = guideNow ? 0 : 0.3 + R() * 0.9;
            best.nib = P.guide ? 1 : 1 + Math.floor(R() * 3);
            P.target = best;
          }
        }
      } else if (T.st === 'come') {
        T.t += dt;
        if (T.t > T.delay) {
          const dx = L.x - T.x, dz = L.z - T.z, d = Math.hypot(dx, dz);
          if (d < 0.3) { T.st = 'nibble'; T.t = 0; T.nt = 0.5 + R() * 0.4; T.dip = 0; }
          else { const sp = (bdSpeed(d)) * dt; T.x += (dx / d) * Math.min(sp, d); T.z += (dz / d) * Math.min(sp, d); T.hd = Math.atan2(dx, dz); }
        }
      } else if (T.st === 'nibble') {
        T.x = L.x; T.z = L.z + 0.25;
        T.nt -= dt;
        if (T.dip > 0) T.dip -= dt;
        if (c.hook && D.early && !P.guide) { // giật sớm khi cá mới rỉa: cá chạy mất
          this._flee(P, T); P.target = null; P.wt = Math.max(0, D.maxWait - 3); P.misses++;
          ev.push({ t: 'early', p: i });
        } else if (T.nt <= 0) {
          if (T.nib > 0) { T.nib--; T.dip = 0.35; T.nt = 0.75 + R() * 0.5; ev.push({ t: 'nibble', p: i }); }
          else { T.st = 'bite'; this._setPhase(P, 'bite'); ev.push({ t: 'bite', p: i }); }
        }
      }
    } else if (P.phase === 'bite') {
      const T = P.target;
      if (T) { T.x = P.lure.x; T.z = P.lure.z + 0.25; }
      let hook = !!c.hook;
      if (!hook && assist) { hook = true; ev.push({ t: 'assist', p: i, what: 'hook' }); }
      if (hook && T) {
        T.st = 'hooked';
        P.hooked = T; P.target = null;
        P.d = P.d0 = Math.max(POND.land + 1, Math.hypot(P.lure.x - P.x0, P.lure.z));
        P.tension = 0.2; P.run = null; P.runs = 0; P.slackT = 0; P.strainN = 0;
        P.nextRun = 1.3 + R() * 0.9;
        this._setPhase(P, 'fight');
        ev.push({ t: 'hooked', p: i, sp: T.sp.id });
      } else if (!P.guide && P.t > D.biteWin) {
        if (T) this._flee(P, T);
        P.target = null; P.misses++;
        this._setPhase(P, 'wait'); P.wt = Math.max(0, D.maxWait - 3.5); P.scanT = 1.2;
        ev.push({ t: 'missed', p: i });
      } else if (P.guide && P.t > 3.2 && Math.floor(P.t / 3.2) !== Math.floor((P.t - dt) / 3.2)) ev.push({ t: 'bite', p: i, again: true });
    } else if (P.phase === 'fight') {
      const F = P.hooked, pull = F.sp.pull;
      let reel = clamp(c.reel || 0, 0, 1);
      if (assist && reel < 0.3 && !P.run) { reel = 0.6; if (Math.floor(P.t) !== Math.floor(P.t - dt)) ev.push({ t: 'assist', p: i, what: 'reel' }); }
      // cá vùng: báo trước nửa giây, rồi vùng; đang vùng mà vẫn quay thì dây căng dần
      if (!P.run) {
        P.nextRun -= dt;
        const allow = P.guide ? P.runs < 1 : true;
        if (P.nextRun <= 0 && allow && P.d > POND.land + 1.2) {
          P.run = { t: -0.55, dur: (0.9 + 0.9 * pull) * (P.guide ? 0.9 : 1), dir: R() < 0.5 ? -1 : 1 };
          P.runs++;
          ev.push({ t: 'runWarn', p: i });
        }
      }
      if (P.run) {
        const r = P.run, was = r.t;
        r.t += dt;
        if (was < 0 && r.t >= 0) ev.push({ t: 'run', p: i });
        if (r.t >= 0) {
          P.d = Math.min(POND.far + 2, P.d + dt * (0.5 + 0.9 * pull));
          if (r.t > 0.4 && reel > 0.25) P.tension += dt * (0.5 + 0.7 * pull) * D.runK * (P.guide ? 0.5 : 1);
          else P.tension = damp(P.tension, 0.35, 2, dt);
          if (r.t >= r.dur) { P.run = null; P.nextRun = (2.4 + R() * 1.8) * (1.2 - 0.4 * pull); ev.push({ t: 'runEnd', p: i }); }
        }
      } else {
        P.d -= reel * (3.0 - 1.1 * pull) * dt;
        P.tension = damp(P.tension, 0.12 + 0.4 * reel * (0.5 + pull), 4, dt);
        if (reel < 0.08) { P.slackT += dt; if (P.slackT > 2.5) { P.d = Math.min(P.d0 + 3, P.d + 0.3 * dt); if (P.slackT - dt <= 2.5) ev.push({ t: 'slack', p: i }); } }
        else P.slackT = 0;
        if ((c.reel || 0) >= 0.25) P.assistT = Math.min(P.assistT, 9); // bé tự quay được thì game không làm giúp
      }
      if (P.tension >= 1) {
        if (D.snap && !P.guide) {
          P.snaps++;
          this._flee(P, F); P.hooked = null; P.run = null;
          this._setPhase(P, 'lost');
          ev.push({ t: 'snap', p: i });
          return;
        }
        P.tension = 0.45; P.d = Math.min(POND.far + 2, P.d + 2.2); P.strainN++;
        ev.push({ t: 'strain', p: i });
      }
      // cá bị kéo về phía cầu
      const ang = Math.atan2(P.lure.x - P.x0, -P.lure.z);
      const sway = P.run && P.run.t >= 0 ? P.run.dir * 0.9 : Math.sin(P.t * 2.2 + F.wob) * 0.35;
      const tx = clamp(P.x0 + Math.sin(ang) * P.d + sway, P.zone[0] + 0.2, P.zone[1] - 0.2), tz = -Math.cos(ang) * P.d;
      P.lure.x = damp(P.lure.x, tx, 5, dt); P.lure.z = damp(P.lure.z, tz, 8, dt);
      F.x = P.lure.x; F.z = P.lure.z; F.hd = -ang + (P.run && P.run.t >= 0 ? Math.PI + P.run.dir * 0.6 : 0); // bị kéo: đầu quay về phía cầu; vùng: quay đầu bơi ra xa
      if (P.d <= POND.land) {
        const big = F.cm >= lerp(F.sp.cm[0], F.sp.cm[1], 0.67) && F.sp.cm[1] > F.sp.cm[0];
        const stars = F.sp.stars + (big ? 1 : 0);
        const c2 = { id: F.sp.id, name: F.sp.name, cm: F.cm, stars, junk: !!F.sp.junk, chest: !!F.sp.chest, big, first: !P.list.some((q) => q.id === F.sp.id) };
        P.stars += stars; P.list.push(c2); P.last = c2;
        if (F.sp.junk) P.junk++; else P.count++;
        if (!F.sp.junk && !F.sp.chest && (!P.best || c2.cm > P.best.cm)) { c2.record = !!P.best; P.best = c2; }
        F.st = 'gone'; F.t = 0; P.hooked = null; P.run = null;
        const wasGuide = P.guide;
        this._setPhase(P, 'show');
        P.showDur = wasGuide ? 3.2 : 2.5;
        P.guide = false;
        ev.push({ t: 'catch', p: i, fish: c2, guide: wasGuide });
      }
    } else if (P.phase === 'show') {
      if (P.t > P.showDur) { this._setPhase(P, 'ready'); ev.push({ t: 'ready', p: i }); }
    } else if (P.phase === 'lost') {
      if (P.t > 1.4) { this._setPhase(P, 'ready'); ev.push({ t: 'ready', p: i }); }
    }
  }

  _flee(P, f) { f.st = 'flee'; f.t = 0; f.hd = Math.atan2(f.x - P.x0, -(f.z)) + (this.R() - 0.5); }

  // đàn cá bơi quanh chỗ ở của mình; cá bị bắt / bỏ chạy thì một lúc sau có con khác tới
  _fish(P, dt) {
    const R = this.R;
    for (let k = 0; k < P.fish.length; k++) {
      const f = P.fish[k];
      f.age += dt;
      if (f.st === 'swim') {
        const dx = f.tx - f.x, dz = f.tz - f.z, d = Math.hypot(dx, dz);
        if (d < 0.25) {
          f.tx = clamp(f.home.x + (R() - 0.5) * 5, P.zone[0] + 0.5, P.zone[1] - 0.5);
          f.tz = clamp(f.home.z + (R() - 0.5) * 2.4, -POND.far, -POND.near - 0.2);
        } else {
          let a = Math.atan2(dx, dz) - f.hd;
          a = Math.atan2(Math.sin(a), Math.cos(a));
          f.hd += clamp(a, -1.6 * dt, 1.6 * dt);
          f.x += Math.sin(f.hd) * f.v * dt; f.z += Math.cos(f.hd) * f.v * dt;
        }
      } else if (f.st === 'flee') {
        f.t += dt;
        f.x += Math.sin(f.hd) * 3.2 * dt; f.z -= Math.abs(Math.cos(f.hd)) * 3.2 * dt;
        if (f.t > 1.3) { f.st = 'gone'; f.t = 0; }
      } else if (f.st === 'gone') {
        f.t += dt;
        if (f.t > 2.2 + (k % 3) * 0.7) P.fish[k] = this._spawn(P, k, P.guide && k < 2 ? 0.15 : null);
      }
    }
  }
}
const bdSpeed = (d) => 1.2 + Math.min(1.6, d * 0.35); // cá ở xa thì bơi tới nhanh hơn một chút

// Lời nhắc theo tình huống (dùng cho lượt tập và trong lúc chơi)
export function promptOf(P, c) {
  switch (P.phase) {
    case 'ready': return c && c.up ? 'swing' : 'raise';
    case 'fly': case 'wait': return P.target && P.target.st === 'nibble' ? 'nibble' : 'wait';
    case 'bite': return 'hook';
    case 'fight': return P.run ? (P.run.t >= 0 ? 'hold' : 'warn') : 'reel';
    default: return null;
  }
}
