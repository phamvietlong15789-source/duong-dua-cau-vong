// Nhận cú vung GOLF cho màn Đồi Golf — cách nhận ĐƠN GIẢN (bản 2.1, theo góp ý: bản 2.0 bắt chụm tay, đứng yên rồi vung
// ngang qua giữa người nên bé hay bị hụt). Giờ bé chỉ cần làm một việc:
//   TAY ĐƯA LÊN CAO RỒI VUNG XUỐNG THẬT NHANH — một tay hay hai tay, đứng quay mặt hay đứng nghiêng đều được.
// Bên trong có 3 cách nhận một cú vung lớn ('big'), cái nào tới trước thì tính:
//   1. Một cổ tay vừa ở trên cao (ngang ngực trở lên) trong khoảng 1 giây trước, giờ đã xuống ngang bụng, đi nhanh.
//   2. Vung ngang thật nhanh qua trước người (không giơ cao) — kiểu vung gậy bóng chày.
//   3. Máy chậm / tay mờ vì vung nhanh: mất dấu tay ở trên cao rồi thấy lại ở xa (đã vung qua).
// Cú nhỏ: 'small' — tay đang yên ở thấp thì lắc nhẹ một cái (đi rồi quay lại như con lắc), để gạt bóng trên green;
//   'low' — vung nhanh một chiều mà tay chưa lên cao: với gậy dài game nhắc "đưa tay cao hơn", trên green thì cũng là cú gạt.
//   Hai tay đi ngược chiều nhau (chụm tay lại, buông tay ra, vỗ tay) thì không tính.
// Sau mỗi cú lớn tạm nghỉ tới khi tay hạ xuống yên (tối đa 2,5 giây) để động tác hạ tay sau cú vung không bị tính thêm.
// Lực = tốc độ tay nhanh nhất (thân/giây). Chạy riêng, không đụng tracker.js / arms.js.
// Toạ độ: gốc giữa hai vai, đơn vị chiều dài thân (vai → hông), x dương = bên phải màn hình (ảnh đã lật gương), y dương = xuống.
import { clamp } from '../shared/util.js';
import { ARM_SENS } from './arms.js';

const TH = {
  vis: 0.35,
  high: 0.3, // cổ tay cao từ ngang ngực trở lên = "tay đã đưa lên cao"
  low: 0.5, // cổ tay xuống tới ngang bụng = "tay đã vung xuống"
  recent: 1.1, // tay vừa ở trên cao trong vòng 1,1 giây trước đó
  bigV: 2.5, bigExt: 0.45, // tay nhanh nhất ít ra 2,5 thân/giây, đi xa ít ra 0,45 thân (hạ tay từ từ không tính)
  sweepExt: 0.75, sweepV: 2.6, // vung ngang nhanh qua trước người
  jumpD: 0.8, jumpT: 0.6, lostHighT: 3, // mất dấu tay ở trên cao
  smallV: 0.8, stillBox: 0.07, // cú gạt: tay đang yên thì lắc nhẹ (rời chỗ đứng yên ≥ 0,12 thân rồi quay lại ≥ 0,15 thân); tốc độ đo trên 0,25 giây cho đỡ nhiễu
  lowExt: 0.5, // vung nhanh mà tay chưa lên cao: đi xa ít ra 0,5 thân
  coolSmall: 0.8,
  restT: 0.25, blockMax: 2.5,
};
export const SWING_PHASES = ['none', 'free', 'up', 'follow'];
const KINDS = ['small', 'big', 'low'];

const newHand = () => ({ h: [], has: false, seenT: -9, miss: 0, x: 0, y: 1, sp: 0, sp2: 0, hiT: -9, hiX: 0, hiY: 0, mv: null, anc: null });
const peakOf = (H, t, win) => { let m = 0; for (const p of H.h) if (t - p.t <= win && p.sp > m) m = p.sp; return m; };
// tay đứng yên (chỉ xê dịch trong ô nhỏ) suốt 0,3 giây vừa qua → chỗ đứng yên (giữa ô), không thì null
const stillAt = (H, t) => {
  let n = 0, old = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of H.h) {
    const a = t - p.t;
    if (a > 0.3) continue;
    n++; old = Math.max(old, a); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  return n >= 3 && old >= 0.2 && x1 - x0 <= TH.stillBox && y1 - y0 <= TH.stillBox ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2 } : null;
};

// tay kia đi ngược chiều tay H trong win giây vừa qua (chụm tay lại, buông tay ra, vỗ tay)
const opposite = (H, now, t, win) => {
  const O = now.find((o) => o !== H);
  if (!O || !O.h.length || !H.h.length) return false;
  let q = O.h[0], qh = H.h[0];
  for (const p of O.h) if (t - p.t >= win) q = p;
  for (const p of H.h) if (t - p.t >= win) qh = p;
  const ox = O.x - q.x, oy = O.y - q.y, hx = H.x - qh.x, hy = H.y - qh.y;
  return Math.hypot(ox, oy) >= 0.1 && ox * hx + oy * hy < 0;
};

