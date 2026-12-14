// Đường Đua Cầu Vồng — chương trình chính (TV / MacBook)
import * as THREE from 'three';
import qrcode from 'qrcode-generator';
import { World, LANES, THEMES, THEME_IDS } from './game/world.js';
import { Character, CHARACTERS, avatarSVG } from './game/characters.js';
import { Race } from './game/race.js';
import { RaceView } from './game/raceview.js';
import { Particles } from './game/fx.js';
import { setTier } from './game/materials.js';
import { Sound } from './game/audio.js';
import { MotionTracker, TRACKED, BONES, assignPoses } from './motion/tracker.js';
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
// Khi 2 bé cùng chơi: bé đứng bên trái = hồng, bé bên phải = xanh
const PCOLOR = [0xff5c8a, 0x3d8bfd];
const PCSS = ['#ff5c8a', '#3d8bfd'];
const PNAME = ['Bé trái', 'Bé phải'];
const CONFETTI = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];

// ---------------- Cài đặt ----------------
const DEFAULTS = { length: 'short', diff: 'easy', sens: 'normal', tutorial: '1', music: '1', sfx: '1', quality: 'auto', world: 'rainbow', players: '1' };
const settings = Object.assign({}, DEFAULTS, storage.get('ddcv.settings', {}));
if (!THEMES[settings.world]) settings.world = 'rainbow';
const saveSettings = () => storage.set('ddcv.settings', settings);
const nPlayers = () => (settings.players === '2' ? 2 : 1);
const theme = () => THEMES[settings.world] || THEMES.rainbow;
const isTV = /Android/i.test(navigator.userAgent) && !/Mobile/i.test(navigator.userAgent);
// Bản xem trước (trang không có quyền camera): chỉ chơi bằng bàn phím
const PREVIEW = !!self.DDCV_PREVIEW;
if (PREVIEW) document.body.classList.add('preview');
const qualityLevel = () => (settings.quality !== 'auto' ? settings.quality : (isTV || (navigator.hardwareConcurrency || 4) <= 4 ? 'low' : 'high'));
let quality = qualityLevel();

// ---------------- Đồ hoạ 3D ----------------
// Mức 'high': vật liệu mịn có phản chiếu + bóng đổ mềm. Mức 'low' (TV, máy yếu): cùng phong cách nhưng nhẹ hơn.
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: quality === 'high', powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping; // giữ màu tươi nhưng vùng sáng chuyển mềm, không cháy trắng
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // bản three này làm mềm mép bóng bằng shadow.radius
setTier(quality);
const world = new World(renderer);
const cam = world.camera;
const view = new RaceView(world);
const sparkle = new Particles(world.scene, { max: 300, kind: 'star', additive: true });
const puffs = new Particles(world.scene, { max: 420, kind: 'soft' });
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
function setFov(f) { if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); particleScale(); } }
addEventListener('resize', resize);

// ---------------- Âm thanh, nhận diện, kết nối ----------------
const sound = new Sound();
sound.setMusic(settings.music === '1');
sound.setSfx(settings.sfx === '1');
const trackers = [new MotionTracker(), new MotionTracker()];
for (const t of trackers) t.setSensitivity(settings.sens);
const detector = new PoseDetector();
const host = new HostLink({ onMessage: onPhoneMsg, onStatus: onPhoneStatus });
const ui = new UI({ onAct: act, sound });

const blankCtl = () => ({
  present: false, run: 0, lane: 0, laneX: 0, crouch: false, air: false, jumpSeq: 0, boostSeq: 0, handsUp: false,
  cursor: null, steps: 0, calibProgress: 0, calibrated: false, calibrating: false, hint: 'noperson', fullBody: false,
});

const app = {
  mode: null, flow: 'browse', screen: 'loading', scene: 'none',
  ctls: [blankCtl(), blankCtl()], pts: [null, null], ptsDirty: false, lastCtlAt: 0,
  sync: [true, true], lastJump: [0, 0], lastBoost: [0, 0],
  chars: [], charSel: [0, 1], pickSlot: 0, charCache: new Map(),
  race: null, racers: [], prep: null, countT: 0, lastSec: 0, finishT: 0, doneT: 0, pauseReason: null,
  absentT: 0, backT: 0, stepsAtStart: [0, 0], time: 0, shake: 0, tutDone: false, upload: null, cheerT: 0,
};
const newKeys = () => ({ lane: 0, crouch: false, jump: false, boost: false });
const keys = [newKeys(), newKeys()];
const camMode = () => app.mode === 'local' || app.mode === 'phone';
const duoKeys = () => app.mode === 'keys' && nPlayers() === 2;
const activeCtls = () => app.ctls.slice(0, nPlayers());

function resetControl() {
  app.ctls = [blankCtl(), blankCtl()];
  app.pts = [null, null];
  app.sync = [true, true];
  for (const t of trackers) { t.reset(); t.setSensitivity(settings.sens); }
}
function syncSeq(i) {
  if (!app.sync[i]) return;
  app.lastJump[i] = app.ctls[i].jumpSeq; app.lastBoost[i] = app.ctls[i].boostSeq; app.sync[i] = false;
}

// ---------------- Thế giới (màn chơi) ----------------
// Dựng lại thế giới nếu màn chơi hoặc số bé thay đổi
function syncWorld() {
  const changed = world.configure(settings.world, nPlayers());
  if (view.theme !== world.theme) view.setTheme(world.theme);
  document.body.dataset.world = settings.world;
  document.body.dataset.players = String(nPlayers());
  return changed;
}
function buildIdleRace() {
  app.race = new Race({ length: settings.length, difficulty: settings.diff, seed: 7, playerDefs: [CHARACTERS[0]], rivalDefs: CHARACTERS.slice(1), physics: theme().physics });
  view.setRace(app.race);
  view.clear();
  view.start.visible = false;
}
// Đổi mức đồ hoạ: dựng lại toàn bộ cảnh và nhân vật bằng bộ vật liệu của mức mới
function rebuildGraphics() {
  clearStage();
  for (const ch of app.charCache.values()) ch.dispose();
  app.charCache.clear();
  setTier(quality);
  world.setShadows(true);
  world.rebuild();
  view.setTheme(world.theme);
  buildIdleRace();
  if (app.scene === 'lineup') showLineup();
}
// Gọi ở các màn hình menu khi đổi màn chơi / số bé
function applyWorld() {
  if (syncWorld() || !view.start) buildIdleRace();
  for (const ch of app.charCache.values()) ch.setGear(settings.world);
}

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
  const find = (id, dflt) => { const k = app.chars.findIndex((c) => c.id === id); return k >= 0 ? k : dflt; };
  app.charSel = [find(storage.get('ddcv.char', 'meo'), 0), find(storage.get('ddcv.char2', 'tho'), 1)];
}
function saveCustoms() {
  const ok = storage.set('ddcv.customs', app.chars.filter((c) => c.custom).map((c) => ({ id: c.id, name: c.name, image: c.image })));
  if (!ok) ui.toast('Bộ nhớ trình duyệt đã đầy: nhân vật mới chỉ dùng được trong lần chơi này.');
}
function saveCharSel() {
  storage.set('ddcv.char', app.chars[app.charSel[0]].id);
  storage.set('ddcv.char2', app.chars[app.charSel[1]].id);
}
function charObj(def, slot = '') {
  const key = def.id + slot;
  let ch = app.charCache.get(key);
  if (!ch) { ch = new Character(def); app.charCache.set(key, ch); }
  ch.setGear(settings.world);
  return ch;
}
function removeCharAt(k) {
  const def = app.chars[k];
  app.chars.splice(k, 1);
  for (const key of [...app.charCache.keys()]) if (key.startsWith(def.id)) app.charCache.delete(key);
  app.charSel = app.charSel.map((s) => (s === k ? Math.max(0, k - 1) : s > k ? s - 1 : s));
}
function clearStage() { for (const c of [...stage.children]) stage.remove(c); }

