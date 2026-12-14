// Nhận diện động tác từ 33 điểm khớp của MediaPipe Pose.
// Đầu ra là "trạng thái điều khiển" dùng chung cho camera máy, điện thoại và bàn phím.
import { clamp, damp, OneEuro } from '../shared/util.js';

// Các điểm khớp dùng tới (chỉ số theo MediaPipe)
export const TRACKED = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
export const BONES = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24],
  [23, 24], [23, 25], [25, 27], [24, 26], [26, 28],
];
// tay, chân chuyển động so với thân => "chạy tại chỗ"
const LIMBS = [[25, 1], [26, 1], [27, 0.8], [28, 0.8], [15, 0.6], [16, 0.6], [13, 0.3], [14, 0.3]];
const VIS = 0.5;
const CALIB_TIME = 1.2;

// Ngưỡng theo độ nhạy. Đơn vị: chiều dài thân (vai -> hông), độ rộng vai, thân/giây
export const SENS = {
  high: { lane: 0.42, laneOut: 0.26, e0: 0.22, e1: 1.0, jump: 0.09, jumpV: 0.45, crouch: 0.18, crouchOut: 0.11 },
  normal: { lane: 0.55, laneOut: 0.34, e0: 0.3, e1: 1.3, jump: 0.12, jumpV: 0.6, crouch: 0.24, crouchOut: 0.15 },
  low: { lane: 0.7, laneOut: 0.45, e0: 0.4, e1: 1.6, jump: 0.16, jumpV: 0.8, crouch: 0.3, crouchOut: 0.2 },
};

// Chia các tư thế nhận được cho n người chơi. Với 2 bé: bé bên trái màn hình là bé 1, bên phải là bé 2.
// lastX: vị trí ngang gần nhất của từng bé (để biết ai còn đứng lại khi chỉ thấy một người).
export function assignPoses(poses, n, lastX) {
  const list = [];
  for (const lm of poses || []) {
    if (!lm || lm.length < 29) continue;
    const vis = (i) => (lm[i].visibility == null ? 1 : lm[i].visibility);
    if (vis(11) < VIS || vis(12) < VIS) continue;
    list.push({ lm, x: 1 - (lm[11].x + lm[12].x) / 2, w: Math.abs(lm[11].x - lm[12].x) + Math.abs(lm[11].y - lm[23].y) });
  }
  list.sort((a, b) => b.w - a.w); // người to nhất (gần camera nhất) đứng đầu
  if (n <= 1) return [list.length ? list[0].lm : null];
  const two = list.slice(0, 2);
  if (two.length === 2) { two.sort((a, b) => a.x - b.x); return [two[0].lm, two[1].lm]; }
  if (two.length === 1) {
    const p = two[0];
    const known = lastX && lastX[0] != null && lastX[1] != null;
    const slot = known ? (Math.abs(p.x - lastX[0]) <= Math.abs(p.x - lastX[1]) ? 0 : 1) : (p.x < 0.5 ? 0 : 1);
    return slot === 0 ? [p.lm, null] : [null, p.lm];
  }
  return [null, null];
}

export class MotionTracker {
  constructor() {
    this.f = {};
    for (const i of TRACKED) this.f[i] = [new OneEuro(1.0, 8), new OneEuro(1.0, 8)];
    this.sens = SENS.normal;
    this.reset();
  }

  setSensitivity(name) { this.sens = SENS[name] || SENS.normal; }

  reset() {
    for (const i of TRACKED) { this.f[i][0].reset(); this.f[i][1].reset(); }
    this.p = {};
    this.prev = null; this.prevBodyY = null; this.lastT = null;
    this.base = null; this.calib = null; this.calibrated = false;
    this.S = null; this.Wn = null; this.hipMode = null; this.hipSwitchT = 0;
    this.E = 0; this.run = 0; this.lane = 0; this.laneX = 0;
    this.crouch = false; this.air = false; this.vUp = 0; this.lastLandT = -9;
    this.jumpSeq = 0; this.boostSeq = 0; this.lastJumpT = -9; this.lastBoostT = -9;
    this.upTime = 0; this.boostLatched = false;
    this.steps = 0; this.stepSign = 0;
    this.present = false; this.absentTime = 9; this.presentTime = 0;
    this.cursor = null; this.hint = 'noperson'; this.fullBody = false; this.handsUp = false;
    this.dbg = {};
    this.cx = null;
  }

