// Đường Đua Cầu Vồng — chương trình chính (TV / MacBook)
import * as THREE from 'three';
import qrcode from 'qrcode-generator';
import { World, LANES, TRACK_W, THEMES, THEME_IDS } from './game/world.js';
import { Character, CHARACTERS, avatarSVG } from './game/characters.js';
import { Race, CHASE, ITEMS, ITEM_KINDS, KING } from './game/race.js';
import { Zombie, ZOMBIE_LOOKS, zombieSVG } from './game/zombies.js';
import { Dance, MOVES, LEVELS } from './game/dance.js';
import { poseFlags, keyFlags, keyHint, moveIcon } from './game/dancemoves.js';
import { Fishing, promptOf, POND } from './game/fishing.js';
import { FishView } from './game/fishview.js';
import { Golf, HOLE_COUNT, CLUBS } from './game/golf.js';
import { GolfView } from './game/golfview.js';
import { GolfSwing, blankSwing } from './motion/swing.js';
import { ArmGestures, blankArm, ARM_SENS } from './motion/arms.js';
import { listSongs, getSong, getSongBytes, saveSong, removeSong, prepareSong, decodeSong, songName, songBeats, MAX_SONGS, MAX_BYTES } from './game/songs.js';
import { tapGrid } from './game/beat.js';
import { TUT_STEPS, demoFrame, stickPoints, GROUND_Y, KEY_DEMO, KEY_SLOT } from './game/tutorial.js';
import { RaceView } from './game/raceview.js';
import { Ski, SKI } from './game/ski.js';
import { Skate } from './game/skate.js';
import { SkiView } from './game/skiview.js';
import { updateRestCloud, hideRestCloud } from './game/restcloud.js';
import { updateItemFx, hideItemFx, ridePose, ITEM_INFO } from './game/itemfx.js';
import { STAGES, ZONES, STAGE_ITEMS, goalText, scoreStage, cleanProgress, unlocked, nextStage, record, totalStars, conquered } from './game/journey.js';
import { KingDino, KING_DEF } from './game/dinos.js';
import { Particles } from './game/fx.js';
import { PostFX } from './game/post.js';
import { setTier, soft, gloss, bend, setHills, setEmit } from './game/materials.js';
import { Sound } from './game/audio.js';
import { MotionTracker, TRACKED, BONES, assignPoses } from './motion/tracker.js';
import { PresenceHold, duoHint } from './motion/duo.js';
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
const DEFAULTS = { length: 'short', diff: 'easy', sens: 'normal', tutorial: '1', music: '1', sfx: '1', quality: 'auto', fx: '1', world: 'rainbow', players: '1', danceSong: 'game', danceLevel: 'easy' };
const settings = Object.assign({}, DEFAULTS, storage.get('ddcv.settings', {}));
if (!THEMES[settings.world]) settings.world = 'rainbow';
const saveSettings = () => storage.set('ddcv.settings', settings);
const nPlayers = () => (settings.players === '2' ? 2 : 1);
// màn đang dựng: chặng hành trình khủng long thì dùng vùng của chặng (Rừng Dương Xỉ / Hồ Cổ Dài / Núi Lửa)
const worldId = () => (app.stageTheme && THEMES[app.stageTheme] ? app.stageTheme : settings.world);
const theme = () => THEMES[worldId()] || THEMES.rainbow;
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
// Ánh sáng và hiệu ứng của mức "Đẹp" (quầng sáng, tia nắng, cảnh xa mờ, chỉnh màu, bóng nét hơn, bóng mây). Chỉ chạy khi: mức đồ
// hoạ đang là "Đẹp", công tắc trong Cài đặt đang Bật, và (ở chế độ Tự động) máy vẫn đủ nhanh. Mức "Nhẹ" không bao giờ dùng.
const post = new PostFX(renderer);
let fxAuto = true; // chế độ Tự động: máy chậm thì tự tắt hiệu ứng (tới khi đổi cài đặt đồ hoạ)
const fxOn = () => quality === 'high' && settings.fx !== '0' && fxAuto && post.ok;
const SUN = new THREE.Vector3();
let fxApplied = false; // "Ánh sáng và hiệu ứng" có đang chạy không
function applyFx() {
  const was = fxApplied;
  fxApplied = fxOn();
  if (was !== fxApplied && (devicePixelRatio || 1) > 1.5) applyPixelRatio();
  world.setFx(fxApplied);
  setEmit(fxApplied); // vật phát sáng chỉ "đánh dấu" vào kênh alpha khi vẽ qua hậu kỳ; vẽ thẳng thì ghi alpha như cũ
  post.setTheme(world.theme.id);
  if (!fxApplied) post.dispose();
  const note = $('fx-note');
  if (note) note.textContent = quality !== 'high' ? 'chỉ có ở mức đồ hoạ "Đẹp"' : settings.fx !== '0' && !fxAuto ? 'máy đang chậm nên game đã tự tắt' : 'quầng sáng, tia nắng, bóng mềm; tắt nếu máy nóng';
}
// vẽ một khung hình: có hiệu ứng thì qua phần hậu kỳ, không thì vẽ thẳng ra màn hình như trước
function drawScene() {
  if (fxOn() !== fxApplied) applyFx(); // (vd. máy không dựng được ảnh trung gian: quay về vẽ thẳng ngay khung hình sau)
  if (!fxApplied) { renderer.setRenderTarget(null); renderer.render(world.scene, cam); return; }
  const sp = world.sprites[0]; // mặt trời / mặt trăng của màn (nếu có) — gốc của tia nắng
  if (sp && sp.m.visible) SUN.copy(sp.m.position); else SUN.copy(world.sky.material.uniforms.sunDir.value).multiplyScalar(500).add(cam.position);
  post.render(world.scene, cam, SUN);
}
const rview = new RaceView(world);
const sview = new SkiView(world); // cổng, vật cản, ụ nhảy của hai màn trượt (Núi Tuyết, Phố Ván Trượt)
const glideClass = (th) => (th.skate ? Skate : Ski); // luật của màn trượt đang chọn
let view = rview; // phần vẽ đường đang dùng: màn Núi Tuyết dùng sview, các màn đua khác dùng rview (xem pickView)
const sparkle = new Particles(world.scene, { max: 300, kind: 'star', additive: true });
const puffs = new Particles(world.scene, { max: 420, kind: 'soft' });
const confetti = new Particles(world.scene, { max: 500, kind: 'square' });
const stage = new THREE.Group();
world.scene.add(stage);
const fview = new FishView(world, world.scene, { puffs, sparkle }); // cần câu, phao, cá của màn Hồ Câu Cá
const gview = new GolfView(world, world.scene, { puffs, sparkle }); // sân, bóng, gậy của màn Đồi Golf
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
  // mức Đẹp: tối đa 1,75 điểm ảnh thật cho mỗi điểm trên màn hình; khi bật "Ánh sáng và hiệu ứng" thì tối đa 1,5 để bù phần phải vẽ thêm
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'high' ? (fxApplied ? 1.5 : 1.75) : 1) * pixelScale);
  resize();
}
function setFov(f) { if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); particleScale(); } }
addEventListener('resize', resize);

// ---------------- Âm thanh, nhận diện, kết nối ----------------
const sound = new Sound();
sound.setMusic(settings.music === '1');
sound.setSfx(settings.sfx === '1');
const trackers = [new MotionTracker(), new MotionTracker()];
const arms = [new ArmGestures(), new ArmGestures()]; // động tác tay (câu cá)
const swings = [new GolfSwing(), new GolfSwing()]; // cú vung golf
for (const t of trackers) t.setSensitivity(settings.sens);
for (const a of arms) a.setSensitivity(settings.sens);
for (const g of swings) g.setSensitivity(settings.sens);
const detector = new PoseDetector();
const host = new HostLink({ onMessage: onPhoneMsg, onStatus: onPhoneStatus });
const ui = new UI({ onAct: act, sound });

const blankCtl = () => ({
  present: false, run: 0, lane: 0, laneX: 0, crouch: false, air: false, jumpSeq: 0, boostSeq: 0, handsUp: false,
  cursor: null, steps: 0, calibProgress: 0, calibrated: false, calibrating: false, hint: 'noperson', fullBody: false, arm: blankArm(), swing: blankSwing(),
});

const app = {
  mode: null, flow: 'browse', screen: 'loading', scene: 'none',
  ctls: [blankCtl(), blankCtl()], pts: [null, null], ptsDirty: false, lastCtlAt: 0,
  sync: [true, true], lastJump: [0, 0], lastBoost: [0, 0],
  chars: [], charSel: [0, 1], pickSlot: 0, charCache: new Map(),
  race: null, racers: [], prep: null, countT: 0, lastSec: 0, finishT: 0, doneT: 0, pauseReason: null,
  absentT: 0, backT: 0, stepsAtStart: [0, 0], time: 0, shake: 0, upload: null, cheerT: 0,
  dance: null, kidChars: [], backChars: [], kidFx: [], danceT: 0, danceRun: false, danceEndT: 0,
  tut: null, tutSeen: {}, tutReq: false, // màn Tập động tác: đã tập ở chế độ điều khiển nào trong lần mở game này
  itemSeen: {}, mudSeen: false, // vật phẩm đã gặp (lần đầu thì giải thích rõ hơn), đã gặp vũng bùn chưa
  stage: null, stageTheme: null, jsel: 0, jprog: null, jresOn: false, kingSide: 0, kingT: 0, jmOn: false, // hành trình khủng long: chặng đang chơi, vùng, chặng đang chọn trên bản đồ, tiến độ
  zombies: null, zcam: null, yard: false, // màn Trốn Zombie: đàn zombie, camera mở màn / cuối màn
  fish: null, fishRun: false, fishEndT: 0, fishSeen: {}, fseq: [{ cast: 0, hook: 0, sync: true }, { cast: 0, hook: 0, sync: true }], reelTick: [0, 0], // màn Hồ Câu Cá
  golf: null, golfRun: false, golfEndT: 0, golfSeen: {}, gseq: [{ n: 0, sync: true }, { n: 0, sync: true }], gsmall: 0, ghint: 0, gassist: false, gpres: [0, 0], gaimK: [0, 0], // màn Đồi Golf
  songs: [], songBuf: null, beatChk: null, songBusy: false, rx: null, delArm: null, delT: 0, // nhạc của bé (Sân Khấu Nhảy)
};
app.jprog = cleanProgress(storage.get('ddcv.journey', null)); // tiến độ hành trình khủng long (lưu trên máy)
// phím của từng bé; act/leanT/squatT/upT/jumpQ dùng cho màn nhảy (mỗi lần bấm là một động tác ngắn)
// steer / hold / holdT: Núi Tuyết bằng bàn phím — đang lượn tới đâu (−1..1), phím ◀ ▶ nào đang giữ, còn tính là "đang giữ" bao lâu nữa
const newKeys = () => ({ lane: 0, crouch: false, jump: false, boost: false, act: 0, leanT: 0, leanDir: 0, squatT: 0, upT: 0, jumpQ: false, recent: {}, steer: 0, hold: 0, holdT: 0 });
const keys = [newKeys(), newKeys()];
const camMode = () => app.mode === 'local' || app.mode === 'phone';
const duoKeys = () => app.mode === 'keys' && nPlayers() === 2;
const activeCtls = () => app.ctls.slice(0, nPlayers());

const hold = new PresenceHold(); // chơi 2 bé: mất dấu một bé chớp nhoáng (dưới nửa giây) thì vẫn coi bé còn đó
function resetControl() {
  hold.reset();
  app.ctls = [blankCtl(), blankCtl()];
  app.pts = [null, null];
  app.sync = [true, true];
  for (const t of trackers) { t.reset(); t.setSensitivity(settings.sens); }
  for (const a of arms) { a.reset(); a.setSensitivity(settings.sens); }
  for (const g of swings) { g.reset(); g.setSensitivity(settings.sens); }
}
// nhãn ngắn dưới khung hình que khi chơi 2 bé: thấy mấy bé, thiếu bé bên nào
function seeDuo(seen, cs) { return seen === 1 ? `Thấy 1/2 bé · thiếu bé ${cs[0].present ? 'phải' : 'trái'}` : `Thấy ${seen}/2 bé`; }
function syncSeq(i) {
  if (!app.sync[i]) return;
  app.lastJump[i] = app.ctls[i].jumpSeq; app.lastBoost[i] = app.ctls[i].boostSeq; app.sync[i] = false;
  app.fseq[i].sync = true;
  app.gseq[i].sync = true;
}

// ---------------- Thế giới (màn chơi) ----------------
// Dựng lại thế giới nếu màn chơi hoặc số bé thay đổi
function pickView() {
  const want = world.theme.ski ? sview : rview;
  if (view !== want) {
    view.clear();
    if (view === sview) sview.setTheme(null); else { rview.group.visible = false; rview.static.visible = false; }
    view = want;
    if (view === rview) { rview.group.visible = true; rview.static.visible = true; }
    view.setTheme(world.theme); // (dựng lại theo mức đồ hoạ hiện tại)
  } else if (view.theme !== world.theme) view.setTheme(world.theme);
}
function syncWorld() {
  const changed = world.configure(worldId(), nPlayers());
  pickView();
  if (changed) applyFx();
  document.body.dataset.world = settings.world;
  document.body.dataset.players = String(nPlayers());
  return changed;
}
function buildIdleRace() {
  app.race = theme().ski
    ? new (glideClass(theme()))({ length: settings.length, difficulty: settings.diff, seed: 7, playerDefs: [CHARACTERS[0]], rivalDefs: CHARACTERS.slice(1) })
    : new Race({ length: settings.length, difficulty: settings.diff, seed: 7, playerDefs: [CHARACTERS[0]], rivalDefs: CHARACTERS.slice(1), physics: theme().physics });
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
  applyFx();
  view.setTheme(world.theme);
  buildIdleRace();
  if (app.scene === 'lineup') showLineup();
}
// Gọi ở các màn hình menu khi đổi màn chơi / số bé
function applyWorld() {
  if (syncWorld() || !view.start) buildIdleRace();
  for (const ch of app.charCache.values()) ch.setGear(worldId());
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
  if (!ch) { ch = def.king ? new KingDino() : new Character(def); app.charCache.set(key, ch); }
  ch.setGear(worldId());
  return ch;
}
function removeCharAt(k) {
  const def = app.chars[k];
  app.chars.splice(k, 1);
  for (const key of [...app.charCache.keys()]) if (key.startsWith(def.id)) app.charCache.delete(key);
  app.charSel = app.charSel.map((s) => (s === k ? Math.max(0, k - 1) : s > k ? s - 1 : s));
}
function clearStage() { for (const c of [...stage.children]) stage.remove(c); fview.clear(); gview.clear(); }

// ---------------- Chuyển màn hình ----------------
function go(name, opts) {
  if (!['dance', 'pause'].includes(name)) {
    sound.stopDance();
    world.music.live = false;
    world.music.freeze = false;
    document.body.classList.remove('freeze');
  }
  app.screen = name;
  if (name === 'results') { jresUI(app.jresOn); app.jresOn = false; }
  ui.show(name, opts);
  document.body.classList.toggle('posebox', camMode());
  host.send({ t: 'screen', s: name });
  if (['title', 'control', 'settings', 'help', 'chars', 'worlds', 'results', 'tut', 'journey'].includes(name)) sound.startMusic('menu');
}

function goHome() {
  app.pauseReason = null;
  app.stage = null; app.stageTheme = null;
  app.dance = null;
  app.danceRun = false;
  app.fish = null;
  app.fishRun = false;
  app.golf = null;
  app.golfRun = false;
  $('speed').classList.remove('on');
  showLineup();
  go('title');
}

function showLineup() {
  resetTerrainView();
  clearStage();
  applyWorld();
  view.clear();
  view.start.visible = false;
  CHARACTERS.forEach((d, i) => {
    const ch = charObj(d);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
    ch.root.position.set((i - 1.5) * 1.9, 0, -Math.abs(i - 1.5) * 0.45);
    ch.root.rotation.y = 0;
    stage.add(ch.root);
  });
  app.scene = 'lineup';
  confetti.clear();
}

// ---------------- Chọn màn chơi ----------------
function gotoWorlds() {
  app.pickSlot = 0;
  app.stage = null; app.stageTheme = null;
  syncSettingsUI();
  showLineup();
  go('worlds', { focus: `.world[data-w="${settings.world}"]` });
  updateWorldNote();
  $('world-twist').textContent = theme().twist;
}
function updateWorldNote() {
  let t = '';
  if (nPlayers() === 2 && theme().golf) {
    t = 'Hai bé thay phiên đánh như golf thật: bé nào ở xa lỗ hơn thì đánh trước. Tới lượt bé nào thì bé đó vung, bé kia đứng xa ra một chút.';
  } else if (nPlayers() === 2) {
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
    if (app.screen === 'worlds') updateWorldNote();
  };
  if (now) run(); else previewTimer = setTimeout(run, 320);
}
// đưa tiêu điểm tới thẻ nào thì nền 3D đổi sang thế giới đó để xem trước
ui.onFocus = (el) => {
  if (app.screen !== 'worlds') return;
  const w = el.classList.contains('world') ? el.dataset.w : settings.world;
  if (THEMES[w]) $('world-twist').textContent = THEMES[w].twist; // thẻ đang chọn: hiện cách chơi ở dòng dưới
  if (el.classList.contains('world')) chooseWorld(w, false);
};

// ---------------- Hành trình Thung Lũng Khủng Long: bản đồ 9 chặng ----------------
const JPOS = [[7, 72], [18, 42], [29, 70], [40, 40], [51, 68], [62, 38], [72.5, 66], [82, 36], [93, 66]]; // vị trí chặng trên bản đồ (%)
// đường mòn uốn lượn qua các chặng (đường cong Catmull-Rom đổi sang Bézier, khung 1200 × 520)
function jRoad() {
  const p = JPOS.map(([x, y]) => [x * 12, y * 5.2]);
  const pts = [[p[0][0] - 80, p[0][1] + 30], ...p, [p[p.length - 1][0] + 60, p[p.length - 1][1] - 20]];
  let d = `M${pts[1][0]} ${pts[1][1]}`;
  for (let i = 1; i < pts.length - 2; i++) {
    const [a, b, c, e] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return d;
}
function renderJourney() {
  const P = app.jprog, nx = nextStage(P);
  if (!$('j-road').getAttribute('d')) { const d = jRoad(); $('j-road').setAttribute('d', d); $('j-road2').setAttribute('d', d); }
  const kid = avatarSVG(app.chars[app.charSel[0]] || CHARACTERS[0]);
  $('j-nodes').innerHTML = STAGES.map((st, i) => {
    const lock = !unlocked(P, i), done = P.stars[i] > 0;
    const cls = ['jnode', lock ? 'lock' : done ? 'done' : 'open', st.king ? 'king' : '', i === app.jsel ? 'sel' : '', i === nx && !lock ? 'next' : ''].join(' ');
    const stars = [0, 1, 2].map((k) => `<i class="${k < P.stars[i] ? 'on' : ''}">${ICONS.star}</i>`).join('');
    const face = lock ? `<span class="jface">${ICONS.lock}</span>` : st.king ? `<span class="jface">${ICONS.crown}</span>` : `<span class="jnum">${i + 1}</span>`;
    return `<button class="${cls}" data-act="jstage" data-i="${i}" style="left:${JPOS[i][0]}%;top:${JPOS[i][1]}%" aria-label="Chặng ${i + 1}: ${esc(st.name)}">${face}${i === nx ? `<span class="jkid">${kid}</span>` : ''}<span class="jst">${stars}</span></button>`;
  }).join('');
  $('j-total').textContent = totalStars(P);
  $('jmap').classList.toggle('won', conquered(P));
  const i = app.jsel, st = STAGES[i], g = P.goals[i];
  $('j-name').innerHTML = `<em>${esc(ZONES[st.zone].name)}</em>Chặng ${i + 1} · ${esc(st.name)}`;
  $('j-goals').innerHTML = [['Về đích', P.stars[i] > 0], [goalText(st.goal), g[0]], [goalText(st.bonus), g[1]]]
    .map(([t, ok]) => `<li class="${ok ? 'ok' : ''}"><span class="ic">${ICONS.star}</span>${esc(t)}</li>`).join('');
  $('j-play').disabled = !unlocked(P, i);
}
let zoneTimer = null;
// nền 3D phía sau bản đồ đổi theo vùng của chặng đang chọn
function previewZone(i, now) {
  clearTimeout(zoneTimer);
  const run = () => {
    const z = ZONES[STAGES[i].zone].theme;
    if (app.screen !== 'journey' || app.stageTheme === z) return;
    app.stageTheme = z;
    showLineup();
  };
  if (now) run(); else zoneTimer = setTimeout(run, 360);
}
function gotoJourney(focusI) {
  app.flow = 'play';
  app.stage = null;
  app.pickSlot = 0;
  app.jsel = focusI != null ? focusI : nextStage(app.jprog);
  app.stageTheme = ZONES[STAGES[app.jsel].zone].theme;
  syncSettingsUI();
  showLineup();
  renderJourney();
  go('journey', { focus: `.jnode[data-i="${app.jsel}"]` });
}
function selectStage(i) {
  app.jsel = i;
  renderJourney();
  ui.setFocus(document.querySelector(`.jnode[data-i="${i}"]`), false);
  previewZone(i, false);
}
function startStage(i) {
  if (!unlocked(app.jprog, i)) return;
  app.stage = i; app.jsel = i;
  app.stageTheme = ZONES[STAGES[i].zone].theme;
  app.flow = 'play';
  gotoChars(0);
}
// bảng kết quả: phần hành trình (sao, nhiệm vụ, nút Chặng tiếp theo / Bản đồ) chỉ hiện khi vừa chơi một chặng
function jresUI(on) {
  $('jres').hidden = !on;
  $('res-jnext').hidden = !on || app.stage == null || app.stage >= STAGES.length - 1;
  $('res-jmap').hidden = !on;
  for (const a of ['worlds', 'chars']) document.querySelector(`#s-results [data-act=${a}]`).hidden = on;
}
// chấm chặng vừa chơi, lưu sao, viết lời khen; trả về nút nên chọn sẵn
function stageResults(res, mine) {
  const i = app.stage, st = STAGES[i], race = app.race;
  const K = race.kingR, kt = K ? res.find((x) => x.R === K).t : Infinity;
  const kids = race.players.map((P, k) => ({ place: mine[k].place, stars: P.starCount, bumps: P.bumps, items: P.itemCount, beatKing: mine[k].t < kt }));
  const sc = scoreStage(st, kids);
  const before = conquered(app.jprog);
  app.jprog = record(app.jprog, i, sc);
  storage.set('ddcv.journey', app.jprog);
  const won = !!st.king && sc.goal;
  $('res-title').textContent = won ? 'Bé thắng Khủng Long Vua!' : `Xong chặng ${i + 1}!`;
  $('res-sub').textContent = won ? 'Bé đã chinh phục cả Thung Lũng Khủng Long!'
    : st.king ? 'Khủng Long Vua về trước rồi. Lần sau chạy thật đều, ít va vật cản nhé!'
      : sc.stars === 3 ? 'Ba sao! Bé giỏi quá! Chặng tiếp theo đã mở.' : 'Chặng tiếp theo đã mở! Chơi lại để lấy đủ 3 sao nhé.';
  if (won) { $('res-medal').innerHTML = ICONS.crown; $('res-medal').style.background = '#ffc93d'; }
  $('jres-stars').innerHTML = [0, 1, 2].map((k) => `<i class="${k < sc.stars ? 'on' : ''}" style="animation-delay:${(0.3 + k * 0.35).toFixed(2)}s">${ICONS.star}</i>`).join('');
  $('jres-goals').innerHTML = [['Về đích', true], [goalText(st.goal), sc.goal], [goalText(st.bonus), sc.bonus]]
    .map(([t, ok]) => `<li class="${ok ? 'ok' : ''}"><span class="ic">${ICONS[ok ? 'check' : 'star']}</span>${esc(t)}</li>`).join('');
  $('res-list').hidden = true;
  for (let k = 0; k < sc.stars; k++) setTimeout(() => sound.play('star'), 350 + k * 350);
  if (won && !before) { // lần đầu chinh phục: pháo giấy, nhạc mừng
    setTimeout(() => sound.play('finish'), 1400);
    for (let k = 0; k < 6; k++) confetti.emit(40, { x: (Math.random() - 0.5) * 8, y: 6, z: view.podium.position.z + 2, spread: 5, speed: 5, up: 3, life: 3, size: 0.32, gravity: 4, drag: 1.2, colors: CONFETTI });
  }
  app.jresOn = true;
  return i < STAGES.length - 1 ? '#res-jnext' : '#res-jmap';
}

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
  if (['race', 'prep', 'loading', 'pause', 'dance', 'fish', 'golf', 'tut'].includes(app.screen) || modalOpen() || beatOpen()) return;
  if ((f.type || '').startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name || '')) { // file nhạc: thêm bài cho Sân Khấu Nhảy
    (app.screen === 'music' ? Promise.resolve() : gotoMusic()).then(() => addSongFile(f));
    return;
  }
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
    app.ctls[i].arm = arms[i].update(asg[i], trackers[i], now);
    app.ctls[i].swing = swings[i].update(asg[i], trackers[i], now);
    app.pts[i] = trackers[i].points();
    if (n === 2) app.pts[i] = hold.apply(i, app.ctls[i], app.pts[i], now);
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
    if (app.screen === 'prep' || app.screen === 'tut') host.send({ t: 'calib' });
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
  if (m.t === 'song-begin' && typeof m.id === 'string') {
    if (['race', 'prep', 'dance', 'fish', 'golf', 'pause', 'tut', 'loading'].includes(app.screen) || app.songBusy || beatOpen()) { host.send({ t: 'song-err', why: 'busy' }); return; }
    const size = +m.size || 0;
    if (size <= 0 || size > MAX_BYTES) { host.send({ t: 'song-err', why: 'big' }); return; }
    app.rx = { id: m.id, name: songName(typeof m.name === 'string' ? m.name : 'Bài nhạc'), size, parts: [], got: 0, shown: -1 };
    ui.toast('Đang nhận bài nhạc từ điện thoại…', 60000);
    return;
  }
  if (m.t === 'song-part' && app.rx && m.id === app.rx.id) {
    const d = m.data;
    const ab = d instanceof ArrayBuffer ? d : d && d.buffer instanceof ArrayBuffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : null;
    if (!ab || !(m.i >= 0) || app.rx.parts[m.i]) return;
    app.rx.parts[m.i] = ab; app.rx.got += ab.byteLength;
    if (app.rx.got > app.rx.size || app.rx.got > MAX_BYTES) { app.rx = null; host.send({ t: 'song-err', why: 'big' }); return; }
    const pc = Math.floor(app.rx.got / app.rx.size * 10);
    if (pc !== app.rx.shown) { app.rx.shown = pc; ui.toast('Đang nhận bài nhạc từ điện thoại… ' + pc * 10 + '%', 60000); }
    return;
  }
  if (m.t === 'song-end' && app.rx && m.id === app.rx.id) {
    const R = app.rx;
    app.rx = null;
    if (R.got !== R.size || R.parts.length !== m.n || R.parts.some((p) => !p)) { host.send({ t: 'song-err', why: 'lost' }); ui.toast('Nhận bài nhạc bị thiếu, gửi lại nhé.', 4000); return; }
    const all = new Uint8Array(R.size);
    let o = 0;
    for (const p of R.parts) { all.set(new Uint8Array(p), o); o += p.byteLength; }
    host.send({ t: 'song-got' });
    ui.toast('Đã nhận bài “' + R.name + '”!', 2500);
    app.flow = app.flow === 'play' ? 'play' : 'browse';
    addSongBytes(all.buffer, R.name, true);
    return;
  }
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
    case '1': case '2': case '3': case '4': case '5': case '6': case '7': case '8': case '9': case '0': return 'n' + e.key;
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
  if (app.screen === 'golf' && k) { let kk = k.startsWith('p1') ? k.slice(2) : k; if (kk === 'boost') kk = 'ok'; golfKey(kk, false, false); }
  if (k === 'down') keys[duoKeys() ? 1 : 0].crouch = false;
  else if (k === 'p1down') keys[0].crouch = false;
  else if (k === 'left' || k === 'right') keys[duoKeys() ? 1 : 0].hold = 0;
  else if (k === 'p1left' || k === 'p1right') keys[0].hold = 0;
});
addEventListener('pointerdown', () => sound.unlock(), { passive: true });

