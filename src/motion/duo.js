// Nhận diện 2 bé bằng HAI bộ nhận diện, mỗi bộ chỉ tìm 1 người (bản 2.5).
// Lý do: bộ nhận diện của MediaPipe mạnh khi tìm 1 người; bắt nó tìm 2 người trên cả khung hình thì người thứ hai hay bị sót
// khi các bé đứng xa camera (người nhỏ trong hình). Ở đây mỗi bé có một bộ riêng, chỉ nhìn một "vùng" của khung hình:
//   • chưa thấy ai: bộ 0 tìm nửa trái, bộ 1 tìm nửa phải (chồng nhau một dải nhỏ ở giữa);
//   • đã thấy một bé: bộ còn lại tìm ở phần khung hình bên cạnh bé đó (bé đó được che đi để không nhận nhầm), tìm mãi
//     không thấy thì đổi sang bên kia;
//   • đang theo một bé: vùng đứng yên, bé tới gần mép vùng thì vùng trượt theo từ từ (không làm mất dấu);
//   • lỡ hai bộ cùng bám một người: bộ bám sau nhả ra đi tìm chỗ khác;
//   • mất dấu một bé chớp nhoáng: tìm lại đúng chỗ bé vừa đứng trước đã (trong 1 giây không nhận người khác vào chỗ của bé);
//   • lỡ bám nhầm một người / vật ĐỨNG YÊN (người lớn ngồi phía sau, búp bê, tranh ảnh…) trong khi bé thật đang vận động ở chỗ
//     khác: một bộ "dò thêm" thỉnh thoảng nhìn phần còn lại của khung hình, thấy vậy thì nhường chỗ cho bé đang vận động.
// File này chỉ có phần tính toán (không đụng camera / MediaPipe) để thử được bằng máy; pose.js lo phần cắt hình và gọi bộ nhận diện.
// Toạ độ: phần của khung hình (0..1), chưa lật gương. Kết quả là các tư thế trong toạ độ cả khung hình, y như cách cũ trả về.
import { clamp } from '../shared/util.js';

