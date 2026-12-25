// Kiểm tra phần tính toán của cách nhận diện 2 bé mới (bản 2.5): mỗi bé một bộ nhận diện, mỗi bộ nhìn một vùng riêng.
// MediaPipe thật không chạy được ở đây nên dùng "bộ nhận diện giả" làm đúng những gì bộ thật làm:
//   • đang bám một người thì bám tiếp, chừng nào mặt + vai người đó còn trong vùng nhìn và không bị che;
//   • chưa bám ai thì chọn người to nhất nhìn thấy trong vùng (bộ thật cũng chỉ trả về 1 người nổi nhất).
// Phần thử với bộ nhận diện thật + hình người thật nằm ở bài thử trình duyệt (xem file quy trình).
import { DuoZones, DUO, coreOf, looksUpright, limbSegs, nearOf, PresenceHold, HOLD, duoHint } from '../src/motion/duo.js';
import { assignPoses } from '../src/motion/tracker.js';

let failed = 0;
function check(name, cond, info = '') {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info !== '' ? '  ' + info : ''));
  if (!cond) failed++;
}
const FPS = 30;

// 33 điểm của một người đứng thẳng: cx = tâm ngang, sw = bề ngang vai (theo bề ngang khung hình), y = cao độ vai
function personLm(p, aspect) {
  const lm = Array.from({ length: 33 }, () => ({ x: p.cx, y: p.y, z: 0, visibility: 0.1 }));
  const S = p.sw * aspect * (p.ghost ? -1 : 1); // bề ngang vai tính theo chiều cao khung hình ("đồ vật giống người": các điểm lộn ngược, hông nằm trên vai)
  const set = (i, dx, dy, v = 0.95) => { lm[i] = { x: p.cx + dx * p.sw, y: p.y + dy * S, z: 0, visibility: v }; };
  set(0, 0, -0.55); set(11, 0.5, 0); set(12, -0.5, 0); set(13, 0.7, 0.75); set(14, -0.7, 0.75); set(15, 0.75, 1.45); set(16, -0.75, 1.45);
  set(23, 0.32, 1.5); set(24, -0.32, 1.5); set(25, 0.34, 2.55); set(26, -0.34, 2.55); set(27, 0.34, 3.5); set(28, -0.34, 3.5);
  if (p.run) {
    // chạy tại chỗ (2,5 bước mỗi giây): gối nhấc luân phiên, tay đánh
    const ph = Math.sin(2 * Math.PI * 2.5 * (p.t || 0)), up = (v) => Math.max(0, v);
    set(25, 0.34, 2.55 - 0.7 * up(ph)); set(26, -0.34, 2.55 - 0.7 * up(-ph)); set(27, 0.34, 3.5 - 0.6 * up(ph)); set(28, -0.34, 3.5 - 0.6 * up(-ph));
    set(13, 0.7, 0.75 - 0.3 * ph); set(14, -0.7, 0.75 + 0.3 * ph); set(15, 0.75, 1.45 - 0.6 * ph); set(16, -0.75, 1.45 + 0.6 * ph);
  }
  if (p.arms) { // dang hai tay ngang vai
    set(13, 1.25, 0); set(14, -1.25, 0); set(15, 2.0, 0); set(16, -2.0, 0);
  }
  if (p.jit) { // rung nhẹ của bộ nhận diện trên một người đứng yên
    const t = p.t || 0;
    for (let i = 0; i < 33; i++) { lm[i].x += p.jit * p.sw * Math.sin(t * 37.1 + i * 12.9); lm[i].y += p.jit * p.sw * aspect * Math.cos(t * 29.3 + i * 7.7); }
  }
  return lm;
}
// Bộ nhận diện giả cho một vùng nhìn
class FakeLM {
  constructor() { this.track = null; this.detects = 0; }
  seen(p, x0, w, masks, people) {
    if (!p.on) return false;
    const a = p.cx - 0.5 * p.sw, b = p.cx + 0.5 * p.sw; // mặt + vai
    if (a < x0 - 1e-6 || b > x0 + w + 1e-6) return false;
    const top = p.y - 0.9 * p.sw * p.aspect, bot = p.y + 1.2 * p.sw * p.aspect;
    for (const m of masks) { // bị ô che phủ quá nửa mặt + vai thì không thấy
      const ma = x0 + m[0] * w, mb = x0 + m[2] * w;
      const ov = Math.max(0, Math.min(b, mb) - Math.max(a, ma)) / (b - a), vo = Math.max(0, Math.min(bot, m[3]) - Math.max(top, m[1])) / (bot - top);
      if (ov > 0.5 && vo > 0.5) return false;
    }
    for (const q of people) { // bị người to hơn đứng trước che quá nửa
      if (q === p || !q.on || q.sw <= p.sw) continue;
      const ov = Math.max(0, Math.min(b, q.cx + 0.5 * q.sw) - Math.max(a, q.cx - 0.5 * q.sw)) / (b - a);
      if (ov > 0.5) return false;
    }
    return true;
  }
  run(plan, vw, people) {
    const x0 = plan.sx / vw, w = plan.sw / vw;
    let who = this.track != null && this.seen(people[this.track], x0, w, plan.masks, people) ? this.track : null;
    if (who == null) {
      this.detects++;
      let best = -1; // người thật trước, to nhất trước; không còn người thật nào mới bám vào "đồ vật giống người"
      const rank = (p) => (p.ghost ? 0 : 10) + p.sw;
      people.forEach((p, k) => { if (this.seen(p, x0, w, plan.masks, people) && (best < 0 || rank(p) > rank(people[best]))) best = k; });
      who = best < 0 ? null : best;
    }
    this.track = who;
    if (who == null) return null;
    return personLm(people[who], people[who].aspect).map((q) => ({ x: (q.x - x0) / w, y: q.y, z: 0, visibility: q.visibility }));
  }
}
// chạy một cảnh: people(t) → danh sách người; trả về nhật ký từng khung hình. fps: số khung hình mỗi giây của máy (máy yếu: 10)
// scout: có bộ "dò thêm" (bộ nhận diện thứ ba)
function play({ people, secs, vw = 640, vh = 480, opt = {}, fps = FPS, scout = true }) {
  const Z = new DuoZones(opt), L = [new FakeLM(), new FakeLM()], SC = new FakeLM(), aspect = vw / vh, log = [];
  for (let f = 0; f < secs * fps; f++) {
    const t = f / fps, P = people(t).map((p) => ({ on: true, y: 0.3, ...p, aspect, t }));
    const plans = [];
    Z.begin(t * 1000);
    for (let i = 0; i < 2; i++) { const pl = Z.plan(i, vw, vh); plans.push(pl); Z.commit(i, L[i].run(pl, vw, P)); }
    if (scout && Z.scoutDue()) Z.scoutCommit(SC.run(Z.scoutPlan(vw, vh), vw, P));
    const out = Z.finish();
    // mỗi người thật có tư thế nào khớp không (tâm vai lệch dưới 0,3 bề ngang vai)
    const hit = P.map((p) => out.some((lm) => Math.abs((lm[11].x + lm[12].x) / 2 - p.cx) < 0.3 * p.sw));
    log.push({ t, f, n: out.length, hit, on: P.map((p) => p.on), out, info: Z.info(), plans, track: L.map((l) => l.track), swaps: Z.swaps });
  }
  return { log, Z, L };
}
const pct = (log, fn) => (100 * log.filter(fn).length) / log.length;