function handleKey(k, repeat) {
  sound.unlock();
  if (beatOpen() && app.beatChk && app.beatChk.tapping) {
    if ((k === 'ok' || k === 'boost') && !repeat) { beatHit(); return; }
    if (k === 'back') { beatTapEnd(); return; }
  }
  if (app.screen === 'dance') { // màn nhảy: mỗi phím là một động tác ngắn
    if (k === 'back' || k === 'pause') { pauseRace('manual'); return; }
    if (repeat) return;
    let i = duoKeys() ? 1 : 0, kk = k;
    if (k.startsWith('p1')) { if (!duoKeys()) return; i = 0; kk = k.slice(2); }
    danceKey(i, kk);
    return;
  }
  if (app.screen === 'golf') { // màn golf: hai bé thay phiên nên dùng chung phím; ◀ ▶ ngắm, giữ OK lấy đà rồi thả
    if (k === 'back' || k === 'pause') { pauseRace('manual'); return; }
    let kk = k.startsWith('p1') ? k.slice(2) : k;
    if (kk === 'boost') kk = 'ok';
    golfKey(kk, repeat, true);
    return;
  }
  if (app.screen === 'fish') { // màn câu cá: ngắm, lấy đà, quăng, giật, quay bằng phím
    if (k === 'back' || k === 'pause') { pauseRace('manual'); return; }
    let i = duoKeys() ? 1 : 0, kk = k;
    if (k.startsWith('p1')) { if (!duoKeys()) return; i = 0; kk = k.slice(2); }
    fishKey(i, kk, repeat);
    return;
  }
  const playing = app.screen === 'race' || app.screen === 'prep';
  if (app.screen === 'race' && app.race && app.race.ski && !camMode()) {
    // Hai màn trượt bằng bàn phím: giữ ◀ ▶ để lượn (thả ra thì đứng nguyên chỗ đó), ▲ nhảy, giữ ▼ ngồi thấp, OK tăng tốc.
    // (Phố Ván Trượt: ván tự được đẩy đều — xem gatherInput — vì bàn phím không "chạy tại chỗ" được)
    if (k === 'back' || k === 'pause') { pauseRace('manual'); return; }
    let i = duoKeys() ? 1 : 0, kk = k;
    if (k.startsWith('p1')) { if (!duoKeys()) return; i = 0; kk = k.slice(2); }
    const K = keys[i];
    if (kk === 'left' || kk === 'right') { K.hold = kk === 'left' ? -1 : 1; K.holdT = 0.7; if (!repeat) K.steer = clamp(K.steer + K.hold * 0.08, -1, 1); }
    else if (kk === 'up') { if (!repeat) K.jump = true; }
    else if (kk === 'down') K.crouch = true;
    else if (kk === 'ok' || kk === 'boost') { if (!repeat) K.boost = true; }
    return;
  }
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
    if (app.screen === 'worlds' && !repeat) { const el = document.querySelector(`.world[data-w="${THEME_IDS[k[1] === '0' ? 9 : +k[1] - 1]}"]`); if (el) { sound.play('select'); act('world', el); } } // (phím 0 = màn thứ 10)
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
  // bản đồ hành trình: trái / phải đi theo thứ tự chặng trên đường mòn; xuống là tới nút Chơi, lên là về chặng đang chọn
  if (app.screen === 'journey' && ui.focusEl) {
    const onNode = ui.focusEl.classList.contains('jnode');
    if (onNode && (k === 'left' || k === 'right')) {
      const el = document.querySelector(`.jnode[data-i="${+ui.focusEl.dataset.i + (k === 'left' ? -1 : 1)}"]`);
      if (el) ui.setFocus(el);
      return;
    }
    if (onNode && k === 'down') { ui.setFocus($('j-play').disabled ? document.querySelector('[data-act=jfree]') : $('j-play')); return; }
    if (!onNode && k === 'up') { ui.setFocus(document.querySelector(`.jnode[data-i="${app.jsel}"]`)); return; }
  }
  ui.move(k);
}

