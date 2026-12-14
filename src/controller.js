// Trang điều khiển trên điện thoại: camera -> nhận diện động tác (1 hoặc 2 bé) -> gửi lệnh sang TV
import { MotionTracker, TRACKED, BONES, assignPoses } from './motion/tracker.js';
import { PoseDetector, drawSkeleton, cameraErrorText } from './motion/pose.js';
import { ControllerLink, encodeState } from './net/link.js';
import { normCode, prettyCode, prepareCharacterImage, readFileAsDataUrl } from './shared/util.js';

const $ = (id) => document.getElementById(id);
const IDX = {};
TRACKED.forEach((id, i) => { IDX[id] = i; });
const HINTS = {
  noperson: 'Chưa thấy bé — hãy đứng vào trước camera',
  back: 'Lùi ra xa một chút để thấy cả người',
  legs: 'Lùi thêm chút nữa để thấy cả chân',
  closer: 'Tiến lại gần camera một chút',
  left: 'Dịch sang trái một chút',
  right: 'Dịch sang phải một chút',
  ok: '',
};
const GLOW = ['#ff5c8a', '#3d8bfd'];

const trackers = [new MotionTracker(), new MotionTracker()];
const detector = new PoseDetector();
let link = null;
let facing = 'user';
let players = 1;
let states = [trackers[0].state(), trackers[1].state()];
let lastSend = 0, lastSig = '', tick = 0, wake = null, running = false, upload = null;

function toast(t, ms = 2400) {
  const el = $('toast');
  el.textContent = t;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), ms);
}
function pill(id, text, cls = '') { const el = $(id); el.textContent = text; el.className = 'pill ' + cls; }

const fromHash = normCode(decodeURIComponent(location.hash.slice(1)));
if (fromHash.length === 6) $('code').value = prettyCode(fromHash);
$('code').addEventListener('input', (e) => {
  const c = normCode(e.target.value);
  e.target.value = c.length > 3 ? prettyCode(c) : c;
});
$('go').addEventListener('click', start);

async function start() {
  const code = normCode($('code').value);
  if (code.length !== 6) { $('err').textContent = 'Mã gồm 6 ký tự, xem trên màn hình TV nhé.'; return; }
  $('err').textContent = '';
  history.replaceState(null, '', '#' + code);
  $('v-start').hidden = true;
  $('v-live').hidden = false;
  link = new ControllerLink({ code, onMessage, onStatus });
  requestWake();
  $('load').hidden = false;
  const loading = detector.load((f) => { $('bar').style.width = Math.round(f * 100) + '%'; });
  loading.catch(() => {});
  // Mở camera TRƯỚC rồi mới nối với TV: sau khi được cấp quyền camera, trình duyệt mới cho
  // hai thiết bị thấy địa chỉ mạng nội bộ của nhau, nhờ đó nối trực tiếp qua Wi-Fi ổn định hơn.
  let camErr = null;
  try { await detector.startCamera($('video'), facing); } catch (e) { camErr = e; }
  link.connect();
  if (camErr) {
    $('load-t').textContent = cameraErrorText(camErr);
    $('bar').parentElement.hidden = true;
    return;
  }
  try { await loading; } catch (e) {
    $('load-t').textContent = e.message || 'Không tải được bộ nhận diện. Kiểm tra Internet rồi tải lại trang.';
    return;
  }
  $('load').hidden = true;
  if (!running) { running = true; requestAnimationFrame(loop); }
}

function onStatus(s) {
  if (s === 'connecting') pill('s-tv', 'TV: đang kết nối…');
  else if (s === 'connected') { pill('s-tv', 'TV: đã kết nối ✓', 'ok'); pill('pill', 'Đã kết nối', 'ok'); navigator.vibrate && navigator.vibrate(30); }
  else if (s === 'notfound') { pill('s-tv', 'Không thấy TV với mã này — kiểm tra lại mã', 'err'); pill('pill', 'Chưa kết nối', 'err'); }
  else if (s === 'lost') { pill('s-tv', 'Mất kết nối, đang thử lại…', 'err'); pill('pill', 'Đang thử lại', 'err'); }
  else if (s === 'neterror') { pill('s-tv', 'Lỗi mạng, đang thử lại…', 'err'); pill('pill', 'Lỗi mạng', 'err'); }
  else if (s === 'slow') { pill('s-tv', 'Chưa nối được — điện thoại và TV nên dùng chung Wi-Fi. Đang thử lại…', 'err'); pill('pill', 'Đang thử lại', 'err'); }
}

function setPlayers(n) {
  n = n === 2 ? 2 : 1;
  if (n === players) return;
  players = n;
  detector.setNumPoses(n);
  for (const t of trackers) t.reset();
  states = [trackers[0].state(), trackers[1].state()];
  $('duo-tip').hidden = n !== 2;
  toast(n === 2 ? 'Chế độ 2 bé: xoay ngang điện thoại để thấy cả hai bé' : 'Chế độ 1 bé', 3500);
}

function onMessage(m) {
  if (m.t === 'calib') { for (const t of trackers) t.startCalibration(); toast(players === 2 ? 'Hai bé đứng thẳng, yên một chút nhé!' : 'Bé đứng thẳng, yên một chút nhé!'); }
  else if (m.t === 'sens' && typeof m.v === 'string') { for (const t of trackers) t.setSensitivity(m.v); }
  else if (m.t === 'players') setPlayers(m.n);
  else if (m.t === 'img-ok') toast('Đã gửi nhân vật sang TV!');
  else if (m.t === 'img-err') toast('TV chưa nhận được ảnh, thử ảnh khác nhé.');
}

