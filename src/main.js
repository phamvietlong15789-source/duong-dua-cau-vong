// Đường Đua Cầu Vồng — chương trình chính (TV / MacBook)
import * as THREE from 'three';
import qrcode from 'qrcode-generator';
import { World, LANES } from './game/world.js';
import { Character, CHARACTERS, avatarSVG } from './game/characters.js';
import { Race, STARS_FOR_BOOST } from './game/race.js';
import { RaceView } from './game/raceview.js';
import { Particles } from './game/fx.js';
import { Sound } from './game/audio.js';
import { MotionTracker, TRACKED, BONES } from './motion/tracker.js';
import { PoseDetector, drawSkeleton, cameraErrorText } from './motion/pose.js';
import { HostLink, decodeState, decodePoints } from './net/link.js';
import { UI } from './ui/ui.js';
import { ICONS } from './ui/icons.js';
import { storage, clamp, damp, esc, prepareCharacterImage, readFileAsDataUrl, prettyCode, loadImage } from './shared/util.js';

const $ = (id) => document.getElementById(id);
const IDX = {};
TRACKED.forEach((id, i) => { IDX[id] = i; });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------------- Cài đặt ----------------
const DEFAULTS = { length: 'short', diff: 'easy', sens: 'normal', tutorial: '1', music: '1', sfx: '1', quality: 'auto' };
const settings = Object.assign({}, DEFAULTS, storage.get('ddcv.settings', {}));
const saveSettings = () => storage.set('ddcv.settings', settings);
const isTV = /Android/i.test(navigator.userAgent) && !/Mobile/i.test(navigator.userAgent);
// Bản xem trước (trang không có quyền camera): chỉ chơi bằng bàn phím
const PREVIEW = !!self.DDCV_PREVIEW;
if (PREVIEW) document.body.classList.add('preview');
const qualityLevel = () => (settings.quality !== 'auto' ? settings.quality : (isTV || (navigator.hardwareConcurrency || 4) <= 4 ? 'low' : 'high'));
let quality = qualityLevel();

// ---------------- Đồ hoạ 3D ----------------
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: quality === 'high', powerPreference: 'high-performance' });
const world = new World(renderer, { quality });
const cam = world.camera;
const view = new RaceView(world);
const sparkle = new Particles(world.scene, { max: 300, kind: 'star', additive: true });
const puffs = new Particles(world.scene, { max: 260, kind: 'soft' });
const confetti = new Particles(world.scene, { max: 500, kind: 'square' });
const stage = new THREE.Group();
world.scene.add(stage);
let pixelScale = 1;

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  particleScale();
}
function particleScale() {
  const px = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
  for (const p of [sparkle, puffs, confetti]) p.setScale(px);
}
function applyPixelRatio() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'high' ? 1.75 : 1) * pixelScale);
  resize();
}
addEventListener('resize', resize);

// ---------------- Âm thanh, nhận diện, kết nối ----------------
const sound = new Sound();
sound.setMusic(settings.music === '1');
sound.setSfx(settings.sfx === '1');
const tracker = new MotionTracker();
tracker.setSensitivity(settings.sens);
const detector = new PoseDetector();
const host = new HostLink({ onMessage: onPhoneMsg, onStatus: onPhoneStatus });
const ui = new UI({ onAct: act, sound });

const blankCtl = () => ({
  present: false, run: 0, lane: 0, laneX: 0, crouch: false, air: false, jumpSeq: 0, boostSeq: 0, handsUp: false,
  cursor: null, steps: 0, calibProgress: 0, calibrated: false, calibrating: false, hint: 'noperson', fullBody: false,
});

const app = {
  mode: null, flow: 'browse', screen: 'loading', scene: 'none',
  ctl: blankCtl(), pts: null, ptsDirty: false, lastCtlAt: 0, syncSeq: true, lastJump: 0, lastBoost: 0,
  chars: [], charIdx: 0, charCache: new Map(),
  race: null, racers: [], prep: null, countT: 0, lastSec: 0, finishT: 0, pauseReason: null,
  absentT: 0, backT: 0, stepsAtStart: 0, time: 0, shake: 0, tutDone: false, upload: null, cheerT: 0,
};
const keys = { lane: 0, crouch: false, jump: false, boost: false };

// ---------------- Nhân vật ----------------
function loadCustoms() {
  return storage.get('ddcv.customs', []).filter((x) => x && typeof x.image === 'string' && x.image.startsWith('data:image/')).slice(0, 8);
}
async function initChars() {
  app.chars = CHARACTERS.slice();
  for (const c of loadCustoms()) {
    try {
      const img = await loadImage(c.image);
      app.chars.push({ id: String(c.id), name: String(c.name || 'Bạn Mới').slice(0, 16), image: c.image, img, custom: true, css: '#ffffff' });
    } catch (e) { /* bỏ qua ảnh lỗi */ }
  }
  const sel = storage.get('ddcv.char', 'meo');
  app.charIdx = Math.max(0, app.chars.findIndex((c) => c.id === sel));
}
function saveCustoms() {
  const ok = storage.set('ddcv.customs', app.chars.filter((c) => c.custom).map((c) => ({ id: c.id, name: c.name, image: c.image })));
  if (!ok) ui.toast('Bộ nhớ trình duyệt đã đầy: nhân vật mới chỉ dùng được trong lần chơi này.');
}
function charObj(def) {
  let ch = app.charCache.get(def.id);
  if (!ch) { ch = new Character(def, { outline: quality === 'high' }); app.charCache.set(def.id, ch); }
  return ch;
}
function clearStage() { for (const c of [...stage.children]) stage.remove(c); }

// ---------------- Chuyển màn hình ----------------
function go(name, opts) {
  app.screen = name;
  ui.show(name, opts);
  document.body.classList.toggle('posebox', app.mode === 'local' || app.mode === 'phone');
  host.send({ t: 'screen', s: name });
  if (['title', 'control', 'settings', 'help', 'chars', 'results'].includes(name)) sound.startMusic('menu');
}

function goHome() {
  app.pauseReason = null;
  $('speed').classList.remove('on');
  showLineup();
  go('title');
}