// Màn "Cách chơi" chia 2 trang cho vừa màn hình TV / máy tính (không phải cuộn): mỗi lần chỉ hiện một trang và một nút đổi trang
function helpPage(p) {
  for (const [id, on] of [['help-p1', p === 1], ['help-p2', p === 2], ['help-p3', p === 3], ['help-to2', p !== 2], ['help-to3', p === 2], ['help-to1', p !== 1], ['help-tut', p === 1]]) { const e = $(id); if (e) e.hidden = !on; }
}
function back() {
  const s = app.screen;
  if (modalOpen()) { closeUpload(); return true; }
  if (beatOpen()) { closeBeat(); return true; }
  if (s === 'music') { gotoWorlds(); return true; }
  if (s === 'title' || s === 'loading') return false;
  if (s === 'race' || s === 'dance' || s === 'fish' || s === 'golf') { pauseRace('manual'); return true; }
  if (s === 'pause') { resumeRace(); return true; }
  if (s === 'phone' || s === 'camera' || s === 'keys') { go('control'); return true; }
  if (s === 'journey') { gotoWorlds(); return true; }
  if (s === 'chars' && app.flow === 'play') { if (app.pickSlot === 1) gotoChars(0); else if (theme().stage) gotoMusic(); else if (THEMES[settings.world] && THEMES[settings.world].journey) gotoJourney(app.stage != null ? app.stage : undefined); else gotoWorlds(); return true; }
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
// ---------- Toàn màn hình, chạy như ứng dụng trên iPhone, nhắc xoay ngang ----------
const UA = navigator.userAgent || '';
const fsAvail = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !/\bwv\b/.test(UA); // app Android TV đã toàn màn hình sẵn
const isIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
const inFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFullscreen() {
  const el = document.documentElement;
  try {
    if (inFullscreen()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
      if (r && r.catch) r.catch(() => toast('Trình duyệt chưa cho vào toàn màn hình'));
    }
  } catch (e) { toast('Trình duyệt chưa cho vào toàn màn hình'); }
}
function updateFsUI() {
  const b = $('fs-btn');
  b.hidden = !fsAvail || isStandalone();
  b.querySelector('b').textContent = inFullscreen() ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  // iPhone (Safari không cho trang web tự vào toàn màn hình): gợi ý “Thêm vào MH chính”
  $('a2hs').hidden = !(isIOS && !fsAvail && !isStandalone() && storage.get('ddcv.a2hs', '') !== '1');
}
document.addEventListener('fullscreenchange', updateFsUI);
document.addEventListener('webkitfullscreenchange', updateFsUI);
// điện thoại đứng dọc: tấm “Xoay ngang” che màn hình (CSS); đang chơi thì tạm dừng, xoay ngang lại thì chơi tiếp
const portraitMQ = matchMedia('(orientation: portrait) and (max-width: 900px) and (pointer: coarse)');
function onOrient() {
  if (portraitMQ.matches) { if (app.screen === 'race' || app.screen === 'dance' || app.screen === 'fish' || app.screen === 'golf') pauseRace('rotate'); }
  else if (app.pauseReason === 'rotate') resumeRace();
}
if (portraitMQ.addEventListener) portraitMQ.addEventListener('change', onOrient); else portraitMQ.addListener(onOrient);

// Bấm “Chơi ngay” (hoặc “Tập động tác”): chuẩn bị cách điều khiển, rồi tập động tác (nếu cần) và chọn màn chơi
function startPlay(tut) {
  app.flow = 'play';
  if (tut) app.tutReq = true;
  if (modeReady()) afterControls();
  else if (app.mode === 'phone') { go('phone'); if (!host.peer) startHost(); }
  else if (app.mode === 'local') { go('camera'); startLocal(); }
  else go('control', { focus: storage.get('ddcv.mode', '') ? `[data-act=mode-${storage.get('ddcv.mode', '')}]` : undefined });
}
// Điều khiển đã sẵn sàng: lần chơi đầu sau khi mở game (hoặc khi bấm “Tập động tác”) thì vào màn tập trước
function afterControls() {
  const want = app.tutReq || (settings.tutorial === '1' && !app.tutSeen[app.mode]);
  app.tutReq = false;
  if (want) startTut(); else gotoWorlds();
}
function act(a, el) {
  switch (a) {
    case 'play': startPlay(false); break;
    case 'tut': startPlay(true); break;
    case 'fullscreen': toggleFullscreen(); break;
    case 'a2hs-x': storage.set('ddcv.a2hs', '1'); updateFsUI(); break; // nút “Tập động tác”: tập xong thì sang chọn màn chơi
    case 'tut-next': tutNext(true); break;
    case 'tut-skip': case 'tut-go': gotoWorlds(); break;
    case 'worlds': app.flow = 'play'; gotoWorlds(); break;
    case 'music': app.flow = 'play'; gotoMusic(); break;
    case 'world':
      chooseWorld(el.dataset.w, true);
      app.flow = 'play';
      if (THEMES[el.dataset.w] && THEMES[el.dataset.w].stage) gotoMusic();
      else if (THEMES[el.dataset.w] && THEMES[el.dataset.w].journey) gotoJourney();
      else gotoChars(0);
      break;
    case 'song-pick': pickSong(el.dataset.id); break;
    case 'music-go': musicGo(); break;
    case 'music-add': {
      if (app.songBusy) break;
      if (isTV) { // TV không có chỗ chọn file: gửi bài từ điện thoại
        ui.toast(app.mode === 'phone' ? 'Trên điện thoại, bấm nút “Gửi bài nhạc” để gửi bài sang TV.' : 'TV không chọn được file nhạc. Vào “Cách điều khiển” → “Điện thoại làm camera”, rồi bấm “Gửi bài nhạc” trên điện thoại.', 7000);
        break;
      }
      const ua = navigator.userActivation;
      if (ua && !ua.isActive) { ui.toast('Nút này cần bấm bằng chuột hoặc phím Enter trên máy chạy game (trình duyệt không cho mở hộp chọn file khi bấm từ xa). Cũng có thể kéo thả file nhạc vào đây.', 7000); break; }
      if (app.mode === 'phone') ui.toast('Cũng có thể bấm “Gửi bài nhạc” trên điện thoại để gửi bài sang đây.', 4000);
      $('song-file').click();
      break;
    }
    case 'song-check': checkSong(el.dataset.id); break;
    case 'song-del': delSong(el.dataset.id); break;
    case 'beat-ok': beatOk(); break;
    case 'beat-cancel': closeBeat(); break;
    case 'beat-x2': beatAdjust('x2'); break;
    case 'beat-half': beatAdjust('half'); break;
    case 'beat-shift': beatAdjust('shift'); break;
    case 'beat-tap': beatTapStart(); break;
    case 'beat-hit': beatHit(); break;
    case 'beat-tapx': beatTapEnd(); break;
    case 'chars': app.flow = app.screen === 'results' ? 'play' : 'browse'; gotoChars(0); break;
    case 'control': app.flow = 'browse'; go('control'); break;
    case 'settings': syncSettingsUI(); go('settings'); break;
    case 'help': helpPage(1); go('help'); break;
    case 'help-page': { // màn Cách chơi có 3 trang: 1 = động tác, camera, an toàn · 2 = cách chơi từng màn · 3 = hai màn trượt, va chạm
      const to = el && el.dataset.p === '2' ? 2 : el && el.dataset.p === '3' ? 3 : 1;
      helpPage(to);
      ui.setFocus($(to === 1 ? 'help-to2' : to === 2 ? 'help-to3' : 'help-to2'), false); // tiêu điểm ở nút sang trang kế: bấm OK liên tiếp là xem hết các trang
      break;
    }
    case 'back': back(); break;
    case 'mode-phone':
      if (PREVIEW) break;
      if (app.mode !== 'phone' || !host.peer) { setMode('phone'); go('phone'); startHost(); } else go('phone');
      break;
    case 'mode-local':
      if (PREVIEW) break;
      if (app.mode !== 'local' || !detector.video) { setMode('local'); go('camera'); startLocal(); } else go('camera');
      break;
    case 'mode-keys': setMode('keys'); if (!app.tutReq) app.tutSeen.keys = true; go('keys'); break; // vừa xem bảng phím rồi
    case 'ctl-next': if (app.flow === 'play') afterControls(); else goHome(); break;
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
      // Trình duyệt chỉ cho mở hộp chọn ảnh khi bấm thật (chuột / phím trên máy chạy game), không cho khi bấm từ xa (điện thoại)
      const ua = navigator.userActivation;
      if (ua && !ua.isActive) {
        ui.toast('Nút này cần bấm bằng chuột hoặc phím Enter trên máy chạy game (trình duyệt không cho mở hộp chọn ảnh khi bấm từ xa). Cũng có thể kéo thả ảnh vào cửa sổ game.', 7000);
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
    // --- hành trình khủng long ---
    case 'jstage': {
      const i = +el.dataset.i;
      if (!unlocked(app.jprog, i)) { ui.toast(`Qua chặng ${i} để mở chặng này nhé!`); break; }
      if (app.jsel === i) { startStage(i); break; } // bấm lần nữa vào chặng đang chọn: chơi luôn
      selectStage(i);
      break;
    }
    case 'jplay': startStage(app.jsel); break;
    case 'jfree': app.flow = 'play'; app.stage = null; app.stageTheme = null; gotoChars(0); break;
    case 'journey': gotoJourney(app.stage != null ? app.stage : undefined); break;
    case 'jnext':
      if (app.stage != null && app.stage < STAGES.length - 1) {
        app.stage++; app.jsel = app.stage; app.stageTheme = ZONES[STAGES[app.stage].zone].theme; app.flow = 'play';
        startPrep(true);
      }
      break;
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
  if (key === 'sens') { for (const t of trackers) t.setSensitivity(v); for (const a of arms) a.setSensitivity(v); host.send({ t: 'sens', v }); }
  if (key === 'music') { sound.setMusic(v === '1'); }
  if (key === 'danceLevel') levelTip();
  if (key === 'sfx') sound.setSfx(v === '1');
  if (key === 'quality') {
    quality = qualityLevel();
    pixelScale = 1;
    fxAuto = true;
    applyPixelRatio();
    rebuildGraphics();
  }
  if (key === 'fx') { fxAuto = true; applyFx(); }
  if (key === 'players') {
    detector.setNumPoses(nPlayers());
    host.send({ t: 'players', n: nPlayers() });
    resetControl();
    if (app.screen === 'worlds') { showLineup(); updateWorldNote(); } else applyWorld();
  }
}

// ---------------- Tập thử & hiệu chỉnh ----------------
// Trước mỗi lượt chơi chỉ còn bước đứng thẳng để máy hiệu chỉnh; các động tác khác bé tập ở màn “Tập động tác”
const STEPS = TUT_STEPS.slice(0, 1);
const PRAISE = ['Giỏi quá!', 'Tuyệt vời!', 'Đúng rồi!', 'Siêu ghê!', 'Chuẩn luôn!'];
const HINTS = {
  noperson: 'Bé ơi, đứng vào trước camera nhé!',
  back: 'Lùi ra xa một chút để thấy cả người',
  legs: 'Lùi thêm chút nữa để thấy cả chân',
  closer: 'Tiến lại gần camera một chút',
  left: 'Dịch sang trái một chút',
  right: 'Dịch sang phải một chút',
};
// 2 bé mà chưa thấy đủ: nói rõ bé bên nào chưa thấy (bản 2.5)
const hintDuo = () => duoHint(app.ctls[0].present, app.ctls[1].present) || 'Hai bé cùng đứng vào trước camera nhé!';

function setupRace() {
  app.dance = null;
  app.danceRun = false;
  app.fish = null;
  app.fishRun = false;
  app.golf = null;
  app.golfRun = false;
  syncWorld();
  const n = nPlayers();
  const th = theme();
  const pdefs = [app.chars[app.charSel[0]]];
  if (n === 2) pdefs.push(app.chars[app.charSel[1]]);
  const chase = !!th.chase; // Trốn Zombie: không có đối thủ, chỉ có đàn zombie đuổi phía sau
  const st = app.stage != null ? STAGES[app.stage] : null; // chặng hành trình khủng long (độ dài, vật cản, nhiệm vụ riêng)
  const rivals = chase || (st && st.king) ? [] : CHARACTERS.filter((c) => !pdefs.includes(c)).sort(() => Math.random() - 0.5).slice(0, n === 2 ? 2 : 3);
  app.race = th.ski ? new (glideClass(th))({ length: settings.length, difficulty: settings.diff, seed: (Math.random() * 1e9) | 0, playerDefs: pdefs, rivalDefs: rivals }) : new Race({
    length: st ? st.len : settings.length, difficulty: st ? st.diff : settings.diff, seed: st ? 4100 + app.stage * 97 : (Math.random() * 1e9) | 0,
    playerDefs: pdefs, rivalDefs: rivals, physics: th.physics, bounces: th.bounces, chase, mud: !!th.mud, mudRate: st ? st.mud : 2,
    items: true, itemKinds: th.mud ? STAGE_ITEMS : null, king: st && st.king ? KING_DEF : null,
    hills: st ? ZONES[st.zone].hill : 1, // hành trình: vùng đầu đồi thấp hơn, vùng núi lửa đồi cao nhất
  });
  setHills(app.race.hills, app.race.slope || 0); // (Núi Tuyết: cả đường đổ dốc đều + các đoạn dốc đứng)
  app.skiSeen = { gate: false, miss: [0, 0], steep: [0, 0], up: [0, 0], fall: [0, 0], tip: 0, touch: [0, 0], down: [0, 0], ram: [0, 0], kids: 0, rail: [0, 0], railMiss: [0, 0] }; // hai màn trượt: lời nhắc nào đã nói rồi
  app.kingSide = 0; app.kingT = 0;
  app.mudSeen = false;
  view.setRace(app.race);
  view.start.visible = true;
  clearStage();
  app.racers = app.race.racers.map((R) => {
    const ch = charObj(R.def, R.isPlayer ? '#p' + R.track : '#r');
    ch.setFacing('away');
    ch.vis = 1; ch.root.scale.setScalar(1); ch.root.visible = true;
    ch.setTag(R.isPlayer ? null : R.def.name, R.isPlayer ? null : R.def.css);
    ch.setMarker(R.isPlayer, n === 2 ? PCOLOR[R.track] : 0xffd23f);
    hideRestCloud(ch);
    hideItemFx(ch);
    ch.root.position.set(world.trackX[R.track] + R.x, 0, -R.d);
    stage.add(ch.root);
    return ch;
  });
  setupZombies(chase ? n : 0);
  if (chase) document.body.dataset.chase = '1'; else delete document.body.dataset.chase;
  app.zcam = chase ? { k: 0, pull: 0, yard: 0 } : null;
  app.yard = false;
  setupHUD();
  app.scene = 'race';
  app.finishT = 0; app.doneT = 0;
  app.pauseReason = null;
  app.absentT = 0;
  keys[0] = newKeys(); keys[1] = newKeys();
  sparkle.clear(); puffs.clear(); confetti.clear();
  if (th.ski) cam.position.set(0, n === 2 ? 5.0 : 3.5, n === 2 ? 10.2 : 7.2);
  else if (n === 2) cam.position.set(0, 3.9, 8.0); else cam.position.set(0, 3.1, 6.6);
  world.hideArchesBefore = app.race.kingR ? 1e9 : -app.race.length + 8; // chặng Khủng Long Vua: bỏ cổng vòm để Vua chạy cạnh đường
  app.terra = { bx: 0, roll: 0, pitch: 0, lift: 0, curves: 0, ups: [0, 0], downs: [0, 0] };
  world.heading = 0;
}

function startPrep(quick) {
  const stage = !!theme().stage;
  if (stage && settings.danceSong !== 'game' && !currentSong()) { // bài của bé chưa mở: mở rồi mới vào
    if (app.songBusy) return; // đang mở: bấm lần nữa thì bỏ qua
    musicStatus('Đang mở bài nhạc…', true);
    ensureSong().then(() => startPrep(quick));
    return;
  }
  if (stage) setupDance(); else if (theme().fish) setupFish(); else if (theme().golf) setupGolf(); else setupRace();
  const steps = camMode() ? STEPS : [];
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
  const n = app.dance ? app.dance.n : app.fish ? app.fish.n : app.golf ? app.golf.n : app.race.players.length;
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
    if (!cs.every((c) => c.present)) h = n === 2 ? hintDuo() : HINTS.noperson;
    else { const bad = cs.find((c) => HINTS[c.hint]); h = bad ? HINTS[bad.hint] : ''; }
    $('coach-sub').textContent = h || st.sub;
  }
  if (all) {
    p.doneT = 0.9;
    sound.play('good');
    $('coach').classList.add('done');
    $('coach-title').textContent = pick(PRAISE);
    const spots = app.dance || app.fish || app.golf ? app.kidChars.map((ch) => ch.root.position) : app.race.players.map((P) => ({ x: world.trackX[P.track] + P.x, z: -P.d }));
    for (const q of spots) sparkle.emit(16, { x: q.x, y: 1.4, z: q.z, speed: 4, up: 2, life: 0.8, size: 0.6, gravity: 3, colors: theme().sparkle });
  } else if (p.t > 15 && st.id !== 'stand') {
    nextStep();
  } else if (p.t > 9 && st.id !== 'stand' && Math.floor(p.t) !== Math.floor(p.t - dt)) {
    $('coach-sub').textContent = 'Không sao đâu, thử lại nào! (hoặc bấm Bỏ qua)';
  }
}
function nextStep() {
  const p = app.prep;
  p.i++; p.t = 0; p.s = [{}, {}]; p.ok = [false, false];
  if (p.i >= p.steps.length) startCountdown();
  else renderCoach();
}
function skipPrep() {
  if (!app.prep) return;
  app.prep.i = app.prep.steps.length;
  startCountdown();
}

// ---------------- Đếm ngược, đua, tạm dừng ----------------
function startCountdown() {
  if (app.dance) { startDanceShow(); return; }
  if (app.fish) { startFishRound(); return; }
  if (app.golf) { startGolfRound(); return; }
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

function gatherInput(i, dt = 0) {
  const c = app.ctls[i], K = keys[i];
  const useCam = camMode();
  if (K.hold) { // Núi Tuyết bằng bàn phím: đang giữ ◀ ▶ thì lượn dần sang bên đó
    K.steer = clamp(K.steer + K.hold * 1.5 * dt, -1, 1);
    if ((K.holdT -= dt) <= 0) K.hold = 0; // (không nhận được tín hiệu thả phím thì tự thôi sau 0,7 giây)
  }
  const ski = !!app.race.ski;
  const inp = useCam
    ? { lane: c.lane, laneX: c.laneX || 0, run: c.run, jump: false, crouch: c.crouch || K.crouch, boost: false, away: !c.present }
    : { lane: K.lane, laneX: K.steer, run: app.race.started || ski ? 0.78 : 0, jump: false, crouch: K.crouch, boost: false };
  if (useCam) {
    if (c.jumpSeq !== app.lastJump[i]) { if (c.jumpSeq > app.lastJump[i]) inp.jump = true; app.lastJump[i] = c.jumpSeq; }
    if (c.boostSeq !== app.lastBoost[i]) { if (c.boostSeq > app.lastBoost[i]) inp.boost = true; app.lastBoost[i] = c.boostSeq; }
  }
  if (K.jump) { inp.jump = true; K.jump = false; }
  if (K.boost) { inp.boost = true; K.boost = false; }
  return inp;
}

function pauseRace(reason) {
  if (app.pauseReason) return;
  if (app.screen === 'dance') { if (!app.dance || app.dance.done) return; }
  else if (app.screen === 'fish') { if (!app.fish || app.fish.done) return; }
  else if (app.screen === 'golf') { if (!app.golf || app.golf.done) return; }
  else {
    if (app.screen !== 'race') return;
    const R = app.race;
    if (!R || R.allPlayersFinished) return;
  }
  app.pauseReason = reason;
  app.backT = 0;
  if (app.screen === 'dance') sound.danceHold();
  const duo = nPlayers() === 2;
  const T = {
    manual: ['Tạm dừng', 'Nghỉ một chút rồi chơi tiếp nhé!'],
    absent: duo ? ['Các bé ơi, đủ hai bạn chưa?', (app.ctls[0].present !== app.ctls[1].present ? `Chưa thấy bé bên ${app.ctls[0].present ? 'phải' : 'trái'}. Bé đứng vào bên ${app.ctls[0].present ? 'phải' : 'trái'} màn hình, game sẽ tự chạy tiếp.` : 'Cả hai bé cùng đứng trước camera, game sẽ tự chạy tiếp.')] : ['Bé ơi, bé đâu rồi?', 'Hãy quay lại đứng trước camera, game sẽ tự chạy tiếp.'],
    rotate: ['Xoay ngang điện thoại nhé', 'Xoay điện thoại nằm ngang, game sẽ tự chạy tiếp.'],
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
  if (app.dance) {
    app.dance.rewindToBar();
    app.danceT = app.dance.t;
    sound.danceResync();
    go('dance');
    sound.play('go');
    dshout(0, 'Nhảy tiếp nào!');
    return;
  }
  if (app.fish) {
    go('fish');
    sound.play('go');
    fshout(0, 'Câu tiếp nào!');
    return;
  }
  if (app.golf) {
    go('golf');
    sound.play('go');
    gshout('Đánh tiếp nào!');
    return;
  }
  go('race');
  sound.play('go');
  shout(0, app.race && app.race.ski ? 'Trượt tiếp nào!' : 'Chạy tiếp nào!');
}

// Hai màn trượt: va chạm giữa các nhân vật (bản 2.7). 'touch' = chạm nhẹ, đẩy nhau dạt ra · 'crash' = va mạnh, bên bị tông ngã.
// Bạn thú va nhau ở xa thì chỉ có bụi nhỏ, không tiếng; có bé dính vào thì thêm tiếng, rung hình và lời nhắc (hai lần đầu).
function handleCollision(e) {
  const race = app.race, th = theme(), S = app.skiSeen;
  const duo = race.players.length === 2;
  const V = race.racers[e.t === 'crash' ? e.v : e.a];
  const wx = world.trackX[V.track] + e.x, z = -e.d;
  const backD = Math.min(...race.players.map((Q) => Q.d));
  const near = e.d > backD - 3 && e.d < backD + 45;
  if (e.t === 'touch') {
    if (e.p >= 0) { sound.play('thud'); app.shake = Math.max(app.shake, duo ? 0.06 : e.strong ? 0.2 : 0.11); }
    if (near) {
      puffs.emit(e.p >= 0 ? 7 : 4, { x: wx, y: 0.75, z, spread: 0.5, speed: 2, up: 0.9, life: 0.4, size: 0.3, gravity: 1.5, drag: 2, colors: th.puff.colors, grow: 0.8 });
      sparkle.emit(e.p >= 0 ? 5 : 3, { x: wx, y: 1.0, z, spread: 0.3, speed: 3.2, up: 1.2, life: 0.32, size: 0.34, gravity: 3, colors: [0xffffff, 0xffe066, 0xffc21a] });
    }
    if (e.p < 0) return;
    if (e.kids) { if (S.kids++ < 2) for (const i of [0, 1]) shout(i, 'Chạm nhau rồi! Tách ra nào', 1300); return; }
    if (e.strong) shout(e.p, S.touch[e.p]++ < 2 ? 'Ối! Bị bạn đẩy rồi! Lượn ra xa nhé' : pick(['Ối!', 'Suýt ngã!']), 1500);
    else if (S.touch[e.p]++ < 2) shout(e.p, 'Chạm bạn rồi! Lượn ra xa một chút', 1500);
    else if (Math.random() < 0.3) shout(e.p, pick(['Ối!', 'Chạm rồi!', 'Xin lỗi nha!']), 700);
    return;
  }
  // va mạnh: e.p = bé bị tông ngã (hoặc −1) · e.q = bé là người tông (hoặc −1)
  if (e.p >= 0 || e.q >= 0) { sound.play('crash'); app.shake = Math.max(app.shake, duo ? 0.2 : e.p >= 0 ? 0.4 : 0.22); }
  else if (near) sound.play('thud');
  if (near || e.p >= 0 || e.q >= 0) {
    puffs.emit(18, { x: wx, y: 0.5, z, spread: 1.2, speed: 3.4, up: 2, life: 0.75, size: 0.4, gravity: 4, drag: 1.5, colors: th.puff.colors, grow: 0.9 });
    sparkle.emit(8, { x: wx, y: 1.1, z, spread: 0.5, speed: 4.2, up: 1.6, life: 0.4, size: 0.4, gravity: 3, colors: [0xffffff, 0xffe066, 0xffc21a] });
  }
  if (e.p >= 0) shout(e.p, S.down[e.p]++ < 2 ? 'Ối! Bị tông ngã rồi! Dậy trượt tiếp nào' : pick(['Úi da! Dậy nào!', 'Bịch! Không sao!']), 1600);
  if (e.q >= 0) shout(e.q, S.ram[e.q]++ < 2 ? 'Tông ngã bạn rồi! Lần sau lượn tránh nhé' : pick(['Ối, tông bạn rồi!', 'Xin lỗi bạn nhé!']), 1700);
}

function handleEvent(e) {
  const race = app.race, th = theme();
  if (e.t === 'touch' || e.t === 'crash') { handleCollision(e); return; }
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
    case 'item': { // nhặt vật phẩm: dùng ngay; lần đầu gặp mỗi loại thì nói rõ hơn
      const I = ITEM_INFO[e.kind];
      const first = !app.itemSeen[e.kind];
      app.itemSeen[e.kind] = true;
      sound.play('item');
      shout(e.p, first ? I.first : I.say, first ? 2600 : 1400);
      const ix = world.trackX[P.track] + LANES[e.it.lane + 1];
      sparkle.emit(18, { x: ix, y: e.it.h, z: -e.it.d, spread: 0.4, speed: 3.6, up: 1.6, life: 0.75, size: 0.6, gravity: 2, colors: [I.glow, 0xffffff, 0xffe066] });
      if (e.kind === 'dino') puffs.emit(14, { x: wx, y: 0.4, z: -P.d, spread: 0.9, speed: 2, up: 1, life: 0.6, size: 0.55, gravity: -0.5, drag: 2, colors: th.puff.colors, grow: 1 });
      break;
    }
    case 'itemend': {
      sound.play('itemend');
      if (e.kind === 'dino') { shout(e.p, 'Tạm biệt Khủng Long Con!', 1300); puffs.emit(14, { x: wx, y: 0.5, z: -P.d, spread: 0.9, speed: 2, up: 1, life: 0.6, size: 0.55, gravity: -0.5, drag: 2, colors: th.puff.colors, grow: 1 }); }
      else if (e.kind === 'shield') puffs.emit(12, { x: wx, y: 1.0, z: -P.d, spread: 1.1, speed: 2.4, up: 0.6, life: 0.45, size: 0.4, gravity: 0, drag: 2, colors: [0xffffff, 0xc8f6ff], grow: 1 });
      break;
    }
    case 'smash': { // cưỡi khủng long con húc bay vật cản
      sound.play('smash');
      app.shake = duo ? 0.12 : 0.24;
      if (Math.random() < 0.55) shout(e.p, pick(['Húc bay!', 'Bụp! Bay luôn!', 'Khủng long mạnh quá!']), 900);
      puffs.emit(12, { x: wx, y: 0.8, z: -e.o.d, spread: 1, speed: 3, up: 1.5, life: 0.6, size: 0.6, gravity: 1, drag: 2, colors: th.puff.colors, grow: 1 });
      sparkle.emit(10, { x: wx, y: 1.2, z: -e.o.d, spread: 0.6, speed: 4, up: 2, life: 0.6, size: 0.6, gravity: 4, colors: CONFETTI });
      break;
    }
    case 'shieldhit': // khiên bong bóng nảy qua vật cản
      sound.play('boing');
      shout(e.p, pick(['Bóing! Không sao!', 'Có khiên rồi, không sao!']), 1000);
      puffs.emit(10, { x: wx, y: 1.0, z: -P.d - 0.6, spread: 0.8, speed: 2.4, up: 0.8, life: 0.45, size: 0.4, gravity: 0, drag: 2, colors: [0xffffff, 0xc8f6ff], grow: 1 });
      break;
    case 'zbounce': { // khiên bong bóng đẩy zombie ra
      sound.play('boing');
      shout(e.p, 'Bóing! Zombie bị bong bóng đẩy ra!', 1600);
      const T = app.zombies && app.zombies.tracks[e.p];
      if (T) zombieCatch(T);
      break;
    }
    case 'mud': { // Thung Lũng Khủng Long: lội vũng bùn
      sound.play('splat');
      puffs.emit(10, { x: wx, y: 0.15, z: -P.d, spread: 0.5, speed: 2.2, up: 1.6, life: 0.55, size: 0.32, gravity: 7, drag: 1.5, colors: MUDC });
      if (!app.mudSeen) { app.mudSeen = true; shout(e.p, e.full ? 'Bùn! Nhảy qua vũng bùn nhé!' : 'Bùn! Chạy sang làn khác để tránh nhé!', 2200); }
      else if (Math.random() < 0.4) shout(e.p, pick(['Bùn trơn quá!', 'Bõm! Chậm mất rồi!', 'Lội bùn chậm ghê!']), 1000);
      break;
    }
    case 'rest': { // 2 bé: bé đứng yên (hoặc ra khỏi khung hình) trong lúc bạn còn chạy → mây chở theo sau bạn
      sound.play('pad');
      puffs.emit(16, { x: wx, y: P.y + 0.2, z: -P.d, spread: 0.9, speed: 1.6, up: 0.8, life: 0.8, size: 0.55, gravity: -0.6, drag: 2, colors: [0xffffff, 0xffeef6], grow: 1 });
      const ch = app.racers[race.racers.indexOf(P)];
      if (ch) ch.setTag('Đang nghỉ', PCSS[e.p], 0.5, 1.05);
      shout(e.p, e.away ? 'Bé ra ngoài rồi! Mây chở bé theo bạn nhé' : race.skate ? 'Nghỉ chút nhé! Chạy tại chỗ để trượt tiếp' : 'Nghỉ chút nhé! Chạy tại chỗ để vào lại', 2600);
      break;
    }
    case 'unrest': {
      sound.play('good');
      puffs.emit(12, { x: wx, y: P.y, z: -P.d, spread: 0.8, speed: 1.8, up: 0.4, life: 0.6, size: 0.5, gravity: -0.4, drag: 2, colors: [0xffffff, 0xffeef6], grow: 1 });
      const ch = app.racers[race.racers.indexOf(P)];
      if (ch) ch.setTag(null);
      shout(e.p, race.ski ? 'Vào lại rồi! Trượt nào!' : 'Vào lại rồi! Chạy nào!', 1400);
      break;
    }
    // ---------- Núi Tuyết ----------
    case 'gate': { // lượn qua giữa hai lá cờ / hai cọc tiêu: được sao
      const S = app.skiSeen;
      sound.play('gate');
      sparkle.emit(8, { x: race.shared ? P.x : world.trackX[P.track] + e.g.x, y: 1.3, z: -e.g.d - 1.5, spread: 1.4, speed: 4.5, up: 1.6, life: 0.55, size: 0.42, gravity: 2, colors: [0xffd23f, 0xffc21a, 0xffe98a] });
      $('pc' + e.p + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 250 });
      if (!S.gate) { S.gate = true; shout(e.p, 'Qua cổng rồi! Được sao!', 1400); }
      else if (e.combo >= 3 && e.combo % 3 === 0) shout(e.p, `${e.combo} cổng liền!`, 900);
      break;
    }
    case 'miss': { // hụt cổng: chỉ mất sao; hai lần đầu thì chỉ cho bé nên nghiêng về bên nào
      const S = app.skiSeen;
      sound.play('gatemiss');
      if (S.miss[e.p]++ < 2) shout(e.p, e.g.x > P.x ? 'Hụt rồi! Lần sau lượn sang phải ▶' : 'Hụt rồi! Lần sau lượn sang trái ◀', 1500);
      break;
    }
    case 'sstar':
      sound.play('star');
      sparkle.emit(3, { x: race.shared ? P.x : world.trackX[P.track] + e.s.x, y: e.s.h, z: -e.s.d - 1, spread: 0.8, speed: 2.6, up: 1, life: 0.4, size: 0.36, gravity: 1, colors: [0xffd23f, 0xffc21a] }); // (chung phố: sao còn đó cho bé kia, nên tia sáng nổ ở chỗ bé vừa lấy)
      break;
    case 'clear': // nhảy qua gọn khúc gỗ / ụ tuyết / thùng gỗ / bậc thềm, hoặc ngồi thấp chui qua thanh chắn
      sparkle.emit(6, { x: wx, y: P.y + 0.6, z: -P.d - 1, spread: 1.2, speed: 3, up: 1.2, life: 0.5, size: 0.4, gravity: 2, colors: [0xffd23f, 0xffc21a, 0xffe98a] });
      if (Math.random() < 0.6) shout(e.p, e.o.type === 'bar' ? pick(['Chui qua rồi!', 'Cúi thấp giỏi quá!']) : pick(['Nhảy đẹp!', 'Qua rồi!', 'Bay qua luôn!']), 800);
      break;
    case 'fall': { // va vật cản: ngã lăn rồi tự dậy (Núi Tuyết: người tuyết, cây, khúc gỗ · Phố Ván Trượt: thùng rác, ghế đá, thùng gỗ, thanh chắn)
      const S = app.skiSeen, ty = e.o.type;
      sound.play(race.skate ? 'bump' : 'poof');
      app.shake = duo ? 0.2 : 0.4;
      const tip = ty === 'log' ? 'Ối! Gặp khúc gỗ thì bật nhảy nhé!' : ty === 'crate' ? 'Ối! Gặp thùng gỗ thì bật nhảy nhé!'
        : ty === 'bar' ? (camMode() ? 'Ối! Gặp thanh chắn thì ngồi thấp nhé!' : 'Ối! Gặp thanh chắn thì giữ ▼ nhé!') : 'Ối! Lượn tránh ra nhé!';
      shout(e.p, S.fall[e.p]++ < 2 ? tip : pick(race.skate ? ['Úi da! Dậy trượt tiếp nào!', 'Bịch! Không sao!', 'Lăn một vòng rồi!'] : ['Úi da! Dậy trượt tiếp nào!', 'Bụp! Tuyết êm ghê!', 'Lăn một vòng rồi!']), 1500);
      puffs.emit(race.skate ? 14 : 22, { x: wx, y: 0.5, z: -P.d - 0.4, spread: 1.4, speed: 3.6, up: 2.2, life: 0.85, size: 0.42, gravity: 4, drag: 1.5, colors: th.puff.colors, grow: 0.9 });
      break;
    }
    case 'mogul': // lướt qua ụ tuyết / bậc thềm mà không nhảy: nảy lên, chậm lại một chút
      sound.play('boing');
      puffs.emit(race.skate ? 5 : 10, { x: wx, y: 0.3, z: -P.d, spread: 0.7, speed: 2.2, up: 1.6, life: 0.6, size: 0.5, gravity: 4, drag: 1.5, colors: th.puff.colors, grow: 1 });
      if (Math.random() < 0.7) shout(e.p, race.skate ? pick(['Vấp bậc thềm! Lần sau bật nhảy nhé!', 'Nảy lên!']) : pick(['Nảy lên!', 'Ụ tuyết! Lần sau bật nhảy nhé!']), 1000);
      break;
    // ---------- Phố Ván Trượt: thanh sắt, lên dốc ----------
    case 'grind': { // bật nhảy lên thanh sắt: trượt dọc theo thanh
      const S = app.skiSeen;
      sound.play('grind');
      sparkle.emit(6, { x: wx, y: P.y + 0.1, z: -P.d, spread: 0.5, speed: 3, up: 1.4, life: 0.35, size: 0.3, gravity: 5, colors: [0xffffff, 0xffe066, 0xffb347] });
      if (e.first) shout(e.p, S.rail[e.p]++ < 2 ? 'Lên thanh sắt rồi! Giữ thăng bằng nào!' : pick(['Trượt thanh đẹp quá!', 'Vèo…!', 'Giỏi quá!']), 1300);
      break;
    }
    case 'gstar': { // sao trên thanh sắt
      sound.play('star');
      sparkle.emit(4, { x: race.railX(e.q, race.railStarD(e.q, e.j)), y: e.q.h + 1.25, z: -race.railStarD(e.q, e.j) - 0.6, spread: 0.7, speed: 2.8, up: 1, life: 0.4, size: 0.36, gravity: 1, colors: [0xffd23f, 0xffc21a] });
      $('pc' + e.p + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 250 });
      break;
    }
    case 'railend': // rời thanh sắt; lấy được hơn nửa số sao trên thanh thì thưởng thêm
      sound.play('clack');
      if (e.full) { sound.play('item'); shout(e.p, `+${race.K.rail.stars} sao! Trượt thanh giỏi quá!`, 1100); sparkle.emit(10, { x: wx, y: P.y + 0.9, z: -P.d - 1, spread: 1.4, speed: 4.5, up: 1.5, life: 0.55, size: 0.42, gravity: 2, colors: [0xffd23f, 0xffc21a, 0xffe98a] }); }
      break;
    case 'railmiss': { // đi ngang qua thanh sắt mà chưa nhảy lên: hai lần đầu thì nhắc
      const S = app.skiSeen;
      if (S.railMiss[e.p]++ < 2) shout(e.p, camMode() ? 'Thấy thanh sắt thì bật nhảy lên để lấy sao nhé!' : 'Thấy thanh sắt thì bấm ▲ nhảy lên để lấy sao nhé!', 1900);
      break;
    }
    case 'uphill': { // sắp lên dốc: hai lần đầu nhắc chạy cho khoẻ
      const S = app.skiSeen;
      if (S.up[e.p]++ < 2 && camMode()) shout(e.p, 'Lên dốc! Chạy tại chỗ thật khoẻ nào!', 1700);
      break;
    }
    case 'ramp': // ụ nhảy hất lên; bật nhảy đúng lúc thì bay cao hơn
      sound.play('ramp');
      shout(e.p, e.nice ? 'NHẢY ĐẸP! Bay thật xa!' : 'Bay lên nào!', 1200);
      puffs.emit(8, { x: wx, y: 0.9, z: -P.d + 0.6, spread: 1.2, speed: 2.4, up: 0.8, life: 0.55, size: 0.34, gravity: 3, drag: 1.5, colors: th.puff.colors, grow: 0.8 });
      break;
    case 'ring': // lấy chùm sao trên không sau ụ nhảy
      sound.play('item');
      shout(e.p, `+${SKI.ringStars} sao!`, 900);
      sparkle.emit(12, { x: wx, y: P.y + 0.9, z: -P.d - 1.5, spread: 1.8, speed: 5, up: 1.5, life: 0.6, size: 0.42, gravity: 2, colors: [0xffd23f, 0xffc21a, 0xffe98a] });
      $('pc' + e.p + '-stars').parentElement.animate([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 320 });
      break;
    case 'land':
      if (e.big) { sound.play(race.skate ? 'clack' : 'swish'); app.shake = Math.max(app.shake, duo ? 0.08 : 0.16); }
      else if (race.skate) sound.play('clack');
      puffs.emit(e.big ? 12 : 5, { x: wx, y: 0.15, z: -P.d, spread: e.big ? 1.2 : 0.6, speed: e.big ? 2.6 : 1.6, up: 0.5, life: 0.5, size: e.big ? 0.36 : 0.28, gravity: 2.5, drag: 2.5, colors: th.puff.colors, grow: 0.8 });
      break;
    case 'edge': // chạm tuyết dày sát mép đường: chậm lại
      sound.play('swish');
      shout(e.p, 'Tuyết dày, chậm rồi! Lượn vào giữa nhé', 1500);
      break;
    case 'steep': { // vào đoạn dốc đứng (Núi Tuyết) / sắp xuống dốc (Phố Ván Trượt): hai lần đầu nhắc ngồi thấp
      const S = app.skiSeen, name = race.skate ? 'Xuống dốc' : 'Dốc đứng';
      sound.play('pad');
      if (S.steep[e.p]++ < 2) shout(e.p, camMode() ? `${name}! Ngồi thấp để lao nhanh!` : `${name}! Giữ ▼ để lao nhanh!`, 1700);
      break;
    }
    case 'zclose': shout(e.p, pick(['Zombie đến gần! Chạy nhanh lên!', 'Ư… kẹooo! Chạy nhanh lên!']), 1500); sound.play('zgroan'); break;
    case 'caught': {
      sound.play('zgrab'); sound.play('ztrip');
      app.shake = duo ? 0.2 : 0.4;
      if (e.lost > 0) {
        shout(e.p, `Ối! Zombie lấy mất ${e.lost} sao!`, 1700);
        sparkle.emit(8 + e.lost * 4, { x: wx, y: 1.3, z: -P.d + 0.6, spread: 0.5, speed: 3.2, up: 2.4, life: 0.75, size: 0.75, gravity: 5, colors: [0xffd23f, 0xffe98a, 0xffffff] });
      } else shout(e.p, 'Zombie vồ hụt rồi! Chạy tiếp nào!', 1600);
      const T = app.zombies && app.zombies.tracks[e.p];
      if (T) zombieCatch(T);
      break;
    }
    case 'terrain': {
      // đồi thật (bản 2.5) nhiều gấp ~2,5 lần trước: mỗi bé chỉ được nhắc 2 lần đầu, sau đó chỉ nhắc ở đồi cao / dốc trượt dài
      const T = app.terra, big = e.hill === 'high' || e.hill === 'slide';
      if (e.kind === 'up') {
        const nth = T ? T.ups[e.p]++ : 0;
        if (nth < 2 || big) shout(e.p, big && nth >= 2 ? 'Đồi cao! Chạy hăng lên!' : 'Lên dốc! Chạy hăng lên!', 1500);
        sound.play('count');
      } else if (e.kind === 'down') {
        const nth = T ? T.downs[e.p]++ : 0;
        if (nth < 2 || big) shout(e.p, e.hill === 'slide' && nth >= 2 ? 'Dốc dài! Ngồi xuống trượt nào!' : 'Xuống dốc! Ngồi xuống để trượt!', 1500);
        sound.play('pad');
      } else if (T && T.curves++ < 2) shout(e.p, 'Khúc cua! Nghiêng lấy sao!', 1300);
      break;
    }
    case 'finish': {
      sound.play('finish');
      shout(e.p, race.chase ? 'AN TOÀN RỒI!' : race.rank(P) === 1 ? 'VỀ NHẤT!' : 'VỀ ĐÍCH!', 2500);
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
  // bé đang nghỉ trên mây (2 bé) thì đi ra khỏi khung hình cũng được, bạn vẫn chạy tiếp
  const here = players.every((P, i) => P.finished || P.resting || app.ctls[i].present);
  // 2 bé: một bé vừa ra khỏi khung hình trong lúc bạn còn chạy thì chờ thêm chút cho bé đó lên mây thay vì dừng cả cuộc đua
  const restSoon = duo && race.started && players.some((P, i) => !P.finished && !P.resting && !app.ctls[i].present && P.awayT > 0)
    && players.some((P, i) => !P.finished && !P.resting && app.ctls[i].present && P.stillT < 1);

  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'race' && race.started && !race.allPlayersFinished && useCam && !paused) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!here) { app.absentT += dt; if (app.absentT > (restSoon ? 2.4 : 1.6)) pauseRace('absent'); }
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
    if (waiting) { bigText(''); notice(duo ? hintDuo() : HINTS.noperson); }
    else {
      notice(race.ski && useCam && app.countT < 3 && app.countT > 0.2 ? 'Chạy tại chỗ để lấy đà!' : '');
      app.countT -= dt;
      const sec = Math.ceil(app.countT);
      if (sec !== app.lastSec) {
        app.lastSec = sec;
        if (sec > 0) { bigText(String(sec)); sound.play('count'); }
        else {
          bigText(race.ski ? 'TRƯỢT!' : 'CHẠY!');
          sound.play('go');
          race.start();
          if (race.kingR) { setTimeout(() => { sound.play('roar'); shout(0, 'Đua cùng Khủng Long Vua nào!', 1800); }, 600); }
          for (let i = 0; i < n; i++) { app.stepsAtStart[i] = app.ctls[i].steps; app.lastJump[i] = app.ctls[i].jumpSeq; app.lastBoost[i] = app.ctls[i].boostSeq; app.sync[i] = false; }
          setTimeout(() => bigText(''), 700);
        }
      }
    }
  }

  // chia nhỏ bước thời gian khi máy chậm để không "xuyên" qua vật cản
  const inputs = players.map((_, i) => gatherInput(i, dt));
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
    const lift = R.isPlayer ? updateItemFx(ch, R, dt, app.time) : 0; // cưỡi khủng long con: bé ngồi trên lưng
    ch.root.position.set(wx, R.y + lift, -R.d);
    const running = (race.started || (R.isPlayer && R.speed > 3.4)) && !R.resting;
    const safe = race.chase && R.finished && R.speed < 1.6;
    const riding = lift > 0.3;
    if (race.ski) { // hai màn trượt: tư thế trượt tuyết / trượt ván; về đích dừng hẳn thì reo mừng
      // push — Núi Tuyết: đang chống gậy (lấy đà, tăng tốc) · Phố Ván Trượt: đang đạp chân đẩy ván (bé: theo sức chạy tại chỗ; bạn thú: theo sức của bạn)
      const push = race.skate
        ? (R.tuck || R.rail || R.finished ? 0 : !race.started ? (R.isPlayer ? R.push : 0) : R.isPlayer ? R.runA : race.gradeAt(R.d) > 0.07 ? 0 : R.ai.pace)
        : R.boostT > 0 ? 1 : !race.started ? (R.isPlayer ? R.push : 0) : race.time < 1.3 ? 1 : 0;
      ch.animate(dt, { mode: R.finished && R.speed < 0.6 ? 'cheer' : R.resting ? 'idle' : race.skate ? 'skate' : 'ski', speed: R.speed, air: R.y > 0.05 && !R.rail, grind: !!R.rail, wob: R.stumbleT > 0 ? 0 : Math.max(0, R.wobT), tuck: R.tuck, push, stumble: R.stumbleT > 0 ? 1 : 0, fall: R.stumbleT, laneV: R.laneV, yaw: R.finished || R.resting ? 0 : -clamp(R.laneV * 0.06, -0.45, 0.45), y: R.y, slope: race.started ? race.terrainAt(R.d).slope : 0 });
      if (race.skate) { // Phố Ván Trượt: tia lửa nhỏ khi trượt trên thanh sắt; lượn gắt thì có chút bụi sau bánh ván
        if (R.d > backD - 2 && R.rail && Math.random() < dt * 34) sparkle.emit(1, { x: wx, y: R.y + 0.12, z: -R.d + 0.35, spread: 0.15, speed: 2.4, up: 1.2, life: 0.28, size: 0.24, gravity: 7, colors: [0xffffff, 0xffe066, 0xffb347] });
        else if (R.d > backD - 2 && !R.resting && R.y < 0.03 && R.speed > 6 && Math.abs(R.laneV) > 3.2 && Math.random() < dt * 7) puffs.emit(1, { x: wx - Math.sign(R.laneV) * 0.2, y: 0.08, z: -R.d + 0.45, spread: 0.2, speed: 0.6, up: 0.25, life: 0.35, size: 0.16, gravity: 0.5, drag: 2, colors: th.puff.colors, grow: 0.8 });
      } else if (R.d > backD - 2 && !R.resting && R.y < 0.03 && R.speed > 5) { // bụi tuyết sau ván: lượn gắt, ngồi thấp thì tung nhiều hơn
        const turn = Math.abs(R.laneV);
        if (Math.random() < dt * (3 + turn * 4 + (R.tuck ? 5 : 0))) puffs.emit(1, { x: wx - Math.sign(R.laneV) * 0.2, y: 0.1, z: -R.d + 0.45, spread: 0.3, speed: 0.7 + turn * 0.22, up: 0.4 + turn * 0.12, life: 0.45, size: 0.2 + turn * 0.02, gravity: 2.5, drag: 2, colors: th.puff.colors, grow: 0.8 });
      }
      if (!R.isPlayer) { // bạn thú tụt ra sau lưng bé (sát camera) thì thu nhỏ rồi ẩn đi, khỏi che mất đường
        ch.vis = damp(ch.vis == null ? 1 : ch.vis, R.d < backD - 0.8 && !R.finished && race.started ? 0 : 1, 14, dt);
        ch.root.scale.setScalar(Math.max(0.001, ch.vis));
        ch.root.visible = ch.vis > 0.03;
      }
      if (R.boostT > 0) sparkle.emit(2, { x: wx, y: 0.8, z: -R.d + 0.5, spread: 0.6, speed: 1, up: 0.5, life: 0.5, size: 0.5, gravity: 0, colors: CONFETTI });
      if (R.isPlayer) updateRestCloud(ch, !!R.resting, dt, app.time, R.track * 2.1);
      if (ch.tag) ch.tag.visible = R.d > backD - 1.5;
      return;
    }
    ch.animate(dt, { mode: safe ? 'cheer' : riding ? 'pose' : running ? 'run' : 'idle', pose: riding ? ridePose(app.time) : null, speed: R.speed, air: R.y > 0.05 && !R.resting && !riding, slide: R.slideT > 0 && !riding, stumble: R.stumbleT > 0 ? 1 : 0, laneV: R.laneV, y: R.y + lift, slope: race.terrainAt(R.d).slope });
    if (R.isPlayer && R.fx.shoe > 0 && R.d > backD - 1 && Math.random() < dt * 26) { // Giày Gió: vệt gió sau chân
      sparkle.emit(1, { x: wx + (Math.random() - 0.5) * 0.6, y: 0.2 + Math.random() * 0.5, z: -R.d + 0.5, spread: 0.1, speed: 0.5, up: 0.1, life: 0.35, size: 0.38, gravity: 0, drag: 1, colors: [0x9fe8ff, 0xffffff, 0x7fd8ff] });
    }
    if (R.isPlayer) updateRestCloud(ch, !!R.resting, dt, app.time, R.track * 2.1); // 2 bé: mây chở bé đang nghỉ
    if (ch.tag) ch.tag.visible = R.d > backD - 1.5;
    if (running && R.y < 0.02 && R.speed > 6 && R.d > backD - 1 && Math.random() < dt * 4) {
      puffs.emit(1, { x: wx, y: 0.12, z: -R.d + 0.3, speed: 0.5, up: 0.3, life: 0.4, size: 0.26, gravity: th.puff.gravity, drag: 2, colors: th.puff.colors, grow: 0.8 });
    }
    if (R.boostT > 0) sparkle.emit(2, { x: wx, y: 0.8, z: -R.d + 0.5, spread: 0.6, speed: 1, up: 0.5, life: 0.5, size: 0.5, gravity: 0, colors: CONFETTI });
    if (R.mudT > 0 && R.d > backD - 1 && Math.random() < dt * 14) puffs.emit(1, { x: wx, y: 0.1, z: -R.d + 0.2, spread: 0.3, speed: 1.4, up: 1.2, life: 0.4, size: 0.22, gravity: 7, drag: 1, colors: MUDC });
  });
  view.update(dt, race, app.time);
  updateZombies(dt);
  if (app.jmOn && race.time > 6) { app.jmOn = false; $('jmission').classList.remove('on'); document.body.classList.remove('jm-on'); }
  const K = race.kingR;
  if (K && race.started && !race.allPlayersFinished) {
    const L = players.reduce((a, P) => (P.d > a.d ? P : a), players[0]);
    const side = L.d > K.d + 1.5 ? 1 : L.d < K.d - 1.5 ? -1 : 0;
    app.kingT -= dt;
    if (side && side !== app.kingSide) { // chỉ nhắc ở đoạn cuối (trước đó Vua chạy kèm ngay trước bé)
      if (app.kingSide && app.kingT <= 0 && !L.finished && L.d >= race.length * KING.final - 10) { shout(L.track, side > 0 ? 'Vượt Khủng Long Vua rồi!' : 'Khủng Long Vua vượt lên! Chạy nhanh nào!', 1500); if (side < 0) sound.play('roar'); app.kingT = 4; }
      app.kingSide = side;
    }
  }

  // về đích: chờ cả hai bé (tối đa 15 giây) rồi sang bảng kết quả
  if (app.finishT > 0) {
    app.finishT += dt;
    if (race.allPlayersFinished) app.doneT += dt;
    if (Math.random() < dt * 3) confetti.emit(18, { x: (Math.random() - 0.5) * (8 + world.halfW), y: 6, z: -race.length, spread: 3, speed: 4, up: 2, life: 2.4, size: 0.3, gravity: 4, drag: 1.2, colors: CONFETTI });
    if ((app.doneT > 3.2 || app.finishT > 15) && app.screen === 'race') showResults();
  }

  // camera
  if (race.ski) skiCamera(dt, race, players, backD, duo);
  else if (duo) {
    // hai bé: camera lùi xa và cao hơn để thấy cả hai đường
    const dMax = Math.max(...players.map((P) => P.d));
    const gap = Math.min(30, dMax - backD);
    const camD = backD + gap * 0.4;
    const mx = (players[0].x + players[1].x) / 2;
    const pull = app.zcam ? app.zcam.pull : 0; // Trốn Zombie: zombie đến gần thì lùi camera để thấy chúng
    cam.position.x = damp(cam.position.x, mx * 0.25, 4, dt);
    cam.position.y = damp(cam.position.y, 3.9 + gap * 0.1 + pull * 1.5 + camLift(), 3, dt);
    cam.position.z = -camD + 8.0 + gap * 0.4 + pull * 3.6;
    if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
    CL.set(mx * 0.3, 1.2 - pull * 0.3, -camD - 6 - gap * 0.3 + pull * 4);
    cam.lookAt(CL);
    setFov(damp(cam.fov, 62, 4, dt));
    $('speed').classList.remove('on');
  } else {
    const P = race.player;
    const pull = app.zcam ? app.zcam.pull : 0;
    cam.position.x = damp(cam.position.x, P.x * 0.55, 5, dt);
    cam.position.y = damp(cam.position.y, Math.min(3.1 + P.y * 0.35 + pull * 1.0 + (P.fx.dino > 0 ? 0.45 : 0), pull > 0.05 ? 4.15 : 99) + camLift(), 4, dt); // không chạm cổng vòm
    cam.position.z = -P.d + 6.6 + pull * 4.4;
    if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
    CL.set(P.x * 0.75, 1.25 + P.y * 0.45 - pull * 0.3, -P.d - 7 + pull * 5);
    cam.lookAt(CL);
    const fast = P.boostT > 0 || (P.slideT > 0 && race.terrainAt(P.d).slope < -0.4) || P.fx.shoe > 0 || P.fx.dino > 0;
    setFov(damp(cam.fov, P.boostT > 0 ? 72 : fast ? 68 : 60, 4, dt));
    $('speed').classList.toggle('on', fast && app.screen === 'race');
  }
  if (app.zcam) chaseCam(dt);
  updateTerrainView(dt);
  if (app.screen === 'race') updateHUD();
}
// Núi Tuyết: camera sau lưng, cao hơn màn chạy để thấy cổng cờ phía dưới dốc; lượn theo bé. 2 bé: lùi xa để thấy cả hai đường trượt.
function skiCamera(dt, race, players, backD, duo) {
  if (duo) {
    const dMax = Math.max(...players.map((P) => P.d));
    const gap = Math.min(45, dMax - backD);
    const camD = backD + gap * 0.4;
    const mx = (players[0].x + players[1].x) / 2;
    cam.position.x = damp(cam.position.x, mx * 0.3, 4, dt);
    cam.position.y = damp(cam.position.y, 5.0 + gap * 0.11 + camLift(), 3, dt);
    cam.position.z = -camD + 10.2 + gap * 0.4;
    if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
    CL.set(mx * 0.35, 1.0, -camD - 8 - gap * 0.3);
    cam.lookAt(CL);
    setFov(damp(cam.fov, 64, 4, dt));
    $('speed').classList.remove('on');
    return;
  }
  const P = race.player;
  cam.position.x = damp(cam.position.x, P.x * 0.72, 4.5, dt);
  cam.position.y = damp(cam.position.y, 3.5 + P.y * 0.2 + camLift(), 4, dt); // (bé bay lên thì camera chỉ nhích theo một chút: nhìn rõ là đang bay)
  cam.position.z = -P.d + 7.2;
  if (app.shake > 0.01) { cam.position.x += (Math.random() - 0.5) * app.shake; cam.position.y += (Math.random() - 0.5) * app.shake; app.shake = damp(app.shake, 0, 6, dt); }
  CL.set(P.x * 0.86, 1.15 + P.y * 0.25, -P.d - 9);
  cam.lookAt(CL);
  const boost = P.boostT > 0, fast = boost || (P.tuck && P.speed > 12) || (race.started && (race.skate ? P.speed > 12.5 : race.gradeAt(P.d) > 0.2));
  setFov(damp(cam.fov, boost ? 74 : fast ? 68 : 62, 3, dt));
  $('speed').classList.toggle('on', (boost || (P.tuck && P.speed > 13)) && app.screen === 'race' && !P.finished);
}
const CL = new THREE.Vector3(); // điểm camera nhìn vào trong cuộc đua
const MUDC = [0x8a5a35, 0xa8744a, 0x6f4a2c]; // bọt bùn

