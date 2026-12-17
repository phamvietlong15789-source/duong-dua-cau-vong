// Vẽ các vật thể trên đường đua theo chủ đề: vật cần nhảy qua, cổng cần chui, vật cần né,
// sao, đệm tăng tốc, bong bóng nâng, vạch xuất phát / về đích. Hỗ trợ 1 hoặc 2 đường song song.
import * as THREE from 'three';
import { LANES, LANE_W, TRACK_W, RAINBOW } from './world.js';
import { FULL } from './race.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, matte, glow, glass, basic, makeSoft, bendMaterial, shade, lumpy, merged, starGeometry, blobTexture, shadowize, hi } from './materials.js';
import { Glows } from './fx.js';
import { P, bake } from './characters.js';
import { itemModel, itemBubble, ITEM_INFO } from './itemfx.js';

const BOX_COLORS = [0xff8fb8, 0x8fc9ff, 0xffd86b, 0xb8a2ff, 0x8fe3b0];
const RIBBON = [0xffffff, 0xff5c8a, 0x3d8bfd, 0xffffff, 0x9b5de5];
const VIEW_AHEAD = 150;
const MAX_STARS = 220;

// "Bộ da" của vật cản theo chủ đề
const SKINS = {
  rainbow: {
    log: { body: 0xb4743f, cap: 0xf3c98b, deco: 0x5fd068, shape: 'leaf' },
    bar: { post: ['#ffffff', '#3d8bfd'], rail: ['#ffffff', '#ff5c8a'], knob: 0xffd23f, flags: RAINBOW, flag: 'pennant' },
    box: 'gift', pad: ['#ff5c5c', '#ffa53d', '#ffd93d', '#5fd068', '#3d8bfd', '#9b5de5'],
  },
  ocean: {
    log: { body: 0xff8f6b, cap: 0xffd0b8, deco: 0xff6fa5, shape: 'ball' },
    bar: { post: ['#d9f7f2', '#3aa6a0'], rail: ['#8ee6a8', '#2fb872'], knob: 0xffffff, flags: [0x2fb872, 0x57d18a, 0x8ee6a8], flag: 'weed' },
    box: 'chest', pad: ['#1c8ec9', '#3fc1d8', '#7fe3dd', '#d6fbf6'],
  },
  space: {
    log: { body: 0x6b5bb5, cap: 0x7df9ff, deco: 0x7df9ff, shape: 'crystal' },
    bar: { post: ['#ffffff', '#7a6cff'], rail: ['#ff9ed8', '#7df9ff'], knob: 0x7df9ff, flags: [0x7df9ff, 0xff9ed8, 0xfff38a], flag: 'orb' },
    box: 'rock', pad: ['#5a4bd1', '#9b7bff', '#ff9ed8', '#7df9ff'],
  },
  zombie: {
    log: { body: 0x8a5a3c, cap: 0xffb347, deco: 0xff8c1a, shape: 'ball' },
    bar: { post: ['#ffffff', '#7b4fd8'], rail: ['#ff8c1a', '#4a3a7a'], knob: 0xffb347, flags: [0xff8c1a, 0xb98cff, 0x7ad86a], flag: 'orb' },
    box: 'pumpkin', pad: ['#7b4fd8', '#b98cff', '#ff8c1a', '#ffd23f'],
  },
  // Thung Lũng Khủng Long: thân cây đổ phủ rêu, cổng dây leo, tảng đá rêu / ổ trứng khổng lồ
  dino: {
    log: { body: 0x9a6a44, cap: 0xf0c890, deco: 0x6fcf5a, shape: 'leaf' },
    bar: { post: ['#b07e50', '#86593a'], rail: ['#86d45e', '#4fa848'], knob: 0xff8ac0, flags: [0x4fae4a, 0x6fcf5a, 0x8bd450], flag: 'vine' },
    box: 'nest', pad: ['#ff8a3d', '#ffd23f', '#8bd450', '#4fc2a6'],
  },
};
const NEST_OF = [0, 1, 2, 3, 1]; // màu vật cản → kiểu: đá rêu, ổ trứng kem, đá chồng, ổ trứng xanh