console.log('== Hai bé đứng hai bên ==');
{
  const { log, Z } = play({ secs: 10, people: (t) => [{ cx: 0.3 + 0.01 * Math.sin(t * 2), sw: 0.09 }, { cx: 0.7 + 0.01 * Math.sin(t * 1.7), sw: 0.08 }] });
  const start = DUO.confirm - 1; // phải thấy liên tục DUO.confirm khung hình mới báo cho game
  check(`Thấy đủ 2 bé từ khung hình thứ ${DUO.confirm} (0,1 giây) và suốt 10 giây`, log.every((s) => s.f < start || (s.n === 2 && s.hit[0] && s.hit[1])) && log.slice(0, start).every((s) => s.n === 0), `${pct(log, (s) => s.n === 2).toFixed(1)}%`);
  check('Mỗi bộ bám một bé, không bộ nào đổi người', new Set(log.map((s) => s.track.join())).size === 1, [...new Set(log.map((s) => s.track.join()))].join(' | '));
  check('Không lần nào hai bộ bám trùng một người', Z.drops === 0, String(Z.drops));
  const w = log[log.length - 1].info;
  check('Vùng nhìn rộng 70% khung hình (khung 4:3), bộ 0 bên trái, bộ 1 bên phải', Math.abs(w[0].w - 0.7) < 0.01 && w[0].x0 < 0.05 && w[1].x0 > 0.25, JSON.stringify(w.map((u) => [u.x0, u.w])));
  // toạ độ trả về đúng với người thật (lệch dưới 1 điểm ảnh)
  const s = log[100], truth = personLm({ cx: 0.3 + 0.01 * Math.sin((100 / FPS) * 2), sw: 0.09, y: 0.3 }, 4 / 3);
  const lm = s.out.find((q) => Math.abs((q[11].x + q[12].x) / 2 - truth[11].x / 2 - truth[12].x / 2) < 0.02);
  const err = Math.max(...[0, 11, 12, 15, 16, 23, 24, 27, 28].map((k) => Math.hypot((lm[k].x - truth[k].x) * 640, (lm[k].y - truth[k].y) * 480)));
  check('Tư thế trả về nằm đúng chỗ trong cả khung hình (lệch dưới 1 điểm ảnh)', err < 1, err.toFixed(3) + ' px');
  // cách chia bé trái / bé phải cũ (assignPoses) dùng được y nguyên
  const asg = assignPoses(s.out, 2, [null, null]);
  check('assignPoses chia đúng: bé bên trái màn hình (đã lật gương) là bé 1', asg[0] && asg[1] && 1 - (asg[0][11].x + asg[0][12].x) / 2 < 1 - (asg[1][11].x + asg[1][12].x) / 2);
}

console.log('\n== Hai bé đứng cùng một nửa khung hình ==');
{
  const { log } = play({ secs: 4, people: () => [{ cx: 0.16, sw: 0.09 }, { cx: 0.4, sw: 0.08 }] });
  const first = log.find((s) => s.n === 2);
  check('Vẫn tìm ra cả hai (bộ thứ hai tìm ở phần khung hình bên cạnh bé đã thấy) trong 0,3 giây', !!first && first.t < 0.3, first ? `sau ${first.t.toFixed(2)} giây` : 'không thấy');
  check('Sau đó thấy đủ 2 bé liên tục', log.filter((s) => s.t > 0.6).every((s) => s.n === 2 && s.hit[0] && s.hit[1]));
  const r = play({ secs: 4, people: () => [{ cx: 0.62, sw: 0.09 }, { cx: 0.86, sw: 0.08 }] });
  check('Cả hai cùng ở nửa phải cũng vậy', r.log.filter((s) => s.t > 0.6).every((s) => s.n === 2 && s.hit[0] && s.hit[1]));
}