// ---------------- Trốn Zombie: đàn zombie kẹo dẻo đuổi phía sau ----------------
const ZSLOT = [[-0.75, 0], [0.95, 0.9], [-1.75, 2.0], [1.7, 2.9]]; // đội hình chữ V: lệch ngang, lùi sau (chừa khe giữa để vẫn thấy bé)
function disposeZombies() {
  const Z = app.zombies;
  if (!Z) return;
  for (const T of Z.tracks) for (const q of T.list) { if (q.z.root.parent) q.z.root.parent.remove(q.z.root); q.z.dispose(); }
  app.zombies = null;
}
function setupZombies(n) {
  disposeZombies();
  if (!n) return;
  const per = n === 2 ? (quality === 'high' ? 3 : 2) : (quality === 'high' ? 4 : 3);
  const tracks = [];
  for (let t = 0; t < n; t++) {
    const list = [];
    for (let k = 0; k < per; k++) {
      const z = new Zombie(ZOMBIE_LOOKS[(t * 2 + k) % ZOMBIE_LOOKS.length], 1 + t * 5 + k * 3);
      z.yaw = Math.PI; // đuổi theo bé về phía trước (-z)
      z.root.scale.setScalar(k === 0 ? 0.92 : 0.82 + 0.05 * (k % 2)); // cao gần bằng các bạn thú, không to dữ
      z.root.position.set(world.trackX[t] + ZSLOT[k][0], 0, CHASE.start + ZSLOT[k][1]);
      stage.add(z.root);
      list.push({ z, pend: null, pendT: 0, wob: k * 1.9 + t });
    }
    tracks.push({ list, d: -CHASE.start, v: 0, x: 0, freeze: 0, lunge: 0 });
  }
  app.zombies = { tracks, n: n * per };
}
// bị đuổi kịp: con đầu đàn vồ tới, rồi cả đàn vấp ngã dây chuyền, nằm chóng mặt một lúc
function zombieCatch(T) {
  T.list[0].z.setMode('lunge');
  T.lunge = 0.24;
  T.freeze = 0.24 + 1.65 + (T.list.length - 1) * 0.14;
}
function updateZombies(dt) {
  const Z = app.zombies, race = app.race;
  if (!Z || !race || !race.chase) return;
  const L = race.length, allDone = race.allPlayersFinished;
  const back = world.lookBack;
  let near = 99, hold = false;
  Z.tracks.forEach((T, i) => {
    const P = race.players[i], C = race.chase[i];
    // cả đàn bám theo khoảng cách trong luật đuổi, không bao giờ đi lùi; về đích thì đi tới đứng ngoài cổng
    let v;
    if (P.finished) v = clamp((L - 2.3 - T.d) * 3, 0, 7.5);
    else if (!race.started) v = clamp((P.d - Math.min(C.gap, 6) - T.d) * 4, 0, 6);
    else v = clamp(C.speed + (P.d - C.gap - T.d) * 4, 0, C.speed + 5);
    if (T.lunge > 0) {
      T.lunge -= dt;
      if (T.lunge <= 0) T.list.forEach((q, k) => { q.pend = 'trip'; q.pendT = k * 0.14; });
    }
    if (T.freeze > 0) { T.freeze -= dt; T.v = 0; if (T.freeze > 0.6 && !P.finished) hold = true; } else T.v = damp(T.v, v, 8, dt);
    T.d += T.v * dt;
    if (P.finished) T.d = Math.min(T.d, L - 2.3);
    T.x = damp(T.x, P.x, 2, dt);
    if (!P.finished) near = Math.min(near, P.d - T.d);
    const atGate = P.finished && T.d > L - 2.8;
    T.list.forEach((q, k) => {
      const z = q.z;
      if (q.pend) { q.pendT -= dt; if (q.pendT <= 0) { z.setMode(q.pend); q.pend = null; } }
      if (z.mode !== 'trip' && z.mode !== 'lunge' && !q.pend) z.setMode(!race.started ? 'idle' : atGate ? (allDone ? 'dance' : 'idle') : 'chase');
      let x, d;
      if (atGate) { // đứng dàn hàng ngang ngoài cổng
        const j = i * T.list.length + k;
        x = (j - (Z.n - 1) / 2) * 1.45 - world.trackX[P.track]; d = T.d - (j % 2) * 0.75;
      } else {
        x = clamp(T.x + ZSLOT[k][0] + Math.sin(app.time * 1.3 + q.wob) * 0.25, -TRACK_W / 2 + 0.6, TRACK_W / 2 - 0.6);
        d = T.d - ZSLOT[k][1] + (z.mode === 'lunge' ? 0.9 : 0); // con đầu đàn vồ tới sát lưng bé
      }
      const wx = world.trackX[P.track] + x;
      z.root.position.x = atGate ? damp(z.root.position.x, wx, 3, dt) : wx;
      z.root.position.z = -d;
      z.update(dt, { speed: T.v, after: P.finished ? 'idle' : 'chase' });
      // chỉ hiện khi đầu zombie đã vào khung hình (không lộ nửa cái đầu khổng lồ ở mép dưới)
      ZV.set(z.root.position.x, 1.6 + race.heightAt(-z.root.position.z) - bend.uHillRef.value, z.root.position.z).project(cam); // (tính cả độ cao của đồi)
      z.root.visible = back || (ZV.z < 1 && ZV.y > -0.92);
    });
  });
  // zombie đến sát thì lùi camera lại một chút để bé nhìn thấy chúng phía sau
  const zc = app.zcam;
  if (zc) {
    const want = hold ? 1 : race.started && near < 99 ? clamp((9 - near) / 3.5, 0, 1) : 0; // vừa bị đuổi kịp: giữ camera lùi xa để thấy zombie ngã
    zc.pull = damp(zc.pull, want, want > zc.pull ? 4 : 1.8, dt);
  }
  setZVig(app.screen === 'race' && race.started ? clamp((7 - near) / 5, 0, 1) * 0.9 : 0);
}
const ZV = new THREE.Vector3();
let zvig = -1;
function setZVig(o) {
  o = Math.round(o * 20) / 20;
  if (o !== zvig) { zvig = o; $('zvig').style.opacity = o; }
}
// camera màn Trốn Zombie: trước khi chạy đứng trước mặt bé nhìn về phía đàn zombie, lúc chạy thì lượn vòng ra sau lưng;
// về đích thì lượn vòng vào trong sân nhà an toàn, nhìn ra cổng thấy zombie nhảy múa bên ngoài
const CA = { p: new THREE.Vector3(), t: new THREE.Vector3() }, CB = { p: new THREE.Vector3(), t: new THREE.Vector3() }, CO = { p: new THREE.Vector3(), t: new THREE.Vector3() }, CPIV = new THREE.Vector3();
const ease = (k) => k * k * (3 - 2 * k);
function orbitLerp(A, B, piv, k, out) {
  const ax = A.p.x - piv.x, az = A.p.z - piv.z, bx = B.p.x - piv.x, bz = B.p.z - piv.z;
  const aa = Math.atan2(ax, az);
  let d = Math.atan2(bx, bz) - aa;
  if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
  const s = Math.sin(Math.PI * k), rl = Math.hypot(ax, az) * (1 - k) + Math.hypot(bx, bz) * k, rm = world.halfW + 1.3;
  const a = aa + d * k, r = rl > rm ? rl - (rl - rm) * s : rl;
  out.p.set(piv.x + Math.sin(a) * r, A.p.y + (B.p.y - A.p.y) * k + s * 1.5, piv.z + Math.cos(a) * r);
  out.t.lerpVectors(A.t, B.t, k);
  return out;
}
function yardCam(o) {
  const L = app.race.length, fx = innerWidth / innerHeight > 1.34 ? -4.8 : -0.4;
  o.p.set(fx, 2.2, -L - 10.8);
  o.t.set(fx, 1.15, -L);
  return o;
}
function chaseCam(dt) {
  const zc = app.zcam, race = app.race, ps = race.players;
  if (race.started) zc.k = Math.min(1, zc.k + dt / 1.3);
  if (race.allPlayersFinished) zc.yard = Math.min(1, zc.yard + dt / 1.7);
  if (zc.k >= 1 && zc.yard <= 0) return;
  CA.p.copy(cam.position); CA.t.copy(CL);
  const back = Math.min(...ps.map((P) => P.d));
  const mx = ps.reduce((a, P) => a + world.trackX[P.track] + P.x, 0) / ps.length;
  if (zc.k < 1) {
    if (ps.length === 2) { CB.p.set(mx + 6.2, 3.2, -back - 7.4); CB.t.set(mx - 1.6, 1.2, -back + 5.2); }
    else { const P = ps[0]; CB.p.set(P.x + 4.2, 2.1, -P.d - 4.2); CB.t.set(P.x - 1.2, 1.25, -P.d + 4.0); }
    CPIV.set(mx, 0, -back);
    orbitLerp(CB, CA, CPIV, ease(zc.k), CO);
    CA.p.copy(CO.p); CA.t.copy(CO.t);
  }
  if (zc.yard > 0) {
    CPIV.set(0, 0, -race.length - 4);
    orbitLerp(CA, yardCam(CB), CPIV, ease(zc.yard), CO);
    CA.p.copy(CO.p); CA.t.copy(CO.t);
  }
  cam.position.copy(CA.p);
  cam.lookAt(CA.t);
}

// Khúc cua / đồi dốc: khúc cua thì uốn cảnh sang ngang (shader uốn có sẵn trong mọi vật liệu) và xoay phông nền;
// đồi (bản 2.5) thì cả cảnh được nâng / hạ theo độ cao thật của đường đua (shader đọc danh sách đồi của cuộc đua),
// chỗ các bé đang chạy luôn ở độ cao 0 trước camera; camera nghiêng theo sườn dốc.
const BEND_Y = 0.0011; // độ cong mặt đất mặc định (đường cong xuống ở xa)
const HILL_PITCH = 0.35; // camera ngẩng / cúi bằng bao nhiêu phần góc dốc
const SKI_PITCH = 0.9; // Núi Tuyết: camera cúi gần hết góc dốc, nên chân trời dâng cao — nhìn là thấy đang đổ dốc
// Camera đi theo mặt đất: đang xuống dốc thì mặt đường phía sau các bé (chỗ camera bay) cao hơn chỗ các bé chạy — nâng camera
// lên đúng chừng đó để không chạm đất, không vướng vật cản vừa chạy qua; đang lên dốc thì hạ xuống một nửa (nhìn ngược lên đồi).
function camLift() { return app.terra ? app.terra.lift : 0; }
function updateTerrainView(dt) {
  const race = app.race, A = app.terra;
  if (!race || !A) return;
  const ps = race.players;
  const dRef = ps.reduce((a, P) => a + P.d, 0) / ps.length;
  const ahead = race.terrainAt(dRef + 26), here = race.terrainAt(dRef);
  A.bx = damp(A.bx, ahead.curve * 0.0024, 2, dt);
  bend.uBendX.value = A.bx;
  bend.uBendY.value = race.ski ? BEND_Y * 0.55 : BEND_Y; // hai màn trượt: mặt đất cong ít hơn để thấy được cổng ở xa
  bend.uHillRef.value = here.h;
  const rise = race.heightAt(-cam.position.z) - here.h; // mặt đường ngay dưới camera cao hơn chỗ các bé bao nhiêu
  A.lift = rise > 0 ? rise : rise * 0.5;
  A.roll = damp(A.roll, -here.curve * 0.035, 2.4, dt);
  const g = (race.heightAt(dRef + 9) - race.heightAt(dRef - 5)) / 14; // độ dốc trung bình quanh chỗ các bé (từ 5 m sau tới 9 m trước)
  A.pitch = damp(A.pitch, Math.atan(g) * (race.ski && !race.skate ? SKI_PITCH : HILL_PITCH), 2.4, dt); // (Phố Ván Trượt có lên có xuống như các màn chạy)
  cam.rotateX(A.pitch);
  cam.rotateZ(A.roll);
  const sp = ps.reduce((a, P) => a + P.speed, 0) / ps.length;
  if (!app.pauseReason) world.heading += here.curve * sp * dt * 0.011;
}
function resetTerrainView() {
  bend.uBendX.value = 0;
  bend.uBendY.value = BEND_Y;
  setHills(null); // các màn khác (nhảy, câu cá, golf, màn hình chính): mặt đất phẳng
  world.heading = 0;
}