// ---------------- Chuyển màn hình ----------------
function go(name, opts) {
  app.screen = name;
  ui.show(name, opts);
  document.body.classList.toggle('posebox', camMode());
  host.send({ t: 'screen', s: name });
  if (['title', 'control', 'settings', 'help', 'chars', 'worlds', 'results'].includes(name)) sound.startMusic('menu');
}

function goHome() {
  app.pauseReason = null;
  $('speed').classList.remove('on');
  showLineup();
  go('title');
}

function showLineup() {
  clearStage();
  applyWorld();
  view.clear();
  view.start.visible = false;
  CHARACTERS.forEach((d, i) => {
    const ch = charObj(d);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
    ch.root.position.set((i - 1.5) * 2.2, 0, 0);
    stage.add(ch.root);
  });
  app.scene = 'lineup';
  confetti.clear();
}

// ---------------- Chọn màn chơi ----------------
function gotoWorlds() {
  app.pickSlot = 0;
  syncSettingsUI();
  showLineup();
  go('worlds', { focus: `.world[data-w="${settings.world}"]` });
  updateWorldNote();
}
function updateWorldNote() {
  let t = '';
  if (nPlayers() === 2) {
    t = app.mode === 'keys'
      ? 'Bàn phím: bé trái dùng A D W S (E để tăng tốc), bé phải dùng các phím mũi tên (Enter để tăng tốc).'
      : 'Hai bé đứng cạnh nhau, cách nhau một sải tay. Bé đứng bên trái điều khiển nhân vật bên trái.';
  }
  $('world-note').textContent = t;
}
let previewTimer = null;
function chooseWorld(w, now) {
  if (!THEMES[w]) return;
  clearTimeout(previewTimer);
  const run = () => {
    if (settings.world === w && world.theme === THEMES[w]) return;
    settings.world = w;
    saveSettings();
    if (['worlds', 'title'].includes(app.screen)) showLineup(); else applyWorld();
  };
  if (now) run(); else previewTimer = setTimeout(run, 320);
}
// đưa tiêu điểm tới thẻ nào thì nền 3D đổi sang thế giới đó để xem trước
ui.onFocus = (el) => { if (app.screen === 'worlds' && el.classList.contains('world')) chooseWorld(el.dataset.w, false); };

// ---------------- Chọn nhân vật ----------------
const duoPicking = () => app.flow === 'play' && nPlayers() === 2;
function gotoChars(slot = 0) {
  app.pickSlot = slot;
  showCharStage();
  go('chars', { focus: '#char-ok' });
  updateCharTip();
}
function showCharStage() {
  clearStage();
  applyWorld();
  view.clear();
  view.start.visible = false;
  const def = app.chars[app.charSel[app.pickSlot]];
  const ch = charObj(def);
  ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
  ch.root.position.set(0, 0, 0);
  stage.add(ch.root);
  app.scene = 'chars';
  const title = $('chars-title');
  title.textContent = duoPicking() ? (app.pickSlot === 0 ? 'Bé bên TRÁI chọn nhân vật' : 'Bé bên PHẢI chọn nhân vật') : 'Chọn nhân vật';
  title.dataset.slot = duoPicking() ? String(app.pickSlot) : '';
  $('char-name').textContent = def.name;
  $('char-desc').textContent = def.custom ? 'Nhân vật từ ảnh của bạn' : def.desc;
  $('char-dots').innerHTML = app.chars.map((c, i) => `<i class="${i === app.charSel[app.pickSlot] ? 'on' : ''}"></i>`).join('');
  $('char-del').hidden = !def.custom;
}
function cycleChar(d) {
  const n = app.chars.length;
  app.charSel[app.pickSlot] = (app.charSel[app.pickSlot] + d + n) % n;
  sound.play('move');
  showCharStage();
}
function updateCharTip() {
  $('char-tip').textContent = isTV
    ? 'Muốn dùng ảnh của bé? Chọn “Điện thoại làm camera”, rồi bấm “Gửi ảnh nhân vật” trên điện thoại.'
    : app.mode === 'phone'
      ? 'Muốn dùng ảnh của bé? Trên điện thoại bấm “Gửi ảnh nhân vật”, hoặc kéo thả ảnh JPG/PNG vào đây.'
      : 'Bấm bằng chuột hoặc kéo thả ảnh JPG/PNG vào đây. Ảnh nền trơn hoặc nền trong suốt sẽ tách nền đẹp nhất.';
}

async function addCustom(dataUrl, name) {
  const img = await loadImage(dataUrl);
  const def = { id: 'u' + Date.now().toString(36), name: String(name || 'Bạn Mới').slice(0, 16), image: dataUrl, img, custom: true, css: '#ffffff' };
  app.chars.push(def);
  const customs = app.chars.filter((c) => c.custom);
  if (customs.length > 8) removeCharAt(app.chars.indexOf(customs[0]));
  app.charSel[app.screen === 'chars' ? app.pickSlot : 0] = app.chars.indexOf(def);
  saveCustoms();
  saveCharSel();
  if (app.screen === 'chars') showCharStage();
  ui.toast('Đã thêm nhân vật “' + def.name + '”!');
}