// win: bề ngang vùng nhìn (phần bề ngang khung hình; khung hình rộng thì tự thu lại để không rộng hơn chiều cao)
// home: chưa thấy ai thì bộ 0 tìm trong [0, home], bộ 1 tìm trong [1 − home, 1]
// edge: bé tới gần mép vùng chừng này (phần bề ngang vùng) thì vùng bắt đầu trượt theo · slide: mỗi khung hình trượt tối đa chừng này
// swap: tìm một chỗ chừng này khung hình không thấy thì đổi sang chỗ tìm kế tiếp (đổi nhanh: lúc chưa bám ai thì khung hình nào bộ
// nhận diện cũng dò lại từ đầu, nên đổi chỗ không mất gì mà bé vào lại ở đâu cũng thấy ngay) · minFree: bên nào hẹp hơn chừng này thì khỏi tìm
// same: hai tư thế có các điểm chính cách nhau dưới chừng này × bề ngang vai thì là cùng một người
// maskX: che bé kia bằng một cột rộng 2 × maskX × bề ngang vai (đầu + thân; tay dang ra ngoài thì không che)
// Chống "bóng ma" (khi bé kia đã bị che, bộ nhận diện dễ bám nhầm vào phần còn sót của bé đó hoặc đồ vật giống người — mũ, bóng,
// gối, tranh ảnh…): trial: trong chừng này khung hình đầu, người mới tìm được phải "ra dáng người" (hông không nằm trên vai, thân
// người không co rúm lại nhỏ hơn minBody bề ngang khung hình), không nằm trong cột che của bé kia, không nhỏ hơn bé kia quá minSize
// lần, và nếu đứng sát bé kia (tâm cách dưới adj × bề ngang vai) thì phải to ít nhất adjSize lần bé đó (vật nhỏ ngay cạnh một bé là
// phần còn sót / đồ bé cầm); không đạt thì bỏ và che luôn chỗ đó avoid giây để tìm chỗ khác ·
// confirm: phải thấy liên tục chừng này khung hình mới báo cho game (lọc những lần nháy một hai khung hình)
// (các khoảng thời gian tính bằng giây)
// avoid: che chỗ vừa bám nhầm trong chừng này giây · limb: tay chân bé kia cũng được che bằng những nét dày limb × bề ngang vai (mỗi bên)
// grace: mất dấu một bé chưa quá chừng này giây mà thấy lại đúng chỗ cũ thì coi như chưa hề mất (báo cho game ngay, khỏi chờ confirm)
// reserve: trong chừng này giây sau khi mất dấu, bộ đó chỉ nhận lại người ở quanh chỗ bé vừa đứng (cách dưới near × bề ngang vai)
// Nhường chỗ cho bé đang vận động:
// move / moveN / moveCore: coi là "có vận động" khi ít nhất moveN điểm (tay, chân, đầu…) dời quá move × bề ngang vai, hoặc cả người dời quá moveCore
// (không dưới moveMin bề ngang khung hình — người ở xa thì các điểm rung nhiều hơn); phải có hai lần như vậy trong vòng 1 giây mới tính.
// Chỉ xét những điểm bộ nhận diện thấy rất rõ (độ chắc từ moveVis trở lên): điểm bị khuất / ngoài khung hình là điểm "đoán", rung lung tung
// proven: đã vận động cộng dồn chừng này giây thì là "bé đã chơi" · idleNew / idleProven: người chưa chơi / bé đã chơi đứng yên quá chừng
// này giây mới có thể bị thay · scoutEvery: bộ dò thêm nhìn một lần mỗi chừng này giây (chỉ khi có người đang đứng yên như vậy) ·
// thấy ai đó thì bám theo người đó (cách nhau scoutStep giây): scoutSeen lần đầu để các điểm ổn định, sau đó xét vận động y như với hai bé;
// theo dõi scoutWatch giây mà người đó không vận động thì thôi, scoutIgnore giây sau mới xem lại người đó ·
// scoutFar: người mới không được ở xa camera hơn người bị thay quá chừng này · swapSeek: bộ được nhường có chừng này giây để bám
// người mới, không được thì quay về người cũ · swapAvoid: trong lúc đó che người cũ đi
export const DUO = {
  win: 0.7, home: 0.56, edge: 0.1, slide: 0.012, swap: 2, minFree: 0.12, same: 0.6, maskX: 0.95, limb: 0.28,
  trial: 8, confirm: 3, minSize: 0.3, minBody: 0.02, adj: 2.5, adjSize: 0.6, avoid: 1.5, grace: 0.5, reserve: 1, near: 2.5,
  move: 0.3, moveN: 2, moveCore: 0.25, moveMin: 0.012, moveVis: 0.85, proven: 3, idleNew: 2, idleProven: 8,
  scoutEvery: 0.6, scoutStep: 0.09, scoutSeen: 3, scoutWatch: 1.2, scoutIgnore: 4, scoutFar: 0.05, swapSeek: 1, swapAvoid: 3,
};

const vis = (p) => (p.visibility == null ? 1 : p.visibility);
const KEY = [0, 11, 12, 23, 24]; // mũi, hai vai, hai hông
const ACT = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]; // các điểm dùng để xét "có vận động không"
const LIMBS = [[11, 13], [13, 15], [15, 19], [12, 14], [14, 16], [16, 20], [23, 25], [25, 27], [27, 31], [24, 26], [26, 28], [28, 32]]; // tay, bàn tay, chân, bàn chân

// "Lõi" của một người (toạ độ cả khung hình): cx = tâm ngang · sw = bề ngang vai (theo bề ngang khung hình) ·
// top / bottom = từ đỉnh đầu tới chân (theo chiều cao khung hình). aspect = bề ngang / chiều cao khung hình.
export function coreOf(lm, aspect) {
  const ls = lm[11], rs = lm[12];
  const hipOk = vis(lm[23]) > 0.5 && vis(lm[24]) > 0.5;
  const smx = (ls.x + rs.x) / 2, smy = (ls.y + rs.y) / 2;
  let sw = Math.abs(ls.x - rs.x);
  if (hipOk) sw = Math.max(sw, (0.62 * Math.abs((lm[23].y + lm[24].y) / 2 - smy)) / aspect); // quay nghiêng người thì vai hẹp lại: lấy theo chiều dài thân
  sw = clamp(sw, 0.03, 0.35);
  const cx = hipOk ? (smx * 2 + (lm[23].x + lm[24].x) / 2) / 3 : smx;
  const top = Math.min(vis(lm[0]) > 0.3 ? lm[0].y : smy, smy) - 0.75 * sw * aspect;
  let bottom = smy + 1.6 * sw * aspect; // ít nhất che tới dưới ngực
  for (const i of [23, 24, 25, 26, 27, 28]) if (vis(lm[i]) > 0.5) bottom = Math.max(bottom, lm[i].y + 0.25 * sw * aspect);
  if (!hipOk) bottom = 1.05; // chỉ thấy nửa người trên: che tới hết khung hình
  return { cx, sw, top, bottom };
}

