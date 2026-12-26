// Thế giới đường đua theo chủ đề: Cầu Vồng, Đại Dương, Vũ Trụ.
// Mỗi chủ đề có bầu trời, ánh sáng, nền, đường, cảnh vật, sinh vật chuyển động và luật chơi riêng.
// Phong cách: hoạt hình 3D mềm — khối bo tròn, bề mặt mịn, bóng đổ mềm, viền sáng, màu chuyển mượt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, matte, glow, glass, basic, makeSoft, shade, ball, lumpy, merged, starGeometry, textTexture, blobTexture, shadowize, rim, clock, bend, hi, BEND_PARS, bendCode, bendUniforms, emitBlend, fxU } from './materials.js';
import { Glows } from './fx.js';
import { rng, clamp, damp } from '../shared/util.js';
import { buildPond } from './pond.js';
import { makeBabyDino, animateBaby, BABY_LOOKS, makeLongNeck, animateLongNeck, LONGNECK_LOOKS, makePterosaur, animatePterosaur, PTERO_LOOKS } from './dinos.js';
import { buildSnow } from './snow.js';
import { buildStreet } from './street.js';
import { SKI } from './ski.js';
import { SKATE } from './skate.js';

export const LANE_W = 2.4;
export const LANES = [-LANE_W, 0, LANE_W];
export const TRACK_W = LANE_W * 3;
const SPAN = 260; // độ dài một vòng cảnh vật (lặp lại)
const TRACK_TILE = 8;
const GROUND_TILE = 24;
export const RAINBOW = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];
const W = 0xffffff;

// light: hemi [trời, đất, mức cao, mức thấp] · sun [màu, cao, thấp] · kick: đèn hắt từ phía trước · rim: viền sáng
// env: [đỉnh, chân trời, mặt đất, cường độ] — bầu sáng bao quanh dùng cho phản chiếu (mức cao)
export const THEMES = {
  rainbow: {
    id: 'rainbow', name: 'Cầu Vồng', cloudShade: [0x2a3a78, 0.2], twist: 'Nhảy qua khúc gỗ, chui cổng kẹo',
    sky: [0x3fa2ff, 0x9fd8ff, 0xffe9f2], fog: [0xfde6f0, 80, 260],
    light: { hemi: [0xfff8ee, 0x9fe38a, 0.5, 2.1], sun: [0xfff0d2, 2.1, 1.9], kick: [0xffc4dc, 0.7], rim: [0xfff6e6, 0.5], env: [0x7cc4ff, 0xfff3ea, 0x9fdc86, 0.4] },
    skyFx: { mode: 0, sun: [-0.29, 0.24, -0.93], sunCol: 0xfff0b0, glow: 1.0 },
    lanes: ['#ffa9c4', '#ffdf85', '#9fe6cb'], curb: [0xff5c8a, 0xffffff], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#3d8bfd', '#ff5c8a'], balloons: RAINBOW,
    puff: { colors: [0xfff6ea, 0xffeef6], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0xffc2dc],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'race', ambient: null,
  },
  ocean: {
    id: 'ocean', name: 'Đại Dương', twist: 'Giẫm lên bong bóng để bay thật cao',
    sky: [0x0a62b0, 0x1c93cf, 0x7fe3dd], fog: [0x5fcbd8, 40, 190],
    light: { hemi: [0xd6f8ff, 0x35a3bd, 0.6, 2.2], sun: [0xe8fdff, 1.8, 1.6], kick: [0x8feaff, 0.7], rim: [0xc8f8ff, 0.65], env: [0x2f9fe0, 0xbff3f0, 0xe9d9a4, 0.46] },
    skyFx: { mode: 1, sun: [0.1, 0.95, -0.3], sunCol: 0xc8fbff, glow: 0.7 },
    lanes: ['#96e6dc', '#ffe6a6', '#ffbccb'], curb: [0x2bb3c0, 0xffffff], arch: [0xff7a8a, 0xffa26b, 0xffd166, 0x7bdff2, 0x6fa8ff, 0xb388eb], foot: 0xff8fb1,
    star: [0xff8a5c, 0xc8431c], banner: ['#1c8ec9', '#ff7a8a'], balloons: [0x9fe8ff, 0xc9f4ff, 0x7bdff2, 0xffffff],
    puff: { colors: [0xffffff, 0xd9f7ff], gravity: -3 }, sparkle: [0xffffff, 0xbdf3ff, 0xffd9a8],
    physics: { grav: 17, jumpV: 7.6 }, bounces: true, music: 'ocean', ambient: 'bubbles',
  },
  space: {
    id: 'space', name: 'Vũ Trụ', twist: 'Nhảy thật cao, rơi thật chậm',
    sky: [0x090a2c, 0x1b1650, 0x4a2c7a], fog: [0x54398c, 80, 255],
    light: { hemi: [0xd6daff, 0x8272c0, 0.8, 2.15], sun: [0xfff1d2, 2.4, 2.0], kick: [0xff9ed8, 0.9], rim: [0x9fe4ff, 0.7], env: [0x5a5ab8, 0xb79be6, 0xa59cd6, 0.5] },
    skyFx: { mode: 2, sun: [0.32, 0.26, -0.91], sunCol: 0x9fc8ff, glow: 0.5 },
    lanes: ['#c4b0ff', '#93e4ff', '#ffb2e2'], curb: [0x7df9ff, 0x5a4bd1], arch: [0x7df9ff, 0xff9ed8, 0xb69cff, 0xfff38a, 0x7df9ff, 0xff9ed8], foot: 0xb69cff,
    star: [0x8ff6ff, 0x2a9ac0], banner: ['#5a4bd1', '#ff6fb5'], balloons: [0x7df9ff, 0xff9ed8, 0xfff38a, 0xb69cff],
    puff: { colors: [0xe9e4ff, 0xcfd6ff], gravity: -0.5 }, sparkle: [0x8ff6ff, 0xffffff, 0xff9ed8],
    physics: { grav: 11, jumpV: 6.9 }, bounces: false, music: 'space', ambient: null, trackGlow: 0.16,
  },
  // Sân Khấu Nhảy: sân khấu ngoài trời lúc hoàng hôn, đèn màu nhảy theo nhạc
  dance: {
    id: 'dance', name: 'Sân Khấu Nhảy', twist: 'Nhảy theo nhạc, làm theo bạn thú, nhạc dừng thì đứng im!', stage: true,
    sky: [0x1f1a66, 0x7a4fd0, 0xffa3c8], fog: [0xc690e6, 45, 190],
    light: { hemi: [0xffe6f6, 0x6a5aa8, 0.8, 2.0], sun: [0xffd6ea, 2.1, 1.7], kick: [0x7df9ff, 1.2], rim: [0xffd0f0, 0.75], env: [0x5a4ab8, 0xffb3dd, 0x6a5aa0, 0.5] },
    skyFx: { mode: 2, sun: [-0.35, 0.1, -0.93], sunCol: 0xffc2dc, glow: 1.1 },
    lanes: ['#ffa9c4', '#ffdf85', '#9fe6cb'], curb: [0xff5c8a, 0xffffff], arch: [0xff5c8a, 0xffd23f, 0x7df9ff], foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#9b5de5', '#ff5c8a'], balloons: RAINBOW,
    puff: { colors: [0xfff6ea, 0xffeef6], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0xff9ed8, 0x7df9ff],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'menu', ambient: 'sparkle',
  },
  // Chạy Trốn Zombie: thị trấn mùa thu lúc hoàng hôn, đàn zombie kẹo dẻo đuổi phía sau
  zombie: {
    id: 'zombie', name: 'Trốn Zombie', twist: 'Chạy thật nhanh, đừng để zombie đuổi kịp!', chase: true,
    sky: [0x2a1f66, 0x9a5cc0, 0xffa877], fog: [0xc58bb5, 60, 230],
    light: { hemi: [0xffe6cf, 0x6a5a9a, 0.75, 2.05], sun: [0xffc38a, 2.0, 1.8], kick: [0xb08cff, 0.85], rim: [0xffb27a, 0.7], env: [0x4a3c96, 0xffb48c, 0x6a5a90, 0.46] },
    skyFx: { mode: 2, sun: [0.3, 0.12, -0.95], sunCol: 0xffb27a, glow: 1.1 },
    lanes: ['#c3b1ea', '#ffd49a', '#a9dfc8'], curb: [0xff8c1a, 0x5a4a8a], arch: [0xff8c1a, 0xb98cff, 0x7ad86a, 0xffd23f, 0xff8c1a, 0xb98cff], foot: 0x7b4fd8,
    star: [0xffd23f, 0xd98a00], banner: ['#7b4fd8', '#ff8c1a'], balloons: [0xff8c1a, 0xb98cff, 0x7ad86a, 0xffd23f],
    puff: { colors: [0xf0e6ff, 0xffe6d2], gravity: 0 }, sparkle: [0xffd23f, 0xffffff, 0xff8c1a, 0xb98cff],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'zombie', ambient: 'sparkle',
  },
  // Hồ Câu Cá: hồ nước trong giữa đồng cỏ buổi sáng — không có đường đua, bé đứng trên cầu gỗ
  fish: {
    id: 'fish', name: 'Hồ Câu Cá', twist: 'Vung tay quăng cần, phao chìm thì giật, quay tay kéo cá!', flat: true, fish: true,
    sky: [0x3f9cf5, 0x9ad8ff, 0xfff0d0], fog: [0xe2f4ff, 70, 250],
    light: { hemi: [0xfffbea, 0x8fd08a, 0.55, 2.1], sun: [0xfff2cf, 2.2, 1.9], kick: [0xbfe9ff, 0.6], rim: [0xfff6e0, 0.5], env: [0x7cc4ff, 0xfff3ea, 0x8fd08a, 0.45] },
    skyFx: { mode: 0, sun: [0.38, 0.3, -0.87], sunCol: 0xfff0b0, glow: 1.0 },
    lanes: ['#ffa9c4', '#ffdf85', '#9fe6cb'], curb: [0x3d8bfd, 0xffffff], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#1c8ec9', '#ff8a5c'], balloons: RAINBOW,
    puff: { colors: [0xffffff, 0xd9f7ff], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0x9fe8ff],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'pond', ambient: null,
  },
  // Đồi Golf: sân golf thu nhỏ giữa đồi cỏ buổi sáng — không có đường đua, mỗi hố dựng riêng (golfview.js)
  golf: {
    id: 'golf', name: 'Đồi Golf', twist: 'Đưa tay lên cao rồi vung thật nhanh để đánh bóng vào lỗ!', flat: true, golf: true,
    sky: [0x3c9bf5, 0x9fd9ff, 0xfff3d6], fog: [0xe4f5ff, 90, 300],
    light: { hemi: [0xfffbea, 0x8fd08a, 0.55, 2.1], sun: [0xfff2cf, 2.2, 1.9], kick: [0xbfe9ff, 0.6], rim: [0xfff6e0, 0.5], env: [0x7cc4ff, 0xfff3ea, 0x8fd08a, 0.45] },
    skyFx: { mode: 0, sun: [-0.42, 0.34, -0.84], sunCol: 0xfff0b0, glow: 1.0 },
    lanes: ['#ffa9c4', '#ffdf85', '#9fe6cb'], curb: [0x3d8bfd, 0xffffff], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#2f9e57', '#ff8a5c'], balloons: RAINBOW,
    puff: { colors: [0xffffff, 0xeaffea], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0xa8f0a0],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'golf', ambient: null,
  },
  // Thung Lũng Khủng Long: rừng dương xỉ, hồ nước, núi lửa hiền lành phía xa; bạn khủng long chạy cùng bé.
  // Vật cản riêng: thân cây đổ (nhảy), dây leo (ngồi xuống), tảng đá / ổ trứng (né), vũng bùn (lội vào thì chậm lại)
  dino: {
    id: 'dino', name: 'Thung Lũng Khủng Long', cloudShade: [0x24405a, 0.2], twist: 'Nhảy qua thân cây, ngồi xuống chui dây leo, tránh vũng bùn!', mud: true,
    sky: [0x3c9ff0, 0xa4dcf8, 0xfff0c6], fog: [0xe6f2d4, 70, 250],
    light: { hemi: [0xfffbe6, 0x82c46a, 0.55, 2.1], sun: [0xfff0cc, 2.2, 1.9], kick: [0xffd9a0, 0.65], rim: [0xfff4dc, 0.5], env: [0x6fbff0, 0xfff1d8, 0x86c870, 0.42] },
    skyFx: { mode: 0, sun: [0.36, 0.27, -0.89], sunCol: 0xfff0b0, glow: 1.0 },
    lanes: ['#f6c48a', '#ffe2a2', '#c6e89c'], curb: [0x5fb54a, 0xfff1cf], arch: [0x5fbf4a, 0xffb347, 0xffd23f, 0x4fc2a6, 0x8bd450, 0xff8a5c], foot: 0xa9b07c,
    archFoot: [0xb7ad97, 0x8fbf6a],
    star: [0xffd23f, 0xd98a00], banner: ['#2f9e57', '#ff8a3d'], balloons: [0x8bd450, 0xffb347, 0xff8a5c, 0x5ec8e8, 0xffd23f],
    puff: { colors: [0xfff3dc, 0xf0e2c0], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0xb8f07a],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'dino', ambient: null, journey: true,
  },
  // Núi Tuyết (bản 2.6): trượt tuyết đổ dốc giữa rừng thông, nhà gỗ mái tuyết. Không chia 3 làn — một đường trượt rộng, bé
  // nghiêng người để lượn tự do qua các cổng cờ (luật ở ski.js, vật trên đường ở skiview.js, cảnh vật ở snow.js).
  snow: {
    id: 'snow', name: 'Núi Tuyết', cloudShade: [0x3a5fa8, 0.22], twist: 'Nghiêng người để lượn qua cổng cờ, bật nhảy qua ụ tuyết!', ski: true,
    sky: [0x2f7fe6, 0x8ecbfb, 0xe9f5ff], fog: [0xe9f5ff, 85, 270],
    light: { hemi: [0xf4f9ff, 0xa9c6ee, 0.58, 2.0], sun: [0xfff1d6, 2.15, 1.85], kick: [0xcfe6ff, 0.55], rim: [0xffffff, 0.5], env: [0x6fb6f6, 0xeef7ff, 0xc4daf6, 0.46] },
    skyFx: { mode: 0, sun: [-0.4, 0.3, -0.87], sunCol: 0xfff2c0, glow: 1.0 },
    lanes: ['#e6f0fc', '#ffffff', '#dcebfb'], curb: [0xff5c5c, 0x3d8bfd], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#1c6fd0', '#ff5c5c'], balloons: [0xff5c5c, 0x3d8bfd, 0xffd23f, 0xffffff, 0x35c46a],
    puff: { colors: [0xffffff, 0xe6f2ff], gravity: 2.5 }, sparkle: [0xffffff, 0xcfeaff, 0xffe066],
    physics: { grav: 24, jumpV: 8.2 }, bounces: false, music: 'snow', ambient: 'snow',
  },
  // Phố Ván Trượt (bản 2.7): trượt ván trên phố đi bộ ngày hội. Cùng kiểu "trượt" với Núi Tuyết (ski: lượn tự do, không chia làn)
  // nhưng phải chạy tại chỗ để đẩy ván, phố có lên dốc xuống dốc; 2 bé chơi chung một con phố (shared). Luật ở skate.js, vật trên
  // đường ở skiview.js, cảnh vật ở street.js.
  skate: {
    id: 'skate', name: 'Phố Ván Trượt', cloudShade: [0x33415f, 0.2], twist: 'Chạy tại chỗ để đẩy ván, nghiêng người lượn qua cọc tiêu, nhảy lên thanh sắt!', ski: true, skate: true, shared: true,
    sky: [0x2f86ea, 0x93cffb, 0xffeed2], fog: [0xf3ecdf, 80, 265],
    light: { hemi: [0xfff6e6, 0xa9aec6, 0.58, 2.05], sun: [0xffeacc, 2.2, 1.9], kick: [0xffd9b0, 0.6], rim: [0xfff4e0, 0.5], env: [0x6fb4f4, 0xfff2de, 0xb9bdd2, 0.44] },
    skyFx: { mode: 0, sun: [0.38, 0.3, -0.87], sunCol: 0xfff0b8, glow: 1.0 },
    lanes: ['#75819f', '#8490ae', '#75819f'], curb: [0xff5c5c, 0xffffff], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0xd98a00], banner: ['#ff7a1a', '#2f7bff'], balloons: [0xff5c5c, 0x3d8bfd, 0xffd23f, 0x35c46a, 0xff8ad1],
    puff: { colors: [0xf4ead8, 0xdcd6cc], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0x7fd4ff],
    physics: { grav: 24, jumpV: 8.2 }, bounces: false, music: 'skate', ambient: null,
  },
};
// Hành trình khủng long: vùng Hồ Cổ Dài (nhiều hồ, nhiều khủng long cổ dài, trời trong) và vùng Núi Lửa (hoàng hôn, núi lửa gần,
// nhiều tảng đá). Dùng chung cảnh vật / vật cản với màn khủng long (base), chỉ đổi trời, ánh sáng, nền và độ dày cảnh vật (zone).
THEMES.dinoLake = {
  ...THEMES.dino, id: 'dinoLake', base: 'dino', zone: 1, name: 'Hồ Cổ Dài', journey: false,
  sky: [0x3f9cf5, 0x9fe0ff, 0xe6fbff], fog: [0xdff3fb, 75, 255],
  light: { hemi: [0xf6fbff, 0x7cc4a0, 0.55, 2.1], sun: [0xfff6e0, 2.2, 1.9], kick: [0xbfe9ff, 0.65], rim: [0xf0fbff, 0.5], env: [0x6fc4f4, 0xeaf8ff, 0x86c8a0, 0.44] },
  skyFx: { mode: 0, sun: [-0.3, 0.3, -0.9], sunCol: 0xfff4c0, glow: 1.0 },
  lanes: ['#f6c48a', '#ffe8b0', '#b8e6c8'],
};
THEMES.dinoVolcano = {
  ...THEMES.dino, id: 'dinoVolcano', base: 'dino', zone: 2, name: 'Núi Lửa', journey: false,
  sky: [0x4c5fd0, 0xf0a3b6, 0xffcf92], fog: [0xf2d4c4, 60, 235],
  light: { hemi: [0xffe8d6, 0x8a7d6a, 0.62, 2.0], sun: [0xffcb94, 2.1, 1.8], kick: [0xff9a6a, 0.8], rim: [0xffc08a, 0.65], env: [0x6a6ac0, 0xffc4a4, 0x9a8a70, 0.45] },
  skyFx: { mode: 2, sun: [0.42, 0.13, -0.9], sunCol: 0xffb27a, glow: 1.1 },
  lanes: ['#f6b98a', '#ffd9a0', '#e3c48e'], curb: [0xff8a3d, 0xfff1cf], banner: ['#c0503a', '#ff8a3d'],
};
export const THEME_IDS = ['rainbow', 'ocean', 'space', 'dance', 'zombie', 'fish', 'golf', 'dino', 'snow', 'skate'];
const DANCE_BPM = 112;

export function canvasTex(w, h, draw, repeat = true) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// đốm màu mềm, lặp liền mép (để hoạ tiết nền không lộ đường nối)
function blotch(c, w, h, x, y, r, rgb, a) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
    const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
  }
}