async function openUpload(file) {
  const heic = /hei[cf]/i.test(file.type || '') || /\.hei[cf]$/i.test(file.name || '');
  if (file.type && !file.type.startsWith('image/')) { ui.toast('File này không phải ảnh. Hãy chọn ảnh JPG hoặc PNG.', 5000); return; }
  try {
    const raw = await readFileAsDataUrl(file);
    app.upload = { raw, removeBg: true, out: null };
    await renderUpload();
    $('m-upload').hidden = false;
    ui.setFocus(document.querySelector('[data-act=up-ok]'), false);
  } catch (e) {
    app.upload = null;
    ui.toast(heic
      ? 'Ảnh HEIC (ảnh chụp từ iPhone) trình duyệt này chưa mở được. Hãy đổi sang JPG/PNG: mở ảnh bằng Preview → File → Export → JPEG, hoặc chụp màn hình ảnh đó.'
      : 'Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG khác nhé.', heic ? 9000 : 5000);
  }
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
// Kéo thả ảnh vào cửa sổ game (máy tính): mở luôn màn hình chọn nhân vật với ảnh đó
addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
addEventListener('drop', (e) => {
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (!f) return;
  e.preventDefault();
  if (['race', 'prep', 'loading', 'pause'].includes(app.screen) || modalOpen()) return;
  if (app.screen !== 'chars') { app.flow = 'browse'; gotoChars(0); }
  openUpload(f);
});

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
  detector.setNumPoses(nPlayers());
  resetControl();
  setStatus('cam-status', 'Camera sẵn sàng! Hãy đứng vào khung hình.', 'ok');
  $('cam-next').disabled = false;
  if (app.screen === 'camera') ui.setFocus($('cam-next'), false);
}

function pollLocal(now) {
  if (app.mode !== 'local' || !detector.ready || !detector.video) return;
  const poses = detector.detect(now);
  if (poses === undefined) return;
  const n = nPlayers();
  const asg = assignPoses(poses, n, [trackers[0].cx, trackers[1].cx]);
  for (let i = 0; i < n; i++) {
    app.ctls[i] = trackers[i].update(asg[i], now);
    app.pts[i] = trackers[i].points();
    syncSeq(i);
  }
  if (n === 1) app.pts[1] = null;
  app.lastCtlAt = now;
  app.ptsDirty = true;
}

// vẽ khung camera (giữ đúng tỉ lệ) + hình que của từng bé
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
  const duo = nPlayers() === 2;
  ctx.save();
  ctx.translate(ox, oy);
  for (let i = 0; i < (duo ? 2 : 1); i++) {
    if (!app.pts[i]) continue;
    const glow = duo ? PCSS[i] : '#ff5c8a';
    drawSkeleton(ctx, app.pts[i], BONES, IDX, dw, dh, withVideo ? { lw: Math.max(3, w / 110), glow } : { lw: Math.max(4, w / 60), color: '#3a2350', glow: duo ? glow : '#ffb3cf' });
  }
  ctx.restore();
}

// ---------------- Điều khiển: điện thoại làm camera ----------------
function startHost() {
  app.sync = [true, true];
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
    app.sync = [true, true];
    host.send({ t: 'sens', v: settings.sens });
    host.send({ t: 'players', n: nPlayers() });
    host.send({ t: 'screen', s: app.screen });
    if (app.screen === 'prep') host.send({ t: 'calib' });
    ui.toast('Điện thoại đã kết nối!');
    return;
  }
  if (m.t === 'c') {
    app.ctls[0] = decodeState(m);
    syncSeq(0);
    if (m.q) { app.pts[0] = decodePoints(m.q); app.ptsDirty = true; }
    if (m.o && typeof m.o === 'object') {
      app.ctls[1] = decodeState(m.o);
      syncSeq(1);
      if (m.o.q) app.pts[1] = decodePoints(m.o.q);
    } else { app.ctls[1] = blankCtl(); app.pts[1] = null; }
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
  resetControl();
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
    case 'a': case 'A': return 'p1left';
    case 'd': case 'D': return 'p1right';
    case 'w': case 'W': return 'p1up';
    case 's': case 'S': return 'p1down';
    case 'e': case 'E': return 'p1boost';
    case '1': case '2': case '3': return 'n' + e.key;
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
  handleKey(k, e.repeat);
});
addEventListener('keyup', (e) => {
  const k = normKey(e);
  if (k === 'down') keys[duoKeys() ? 1 : 0].crouch = false;
  else if (k === 'p1down') keys[0].crouch = false;
});
addEventListener('pointerdown', () => sound.unlock(), { passive: true });

