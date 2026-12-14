// Vẽ các vật thể trên đường đua: khúc gỗ, cổng kẹo, hộp quà, ngôi sao, đệm tăng tốc, vạch xuất phát / về đích
import * as THREE from 'three';
import { LANES, LANE_W, RAINBOW } from './world.js';
import { toon, lambert, bendMaterial, starGeometry, blobTexture } from './materials.js';

const BOX_COLORS = [0xff8fb8, 0x8fc9ff, 0xffd86b, 0xb8a2ff, 0x8fe3b0];
const RIBBON = [0xffffff, 0xff5c8a, 0x3d8bfd, 0xffffff, 0x9b5de5];
const VIEW_AHEAD = 150;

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

export class RaceView {
  constructor(world) {
    this.world = world;
    this.scene = world.scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.pools = { log: [], logF: [], bar: [], barF: [], box: [] };
    this.used = {};
    this.barTex = stripeTexture('#ffffff', '#ff5c8a', 5);
    this.postTex = stripeTexture('#ffffff', '#3d8bfd', 4);
    this.shadowMat = bendMaterial(new THREE.MeshBasicMaterial({ map: blobTexture('rgba(40,20,60,0.35)'), transparent: true, depthWrite: false }));
    // ngôi sao vàng (instanced)
    this.starMesh = new THREE.InstancedMesh(starGeometry(), toon(0xffd23f, { emissive: 0x8a5a00, emissiveIntensity: 0.35 }), 90);
    this.starMesh.frustumCulled = false;
    this.starMesh.count = 0;
    this.group.add(this.starMesh);
    // đệm tăng tốc
    const padTex = (() => {
      const cv = document.createElement('canvas');
      cv.width = 128; cv.height = 256;
      const c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, 256);
      RAINBOW.forEach((col, i) => g.addColorStop(i / 5, '#' + col.toString(16).padStart(6, '0')));
      c.fillStyle = g; c.fillRect(0, 0, 128, 256);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      for (let y = 20; y < 256; y += 80) { c.beginPath(); c.moveTo(20, y + 50); c.lineTo(64, y); c.lineTo(108, y + 50); c.lineTo(108, y + 72); c.lineTo(64, y + 26); c.lineTo(20, y + 72); c.closePath(); c.fill(); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    this.padGeo = new THREE.PlaneGeometry(1.9, 3.6);
    this.padMat = bendMaterial(new THREE.MeshBasicMaterial({ map: padTex, transparent: true, opacity: 0.95 }));
    this.padPool = [];
    // biểu tượng gợi ý động tác phía trên vật cản
    this.iconMats = { log: iconTexture('log'), bar: iconTexture('bar'), box: iconTexture('box') };
    this.icons = [];
    this.static = new THREE.Group();
    this.scene.add(this.static);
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
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.025;
    return s;
  }

  _make_log() { return this._logOf(2.0); }
  _make_logF() { return this._logOf(LANE_W * 3 - 0.1); }
  _logOf(len) {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, len, 14, 1), toon(0xb4743f));
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.34;
    body.add(log);
    for (const s of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 14), toon(0xf3c98b));
      cap.rotation.z = Math.PI / 2;
      cap.position.set(s * (len / 2 + 0.01), 0.34, 0);
      body.add(cap);
    }
    // vài chiếc lá & nấm nhỏ cho dễ thương
    for (let i = 0; i < Math.max(1, Math.round(len / 2.4)); i++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), toon(0x5fd068));
      leaf.position.set(-len / 2 + 0.6 + i * 2.4, 0.7, 0.05);
      leaf.scale.set(1, 0.6, 1);
      body.add(leaf);
    }
    g.add(this._shadow(len + 0.4, 1.2));
    g.userData.body = body;
    return g;
  }

  _make_bar() { return this._barOf(LANE_W - 0.15); }
  _make_barF() { return this._barOf(LANE_W * 3 + 0.2); }
  _barOf(w) {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const postMat = bendMaterial(new THREE.MeshToonMaterial({ map: this.postTex }));
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.55, 10), postMat);
      p.position.set((s * w) / 2, 0.78, 0);
      body.add(p);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), toon(0xffd23f));
      knob.position.set((s * w) / 2, 1.6, 0);
      body.add(knob);
    }
    const barTex = this.barTex.clone();
    barTex.repeat.set(1, Math.max(2, w * 1.5));
    barTex.needsUpdate = true;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, w, 12), bendMaterial(new THREE.MeshToonMaterial({ map: barTex })));
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 1.32;
    body.add(bar);
    // cờ đuôi nheo nhiều màu
    const n = Math.max(3, Math.round(w * 2.2));
    const flagGeo = new THREE.ConeGeometry(0.13, 0.3, 3);
    for (let i = 0; i < n; i++) {
      const f = new THREE.Mesh(flagGeo, toon(RAINBOW[i % RAINBOW.length]));
      f.rotation.x = Math.PI;
      f.position.set(-w / 2 + (i + 0.5) * (w / n), 1.06, 0);
      body.add(f);
    }
    g.add(this._shadow(w + 0.3, 0.7));
    g.userData.body = body;
    return g;
  }

  _make_box() {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 1.4), toon(0xffffff));
    box.position.y = 0.75;
    body.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.26, 1.52), toon(0xffffff));
    lid.position.y = 1.5;
    body.add(lid);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.66, 1.56), toon(0xffffff));
    r1.position.y = 0.83;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.66, 0.28), toon(0xffffff));
    r2.position.y = 0.83;
    body.add(r1, r2);
    const loopGeo = new THREE.TorusGeometry(0.24, 0.08, 8, 16);
    for (const s of [-1, 1]) {
      const l = new THREE.Mesh(loopGeo, toon(0xffffff));
      l.position.set(s * 0.24, 1.84, 0);
      l.rotation.y = s * 0.5;
      body.add(l);
    }
    g.add(this._shadow(2.3, 2.0));
    g.userData = { body, box, lid, ribbons: [r1, r2, ...body.children.slice(-2)] };
    return g;
  }

  _paintBox(g, color) {
    if (g.userData.paint === color) return;
    g.userData.paint = color;
    g.userData.box.material = toon(BOX_COLORS[color]);
    g.userData.lid.material = toon(BOX_COLORS[color]);
    for (const r of g.userData.ribbons) r.material = toon(RIBBON[color]);
  }

  // Dựng vạch xuất phát và cổng về đích cho cuộc đua mới
  setRace(race) {
    this.race = race;
    for (const c of [...this.static.children]) this.static.remove(c);
    const w = this.world;
    const start = new THREE.Group();
    const line = new THREE.Mesh(new THREE.PlaneGeometry(LANE_W * 3, 0.5), bendMaterial(new THREE.MeshBasicMaterial({ color: 0xffffff })));
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.03, -0.4);
    start.add(line);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.6, 10), bendMaterial(new THREE.MeshToonMaterial({ map: this.postTex })));
      post.position.set(s * 4.4, 2.8, -0.4);
      start.add(post);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), toon(0xffd23f));
      ball.position.set(s * 4.4, 5.7, -0.4);
      start.add(ball);
    }
    const sb = w.makeBanner('XUẤT PHÁT', 6.4, '#3d8bfd');
    sb.position.set(0, 5.1, -0.4);
    start.add(sb);
    this.static.add(start);
    this.start = start;

    const fin = new THREE.Group();
    fin.position.z = -race.length;
    const checker = (() => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 64;
      const c = cv.getContext('2d');
      for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#3a2350' : '#ffffff'; c.fillRect(x * 32, y * 32, 32, 32); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(LANE_W * 3, 1.8), bendMaterial(new THREE.MeshBasicMaterial({ map: checker })));
    strip.rotation.x = -Math.PI / 2;
    strip.position.y = 0.03;
    fin.add(strip);
    const arch = w.makeRainbowArch(6.6);
    fin.add(arch);
    const fb = w.makeBanner('VỀ ĐÍCH', 6.4, '#ff5c8a');
    fb.position.set(0, 6.1, 0.2);
    fin.add(fb);
    // chùm bóng bay hai bên
    const balloonGeo = new THREE.SphereGeometry(0.5, 14, 10);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const b = new THREE.Mesh(balloonGeo, toon(RAINBOW[(i * 2 + (s > 0 ? 1 : 0)) % 6]));
        b.scale.set(1, 1.2, 1);
        b.position.set(s * (7.6 + (i % 2) * 0.8), 2.4 + i * 0.55, (i - 2) * 0.5);
        fin.add(b);
      }
    }
    this.static.add(fin);
    this.finish = fin;
    // bục nhận giải (dùng ở màn hình kết quả)
    const pod = new THREE.Group();
    pod.position.z = -race.length - 16;
    const steps = [[0, 1.1, 0xffd23f], [-1.9, 0.75, 0xd9e3f0], [1.9, 0.5, 0xffb27a]];
    steps.forEach(([x, h, c]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, h, 1.6), toon(c));
      m.position.set(x, h / 2, 0);
      pod.add(m);
    });
    this.static.add(pod);
    this.podium = pod;
    this.podiumHeights = [1.1, 0.75, 0.5, 0];
    this.podiumX = [0, -1.9, 1.9, 3.7];
  }

  update(dt, race, playerD, time) {
    for (const k in this.pools) this.used[k] = 0;
    const hide = () => { for (const k in this.pools) for (let i = this.used[k]; i < this.pools[k].length; i++) this.pools[k][i].visible = false; };
    const P = race.player;
    let iconN = 0;
    for (const o of race.obstacles) {
      if (o.d < playerD - 12) continue;
      if (o.d > playerD + VIEW_AHEAD) break;
      const full = o.lane === 9;
      const kind = o.type === 'box' ? 'box' : (o.type + (full ? 'F' : ''));
      const g = this._get(kind);
      g.position.set(full ? 0 : LANES[o.lane + 1], 0, -o.d);
      if (o.type === 'box') this._paintBox(g, o.color % BOX_COLORS.length);
      // phản ứng khi bị va: rung lắc vui nhộn
      const since = race.time - o.hitT;
      const body = g.userData.body;
      if (since >= 0 && since < 1.2) {
        const k = Math.exp(-since * 4);
        body.rotation.z = Math.sin(since * 26) * 0.18 * k;
        body.scale.y = 1 - Math.sin(since * 20) * 0.12 * k;
      } else { body.rotation.z = 0; body.scale.y = 1; }
      // biểu tượng gợi ý động tác cho vật cản sắp tới trên làn của bé
      const ahead = o.d - playerD;
      if (ahead > 6 && ahead < 46 && iconN < 4 && (full || o.lane === P.lane)) {
        const ic = this._icon(iconN++, o.type);
        const h = o.type === 'box' ? 3.1 : o.type === 'bar' ? 2.5 : 1.8;
        ic.position.set(full ? P.x : LANES[o.lane + 1], h + Math.sin(time * 5 + o.d) * 0.12, -o.d);
        const s = 1.45 + Math.min(1, (46 - ahead) / 30) * 0.45;
        ic.scale.set(s, s, 1);
      }
    }
    for (let i = iconN; i < this.icons.length; i++) this.icons[i].visible = false;
    hide();
    // sao
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    q.setFromAxisAngle(up, time * 3);
    let n = 0;
    for (const s of race.stars) {
      if (s.d < playerD - 6) continue;
      if (s.d > playerD + VIEW_AHEAD - 20 || n >= 90) break;
      if (s.taken) continue;
      p.set(LANES[s.lane + 1], s.h + Math.sin(time * 4 + s.d) * 0.08, -s.d);
      this.starMesh.setMatrixAt(n++, m.compose(p, q, sc));
    }
    this.starMesh.count = n;
    this.starMesh.instanceMatrix.needsUpdate = true;
    // đệm tăng tốc
    let k = 0;
    for (const pd of race.pads) {
      if (pd.d < playerD - 8 || pd.d > playerD + VIEW_AHEAD) continue;
      let mesh = this.padPool[k];
      if (!mesh) {
        mesh = new THREE.Mesh(this.padGeo, this.padMat);
        mesh.rotation.x = -Math.PI / 2;
        this.group.add(mesh);
        this.padPool.push(mesh);
      }
      mesh.visible = true;
      mesh.position.set(LANES[pd.lane + 1], 0.035, -pd.d);
      k++;
    }
    for (let i = k; i < this.padPool.length; i++) this.padPool[i].visible = false;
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
    this.starMesh.count = 0;
  }
}