// Người mới tìm được có "ra dáng người đang đứng / chơi" không: hông phải ở dưới vai (cho phép cúi gập người: hông ngang vai);
// hông nằm hẳn phía trên vai (lộn ngược) thì là bám nhầm vào đồ vật. Chỉ thấy nửa người trên thì không xét.
export function looksUpright(lm, core, aspect) {
  if (!(vis(lm[23]) > 0.5 && vis(lm[24]) > 0.5)) return true;
  const dy = (lm[23].y + lm[24].y) / 2 - (lm[11].y + lm[12].y) / 2;
  return dy > -0.3 * core.sw * aspect;
}

// Tay chân của một người thành các nét dày để che: [x0, y0, x1, y1, r] (toạ độ cả khung hình; r = nửa bề dày, theo bề ngang khung hình)
export function limbSegs(lm, core, o = DUO) {
  const out = [], r = o.limb * core.sw;
  for (const [a, b] of LIMBS) {
    const p = lm[a], q = lm[b];
    if (!p || !q || vis(p) <= 0.5 || vis(q) <= 0.5) continue;
    out.push([p.x, p.y, q.x, q.y, r]);
  }
  return out;
}

// "Gần camera" tới đâu (số càng lớn càng gần): chân càng thấp trong hình + người càng to thì càng gần.
// Chỉ thấy nửa người trên (chân ra ngoài khung hình) = đứng sát camera.
export function nearOf(core) { return Math.min(core.bottom, 1.05) + core.sw; }

// Cỡ thật của một người trong hình (theo bề ngang khung hình): bề ngang vai hoặc chiều dài thân, lấy số lớn hơn
// (quay nghiêng thì vai hẹp nhưng thân vẫn dài; "bóng ma" co rúm thì cả hai đều bé tí)
export function bodySize(lm, aspect) {
  const sw = Math.abs(lm[11].x - lm[12].x);
  if (!(vis(lm[23]) > 0.5 && vis(lm[24]) > 0.5)) return sw;
  return Math.max(sw, Math.abs((lm[23].y + lm[24].y) / 2 - (lm[11].y + lm[12].y) / 2) / aspect);
}

export class DuoZones {
  constructor(opt = {}) {
    this.o = { ...DUO, ...opt };
    this.reset();
  }

  reset() {
    this.u = [0, 1].map((i) => ({ i, has: false, lm: null, core: null, x0: 0, w: 0, lastCx: null, miss: 0, since: 0, sliding: false, avoid: [],
      lost: null, seek: null, ref: null, refC: null, refT: 0, movedAt: 0, lastMove: -1e9, activeT: 0 }));
    this.aspect = 4 / 3;
    this.t = 0; this._tick = false; // giờ hiện tại (giây)
    this.drops = 0; // số lần hai bộ bám trùng một người (để theo dõi)
    this.ghosts = 0; // số lần bỏ một "bóng ma"
    this.swaps = 0; // số lần nhường chỗ cho một bé đang vận động
    this.sc = { at: -1e9, k: 0, x0: 0, w: 0, cand: null, avoid: [], runs: 0 }; // bộ dò thêm
  }

  // Đầu mỗi khung hình: báo giờ hiện tại (mili giây). Không gọi thì coi như mỗi khung hình cách nhau 1/30 giây.
  begin(tMs) { this.t = tMs / 1000; this._tick = true; }

  winW(aspect) { return clamp(Math.min(this.o.win, 1 / aspect), 0.5, 1); }