console.log('\n== Chỉ có một bé trong khung hình ==');
{
  for (const cx of [0.25, 0.5, 0.75]) {
    const { log, Z } = play({ secs: 6, people: () => [{ cx, sw: 0.1 }] });
    check(`Bé đứng ở ${cx}: luôn chỉ báo 1 người, không nhân đôi`, log.every((s) => s.f < DUO.confirm - 1 || (s.n === 1 && s.hit[0])), `trùng ${Z.drops} lần`);
  }
  const { log } = play({ secs: 3, people: () => [] });
  check('Không có ai: không báo ai', log.every((s) => s.n === 0));
}

console.log('\n== Một bé đi ra rồi vào lại ==');
{
  const sc = (back) => play({ secs: 9, people: (t) => [{ cx: 0.35, sw: 0.09 }, { cx: t >= 5 ? back : 0.72, sw: 0.08, on: t < 3 || t >= 5 }] });
  const a = sc(0.72);
  check('Lúc bé phải vắng: vẫn thấy bé trái suốt, chỉ báo 1 người', a.log.filter((s) => s.t >= 3 && s.t < 5).every((s) => s.n === 1 && s.hit[0]));
  const ra = a.log.find((s) => s.t >= 5 && s.hit[1]);
  check('Vào lại đúng chỗ cũ: thấy lại trong 0,25 giây', !!ra && ra.t - 5 <= 0.25, ra ? `${(ra.t - 5).toFixed(2)} giây` : 'không thấy');
  const b = sc(0.1);
  const rb = b.log.find((s) => s.t >= 5 && s.hit[1]);
  check('Vào lại ở phía bên kia của bạn: cũng thấy lại trong 0,25 giây (bộ đang rảnh dò luân phiên hai bên)', !!rb && rb.t - 5 <= 0.25, rb ? `${(rb.t - 5).toFixed(2)} giây` : 'không thấy');
  check('Sau khi vào lại thì thấy đủ 2 bé liên tục', b.log.filter((s) => s.t > 5.7).every((s) => s.n === 2 && s.hit[0] && s.hit[1]));
}

console.log('\n== Bé di chuyển ==');
{
  // bé phải bước dần sang trái rồi quay lại (0,25 bề ngang khung hình mỗi giây — nhanh hơn bước ngang lúc chơi)
  const { log, L } = play({ secs: 12, people: (t) => [{ cx: 0.14, sw: 0.08 }, { cx: 0.62 + 0.26 * Math.sin(t * 0.9), sw: 0.08 }] });
  check('Vùng nhìn trượt theo bé: không lúc nào mất dấu', log.every((s) => s.f < DUO.confirm - 1 || (s.n === 2 && s.hit[0] && s.hit[1])), `${pct(log, (s) => s.n === 2).toFixed(1)}%`);
  check('Không phải dò tìm lại (mỗi bộ chỉ dò đúng 1 lần lúc đầu)', L[0].detects === 1 && L[1].detects === 1, L.map((l) => l.detects).join(', '));
  const xs = log.map((s) => s.info[1].x0);
  let step = 0;
  for (let i = 1; i < xs.length; i++) step = Math.max(step, Math.abs(xs[i] - xs[i - 1]));
  check('Vùng trượt chậm (mỗi khung hình không quá ' + (DUO.slide * 100).toFixed(1) + '% bề ngang) nên bộ nhận diện không mất dấu', step <= DUO.slide + 2 / 640, (step * 100).toFixed(2) + '%');
  // hai bé đổi chỗ cho nhau (đi ngang qua nhau: lúc che nhau thì chỉ thấy bé đứng trước)
  const sw = play({ secs: 12, people: (t) => { const k = Math.min(1, Math.max(0, (t - 3) / 5)); return [{ cx: 0.25 + 0.5 * k, sw: 0.09 }, { cx: 0.75 - 0.5 * k, sw: 0.08 }]; } });
  const dup = sw.log.filter((s) => s.n === 2 && Math.abs((s.out[0][11].x + s.out[0][12].x) / 2 - (s.out[1][11].x + s.out[1][12].x) / 2) < 0.04).length;
  check('Hai bé đổi chỗ: không lúc nào báo 2 người mà thật ra là một', dup === 0, String(dup));
  const lost = sw.log.filter((s) => !(s.hit[0] && s.hit[1]));
  check('Chỉ mất một bé trong lúc hai bé che nhau và vừa tách ra (dưới 2 giây), sau đó thấy đủ lại', lost.length / FPS < 2 && sw.log.filter((s) => s.t > 9).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), `${(lost.length / FPS).toFixed(2)} giây`);
  check('Lúc che nhau vẫn luôn thấy ít nhất một bé (bé đứng trước không bao giờ bị che bởi ô che)', sw.log.every((s) => s.f < DUO.confirm - 1 || s.n >= 1));
}