export const GROUND = {
  // cỏ dài quanh sân golf: xanh đậm hơn đường cỏ ngắn, có đốm và ngọn cỏ
  golf(c, w, h) {
    c.fillStyle = '#6cc25a'; c.fillRect(0, 0, w, h);
    const R = rng(23);
    for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '92,176,78' : '132,214,108', 0.5);
    for (let i = 0; i < 300; i++) blotch(c, w, h, R() * w, R() * h, 3 + R() * 6, R() < 0.5 ? '84,168,70' : '160,228,128', 0.55);
    const fl = ['255,255,255', '255,241,166', '255,214,232'];
    for (let i = 0; i < 26; i++) blotch(c, w, h, R() * w, R() * h, 4, fl[i % fl.length], 0.85);
  },
  // đáy hồ: cát xanh ngọc, có đốm rêu và sỏi (nhìn xuyên qua mặt nước)
  fish(c, w, h) {
    c.fillStyle = '#2f93b3'; c.fillRect(0, 0, w, h);
    const R = rng(17);
    for (let i = 0; i < 60; i++) blotch(c, w, h, R() * w, R() * h, 40 + R() * 80, R() < 0.5 ? '36,120,150' : '92,190,200', 0.5);
    for (let i = 0; i < 90; i++) blotch(c, w, h, R() * w, R() * h, 5 + R() * 9, R() < 0.5 ? '226,214,170' : '60,150,120', 0.5);
  },
  rainbow(c, w, h) {
    c.fillStyle = '#84d862'; c.fillRect(0, 0, w, h);
    const R = rng(5);
    for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '112,200,84' : '164,232,120', 0.5);
    for (let i = 0; i < 260; i++) blotch(c, w, h, R() * w, R() * h, 4 + R() * 7, R() < 0.5 ? '104,196,80' : '182,240,134', 0.55);
    const fl = ['255,255,255', '255,209,227', '255,241,166', '226,208,255'];
    for (let i = 0; i < 40; i++) blotch(c, w, h, R() * w, R() * h, 5, fl[i % fl.length], 0.9);
  },
  ocean(c, w, h) {
    c.fillStyle = '#f2e0ae'; c.fillRect(0, 0, w, h);
    const R = rng(8);
    for (let i = 0; i < 60; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 80, R() < 0.5 ? '226,202,146' : '255,243,208', 0.5);
    // gợn cát lượn sóng
    c.lineWidth = 5; c.lineCap = 'round';
    for (let k = 0; k < 16; k++) {
      const y0 = (k + 0.5) * (h / 16), ph = R() * 6;
      c.strokeStyle = k % 2 ? 'rgba(255,248,224,0.5)' : 'rgba(214,186,128,0.4)';
      c.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin((x / w) * Math.PI * 4 + ph) * 7; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    const sh = ['255,255,255', '255,201,217', '255,217,168', '191,238,230'];
    for (let i = 0; i < 26; i++) blotch(c, w, h, R() * w, R() * h, 5, sh[i % sh.length], 0.9);
  },
  dance(c, w, h) {
    c.fillStyle = '#7cc96a'; c.fillRect(0, 0, w, h);
    const R = rng(15);
    for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '104,190,90' : '150,220,120', 0.5);
    for (let i = 0; i < 240; i++) blotch(c, w, h, R() * w, R() * h, 4 + R() * 7, R() < 0.5 ? '96,180,84' : '170,232,130', 0.55);
    const fl = ['255,255,255', '255,209,227', '255,241,166', '226,208,255', '160,240,255'];
    for (let i = 0; i < 50; i++) blotch(c, w, h, R() * w, R() * h, 5, fl[i % fl.length], 0.9);
  },
  zombie(c, w, h) { // cỏ mùa thu, lá rụng cam vàng
    c.fillStyle = '#74ad66'; c.fillRect(0, 0, w, h);
    const R = rng(17);
    for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '98,152,88' : '146,196,112', 0.5);
    const lv = ['255,150,60', '255,198,84', '222,110,64', '196,150,255'];
    for (let i = 0; i < 170; i++) blotch(c, w, h, R() * w, R() * h, 4 + R() * 6, lv[i % lv.length], 0.78);
  },
  space(c, w, h) {
    c.fillStyle = '#b6afd8'; c.fillRect(0, 0, w, h);
    const R = rng(11);
    for (let i = 0; i < 60; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 80, R() < 0.5 ? '160,150,206' : '208,202,236', 0.5);
    for (let i = 0; i < 220; i++) blotch(c, w, h, R() * w, R() * h, 3 + R() * 6, R() < 0.5 ? '150,140,198' : '214,208,240', 0.6);
    for (let i = 0; i < 9; i++) { // hố nhỏ: lòng tối, bờ sáng
      const x = R() * w, y = R() * h, r = 14 + R() * 22;
      blotch(c, w, h, x - r * 0.12, y - r * 0.14, r * 1.25, '226,220,246', 0.6);
      blotch(c, w, h, x, y, r, '120,108,176', 0.75);
    }
  },
  // Thung Lũng Khủng Long: cỏ rừng, đốm đất nâu, hoa nhỏ và hàng dấu chân khủng long ba ngón
  dino(c, w, h) {
    c.fillStyle = '#7cc062'; c.fillRect(0, 0, w, h);
    const R = rng(29);
    for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '100,174,82' : '150,208,106', 0.5);
    for (let i = 0; i < 22; i++) blotch(c, w, h, R() * w, R() * h, 16 + R() * 28, '190,156,104', 0.4);
    for (let i = 0; i < 240; i++) blotch(c, w, h, R() * w, R() * h, 3 + R() * 6, R() < 0.5 ? '86,158,72' : '170,226,122', 0.55);
    const fl = ['255,255,255', '255,214,120', '255,182,204'];
    for (let i = 0; i < 24; i++) blotch(c, w, h, R() * w, R() * h, 4, fl[i % fl.length], 0.85);
    c.fillStyle = 'rgba(80,118,58,0.42)';
    for (let t = 0; t < 2; t++) {
      let x = 170 + R() * (w - 340), y = 50 + R() * 40;
      const a = (R() - 0.5) * 0.7;
      for (let k = 0; k < 5; k++) { dinoPrint(c, x + (k % 2 ? 11 : -11) * Math.cos(a), y, -a); x += Math.sin(a) * 74; y += Math.cos(a) * 74; }
    }
  },
};
GROUND.dinoLake = GROUND.dino;
// Núi Tuyết: tuyết xốp ngoài đường trượt — trắng ngả xanh, chỗ trũng xanh hơn, lấm tấm hạt sáng
GROUND.snow = (c, w, h) => {
  c.fillStyle = '#dfeaf8'; c.fillRect(0, 0, w, h);
  const R = rng(41);
  for (let i = 0; i < 64; i++) blotch(c, w, h, R() * w, R() * h, 40 + R() * 80, R() < 0.5 ? '186,208,238' : '248,252,255', 0.5);
  for (let i = 0; i < 150; i++) blotch(c, w, h, R() * w, R() * h, 5 + R() * 10, R() < 0.6 ? '255,255,255' : '176,200,234', 0.45);
  for (let i = 0; i < 110; i++) blotch(c, w, h, R() * w, R() * h, 1.8, '255,255,255', 1);
};
// Phố Ván Trượt: bãi cỏ công viên sau các dãy nhà, lối đi lát đá sáng màu
GROUND.skate = (c, w, h) => {
  c.fillStyle = '#a5d486'; c.fillRect(0, 0, w, h);
  const R = rng(45);
  for (let i = 0; i < 60; i++) blotch(c, w, h, R() * w, R() * h, 34 + R() * 70, R() < 0.5 ? '142,200,112' : '188,226,150', 0.5);
  for (let i = 0; i < 14; i++) blotch(c, w, h, R() * w, R() * h, 26 + R() * 40, '236,226,206', 0.7);
  for (let i = 0; i < 180; i++) blotch(c, w, h, R() * w, R() * h, 3 + R() * 6, R() < 0.5 ? '126,186,100' : '206,236,170', 0.5);
  for (let i = 0; i < 36; i++) blotch(c, w, h, R() * w, R() * h, 3.4, ['255,255,255', '255,214,90', '255,150,190'][i % 3], 0.9);
};
// vùng Núi Lửa: cỏ úa vàng, đá sẫm, sỏi cam ấm, dấu chân khủng long
GROUND.dinoVolcano = (c, w, h) => {
  c.fillStyle = '#a3b664'; c.fillRect(0, 0, w, h);
  const R = rng(37);
  for (let i = 0; i < 70; i++) blotch(c, w, h, R() * w, R() * h, 30 + R() * 70, R() < 0.5 ? '140,160,88' : '186,190,110', 0.5);
  for (let i = 0; i < 26; i++) blotch(c, w, h, R() * w, R() * h, 16 + R() * 30, R() < 0.6 ? '150,128,112' : '196,150,104', 0.45);
  for (let i = 0; i < 220; i++) blotch(c, w, h, R() * w, R() * h, 3 + R() * 6, R() < 0.5 ? '128,150,80' : '206,206,132', 0.5);
  for (let i = 0; i < 30; i++) blotch(c, w, h, R() * w, R() * h, 4, i % 2 ? '255,170,90' : '255,214,140', 0.8);
  c.fillStyle = 'rgba(100,92,60,0.4)';
  for (let t = 0; t < 2; t++) {
    let x = 170 + R() * (w - 340), y = 50 + R() * 40;
    const a = (R() - 0.5) * 0.7;
    for (let k = 0; k < 5; k++) { dinoPrint(c, x + (k % 2 ? 11 : -11) * Math.cos(a), y, -a); x += Math.sin(a) * 74; y += Math.cos(a) * 74; }
  }
};
// dấu chân khủng long ba ngón (vẽ trên nền)
function dinoPrint(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.ellipse(0, 6, 6.5, 7.5, 0, 0, 7); c.fill();
  for (const t of [-0.55, 0, 0.55]) { c.save(); c.rotate(t); c.beginPath(); c.ellipse(0, -9, 3, 7.5, 0, 0, 7); c.fill(); c.restore(); }
  c.restore();
}

// tô khối cho hình vẽ 2D ở xa: sáng phía trên-trái, tối dần phía dưới-phải
function shadeDisc(c, x, y, r) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,10,60,0.42)');
  c.fillStyle = g; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
}