// vũng bùn nhìn từ trên xuống: mép bùn khô sáng màu, lòng bùn ướt bóng, vài bọt bùn
function mudTexture() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const c = cv.getContext('2d');
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const blob = (inset, color) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 14; i++) {
      const y = 26 + i * 15.5, x = 64 + (R() - 0.5) * 10, rx = 50 - inset + (R() - 0.5) * 8 - (i === 0 || i === 13 ? 14 : 0);
      c.moveTo(x + rx, y); c.ellipse(x, y, rx, 20 - inset * 0.4, 0, 0, 7);
    }
    c.fill();
  };
  blob(0, '#b98252');
  blob(7, '#7a4a28');
  const g = c.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, 'rgba(60,30,10,.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,30,10,.25)');
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  c.fillStyle = 'rgba(255,240,220,.32)';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(34 + R() * 60, 40 + R() * 180, 9 + R() * 8, 3 + R() * 2, -0.4, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(255,236,210,.6)'; c.lineWidth = 2.5;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + R() * 68, 34 + R() * 190, 3 + R() * 4, 0, 7); c.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stripeTexture(a, b, n = 6) {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const c = cv.getContext('2d');
  c.fillStyle = a; c.fillRect(0, 0, 64, 64);
  c.fillStyle = b;
  for (let i = -2; i < n + 2; i++) {
    c.beginPath();
    const x = (i * 64) / n;
    c.moveTo(x, 0); c.lineTo(x + 64 / n / 1.6, 0); c.lineTo(x + 64 / n / 1.6 + 32, 64); c.lineTo(x + 32, 64);
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function iconTexture(kind) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  const col = { log: '#35c46a', bar: '#3d8bfd', box: '#ff9f43' }[kind];
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
  c.fillStyle = col;
  c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill();
  c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (x1, y1, x2, y2) => {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath();
    c.moveTo(x2 + Math.cos(a) * 6, y2 + Math.sin(a) * 6);
    c.lineTo(x2 + Math.cos(a + 2.4) * 26, y2 + Math.sin(a + 2.4) * 26);
    c.lineTo(x2 + Math.cos(a - 2.4) * 26, y2 + Math.sin(a - 2.4) * 26);
    c.closePath(); c.fill();
  };
  if (kind === 'log') arrow(64, 96, 64, 34);
  else if (kind === 'bar') arrow(64, 32, 64, 94);
  else { arrow(58, 64, 24, 64); arrow(70, 64, 104, 64); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function padTexture(colors) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (let y = 20; y < 256; y += 80) { c.beginPath(); c.moveTo(20, y + 50); c.lineTo(64, y); c.lineTo(108, y + 50); c.lineTo(108, y + 72); c.lineTo(64, y + 26); c.lineTo(20, y + 72); c.closePath(); c.fill(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class RaceView {
  constructor(world) {
    this.world = world;
    this.scene = world.scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.static = new THREE.Group();
    this.scene.add(this.static);
    this.shadowMat = basic(0xffffff, { map: blobTexture('rgba(40,20,60,0.35)'), transparent: true, depthWrite: false });
    this.iconMats = { log: iconTexture('log'), bar: iconTexture('bar'), box: iconTexture('box') };
    this.icons = [];
    this.padGeo = new THREE.PlaneGeometry(1.9, 3.6);
    this.padPool = [];
    this.bubblePool = [];
    this.mudPool = [];
    this.itemPools = { shoe: [], shield: [], magnet: [], dino: [] };
    this.pools = { log: [], logF: [], bar: [], barF: [], box: [] };
    this.used = {};
    this.owned = []; // tài nguyên riêng của chủ đề
    this.G = {}; // hình khối dùng chung trong một chủ đề
    this.starMesh = new THREE.InstancedMesh(starGeometry(), gloss(0xffd23f), MAX_STARS);
    this.starMesh.frustumCulled = false;
    this.starMesh.count = 0;
    this.starMesh.castShadow = true;
    this.group.add(this.starMesh);
    this.starGlow = new Glows(this.group, MAX_STARS); // quầng sáng quanh mỗi ngôi sao
    this.itemGlow = new Glows(this.group, 24); // quầng sáng quanh vật phẩm
    this.setTheme(world.theme);
  }

  own(x) { this.owned.push(x); return x; }
  geo(key, make) { return this.G[key] || (this.G[key] = this.own(make())); }

  // Đổi chủ đề: bỏ hết vật cản cũ, tạo vật liệu mới
  setTheme(theme) {
    this.theme = theme;
    this.skin = SKINS[theme.id] || SKINS[theme.base] || SKINS.rainbow;
    for (const k in this.pools) { for (const g of this.pools[k]) this.group.remove(g); this.pools[k] = []; }
    for (const m of this.padPool) this.group.remove(m);
    for (const g of this.bubblePool) this.group.remove(g);
    for (const m of this.mudPool) this.group.remove(m);
    for (const k in this.itemPools) { for (const g of this.itemPools[k]) this.group.remove(g); this.itemPools[k] = []; } // dựng lại theo mức đồ hoạ
    this.padPool = []; this.bubblePool = []; this.mudPool = []; this.mudMat = null;
    for (const o of this.owned) if (o && o.dispose) o.dispose();
    this.owned = []; this.G = {};
    const s = this.skin;
    this.shadowMat.opacity = hi() ? 0.6 : 1; // mức cao đã có bóng đổ thật, bóng tròn chỉ còn là vệt tiếp đất
    this.postMat = this.own(makeSoft(0xffffff, { map: this.own(stripeTexture(s.bar.post[0], s.bar.post[1], 4)), rough: 0.28 }));
    this.railTex = this.own(stripeTexture(s.bar.rail[0], s.bar.rail[1], 5));
    this.railMats = {};
    this.padMat = this.own(basic(0xffffff, { map: this.own(padTexture(s.pad)), transparent: true, opacity: 0.95 }));
    this.starMesh.geometry = starGeometry(); // theo mức đồ hoạ hiện tại
    this.starMesh.material = gloss(theme.star[0], { rough: 0.22, emissive: theme.star[1], emissiveIntensity: 0.55 });
    this.starMesh.count = 0;
    this.lineMat = this.own(basic(0xffffff));
    this.checkerMats = {};
    for (const c of [...this.static.children]) this.static.remove(c);
    this.start = null; this.finish = null; this.podium = null;
  }

  _get(kind) {
    const pool = this.pools[kind];
    const n = this.used[kind] || 0;
    this.used[kind] = n + 1;
    if (pool[n]) { pool[n].visible = true; return pool[n]; }
    const g = shadowize(this['_make_' + kind]());
    pool.push(g);
    this.group.add(g);
    return g;
  }

  _shadow(w, d) {
    const s = new THREE.Mesh(this.geo('sh' + w.toFixed(1) + d.toFixed(1), () => new THREE.PlaneGeometry(w, d)), this.shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.025;
    return s;
  }

  // ----- vật cần NHẢY qua: khúc gỗ / dải san hô / thanh kim loại gắn pha lê -----
  _make_log() { return this._logOf(2.0); }
  _make_logF() { return this._logOf(TRACK_W - 0.1); }
  _logOf(len) {
    const sk = this.skin.log;
    const key = len.toFixed(1);
    const seg = hi() ? 20 : 12;
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    if (sk.shape === 'leaf') {
      // khúc gỗ: vỏ sẫm dần xuống dưới, hai đầu có vân gỗ
      const geo = this.geo('log' + key, () => { const c = new THREE.CylinderGeometry(0.34, 0.34, len, seg, 1); c.rotateZ(Math.PI / 2); return shade(c, 0.66, 1.05); });
      const log = new THREE.Mesh(geo, matte(sk.body, { vc: true, rimK: 1 }));
      log.position.y = 0.34;
      body.add(log);
      for (const s of [-1, 1]) {
        const cap = new THREE.Mesh(this.geo('cap', () => new THREE.CylinderGeometry(0.3, 0.3, 0.04, seg)), soft(sk.cap));
        cap.rotation.z = Math.PI / 2;
        cap.position.set(s * (len / 2 + 0.01), 0.34, 0);
        body.add(cap);
        const ring = new THREE.Mesh(this.geo('capRing', () => new THREE.TorusGeometry(0.16, 0.018, 6, 20)), matte(0xd9a566));
        ring.rotation.y = Math.PI / 2;
        ring.position.set(s * (len / 2 + 0.035), 0.34, 0);
        body.add(ring);
      }
    } else {
      // dải san hô / thanh kim loại: hai đầu bo tròn
      const geo = this.geo('log' + key, () => { const c = new THREE.CapsuleGeometry(0.34, len - 0.68, 5, seg); c.rotateZ(Math.PI / 2); return shade(c, 0.66, 1.05); });
      const log = new THREE.Mesh(geo, sk.shape === 'crystal' ? gloss(sk.body, { vc: true, rough: 0.3, metal: 0.25 }) : soft(sk.body, { vc: true, rough: 0.5 }));
      log.position.y = 0.34;
      body.add(log);
      for (const s of [-1, 1]) {
        const band = new THREE.Mesh(this.geo('band', () => new THREE.TorusGeometry(0.345, 0.035, 8, 24)), sk.shape === 'crystal' ? glow(sk.cap, 0.7) : gloss(sk.cap));
        band.rotation.y = Math.PI / 2;
        band.position.set(s * (len / 2 - 0.42), 0.34, 0);
        body.add(band);
      }
    }
    const n = Math.max(1, Math.round(len / (sk.shape === 'leaf' ? 2.4 : 1.2)));
    for (let i = 0; i < n; i++) {
      let deco;
      const x = -len / 2 + (len / n) * (i + 0.5);
      if (sk.shape === 'crystal') {
        deco = new THREE.Mesh(this.geo('cry', () => shade(new THREE.ConeGeometry(0.13, 0.42, 6), 0.8, 1.15)), soft(sk.deco, { vc: true, flat: true, rough: 0.18, emissive: sk.deco, emissiveIntensity: 0.5 }));
        deco.position.set(x, 0.84, 0);
        deco.rotation.z = (i % 2 ? 1 : -1) * 0.25;
      } else if (sk.shape === 'ball') {
        deco = new THREE.Mesh(this.geo('ball', () => new THREE.SphereGeometry(0.17, 16, 12)), gloss(i % 2 ? sk.deco : 0xffd166, { rough: 0.2 }));
        deco.position.set(x, 0.74, 0.04);
      } else {
        deco = new THREE.Mesh(this.geo('leaf', () => shade(lumpy(61, 2, 0.14), 0.7)), soft(sk.deco, { vc: true, rough: 0.8 }));
        deco.position.set(x, 0.7, 0.05);
        deco.scale.set(0.24, 0.12, 0.2);
      }
      body.add(deco);
    }
    g.add(this._shadow(len + 0.4, 1.2));
    g.userData.body = body;
    return g;
  }

  // ----- vật cần CHUI qua: cổng kẹo / cổng rong biển / cổng ánh sáng -----
  _make_bar() { return this._barOf(LANE_W - 0.15); }
  _make_barF() { return this._barOf(TRACK_W + 0.2); }
  _barOf(w) {
    const sk = this.skin.bar;
    const key = w.toFixed(1);
    const seg = hi() ? 16 : 10;
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(this.geo('post', () => new THREE.CylinderGeometry(0.1, 0.1, 1.55, seg)), this.postMat);
      p.position.set((s * w) / 2, 0.78, 0);
      body.add(p);
      const foot = new THREE.Mesh(this.geo('foot', () => new THREE.SphereGeometry(0.2, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gloss(sk.knob));
      foot.position.set((s * w) / 2, 0, 0);
      foot.scale.y = 0.6;
      body.add(foot);
      const knob = new THREE.Mesh(this.geo('knob', () => new THREE.SphereGeometry(0.17, seg, 12)), sk.flag === 'orb' ? glow(sk.knob, 0.7) : gloss(sk.knob, { rough: 0.18 }));
      knob.position.set((s * w) / 2, 1.6, 0);
      body.add(knob);
    }
    let railMat = this.railMats[key];
    if (!railMat) {
      const tex = this.own(this.railTex.clone());
      tex.repeat.set(1, Math.max(2, w * 1.5));
      tex.needsUpdate = true;
      railMat = this.railMats[key] = this.own(makeSoft(0xffffff, sk.flag === 'orb' ? { map: tex, rough: 0.3, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 } : { map: tex, rough: 0.28 }));
    }
    const bar = new THREE.Mesh(this.geo('rail' + key, () => new THREE.CylinderGeometry(0.16, 0.16, w, seg)), railMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 1.32;
    body.add(bar);
    // cờ đuôi nheo / dải rong / đèn tròn treo dưới thanh ngang
    const n = Math.max(3, Math.round(w * 2.2));
    for (let i = 0; i < n; i++) {
      const col = sk.flags[i % sk.flags.length];
      let f;
      if (sk.flag === 'weed') {
        f = new THREE.Mesh(this.geo('weed', () => shade(new THREE.ConeGeometry(0.07, 0.5, 6, 3), 0.7)), soft(col, { vc: true, rough: 0.5 }));
        f.rotation.x = Math.PI;
        f.position.set(-w / 2 + (i + 0.5) * (w / n), 0.98 - (i % 2) * 0.06, 0);
        f.scale.y = 1 + (i % 3) * 0.25;
      } else if (sk.flag === 'vine') { // dây leo rủ xuống, cuối dây có lá; xen kẽ hoa hồng nhỏ
        const len = 0.36 + ((i * 7) % 5) * 0.09, x = -w / 2 + (i + 0.5) * (w / n);
        f = new THREE.Mesh(this.geo('vine', () => { const c = new THREE.CylinderGeometry(0.032, 0.024, 1, 5); c.translate(0, -0.5, 0); return c; }), soft(col, { rough: 0.6 }));
        f.scale.y = len;
        f.position.set(x, 1.2, (i % 2) * 0.06 - 0.03);
        const lf = new THREE.Mesh(this.geo('vleaf', () => shade(lumpy(64, 1, 0.12), 0.72)), soft(col, { vc: true, rough: 0.7 }));
        lf.scale.set(0.12, 0.06, 0.15);
        lf.position.set(x, 1.2 - len, f.position.z + 0.03);
        lf.rotation.z = (i % 2 ? 1 : -1) * 0.5;
        body.add(lf);
        if (i % 3 === 1) {
          const fl = new THREE.Mesh(this.geo('vflower', () => new THREE.SphereGeometry(0.09, 10, 8)), gloss(sk.knob, { rough: 0.3 }));
          fl.scale.set(1, 0.7, 1);
          fl.position.set(x + 0.08, 1.2 - len * 0.45, 0.1);
          body.add(fl);
        }
      } else if (sk.flag === 'orb') {
        f = new THREE.Mesh(this.geo('orb', () => new THREE.SphereGeometry(0.09, 12, 8)), glow(col, 0.9));
        f.position.set(-w / 2 + (i + 0.5) * (w / n), 1.06, 0);
      } else {
        f = new THREE.Mesh(this.geo('flag', () => { const c = new THREE.ConeGeometry(0.14, 0.3, 3); c.scale(1, 1, 0.25); return c; }), soft(col, { rough: 0.6 }));
        f.rotation.x = Math.PI;
        f.position.set(-w / 2 + (i + 0.5) * (w / n), 1.06, 0);
      }
      body.add(f);
    }
    g.add(this._shadow(w + 0.3, 0.7));
    g.userData.body = body;
    return g;
  }

  // ----- vật cần NÉ: hộp quà / rương kho báu / thiên thạch -----
  _make_box() {
    const kind = this.skin.box;
    const rs = hi() ? 4 : 2;
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    g.userData.body = body;
    g.add(this._shadow(2.3, 2.0));
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); body.add(m); return m; };
    if (kind === 'chest') {
      const wood = matte(0xa9713f, { vc: true, rimK: 1 }), gold = gloss(0xffd23f, { rough: 0.25, metal: 0.55 });
      add(this.geo('chB', () => shade(new RoundedBoxGeometry(1.7, 1.0, 1.3, rs, 0.1), 0.68)), wood, 0, 0.5, 0);
      const lid = add(this.geo('chL', () => shade(new THREE.CylinderGeometry(0.65, 0.65, 1.7, 20, 1, false, 0, Math.PI), 0.8)), matte(0x8f5f31, { vc: true, rimK: 1 }), 0, 1.0, 0);
      lid.rotation.z = Math.PI / 2; // nửa hình trụ nằm ngang, mặt cong hướng lên
      for (const x of [-0.6, 0.6]) {
        add(this.geo('chBand', () => new RoundedBoxGeometry(0.16, 1.04, 1.36, 2, 0.03)), gold, x, 0.5, 0);
        const arc = add(this.geo('chArc', () => new THREE.TorusGeometry(0.67, 0.08, 8, 20, Math.PI)), gold, x, 1.0, 0);
        arc.rotation.y = Math.PI / 2;
      }
      add(this.geo('chLock', () => new THREE.SphereGeometry(0.15, 14, 10)), gold, 0, 0.98, 0.68);
      return g;
    }
    if (kind === 'pumpkin') { // bí ngô khổng lồ cười toe
      const pb = this.geo('pk', () => {
        const s = new THREE.SphereGeometry(1, hi() ? 30 : 18, hi() ? 20 : 12);
        const pa = s.attributes.position, v = new THREE.Vector3();
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const a = Math.atan2(v.z, v.x); const k = 1 - 0.08 * Math.pow(Math.abs(Math.cos(a * 4)), 3); pa.setXYZ(i, v.x * k, v.y, v.z * k); }
        s.computeVertexNormals();
        return shade(s, 0.68, 1.05);
      });
      const body2 = add(pb, soft(0xff8c1a, { vc: true, rough: 0.42 }), 0, 0.95, 0);
      body2.scale.set(1.08, 0.9, 0.98);
      const st = add(this.geo('pkS', () => new THREE.CylinderGeometry(0.1, 0.15, 0.42, 8)), matte(0x5a8a3a), 0.05, 1.92, 0);
      st.rotation.z = -0.25;
      const lf = add(this.geo('pkL', () => shade(lumpy(63, 2, 0.14), 0.7)), soft(0x6fb84a, { vc: true, rough: 0.7 }), 0.28, 1.86, 0.05);
      lf.scale.set(0.3, 0.08, 0.2);
      const fm = glow(0xffe28a, 1.2);
      for (const sx of [-1, 1]) {
        const e = add(this.geo('pkE', () => { const c = new THREE.ConeGeometry(0.2, 0.26, 3); c.rotateX(Math.PI / 2); return c; }), fm, sx * 0.36, 1.12, 0.9);
        e.rotation.z = Math.PI;
      }
      const m = add(this.geo('pkM', () => { const c = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18, 1, false, Math.PI / 2, Math.PI); c.rotateX(Math.PI / 2); return c; }), fm, 0, 0.82, 0.93);
      m.scale.set(1, 0.7, 1);
      add(this.geo('pkT', () => new THREE.BoxGeometry(0.14, 0.12, 0.06)), soft(0xff8c1a, { rough: 0.42 }), -0.1, 0.78, 0.97);
      return g;
    }
    if (kind === 'nest') { // Thung Lũng Khủng Long: tảng đá rêu, đá chồng, ổ trứng khổng lồ có bạn khủng long con ló đầu
      const ball = this.geo('nBall', () => new THREE.SphereGeometry(1, hi() ? 24 : 14, hi() ? 16 : 10));
      const rock = this.geo('nRock', () => lumpy(66, hi() ? 3 : 2, 0.15)), moss = this.geo('nMoss', () => lumpy(67, 2, 0.16));
      const cone = this.geo('nCone', () => new THREE.ConeGeometry(1, 1, 8));
      const fur = soft(0xffffff, { vc: true, rough: 0.82, rimK: 1.2 }), shiny = gloss(0xffffff, { vc: true, rough: 0.2 });
      const rocks = [
        () => bake([
          P(rock, 0xb9ae98, [0, 0.95, 0], [1.0, 0.95, 0.86], null, 0.62, 1.05),
          P(rock, 0xa89e8a, [0.84, 0.4, 0.32], [0.46, 0.4, 0.42], [0.4, 1, 0], 0.62, 1.05),
          P(moss, 0x86c25a, [-0.05, 1.66, 0.04], [0.74, 0.24, 0.64], null, 0.75, 1.02),
          P(ball, 0xff8ac0, [0.3, 1.86, 0.24], [0.13, 0.08, 0.13], null, 1, 1),
          P(ball, 0xffd23f, [0.3, 1.93, 0.24], [0.05, 0.04, 0.05], null, 1, 1),
        ]),
        () => bake([
          P(rock, 0xcab58e, [0, 0.62, 0], [1.05, 0.66, 0.9], null, 0.62, 1.05),
          P(rock, 0xbaa782, [0.08, 1.5, 0.02], [0.72, 0.54, 0.64], [0, 2, 0], 0.62, 1.05),
          P(moss, 0x8cc65e, [0.1, 1.99, 0.02], [0.46, 0.15, 0.4], null, 0.75, 1.02),
        ]),
      ];
      const nest = (egg, dot, baby) => {
        const eggs = [[-0.42, 0.95, 0.2, 0.44], [0.43, 0.93, 0.16, 0.42], [0, 1.02, -0.34, 0.45]];
        const soft1 = [
          P(this.geo('nTwig', () => new THREE.TorusGeometry(0.98, 0.3, 8, 22)), 0xa8794a, [0, 0.3, 0], 1, [Math.PI / 2, 0, 0], 0.68, 1.05),
          P(ball, 0x8a6038, [0, 0.36, 0], [0.92, 0.16, 0.92], null, 0.9, 1),
          ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return P(cone, 0xfffaf0, [Math.cos(a) * 0.36, 1.56, -0.34 + Math.sin(a) * 0.36], [0.09, 0.2, 0.09], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], 1, 1); }),
          ...[-1, 1].map((s) => P(ball, 0xff9db8, [s * 0.19, 1.66, -0.1], [0.06, 0.04, 0.02], [0, s * 0.6, 0], 1, 1)),
          P(this.geo('nSmile', () => new THREE.TorusGeometry(1, 0.2, 6, 14, Math.PI)), 0x6a2c47, [0, 1.62, 0.055], 0.06, [0, 0, Math.PI], 1, 1),
        ];
        const shiny1 = [
          ...eggs.map(([x, y, z, r]) => P(ball, egg, [x, y, z], [r, r * 1.42, r], null, 0.86, 1.03)),
          ...eggs.flatMap(([x, y, z, r]) => [[0.6, 0.6], [1.1, 1.9], [0.95, 3.3], [1.35, 4.8], [0.4, 5.6]].map(([ph, th]) => P(ball, dot, [x + r * Math.sin(ph) * Math.cos(th), y + r * 1.42 * Math.cos(ph), z + r * Math.sin(ph) * Math.sin(th)], 0.07, null, 1, 1))),
          P(ball, baby, [0, 1.72, -0.34], [0.32, 0.3, 0.32], null, 0.85, 1.03),
          P(ball, baby, [0, 1.66, -0.12], [0.2, 0.15, 0.18], null, 0.9, 1),
          ...[-1, 1].flatMap((s) => [
            P(ball, 0xffffff, [s * 0.13, 1.82, -0.1], [0.085, 0.095, 0.05], null, 1, 1),
            P(ball, 0x2b1d3a, [s * 0.14, 1.81, -0.06], [0.05, 0.06, 0.025], null, 1, 1),
            P(ball, 0xffffff, [s * 0.125, 1.84, -0.035], [0.018, 0.018, 0.01], null, 1, 1),
          ]),
        ];
        return [bake(soft1), bake(shiny1)];
      };
      const nests = [() => nest(0xfff1d6, 0xff9f6e, 0xffd35c), () => nest(0xdff2ff, 0x6fb8e8, 0x95e0a2)];
      const V = [];
      for (let k = 0; k < 4; k++) {
        const v = new THREE.Group();
        if (k % 2 === 0) v.add(new THREE.Mesh(this.geo('nV' + k, rocks[k / 2]), matte(0xffffff, { vc: true, rimK: 1.2 })));
        else {
          const [a, b] = this.geo('nV' + k, () => { const pair = nests[(k - 1) / 2](); pair.dispose = () => { pair[0].dispose(); pair[1].dispose(); }; return pair; });
          v.add(new THREE.Mesh(a, fur), new THREE.Mesh(b, shiny));
        }
        v.visible = k === 0;
        body.add(v);
        V.push(v);
      }
      g.userData.variants = V;
      return g;
    }
    if (kind === 'rock') {
      const r = add(this.geo('rk', () => shade(lumpy(62, hi() ? 3 : 2, 0.16), 0.58, 1.05)), matte(0xa797e2, { vc: true, rimK: 1.3 }), 0, 0.86, 0);
      r.scale.set(0.98, 0.88, 0.84);
      for (const [x, y, z, s] of [[-0.35, 1.15, 0.62, 0.26], [0.42, 0.7, 0.7, 0.2], [0.1, 1.5, 0.3, 0.16], [-0.6, 0.55, 0.5, 0.15]]) {
        const c = add(this.geo('rkc', () => new THREE.SphereGeometry(1, 14, 10)), matte(0x7868c2), x, y, z);
        c.scale.set(s, s, s * 0.35);
      }
      const cr = add(this.geo('rkx', () => shade(new THREE.ConeGeometry(0.16, 0.5, 6), 0.8, 1.15)), soft(0x7df9ff, { vc: true, flat: true, rough: 0.18, emissive: 0x7df9ff, emissiveIntensity: 0.5 }), 0.35, 1.72, -0.1);
      cr.rotation.z = -0.3;
      return g;
    }
    // hộp quà bo góc có nơ bóng
    const white = gloss(0xffffff);
    const box = add(this.geo('gB', () => new RoundedBoxGeometry(1.7, 1.5, 1.4, rs, 0.14)), white, 0, 0.75, 0);
    const lid = add(this.geo('gL', () => new RoundedBoxGeometry(1.84, 0.28, 1.54, rs, 0.1)), white, 0, 1.5, 0);
    const r1 = add(this.geo('gR1', () => new RoundedBoxGeometry(0.28, 1.68, 1.58, 2, 0.05)), white, 0, 0.83, 0);
    const r2 = add(this.geo('gR2', () => new RoundedBoxGeometry(1.88, 1.68, 0.28, 2, 0.05)), white, 0, 0.83, 0);
    const loops = [-1, 1].map((s) => { const l = add(this.geo('gLoop', () => new THREE.TorusGeometry(0.24, 0.085, 10, 22)), white, s * 0.24, 1.86, 0); l.rotation.y = s * 0.5; return l; });
    const knot = add(this.geo('gKnot', () => new THREE.SphereGeometry(0.12, 12, 10)), white, 0, 1.74, 0);
    g.userData.gift = { box, lid, ribbons: [r1, r2, ...loops, knot] };
    return g;
  }

  _paintBox(g, color) {
    const V = g.userData.variants;
    if (V) { // Thung Lũng Khủng Long: đổi kiểu tảng đá / ổ trứng theo màu vật cản
      const k = NEST_OF[color] || 0;
      if (g.userData.paint !== k) { g.userData.paint = k; V.forEach((x, i) => { x.visible = i === k; }); }
      return;
    }
    const gift = g.userData.gift;
    if (!gift || g.userData.paint === color) return;
    g.userData.paint = color;
    gift.box.material = soft(BOX_COLORS[color], { rough: 0.45 });
    gift.lid.material = soft(BOX_COLORS[color], { rough: 0.45 });
    for (const r of gift.ribbons) r.material = gloss(RIBBON[color], { rough: 0.2 });
  }

  // bong bóng nâng (Đại Dương): trong suốt ở giữa, sáng dần ra mép
  _bubble(i) {
    let g = this.bubblePool[i];
    if (!g) {
      g = new THREE.Group();
      const ring = new THREE.Mesh(this.geo('bRing', () => new THREE.TorusGeometry(0.8, 0.09, 8, 32)), gloss(0x7bdff2));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      ring.castShadow = true; ring.receiveShadow = true;
      g.add(ring);
      const sg = this.geo('bSph', () => new THREE.SphereGeometry(1, 24, 16));
      g.userData.balls = [[0, 0.75, 0, 0.55], [-0.45, 0.4, 0.15, 0.24], [0.42, 0.5, -0.1, 0.3], [0.1, 1.45, 0, 0.2]].map(([x, y, z, r]) => {
        const m = new THREE.Mesh(sg, glass(0xeafcff, 0.16, 0.85));
        m.position.set(x, y, z);
        m.scale.setScalar(r);
        m.renderOrder = 2;
        m.userData = { y, r };
        g.add(m);
        const hl = new THREE.Mesh(sg, basic(0xffffff, { transparent: true, opacity: 0.85, depthWrite: false }));
        hl.position.set(-0.38, 0.42, 0.62);
        hl.scale.set(0.2, 0.13, 0.1);
        hl.rotation.z = 0.6;
        hl.renderOrder = 3;
        m.add(hl);
        return m;
      });
      this.group.add(g);
      this.bubblePool.push(g);
    }
    g.visible = true;
    return g;
  }

  // Dựng vạch xuất phát, cổng về đích và bục nhận giải cho cuộc đua mới
  setRace(race) {
    this.race = race;
    for (const c of [...this.static.children]) this.static.remove(c);
    const w = this.world, th = this.theme;
    const half = w.halfW, full = half * 2;
    const flat = (geo, mat, y, z) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); return m; };
    const start = new THREE.Group();
    start.add(flat(this.geo('sLine' + full, () => new THREE.PlaneGeometry(full, 0.5)), this.lineMat, 0.03, -0.4));
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(this.geo('sPost', () => new THREE.CylinderGeometry(0.14, 0.14, 5.6, 16)), this.postMat);
      post.position.set(s * (half + 0.8), 2.8, -0.4);
      start.add(post);
      const ball = new THREE.Mesh(this.geo('sBall', () => new THREE.SphereGeometry(0.3, 20, 14)), th.id === 'space' ? glow(this.skin.bar.knob, 0.7) : gloss(this.skin.bar.knob, { rough: 0.18 }));
      ball.position.set(s * (half + 0.8), 5.7, -0.4);
      start.add(ball);
    }
    const sb = w.makeBanner('XUẤT PHÁT', Math.min(full - 0.6, 6.4 + (race.tracks - 1) * 3), th.banner[0]);
    sb.position.set(0, 5.1, -0.4);
    start.add(sb);
    this.banners = [sb];
    this.static.add(shadowize(start));
    this.start = start;

    const fin = new THREE.Group();
    fin.position.z = -race.length;
    const checkerMat = this.checkerMats[race.tracks] || (this.checkerMats[race.tracks] = (() => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 64;
      const c = cv.getContext('2d');
      for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#3a2350' : '#ffffff'; c.fillRect(x * 32, y * 32, 32, 32); }
      const t = this.own(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = race.tracks;
      return this.own(makeSoft(0xffffff, { map: t, rough: 0.5, rimK: 0 }));
    })());
    const strip = flat(this.geo('fStrip' + full, () => new THREE.PlaneGeometry(full, 1.8)), checkerMat, 0.03, 0);
    strip.userData.noCast = true;
    fin.add(strip);
    const archR = half + (race.kingR ? 4.9 : 3.0); // chặng Khủng Long Vua: cổng rộng hơn để Vua chạy qua bên phải
    fin.add(w.makeArch(archR));
    const fb = w.makeBanner(th.chase ? 'NHÀ AN TOÀN' : 'VỀ ĐÍCH', 6.4 + (race.tracks - 1) * 2, th.banner[1]);
    fb.position.set(0, archR - 0.5, 0.2);
    fin.add(fb);
    this.banners.push(fb);
    // chùm bóng bay / bong bóng / đèn sao hai bên
    const bg = this.geo('balloon', () => new THREE.SphereGeometry(0.5, 22, 16));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const col = th.balloons[(i * 2 + (s > 0 ? 1 : 0)) % th.balloons.length];
        const b = new THREE.Mesh(bg, th.id === 'ocean' ? glass(col, 0.3, 0.8) : th.id === 'space' ? glow(col, 0.55) : gloss(col, { rough: 0.16 }));
        b.scale.set(1, 1.2, 1);
        b.position.set(s * (half + 4 + (i % 2) * 0.8), 2.4 + i * 0.55, (i - 2) * 0.5);
        fin.add(b);
      }
    }
    // Trốn Zombie: cổng gỗ hai cánh mở sẵn, bé chạy qua là đóng lại, zombie đứng ngoài
    this.gate = null;
    if (th.chase) {
      const doorMat = matte(0x9a6a4a, { rimK: 1 }), bandMat = gloss(0xffb347, { rough: 0.3 });
      const doors = [-1, 1].map((sd) => {
        const hinge = new THREE.Group();
        hinge.position.set(sd * half, 0, 0.6);
        // cánh cổng là hàng rào cọc thấp (cao ~1 m) để vẫn thấy zombie nhảy múa phía sau
        const n = Math.max(4, Math.round(half / 0.42));
        const pk = this.geo('gPick' + n, () => {
          const parts = [];
          for (let k = 0; k < n; k++) {
            const x = (k + 0.5) / n - 0.5;
            parts.push([new THREE.BoxGeometry(0.26, 0.86, 0.12), [x * half, 0.43, 0]], [new THREE.ConeGeometry(0.19, 0.26, 4), [x * half, 0.99, 0], 1, [0, Math.PI / 4, 0]]);
          }
          const g = merged(parts);
          for (const [p] of parts) p.dispose();
          return g;
        });
        const d = new THREE.Mesh(pk, doorMat);
        d.position.set(-sd * half / 2, 0, 0);
        hinge.add(d);
        for (const y of [0.28, 0.7]) { const b = new THREE.Mesh(this.geo('doorB' + half.toFixed(1), () => new RoundedBoxGeometry(half * 0.96, 0.13, 0.2, 2, 0.04)), bandMat); b.position.set(-sd * half / 2, y, 0.08); hinge.add(b); }
        hinge.rotation.y = sd * 1.45; // mở toang
        fin.add(hinge);
        return hinge;
      });
      this.gate = { doors, t: -1 };
    }
    this.static.add(shadowize(fin));
    this.finish = fin;
    // bục nhận giải (dùng ở màn hình kết quả)
    const pod = new THREE.Group();
    pod.position.z = -race.length - 16;
    [[0, 1.1, 0xffd23f], [-1.9, 0.75, 0xd9e3f0], [1.9, 0.5, 0xffb27a]].forEach(([x, h, c]) => {
      const m = new THREE.Mesh(this.geo('pod' + h, () => new RoundedBoxGeometry(1.8, h + 0.3, 1.6, hi() ? 4 : 2, 0.12)), gloss(c, { rough: 0.3, metal: 0.25 }));
      m.position.set(x, h / 2 - 0.15, 0);
      pod.add(m);
    });
    this.static.add(shadowize(pod));
    this.podium = pod;
    this.podiumHeights = [1.1, 0.75, 0.5, 0];
    this.podiumX = [0, -1.9, 1.9, 3.7];
  }

  update(dt, race, time) {
    for (const k in this.pools) this.used[k] = 0;
    if (this.gate) { // đóng cổng khi tất cả các bé đã về đích
      const G = this.gate;
      if (G.t < 0 && race.allPlayersFinished) G.t = 0;
      if (G.t >= 0) G.t += dt;
      const k = G.t < 0 ? 0 : Math.min(1, G.t / 0.7);
      const e = 1 - Math.pow(1 - k, 3);
      G.doors.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * 1.45 * (1 - e); });
    }
    const tx = this.world.trackX;
    const ds = race.players.map((p) => p.d);
    const dMin = Math.min(...ds), dMax = Math.max(...ds);
    let iconN = 0;
    for (const o of race.obstacles) {
      if (o.d < dMin - 12) continue;
      if (o.d > dMax + VIEW_AHEAD) break;
      const full = o.lane === FULL;
      const kind = o.type === 'box' ? 'box' : (o.type + (full ? 'F' : ''));
      for (let t = 0; t < race.tracks; t++) {
        const g = this._get(kind);
        g.position.set(tx[t] + (full ? 0 : LANES[o.lane + 1]), 0, -o.d);
        if (o.type === 'box') this._paintBox(g, o.color % BOX_COLORS.length);
        // phản ứng khi bị va: rung lắc vui nhộn; bị khủng long con húc thì văng bay lên trời rồi biến mất
        const since = race.time - o.hitT[t];
        const body = g.userData.body;
        body.rotation.x = 0;
        const sm = o.smashT ? race.time - o.smashT[t] : 9;
        if (sm >= 0 && sm < 1.3) {
          const side = o.lane === FULL ? (t === 1 ? 1 : -1) : o.lane || (t === 1 ? 1 : -1);
          g.position.x += side * sm * 7;
          g.position.y = sm * 8 - sm * sm * 7;
          g.position.z -= sm * 9;
          body.rotation.z = side * sm * 8;
          body.rotation.x = -sm * 5;
          body.scale.y = Math.max(0.001, 1 - sm / 1.3);
          continue;
        }
        if (sm >= 1.3 && sm < 9) { g.visible = false; continue; }
        if (since >= 0 && since < 1.2) {
          const k = Math.exp(-since * 4);
          body.rotation.z = Math.sin(since * 26) * 0.18 * k;
          body.scale.y = 1 - Math.sin(since * 20) * 0.12 * k;
        } else { body.rotation.z = 0; body.scale.y = 1; }
        // biểu tượng gợi ý động tác cho vật cản sắp tới trên làn của bé
        const P = race.players[t];
        const ahead = o.d - P.d;
        if (ahead > 6 && ahead < 46 && iconN < 8 && (full || o.lane === P.lane)) {
          const ic = this._icon(iconN++, o.type);
          const h = o.type === 'box' ? 3.1 : o.type === 'bar' ? 2.5 : 1.8;
          ic.position.set(tx[t] + (full ? P.x : LANES[o.lane + 1]), h + Math.sin(time * 5 + o.d) * 0.12, -o.d);
          const s = 1.45 + Math.min(1, (46 - ahead) / 30) * 0.45;
          ic.scale.set(s, s, 1);
        }
      }
    }
    // vũng bùn (Thung Lũng Khủng Long): cả đường thì nhảy qua, một làn thì chạy sang làn khác
    let mu = 0;
    for (const md of race.muds) {
      if (md.d < dMin - 12) continue;
      if (md.d > dMax + VIEW_AHEAD) break;
      const full = md.lane === FULL;
      for (let t = 0; t < race.tracks; t++) {
        const m = this._mud(mu++);
        m.position.set(tx[t] + (full ? 0 : LANES[md.lane + 1]), 0.03, -md.d);
        m.scale.set(full ? TRACK_W + 0.3 : LANE_W + 0.2, md.len + 1.0, 1);
        const P = race.players[t];
        const ahead = md.d - P.d;
        if (ahead > 6 && ahead < 46 && iconN < 8 && (full || md.lane === P.lane)) {
          const ic = this._icon(iconN++, full ? 'log' : 'box');
          ic.position.set(tx[t] + (full ? P.x : LANES[md.lane + 1]), 1.6 + Math.sin(time * 5 + md.d) * 0.12, -md.d);
          const sc = 1.45 + Math.min(1, (46 - ahead) / 30) * 0.45;
          ic.scale.set(sc, sc, 1);
        }
      }
    }
    for (let i = mu; i < this.mudPool.length; i++) this.mudPool[i].visible = false;
    for (let i = iconN; i < this.icons.length; i++) this.icons[i].visible = false;
    for (const k in this.pools) for (let i = this.used[k]; i < this.pools[k].length; i++) this.pools[k][i].visible = false;
    // sao (mỗi đường một bộ; bé nào nhặt thì chỉ mất sao trên đường của bé đó)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), sc2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    q.setFromAxisAngle(up, time * 3);
    const G = this.starGlow, starCol = this.theme.star[0];
    G.begin();
    let n = 0;
    for (const s of race.stars) {
      if (s.d < dMin - 6) continue;
      if (s.d > dMax + VIEW_AHEAD - 20 || n >= MAX_STARS - 1) break;
      for (let t = 0; t < race.tracks; t++) {
        if (s.taken & (1 << t)) {
          const mt = s.magT ? race.time - s.magT[t] : 9; // Nam Châm: sao bay vèo về phía bé rồi mới biến mất
          if (mt < 0 || mt > 0.32 || n >= MAX_STARS - 1) continue;
          const Pl = race.players[t], e = (mt / 0.32) * (mt / 0.32), sx = LANES[s.lane + 1];
          p.set(tx[t] + sx + (Pl.x - sx) * e, s.h + (Pl.y + 1.1 - s.h) * e, -(s.d + (Pl.d - s.d) * e));
          sc2.setScalar(1 - 0.55 * e);
          this.starMesh.setMatrixAt(n++, m.compose(p, q, sc2));
          continue;
        }
        p.set(tx[t] + LANES[s.lane + 1], s.h + Math.sin(time * 4 + s.d) * 0.08, -s.d);
        this.starMesh.setMatrixAt(n++, m.compose(p, q, sc));
        if (s.d < dMax + 70) G.add(p.x, p.y, p.z, starCol, 1.5, 0.17);
      }
    }
    G.commit();
    this.starMesh.count = n;
    this.starMesh.instanceMatrix.needsUpdate = true;
    // đệm tăng tốc
    let k = 0;
    for (const pd of race.pads) {
      if (pd.d < dMin - 8 || pd.d > dMax + VIEW_AHEAD) continue;
      for (let t = 0; t < race.tracks; t++) {
        let mesh = this.padPool[k];
        if (!mesh) {
          mesh = new THREE.Mesh(this.padGeo, this.padMat);
          mesh.rotation.x = -Math.PI / 2;
          this.group.add(mesh);
          this.padPool.push(mesh);
        }
        mesh.visible = true;
        mesh.position.set(tx[t] + LANES[pd.lane + 1], 0.035, -pd.d);
        k++;
      }
    }
    for (let i = k; i < this.padPool.length; i++) this.padPool[i].visible = false;
    // bong bóng nâng
    let b = 0;
    for (const bo of race.bounces) {
      if (bo.d < dMin - 8 || bo.d > dMax + VIEW_AHEAD) continue;
      for (let t = 0; t < race.tracks; t++) {
        const g = this._bubble(b++);
        g.position.set(tx[t] + LANES[bo.lane + 1], 0, -bo.d);
        const since = race.time - bo.popT[t];
        const grow = since >= 0 && since < 2.5 ? Math.max(0, (since - 0.5) / 2) : 1; // vừa vỡ thì mọc lại dần
        for (const ball of g.userData.balls) {
          ball.position.y = ball.userData.y + Math.sin(time * 2.4 + ball.userData.r * 20) * 0.09;
          ball.scale.setScalar(Math.max(0.001, ball.userData.r * grow));
        }
      }
    }
    for (let i = b; i < this.bubblePool.length; i++) this.bubblePool[i].visible = false;
    // vật phẩm: món đồ xoay tròn trong bong bóng; bé chạm vào thì bong bóng phồng to rồi vỡ
    const used = { shoe: 0, shield: 0, magnet: 0, dino: 0 };
    const IG = this.itemGlow;
    IG.begin();
    for (const it of race.items) {
      if (it.d < dMin - 6) continue;
      if (it.d > dMax + VIEW_AHEAD - 10) break;
      for (let t = 0; t < race.tracks; t++) {
        const taken = it.taken & (1 << t), since = race.time - it.takenT[t];
        if (taken && (since > 0.3 || since < 0)) continue;
        const g = this._item(it.kind, used[it.kind]++);
        const x = tx[t] + LANES[it.lane + 1], y = it.h + Math.sin(time * 3 + it.d) * 0.12;
        g.position.set(x, y, -it.d);
        g.userData.inner.rotation.y = time * 2.2 + it.d;
        g.userData.inner.scale.setScalar(taken ? Math.max(0.001, 1 - since * 3.4) : 1);
        g.userData.shell.scale.setScalar(taken ? 1 + since * 2.2 : 1);
        g.userData.shell.visible = !taken || since < 0.18;
        if (!taken && it.d < dMax + 80) IG.add(x, y, -it.d, ITEM_INFO[it.kind].glow, 2.4, 0.55);
      }
    }
    IG.commit();
    for (const k in this.itemPools) for (let i = used[k]; i < this.itemPools[k].length; i++) this.itemPools[k][i].visible = false;
  }

  _item(kind, i) {
    const pool = this.itemPools[kind];
    let g = pool[i];
    if (!g) {
      g = new THREE.Group();
      const inner = itemModel(kind), shell = itemBubble();
      const wrap = new THREE.Group(); // to hơn một chút để nhìn rõ từ xa
      wrap.scale.setScalar(1.35);
      wrap.add(inner, shell);
      g.add(wrap);
      g.userData = { inner, shell };
      this.group.add(g);
      pool.push(g);
    }
    g.visible = true;
    return g;
  }

  _mud(i) {
    let m = this.mudPool[i];
    if (!m) {
      if (!this.mudMat) {
        this.mudMat = this.own(makeSoft(0xffffff, { map: this.own(mudTexture()), transparent: true, depthWrite: false, rough: 0.28, rimK: 0 }));
        this.mudGeo = this.own(new THREE.PlaneGeometry(1, 1));
      }
      m = new THREE.Mesh(this.mudGeo, this.mudMat);
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 1;
      this.group.add(m);
      this.mudPool.push(m);
    }
    m.visible = true;
    return m;
  }

  _icon(i, type) {
    let sp = this.icons[i];
    if (!sp) {
      sp = new THREE.Sprite(bendMaterial(new THREE.SpriteMaterial({ map: this.iconMats.log, depthTest: false, transparent: true, toneMapped: false })));
      sp.renderOrder = 5;
      this.group.add(sp);
      this.icons.push(sp);
    }
    sp.visible = true;
    if (sp.material.map !== this.iconMats[type]) { sp.material.map = this.iconMats[type]; sp.material.needsUpdate = true; }
    return sp;
  }

  clear() {
    for (const k in this.pools) for (const g of this.pools[k]) g.visible = false;
    for (const s of this.icons) s.visible = false;
    for (const s of this.padPool) s.visible = false;
    for (const s of this.bubblePool) s.visible = false;
    for (const s of this.mudPool) s.visible = false;
    for (const k in this.itemPools) for (const g of this.itemPools[k]) g.visible = false;
    this.itemGlow.begin(); this.itemGlow.commit();
    this.starMesh.count = 0;
    this.starGlow.begin(); this.starGlow.commit();
  }
}