console.log('\n== Đứng sát nhau, khung hình rộng, người nhỏ ==');
{
  const close = play({ secs: 6, people: (t) => [{ cx: 0.43 + 0.005 * Math.sin(t * 3), sw: 0.09 }, { cx: 0.57, sw: 0.085 }] });
  check('Hai bé đứng sát vai nhau (tâm cách nhau 1,5 bề ngang vai): thấy đủ 2 bé', close.log.filter((s) => s.t > 0.3).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), `${pct(close.log, (s) => s.n === 2).toFixed(0)}%`);
  const touch = play({ secs: 6, people: () => [{ cx: 0.44, sw: 0.09 }, { cx: 0.55, sw: 0.09 }] });
  check('Hai bé chạm vai nhau (tâm cách nhau 1,2 bề ngang vai): vẫn thấy đủ 2 bé', touch.log.filter((s) => s.t > 0.3).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), `${pct(touch.log, (s) => s.n === 2).toFixed(0)}%`);
  const wide = play({ secs: 5, vw: 1280, vh: 720, people: () => [{ cx: 0.3, sw: 0.05 }, { cx: 0.68, sw: 0.05 }] });
  const wi = wide.log[60].info;
  check('Khung hình rộng 16:9: vùng nhìn thu lại bằng chiều cao khung hình (56%), vẫn thấy đủ 2 bé', Math.abs(wi[0].w - 0.5625) < 0.01 && wide.log.every((s) => s.f < 2 || s.n === 2), JSON.stringify(wi.map((u) => u.w)));
  const tall = play({ secs: 3, vw: 480, vh: 640, people: () => [{ cx: 0.3, sw: 0.12 }, { cx: 0.72, sw: 0.12 }] });
  check('Điện thoại cầm dọc (3:4): vẫn chạy, thấy đủ 2 bé', tall.log.every((s) => s.f < 2 || s.n === 2));
  const far = play({ secs: 4, people: () => [{ cx: 0.36, sw: 0.035 }, { cx: 0.61, sw: 0.032 }] });
  check('Hai bé nhỏ xíu (đứng rất xa): mỗi bé vẫn một bộ, không trùng', far.log.every((s) => s.f < 2 || (s.n === 2 && s.hit[0] && s.hit[1])) && far.Z.drops === 0);
}

console.log('\n== Ô che bé kia và bỏ trùng ==');
{
  const A = 4 / 3, lm = personLm({ cx: 0.4, sw: 0.1, y: 0.3 }, A), c = coreOf(lm, A);
  check('Lõi của một bé: đúng tâm, đúng bề ngang vai', Math.abs(c.cx - 0.4) < 0.005 && Math.abs(c.sw - 0.1) < 0.02, JSON.stringify({ cx: +c.cx.toFixed(3), sw: +c.sw.toFixed(3) }));
  check('Cột che phủ từ trên đầu tới dưới chân', c.top < lm[0].y - 0.02 && c.bottom > lm[27].y, `${c.top.toFixed(2)} → ${c.bottom.toFixed(2)}`);
  const side = personLm({ cx: 0.4, sw: 0.1, y: 0.3 }, A); side[11].x = 0.41; side[12].x = 0.39; // quay nghiêng: hai vai gần như chồng lên nhau
  check('Bé quay nghiêng người (vai hẹp lại): cột che vẫn đủ rộng nhờ tính theo chiều dài thân', coreOf(side, A).sw > 0.06, coreOf(side, A).sw.toFixed(3));
  const half = personLm({ cx: 0.4, sw: 0.1, y: 0.3 }, A); for (const k of [23, 24, 25, 26, 27, 28]) half[k].visibility = 0.1;
  check('Chỉ thấy nửa người trên: che tới hết khung hình', coreOf(half, A).bottom >= 1);
  // ô che của bộ kia nằm đúng chỗ bé đã thấy, không che sang bé còn lại
  const { log } = play({ secs: 2, people: () => [{ cx: 0.3, sw: 0.09 }, { cx: 0.7, sw: 0.08 }] });
  const s = log[30], u1 = s.info[1], m = s.plans[1].masks[0];
  const ma = u1.x0 + m[0] * u1.w, mb = u1.x0 + m[2] * u1.w;
  check('Bộ 1 che đúng bé của bộ 0 (cột quanh 0,30, phần nằm trong vùng nhìn của bộ 1), không che bé của mình (0,70)', ma <= Math.max(u1.x0, 0.3 - 0.07) + 0.005 && mb > 0.3 + 0.07 && mb < 0.7 - 0.08, `vùng bắt đầu ở ${u1.x0.toFixed(2)}, che ${ma.toFixed(2)}–${mb.toFixed(2)}`);
  const m0 = s.plans[0].masks[0], u0 = s.info[0];
  check('Bộ 0 che đúng bé của bộ 1 (cột quanh 0,70)', u0.x0 + m0[0] * u0.w < 0.7 - 0.06 && u0.x0 + m0[0] * u0.w > 0.3 + 0.1, `che ${(u0.x0 + m0[0] * u0.w).toFixed(2)}–${(u0.x0 + m0[2] * u0.w).toFixed(2)}`);
  // ép hai bộ cùng bám một người (bỏ ô che) → bộ bám sau phải nhả ra rồi tìm được người còn lại
  const Z = new DuoZones(), L = [new FakeLM(), new FakeLM()], P = [{ cx: 0.45, sw: 0.1, y: 0.3, on: true, aspect: A }, { cx: 0.8, sw: 0.07, y: 0.3, on: true, aspect: A }];
  let ok = false, drops = 0;
  for (let f = 0; f < 40; f++) {
    for (let i = 0; i < 2; i++) { const pl = Z.plan(i, 640, 480); if (f < 3) pl.masks = []; Z.commit(i, L[i].run(pl, 640, P)); }
    const out = Z.finish();
    drops = Z.drops;
    if (f > 20) ok = out.length === 2 && Math.abs((out[0][11].x + out[0][12].x) / 2 - (out[1][11].x + out[1][12].x) / 2) > 0.2;
  }
  check('Hai bộ lỡ bám trùng một người: bộ bám sau nhả ra, rồi tìm được bé còn lại', drops + Z.ghosts >= 1 && ok, `nhả ${drops} lần, bỏ ngay lúc mới bám ${Z.ghosts} lần`);
}