  // Trước khi nhận diện cho bộ i: chọn vùng nhìn và các ô che. vw, vh: cỡ khung hình camera (điểm ảnh).
  // Trả về { sx, sw: vùng cắt theo điểm ảnh (cao hết khung hình) · masks: các ô che [x0, y0, x1, y1] trong vùng cắt (0..1) }
  plan(i, vw, vh) {
    if (i === 0 && !this._tick) this.begin((this.t + 1 / 30) * 1000);
    const o = this.o, u = this.u[i], other = this.u[1 - i], t = this.t;
    const aspect = (this.aspect = vw / vh), W = this.winW(aspect);
    const full = []; // các ô che, toạ độ cả khung hình
    let segs = []; // tay chân bé kia (nét dày), toạ độ cả khung hình
    if (u.seek && (u.has || t > u.seek.until)) {
      // vừa được nhường chỗ mà hết giờ vẫn chưa bám được người mới: thôi, bỏ che người cũ để quay về
      if (!u.has) u.avoid = u.avoid.filter((a) => !a.swap);
      u.seek = null;
    }
    if (u.lost && t - u.lost.t > o.reserve) u.lost = null;
    let x0;
    if (u.has) {
      // đang theo một bé: vùng đứng yên; bé tới gần mép vùng thì trượt theo từ từ cho tới khi bé lại ở giữa
      const c = u.core, want = clamp(c.cx - W / 2, 0, 1 - W);
      if (c.cx - c.sw < u.x0 + o.edge * W || c.cx + c.sw > u.x0 + W - o.edge * W) u.sliding = true;
      if (u.sliding) { u.x0 += clamp(want - u.x0, -o.slide, o.slide); if (Math.abs(want - u.x0) < 0.02) u.sliding = false; }
      x0 = clamp(u.x0, 0, 1 - W);
    } else if (u.seek) {
      // vừa được nhường chỗ: nhìn thẳng vào chỗ người mới
      x0 = clamp(u.seek.cx - W / 2, 0, 1 - W);
    } else if (u.lost) {
      // vừa mất dấu bé của mình (chưa quá reserve giây): giữ nguyên vùng nhìn, tìm lại đúng chỗ đó
      x0 = clamp(u.x0, 0, 1 - W);
    } else if (other.has) {
      // bé kia đã thấy: tìm ở phần khung hình bên cạnh bé đó — trước tiên là bên bé mình vừa đứng (nếu biết), không thì bên rộng hơn
      const c = other.core, pad = 0.02;
      const freeL = c.cx - c.sw + pad, freeR = 1 - (c.cx + c.sw - pad);
      const pref = u.lastCx != null ? (u.lastCx < c.cx ? -1 : 1) : freeR >= freeL ? 1 : -1;
      const cands = [];
      const add = (x) => { x = clamp(x, 0, 1 - W); if (!cands.some((y) => Math.abs(y - x) < 0.04)) cands.push(x); };
      for (const side of [pref, -pref]) {
        if ((side > 0 ? freeR : freeL) < o.minFree) continue;
        if (side > 0) { add(c.cx + c.sw - pad); add(1 - W); } else { add(c.cx - c.sw + pad - W); add(0); }
      }
      if (!cands.length) cands.push(pref > 0 ? 1 - W : 0);
      x0 = cands[Math.floor(u.miss / o.swap) % cands.length];
    } else {
      // chưa thấy ai: bộ 0 tìm nửa trái, bộ 1 tìm nửa phải
      x0 = i === 0 ? 0 : 1 - W;
      full.push(i === 0 ? [o.home, -1, 2, 2] : [-1, -1, 1 - o.home, 2]);
    }
    if (other.has) {
      const c = other.core, a = c.cx - o.maskX * c.sw, b = c.cx + o.maskX * c.sw;
      if (u.has) {
        // không bao giờ che lên bé mình đang theo (hai bé đứng sát / đi ngang qua nhau thì giữ bé đang theo): chỉ che phần nằm ngoài bé đó
        const k0 = u.core.cx - u.core.sw, k1 = u.core.cx + u.core.sw;
        if (a < k0) full.push([a, c.top, Math.min(b, k0), c.bottom]);
        if (b > k1) full.push([Math.max(a, k1), c.top, b, c.bottom]);
      } else { full.push([a, c.top, b, c.bottom]); segs = limbSegs(other.lm, c, o); } // đang tìm: che cả tay chân bé kia
    }
    // những chỗ vừa bám nhầm ("bóng ma", người không phải bé của mình): che thêm một lúc để bộ nhận diện tìm chỗ khác (chỉ khi đang tìm)
    if (u.avoid.length) { u.avoid = u.avoid.filter((a) => a.until > t); if (!u.has) for (const a of u.avoid) full.push(a.box); }
    // làm tròn theo điểm ảnh để lúc đổi toạ độ về cả khung hình không bị lệch
    const sw = Math.min(vw, Math.max(16, Math.round(W * vw))), sx = clamp(Math.round(x0 * vw), 0, vw - sw);
    u.x0 = sx / vw; u.w = sw / vw;
    return { sx, sw, masks: this._toCrop(full, u.x0, u.w), segs: this._segsToCrop(segs, u.x0, u.w) };
  }

