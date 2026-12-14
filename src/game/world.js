// Thế giới đường đua theo chủ đề: Cầu Vồng, Đại Dương, Vũ Trụ.
// Mỗi chủ đề có bầu trời, nền, đường, cảnh vật, sinh vật chuyển động và luật chơi riêng.
import * as THREE from 'three';
import { lambert, toon, glass, bendMaterial, textTexture } from './materials.js';
import { rng } from '../shared/util.js';

export const LANE_W = 2.4;
export const LANES = [-LANE_W, 0, LANE_W];
export const TRACK_W = LANE_W * 3;
const SPAN = 260; // độ dài một vòng cảnh vật (lặp lại)
const TRACK_TILE = 8;
const GROUND_TILE = 12;
export const RAINBOW = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];
const W = 0xffffff;

export const THEMES = {
  rainbow: {
    id: 'rainbow', name: 'Cầu Vồng', twist: 'Nhảy qua khúc gỗ, chui cổng kẹo',
    sky: [0x4fb0ff, 0x9fd8ff, 0xffe3f0], fog: [0xffe3f0, 70, 250], hemi: [0xffffff, 0x8fdc6f, 2.3], sun: [0xfff1d6, 2.2],
    lanes: ['#ffb0c8', '#ffe08a', '#a6e8cf'], curb: [0xff5c8a, 0xffffff], arch: RAINBOW, foot: 0xffffff,
    star: [0xffd23f, 0x8a5a00], banner: ['#3d8bfd', '#ff5c8a'], balloons: RAINBOW,
    puff: { colors: [0xfff6ea, 0xffeef6], gravity: 0 }, sparkle: [0xffe066, 0xffffff, 0xffc2dc],
    physics: { grav: 24, jumpV: 8.6 }, bounces: false, music: 'race', ambient: null,
  },
  ocean: {
    id: 'ocean', name: 'Đại Dương', twist: 'Giẫm lên bong bóng để bay thật cao',
    sky: [0x0a5ea8, 0x1c8ec9, 0x7fe3dd], fog: [0x66cfd8, 45, 200], hemi: [0xd6f8ff, 0x2c7fb8, 2.4], sun: [0xe6fbff, 1.5],
    lanes: ['#9fe8e0', '#ffe9b0', '#ffc2cf'], curb: [0x2bb3c0, 0xffffff], arch: [0xff7a8a, 0xffa26b, 0xffd166, 0x7bdff2, 0x6fa8ff, 0xb388eb], foot: 0xff8fb1,
    star: [0xff8a5c, 0x7a2a10], banner: ['#1c8ec9', '#ff7a8a'], balloons: [0x9fe8ff, 0xc9f4ff, 0x7bdff2, 0xffffff],
    puff: { colors: [0xffffff, 0xd9f7ff], gravity: -3 }, sparkle: [0xffffff, 0xbdf3ff, 0xffd9a8],
    physics: { grav: 17, jumpV: 7.6 }, bounces: true, music: 'ocean', ambient: 'bubbles',
  },
  space: {
    id: 'space', name: 'Vũ Trụ', twist: 'Nhảy thật cao, rơi thật chậm',
    sky: [0x0b0b2e, 0x1b1650, 0x4a2c7a], fog: [0x4a2c7a, 70, 240], hemi: [0xdfe2ff, 0x5a4a8a, 2.1], sun: [0xfff2d0, 2.0],
    lanes: ['#c9b6ff', '#9be7ff', '#ffb8e6'], curb: [0x7df9ff, 0x5a4bd1], arch: [0x7df9ff, 0xff9ed8, 0xb69cff, 0xfff38a, 0x7df9ff, 0xff9ed8], foot: 0xb69cff,
    star: [0x8ff6ff, 0x1a6a8a], banner: ['#5a4bd1', '#ff6fb5'], balloons: [0x7df9ff, 0xff9ed8, 0xfff38a, 0xb69cff],
    puff: { colors: [0xe9e4ff, 0xcfd6ff], gravity: -0.5 }, sparkle: [0x8ff6ff, 0xffffff, 0xff9ed8],
    physics: { grav: 11, jumpV: 6.9 }, bounces: false, music: 'space', ambient: null,
  },
};
export const THEME_IDS = ['rainbow', 'ocean', 'space'];

function canvasTex(w, h, draw, repeat = true) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// vẽ chấm lặp liền mép (để hoạ tiết nền không lộ đường nối)
function wrapDot(c, w, h, x, y, r, col) {
  c.fillStyle = col;
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); }
}