console.log('\n== Đồ vật giống người ("bóng ma") ==');
{
  // một bé + một đồ vật giống người đứng cạnh (chỉ bị bám nhầm khi bé thật đã được che): không được báo thành 2 bé
  const g = play({ secs: 8, people: () => [{ cx: 0.45, sw: 0.09 }, { cx: 0.62, sw: 0.07, ghost: true }] });
  check('Một bé + một đồ vật giống người bên cạnh: không lúc nào báo 2 bé', g.log.every((s) => s.n <= 1) && g.log.filter((s) => s.f >= 2).every((s) => s.n === 1 && s.hit[0]), `báo 2 người ${pct(g.log, (s) => s.n === 2).toFixed(1)}% số khung hình; bỏ bóng ma ${g.Z.ghosts} lần`);
  check('Có nhận ra và bỏ bóng ma (hông nằm trên vai → không ra dáng người)', g.Z.ghosts >= 1 && !looksUpright(personLm({ cx: 0.5, sw: 0.08, y: 0.5, ghost: true }, 4 / 3), { sw: 0.08 }, 4 / 3) && looksUpright(personLm({ cx: 0.5, sw: 0.08, y: 0.3 }, 4 / 3), { sw: 0.08 }, 4 / 3));
  // có đồ vật đó mà bé thứ hai bước vào thì vẫn tìm ra bé thật
  const g2 = play({ secs: 8, people: (t) => [{ cx: 0.3, sw: 0.09 }, { cx: 0.47, sw: 0.07, ghost: true }, { cx: 0.74, sw: 0.085, on: t >= 3 }] });
  const hit = g2.log.find((s) => s.t >= 3 && s.hit[2]);
  check('Bé thứ hai bước vào: tìm ra bé thật trong 0,3 giây dù có đồ vật giống người gần đó', !!hit && hit.t - 3 <= 0.3 && g2.log.filter((s) => s.t > 3.5).every((s) => s.n === 2 && s.hit[0] && s.hit[2]), hit ? `${(hit.t - 3).toFixed(2)} giây` : 'không thấy');
  // bé cúi gập người (hông ngang vai) vẫn được coi là người
  const bow = personLm({ cx: 0.5, sw: 0.09, y: 0.5 }, 4 / 3); bow[23].y = bow[24].y = 0.5;
  check('Bé cúi gập người (hông ngang vai) vẫn được coi là người', looksUpright(bow, { sw: 0.09 }, 4 / 3));
  // người nhỏ xíu so với bé đang chơi (đứng xa phía sau, tranh ảnh): không lấy làm bé thứ hai
  const tiny = play({ secs: 5, people: () => [{ cx: 0.35, sw: 0.12 }, { cx: 0.7, sw: 0.03 }] });
  check('Người nhỏ hơn bé đang chơi quá 3 lần (đứng xa phía sau, tranh ảnh): không lấy làm bé thứ hai', tiny.log.filter((s) => s.f >= 2).every((s) => s.n === 1 && s.hit[0]), `bỏ ${tiny.Z.ghosts} lần`);
}

console.log('\n== Che tay chân bé kia ==');
{
  const A = 4 / 3, lm = personLm({ cx: 0.4, sw: 0.1, y: 0.3, arms: true }, A), c = coreOf(lm, A), segs = limbSegs(lm, c);
  const arm = segs.filter((q) => Math.abs(q[1] - 0.3) < 0.01 && Math.abs(q[3] - 0.3) < 0.01);
  check('Bé dang hai tay: có nét che dọc theo từng cánh tay (vai → khuỷu → cổ tay), dày khoảng nửa bề ngang vai', arm.length === 4 && Math.abs(Math.min(...arm.map((q) => Math.min(q[0], q[2]))) - 0.2) < 0.01 && Math.abs(Math.max(...arm.map((q) => Math.max(q[0], q[2]))) - 0.6) < 0.01 && Math.abs(segs[0][4] * 2 - 0.56 * 0.1) < 0.01,
    `${arm.length} nét tay, từ ${Math.min(...arm.map((q) => Math.min(q[0], q[2]))).toFixed(2)} tới ${Math.max(...arm.map((q) => Math.max(q[0], q[2]))).toFixed(2)}`);
  check('Có nét che cho hai chân; điểm nào không thấy rõ thì bỏ qua', segs.length === 8 && segs.filter((q) => q[1] > 0.45).length === 4, `${segs.length} nét`);
  // một bé dang tay + bộ còn lại đang tìm: vùng tìm có kèm các nét che; lúc đang bám bé của mình thì không che tay chân bé kia
  const one = play({ secs: 2, people: () => [{ cx: 0.35, sw: 0.09, arms: true }] });
  const s = one.log[40];
  check('Bộ đang tìm: che cả tay chân bé đã thấy (nét che nằm trong vùng tìm)', s.plans[1].segs.length >= 4 && s.plans[0].segs.length === 0, `${s.plans[1].segs.length} nét`);
  const two = play({ secs: 2, people: () => [{ cx: 0.3, sw: 0.09, arms: true }, { cx: 0.72, sw: 0.085, arms: true }] });
  check('Hai bộ đều đang bám bé của mình: không che tay chân (để tay bé này đưa ngang không che mất bé kia)', two.log[40].plans.every((pl) => pl.segs.length === 0) && two.log[40].n === 2);
}