function showLineup() {
  clearStage();
  if (!app.race) buildIdleRace();
  if (view.start) view.start.visible = false;
  CHARACTERS.forEach((d, i) => {
    const ch = charObj(d);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
    ch.root.position.set((i - 1.5) * 2.2, 0, 0);
    stage.add(ch.root);
  });
  app.scene = 'lineup';
  confetti.clear();
}

function buildIdleRace() {
  app.race = new Race({ length: settings.length, difficulty: settings.diff, seed: 7, playerDef: CHARACTERS[0], rivalDefs: CHARACTERS.slice(1) });
  view.setRace(app.race);
  view.clear();
}

// ---------------- Chọn nhân vật ----------------
function gotoChars() {
  showCharStage();
  go('chars', { focus: '#char-ok' });
  updateCharTip();
}
function showCharStage() {
  clearStage();
  if (view.start) view.start.visible = false;
  const ch = charObj(app.chars[app.charIdx]);
  ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
  ch.root.position.set(0, 0, 0);
  stage.add(ch.root);
  app.scene = 'chars';
  const def = app.chars[app.charIdx];
  $('char-name').textContent = def.name;
  $('char-desc').textContent = def.custom ? 'Nhân vật từ ảnh của bạn' : def.desc;
  $('char-dots').innerHTML = app.chars.map((c, i) => `<i class="${i === app.charIdx ? 'on' : ''}"></i>`).join('');
  $('char-del').hidden = !def.custom;
}
function cycleChar(d) {
  app.charIdx = (app.charIdx + d + app.chars.length) % app.chars.length;
  sound.play('move');
  showCharStage();
}
function updateCharTip() {
  $('char-tip').textContent = app.mode === 'phone'
    ? 'Muốn dùng ảnh của bé? Trên điện thoại bấm “Gửi ảnh nhân vật”.'
    : 'Ảnh nên có nền trơn hoặc nền trong suốt (PNG) để tách nền đẹp.';
}

async function addCustom(dataUrl, name) {
  const img = await loadImage(dataUrl);
  const def = { id: 'u' + Date.now().toString(36), name: String(name || 'Bạn Mới').slice(0, 16), image: dataUrl, img, custom: true, css: '#ffffff' };
  app.chars.push(def);
  const customs = app.chars.filter((c) => c.custom);
  if (customs.length > 8) app.chars.splice(app.chars.indexOf(customs[0]), 1);
  app.charIdx = app.chars.indexOf(def);
  saveCustoms();
  storage.set('ddcv.char', def.id);
  if (app.screen === 'chars') showCharStage();
  ui.toast('Đã thêm nhân vật “' + def.name + '”!');
}

async function openUpload(file) {
  try {
    const raw = await readFileAsDataUrl(file);
    app.upload = { raw, removeBg: true, out: null };
    await renderUpload();
    $('m-upload').hidden = false;
    ui.setFocus(document.querySelector('[data-act=up-ok]'), false);
  } catch (e) { ui.toast('Không đọc được ảnh này, bạn thử ảnh khác nhé.'); }
}
async function renderUpload() {
  const u = app.upload;
  u.out = await prepareCharacterImage(u.raw, { removeBg: u.removeBg });
  $('up-img').src = u.out.dataUrl;
  $('up-bg').textContent = u.removeBg ? 'Giữ nền ảnh' : 'Xoá nền ảnh';
}
const modalOpen = () => !$('m-upload').hidden;
function closeUpload() { $('m-upload').hidden = true; app.upload = null; ui.setFocus(document.querySelector('[data-act=char-add]'), false); }
$('file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) openUpload(f); });

// ---------------- Điều khiển: camera máy này ----------------
function setStatus(id, text, cls = '') {
  const el = $(id);
  el.textContent = text;
  el.className = 'status ' + cls;
}
async function startLocal() {
  $('cam-next').disabled = true;
  setStatus('cam-status', 'Đang tải bộ nhận diện chuyển động…');
  try {
    await detector.load((f) => { $('ai-bar').style.width = Math.round(f * 100) + '%'; });
  } catch (e) {
    setStatus('cam-status', e.message || 'Không tải được bộ nhận diện.', 'err');
    return;
  }
  setStatus('cam-status', 'Đang mở camera… (bấm “Cho phép” nếu được hỏi)');
  try {
    await detector.startCamera($('cam'), 'user');
  } catch (e) {
    setStatus('cam-status', cameraErrorText(e), 'err');
    return;
  }
  tracker.reset();
  tracker.setSensitivity(settings.sens);
  app.syncSeq = true;
  setStatus('cam-status', 'Camera sẵn sàng! Hãy đứng vào khung hình.', 'ok');
  $('cam-next').disabled = false;
  if (app.screen === 'camera') ui.setFocus($('cam-next'), false);
}

function pollLocal(now) {
  if (app.mode !== 'local' || !detector.ready || !detector.video) return;
  const lm = detector.detect(now);
  if (lm === undefined) return;
  app.ctl = tracker.update(lm, now);
  if (app.syncSeq) { app.lastJump = app.ctl.jumpSeq; app.lastBoost = app.ctl.boostSeq; app.syncSeq = false; }
  app.pts = tracker.points();
  app.lastCtlAt = now;
  app.ptsDirty = true;
}

// vẽ khung camera (giữ đúng tỉ lệ) + hình que
function drawFrame(cv, withVideo) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  let ox = 0, oy = 0, dw = w, dh = h;
  const v = detector.video;
  if (withVideo && v && v.videoWidth) {
    const s = Math.min(w / v.videoWidth, h / v.videoHeight);
    dw = v.videoWidth * s; dh = v.videoHeight * s; ox = (w - dw) / 2; oy = (h - dh) / 2;
    ctx.save();
    ctx.translate(ox + dw, oy);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0, dw, dh);
    ctx.restore();
  }
  if (app.pts) {
    ctx.save();
    ctx.translate(ox, oy);
    drawSkeleton(ctx, app.pts, BONES, IDX, dw, dh, withVideo ? { lw: Math.max(3, w / 110) } : { lw: Math.max(4, w / 60), color: '#3a2350', glow: '#ffb3cf' });
    ctx.restore();
  }
}