const GROUND = {
  rainbow(c, w, h) {
    c.fillStyle = '#86d95f'; c.fillRect(0, 0, w, h);
    const R = rng(5);
    for (let i = 0; i < 260; i++) wrapDot(c, w, h, R() * w, R() * h, 2 + R() * 4, R() < 0.5 ? '#79cf55' : '#97e26f');
    const fl = ['#ffffff', '#ffd1e3', '#fff1a6', '#e2d0ff'];
    for (let i = 0; i < 26; i++) wrapDot(c, w, h, R() * w, R() * h, 2.6, fl[i % fl.length]);
  },
  ocean(c, w, h) {
    c.fillStyle = '#f3e2b3'; c.fillRect(0, 0, w, h);
    const R = rng(8);
    for (let i = 0; i < 240; i++) wrapDot(c, w, h, R() * w, R() * h, 2 + R() * 5, R() < 0.5 ? '#ead29a' : '#fff0cc');
    const sh = ['#ffffff', '#ffc9d9', '#ffd9a8', '#bfeee6'];
    for (let i = 0; i < 22; i++) wrapDot(c, w, h, R() * w, R() * h, 3, sh[i % sh.length]);
  },
  space(c, w, h) {
    c.fillStyle = '#b9b3d9'; c.fillRect(0, 0, w, h);
    const R = rng(11);
    for (let i = 0; i < 160; i++) wrapDot(c, w, h, R() * w, R() * h, 2 + R() * 4, R() < 0.5 ? '#aea7d2' : '#c6c1e3');
    for (let i = 0; i < 9; i++) {
      const x = R() * w, y = R() * h, r = 9 + R() * 14;
      wrapDot(c, w, h, x, y, r, '#9c94c6');
      wrapDot(c, w, h, x + r * 0.12, y + r * 0.14, r * 0.78, '#aaa3d0');
    }
  },
};