  // đổi các ô che / nét che từ toạ độ cả khung hình sang toạ độ vùng cắt (0..1)
  _toCrop(full, x0, w) {
    const masks = [];
    for (const m of full) {
      const a = clamp((m[0] - x0) / w, 0, 1), b = clamp((m[2] - x0) / w, 0, 1), t = clamp(m[1], 0, 1), d = clamp(m[3], 0, 1);
      if (b - a > 0.004 && d - t > 0.004) masks.push([a, t, b, d]);
    }
    return masks;
  }
  _segsToCrop(segs, x0, w) {
    const out = [];
    for (const s of segs) {
      const a = (s[0] - x0) / w, b = (s[2] - x0) / w, r = s[4] / w;
      if (Math.max(a, b) + r < 0 || Math.min(a, b) - r > 1) continue; // nằm ngoài vùng cắt
      out.push([a, s[1], b, s[3], r]);
    }
    return out;
  }

  // ô che "cột" của một người (đầu + thân + chân)
  _column(c) { return [c.cx - this.o.maskX * c.sw, c.top, c.cx + this.o.maskX * c.sw, c.bottom]; }

  // Người mới tìm được (33 điểm, toạ độ cả khung hình) có phải "bóng ma" không. others: lõi của những người đang được bám.
  _ghost(lm, core, others) {
    const o = this.o, A = this.aspect, size = bodySize(lm, A);
    if (!looksUpright(lm, core, A) || size < o.minBody) return true; // lộn ngược hoặc co rúm lại
    for (const c of others) {
      const d = Math.abs(core.cx - c.cx);
      if (d < (o.maskX + 0.1) * c.sw) return true; // nằm ngay trong cột che người đó: không thể là một người khác
      const cs = c.size || c.sw;
      if (size < o.minSize * cs) return true; // nhỏ xíu so với người đó: đồ chơi, tranh ảnh, người đứng xa phía sau
      if (d < o.adj * c.sw && size < o.adjSize * cs) return true; // vật nhỏ ngay sát người đó: phần còn sót / đồ đang cầm
    }
    return false;
  }

  // Người này có vận động so với lần xem trước không? ref / refC: các điểm và tâm vai lần trước (đã đổi về cùng đơn vị bề ngang khung hình)
  _moved(pts, cxy, ref, refC, sw) {
    const o = this.o, thr = Math.max(o.move * sw, o.moveMin), thrC = Math.max(o.moveCore * sw, 0.8 * o.moveMin);
    let n = 0;
    for (let k = 0; k < pts.length; k++) if (pts[k] && ref[k] && Math.hypot(pts[k][0] - ref[k][0], pts[k][1] - ref[k][1]) > thr) n++;
    return n >= o.moveN || Math.hypot(cxy[0] - refC[0], cxy[1] - refC[1]) > thrC;
  }
  _points(lm) {
    const A = this.aspect;
    const v = this.o.moveVis;
    return { pts: ACT.map((k) => (lm[k] && vis(lm[k]) >= v ? [lm[k].x, lm[k].y / A] : null)), cxy: [(lm[11].x + lm[12].x) / 2, (lm[11].y + lm[12].y) / 2 / A] };
  }
  // theo dõi vận động của bé mà bộ u đang bám
  _activity(u, lm, core) {
    if (u.since <= this.o.trial) { u.ref = null; return; } // mấy khung hình đầu các điểm còn chưa ổn định: chưa xét
    const { pts, cxy } = this._points(lm);
    if (!u.ref) { u.ref = pts; u.refC = cxy; u.refT = this.t; return; }
    if (this._moved(pts, cxy, u.ref, u.refC, core.sw)) {
      // một lần dời lẻ loi (các điểm giật một cái) thì chưa tính; hai lần trong vòng 1 giây mới là đang vận động
      const gap = this.t - u.lastMove;
      if (gap > 0 && gap < 1) { u.activeT += gap; u.movedAt = this.t; }
      u.lastMove = this.t; u.ref = pts; u.refC = cxy; u.refT = this.t;
    } else if (this.t - u.refT > 0.5) { u.ref = pts; u.refC = cxy; u.refT = this.t; } // lấy mốc mới mỗi nửa giây: các điểm trôi chậm thì không tính là vận động
    else for (let k = 0; k < pts.length; k++) if (pts[k] && !u.ref[k]) u.ref[k] = pts[k];
  }
  // bé của bộ u đứng yên đủ lâu để có thể bị thay bằng một người đang vận động?
  _replaceable(u) {
    const o = this.o, s = u.has ? u : u.lost; // vừa mất dấu chớp nhoáng thì xét theo lúc còn thấy
    return !!s && s.since >= o.trial && this.t - s.movedAt >= (s.activeT >= o.proven ? o.idleProven : o.idleNew);
  }
  // lõi của người mà bộ u đang giữ chỗ (đang bám, hoặc vừa mất dấu chưa quá reserve giây)
  _held(u) { return u.has ? u.core : u.lost && this.t - u.lost.t <= this.o.reserve ? u.lost.core : null; }