// ---------------- Điều khiển: điện thoại làm camera ----------------
function startHost() {
  app.syncSeq = true;
  $('phone-next').disabled = true;
  $('qr').innerHTML = '';
  $('code').textContent = '··· ···';
  host.start();
}
function controllerUrl() {
  const u = new URL('controller.html', location.href);
  u.search = '';
  u.hash = host.code;
  return u.href;
}
function onPhoneStatus(s) {
  if (s === 'starting') setStatus('phone-status', 'Đang mở kết nối…');
  if (s === 'waiting' || s === 'starting') {
    if (host.code) {
      $('code').textContent = prettyCode(host.code);
      const url = controllerUrl();
      const qr = qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      $('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      $('ctl-url').textContent = url.replace(/^https?:\/\//, '').replace(/#.*$/, '') + '  →  nhập mã ' + prettyCode(host.code);
    }
    if (s === 'waiting') {
      setStatus('phone-status', location.protocol === 'file:' ? 'Lưu ý: hãy mở game bằng đường link https để điện thoại kết nối được.' : 'Đang chờ điện thoại quét mã…');
      $('phone-next').disabled = true;
    }
  }
  if (s === 'pairing') setStatus('phone-status', 'Đã thấy điện thoại, đang nối… (hai thiết bị nên dùng chung một mạng Wi-Fi)');
  if (s === 'waiting' && app.wasConnected) { app.wasConnected = false; ui.toast('Mất kết nối điện thoại — mở lại trang trên điện thoại để nối lại.', 4000); }
  if (s === 'connected') {
    app.wasConnected = true;
    setStatus('phone-status', 'Đã kết nối điện thoại! Hãy đứng vào khung hình.', 'ok');
    $('phone-next').disabled = false;
    if (app.screen === 'phone') ui.setFocus($('phone-next'), false);
  }
  if (s === 'neterror') setStatus('phone-status', 'Chưa kết nối được máy chủ ghép nối. Kiểm tra Internet rồi bấm “Mã mới”.', 'err');
}
function onPhoneMsg(m) {
  if (m.t === 'hello') {
    app.syncSeq = true;
    host.send({ t: 'sens', v: settings.sens });
    host.send({ t: 'screen', s: app.screen });
    if (app.screen === 'prep') host.send({ t: 'calib' });
    ui.toast('Điện thoại đã kết nối!');
    return;
  }
  if (m.t === 'c') {
    const s = decodeState(m);
    if (app.syncSeq) { app.lastJump = s.jumpSeq; app.lastBoost = s.boostSeq; app.syncSeq = false; }
    app.ctl = s;
    if (m.q) { app.pts = decodePoints(m.q); app.ptsDirty = true; }
    app.lastCtlAt = performance.now();
    return;
  }
  if (m.t === 'nav' && typeof m.k === 'string') { handleKey(m.k, false); return; }
  if (m.t === 'img' && typeof m.data === 'string' && m.data.startsWith('data:image/') && m.data.length < 3_000_000) {
    addCustom(m.data, typeof m.name === 'string' ? m.name : 'Bạn Mới').then(() => host.send({ t: 'img-ok' })).catch(() => host.send({ t: 'img-err' }));
  }
}

function setMode(m) {
  if (app.mode !== m) {
    if (app.mode === 'local') detector.stopCamera();
    if (app.mode === 'phone') host.destroy();
  }
  app.mode = m;
  document.body.dataset.mode = m;
  app.ctl = blankCtl();
  app.pts = null;
  app.syncSeq = true;
  tracker.reset();
  tracker.setSensitivity(settings.sens);
  storage.set('ddcv.mode', m);
}

// ---------------- Bàn phím / remote TV ----------------
function normKey(e) {
  switch (e.key) {
    case 'ArrowLeft': return 'left';
    case 'ArrowRight': return 'right';
    case 'ArrowUp': return 'up';
    case 'ArrowDown': return 'down';
    case 'Enter': case ' ': case 'NumpadEnter': case 'Select': return 'ok';
    case 'Escape': case 'Backspace': case 'BrowserBack': case 'GoBack': return 'back';
    case 'b': case 'B': return 'boost';
    case 'p': case 'P': case 'MediaPlayPause': return 'pause';
    default: break;
  }
  if (e.keyCode === 23 || e.keyCode === 66) return 'ok';
  if (e.keyCode === 4) return 'back';
  return null;
}
addEventListener('keydown', (e) => {
  const k = normKey(e);
  if (!k) return;
  if (e.target && e.target.tagName === 'INPUT' && k !== 'back' && k !== 'ok') return;
  e.preventDefault();
  sound.unlock();
  handleKey(k, e.repeat);
});
addEventListener('keyup', (e) => { if (normKey(e) === 'down') keys.crouch = false; });
addEventListener('pointerdown', () => sound.unlock(), { passive: true });

function handleKey(k, repeat) {
  sound.unlock();
  const playing = app.screen === 'race' || app.screen === 'prep';
  if (playing && !repeat) {
    if (k === 'left') { keys.lane = Math.max(-1, keys.lane - 1); return; }
    if (k === 'right') { keys.lane = Math.min(1, keys.lane + 1); return; }
    if (k === 'up') { keys.jump = true; return; }
    if (k === 'down') { keys.crouch = true; if (app.mode === 'phone') setTimeout(() => { keys.crouch = false; }, 450); return; }
  }
  if (app.screen === 'race') {
    if (k === 'ok' || k === 'boost') { if (!repeat) keys.boost = true; }
    else if (k === 'back' || k === 'pause') pauseRace('manual');
    return;
  }
  if (playing && ['left', 'right', 'up', 'down'].includes(k)) return;
  if (k === 'back') { back(); return; }
  if (k === 'pause') return;
  if (k === 'ok' || k === 'boost') { ui.activate(); return; }
  if (app.screen === 'chars' && !modalOpen() && (k === 'left' || k === 'right')) { cycleChar(k === 'left' ? -1 : 1); return; }
  ui.move(k);
}

function back() {
  const s = app.screen;
  if (modalOpen()) { closeUpload(); return true; }
  if (s === 'title' || s === 'loading') return false;
  if (s === 'race') { pauseRace('manual'); return true; }
  if (s === 'pause') { resumeRace(true); return true; }
  if (s === 'phone' || s === 'camera' || s === 'keys') { go('control'); return true; }
  goHome();
  return true;
}
window.onAndroidBack = () => back();

// ---------------- Các nút bấm ----------------
function modeReady() {
  if (app.mode === 'keys') return true;
  if (app.mode === 'local') return !!detector.video;
  if (app.mode === 'phone') return host.connected;
  return false;
}
function act(a, el) {
  switch (a) {
    case 'play':
      app.flow = 'play';
      if (modeReady()) gotoChars();
      else if (app.mode === 'phone') { go('phone'); if (!host.peer) startHost(); }
      else if (app.mode === 'local') { go('camera'); startLocal(); }
      else go('control', { focus: storage.get('ddcv.mode', '') ? `[data-act=mode-${storage.get('ddcv.mode', '')}]` : undefined });
      break;
    case 'chars': app.flow = app.screen === 'results' ? 'play' : 'browse'; gotoChars(); break;
    case 'control': app.flow = 'browse'; go('control'); break;
    case 'settings': syncSettingsUI(); go('settings'); break;
    case 'help': go('help'); break;
    case 'back': back(); break;
    case 'mode-phone':
      if (PREVIEW) break;
      if (app.mode !== 'phone' || !host.peer) { setMode('phone'); go('phone'); startHost(); } else go('phone');
      break;
    case 'mode-local':
      if (PREVIEW) break;
      if (app.mode !== 'local' || !detector.video) { setMode('local'); go('camera'); startLocal(); } else go('camera');
      break;
    case 'mode-keys': setMode('keys'); go('keys'); break;
    case 'ctl-next': if (app.flow === 'play') gotoChars(); else goHome(); break;
    case 'phone-retry': startHost(); break;
    case 'cam-retry': setMode('local'); startLocal(); break;
    case 'char-prev': cycleChar(-1); break;
    case 'char-next': cycleChar(1); break;
    case 'char-ok':
      storage.set('ddcv.char', app.chars[app.charIdx].id);
      if (app.flow === 'play') startPrep(false); else goHome();
      break;
    case 'char-add':
      if (app.mode === 'phone') ui.toast('Trên điện thoại, bấm nút “Gửi ảnh nhân vật” để gửi ảnh sang đây.', 4000);
      if (!isTV) $('file').click();
      break;
    case 'char-del': {
      const def = app.chars[app.charIdx];
      if (!def.custom) break;
      app.chars.splice(app.charIdx, 1);
      app.charCache.delete(def.id);
      app.charIdx = Math.max(0, app.charIdx - 1);
      saveCustoms();
      showCharStage();
      ui.setFocus($('char-ok'), false);
      ui.toast('Đã xoá nhân vật.');
      break;
    }
    case 'up-bg': if (app.upload) { app.upload.removeBg = !app.upload.removeBg; renderUpload(); } break;
    case 'up-ok':
      if (app.upload && app.upload.out) { const out = app.upload.out.dataUrl; const name = $('up-name').value.trim(); closeUpload(); addCustom(out, name || 'Bạn Mới'); }
      break;
    case 'up-cancel': closeUpload(); break;
    case 'prep-skip': skipPrep(); break;
    case 'pause': pauseRace('manual'); break;
    case 'resume': resumeRace(true); break;
    case 'restart': case 'again': app.flow = 'play'; startPrep(true); break;
    case 'home': goHome(); break;
    case 'seg': setSetting(el.parentElement.dataset.key, el.dataset.v); break;
    default: break;
  }
}

// ---------------- Cài đặt ----------------
function syncSettingsUI() {
  for (const seg of document.querySelectorAll('.seg')) {
    for (const b of seg.querySelectorAll('button')) b.classList.toggle('on', settings[seg.dataset.key] === b.dataset.v);
  }
}
function setSetting(key, v) {
  if (!(key in DEFAULTS)) return;
  settings[key] = v;
  saveSettings();
  syncSettingsUI();
  if (key === 'sens') { tracker.setSensitivity(v); host.send({ t: 'sens', v }); }
  if (key === 'music') { sound.setMusic(v === '1'); }
  if (key === 'sfx') sound.setSfx(v === '1');
  if (key === 'quality') {
    quality = qualityLevel();
    pixelScale = 1;
    applyPixelRatio();
    app.charCache.clear();
  }
}

// ---------------- Tập thử & hiệu chỉnh ----------------
const STEPS = [
  { id: 'stand', icon: 'stand', title: 'Đứng thẳng, nhìn vào màn hình', sub: 'Đứng yên một chút để máy nhận ra bé nhé', min: 1.4, check: (c) => c.calibrated && c.present, prog: (c) => c.calibProgress },
  { id: 'run', icon: 'run', title: 'Chạy tại chỗ thật nhanh!', sub: 'Nhấc gối lên cao, đánh tay thật mạnh', check: (c, s, dt) => (s.acc = (s.acc || 0) + (c.run > 0.45 ? dt : 0)) > 1.2, prog: (c, s) => (s.acc || 0) / 1.2 },
  { id: 'left', icon: 'leanL', title: 'Nghiêng sang TRÁI', sub: 'Hoặc bước một bước sang trái', check: (c) => c.lane === -1 },
  { id: 'right', icon: 'leanR', title: 'Nghiêng sang PHẢI', sub: 'Hoặc bước một bước sang phải', check: (c) => c.lane === 1 },
  { id: 'jump', icon: 'jump', title: 'Bật NHẢY thật cao!', sub: 'Để nhảy qua khúc gỗ', check: (c, s) => c.jumpSeq > s.j0 },
  { id: 'crouch', icon: 'crouch', title: 'NGỒI xổm xuống!', sub: 'Để chui qua cổng kẹo', check: (c) => c.crouch },
  { id: 'hands', icon: 'hands', title: 'Giơ 2 TAY lên cao!', sub: 'Để tăng tốc khi gom đủ sao', check: (c, s) => c.boostSeq > s.b0 },
];
const PRAISE = ['Giỏi quá!', 'Tuyệt vời!', 'Đúng rồi!', 'Siêu ghê!', 'Chuẩn luôn!'];
const HINTS = {
  noperson: 'Bé ơi, đứng vào trước camera nhé!',
  back: 'Lùi ra xa một chút để thấy cả người',
  legs: 'Lùi thêm chút nữa để thấy cả chân',
  closer: 'Tiến lại gần camera một chút',
  left: 'Dịch sang trái một chút',
  right: 'Dịch sang phải một chút',
};

function setupRace() {
  const pdef = app.chars[app.charIdx];
  let rivals = CHARACTERS.filter((c) => c.id !== pdef.id);
  rivals = rivals.sort(() => Math.random() - 0.5).slice(0, 3);
  app.race = new Race({ length: settings.length, difficulty: settings.diff, seed: (Math.random() * 1e9) | 0, playerDef: pdef, rivalDefs: rivals });
  view.setRace(app.race);
  view.start.visible = true;
  clearStage();
  app.racers = app.race.racers.map((R, i) => {
    const ch = charObj(R.def);
    ch.setFacing('away');
    ch.setTag(i ? R.def.name : null, i ? R.def.css : null);
    ch.setMarker(i === 0);
    ch.root.position.set(R.x, 0, -R.d);
    stage.add(ch.root);
    return ch;
  });
  $('prog-who').innerHTML = app.race.racers.map((R, i) => `<div class="who${i ? '' : ' me'}">${avatarSVG(R.def)}</div>`).join('');
  $('rank-of').textContent = '/' + app.race.racers.length;
  app.scene = 'race';
  app.finishT = 0;
  app.pauseReason = null;
  app.absentT = 0;
  keys.lane = 0; keys.crouch = false; keys.jump = false; keys.boost = false;
  sparkle.clear(); puffs.clear(); confetti.clear();
  cam.position.set(0, 3.1, 6.6);
  world.hideArchesBefore = -app.race.length + 8;
}

function startPrep(quick) {
  setupRace();
  const steps = app.mode === 'keys' || !app.mode ? [] : (settings.tutorial === '1' && !quick && !app.tutDone ? STEPS : STEPS.slice(0, 1));
  app.prep = { steps, i: 0, t: 0, doneT: 0, s: {} };
  app.countT = 0;
  if (!steps.length) { startCountdown(); return; }
  requestCalibration();
  go('prep');
  $('coach-steps').innerHTML = steps.length > 1 ? steps.map((st) => `<i data-s="${st.id}">${ICONS.check}</i>`).join('') : '';
  renderCoach();
  sound.startMusic('menu');
}
function requestCalibration() {
  if (app.mode === 'local') tracker.startCalibration();
  else if (app.mode === 'phone') host.send({ t: 'calib' });
}
function renderCoach() {
  const p = app.prep, st = p.steps[p.i];
  $('coach').classList.remove('done');
  $('coach-ic').innerHTML = ICONS[st.icon];
  $('coach-title').textContent = st.title;
  $('coach-sub').textContent = st.sub;
  $('coach-bar').style.width = '0%';
  document.querySelectorAll('#coach-steps i').forEach((el, i) => { el.className = i < p.i ? 'ok' : i === p.i ? 'on' : ''; });
}
function updatePrep(dt) {
  const p = app.prep;
  const st = p && p.steps[p.i];
  if (!st) return;
  p.t += dt;
  const c = app.ctl;
  if (p.doneT > 0) { p.doneT -= dt; if (p.doneT <= 0) nextStep(); return; }
  if (!p.s.init) p.s = { init: true, j0: c.jumpSeq, b0: c.boostSeq };
  const ok = p.t > (st.min || 0.4) && st.check(c, p.s, dt);
  const prog = st.prog ? clamp(st.prog(c, p.s), 0, 1) : 0;
  $('coach-bar').style.width = Math.round((ok ? 1 : prog) * 100) + '%';
  if (st.id === 'stand') {
    const h = !c.present ? HINTS.noperson : HINTS[c.hint];
    $('coach-sub').textContent = h || st.sub;
  }
  if (ok) {
    p.doneT = 0.9;
    sound.play('good');
    $('coach').classList.add('done');
    $('coach-title').textContent = pick(PRAISE);
    sparkle.emit(16, { x: app.race.player.x, y: 1.4, z: -app.race.player.d, speed: 4, up: 2, life: 0.8, size: 0.6, gravity: 3, colors: [0xffe066, 0xffffff, 0xff9ec4] });
  } else if (p.t > 15 && st.id !== 'stand') {
    nextStep();
  } else if (p.t > 9 && st.id !== 'stand' && Math.floor(p.t) !== Math.floor(p.t - dt)) {
    $('coach-sub').textContent = 'Không sao đâu, thử lại nào! (hoặc bấm Bỏ qua)';
  }
}
function nextStep() {
  const p = app.prep;
  p.i++; p.t = 0; p.s = {};
  if (p.i >= p.steps.length) {
    if (p.steps.length > 1) app.tutDone = true;
    startCountdown();
  } else renderCoach();
}
function skipPrep() {
  if (!app.prep) return;
  app.prep.i = app.prep.steps.length;
  startCountdown();
}

// ---------------- Đếm ngược, đua, tạm dừng ----------------
function startCountdown() {
  app.countT = 3.999;
  app.lastSec = 4;
  app.prep = null;
  go('race');
  sound.startMusic('race');
  bigText('');
  updateHUD();
}
function bigText(t) {
  const el = $('count');
  el.textContent = t;
  el.classList.toggle('on', !!t);
}
let shoutTimer = null;
function shout(t, ms = 900) {
  const el = $('shout');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(shoutTimer);
  shoutTimer = setTimeout(() => el.classList.remove('on'), ms);
}

function gatherInput() {
  const c = app.ctl;
  const camMode = app.mode === 'local' || app.mode === 'phone';
  const inp = camMode
    ? { lane: c.lane, run: c.run, jump: false, crouch: c.crouch || keys.crouch, boost: false }
    : { lane: keys.lane, run: app.race.started ? 0.78 : 0, jump: false, crouch: keys.crouch, boost: false };
  if (camMode) {
    if (c.jumpSeq !== app.lastJump) { if (c.jumpSeq > app.lastJump) inp.jump = true; app.lastJump = c.jumpSeq; }
    if (c.boostSeq !== app.lastBoost) { if (c.boostSeq > app.lastBoost) inp.boost = true; app.lastBoost = c.boostSeq; }
  }
  if (keys.jump) { inp.jump = true; keys.jump = false; }
  if (keys.boost) { inp.boost = true; keys.boost = false; }
  return inp;
}

function pauseRace(reason) {
  if (app.screen !== 'race' || app.pauseReason) return;
  const R = app.race;
  if (!R || R.player.finished) return;
  app.pauseReason = reason;
  app.backT = 0;
  const T = {
    manual: ['Tạm dừng', 'Nghỉ một chút rồi chơi tiếp nhé!'],
    absent: ['Bé ơi, bé đâu rồi?', 'Hãy quay lại đứng trước camera, game sẽ tự chạy tiếp.'],
    phone: ['Mất kết nối điện thoại', 'Kiểm tra điện thoại còn mở trang điều khiển và cùng mạng Wi-Fi. Game sẽ tự chạy tiếp khi kết nối lại.'],
  }[reason];
  $('pause-title').textContent = T[0];
  $('pause-sub').textContent = T[1];
  $('speed').classList.remove('on');
  go('pause', { focus: '#btn-resume' });
}
function resumeRace(manual) {
  if (!app.pauseReason) return;
  app.pauseReason = null;
  app.absentT = 0;
  app.syncSeq = true;
  go('race');
  sound.play('go');
  shout('Chạy tiếp nào!');
}

function handleEvent(e) {
  const P = app.race.player;
  if (typeof e === 'object' && e.t === 'star') {
    sound.play('star');
    sparkle.emit(9, { x: LANES[e.s.lane + 1], y: e.s.h, z: -e.s.d, speed: 3.2, up: 1.2, life: 0.55, size: 0.6, gravity: 1, colors: [0xffe066, 0xffffff, 0xffc2dc] });
    const el = $('star-n').parentElement;
    el.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 250 });
    return;
  }
  switch (e) {
    case 'jump': sound.play('jump'); puffs.emit(6, { x: P.x, y: 0.1, z: -P.d, speed: 1.6, up: 0.4, life: 0.5, size: 0.7, gravity: 0, drag: 3, colors: [0xffffff, 0xfff4e0], grow: 1 }); break;
    case 'slide': sound.play('slide'); break;
    case 'bump': sound.play('bump'); app.shake = 0.35; shout(pick(['Ối!', 'Úi da!', 'Cẩn thận nha!'])); break;
    case 'nice': if (Math.random() < 0.45) shout(pick(PRAISE), 700); break;
    case 'boost': sound.play('boost'); shout('SIÊU TỐC!', 1100); break;
    case 'needstars': sound.play('nope'); shout('Cần thêm sao!', 800); break;
    case 'pad': sound.play('pad'); shout('Vù vù!', 600); break;
    case 'meterfull': sound.play('good'); break;
    case 'finish': {
      sound.play('finish');
      const r = app.race.rank();
      shout(r === 1 ? 'VỀ NHẤT!' : 'VỀ ĐÍCH!', 2500);
      for (let i = 0; i < 4; i++) confetti.emit(40, { x: P.x, y: 5, z: -app.race.length + 1, spread: 6, speed: 5, up: 3, life: 2.6, size: 0.32, gravity: 4, drag: 1.2, colors: [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5] });
      app.finishT = 0.0001;
      break;
    }
    default: break;
  }
}