function loop(now) {
  requestAnimationFrame(loop);
  const poses = detector.detect(now);
  if (poses !== undefined) {
    const asg = assignPoses(poses, players, [trackers[0].cx, trackers[1].cx]);
    for (let i = 0; i < players; i++) states[i] = trackers[i].update(asg[i], now);
    draw();
    send(now, false);
    const seen = states.slice(0, players).filter((s) => s.present).length;
    const calibrating = states.slice(0, players).find((s) => s.calibrating);
    const kid = calibrating ? 'Đang hiệu chỉnh… ' + Math.round(calibrating.calibProgress * 100) + '%'
      : players === 2 ? (seen === 2 ? 'Thấy 2 bé ✓' : 'Thấy ' + seen + '/2 bé')
        : (seen ? 'Thấy bé ✓' : 'Chưa thấy bé');
    if ($('s-kid').textContent !== kid) pill('s-kid', kid, seen === players ? 'ok' : '');
    let h = '';
    if (seen < players) h = players === 2 ? 'Chưa thấy đủ 2 bé — hai bé cùng đứng vào khung hình' : HINTS.noperson;
    else { const s = states.slice(0, players).find((x) => x.hint !== 'ok'); h = s ? HINTS[s.hint] || '' : ''; }
    if ($('hint').textContent !== h) $('hint').textContent = h;
  } else if (now - lastSend > 200) send(now, true);
}

function send(now, beat) {
  if (!link) return;
  let sig = '';
  for (let i = 0; i < players; i++) { const s = states[i]; sig += `${s.lane}|${s.crouch}|${s.jumpSeq}|${s.boostSeq}|${s.present}|${s.calibrated}|${s.calibrating};`; }
  if (beat || sig !== lastSig || now - lastSend > 45) {
    const withPts = tick++ % 2 === 0;
    const m = encodeState(states[0], withPts ? trackers[0].points() : null);
    if (players === 2) m.o = encodeState(states[1], withPts ? trackers[1].points() : null);
    link.send(m);
    lastSig = sig;
    lastSend = now;
  }
}

function draw() {
  const v = detector.video;
  const cv = $('cv');
  if (!v || !v.videoWidth) return;
  const box = cv.getBoundingClientRect();
  const W = Math.round(Math.min(720, box.width * (devicePixelRatio || 1)));
  const H = Math.round(W * (box.height / Math.max(1, box.width)));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d');
  // phủ kín khung (cắt bớt mép), hình que vẽ cùng phép biến đổi
  const s = Math.max(W / v.videoWidth, H / v.videoHeight);
  const dw = v.videoWidth * s, dh = v.videoHeight * s, ox = (W - dw) / 2, oy = (H - dh) / 2;
  ctx.save();
  ctx.translate(ox + dw, oy);
  ctx.scale(-1, 1);
  ctx.drawImage(v, 0, 0, dw, dh);
  ctx.restore();
  ctx.save();
  ctx.translate(ox, oy);
  for (let i = 0; i < players; i++) drawSkeleton(ctx, trackers[i].points(), BONES, IDX, dw, dh, { lw: Math.max(4, W / 90), glow: GLOW[players === 2 ? i : 0] });
  ctx.restore();
}

async function requestWake() {
  try { if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch (e) { /* không hỗ trợ */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && link) requestWake(); });

for (const b of document.querySelectorAll('[data-k]')) {
  b.addEventListener('click', () => {
    if (link && link.send({ t: 'nav', k: b.dataset.k })) { navigator.vibrate && navigator.vibrate(12); }
    else toast('Chưa kết nối với TV');
  });
}
$('flip').addEventListener('click', async () => {
  facing = facing === 'user' ? 'environment' : 'user';
  try { await detector.startCamera($('video'), facing); toast(facing === 'user' ? 'Đang dùng camera trước' : 'Đang dùng camera sau'); }
  catch (e) { toast(cameraErrorText(e), 4000); }
});
$('calib').addEventListener('click', () => { for (const t of trackers) t.startCalibration(); toast('Đứng thẳng, yên một chút nhé!'); });
$('pic').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    upload = { raw: await readFileAsDataUrl(f), removeBg: true, out: null };
    await renderUpload();
    $('m-img').hidden = false;
  } catch (err) { toast('Không đọc được ảnh này.'); }
});
async function renderUpload() {
  upload.out = await prepareCharacterImage(upload.raw, { removeBg: upload.removeBg, maxSize: 384 });
  $('img-prev').src = upload.out.dataUrl;
  $('img-bg').textContent = upload.removeBg ? 'Giữ nền ảnh' : 'Xoá nền ảnh';
}
$('img-bg').addEventListener('click', () => { if (upload) { upload.removeBg = !upload.removeBg; renderUpload(); } });
$('img-cancel').addEventListener('click', () => { $('m-img').hidden = true; upload = null; });
$('img-send').addEventListener('click', () => {
  if (!upload || !upload.out) return;
  const ok = link && link.send({ t: 'img', name: $('img-name').value.trim().slice(0, 16) || 'Bạn Mới', data: upload.out.dataUrl });
  $('m-img').hidden = true;
  upload = null;
  toast(ok ? 'Đang gửi ảnh sang TV…' : 'Chưa kết nối với TV, thử lại sau nhé.');
});

// Móc kiểm thử
window.__ddcvCtl = { tracker: trackers[0], trackers, get link() { return link; }, get players() { return players; }, send: (m) => link && link.send(m) };