export class GolfSwing {
  constructor() { this.k = 1; this.reset(); }

  setSensitivity(name) { this.k = ARM_SENS[name] || 1; }

  reset() {
    this.lastT = null; this.lastSeenT = -9; this.seen = false; this.phase = 'none';
    this.hands = [newHand(), newHand()];
    this.x = 0; this.y = 0.95; this.has = false; this.pick = 1;
    this.side = 0; this.seq = 0; this.hitV = 0; this.amp = 0; this.lift = 0; this.kind = 'big'; this.why = ''; this.slowSeq = 0;
    this.block = false; this.blockT = -9; this.restT = 0; this.coolSmall = -9;
  }

  // lms: 33 điểm khớp thô của MediaPipe (chưa lật gương) · tracker: MotionTracker của bé đó (lấy cỡ người) · tMs: mili giây
  update(lms, tracker, tMs) {
    const t = tMs / 1000;
    const dt = this.lastT == null ? 1 / 30 : clamp(t - this.lastT, 1 / 120, 0.3);
    this.lastT = t;
    const S = tracker && tracker.S;
    const vis = (i) => (lms[i].visibility == null ? 1 : lms[i].visibility);
    if (!lms || lms.length < 17 || !S || vis(11) < 0.5 || vis(12) < 0.5) return this._lost(t);
    const cx = 1 - (lms[11].x + lms[12].x) / 2, sy = (lms[11].y + lms[12].y) / 2;
    const K = this.k;
    let ev = null;
    const now = [];
    for (let k = 0; k < 2; k++) {
      const i = k ? 16 : 15, H = this.hands[k];
      if (vis(i) < TH.vis) { H.miss++; continue; }
      const x = (1 - lms[i].x - cx) / S, y = (lms[i].y - sy) / S;
      if (H.has && H.miss > 0) { // tay vừa bị mất dấu vài khung hình
        const gap = t - H.seenT, d = Math.hypot(x - H.x, y - H.y), wasHigh = H.y <= TH.high + 0.1;
        // mất dấu ở trên cao (hoặc lúc đang vung nhanh) rồi thấy lại ở xa: tay đã vung qua
        if (!ev && !this.block && gap <= TH.jumpT && d >= TH.jumpD && (wasHigh || H.sp >= 2 * K)) {
          ev = { kind: 'big', why: 'jump', v: Math.min(14, d / gap), ext: d, lift: Math.max(0, y - H.y), sx: H.x };
        }
        if (wasHigh && gap <= TH.lostHighT) H.hiT = t; // lúc mất dấu tay vẫn ở trên cao
        if (gap > 0.6) H.h.length = 0; // lâu quá: đo tốc độ lại từ đầu
      }
      H.miss = 0;
      // tốc độ trên khoảng 0,1 giây (đúng cả khi máy chỉ chạy 10 hình/giây hoặc vừa mất dấu tay)
      let ref = null;
      for (let j = H.h.length - 1; j >= 0; j--) { ref = H.h[j]; if (t - ref.t >= 0.08) break; }
      H.sp = ref && t - ref.t > 0.02 ? Math.hypot(x - ref.x, y - ref.y) / (t - ref.t) : 0;
      let ref2 = null; // tốc độ êm hơn (trên 0,25 giây) cho cú gạt nhẹ
      for (let j = H.h.length - 1; j >= 0; j--) { ref2 = H.h[j]; if (t - ref2.t >= 0.23) break; }
      H.sp2 = ref2 && t - ref2.t > 0.05 ? Math.hypot(x - ref2.x, y - ref2.y) / (t - ref2.t) : 0;
      H.x = x; H.y = y; H.has = true; H.seenT = t;
      H.h.push({ t, x, y, sp: H.sp });
      while (H.h.length > 2 && t - H.h[0].t > 1.3) H.h.shift();
      if (y <= TH.high) { H.hiT = t; H.hiX = x; H.hiY = y; }
      now.push(H);
    }
    if (!now.length) return this._lost(t);
    this.seen = true; this.lastSeenT = t;

    // ---- cú vung lớn ----
    if (!ev && !this.block) {
      let best = null;
      for (const H of now) {
        const peak = peakOf(H, t, 0.4);
        // 1. tay vừa ở trên cao, giờ đã xuống ngang bụng
        if (H.y >= TH.low && t - H.hiT <= TH.recent && peak >= TH.bigV * K) {
          let tx = H.hiX, ty = H.hiY;
          for (const p of H.h) if (t - p.t <= TH.recent && p.y < ty) { tx = p.x; ty = p.y; }
          const ext = Math.hypot(H.x - tx, H.y - ty);
          if (ext >= TH.bigExt && (!best || peak > best.v)) best = { kind: 'big', why: 'drop', v: peak, ext, lift: H.y - ty, sx: tx };
        }
        // 2. vung ngang nhanh qua trước người (không đi lên)
        if (H.y >= 0.1 && Math.abs(H.x) >= 0.1 && peak >= TH.sweepV * K) {
          let far = null, fd = 0;
          for (const p of H.h) if (t - p.t <= 0.45) { const d = Math.hypot(H.x - p.x, H.y - p.y); if (d > fd) { fd = d; far = p; } }
          if (far && fd >= TH.sweepExt && far.x * H.x < 0 && Math.abs(far.x) >= 0.2 && H.y - far.y >= -0.15 && (!best || peak > best.v)) best = { kind: 'big', why: 'sweep', v: peak, ext: fd, lift: Math.max(0, H.y - far.y), sx: far.x };
        }
      }
      if (best) ev = best;
    }
    // ---- cú nhỏ ----
    for (const H of now) {
      // (a) lắc tay nhẹ: tay đang yên → rời chỗ đó một đoạn → quay ngược lại; tính ở nhịp quay lại
      const M = H.mv, still = stillAt(H, t);
      if (M) {
        M.stillT = still ? M.stillT + dt : 0;
        // tay lên cao: đây là cú vung lớn · đi rồi đứng yên luôn ở chỗ mới: chỉ là dời tay sang chỗ khác
        if (H.y < TH.high || (M.rev ? t - M.tr > 1.5 : t - M.t0 > 2.5 || M.stillT > 1.0)) H.mv = null;
        else if (!M.rev) {
          M.peakA = Math.max(M.peakA, H.sp2);
          const d0 = Math.hypot(H.x - M.x0, H.y - M.y0);
          if (d0 > M.fd) { M.fd = d0; M.fx = H.x; M.fy = H.y; }
          const ax = M.fx - M.x0, ay = M.fy - M.y0, bx = H.x - M.fx, by = H.y - M.fy, back = Math.hypot(bx, by);
          if (M.fd > 1.0) H.mv = null;
          else if (M.fd >= 0.12 && back >= 0.1 && ax * bx + ay * by < -0.5 * M.fd * back) {
            // nhịp đi vừa rồi mà tay kia đi ngược chiều (chụm tay lại / buông tay ra) thì không phải cú gạt
            const O = now.find((o) => o !== H);
            const ox = O && M.ox != null ? O.x - M.ox : 0, oy = O && M.ox != null ? O.y - M.oy : 0;
            if (Math.hypot(ox, oy) >= 0.1 && ox * ax + oy * ay < 0) H.mv = null;
            else { M.rev = true; M.tr = t; M.peakB = H.sp2; }
          }
        } else {
          M.peakB = Math.max(M.peakB, H.sp2);
          const back = Math.hypot(H.x - M.fx, H.y - M.fy);
          const v = Math.max(M.peakB, 0.8 * M.peakA);
          // đã quay lại gần chỗ cũ, đủ nhanh, và tay đã qua lúc nhanh nhất (để đo đủ tốc độ): một cú lắc tay
          if (back >= Math.max(0.15, 0.8 * M.fd) && v >= TH.smallV * K && (H.sp2 < 0.7 * M.peakB || back >= M.fd + 0.25)) {
            if (!ev && !this.block && t >= this.coolSmall && !opposite(H, now, t, 0.5)) ev = { kind: 'small', why: 'shake', v, ext: M.fd + back, lift: 0, sx: 0 };
            H.mv = null;
          }
        }
      } else if (H.anc && H.y >= TH.high && Math.hypot(H.x - H.anc.x, H.y - H.anc.y) >= 0.1) { // rời chỗ đứng yên
        const O = now.find((o) => o !== H);
        H.mv = { t0: t, x0: H.anc.x, y0: H.anc.y, fx: H.x, fy: H.y, fd: Math.hypot(H.x - H.anc.x, H.y - H.anc.y), peakA: H.sp2, rev: false, tr: 0, stillT: 0, ox: O ? O.x : null, oy: O ? O.y : null };
        H.anc = null;
      }
      if (still && !H.mv) H.anc = still;
      // (b) vung nhanh mà tay chưa lên cao (xét lúc tay đã chậm lại, không đi lên)
      if (!ev && !this.block && t >= this.coolSmall && H.y >= TH.high && t - H.hiT > TH.recent) {
        const peak = peakOf(H, t, 0.45);
        if (peak >= TH.bigV * K && H.sp < 0.4 * peak) {
          let far = null, fd = 0;
          for (const p of H.h) if (t - p.t <= 0.6) { const d = Math.hypot(H.x - p.x, H.y - p.y); if (d > fd) { fd = d; far = p; } }
          if (far && fd >= TH.lowExt && H.y - far.y >= -0.1 && !opposite(H, now, t, 0.6)) ev = { kind: 'low', why: 'low', v: peak, ext: fd, lift: 0, sx: 0 };
        }
      }
    }
    if (ev) {
      if (ev.kind === 'big') { // tốc độ = tay nhanh nhất (vung hai tay thì lấy tay nhanh hơn)
        for (const H of now) ev.v = Math.max(ev.v, peakOf(H, t, 0.4));
        this.block = true; this.blockT = t; this.restT = 0;
        if (Math.abs(ev.sx) > 0.3) this.side = Math.sign(ev.sx);
      }
      this.seq++;
      this.kind = ev.kind; this.why = ev.why; this.hitV = ev.v; this.amp = ev.ext; this.lift = ev.lift;
      this.coolSmall = t + TH.coolSmall;
      for (const H of this.hands) H.mv = null;
    } else if (this.block) { // chờ tay hạ xuống yên rồi mới nhận cú tiếp theo
      const rest = now.every((H) => H.y >= TH.low && H.sp < 1);
      this.restT = rest ? this.restT + dt : 0;
      if (this.restT >= TH.restT || t - this.blockT >= TH.blockMax) {
        this.block = false;
        for (const H of this.hands) { H.h.length = 0; H.hiT = -9; H.mv = null; }
      }
    }
    // tay giơ cao về bên nào thì bé đang lấy đà bên đó (để nhân vật đứng soi gương)
    const hi = now.reduce((a, H) => (H.y < a.y ? H : a), now[0]);
    const up = hi.y <= TH.high;
    if (up && !this.block && !ev && Math.abs(hi.x) > 0.3) this.side = Math.sign(hi.x);
    this.phase = this.block ? 'follow' : up ? 'up' : 'free';

    // điểm cầm gậy cho nhân vật: hai tay gần nhau thì lấy giữa; xa nhau thì lấy tay đang giơ cao / vung nhanh
    let px, py;
    if (now.length === 2 && Math.hypot(now[0].x - now[1].x, now[0].y - now[1].y) < 0.5) { px = (now[0].x + now[1].x) / 2; py = (now[0].y + now[1].y) / 2; }
    else {
      if (now.length === 2) {
        const score = (H) => -H.y + 0.1 * H.sp;
        const cur = this.hands[this.pick], oth = this.hands[1 - this.pick];
        if (score(oth) > score(cur) + 0.15) this.pick = 1 - this.pick;
      } else this.pick = this.hands.indexOf(now[0]);
      const A = this.hands[this.pick];
      px = A.x; py = A.y;
    }
    if (!this.has) { this.x = px; this.y = py; this.has = true; } else { const a = 1 - Math.exp(-dt / 0.04); this.x += (px - this.x) * a; this.y += (py - this.y) * a; }
    return this.state();
  }