function updateRaceScene(dt, now) {
  const race = app.race;
  if (!race) return;
  const P = race.player;
  const paused = !!app.pauseReason;
  const camMode = app.mode === 'local' || app.mode === 'phone';

  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'race' && race.started && !P.finished && camMode && !paused) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!app.ctl.present) { app.absentT += dt; if (app.absentT > 1.6) pauseRace('absent'); }
    else app.absentT = 0;
  }
  if (paused) {
    if (app.pauseReason !== 'manual') {
      const okNow = app.mode === 'phone' ? host.connected && now - app.lastCtlAt < 1000 && app.ctl.present : app.ctl.present;
      app.backT = okNow ? app.backT + dt : 0;
      if (app.backT > 0.8) resumeRace(false);
    }
    return;
  }

  if (app.screen === 'prep') updatePrep(dt);
  // đếm ngược (chờ bé vào khung hình)
  if (app.countT > 0) {
    const waiting = camMode && !app.ctl.present;
    if (waiting) { bigText(''); $('prompt').classList.add('on'); $('prompt-t').textContent = HINTS.noperson; }
    else {
      $('prompt').classList.remove('on');
      app.countT -= dt;
      const sec = Math.ceil(app.countT);
      if (sec !== app.lastSec) {
        app.lastSec = sec;
        if (sec > 0) { bigText(String(sec)); sound.play('count'); }
        else {
          bigText('CHẠY!');
          sound.play('go');
          race.start();
          app.stepsAtStart = app.ctl.steps;
          app.syncSeq = app.mode === 'local' || app.mode === 'phone';
          if (app.mode === 'local') { app.lastJump = app.ctl.jumpSeq; app.lastBoost = app.ctl.boostSeq; app.syncSeq = false; }
          setTimeout(() => bigText(''), 700);
        }
      }
    }
  }

  // chia nhỏ bước thời gian khi máy chậm để không "xuyên" qua vật cản
  const inp = gatherInput();
  const n = Math.max(1, Math.ceil(dt / 0.034));
  for (let k = 0; k < n; k++) {
    const ev = race.update(dt / n, k === 0 ? inp : { ...inp, jump: false, boost: false });
    for (const e of ev) handleEvent(e);
  }

  // nhân vật
  race.racers.forEach((R, i) => {
    const ch = app.racers[i];
    ch.root.position.set(R.x, R.y, -R.d);
    const running = race.started || (i === 0 && R.speed > 3.4);
    ch.animate(dt, { mode: running ? 'run' : 'idle', speed: R.speed, air: R.y > 0.05, slide: R.slideT > 0, stumble: R.stumbleT > 0 ? 1 : 0, laneV: R.laneV, y: R.y });
    if (ch.tag) ch.tag.visible = R.d > P.d - 1.5;
    if (running && R.y < 0.02 && R.speed > 6 && R.d > P.d - 1 && Math.random() < dt * 4) {
      puffs.emit(1, { x: R.x, y: 0.12, z: -R.d + 0.3, speed: 0.5, up: 0.3, life: 0.4, size: 0.26, gravity: 0, drag: 2, colors: [0xfff6ea, 0xffeef6], grow: 0.8 });
    }
    if (R.boostT > 0) sparkle.emit(2, { x: R.x, y: 0.8, z: -R.d + 0.5, spread: 0.6, speed: 1, up: 0.5, life: 0.5, size: 0.5, gravity: 0, colors: [0xff5c5c, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5] });
  });
  view.update(dt, race, P.d, app.time);
  if (P.finished && app.finishT > 0) {
    app.finishT += dt;
    if (Math.random() < dt * 3) confetti.emit(18, { x: (Math.random() - 0.5) * 8, y: 6, z: -race.length, spread: 3, speed: 4, up: 2, life: 2.4, size: 0.3, gravity: 4, drag: 1.2, colors: [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5] });
    if (app.finishT > 3.4 && app.screen === 'race') showResults();
  }

  // camera bám theo bé
  const tz = -P.d + 6.6;
  cam.position.x = damp(cam.position.x, P.x * 0.55, 5, dt);
  cam.position.y = damp(cam.position.y, 3.1 + P.y * 0.35, 4, dt);
  cam.position.z = tz;
  if (app.shake > 0.01) {
    cam.position.x += (Math.random() - 0.5) * app.shake;
    cam.position.y += (Math.random() - 0.5) * app.shake;
    app.shake = damp(app.shake, 0, 6, dt);
  }
  cam.lookAt(P.x * 0.75, 1.25 + P.y * 0.45, -P.d - 7);
  const fov = damp(cam.fov, P.boostT > 0 ? 72 : 60, 4, dt);
  if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); particleScale(); }
  $('speed').classList.toggle('on', P.boostT > 0 && app.screen === 'race');
  if (app.screen === 'race') updateHUD();
}

