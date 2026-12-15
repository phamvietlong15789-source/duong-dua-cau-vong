// Nhận cú vung GOLF cho màn Đồi Golf: hai tay chụm như cầm gậy → đưa tay sang một bên (lấy đà) → vung về qua trước bụng.
// Dùng chung cho cú vung mạnh (phát bóng) và cú gạt nhẹ (đưa bóng vào lỗ); game tự quy ra lực theo loại gậy đang cầm.
// Chạy riêng bên cạnh tracker.js và arms.js — không đụng tới luật nhận chạy / nhảy / nghiêng / câu cá.
// Toạ độ: gốc giữa hai vai, đơn vị chiều dài thân (vai → hông), x dương = bên phải màn hình (ảnh đã lật gương,
// tức bên phải của bé), y dương = xuống dưới.
import { clamp } from '../shared/util.js';
import { ARM_SENS } from './arms.js';

const VIS = 0.35;
const VWIN = 0.1; // đo tốc độ trên 0,1 giây: ổn định từ 10 tới 30 khung hình mỗi giây
const TH = {
  together: 0.58, // hai cổ tay cách nhau dưới 0,58 thân = đang chụm tay cầm gậy
  low: 0.35, // tay thấp hơn vai từ 0,35 thân = tư thế chuẩn bị (đầu gậy sát đất)
  addrX: 0.36, // tay ở gần giữa người
  addrT: 0.12, // giữ tư thế chuẩn bị ít nhất 0,12 giây
  still: 0.5, // tay gần như đứng yên (thân/giây) khi vào tư thế chuẩn bị
  back: 0.13, // tay lệch sang một bên 0,13 thân = bắt đầu lấy đà (cú gạt nhỏ nhất)
  cross: 0.05, // tay vung qua điểm chuẩn bị, lố sang bên kia 0,05 thân = chạm bóng
  hitY: 0.3, // lúc chạm bóng tay phải thấp hơn vai 0,3 thân (vẫy tay trên cao không tính)
  minV: 0.4, // chậm hơn (thân/giây) = chỉ đưa tay về, không phải cú đánh
  minAvg: 0.3, // tốc độ trung bình của cả nhịp vung về (lọc tay đung đưa nhè nhẹ)
  rest: 0.2, reAddr: 0.6, // đang lấy đà mà tay dừng hẳn ở thấp 0,6 giây = chỉ là đứng lại chỗ khác: lấy chỗ đó làm điểm chuẩn bị
  follow: 0.55, // sau cú đánh nghỉ 0,55 giây mới nhận cú mới
};
export const SWING_PHASES = ['none', 'free', 'addr', 'back', 'follow'];

export class GolfSwing {
  constructor() { this.k = 1; this.reset(); }

  setSensitivity(name) { this.k = ARM_SENS[name] || 1; }

  reset() {
    this.lastT = null; this.lastSeenT = -9;
    this.seen = false; this.phase = 'none';
    this.x = 0; this.y = 0.9; this.px = 0; this.py = 0.9; this.vx = 0; this.vy = 0; this.speed = 0;
    this.hist = []; this.has = false;
    this.together = false; this.addrT = 0; this.apartT = 0; this.highT = 0;
    this.x0 = 0; this.addrY = 0.9; this.sw = null; this.side = 0; this.hitT = -9;
    this.seq = 0; this.hitV = 0; this.amp = 0; this.lift = 0; this.slowSeq = 0;
  }