function handleKey(k, repeat) {
  sound.unlock();
  const playing = app.screen === 'race' || app.screen === 'prep';
  if (k.startsWith('p1')) {
    // phím A D W S E: bé trái khi 2 bé chơi bằng bàn phím
    if (!playing || repeat || !duoKeys()) return;
    const K = keys[0];
    if (k === 'p1left') K.lane = Math.max(-1, K.lane - 1);
    else if (k === 'p1right') K.lane = Math.min(1, K.lane + 1);
    else if (k === 'p1up') K.jump = true;
    else if (k === 'p1down') K.crouch = true;
    else if (k === 'p1boost' && app.screen === 'race') K.boost = true;
    return;
  }
  if (k[0] === 'n' && k.length === 2) {
    // phím 1-2-3: chọn nhanh màn chơi
    if (app.screen === 'worlds' && !repeat) { const el = document.querySelector(`.world[data-w="${THEME_IDS[+k[1] - 1]}"]`); if (el) { sound.play('select'); act('world', el); } }
    return;
  }
  const K = keys[duoKeys() ? 1 : 0];
  if (playing && !repeat) {
    if (k === 'left') { K.lane = Math.max(-1, K.lane - 1); return; }
    if (k === 'right') { K.lane = Math.min(1, K.lane + 1); return; }
    if (k === 'up') { K.jump = true; return; }
    if (k === 'down') { K.crouch = true; if (app.mode === 'phone') setTimeout(() => { K.crouch = false; }, 450); return; }
  }
  if (app.screen === 'race') {
    if (k === 'ok' || k === 'boost') { if (!repeat) K.boost = true; }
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
  if (s === 'pause') { resumeRace(); return true; }
  if (s === 'phone' || s === 'camera' || s === 'keys') { go('control'); return true; }
  if (s === 'chars' && app.flow === 'play') { if (app.pickSlot === 1) gotoChars(0); else gotoWorlds(); return true; }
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
      if (modeReady()) gotoWorlds();
      else if (app.mode === 'phone') { go('phone'); if (!host.peer) startHost(); }
      else if (app.mode === 'local') { go('camera'); startLocal(); }
      else go('control', { focus: storage.get('ddcv.mode', '') ? `[data-act=mode-${storage.get('ddcv.mode', '')}]` : undefined });
      break;
    case 'worlds': app.flow = 'play'; gotoWorlds(); break;
    case 'world':
      chooseWorld(el.dataset.w, true);
      app.flow = 'play';
      gotoChars(0);
      break;
    case 'chars': app.flow = app.screen === 'results' ? 'play' : 'browse'; gotoChars(0); break;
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
    case 'ctl-next': if (app.flow === 'play') gotoWorlds(); else goHome(); break;
    case 'phone-retry': startHost(); break;
    case 'cam-retry': setMode('local'); startLocal(); break;
    case 'char-prev': cycleChar(-1); break;
    case 'char-next': cycleChar(1); break;
    case 'char-ok':
      saveCharSel();
      if (app.flow !== 'play') goHome();
      else if (nPlayers() === 2 && app.pickSlot === 0) gotoChars(1);
      else startPrep(false);
      break;
    case 'char-add': {
      if (isTV) { // TV không có chỗ chọn file: ảnh phải gửi từ điện thoại
        ui.toast(app.mode === 'phone' ? 'Trên điện thoại, bấm nút “Gửi ảnh nhân vật” để gửi ảnh sang TV.' : 'TV không chọn được ảnh. Vào “Cách điều khiển” → “Điện thoại làm camera”, rồi bấm “Gửi ảnh nhân vật” trên điện thoại.', 7000);
        break;
      }
      // Trình duyệt chỉ cho mở hộp chọn ảnh khi bấm thật (chuột / phím), không cho khi trỏ tay giữ yên
      const ua = navigator.userActivation;
      if (ua && !ua.isActive) {
        ui.toast('Nút này cần bấm bằng chuột hoặc phím Enter (trình duyệt không cho mở hộp chọn ảnh bằng trỏ tay). Cũng có thể kéo thả ảnh vào cửa sổ game.', 7000);
        break;
      }
      if (app.mode === 'phone') ui.toast('Cũng có thể bấm “Gửi ảnh nhân vật” trên điện thoại để gửi ảnh sang đây.', 4000);
      $('file').click();
      break;
    }
    case 'char-del': {
      const k = app.charSel[app.pickSlot];
      if (!app.chars[k].custom) break;
      removeCharAt(k);
      saveCustoms();
      saveCharSel();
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
    case 'resume': resumeRace(); break;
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
  if (key === 'sens') { for (const t of trackers) t.setSensitivity(v); host.send({ t: 'sens', v }); }
  if (key === 'music') { sound.setMusic(v === '1'); }
  if (key === 'sfx') sound.setSfx(v === '1');
  if (key === 'quality') {
    quality = qualityLevel();
    pixelScale = 1;
    applyPixelRatio();
    rebuildGraphics();
  }
  if (key === 'players') {
    detector.setNumPoses(nPlayers());
    host.send({ t: 'players', n: nPlayers() });
    resetControl();
    if (app.screen === 'worlds') { showLineup(); updateWorldNote(); } else applyWorld();
  }
}

// ---------------- Tập thử & hiệu chỉnh ----------------
const STEPS = [
  { id: 'stand', icon: 'stand', title: 'Đứng thẳng, nhìn vào màn hình', sub: 'Đứng yên một chút để máy nhận ra bé nhé', min: 1.4, check: (c) => c.calibrated && c.present, prog: (c) => c.calibProgress },
  { id: 'run', icon: 'run', title: 'Chạy tại chỗ thật nhanh!', sub: 'Nhấc gối lên cao, đánh tay thật mạnh', check: (c, s, dt) => (s.acc = (s.acc || 0) + (c.run > 0.45 ? dt : 0)) > 1.2, prog: (c, s) => (s.acc || 0) / 1.2 },
  { id: 'left', icon: 'leanL', title: 'Nghiêng sang TRÁI', sub: 'Hoặc bước một bước sang trái', check: (c) => c.lane === -1 },
  { id: 'right', icon: 'leanR', title: 'Nghiêng sang PHẢI', sub: 'Hoặc bước một bước sang phải', check: (c) => c.lane === 1 },
  { id: 'jump', icon: 'jump', title: 'Bật NHẢY thật cao!', sub: 'Để nhảy qua vật cản thấp', check: (c, s) => c.jumpSeq > s.j0 },
  { id: 'crouch', icon: 'crouch', title: 'NGỒI xổm xuống!', sub: 'Để chui qua cổng', check: (c) => c.crouch },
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
const HINT_DUO = 'Hai bé cùng đứng vào trước camera nhé!';

function setupRace() {
  syncWorld();
  const n = nPlayers();
  const th = theme();
  const pdefs = [app.chars[app.charSel[0]]];
  if (n === 2) pdefs.push(app.chars[app.charSel[1]]);
  const rivals = CHARACTERS.filter((c) => !pdefs.includes(c)).sort(() => Math.random() - 0.5).slice(0, n === 2 ? 2 : 3);
  app.race = new Race({ length: settings.length, difficulty: settings.diff, seed: (Math.random() * 1e9) | 0, playerDefs: pdefs, rivalDefs: rivals, physics: th.physics, bounces: th.bounces });
  view.setRace(app.race);
  view.start.visible = true;
  clearStage();
  app.racers = app.race.racers.map((R) => {
    const ch = charObj(R.def, R.isPlayer ? '#p' + R.track : '#r');
    ch.setFacing('away');
    ch.setTag(R.isPlayer ? null : R.def.name, R.isPlayer ? null : R.def.css);
    ch.setMarker(R.isPlayer, n === 2 ? PCOLOR[R.track] : 0xffd23f);
    ch.root.position.set(world.trackX[R.track] + R.x, 0, -R.d);
    stage.add(ch.root);
    return ch;
  });
  setupHUD();
  app.scene = 'race';
  app.finishT = 0; app.doneT = 0;
  app.pauseReason = null;
  app.absentT = 0;
  keys[0] = newKeys(); keys[1] = newKeys();
  sparkle.clear(); puffs.clear(); confetti.clear();
  if (n === 2) cam.position.set(0, 3.9, 8.0); else cam.position.set(0, 3.1, 6.6);
  world.hideArchesBefore = -app.race.length + 8;
}

function startPrep(quick) {
  setupRace();
  const steps = !camMode() ? [] : (settings.tutorial === '1' && !quick && !app.tutDone ? STEPS : STEPS.slice(0, 1));
  app.prep = { steps, i: 0, t: 0, doneT: 0, s: [{}, {}], ok: [false, false] };
  app.countT = 0;
  if (!steps.length) { startCountdown(); return; }
  requestCalibration();
  go('prep');
  $('coach-steps').innerHTML = steps.length > 1 ? steps.map((st) => `<i data-s="${st.id}">${ICONS.check}</i>`).join('') : '';
  renderCoach();
  sound.startMusic('menu');
}
function requestCalibration() {
  if (app.mode === 'local') for (const t of trackers) t.startCalibration();
  else if (app.mode === 'phone') host.send({ t: 'calib' });
}
function renderCoach() {
  const p = app.prep, st = p.steps[p.i];
  $('coach').classList.remove('done');
  $('coach-ic').innerHTML = ICONS[st.icon];
  $('coach-title').textContent = st.title;
  $('coach-sub').textContent = st.sub;
  $('coach-bar').style.width = '0%';
  for (const i of [0, 1]) $('cw' + i).classList.remove('ok');
  document.querySelectorAll('#coach-steps i').forEach((el, i) => { el.className = i < p.i ? 'ok' : i === p.i ? 'on' : ''; });
}
function updatePrep(dt) {
  const p = app.prep;
  const st = p && p.steps[p.i];
  if (!st) return;
  const n = app.race.players.length;
  p.t += dt;
  if (p.doneT > 0) { p.doneT -= dt; if (p.doneT <= 0) nextStep(); return; }
  let all = true, prog = 0;
  for (let i = 0; i < n; i++) {
    const c = app.ctls[i];
    if (!p.s[i].init) p.s[i] = { init: true, j0: c.jumpSeq, b0: c.boostSeq };
    const pass = p.t > (st.min || 0.4) && st.check(c, p.s[i], dt);
    if (st.id === 'stand') p.ok[i] = pass; // phải cùng đứng trong khung hình
    else if (pass && !p.ok[i]) { p.ok[i] = true; if (n === 2) sound.play('select'); }
    $('cw' + i).classList.toggle('ok', p.ok[i]);
    prog += p.ok[i] ? 1 : (st.prog ? clamp(st.prog(c, p.s[i]), 0, 1) : 0);
    if (!p.ok[i]) all = false;
  }
  $('coach-bar').style.width = Math.round((all ? 1 : prog / n) * 100) + '%';
  if (st.id === 'stand') {
    const cs = app.ctls.slice(0, n);
    let h = '';
    if (!cs.every((c) => c.present)) h = n === 2 ? HINT_DUO : HINTS.noperson;
    else { const bad = cs.find((c) => HINTS[c.hint]); h = bad ? HINTS[bad.hint] : ''; }
    $('coach-sub').textContent = h || st.sub;
  }
  if (all) {
    p.doneT = 0.9;
    sound.play('good');
    $('coach').classList.add('done');
    $('coach-title').textContent = pick(PRAISE);
    for (const P of app.race.players) sparkle.emit(16, { x: world.trackX[P.track] + P.x, y: 1.4, z: -P.d, speed: 4, up: 2, life: 0.8, size: 0.6, gravity: 3, colors: theme().sparkle });
  } else if (p.t > 15 && st.id !== 'stand') {
    nextStep();
  } else if (p.t > 9 && st.id !== 'stand' && Math.floor(p.t) !== Math.floor(p.t - dt)) {
    $('coach-sub').textContent = 'Không sao đâu, thử lại nào! (hoặc bấm Bỏ qua)';
  }
}
function nextStep() {
  const p = app.prep;
  p.i++; p.t = 0; p.s = [{}, {}]; p.ok = [false, false];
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
  sound.startMusic(theme().music);
  bigText('');
  updateHUD();
}
function bigText(t) {
  const el = $('count');
  el.textContent = t;
  el.classList.toggle('on', !!t);
}
const shoutTimers = [null, null];
function shout(i, t, ms = 900) {
  const el = $('shout' + i);
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(shoutTimers[i]);
  shoutTimers[i] = setTimeout(() => el.classList.remove('on'), ms);
}
function notice(t) {
  const el = $('notice');
  el.classList.toggle('on', !!t);
  if (t) $('notice-t').textContent = t;
}

function gatherInput(i) {
  const c = app.ctls[i], K = keys[i];
  const useCam = camMode();
  const inp = useCam
    ? { lane: c.lane, run: c.run, jump: false, crouch: c.crouch || K.crouch, boost: false }
    : { lane: K.lane, run: app.race.started ? 0.78 : 0, jump: false, crouch: K.crouch, boost: false };
  if (useCam) {
    if (c.jumpSeq !== app.lastJump[i]) { if (c.jumpSeq > app.lastJump[i]) inp.jump = true; app.lastJump[i] = c.jumpSeq; }
    if (c.boostSeq !== app.lastBoost[i]) { if (c.boostSeq > app.lastBoost[i]) inp.boost = true; app.lastBoost[i] = c.boostSeq; }
  }
  if (K.jump) { inp.jump = true; K.jump = false; }
  if (K.boost) { inp.boost = true; K.boost = false; }
  return inp;
}

function pauseRace(reason) {
  if (app.screen !== 'race' || app.pauseReason) return;
  const R = app.race;
  if (!R || R.allPlayersFinished) return;
  app.pauseReason = reason;
  app.backT = 0;
  const duo = R.players.length === 2;
  const T = {
    manual: ['Tạm dừng', 'Nghỉ một chút rồi chơi tiếp nhé!'],
    absent: duo ? ['Các bé ơi, đủ hai bạn chưa?', 'Cả hai bé cùng đứng trước camera, game sẽ tự chạy tiếp.'] : ['Bé ơi, bé đâu rồi?', 'Hãy quay lại đứng trước camera, game sẽ tự chạy tiếp.'],
    phone: ['Mất kết nối điện thoại', 'Kiểm tra điện thoại còn mở trang điều khiển và cùng mạng Wi-Fi. Game sẽ tự chạy tiếp khi kết nối lại.'],
  }[reason];
  $('pause-title').textContent = T[0];
  $('pause-sub').textContent = T[1];
  $('speed').classList.remove('on');
  go('pause', { focus: '#btn-resume' });
}
function resumeRace() {
  if (!app.pauseReason) return;
  app.pauseReason = null;
  app.absentT = 0;
  app.sync = [true, true];
  go('race');
  sound.play('go');
  shout(0, 'Chạy tiếp nào!');
}

function handleEvent(e) {
  const race = app.race, th = theme();
  const P = race.players[e.p];
  const wx = world.trackX[P.track] + P.x;
  const duo = race.players.length === 2;
  switch (e.t) {
    case 'star': {
      sound.play('star');
      sparkle.emit(9, { x: world.trackX[P.track] + LANES[e.s.lane + 1], y: e.s.h, z: -e.s.d, speed: 3.2, up: 1.2, life: 0.55, size: 0.6, gravity: 1, colors: th.sparkle });
      $('pc' + e.p + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 250 });
      break;
    }
    case 'jump': sound.play('jump'); puffs.emit(6, { x: wx, y: 0.1, z: -P.d, speed: 1.6, up: 0.4, life: 0.5, size: 0.7, gravity: th.puff.gravity, drag: 3, colors: th.puff.colors, grow: 1 }); break;
    case 'slide': sound.play('slide'); break;
    case 'bump': sound.play('bump'); app.shake = duo ? 0.18 : 0.35; shout(e.p, pick(['Ối!', 'Úi da!', 'Cẩn thận nha!'])); break;
    case 'nice': if (Math.random() < 0.45) shout(e.p, pick(PRAISE), 700); break;
    case 'boost': sound.play('boost'); shout(e.p, 'SIÊU TỐC!', 1100); break;
    case 'needstars': sound.play('nope'); shout(e.p, 'Cần thêm sao!', 800); break;
    case 'pad': sound.play('pad'); shout(e.p, 'Vù vù!', 600); break;
    case 'bounce':
      sound.play('bounce');
      shout(e.p, 'Bay lên nào!', 800);
      puffs.emit(14, { x: wx, y: 0.6, z: -P.d, spread: 1.2, speed: 2.2, up: 2.5, life: 1.0, size: 0.5, gravity: -3, drag: 1, colors: [0xffffff, 0xd9f7ff] });
      break;
    case 'meterfull': sound.play('good'); break;
    case 'finish': {
      sound.play('finish');
      shout(e.p, race.rank(P) === 1 ? 'VỀ NHẤT!' : 'VỀ ĐÍCH!', 2500);
      for (let i = 0; i < 4; i++) confetti.emit(40, { x: wx, y: 5, z: -race.length + 1, spread: 6, speed: 5, up: 3, life: 2.6, size: 0.32, gravity: 4, drag: 1.2, colors: CONFETTI });
      if (!app.finishT) app.finishT = 0.0001;
      break;
    }
    default: break;
  }
}

function updateRaceScene(dt, now) {
  const race = app.race;
  if (!race) return;
  const players = race.players, n = players.length, duo = n === 2;
  const paused = !!app.pauseReason;
  const useCam = camMode();
  const th = theme();
  const here = players.every((P, i) => P.finished || app.ctls[i].present);

  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'race' && race.started && !race.allPlayersFinished && useCam && !paused) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!here) { app.absentT += dt; if (app.absentT > 1.6) pauseRace('absent'); }
    else app.absentT = 0;
  }
  if (paused) {
    if (app.pauseReason !== 'manual') {
      const okNow = here && (app.mode !== 'phone' || (host.connected && now - app.lastCtlAt < 1000));
      app.backT = okNow ? app.backT + dt : 0;
      if (app.backT > 0.8) resumeRace();
    }
    return;
  }

  if (app.screen === 'prep') updatePrep(dt);
  // đếm ngược (chờ các bé vào khung hình)
  if (app.countT > 0) {
    const waiting = useCam && !activeCtls().every((c) => c.present);
    if (waiting) { bigText(''); notice(duo ? HINT_DUO : HINTS.noperson); }
    else {
      notice('');
      app.countT -= dt;
      const sec = Math.ceil(app.countT);
      if (sec !== app.lastSec) {
        app.lastSec = sec;
        if (sec > 0) { bigText(String(sec)); sound.play('count'); }
        else {
          bigText('CHẠY!');
          sound.play('go');
          race.start();
          for (let i = 0; i < n; i++) { app.stepsAtStart[i] = app.ctls[i].steps; app.lastJump[i] = app.ctls[i].jumpSeq; app.lastBoost[i] = app.ctls[i].boostSeq; app.sync[i] = false; }
          setTimeout(() => bigText(''), 700);
        }
      }
    }
  }

  // chia nhỏ bước thời gian khi máy chậm để không "xuyên" qua vật cản
  const inputs = players.map((_, i) => gatherInput(i));
  const sub = Math.max(1, Math.ceil(dt / 0.034));
  for (let k = 0; k < sub; k++) {
    const ev = race.update(dt / sub, k === 0 ? inputs : inputs.map((x) => ({ ...x, jump: false, boost: false })));
    for (const e of ev) handleEvent(e);
  }

  // nhân vật
  const backD = Math.min(...players.map((P) => P.d));
  race.racers.forEach((R, i) => {
    const ch = app.racers[i];
    const wx = world.trackX[R.track] + R.x;
    ch.root.position.set(wx, R.y, -R.d);
    const running = race.started || (R.isPlayer && R.speed > 3.4);
    ch.animate(dt, { mode: running ? 'run' : 'idle', speed: R.speed, air: R.y > 0.05, slide: R.slideT > 0, stumble: R.stumbleT > 0 ? 1 : 0, laneV: R.laneV, y: R.y });
    if (ch.tag) ch.tag.visible = R.d > backD - 1.5;
    if (running && R.y < 0.02 && R.speed > 6 && R.d > backD - 1 && Math.random() < dt * 4) {
      puffs.emit(1, { x: wx, y: 0.12, z: -R.d + 0.3, speed: 0.5, up: 0.3, life: 0.4, size: 0.26, gravity: th.puff.gravity, drag: 2, colors: th.puff.colors, grow: 0.8 });
    }
    if (R.boostT > 0) sparkle.emit(2, { x: wx, y: 0.8, z: -R.d + 0.5, spread: 0.6, speed: 1, up: 0.5, life: 0.5, size: 0.5, gravity: 0, colors: CONFETTI });
  });
  view.update(dt, race, app.time);

  // về đích: chờ cả hai bé (tối đa 15 giây) rồi sang bảng kết quả
  if (app.finishT > 0) {
    app.finishT += dt;
    if (race.allPlayersFinished) app.doneT += dt;
    if (Math.random() < dt * 3) confetti.emit(18, { x: (Math.random() - 0.5) * (8 + world.halfW), y: 6, z: -race.length, spread: 3, speed: 4, up: 2, life: 2.4, size: 0.3, gravity: 4, drag: 1.2, colors: CONFETTI });
    if ((app.doneT > 3.2 || app.finishT > 15) && app.screen === 'race') showResults();
  }

  // camera
  if (duo) {
    // hai bé: camera lùi xa và cao hơn để thấy cả hai đường
    const dMax = Math.max(...players.map((P) => P.d));
    const gap = Math.min(30, dMax - backD);
    const camD = backD + gap * 0.4;
    const mx = (players[0].x + players[1].x) / 2;
    cam.position.x = damp(cam.position.x, mx * 0.25, 4, dt);
    cam.position.y = damp(cam.position.y, 3.9 + gap * 0.1, 3, dt);
    cam.position.z = -camD + 8.0 + gap * 0.4;
    if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
    cam.lookAt(mx * 0.3, 1.2, -camD - 6 - gap * 0.3);
    setFov(damp(cam.fov, 62, 4, dt));
    $('speed').classList.remove('on');
  } else {
    const P = race.player;
    cam.position.x = damp(cam.position.x, P.x * 0.55, 5, dt);
    cam.position.y = damp(cam.position.y, 3.1 + P.y * 0.35, 4, dt);
    cam.position.z = -P.d + 6.6;
    if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
    cam.lookAt(P.x * 0.75, 1.25 + P.y * 0.45, -P.d - 7);
    setFov(damp(cam.fov, P.boostT > 0 ? 72 : 60, 4, dt));
    $('speed').classList.toggle('on', P.boostT > 0 && app.screen === 'race');
  }
  if (app.screen === 'race') updateHUD();
}