let hudRank = 0;
function updateHUD() {
  const race = app.race;
  if (!race) return;
  const r = race.rank();
  if (r !== hudRank) { hudRank = r; $('rank').textContent = r; }
  $('star-n').textContent = race.starCount;
  $('meter-i').style.width = Math.round(race.meter * 100) + '%';
  const full = race.meter >= 1;
  $('meter').classList.toggle('full', full);
  const whos = $('prog-who').children;
  race.racers.forEach((R, i) => { if (whos[i]) whos[i].style.left = (clamp(R.d / race.length, 0, 1) * 92).toFixed(2) + '%'; });
  if (app.countT <= 0) {
    const show = full && race.started && !race.player.finished && race.player.boostT <= 0;
    $('prompt').classList.toggle('on', show);
    if (show) $('prompt-t').textContent = app.mode === 'keys' ? 'Bấm OK để TĂNG TỐC!' : 'Giơ 2 tay lên để TĂNG TỐC!';
  }
}

// ---------------- Kết quả ----------------
const PLACE_TXT = {
  1: ['Về nhất!', 'Bé là nhà vô địch!', '#ffc93d'],
  2: ['Về nhì!', 'Giỏi lắm, chỉ còn chút xíu nữa thôi!', '#a9b7c9'],
  3: ['Về ba!', 'Cố lên, lần sau sẽ nhanh hơn nữa!', '#ff9f5a'],
  4: ['Hoàn thành!', 'Bé đã chạy hết đường đua. Chơi lại nhé!', '#9b5de5'],
};
function fmtTime(t) { const s = Math.max(0, Math.round(t)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function showResults() {
  const race = app.race;
  const res = race.results();
  const me = res.find((x) => x.R.isPlayer);
  const [title, sub, color] = PLACE_TXT[me.place] || PLACE_TXT[4];
  $('res-medal').textContent = me.place;
  $('res-medal').style.background = color;
  $('res-title').textContent = title;
  $('res-sub').textContent = sub;
  $('res-stars').textContent = race.starCount;
  $('res-steps').textContent = app.mode === 'keys' ? '—' : Math.max(0, app.ctl.steps - app.stepsAtStart);
  $('res-time').textContent = fmtTime(me.R.finishTime || race.time);
  $('res-list').innerHTML = res.map((x) => `<li class="${x.R.isPlayer ? 'me' : ''}"><span class="pl">${x.place}</span><span class="av">${avatarSVG(x.R.def)}</span>${esc(x.R.isPlayer ? x.R.def.name + ' (bé)' : x.R.def.name)}<small>${fmtTime(x.t)}</small></li>`).join('');
  // bục nhận giải
  const pod = view.podium;
  const z = pod.position.z;
  res.forEach((x) => {
    const ch = app.racers[race.racers.indexOf(x.R)];
    ch.setFacing('camera');
    ch.setTag(null);
    ch.setMarker(x.R.isPlayer);
    ch.root.position.set(view.podiumX[x.place - 1], view.podiumHeights[x.place - 1], z + (x.place === 4 ? 0.6 : 0));
    ch.podiumMode = x.place === 1 ? 'cheer' : 'clap';
  });
  app.scene = 'podium';
  app.podZ = z;
  $('speed').classList.remove('on');
  $('prompt').classList.remove('on');
  cam.fov = 60;
  cam.updateProjectionMatrix();
  particleScale();
  go('results', { focus: '[data-act=again]' });
}

function updatePodium(dt) {
  const z = app.podZ;
  const wide = innerWidth / innerHeight > 1.34;
  const fx = wide ? 5.2 : 0.9;
  cam.position.set(fx, 2.8, z + 9.2);
  cam.lookAt(fx, 1.3, z);
  for (const ch of app.racers) ch.animate(dt, { mode: ch.podiumMode || 'clap' });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: (Math.random() - 0.5) * 6, y: 6.5, z, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5] });
}