const SPRITES = {
  // mặt trời tròn mỉm cười, có quầng sáng
  rainbow(c) {
    const g = c.createRadialGradient(128, 128, 30, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,248,190,1)'); g.addColorStop(0.5, 'rgba(255,232,120,1)');
    g.addColorStop(0.53, 'rgba(255,236,150,0.55)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.save(); c.beginPath(); c.arc(128, 128, 66, 0, 7); c.clip();
    const s = c.createRadialGradient(104, 100, 6, 128, 128, 70);
    s.addColorStop(0, 'rgba(255,255,255,0.55)'); s.addColorStop(0.6, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,150,40,0.3)');
    c.fillStyle = s; c.fillRect(0, 0, 256, 256); c.restore();
    c.fillStyle = '#d98f2c';
    c.beginPath(); c.arc(106, 120, 9, 0, 7); c.arc(150, 120, 9, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(109, 117, 3, 0, 7); c.arc(153, 117, 3, 0, 7); c.fill();
    c.strokeStyle = '#d98f2c'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(128, 132, 26, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,130,140,.7)';
    c.beginPath(); c.arc(90, 144, 10, 0, 7); c.arc(166, 144, 10, 0, 7); c.fill();
  },
  // cá voi xanh mỉm cười bơi đằng xa
  ocean(c) {
    c.fillStyle = '#4f9fe0';
    c.beginPath(); c.moveTo(196, 126); c.quadraticCurveTo(232, 96, 250, 62); c.quadraticCurveTo(228, 82, 212, 80);
    c.quadraticCurveTo(226, 60, 214, 40); c.quadraticCurveTo(196, 78, 176, 108); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(112, 132, 100, 62, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(112, 132, 100, 62, 0, 0, 7); c.clip();
    c.fillStyle = '#d6efff'; c.beginPath(); c.ellipse(96, 196, 120, 56, 0, 0, 7); c.fill();
    const g = c.createLinearGradient(0, 70, 0, 196);
    g.addColorStop(0, 'rgba(190,240,255,0.55)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,40,110,0.35)');
    c.fillStyle = g; c.fillRect(0, 60, 256, 150);
    c.restore();
    c.fillStyle = '#3f8bcc'; c.beginPath(); c.ellipse(124, 164, 22, 11, 0.5, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(58, 118, 12, 0, 7); c.fill();
    c.fillStyle = '#2b1d3a'; c.beginPath(); c.arc(56, 119, 7.5, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(59, 116, 2.6, 0, 7); c.fill();
    c.strokeStyle = '#2b4f7a'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(50, 140, 18, 0.15 * Math.PI, 0.7 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,150,170,.75)'; c.beginPath(); c.arc(80, 146, 9, 0, 7); c.fill();
  },
  // Mặt Trăng tròn cười tít mắt
  zombie(c) {
    const g = c.createRadialGradient(128, 128, 50, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,246,210,0.9)'); g.addColorStop(0.55, 'rgba(255,238,200,0.32)'); g.addColorStop(1, 'rgba(255,230,190,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill();
    c.fillStyle = 'rgba(226,196,136,0.55)';
    for (const [x, y, r] of [[92, 96, 11], [166, 152, 9], [156, 92, 7], [104, 170, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.save(); c.beginPath(); c.arc(128, 128, 70, 0, 7); c.clip(); shadeDisc(c, 128, 128, 70); c.restore(); // chỉ tô bóng trong đĩa trăng
    c.strokeStyle = '#b8863a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(106, 126, 10, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke();
    c.beginPath(); c.arc(150, 126, 10, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke();
    c.beginPath(); c.arc(128, 136, 18, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,150,170,.6)'; c.beginPath(); c.arc(90, 146, 9, 0, 7); c.arc(166, 146, 9, 0, 7); c.fill();
  },
  // Trái Đất mỉm cười nhìn từ Mặt Trăng
  space(c) {
    const g = c.createRadialGradient(128, 128, 80, 128, 128, 126);
    g.addColorStop(0, 'rgba(140,210,255,.7)'); g.addColorStop(1, 'rgba(140,200,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#4aa3ff'; c.beginPath(); c.arc(128, 128, 86, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(128, 128, 86, 0, 7); c.clip();
    c.fillStyle = '#6fdc8c';
    c.beginPath(); c.ellipse(86, 84, 40, 26, -0.4, 0, 7); c.fill();
    c.beginPath(); c.ellipse(184, 176, 44, 26, 0.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(60, 186, 26, 16, 0.2, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath(); c.ellipse(168, 76, 34, 9, -0.2, 0, 7); c.fill();
    c.beginPath(); c.ellipse(92, 214, 30, 8, 0.1, 0, 7); c.fill();
    shadeDisc(c, 128, 128, 86);
    c.restore();
    c.fillStyle = '#1d3b6b';
    c.beginPath(); c.arc(106, 124, 8, 0, 7); c.arc(150, 124, 8, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(109, 121, 2.6, 0, 7); c.arc(153, 121, 2.6, 0, 7); c.fill();
    c.strokeStyle = '#1d3b6b'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(128, 136, 24, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,150,170,.75)';
    c.beginPath(); c.arc(88, 146, 10, 0, 7); c.arc(168, 146, 10, 0, 7); c.fill();
  },
};
SPRITES.dino = SPRITES.dinoLake = SPRITES.dinoVolcano = SPRITES.snow = SPRITES.skate = SPRITES.rainbow; // mặt trời tròn mỉm cười
// ---------- phông nền nhiều lớp ở xa (vẽ trên canvas, quấn quanh camera) ----------
// đường viền nhấp nhô lặp liền mép theo chiều ngang (tổng các sóng sin có số chu kỳ nguyên)
function ridge(seed, waves) {
  const R = rng(seed);
  const ph = waves.map(() => R() * Math.PI * 2);
  return (u) => waves.reduce((s, [k, a], i) => s + a * Math.sin(u * Math.PI * 2 * k + ph[i]), 0);
}
// dải đồi/núi: đỉnh cao base + f(u) pixel tính từ đáy; tô dốc màu theo các mốc [vị trí 0..1 từ đỉnh, màu]
function hills(c, w, h, f, base, stops, rim) {
  let top = 0;
  for (let x = 0; x <= w; x += 8) top = Math.max(top, base + f(x / w));
  const g = c.createLinearGradient(0, h - top, 0, h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) c.lineTo(x, h - (base + f(x / w)));
  c.lineTo(w, h); c.closePath();
  c.fillStyle = g; c.fill();
  if (rim) { // viền sáng mềm trên đỉnh như tranh hoạt hình
    c.beginPath();
    for (let x = 0; x <= w; x += 4) { const y = h - (base + f(x / w)) + 2; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = rim; c.lineWidth = 4; c.stroke();
  }
}
// núi lửa hiền lành phía xa: sườn tím nhạt, miệng núi ửng cam, khói trắng bồng bềnh (s: cỡ)
function volcano(c, x, h, s, hs = s) {
  const base = h - 40, top = h - 190 * hs, bw = 250 * s, cw = 34 * s, H = base - top;
  const g = c.createLinearGradient(0, top, 0, base);
  g.addColorStop(0, '#a3869f'); g.addColorStop(0.45, '#b9a2b8'); g.addColorStop(1, '#d4dceb');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x - bw, base);
  c.quadraticCurveTo(x - bw * 0.3, base - H * 0.3, x - cw, top);
  c.quadraticCurveTo(x, top + 9 * s, x + cw, top);
  c.quadraticCurveTo(x + bw * 0.3, base - H * 0.3, x + bw, base);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.2)'; // sườn sáng phía có nắng
  c.beginPath(); c.moveTo(x + cw * 0.5, top + 3); c.quadraticCurveTo(x + bw * 0.18, base - H * 0.42, x + bw * 0.55, base);
  c.lineTo(x + bw * 0.3, base); c.quadraticCurveTo(x + bw * 0.06, base - H * 0.45, x + cw * 0.1, top + 6); c.closePath(); c.fill();
  const gl = c.createRadialGradient(x, top + 3, 2, x, top + 3, cw * 1.7);
  gl.addColorStop(0, 'rgba(255,196,112,.95)'); gl.addColorStop(1, 'rgba(255,170,96,0)');
  c.fillStyle = gl; c.fillRect(x - cw * 2, top - cw * 1.2, cw * 4, cw * 2.6);
  c.fillStyle = 'rgba(255,255,255,.88)';
  const k = Math.min(s, hs) * 0.9;
  for (const [dx, dy, r] of [[0, -10, 11], [8, -24, 13], [-3, -39, 15], [10, -52, 16]]) { c.beginPath(); c.arc(x + dx * k, top + dy * k, r * k, 0, 7); c.fill(); }
}
// tàu lá dương xỉ / cọ: thuôn dài, mép có khía (lobes), cong rủ xuống; gốc ở gốc toạ độ, mọc theo +z
function frondGeo(len, wid, droop, lobes, seg) {
  const g = new THREE.SphereGeometry(1, 6, seg);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 1);
  g.scale(wid, wid * 0.18, len / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.max(0, p.getZ(i) / len);
    const lobe = lobes ? 0.5 + 0.5 * Math.pow(Math.abs(Math.sin(t * Math.PI * lobes)), 0.6) : 1;
    p.setX(i, p.getX(i) * lobe);
    p.setY(i, p.getY(i) - droop * len * t * t);
  }
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}
// bó lá xoè tròn: n tàu lá, mỗi tàu nghiêng lên một góc rồi xoay đều quanh gốc
function frondBunch(f, n, rise, y = 0) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const g = f.clone();
    g.rotateX(-(rise + (i % 3) * 0.14));
    g.rotateY((i / n) * Math.PI * 2 + (i % 2) * 0.22);
    g.translate(0, y, 0);
    parts.push([g, [0, 0, 0], 1]);
  }
  const out = merged(parts);
  for (const [g] of parts) g.dispose();
  return out;
}
// khủng long cổ dài tí hon đứng xa trên đồi (hình bóng)
function tinyLongNeck(c, x, b, s, dir, col) {
  c.save(); c.translate(x, b); c.scale(dir * s, s);
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, -7, 11, 6.5, 0, 0, 7); c.fill();
  c.lineWidth = 4.2; c.beginPath(); c.moveTo(7, -9); c.quadraticCurveTo(13, -20, 12, -28); c.stroke();
  c.beginPath(); c.ellipse(14, -29, 3.8, 2.7, 0.2, 0, 7); c.fill();
  c.lineWidth = 3; c.beginPath(); c.moveTo(-9, -7); c.quadraticCurveTo(-18, -6, -23, -1); c.stroke();
  c.lineWidth = 3.4; for (const lx of [-6, -2, 3, 7]) { c.beginPath(); c.moveTo(lx, -3); c.lineTo(lx, 1); c.stroke(); }
  c.restore();
}
// một ngọn núi tuyết nhọn phía xa: sườn trái có nắng, sườn phải trong bóng xanh, chóp tuyết trắng viền răng cưa
function alp(c, x, base, hgt, wid, tone) {
  const top = base - hgt, L = x - wid, Rr = x + wid * 0.92, px = x + wid * 0.06;
  const g = c.createLinearGradient(0, top, 0, base);
  g.addColorStop(0, tone[0]); g.addColorStop(0.55, tone[1]); g.addColorStop(1, tone[2]);
  c.fillStyle = g;
  c.beginPath(); c.moveTo(L, base); c.lineTo(x - wid * 0.42, base - hgt * 0.52); c.lineTo(px, top); c.lineTo(x + wid * 0.4, base - hgt * 0.56); c.lineTo(Rr, base); c.closePath(); c.fill();
  c.fillStyle = tone[3]; // sườn khuất nắng
  c.beginPath(); c.moveTo(px, top); c.lineTo(x + wid * 0.4, base - hgt * 0.56); c.lineTo(Rr, base); c.lineTo(x + wid * 0.24, base); c.lineTo(x + wid * 0.1, base - hgt * 0.45); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.96)'; // chóp tuyết
  const sy = top + hgt * 0.42;
  c.beginPath(); c.moveTo(px, top); c.lineTo(x - wid * 0.335, sy);
  for (let k = 1; k <= 6; k++) c.lineTo(x - wid * 0.335 + (k / 6) * wid * 0.66, sy + (k % 2 ? hgt * 0.09 : -hgt * 0.02));
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(150,176,226,.5)'; // nửa chóp tuyết bên bóng râm
  c.beginPath(); c.moveTo(px, top); c.lineTo(x + wid * 0.325, sy - hgt * 0.02); c.lineTo(x + wid * 0.215, sy + hgt * 0.09); c.lineTo(x + wid * 0.105, sy - hgt * 0.02); c.lineTo(x + wid * 0.07, sy + hgt * 0.05); c.closePath(); c.fill();
}
const BACKDROPS = {
  skate: [
    { r: 380, y: 14, h: 130, draw(c, w, h) { // đồi xa mờ, dãy nhà cao tầng nhạt màu, vòng đu quay của ngày hội
      const f = ridge(101, [[3, 14], [7, 7], [13, 3]]);
      hills(c, w, h, f, 112, [[0, '#b7c7ee'], [0.5, '#cdd9f5'], [1, '#ebe9ee']], 'rgba(255,255,255,.5)');
      const Q = rng(102), base = h - 92;
      for (let i = 0; i < 70; i++) {
        const x = ((i + Q() * 0.7) / 70) * w, bw = 13 + Q() * 20, bh = 22 + Q() * 62, t = Q();
        const col = ['#a9b9e6', '#b6c4ea', '#9fb0e0', '#c0cbf0'][i % 4];
        const lit = [];
        for (let yy = base - bh + 6; yy < base - 4; yy += 9) for (let xx = 3; xx < bw - 4; xx += 7) if (Q() < 0.6) lit.push([xx, yy]);
        for (const dx of [0, -w]) {
          c.fillStyle = col;
          c.fillRect(x + dx, base - bh, bw, bh + 40);
          if (t < 0.25) { c.beginPath(); c.moveTo(x + dx, base - bh); c.lineTo(x + dx + bw / 2, base - bh - bw * 0.5); c.lineTo(x + dx + bw, base - bh); c.fill(); }
          else if (t < 0.4) c.fillRect(x + dx + bw * 0.4, base - bh - 13, bw * 0.2, 13);
          c.fillStyle = 'rgba(255,255,255,.5)';
          for (const [xx, yy] of lit) c.fillRect(x + dx + xx, yy, 3, 4);
        }
      }
      for (const u of [0.16, 0.66]) { // vòng đu quay
        const x = u * w, y = base - 44, r = 36;
        c.strokeStyle = '#b9a0d8'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(x - 17, base + 4); c.lineTo(x, y); c.lineTo(x + 17, base + 4); c.stroke();
        c.strokeStyle = '#c9a7e6'; c.lineWidth = 3;
        c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
        c.lineWidth = 1.5;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke();
          c.fillStyle = ['#ff8fb0', '#ffd66b', '#8fd0ff', '#a6e39a'][k % 4];
          c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4.6, 0, 7); c.fill();
        }
      }
      const g = c.createLinearGradient(0, base - 14, 0, base + 30);
      g.addColorStop(0, 'rgba(243,236,223,0)'); g.addColorStop(1, 'rgba(243,236,223,1)');
      c.fillStyle = g; c.fillRect(0, base - 14, w, h - base + 14);
    } },
    { r: 330, y: 4, h: 100, draw(c, w, h) { // dãy nhà mái ngói nhiều màu và hàng cây ở gần hơn
      const Q = rng(103), base = h - 112;
      for (let i = 0; i < 92; i++) {
        const x = ((i + Q() * 0.5) / 92) * w, bw = 15 + Q() * 13, bh = 14 + Q() * 24;
        const wall = ['#ffd9c9', '#fff0c9', '#d4e9ff', '#d9f2d0', '#ecdcff', '#ffe3ea'][Math.floor(Q() * 6)], roof = ['#e0785c', '#7fa6d9', '#c98ad6', '#e9a23f', '#6cc0a8'][Math.floor(Q() * 5)];
        for (const dx of [0, -w]) {
          c.fillStyle = wall; c.fillRect(x + dx, base - bh, bw, bh + 50);
          c.fillStyle = roof; c.beginPath(); c.moveTo(x + dx - 2, base - bh); c.lineTo(x + dx + bw / 2, base - bh - bw * 0.42); c.lineTo(x + dx + bw + 2, base - bh); c.closePath(); c.fill();
          c.fillStyle = 'rgba(120,150,200,.5)';
          for (let yy = base - bh + 5; yy < base - 3; yy += 9) for (let xx = x + dx + 3; xx < x + dx + bw - 5; xx += 8) c.fillRect(xx, yy, 4, 5);
        }
      }
      for (let i = 0; i < 80; i++) { // hàng cây tròn phía trước
        const x = Q() * w, r = 6 + Q() * 7, y = base + 5 + Q() * 9;
        c.fillStyle = i % 9 === 0 ? '#f3a6c4' : ['#6cc57a', '#58b86e', '#7fd08a'][i % 3];
        for (const dx of [0, -w, w]) { c.beginPath(); c.arc(x + dx, y, r, 0, 7); c.fill(); }
      }
      const g = c.createLinearGradient(0, base + 6, 0, base + 40);
      g.addColorStop(0, 'rgba(243,236,223,0)'); g.addColorStop(1, 'rgba(243,236,223,1)');
      c.fillStyle = g; c.fillRect(0, base + 6, w, h - base);
    } },
  ],
  snow: [
    { r: 380, y: 14, h: 130, draw(c, w, h) { // dãy núi tuyết nhọn phía xa, hai lớp: lớp sau nhạt hơn
      const R = rng(91);
      const far = ['#c9d9f4', '#d3e1f7', '#e6f1fd', 'rgba(140,166,220,.35)'], near = ['#a9c0ea', '#bfd2f2', '#e4effc', 'rgba(110,140,206,.42)'];
      const row = (n, hh, ww, tone, seed) => {
        const Q = rng(seed);
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.2 + Q() * 0.6) / n) * w, hg = hh * (0.62 + Q() * 0.5), wd = ww * (0.8 + Q() * 0.5);
          for (const dx of [-w, 0, w]) if (x + dx > -wd && x + dx < w + wd) alp(c, x + dx, h - 22, hg, wd, tone);
        }
      };
      row(9, 176, 190, far, 92);
      row(11, 128, 150, near, 93);
      const f = ridge(94, [[4, 8], [9, 5], [19, 2]]);
      hills(c, w, h, f, 44, [[0, '#f8fbff'], [0.5, '#e4eefb'], [1, '#e9f5ff']], 'rgba(255,255,255,.7)');
      void R;
    } },
    { r: 330, y: 4, h: 100, draw(c, w, h) { // đồi tuyết gần hơn: rừng thông sẫm, vài mái nhà gỗ có khói bếp
      const f = ridge(95, [[3, 16], [7, 9], [15, 4]]);
      const top = (u) => h - (98 + f(u));
      const R = rng(96);
      for (let i = 0; i < 150; i++) {
        const u = R(), x = u * w, b = top(u) + 6 + R() * 26, th = 13 + R() * 15;
        c.fillStyle = ['#3f8f6a', '#357f62', '#4a9c72'][i % 3];
        c.beginPath(); c.moveTo(x, b - th); c.lineTo(x - th * 0.3, b); c.lineTo(x + th * 0.3, b); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.beginPath(); c.moveTo(x, b - th); c.lineTo(x - th * 0.14, b - th * 0.52); c.lineTo(x + th * 0.14, b - th * 0.52); c.closePath(); c.fill();
      }
      hills(c, w, h, f, 98, [[0, '#ffffff'], [0.3, '#eef5fd'], [0.75, '#dfeaf9'], [1, '#e9f5ff']], 'rgba(255,255,255,.8)');
      for (let i = 0; i < 80; i++) { // cây trên sườn đồi (vẽ đè lên nền tuyết)
        const u = R(), x = u * w, b = top(u) + 16 + R() * 44, th = 11 + R() * 13;
        c.fillStyle = ['#4a9a74', '#3f8f6a', '#57a67e'][i % 3];
        c.beginPath(); c.moveTo(x, b - th); c.lineTo(x - th * 0.3, b); c.lineTo(x + th * 0.3, b); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.92)';
        c.beginPath(); c.moveTo(x, b - th); c.lineTo(x - th * 0.14, b - th * 0.52); c.lineTo(x + th * 0.14, b - th * 0.52); c.closePath(); c.fill();
      }
      for (const u of [0.08, 0.31, 0.57, 0.79]) { // nhà gỗ tí hon
        const x = u * w, b = top(u) + 30;
        c.fillStyle = '#b07a4c'; c.fillRect(x - 9, b - 9, 18, 9);
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 12, b - 9); c.lineTo(x, b - 18); c.lineTo(x + 12, b - 9); c.closePath(); c.fill();
        c.fillStyle = '#ffd66b'; c.fillRect(x - 5, b - 7, 4, 4);
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (const [dx, dy, r] of [[5, -21, 2.6], [7, -27, 3.4], [6, -34, 4.2]]) { c.beginPath(); c.arc(x + dx, b + dy, r, 0, 7); c.fill(); }
      }
    } },
    { r: 300, y: -80, h: 124, draw(c, w, h) { // thung lũng sâu phía dưới (chỉ thấy khi đang đổ dốc): rừng thông, sông băng, làng nhỏ, mờ trong sương
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(233,245,255,0)'); g.addColorStop(0.2, 'rgba(222,237,252,0.9)'); g.addColorStop(0.6, 'rgba(214,231,250,1)'); g.addColorStop(1, 'rgba(233,245,255,1)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = rng(97);
      const wrap = (fn) => { for (const dx of [-w, 0, w]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
      for (let i = 0; i < 46; i++) { // mảng rừng: cụm chấm xanh sẫm, mờ
        const x = R() * w, y = h * (0.26 + R() * 0.5), rx = 40 + R() * 90, ry = 6 + R() * 12, n = 16 + Math.floor(R() * 22);
        const pts = Array.from({ length: n }, () => [x + (R() - 0.5) * rx * 2, y + (R() - 0.5) * ry * 2, 2 + R() * 3.2]);
        wrap(() => { c.fillStyle = 'rgba(86,138,128,0.34)'; for (const [px, py, r] of pts) { c.beginPath(); c.moveTo(px, py - r * 1.5); c.lineTo(px - r, py + r); c.lineTo(px + r, py + r); c.closePath(); c.fill(); } });
      }
      const f = ridge(98, [[2, 16], [5, 8], [11, 4]]); // sông băng uốn lượn
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const [lw, col] of [[11, 'rgba(255,255,255,0.75)'], [6, 'rgba(176,214,246,0.9)']]) {
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = h * 0.6 + f(x / w); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke();
      }
      for (const u of [0.11, 0.38, 0.63, 0.88]) { // làng nhỏ ven sông
        const hs = Array.from({ length: 6 }, (_, k) => [u * w + (k - 2.5) * 11 + (R() - 0.5) * 6, h * 0.6 + f(u) - 12 - R() * 10]);
        wrap(() => { for (const [x, y] of hs) { c.fillStyle = 'rgba(170,126,96,0.75)'; c.fillRect(x - 3.5, y - 3, 7, 4); c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.moveTo(x - 5, y - 3); c.lineTo(x, y - 7.5); c.lineTo(x + 5, y - 3); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,214,107,0.9)'; c.fillRect(x - 1, y - 2, 2, 2); } });
      }
      const fade = c.createLinearGradient(0, h * 0.78, 0, h); // đáy tan vào màu sương của mép đất xa
      fade.addColorStop(0, 'rgba(233,245,255,0)'); fade.addColorStop(1, 'rgba(233,245,255,1)');
      c.fillStyle = fade; c.fillRect(0, h * 0.78, w, h * 0.22);
    } },
  ],
  dinoVolcano: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // ngọn núi lửa to ngay phía trước, một ngọn nhỏ phía xa, đồi ấm màu hoàng hôn
      volcano(c, 0.71 * w, h, 0.85, 0.8);
      volcano(c, 0.2 * w, h, 1.7, 1.0);
      const f = ridge(84, [[3, 16], [7, 9], [14, 4]]);
      hills(c, w, h, f, 96, [[0, '#d9b8d0'], [0.3, '#c8a6c4'], [0.65, '#e6c0b4'], [1, '#f2d4c4']], 'rgba(255,230,210,.5)');
    } },
    { r: 330, y: 5, h: 100, draw(c, w, h) { // đồi đá: vài cây cọ thưa
      const f = ridge(85, [[4, 12], [9, 6], [19, 3]]);
      const top = (u) => h - (92 + f(u));
      const R = rng(86);
      c.lineCap = 'round';
      for (let i = 0; i < 20; i++) {
        const u = R(), x = u * w, b = top(u) + 6, th = 20 + R() * 18, lean = (R() - 0.5) * 10;
        c.strokeStyle = '#7a6a52'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x + lean * 0.3, b - th * 0.6, x + lean, b - th); c.stroke();
        c.strokeStyle = ['#6f9a4a', '#7fa852'][i % 2]; c.lineWidth = 3.2;
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (k - 2.5) * 0.55, tx = x + lean, ty = b - th;
          c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 12, ty + Math.sin(a) * 8 - 2, tx + Math.cos(a) * 18, ty + 6 + Math.abs(Math.cos(a)) * 4); c.stroke();
        }
      }
      hills(c, w, h, f, 92, [[0, '#b7b07a'], [0.35, '#a39c6c'], [0.75, '#e2ccb0'], [1, '#f2d4c4']], 'rgba(255,225,200,.45)');
      for (let i = 0; i < 50; i++) { const u = R(), x = u * w, y = top(u) + 12 + R() * 30, r = 3 + R() * 6; c.fillStyle = 'rgba(120,100,96,.55)'; c.beginPath(); c.ellipse(x, y, r * 1.5, r, 0, 0, 7); c.fill(); }
    } },
  ],
  dino: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // hai ngọn núi lửa hiền lành sau dãy núi xa
      volcano(c, 0.2 * w, h, 1);
      volcano(c, 0.69 * w, h, 0.78);
      const f = ridge(81, [[3, 18], [7, 10], [14, 5], [26, 2]]);
      hills(c, w, h, f, 104, [[0, '#dbe6ff'], [0.25, '#b6c8ee'], [0.6, '#b9d8e2'], [1, '#e6f2d4']], 'rgba(255,255,255,.45)');
    } },
    { r: 330, y: 5, h: 100, draw(c, w, h) { // đồi rừng: hàng cọ, đàn khủng long cổ dài tí hon
      const f = ridge(82, [[4, 13], [9, 7], [17, 3]]);
      const top = (u) => h - (100 + f(u));
      const R = rng(83);
      c.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        const u = R(), x = u * w, b = top(u) + 6, th = 22 + R() * 22, lean = (R() - 0.5) * 10;
        c.strokeStyle = '#6f8f52'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x + lean * 0.3, b - th * 0.6, x + lean, b - th); c.stroke();
        c.strokeStyle = ['#4f9f4a', '#5fb24f', '#3f8f48'][i % 3]; c.lineWidth = 3.2;
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (k - 2.5) * 0.55, tx = x + lean, ty = b - th;
          c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 12, ty + Math.sin(a) * 8 - 2, tx + Math.cos(a) * 18, ty + 6 + Math.abs(Math.cos(a)) * 4); c.stroke();
        }
      }
      hills(c, w, h, f, 100, [[0, '#93d27c'], [0.3, '#7dc66e'], [0.75, '#cbe9be'], [1, '#e6f2d4']], 'rgba(255,255,255,.4)');
      for (const u0 of [0.12, 0.46, 0.83]) for (let k = 0; k < 3; k++) {
        const u = u0 + k * 0.013;
        tinyLongNeck(c, u * w, top(u) + 15 + k * 2, k === 1 ? 1 : 0.72, k % 2 ? 1 : -1, '#64a98f');
      }
    } },
  ],
  golf: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // dãy núi xanh lam phía xa
      const f = ridge(71, [[3, 22], [6, 12], [13, 6], [23, 3]]);
      hills(c, w, h, (u) => f(u) + Math.max(0, Math.sin(u * Math.PI * 6 + 1)) * 12, 118, [[0, '#e2ecff'], [0.2, '#afc8f2'], [0.5, '#a2c8ea'], [0.8, '#d8f0e6'], [1, '#e4f5ff']], 'rgba(255,255,255,.5)');
    } },
    { r: 330, y: 5, h: 100, draw(c, w, h) { // đồi cỏ tròn, hàng cây xa
      const f = ridge(72, [[3, 14], [8, 8], [15, 3]]);
      const R = rng(73);
      for (let i = 0; i < 110; i++) {
        const u = R(), x = u * w, y = h - (104 + f(u)) + 5, r = 4 + R() * 7;
        c.fillStyle = ['#5fbf68', '#49ad62', '#78cf6e', '#8ad87a'][i % 4];
        c.fillRect(x - 1, y - r * 1.6, 2, r * 1.6);
        c.beginPath(); c.arc(x, y - r * 1.9, r, 0, 7); c.fill();
      }
      hills(c, w, h, f, 104, [[0, '#a4e68e'], [0.25, '#8fdc7c'], [0.7, '#cdf0c2'], [1, '#e4f5ff']], 'rgba(255,255,255,.45)');
    } },
  ],
  fish: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // dãy núi xanh lam phía xa
      const f = ridge(61, [[3, 24], [7, 13], [13, 6], [23, 3]]);
      hills(c, w, h, (u) => f(u) + Math.max(0, Math.sin(u * Math.PI * 8)) * 14, 124, [[0, '#dfe9ff'], [0.2, '#aac4f2'], [0.5, '#9fc4ea'], [0.8, '#d6efe6'], [1, '#e2f4ff']], 'rgba(255,255,255,.5)');
    } },
    { r: 330, y: 5, h: 100, draw(c, w, h) { // đồi cây xanh
      const f = ridge(62, [[4, 15], [9, 8], [17, 3]]);
      const R = rng(63);
      for (let i = 0; i < 90; i++) {
        const u = R(), x = u * w, y = h - (112 + f(u)) + 5, r = 5 + R() * 7;
        c.fillStyle = ['#5fbf68', '#49ad62', '#78cf6e', '#8ad87a'][i % 4];
        c.fillRect(x - 1, y - r * 1.6, 2, r * 1.6);
        c.beginPath(); c.arc(x, y - r * 1.9, r, 0, 7); c.fill();
      }
      hills(c, w, h, f, 112, [[0, '#9be388'], [0.25, '#84d576'], [0.7, '#c8eec0'], [1, '#e2f4ff']], 'rgba(255,255,255,.45)');
    } },
  ],
  rainbow: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // dãy núi xa phủ tuyết
      const f = ridge(31, [[3, 26], [7, 14], [13, 7], [23, 3]]);
      hills(c, w, h, (u) => f(u) + Math.max(0, Math.sin(u * Math.PI * 10)) * 18, 128, [[0, '#f4f6ff'], [0.16, '#c3ccff'], [0.42, '#aebcff'], [0.75, '#f3dcf2'], [1, '#fde6f0']], 'rgba(255,255,255,.55)');
    } },
    { r: 330, y: 6, h: 100, draw(c, w, h) { // đồi xanh tròn, cây kẹo mút nhỏ
      const f = ridge(32, [[4, 16], [9, 8], [17, 3]]);
      const R = rng(33);
      for (let i = 0; i < 60; i++) {
        const u = R(), x = u * w, y = h - (118 + f(u)) + 4, r = 5 + R() * 6;
        c.fillStyle = ['#7ccf6a', '#ff9ac1', '#ffc94d', '#b9a2ff'][i % 4];
        c.fillRect(x - 1, y - r * 1.8, 2, r * 1.8);
        c.beginPath(); c.arc(x, y - r * 2, r, 0, 7); c.fill();
      }
      hills(c, w, h, f, 118, [[0, '#a8ec8c'], [0.25, '#8fdc7a'], [0.7, '#d4f0c4'], [1, '#fde6f0']], 'rgba(255,255,255,.5)');
    } },
  ],
  ocean: [
    { r: 380, y: 8, h: 120, draw(c, w, h) { // rặng đá ngầm xa
      const f = ridge(41, [[3, 20], [8, 12], [15, 6], [29, 3]]);
      hills(c, w, h, (u) => f(u) + Math.pow(Math.max(0, Math.sin(u * Math.PI * 14)), 8) * 46, 120, [[0, '#4fa8d8'], [0.3, '#3a8fc4'], [0.75, '#5bbcd6'], [1, '#5fcbd8']], 'rgba(200,250,255,.45)');
    } },
    { r: 330, y: 4, h: 100, draw(c, w, h) { // rừng tảo bẹ & quạt san hô
      const R = rng(42);
      c.lineCap = 'round';
      for (let i = 0; i < 140; i++) {
        const x0 = R() * w, top = 70 + R() * 110, ph = R() * 6, lw = 3 + R() * 5;
        c.strokeStyle = `rgba(${28 + R() * 30 | 0},${120 + R() * 50 | 0},${110 + R() * 40 | 0},${0.55 + R() * 0.3})`;
        c.lineWidth = lw;
        c.beginPath(); c.moveTo(x0, h);
        for (let y = 0; y <= top; y += 6) c.lineTo(x0 + Math.sin(y * 0.06 + ph) * 6, h - y);
        c.stroke();
      }
      const f = ridge(43, [[5, 10], [11, 6]]);
      hills(c, w, h, f, 72, [[0, '#3e9fb8'], [0.6, '#56bccc'], [1, '#5fcbd8']], 'rgba(200,250,255,.35)');
    } },
  ],
  space: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // núi lởm chởm xa
      const f = ridge(51, [[3, 22], [7, 14], [16, 8], [31, 5], [57, 2]]);
      hills(c, w, h, (u) => f(u) + Math.abs(Math.sin(u * Math.PI * 9)) * 26, 124, [[0, '#9c8cf0'], [0.12, '#6f62c4'], [0.5, '#5b4fa8'], [1, '#54398c']], 'rgba(200,190,255,.6)');
    } },
    { r: 330, y: 6, h: 100, draw(c, w, h) { // đồi Mặt Trăng tròn có hố
      const f = ridge(52, [[4, 14], [10, 7], [19, 3]]);
      hills(c, w, h, f, 112, [[0, '#b2a9e0'], [0.3, '#8f86c6'], [1, '#5c4a98']], 'rgba(235,230,255,.55)');
      const R = rng(53);
      for (let i = 0; i < 26; i++) {
        const u = R(), x = u * w, y = h - (112 + f(u)) + 20 + R() * 30, r = 6 + R() * 10;
        c.fillStyle = 'rgba(90,74,150,.55)'; c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, 7); c.fill();
      }
    } },
  ],
  zombie: [
    { r: 380, y: 10, h: 120, draw(c, w, h) { // đồi tím xa: lâu đài nhỏ, mái nhà có cửa sổ sáng đèn
      const f = ridge(71, [[3, 18], [7, 10], [15, 5]]);
      const base = (u) => h - (110 + f(u));
      const R = rng(72);
      for (let i = 0; i < 26; i++) {
        const u = R(), x = u * w, b = base(u) + 8, bw = 14 + R() * 10, bh = 12 + R() * 8;
        c.fillStyle = ['#6a4cb0', '#7d5ac0', '#5a4a9a'][i % 3];
        c.fillRect(x - bw / 2, b - bh, bw, bh);
        c.beginPath(); c.moveTo(x - bw / 2 - 3, b - bh); c.lineTo(x, b - bh - 10); c.lineTo(x + bw / 2 + 3, b - bh); c.closePath(); c.fill();
        c.fillStyle = '#ffd86b'; c.fillRect(x - 3, b - bh + 4, 5, 5);
      }
      for (const u of [0.3, 0.8]) {
        const x = u * w, b = base(u) + 6;
        c.fillStyle = '#5a3f96'; c.fillRect(x - 40, b - 50, 80, 50);
        for (const [tx, tw, th] of [[-40, 18, 78], [22, 18, 70], [-8, 16, 96]]) {
          c.fillStyle = '#5a3f96'; c.fillRect(x + tx, b - th, tw, th);
          c.fillStyle = '#ff9a5c'; c.beginPath(); c.moveTo(x + tx - 4, b - th); c.lineTo(x + tx + tw / 2, b - th - 26); c.lineTo(x + tx + tw + 4, b - th); c.closePath(); c.fill();
        }
        c.fillStyle = '#ffd86b'; for (let k = 0; k < 6; k++) c.fillRect(x - 30 + k * 11, b - 34 + (k % 2) * 10, 5, 7);
      }
      hills(c, w, h, f, 104, [[0, '#7a5ab8'], [0.4, '#8f6ac4'], [1, '#c58bb5']], 'rgba(255,200,170,.45)');
    } },
    { r: 320, y: 5, h: 100, draw(c, w, h) { // đồi gần: cây cong và bí ngô
      const f = ridge(73, [[4, 12], [9, 7], [19, 3]]);
      const R = rng(74);
      c.lineCap = 'round';
      for (let i = 0; i < 34; i++) {
        const u = R(), x = u * w, b = h - (84 + f(u)) + 4, th = 24 + R() * 20, sd = R() < 0.5 ? -1 : 1;
        c.strokeStyle = '#3f3466'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x + sd * 6, b - th * 0.6, x + sd * 2, b - th); c.stroke();
        c.lineWidth = 2; c.beginPath(); c.moveTo(x + sd * 3, b - th * 0.6); c.quadraticCurveTo(x + sd * 12, b - th * 0.75, x + sd * 14, b - th * 0.95); c.stroke();
        c.beginPath(); c.arc(x + sd * 2, b - th - 3, 3, 0, 7); c.stroke();
      }
      hills(c, w, h, f, 84, [[0, '#55805c'], [0.5, '#62905f'], [1, '#c58bb5']], 'rgba(255,190,150,.35)');
      for (let i = 0; i < 40; i++) {
        const u = R(), x = u * w, b = h - (84 + f(u)) + 10 + R() * 16;
        c.fillStyle = '#ff8c1a'; c.beginPath(); c.ellipse(x, b, 5, 4, 0, 0, 7); c.fill();
        c.fillStyle = '#ffe28a'; c.fillRect(x - 2.5, b - 1.5, 1.6, 1.6); c.fillRect(x + 1, b - 1.5, 1.6, 1.6);
      }
    } },
  ],
  dance: [
    { r: 300, y: 8, h: 110, draw(c, w, h) { // khu hội chợ lúc hoàng hôn: vòng quay, lều, đèn
      const f = ridge(61, [[3, 10], [7, 6]]);
      hills(c, w, h, f, 96, [[0, '#6a4cb8'], [0.4, '#7d5ac8'], [1, '#c690e6']], 'rgba(255,200,240,.4)');
      const R = rng(62);
      for (const u of [0.18, 0.66]) { // vòng quay
        const cx = u * w, cy = h - 96 - f(u) - 62, rr = 56;
        c.strokeStyle = '#4b3596'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(cx - 34, h - 96 - f(u) + 6); c.lineTo(cx, cy); c.lineTo(cx + 34, h - 96 - f(u) + 6); c.stroke();
        c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.stroke();
        c.lineWidth = 2;
        for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); c.stroke(); }
        for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.fillStyle = ['#ffd23f', '#ff7ab8', '#7df9ff'][k % 3]; c.beginPath(); c.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 4.5, 0, 7); c.fill(); }
      }
      for (let i = 0; i < 9; i++) { // lều sọc
        const u = R(), x = u * w, by = h - 96 - f(u) + 4, tw = 22 + R() * 14, th = 26 + R() * 16;
        c.fillStyle = ['#ff7ab8', '#ffd23f', '#7df9ff', '#b98cff'][i % 4];
        c.beginPath(); c.moveTo(x - tw, by); c.lineTo(x, by - th); c.lineTo(x + tw, by); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath(); c.moveTo(x - tw * 0.33, by); c.lineTo(x, by - th); c.lineTo(x + tw * 0.33, by); c.closePath(); c.fill();
      }
      for (let i = 0; i < 90; i++) { const u = R(); c.fillStyle = `rgba(255,${200 + R() * 55 | 0},150,.9)`; c.beginPath(); c.arc(u * w, h - 96 - f(u) + 10 + R() * 40, 1.6 + R() * 1.6, 0, 7); c.fill(); }
    } },
    { r: 250, y: 4, h: 90, draw(c, w, h) { // hàng cây tối phía trước
      const f = ridge(63, [[6, 10], [13, 7], [27, 4]]);
      hills(c, w, h, (u) => f(u) + Math.abs(Math.sin(u * Math.PI * 38)) * 12, 70, [[0, '#4a3a9a'], [0.5, '#5a46a8'], [1, '#c690e6']], 'rgba(255,190,235,.35)');
    } },
  ],
};

BACKDROPS.dinoLake = BACKDROPS.dino;
// [rộng, cao, lệch x, lệch y, lệch z so với camera, biên độ nhấp nhô]
const SPRITE_POS = { snow: [64, 64, -150, 118, -380, 0], skate: [64, 64, 150, 116, -380, 0], rainbow: [70, 70, -120, 95, -380, 0], ocean: [84, 84, -150, 34, -330, 5], space: [78, 78, 130, 105, -380, 0], zombie: [74, 74, 125, 100, -380, 0], dino: [70, 70, 152, 114, -380, 0], dinoLake: [70, 70, -126, 128, -380, 0], dinoVolcano: [86, 86, 176, 56, -380, 0] };