  // Sau khi nhận diện cho bộ i: lm = 33 điểm của người tìm được trong vùng cắt (toạ độ 0..1 của vùng) hoặc null.
  // Trả về tư thế đã đổi sang toạ độ cả khung hình (hoặc null).
  commit(i, lm) {
    const u = this.u[i], t = this.t;
    if (!lm || lm.length < 29) {
      this._lose(u);
      return null;
    }
    const full = new Array(lm.length);
    for (let k = 0; k < lm.length; k++) { const p = lm[k]; full[k] = { x: u.x0 + p.x * u.w, y: p.y, z: (p.z || 0) * u.w, visibility: p.visibility }; }
    const core = coreOf(full, this.aspect), o = this.o, other = this.u[1 - i];
    // một bé không thể "nhảy" đi xa trong một khung hình: bộ nhận diện vừa bám sang người khác → coi như mất dấu bé của mình
    if (u.has && Math.abs(core.cx - u.core.cx) > o.near * Math.max(core.sw, u.core.sw)) this._lose(u);
    if (!u.has || u.since < o.trial) {
      // người mới tìm được: lọc "bóng ma"
      // "người khác" để so: bé kia, và người cũ vừa nhường chỗ (đang bị che) — phần còn sót quanh họ không phải là một người mới
      const others = other.has ? [other.core] : [];
      for (const a of u.avoid) if (a.core) others.push(a.core);
      let bad = this._ghost(full, core, others), until = t + o.avoid;
      if (bad) this.ghosts++;
      else if (!u.has && u.seek && Math.abs(core.cx - u.seek.cx) > o.near * core.sw) {
        // vừa được nhường chỗ để bám một người cụ thể mà lại thấy người ở chỗ khác hẳn: không phải người đó
        bad = true; until = u.seek.until;
      }
      else if (!u.has && u.lost && Math.abs(core.cx - u.lost.cx) > o.near * Math.max(core.sw, u.lost.sw)) {
        // vừa mất dấu bé của mình mà thấy một người ở chỗ khác hẳn: chưa nhận vội (giữ chỗ cho bé), che người đó đi để tìm lại bé
        bad = true; until = u.lost.t + o.reserve;
      }
      if (bad) {
        u.avoid.push({ box: this._column(core), until });
        if (u.avoid.length > 4) u.avoid.shift();
        this._lose(u);
        return null;
      }
    }
    if (!u.has) {
      const L = u.lost;
      if (L && t - L.t <= o.grace && Math.abs(core.cx - L.cx) <= 1.2 * Math.max(core.sw, L.sw)) {
        // thấy lại đúng bé vừa mất dấu: coi như chưa hề mất (riêng mốc so sánh vận động thì lấy lại từ đầu: vừa dò lại, các điểm hay lệch)
        u.since = L.since; u.ref = null; u.refC = null; u.movedAt = L.movedAt; u.lastMove = L.lastMove; u.activeT = L.activeT;
      } else { u.ref = null; u.refC = null; u.movedAt = t; u.lastMove = -1e9; u.activeT = 0; } // một người mới
      u.lost = null; u.seek = null;
    }
    core.size = bodySize(full, this.aspect);
    u.has = true; u.lm = full; u.core = core; u.miss = 0; u.since++; u.lastCx = core.cx;
    this._activity(u, full, core);
    return full;
  }

  // bộ u không thấy bé của mình trong khung hình này
  _lose(u) {
    if (u.has && u.since >= this.o.trial && !u.lost) { // chỉ giữ chỗ cho người đã bám ổn định (qua giai đoạn lọc "bóng ma")
      u.lost = { cx: u.core.cx, sw: u.core.sw, core: u.core, t: this.t, since: u.since, movedAt: u.movedAt, lastMove: u.lastMove, activeT: u.activeT };
    }
    u.has = false; u.lm = null; u.core = null; u.miss++; u.since = 0; u.sliding = false;
  }

  // hai bộ đang bám cùng một người?
  same(a, b) {
    const s = Math.max(a.core.sw, b.core.sw);
    let d = 0, n = 0;
    for (const k of KEY) {
      const p = a.lm[k], q = b.lm[k];
      if (vis(p) > 0.3 && vis(q) > 0.3) { d += Math.hypot(p.x - q.x, (p.y - q.y) / this.aspect); n++; }
    }
    return n >= 2 ? d / n < this.o.same * s : Math.abs(a.core.cx - b.core.cx) < 0.5 * s;
  }