// ---------------- Bảng điểm khi đua ----------------
const hud = [{}, {}];
function setupHUD() {
  const race = app.race;
  race.players.forEach((P, i) => {
    $('pc' + i + '-av').innerHTML = avatarSVG(P.def);
    $('pc' + i + '-of').textContent = '/' + race.racers.length;
    hud[i] = { rank: 0, stars: -1, meter: -1, full: null, prompt: null, gap: -2, items: '', rings: [] };
    $('pc' + i + '-items').innerHTML = '';
  });
  $('prog-who').innerHTML = race.racers.map((R) => `<div class="who${R.isPlayer ? ' me p' + R.track : ''}">${avatarSVG(R.def)}</div>`).join('')
    + (race.chase ? race.players.map((P, i) => `<div class="who zom" id="zwho${i}">${zombieSVG(ZOMBIE_LOOKS[(i * 2) % ZOMBIE_LOOKS.length])}</div>`).join('') : '');
  race.players.forEach((P, i) => { $('pc' + i + '-zf').innerHTML = race.chase ? zombieSVG(ZOMBIE_LOOKS[(i * 2) % ZOMBIE_LOOKS.length]) : ''; });
  setZVig(0);
  for (const i of [0, 1]) { $('prompt' + i).classList.remove('on'); $('shout' + i).classList.remove('on'); }
  notice('');
  // chặng hành trình: nhắc nhiệm vụ lúc bắt đầu (ẩn sau vài giây chạy). Núi Tuyết: nhắc cách trượt.
  const st = app.stage != null ? STAGES[app.stage] : null;
  const jm = $('jmission');
  if (st) jm.innerHTML = `<b>Chặng ${app.stage + 1} · ${esc(st.name)}</b>` + [st.goal, st.bonus].map((g) => `<span><i class="ic">${ICONS.star}</i>${esc(goalText(g))}</span>`).join('');
  else if (race.ski) {
    const tips = camMode()
      ? [['flag', 'Nghiêng người để lượn qua giữa hai lá cờ'], ['crouch', 'Ngồi thấp để lao nhanh'], ['jump', 'Bật nhảy qua ụ tuyết, khúc gỗ']]
      : [['flag', 'Giữ ◀ ▶ để lượn qua giữa hai lá cờ'], ['crouch', 'Giữ ▼ để lao nhanh'], ['jump', 'Bấm ▲ để nhảy qua ụ tuyết, khúc gỗ']];
    const tipsSk8 = camMode()
      ? [['flag', 'Nghiêng người để lượn qua giữa hai cọc tiêu'], ['jump', 'Bật nhảy qua thùng gỗ, nhảy lên thanh sắt'], ['crouch', 'Ngồi thấp để chui thanh chắn, lao dốc']]
      : [['flag', 'Giữ ◀ ▶ để lượn qua giữa hai cọc tiêu'], ['jump', 'Bấm ▲ nhảy qua thùng gỗ, nhảy lên thanh sắt'], ['crouch', 'Giữ ▼ chui thanh chắn, lao dốc']];
    jm.innerHTML = race.skate
      ? `<b>Phố Ván Trượt · ${camMode() ? 'chạy tại chỗ để đạp ván đi' : 'ván tự chạy đều'}</b>` + tipsSk8.map(([ic, t]) => `<span><i class="ic">${ICONS[ic]}</i>${esc(t)}</span>`).join('')
      : '<b>Núi Tuyết · tự trượt, không cần chạy</b>' + tips.map(([ic, t]) => `<span><i class="ic">${ICONS[ic]}</i>${esc(t)}</span>`).join('');
  }
  jm.classList.toggle('on', !!st || !!race.ski);
  app.jmOn = !!st || !!race.ski;
  document.body.classList.toggle('jm-on', app.jmOn); // (bảng đang hiện thì chữ nổi hiện bên dưới bảng — xem CSS)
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
    // vật phẩm đang dùng: biểu tượng có vòng đếm ngược
    const act = ITEM_KINDS.filter((k) => P.fx[k] > 0);
    const key = act.join(',');
    if (key !== h.items) {
      h.items = key;
      const box = $('pc' + i + '-items');
      box.innerHTML = act.map((k) => `<div class="itb" data-k="${k}" style="--c:${ITEM_INFO[k].color}"><svg class="ring" viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="17"/><circle class="fg" cx="20" cy="20" r="17"/></svg><span class="iti">${ICONS['it_' + k]}</span></div>`).join('');
      h.rings = [...box.querySelectorAll('.fg')];
    }
    act.forEach((k, j) => { const el = h.rings[j]; if (el) el.style.strokeDashoffset = (106.8 * (1 - clamp(P.fx[k] / ITEMS[k].t, 0, 1))).toFixed(1); });
    const kind = P.resting && !P.finished ? 'rest' : app.countT <= 0 && full && race.started && !P.finished && P.boostT <= 0 ? 'boost' : null;
    if (kind !== h.prompt) {
      h.prompt = kind;
      $('prompt' + i).classList.toggle('on', !!kind);
      $('prompt' + i).classList.toggle('rest', kind === 'rest');
      if (kind) {
        const ic = $('prompt' + i).firstElementChild;
        if (ic) ic.innerHTML = ICONS[kind === 'rest' ? 'run' : 'hands'];
        $('prompt' + i + '-t').textContent = kind === 'rest' ? (race.skate && !P.restAway ? 'Chạy tại chỗ để trượt tiếp!' : race.ski ? 'Đứng vào khung hình để trượt tiếp!' : 'Chạy tại chỗ để vào lại!')
          : app.mode === 'keys'
            ? (duo ? (i === 0 ? 'Bấm E để TĂNG TỐC!' : 'Bấm Enter để TĂNG TỐC!') : 'Bấm OK để TĂNG TỐC!')
            : (duo ? 'Giơ 2 tay để TĂNG TỐC!' : 'Giơ 2 tay lên để TĂNG TỐC!');
      }
    }
  });
  const whos = $('prog-who').children;
  race.racers.forEach((R, i) => { if (whos[i]) whos[i].style.left = (clamp(R.d / race.length, 0, 1) * 92).toFixed(2) + '%'; });
  if (race.chase) {
    race.players.forEach((P, i) => {
      const C = race.chase[i], h = hud[i];
      const g = P.finished ? -1 : Math.max(0, Math.round(C.gap));
      if (g !== h.gap) {
        h.gap = g;
        const box = $('pc' + i + '-zom');
        box.classList.toggle('safe', g < 0);
        box.classList.toggle('near', g >= 0 && C.gap < CHASE.close);
        $('pc' + i + '-zd').textContent = g < 0 ? 'An toàn!' : g;
      }
      const zw = $('zwho' + i);
      if (zw) zw.style.left = (clamp((P.d - C.gap) / race.length, 0, 1) * 92).toFixed(2) + '%';
    });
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
const tile = (icon, value, label) => `<div><span class="ic">${ICONS[icon]}</span><b>${esc(value)}</b><small>${esc(label)}</small></div>`;
function showResults() {
  resetTerrainView();
  const race = app.race;
  const res = race.results();
  const duo = race.players.length === 2;
  const mine = race.players.map((P) => res.find((x) => x.R === P));
  const steps = (i) => (camMode() ? String(Math.max(0, app.ctls[i].steps - app.stepsAtStart[i])) : '—');
  $('res-list').hidden = !!race.chase;
  $('res-music').hidden = true;
  if (race.chase) { showChaseResults(mine); return; }
  let focusSel = '[data-act=again]';
  const ski = !!race.ski, go_ = ski ? 'trượt' : 'chạy';
  if (duo) {
    const w = mine[0].t <= mine[1].t ? 0 : 1;
    const best = mine[w];
    $('res-medal').textContent = best.place;
    $('res-medal').style.background = (PLACE_TXT[best.place] || PLACE_TXT[4])[2];
    $('res-title').textContent = PNAME[w] + (best.place === 1 ? ' về nhất!' : ' về trước!');
    const rested = race.players.map((P) => Math.round(P.restSum || 0));
    $('res-sub').textContent = rested.some((r) => r >= 3)
      ? rested.map((r, i) => (r >= 3 ? `${PNAME[i]} nghỉ trên mây ${r} giây` : '')).filter(Boolean).join(' · ') + ` — lần sau cùng ${go_} hết nhé!`
      : ski ? `Bé trái qua ${race.players[0].gates}/${race.gateTotal} cổng · bé phải qua ${race.players[1].gates}/${race.gateTotal} cổng` : 'Cả hai bé đều chạy rất giỏi!';
    $('res-stats').innerHTML = tile('star', race.players[0].starCount, 'sao của bé trái') + tile('star', race.players[1].starCount, 'sao của bé phải') + tile('clock', fmtTime(best.t), 'thời gian');
  } else {
    const me = mine[0];
    const [title, sub, color] = PLACE_TXT[me.place] || PLACE_TXT[4];
    $('res-medal').textContent = me.place;
    $('res-medal').style.background = color;
    $('res-title').textContent = title;
    $('res-sub').textContent = ski && me.place >= 4 ? 'Bé đã trượt hết đường. Chơi lại nhé!' : sub;
    $('res-stats').innerHTML = tile('star', race.players[0].starCount, 'ngôi sao')
      + (ski ? tile('flag', race.players[0].gates + '/' + race.gateTotal, race.skate ? 'cổng cọc tiêu' : 'cổng cờ') : tile('run', steps(0), 'bước chạy')) + tile('clock', fmtTime(me.t), 'thời gian');
  }
  if (app.stage != null) focusSel = stageResults(res, mine);
  $('res-list').innerHTML = res.map((x) => {
    const who = x.R.isPlayer ? x.R.def.name + (duo ? ' (' + PNAME[x.R.track].toLowerCase() + ')' : ' (bé)') : x.R.def.name;
    const rest = x.R.isPlayer && duo && x.R.restSum >= 3 ? ` · nghỉ ${Math.round(x.R.restSum)} giây` : '';
    return `<li class="${x.R.isPlayer ? 'me p' + x.R.track : ''}"><span class="pl">${x.place}</span><span class="av">${avatarSVG(x.R.def)}</span>${esc(who)}<small>${fmtTime(x.t)}${rest}</small></li>`;
  }).join('');
  // bục nhận giải
  const z = view.podium.position.z;
  res.forEach((x) => {
    const ch = app.racers[race.racers.indexOf(x.R)];
    ch.setFacing('camera');
    ch.setTag(null);
    ch.vis = 1; ch.root.scale.setScalar(1); ch.root.visible = true;
    hideRestCloud(ch);
    hideItemFx(ch);
    ch.root.position.set(view.podiumX[x.place - 1], view.podiumHeights[x.place - 1], z + (x.place === 4 ? 0.6 : 0));
    ch.podiumMode = x.place === 1 ? 'cheer' : 'clap';
  });
  app.scene = 'podium';
  app.podZ = z;
  $('speed').classList.remove('on');
  for (const i of [0, 1]) $('prompt' + i).classList.remove('on');
  notice('');
  setFov(60);
  go('results', { focus: focusSel });
}

// Trốn Zombie: không xếp hạng; các bé reo hò trong sân, zombie nhảy múa ngoài cổng
function showChaseResults(mine) {
  const race = app.race, duo = race.players.length === 2;
  const caught = race.chase.reduce((a, c) => a + c.caught, 0);
  const t = Math.max(...mine.map((x) => x.t));
  $('res-medal').innerHTML = ICONS.home;
  $('res-medal').style.background = '#5fd068';
  $('res-title').textContent = duo ? 'Cả hai bé đã thoát!' : 'Thoát khỏi zombie!';
  const rested = duo ? race.players.map((P, i) => (P.restSum >= 3 ? `${PNAME[i]} nghỉ trên mây ${Math.round(P.restSum)} giây` : '')).filter(Boolean) : [];
  $('res-sub').textContent = (caught
    ? `Zombie đuổi kịp ${caught} lần nhưng ${duo ? 'hai bé' : 'bé'} vẫn về nhà an toàn!`
    : (duo ? 'Zombie không đuổi kịp lần nào. Hai bé giỏi quá!' : 'Zombie không đuổi kịp bé lần nào. Giỏi quá!')) + (rested.length ? ' (' + rested.join(' · ') + ')' : '');
  $('res-stats').innerHTML = duo
    ? tile('star', race.players[0].starCount, 'sao của bé trái') + tile('star', race.players[1].starCount, 'sao của bé phải') + tile('clock', fmtTime(t), 'thời gian')
    : tile('star', race.players[0].starCount, 'ngôi sao') + tile('zombie', caught, 'lần bị đuổi kịp') + tile('clock', fmtTime(t), 'thời gian');
  const L = race.length;
  race.players.forEach((P, i) => {
    const ch = app.racers[race.racers.indexOf(P)];
    ch.setFacing('away'); // quay mặt về phía camera đặt trong sân
    ch.setTag(null);
    hideRestCloud(ch);
    hideItemFx(ch);
    ch.root.position.set(duo ? (i ? 1.5 : -1.5) : 0, 0, -L - 4.4);
    ch.podiumMode = 'cheer';
  });
  const Z = app.zombies;
  if (Z) {
    let j = 0;
    for (const T of Z.tracks) {
      T.d = L - 2.3;
      for (const q of T.list) {
        q.z.root.position.set((j - (Z.n - 1) / 2) * 1.45, 0, -L + 2.3 + (j % 2) * 0.75);
        q.z.root.visible = true; q.pend = null;
        q.z.setMode('dance');
        j++;
      }
    }
  }
  app.scene = 'podium';
  app.yard = true;
  $('speed').classList.remove('on');
  for (const i of [0, 1]) $('prompt' + i).classList.remove('on');
  notice('');
  setZVig(0);
  setFov(60);
  go('results', { focus: '[data-act=again]' });
}
function updateYard(dt) {
  yardCam(CB);
  cam.position.copy(CB.p);
  cam.lookAt(CB.t);
  for (const ch of app.racers) ch.animate(dt, { mode: 'cheer' });
  if (app.zombies) for (const T of app.zombies.tracks) for (const q of T.list) q.z.update(dt, { speed: 0, after: 'dance' });
  const L = app.race.length;
  if (Math.random() < dt * 2.5) confetti.emit(14, { x: (Math.random() - 0.5) * 6, y: 6, z: -L - 4.4, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}

function updatePodium(dt) {
  if (app.yard) { updateYard(dt); return; }
  const z = app.podZ;
  const wide = innerWidth / innerHeight > 1.34;
  const fx = wide ? 5.2 : 0.9;
  cam.position.set(fx, 2.8, z + 9.2);
  cam.lookAt(fx, 1.3, z);
  for (const ch of app.racers) ch.animate(dt, { mode: ch.podiumMode || 'clap' });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: (Math.random() - 0.5) * 6, y: 6.5, z, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}


// ================= Nhạc của bé cho Sân Khấu Nhảy =================
// Bài nhạc lưu ngay trên máy (IndexedDB), không gửi đi đâu. Game tự bắt nhịp, người lớn nghe thử và chỉnh nếu lệch.
const GAME_SONG = 'game';
const beatOpen = () => !$('m-beat').hidden;
function musicStatus(text, busy = false) {
  const el = $('music-tip');
  el.textContent = text || (isTV
    ? 'Gửi bài nhạc từ điện thoại: bấm “Gửi bài nhạc” trên trang điện thoại. Bài nhạc chỉ lưu trên TV này, không gửi đi đâu.'
    : 'Thêm file nhạc MP3, M4A hoặc WAV có sẵn trên máy (hoặc kéo thả vào đây). Bài nhạc chỉ lưu trên máy này, không gửi đi đâu.');
  el.classList.toggle('busy', !!busy);
}
const LEVEL_TIP = {
  easy: '6 động tác cơ bản, mỗi động tác 4 phách — hợp với bé nhỏ',
  normal: 'Thêm 9 động tác tay chân, mỗi động tác chỉ 2 phách, có báo trước động tác kế tiếp',
  hard: 'Có động tác GHÉP (làm hai động tác cùng lúc) và đoạn “nhớ bài” — cho bé lớn và người lớn',
};
function levelTip() { $('mlevel-tip').textContent = LEVEL_TIP[settings.danceLevel] || ''; }
async function gotoMusic(focusId) {
  const from = app.screen;
  await renderSongs();
  if (app.screen !== from) return; // trong lúc mở danh sách bài, người chơi đã sang màn hình khác
  if (!LEVELS[settings.danceLevel]) settings.danceLevel = 'easy';
  syncSettingsUI();
  levelTip();
  go('music', { focus: '#music-go' });
  musicStatus(app.songBusy ? $('music-tip').textContent : '', app.songBusy);
  const on = document.querySelector('#song-list .song.on');
  if (on) on.scrollIntoView({ block: 'nearest' }); // bài đang chọn nằm dưới cùng danh sách: cuộn tới
  if (focusId) focusSong(focusId);
}
function focusSong(id) {
  const el = document.querySelector(`.song-pick[data-id="${id}"]`);
  if (el) { ui.setFocus(el, false); el.scrollIntoView({ block: 'nearest' }); }
}
async function renderSongs() {
  try { app.songs = await listSongs(); } catch (e) { app.songs = []; }
  if (settings.danceSong !== GAME_SONG && !app.songs.some((s) => s.id === settings.danceSong)) { settings.danceSong = GAME_SONG; saveSettings(); }
  const row = (id, name, sub, user) => `<div class="song${settings.danceSong === id ? ' on' : ''}" data-id="${id}">`
    + `<button class="song-pick" data-act="song-pick" data-id="${id}"><span class="ic">${ICONS.music}</span><span class="song-t"><b>${esc(name)}</b><small>${esc(sub)}</small></span><span class="song-ok">${ICONS.check}</span></button>`
    + (user ? `<button class="song-x" data-act="song-check" data-id="${id}" aria-label="Nghe thử nhịp">${ICONS.play}</button><button class="song-x del" data-act="song-del" data-id="${id}" aria-label="Xoá bài">${ICONS.trash}</button>` : '')
    + '</div>';
  $('song-list').innerHTML = row(GAME_SONG, 'Nhạc của game', 'Vui nhộn, 112 nhịp/phút', false)
    + app.songs.map((s) => row(s.id, s.name, `${Math.round(60 / s.period)} nhịp/phút · ${fmtTime(s.full || s.dur)}${s.adj ? ' · đã chỉnh nhịp' : ''}`, true)).join('');
}
function pickSong(id) {
  settings.danceSong = id;
  saveSettings();
  for (const el of document.querySelectorAll('#song-list .song')) el.classList.toggle('on', el.dataset.id === id);
}
// bài đang chọn đã mở sẵn trong bộ nhớ chưa
function currentSong() {
  const b = app.songBuf;
  return settings.danceSong !== GAME_SONG && b && b.id === settings.danceSong && b.buffer ? b : null;
}
function toAudioBuffer(dec) {
  sound.unlock();
  const c = sound.ctx;
  if (!c) return null;
  const b = c.createBuffer(1, dec.data.length, dec.sr);
  b.getChannelData(0).set(dec.data);
  return b;
}
async function loadSong(id) {
  if (app.songBuf && app.songBuf.id === id && app.songBuf.buffer) return app.songBuf;
  const meta = await getSong(id);
  const bytes = meta && await getSongBytes(id);
  if (!meta || !bytes) throw new Error('missing');
  const dec = await decodeSong(bytes);
  app.songBuf = { id, meta, buffer: toAudioBuffer(dec), dur: dec.dur };
  return app.songBuf;
}
// mở bài đang chọn; không mở được thì quay về nhạc của game
async function ensureSong() {
  if (settings.danceSong === GAME_SONG || currentSong()) return true;
  app.songBusy = true;
  try {
    const sb = await loadSong(settings.danceSong);
    if (!sb.buffer) throw new Error('noaudio'); // máy không phát được âm thanh: dùng nhạc của game
    return true;
  } catch (e) {
    ui.toast('Không mở được bài nhạc đã chọn, game dùng nhạc của game nhé.', 5000);
    settings.danceSong = GAME_SONG; saveSettings();
    return false;
  } finally { app.songBusy = false; musicStatus(''); }
}
async function musicGo() {
  if (app.songBusy) return;
  if (settings.danceSong !== GAME_SONG && !currentSong()) {
    musicStatus('Đang mở bài nhạc…', true);
    await ensureSong();
    if (app.screen !== 'music') return;
  }
  gotoChars(0);
}
// thêm bài: kiểm tra file → giải mã → bắt nhịp → nghe thử
async function addSongFile(file) {
  if (!file || app.songBusy) return;
  const audio = (file.type || '').startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|flac|mp4)$/i.test(file.name || '');
  if (!audio) { ui.toast('File này không phải nhạc. Hãy chọn file MP3, M4A hoặc WAV.', 5000); return; }
  if (file.size > MAX_BYTES) { ui.toast('Bài nhạc lớn quá (tối đa 30 MB). Hãy chọn file MP3 nhỏ hơn.', 5000); return; }
  let bytes;
  try { bytes = await file.arrayBuffer(); } catch (e) { ui.toast('Không đọc được file nhạc này.', 4000); return; }
  await addSongBytes(bytes, songName(file.name));
}
async function addSongBytes(bytes, name, fromPhone = false) {
  if (app.songBusy) return false;
  try { app.songs = await listSongs(); } catch (e) { /* bỏ qua */ }
  if (app.songs.length >= MAX_SONGS) { ui.toast(`Đã có ${MAX_SONGS} bài. Xoá bớt bài cũ rồi thêm bài mới nhé.`, 5000); if (fromPhone) host.send({ t: 'song-err', why: 'full' }); return false; }
  app.songBusy = true;
  musicStatus('Đang mở bài “' + name + '”…', true);
  try {
    const P = await prepareSong(bytes, name, (p) => musicStatus('Đang nghe nhịp bài “' + name + '”… ' + Math.round(p * 100) + '%', true));
    const buffer = toAudioBuffer(P.dec);
    P.dec = null;
    app.songBusy = false;
    musicStatus('');
    if (app.screen !== 'music') await gotoMusic();
    openBeatCheck({ meta: P.meta, bytes, buffer, dur: P.meta.dur, isNew: true, fromPhone });
    return true;
  } catch (e) {
    app.songBusy = false;
    musicStatus('');
    ui.toast(e && e.code === 'short' ? 'Bài nhạc ngắn quá (cần dài hơn 8 giây).' : 'Không mở được file nhạc này. Hãy thử file MP3 hoặc M4A khác nhé.', 6000);
    if (fromPhone) host.send({ t: 'song-err', why: 'decode' });
    return false;
  }
}
async function checkSong(id) {
  if (app.songBusy) return;
  app.songBusy = true;
  musicStatus('Đang mở bài nhạc…', true);
  try {
    const sb = await loadSong(id);
    openBeatCheck({ meta: { ...sb.meta }, buffer: sb.buffer, dur: sb.dur, isNew: false });
  } catch (e) { ui.toast('Không mở được bài nhạc này.', 4000); }
  app.songBusy = false;
  musicStatus('');
}
async function delSong(id) {
  const s = app.songs.find((x) => x.id === id);
  if (!s) return;
  if (app.delArm !== id || performance.now() - app.delT > 4000) { // bấm 2 lần để xoá (bé bấm nhầm 1 lần không mất bài)
    app.delArm = id; app.delT = performance.now();
    ui.toast('Bấm Xoá lần nữa để xoá bài “' + s.name + '”.', 4000);
    return;
  }
  app.delArm = null;
  try { await removeSong(id); } catch (e) { ui.toast('Chưa xoá được bài này.', 3000); return; }
  if (app.songBuf && app.songBuf.id === id) app.songBuf = null;
  if (settings.danceSong === id) { settings.danceSong = GAME_SONG; saveSettings(); }
  await renderSongs();
  focusSong(GAME_SONG);
  ui.toast('Đã xoá bài “' + s.name + '”.');
}

// ---- Nghe thử nhịp ----
function openBeatCheck(o) {
  sound.unlock();
  app.beatChk = { ...o, grid: { t0: o.meta.t0, period: o.meta.period }, det: { t0: o.meta.t0, period: o.meta.period }, taps: [], tapping: false, adj: !!o.meta.adj, songTime: null, lastK: null };
  $('beat-name').textContent = o.meta.name;
  $('beat-taprow').hidden = true; $('beat-main').hidden = false; $('beat-fix').hidden = false;
  $('m-beat').hidden = false;
  ui.setFocus($('beat-ok'), false);
  renderBeatInfo();
  beatMsg(o.meta.ok === false ? 'Chưa bắt được nhịp bài này. Bấm “Gõ theo nhịp” rồi gõ theo nhạc nhé.'
    : o.meta.conf < 0.45 ? 'Bài này hơi khó bắt nhịp. Nghe tiếng “tích”: nếu chưa khớp nhạc thì bấm “Gõ theo nhịp”.'
      : 'Nghe xem tiếng “tích” có khớp nhịp nhạc không. Chấm tím sáng ở phách đầu mỗi ô nhịp.');
  startBeatPreview();
}
function beatMsg(t) { $('beat-msg').textContent = t; }
function renderBeatInfo() { $('beat-bpm').textContent = Math.round(60 / app.beatChk.grid.period); }
function startBeatPreview() {
  const B = app.beatChk;
  if (!B || !B.buffer || !sound.ctx) { if (B) B.songTime = null; return; }
  B.songTime = sound.previewSong(B.buffer, B.grid, { from: Math.max(0, B.grid.t0 - 0.05), vol: B.meta.vol, ticks: !B.tapping });
}
function updateBeatViz() {
  const B = app.beatChk;
  if (!beatOpen()) return;
  const t = B.songTime(), { t0, period } = B.grid;
  const x = (t - t0) / period, k = Math.floor(x + 1e-6), ph = x - k;
  const on = t >= t0 - 0.05 && ph < 0.3 ? ((k % 4) + 4) % 4 : -1;
  if (on !== B.lastK) { B.lastK = on; $('beat-dots').querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i === on)); }
}
function beatAdjust(kind) {
  const B = app.beatChk;
  if (!B) return;
  const g = B.grid;
  if (kind === 'x2') { if (60 / g.period * 2 > 190) { beatMsg('Nhịp đã nhanh lắm rồi, không gấp đôi được nữa.'); return; } g.period /= 2; }
  else if (kind === 'half') { if (60 / g.period / 2 < 45) { beatMsg('Nhịp đã chậm lắm rồi.'); return; } g.period *= 2; }
  else if (kind === 'shift') g.t0 += g.period / 2;
  while (g.t0 - g.period * 4 >= 0 && g.t0 > (B.meta.t0 || 0) + g.period * 4) g.t0 -= g.period * 4;
  B.adj = true;
  renderBeatInfo();
  sound.previewGrid(g);
  beatMsg(kind === 'shift' ? 'Đã lệch nửa phách. Nghe lại xem tiếng “tích” đã khớp chưa.' : 'Đã đổi nhịp. Nghe lại xem đã khớp chưa.');
}
function beatTapStart() {
  const B = app.beatChk;
  if (!B) return;
  B.tapping = true; B.taps = [];
  if (!B.songTime) startBeatPreview();
  sound.previewTicks(false);
  $('beat-main').hidden = true; $('beat-fix').hidden = true; $('beat-taprow').hidden = false;
  ui.setFocus($('beat-hit'), false);
  beatMsg('Bấm nút “Gõ” (hoặc phím OK, phím cách) đúng theo nhịp nhạc, từ 8 lần trở lên, rồi bấm “Xong”.');
}
function beatHit() {
  const B = app.beatChk;
  if (!B || !B.tapping || !B.songTime) return;
  const t = B.songTime();
  if (B.taps.length && t - B.taps[B.taps.length - 1] < 0.18) return; // bấm đúp nhầm
  if (B.taps.length && t - B.taps[B.taps.length - 1] > 2.5) B.taps = []; // nghỉ lâu: gõ lại từ đầu
  B.taps.push(t);
  const el = $('beat-hit'); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 90);
  const g = B.taps.length >= 4 ? tapGrid(B.taps) : null;
  if (g) $('beat-bpm').textContent = Math.round(g.bpm);
  beatMsg(B.taps.length < 8 ? `Đã gõ ${B.taps.length} lần, gõ tiếp theo nhạc nhé…` : `Đã gõ ${B.taps.length} lần${g ? ' (' + Math.round(g.bpm) + ' nhịp/phút)' : ''}. Bấm “Xong” khi muốn dừng.`);
  if (B.taps.length >= 16) beatTapEnd();
}
function beatTapEnd() {
  const B = app.beatChk;
  if (!B) return;
  const g = B.taps.length >= 6 ? tapGrid(B.taps) : null;
  B.tapping = false;
  $('beat-taprow').hidden = true; $('beat-main').hidden = false; $('beat-fix').hidden = false;
  ui.setFocus($('beat-ok'), false);
  if (g) {
    // nhịp gõ gần bằng (hoặc gấp đôi / một nửa) nhịp máy đo được thì dùng nhịp máy đo cho chính xác (gõ tay hơi lệch),
    // pha (phách rơi vào đâu) vẫn lấy theo lần gõ
    let T = g.period, a = g.a;
    for (const r of [1, 2, 0.5]) {
      const P = B.det.period * r;
      if (Math.abs(T / P - 1) < 0.025) {
        T = P;
        let s = 0;
        for (const t of B.taps) s += t - Math.round((t - B.taps[0]) / T) * T;
        a = s / B.taps.length;
        break;
      }
    }
    // lần gõ đầu thường rơi vào phách mạnh đầu ô nhịp: lấy lưới theo lần gõ đầu, lùi về gần lúc bài bắt đầu
    const first = a + Math.round((B.taps[0] - a) / T) * T;
    let t0 = first;
    const startAt = Math.max(0, (B.meta.t0 || 0) - T);
    while (t0 - 4 * T >= startAt) t0 -= 4 * T;
    while (t0 < 0) t0 += 4 * T;
    B.grid = { t0, period: T };
    B.adj = true;
    renderBeatInfo();
    sound.previewGrid(B.grid);
    beatMsg('Đã lấy nhịp theo bạn gõ. Nghe tiếng “tích” xem đã khớp chưa, rồi bấm “Khớp rồi”.');
  } else {
    renderBeatInfo();
    beatMsg(!B.taps.length ? 'Chưa gõ lần nào, game giữ nhịp cũ.' : B.taps.length < 6 ? 'Gõ ít quá (cần 8 lần trở lên), game giữ nhịp cũ. Thử gõ lại theo nhạc nhé.' : 'Gõ chưa đều lắm, game giữ nhịp cũ. Thử gõ lại theo nhạc nhé.');
  }
  sound.previewTicks(true);
}
async function beatOk() {
  const B = app.beatChk;
  if (!B) return;
  if (B.tapping) beatTapEnd();
  const meta = { ...B.meta, t0: B.grid.t0, period: B.grid.period, bpm: 60 / B.grid.period, adj: B.adj, ok: true };
  try { await saveSong(meta, B.isNew ? B.bytes : null); }
  catch (e) {
    ui.toast('Máy không còn chỗ lưu bài nhạc này. Xoá bớt bài cũ rồi thử lại nhé.', 6000);
    if (B.fromPhone) host.send({ t: 'song-err', why: 'space' });
    return;
  }
  app.songBuf = { id: meta.id, meta, buffer: B.buffer, dur: B.dur };
  settings.danceSong = meta.id; saveSettings();
  if (B.fromPhone) host.send({ t: 'song-ok', name: meta.name });
  closeBeat(true);
  await renderSongs();
  ui.setFocus($('music-go'), false);
  ui.toast(B.isNew ? 'Đã thêm bài “' + meta.name + '”!' : 'Đã lưu nhịp bài “' + meta.name + '”.');
}
function closeBeat(saved = false) {
  const B = app.beatChk;
  sound.stopPreview();
  $('m-beat').hidden = true;
  app.beatChk = null;
  if (B && B.fromPhone && !saved) host.send({ t: 'song-err', why: 'cancel' });
  if (app.screen === 'music') ui.setFocus(saved ? $('music-go') : $('music-add'), false);
}
$('song-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addSongFile(f); });

// ================= Sân Khấu Nhảy =================
const KEYHINT = { up: 'Bấm OK / Enter', left: 'Bấm ◀', right: 'Bấm ▶', squat: 'Bấm ▼', jump: 'Bấm ▲', stomp: 'Bấm liên tục nhiều phím' };
const KEYHINT2 = { up: 'Bé trái: E · Bé phải: Enter', left: 'Bé trái: A · Bé phải: ◀', right: 'Bé trái: D · Bé phải: ▶', squat: 'Bé trái: S · Bé phải: ▼', jump: 'Bé trái: W · Bé phải: ▲', stomp: 'Bấm liên tục nhiều phím' };

function setupDance() {
  resetTerrainView();
  app.fish = null;
  app.fishRun = false;
  app.golf = null;
  app.golfRun = false;
  syncWorld();
  const n = nPlayers();
  const sb = currentSong();
  app.danceSong = sb;
  app.dance = new Dance({ players: n, length: settings.length, seed: (Math.random() * 1e9) | 0, music: sb ? { bpm: 60 / sb.meta.period, beats: songBeats(sb.meta, sb.dur) } : null, level: settings.danceLevel });
  app.danceRun = false;
  app.danceT = 0;
  app.danceEndT = 0;
  view.clear();
  if (view.start) view.start.visible = false;
  clearStage();
  const pdefs = [app.chars[app.charSel[0]]];
  if (n === 2) pdefs.push(app.chars[app.charSel[1]]);
  const others = CHARACTERS.filter((c) => !pdefs.includes(c)).sort(() => Math.random() - 0.5).slice(0, 2);
  app.kidChars = pdefs.map((def, i) => {
    const ch = charObj(def, '#k' + i);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(n === 2, PCOLOR[i]);
    ch.root.position.set(n === 2 ? (i ? 1.35 : -1.35) : 0, 0, 0.4);
    stage.add(ch.root);
    return ch;
  });
  app.backChars = others.map((def, i) => {
    const ch = charObj(def, '#b' + i);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(false);
    ch.root.position.set((i ? 1 : -1) * (n === 2 ? 3.7 : 2.7), 0, -1.6);
    stage.add(ch.root);
    return ch;
  });
  app.kidFx = pdefs.map(() => ({ hop: 0, hopV: 0 }));
  keys[0] = newKeys(); keys[1] = newKeys();
  app.scene = 'dance';
  app.pauseReason = null;
  app.absentT = 0;
  sparkle.clear(); puffs.clear(); confetti.clear();
  setupDanceHUD();
}

function startDanceShow() {
  app.prep = null;
  app.countT = 0;
  go('dance');
  app.danceT = 0;
  app.danceRun = true;
  for (let i = 0; i < 2; i++) { app.lastJump[i] = app.ctls[i].jumpSeq; app.lastBoost[i] = app.ctls[i].boostSeq; app.sync[i] = false; }
  const sb = app.danceSong;
  sound.startDance(app.dance.show, sb ? { buffer: sb.buffer, t0: sb.meta.t0, loopBeats: songBeats(sb.meta, sb.dur), vol: sb.meta.vol } : null);
  if (settings.music !== '1') ui.toast('Nhạc nền đang tắt — bật “Nhạc nền” trong Cài đặt để nhảy theo nhạc nhé!', 4500);
}

function danceKey(i, k) {
  const K = keys[i];
  K.act = Math.min(1.6, K.act + 0.5);
  K.recent[k === 'boost' ? 'ok' : k] = app.time; // mức Vừa / Khó: động tác tay chân = bấm 2 phím gần như cùng lúc
  if (k === 'left' || k === 'right') { K.leanDir = k === 'left' ? -1 : 1; K.leanT = 0.7; }
  else if (k === 'up') K.jumpQ = true;
  else if (k === 'down') K.squatT = 0.8;
  else if (k === 'ok' || k === 'boost') K.upT = 0.9;
}

// trạng thái động tác của bé i cho màn nhảy (camera, điện thoại hoặc bàn phím)
function danceInput(i, dt) {
  const c = app.ctls[i], K = keys[i];
  if (!camMode()) {
    K.act = Math.max(0, K.act - dt * 1.3); K.leanT -= dt; K.squatT -= dt; K.upT -= dt;
    const jumped = K.jumpQ;
    K.jumpQ = false;
    const lean = K.leanT > 0 ? K.leanDir : 0;
    return { present: true, run: Math.min(1, K.act), laneX: lean, lane: lean, crouch: K.squatT > 0, handsUp: K.upT > 0, air: false, jumped, still: K.act < 0.12, flags: keyFlags(K.recent, app.time) };
  }
  let jumped = false, raised = false;
  if (c.jumpSeq !== app.lastJump[i]) { jumped = c.jumpSeq > app.lastJump[i]; app.lastJump[i] = c.jumpSeq; }
  if (c.boostSeq !== app.lastBoost[i]) { raised = c.boostSeq > app.lastBoost[i]; app.lastBoost[i] = c.boostSeq; }
  return { present: c.present, run: c.run, laneX: c.laneX, lane: c.lane, crouch: c.crouch, handsUp: c.handsUp, air: c.air, jumped, raised, flags: app.dance && app.dance.level !== 'easy' ? poseFlags(app.pts[i]) : null };
}

// góc giơ tay (sang ngang/lên cao) của bé từ hình que: [tay bên trái màn hình, tay bên phải màn hình]
function armAngles(pts) {
  if (!pts) return [null, null];
  const ok = (k) => pts[k] && pts[k][2] > 0.5;
  if (!ok(1) || !ok(2)) return [null, null];
  const LS = pts[1], RS = pts[2];
  const sw = Math.max(0.03, Math.abs(RS[0] - LS[0]));
  const sy = (LS[1] + RS[1]) / 2;
  const hy = ok(7) && ok(8) ? (pts[7][1] + pts[8][1]) / 2 : sy + sw * 1.4;
  const torso = Math.max(0.04, hy - sy);
  const ang = (S, Wr, out) => (Wr && Wr[2] > 0.5 ? Math.atan2((out * (Wr[0] - S[0])) / (sw * 1.6), (Wr[1] - S[1]) / (torso * 1.05)) : null);
  return [ang(LS, pts[5], -1), ang(RS, pts[6], 1)];
}

const dbt = {};
function dbanner(icon, text, ms = 2300) {
  const el = $('dbanner');
  $('dbanner-ic').innerHTML = ICONS[icon] || '';
  $('dbanner-t').textContent = text;
  el.classList.add('on');
  clearTimeout(dbt.b);
  dbt.b = setTimeout(() => el.classList.remove('on'), ms);
}
function bigD(t, ms = 0) {
  const el = $('dcount');
  el.textContent = t;
  el.classList.toggle('on', !!t);
  clearTimeout(dbt.c);
  if (t && ms) dbt.c = setTimeout(() => el.classList.remove('on'), ms);
}
function dshout(i, t, ms = 1100) {
  const el = $('dshout' + i);
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(dbt['s' + i]);
  dbt['s' + i] = setTimeout(() => el.classList.remove('on'), ms);
}
const moveSvg = (m) => (MOVES[m].icon ? ICONS[MOVES[m].icon] : moveIcon(m));
const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// lời nhắc phím cho (các) động tác khi chơi bằng bàn phím / remote
function moveKeys(moves) {
  if (moves.length === 1 && KEYHINT[moves[0]]) return (duoKeys() ? KEYHINT2 : KEYHINT)[moves[0]];
  return duoKeys() ? 'Bé trái: ' + keyHint(moves, true).slice(4) + ' · Bé phải: ' + keyHint(moves).slice(4) : keyHint(moves);
}
// thẻ động tác: moves = 1 động tác, hoặc 2 động tác ghép; next = động tác kế tiếp (mức Vừa / Khó)
function moveCard(moves, next) {
  const el = $('movecard');
  if (!moves) { el.classList.remove('on', 'ok', 'combo', 'hasnext', 'memo', 'onbeat'); return; }
  if (typeof moves === 'string') moves = [moves];
  const combo = moves.length > 1;
  $('mc-ic').innerHTML = moveSvg(moves[0]);
  $('mc-ic2').innerHTML = combo ? moveSvg(moves[1]) : '';
  $('mc-t').textContent = combo ? cap1(MOVES[moves[0]].short) + ' + ' + MOVES[moves[1]].short + '!' : MOVES[moves[0]].t;
  $('mc-sub').textContent = camMode() ? (combo ? 'Làm cả hai động tác cùng một lúc' : MOVES[moves[0]].sub) : moveKeys(moves);
  $('mc-next').innerHTML = next ? next.map((m) => `<i>${moveSvg(m)}</i>`).join('+') : '';
  el.classList.remove('ok', 'memo', 'onbeat');
  el.classList.toggle('combo', combo);
  el.classList.toggle('hasnext', !!next);
  el.classList.add('on');
}
// thẻ của đoạn "nhớ bài": các ô tròn lần lượt hiện động tác mẫu (lúc xem), rồi thành dấu ? (lúc bé làm lại)
function memoCard(title, sub, cells) {
  const el = $('movecard');
  $('mc-t').textContent = title;
  $('mc-sub').textContent = sub;
  $('mc-memo').innerHTML = cells.map((c) => `<i class="${c.cls || ''}">${c.move ? moveSvg(c.move) : c.text || ''}</i>`).join('');
  el.classList.remove('ok', 'combo', 'hasnext', 'onbeat');
  el.classList.add('on', 'memo');
}
const LEG_MOVES = ['kneeL', 'kneeR', 'kickL', 'kickR', 'bow'], ALL_NEW = ['armL', 'armR', 'tee', 'clap', ...LEG_MOVES];
const dhud = [{}, {}];
function setupDanceHUD() {
  const D = app.dance;
  for (let i = 0; i < D.n; i++) {
    $('dc' + i + '-av').innerHTML = avatarSVG(app.chars[app.charSel[i]]);
    dhud[i] = { stars: -1, meter: -1 };
  }
  for (const i of [0, 1]) $('dshout' + i).classList.remove('on');
  $('dbanner').classList.remove('on');
  moveCard(null);
  bigD('');
  document.body.classList.remove('freeze');
  for (const el of $('beatbar').children) el.classList.remove('on');
  $('dlevel').textContent = D.level === 'easy' ? '' : 'Mức ' + LEVELS[D.level];
  app.memoUI = null;
  updateDanceHUD();
}
function updateDanceHUD() {
  const D = app.dance;
  if (!D) return;
  D.players.forEach((P, i) => {
    const h = dhud[i];
    if (P.stars !== h.stars) {
      if (h.stars >= 0) $('dc' + i + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220 });
      h.stars = P.stars; $('dc' + i + '-stars').textContent = P.stars;
    }
    const m = Math.round(P.energy * 100);
    if (m !== h.meter) { h.meter = m; $('dc' + i + '-meter').firstElementChild.style.width = m + '%'; }
  });
  const bar = $('beatbar');
  bar.classList.toggle('off', D.freezing);
  const bi = D.freezing || !app.danceRun ? -1 : ((Math.floor(D.beat) % 4) + 4) % 4;
  [...bar.children].forEach((el, k) => el.classList.toggle('on', k === bi && D.beat - Math.floor(D.beat) < 0.45));
  if (D.curSlot || D.memoPhase) $('mc-bar').style.width = Math.round((1 - D.slotProg) * 100) + '%';
}