  // lms: 33 điểm khớp thô của MediaPipe (chưa lật gương) · tracker: MotionTracker của bé đó (lấy cỡ người) · tMs: mili giây
  update(lms, tracker, tMs) {
    const t = tMs / 1000;
    const dt = this.lastT == null ? 1 / 30 : clamp(t - this.lastT, 1 / 120, 0.25);
    this.lastT = t;
    const vis = (i) => (lms[i].visibility == null ? 1 : lms[i].visibility);
    const S = tracker && tracker.S;
    if (!lms || lms.length < 17 || !S || vis(11) < 0.5 || vis(12) < 0.5) return this._lost(t);
    const cx = 1 - (lms[11].x + lms[12].x) / 2, sy = (lms[11].y + lms[12].y) / 2;
    const hands = [];
    for (const i of [15, 16]) if (vis(i) >= VIS) hands.push([(1 - lms[i].x - cx) / S, (lms[i].y - sy) / S]);
    if (!hands.length) return this._lost(t);
    // hai tay chụm vào nhau thì máy hay mất một cổ tay (tay này che tay kia): khi đó coi như đang chụm
    const rx = hands.length === 2 ? (hands[0][0] + hands[1][0]) / 2 : hands[0][0];
    const ry = hands.length === 2 ? (hands[0][1] + hands[1][1]) / 2 : hands[0][1];
    const gap = hands.length === 2 ? Math.hypot(hands[0][0] - hands[1][0], hands[0][1] - hands[1][1]) : 0;
    this.px = this.x; this.py = this.y;
    if (!this.has) { this.x = this.px = rx; this.y = this.py = ry; this.has = true; }
    else { const a = 1 - Math.exp(-dt / 0.03); this.x += (rx - this.x) * a; this.y += (ry - this.y) * a; }
    this.seen = true; this.lastSeenT = t;
    const H = this.hist;
    H.push({ t, x: this.x, y: this.y });
    while (H.length > 2 && t - H[0].t > 1.2) H.shift();
    let ref = null;
    for (let i = H.length - 2; i >= 0; i--) { ref = H[i]; if (t - H[i].t >= VWIN - 0.02) break; }
    const vdt = ref ? t - ref.t : 0;
    this.vx = vdt > 0.03 ? (this.x - ref.x) / vdt : 0;
    this.vy = vdt > 0.03 ? (this.y - ref.y) / vdt : 0;
    this.speed = Math.hypot(this.vx, this.vy);
    this.together = gap < TH.together;
    const low = this.y > TH.low;
    const K = this.k;

    if (this.phase === 'none') this.phase = 'free';
    if (this.phase === 'follow' && t - this.hitT > TH.follow) this.phase = 'free';
    if (this.phase === 'free') {
      if (this.together && low && Math.abs(this.x) < TH.addrX && this.speed < TH.still) { // tay chụm, thấp, gần giữa người và gần như đứng yên
        this.addrT += dt;
        if (this.addrT >= TH.addrT) this._address();
      } else this.addrT = 0;
    } else if (this.phase === 'addr') {
      if (this.speed < TH.still && this.together && low && Math.abs(this.x - this.x0) < 0.08) { // đứng yên: điểm chuẩn bị bám nhẹ theo tay
        const a = 1 - Math.exp(-dt / 0.25);
        this.x0 += (this.x - this.x0) * a; this.addrY += (this.y - this.addrY) * a;
      }
      this.apartT = this.together ? 0 : this.apartT + dt;
      this.highT = this.y < -0.2 ? this.highT + dt : 0; // giơ thẳng tay lên cao mà không lấy đà sang bên: không phải chơi golf
      if (this.apartT > 0.35 || this.highT > 0.7) { this.phase = 'free'; this.addrT = 0; }
      else {
        const dx = this.x - this.x0;
        if (Math.abs(dx) >= TH.back && this.together) {
          this.phase = 'back';
          this.sw = { side: dx > 0 ? 1 : -1, t0: t, max: Math.abs(dx), tMax: t, top: this.y, peak: 0, ret: false, pd: Math.abs(dx), stillT: 0 };
          this.side = this.sw.side;
        }
      }
    } else if (this.phase === 'back') {
      const sw = this.sw;
      const d = (this.x - this.x0) * sw.side;
      this.apartT = this.together ? 0 : this.apartT + dt;
      if (!sw.ret) { // đang lấy đà: ghi lại tay ra xa nhất, lên cao nhất
        if (d > sw.max) { sw.max = d; sw.tMax = t; }
        if (this.y < sw.top) sw.top = this.y;
        if (d < sw.max - 0.06) { sw.ret = true; sw.lo = d; sw.peak = this.speed; } // tay bắt đầu vung về: từ đây mới tính tốc độ
      } else {
        if (d < sw.lo) sw.lo = d;
        if (d > sw.lo + 0.1) { sw.ret = false; sw.max = d; sw.tMax = t; sw.top = this.y; sw.peak = 0; } // đưa tay ra lấy đà lại
        else sw.peak = Math.max(sw.peak, this.speed);
      }
      let done = false;
      if (sw.pd > -TH.cross && d <= -TH.cross) {
        // tay vừa vung qua điểm chuẩn bị: lấy độ cao ở đúng chỗ cắt qua (máy chậm 10 hình/giây vẫn đúng)
        const u = clamp((sw.pd + TH.cross) / Math.max(1e-6, sw.pd - d), 0, 1);
        const yc = this.py + (this.y - this.py) * u;
        const segV = dt >= 0.06 ? Math.hypot(this.x - this.px, this.y - this.py) / dt : 0;
        const v = Math.max(sw.peak, this.speed, segV);
        const avg = (sw.max + TH.cross) / Math.max(0.05, t - sw.tMax); // tốc độ trung bình từ chỗ lấy đà xa nhất tới lúc chạm bóng
        done = true;
        if (yc > TH.hitY && v >= TH.minV * K && avg >= TH.minAvg * K) {
          this.seq++;
          this.hitV = v; this.amp = sw.max; this.lift = Math.max(0, this.addrY - sw.top);
          this.phase = 'follow'; this.hitT = t;
        } else if (yc > TH.hitY) { this.phase = 'addr'; this.slowSeq++; } // đưa tay về chậm: chưa phải cú đánh
        else this.phase = 'free';
        this.sw = null;
      }
      if (!done) {
        sw.pd = d;
        sw.stillT = this.speed < TH.rest && low && this.together ? sw.stillT + dt : 0;
        if (this.apartT > 0.5 || t - sw.t0 > 6) { this.phase = 'free'; this.sw = null; this.addrT = 0; }
        else if (sw.stillT >= TH.reAddr && Math.abs(this.x) < TH.addrX) { this.sw = null; this._address(); }
      }
    }
    return this.state();
  }