const SKY_VS = 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKY_FS = `
uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol;
uniform float sunGlow; uniform float mode; uniform float time; uniform float detail; uniform float glowOn;
varying vec3 vP;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 d = normalize(vP);
  float h = d.y;
  vec3 c = mix(mid, top, smoothstep(0.05, 0.6, h));
  c = mix(bottom, c, smoothstep(-0.03, 0.2, h));
  float sd = max(dot(d, sunDir), 0.0);
  c += sunCol * (pow(sd, 5.0) * 0.22 + pow(sd, 40.0) * 0.3) * sunGlow;
  float lit = (pow(sd, 30.0) * 0.2 + pow(sd, 300.0) * 0.6) * sunGlow; // vầng sát quanh mặt trời: nguồn sáng cho quầng sáng / tia nắng (post.js)
  if (mode > 0.5 && mode < 1.5) {
    // Đại Dương: mặt nước sáng phía trên và các vệt nắng xuyên xuống
    float a = atan(d.x, d.z);
    float rays = pow(0.5 + 0.5 * sin(a * 13.0 + sin(a * 5.0 + time * 0.25) * 2.0 + time * 0.15), 3.0);
    c += vec3(0.5, 0.92, 1.0) * rays * smoothstep(0.02, 0.85, h) * 0.2;
    c += vec3(0.7, 1.0, 1.0) * smoothstep(0.55, 1.0, h) * 0.35;
    lit += rays * smoothstep(0.1, 0.85, h) * 0.22;
  } else if (mode > 1.5 && detail > 0.5) {
    // Vũ Trụ: tinh vân màu mềm
    float n = noise(d * 2.6 + 3.0) * 0.6 + noise(d * 5.4 + 9.0) * 0.3 + noise(d * 11.0) * 0.1;
    float n2 = noise(d * 1.8 + 20.0);
    vec3 neb = mix(vec3(1.0, 0.45, 0.8), vec3(0.3, 0.85, 1.0), n2);
    c += neb * smoothstep(0.45, 0.85, n) * 0.34 * smoothstep(-0.05, 0.3, h);
    lit += smoothstep(0.5, 0.9, n) * 0.22 * smoothstep(-0.05, 0.3, h);
  }
  gl_FragColor = vec4(c, 1.0 - clamp(lit, 0.0, 0.9) * glowOn);
  #include <colorspace_fragment>
}`;
// bầu sáng đơn giản để tạo phản chiếu / ánh sáng môi trường (không có chi tiết, chỉ dải màu + vầng mặt trời)
const ENV_FS = `
uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;
void main(){ vec3 d = normalize(vP); vec3 c = mix(mid, top, smoothstep(0.0, 0.7, d.y)); c = mix(bottom, c, smoothstep(-0.25, 0.05, d.y));
  float sd = max(dot(d, sunDir), 0.0); c += sunCol * (pow(sd, 8.0) * 1.2 + pow(sd, 90.0) * 6.0); gl_FragColor = vec4(c, 1.0); }`;