console.log('\n== Mất dấu chớp nhoáng: tìm lại đúng bé của mình ==');
{
  for (const fps of [30, 10]) {
    // bé phải bị hụt 2 khung hình (nhảy nhanh, nhoè hình)
    const gap = (t) => t >= 5 && t < 5 + 2 / fps - 1e-6;
    const g = play({ secs: 8, fps, people: (t) => [{ cx: 0.3, sw: 0.09, run: true }, { cx: 0.7, sw: 0.085, run: true, on: !gap(t) }] });
    const miss = g.log.filter((s) => s.t > 1 && !(s.n === 2 && s.hit[1]));
    check(`Hụt 2 khung hình (máy ${fps} khung hình/giây): chỉ thiếu đúng 2 khung hình đó, thấy lại là báo ngay (không chờ xác nhận lại)`, miss.length === 2 && miss.every((s) => gap(s.t)), `thiếu ${miss.length} khung hình`);
  }
  // lúc bé phải bị hụt 0,3 giây, trong vùng nhìn còn một người lớn ngồi phía sau: không được nhảy sang người đó
  const r = play({ secs: 9, people: (t) => [{ cx: 0.2, sw: 0.09, run: true }, { cx: 0.55, sw: 0.085, run: true, on: !(t >= 5 && t < 5.3) }, { cx: 0.85, sw: 0.06, y: 0.36 }] });
  check('Bé bị hụt 0,3 giây mà trong vùng nhìn có người lớn ngồi phía sau: không lúc nào lấy người đó thay bé', r.log.every((s) => !s.hit[2]), `báo nhầm ${r.log.filter((s) => s.hit[2]).length} khung hình`);
  const back = r.log.find((s) => s.t >= 5.3 && s.hit[1]);
  check('…bé hiện lại là báo ngay khung hình đó', !!back && back.t - 5.3 < 0.04 && r.log.filter((s) => s.t >= 5.34).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), back ? `${(back.t - 5.3).toFixed(2)} giây` : 'không thấy');
  // bộ nhận diện lỡ "nhảy" sang người khác trong đúng một khung hình: cũng không nhận
  const Z = new DuoZones(), L = [new FakeLM(), new FakeLM()], A = 4 / 3;
  const P = [{ cx: 0.2, sw: 0.09, y: 0.3, on: true, aspect: A }, { cx: 0.55, sw: 0.085, y: 0.3, on: true, aspect: A }, { cx: 0.85, sw: 0.06, y: 0.36, on: true, aspect: A }];
  let jumped = false;
  for (let f = 0; f < 90; f++) {
    Z.begin((f / 30) * 1000);
    if (f === 60) P[1].on = false; // bé giữa biến mất: bộ nhận diện giả bám ngay sang người phía sau trong cùng khung hình
    for (let i = 0; i < 2; i++) Z.commit(i, L[i].run(Z.plan(i, 640, 480), 640, P));
    const out = Z.finish();
    if (out.some((lm) => Math.abs((lm[11].x + lm[12].x) / 2 - 0.85) < 0.03)) jumped = true;
    if (f === 80) P[1].on = true;
  }
  check('Bộ nhận diện "nhảy" sang người khác trong một khung hình: không nhận (một bé không thể dời đi xa tức thì)', !jumped && Z.info()[1].has && Math.abs(Z.info()[1].cx - 0.55) < 0.03);
}