const SPRITES = {
  // mặt trời tròn mỉm cười
  rainbow(c) {
    const g = c.createRadialGradient(128, 128, 40, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,245,170,1)'); g.addColorStop(0.55, 'rgba(255,236,120,1)');
    g.addColorStop(0.56, 'rgba(255,240,170,0.55)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#e8a33a';
    c.beginPath(); c.arc(106, 118, 9, 0, 7); c.arc(150, 118, 9, 0, 7); c.fill();
    c.strokeStyle = '#e8a33a'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.arc(128, 132, 26, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,140,150,.7)';
    c.beginPath(); c.arc(90, 142, 10, 0, 7); c.arc(166, 142, 10, 0, 7); c.fill();
  },
  // cá voi xanh mỉm cười bơi đằng xa
  ocean(c) {
    c.fillStyle = '#4f9fe0';
    c.beginPath(); c.moveTo(196, 126); c.quadraticCurveTo(232, 96, 250, 62); c.quadraticCurveTo(228, 82, 212, 80);
    c.quadraticCurveTo(226, 60, 214, 40); c.quadraticCurveTo(196, 78, 176, 108); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(112, 132, 100, 62, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(112, 132, 100, 62, 0, 0, 7); c.clip();
    c.fillStyle = '#d6efff'; c.beginPath(); c.ellipse(96, 196, 120, 56, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#3f8bcc'; c.beginPath(); c.ellipse(124, 164, 22, 11, 0.5, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(58, 118, 11, 0, 7); c.fill();
    c.fillStyle = '#2b1d3a'; c.beginPath(); c.arc(56, 119, 6.5, 0, 7); c.fill();
    c.strokeStyle = '#2b4f7a'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(50, 140, 18, 0.15 * Math.PI, 0.7 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,150,170,.75)'; c.beginPath(); c.arc(80, 146, 9, 0, 7); c.fill();
  },
  // Trái Đất mỉm cười nhìn từ Mặt Trăng
  space(c) {
    const g = c.createRadialGradient(128, 128, 84, 128, 128, 126);
    g.addColorStop(0, 'rgba(140,200,255,.55)'); g.addColorStop(1, 'rgba(140,200,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#4aa3ff'; c.beginPath(); c.arc(128, 128, 86, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(128, 128, 86, 0, 7); c.clip();
    c.fillStyle = '#6fdc8c';
    c.beginPath(); c.ellipse(86, 84, 40, 26, -0.4, 0, 7); c.fill();
    c.beginPath(); c.ellipse(184, 176, 44, 26, 0.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(60, 186, 26, 16, 0.2, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath(); c.ellipse(168, 76, 34, 9, -0.2, 0, 7); c.fill();
    c.beginPath(); c.ellipse(92, 214, 30, 8, 0.1, 0, 7); c.fill();
    c.restore();
    c.fillStyle = '#1d3b6b';
    c.beginPath(); c.arc(106, 124, 8, 0, 7); c.arc(150, 124, 8, 0, 7); c.fill();
    c.strokeStyle = '#1d3b6b'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(128, 136, 24, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,150,170,.75)';
    c.beginPath(); c.arc(88, 146, 10, 0, 7); c.arc(168, 146, 10, 0, 7); c.fill();
  },
};
// [rộng, cao, lệch x, lệch y, lệch z so với camera, biên độ nhấp nhô]
const SPRITE_POS = { rainbow: [70, 70, -120, 95, -380, 0], ocean: [84, 84, -150, 34, -330, 5], space: [78, 78, 130, 105, -380, 0] };

export class World {
  constructor(renderer, { quality = 'high' } = {}) {
    this.renderer = renderer;
    this.quality = quality;
    const scene = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 700);
    scene.fog = new THREE.Fog(0xffe3f0, 70, 250);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8fdc6f, 2.3);
    scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.sunLight.position.set(-20, 40, 25);
    scene.add(this.sunLight);
    this._skyDome();
    this.root = new THREE.Group(); // mọi thứ thuộc về chủ đề hiện tại
    scene.add(this.root);
    this.owned = [];
    this.theme = null;
    this.tracks = 0;
    this.trackX = [0];
    this.halfW = TRACK_W / 2;
    this.focusZ = 0;
    this.configure('rainbow', 1);
  }

  own(x) { this.owned.push(x); return x; }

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
    this.sideOff = this.halfW - TRACK_W / 2;
    this.R = rng(20261214 + THEME_IDS.indexOf(theme.id) * 977);
    this.pools = []; this.arches = []; this.floaters = []; this.anim = []; this.sprites = []; this.archGeos = {}; this.banners = {};
    this.hideArchesBefore = null;
    this.stars = null;
    const s = this.scene;
    s.fog.color.setHex(theme.fog[0]); s.fog.near = theme.fog[1]; s.fog.far = theme.fog[2];
    this.hemi.color.setHex(theme.hemi[0]); this.hemi.groundColor.setHex(theme.hemi[1]); this.hemi.intensity = theme.hemi[2];
    this.sunLight.color.setHex(theme.sun[0]); this.sunLight.intensity = theme.sun[1];
    const u = this.sky.material.uniforms;
    u.top.value.setHex(theme.sky[0]); u.mid.value.setHex(theme.sky[1]); u.bottom.value.setHex(theme.sky[2]);
    this.decor = new THREE.Group(); // vật trang trí trên trời (không uốn cong, không sương)
    this.root.add(this.decor);
    this._ground();
    this._track();
    this._sprite();
    this['_scenery_' + theme.id]();
    this._arches();
    this.update(0, this.focusZ, 0);
    return true;
  }

  _skyDome() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x4fb0ff) }, mid: { value: new THREE.Color(0x9fd8ff) }, bottom: { value: new THREE.Color(0xffe3f0) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP;
        void main(){ float h = vP.y; vec3 c = mix(mid, top, smoothstep(0.05, 0.55, h)); c = mix(bottom, c, smoothstep(-0.03, 0.16, h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), mat);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  _sprite() {
    const id = this.theme.id;
    const [w, h, ox, oy, oz, bob] = SPRITE_POS[id];
    const tex = this.own(canvasTex(256, 256, SPRITES[id], false));
    const mat = this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false }));
    const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w, h)), mat);
    m.renderOrder = -8;
    this.root.add(m);
    this.sprites.push({ m, off: [ox, oy, oz], bob });
  }

  _ground() {
    const tex = this.own(canvasTex(256, 256, GROUND[this.theme.id]));
    tex.repeat.set(600 / GROUND_TILE, 600 / GROUND_TILE);
    const mat = this.own(bendMaterial(new THREE.MeshLambertMaterial({ map: tex })));
    this.ground = new THREE.Mesh(this.own(new THREE.PlaneGeometry(600, 600, 1, 150)), mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.02;
    this.root.add(this.ground);
  }

  _track() {
    const t = this.theme;
    // 3 làn màu, vạch trắng đứt quãng
    const tex = this.own(canvasTex(512, 512, (c, w, h) => {
      const lw = w / 3;
      t.lanes.forEach((col, i) => {
        c.fillStyle = col; c.fillRect(i * lw, 0, lw, h);
        c.fillStyle = 'rgba(255,255,255,0.22)';
        for (let y = 0; y < h; y += 64) c.fillRect(i * lw + lw * 0.18, y + 8, lw * 0.64, 22);
      });
      c.fillStyle = '#ffffff';
      for (const x of [lw, lw * 2]) c.fillRect(x - 5, 0, 10, h / 2);
      c.fillRect(0, 0, 9, h); c.fillRect(w - 9, 0, 9, h);
    }));
    tex.repeat.set(1, 420 / TRACK_TILE);
    const mat = this.own(bendMaterial(new THREE.MeshLambertMaterial({ map: tex })));
    const geo = this.own(new THREE.PlaneGeometry(TRACK_W, 420, 1, 140));
    this.trackMeshes = this.trackX.map((cx) => {
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, 0.01, 0);
      this.root.add(m);
      return m;
    });
    // lề đường hai màu xen kẽ (mỗi đoạn 1 đơn vị); hai đường cạnh nhau dùng chung lề giữa
    const xs = [];
    for (const cx of this.trackX) for (const s of [-1, 1]) {
      const x = cx + s * (TRACK_W / 2 + 0.2);
      const near = xs.findIndex((v) => Math.abs(v - x) < 0.5);
      if (near >= 0) xs[near] = (xs[near] + x) / 2; else xs.push(x);
    }
    const N = 420;
    const curb = new THREE.InstancedMesh(this.own(new THREE.BoxGeometry(0.36, 0.22, 1.0)), lambert(W), N * xs.length);
    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();
    let k = 0;
    for (let i = 0; i < N; i++) for (const x of xs) {
      curb.setMatrixAt(k, m4.makeTranslation(x, 0.11, N / 2 - i - 0.5));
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
  _pool(geo, mat, items, part) {
    const mesh = new THREE.InstancedMesh(this.own(geo), mat, items.length);
    mesh.frustumCulled = false;
    const col = new THREE.Color();
    items.forEach((it, i) => { const p = part(it); if (p.c != null) mesh.setColorAt(i, col.setHex(p.c)); });
    this.root.add(mesh);
    this.own(mesh);
    this.pools.push({ mesh, items, part, ns: new Int32Array(items.length).fill(-999999) });
  }

  // ---------------- Cầu Vồng: đồng cỏ kẹo ngọt ----------------
  _scenery_rainbow() {
    const low = this.quality === 'low';
    const L = (...a) => this._layout(...a);
    const trees = L(low ? 40 : 70, 7, 30, 0.8, 1.5, [0x66d17a, 0x3fbf8f, 0xff9ac1, 0xffc94d, 0x8be07a, 0xb9a2ff]);
    const topG = new THREE.IcosahedronGeometry(1, 1);
    this._pool(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 7), lambert(W), trees, (it) => ({ y: 0.9 * it.s, s: [it.s, it.s, it.s], c: 0xc68b59 }));
    this._pool(topG, toon(W), trees, (it) => ({ y: 2.5 * it.s, s: [1.15 * it.s, 1.05 * it.s, 1.15 * it.s], c: it.c }));
    this._pool(topG.clone(), toon(W), trees, (it) => ({ y: 3.3 * it.s, dx: 0.25 * it.s, s: [0.7 * it.s, 0.65 * it.s, 0.7 * it.s], c: it.c }));
    const bushes = L(low ? 30 : 55, 4.8, 12, 0.45, 0.95, [0x5cc96a, 0x7ad86a, 0x49b96b]);
    this._pool(topG.clone(), toon(W), bushes, (it) => ({ y: 0.35 * it.s, s: [it.s, 0.75 * it.s, it.s], c: it.c }));
    const flowers = L(low ? 70 : 150, 4.3, 14, 0.8, 1.3, [0xff7eb6, 0xffd84d, 0xffffff, 0xb28dff, 0xff9f43]);
    this._pool(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 4), lambert(0x4caf50), flowers, (it) => ({ y: 0.2 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.IcosahedronGeometry(0.13, 0), toon(W), flowers, (it) => ({ y: 0.42 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    const mush = L(low ? 12 : 24, 4.6, 11, 0.6, 1.2);
    this._pool(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 8), lambert(0xfff3df), mush, (it) => ({ y: 0.2 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xff5c5c), mush, (it) => ({ y: 0.36 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.07, 8, 6), lambert(W), mush, (it) => ({ y: 0.6 * it.s, dx: 0.12 * it.s, s: [it.s, it.s, it.s] }));
    const pops = L(low ? 8 : 16, 4.5, 6.5, 0.8, 1.2, [0xff5c8a, 0xffd23f, 0x3d8bfd, 0x9b5de5, 0x35c46a]);
    this._pool(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), lambert(W), pops, (it) => ({ y: 0.8 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.42, 14, 10), toon(W), pops, (it) => ({ y: 1.8 * it.s, s: [it.s, it.s, 0.45 * it.s], c: it.c }));
    const hills = L(26, 30, 90, 10, 24, [0x8be07a, 0x74d16c, 0x9ee68a]);
    this._pool(new THREE.SphereGeometry(1, 20, 10), lambert(W), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s], c: it.c }));
    // mây bồng bềnh
    const mat = this.own(new THREE.MeshLambertMaterial({ color: W, emissive: W, emissiveIntensity: 0.55, fog: false }));
    const puff = this.own(new THREE.IcosahedronGeometry(1, 1));
    const R = rng(77);
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(puff, mat);
        m.position.set((k - n / 2) * 3.2 + R() * 1.5, R() * 1.6, R() * 1.5);
        m.scale.setScalar(2.4 + R() * 1.8);
        c.add(m);
      }
      const a = (i / 14) * Math.PI * 2 + R() * 0.3;
      c.position.set(Math.sin(a) * (180 + R() * 80), 45 + R() * 35, -Math.cos(a) * (180 + R() * 80));
      c.userData.speed = 0.6 + R() * 0.8;
      this.decor.add(c);
    }
    this.anim.push((dt) => { for (const c of this.decor.children) { c.position.x += c.userData.speed * dt; if (c.position.x > 320) c.position.x = -320; } });
  }

  // ---------------- Đại Dương: rặng san hô dưới đáy biển ----------------
  _scenery_ocean() {
    const low = this.quality === 'low';
    const L = (...a) => this._layout(...a);
    const ico1 = () => new THREE.IcosahedronGeometry(1, 1);
    const cone = () => new THREE.ConeGeometry(1, 1, 7);
    const CORAL = [0xff7a8a, 0xffa26b, 0xff6fa5, 0xb388eb, 0xffd166, 0xff9ed8];
    // san hô tròn
    const brain = L(low ? 26 : 46, 4.7, 24, 0.6, 1.5, CORAL);
    this._pool(ico1(), toon(W), brain, (it) => ({ y: 0.45 * it.s, s: [it.s, 0.75 * it.s, it.s], c: it.c }));
    this._pool(ico1(), toon(W), brain, (it) => ({ y: 0.95 * it.s, dx: 0.45 * it.s, s: [0.6 * it.s, 0.55 * it.s, 0.6 * it.s], c: it.c }));
    // san hô cành
    const branch = L(low ? 22 : 40, 4.6, 20, 0.8, 1.6, CORAL);
    this._pool(cone(), toon(W), branch, (it) => ({ y: 0.9 * it.s, s: [0.16 * it.s, 1.8 * it.s, 0.16 * it.s], c: it.c }));
    this._pool(cone(), toon(W), branch, (it) => ({ y: 0.72 * it.s, dx: 0.34 * it.s, s: [0.13 * it.s, 1.4 * it.s, 0.13 * it.s], c: it.c, e: [0, -0.5] }));
    this._pool(cone(), toon(W), branch, (it) => ({ y: 0.72 * it.s, dx: -0.34 * it.s, s: [0.13 * it.s, 1.4 * it.s, 0.13 * it.s], c: it.c, e: [0, 0.5] }));
    // rong biển
    const weeds = L(low ? 40 : 80, 4.5, 26, 1.2, 3.0, [0x2fb872, 0x57d18a, 0x1f9d6a, 0x8ee6a8]);
    this._pool(cone(), toon(W), weeds, (it) => ({ y: 1.0 * it.s, s: [0.17, 2 * it.s, 0.17], c: it.c, e: [0.06, 0.1] }));
    this._pool(cone(), toon(W), weeds, (it) => ({ y: 0.7 * it.s, dx: 0.28, s: [0.14, 1.4 * it.s, 0.14], c: it.c, e: [-0.05, -0.18] }));
    // đá và vỏ sò
    const rocks = L(low ? 20 : 36, 4.6, 26, 0.5, 1.4, [0x7c97b5, 0x93aecb, 0x6a86a8]);
    this._pool(new THREE.IcosahedronGeometry(1, 0), lambert(W), rocks, (it) => ({ y: 0.3 * it.s, s: [it.s, 0.65 * it.s, it.s], c: it.c }));
    const shells = L(low ? 20 : 40, 4.3, 9, 0.6, 1.2, [0xffd1e3, 0xffffff, 0xffe9b0, 0xc9f4ff]);
    this._pool(new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(W), shells, (it) => ({ y: 0.02, s: [it.s, 0.7 * it.s, it.s], c: it.c }));
    // đồi cát xa
    const dunes = L(24, 30, 90, 10, 22, [0xf2dfae, 0xe8cf95, 0xf7e8c0]);
    this._pool(new THREE.SphereGeometry(1, 20, 10), lambert(W), dunes, (it) => ({ y: -0.2 * it.s, s: [it.s * 1.5, it.s * 0.4, it.s], c: it.c }));
    this._fish(low ? 8 : 14);
    this._jelly(low ? 3 : 6);
    // quầng sáng mặt nước phía trên
    const glow = this.own(canvasTex(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    }, false));
    const gm = new THREE.Mesh(this.own(new THREE.PlaneGeometry(300, 300)), this.own(new THREE.MeshBasicMaterial({ map: glow, transparent: true, fog: false, depthWrite: false })));
    gm.renderOrder = -9;
    this.root.add(gm);
    this.sprites.push({ m: gm, off: [40, 190, -300], bob: 0 });
  }

  _fish(n) {
    const colors = [0xff9f43, 0xffd23f, 0xff7aa2, 0x6fa8ff, 0xffffff, 0x8ee6a8];
    const mb = new THREE.InstancedMesh(this.own(new THREE.SphereGeometry(1, 12, 8)), toon(W), n);
    const mt = new THREE.InstancedMesh(this.own(new THREE.ConeGeometry(1, 1, 4)), toon(W), n);
    const col = new THREE.Color();
    const R = this.R;
    const fish = Array.from({ length: n }, (_, i) => {
      col.setHex(colors[i % colors.length]);
      mb.setColorAt(i, col); mt.setColorAt(i, col);
      return { ph: R() * 6.28, sp: 0.22 + R() * 0.3, y: 1.8 + R() * 4.5, z: -R() * 90, amp: 9 + R() * 10 + this.sideOff, s: 0.3 + R() * 0.3 };
    });
    for (const m of [mb, mt]) { m.frustumCulled = false; this.root.add(m); this.own(m); }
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
        e.set(0, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        q.setFromEuler(e);
        p.set(x - dir * f.s * 1.75, y, z); s.set(f.s * 0.8, f.s * 0.9, f.s * 0.22);
        mt.setMatrixAt(i, m4.compose(p, q, s));
      });
      mb.instanceMatrix.needsUpdate = true; mt.instanceMatrix.needsUpdate = true;
    });
  }

  _jelly(n) {
    const dome = this.own(new THREE.SphereGeometry(0.7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2));
    const tent = this.own(new THREE.CylinderGeometry(0.04, 0.02, 1, 5));
    const eye = this.own(new THREE.SphereGeometry(0.07, 8, 6));
    const colors = [0xff9ed8, 0xb9a2ff, 0x9fe8ff, 0xffd166];
    const R = this.R;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const mat = this.own(bendMaterial(new THREE.MeshToonMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.88 })));
      g.add(new THREE.Mesh(dome, mat));
      for (let k = 0; k < 5; k++) {
        const t = new THREE.Mesh(tent, mat);
        const a = (k / 5) * Math.PI * 2;
        t.position.set(Math.cos(a) * 0.38, -0.5, Math.sin(a) * 0.38);
        g.add(t);
      }
      for (const sx of [-1, 1]) { const m = new THREE.Mesh(eye, toon(0x2b1d3a)); m.position.set(sx * 0.2, 0.26, 0.6); g.add(m); }
      const sc = 0.9 + R() * 0.8;
      g.scale.setScalar(sc);
      this.root.add(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 5.5 + R() * 9), y: 3 + R() * 3, base: -R() * SPAN, ph: R() * 6, bob: 0.5, sway: 0.08, spin: 0 });
    }
  }

  // ---------------- Vũ Trụ: chạy trên Mặt Trăng ----------------
  _scenery_space() {
    const low = this.quality === 'low';
    const L = (...a) => this._layout(...a);
    const rocks = L(low ? 34 : 60, 4.6, 28, 0.4, 1.6, [0x9a8fd0, 0x7f73ba, 0xb7addf]);
    this._pool(new THREE.IcosahedronGeometry(1, 0), lambert(W), rocks, (it) => ({ y: 0.3 * it.s, s: [it.s, 0.7 * it.s, it.s], c: it.c }));
    // miệng hố
    const craters = L(low ? 22 : 40, 5.6, 30, 0.8, 2.6);
    this._pool(new THREE.TorusGeometry(1, 0.16, 6, 18), lambert(0x8f85c4), craters, (it) => ({ y: 0.05, s: [it.s, it.s, 0.6], e: [Math.PI / 2, 0] }));
    // pha lê phát sáng
    const cr = () => new THREE.ConeGeometry(1, 1, 6);
    const crystals = L(low ? 26 : 46, 4.6, 20, 0.5, 1.4, [0x7df9ff, 0xff9ed8, 0xb69cff, 0xfff38a]);
    this._pool(cr(), toon(W), crystals, (it) => ({ y: 0.8 * it.s, s: [0.28 * it.s, 1.6 * it.s, 0.28 * it.s], c: it.c }));
    this._pool(cr(), toon(W), crystals, (it) => ({ y: 0.5 * it.s, dx: 0.3 * it.s, s: [0.2 * it.s, 1.0 * it.s, 0.2 * it.s], c: it.c, e: [0, -0.55] }));
    this._pool(cr(), toon(W), crystals, (it) => ({ y: 0.45 * it.s, dx: -0.28 * it.s, s: [0.18 * it.s, 0.9 * it.s, 0.18 * it.s], c: it.c, e: [0, 0.6] }));
    // nhà vòm trạm Mặt Trăng + ăng-ten
    const domes = L(low ? 6 : 10, 9, 26, 1.6, 3.0, [0xffffff, 0xcfe9ff, 0xffd9ec, 0xe4dcff]);
    this._pool(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(W), domes, (it) => ({ y: 0, s: [it.s, 0.8 * it.s, it.s], c: it.c }));
    this._pool(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), lambert(W), domes, (it) => ({ y: 0.8 * it.s + 0.5, s: [1, 1, 1] }));
    this._pool(new THREE.SphereGeometry(0.14, 8, 6), toon(0xff5c8a), domes, (it) => ({ y: 0.8 * it.s + 1.05, s: [1, 1, 1] }));
    this._pool(new THREE.TorusGeometry(1, 0.07, 6, 24), toon(0x7df9ff), domes, (it) => ({ y: 0.28 * it.s, s: [0.97 * it.s, 0.97 * it.s, 1], e: [Math.PI / 2, 0] }));
    // tên lửa đứng chờ
    const rockets = L(low ? 4 : 7, 8, 24, 0.9, 1.5, [0xff5c8a, 0xff9f43, 0x3d8bfd, 0x35c46a]);
    this._pool(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 12), toon(W), rockets, (it) => ({ y: 1.9 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.ConeGeometry(0.45, 0.9, 12), toon(W), rockets, (it) => ({ y: 3.45 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    this._pool(new THREE.ConeGeometry(0.75, 0.9, 12), toon(W), rockets, (it) => ({ y: 0.55 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    this._pool(new THREE.SphereGeometry(0.2, 10, 8), toon(0x7df9ff), rockets, (it) => ({ y: 2.2 * it.s, dz: 0.4 * it.s, s: [it.s, it.s, 0.5 * it.s] }));
    // cột đèn tín hiệu ven đường
    const poles = L(low ? 8 : 16, 4.4, 7, 0.8, 1.3, [0x7df9ff, 0xff9ed8, 0xfff38a]);
    this._pool(new THREE.CylinderGeometry(0.04, 0.05, 1.4, 5), lambert(W), poles, (it) => ({ y: 0.7 * it.s, s: [it.s, it.s, it.s] }));
    this._pool(new THREE.SphereGeometry(0.16, 10, 8), toon(W), poles, (it) => ({ y: 1.5 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    // núi xa
    const mts = L(24, 34, 95, 8, 20, [0x6d62a8, 0x7f73ba, 0x8f85c4]);
    this._pool(new THREE.IcosahedronGeometry(1, 1), lambert(W), mts, (it) => ({ y: -0.1 * it.s, s: [it.s * 1.3, it.s * 0.7, it.s], c: it.c }));
    this._ufos(low ? 2 : 3);
    // ---- bầu trời: sao và các hành tinh ----
    const R = rng(404);
    const N = low ? 350 : 650;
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
    this.stars = new THREE.Points(sg, this.own(new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    this.root.add(this.stars);
    const planets = [[-190, 95, -330, 34, 0xffb86b, 0xffe2a8], [150, 130, -380, 20, 0x7bdff2, 0], [250, 60, -240, 13, 0xff9ed8, 0xffd9ec], [-90, 170, -420, 12, 0xb69cff, 0], [40, 210, -300, 8, 0xfff38a, 0]];
    const pg = this.own(new THREE.SphereGeometry(1, 24, 16));
    for (const [x, y, z, r, c, ring] of planets) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(pg, this.own(new THREE.MeshToonMaterial({ color: c, fog: false })));
      m.scale.setScalar(r);
      g.add(m);
      if (ring) {
        const t = new THREE.Mesh(this.own(new THREE.TorusGeometry(r * 1.65, r * 0.13, 2, 48)), this.own(new THREE.MeshBasicMaterial({ color: ring, fog: false })));
        t.rotation.x = 1.25;
        g.add(t);
      }
      g.position.set(x, y, z);
      g.rotation.z = 0.3;
      this.decor.add(g);
    }
    this.anim.push((dt) => { for (const g of this.decor.children) g.rotation.y += dt * 0.05; });
  }

  _ufos(n) {
    const disc = this.own(new THREE.SphereGeometry(1, 18, 10));
    const cap = this.own(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2));
    const lamp = this.own(new THREE.SphereGeometry(0.1, 8, 6));
    const body = [0xb69cff, 0xff9ed8, 0x7df9ff];
    const R = this.R;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const d = new THREE.Mesh(disc, toon(body[i % body.length]));
      d.scale.set(1.3, 0.28, 1.3);
      g.add(d);
      const c = new THREE.Mesh(cap, glass(0xcff8ff, 0.6));
      c.position.y = 0.15;
      g.add(c);
      for (let k = 0; k < 7; k++) {
        const l = new THREE.Mesh(lamp, toon(0xfff38a, { emissive: 0xffe066, emissiveIntensity: 0.8 }));
        const a = (k / 7) * Math.PI * 2;
        l.position.set(Math.cos(a) * 1.05, -0.06, Math.sin(a) * 1.05);
        g.add(l);
      }
      g.scale.setScalar(1.1 + R() * 0.6);
      this.root.add(g);
      this.floaters.push({ g, x: (i % 2 ? 1 : -1) * (this.sideOff + 7 + R() * 8), y: 5 + R() * 3, base: -R() * SPAN, ph: R() * 6, bob: 0.6, sway: 0.1, spin: 0.8 });
    }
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

  // Cổng vòm theo chủ đề (cầu vồng / san hô / vòng sáng)
  makeArch(radius) {
    const t = this.theme;
    const key = radius.toFixed(2);
    const geos = this.archGeos[key] || (this.archGeos[key] = {
      rings: t.arch.map((c, i) => this.own(new THREE.TorusGeometry(radius - i * 0.32, 0.17, 8, 40, Math.PI))),
      foot: this.own(t.id === 'space' ? new THREE.ConeGeometry(0.6, 1.6, 6) : new THREE.IcosahedronGeometry(1, 1)),
    });
    const g = new THREE.Group();
    t.arch.forEach((c, i) => g.add(new THREE.Mesh(geos.rings[i], toon(c))));
    for (const s of [-1, 1]) {
      for (const [dx, dy, r] of [[0, 0.3, 1.0], [0.8, 0.1, 0.75], [-0.8, 0.1, 0.75], [0.3, 0.9, 0.7]]) {
        const m = new THREE.Mesh(geos.foot, toon(t.id === 'rainbow' ? W : (dx > 0 ? t.foot : t.arch[Math.abs(Math.round(dx * 2 + dy * 3)) % t.arch.length])));
        m.position.set(s * (radius - 0.8) + dx, dy + (t.id === 'space' ? 0.5 : 0), 0);
        m.scale.setScalar(r);
        g.add(m);
      }
    }
    return g;
  }

  // Băng rôn chữ (XUẤT PHÁT / VỀ ĐÍCH)
  makeBanner(text, width, color) {
    const key = text + '|' + width.toFixed(1) + '|' + color;
    if (this.banners[key]) return this.banners[key];
    const { tex } = textTexture(text, { font: '800 120px "Baloo 2", sans-serif', bg: color, color: '#ffffff', stroke: 'rgba(58,35,80,0.35)', strokeW: 12, w: 1024, h: 200, radius: 60 });
    this.own(tex);
    const mat = this.own(bendMaterial(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })));
    return (this.banners[key] = new THREE.Mesh(this.own(new THREE.PlaneGeometry(width, width * 200 / 1024)), mat));
  }

  update(dt, focusZ, time = 0) {
    this.focusZ = focusZ;
    // nền & đường bám theo camera, bước nhảy đúng bằng 1 ô hoạ tiết nên không thấy giật
    this.ground.position.z = Math.round((focusZ - 200) / GROUND_TILE) * GROUND_TILE;
    const tz = Math.round((focusZ - 160) / TRACK_TILE) * TRACK_TILE;
    for (const m of this.trackMeshes) m.position.z = tz;
    this.curb.position.z = Math.round((focusZ - 160) / 2) * 2;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ');
    for (const pl of this.pools) {
      let dirty = false;
      for (let i = 0; i < pl.items.length; i++) {
        const it = pl.items[i];
        const n = Math.ceil((it.z - focusZ - 30) / SPAN);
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
      const n = Math.ceil((a.userData.base - focusZ - 30) / SPAN);
      a.position.z = a.userData.base - n * SPAN;
      a.visible = !this.hideArchesBefore || a.position.z > this.hideArchesBefore;
    }
    for (const f of this.floaters) {
      const z = f.base - Math.ceil((f.base - focusZ - 20) / SPAN) * SPAN;
      f.g.position.set(f.x, f.y + Math.sin(time * 1.3 + f.ph) * f.bob, z);
      f.g.rotation.z = Math.sin(time + f.ph) * f.sway;
      if (f.spin) f.g.rotation.y += dt * f.spin;
    }
    for (const fn of this.anim) fn(dt, time, focusZ);
    const cam = this.camera.position;
    this.sky.position.copy(cam);
    if (this.stars) this.stars.position.copy(cam);
    for (const sp of this.sprites) {
      sp.m.position.set(cam.x + sp.off[0], cam.y + sp.off[1] + (sp.bob ? Math.sin(time * 0.5) * sp.bob : 0), cam.z + sp.off[2]);
      sp.m.lookAt(cam);
    }
    this.decor.position.set(cam.x * 0.9, 0, cam.z * 0.92);
  }
}