// ---------------- Cảnh menu ----------------
function updateLineup(dt) {
  const t = app.time;
  cam.position.set(Math.sin(t * 0.18) * 1.4, 1.95, 7.6);
  cam.lookAt(0, 1.05, 0);
  if (cam.fov !== 60) { cam.fov = 60; cam.updateProjectionMatrix(); particleScale(); }
  app.cheerT -= dt;
  if (app.cheerT < 0) { app.cheerT = 2.5; app.cheerWho = Math.floor(Math.random() * 4); app.cheerUntil = t + 1.4; }
  stage.children.forEach((root, i) => {
    const ch = app.charCache.get(CHARACTERS[i] && CHARACTERS[i].id);
    if (ch) ch.animate(dt, { mode: i === app.cheerWho && t < app.cheerUntil ? 'cheer' : 'idle' });
  });
}
function updateCharsScene(dt) {
  cam.position.set(0, 1.25, 3.7);
  cam.lookAt(0, 0.55, 0);
  const ch = app.charCache.get(app.chars[app.charIdx].id);
  if (ch) ch.animate(dt, { mode: 'idle', yaw: Math.sin(app.time * 0.9) * (ch.def.img ? 0.35 : 0.6) });
}

// ---------------- Khung hình nhỏ ở góc (hình que + làn) ----------------
let poseLabel = '';
function updatePoseBox() {
  if (!document.body.classList.contains('posebox')) return;
  const vis = ['race', 'prep', 'pause'].includes(app.screen);
  if (app.mode === 'local' && (vis || app.screen === 'camera') && app.ptsDirty) {
    if (app.screen === 'camera') drawFrame($('cam-cv'), true);
    if (vis) drawFrame($('pose-cv'), true);
  } else if (app.mode === 'local' && app.screen === 'camera' && detector.video) drawFrame($('cam-cv'), true);
  if (app.mode === 'phone' && vis && app.ptsDirty) drawFrame($('pose-cv'), false);
  app.ptsDirty = false;
  if (app.screen === 'camera') $('cam-hint').textContent = !detector.video ? '' : app.ctl.present ? (HINTS[app.ctl.hint] || 'Thấy bé rồi!') : HINTS.noperson;
  if (!vis) return;
  const c = app.ctl;
  const lbl = c.present ? (c.fullBody ? 'Thấy bé ✓' : 'Lùi ra xa chút') : 'Không thấy bé';
  if (lbl !== poseLabel) { poseLabel = lbl; $('pose-l').textContent = lbl; }
  const lanes = $('lanes').children;
  for (let i = 0; i < 3; i++) lanes[i].classList.toggle('on', c.present && c.lane === i - 1);
}