console.log('\n== Nhường chỗ cho bé đang vận động (bộ dò thêm) ==');
{
  const adult = { cx: 0.85, sw: 0.06, y: 0.36, jit: 0.03 }; // người lớn ngồi yên phía sau: nhỏ hơn, chân cao hơn trong hình (xa camera hơn)
  const kidA = { cx: 0.3, sw: 0.09, run: true };
  check('"Gần camera": bé đứng trước gần hơn hẳn người lớn ngồi phía sau', nearOf(coreOf(personLm({ ...kidA, y: 0.3 }, 4 / 3), 4 / 3)) - nearOf(coreOf(personLm(adult, 4 / 3), 4 / 3)) > 0.1,
    `${nearOf(coreOf(personLm({ ...kidA, y: 0.3 }, 4 / 3), 4 / 3)).toFixed(2)} so với ${nearOf(coreOf(personLm(adult, 4 / 3), 4 / 3)).toFixed(2)}`);
  for (const fps of [30, 10]) {
    // 1) Lúc đầu chỉ có bé A và người lớn ngồi phía sau → hai bộ bám A và người lớn. Giây thứ 4 bé B bước vào, chạy tại chỗ.
    const sc = play({ secs: 14, fps, people: (t) => [kidA, adult, { cx: 0.6, sw: 0.085, run: true, on: t >= 4 }] });
    check(`(máy ${fps} khung hình/giây) Trước khi bé B vào: hai bộ bám bé A và người lớn phía sau`, sc.log.filter((s) => s.t > 1 && s.t < 4).every((s) => s.n === 2 && s.hit[0] && s.hit[1]));
    const got = sc.log.find((s) => s.t >= 4 && s.hit[2]);
    check('Bé B bước vào và vận động: được nhận thay người lớn đang ngồi yên trong 2,5 giây', !!got && got.t - 4 <= 2.5, got ? `${(got.t - 4).toFixed(2)} giây` : 'không được nhận');
    check('…từ đó trở đi là bé A + bé B, không quay lại người lớn', !!got && sc.log.filter((s) => s.t > got.t + 0.1).every((s) => s.n === 2 && s.hit[0] && s.hit[2] && !s.hit[1]) && sc.Z.swaps === 1, `nhường chỗ ${sc.Z.swaps} lần`);
    const lostA = sc.log.filter((s) => s.t > 1 && !s.hit[0]).length;
    check('Bé A (đang chạy) không hề bị ảnh hưởng', lostA === 0, `mất ${lostA} khung hình`);
  }
  // 2) Bé B chơi 6 giây rồi đứng nghỉ; phía sau có người đi lại (xa camera hơn hẳn): không được cướp chỗ của bé đang nghỉ
  const rest = play({ secs: 40, people: (t) => [kidA, { cx: 0.62, sw: 0.085, run: t < 6, jit: 0.03 }, { cx: 0.88, sw: 0.05, y: 0.36, run: true, on: t >= 8 }] });
  check('Bé đang nghỉ (đứng yên 34 giây) + người đi lại phía sau (xa camera hơn): bé vẫn giữ chỗ', rest.Z.swaps === 0 && rest.log.filter((s) => s.t > 1).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), `nhường chỗ ${rest.Z.swaps} lần`);
  // 3) Bé chưa chơi đứng yên + người lớn ngồi yên ở chỗ khác: không ai vận động thì không đổi
  const still = play({ secs: 20, people: () => [kidA, { cx: 0.6, sw: 0.085, jit: 0.03 }, { ...adult, cx: 0.9 }] });
  check('Bé đứng yên + người lớn ngồi yên: không đổi (phải có vận động mới đổi)', still.Z.swaps === 0 && still.log.filter((s) => s.t > 1).every((s) => s.hit[0] && s.hit[1]) && still.Z.sc.runs > 10, `bộ dò thêm đã nhìn ${still.Z.sc.runs} lần`);
  // 4) Hai bé đang chạy + người thứ ba cũng vận động, đứng gần camera hơn: bé đang vận động không bao giờ bị thay
  const busy = play({ secs: 30, people: (t) => [kidA, { cx: 0.6, sw: 0.085, run: true }, { cx: 0.88, sw: 0.1, y: 0.33, run: true, on: t >= 5 }] });
  check('Hai bé đang chạy + người thứ ba nhảy nhót gần camera hơn: hai bé giữ chỗ; bộ dò thêm không phải chạy', busy.Z.swaps === 0 && busy.Z.sc.runs === 0 && busy.log.filter((s) => s.t > 1).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), `bộ dò thêm nhìn ${busy.Z.sc.runs} lần`);
  // 5) Bé đã chơi rồi đứng nghỉ, có anh/chị đứng ngang hàng đang nhảy: 8 giây đầu vẫn giữ chỗ cho bé nghỉ
  const sib = play({ secs: 22, people: (t) => [kidA, { cx: 0.6, sw: 0.085, run: t < 6, jit: 0.03 }, { cx: 0.88, sw: 0.085, run: true, on: t >= 6.5 }] });
  const sw5 = sib.log.find((s) => s.swaps > 0);
  check(`Bé đã chơi đứng nghỉ, bên cạnh có người đang nhảy: giữ chỗ cho bé ít nhất ${DUO.idleProven} giây`, !sw5 || sw5.t >= 6 + DUO.idleProven - 0.5, sw5 ? `đổi ở giây ${sw5.t.toFixed(1)} (bé nghỉ từ giây 6)` : 'không đổi');
  // 6) Đồ vật giống người (lộn ngược) "nhúc nhích" trong lúc một bé đứng yên: không bao giờ được nhận
  const gh = play({ secs: 20, people: () => [kidA, { cx: 0.6, sw: 0.085, jit: 0.03 }, { cx: 0.9, sw: 0.08, y: 0.6, ghost: true, run: true }] });
  check('Đồ vật giống người nhúc nhích: không bao giờ được nhận thay bé', gh.Z.swaps === 0 && gh.log.filter((s) => s.t > 1).every((s) => s.n === 2 && s.hit[0] && s.hit[1]));
  // 7) Một bé rời khung hình hẳn; sau 1 giây giữ chỗ, bộ rảnh bám người lớn phía sau; bé quay lại và vận động → lấy lại chỗ
  for (const fps of [30, 10]) {
    const away = play({ secs: 22, fps, people: (t) => [kidA, { cx: 0.6, sw: 0.085, run: true, on: t < 5 || t >= 12 }, adult] });
    check(`(máy ${fps} khung hình/giây) Bé rời khung hình: trong ${DUO.reserve} giây đầu không nhận ai khác vào chỗ của bé`, away.log.filter((s) => s.t >= 5 && s.t < 5 + DUO.reserve - 0.05).every((s) => !s.hit[2]));
    check('…sau đó bé vẫn vắng thì bộ rảnh mới bám người lớn phía sau (để ai muốn chơi thay cũng được)', away.log.filter((s) => s.t >= 8 && s.t < 12).every((s) => s.n === 2 && s.hit[0] && s.hit[2]));
    const ret = away.log.find((s) => s.t >= 12 && s.hit[1]);
    check('Bé quay lại (người lớn phía sau đã chiếm chỗ): vận động là lấy lại chỗ trong 2,5 giây', !!ret && ret.t - 12 <= 2.5 && away.log.filter((s) => s.t > ret.t + 0.1).every((s) => s.n === 2 && s.hit[0] && s.hit[1]), ret ? `${(ret.t - 12).toFixed(2)} giây` : 'không lấy lại được');
  }
  // 7b) Khung hình rộng 16:9 (vùng nhìn hẹp hơn): bộ dò thêm vẫn nhìn hết khung hình, vẫn nhường chỗ được
  const wide = play({ secs: 12, vw: 1280, vh: 720, people: (t) => [{ cx: 0.25, sw: 0.06, run: true }, { cx: 0.9, sw: 0.04, y: 0.36, jit: 0.03 }, { cx: 0.6, sw: 0.058, run: true, on: t >= 4 }] });
  const gw = wide.log.find((s) => s.t >= 4 && s.hit[2]);
  check('Khung hình rộng 16:9: bé bước vào và vận động vẫn được nhận thay người ngồi yên phía sau', !!gw && gw.t - 4 <= 2.5 && wide.Z.swaps === 1, gw ? `${(gw.t - 4).toFixed(2)} giây` : 'không được nhận');
  // 7c) Cả hai bé cùng bị hụt 0,3 giây (cùng bật nhảy, hình nhoè): thấy lại là báo ngay cả hai, ai về chỗ nấy
  const both = play({ secs: 8, people: (t) => { const on = !(t >= 4 && t < 4.3); return [{ cx: 0.3, sw: 0.09, run: true, on }, { cx: 0.7, sw: 0.085, run: true, on }]; } });
  const bk = both.log.find((s) => s.t >= 4.3 && s.n === 2);
  check('Cả hai bé cùng bị hụt 0,3 giây: thấy lại là báo ngay cả hai', !!bk && bk.t - 4.3 < 0.04 && both.log.filter((s) => s.t >= 4.34).every((s) => s.n === 2 && s.hit[0] && s.hit[1]) && both.Z.drops === 0, bk ? `${(bk.t - 4.3).toFixed(2)} giây` : 'không thấy');
  // 8) Không có bộ dò thêm (máy không tạo được): mọi thứ khác vẫn chạy, chỉ là không tự nhường chỗ
  const no = play({ secs: 10, scout: false, people: (t) => [kidA, adult, { cx: 0.6, sw: 0.085, run: true, on: t >= 4 }] });
  check('Máy không tạo được bộ dò thêm: vẫn chạy bình thường (chỉ không tự nhường chỗ)', no.Z.swaps === 0 && no.log.filter((s) => s.t > 1).every((s) => s.n === 2 && s.hit[0]));
}