// ---------------- Bảng điểm khi đua ----------------
const hud = [{}, {}];
function setupHUD() {
  const race = app.race;
  race.players.forEach((P, i) => {
    $('pc' + i + '-av').innerHTML = avatarSVG(P.def);
    $('pc' + i + '-of').textContent = '/' + race.racers.length;
    hud[i] = { rank: 0, stars: -1, meter: -1, full: null, prompt: null };
  });
  $('prog-who').innerHTML = race.racers.map((R) => `<div class="who${R.isPlayer ? ' me p' + R.track : ''}">${avatarSVG(R.def)}</div>`).join('');
  for (const i of [0, 1]) { $('prompt' + i).classList.remove('on'); $('shout' + i).classList.remove('on'); }
  notice('');
}
function updateHUD() {
  const race = app.race;
  if (!race) return;
  const duo = race.players.length === 2;
  race.players.forEach((P, i) => {
    const h = hud[i];
    const r = race.rank(P);
    if (r !== h.rank) { h.rank = r; $('pc' + i + '-rank').textContent = r; }
    if (P.starCount !== h.stars) { h.stars = P.starCount; $('pc' + i + '-stars').textContent = P.starCount; }
    const m = Math.round(P.meter * 100);
    if (m !== h.meter) { h.meter = m; $('pc' + i + '-meter').firstElementChild.style.width = m + '%'; }
    const full = P.meter >= 1;
    if (full !== h.full) { h.full = full; $('pc' + i + '-meter').classList.toggle('full', full); }
    const show = app.countT <= 0 && full && race.started && !P.finished && P.boostT <= 0;
    if (show !== h.prompt) {
      h.prompt = show;
      $('prompt' + i).classList.toggle('on', show);
      if (show) {
        $('prompt' + i + '-t').textContent = app.mode === 'keys'
          ? (duo ? (i === 0 ? 'Bấm E để TĂNG TỐC!' : 'Bấm Enter để TĂNG TỐC!') : 'Bấm OK để TĂNG TỐC!')
          : (duo ? 'Giơ 2 tay để TĂNG TỐC!' : 'Giơ 2 tay lên để TĂNG TỐC!');
      }
    }
  });
  const whos = $('prog-who').children;
  race.racers.forEach((R, i) => { if (whos[i]) whos[i].style.left = (clamp(R.d / race.length, 0, 1) * 92).toFixed(2) + '%'; });
}