  // Đứng yên khoảng 1 giây để lấy tư thế chuẩn
  startCalibration() { this.calib = { time: 0, total: 0, n: 0, sum: null }; this.calibrated = false; }

  get calibProgress() {
    if (this.calibrated) return 1;
    return this.calib ? clamp(this.calib.time / CALIB_TIME, 0, 1) : 0;
  }

  update(lms, tMs) {
    const t = tMs / 1000;
    const dt = this.lastT == null ? 1 / 30 : clamp(t - this.lastT, 1 / 120, 0.25);
    this.lastT = t;
    if (!lms || lms.length < 29) return this._absent(dt);
    const vis = (i) => (lms[i].visibility == null ? 1 : lms[i].visibility);
    if (vis(11) < VIS || vis(12) < VIS) return this._absent(dt);
    if (this.absentTime > 0.3) {
      for (const i of TRACKED) { this.f[i][0].reset(); this.f[i][1].reset(); }
      this.prev = null; this.prevBodyY = null; this.vUp = 0;
    }
    this.absentTime = 0; this.present = true; this.presentTime += dt;

    const p = this.p;
    for (const i of TRACKED) {
      // lật gương: bên trái người chơi = bên trái màn hình
      p[i] = { x: this.f[i][0].filter(1 - lms[i].x, t), y: this.f[i][1].filter(lms[i].y, t), v: vis(i) };
    }
    const ok = (i) => p[i].v > VIS;
    const th = this.sens;

    const LS = p[11], RS = p[12];
    const sm = { x: (LS.x + RS.x) / 2, y: (LS.y + RS.y) / 2 };
    const W = Math.max(0.02, Math.hypot(LS.x - RS.x, LS.y - RS.y));

    // dùng hông khi thấy rõ; đổi chế độ có trễ để tránh nhảy số
    const hipsVis = ok(23) && ok(24);
    let rebase = false;
    if (this.hipMode == null) { this.hipMode = hipsVis; rebase = true; }
    else if (hipsVis !== this.hipMode) {
      this.hipSwitchT += dt;
      if (this.hipSwitchT > 0.4) { this.hipMode = hipsVis; this.hipSwitchT = 0; rebase = true; }
    } else this.hipSwitchT = 0;

    const hm = { x: (p[23].x + p[24].x) / 2, y: (p[23].y + p[24].y) / 2 };
    const L = this.hipMode ? Math.max(0.03, Math.hypot(sm.x - hm.x, sm.y - hm.y)) : W * 1.45;
    this.S = this.S == null ? L : damp(this.S, L, 1.5, dt);
    this.Wn = this.Wn == null ? W : damp(this.Wn, W, 0.8, dt);
    const S = this.S;
    const kneesOk = ok(25) && ok(26);
    const anklesOk = ok(27) && ok(28);
    this.fullBody = this.hipMode && kneesOk;
    const bodyY = this.hipMode ? hm.y : sm.y;
    const cx = sm.x;
    this.cx = cx;
    const tilt = (LS.y - RS.y) / W;

    if (!this.base) {
      this.base = { cx0: cx, smY: sm.y, bodyY, S0: L, W0: W, tilt0: tilt, ankL: null, ankR: null };
    }
    const b = this.base;
    if (rebase) { b.bodyY = bodyY; this.prevBodyY = null; this.vUp = 0; }

    // --- Hiệu chỉnh tư thế đứng ---
    if (this.calib) {
      const c = this.calib;
      c.total += dt;
      if (this.E > 0.9) c.time = Math.max(0, c.time - dt * 2);
      else {
        c.time += dt;
        c.n++;
        const k = 1 / c.n;
        const s = c.sum || (c.sum = { cx, smY: sm.y, bodyY, S0: L, W0: W, tilt });
        s.cx += (cx - s.cx) * k; s.smY += (sm.y - s.smY) * k; s.bodyY += (bodyY - s.bodyY) * k;
        s.S0 += (L - s.S0) * k; s.W0 += (W - s.W0) * k; s.tilt += (tilt - s.tilt) * k;
      }
      if (c.time >= CALIB_TIME || c.total > 6) {
        const s = c.sum || { cx, smY: sm.y, bodyY, S0: L, W0: W, tilt };
        Object.assign(b, { cx0: s.cx, smY: s.smY, bodyY: s.bodyY, S0: s.S0, W0: s.W0, tilt0: s.tilt });
        if (anklesOk) { b.ankL = p[27].y; b.ankR = p[28].y; }
        this.calibrated = true; this.calib = null; this.lane = 0; this.crouch = false; this.air = false;
      }
    }

    // --- Chạy tại chỗ: năng lượng chuyển động của tay chân so với thân ---
    const bodyVy = this.prevBodyY == null ? 0 : (bodyY - this.prevBodyY) / dt / S;
    let acc = 0, wsum = 0;
    if (this.prev) {
      for (const [i, w] of LIMBS) {
        if (p[i].v > VIS && this.prev[i] != null) {
          const vy = (p[i].y - this.prev[i]) / dt / S;
          acc += w * Math.abs(vy - bodyVy);
          wsum += w;
        }
      }
    }
    // chỉ thấy nửa người trên thì chỉ đo được tay => khuếch đại một chút
    const V = wsum > 0 ? (acc / wsum) * (kneesOk ? 1 : 1.3) : 0;
    this.E = damp(this.E, V, 6, dt);
    const runRaw = clamp((this.E - th.e0) / (th.e1 - th.e0), 0, 1);
    this.run = runRaw > this.run ? damp(this.run, runRaw, 8, dt) : damp(this.run, runRaw, this.air ? 0.5 : 2.2, dt);
    this.prev = this.prev || {};
    for (const [i] of LIMBS) this.prev[i] = p[i].y;

    // Đếm bước: gối trái/phải thay nhau lên xuống
    if (this.run > 0.15) {
      let d = null, thr = 0.06;
      if (kneesOk) d = (p[25].y - p[26].y) / S;
      else if (ok(15) && ok(16)) { d = (p[15].y - p[16].y) / S; thr = 0.15; }
      if (d != null) {
        if (this.stepSign >= 0 && d < -thr) { this.stepSign = -1; this.steps++; }
        else if (this.stepSign <= 0 && d > thr) { this.stepSign = 1; this.steps++; }
      }
    }

    // --- Đổi làn: nghiêng hoặc bước sang trái/phải ---
    const Wn = Math.max(this.Wn, b.W0 * 0.75);
    const off = (cx - b.cx0) / Wn - 0.9 * (tilt - b.tilt0);
    if (this.lane === 0) {
      if (off < -th.lane) this.lane = -1;
      else if (off > th.lane) this.lane = 1;
    } else if (this.lane === -1) {
      if (off > -th.laneOut) this.lane = off > th.lane ? 1 : 0;
    } else if (off < th.laneOut) this.lane = off < -th.lane ? -1 : 0;
    this.laneX = clamp(off / (th.lane * 2), -1, 1);
    if (this.lane === 0 && Math.abs(off) < 0.2 && !this.calib) b.cx0 = damp(b.cx0, cx, 0.05, dt);

    // --- Nhảy: cả thân bật lên nhanh, hai cổ chân cùng rời đất ---
    const rise = (b.bodyY - bodyY) / S;
    const vUp = this.prevBodyY == null ? 0 : -(bodyY - this.prevBodyY) / dt / S;
    this.vUp = damp(this.vUp, vUp, 14, dt);
    this.prevBodyY = bodyY;
    let ankleMin = null;
    if (anklesOk) {
      if (b.ankL == null) { b.ankL = p[27].y; b.ankR = p[28].y; }
      ankleMin = Math.min((b.ankL - p[27].y) / S, (b.ankR - p[28].y) / S);
      if (!this.air) {
        // mặt đất = vị trí cổ chân thấp nhất gần đây
        b.ankL = p[27].y > b.ankL ? damp(b.ankL, p[27].y, 6, dt) : damp(b.ankL, p[27].y, 0.25, dt);
        b.ankR = p[28].y > b.ankR ? damp(b.ankR, p[28].y, 6, dt) : damp(b.ankR, p[28].y, 0.25, dt);
      }
    }
    if (!this.air && !this.crouch && t - this.lastJumpT > 0.45 && rise > th.jump && this.vUp > th.jumpV &&
        (ankleMin == null ? rise > th.jump + 0.05 : ankleMin > 0.035)) {
      this.air = true; this.jumpSeq++; this.lastJumpT = t;
    } else if (this.air && (rise < th.jump * 0.45 || t - this.lastJumpT > 1.3)) {
      this.air = false; this.lastLandT = t;
    }

    // --- Ngồi xổm / cúi: vai hạ thấp rõ rệt ---
    const drop = (sm.y - b.smY) / b.S0;
    if (!this.crouch && !this.air && t - this.lastLandT > 0.35 && drop > th.crouch) this.crouch = true;
    else if (this.crouch && drop < th.crouchOut) this.crouch = false;

    // tư thế chuẩn trôi chậm theo người chơi (khi bé tiến/lùi)
    if (!this.air && !this.crouch && !this.calib) {
      if (Math.abs(rise) < 0.1) b.bodyY = damp(b.bodyY, bodyY, 0.7, dt);
      if (Math.abs(drop) < 0.08) {
        b.smY = damp(b.smY, sm.y, 0.7, dt);
        if (this.hipMode) b.S0 = damp(b.S0, L, 0.4, dt);
      }
    }

    // --- Giơ hai tay qua đầu: tăng tốc ---
    const headY = ok(0) ? p[0].y : sm.y - 0.35 * S;
    const up = ok(15) && ok(16) && p[15].y < headY - 0.05 * S && p[16].y < headY - 0.05 * S;
    this.handsUp = up;
    if (up) {
      this.upTime += dt;
      if (this.upTime > 0.2 && !this.boostLatched && t - this.lastBoostT > 1.0) {
        this.boostSeq++; this.boostLatched = true; this.lastBoostT = t;
      }
    } else { this.upTime = 0; this.boostLatched = false; }

    // --- Con trỏ bằng tay (chọn menu) ---
    let cur = null;
    for (const [w, e, side] of [[15, 13, -1], [16, 14, 1]]) {
      if (!ok(w)) continue;
      const raised = p[w].y < sm.y + 0.55 * S && (!ok(e) || p[w].y < p[e].y + 0.05 * S);
      if (!raised) continue;
      if (!cur || p[w].y < cur.wy) {
        cur = {
          wy: p[w].y,
          x: clamp(0.5 + (p[w].x - (sm.x + side * 0.55 * Wn)) / (2.6 * Wn), 0, 1),
          y: clamp(0.5 + (p[w].y - (sm.y - 0.2 * S)) / (2.2 * S), 0, 1),
        };
      }
    }
    this.cursor = cur ? { x: cur.x, y: cur.y } : null;

    // --- Gợi ý vị trí đứng ---
    let hint = 'ok';
    if (!this.hipMode) hint = 'back';
    else if (!kneesOk) hint = 'legs';
    else if (W < 0.05) hint = 'closer';
    else if (cx < 0.15) hint = 'right';
    else if (cx > 0.85) hint = 'left';
    this.hint = hint;

    this.dbg = { E: this.E, off, rise, drop, vUp: this.vUp, ankleMin, S };
    return this.state();
  }

  _absent(dt) {
    this.present = false;
    this.absentTime += dt; this.presentTime = 0;
    this.run = damp(this.run, 0, 4, dt);
    this.E = damp(this.E, 0, 4, dt);
    this.crouch = false; this.air = false; this.handsUp = false; this.upTime = 0;
    this.cursor = null; this.hint = 'noperson';
    return this.state();
  }

  state() {
    return {
      present: this.present, fullBody: this.fullBody, run: this.run, lane: this.lane, laneX: this.laneX,
      crouch: this.crouch, air: this.air, jumpSeq: this.jumpSeq, boostSeq: this.boostSeq, handsUp: this.handsUp,
      cursor: this.cursor, steps: this.steps, calibrating: !!this.calib, calibProgress: this.calibProgress,
      calibrated: this.calibrated, hint: this.hint,
    };
  }

  // Điểm khớp (đã lọc, đã lật gương) để vẽ hình que
  points() {
    if (!this.present) return null;
    return TRACKED.map((i) => (this.p[i] ? [this.p[i].x, this.p[i].y, this.p[i].v] : [0, 0, 0]));
  }
}