console.log('\n== Giữ bé khi mất dấu chớp nhoáng, lời nhắc ==');
{
  const H = new PresenceHold(), pts = [[0.5, 0.5, 1]];
  const st = (present) => ({ present, hint: present ? 'ok' : 'noperson', fullBody: present, run: 0.4, lane: 1 });
  let s = st(true); let p = H.apply(1, s, pts, 1000);
  check('Đang thấy bé: không đổi gì', s.present && !s.held && p === pts);
  s = st(false); p = H.apply(1, s, null, 1000 + 300);
  check('Mất dấu 0,3 giây: vẫn coi bé còn đó, giữ hình que và lời nhắc cũ', s.present === true && s.held === true && s.hint === 'ok' && s.fullBody === true && p === pts);
  check('…mà không đụng tới các số chạy / đổi làn của bộ nhận động tác', s.run === 0.4 && s.lane === 1);
  s = st(false); p = H.apply(1, s, null, 1000 + HOLD * 1000 + 40);
  check(`Mất dấu quá ${HOLD} giây: coi là không thấy`, s.present === false && p === null && !s.held);
  s = st(false); H.apply(0, s, null, 1200);
  check('Bé chưa từng thấy thì không được giữ', s.present === false);
  s = st(true); H.apply(1, s, pts, 3000); H.reset(); s = st(false); H.apply(1, s, null, 3100);
  check('Đặt lại (đổi số bé, mở lại camera) thì quên hết', s.present === false);
  check('Lời nhắc nói rõ bé bên nào chưa thấy', duoHint(true, false).includes('bên phải') && duoHint(false, true).includes('bên trái') && duoHint(false, false).includes('Hai bé') && duoHint(true, true) === '',
    `"${duoHint(true, false)}" · "${duoHint(false, true)}"`);
}

console.log(failed ? `\nCÓ ${failed} MỤC CHƯA ĐẠT` : '\nNHẬN DIỆN 2 BÉ (PHẦN TÍNH TOÁN): TẤT CẢ ĐẠT');
process.exit(failed ? 1 : 0);