// ---------------- Vòng lặp chính ----------------
let last = performance.now();
let fpsAcc = 0, fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.0001, (now - last) / 1000));
  last = now;
  app.time += dt;
  pollLocal(now);
  updatePoseBox();
  const handOK = (app.mode === 'local' || app.mode === 'phone') && !['race', 'loading', 'prep'].includes(app.screen) && app.ctl.present;
  if (handOK && app.ctl.cursor) ui.updateHand(app.ctl.cursor, dt); else ui.hideHand();
  if (app.scene === 'lineup') updateLineup(dt);
  else if (app.scene === 'chars') updateCharsScene(dt);
  else if (app.scene === 'race') updateRaceScene(dt, now);
  else if (app.scene === 'podium') updatePodium(dt);
  sparkle.update(dt); puffs.update(dt); confetti.update(dt);
  world.update(dt, cam.position.z, app.time);
  renderer.render(world.scene, cam);
  // tự giảm độ phân giải nếu máy yếu (chế độ Tự động)
  if (settings.quality === 'auto' && app.scene === 'race' && app.screen === 'race') {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 2.5) {
      const fps = fpsN / fpsAcc;
      fpsAcc = 0; fpsN = 0;
      if (fps < 38 && pixelScale > 0.7) { pixelScale = Math.max(0.7, pixelScale - 0.1); applyPixelRatio(); }
      fpsT = fps;
    }
  }
}