  _address() { this.phase = 'addr'; this.x0 = this.x; this.addrY = this.y; this.apartT = 0; this.highT = 0; this.sw = null; }

  _lost(t) {
    this.seen = false;
    if (t - this.lastSeenT > 0.3) { this.phase = 'none'; this.sw = null; this.addrT = 0; this.has = false; this.hist.length = 0; this.speed = 0; }
    return this.state();
  }

  state() {
    return { seen: this.seen, phase: this.phase, x: this.x, y: this.y, side: this.side, seq: this.seq, v: this.hitV, amp: this.amp, lift: this.lift, slow: this.slowSeq };
  }
}

export const blankSwing = () => ({ seen: false, phase: 'none', x: 0, y: 0.9, side: 0, seq: 0, v: 0, amp: 0, lift: 0, slow: 0 });
// Gói gọn để điện thoại gửi sang TV
export const encodeSwing = (s) => [s.seen ? 1 : 0, Math.max(0, SWING_PHASES.indexOf(s.phase)), Math.round(s.x * 100), Math.round(s.y * 100), s.side, s.seq, Math.round(s.v * 100), Math.round(s.amp * 100), Math.round(s.lift * 100), s.slow];
export const decodeSwing = (w) => (Array.isArray(w) && w.length >= 10
  ? { seen: !!w[0], phase: SWING_PHASES[w[1]] || 'none', x: w[2] / 100, y: w[3] / 100, side: Math.sign(w[4]) | 0, seq: w[5] | 0, v: w[6] / 100, amp: w[7] / 100, lift: w[8] / 100, slow: w[9] | 0 }
  : blankSwing());