  // Cuối khung hình: bỏ trùng rồi trả về các tư thế (0–2), toạ độ cả khung hình
  finish() {
    const [a, b] = this.u;
    if (a.has && b.has && this.same(a, b)) {
      // bộ bám sau thì nhả ra; cùng lúc thì bộ nào "trái nửa" của mình thì nhả (bộ 0 giữ người ở nửa trái, bộ 1 giữ người ở nửa phải)
      const drop = a.since !== b.since ? (a.since < b.since ? a : b) : a.core.cx < 0.5 ? b : a;
      drop.has = false; drop.lm = null; drop.core = null; drop.miss = 1; drop.since = 0; drop.sliding = false; drop.lastCx = null; drop.lost = null;
      this.drops++;
    }
    this._tick = false;
    // báo cho game: chỉ những người đã thấy liên tục đủ confirm khung hình
    const out = [];
    if (a.has && a.since >= this.o.confirm) out.push(a.lm);
    if (b.has && b.since >= this.o.confirm) out.push(b.lm);
    return out;
  }

  // ---- Bộ dò thêm: nhường chỗ cho bé đang vận động ----
  // Chỉ cần nhìn khi cả hai bộ đều đang bám ai đó và có ít nhất một người đứng yên đủ lâu (xem _replaceable)
  scoutDue() {
    const [a, b] = this.u, S = this.sc;
    if (!(this._held(a) && this._held(b)) || !(this._replaceable(a) || this._replaceable(b))) { S.cand = null; return false; }
    return this.t - S.at >= (S.cand ? this.o.scoutStep : this.o.scoutEvery) - 1e-6;
  }

  // Vùng nhìn + ô che cho bộ dò thêm: che cả hai người đang được bám, nhìn phần còn lại (luân phiên nửa trái / nửa phải)
  scoutPlan(vw, vh) {
    const S = this.sc, aspect = (this.aspect = vw / vh), W = this.winW(aspect);
    S.at = this.t; S.runs++;
    if (!S.cand) S.k ^= 1;
    const want = S.cand ? S.x0 : S.k ? 1 - W : 0;
    const sw = Math.min(vw, Math.max(16, Math.round(W * vw))), sx = clamp(Math.round(want * vw), 0, vw - sw);
    S.x0 = sx / vw; S.w = sw / vw;
    const full = [];
    let segs = [];
    for (const u of this.u) {
      const c = this._held(u);
      if (c) full.push(this._column(c));
      if (u.has) segs = segs.concat(limbSegs(u.lm, u.core, this.o));
    }
    S.avoid = S.avoid.filter((a) => a.until > this.t);
    for (const a of S.avoid) full.push(a.box);
    return { sx, sw, masks: this._toCrop(full, S.x0, S.w), segs: this._segsToCrop(segs, S.x0, S.w) };
  }