// ---------------- Kết quả ----------------
const PLACE_TXT = {
  1: ['Về nhất!', 'Bé là nhà vô địch!', '#ffc93d'],
  2: ['Về nhì!', 'Giỏi lắm, chỉ còn chút xíu nữa thôi!', '#a9b7c9'],
  3: ['Về ba!', 'Cố lên, lần sau sẽ nhanh hơn nữa!', '#ff9f5a'],
  4: ['Hoàn thành!', 'Bé đã chạy hết đường đua. Chơi lại nhé!', '#9b5de5'],
};
function fmtTime(t) { const s = Math.max(0, Math.round(t)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
const tile = (icon, value, label) => `<div><span class="ic">${ICONS[icon]}</span><b>${esc(value)}</b><small>${esc(label)}</small></div>`;
function showResults() {
  const race = app.race;
  const res = race.results();
  const duo = race.players.length === 2;
  const mine = race.players.map((P) => res.find((x) => x.R === P));
  const steps = (i) => (camMode() ? String(Math.max(0, app.ctls[i].steps - app.stepsAtStart[i])) : '—');
  if (duo) {
    const w = mine[0].t <= mine[1].t ? 0 : 1;
    const best = mine[w];
    $('res-medal').textContent = best.place;
    $('res-medal').style.background = (PLACE_TXT[best.place] || PLACE_TXT[4])[2];
    $('res-title').textContent = PNAME[w] + (best.place === 1 ? ' về nhất!' : ' về trước!');
    $('res-sub').textContent = 'Cả hai bé đều chạy rất giỏi!';
    $('res-stats').innerHTML = tile('star', race.players[0].starCount, 'sao của bé trái') + tile('star', race.players[1].starCount, 'sao của bé phải') + tile('clock', fmtTime(best.t), 'thời gian');
  } else {
    const me = mine[0];
    const [title, sub, color] = PLACE_TXT[me.place] || PLACE_TXT[4];
    $('res-medal').textContent = me.place;
    $('res-medal').style.background = color;
    $('res-title').textContent = title;
    $('res-sub').textContent = sub;
    $('res-stats').innerHTML = tile('star', race.players[0].starCount, 'ngôi sao') + tile('run', steps(0), 'bước chạy') + tile('clock', fmtTime(me.t), 'thời gian');
  }
  $('res-list').innerHTML = res.map((x) => {
    const who = x.R.isPlayer ? x.R.def.name + (duo ? ' (' + PNAME[x.R.track].toLowerCase() + ')' : ' (bé)') : x.R.def.name;
    return `<li class="${x.R.isPlayer ? 'me p' + x.R.track : ''}"><span class="pl">${x.place}</span><span class="av">${avatarSVG(x.R.def)}</span>${esc(who)}<small>${fmtTime(x.t)}</small></li>`;
  }).join('');
  // bục nhận giải
  const z = view.podium.position.z;
  res.forEach((x) => {
    const ch = app.racers[race.racers.indexOf(x.R)];
    ch.setFacing('camera');
    ch.setTag(null);
    ch.root.position.set(view.podiumX[x.place - 1], view.podiumHeights[x.place - 1], z + (x.place === 4 ? 0.6 : 0));
    ch.podiumMode = x.place === 1 ? 'cheer' : 'clap';
  });
  app.scene = 'podium';
  app.podZ = z;
  $('speed').classList.remove('on');
  for (const i of [0, 1]) $('prompt' + i).classList.remove('on');
  notice('');
  setFov(60);
  go('results', { focus: '[data-act=again]' });
}

function updatePodium(dt) {
  const z = app.podZ;
  const wide = innerWidth / innerHeight > 1.34;
  const fx = wide ? 5.2 : 0.9;
  cam.position.set(fx, 2.8, z + 9.2);
  cam.lookAt(fx, 1.3, z);
  for (const ch of app.racers) ch.animate(dt, { mode: ch.podiumMode || 'clap' });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: (Math.random() - 0.5) * 6, y: 6.5, z, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}

// ---------------- Cảnh menu ----------------
function updateLineup(dt) {
  const t = app.time;
  cam.position.set(Math.sin(t * 0.18) * 1.4, 1.95, 7.6);
  cam.lookAt(0, 1.05, 0);
  setFov(60);
  app.cheerT -= dt;
  if (app.cheerT < 0) { app.cheerT = 2.5; app.cheerWho = Math.floor(Math.random() * 4); app.cheerUntil = t + 1.4; }
  CHARACTERS.forEach((d, i) => {
    const ch = app.charCache.get(d.id);
    if (ch) ch.animate(dt, { mode: i === app.cheerWho && t < app.cheerUntil ? 'cheer' : 'idle' });
  });
}
function updateCharsScene(dt) {
  cam.position.set(0, 1.25, 3.7);
  cam.lookAt(0, 0.55, 0);
  setFov(60);
  const ch = app.charCache.get(app.chars[app.charSel[app.pickSlot]].id);
  if (ch) ch.animate(dt, { mode: 'idle', yaw: Math.sin(app.time * 0.9) * (ch.def.img ? 0.35 : 0.6) });
}

// ---------------- Khung hình nhỏ ở góc (hình que + làn) ----------------
let poseLabel = '';
function updatePoseBox() {
  if (!document.body.classList.contains('posebox')) return;
  const vis = ['race', 'prep', 'pause'].includes(app.screen);
  const n = nPlayers();
  if (app.mode === 'local' && (vis || app.screen === 'camera') && app.ptsDirty) {
    if (app.screen === 'camera') drawFrame($('cam-cv'), true);
    if (vis) drawFrame($('pose-cv'), true);
  } else if (app.mode === 'local' && app.screen === 'camera' && detector.video) drawFrame($('cam-cv'), true);
  if (app.mode === 'phone' && vis && app.ptsDirty) drawFrame($('pose-cv'), false);
  app.ptsDirty = false;
  const cs = app.ctls.slice(0, n);
  const seen = cs.filter((c) => c.present).length;
  if (app.screen === 'camera') {
    let h = '';
    if (detector.video) {
      if (seen < n) h = n === 2 ? `Thấy ${seen}/2 bé — hai bé cùng đứng vào khung hình` : HINTS.noperson;
      else { const bad = cs.find((c) => HINTS[c.hint]); h = bad ? HINTS[bad.hint] : (n === 2 ? 'Thấy cả hai bé rồi!' : 'Thấy bé rồi!'); }
    }
    $('cam-hint').textContent = h;
  }
  if (!vis) return;
  const lbl = n === 2 ? `Thấy ${seen}/2 bé` : (seen ? (cs[0].fullBody ? 'Thấy bé ✓' : 'Lùi ra xa chút') : 'Không thấy bé');
  if (lbl !== poseLabel) { poseLabel = lbl; $('pose-l').textContent = lbl; }
  for (let i = 0; i < 2; i++) {
    const lanes = $('lanes' + i).children;
    const c = app.ctls[i];
    for (let k = 0; k < 3; k++) lanes[k].classList.toggle('on', i < n && c.present && c.lane === k - 1);
  }
}

// ---------------- Vòng lặp chính ----------------
const T = (window.__ddcv = { frames: 0, skipRender: false }); // móc kiểm thử: đếm khung hình, tạm ngừng vẽ
let last = performance.now();
let fpsAcc = 0, fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.0001, (now - last) / 1000));
  last = now;
  app.time += dt;
  pollLocal(now);
  updatePoseBox();
  // con trỏ bàn tay trong menu: bé nào giơ tay thì bé đó chọn
  const pointer = camMode() && !['race', 'loading', 'prep'].includes(app.screen) ? activeCtls().find((c) => c.present && c.cursor) : null;
  if (pointer) ui.updateHand(pointer.cursor, dt); else ui.hideHand();
  if (app.scene === 'lineup') updateLineup(dt);
  else if (app.scene === 'chars') updateCharsScene(dt);
  else if (app.scene === 'race') updateRaceScene(dt, now);
  else if (app.scene === 'podium') updatePodium(dt);
  // bong bóng nổi lên quanh camera (Đại Dương)
  if (theme().ambient === 'bubbles' && Math.random() < dt * 9) {
    puffs.emit(1, { x: cam.position.x + (Math.random() - 0.5) * 28, y: 0.2 + Math.random() * 2, z: cam.position.z - 5 - Math.random() * 45, spread: 0.1, speed: 0.2, up: 1.4, life: 3.4, size: 0.34, gravity: -0.7, drag: 0.2, colors: [0xffffff, 0xd9f7ff] });
  }
  sparkle.update(dt); puffs.update(dt); confetti.update(dt);
  world.update(dt, cam.position.z, app.time);
  T.frames++;
  if (!T.skipRender) renderer.render(world.scene, cam);
  // tự giảm độ phân giải nếu máy yếu (chế độ Tự động)
  if (settings.quality === 'auto' && app.scene === 'race' && app.screen === 'race') {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 2.5) {
      const fps = fpsN / fpsAcc;
      fpsAcc = 0; fpsN = 0;
      // máy không đủ nhanh: giảm độ phân giải trước, vẫn chậm thì tắt bóng đổ thật
      if (fps < 38 && pixelScale > 0.7) { pixelScale = Math.max(0.7, pixelScale - 0.1); applyPixelRatio(); }
      else if (fps < 34 && world.shadowsOn && quality === 'high') world.setShadows(false);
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
  setLoad(0.45, 'Đang dựng đường đua…');
  await initChars();
  applyPixelRatio();
  syncSettingsUI();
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
Object.assign(T, {
  app, settings, act, handleKey, detector, host, trackers, tracker: trackers[0], world, view,
  setCtl(s, i = 0) { app.ctls[i] = Object.assign(blankCtl(), s); app.lastCtlAt = performance.now(); },
  finishNow() { if (app.race) app.race.players.forEach((P, i) => { P.d = app.race.length - 2 - i * 2; }); },
  renderer,
});
Object.defineProperties(T, { quality: { get: () => quality }, fps: { get: () => fpsT } });