// ---------------- Khởi động ----------------
function setLoad(f, text) {
  $('load-bar').style.width = Math.round(f * 100) + '%';
  if (text) $('load-text').textContent = text;
}
async function boot() {
  setLoad(0.15, 'Đang tải chữ và màu sắc…');
  await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"'), document.fonts.load('600 20px "Baloo 2"')]).catch(() => {}), sleep(3000)]);
  setLoad(0.45, 'Đang dựng đường đua cầu vồng…');
  await initChars();
  applyPixelRatio();
  buildIdleRace();
  setLoad(0.8, 'Đang gọi các bạn thú…');
  showLineup();
  renderer.render(world.scene, cam);
  setLoad(1, 'Sẵn sàng!');
  await sleep(250);
  const m = storage.get('ddcv.mode', '');
  if (m === 'keys' || PREVIEW) setMode('keys');
  go('title');
  sound.unlock();
  requestAnimationFrame(frame);
}
boot().catch((e) => { setLoad(1, 'Có lỗi khi khởi động: ' + (e && e.message ? e.message : e)); console.error(e); });

// Móc kiểm thử (dùng khi tự động kiểm tra game)
window.__ddcv = {
  app, settings, act, handleKey, detector, host, tracker,
  setCtl(s) { app.ctl = Object.assign(blankCtl(), s); app.lastCtlAt = performance.now(); },
  finishNow() { if (app.race) app.race.player.d = app.race.length - 2; },
  get fps() { return fpsT; },
};
