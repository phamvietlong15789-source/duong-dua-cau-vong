// Vẽ các vật thể trên đường đua theo chủ đề: vật cần nhảy qua, cổng cần chui, vật cần né,
// sao, đệm tăng tốc, bong bóng nâng, vạch xuất phát / về đích. Hỗ trợ 1 hoặc 2 đường song song.
import * as THREE from 'three';
import { LANES, LANE_W, TRACK_W, RAINBOW } from './world.js';
import { FULL } from './race.js';
import { toon, glass, bendMaterial, starGeometry, blobTexture } from './materials.js';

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
};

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
    this.shadowMat = bendMaterial(new THREE.MeshBasicMaterial({ map: blobTexture('rgba(40,20,60,0.35)'), transparent: true, depthWrite: false }));
    this.iconMats = { log: iconTexture('log'), bar: iconTexture('bar'), box: iconTexture('box') };
    this.icons = [];
    this.padGeo = new THREE.PlaneGeometry(1.9, 3.6);
    this.padPool = [];
    this.bubblePool = [];
    this.pools = { log: [], logF: [], bar: [], barF: [], box: [] };
    this.used = {};
    this.owned = []; // tài nguyên riêng của chủ đề
    this.G = {}; // hình khối dùng chung trong một chủ đề
    this.starMesh = new THREE.InstancedMesh(starGeometry(), toon(0xffd23f), MAX_STARS);
    this.starMesh.frustumCulled = false;
    this.starMesh.count = 0;
    this.group.add(this.starMesh);
    this.setTheme(world.theme);
  }

  own(x) { this.owned.push(x); return x; }
  geo(key, make) { return this.G[key] || (this.G[key] = this.own(make())); }

  // Đổi chủ đề: bỏ hết vật cản cũ, tạo vật liệu mới
  setTheme(theme) {
    this.theme = theme;
    this.skin = SKINS[theme.id] || SKINS.rainbow;
    for (const k in this.pools) { for (const g of this.pools[k]) this.group.remove(g); this.pools[k] = []; }
    for (const m of this.padPool) this.group.remove(m);
    for (const g of this.bubblePool) this.group.remove(g);
    this.padPool = []; this.bubblePool = [];
    for (const o of this.owned) if (o && o.dispose) o.dispose();
    this.owned = []; this.G = {};
    const s = this.skin;
    this.postMat = this.own(bendMaterial(new THREE.MeshToonMaterial({ map: this.own(stripeTexture(s.bar.post[0], s.bar.post[1], 4)) })));
    this.railTex = this.own(stripeTexture(s.bar.rail[0], s.bar.rail[1], 5));
    this.railMats = {};
    this.padMat = this.own(bendMaterial(new THREE.MeshBasicMaterial({ map: this.own(padTexture(s.pad)), transparent: true, opacity: 0.95 })));
    this.starMesh.material = toon(theme.star[0], { emissive: theme.star[1], emissiveIntensity: 0.35 });
    this.starMesh.count = 0;
    this.lineMat = this.own(bendMaterial(new THREE.MeshBasicMaterial({ color: 0xffffff })));
    this.checkerMats = {};
    for (const c of [...this.static.children]) this.static.remove(c);
    this.start = null; this.finish = null; this.podium = null;
  }

  _get(kind) {
    const pool = this.pools[kind];
    const n = this.used[kind] || 0;
    this.used[kind] = n + 1;
    if (pool[n]) { pool[n].visible = true; return pool[n]; }
    const g = this['_make_' + kind]();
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

  // ----- vật cần NHẢY qua: khúc gỗ / dải san hô / dải đá -----
  _make_log() { return this._logOf(2.0); }
  _make_logF() { return this._logOf(TRACK_W - 0.1); }
  _logOf(len) {
    const sk = this.skin.log;
    const key = len.toFixed(1);
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const log = new THREE.Mesh(this.geo('log' + key, () => new THREE.CylinderGeometry(0.34, 0.34, len, 14, 1)), toon(sk.body));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.34;
    body.add(log);
    for (const s of [-1, 1]) {
      const cap = new THREE.Mesh(this.geo('cap', () => new THREE.CylinderGeometry(0.3, 0.3, 0.04, 14)), toon(sk.cap, sk.shape === 'crystal' ? { emissive: sk.cap, emissiveIntensity: 0.4 } : {}));
      cap.rotation.z = Math.PI / 2;
      cap.position.set(s * (len / 2 + 0.01), 0.34, 0);
      body.add(cap);
    }
    const n = Math.max(1, Math.round(len / (sk.shape === 'leaf' ? 2.4 : 1.2)));
    for (let i = 0; i < n; i++) {
      let deco;
      const x = -len / 2 + (len / n) * (i + 0.5);
      if (sk.shape === 'crystal') {
        deco = new THREE.Mesh(this.geo('cry', () => new THREE.ConeGeometry(0.13, 0.42, 6)), toon(sk.deco, { emissive: sk.deco, emissiveIntensity: 0.35 }));
        deco.position.set(x, 0.82, 0);
        deco.rotation.z = (i % 2 ? 1 : -1) * 0.25;
      } else if (sk.shape === 'ball') {
        deco = new THREE.Mesh(this.geo('ball', () => new THREE.SphereGeometry(0.17, 10, 8)), toon(i % 2 ? sk.deco : 0xffd166));
        deco.position.set(x, 0.72, 0.04);
      } else {
        deco = new THREE.Mesh(this.geo('leaf', () => new THREE.IcosahedronGeometry(0.16, 0)), toon(sk.deco));
        deco.position.set(x, 0.7, 0.05);
        deco.scale.set(1, 0.6, 1);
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
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(this.geo('post', () => new THREE.CylinderGeometry(0.1, 0.1, 1.55, 10)), this.postMat);
      p.position.set((s * w) / 2, 0.78, 0);
      body.add(p);
      const knob = new THREE.Mesh(this.geo('knob', () => new THREE.SphereGeometry(0.17, 12, 8)), toon(sk.knob, sk.flag === 'orb' ? { emissive: sk.knob, emissiveIntensity: 0.5 } : {}));
      knob.position.set((s * w) / 2, 1.6, 0);
      body.add(knob);
    }
    let railMat = this.railMats[key];
    if (!railMat) {
      const tex = this.own(this.railTex.clone());
      tex.repeat.set(1, Math.max(2, w * 1.5));
      tex.needsUpdate = true;
      railMat = this.railMats[key] = this.own(bendMaterial(sk.flag === 'orb' ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshToonMaterial({ map: tex })));
    }
    const bar = new THREE.Mesh(this.geo('rail' + key, () => new THREE.CylinderGeometry(0.16, 0.16, w, 12)), railMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 1.32;
    body.add(bar);
    // cờ đuôi nheo / dải rong / đèn tròn treo dưới thanh ngang
    const n = Math.max(3, Math.round(w * 2.2));
    for (let i = 0; i < n; i++) {
      const col = sk.flags[i % sk.flags.length];
      let f;
      if (sk.flag === 'weed') {
        f = new THREE.Mesh(this.geo('weed', () => new THREE.ConeGeometry(0.07, 0.5, 5)), toon(col));
        f.rotation.x = Math.PI;
        f.position.set(-w / 2 + (i + 0.5) * (w / n), 0.98 - (i % 2) * 0.06, 0);
        f.scale.y = 1 + (i % 3) * 0.25;
      } else if (sk.flag === 'orb') {
        f = new THREE.Mesh(this.geo('orb', () => new THREE.SphereGeometry(0.09, 8, 6)), toon(col, { emissive: col, emissiveIntensity: 0.6 }));
        f.position.set(-w / 2 + (i + 0.5) * (w / n), 1.06, 0);
      } else {
        f = new THREE.Mesh(this.geo('flag', () => new THREE.ConeGeometry(0.13, 0.3, 3)), toon(col));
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
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    g.userData.body = body;
    g.add(this._shadow(2.3, 2.0));
    const add = (geo, color, x, y, z, extra) => { const m = new THREE.Mesh(geo, toon(color, extra || {})); m.position.set(x, y, z); body.add(m); return m; };
    if (kind === 'chest') {
      add(this.geo('chB', () => new THREE.BoxGeometry(1.7, 1.0, 1.3)), 0xa9713f, 0, 0.5, 0);
      const lid = add(this.geo('chL', () => new THREE.CylinderGeometry(0.65, 0.65, 1.7, 14, 1, false, 0, Math.PI)), 0x8a5a2e, 0, 1.0, 0);
      lid.rotation.z = Math.PI / 2; // nửa hình trụ nằm ngang, mặt cong hướng lên
      for (const x of [-0.6, 0.6]) {
        add(this.geo('chBand', () => new THREE.BoxGeometry(0.16, 1.04, 1.36)), 0xffd23f, x, 0.5, 0);
        const arc = add(this.geo('chArc', () => new THREE.TorusGeometry(0.67, 0.08, 6, 14, Math.PI)), 0xffd23f, x, 1.0, 0);
        arc.rotation.y = Math.PI / 2;
      }
      add(this.geo('chLock', () => new THREE.SphereGeometry(0.15, 10, 8)), 0xffd23f, 0, 0.98, 0.68);
      return g;
    }
    if (kind === 'rock') {
      const r = add(this.geo('rk', () => new THREE.IcosahedronGeometry(0.98, 1)), 0x8d7bc8, 0, 0.86, 0);
      r.scale.set(1, 0.9, 0.86);
      for (const [x, y, z, s] of [[-0.35, 1.15, 0.62, 0.26], [0.42, 0.7, 0.7, 0.2], [0.1, 1.5, 0.3, 0.16], [-0.6, 0.55, 0.5, 0.15]]) {
        const c = add(this.geo('rkc', () => new THREE.SphereGeometry(1, 10, 8)), 0x6b5bb5, x, y, z);
        c.scale.set(s, s, s * 0.35);
      }
      const cr = add(this.geo('rkx', () => new THREE.ConeGeometry(0.16, 0.5, 6)), 0x7df9ff, 0.35, 1.72, -0.1, { emissive: 0x7df9ff, emissiveIntensity: 0.4 });
      cr.rotation.z = -0.3;
      return g;
    }
    // hộp quà có nơ
    const box = add(this.geo('gB', () => new THREE.BoxGeometry(1.7, 1.5, 1.4)), 0xffffff, 0, 0.75, 0);
    const lid = add(this.geo('gL', () => new THREE.BoxGeometry(1.82, 0.26, 1.52)), 0xffffff, 0, 1.5, 0);
    const r1 = add(this.geo('gR1', () => new THREE.BoxGeometry(0.28, 1.66, 1.56)), 0xffffff, 0, 0.83, 0);
    const r2 = add(this.geo('gR2', () => new THREE.BoxGeometry(1.86, 1.66, 0.28)), 0xffffff, 0, 0.83, 0);
    const loops = [-1, 1].map((s) => { const l = add(this.geo('gLoop', () => new THREE.TorusGeometry(0.24, 0.08, 8, 16)), 0xffffff, s * 0.24, 1.84, 0); l.rotation.y = s * 0.5; return l; });
    g.userData.gift = { box, lid, ribbons: [r1, r2, ...loops] };
    return g;
  }

  _paintBox(g, color) {
    const gift = g.userData.gift;
    if (!gift || g.userData.paint === color) return;
    g.userData.paint = color;
    gift.box.material = toon(BOX_COLORS[color]);
    gift.lid.material = toon(BOX_COLORS[color]);
    for (const r of gift.ribbons) r.material = toon(RIBBON[color]);
  }

  // bong bóng nâng (Đại Dương)
  _bubble(i) {
    let g = this.bubblePool[i];
    if (!g) {
      g = new THREE.Group();
      const ring = new THREE.Mesh(this.geo('bRing', () => new THREE.TorusGeometry(0.8, 0.09, 6, 24)), toon(0x7bdff2));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      g.add(ring);
      const sg = this.geo('bSph', () => new THREE.SphereGeometry(1, 16, 12));
      g.userData.balls = [[0, 0.75, 0, 0.55], [-0.45, 0.4, 0.15, 0.24], [0.42, 0.5, -0.1, 0.3], [0.1, 1.45, 0, 0.2]].map(([x, y, z, r]) => {
        const m = new THREE.Mesh(sg, glass(0xeafcff, 0.45));
        m.position.set(x, y, z);
        m.scale.setScalar(r);
        m.userData = { y, r };
        g.add(m);
        const hl = new THREE.Mesh(sg, glass(0xffffff, 0.8));
        hl.position.set(0.35, 0.35, 0.6);
        hl.scale.setScalar(0.16);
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
      const post = new THREE.Mesh(this.geo('sPost', () => new THREE.CylinderGeometry(0.14, 0.14, 5.6, 10)), this.postMat);
      post.position.set(s * (half + 0.8), 2.8, -0.4);
      start.add(post);
      const ball = new THREE.Mesh(this.geo('sBall', () => new THREE.SphereGeometry(0.3, 14, 10)), toon(this.skin.bar.knob));
      ball.position.set(s * (half + 0.8), 5.7, -0.4);
      start.add(ball);
    }
    const sb = w.makeBanner('XUẤT PHÁT', Math.min(full - 0.6, 6.4 + (race.tracks - 1) * 3), th.banner[0]);
    sb.position.set(0, 5.1, -0.4);
    start.add(sb);
    this.static.add(start);
    this.start = start;

    const fin = new THREE.Group();
    fin.position.z = -race.length;
    const checkerMat = this.checkerMats[race.tracks] || (this.checkerMats[race.tracks] = (() => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 64;
      const c = cv.getContext('2d');
      for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#3a2350' : '#ffffff'; c.fillRect(x * 32, y * 32, 32, 32); }
      const t = this.own(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = race.tracks;
      return this.own(bendMaterial(new THREE.MeshBasicMaterial({ map: t })));
    })());
    fin.add(flat(this.geo('fStrip' + full, () => new THREE.PlaneGeometry(full, 1.8)), checkerMat, 0.03, 0));
    fin.add(w.makeArch(half + 3.0));
    const fb = w.makeBanner('VỀ ĐÍCH', 6.4 + (race.tracks - 1) * 2, th.banner[1]);
    fb.position.set(0, half + 2.5, 0.2);
    fin.add(fb);
    // chùm bóng bay / bong bóng / đèn sao hai bên
    const bg = this.geo('balloon', () => new THREE.SphereGeometry(0.5, 14, 10));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const col = th.balloons[(i * 2 + (s > 0 ? 1 : 0)) % th.balloons.length];
        const b = new THREE.Mesh(bg, th.id === 'ocean' ? glass(col, 0.55) : toon(col, th.id === 'space' ? { emissive: col, emissiveIntensity: 0.45 } : {}));
        b.scale.set(1, 1.2, 1);
        b.position.set(s * (half + 4 + (i % 2) * 0.8), 2.4 + i * 0.55, (i - 2) * 0.5);
        fin.add(b);
      }
    }
    this.static.add(fin);
    this.finish = fin;
    // bục nhận giải (dùng ở màn hình kết quả)
    const pod = new THREE.Group();
    pod.position.z = -race.length - 16;
    [[0, 1.1, 0xffd23f], [-1.9, 0.75, 0xd9e3f0], [1.9, 0.5, 0xffb27a]].forEach(([x, h, c]) => {
      const m = new THREE.Mesh(this.geo('pod' + h, () => new THREE.BoxGeometry(1.8, h, 1.6)), toon(c));
      m.position.set(x, h / 2, 0);
      pod.add(m);
    });
    this.static.add(pod);
    this.podium = pod;
    this.podiumHeights = [1.1, 0.75, 0.5, 0];
    this.podiumX = [0, -1.9, 1.9, 3.7];
  }

  update(dt, race, time) {
    for (const k in this.pools) this.used[k] = 0;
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
        // phản ứng khi bị va: rung lắc vui nhộn
        const since = race.time - o.hitT[t];
        const body = g.userData.body;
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
    for (let i = iconN; i < this.icons.length; i++) this.icons[i].visible = false;
    for (const k in this.pools) for (let i = this.used[k]; i < this.pools[k].length; i++) this.pools[k][i].visible = false;
    // sao (mỗi đường một bộ; bé nào nhặt thì chỉ mất sao trên đường của bé đó)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    q.setFromAxisAngle(up, time * 3);
    let n = 0;
    for (const s of race.stars) {
      if (s.d < dMin - 6) continue;
      if (s.d > dMax + VIEW_AHEAD - 20 || n >= MAX_STARS - 1) break;
      for (let t = 0; t < race.tracks; t++) {
        if (s.taken & (1 << t)) continue;
        p.set(tx[t] + LANES[s.lane + 1], s.h + Math.sin(time * 4 + s.d) * 0.08, -s.d);
        this.starMesh.setMatrixAt(n++, m.compose(p, q, sc));
      }
    }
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
  }

  _icon(i, type) {
    let sp = this.icons[i];
    if (!sp) {
      sp = new THREE.Sprite(bendMaterial(new THREE.SpriteMaterial({ map: this.iconMats.log, depthTest: false, transparent: true })));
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
    this.starMesh.count = 0;
  }
}
