// Nhận động tác TAY cho màn Câu cá: quăng cần, giật cần, quay máy câu.
// Chạy riêng bên cạnh tracker.js — không đụng tới luật nhận chạy / nhảy / nghiêng / ngồi.
// Toạ độ dùng ở đây: lấy giữa hai vai làm gốc, đơn vị là chiều dài thân (vai → hông), x dương = bên phải màn hình,
// y dương = xuống dưới (y âm = cao hơn vai).
import { clamp, damp } from '../shared/util.js';

const VIS = 0.35;
const HIST = 1.0; // giữ 1 giây vị trí gần nhất của mỗi cổ tay
const VWIN = 0.11; // đo tốc độ trên khoảng 0,11 giây: ổn định từ 10 tới 30 khung hình mỗi giây
// Độ nhạy (dùng chung mục “Độ nhạy” trong Cài đặt): số nhỏ = dễ nhận hơn
export const ARM_SENS = { high: 0.8, normal: 1, low: 1.25 };
// Ngưỡng ở độ nhạy thường. Tốc độ tính bằng "thân mỗi giây".
const TH = {
  upIn: -0.2, upOut: 0.02, // cổ tay cao hơn vai 0,2 thân = đang giơ cần
  castV: 2.0, castTravel: 0.5, powV0: 2.6, powV1: 9.0, // quăng: vung xuống nhanh; lực theo tốc độ vung mạnh nhất
  hookV: 2.0, hookRise: 0.4, hookTop: 0.3, // giật: cổ tay bật lên nhanh, kết thúc gần ngang vai trở lên
  reelMin: 0.1, reelRatio: 2.0, reelV0: 1.0, reelV1: 3.2, // quay: cổ tay đi vòng (có cả ngang lẫn dọc, có đổi chiều)
};

const newHand = () => ({ hist: [], x: 0, y: 0, seen: false, lastSeenT: -9, up: false, lastUpT: -9, aim: 0, sw: null, reel: 0, vx: 0, vy: 0 });

export class ArmGestures {
  constructor() { this.k = 1; this.reset(); }

  setSensitivity(name) { this.k = ARM_SENS[name] || 1; }

  reset() {
    this.h = [newHand(), newHand()]; // 0 = tay bên trái màn hình, 1 = tay bên phải màn hình
    this.lastT = null;
    this.up = false; this.aim = 0; this.hand = 1;
    this.castSeq = 0; this.castPow = 0; this.castAim = 0;
    this.hookSeq = 0; this.reel = 0;
    this.lastCastT = -9; this.lastHookT = -9;
  }