function handleDanceEvent(e) {
  const D = app.dance;
  const kid = (i) => app.kidChars[i] && app.kidChars[i].root.position;
  const burst = (i, n, colors) => { const q = kid(i); if (q) sparkle.emit(n, { x: q.x, y: 1.9, z: q.z, spread: 0.5, speed: 3.4, up: 2, life: 0.8, size: 0.55, gravity: 2.5, colors }); };
  switch (e.t) {
    case 'section': {
      const s = e.s;
      document.body.classList.toggle('freeze', s.type === 'freeze');
      if (s.type !== 'follow' && !(app.memoUI && app.memoUI.reveal)) moveCard(null);
      if (s.type === 'memo') { // nhớ bài: xem bạn thú làm mẫu
        app.memoUI = { memo: s.memo, got: [0, 0], shown: 0 };
        memoCard('Nhớ bài nhé!', 'Nhìn kỹ bạn thú làm ' + s.memo.length + ' động tác', s.memo.map(() => ({ text: '' })));
        dbanner('star', 'Nhìn kỹ rồi nhớ nhé!', 2200);
      }
      if (s.type === 'intro') dbanner('music', app.danceSong ? 'Sẵn sàng nhảy bài “' + app.danceSong.meta.name.slice(0, 28) + '”!' : 'Sẵn sàng nhảy nào!', 3000);
      else if (s.type === 'free') {
        if (s.after === 'intro') { bigD('NHẢY!', 800); sound.play('go'); }
        if (s.after === 'memo') moveCard(null);
        dbanner('music', s.finale ? 'Nhảy hết mình nào!' : s.after === 'freeze' ? 'Nhảy tiếp nào!' : 'Nhảy tự do theo nhạc!');
      } else if (s.type === 'freeze') {
        sound.play('freeze');
        bigD('ĐỨNG IM!');
        $('dbanner').classList.remove('on');
      } else if (s.type === 'follow') dbanner('star', 'Làm theo bạn thú nhé!');
      else if (s.type === 'pose') { dbanner('star', 'Tạo dáng thật đẹp nào!', 2600); for (const ch of app.kidChars) ch.express('wide', 'happy', 0, 2.5); }
      break;
    }
    case 'count': bigD(String(e.n), 450); sound.play('count'); break;
    case 'move': moveCard(e.moves, D.level === 'easy' ? null : e.next); break;
    case 'memoShow': {
      const U = app.memoUI;
      if (!U) break;
      U.shown = e.k + 1;
      memoCard(`Động tác ${e.k + 1}: ${MOVES[e.move].short}`, 'Nhìn kỹ rồi nhớ nhé!', U.memo.map((m, k) => (k <= e.k ? { move: m, cls: k === e.k ? 'on' : '' } : { text: '' })));
      break;
    }
    case 'memoRecall': {
      const U = app.memoUI;
      if (!U) break;
      sound.play('go');
      bigD('ĐẾN LƯỢT BÉ!', 900);
      memoCard('Làm lại đúng thứ tự!', camMode() ? 'Không có hình nhắc đâu — bé nhớ lại nhé' : 'Bấm phím của từng động tác theo đúng thứ tự', U.memo.map((m, k) => ({ text: '?', cls: k === 0 ? 'on' : '' })));
      break;
    }
    case 'memoOk': {
      const U = app.memoUI;
      sound.play('good');
      burst(e.p, 14, CONFETTI);
      if (!U) break;
      U.got[e.p] = e.k + 1;
      const best = Math.max(U.got[0], U.got[1]); // 2 bé: ô hiện ra khi một bé làm được
      memoCard('Làm lại đúng thứ tự!', `Đúng ${best}/${U.memo.length} rồi!`, U.memo.map((m, k) => (k < best ? { move: m, cls: 'ok' } : { text: '?', cls: k === best ? 'on' : '' })));
      break;
    }
    case 'memoAll':
      sound.play('yay');
      dshout(e.p, pick(['Trí nhớ siêu quá!', 'Nhớ hết luôn!', 'Thuộc bài rồi!']), 1500);
      burst(e.p, 30, CONFETTI);
      app.kidChars[e.p] && app.kidChars[e.p].express('wide', 'happy', 0, 1.4);
      break;
    case 'memoEnd': {
      const U = app.memoUI;
      if (U && e.n < e.of) { // chưa nhớ hết: cho xem lại đáp án một chút
        if (!U.reveal && Math.max(U.got[0], U.got[1]) < e.of) {
          U.reveal = true; // hiện đáp án thêm 2 giây rồi mới cất thẻ
          memoCard('Bài là thế này nhé', 'Lần sau nhớ kỹ hơn nào!', U.memo.map((m) => ({ move: m })));
          setTimeout(() => { U.reveal = false; if (app.memoUI === U && $('movecard').classList.contains('memo')) moveCard(null); }, 2000);
        }
        dshout(e.p, e.n ? `Nhớ được ${e.n}/${e.of}!` : 'Lần sau nhé!', 1200);
      }
      break;
    }
    case 'star': burst(e.p, 3, theme().sparkle); break;
    case 'streak':
      sound.play('good');
      dshout(e.p, pick(['Siêu quá!', 'Nhảy đẹp ghê!', 'Đúng nhịp luôn!']));
      burst(e.p, 18, CONFETTI);
      break;
    case 'moveOk':
      sound.play(e.onBeat ? 'yay' : 'good');
      dshout(e.p, e.onBeat ? pick(['Đúng nhịp!', 'Chuẩn nhịp luôn!', 'Nhanh quá!']) : e.combo ? pick(['Ghép đẹp quá!', 'Hai động tác luôn!']) : pick(PRAISE));
      burst(e.p, e.combo ? 30 : 20, CONFETTI);
      app.kidChars[e.p] && app.kidChars[e.p].express('wide', 'happy', 0, 0.9);
      if (D.players.every((P) => P.slotOk) && D.slotMoves && D.slotMoves.join() === e.moves.join()) { $('movecard').classList.add('ok'); if (e.onBeat) $('movecard').classList.add('onbeat'); }
      break;
    case 'moveMiss': dshout(e.p, pick(['Lần sau nhé!', 'Cố lên nào!']), 900); break;
    case 'freezeOk':
      sound.play('yay');
      dshout(e.p, pick(['Giỏi quá! Như bức tượng!', 'Đứng im siêu giỏi!']), 1500);
      burst(e.p, 24, [0xffffff, 0x9fe8ff, 0xffe066]);
      break;
    case 'freezeFail':
      sound.play('oops');
      dshout(e.p, 'Ối, động đậy rồi!', 1400);
      app.kidChars[e.p] && app.kidChars[e.p].express('o', 'open', 1, 1.2);
      break;
    case 'resume': bigD(''); document.body.classList.remove('freeze'); break;
    case 'end':
      app.danceRun = false;
      app.danceEndT = 0.0001;
      sound.play('flash');
      document.body.classList.add('flash');
      setTimeout(() => document.body.classList.remove('flash'), 140);
      moveCard(null);
      dbanner('star', 'Tuyệt vời!', 1500);
      for (let i = 0; i < 4; i++) confetti.emit(40, { x: (Math.random() - 0.5) * 8, y: 6, z: -1, spread: 5, speed: 5, up: 3, life: 2.6, size: 0.32, gravity: 4, drag: 1.2, colors: CONFETTI });
      break;
    default: break;
  }
}

function updateDanceScene(dt, now) {
  const D = app.dance;
  if (!D) return;
  const n = D.n, useCam = camMode(), paused = !!app.pauseReason;
  const here = activeCtls().every((c) => c.present);
  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'dance' && app.danceRun && useCam && !paused) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!here) { app.absentT += dt; if (app.absentT > 1.6) pauseRace('absent'); }
    else app.absentT = 0;
  }
  if (app.pauseReason) {
    if (app.pauseReason !== 'manual') {
      const okNow = here && (app.mode !== 'phone' || (host.connected && now - app.lastCtlAt < 1000));
      app.backT = okNow ? app.backT + dt : 0;
      if (app.backT > 0.8) resumeRace();
    }
    return;
  }
  if (app.screen === 'prep') updatePrep(dt);
  const inputs = [];
  for (let i = 0; i < n; i++) inputs.push(danceInput(i, dt));
  if (app.danceRun && app.screen === 'dance') {
    // đồng hồ bài nhảy: theo đồng hồ âm thanh khi có (khớp nhạc), không thì theo khung hình
    app.danceT += dt;
    sound.danceTick(app.danceT);
    const ac = sound.danceClock();
    if (ac != null && Math.abs(ac - app.danceT) < 0.3) app.danceT = ac;
    for (const e of D.update(app.danceT, dt, inputs)) handleDanceEvent(e);
  }
  if (app.danceEndT > 0) { app.danceEndT += dt; if (app.danceEndT > 1.7 && app.screen === 'dance') showDanceResults(); }

  const live = app.danceRun;
  const beat = live ? D.beat : app.time * 1.6;
  const fz = live && D.freezing;
  const fb = fz ? D.sec.b0 : beat;
  const kick = Math.pow(1 - (beat - Math.floor(beat)), 3);
  const lvl = D.players.reduce((a, P) => a + P.energy, 0) / n;
  Object.assign(world.music, { live, beat, kick: fz ? 0 : kick, level: 0.45 + 0.55 * lvl, freeze: fz });
  // nhân vật của bé: bắt chước bé (tay, nghiêng, ngồi, nhảy) theo nhịp nhạc
  app.kidChars.forEach((ch, i) => {
    const c = inputs[i], P = D.players[i], fx = app.kidFx[i];
    if (c.jumped && fx.hop <= 0) { fx.hopV = 3.4; fx.hop = 0.001; }
    if (fx.hop > 0) { fx.hopV -= 13 * dt; fx.hop = Math.max(0, fx.hop + fx.hopV * dt); }
    ch.root.position.y = fx.hop;
    const [aL, aR] = useCam ? armAngles(app.pts[i]) : [null, null];
    if (!live) { ch.animate(dt, { mode: app.danceEndT > 0 ? 'cheer' : 'idle' }); return; }
    ch.animate(dt, {
      mode: 'dance', beat: fb, energy: fz ? clamp(c.run * 1.4, 0, 1) : clamp(Math.max(c.run, P.energy * 0.75), 0.15, 1),
      armL: aL, armR: aR, lean: c.laneX, squat: c.crouch ? 1 : 0, handsUp: c.handsUp, air: fx.hop > 0.05, happy: P.happyT > 0,
      moves: c.flags ? (useCam ? LEG_MOVES : ALL_NEW).filter((m) => c.flags[m]) : null, // chân (và tay khi chơi bàn phím) làm theo bé
    });
  });
  // bạn thú làm mẫu: nhảy theo nhạc, làm động tác mẫu, đứng im khi nhạc dừng
  app.backChars.forEach((ch, i) => {
    let moves = null, y = 0;
    if (live && D.sec && D.sec.type === 'follow') moves = D.slotMoves;
    if (live && D.sec && D.sec.type === 'memo') moves = D.memoDemo ? [D.memoDemo] : null; // lúc bé làm lại thì bạn thú không nhắc
    if (live && D.sec && D.sec.type === 'pose') moves = [i ? 'up' : 'right'];
    if (moves && moves.includes('jump')) y = Math.max(0, Math.sin((beat - Math.floor(beat)) * Math.PI)) * 0.45;
    ch.root.position.y = y;
    if (!live) { ch.animate(dt, { mode: app.danceEndT > 0 ? 'clap' : 'idle' }); return; }
    const recall = live && D.memoPhase === 'recall';
    ch.animate(dt, { mode: 'dance', beat: beat + i * 0.5, energy: recall ? 0.25 : 1, moves, air: y > 0.05, freeze: fz && beat - D.sec.b0 > 0.3 });
  });
  // camera nhún nhẹ theo nhịp
  const duo = n === 2;
  cam.position.set(Math.sin(app.time * 0.25) * 0.4, (duo ? 1.95 : 1.78) + (fz ? 0 : kick * 0.03 * lvl), (duo ? 6.7 : 5.8) - (fz ? 0 : kick * 0.06 * lvl));
  cam.lookAt(0, duo ? 1.3 : 1.25, -1);
  setFov(duo ? 58 : 55);
  if (app.screen === 'dance') updateDanceHUD();
}

const tileD = (icon, value, label) => `<div><span class="ic">${ICONS[icon]}</span><b>${esc(value)}</b><small>${esc(label)}</small></div>`;
function showDanceResults() {
  const D = app.dance;
  const duo = D.n === 2;
  const P = D.players;
  $('res-medal').innerHTML = ICONS.star;
  $('res-medal').style.background = '#ffc93d';
  if (duo) {
    $('res-title').textContent = 'Hai bé nhảy giỏi quá!';
    $('res-sub').textContent = (D.level === 'easy' ? '' : 'Mức ' + LEVELS[D.level] + ' · ') + 'Cả hai bé đều là ngôi sao sân khấu!';
    $('res-stats').innerHTML = tileD('star', P[0].stars, 'sao của bé trái') + tileD('star', P[1].stars, 'sao của bé phải') + tileD('check', `${P[0].moves + P[1].moves}/${P[0].movesTotal + P[1].movesTotal}`, 'động tác đúng');
  } else {
    const p = P[0];
    const good = p.movesTotal ? p.moves / p.movesTotal : 1;
    $('res-title').textContent = good >= 0.7 ? 'Bé nhảy giỏi quá!' : good >= 0.35 ? 'Bé nhảy vui quá!' : 'Bé đã nhảy hết bài!';
    const parts = [];
    if (p.movesTotal) parts.push(`làm theo đúng ${p.moves}/${p.movesTotal} động tác`);
    if (p.freezeTotal) parts.push(`đứng im giỏi ${p.freezeOk}/${p.freezeTotal} lần`);
    if (p.memoTotal) parts.push(`nhớ trọn bài ${p.memoFull}/${p.memoTotal} lần`);
    $('res-sub').textContent = (D.level === 'easy' ? '' : 'Mức ' + LEVELS[D.level] + ' · ') + (parts.length ? 'Bé ' + parts.join(', ') + '!' : 'Bé đã nhảy thật vui!');
    $('res-stats').innerHTML = tileD('star', p.stars, 'ngôi sao') + tileD('hands', `${p.moves}/${p.movesTotal}`, 'động tác đúng')
      + (D.level === 'easy' ? tileD('stand', `${p.freezeOk}/${p.freezeTotal}`, 'lần đứng im') : tileD('music', p.onBeat, 'lần đúng nhịp'));
  }
  $('res-list').innerHTML = P.map((p, i) => {
    const def = app.chars[app.charSel[i]];
    const who = def.name + (duo ? ' (' + PNAME[i].toLowerCase() + ')' : ' (bé)');
    return `<li class="me p${i}"><span class="pl">${ICONS.star}</span><span class="av">${avatarSVG(def)}</span>${esc(who)}<small>${p.stars} sao</small></li>`;
  }).join('');
  $('res-list').hidden = false;
  $('res-music').hidden = false; // kết quả màn nhảy: có nút đổi bài nhạc
  app.scene = 'danceEnd';
  document.body.classList.remove('freeze');
  moveCard(null);
  go('results', { focus: '[data-act=again]' });
}

function updateDanceEnd(dt) {
  const wide = innerWidth / innerHeight > 1.34;
  const fx = wide ? 3.0 : 0;
  cam.position.set(fx, 1.9, 6.4);
  cam.lookAt(fx, 1.25, -1);
  setFov(56);
  for (const ch of app.kidChars) { ch.root.position.y = 0; ch.animate(dt, { mode: 'cheer' }); }
  for (const ch of app.backChars) { ch.root.position.y = 0; ch.animate(dt, { mode: 'clap' }); }
  Object.assign(world.music, { live: false, freeze: false });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: (Math.random() - 0.5) * 7, y: 6, z: -1, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}

// ================= Màn Hồ Câu Cá =================
// Câu như ngoài đời: giơ tay cầm cần → vung xuống để quăng → chờ phao chìm → giật → quay tay cuốn dây (cá vùng thì dừng tay).
// Lời nhắc theo tình huống: s[0] khi chơi bằng camera, s[1] khi chơi bằng bàn phím / remote
const FPROMPT = {
  raise: { t: 'Giơ tay cầm cần lên cao!', s: ['Đưa tay sang trái, sang phải để ngắm chỗ quăng', 'Bấm ◀ ▶ để ngắm, bấm OK để lấy đà'] },
  swing: { t: 'Vung tay xuống thật mạnh!', s: ['Vung càng mạnh, mồi bay càng xa — cá to ở ngoài xa', 'Bấm OK lần nữa để quăng — thanh càng đầy, mồi bay càng xa'] },
  wait: { t: 'Chờ cá cắn câu… suỵt!', s: ['Giữ yên cần, nhìn cái phao nhé', 'Nhìn cái phao nhé'] },
  nibble: { t: 'Cá đang rỉa mồi… khoan đã!', s: ['Phao chìm hẳn mới giật nhé', 'Phao chìm hẳn mới bấm nhé'] },
  hook: { t: 'PHAO CHÌM RỒI! GIẬT CẦN!', s: ['Giật tay lên thật nhanh!', 'Bấm ▲ hoặc OK thật nhanh!'], alert: true },
  reel: { t: 'Quay tay để cuốn dây!', s: ['Quay tay vòng tròn như quay máy câu', 'Bấm OK liên tục để cuốn dây'] },
  warn: { t: 'Cá sắp vùng… chuẩn bị dừng tay!', s: ['Thấy cá vùng thì dừng quay ngay nhé', 'Thấy cá vùng thì ngừng bấm ngay nhé'] },
  hold: { t: 'CÁ VÙNG! DỪNG TAY!', s: ['Giữ yên cần, cá hết vùng rồi quay tiếp', 'Ngừng bấm, cá hết vùng rồi bấm tiếp'], alert: true },
};
const P1KEYS = (s) => s.replace('◀ ▶', 'A D').replace('▲', 'W').replace(/OK/g, 'E'); // phím của bé trái khi 2 bé chơi bàn phím
const fkeys = [null, null];
const newFK = () => ({ aim: 0, charge: -1, cast: null, hook: false, reelE: 0 });
const fpow = (t) => 0.5 - 0.5 * Math.cos(t * 2.4); // thanh lực chạy lên rồi xuống (bàn phím)
const fhud = [{}, {}];
const fbt = {};

function setupFish() {
  resetTerrainView();
  app.dance = null;
  app.danceRun = false;
  app.golf = null;
  app.golfRun = false;
  syncWorld();
  const n = nPlayers();
  // con cá đầu tiên của mỗi lần mở game (theo từng cách điều khiển) có hướng dẫn từng bước, chưa tính giờ
  const guide = settings.tutorial === '1' && !app.fishSeen[app.mode];
  app.fish = new Fishing({ players: n, length: settings.length, difficulty: settings.diff, seed: (Math.random() * 1e9) | 0, guide });
  app.fishRun = false;
  app.fishEndT = 0;
  view.clear();
  if (view.start) view.start.visible = false;
  clearStage();
  const pdefs = [app.chars[app.charSel[0]]];
  if (n === 2) pdefs.push(app.chars[app.charSel[1]]);
  app.kidChars = pdefs.map((def, i) => {
    const ch = charObj(def, '#f' + i);
    ch.setFacing('away'); ch.setTag(null); ch.setMarker(n === 2, PCOLOR[i]);
    ch.root.position.set(app.fish.players[i].x0, 0, POND.kidZ);
    ch.root.rotation.y = 0;
    stage.add(ch.root);
    return ch;
  });
  app.backChars = [];
  fview.setup(app.fish, app.kidChars, n === 2 ? PCOLOR : [0xffd23f]);
  fkeys[0] = newFK(); fkeys[1] = newFK();
  for (const q of app.fseq) q.sync = true;
  app.scene = 'fish';
  app.pauseReason = null;
  app.absentT = 0;
  sparkle.clear(); puffs.clear(); confetti.clear();
  setupFishHUD();
}

function startFishRound() {
  app.prep = null;
  app.countT = 0;
  go('fish');
  app.fishRun = true;
  for (const q of app.fseq) q.sync = true;
  sound.startMusic('pond');
  if (app.fish.guide) fbanner('fish', nPlayers() === 2 ? 'Hai bé tập câu con cá đầu tiên nào!' : 'Tập câu con cá đầu tiên nào!', 3400);
  else { fbanner('fish', 'Câu thật nhiều cá nào!', 2400); sound.play('go'); }
}

function fishKey(i, k, repeat) {
  const F = app.fish;
  if (!F || !app.fishRun) return;
  const P = F.players[i], K = fkeys[i];
  if (!P) return;
  const ok = k === 'ok' || k === 'boost';
  if (P.phase === 'ready') {
    if (repeat) return;
    if (k === 'left') K.aim = clamp(K.aim - 0.25, -1, 1);
    else if (k === 'right') K.aim = clamp(K.aim + 0.25, -1, 1);
    else if (ok || k === 'up') {
      if (K.charge < 0) { K.charge = 0; sound.play('move'); } // lấy đà
      else { K.cast = { pow: fpow(K.charge), aim: K.aim }; K.charge = -1; } // quăng
    }
  } else if (P.phase === 'wait' || P.phase === 'bite') {
    if (repeat) return;
    if (ok || k === 'up') K.hook = true;
    else if (k === 'down') K.reelE = Math.min(1.3, K.reelE + 0.5);
  } else if (P.phase === 'fight') {
    if (ok || k === 'down' || k === 'up') K.reelE = Math.min(1.3, K.reelE + (repeat ? 0.22 : 0.4));
  }
}

// tay thật của bé đang giơ cao tới đâu (0 = buông, 1 = giơ thẳng lên) — để cần câu của nhân vật đi theo tay bé
function armLift(pts, hand) {
  if (!pts) return null;
  const ok = (k) => pts[k] && pts[k][2] > 0.5;
  if (!ok(1) || !ok(2) || !ok(hand ? 6 : 5)) return null;
  const sy = (pts[1][1] + pts[2][1]) / 2;
  const hy = ok(7) && ok(8) ? (pts[7][1] + pts[8][1]) / 2 : sy + Math.abs(pts[2][0] - pts[1][0]) * 1.45;
  return clamp((0.9 - (pts[hand ? 6 : 5][1] - sy) / Math.max(0.04, hy - sy)) / 2.1, 0, 1);
}

// động tác câu cá của bé i (camera, điện thoại hoặc bàn phím)
function fishInput(i, dt) {
  const K = fkeys[i];
  if (!camMode()) {
    K.reelE = Math.max(0, K.reelE - dt * 1.5);
    if (K.charge >= 0) K.charge += dt;
    const c = { present: true, up: K.charge >= 0, dots: true, aim: K.aim, cast: K.cast, hook: K.hook, reel: Math.min(1, K.reelE), hand: 1, lift: null, pow: K.charge >= 0 ? fpow(K.charge) : null };
    K.cast = null; K.hook = false;
    return c;
  }
  const ctl = app.ctls[i], a = ctl.arm || blankArm(), q = app.fseq[i];
  let cast = null, hook = false;
  if (q.sync) { q.cast = a.castSeq; q.hook = a.hookSeq; q.sync = false; }
  if (a.castSeq !== q.cast) { if (a.castSeq > q.cast) cast = { pow: a.castPow, aim: a.castAim }; q.cast = a.castSeq; }
  if (a.hookSeq !== q.hook) { if (a.hookSeq > q.hook) hook = true; q.hook = a.hookSeq; }
  return { present: ctl.present, up: a.up, aim: a.aim, cast, hook, reel: a.reel, hand: a.hand, lift: armLift(app.pts[i], a.hand), pow: null };
}

function fbanner(icon, text, ms = 2300) {
  const el = $('fbanner');
  $('fbanner-ic').innerHTML = ICONS[icon] || '';
  $('fbanner-t').textContent = text;
  el.classList.add('on');
  clearTimeout(fbt.b);
  fbt.b = setTimeout(() => el.classList.remove('on'), ms);
}
function fshout(i, t, ms = 1100) {
  const el = $('fshout' + i);
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(fbt['s' + i]);
  fbt['s' + i] = setTimeout(() => el.classList.remove('on'), ms);
}
function fcatch(i, c) {
  const el = $('fcatch' + i);
  el.firstElementChild.textContent = c.name;
  const star = `<span class="st">${ICONS.star}</span>`;
  let line = c.junk ? 'Bé nhặt rác giúp hồ sạch đẹp!' : c.chest ? 'Kho báu dưới đáy hồ!' : `Dài ${c.cm} cm`;
  line = `${esc(line)} ${star}+${c.stars}`;
  if (c.record) line += ' <em>Kỷ lục mới!</em>';
  else if (c.first && !c.junk) line += ' <em>Loài mới!</em>';
  else if (c.big) line += ' <em>To quá!</em>';
  el.lastElementChild.innerHTML = line;
  el.classList.add('on');
  clearTimeout(fbt['c' + i]);
  fbt['c' + i] = setTimeout(() => el.classList.remove('on'), 2400);
}

function setupFishHUD() {
  const F = app.fish;
  for (let i = 0; i < 2; i++) {
    if (i < F.n) $('fc' + i + '-av').innerHTML = avatarSVG(app.chars[app.charSel[i]]);
    fhud[i] = { stars: -1, n: -1, last: null, key: null, mini: null, sub: null, fight: null, ten: -1, dist: -1, dm: -1, pow: -1, demoT: 0 };
    for (const id of ['fshout', 'fcatch', 'fp', 'fm']) $(id + i).classList.remove('on');
  }
  $('fbanner').classList.remove('on');
  $('fcount').classList.remove('on');
  fhud.time = null;
  updateFishHUD([], 0);
}

// hình que làm mẫu trong thẻ lời nhắc (tay bên phải màn hình cầm cần)
function fishDemoQ(key, t) {
  const q = { armL: 0.22, armR: 0.22 };
  const sm = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
  if (key === 'raise') { const u = t % 2.4; q.armR = 0.3 + 2.55 * sm(u / 0.7) - 2.55 * sm((u - 2.0) / 0.4); }
  else if (key === 'swing') { const u = t % 1.7; q.armR = u < 0.7 ? 2.85 : 2.85 - 2.2 * sm((u - 0.7) / 0.2); q.elR = u > 0.9 ? 0.15 : 0; }
  else if (key === 'hook') { const u = t % 1.3; q.armR = 0.75 + 1.6 * sm((u - 0.4) / 0.14); q.elR = 0.2; }
  else if (key === 'reel') { const a = t * 9; q.armR = 0.9; q.elR = 0.2; q.armL = 0.55 + Math.sin(a) * 0.2; q.elL = 0.62 + Math.cos(a) * 0.26; }
  else if (key === 'hold' || key === 'warn') { q.armR = 1.0; q.elR = 0.25; q.armL = 0.5; q.elL = 0.6; }
  else { q.armR = 0.85; q.elR = 0.18; }
  return q;
}
function drawFishDemo(cv, key, t) {
  const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const pts = stickPoints(fishDemoQ(key, t), w / h);
  drawSkeleton(ctx, pts, BONES, IDX, w, h, { lw: Math.max(4, w / 26), color: '#3a2350', glow: key === 'hook' || key === 'hold' ? '#ff5c8a' : '#7fd0f5' });
  // cần câu trong tay phải: chĩa lên theo cẳng tay
  const e = pts[4], wr = pts[6];
  const dx = (wr[0] - e[0]) * w, dy = (wr[1] - e[1]) * h, L = Math.hypot(dx, dy) || 1;
  ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = Math.max(3, w / 40); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(wr[0] * w, wr[1] * h); ctx.lineTo(wr[0] * w + (dx / L) * h * 0.3, wr[1] * h + (dy / L) * h * 0.3); ctx.stroke();
}

function updateFishHUD(inputs, dt) {
  const F = app.fish;
  if (!F) return;
  const keysMode = !camMode();
  F.players.forEach((P, i) => {
    const h = fhud[i], c = inputs[i] || {};
    if (P.stars !== h.stars) {
      if (h.stars >= 0) $('fc' + i + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220 });
      h.stars = P.stars; $('fc' + i + '-stars').textContent = P.stars;
    }
    if (P.count !== h.n) { h.n = P.count; $('fc' + i + '-n').textContent = P.count; }
    if (P.best !== h.last) { h.last = P.best; $('fc' + i + '-last').textContent = P.best ? `To nhất: ${P.best.name} ${P.best.cm} cm` : 'Chưa có cá'; }
    // lời nhắc theo tình huống
    const key = app.fishRun && app.screen === 'fish' ? promptOf(P, c) : null;
    const mini = !P.guide && P.count + P.junk >= 2;
    const el = $('fp' + i);
    if (key !== h.key || mini !== h.mini) {
      h.key = key; h.mini = mini;
      el.classList.toggle('on', !!key);
      if (key) {
        const M = FPROMPT[key];
        let sub = M.s[keysMode ? 1 : 0];
        if (keysMode && duoKeys() && i === 0) sub = P1KEYS(sub);
        el.children[1].children[0].textContent = M.t;
        el.children[1].children[1].textContent = sub;
        el.classList.toggle('alert', !!M.alert);
        el.classList.toggle('mini', mini);
        el.classList.toggle('nodemo', keysMode);
      }
    }
    if (key && !mini && !keysMode) { h.demoT += dt; drawFishDemo(el.firstElementChild, key, h.demoT); }
    const pw = c.pow == null ? -1 : Math.round(c.pow * 100);
    if (pw !== h.pow) { h.pow = pw; el.classList.toggle('pow', pw >= 0); if (pw >= 0) el.querySelector('.fp-pow i').style.width = pw + '%'; }
    // thanh dây câu khi đang kéo cá
    const fight = P.phase === 'fight';
    if (fight !== h.fight) { h.fight = fight; $('fm' + i).classList.toggle('on', fight); }
    if (fight) {
      const ten = Math.round(clamp(P.tension, 0, 1) * 100);
      if (ten !== h.ten) { h.ten = ten; const b = $('fm' + i + '-ten'); b.style.width = ten + '%'; b.className = ten > 78 ? 'hot' : ten > 52 ? 'mid' : ''; }
      const dm = Math.max(0, Math.round(P.d - POND.land));
      if (dm !== h.dm) { h.dm = dm; $('fm' + i + '-d').textContent = `Cá còn cách ${dm} m`; }
      const ds = Math.round(clamp(1 - (P.d - POND.land) / Math.max(1, P.d0 - POND.land), 0, 1) * 100);
      if (ds !== h.dist) { h.dist = ds; $('fm' + i + '-dist').style.width = ds + '%'; }
    }
  });
  const left = Math.ceil(F.timeLeft);
  const t = F.guide ? 'Tập thử · chưa tính giờ' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (t !== fhud.time) {
    fhud.time = t;
    $('ftime-t').textContent = t;
    $('ftime').classList.toggle('guide', F.guide);
    $('ftime').classList.toggle('low', !F.guide && left <= 10);
  }
}