  _lost(t) {
    this.seen = false;
    for (const H of this.hands) H.miss++;
    if (t - this.lastSeenT > 0.6) { this.phase = 'none'; this.has = false; }
    return this.state();
  }

  state() {
    // why: cú vừa rồi được nhận theo cách nào (drop / sweep / jump / shake / low) — chỉ để kiểm tra, không gửi qua mạng
    return { seen: this.seen, phase: this.phase, x: this.x, y: this.y, side: this.side, seq: this.seq, v: this.hitV, amp: this.amp, lift: this.lift, slow: this.slowSeq, kind: this.kind, why: this.why };
  }
}

export const blankSwing = () => ({ seen: false, phase: 'none', x: 0, y: 0.9, side: 0, seq: 0, v: 0, amp: 0, lift: 0, slow: 0, kind: 'big' });
// Gói gọn để điện thoại gửi sang TV (số thứ 11 = loại cú: 0 nhỏ, 1 lớn; gói 10 số của bản 2.0 coi là cú lớn)
export const encodeSwing = (s) => [s.seen ? 1 : 0, Math.max(0, SWING_PHASES.indexOf(s.phase)), Math.round(s.x * 100), Math.round(s.y * 100), s.side, s.seq, Math.round(s.v * 100), Math.round(s.amp * 100), Math.round(s.lift * 100), s.slow, Math.max(0, KINDS.indexOf(s.kind))];
export const decodeSwing = (w) => (Array.isArray(w) && w.length >= 10
  ? { seen: !!w[0], phase: SWING_PHASES[w[1]] || 'free', x: w[2] / 100, y: w[3] / 100, side: Math.sign(w[4]) | 0, seq: w[5] | 0, v: w[6] / 100, amp: w[7] / 100, lift: w[8] / 100, slow: w[9] | 0, kind: w.length > 10 ? KINDS[w[10]] || 'big' : 'big' }
  : blankSwing());