  // Kết quả của bộ dò thêm (33 điểm trong vùng cắt hoặc null). Bám theo cùng một người mà thấy người đó vận động (hai lần dời trong
  // vòng 1 giây), không ở xa camera hơn hẳn → bộ đang bám người đứng yên chuyển sang người này. Trả về bộ vừa nhường chỗ (hoặc null).
  scoutCommit(lm) {
    const S = this.sc, o = this.o, t = this.t;
    if (!lm || lm.length < 29) { S.cand = null; return null; }
    const full = new Array(lm.length);
    for (let k = 0; k < lm.length; k++) { const p = lm[k]; full[k] = { x: S.x0 + p.x * S.w, y: p.y, z: (p.z || 0) * S.w, visibility: p.visibility }; }
    const core = coreOf(full, this.aspect);
    if (this._ghost(full, core, this.u.map((u) => this._held(u)).filter(Boolean))) {
      S.avoid.push({ box: this._column(core), until: t + o.avoid });
      if (S.avoid.length > 4) S.avoid.shift();
      S.cand = null;
      return null;
    }
    const { pts, cxy } = this._points(full), c = S.cand;
    if (c && Math.abs(core.cx - c.core.cx) <= 1.2 * Math.max(core.sw, c.core.sw)) {
      c.n++; c.core = core;
      if (c.n === o.scoutSeen) { c.ref = pts; c.refC = cxy; c.refT = t; } // các điểm đã ổn định: lấy mốc
      else if (c.n > o.scoutSeen) {
        if (this._moved(pts, cxy, c.ref, c.refC, core.sw)) {
          if (t - c.lastMove < 1) c.active = true;
          c.lastMove = t; c.ref = pts; c.refC = cxy; c.refT = t;
        } else if (t - c.refT > 0.5) { c.ref = pts; c.refC = cxy; c.refT = t; }
      }
    } else S.cand = { n: 1, t0: t, active: false, lastMove: -1e9, core, ref: null, refC: null, refT: t };
    const cand = S.cand;
    if (!cand.active) {
      if (t - cand.t0 > o.scoutWatch) {
        // theo dõi đủ lâu mà người này không vận động: thôi, lát nữa xem lại
        S.avoid.push({ box: this._column(cand.core), until: t + o.scoutIgnore });
        if (S.avoid.length > 4) S.avoid.shift();
        S.cand = null;
      }
      return null;
    }
    S.cand = null;
    // chọn bộ nhường chỗ: người chưa từng chơi trước, rồi tới người đứng yên lâu hơn; người mới không được ở xa camera hơn hẳn
    let pick = null;
    for (const u of this.u) {
      const c = this._held(u), s = u.has ? u : u.lost;
      if (!c || !this._replaceable(u) || nearOf(cand.core) < nearOf(c) - o.scoutFar) continue;
      const key = (s.activeT >= o.proven ? 0 : 1000) + (t - s.movedAt);
      if (!pick || key > pick.key) pick = { u, key, c };
    }
    if (!pick) return null;
    const u = pick.u;
    u.avoid = [{ box: this._column(pick.c), until: t + o.swapAvoid, swap: true, core: pick.c }]; // che người cũ; bỏ các ô che khác (có thể đang che chính người mới)
    u.seek = { cx: cand.core.cx, until: t + o.swapSeek };
    u.has = false; u.lm = null; u.core = null; u.miss = 1; u.since = 0; u.sliding = false; u.lost = null; u.lastCx = cand.core.cx;
    this.swaps++;
    return u;
  }

  // để theo dõi / vẽ thử: vùng nhìn hiện tại của hai bộ
  info() {
    return this.u.map((u) => ({ has: u.has, x0: +u.x0.toFixed(3), w: +u.w.toFixed(3), cx: u.core ? +u.core.cx.toFixed(3) : null, miss: u.miss, since: u.since,
      still: u.has ? +(this.t - u.movedAt).toFixed(1) : null, played: +u.activeT.toFixed(1) }));
  }
}

// Giữ bé thêm một chút khi mất dấu chớp nhoáng (bản 2.5): bộ nhận diện thỉnh thoảng hụt một vài khung hình (bé nhảy nhanh,
// tay che mặt…). Trong vòng HOLD giây kể từ lần thấy gần nhất, game vẫn coi bé đang đứng đó (present), giữ nguyên hình que và
// lời nhắc cũ; quá HOLD giây mới coi là không thấy. Không sửa gì trong luật nhận động tác (tracker.js): các số chạy / nhảy /
// nghiêng vẫn do tracker tính như cũ.
export const HOLD = 0.4;
export class PresenceHold {
  constructor() { this.reset(); }
  reset() { this.seenAt = [-1e9, -1e9]; this.keep = [null, null]; this.pts = [null, null]; }
  // state: trạng thái tracker vừa trả về cho bé i · pts: điểm vẽ hình que (hoặc null) · tMs: giờ hiện tại (mili giây)
  // Trả về điểm vẽ nên dùng. Sửa state.present / hint / fullBody ngay trên state nếu đang trong lúc giữ.
  apply(i, state, pts, tMs) {
    if (state.present) {
      this.seenAt[i] = tMs; this.keep[i] = { hint: state.hint, fullBody: state.fullBody }; this.pts[i] = pts;
      return pts;
    }
    if (tMs - this.seenAt[i] <= HOLD * 1000 && this.keep[i]) {
      state.present = true; state.held = true; state.hint = this.keep[i].hint; state.fullBody = this.keep[i].fullBody;
      return this.pts[i];
    }
    this.pts[i] = null;
    return pts;
  }
}

// Lời nhắc khi chơi 2 bé mà chưa thấy đủ: nói rõ bé bên nào (bên trái / bên phải màn hình) chưa thấy
export function duoHint(present0, present1) {
  if (present0 && present1) return '';
  if (!present0 && !present1) return 'Hai bé cùng đứng vào trước camera nhé!';
  return present0 ? 'Chưa thấy bé bên phải! Bé đứng vào bên phải màn hình nhé' : 'Chưa thấy bé bên trái! Bé đứng vào bên trái màn hình nhé';
}