// đường vân sáng dưới đáy biển (caustics): mép các ô Voronoi, lặp liền mép
export function causticsTexture(size = 256, cells = 6, seed = 3) {
  const R = rng(seed);
  const pts = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) pts.push([(i + 0.15 + R() * 0.7) / cells, (j + 0.15 + R() * 0.7) / cells]);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const ci = Math.floor(u * cells), cj = Math.floor(v * cells);
    let d1 = 9, d2 = 9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = ci + di, jj = cj + dj;
      const p = pts[((jj + cells) % cells) * cells + ((ii + cells) % cells)];
      const px = p[0] + Math.floor(ii / cells) * 1, py = p[1] + Math.floor(jj / cells) * 1;
      const d = Math.hypot(u - px, v - py);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    const e = Math.max(0, 1 - (d2 - d1) * cells * 3.4);
    const val = Math.round(255 * Math.pow(e, 3.0));
    data.set([val, val, val, 255], (y * size + x) * 4);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export class World {
  constructor(renderer) {
    this.renderer = renderer;
    const scene = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 700);
    scene.fog = new THREE.Fog(0xffe3f0, 70, 250);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8fdc6f, 2.3);
    scene.add(this.hemi);
    // đèn chính (mặt trời) chiếu từ bên trái, hơi chếch phía trước: tạo khối rõ và bóng đổ ngang đường
    this.sunDir = new THREE.Vector3(-0.62, 0.74, -0.18).normalize();
    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    scene.add(this.sunLight, this.sunLight.target);
    const sh = this.sunLight.shadow;
    sh.mapSize.set(2048, 1024);
    this.fxOn = false; // hiệu ứng mức "Đẹp" (post.js): bóng đổ nét và mềm hơn, bóng mây trôi trên mặt đất
    sh.bias = -0.0005; sh.normalBias = 0.07;
    sh.radius = 3.2; // mép bóng mềm (tính theo ô ảnh bóng)
    sh.intensity = 0.86;
    // vùng đổ bóng: hộp quanh đoạn đường trước mặt, tính sang hệ toạ độ của đèn
    const lx = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), this.sunDir).normalize();
    const ly = new THREE.Vector3().crossVectors(this.sunDir, lx).normalize();
    this.lightX = lx; this.lightY = ly;
    const box = { x: [-27, 27], y: [0, 9], z: [-44, 44] };
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const v = new THREE.Vector3();
    for (const x of box.x) for (const y of box.y) for (const z of box.z) {
      v.set(x, y, z);
      x0 = Math.min(x0, v.dot(lx)); x1 = Math.max(x1, v.dot(lx)); y0 = Math.min(y0, v.dot(ly)); y1 = Math.max(y1, v.dot(ly));
    }
    Object.assign(sh.camera, { left: x0, right: x1, bottom: y0, top: y1, near: 1, far: 220 });
    sh.camera.updateProjectionMatrix();
    this.shBox = [x1 - x0, y1 - y0];
    this.texel = [(x1 - x0) / sh.mapSize.x, (y1 - y0) / sh.mapSize.y];
    // đèn hắt từ phía trước-phải: viền sáng dọc mép nhân vật khi nhìn từ sau lưng
    this.kick = new THREE.DirectionalLight(0xffffff, 0);
    scene.add(this.kick, this.kick.target);
    this._skyDome();
    this.root = new THREE.Group(); // mọi thứ thuộc về chủ đề hiện tại
    scene.add(this.root);
    this.owned = [];
    this.envs = {};
    this.theme = null;
    this.tracks = 0;
    this.trackX = [0];
    this.halfW = TRACK_W / 2;
    this.focusZ = 0;
    this.shadowsOn = true;
    this.configure('rainbow', 1);
  }

  own(x) { this.owned.push(x); return x; }

  // Dựng lại toàn bộ (sau khi đổi mức đồ hoạ)
  rebuild() {
    const id = this.theme ? this.theme.id : 'rainbow', tracks = this.tracks || 1;
    this.theme = null;
    for (const k in this.envs) this.envs[k].dispose();
    this.envs = {};
    return this.configure(id, tracks);
  }

  // Bật / tắt bóng đổ thật (tự tắt khi máy không đủ nhanh)
  setShadows(on) {
    this.shadowsOn = on;
    this.sunLight.castShadow = on && hi();
  }

  // Bật / tắt phần "hiệu ứng ánh sáng" trong cảnh (đi cùng hậu kỳ ở post.js): ảnh bóng to gấp rưỡi nên mép bóng nét hơn mà vẫn mềm;
  // bóng mây trôi chậm trên mặt đất ở các màn ngoài trời.
  setFx(on) {
    on = !!on && hi();
    const sh = this.sunLight.shadow, size = on ? [3072, 1536] : [2048, 1024];
    if (sh.mapSize.x !== size[0]) {
      sh.mapSize.set(size[0], size[1]);
      if (sh.map) { sh.map.dispose(); sh.map = null; }
      this.texel = [this.shBox[0] / size[0], this.shBox[1] / size[1]];
    }
    sh.radius = on ? 4.6 : 3.2;
    this.fxOn = on;
    if (this.cloudShade) this.cloudShade.visible = on;
    if (this.spriteHalo) this.spriteHalo.visible = on;
    this._fxLight();
  }
  // hiệu ứng bật: bớt ánh sáng tản, thêm nắng — khối rõ hơn, bóng đổ đậm và có màu hơn (tắt thì về đúng như cũ)
  _fxLight() {
    if (!this.baseLight) return;
    const on = this.fxOn && hi(), B = this.baseLight;
    this.hemi.intensity = B[0] * (on ? 0.84 : 1);
    this.sunLight.intensity = B[1] * (on ? 1.14 : 1);
    this.scene.environmentIntensity = B[2] * (on ? 0.9 : 1);
    this.sunLight.shadow.intensity = on ? 0.93 : 0.86;
  }

  // Bóng mây: một tấm phủ rất nhạt sát mặt đất, hoạ tiết đốm mềm trôi chậm (chỉ mức "Đẹp", các màn ngoài trời ban ngày)
  _cloudShade(color, opacity) {
    const tex = this.own(canvasTex(256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const R = rng(131);
      for (let i = 0; i < 9; i++) blotch(c, w, h, R() * w, R() * h, 34 + R() * 46, '255,255,255', 0.85);
    }));
    tex.repeat.set(600 / 150, 600 / 150);
    const mat = this.own(basic(color, { map: tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(600, 600, 1, 150)), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.022;
    m.renderOrder = 0;
    m.userData.noShadow = true;
    m.visible = this.fxOn;
    this.root.add(m);
    this.cloudShade = m;
    this.snaps.push({ obj: m, step: 150 });
    this.anim.push((dt) => { tex.offset.x = (tex.offset.x + dt * 0.006) % 1; tex.offset.y = (tex.offset.y + dt * 0.0022) % 1; });
  }

  // Đổi chủ đề / số đường đua. Trả về true nếu có dựng lại.
  configure(themeId, tracks = 1) {
    const theme = THEMES[themeId] || THEMES.rainbow;
    tracks = tracks === 2 ? 2 : 1;
    if (this.theme === theme && this.tracks === tracks) return false;
    for (const o of this.owned) if (o && o.dispose) o.dispose();
    this.owned = [];
    this.root.clear();
    this.theme = theme;
    this.tracks = tracks;
    this.trackX = tracks === 2 ? [-(TRACK_W / 2 + 0.3), TRACK_W / 2 + 0.3] : [0];
    this.halfW = tracks === 2 ? TRACK_W + 0.3 : TRACK_W / 2;
    if (theme.shared) { // Phố Ván Trượt: 2 bé chơi chung một con phố rộng hơn
      this.trackX = tracks === 2 ? [0, 0] : [0];
      this.halfW = tracks === 2 ? SKATE.halfDuo : SKATE.half;
    } else if (theme.ski) { // Núi Tuyết: một đường trượt rộng cho mỗi bé (không chia làn)
      const sh = tracks === 2 ? SKI.halfDuo : SKI.half;
      this.trackX = tracks === 2 ? [-(sh + SKI.gapDuo / 2), sh + SKI.gapDuo / 2] : [0];
      this.halfW = tracks === 2 ? sh * 2 + SKI.gapDuo / 2 : sh;
    }
    this.sideOff = this.halfW - TRACK_W / 2;
    this.R = rng(20261214 + THEME_IDS.indexOf(theme.base || theme.id) * 977 + (theme.zone || 0) * 131);
    this.pools = []; this.arches = []; this.floaters = []; this.anim = []; this.sprites = []; this.archGeos = {}; this.banners = {};
    this.glowItems = [];
    this.snaps = []; // vật dài chạy dọc đường (cọc mốc, dây cáp…): bám theo camera từng bước `step` mét
    this.backdrops = [];
    this.stageFx = null;
    this.hideArchesBefore = null;
    this.stars = null;
    this.caustics = null;
    this.cloudShade = null;
    this.spriteHalo = null;
    const high = hi();
    const s = this.scene, L = theme.light;
    s.fog.color.setHex(theme.fog[0]); s.fog.near = theme.fog[1]; s.fog.far = theme.fog[2];
    this.hemi.color.setHex(L.hemi[0]); this.hemi.groundColor.setHex(L.hemi[1]); this.hemi.intensity = L.hemi[high ? 2 : 3];
    this.sunLight.color.setHex(L.sun[0]); this.sunLight.intensity = L.sun[high ? 1 : 2];
    this.sunLight.castShadow = high && this.shadowsOn;
    this.kick.color.setHex(L.kick[0]); this.kick.intensity = high ? L.kick[1] : 0;
    this.kick.visible = high;
    rim.uRimColor.value.setHex(L.rim[0]); rim.uRimStrength.value = L.rim[1] * (high ? 1 : 1.25);
    const fx = theme.skyFx, u = this.sky.material.uniforms;
    u.top.value.setHex(theme.sky[0]); u.mid.value.setHex(theme.sky[1]); u.bottom.value.setHex(theme.sky[2]);
    u.sunDir.value.set(...fx.sun).normalize(); u.sunCol.value.setHex(fx.sunCol); u.sunGlow.value = fx.glow; u.mode.value = fx.mode; u.detail.value = high ? 1 : 0;
    // bầu sáng phản chiếu: nếu máy không tạo được (card đồ hoạ thiếu tính năng) thì bù bằng đèn trời
    let env = null;
    if (high) { try { env = this._env(theme); } catch (e) { console.warn('Không tạo được bầu sáng phản chiếu:', e); } }
    s.environment = env;
    s.environmentIntensity = L.env[3];
    if (high && !env) this.hemi.intensity += 0.9;
    this.baseLight = [this.hemi.intensity, this.sunLight.intensity, s.environmentIntensity];
    this._fxLight();
    this.decor = new THREE.Group(); // vật trang trí trên trời (không uốn cong, không sương, không bóng)
    this.root.add(this.decor);
    this.glows = new Glows(this.root, 160);
    this.own(this.glows);
    this.music = { live: false, beat: 0, kick: 0, level: 0.7, freeze: false };
    this._ground();
    if (theme.stage || theme.flat) {
      this.ground.position.y = theme.golf ? -0.02 : -0.6;
      this.trackMeshes = [];
      this.curb = null;
    } else if (theme.ski) { // đường trượt do snow.js dựng (trong _scenery_snow)
      this.trackMeshes = [];
      this.curb = null;
      this._sprite();
    } else {
      this._track();
      this._sprite();
    }
    this['_scenery_' + (theme.base || theme.id)]();
    if (high && theme.cloudShade) this._cloudShade(theme.cloudShade[0], theme.cloudShade[1]);
    if (!theme.stage && !theme.flat && !theme.ski) this._arches();
    this._backdrop(BACKDROPS[theme.id] || []);
    // bóng đổ: mọi vật đặc đều đổ và nhận bóng, trừ trời và vật ở rất xa
    this.decor.traverse((o) => { o.userData.noShadow = true; });
    shadowize(this.root);
    this.update(0, this.focusZ, 0);
    return true;
  }

  _skyDome() {
    const C = (h) => ({ value: new THREE.Color(h) });
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: C(0x4fb0ff), mid: C(0x9fd8ff), bottom: C(0xffe3f0), sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: C(0xffffff), sunGlow: { value: 0 }, mode: { value: 0 }, time: clock.uTime, detail: { value: 1 }, glowOn: fxU.uGlowOn },
      vertexShader: SKY_VS, fragmentShader: SKY_FS,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), mat);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  // Bầu sáng bao quanh cho phản chiếu mềm trên bề mặt bóng (chỉ mức cao)
  _env(theme) {
    if (this.envs[theme.id]) return this.envs[theme.id].texture;
    if (!this.pmrem) this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const C = (h) => ({ value: new THREE.Color(h) });
    const e = theme.light.env;
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: C(e[0]), mid: C(e[1]), bottom: C(e[2]), sunDir: { value: this.sunDir.clone() }, sunCol: C(theme.light.sun[0]) },
      vertexShader: SKY_VS, fragmentShader: ENV_FS,
    });
    const sc = new THREE.Scene();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), mat);
    sc.add(dome);
    const rt = this.pmrem.fromScene(sc, 0.03);
    dome.geometry.dispose(); mat.dispose();
    this.envs[theme.id] = rt;
    return rt.texture;
  }

  _sprite() {
    const id = this.theme.id;
    const [w, h, ox, oy, oz, bob] = SPRITE_POS[id];
    const tex = this.own(canvasTex(256, 256, SPRITES[id], false));
    const mat = this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
    const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w, h)), mat);
    m.renderOrder = -8;
    this.root.add(m);
    this.sprites.push({ m, off: [ox, oy, oz], bob });
    if (id === 'zombie' || id === 'space') { // Mặt Trăng / Trái Đất: vầng sáng mềm phía sau (chỉ hiện khi bật hiệu ứng) — mặt cười vẫn rõ nét
      const ht = this.own(canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 14, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.45, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, false));
      const hm = this.own(emitBlend(new THREE.MeshBasicMaterial({ map: ht, color: id === 'space' ? 0x9fd0ff : 0xffe9c0, transparent: true, opacity: id === 'space' ? 0.5 : 0.24, fog: false, depthWrite: false, toneMapped: false }), true));
      const halo = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w * 1.9, h * 1.9)), hm);
      halo.position.z = -1;
      halo.renderOrder = -9;
      halo.visible = this.fxOn;
      m.add(halo);
      this.spriteHalo = halo;
    }
  }

  _ground() {
    const tex = this.own(canvasTex(512, 512, GROUND[this.theme.id]));
    tex.repeat.set(600 / GROUND_TILE, 600 / GROUND_TILE);
    const mat = this.own(makeSoft(W, { map: tex, rough: 0.96, rimK: 0 }));
    this.ground = new THREE.Mesh(this.own(new THREE.PlaneGeometry(600, 600, 1, 150)), mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.045;
    this.ground.userData.noCast = true;
    this.root.add(this.ground);
  }

  _track() {
    const t = this.theme;
    // 3 làn màu như ba dải đệm mềm: giữa làn sáng, mép làn sẫm nhẹ; vạch chia nét đứt bo tròn
    const tex = this.own(canvasTex(512, 512, (c, w, h) => {
      const lw = w / 3;
      t.lanes.forEach((col, i) => {
        c.fillStyle = col; c.fillRect(i * lw, 0, lw, h);
        const g = c.createLinearGradient(i * lw, 0, (i + 1) * lw, 0);
        g.addColorStop(0, 'rgba(70,40,110,0.17)'); g.addColorStop(0.2, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
        g.addColorStop(0.8, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,40,110,0.17)');
        c.fillStyle = g; c.fillRect(i * lw, 0, lw, h);
        c.strokeStyle = 'rgba(255,255,255,0.34)'; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
        for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(i * lw + lw * 0.3, y + 88); c.lineTo(i * lw + lw * 0.5, y + 50); c.lineTo(i * lw + lw * 0.7, y + 88); c.stroke(); }
      });
      c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.lineCap = 'round';
      for (const x of [lw, lw * 2]) for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x, y + 74); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h);
    }));
    tex.repeat.set(1, 420 / TRACK_TILE);
    const glowK = t.trackGlow || 0;
    const mat = this.own(makeSoft(W, { map: tex, rough: 0.5, rimK: 0, ...(glowK ? { emissive: W, emissiveMap: tex, emissiveIntensity: glowK } : {}) }));
    const geo = this.own(new THREE.PlaneGeometry(TRACK_W, 420, 1, 140));
    // dải tối mềm dưới mép đường: đường trông như nổi lên khỏi mặt đất
    const aoTex = this.own(canvasTex(64, 4, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(40,20,70,0)'); g.addColorStop(0.16, 'rgba(40,20,70,0.3)'); g.addColorStop(0.84, 'rgba(40,20,70,0.3)'); g.addColorStop(1, 'rgba(40,20,70,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, false));
    const aoMat = this.own(basic(W, { map: aoTex, transparent: true, depthWrite: false }));
    const aoGeo = this.own(new THREE.PlaneGeometry(TRACK_W + 2.6, 420, 1, 140));
    this.trackMeshes = [];
    for (const cx of this.trackX) {
      const ao = new THREE.Mesh(aoGeo, aoMat);
      ao.rotation.x = -Math.PI / 2;
      ao.position.set(cx, -0.016, 0);
      ao.renderOrder = -1;
      this.root.add(ao);
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, 0.01, 0);
      m.userData.noCast = true;
      this.root.add(m);
      this.trackMeshes.push(m, ao);
    }
    // lề đường: chuỗi hạt kẹo bóng hai màu xen kẽ; hai đường cạnh nhau dùng chung lề giữa
    const xs = [];
    for (const cx of this.trackX) for (const s of [-1, 1]) {
      const x = cx + s * (TRACK_W / 2 + 0.2);
      const near = xs.findIndex((v) => Math.abs(v - x) < 0.5);
      if (near >= 0) xs[near] = (xs[near] + x) / 2; else xs.push(x);
    }
    const N = 420;
    const bead = this.own(new THREE.CapsuleGeometry(0.17, 0.56, hi() ? 3 : 1, hi() ? 10 : 6));
    bead.rotateX(Math.PI / 2);
    const curb = new THREE.InstancedMesh(bead, gloss(W), N * xs.length);
    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();
    let k = 0;
    for (let i = 0; i < N; i++) for (const x of xs) {
      curb.setMatrixAt(k, m4.makeTranslation(x, 0.12, N / 2 - i - 0.5));
      curb.setColorAt(k, col.setHex(t.curb[i % 2]));
      k++;
    }
    curb.frustumCulled = false;
    this.root.add(curb);
    this.own(curb);
    this.curb = curb;
  }

  _layout(n, xmin, xmax, smin, smax, colors) {
    const R = this.R;
    return Array.from({ length: n }, () => ({
      x: (R() < 0.5 ? -1 : 1) * (this.sideOff + xmin + R() * (xmax - xmin)), z: -R() * SPAN,
      s: smin + R() * (smax - smin), r: R() * Math.PI * 2, c: colors ? colors[Math.floor(R() * colors.length)] : W,
    }));
  }

  // part(it) -> { y, dx?, dz?, s:[x,y,z], c?, e?:[nghiêng x, nghiêng z] }
  _pool(geo, mat, items, part, { cast = true } = {}) {
    if (!items.length) return null;
    if (mat.vertexColors && !geo.attributes.color) shade(geo);
    const mesh = new THREE.InstancedMesh(this.own(geo), mat, items.length);
    mesh.frustumCulled = false;
    if (!cast) mesh.userData.noCast = true;
    const col = new THREE.Color();
    items.forEach((it, i) => { const p = part(it); if (p.c != null) mesh.setColorAt(i, col.setHex(p.c)); });
    this.root.add(mesh);
    this.own(mesh);
    this.pools.push({ mesh, items, part, ns: new Int32Array(items.length).fill(-999999) });
    return mesh;
  }

  // một nhóm vật cho mỗi màu (khi cần màu phát sáng riêng)
  _poolByColor(geo, items, part, matOf, opts) {
    const by = new Map();
    for (const it of items) { if (!by.has(it.c)) by.set(it.c, []); by.get(it.c).push(it); }
    let first = true;
    for (const [c, list] of by) { this._pool(first ? geo : geo.clone(), matOf(c), list, part, opts); first = false; }
  }

  _glow(items, y, size, alpha, color) {
    for (const it of items) this.glowItems.push({ x: it.x, y: typeof y === 'function' ? y(it) : y * it.s, z: it.z, c: color != null ? color : it.c, size: size * it.s, a: alpha });
  }

  // ---------------- Cầu Vồng: đồng cỏ kẹo ngọt ----------------
  _scenery_rainbow() {
    const high = hi(), D = high ? 3 : 2;
    const L = (...a) => this._layout(...a);
    const fluffy = () => soft(W, { vc: true, rough: 0.8 });
    // cây bông: thân thon, tán là ba cụm tròn mềm
    const trees = L(high ? 64 : 36, 7, 30, 0.8, 1.5, [0x66d17a, 0x3fbf8f, 0xff9ac1, 0xffc94d, 0x8be07a, 0xb9a2ff]);
    this._pool(shade(new THREE.CylinderGeometry(0.13, 0.25, 1.9, 10, 3), 0.7), matte(W, { vc: true }), trees, (it) => ({ y: 0.95 * it.s, s: [it.s, it.s, it.s], c: 0xc98f5e }));
    this._pool(shade(lumpy(11, D, 0.15), 0.58, 1, 0.85), fluffy(), trees, (it) => ({ y: 2.55 * it.s, s: [1.22 * it.s, 1.1 * it.s, 1.22 * it.s], c: it.c }));
    this._pool(shade(lumpy(12, D, 0.15), 0.66, 1, 0.85), fluffy(), trees, (it) => ({ y: 3.4 * it.s, dx: 0.3 * it.s, s: [0.78 * it.s, 0.72 * it.s, 0.78 * it.s], c: it.c }));
    this._pool(shade(lumpy(13, D - 1, 0.15), 0.6, 1, 0.85), fluffy(), trees, (it) => ({ y: 2.2 * it.s, dx: -0.62 * it.s, dz: 0.3 * it.s, s: [0.7 * it.s, 0.62 * it.s, 0.7 * it.s], c: it.c }));
    // bụi cây có quả mọng
    const bushes = L(high ? 50 : 28, 4.8, 12, 0.45, 0.95, [0x5cc96a, 0x7ad86a, 0x49b96b]);
    this._pool(shade(lumpy(14, D - 1, 0.14), 0.6), fluffy(), bushes, (it) => ({ y: 0.36 * it.s, s: [it.s, 0.78 * it.s, it.s], c: it.c }));
    this._pool(shade(lumpy(15, D - 1, 0.14), 0.64), fluffy(), bushes, (it) => ({ y: 0.5 * it.s, dx: 0.6 * it.s, dz: 0.2 * it.s, s: [0.62 * it.s, 0.55 * it.s, 0.62 * it.s], c: it.c }));
    const berry = ball(high ? 1 : 0);
    const berries = merged([[berry, [0.3, 0.95, 0.5], 0.1], [berry, [-0.45, 0.8, 0.45], 0.09], [berry, [0.05, 1.08, 0.1], 0.1], [berry, [0.6, 0.6, 0.35], 0.085], [berry, [-0.2, 0.55, 0.8], 0.09], [berry, [0.75, 0.85, -0.1], 0.09]]);
    berry.dispose();
    this._pool(berries, gloss(W), bushes.filter((_, i) => i % 2 === 0), (it) => ({ y: 0, s: [it.s, 0.8 * it.s, it.s], c: it.r > 3 ? 0xff5c8a : 0xff4d4d }));
    // hoa năm cánh lay nhẹ trong gió
    const flowers = L(high ? 140 : 64, 4.3, 14, 0.8, 1.3, [0xff7eb6, 0xffd84d, 0xffffff, 0xb28dff, 0xff9f43]);
    const stem = new THREE.CylinderGeometry(0.022, 0.028, 0.42, 5, 2); stem.translate(0, 0.21, 0);
    this._pool(stem, soft(0x4caf50, { sway: 0.3 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    const pet = ball(high ? 1 : 0);
    const petals = merged(Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return [pet, [Math.cos(a) * 0.105, 0.45, Math.sin(a) * 0.105], [0.085, 0.04, 0.085]]; }));
    this._pool(petals, soft(W, { sway: 0.3, rough: 0.7 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }));
    const core = merged([[pet, [0, 0.47, 0], [0.06, 0.05, 0.06]]]);
    pet.dispose();
    this._pool(core, gloss(0xffc93d, { sway: 0.3 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    // búi cỏ ven đường
    if (high) {
      const blade = new THREE.ConeGeometry(0.035, 0.36, 4, 2); blade.translate(0, 0.18, 0);
      const tuft = merged([[blade, [0, 0, 0], 1], [blade, [0.07, 0, 0.02], 0.8, [0, 0, -0.3]], [blade, [-0.07, 0, -0.02], 0.85, [0, 0, 0.3]], [blade, [0.01, 0, 0.07], 0.7, [0.3, 0, 0]], [blade, [-0.02, 0, -0.07], 0.75, [-0.3, 0, 0]]]);
      blade.dispose();
      const tufts = L(190, 4.25, 16, 0.8, 1.5, [0x63c95a, 0x7ed868, 0x54bb58]);
      this._pool(shade(tuft, 0.62), soft(W, { vc: true, sway: 0.45, rough: 0.85 }), tufts, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }), { cast: false });
    }
    // nấm mũ đỏ chấm trắng, bóng như kẹo
    const mush = L(high ? 24 : 12, 4.6, 11, 0.6, 1.2);
    this._pool(shade(new THREE.CylinderGeometry(0.11, 0.17, 0.42, 12, 2), 0.72), soft(0xfff3df, { vc: true }), mush, (it) => ({ y: 0.21 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.36, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), gloss(0xff5252), mush, (it) => ({ y: 0.37 * it.s, s: [it.s, it.s, it.s] }));
    const dot = ball(high ? 1 : 0);
    const dots = merged([[dot, [0, 0.72, 0], [0.07, 0.03, 0.07]], [dot, [0.2, 0.62, 0.12], [0.06, 0.035, 0.06]], [dot, [-0.18, 0.63, 0.14], [0.055, 0.035, 0.055]], [dot, [0.05, 0.6, -0.24], [0.06, 0.035, 0.06]], [dot, [-0.1, 0.58, 0.27], [0.045, 0.03, 0.045]], [dot, [0.26, 0.52, -0.14], [0.05, 0.035, 0.05]]]);
    dot.dispose();
    this._pool(dots, soft(W), mush, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    // kẹo mút xoáy
    const pops = L(high ? 16 : 8, 4.5, 6.5, 0.8, 1.2, [0xff5c8a, 0xffd23f, 0x3d8bfd, 0x9b5de5, 0x35c46a]);
    this._pool(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 8), gloss(W), pops, (it) => ({ y: 0.8 * it.s, s: [it.s, it.s, it.s] }));
    const swirl = this.own(canvasTex(128, 128, (c) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 128);
      c.strokeStyle = 'rgba(255,255,255,0)'; c.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        c.strokeStyle = 'rgba(120,120,120,0.55)'; c.lineWidth = 9; c.beginPath();
        for (let a = 0; a < 26; a += 0.2) { const r = a * 2.4, x = 64 + Math.cos(a + k * Math.PI) * r, y = 64 + Math.sin(a + k * Math.PI) * r; if (a) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke();
      }
    }, false));
    const disc = new THREE.CylinderGeometry(0.44, 0.44, 0.1, 28, 1); disc.rotateX(Math.PI / 2);
    const popMat = this.own(makeSoft(W, { map: swirl, rough: 0.2 }));
    this._pool(disc, popMat, pops, (it) => ({ y: 1.85 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    this._pool(new THREE.TorusGeometry(0.44, 0.05, 8, 28), gloss(W), pops, (it) => ({ y: 1.85 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    // đồi xa tròn mịn, vài ngọn phủ "kem"
    const hills = L(26, 30, 90, 10, 24, [0x8be07a, 0x74d16c, 0x9ee68a]);
    this._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 18 : 12), 0.6, 1.08, 0.55), matte(W, { vc: true }), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s], c: it.c }), { cast: false });
    this._pool(new THREE.SphereGeometry(1.012, high ? 36 : 24, high ? 8 : 6, 0, Math.PI * 2, 0, 0.5), soft(0xfff7fb, { rough: 0.5 }), hills.filter((_, i) => i % 3 === 0), (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s] }), { cast: false });
    // bóng bay bóng loáng lơ lửng ven đường
    const bGeo = this.own(new THREE.SphereGeometry(0.5, 22, 16));
    const knot = this.own(new THREE.ConeGeometry(0.09, 0.14, 8));
    const str = this.own(new THREE.CylinderGeometry(0.008, 0.008, 1.5, 4));
    const R2 = this.R;
    for (let i = 0; i < (high ? 8 : 4); i++) {
      const g = new THREE.Group();
      const n = 1 + (i % 3);
      for (let k = 0; k < n; k++) {
        const col = RAINBOW[(i * 2 + k * 3) % 6];
        const b = new THREE.Mesh(bGeo, gloss(col, { rough: 0.16 }));
        b.scale.set(1, 1.18, 1);
        b.position.set((k - (n - 1) / 2) * 0.72, k % 2 ? 0.35 : 0, (k % 2) * 0.2);
        g.add(b);
        const kn = new THREE.Mesh(knot, gloss(col));
        kn.position.set(b.position.x, b.position.y - 0.62, b.position.z);
        g.add(kn);
        const s = new THREE.Mesh(str, matte(0xffffff));
        s.position.set(b.position.x, b.position.y - 1.4, b.position.z);
        g.add(s);
      }
      g.scale.setScalar(0.9 + R2() * 0.5);
      this.root.add(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 5 + R2() * 7), y: 3.4 + R2() * 2.2, base: -R2() * SPAN, ph: R2() * 6, bob: 0.35, sway: 0.09, spin: 0 });
    }
    // mây bồng bềnh
    const mat = this.own(makeSoft(W, { vc: true, emissive: 0xfff2f6, emissiveIntensity: 0.42, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
    const puff = this.own(shade(lumpy(21, 2, 0.1), 0.72, 1, 0.7));
    const R = rng(77);
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(puff, mat);
        m.position.set((k - n / 2) * 5.6 + R() * 2.5, R() * 2.4, R() * 2.5);
        m.scale.setScalar(4.2 + R() * 3.4);
        m.scale.y *= 0.72;
        m.rotation.y = R() * 6;
        c.add(m);
      }
      const a = (i / 14) * Math.PI * 2 + R() * 0.3;
      c.position.set(Math.sin(a) * (180 + R() * 80), 45 + R() * 35, -Math.cos(a) * (180 + R() * 80));
      c.userData.speed = 0.6 + R() * 0.8;
      this.decor.add(c);
    }
    this._skyRainbow();
    this._airBalloons(high ? 3 : 2);
    this.anim.push((dt) => { for (const c of this.decor.children) { c.position.x += (c.userData.speed || 0) * dt; if (c.position.x > 320) c.position.x = -320; } });
  }

  // ---------------- Đại Dương: rặng san hô dưới đáy biển ----------------
  _scenery_ocean() {
    const high = hi(), D = high ? 3 : 2;
    const L = (...a) => this._layout(...a);
    const CORAL = [0xff7a8a, 0xffa26b, 0xff6fa5, 0xb388eb, 0xffd166, 0xff9ed8];
    const wet = (o) => soft(W, { vc: true, rough: 0.46, ...(o || {}) });
    // san hô não: khối tròn sần mịn, ướt bóng
    const brain = L(high ? 44 : 24, 4.7, 24, 0.6, 1.5, CORAL);
    this._pool(shade(lumpy(31, D, 0.09, 2.6), 0.58), wet(), brain, (it) => ({ y: 0.45 * it.s, s: [it.s, 0.78 * it.s, it.s], c: it.c }));
    this._pool(shade(lumpy(32, D - 1, 0.09, 2.6), 0.62), wet(), brain, (it) => ({ y: 0.95 * it.s, dx: 0.5 * it.s, s: [0.6 * it.s, 0.55 * it.s, 0.6 * it.s], c: it.c }));
    // san hô cành: thân và các nhánh đầu tròn
    const cap = new THREE.CapsuleGeometry(0.1, 0.8, 3, high ? 9 : 6);
    const branchGeo = merged([
      [cap, [0, 0.55, 0], [1.25, 1, 1.25]], [cap, [0.34, 1.0, 0], [0.9, 0.75, 0.9], [0, 0, -0.75]], [cap, [-0.33, 0.9, 0.05], [0.9, 0.7, 0.9], [0, 0, 0.8]],
      [cap, [0.06, 1.3, 0.2], [0.8, 0.6, 0.8], [0.55, 0, 0.1]], [cap, [-0.05, 1.15, -0.24], [0.75, 0.55, 0.75], [-0.6, 0, -0.1]], [cap, [0.62, 1.42, 0], [0.7, 0.4, 0.7], [0, 0, -0.25]],
    ]);
    cap.dispose();
    const branch = L(high ? 38 : 20, 4.6, 20, 0.8, 1.6, CORAL);
    this._pool(shade(branchGeo, 0.56), wet(), branch, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }));
    // hải quỳ: xúc tu lắc lư theo dòng nước
    const tent = new THREE.CapsuleGeometry(0.045, 0.46, 2, 6);
    const base = new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const aneGeo = merged([[base, [0, 0, 0], [1, 1.1, 1]], ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.26 : 0.13; return [tent, [Math.cos(a) * r, 0.6, Math.sin(a) * r], 1, [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]]; })]);
    tent.dispose(); base.dispose();
    const anemones = L(high ? 26 : 12, 4.5, 14, 0.7, 1.4, [0xff9ed8, 0xffd166, 0xb9a2ff, 0xff8a5c, 0x7bdff2]);
    this._pool(shade(aneGeo, 0.55, 1.05), wet({ sway: 0.22 }), anemones, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }));
    // rong biển: dải lá thon đung đưa
    const bl = new THREE.CylinderGeometry(0.014, 0.085, 1, 5, 8); bl.translate(0, 0.5, 0);
    const weedGeo = merged([[bl, [0, 0, 0], [1, 1, 0.4]], [bl, [0.17, 0, 0.04], [0.9, 0.7, 0.4], [0, 1.1, 0]], [bl, [-0.15, 0, -0.05], [0.85, 0.52, 0.4], [0, 2.2, 0]]]);
    bl.dispose();
    const weeds = L(high ? 80 : 36, 4.5, 26, 1.3, 3.2, [0x2fb872, 0x57d18a, 0x1f9d6a, 0x8ee6a8]);
    this._pool(shade(weedGeo, 0.5, 1.1), wet({ sway: 0.2 }), weeds, (it) => ({ y: 0, s: [1.3, it.s, 1.3], c: it.c }), { cast: false });
    // đá cuội, sao biển, vỏ sò, trai ngậm ngọc
    const rocks = L(high ? 34 : 18, 4.6, 26, 0.5, 1.4, [0x7c97b5, 0x93aecb, 0x6a86a8]);
    this._pool(shade(lumpy(33, 2, 0.2), 0.6), matte(W, { vc: true }), rocks, (it) => ({ y: 0.3 * it.s, s: [it.s, 0.65 * it.s, it.s], c: it.c }));
    const sf = starGeometry().clone(); sf.rotateX(-Math.PI / 2);
    const starfish = L(high ? 24 : 12, 4.4, 13, 0.45, 0.8, [0xff8a5c, 0xff6fa5, 0xffb347, 0xb388eb]);
    this._pool(sf, soft(W, { rough: 0.5 }), starfish, (it) => ({ y: 0.07, s: [it.s, it.s * 0.9, it.s], c: it.c }), { cast: false });
    const shells = L(high ? 36 : 18, 4.3, 9, 0.6, 1.2, [0xffd1e3, 0xffffff, 0xffe9b0, 0xc9f4ff]);
    this._pool(shade(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.75), gloss(W, { vc: true, rough: 0.3 }), shells, (it) => ({ y: 0.02, s: [it.s, 0.7 * it.s, it.s], c: it.c }), { cast: false });
    const clams = L(high ? 9 : 4, 4.5, 8.5, 0.9, 1.3, [0xffc2d6, 0xd9c2ff, 0xbfeee6]);
    const half = () => new THREE.SphereGeometry(0.42, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2);
    const lower = half(); lower.rotateX(Math.PI); lower.translate(0, 0.2, 0);
    this._pool(lower, gloss(W, { rough: 0.32, side: THREE.DoubleSide }), clams, (it) => ({ y: 0.02, s: [it.s, 0.5 * it.s, it.s], c: it.c }));
    const upper = half(); upper.translate(0, 0, 0.42); upper.rotateX(-0.9); upper.translate(0, 0.2, -0.42);
    this._pool(upper, gloss(W, { rough: 0.32, side: THREE.DoubleSide }), clams, (it) => ({ y: 0.02, s: [it.s, 0.5 * it.s, it.s], c: it.c }));
    this._pool(new THREE.SphereGeometry(0.15, 16, 12), gloss(0xffffff, { rough: 0.12, emissive: 0xfff2fa, emissiveIntensity: 0.3 }), clams, (it) => ({ y: 0.17 * it.s, s: [it.s, it.s, it.s] }));
    this._glow(clams, 0.2, 1.1, 0.3, 0xffffff);
    // đồi cát xa
    const dunes = L(24, 30, 90, 10, 22, [0xf2dfae, 0xe8cf95, 0xf7e8c0]);
    this._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 16 : 10), 0.66, 1.06, 0.6), matte(W, { vc: true }), dunes, (it) => ({ y: -0.2 * it.s, s: [it.s * 1.5, it.s * 0.4, it.s], c: it.c }), { cast: false });
    this._fish(high ? 14 : 8);
    this._jelly(high ? 6 : 3);
    // vân sáng lung linh dưới đáy (ánh nắng xuyên qua mặt nước)
    if (high) {
      const tex = this.own(causticsTexture());
      const mat = this.own(new THREE.ShaderMaterial({
        uniforms: bendUniforms({ map: { value: tex }, time: clock.uTime }),
        vertexShader: `${BEND_PARS} varying vec2 vW; varying float vD;
          void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; vec4 mv = viewMatrix * wp; vD = -mv.z;
            ${bendCode('mv')}
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform sampler2D map; uniform float time; varying vec2 vW; varying float vD;
          void main(){ float a = texture2D(map, vW * 0.16 + vec2(time * 0.03, time * 0.019)).r; float b = texture2D(map, vW * 0.21 + vec2(-time * 0.024, time * 0.027) + 0.37).r;
            float c = min(a, b) * 1.5 + a * b * 0.5; float fade = 1.0 - smoothstep(20.0, 90.0, vD);
            gl_FragColor = vec4(vec3(0.7, 1.0, 0.95) * c * 0.2 * fade, 1.0); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }));
      const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(600, 600, 1, 150)), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.045;
      m.renderOrder = 2;
      this.root.add(m);
      this.caustics = m;
    }
    // quầng sáng mặt nước phía trên
    const glowT = this.own(canvasTex(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    }, false));
    const gm = new THREE.Mesh(this.own(new THREE.PlaneGeometry(300, 300)), this.own(new THREE.MeshBasicMaterial({ map: glowT, transparent: true, fog: false, depthWrite: false, toneMapped: false })));
    gm.renderOrder = -9;
    this.root.add(gm);
    this.sprites.push({ m: gm, off: [40, 190, -300], bob: 0 });
    this._lightShafts(high ? 6 : 4);
    this._turtles(high ? 2 : 1);
  }

  _fish(n) {
    const colors = [0xff9f43, 0xffd23f, 0xff7aa2, 0x6fa8ff, 0xffffff, 0x8ee6a8];
    const mb = new THREE.InstancedMesh(this.own(shade(new THREE.SphereGeometry(1, 16, 10), 0.72, 1.05)), gloss(W, { vc: true, rough: 0.3 }), n);
    const mt = new THREE.InstancedMesh(this.own(new THREE.ConeGeometry(1, 1, 4)), gloss(W, { rough: 0.35 }), n);
    const me = new THREE.InstancedMesh(this.own(new THREE.SphereGeometry(1, 8, 6)), gloss(0x2b1d3a, { rough: 0.15 }), n * 2);
    const col = new THREE.Color();
    const R = this.R;
    const fish = Array.from({ length: n }, (_, i) => {
      col.setHex(colors[i % colors.length]);
      mb.setColorAt(i, col); mt.setColorAt(i, col);
      return { ph: R() * 6.28, sp: 0.22 + R() * 0.3, y: 1.8 + R() * 4.5, z: -R() * 90, amp: 9 + R() * 10 + this.sideOff, s: 0.3 + R() * 0.3 };
    });
    for (const m of [mb, mt, me]) { m.frustumCulled = false; this.root.add(m); this.own(m); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler();
    this.anim.push((dt, time, focusZ) => {
      fish.forEach((f, i) => {
        const a = time * f.sp + f.ph;
        const x = Math.sin(a) * f.amp;
        const dir = Math.cos(a) >= 0 ? 1 : -1;
        const z = f.z - Math.ceil((f.z - focusZ + 8) / 90) * 90;
        const y = f.y + Math.sin(a * 2.3) * 0.4;
        q.identity();
        p.set(x, y, z); s.set(f.s * 1.5, f.s * 0.9, f.s * 0.55);
        mb.setMatrixAt(i, m4.compose(p, q, s));
        for (const k of [0, 1]) {
          p.set(x + dir * f.s * 0.95, y + f.s * 0.2, z + (k ? 1 : -1) * f.s * 0.4); s.setScalar(f.s * 0.14);
          me.setMatrixAt(i * 2 + k, m4.compose(p, q, s));
        }
        e.set(0, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        q.setFromEuler(e);
        p.set(x - dir * f.s * 1.75, y, z); s.set(f.s * 0.8, f.s * 0.9, f.s * 0.22);
        mt.setMatrixAt(i, m4.compose(p, q, s));
      });
      mb.instanceMatrix.needsUpdate = true; mt.instanceMatrix.needsUpdate = true; me.instanceMatrix.needsUpdate = true;
    });
  }

  _jelly(n) {
    const dome = this.own(new THREE.SphereGeometry(0.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2));
    const tg = new THREE.CylinderGeometry(0.045, 0.02, 1, 6, 6); tg.translate(0, -0.5, 0); tg.rotateX(Math.PI); // gốc ở y = 0, mọc lên rồi lật xuống bằng nhóm
    const tent = this.own(tg);
    const eye = this.own(new THREE.SphereGeometry(0.075, 10, 8));
    const colors = [0xff9ed8, 0xb9a2ff, 0x9fe8ff, 0xffd166];
    const R = this.R;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const c = colors[i % colors.length];
      const mat = this.own(makeSoft(c, { transparent: true, opacity: 0.6, fresnel: 0.6, rough: 0.2, emissive: c, emissiveIntensity: 0.35, rimK: 1.6 }));
      const tmat = this.own(makeSoft(c, { transparent: true, opacity: 0.75, rough: 0.3, emissive: c, emissiveIntensity: 0.3, sway: 0.16 }));
      const d = new THREE.Mesh(dome, mat);
      d.renderOrder = 2;
      g.add(d);
      const hang = new THREE.Group(); // xúc tu mọc "lên" trong hệ đã lật ngược nên thực tế rủ xuống
      hang.rotation.x = Math.PI;
      g.add(hang);
      for (let k = 0; k < 6; k++) {
        const t = new THREE.Mesh(tent, tmat);
        const a = (k / 6) * Math.PI * 2;
        t.position.set(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38);
        t.scale.y = 0.8 + (k % 3) * 0.25;
        hang.add(t);
      }
      for (const sx of [-1, 1]) { const m = new THREE.Mesh(eye, gloss(0x2b1d3a, { rough: 0.12 })); m.position.set(sx * 0.2, 0.26, 0.6); g.add(m); }
      const sc = 0.9 + R() * 0.8;
      g.scale.setScalar(sc);
      this.root.add(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 5.5 + R() * 9), y: 3 + R() * 3, base: -R() * SPAN, ph: R() * 6, bob: 0.5, sway: 0.08, spin: 0, glow: [c, 3.2 * sc, 0.22, 0.2] });
    }
  }

  // ---------------- Vũ Trụ: chạy trên Mặt Trăng ----------------
  _scenery_space() {
    const high = hi(), D = high ? 3 : 2;
    const L = (...a) => this._layout(...a);
    const rocks = L(high ? 56 : 30, 4.6, 28, 0.4, 1.6, [0x9a8fd0, 0x7f73ba, 0xb7addf]);
    this._pool(shade(lumpy(41, 2, 0.24), 0.56), matte(W, { vc: true }), rocks, (it) => ({ y: 0.3 * it.s, s: [it.s, 0.7 * it.s, it.s], c: it.c }));
    // miệng hố: bờ tròn nổi + lòng hố tối mềm
    const craters = L(high ? 38 : 20, 5.6, 30, 0.8, 2.6);
    const rimG = new THREE.TorusGeometry(1, 0.2, 8, high ? 32 : 20); rimG.rotateX(Math.PI / 2);
    this._pool(shade(rimG, 0.7, 1.1), matte(0xb2a9dd, { vc: true }), craters, (it) => ({ y: 0.02, s: [it.s, 0.55, it.s] }), { cast: false });
    const pitTex = this.own(blobTexture('rgba(52,38,104,0.62)', 'rgba(52,38,104,0)'));
    const pit = new THREE.CircleGeometry(1.0, 24); pit.rotateX(-Math.PI / 2);
    this._pool(pit, this.own(basic(W, { map: pitTex, transparent: true, depthWrite: false })), craters, (it) => ({ y: 0.012, s: [it.s, 1, it.s] }));
    // cụm pha lê phát sáng (mặt cắt phẳng như đá quý)
    const cone = new THREE.ConeGeometry(1, 1, 6);
    const crystalGeo = merged([[cone, [0, 0.8, 0], [0.28, 1.6, 0.28]], [cone, [0.3, 0.5, 0.05], [0.2, 1.0, 0.2], [0, 0, -0.55]], [cone, [-0.28, 0.45, -0.05], [0.18, 0.9, 0.18], [0, 0, 0.6]], [cone, [0.02, 0.4, 0.26], [0.15, 0.8, 0.15], [0.55, 0, 0]]]);
    cone.dispose();
    const crystals = L(high ? 44 : 24, 4.6, 20, 0.5, 1.4, [0x7df9ff, 0xff9ed8, 0xb69cff, 0xfff38a]);
    this._poolByColor(shade(crystalGeo, 0.75, 1.15), crystals, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), (c) => soft(c, { vc: true, flat: true, rough: 0.18, emissive: c, emissiveIntensity: 0.45, rimK: 1.4 }));
    this._glow(crystals, 0.9, 3.0, 0.26);
    // nhà vòm trạm Mặt Trăng: vỏ bóng, cửa sổ sáng đèn, ăng-ten
    const domes = L(high ? 10 : 6, 9, 26, 1.6, 3.0, [0xffffff, 0xcfe9ff, 0xffd9ec, 0xe4dcff]);
    this._pool(shade(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0.72, 1.05), gloss(W, { vc: true, rough: 0.3 }), domes, (it) => ({ y: 0, s: [it.s, 0.8 * it.s, it.s], c: it.c }));
    const win = ball(1);
    const wins = merged(Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return [win, [Math.cos(a) * 0.86, 0.36, Math.sin(a) * 0.86], [0.1, 0.12, 0.1]]; }));
    win.dispose();
    this._pool(wins, glow(0xfff0a8, 0.9), domes, (it) => ({ y: 0, s: [it.s, 0.8 * it.s, it.s] }), { cast: false });
    this._pool(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), gloss(W, { metal: 0.4 }), domes, (it) => ({ y: 0.8 * it.s + 0.5, s: [1, 1, 1] }));
    this._pool(new THREE.SphereGeometry(0.14, 12, 8), glow(0xff5c8a, 0.9), domes, (it) => ({ y: 0.8 * it.s + 1.05, s: [1, 1, 1] }), { cast: false });
    this._glow(domes, (it) => 0.8 * it.s + 1.05, 0.5, 0.4, 0xff5c8a);
    const band = new THREE.TorusGeometry(1, 0.06, 8, 40); band.rotateX(Math.PI / 2);
    this._pool(band, glow(0x7df9ff, 0.7), domes, (it) => ({ y: 0.22 * it.s, s: [0.985 * it.s, it.s, 0.985 * it.s] }), { cast: false });
    // tên lửa đứng chờ: thân trắng bóng, mũi tròn, cánh màu
    const rockets = L(high ? 7 : 4, 8, 24, 0.9, 1.5, [0xff5c8a, 0xff9f43, 0x3d8bfd, 0x35c46a]);
    this._pool(shade(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 20), 0.82), gloss(W, { vc: true, rough: 0.22 }), rockets, (it) => ({ y: 1.9 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gloss(W, { rough: 0.2 }), rockets, (it) => ({ y: 3.0 * it.s, s: [it.s, 2.1 * it.s, it.s], c: it.c }));
    this._pool(new THREE.ConeGeometry(0.78, 0.95, 20), gloss(W, { rough: 0.25 }), rockets, (it) => ({ y: 0.58 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    const stripe = new THREE.TorusGeometry(0.455, 0.05, 8, 24); stripe.rotateX(Math.PI / 2);
    this._pool(stripe, gloss(W), rockets, (it) => ({ y: 2.75 * it.s, s: [it.s, it.s, it.s], c: it.c }), { cast: false });
    this._pool(new THREE.SphereGeometry(0.2, 14, 10), glow(0x7df9ff, 0.55, { rough: 0.1 }), rockets, (it) => ({ y: 2.2 * it.s, dz: 0.4 * it.s, s: [it.s, it.s, 0.5 * it.s] }), { cast: false });
    // cột đèn tín hiệu ven đường
    const poles = L(high ? 16 : 8, 4.4, 7, 0.8, 1.3, [0x7df9ff, 0xff9ed8, 0xfff38a]);
    this._pool(new THREE.CylinderGeometry(0.035, 0.05, 1.4, 6), gloss(W, { metal: 0.4 }), poles, (it) => ({ y: 0.7 * it.s, s: [it.s, it.s, it.s] }));
    this._poolByColor(new THREE.SphereGeometry(0.16, 14, 10), poles, (it) => ({ y: 1.5 * it.s, s: [it.s, it.s, it.s] }), (c) => glow(c, 0.9), { cast: false });
    this._glow(poles, 1.5, 1.5, 0.4);
    // núi xa tròn mịn
    const mts = L(24, 34, 95, 8, 20, [0x6d62a8, 0x7f73ba, 0x8f85c4]);
    this._pool(shade(lumpy(44, 3, 0.16, 0.8), 0.6, 1.12, 0.6), matte(W, { vc: true }), mts, (it) => ({ y: -0.1 * it.s, s: [it.s * 1.3, it.s * 0.7, it.s], c: it.c }), { cast: false });
    this._ufos(high ? 3 : 2);
    // ---- bầu trời: sao và các hành tinh ----
    const R = rng(404);
    const N = high ? 650 : 350;
    const pos = new Float32Array(N * 3), colr = new Float32Array(N * 3);
    const tint = [[1, 1, 1], [1, 0.95, 0.75], [0.75, 0.9, 1], [1, 0.8, 0.95]];
    for (let i = 0; i < N; i++) {
      const a = R() * Math.PI * 2, y = -0.02 + R() * 0.98, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 520, y * 520, Math.sin(a) * r * 520], i * 3);
      colr.set(tint[Math.floor(R() * 4)], i * 3);
    }
    const sg = this.own(new THREE.BufferGeometry());
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    this.stars = new THREE.Points(sg, this.own(new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, toneMapped: false })));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    this.root.add(this.stars);
    // hành tinh có vân mây, sáng một bên như được mặt trời chiếu
    const bands = (cols) => this.own(canvasTex(64, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, false));
    const planets = [
      [-190, 95, -330, 34, ['#ffd9a0', '#ffb86b', '#ffe2b8', '#f79a5a', '#ffcf94', '#ffb86b'], 0xffe2a8],
      [150, 130, -380, 20, ['#a8f0ff', '#7bdff2', '#c9f8ff', '#5fc8e6'], 0],
      [250, 60, -240, 13, ['#ffc2e6', '#ff9ed8', '#ffd9ec', '#f582c6'], 0xffd9ec],
      [-90, 170, -420, 12, ['#d2c2ff', '#b69cff', '#c9b6ff'], 0],
      [40, 210, -300, 8, ['#fff8b8', '#fff38a', '#ffe36b'], 0],
    ];
    const pg = this.own(new THREE.SphereGeometry(1, 32, 20));
    for (const [x, y, z, r, cols, ring] of planets) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(pg, this.own(makeSoft(W, { map: bands(cols), fog: false, rough: 0.75, rimK: 1.5, emissive: new THREE.Color(cols[1]).getHex(), emissiveIntensity: 0.16, flatWorld: true })));
      m.scale.setScalar(r);
      g.add(m);
      if (ring) {
        const t = new THREE.Mesh(this.own(new THREE.TorusGeometry(r * 1.65, r * 0.13, 2, 64)), this.own(new THREE.MeshBasicMaterial({ color: ring, fog: false, toneMapped: false })));
        t.rotation.x = 1.25;
        g.add(t);
      }
      g.position.set(x, y, z);
      g.rotation.z = 0.3;
      this.decor.add(g);
    }
    this.anim.push((dt) => { for (const g of this.decor.children) g.rotation.y += dt * 0.05; });
    this._shootingStar();
  }

  _ufos(n) {
    const disc = this.own(new THREE.SphereGeometry(1, 28, 14));
    const cap = this.own(new THREE.SphereGeometry(0.55, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2));
    const lamp = this.own(new THREE.SphereGeometry(0.1, 10, 8));
    // chùm sáng mềm phía dưới
    const beamG = this.own(new THREE.CylinderGeometry(0.35, 1.5, 4.2, 20, 1, true));
    const bc = new Float32Array(beamG.attributes.position.count * 3);
    for (let i = 0; i < beamG.attributes.position.count; i++) { const t = (beamG.attributes.position.getY(i) + 2.1) / 4.2; bc.set([t * 0.5, t * 0.5, t * 0.5], i * 3); }
    beamG.setAttribute('color', new THREE.BufferAttribute(bc, 3));
    const body = [0xb69cff, 0xff9ed8, 0x7df9ff];
    const R = this.R;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const d = new THREE.Mesh(disc, gloss(body[i % body.length], { rough: 0.2, metal: 0.35 }));
      d.scale.set(1.3, 0.28, 1.3);
      g.add(d);
      const c = new THREE.Mesh(cap, glass(0xcff8ff, 0.4));
      c.position.y = 0.15;
      c.renderOrder = 2;
      g.add(c);
      for (let k = 0; k < 7; k++) {
        const l = new THREE.Mesh(lamp, glow(0xfff38a, 1.0));
        const a = (k / 7) * Math.PI * 2;
        l.position.set(Math.cos(a) * 1.05, -0.06, Math.sin(a) * 1.05);
        g.add(l);
      }
      const beam = new THREE.Mesh(beamG, this.own(basic(0xbff6ff, { vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.5 })));
      beam.position.y = -2.2;
      beam.renderOrder = 3;
      g.add(beam);
      const sc = 1.1 + R() * 0.6;
      g.scale.setScalar(sc);
      this.root.add(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 7 + R() * 8), y: 5 + R() * 3, base: -R() * SPAN, ph: R() * 6, bob: 0.6, sway: 0.1, spin: 0.8, glow: [0xfff38a, 4.2 * sc, 0.16, 0] });
    }
  }


  // Phông nền nhiều lớp: vòng trụ quanh camera, không uốn cong, không sương
  _backdrop(layers) {
    layers.forEach((L, i) => {
      const tex = this.own(canvasTex(2048, 256, (c, w, h) => L.draw(c, w, h), false));
      tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.x = 2;
      const geo = this.own(new THREE.CylinderGeometry(L.r, L.r, L.h, hi() ? 128 : 72, 1, true));
      const mat = this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, toneMapped: false }));
      const m = new THREE.Mesh(geo, mat);
      m.renderOrder = -7 + i;
      m.userData.noShadow = true;
      m.rotation.y = i * 1.3;
      this.root.add(m);
      this.backdrops.push({ m, y: L.y, r0: m.rotation.y });
    });
  }

  // Cầu vồng lớn mờ trên bầu trời, mọc lên sau dãy núi
  _skyRainbow() {
    const g = new THREE.Group();
    RAINBOW.forEach((c, i) => {
      const m = new THREE.Mesh(this.own(new THREE.TorusGeometry(150 - i * 7, 3.6, 6, 96, Math.PI)), this.own(emitBlend(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.42, fog: false, depthWrite: false, toneMapped: false }))));
      m.renderOrder = -9;
      g.add(m);
    });
    g.position.set(70, -30, -345);
    g.userData.speed = 0;
    this.decor.add(g);
  }

  // Khinh khí cầu sọc kẹo trôi chậm trên trời
  _airBalloons(n) {
    const R = rng(91);
    const cols = [[0xff5c8a, 0xffffff], [0x3d8bfd, 0xffd23f], [0x9b5de5, 0x7df9ff]];
    for (let i = 0; i < n; i++) {
      const env = new THREE.SphereGeometry(3.6, 18, 14).toNonIndexed();
      const p = env.attributes.position, col = new Float32Array(p.count * 3), c0 = new THREE.Color(cols[i][0]), c1 = new THREE.Color(cols[i][1]);
      for (let k = 0; k < p.count; k++) {
        const a = Math.atan2(p.getZ(k), p.getX(k));
        const cc = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) % 2 ? c0 : c1;
        const v = 0.72 + 0.32 * ((p.getY(k) + 3.6) / 7.2);
        col.set([cc.r * v, cc.g * v, cc.b * v], k * 3);
      }
      env.setAttribute('color', new THREE.BufferAttribute(col, 3));
      env.scale(1, 1.18, 1);
      const g = new THREE.Group();
      g.add(new THREE.Mesh(this.own(env), soft(W, { vc: true, rough: 0.5, fog: false, flatWorld: true })));
      const basket = new THREE.Mesh(this.own(new RoundedBoxGeometry(1.4, 1.1, 1.4, 2, 0.2)), soft(0xc98f5e, { rough: 0.85, fog: false, flatWorld: true }));
      basket.position.y = -5.6;
      g.add(basket);
      for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
        const r = new THREE.Mesh(this.own(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 4)), soft(0x8a5a3a, { fog: false, flatWorld: true }));
        r.position.set(x, -4.3, z);
        g.add(r);
      }
      g.position.set(-80 + i * 85 + R() * 20, 34 + R() * 22, -150 - R() * 110);
      g.userData.speed = 1.2 + R();
      this.decor.add(g);
    }
  }

  // Vệt nắng xuyên xuống từ mặt nước (Đại Dương)
  _lightShafts(n) {
    const tex = this.own(canvasTex(64, 256, (c, w, h) => {
      const gx = c.createLinearGradient(0, 0, w, 0);
      gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gx; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-in';
      const gy = c.createLinearGradient(0, 0, 0, h);
      gy.addColorStop(0, 'rgba(0,0,0,.9)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gy; c.fillRect(0, 0, w, h);
    }, false));
    const R = rng(71);
    for (let i = 0; i < n; i++) {
      const mat = this.own(new THREE.MeshBasicMaterial({ map: tex, color: 0xc8fbff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
      const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(10 + R() * 10, 110)), mat);
      m.renderOrder = -6;
      this.root.add(m);
      const side = i % 2 ? 1 : -1;
      this.sprites.push({ m, off: [side * (14 + R() * 50), 46, -70 - R() * 90], bob: 0, rz: side * (0.18 + R() * 0.12), pulse: R() * 6 });
    }
  }

  // Rùa biển bơi qua lại
  _turtles(n) {
    const R = this.R;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(this.own(shade(lumpy(81 + i, 2, 0.06, 3), 0.6, 1.1)), soft(0x3fae6a, { vc: true, rough: 0.45 }));
      shell.scale.set(1.15, 0.5, 1.4);
      g.add(shell);
      const belly = new THREE.Mesh(this.own(new THREE.SphereGeometry(1, 14, 8)), soft(0xf2e2a6, { rough: 0.6 }));
      belly.scale.set(1.05, 0.25, 1.3);
      belly.position.y = -0.18;
      g.add(belly);
      const skin = soft(0x8fd6a0, { rough: 0.55 });
      const head = new THREE.Mesh(this.own(new THREE.SphereGeometry(0.42, 14, 10)), skin);
      head.position.set(0, 0.1, 1.55);
      g.add(head);
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(this.own(new THREE.SphereGeometry(0.08, 8, 6)), gloss(0x2b1d3a, { rough: 0.12 }));
        eye.position.set(sx * 0.2, 0.22, 1.85);
        g.add(eye);
      }
      const fl = [];
      for (const [x, z, s] of [[-1, 0.7, 1], [1, 0.7, 1], [-0.8, -0.9, 0.7], [0.8, -0.9, 0.7]]) {
        const f = new THREE.Mesh(this.own(new THREE.SphereGeometry(0.5, 10, 6)), skin);
        f.scale.set(1.3 * s, 0.14, 0.5 * s);
        f.position.set(x * 1.25, -0.05, z);
        g.add(f);
        fl.push(f);
      }
      g.scale.setScalar(0.9 + R() * 0.4);
      this.root.add(g);
      const f = { g, x: 0, y: 4.5 + R() * 3, base: -40 - R() * 160, ph: R() * 6, bob: 0.4, sway: 0.05, spin: 0 };
      this.floaters.push(f);
      const amp = 12 + this.sideOff + R() * 8, sp = 0.07 + R() * 0.05;
      this.anim.push((dt, time) => {
        const a = time * sp + f.ph;
        f.x = Math.sin(a) * amp;
        g.rotation.y = Math.cos(a) >= 0 ? Math.PI / 2 : -Math.PI / 2;
        const k = Math.sin(time * 3 + f.ph);
        fl[0].rotation.y = fl[1].rotation.y = k * 0.4;
        fl[0].rotation.z = k * 0.3; fl[1].rotation.z = -k * 0.3;
      });
    }
  }

  // Sao băng thỉnh thoảng vụt qua (Vũ Trụ)
  _shootingStar() {
    const tex = this.own(canvasTex(256, 16, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.85, 'rgba(220,240,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, 0); c.lineTo(w, h); c.closePath(); c.fill();
    }, false));
    const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(1, 1)), this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })));
    m.renderOrder = -6;
    m.visible = false;
    this.root.add(m);
    const st = { t: -2, x: 0, y: 0, z: 0 };
    const R = rng(97);
    this.anim.push((dt) => {
      st.t -= dt;
      const cam = this.camera.position;
      if (st.t < -4 - R() * 0.05) { st.t = 1.1; st.x = (R() - 0.3) * 260; st.y = 110 + R() * 70; st.z = -300; }
      m.visible = st.t > 0;
      if (!m.visible) return;
      const k = 1.1 - st.t;
      m.position.set(cam.x + st.x - k * 190, cam.y + st.y - k * 75, cam.z + st.z);
      m.lookAt(cam);
      m.rotateZ(Math.atan2(75, 190) + Math.PI);
      m.scale.set(46, 1.6, 1);
      m.material.opacity = Math.min(1, st.t * 3) * Math.min(1, k * 4);
    });
  }

  // ---------------- Sân Khấu Nhảy: sân khấu tròn, đèn LED, màn hình sóng nhạc, đèn chiếu ----------------
  // ---------------- Trốn Zombie: thị trấn mùa thu lúc hoàng hôn ----------------
  _scenery_zombie() {
    const high = hi(), D = high ? 3 : 2;
    const L = (...a) => this._layout(...a);
    const fluffy = () => soft(W, { vc: true, rough: 0.8 });
    const face = (it) => (it.x < 0 ? Math.PI / 2 : -Math.PI / 2); // quay mặt ra phía đường
    // cây lá mùa thu: cam, vàng, tím
    const trees = L(high ? 50 : 28, 8, 30, 0.8, 1.5, [0xff9a3d, 0xffc94d, 0xb98cff, 0xff7a5c, 0xe0b0ff]);
    this._pool(shade(new THREE.CylinderGeometry(0.13, 0.25, 1.9, 10, 3), 0.7), matte(W, { vc: true }), trees, (it) => ({ y: 0.95 * it.s, s: [it.s, it.s, it.s], c: 0x8a5a3c }));
    this._pool(shade(lumpy(31, D, 0.15), 0.58, 1, 0.85), fluffy(), trees, (it) => ({ y: 2.55 * it.s, s: [1.22 * it.s, 1.1 * it.s, 1.22 * it.s], c: it.c }));
    this._pool(shade(lumpy(32, D, 0.15), 0.66, 1, 0.85), fluffy(), trees, (it) => ({ y: 3.4 * it.s, dx: 0.3 * it.s, s: [0.78 * it.s, 0.72 * it.s, 0.78 * it.s], c: it.c }));
    // nhà xinh: thân, mái nhọn, cửa gỗ, hai cửa sổ sáng đèn, ống khói
    const houses = L(high ? 18 : 10, 11, 21, 0.9, 1.2, [0xc9b3ff, 0x9fe0d0, 0xffc2d6, 0xffe0a0]);
    for (const h of houses) h.r = face(h);
    this._pool(shade(new RoundedBoxGeometry(3, 2.4, 3, high ? 3 : 2, 0.18), 0.75), soft(W, { vc: true, rough: 0.7 }), houses, (it) => ({ y: 1.2 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    const roof = new THREE.ConeGeometry(2.45, 1.9, 4); roof.rotateY(Math.PI / 4);
    this._pool(shade(roof, 0.7), soft(W, { vc: true, rough: 0.6 }), houses, (it) => ({ y: 3.35 * it.s, s: [it.s, it.s, it.s], c: [0x7b4fd8, 0xff7a5c, 0x5a8ad8, 0xff9a3d][Math.floor(Math.abs(it.z)) % 4] }));
    const bx = new THREE.BoxGeometry(1, 1, 1);
    const door = merged([[bx, [0, 0.65, 1.51], [0.78, 1.3, 0.08]], [bx, [0.75, 3.35, -0.55], [0.42, 1.1, 0.42]]]);
    this._pool(door, matte(0x8a5a4c, { rimK: 1 }), houses, (it) => ({ y: 0, s: [it.s, it.s, it.s] }));
    const win = merged([[bx, [-0.85, 1.5, 1.51], [0.62, 0.62, 0.06]], [bx, [0.85, 1.5, 1.51], [0.62, 0.62, 0.06]], [bx, [0, 3.1, 0.95], [0.4, 0.4, 0.06]]]);
    bx.dispose();
    this._pool(win, glow(0xffd86b, 0.9), houses, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    // bí ngô mặt cười (đèn lồng) ven đường
    const pumps = L(high ? 40 : 22, 4.6, 9, 0.6, 1.1);
    for (const p of pumps) p.r = face(p) + (this.R() - 0.5) * 0.6;
    const pb = new THREE.SphereGeometry(0.5, high ? 22 : 14, high ? 14 : 10);
    { // khía múi bí
      const pa = pb.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const a = Math.atan2(v.z, v.x); const k = 1 - 0.07 * Math.pow(Math.abs(Math.cos(a * 4)), 3); pa.setXYZ(i, v.x * k, v.y * 0.82, v.z * k); }
      pb.computeVertexNormals();
    }
    this._pool(shade(pb, 0.7, 1.05), soft(W, { vc: true, rough: 0.45 }), pumps, (it) => ({ y: 0.4 * it.s, s: [it.s, it.s, it.s], c: 0xff8c1a }));
    this._pool(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 7), matte(0x5a8a3a), pumps, (it) => ({ y: 0.88 * it.s, s: [it.s, it.s, it.s] }), { cast: false });
    const tri = new THREE.ConeGeometry(0.09, 0.12, 3); tri.rotateX(Math.PI / 2);
    const mouthG = new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14, 1, false, Math.PI / 2, Math.PI); mouthG.rotateX(Math.PI / 2);
    const faceG = merged([[tri, [-0.15, 0.46, 0.4], 1, [0, 0, Math.PI]], [tri, [0.15, 0.46, 0.4], 1, [0, 0, Math.PI]], [mouthG, [0, 0.3, 0.41], [1, 0.75, 1]]]);
    tri.dispose(); mouthG.dispose();
    this._pool(faceG, glow(0xffe28a, 1.2), pumps, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    this._glow(pumps, 0.45, 1.5, 0.3, 0xffb347);
    // hàng rào gỗ thấp chạy dọc đường
    const fences = L(high ? 30 : 16, 4.4, 5.6, 1, 1);
    const pk = new THREE.BoxGeometry(0.16, 0.8, 0.08), rail = new THREE.BoxGeometry(0.06, 0.1, 3.0), tip = new THREE.ConeGeometry(0.11, 0.18, 4);
    const fenceG = merged([...[-1.2, -0.6, 0, 0.6, 1.2].flatMap((z) => [[pk, [0, 0.4, z]], [tip, [0, 0.89, z], 1, [0, Math.PI / 4, 0]]]), [rail, [0.02, 0.3, 0]], [rail, [0.02, 0.62, 0]]]);
    pk.dispose(); rail.dispose(); tip.dispose();
    this._pool(shade(fenceG, 0.8), soft(0xe6d6f6, { vc: true, rough: 0.7 }), fences, (it) => ({ y: 0, s: [1, 1, 1] }));
    // cột đèn lồng hai bên đường
    const lamps = L(high ? 14 : 8, 5.4, 6.2, 1, 1);
    this._pool(new THREE.CylinderGeometry(0.07, 0.1, 3.2, 8), gloss(0x5a4a8a), lamps, (it) => ({ y: 1.6, s: [1, 1, 1] }));
    this._pool(new THREE.SphereGeometry(0.26, 14, 10), glow(0xffb347, 1.1), lamps, (it) => ({ y: 3.3, s: [1, 1.15, 1] }), { cast: false });
    this._glow(lamps, 3.3, 3.4, 0.38, 0xffc26b);
    // đồi xa
    const hillsI = L(24, 30, 90, 10, 24, [0x6fa86a, 0x8a6ac4, 0x7cb46a]);
    this._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 18 : 12), 0.6, 1.08, 0.55), matte(W, { vc: true }), hillsI, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s], c: it.c }), { cast: false });
    // dơi nhỏ dễ thương vỗ cánh bay lượn
    const batBody = this.own(new THREE.SphereGeometry(0.28, 14, 10));
    const wingG = this.own((() => { // nửa hình elip xoè sang phải, mép dưới có ba khía
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.1);
      sh.quadraticCurveTo(0.3, 0.32, 0.6, 0.16);
      sh.quadraticCurveTo(0.52, -0.02, 0.44, -0.12);
      sh.quadraticCurveTo(0.36, -0.03, 0.29, -0.13);
      sh.quadraticCurveTo(0.21, -0.03, 0.13, -0.12);
      sh.quadraticCurveTo(0.06, -0.04, 0, -0.06);
      sh.closePath();
      return new THREE.ShapeGeometry(sh, 6);
    })());
    const eyeG = this.own(new THREE.SphereGeometry(0.06, 8, 6));
    const R2 = this.R, bats = [];
    for (let i = 0; i < (high ? 7 : 4); i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(batBody, soft(0x6a4cb0, { rough: 0.6 })); b.scale.set(1, 0.9, 0.85); g.add(b);
      for (const sd of [-1, 1]) {
        const wg = new THREE.Group(); wg.position.set(sd * 0.18, 0.05, 0);
        const w = new THREE.Mesh(wingG, soft(0x8a6ad0, { rough: 0.7, side: THREE.DoubleSide }));
        w.scale.x = sd; w.position.x = sd * 0.05;
        wg.add(w); g.add(wg); g.userData[sd > 0 ? 'wr' : 'wl'] = wg;
        const e = new THREE.Mesh(eyeG, basic(0xffffff)); e.position.set(sd * 0.1, 0.06, 0.24); g.add(e);
        const pu = new THREE.Mesh(eyeG, basic(0x2b1d3a)); pu.scale.setScalar(0.5); pu.position.set(sd * 0.1, 0.06, 0.29); g.add(pu);
      }
      g.scale.setScalar(0.9 + R2() * 0.4);
      this.root.add(g);
      bats.push(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 4 + R2() * 8), y: 4 + R2() * 2.5, base: -R2() * SPAN, ph: R2() * 6, bob: 0.6, sway: 0.25, spin: 0 });
    }
    this.anim.push((dt, time) => { bats.forEach((g, i) => { const a = Math.sin(time * 13 + i) * 0.75; g.userData.wl.rotation.z = a; g.userData.wr.rotation.z = -a; }); });
    // mây hồng tím
    const mat = this.own(makeSoft(W, { vc: true, emissive: 0xffd6e8, emissiveIntensity: 0.32, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
    const puff = this.own(shade(lumpy(22, 2, 0.1), 0.72, 1, 0.7));
    const R = rng(79);
    for (let i = 0; i < 10; i++) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(puff, mat);
        m.position.set((k - n / 2) * 5.6 + R() * 2.5, R() * 2.4, R() * 2.5);
        m.scale.setScalar(4 + R() * 3.2); m.scale.y *= 0.7; m.rotation.y = R() * 6;
        c.add(m);
      }
      const a = (i / 10) * Math.PI * 2 + R() * 0.3;
      c.position.set(Math.sin(a) * (180 + R() * 80), 40 + R() * 35, -Math.cos(a) * (180 + R() * 80));
      c.userData.speed = 0.5 + R() * 0.6;
      this.decor.add(c);
    }
    this.anim.push((dt) => { for (const c of this.decor.children) { c.position.x += (c.userData.speed || 0) * dt; if (c.position.x > 320) c.position.x = -320; } });
  }

  _scenery_dance() {
    const high = hi();
    const g = new THREE.Group();
    this.root.add(g);
    const RS = 6.3;
    // quảng trường lát đá dưới sân khấu
    const plaza = new THREE.Mesh(this.own(new THREE.CircleGeometry(11, high ? 64 : 36)), soft(0xe8dcff, { rough: 0.75 }));
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = -0.585;
    plaza.userData.noCast = true;
    g.add(plaza);
    // bệ sân khấu + viền đèn neon
    const base = new THREE.Mesh(this.own(new THREE.CylinderGeometry(RS, RS + 0.3, 0.62, high ? 72 : 40)), gloss(0x4a2f96, { rough: 0.32 }));
    base.position.y = -0.31;
    g.add(base);
    for (const [r, y, c] of [[RS, -0.005, 0xff5ca8], [RS + 0.3, -0.58, 0x7df9ff]]) {
      const rim = new THREE.Mesh(this.own(new THREE.TorusGeometry(r, 0.08, 8, high ? 120 : 64)), glow(c, 1.0));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y;
      rim.userData.noShadow = true;
      g.add(rim);
    }
    // ô đèn LED lục giác (đổi màu theo nhạc)
    const cells = [];
    for (let r = -9; r <= 9; r++) for (let q = -10; q <= 10; q++) {
      const x = 0.8 * (q + r / 2), z = 0.693 * r, d = Math.hypot(x, z);
      if (d < RS - 0.45) cells.push({ x, z, d, a: Math.atan2(z, x) });
    }
    const tiles = new THREE.InstancedMesh(this.own(new THREE.CylinderGeometry(0.37, 0.37, 0.04, 6)), this.own(basic(W)), cells.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    cells.forEach((c, i) => { tiles.setMatrixAt(i, m4.makeTranslation(c.x, -0.005, c.z)); tiles.setColorAt(i, col.setHex(0x5a3ab0)); });
    tiles.frustumCulled = false;
    tiles.userData.noShadow = true;
    g.add(tiles);
    this.own(tiles);
    // màn hình phía sau: khung đèn hồng, cột sóng nhạc, ngôi sao lớn
    const scr = new THREE.Mesh(this.own(new RoundedBoxGeometry(13, 5.4, 0.5, high ? 4 : 2, 0.35)), gloss(0x241a52, { rough: 0.25 }));
    scr.position.set(0, 2.9, -7.4);
    g.add(scr);
    const frame = new THREE.Mesh(this.own(new RoundedBoxGeometry(13.7, 6.1, 0.3, 2, 0.45)), glow(0xff5ca8, 0.75));
    frame.position.set(0, 2.9, -7.65);
    g.add(frame);
    const NB = 17;
    const barGeo = new THREE.CapsuleGeometry(0.2, 1, 3, 8);
    barGeo.translate(0, 0.7, 0);
    const bars = new THREE.InstancedMesh(this.own(barGeo), this.own(basic(W)), NB);
    for (let i = 0; i < NB; i++) bars.setColorAt(i, col.setHSL(i / NB * 0.85, 0.85, 0.62));
    bars.frustumCulled = false;
    bars.userData.noShadow = true;
    g.add(bars);
    this.own(bars);
    const bigStar = new THREE.Mesh(starGeometry(), glow(0xffd23f, 0.85));
    bigStar.scale.setScalar(2.2);
    bigStar.position.set(0, 4.75, -7.05);
    g.add(bigStar);
    // giàn đèn + đèn chiếu đổi màu, đung đưa theo nhạc
    const metal = gloss(0xd6d8ff, { metal: 0.55, rough: 0.25 });
    for (const sx of [-1, 1]) {
      const t = new THREE.Mesh(this.own(new THREE.BoxGeometry(0.32, 7.6, 0.32)), metal);
      t.position.set(sx * 7.3, 3.2, -5.6);
      g.add(t);
    }
    const top = new THREE.Mesh(this.own(new THREE.BoxGeometry(15, 0.32, 0.32)), metal);
    top.position.set(0, 6.9, -5.6);
    g.add(top);
    const beamGeo = new THREE.ConeGeometry(1.7, 7.4, 28, 1, true).toNonIndexed();
    beamGeo.translate(0, -3.7, 0);
    const bp = beamGeo.attributes.position, bc = new Float32Array(bp.count * 3);
    for (let k = 0; k < bp.count; k++) { const v = Math.pow(1 - Math.min(1, -bp.getY(k) / 7.4), 1.6); bc.set([v, v, v], k * 3); }
    beamGeo.setAttribute('color', new THREE.BufferAttribute(bc, 3));
    const beams = [-4.6, -1.6, 1.6, 4.6].map((x, i) => {
      const head = new THREE.Mesh(this.own(new THREE.CylinderGeometry(0.22, 0.32, 0.5, 12)), gloss(0x2b2b45, { rough: 0.3 }));
      head.position.set(x, 6.55, -5.6);
      g.add(head);
      const mat = this.own(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
      const b = new THREE.Mesh(this.own(beamGeo.clone()), mat);
      b.renderOrder = 3;
      b.userData.noShadow = true;
      const piv = new THREE.Group();
      piv.position.set(x, 6.35, -5.6);
      piv.add(b);
      g.add(piv);
      return { piv, mat, i };
    });
    beamGeo.dispose();
    // quả cầu disco
    const disco = new THREE.Mesh(this.own(new THREE.SphereGeometry(0.62, high ? 20 : 12, high ? 14 : 8)), soft(0xe6e3ff, { rough: 0.1, metal: 0.85, flat: true, emissive: 0x6a5acd, emissiveIntensity: 0.3 }));
    disco.position.set(0, 5.25, -3.2);
    g.add(disco);
    const cord = new THREE.Mesh(this.own(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 4)), metal);
    cord.position.set(0, 6.6, -3.2);
    g.add(cord);
    // loa hai bên, màng loa nhún theo tiếng trống
    const woofers = [];
    for (const sx of [-1, 1]) {
      const sp = new THREE.Group();
      sp.position.set(sx * 7.0, -0.6, -2.4);
      sp.rotation.y = -sx * 0.4;
      g.add(sp);
      const box = new THREE.Mesh(this.own(new RoundedBoxGeometry(1.5, 2.6, 1.2, 2, 0.16)), gloss(0x2d2366, { rough: 0.3 }));
      box.position.y = 1.3;
      sp.add(box);
      for (const [y, r] of [[0.85, 0.5], [1.95, 0.28]]) {
        const w = new THREE.Group();
        w.position.set(0, y, 0.61);
        sp.add(w);
        const cone = new THREE.Mesh(this.own(new THREE.CylinderGeometry(r, r * 0.45, 0.16, 24)), gloss(0x1b1540, { rough: 0.4 }));
        cone.rotation.x = Math.PI / 2;
        w.add(cone);
        const ring = new THREE.Mesh(this.own(new THREE.TorusGeometry(r, 0.055, 6, 28)), glow(sx < 0 ? 0x7df9ff : 0xff9ed8, 1.0));
        ring.position.z = 0.08;
        w.add(ring);
        woofers.push(w);
      }
    }
    // chùm bóng bay hai bên sân khấu
    const bGeo = this.own(new THREE.SphereGeometry(0.42, 18, 14));
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const c = RAINBOW[(k * 2 + (sx > 0 ? 1 : 0)) % 6];
        const b = new THREE.Mesh(bGeo, gloss(c, { rough: 0.15 }));
        b.scale.set(1, 1.18, 1);
        b.position.set(sx * (6.0 + (k % 2) * 0.55), 1.6 + k * 0.4, -4.4 + (k - 2) * 0.3);
        g.add(b);
      }
    }
    // dây cờ đuôi nheo + bóng đèn
    const NF = 26;
    const flags = new THREE.InstancedMesh(this.own((() => { const c = new THREE.ConeGeometry(0.26, 0.5, 3); c.scale(1, 1, 0.22); c.rotateX(Math.PI); return c; })()), soft(W, { rough: 0.7 }), NF);
    for (let k = 0; k < NF; k++) {
      const x = -7.2 + (14.4 * (k + 0.5)) / NF;
      const y = 6.55 - 1.1 * (1 - (x / 7.3) ** 2);
      flags.setMatrixAt(k, m4.makeTranslation(x, y - 0.27, -5.45));
      flags.setColorAt(k, col.setHex(RAINBOW[k % 6]));
      this.glowItems.push({ x, y: y + 0.02, z: -5.4, c: [0xfff3a0, 0xffd0f0, 0xb8f6ff][k % 3], size: 0.9, a: 0.5 });
    }
    flags.frustumCulled = false;
    g.add(flags);
    this.own(flags);
    // cột đèn quanh quảng trường
    for (const [x, z] of [[-9.6, 2.5], [9.6, 2.5], [-10.5, -4], [10.5, -4], [-8, -10], [8, -10]]) {
      const p = new THREE.Mesh(this.own(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8)), metal);
      p.position.set(x, 1.1, z);
      g.add(p);
      const lamp = new THREE.Mesh(this.own(new THREE.SphereGeometry(0.28, 14, 10)), glow(0xfff0b8, 1.2));
      lamp.position.set(x, 2.95, z);
      g.add(lamp);
      this.glowItems.push({ x, y: 2.95, z, c: 0xffe9a8, size: 3.2, a: 0.45 });
    }
    // cây xanh quanh quảng trường
    const R = this.R;
    const trees = [];
    for (let i = 0; i < (high ? 46 : 28); i++) {
      const a = -Math.PI * (0.08 + R() * 0.84), r = 13 + R() * 22;
      trees.push({ x: Math.cos(a) * r * 1.2, z: Math.sin(a) * r * 0.9 - 4, s: 0.9 + R() * 0.8, r: R() * 6, c: [0x66d17a, 0x3fbf8f, 0xff9ac1, 0xffc94d, 0x8be07a, 0xb9a2ff][i % 6] });
    }
    for (let i = 0; i < 10; i++) trees.push({ x: (i % 2 ? 1 : -1) * (12 + R() * 8), z: -2 + R() * 9, s: 0.8 + R() * 0.5, r: R() * 6, c: [0x66d17a, 0x8be07a, 0xff9ac1][i % 3] });
    const D = high ? 3 : 2;
    const fluffy = soft(W, { vc: true, rough: 0.8 });
    this._pool(shade(new THREE.CylinderGeometry(0.13, 0.25, 1.9, 10, 3), 0.7), matte(W, { vc: true }), trees, (it) => ({ y: 0.95 * it.s - 0.6, s: [it.s, it.s, it.s], c: 0xc98f5e }));
    this._pool(shade(lumpy(11, D, 0.15), 0.58, 1, 0.85), fluffy, trees, (it) => ({ y: 2.55 * it.s - 0.6, s: [1.22 * it.s, 1.1 * it.s, 1.22 * it.s], c: it.c }));
    this._pool(shade(lumpy(12, D, 0.15), 0.66, 1, 0.85), fluffy, trees, (it) => ({ y: 3.4 * it.s - 0.6, dx: 0.3 * it.s, s: [0.78 * it.s, 0.72 * it.s, 0.78 * it.s], c: it.c }));
    // sao trên bầu trời hoàng hôn
    const SR = rng(505), N = high ? 320 : 180;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = SR() * Math.PI * 2, y = 0.18 + SR() * 0.8, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 520, y * 520, Math.sin(a) * r * 520], i * 3);
    }
    const sg = this.own(new THREE.BufferGeometry());
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(sg, this.own(new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, color: 0xfff4ff, fog: false, depthWrite: false, toneMapped: false, transparent: true, opacity: 0.85 })));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    this.root.add(this.stars);

    // ---- chuyển động theo nhạc ----
    const PAL = [0xff5c8a, 0xffd23f, 0x7df9ff, 0xb98cff, 0x5fe08a, 0xff9f43].map((h) => new THREE.Color(h));
    const ICE = new THREE.Color(0x9fe8ff), DIM = new THREE.Color(0x4a2f96);
    const eqH = new Float32Array(NB).fill(0.5);
    const sc = new THREE.Vector3(), q = new THREE.Quaternion(), pp = new THREE.Vector3();
    this.anim.push((dt, time) => {
      const M = this.music;
      const beat = M.live ? M.beat : time * (DANCE_BPM / 60);
      const bt = beat - Math.floor(beat), bi = Math.floor(beat);
      const kick = M.live ? M.kick : Math.pow(1 - bt, 3);
      const lv = M.live ? M.level : 0.6;
      const fz = !!M.freeze;
      cells.forEach((c, i) => {
        if (fz) col.copy(ICE).multiplyScalar(0.45 + 0.12 * Math.sin(time * 3 + c.d * 2));
        else {
          const ring = Math.floor(c.d / 0.9);
          const sector = Math.floor(((c.a + Math.PI) / (Math.PI * 2)) * 6);
          const idx = ((((bi & 1) ? sector : ring) + bi) % 6 + 6) % 6;
          const on = ((ring + bi) & 1) === 0;
          col.copy(PAL[idx]).multiplyScalar(0.3 + (on ? 0.7 : 0.25) * (0.35 + 0.65 * kick) * (0.5 + 0.5 * lv));
          if (!M.live && !on) col.lerp(DIM, 0.5);
        }
        tiles.setColorAt(i, col);
      });
      tiles.instanceColor.needsUpdate = true;
      for (let i = 0; i < NB; i++) {
        const x = -5.6 + (11.2 * i) / (NB - 1);
        const shape = 0.55 + 0.45 * Math.sin(i * 0.37 + 0.6);
        const tgt = fz ? 0.12 : 0.25 + lv * shape * (0.45 + 0.55 * Math.abs(Math.sin(beat * Math.PI * 0.5 + i * 1.7))) * (0.55 + 0.45 * kick) * 1.9;
        eqH[i] += (tgt - eqH[i]) * Math.min(1, dt * 14);
        bars.setMatrixAt(i, m4.compose(pp.set(x, 0.55, -7.1), q.identity(), sc.set(1, eqH[i], 1)));
      }
      bars.instanceMatrix.needsUpdate = true;
      for (const B of beams) {
        if (!fz) {
          B.piv.rotation.z = Math.sin(beat * Math.PI * 0.5 + B.i * 1.3) * 0.38;
          B.piv.rotation.x = -0.5 + Math.sin(beat * Math.PI * 0.25 + B.i) * 0.12;
          B.mat.color.setHSL((B.i * 0.23 + beat * 0.015) % 1, 0.85, 0.62);
        } else B.mat.color.setHex(0x9fe8ff);
        B.mat.opacity = fz ? 0.1 : 0.16 + 0.2 * kick * lv;
      }
      if (!fz) disco.rotation.y += dt * 0.9;
      for (const w of woofers) { const k = 1 + (fz ? 0 : 0.1 * kick * lv); w.scale.set(k, k, 1 + (fz ? 0 : 0.35 * kick)); }
      bigStar.scale.setScalar(2.1 + (fz ? 0 : 0.4 * kick * lv));
      bigStar.rotation.z = Math.sin(beat * 0.5) * 0.15;
      bigStar.material.emissiveIntensity = fz ? 0.3 : 0.6 + 0.5 * kick;
    });
  }

  // ---------------- Hồ Câu Cá ----------------
  _scenery_fish() { buildPond(this, { canvasTex, GROUND, causticsTexture }); }
  _scenery_snow() { buildSnow(this, { canvasTex, SPAN, TRACK_TILE }); }
  // ---------------- Phố Ván Trượt: phố đi bộ ngày hội (cảnh dựng ở street.js), thêm khinh khí cầu trên trời ----------------
  _scenery_skate() { buildStreet(this, { canvasTex, SPAN, TRACK_TILE }); this._airBalloons(2); }

  // Đồi Golf: chỉ có mây trên trời; sân của từng hố do golfview.js dựng
  // ---------------- Thung Lũng Khủng Long: rừng dương xỉ, hồ nước, núi lửa xa; bạn khủng long chạy cùng bé ----------------
  _scenery_dino() {
    const high = hi(), D = high ? 3 : 2;
    const L = (...a) => this._layout(...a);
    const R = this.R, so = this.sideOff;
    const leafy = (o) => soft(W, { vc: true, rough: 0.8, ...(o || {}) });
    // vùng (hành trình): 0 Rừng Dương Xỉ · 1 Hồ Cổ Dài (nhiều hồ, nhiều khủng long cổ dài) · 2 Núi Lửa (ít hồ, nhiều đá, ít cây)
    const zone = this.theme.zone || 0;
    const Z = (a, b, c) => (zone === 0 ? a : zone === 1 ? b : c);
    // hồ nước hai bên xen kẽ (cây cối không mọc trong hồ)
    const lakes = Z([[-1, -36, 9, 20], [1, -122, 10, 24], [-1, -206, 9, 19]], [[-1, -30, 12, 26], [1, -95, 13, 28], [-1, -165, 11, 24], [1, -228, 12, 22]], [[1, -120, 7, 14]])
      .map(([sd, z, rx, rz]) => ({ sd, x: sd * (so + 19 + rx), z, rx, rz }));
    // chỗ đứng của khủng long cổ dài (cạnh hồ) — cũng không cho cây cối mọc đè lên
    const necks = lakes.slice(0, Z(high ? 3 : 2, high ? 4 : 3, 1)).map((k) => ({ sd: k.sd, x: k.sd * (so + 16), z: k.z + k.rz * 0.35, rx: 4.5, rz: 5.5 }));
    const zones = [...lakes, ...necks];
    const wrapDz = (dz) => { dz %= SPAN; if (dz > SPAN / 2) dz -= SPAN; else if (dz < -SPAN / 2) dz += SPAN; return dz; };
    const inLake = (it, pad) => zones.some((k) => ((it.x - k.x) / (k.rx + pad)) ** 2 + (wrapDz(it.z - k.z) / (k.rz + pad)) ** 2 < 1);
    const dry = (items, pad = 2) => items.filter((it) => !inLake(it, pad));
    const lk = lakes.map((k) => ({ x: k.x, z: k.z, s: 1, r: 0, k }));
    const disc = () => new THREE.CircleGeometry(1, high ? 48 : 28).rotateX(-Math.PI / 2);
    this._pool(disc(), matte(0xe9d6a2, { rimK: 0 }), lk, (it) => ({ y: -0.025, s: [it.k.rx + 2.4, 1, it.k.rz + 2.8] }), { cast: false });
    const waterTex = this.own(canvasTex(256, 256, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#3fb0d8'); g.addColorStop(0.72, '#5ccae6'); g.addColorStop(1, '#96e2ee');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const Rw = rng(31);
      c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const x = 40 + Rw() * 176, y = 40 + Rw() * 176, r = 6 + Rw() * 12; c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    }, false));
    this._pool(disc(), this.own(makeSoft(W, { map: waterTex, rough: 0.1, rimK: 0, emissive: 0x2a8fb0, emissiveIntensity: 0.15 })), lk, (it) => ({ y: 0.012, s: [it.k.rx, 1, it.k.rz] }), { cast: false });
    // lá súng, hoa sen hồng, cỏ nến ven hồ
    const pads = [], reeds = [];
    for (const k of lakes) {
      for (let i = 0; i < (high ? 9 : 5); i++) { const a = R() * 6.283, d = 0.25 + R() * 0.55; pads.push({ x: k.x + Math.cos(a) * k.rx * d, z: k.z + Math.sin(a) * k.rz * d, s: 0.6 + R() * 0.6, r: R() * 6.283, c: R() < 0.3 ? 0x86d460 : 0x5fbf4a }); }
      for (let i = 0; i < (high ? 18 : 8); i++) { const a = R() * 6.283, d = 1.03 + R() * 0.12; reeds.push({ x: k.x + Math.cos(a) * k.rx * d, z: k.z + Math.sin(a) * k.rz * d, s: 0.75 + R() * 0.5, r: R() * 6.283 }); }
    }
    this._pool(new THREE.CircleGeometry(1, 16, 0.35, Math.PI * 2 - 0.7).rotateX(-Math.PI / 2), soft(W, { rough: 0.5 }), pads, (it) => ({ y: 0.03, s: [it.s, 1, it.s], c: it.c }), { cast: false });
    const pb = ball(high ? 1 : 0);
    const lotus = merged([...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return [pb, [Math.cos(a) * 0.12, 0.1, Math.sin(a) * 0.12], [0.07, 0.06, 0.15], [0, Math.PI / 2 - a, 0]]; })]);
    this._pool(lotus, soft(0xff9ec4, { rough: 0.5 }), pads.filter((_, i) => i % 3 === 0), (it) => ({ y: 0.02, s: [it.s, it.s, it.s] }), { cast: false });
    this._pool(merged([[pb, [0, 0.16, 0], [0.06, 0.05, 0.06]]]), gloss(0xffd23f), pads.filter((_, i) => i % 3 === 0), (it) => ({ y: 0.02, s: [it.s, it.s, it.s] }), { cast: false });
    pb.dispose();
    const stem = new THREE.CylinderGeometry(0.025, 0.032, 1.6, 5); stem.translate(0, 0.8, 0);
    this._pool(stem, soft(0x6fae4a, { sway: 0.4 }), reeds, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    const cat = new THREE.CapsuleGeometry(0.065, 0.26, 2, 6); cat.translate(0, 1.56, 0);
    this._pool(cat, soft(0x9a6a44, { sway: 0.4, rough: 0.8 }), reeds.filter((_, i) => i % 2 === 0), (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    // cây rừng tán to
    const trees = dry(L(Z(high ? 40 : 24, high ? 32 : 20, high ? 16 : 10), 11, 34, 0.9, 1.6, zone === 2 ? [0x6fa84a, 0x5f9a48, 0x88b85a] : [0x4fae5a, 0x3f9f63, 0x63c068, 0x7acb63, 0x56b46e]), 3);
    this._pool(shade(new THREE.CylinderGeometry(0.2, 0.36, 3.8, 10, 3), 0.65), matte(W, { vc: true }), trees, (it) => ({ y: 1.9 * it.s, s: [it.s, it.s, it.s], c: 0x9a6a44 }));
    this._pool(shade(lumpy(43, D, 0.16), 0.58, 1, 0.85), leafy(), trees, (it) => ({ y: 4.3 * it.s, s: [1.9 * it.s, 1.35 * it.s, 1.9 * it.s], c: it.c }));
    this._pool(shade(lumpy(44, D, 0.16), 0.64, 1, 0.85), leafy(), trees, (it) => ({ y: 5.3 * it.s, dx: 0.4 * it.s, s: [1.2 * it.s, 0.95 * it.s, 1.2 * it.s], c: it.c }));
    this._pool(shade(lumpy(45, D - 1, 0.16), 0.6, 1, 0.85), leafy(), trees, (it) => ({ y: 3.7 * it.s, dx: -0.9 * it.s, dz: 0.4 * it.s, s: [1.05 * it.s, 0.85 * it.s, 1.05 * it.s], c: it.c }));
    // cây cọ thân vảy, tàu lá rủ (hơi nghiêng)
    const palms = dry(L(Z(high ? 30 : 16, high ? 26 : 14, high ? 22 : 12), 10.5, 26, 0.85, 1.4), 2);
    {
      const pf = frondGeo(2.4, 0.5, 0.62, 10, high ? 12 : 8);
      const crown = frondBunch(pf, high ? 9 : 7, 0.4, 4.15);
      pf.dispose();
      const parts = [[new THREE.CylinderGeometry(0.17, 0.3, 4.2, high ? 10 : 7, high ? 4 : 1), [0, 2.1, 0], 1]];
      const rings = high ? 7 : 4;
      for (let i = 0; i < rings; i++) parts.push([new THREE.TorusGeometry(0.29 - i * (0.12 / rings), 0.055, high ? 5 : 4, high ? 12 : 8), [0, 0.35 + i * (3.85 / rings), 0], 1, [Math.PI / 2, 0, 0]]);
      const trunk = merged(parts);
      for (const [g] of parts) g.dispose();
      this._pool(shade(trunk, 0.66, 1.02), matte(W, { vc: true }), palms, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: 0xc29468, e: [0.06 * Math.sin(it.r * 3), 0.07 * Math.cos(it.r * 2)] }));
      this._pool(shade(crown, 0.58, 1.06), leafy({ sway: 0.18 }), palms, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: [0x4fae4a, 0x62c052, 0x3f9f48][Math.floor(it.r) % 3], e: [0.06 * Math.sin(it.r * 3), 0.07 * Math.cos(it.r * 2)] }));
    }
    // dương xỉ xoè tròn ven đường (lay trong gió)
    {
      const ff = frondGeo(1.0, 0.15, 0.45, 6, high ? 10 : 7);
      const fern = frondBunch(ff, high ? 7 : 5, 0.55);
      ff.dispose();
      const ferns = dry(L(Z(high ? 100 : 46, high ? 92 : 42, high ? 56 : 26), 5.0, 18, 0.75, 1.35, zone === 2 ? [0x8fb85a, 0x7fae4a, 0xa6c46a] : [0x5fbf4a, 0x4fae5a, 0x7ccf5e, 0x6ac25a]), 0.5);
      this._pool(shade(fern, 0.55, 1.05), leafy({ sway: 0.35 }), ferns, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }), { cast: high });
    }
    // hoa nhỏ nhiều màu
    const flowers = dry(L(high ? 56 : 24, 4.4, 14, 0.8, 1.3, zone === 2 ? [0xff9f43, 0xffd84d, 0xff7a5c] : [0xff7eb6, 0xffd84d, 0xffffff, 0xff9f43]), 0.5);
    const fs = new THREE.CylinderGeometry(0.022, 0.028, 0.42, 5, 2); fs.translate(0, 0.21, 0);
    this._pool(fs, soft(0x4caf50, { sway: 0.3 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    const pet = ball(high ? 1 : 0);
    const petals = merged(Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return [pet, [Math.cos(a) * 0.105, 0.45, Math.sin(a) * 0.105], [0.085, 0.04, 0.085]]; }));
    this._pool(petals, soft(W, { sway: 0.3, rough: 0.7 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }));
    this._pool(merged([[pet, [0, 0.47, 0], [0.06, 0.05, 0.06]]]), gloss(0xffc93d, { sway: 0.3 }), flowers, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
    pet.dispose();
    if (high) { // búi cỏ
      const blade = new THREE.ConeGeometry(0.035, 0.36, 4, 2); blade.translate(0, 0.18, 0);
      const tuft = merged([[blade, [0, 0, 0], 1], [blade, [0.07, 0, 0.02], 0.8, [0, 0, -0.3]], [blade, [-0.07, 0, -0.02], 0.85, [0, 0, 0.3]], [blade, [0.01, 0, 0.07], 0.7, [0.3, 0, 0]], [blade, [-0.02, 0, -0.07], 0.75, [-0.3, 0, 0]]]);
      blade.dispose();
      this._pool(shade(tuft, 0.62), soft(W, { vc: true, sway: 0.45, rough: 0.85 }), dry(L(130, 4.25, 16, 0.8, 1.5, [0x63c95a, 0x7ed868, 0x54bb58]), 0.5), (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }), { cast: false });
    }
    // tảng đá phủ rêu
    const rocks = dry(L(Z(high ? 26 : 14, high ? 18 : 10, high ? 44 : 24), 12, 30, 0.6, 1.6, zone === 2 ? [0x9a8c84, 0x8a7e78, 0xa89a8a] : [0xb9ae98, 0xa59d8b, 0xc6ba9f]), 1.5);
    this._pool(shade(lumpy(46, D - 1, 0.2), 0.6, 1.05), matte(W, { vc: true, rimK: 1 }), rocks, (it) => ({ y: 0.35 * it.s, s: [it.s * 1.1, it.s * 0.75, it.s], c: it.c }));
    this._pool(shade(lumpy(47, D - 1, 0.18), 0.75), leafy(), rocks.filter((_, i) => i % (zone === 2 ? 3 : 2) === 0), (it) => ({ y: 0.66 * it.s, s: [it.s * 0.85, it.s * 0.3, it.s * 0.8], c: zone === 2 ? 0xa6c46a : 0x8cc65e }));
    if (zone === 2) { // đá ấm phát sáng cam (hiền, không nóng) rải quanh chân đá
      const warm = dry(L(high ? 14 : 7, 9, 22, 0.14, 0.26, [0xff8a3d, 0xffb347]), 1);
      this._pool(shade(lumpy(49, 1, 0.2), 0.8, 1.05), glow(0xff9a4a, 0.7, { vc: true }), warm, (it) => ({ y: 0.12 * it.s, s: [it.s, it.s * 0.7, it.s], c: it.c }), { cast: false });
    }
    // ổ trứng khủng long chấm bi (trang trí bên đường)
    const nests = dry(L(high ? 8 : 4, 11.2, 15.5, 0.85, 1.1), 1);
    const twig = new THREE.TorusGeometry(0.55, 0.2, 8, 20); twig.rotateX(Math.PI / 2);
    this._pool(shade(twig, 0.7, 1.05), matte(W, { vc: true }), nests, (it) => ({ y: 0.16 * it.s, s: [it.s, it.s, it.s], c: 0xa8794a }));
    const eb = ball(high ? 2 : 1);
    const EGG = [[[-0.22, 0.42, 0.05], [0.24, 0.32, 0.24]], [[0.2, 0.4, -0.08], [0.22, 0.3, 0.22]], [[0.02, 0.4, 0.26], [0.21, 0.29, 0.21]]];
    this._pool(merged(EGG.map(([c, r]) => [eb, c, r])), gloss(W), nests, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: [0xfff1d6, 0xdff2ff, 0xffe2ee, 0xeaffd8][Math.floor(it.r * 10) % 4] }));
    const dots = [];
    for (const [c, r] of EGG) for (const [ph, th] of [[0.6, 0.4], [1.1, 1.9], [0.9, 3.6], [1.4, 5.1]]) dots.push([eb, [c[0] + r[0] * Math.sin(ph) * Math.cos(th), c[1] + r[1] * Math.cos(ph), c[2] + r[2] * Math.sin(ph) * Math.sin(th)], 0.045]);
    this._pool(merged(dots), soft(W, { rough: 0.5 }), nests, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: [0xff9f6e, 0x6fb8e8, 0xff8ab8, 0x7fcf5a][Math.floor(it.r * 10) % 4] }), { cast: false });
    eb.dispose();
    // đồi xa tròn xanh rì
    const hills = dry(L(24, 30, 90, 10, 24, [0x86d070, 0x72c46a, 0x98dc80]), 6);
    this._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 18 : 12), 0.6, 1.08, 0.55), matte(W, { vc: true }), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s], c: it.c }), { cast: false });
    // mây bồng bềnh
    const cmat = this.own(makeSoft(W, { vc: true, emissive: 0xfff6ec, emissiveIntensity: 0.42, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
    const puff = this.own(shade(lumpy(28, 2, 0.1), 0.72, 1, 0.7));
    const C = rng(98);
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(C() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(puff, cmat);
        m.position.set((k - n / 2) * 5.6 + C() * 2.5, C() * 2.4, C() * 2.5);
        m.scale.setScalar(4.2 + C() * 3.4);
        m.scale.y *= 0.72;
        m.rotation.y = C() * 6;
        c.add(m);
      }
      const a = (i / 12) * Math.PI * 2 + C() * 0.3;
      c.position.set(Math.sin(a) * (180 + C() * 80), 48 + C() * 35, -Math.cos(a) * (180 + C() * 80));
      c.userData.speed = 0.5 + C() * 0.7;
      this.decor.add(c);
    }
    this.anim.push((dt) => { for (const c of this.decor.children) { c.position.x += (c.userData.speed || 0) * dt; if (c.position.x > 320) c.position.x = -320; } });
    // khủng long cổ dài đứng bên hồ: vươn cổ ăn lá trên cây cao rồi cúi xuống gặm dương xỉ
    necks.forEach((k, i) => {
      const d = makeLongNeck(LONGNECK_LOOKS[i % LONGNECK_LOOKS.length]);
      d.root.rotation.y = -k.sd * (Math.PI / 2 - 0.45); // quay mặt ra phía đường, hơi hướng về phía các bé
      this.root.add(d.root);
      this.floaters.push({ g: d.root, x: k.x, y: 0, base: k.z, ph: i * 2.1, bob: 0, sway: 0, spin: 0 });
      this.anim.push((dt, time) => animateLongNeck(d, time));
    });
    // thằn lằn bay lượn qua lại trên đường
    for (let i = 0; i < (high ? 4 : 2); i++) {
      const p = makePterosaur(PTERO_LOOKS[i % PTERO_LOOKS.length]);
      this.root.add(p.root);
      const f = { g: p.root, x: 0, y: 9 + R() * 5, base: -30 - i * 62 - R() * 20, ph: R() * 6, bob: 0.6, sway: 0.12, spin: 0 };
      this.floaters.push(f);
      const amp = 10 + so + R() * 10, sp = 0.09 + R() * 0.05;
      let yaw = 0;
      this.anim.push((dt, time) => {
        const a = time * sp + f.ph;
        f.x = Math.sin(a) * amp;
        let dy = Math.atan2(Math.cos(a), -0.35) - yaw; // quay vòng theo đường ngắn nhất
        dy -= Math.round(dy / (Math.PI * 2)) * Math.PI * 2;
        yaw += dy * (1 - Math.exp(-2 * dt));
        p.root.rotation.y = yaw;
        animatePterosaur(p, time);
      });
    }
    // đàn khủng long con chạy cùng bé hai bên đường (bé đứng yên thì đứng chờ, nhún nhảy)
    const herd = [];
    for (let i = 0; i < (high ? 5 : 3); i++) {
      const b = makeBabyDino(BABY_LOOKS[i % BABY_LOOKS.length]);
      const sd = i % 2 === 0 ? -1 : 1, k = Math.floor(i / 2);
      Object.assign(b, { side: sd, x: sd * (this.halfW + 4.2 + k * 0.95), lead: 3.6 + k * 2.7 + (sd > 0 ? 1.4 : 0), ph: i * 1.7 });
      b.root.rotation.y = Math.PI;
      b.root.scale.setScalar(0.95 + (i % 3) * 0.08);
      this.root.add(b.root);
      herd.push(b);
    }
    let lastF = null, v = 0;
    this.anim.push((dt, time, focusZ) => {
      const step = lastF == null ? 0 : lastF - focusZ;
      if (dt > 0 && Math.abs(step) < 3) v = damp(v, clamp(step / dt, 0, 18), 3, dt); // camera nhảy chỗ (đổi cảnh) thì bỏ qua
      lastF = focusZ;
      const run = clamp((v - 0.8) / 7, 0, 1);
      for (const b of herd) {
        b.root.position.set(b.x, 0, focusZ - 6.6 - b.lead - 2.2 * Math.sin(time * 0.23 + b.ph) * run);
        animateBaby(b, dt, time, run, v, b.side);
      }
    });
  }

  _scenery_golf() {
    const cmat = this.own(makeSoft(W, { vc: true, emissive: 0xfff6f0, emissiveIntensity: 0.42, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
    const puff = this.own(shade(lumpy(27, 2, 0.1), 0.72, 1, 0.7));
    const C = rng(97);
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(C() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(puff, cmat);
        m.position.set((k - n / 2) * 5.6 + C() * 2.5, C() * 2.4, C() * 2.5);
        m.scale.setScalar(4.2 + C() * 3.4);
        m.scale.y *= 0.72;
        m.rotation.y = C() * 6;
        c.add(m);
      }
      const a = (i / 12) * Math.PI * 2 + C() * 0.3;
      c.position.set(Math.sin(a) * (180 + C() * 80), 48 + C() * 35, -Math.cos(a) * (180 + C() * 80));
      c.userData.speed = 0.5 + C() * 0.7;
      this.decor.add(c);
    }
    this.anim.push((dt) => { for (const c of this.decor.children) { c.position.x += (c.userData.speed || 0) * dt; if (c.position.x > 320) c.position.x = -320; } });
  }

  _arches() {
    const r = this.halfW + 2.6;
    for (let k = 0; k < 2; k++) {
      const g = this.makeArch(r);
      g.userData.base = -60 - k * (SPAN / 2);
      this.root.add(g);
      this.arches.push(g);
    }
  }

  // Cổng vòm theo chủ đề (cầu vồng kẹo / san hô / vòng sáng)
  makeArch(radius) {
    const t = this.theme, high = hi();
    const key = radius.toFixed(2);
    const geos = this.archGeos[key] || (this.archGeos[key] = {
      rings: t.arch.map((c, i) => this.own(new THREE.TorusGeometry(radius - i * 0.32, 0.17, high ? 12 : 8, high ? 72 : 40, Math.PI))),
      foot: this.own(t.id === 'space' ? shade(new THREE.ConeGeometry(0.6, 1.6, 6), 0.75, 1.15) : shade(lumpy(51, high ? 3 : 2, 0.12), 0.7)),
    });
    const g = new THREE.Group();
    t.arch.forEach((c, i) => g.add(new THREE.Mesh(geos.rings[i], t.id === 'space' ? glow(c, 0.5) : gloss(c, { rough: 0.3 }))));
    for (const s of [-1, 1]) {
      for (const [dx, dy, r] of [[0, 0.3, 1.0], [0.8, 0.1, 0.75], [-0.8, 0.1, 0.75], [0.3, 0.9, 0.7]]) {
        const col = t.id === 'rainbow' ? W : t.archFoot ? t.archFoot[dy > 0.5 ? 1 : 0] : (dx > 0 ? t.foot : t.arch[Math.abs(Math.round(dx * 2 + dy * 3)) % t.arch.length]);
        const mat = t.id === 'space' ? soft(col, { vc: true, flat: true, rough: 0.18, emissive: col, emissiveIntensity: 0.4 })
          : soft(col, { vc: true, rough: t.id === 'rainbow' ? 0.9 : 0.5, ...(t.id === 'rainbow' ? { emissive: 0xfff2f6, emissiveIntensity: 0.25 } : {}) });
        const m = new THREE.Mesh(geos.foot, mat);
        m.position.set(s * (radius - 0.8) + dx, dy + (t.id === 'space' ? 0.5 : 0), 0);
        m.scale.setScalar(r);
        g.add(m);
      }
    }
    return shadowize(g);
  }

  // Băng rôn chữ (XUẤT PHÁT / VỀ ĐÍCH)
  makeBanner(text, width, color) {
    const key = text + '|' + width.toFixed(1) + '|' + color;
    if (this.banners[key]) return this.banners[key];
    const { tex } = textTexture(text, { font: '800 120px "Baloo 2", sans-serif', bg: color, color: '#ffffff', stroke: 'rgba(58,35,80,0.35)', strokeW: 12, w: 1024, h: 200, radius: 60 });
    this.own(tex);
    const mat = this.own(basic(W, { map: tex, transparent: true, side: THREE.DoubleSide }));
    return (this.banners[key] = new THREE.Mesh(this.own(new THREE.PlaneGeometry(width, width * 200 / 1024)), mat));
  }

  update(dt, focusZ, time = 0) {
    this.focusZ = focusZ;
    clock.uTime.value = time;
    // camera quay lại nhìn phía sau (+z, ví dụ màn Trốn Zombie): mọi "cửa sổ" cảnh vật lật theo
    const sg = this.lookBack ? -1 : 1;
    const win = this.lookBack ? focusZ + 230 : focusZ + 30; // cảnh vật lặp lại nằm trong (win - SPAN, win]
    // nền & đường bám theo camera, bước nhảy đúng bằng 1 ô hoạ tiết nên không thấy giật
    this.ground.position.z = Math.round((focusZ - 200 * sg) / GROUND_TILE) * GROUND_TILE;
    if (this.caustics) this.caustics.position.z = this.ground.position.z;
    const tz = Math.round((focusZ - 160 * sg) / TRACK_TILE) * TRACK_TILE;
    for (const m of this.trackMeshes) m.position.z = tz;
    if (this.curb) this.curb.position.z = Math.round((focusZ - 160 * sg) / 2) * 2;
    for (const sn of this.snaps) sn.obj.position.z = Math.round((focusZ - 160 * sg) / sn.step) * sn.step;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ');
    for (const pl of this.pools) {
      let dirty = false;
      for (let i = 0; i < pl.items.length; i++) {
        const it = pl.items[i];
        const n = Math.ceil((it.z - win) / SPAN);
        if (n === pl.ns[i]) continue;
        pl.ns[i] = n;
        const part = pl.part(it);
        p.set(it.x + (part.dx || 0), part.y, it.z - n * SPAN + (part.dz || 0));
        e.set(part.e ? part.e[0] : 0, it.r, part.e ? part.e[1] : 0);
        q.setFromEuler(e);
        s.set(part.s[0], part.s[1], part.s[2]);
        pl.mesh.setMatrixAt(i, m.compose(p, q, s));
        dirty = true;
      }
      if (dirty) pl.mesh.instanceMatrix.needsUpdate = true;
    }
    for (const a of this.arches) {
      const n = Math.ceil((a.userData.base - win) / SPAN);
      a.position.z = a.userData.base - n * SPAN;
      a.visible = !this.hideArchesBefore || a.position.z > this.hideArchesBefore;
    }
    const G = this.glows;
    G.begin();
    for (const f of this.floaters) {
      const z = f.base - Math.ceil((f.base - win + 10) / SPAN) * SPAN;
      f.g.position.set(f.x, f.y + Math.sin(time * 1.3 + f.ph) * f.bob, z);
      f.g.rotation.z = Math.sin(time + f.ph) * f.sway;
      if (f.spin) f.g.rotation.y += dt * f.spin;
      const fr = (z - focusZ) * sg;
      if (f.glow && fr < 10 && fr > -150) G.add(f.x, f.g.position.y + f.glow[3], z, f.glow[0], f.glow[1], f.glow[2]);
    }
    for (const it of this.glowItems) {
      const z = it.z - Math.ceil((it.z - win) / SPAN) * SPAN;
      const fr = (z - focusZ) * sg;
      if (fr > 10 || fr < -150) continue;
      G.add(it.x, it.y, z, it.c, it.size, it.a * (0.85 + 0.15 * Math.sin(time * 2 + it.x)));
    }
    G.commit();
    for (const fn of this.anim) fn(dt, time, focusZ);
    const cam = this.camera.position;
    this.sky.position.copy(cam);
    if (this.stars) this.stars.position.copy(cam);
    const hd = this.heading || 0, hc = Math.cos(hd), hs = Math.sin(hd);
    for (const sp of this.sprites) {
      // khúc cua: bầu trời và phông nền xoay theo hướng chạy
      const ox = sp.off[0] * hc + sp.off[2] * hs, oz = -sp.off[0] * hs + sp.off[2] * hc;
      sp.m.position.set(cam.x + ox, cam.y + sp.off[1] + (sp.bob ? Math.sin(time * 0.5) * sp.bob : 0), cam.z + oz);
      sp.m.lookAt(cam);
      if (sp.rz) sp.m.rotateZ(sp.rz);
      if (sp.pulse != null) sp.m.material.opacity = 0.16 + 0.08 * Math.sin(time * 0.7 + sp.pulse);
    }
    for (const B of this.backdrops) { B.m.position.set(cam.x, B.y, cam.z); B.m.rotation.y = B.r0 + hd; }
    this.decor.position.set(cam.x * 0.9, 0, cam.z * 0.92);
    // đèn: vùng đổ bóng trượt theo camera, làm tròn theo ô ảnh bóng để bóng không rung
    const tgt = this.sunLight.target.position.set(0, 0, focusZ - 36 * sg);
    const ax = tgt.dot(this.lightX), ay = tgt.dot(this.lightY);
    tgt.addScaledVector(this.lightX, Math.round(ax / this.texel[0]) * this.texel[0] - ax);
    tgt.addScaledVector(this.lightY, Math.round(ay / this.texel[1]) * this.texel[1] - ay);
    this.sunLight.position.copy(tgt).addScaledVector(this.sunDir, 110);
    this.sunLight.target.updateMatrixWorld();
    this.kick.target.position.set(0, 1, focusZ - 12 * sg);
    this.kick.position.set(26, 16, focusZ - 46 * sg);
    this.kick.target.updateMatrixWorld();
  }
}