function handleFishEvent(e) {
  const F = app.fish;
  fview.onEvent(e);
  const kid = (i) => app.kidChars[i];
  switch (e.t) {
    case 'cast': sound.play('cast'); if (e.pow > 0.85) fshout(e.p, 'Quăng xa quá!', 900); break;
    case 'plop': sound.play('plop'); break;
    case 'nibble': sound.play('nibble'); break;
    case 'bite': sound.play('bite'); break;
    case 'early': sound.play('oops'); fshout(e.p, 'Giật sớm quá, cá chạy mất!', 1600); break;
    case 'missed': sound.play('oops'); fshout(e.p, 'Hụt rồi! Lần sau giật nhanh hơn nhé', 1700); break;
    case 'hooked': sound.play('hooked'); fshout(e.p, 'Dính rồi!', 900); kid(e.p) && kid(e.p).express('wide', 'open', 1, 0.9); break;
    case 'runWarn': sound.play('strain'); break;
    case 'run': sound.play('splash'); break;
    case 'runEnd': fshout(e.p, camMode() ? 'Quay tiếp nào!' : 'Bấm tiếp nào!', 800); break;
    case 'strain': sound.play('strain'); fshout(e.p, 'Dây căng quá! Cá vùng thì dừng tay nhé', 1800); break;
    case 'snap': sound.play('snap'); fshout(e.p, 'Ối, đứt dây! Cá vùng thì dừng tay nhé', 2000); kid(e.p) && kid(e.p).express('o', 'open', 1, 1.3); break;
    case 'slack': fshout(e.p, camMode() ? 'Quay tay tiếp nào!' : 'Bấm OK tiếp nào!', 1200); break;
    case 'assist': if (e.what !== 'reel') fshout(e.p, 'Để tớ giúp một tay nhé!', 1200); break;
    case 'catch': {
      sound.play('catch');
      fcatch(e.p, e.fish);
      const q = kid(e.p) && kid(e.p).root.position;
      if (q) confetti.emit(e.fish.stars >= 4 ? 70 : 34, { x: q.x, y: 3.2, z: q.z + 0.6, spread: 1.6, speed: 4, up: 3, life: 2.2, size: 0.26, gravity: 4.5, drag: 1.3, colors: CONFETTI });
      if (q) sparkle.emit(18, { x: q.x, y: 2.1, z: 1.3, spread: 0.6, speed: 3.2, up: 2, life: 0.8, size: 0.5, gravity: 2.5, colors: theme().sparkle });
      break;
    }
    case 'guideDone':
      app.fishSeen[app.mode] = true;
      fbanner('clock', 'Giỏi lắm! Bắt đầu tính giờ!', 2800);
      sound.play('go');
      break;
    case 'tick': sound.play('tick'); break;
    case 'timeup': fbanner('clock', 'Hết giờ rồi!', 2400); sound.play('finish'); break;
    case 'end':
      app.fishRun = false;
      app.fishEndT = 0.0001;
      for (let i = 0; i < 4; i++) confetti.emit(40, { x: (Math.random() - 0.5) * 8, y: 6, z: 0, spread: 5, speed: 5, up: 3, life: 2.6, size: 0.32, gravity: 4, drag: 1.2, colors: CONFETTI });
      break;
    default: break;
  }
}

const NOINP = { present: true, up: false, aim: 0, cast: null, hook: false, reel: 0, hand: 1, lift: null, pow: null };
function updateFishScene(dt, now) {
  const F = app.fish;
  if (!F) return;
  const n = F.n, useCam = camMode(), duo = n === 2;
  const here = activeCtls().every((c) => c.present);
  // camera luôn đặt đúng chỗ (kể cả lúc chuẩn bị, tạm dừng)
  const sway = Math.sin(app.time * 0.22) * 0.25;
  if (duo) { cam.position.set(sway, 4.6, 7.2); cam.lookAt(0, 0.3, -6); setFov(58); }
  else { cam.position.set(1.75 + sway, 3.5, 5.2); cam.lookAt(-0.3, 0.3, -6.5); setFov(55); }
  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'fish' && app.fishRun && useCam && !app.pauseReason) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!here) { app.absentT += dt; if (app.absentT > 1.8) pauseRace('absent'); }
    else app.absentT = 0;
  }
  if (app.pauseReason) {
    if (app.pauseReason !== 'manual') {
      const okNow = here && (app.mode !== 'phone' || (host.connected && now - app.lastCtlAt < 1000));
      app.backT = okNow ? app.backT + dt : 0;
      if (app.backT > 0.8) resumeRace();
    }
    return;
  }
  if (app.screen === 'prep') updatePrep(dt);
  const live = app.fishRun && app.screen === 'fish';
  const inputs = [];
  for (let i = 0; i < n; i++) inputs.push(live ? fishInput(i, dt) : NOINP);
  if (live) {
    for (const e of F.update(dt, inputs)) handleFishEvent(e);
    // tiếng máy câu tạch tạch theo tốc độ quay
    F.players.forEach((P, i) => {
      if (P.phase !== 'fight' && P.phase !== 'wait') return;
      const r = inputs[i].reel || 0;
      app.reelTick[i] += dt * r * 16;
      if (r > 0.12 && app.reelTick[i] >= 1) { app.reelTick[i] = 0; sound.play('reel'); }
    });
  }
  if (app.fishEndT > 0) { app.fishEndT += dt; if (app.fishEndT > 1.6 && app.screen === 'fish') showFishResults(); }
  const poses = fview.update(dt, app.time, inputs, cam);
  app.kidChars.forEach((ch, i) => {
    if (app.fishEndT > 0) { ch.animate(dt, { mode: 'cheer' }); return; }
    ch.animate(dt, { mode: 'pose', pose: poses[i] });
  });
  if (app.screen === 'fish') updateFishHUD(inputs, dt);
}

function showFishResults() {
  const F = app.fish, P = F.players, duo = F.n === 2;
  const total = P.reduce((a, p) => a + p.count, 0), junk = P.reduce((a, p) => a + p.junk, 0);
  $('res-medal').innerHTML = ICONS.fish;
  $('res-medal').style.background = '#3db4f2';
  const bestOf = (p) => (p.best ? `${p.best.name} ${p.best.cm} cm` : 'chưa có');
  if (duo) {
    const b = P.map((p) => (p.best ? p.best.cm : 0));
    $('res-title').textContent = total ? `Hai bé câu được ${total} con cá!` : 'Hai bé đã câu hết giờ!';
    $('res-sub').textContent = b[0] || b[1] ? `Con to nhất: ${bestOf(P[b[0] >= b[1] ? 0 : 1])} (${PNAME[b[0] >= b[1] ? 0 : 1].toLowerCase()})` + (junk ? ` · nhặt ${junk} món rác giúp hồ sạch` : '') : 'Lần sau thử vung tay mạnh hơn để quăng ra xa nhé!';
    $('res-stats').innerHTML = tileD('star', P[0].stars, 'sao của bé trái') + tileD('star', P[1].stars, 'sao của bé phải') + tileD('fish', total, 'con cá');
  } else {
    const p = P[0];
    const kinds = new Set(p.list.filter((c) => !c.junk).map((c) => c.id)).size;
    $('res-title').textContent = p.count >= 6 ? 'Bé câu cá siêu quá!' : p.count >= 3 ? 'Bé câu giỏi quá!' : p.count ? 'Bé đã câu được cá rồi!' : 'Hết giờ rồi!';
    $('res-sub').textContent = p.count ? `Con to nhất: ${bestOf(p)}` + (junk ? ` · nhặt ${junk} món rác giúp hồ sạch` : '') + (kinds > 1 ? ` · ${kinds} loài khác nhau` : '') : 'Lần sau giơ tay cao rồi vung thật mạnh để quăng câu nhé!';
    $('res-stats').innerHTML = tileD('star', p.stars, 'ngôi sao') + tileD('fish', p.count, 'con cá') + tileD('ruler', p.best ? p.best.cm + ' cm' : '—', 'con to nhất');
  }
  $('res-list').innerHTML = P.map((p, i) => {
    const def = app.chars[app.charSel[i]];
    const who = def.name + (duo ? ' (' + PNAME[i].toLowerCase() + ')' : ' (bé)');
    const names = duo ? '' : [...new Set(p.list.map((c) => c.name))].slice(0, 4).join(', ');
    return `<li class="me p${i}"><span class="pl">${ICONS.fish}</span><span class="av">${avatarSVG(def)}</span>${esc(who)}<small>${p.count} con · ${p.stars} sao${names ? ' · ' + esc(names) : ''}</small></li>`;
  }).join('');
  $('res-list').hidden = false;
  $('res-music').hidden = true;
  app.scene = 'fishEnd';
  fview.clear();
  for (const ch of app.kidChars) ch.setFacing('camera');
  go('results', { focus: '[data-act=again]' });
}

function updateFishEnd(dt) {
  const wide = innerWidth / innerHeight > 1.34;
  const fx = wide ? 3.0 : 0;
  cam.position.set(fx, 1.9, 6.6);
  cam.lookAt(fx, 1.2, -1);
  setFov(56);
  for (const ch of app.kidChars) ch.animate(dt, { mode: 'cheer' });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: (Math.random() - 0.5) * 7, y: 6, z: 0, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}

// ================= Màn Đồi Golf =================
// Đánh golf bằng tay không (bản 2.1 — cách nhận đơn giản): ĐƯA TAY LÊN CAO RỒI VUNG XUỐNG THẬT NHANH là đánh.
// Một tay hay hai tay, đứng quay mặt hay đứng nghiêng đều được. Vung càng nhanh bóng bay càng xa.
// Lên green thì game đổi sang gậy gạt: bé lắc tay nhẹ một cái là bóng lăn. Game tự chọn gậy.
// Ở chế độ camera người lớn vẫn bấm OK (giữ rồi thả) để đánh giúp được.
// Lời nhắc theo tình huống: t, s[0] khi chơi bằng camera; t2, s[1] khi chơi bằng bàn phím / remote
const GPROMPT = {
  ready: { t: 'Đưa tay lên cao rồi vung thật nhanh!', t2: 'Sẵn sàng đánh!', s: ['Một tay hay hai tay đều được · nghiêng người để chỉnh hướng', 'Bấm ◀ ▶ để ngắm, giữ OK để lấy đà'] },
  down: { t: 'Vung xuống thật nhanh!', s: ['Vung càng nhanh, bóng bay càng xa', ''] },
  back: { t: 'Thả ra để đánh!', s: ['Thả phím OK để đánh', 'Thả phím (hoặc bấm OK lần nữa) để đánh'] },
  putt: { t: 'Lên green rồi! Vung nhẹ thôi', t2: 'Lên green rồi! Gạt nhẹ thôi', s: ['Lắc tay nhẹ một cái là bóng lăn', 'Bấm ◀ ▶ để ngắm, giữ OK để lấy đà'] },
  puttBack: { t: 'Thả ra để gạt!', s: ['Thả phím OK để gạt', 'Thả phím (hoặc bấm OK lần nữa) để gạt'] },
  bigger: { t: 'Đưa tay lên cao hơn rồi vung nhé!', s: ['Tay lên ngang đầu rồi vung xuống thật nhanh', ''], alert: true },
  assist: { t: 'Để tớ đánh giúp nhé!', s: ['Hoặc bé vung thử lần nữa nào', ''], alert: true },
};
const CLUB_HINT = { wood: 'vung mạnh, bóng bay xa', iron: 'vung vừa sức', wedge: 'bóng bay bổng lên cao', sand: 'vung mạnh cho bóng ra khỏi cát', putter: 'gạt nhẹ cho bóng lăn' };
const gkeys = [null, null];
const newGK = () => ({ charge: -1, held: false, t0: 0, shot: null, aimStep: 0 });
const ghud = { p: [{}, {}] };
const gbt = {};
const golfPow = (v, putt) => { // tốc độ tay nhanh nhất của cú vung (thân/giây) → lực 0..1, thấp vẫn có tác dụng, cao thì bão hoà dần
  const K = ARM_SENS[settings.sens] || 1, v0 = (putt ? 0.35 : 1.0) * K, v1 = (putt ? 3.2 : 9.0) * K;
  const p = clamp((v - v0) / (v1 - v0), 0.03, 1);
  return 1 - Math.pow(1 - p, 1.6);
};

function setupGolf() {
  resetTerrainView();
  bend.uBendY.value = 0; // sân golf phẳng, nhìn xa không bị cong xuống
  app.dance = null; app.danceRun = false; app.fish = null; app.fishRun = false;
  syncWorld();
  const n = nPlayers();
  const guide = settings.tutorial === '1' && !app.golfSeen[app.mode];
  const start = (storage.get('ddcv.golfNext', 0) | 0) % HOLE_COUNT;
  app.golf = new Golf({ players: n, length: settings.length, difficulty: settings.diff, start, guide, seed: (Math.random() * 1e9) | 0 });
  app.golfRun = false; app.golfEndT = 0;
  view.clear();
  if (view.start) view.start.visible = false;
  clearStage();
  const pdefs = [app.chars[app.charSel[0]]];
  if (n === 2) pdefs.push(app.chars[app.charSel[1]]);
  app.kidChars = pdefs.map((def, i) => {
    const ch = charObj(def, '#g' + i);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(n === 2, PCOLOR[i]);
    ch.root.position.set(i ? 1.5 : -1.5, 0, 0.6);
    ch.root.rotation.y = 0;
    stage.add(ch.root);
    return ch;
  });
  app.backChars = [];
  gview.setup(app.golf, app.kidChars, n === 2 ? PCOLOR : [0xffd23f], camMode());
  gview.buildHole(app.golf.hole, app.golf.D);
  gkeys[0] = newGK(); gkeys[1] = newGK();
  for (const q of app.gseq) q.sync = true;
  app.scene = 'golf';
  app.pauseReason = null;
  app.absentT = 0;
  sparkle.clear(); puffs.clear(); confetti.clear();
  setupGolfHUD();
}

function startGolfRound() {
  app.prep = null;
  app.countT = 0;
  go('golf');
  app.golfRun = true;
  for (const q of app.gseq) q.sync = true;
  sound.startMusic('golf');
  const G = app.golf, H = G.hole;
  gbanner('flag', `Hố ${H.id} · ${H.name} — par ${H.par}, ${H.len} m`, 3200);
  if (camMode()) setTimeout(() => { if (app.golf === G && app.screen === 'golf') gshout('Vung tay không — đừng cầm gậy thật nhé!', 2400); }, 600);
  sound.play('go');
}

// phím trong màn golf: ◀ ▶ ngắm, giữ OK lấy đà rồi thả (hoặc bấm OK hai lần)
function golfKey(k, repeat, down = true) {
  const G = app.golf;
  if (!G || !app.golfRun || G.phase !== 'aim') return;
  const i = G.turn, K = gkeys[i];
  const ok = k === 'ok' || k === 'boost' || k === 'up';
  if (!down) { // thả phím
    if (ok && K.held && K.charge >= 0.25) golfFire(i);
    K.held = false;
    return;
  }
  if (k === 'left' || k === 'right') { if (K.charge < 0) K.aimStep += (k === 'left' ? -1 : 1) * 0.045; return; }
  if (!ok || repeat) return;
  if (K.charge < 0) { K.charge = 0; K.held = true; sound.play('move'); }
  else golfFire(i);
}
function golfFire(i) {
  const K = gkeys[i];
  if (K.charge < 0) return;
  K.shot = { q: fpow(K.charge) };
  K.charge = -1; K.held = false;
  gview.release(i);
}

// tư thế, cú vung của bé i (camera, điện thoại hoặc bàn phím) → input cho luật golf
function golfInput(i, dt) {
  const G = app.golf, K = gkeys[i];
  if (K.charge >= 0) { K.charge += dt; gview.charge(i, fpow(K.charge)); }
  const keyShot = K.shot, keyAim = K.aimStep, charging = K.charge >= 0, keyPow = charging ? fpow(K.charge) : null;
  K.shot = null; K.aimStep = 0;
  if (!camMode()) return { present: true, noAssist: true, shot: keyShot, aimStep: keyAim, busy: charging, live: false, hands: null, side: 0, pow: keyPow, phase: charging ? 'back' : 'ready' };
  // chơi bằng camera: bé đưa tay lên cao rồi vung xuống nhanh là đánh; người lớn bấm OK đánh giúp cũng được
  const ctl = app.ctls[i], s = ctl.swing || blankSwing(), q = app.gseq[i];
  app.gpres[i] = ctl.present ? app.gpres[i] + dt : 0;
  let shot = keyShot;
  if (q.sync) { q.n = s.seq; q.sync = false; }
  if (s.seq !== q.n) {
    // chỉ nhận khi bé đã đứng trong khung hình ít nhất 1 giây và tới lượt được một chút (tránh cú vô tình)
    if (!shot && s.seq > q.n && i === G.turn && G.phase === 'aim' && app.gpres[i] >= 1 && G.t >= 0.7) {
      const putt = G.clubFor(G.players[i]) === 'putter';
      if (putt) shot = { q: golfPow(s.kind === 'big' ? s.v * 0.5 : s.v, true), v: s.v, cam: true }; // trên green: cú nào cũng gạt (vung lớn thì nén lực lại một nửa)
      else if (s.kind === 'big') shot = { q: golfPow(s.v, false), v: s.v, cam: true };
      else if (s.v >= 1.5) app.ghint = 0.5; // vung nhanh mà tay chưa lên cao: nửa giây sau bé vẫn không giơ tay lên thì nhắc
    }
    q.n = s.seq;
  }
  if (app.ghint > 0 && i === G.turn) {
    if (shot || s.phase === 'up' || G.phase !== 'aim') app.ghint = 0; // bé đang lấy đà / đã đánh: thôi không nhắc
    else if ((app.ghint -= dt) <= 0) { app.ghint = 0; app.gsmall = 2.2; sound.play('nope'); }
  }
  if (keyAim) app.gaimK[i] = clamp(app.gaimK[i] + keyAim, -0.45, 0.45); // người lớn bấm ◀ ▶ chỉnh hướng giúp
  const lx = ctl.laneX || 0, lean = Math.abs(lx) < 0.25 ? 0 : (lx - Math.sign(lx) * 0.25) / 0.75;
  const busy = charging || s.phase === 'up' || s.phase === 'follow';
  return { present: ctl.present, shot, aimAbs: lean * 0.38 + app.gaimK[i], busy, live: true, hands: s.seen ? { x: s.x, y: s.y } : null, side: s.side, phase: charging ? 'back' : s.phase, pow: keyPow };
}

function gbanner(icon, text, ms = 2400) {
  const el = $('gbanner');
  $('gbanner-ic').innerHTML = ICONS[icon] || '';
  $('gbanner-t').textContent = text;
  el.classList.add('on');
  clearTimeout(gbt.b);
  gbt.b = setTimeout(() => el.classList.remove('on'), ms);
}
function gshout(t, ms = 1300) {
  const el = $('gshout');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(gbt.s);
  gbt.s = setTimeout(() => el.classList.remove('on'), ms);
}
function gresult(e) {
  const el = $('gres');
  el.firstElementChild.textContent = e.label;
  const stars = Array.from({ length: Math.min(5, e.stars) }, () => `<span class="st">${ICONS.star}</span>`).join('');
  let line = `${e.strokes} gậy · par ${e.par} ${stars}`;
  if (e.auto) line += ' <em>Bạn thú giúp</em>';
  el.lastElementChild.innerHTML = line;
  el.classList.toggle('ace', !!e.ace);
  el.classList.add('on');
  clearTimeout(gbt.r);
  gbt.r = setTimeout(() => el.classList.remove('on'), 2600);
}

function setupGolfHUD() {
  const G = app.golf;
  for (let i = 0; i < 2; i++) {
    if (i < G.n) $('gc' + i + '-av').innerHTML = avatarSVG(app.chars[app.charSel[i]]);
    ghud.p[i] = { stars: -1, sub: null, act: null };
  }
  Object.assign(ghud, { hole: null, dist: null, club: null, key: null, demoT: 0, pow: -2, powT: 0, shotQ: null, ideal: null, mini: null });
  for (const id of ['gbanner', 'gshout', 'gres']) $(id).classList.remove('on');
  app.gsmall = 0; app.ghint = 0; app.gassist = false; app.gpres = [0, 0]; app.gaimK = [0, 0];
  updateGolfHUD([], 0);
}

// hình que làm mẫu cú vung golf (đưa tay lên cao bên phải màn hình rồi vung xuống, như bé soi gương)
function golfDemoQ(key, t) {
  const sm = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
  let phi = 0;
  if (key === 'ready' || key === 'bigger') { const u = t % 2.6; phi = u < 0.8 ? 2.1 * sm(u / 0.8) : u < 1.0 ? 2.1 : u < 1.3 ? 2.1 - 4.1 * sm((u - 1.0) / 0.3) : u < 1.9 ? -2.0 : -2.0 + 2.0 * sm((u - 1.9) / 0.6); }
  else if (key === 'down' || key === 'back') { const u = t % 1.6; phi = u < 0.5 ? 2.1 : u < 0.8 ? 2.1 - 4.1 * sm((u - 0.5) / 0.3) : -2.0 + 2.0 * sm((u - 0.8) / 0.8); }
  else if (key === 'putt' || key === 'puttBack') phi = Math.sin(t * 3.2) * 0.42;
  else phi = Math.sin(t * 1.5) * 0.06;
  return { phi, q: { armL: -phi - 0.32, armR: phi - 0.32, elL: 0, elR: 0, bow: 0.25 } };
}
function drawGolfDemo(cv, key, t) {
  const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const { phi, q } = golfDemoQ(key, t);
  const pts = stickPoints(q, w / h);
  drawSkeleton(ctx, pts, BONES, IDX, w, h, { lw: Math.max(4, w / 26), color: '#3a2350', glow: key === 'down' || key === 'back' || key === 'puttBack' ? '#ff5c8a' : '#8fdc7c' });
  // gậy golf nối dài từ hai bàn tay
  const hx = ((pts[5][0] + pts[6][0]) / 2) * w, hy = ((pts[5][1] + pts[6][1]) / 2) * h;
  const L = h * (key === 'putt' || key === 'puttBack' ? 0.24 : 0.3), a = phi + Math.min(0.9, Math.max(-0.9, phi * 0.35));
  const ex = hx + Math.sin(a) * L * (w > h ? 1 : 1), ey = hy + Math.cos(a) * L;
  ctx.strokeStyle = '#8a93a6'; ctx.lineWidth = Math.max(3, w / 48); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.fillStyle = '#3a2350'; ctx.beginPath(); ctx.ellipse(ex, ey, w / 22, w / 34, a, 0, 7); ctx.fill();
}

function golfPromptKey(G, c) {
  if (!app.golfRun || app.screen !== 'golf' || G.phase !== 'aim') return null;
  if (app.gassist) return 'assist';
  if (app.gsmall > 0) return 'bigger';
  const putt = G.clubFor(G.active) === 'putter';
  if (c.phase === 'back') return putt ? 'puttBack' : 'back'; // đang giữ phím OK
  if (camMode() && c.phase === 'up' && !putt) return 'down'; // tay đã lên cao: giờ vung xuống!
  return putt ? 'putt' : 'ready';
}

function updateGolfHUD(inputs, dt) {
  const G = app.golf;
  if (!G || !G.hole) return;
  const keysMode = !camMode(), duo = G.n === 2;
  G.players.forEach((P, i) => {
    const h = ghud.p[i];
    if (P.stars !== h.stars) {
      if (h.stars >= 0) $('gc' + i + '-stars').parentElement.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220 });
      h.stars = P.stars; $('gc' + i + '-stars').textContent = P.stars;
    }
    const over = P.total - P.par;
    const sub = P.holed ? 'Đã vào lỗ ✓' : `Gậy thứ ${P.strokes + 1}` + (P.holes.length ? ` · tổng ${P.total} (${over > 0 ? '+' + over : over === 0 ? 'đúng par' : over})` : '');
    if (sub !== h.sub) { h.sub = sub; $('gc' + i + '-sub').textContent = sub; }
    const act = duo && G.turn === i && G.phase !== 'intro';
    if (act !== h.act) { h.act = act; $('gc' + i).classList.toggle('turn', act); }
  });
  const H = G.hole;
  const ht = `Hố ${G.hi + 1}/${G.count}`;
  if (ht !== ghud.hole) { ghud.hole = ht; $('ghole-t').textContent = ht; }
  const P = G.active, pl = G.phase === 'aim' ? G.plan(P) : null;
  const dist = G.phase === 'intro' ? `${H.name} · par ${H.par}` : `Par ${H.par} · còn ${Math.max(0, Math.round(G.distOf(P)))} m`;
  if (dist !== ghud.dist) { ghud.dist = dist; $('ghole-s').textContent = dist; }
  // gậy đang cầm
  const club = pl ? pl.club : null;
  if (club !== ghud.club) {
    ghud.club = club;
    $('gclub').classList.toggle('on', !!club);
    if (club) { $('gclub-t').textContent = CLUBS[club].name; $('gclub-d').textContent = CLUB_HINT[club]; $('gclub-ic').innerHTML = ICONS.golf; }
  }
  // lời nhắc
  const c = inputs[G.turn] || {};
  const key = golfPromptKey(G, c);
  const mini = !G.guide && G.shots >= 2 && key !== 'assist' && key !== 'bigger';
  const el = $('gp');
  if (key !== ghud.key || mini !== ghud.mini) {
    ghud.key = key; ghud.mini = mini;
    el.classList.toggle('on', !!key);
    if (key) {
      const M = GPROMPT[key];
      const sub = M.s[keysMode ? 1 : 0] || M.s[0];
      el.children[1].children[0].textContent = (keysMode && M.t2) || M.t;
      el.children[1].children[1].textContent = sub;
      el.classList.toggle('alert', !!M.alert);
      el.classList.toggle('mini', mini);
      el.classList.toggle('nodemo', keysMode);
    }
  }
  if (key && !mini && !keysMode) { ghud.demoT += dt; drawGolfDemo(el.firstElementChild, key, ghud.demoT); }
  const gs = gview.golferSide > 0 ? 'r' : 'l'; // người đánh đứng bên phải màn hình thì bảng lời nhắc dời sang trái
  if (document.body.dataset.gside !== gs) document.body.dataset.gside = gs;
  // thanh lực: lúc giữ phím (bàn phím) và ngay sau cú đánh; vạch vàng = lực vừa đẹp để tới lỗ
  ghud.powT = Math.max(0, ghud.powT - dt);
  const live = c.pow != null ? c.pow : null;
  const pw = live != null ? live : ghud.powT > 0 ? ghud.shotQ : null;
  const ideal = live != null && pl ? pl.ideal : ghud.ideal;
  const pk = pw == null ? -1 : Math.round(pw * 100), ik = Math.round((ideal || 0) * 100);
  if (pk !== ghud.pow || ik !== ghud.ik) {
    ghud.pow = pk; ghud.ik = ik;
    $('gpow').classList.toggle('on', pk >= 0);
    if (pk >= 0) { $('gpow-f').style.width = pk + '%'; $('gpow-i').style.left = ik + '%'; $('gpow-t').textContent = `Lực ${pk}%`; }
  }
  app.gsmall = Math.max(0, (app.gsmall || 0) - dt);
}

function handleGolfEvent(e) {
  const G = app.golf;
  gview.onEvent(e);
  const duo = G.n === 2, who = (p) => (duo ? PNAME[p] : 'Bé');
  switch (e.t) {
    case 'hole':
      gbanner('flag', `Hố ${G.order[e.k] + 1} · ${e.name} — par ${e.par}, ${e.len} m`, 3200);
      sound.play('go');
      break;
    case 'turn':
      app.gassist = false; app.gsmall = 0; app.ghint = 0; app.gaimK = [0, 0];
      if (duo) gbanner('golf', `Tới lượt ${who(e.p).toLowerCase()}!`, 1700);
      if (e.club === 'putter' && e.first === false && G.players[e.p].strokes > 0 && e.lie === 'green') gshout(camMode() ? 'Lên green rồi! Vung nhẹ thôi' : 'Lên green rồi! Gạt nhẹ thôi', 1500);
      break;
    case 'shot':
      app.gassist = false;
      ghud.shotQ = e.q; ghud.ideal = e.ideal; ghud.powT = 2.4;
      sound.play(e.club === 'putter' ? 'tap' : 'whack');
      if (gkeys[e.p] && gkeys[e.p].charge >= 0) gkeys[e.p].charge = -1;
      if (e.assist || e.cam) gview.release(e.p); // nhận cú vung của bé: nhân vật vung trọn cú ngay
      if (e.assist) gshout('Tớ đánh giúp nè!', 1200);
      else if (e.cam) gshout('Đã nhận cú vung!', 1000);
      else if (e.club !== 'putter' && e.q >= 0.97) gshout('Vung mạnh quá!', 900);
      if (camMode() && G.guide === false && e.stroke === 1 && G.hi === 0 && !app.golfSeen[app.mode]) app.golfSeen[app.mode] = true;
      break;
    case 'land': sound.play(e.s === 'sand' ? 'sandhit' : e.s === 'green' ? 'thud' : 'thud'); break;
    case 'bounce': if (e.v > 3) sound.play('thud'); break;
    case 'water': sound.play('splash'); gbanner('fish', 'Ùm! Bóng xuống nước — đặt lại trên bờ nhé', 2300); break;
    case 'out': sound.play('oops'); gbanner('flag', 'Bóng bay ra ngoài sân — đặt lại trong sân nhé', 2300); break;
    case 'lip': sound.play('lip'); gshout('Suýt vào!', 1100); break;
    case 'rest': {
      const d = Math.round(e.d);
      if (e.d <= G.D.gimme) break;
      const t = e.s === 'sand' ? 'Bóng vào bãi cát rồi!' : e.s === 'green' && e.club !== 'putter' ? 'Lên green rồi!' : e.club === 'putter' ? (d <= 1 ? 'Sát lỗ rồi!' : `Còn ${d} m`) : `Bay ${Math.round(e.len)} m · còn ${d} m`;
      gshout(t, 1500);
      break;
    }
    case 'rollIn': if (e.gimme) gshout('Sát lỗ rồi, bóng tự lăn vào!', 1500); else if (e.auto) gshout('Để tớ giúp đưa bóng vào lỗ nhé!', 1800); break;
    case 'holed': {
      sound.play('cup');
      setTimeout(() => sound.play(e.ace ? 'finish' : 'yay'), 250);
      gresult(e);
      const ch = app.kidChars[e.p];
      if (ch) ch.express('wide', 'happy', 0, 1.6);
      const n = e.ace ? 90 : e.stars >= 4 ? 60 : 36;
      confetti.emit(n, { x: G.hole.cupX, y: 3.2, z: G.hole.cupZ - 1.5, spread: 2.6, speed: 3.6, up: 2.6, life: 2.2, size: 0.13, gravity: 4, drag: 1.3, colors: CONFETTI });
      break;
    }
    case 'holeEnd': break;
    case 'assistSoon': app.gassist = true; break;
    case 'guideDone': app.golfSeen[app.mode] = true; break;
    case 'end':
      app.golfRun = false;
      app.golfEndT = 0.0001;
      storage.set('ddcv.golfNext', (G.order[G.count - 1] + 1) % HOLE_COUNT);
      for (let i = 0; i < 4; i++) confetti.emit(40, { x: G.hole.cupX + (Math.random() - 0.5) * 8, y: 6, z: G.hole.cupZ, spread: 5, speed: 5, up: 3, life: 2.6, size: 0.32, gravity: 4, drag: 1.2, colors: CONFETTI });
      sound.play('finish');
      break;
    default: break;
  }
}