  // lms: 33 điểm khớp thô của MediaPipe (chưa lật gương) · tracker: MotionTracker của bé đó (lấy cỡ người) · tMs: mili giây
  update(lms, tracker, tMs) {
    const t = tMs / 1000;
    const dt = this.lastT == null ? 1 / 30 : clamp(t - this.lastT, 1 / 120, 0.25);
    this.lastT = t;
    const vis = (i) => (lms[i].visibility == null ? 1 : lms[i].visibility);
    const S = tracker && tracker.S;
    if (!lms || lms.length < 17 || !S || vis(11) < 0.5 || vis(12) < 0.5) {
      this.up = false;
      this.reel = damp(this.reel, 0, 5, dt);
      for (const h of this.h) { h.seen = false; h.up = false; h.sw = null; }
      return this.state();
    }
    const cx = 1 - (lms[11].x + lms[12].x) / 2, sy = (lms[11].y + lms[12].y) / 2;
    const K = this.k;
    let reelRaw = 0;
    for (let k = 0; k < 2; k++) {
      const h = this.h[k], lm = lms[15 + k], side = k ? 1 : -1;
      if (vis(15 + k) < VIS) {
        h.seen = false;
        if (t - h.lastSeenT > 0.3) { h.hist.length = 0; h.up = false; h.sw = null; h.reel = 0; }
        continue;
      }
      const rx = (1 - lm.x - cx) / S, ry = (lm.y - sy) / S;
      if (!h.hist.length) { h.x = rx; h.y = ry; }
      else { const a = 1 - Math.exp(-dt / 0.03); h.x += (rx - h.x) * a; h.y += (ry - h.y) * a; }
      h.seen = true; h.lastSeenT = t;
      const H = h.hist;
      H.push({ t, x: h.x, y: h.y });
      while (H.length > 2 && t - H[0].t > HIST) H.shift();
      // tốc độ: so với vị trí cách đây ~0,11 giây
      let ref = null;
      for (let i = H.length - 2; i >= 0; i--) { ref = H[i]; if (t - H[i].t >= VWIN - 0.02) break; }
      const vdt = ref ? t - ref.t : 0;
      h.vx = vdt > 0.03 ? (h.x - ref.x) / vdt : 0;
      h.vy = vdt > 0.03 ? (h.y - ref.y) / vdt : 0;

      // --- đang giơ cần (cổ tay cao hơn vai) + hướng ngắm theo vị trí ngang của bàn tay ---
      const wasUp = h.up;
      if (!h.up && h.y < TH.upIn) h.up = true;
      else if (h.up && h.y > TH.upOut) h.up = false;
      if (h.up) {
        const aimRaw = clamp((h.x - side * 0.4) / 0.8, -1, 1);
        // chỉ chỉnh hướng ngắm khi tay đang giữ yên (lúc vung thì giữ nguyên hướng đã ngắm)
        if (!wasUp) h.aim = aimRaw;
        else if (Math.hypot(h.vx, h.vy) < 1.5) h.aim = damp(h.aim, aimRaw, 10, dt);
        h.lastUpT = t;
      }

      // --- quăng cần: từ tư thế giơ cao, vung nhanh xuống phía trước ---
      if (!h.sw && t - h.lastUpT < 0.4 && h.vy > TH.castV * K && t - this.lastCastT > 0.7) {
        let top = h.y;
        for (const q of H) if (t - q.t < 0.55 && q.y < top) top = q.y;
        h.sw = { t0: t, top, peak: h.vy, aim: h.aim };
      }
      if (h.sw) {
        const sw = h.sw;
        sw.peak = Math.max(sw.peak, h.vy);
        const travel = h.y - sw.top;
        const ended = h.vy < sw.peak * 0.55 || h.y > 0.25 || t - sw.t0 > 0.5;
        if (ended) {
          if (travel >= TH.castTravel && sw.peak >= TH.powV0 * K) {
            this.castSeq++;
            this.castPow = clamp((sw.peak - TH.powV0 * K) / ((TH.powV1 - TH.powV0) * K), 0.05, 1);
            this.castPeak = sw.peak;
            this.castAim = sw.aim;
            this.hand = k;
            this.lastCastT = t;
            h.sw = null;
          } else if (h.vy < 0.4 || t - sw.t0 > 0.5) h.sw = null; // vung quá ngắn: không tính
        }
      }

      // --- giật cần: cổ tay bật lên nhanh ---
      if (-h.vy > TH.hookV * K && h.y < TH.hookTop && t - this.lastHookT > 0.6) {
        let low = h.y;
        for (const q of H) if (t - q.t < 0.45 && q.y > low) low = q.y;
        if (low - h.y >= TH.hookRise) { this.hookSeq++; this.lastHookT = t; }
      }

      // --- quay máy câu: cổ tay đi vòng tròn ---
      let L = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0, first = null, prev = null;
      for (const q of H) {
        if (t - q.t > 0.7) continue;
        if (!first) first = q;
        if (prev) L += Math.hypot(q.x - prev.x, q.y - prev.y);
        prev = q; n++;
        if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; if (q.y < y0) y0 = q.y; if (q.y > y1) y1 = q.y;
      }
      let raw = 0;
      const span = first ? t - first.t : 0, xr = x1 - x0, yr = y1 - y0, big = Math.max(xr, yr);
      if (n >= 4 && span >= 0.35 && xr >= TH.reelMin && yr >= TH.reelMin && big < 1.5 && L >= TH.reelRatio * big) {
        raw = clamp((L / span - TH.reelV0 * K) / ((TH.reelV1 - TH.reelV0) * K), 0, 1);
      }
      h.reel = raw;
      if (raw > reelRaw) reelRaw = raw;
    }
    this.reel = damp(this.reel, reelRaw, reelRaw > this.reel ? 9 : 4.5, dt);

    // tay đang cầm cần = tay đang giơ (cả hai cùng giơ thì lấy tay cao hơn)
    const [a, b] = this.h;
    if (a.up && a.seen && (!b.up || !b.seen || a.y < b.y)) this.hand = 0;
    else if (b.up && b.seen) this.hand = 1;
    const act = this.h[this.hand];
    this.up = act.up && act.seen;
    if (this.up) this.aim = act.aim;
    return this.state();
  }

  state() {
    return { up: this.up, aim: this.aim, hand: this.hand, castSeq: this.castSeq, castPow: this.castPow, castAim: this.castAim, hookSeq: this.hookSeq, reel: this.reel };
  }
}

export const blankArm = () => ({ up: false, aim: 0, hand: 1, castSeq: 0, castPow: 0, castAim: 0, hookSeq: 0, reel: 0 });
// Gói gọn để điện thoại gửi sang TV
export const encodeArm = (a) => [a.up ? 1 : 0, Math.round(a.aim * 100), a.hand, a.castSeq, Math.round(a.castPow * 100), Math.round(a.castAim * 100), a.hookSeq, Math.round(a.reel * 100)];
export const decodeArm = (g) => (Array.isArray(g) && g.length >= 8
  ? { up: !!g[0], aim: g[1] / 100, hand: g[2] ? 1 : 0, castSeq: g[3] | 0, castPow: g[4] / 100, castAim: g[5] / 100, hookSeq: g[6] | 0, reel: g[7] / 100 }
  : blankArm());