const GNOINP = { present: true, shot: null, busy: false, live: false, hands: null, side: 0, pow: null, noAssist: true };
function updateGolfScene(dt, now) {
  const G = app.golf;
  if (!G) return;
  const useCam = camMode();
  const here = activeCtls().every((c) => c.present);
  setFov(innerWidth / innerHeight < 1.4 ? 60 : 54);
  // tự tạm dừng khi không thấy bé hoặc mất điện thoại
  if (app.screen === 'golf' && app.golfRun && useCam && !app.pauseReason) {
    const lost = app.mode === 'phone' && (!host.connected || now - app.lastCtlAt > 2500);
    if (lost) pauseRace('phone');
    else if (!here) { app.absentT += dt; if (app.absentT > 1.8) pauseRace('absent'); }
    else app.absentT = 0;
  }
  if (app.pauseReason) {
    if (app.pauseReason !== 'manual') {
      const okNow = here && (app.mode !== 'phone' || (host.connected && now - app.lastCtlAt < 1000));
      app.backT = okNow ? app.backT + dt : 0;
      if (app.backT > 0.8) resumeRace();
    }
    gview.update(0, app.time, [], cam);
    return;
  }
  if (app.screen === 'prep') updatePrep(dt);
  const live = app.golfRun && app.screen === 'golf';
  const inputs = [];
  for (let i = 0; i < G.n; i++) inputs.push(live ? golfInput(i, dt) : GNOINP);
  if (live) for (const e of G.update(dt, inputs)) handleGolfEvent(e);
  if (app.golfEndT > 0) { app.golfEndT += dt; if (app.golfEndT > 2.2 && app.screen === 'golf') showGolfResults(); }
  gview.update(dt, app.time, inputs, cam);
  if (app.screen === 'golf') updateGolfHUD(inputs, dt);
}

function showGolfResults() {
  const G = app.golf, P = G.players, duo = G.n === 2;
  $('res-medal').innerHTML = ICONS.golf;
  $('res-medal').style.background = '#2fb36a';
  const overTxt = (p) => { const o = p.total - p.par; return o === 0 ? 'đúng par' : o > 0 ? `hơn par ${o}` : `dưới par ${-o}`; };
  const holes = (p) => p.holes.map((h) => `Hố ${h.idx + 1}: ${h.strokes} gậy`).join(' · ');
  if (duo) {
    const s = P.map((p) => p.stars);
    $('res-title').textContent = s[0] === s[1] ? 'Hai bé đánh golf ngang tài!' : `${PNAME[s[0] > s[1] ? 0 : 1]} nhiều sao hơn!`;
    $('res-sub').textContent = `Đã chơi ${G.count} hố · ${PNAME[0]}: ${P[0].total} gậy · ${PNAME[1]}: ${P[1].total} gậy`;
    $('res-stats').innerHTML = tileD('star', P[0].stars, 'sao của bé trái') + tileD('star', P[1].stars, 'sao của bé phải') + tileD('golf', P[0].aces + P[1].aces, 'cú một gậy vào lỗ');
  } else {
    const p = P[0];
    $('res-title').textContent = p.total - p.par <= 0 ? 'Bé đánh golf giỏi quá!' : 'Bé đánh xong cả sân rồi!';
    $('res-sub').textContent = `${G.count} hố · tổng ${p.total} gậy (${overTxt(p)})` + (p.aces ? ` · ${p.aces} cú một gậy vào lỗ!` : '');
    $('res-stats').innerHTML = tileD('star', p.stars, 'ngôi sao') + tileD('golf', p.total, 'gậy') + tileD('ruler', p.longest ? Math.round(p.longest) + ' m' : '—', 'cú xa nhất');
  }
  $('res-list').innerHTML = P.map((p, i) => {
    const def = app.chars[app.charSel[i]];
    const nm = def.name + (duo ? ' (' + PNAME[i].toLowerCase() + ')' : ' (bé)');
    return `<li class="me p${i}"><span class="pl">${ICONS.golf}</span><span class="av">${avatarSVG(def)}</span>${esc(nm)}<small>${p.stars} sao · ${esc(holes(p))}</small></li>`;
  }).join('');
  $('res-list').hidden = false;
  $('res-music').hidden = true;
  app.scene = 'golfEnd';
  const H = G.hole;
  app.kidChars.forEach((ch, i) => { ch.root.position.set(H.cupX + (G.n === 2 ? (i ? 1.0 : -1.0) : 0) + 1.6, 0, H.cupZ + 1.2); ch.root.rotation.y = 0; ch.setFacing('camera'); });
  go('results', { focus: '[data-act=again]' });
}

function updateGolfEnd(dt) {
  const G = app.golf;
  if (!G || !G.hole) return;
  const H = G.hole, wide = innerWidth / innerHeight > 1.34;
  const fx = H.cupX + 1.6 + (wide ? 3.0 : 0);
  cam.position.set(fx, 1.9, H.cupZ + 7.8);
  cam.lookAt(fx, 1.0, H.cupZ);
  setFov(56);
  gview.update(dt, app.time, [], cam);
  cam.position.set(fx, 1.9, H.cupZ + 7.8);
  cam.lookAt(fx, 1.0, H.cupZ);
  for (const ch of app.kidChars) ch.animate(dt, { mode: 'cheer' });
  if (Math.random() < dt * 2.5) confetti.emit(16, { x: H.cupX + (Math.random() - 0.5) * 7, y: 6, z: H.cupZ, spread: 3, speed: 3, up: 1, life: 2.6, size: 0.3, gravity: 3.5, drag: 1.4, colors: CONFETTI });
}

// ================= Màn Tập động tác =================
// Bạn thú làm mẫu từng động tác (kèm hình que mẫu), nhân vật của bé bắt chước bé, máy chấm từng động tác;
// tập xong (hoặc bỏ qua) thì sang chọn màn chơi. Chơi bằng bàn phím: chỉ hiện bảng phím.
const KEY_ROWS = [
  { m: 'lr', icon: 'leanL', t: 'Nghiêng · đổi làn', k1: '◀ ▶', k2: ['A D', '◀ ▶'] },
  { m: 'jump', icon: 'jump', t: 'Bật nhảy', k1: '▲', k2: ['W', '▲'] },
  { m: 'crouch', icon: 'crouch', t: 'Ngồi xổm · chui cổng', k1: '▼', k2: ['S', '▼'] },
  { m: 'hands', icon: 'hands', t: 'Giơ tay · tăng tốc', k1: 'OK', k2: ['E', 'Enter'] },
  { m: 'run', icon: 'run', t: 'Chạy', note: 'Tự chạy khi đua · bấm liên tục khi nhảy múa' },
];
const KEY_ROW_OF = { left: 'lr', right: 'lr', jump: 'jump', crouch: 'crouch', hands: 'hands', run: 'run' };
const kbds = (s) => s.split(' ').map((x) => `<kbd>${esc(x)}</kbd>`).join('');

function startTut() {
  const keysMode = app.mode === 'keys';
  app.flow = 'play';
  app.tutSeen[app.mode] = true;
  app.tut = {
    keys: keysMode, n: keysMode ? 0 : nPlayers(), phase: keysMode ? 'keys' : 'steps',
    i: 0, t: 0, doneT: 0, s: [{}, {}], ok: [false, false], res: TUT_STEPS.map(() => [false, false]),
    endT: 0, demoT: 0, cheer: [0, 0], fx: [{ hop: 0, hopV: 0 }, { hop: 0, hopV: 0 }], sub: null, tip: null, cap: '', krow: '',
  };
  setupTutScene();
  document.body.dataset.tut = app.tut.phase;
  if (keysMode) renderTutKeys();
  else { requestCalibration(); renderTutStep(); }
  go('tut', { focus: keysMode ? '.tut-keys [data-act=tut-go]' : '[data-act=tut-next]' });
}

function setupTutScene() {
  resetTerrainView();
  const U = app.tut, duo = U.n === 2;
  clearStage();
  applyWorld();
  view.clear();
  if (view.start) view.start.visible = false;
  const kidDefs = [];
  for (let i = 0; i < U.n; i++) kidDefs.push(app.chars[app.charSel[i]]);
  // bạn làm mẫu: một bạn thú khác với nhân vật của bé
  const demoDef = ['gau', 'khung', 'tho', 'meo'].map((id) => CHARACTERS.find((c) => c.id === id)).find((d) => d && !kidDefs.includes(d)) || CHARACTERS[0];
  U.demo = charObj(demoDef, '#td');
  U.demo.setFacing('camera'); U.demo.setMarker(false); U.demo.setTag(null);
  U.demo.root.rotation.y = 0;
  stage.add(U.demo.root);
  U.podium = null;
  if (duo) { // 2 bé: bạn làm mẫu đứng trên bục ở giữa, phía sau
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.32, 40), soft(0xff8a1c));
    base.position.y = 0.16;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 40), gloss(0xffd23f));
    top.position.y = 0.33;
    g.add(base, top);
    g.position.set(0, 0, -3);
    stage.add(g);
    U.podium = g;
  }
  U.kids = kidDefs.map((def, i) => {
    const ch = charObj(def, '#t' + i);
    ch.setFacing('camera'); ch.setTag(null); ch.setMarker(duo, PCOLOR[i]);
    ch.root.rotation.y = 0;
    stage.add(ch.root);
    return ch;
  });
  app.scene = 'tut';
  sparkle.clear(); puffs.clear(); confetti.clear();
}

function renderTutStep() {
  const U = app.tut, st = TUT_STEPS[U.i];
  $('tut-card').classList.remove('done');
  $('tut-ic').innerHTML = ICONS[st.icon];
  $('tut-n').textContent = `Động tác ${U.i + 1}/${TUT_STEPS.length} · ${st.use}`;
  $('tut-title').textContent = st.title;
  setTutSub(st.sub, false);
  $('tut-bar').style.width = '0%';
  for (const i of [0, 1]) $('tw' + i).classList.remove('ok');
  $('tut-steps').innerHTML = TUT_STEPS.map((x, k) => {
    const cls = k < U.i ? (U.res[k].slice(0, U.n).every(Boolean) ? 'ok' : 'miss') : k === U.i ? 'on' : '';
    return `<i class="${cls}">${ICONS[x.icon]}</i>`;
  }).join('');
  $('tut-me-l').textContent = U.n === 2 ? 'Hai bé' : 'Bé';
  U.demoT = 0;
}

function setTutSub(text, tip) {
  const U = app.tut;
  if (U.sub === text && U.tip === tip) return;
  U.sub = text; U.tip = tip;
  const el = $('tut-sub');
  el.textContent = text;
  el.classList.toggle('tip', tip);
}

function tutPraise(text) {
  const el = $('tut-praise');
  el.textContent = text;
  el.classList.remove('on');
  void el.offsetWidth; // chạy lại hiệu ứng
  el.classList.add('on');
}

// chấm động tác đang tập
function updateTut(dt) {
  const U = app.tut;
  if (!U || U.phase !== 'steps') return;
  if (U.doneT > 0) { U.doneT -= dt; if (U.doneT <= 0) tutNext(false); return; }
  const st = TUT_STEPS[U.i], n = U.n;
  const cs = app.ctls.slice(0, n);
  const here = cs.every((c) => c.present);
  if (here || st.id === 'stand') U.t += dt; // bé chưa đứng vào khung hình thì chưa tính giờ
  let all = true, prog = 0;
  for (let i = 0; i < n; i++) {
    const c = app.ctls[i];
    if (!U.s[i].init) U.s[i] = { init: true, j0: c.jumpSeq, b0: c.boostSeq };
    const pass = U.t > (st.min || 0.4) && st.check(c, U.s[i], dt);
    if (st.id === 'stand') U.ok[i] = pass;
    else if (pass && !U.ok[i]) { U.ok[i] = true; U.cheer[i] = 0.9; if (n === 2) sound.play('select'); }
    $('tw' + i).classList.toggle('ok', U.ok[i]);
    prog += U.ok[i] ? 1 : (st.prog ? clamp(st.prog(c, U.s[i], app.pts[i]), 0, 1) : 0);
    if (!U.ok[i]) all = false;
  }
  $('tut-bar').style.width = Math.round((all ? 1 : prog / n) * 100) + '%';
  let sub = st.sub, tip = false;
  if (!here) { sub = n === 2 ? hintDuo() : HINTS.noperson; tip = true; }
  else if (st.id === 'stand') { const bad = cs.find((c) => HINTS[c.hint]); if (bad) { sub = HINTS[bad.hint]; tip = true; } }
  else if (U.t > 6 && st.tip) { sub = st.tip; tip = true; } // làm mãi chưa được: hiện mẹo
  if (all) {
    for (let i = 0; i < n; i++) U.res[U.i][i] = true;
    U.doneT = 1.2;
    $('tut-card').classList.add('done');
    tutPraise(pick(PRAISE));
    sound.play('good');
    U.kids.forEach((ch, i) => {
      U.cheer[i] = 1.1;
      const q = ch.root.position;
      sparkle.emit(18, { x: q.x, y: 1.4, z: q.z, speed: 4, up: 2, life: 0.8, size: 0.6, gravity: 3, colors: theme().sparkle });
    });
  } else if (st.id !== 'stand' && U.t > 14) { // vẫn chưa được: động viên rồi sang động tác tiếp
    for (let i = 0; i < n; i++) U.res[U.i][i] = U.ok[i];
    U.doneT = 1.8;
    sub = 'Không sao đâu, mình tập động tác tiếp nhé!'; tip = true;
  }
  setTutSub(sub, tip);
}

function tutNext(manual) {
  const U = app.tut;
  if (!U || U.phase !== 'steps') return;
  if (manual) for (let i = 0; i < U.n; i++) U.res[U.i][i] = U.res[U.i][i] || U.ok[i];
  U.i++; U.t = 0; U.doneT = 0; U.s = [{}, {}]; U.ok = [false, false];
  if (U.i >= TUT_STEPS.length) finishTut(); else renderTutStep();
}

function finishTut() {
  const U = app.tut, n = U.n, total = TUT_STEPS.length;
  U.phase = 'done';
  U.endT = 0;
  document.body.dataset.tut = 'done';
  const cnt = [0, 1].map((i) => U.res.filter((r) => r[i]).length);
  $('tut-list').innerHTML = TUT_STEPS.map((x, k) => `<i class="${U.res[k].slice(0, n).every(Boolean) ? 'ok' : ''}">${ICONS[x.icon]}</i>`).join('');
  $('tut-done-t').textContent = n === 2 ? 'Hai bé đã sẵn sàng!' : 'Bé đã sẵn sàng!';
  $('tut-done-s').textContent = n === 2
    ? `Bé trái làm được ${cnt[0]}/${total}, bé phải ${cnt[1]}/${total} động tác. Mình chọn màn chơi nhé!`
    : `Bé làm được ${cnt[0]}/${total} động tác. Mình chọn màn chơi nhé!`;
  sound.play('yay');
  ui.setFocus(document.querySelector('.tut-done [data-act=tut-go]'), false);
}

function renderTutKeys() {
  const duo = nPlayers() === 2;
  $('tut-ktab').innerHTML = KEY_ROWS.map((r) => {
    const keys = r.note ? `<small>${esc(r.note)}</small>` : duo ? `<small>Bé trái</small>${kbds(r.k2[0])}<small>Bé phải</small>${kbds(r.k2[1])}` : kbds(r.k1);
    return `<div data-m="${r.m}"><span class="ic">${ICONS[r.icon]}</span><b>${esc(r.t)}</b><span class="k">${keys}</span></div>`;
  }).join('');
}

// hình que mẫu (khung bên trái, cạnh hình que của bé)
function drawTutDemo(d) {
  const cv = $('tut-demo'), ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.strokeStyle = 'rgba(58,35,80,.25)';
  ctx.lineWidth = Math.max(2, w / 110);
  ctx.setLineDash([w / 30, w / 45]);
  ctx.beginPath(); ctx.moveTo(w * 0.14, h * GROUND_Y); ctx.lineTo(w * 0.86, h * GROUND_Y); ctx.stroke();
  ctx.restore();
  if (!d) return;
  drawSkeleton(ctx, stickPoints(d.q, w / h), BONES, IDX, w, h, { lw: Math.max(4, w / 55), color: '#3a2350', glow: '#ffd23f' });
  if (d.cap !== app.tut.cap) { app.tut.cap = d.cap; $('tut-cap').textContent = d.cap; }
}

function updateTutScene(dt) {
  const U = app.tut;
  if (!U) return;
  if (app.screen === 'tut') updateTut(dt);
  if (!T.holdDemo) U.demoT += dt; // holdDemo: chỉ dùng khi chụp ảnh kiểm thử
  // bố cục: bạn làm mẫu bên trái, nhân vật của bé bên phải (2 bé: hai bên, bạn làm mẫu đứng bục ở giữa);
  // hai khung hình que nằm cạnh nhau ở giữa phía dưới
  const duo = U.n === 2, sw = Math.sin(app.time * 0.2) * 0.12;
  const D = duo ? 4.4 : 3.9, fov = 50;
  const half = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (innerWidth / innerHeight) * D; // nửa bề ngang nhìn thấy
  const sx = Math.min(2.0, half * 0.64);
  cam.position.set(sw, 1.49, D);
  cam.lookAt(sw, 1.49, 0);
  setFov(fov);
  if (duo) U.demo.root.position.set(0, 0.35, -3);
  else U.demo.root.position.set(-sx, 0, 0);
  U.kids.forEach((ch, i) => ch.root.position.set(duo && i === 0 ? -sx : sx, 0, 0));
  // bạn thú làm mẫu
  let id = null, t = U.demoT;
  if (U.phase === 'steps') id = TUT_STEPS[U.i].id;
  else if (U.phase === 'keys') {
    id = KEY_DEMO[Math.floor(U.demoT / KEY_SLOT) % KEY_DEMO.length];
    t = U.demoT % KEY_SLOT;
    const row = KEY_ROW_OF[id];
    if (row !== U.krow) {
      U.krow = row;
      for (const el of document.querySelectorAll('#tut-ktab > div')) el.classList.toggle('on', el.dataset.m === row);
    }
  }
  const d = id ? demoFrame(id, t) : null;
  U.demo.root.position.y += d ? d.y : 0;
  // quay mặt về phía người xem (khi chạy thì quay nghiêng để thấy rõ gối và tay)
  const faceYaw = (ch) => Math.atan2(cam.position.x - ch.root.position.x, cam.position.z - ch.root.position.z);
  const dyaw = faceYaw(U.demo) + (id === 'run' ? 0.65 : 0);
  U.demo.animate(dt, Object.assign(d ? d.anim : { mode: 'clap' }, { yaw: dyaw }));
  if (!U.keys && app.screen === 'tut') drawTutDemo(d);
  // nhân vật của bé bắt chước bé: giơ tay, nghiêng, ngồi, bật nhảy, chạy
  U.kids.forEach((ch, i) => {
    const c = danceInput(i, dt), fx = U.fx[i];
    if (c.jumped && fx.hop <= 0) { fx.hopV = 3.4; fx.hop = 0.001; }
    if (fx.hop > 0) { fx.hopV -= 13 * dt; fx.hop = Math.max(0, fx.hop + fx.hopV * dt); }
    ch.root.position.y = fx.hop;
    const yaw = faceYaw(ch);
    if (U.phase === 'done' || U.cheer[i] > 0) { U.cheer[i] = Math.max(0, U.cheer[i] - dt); ch.animate(dt, { mode: 'cheer', yaw }); return; }
    if (!c.present) { ch.animate(dt, { mode: 'idle', yaw }); return; }
    if (c.run > 0.4 && !c.crouch && fx.hop <= 0) { ch.animate(dt, { mode: 'run', speed: 3 + c.run * 6, yaw: yaw - Math.sign(ch.root.position.x || 1) * 0.65 }); return; }
    const [aL, aR] = armAngles(app.pts[i]);
    ch.animate(dt, {
      mode: 'dance', beat: app.time * 1.4, energy: clamp(c.run * 1.3, 0.08, 1), yaw,
      armL: aL, armR: aR, lean: c.laneX, squat: c.crouch ? 1 : 0, handsUp: c.handsUp, air: fx.hop > 0.05,
    });
  });
  if (U.phase === 'done') {
    U.endT += dt;
    if (Math.random() < dt * 2.5) confetti.emit(14, { x: (Math.random() - 0.5) * 7, y: 5.5, z: -0.5, spread: 3, speed: 3, up: 1, life: 2.4, size: 0.28, gravity: 3.5, drag: 1.4, colors: CONFETTI });
    if (U.endT > 5.5 && app.screen === 'tut') gotoWorlds(); // tự sang chọn màn chơi
  }
}

// ---------------- Cảnh menu ----------------
function updateLineup(dt) {
  const t = app.time;
  // các bạn thú đứng to ở giữa màn hình, lần lượt vẫy tay chào; thỉnh thoảng cùng nhảy cẫng lên
  cam.position.set(Math.sin(t * 0.2) * 0.35, 1.38, 5.4);
  cam.lookAt(0, 1.16, 0);
  setFov(56);
  const all = t % 10 > 8.6;
  const waver = Math.floor(t / 1.9) % 4;
  CHARACTERS.forEach((d, i) => {
    const ch = app.charCache.get(d.id);
    if (ch) ch.animate(dt, { mode: all ? 'cheer' : i === waver ? 'wave' : 'idle', yaw: -(i - 1.5) * 0.14 });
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
  const vis = ['race', 'dance', 'fish', 'golf', 'prep', 'pause'].includes(app.screen);
  const n = nPlayers();
  if (app.mode === 'local' && (vis || app.screen === 'camera') && app.ptsDirty) {
    if (app.screen === 'camera') drawFrame($('cam-cv'), true);
    if (vis) drawFrame($('pose-cv'), true);
  } else if (app.mode === 'local' && app.screen === 'camera' && detector.video) drawFrame($('cam-cv'), true);
  if (app.mode === 'phone' && vis && app.ptsDirty) drawFrame($('pose-cv'), false);
  if (app.screen === 'tut' && app.tut && !app.tut.keys && app.ptsDirty) drawFrame($('tut-me'), app.mode === 'local');
  app.ptsDirty = false;
  const cs = app.ctls.slice(0, n);
  const seen = cs.filter((c) => c.present).length;
  if (app.screen === 'camera') {
    let h = '';
    if (detector.video) {
      if (seen < n) h = n === 2 ? (seen === 1 ? `Thấy 1/2 bé — ${hintDuo()}` : 'Thấy 0/2 bé — hai bé cùng đứng vào khung hình') : HINTS.noperson;
      else { const bad = cs.find((c) => HINTS[c.hint]); h = bad ? HINTS[bad.hint] : (n === 2 ? 'Thấy cả hai bé rồi!' : 'Thấy bé rồi!'); }
    }
    $('cam-hint').textContent = h;
  }
  if (app.screen === 'tut' && app.tut && !app.tut.keys) { // dòng chữ dưới khung hình que của bé
    const t = n === 2 ? seeDuo(seen, cs) : seen ? (cs[0].fullBody ? 'Thấy bé ✓' : 'Lùi ra xa chút') : 'Chưa thấy bé';
    if (t !== app.tut.see) { app.tut.see = t; $('tut-see').textContent = t; }
  }
  if (!vis) return;
  const lbl = n === 2 ? seeDuo(seen, cs) : (seen ? (cs[0].fullBody ? 'Thấy bé ✓' : 'Lùi ra xa chút') : 'Không thấy bé');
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
const FWD = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.0001, (now - last) / 1000));
  last = now;
  app.time += dt;
  pollLocal(now);
  updatePoseBox();
  // (bản 2.4: bỏ con trỏ bàn tay trong menu — chọn bằng remote, bàn phím, chuột, chạm màn hình hoặc điện thoại)
  if (app.scene === 'lineup') updateLineup(dt);
  else if (app.scene === 'chars') updateCharsScene(dt);
  else if (app.scene === 'race') updateRaceScene(dt, now);
  else if (app.scene === 'podium') updatePodium(dt);
  else if (app.scene === 'dance') updateDanceScene(dt, now);
  else if (app.scene === 'danceEnd') updateDanceEnd(dt);
  else if (app.scene === 'fish') updateFishScene(dt, now);
  else if (app.scene === 'fishEnd') updateFishEnd(dt);
  else if (app.scene === 'golf') updateGolfScene(dt, now);
  else if (app.scene === 'golfEnd') updateGolfEnd(dt);
  else if (app.scene === 'tut') updateTutScene(dt);
  // lấp lánh bay lên quanh sân khấu
  if (theme().ambient === 'sparkle' && Math.random() < dt * 5) {
    sparkle.emit(1, { x: (Math.random() - 0.5) * 14, y: 0.4 + Math.random() * 4, z: -1 - Math.random() * 6, spread: 0.2, speed: 0.3, up: 0.6, life: 1.8, size: 0.4, gravity: -0.25, drag: 0.4, colors: theme().sparkle });
  }
  // tuyết rơi lất phất quanh camera (Núi Tuyết)
  if (theme().ambient === 'snow') {
    app.snowAcc = Math.min(4, (app.snowAcc || 0) + dt * (quality === 'high' ? 34 : 16));
    while (app.snowAcc >= 1) {
      app.snowAcc -= 1;
      puffs.emit(1, { x: cam.position.x + (Math.random() - 0.5) * 36, y: cam.position.y - 1 + Math.random() * 9, z: cam.position.z - 4 - Math.random() * 58, spread: 0.1, speed: 0.4, up: -0.7, life: 3.2, size: 0.13 + Math.random() * 0.1, gravity: 0.6, drag: 0.3, colors: [0xffffff, 0xf2f8ff] });
    }
  }
  // bong bóng nổi lên quanh camera (Đại Dương)
  if (theme().ambient === 'bubbles' && Math.random() < dt * 9) {
    puffs.emit(1, { x: cam.position.x + (Math.random() - 0.5) * 28, y: 0.2 + Math.random() * 2, z: cam.position.z - 5 - Math.random() * 45, spread: 0.1, speed: 0.2, up: 1.4, life: 3.4, size: 0.34, gravity: -0.7, drag: 0.2, colors: [0xffffff, 0xd9f7ff] });
  }
  sparkle.update(dt); puffs.update(dt); confetti.update(dt);
  FWD.set(0, 0, -1).applyQuaternion(cam.quaternion);
  world.lookBack = FWD.z > 0.15;
  if (view.banners) for (const b of view.banners) b.rotation.y = world.lookBack ? Math.PI : 0;
  if (app.scene !== 'race') setZVig(0);
  if (app.beatChk && app.beatChk.songTime) updateBeatViz();
  world.update(dt, app.scene === 'golf' || app.scene === 'golfEnd' ? gview.focusZ : cam.position.z, app.time);
  T.frames++;
  if (!T.skipRender) drawScene();
  // tự giảm độ phân giải nếu máy yếu (chế độ Tự động)
  if (settings.quality === 'auto' && ((app.scene === 'race' && app.screen === 'race') || (app.scene === 'dance' && app.screen === 'dance') || (app.scene === 'fish' && app.screen === 'fish') || (app.scene === 'golf' && app.screen === 'golf'))) {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 2.5) {
      const fps = fpsN / fpsAcc;
      fpsAcc = 0; fpsN = 0;
      // máy không đủ nhanh: tắt ánh sáng và hiệu ứng trước, rồi giảm độ phân giải, vẫn chậm thì tắt bóng đổ thật
      if (fps < 44 && fxOn()) { fxAuto = false; applyFx(); }
      else if (fps < 38 && pixelScale > 0.7) { pixelScale = Math.max(0.7, pixelScale - 0.1); applyPixelRatio(); }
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
  applyFx();
  drawScene();
  setLoad(1, 'Sẵn sàng!');
  await sleep(250);
  const m = storage.get('ddcv.mode', '');
  if (m === 'keys' || PREVIEW) setMode('keys');
  go('title');
  updateFsUI();
  sound.unlock();
  requestAnimationFrame(frame);
}
boot().catch((e) => { setLoad(1, 'Có lỗi khi khởi động: ' + (e && e.message ? e.message : e)); console.error(e); });

// Móc kiểm thử (dùng khi tự động kiểm tra game)
Object.assign(T, {
  app, settings, act, handleKey, detector, host, trackers, tracker: trackers[0], world, rview, sview, keys, post, drawScene,
  setCtl(s, i = 0) { app.ctls[i] = Object.assign(blankCtl(), s); app.lastCtlAt = performance.now(); },
  finishNow() { if (app.race) app.race.players.forEach((P, i) => { P.d = app.race.length - 2 - i * 2; }); },
  renderer, cam, stage, charObj, CHARACTERS,
  danceSeek(b) { if (app.dance) { app.danceT = b * app.dance.spb; sound.danceResync(); } },
  startTut, TUT_STEPS, sound, fview, arms, gview, swings,
});
Object.defineProperties(T, { fxOn: { get: () => fxOn() }, view: { get: () => view }, zombies: { get: () => app.zombies }, quality: { get: () => quality }, fps: { get: () => fpsT }, dance: { get: () => app.dance }, tut: { get: () => app.tut }, fish: { get: () => app.fish }, golf: { get: () => app.golf } });
