// Thế giới đường đua cầu vồng: bầu trời, đồi cỏ, cây kẹo, nấm, mây, cổng cầu vồng
import * as THREE from 'three';
import { lambert, toon, bendMaterial, textTexture } from './materials.js';
import { rng } from '../shared/util.js';

export const LANE_W = 2.4;
export const LANES = [-LANE_W, 0, LANE_W];
const SPAN = 260; // độ dài một vòng cảnh vật (lặp lại)
const TRACK_TILE = 8;
const GROUND_TILE = 12;
export const RAINBOW = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];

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

export class World {
  constructor(renderer, { quality = 'high' } = {}) {
    this.renderer = renderer;
    this.quality = quality;
    const scene = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 700);
    this.horizon = new THREE.Color(0xffe3f0);
    scene.fog = new THREE.Fog(this.horizon, 70, 250);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8fdc6f, 2.3));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(-20, 40, 25);
    scene.add(sun);
    this.R = rng(20261214);
    this._sky();
    this._ground();
    this._track();
    this._scenery();
    this._arches();
    this._clouds();
    this.focusZ = 0;
    this.update(0, 0);
  }

  _sky() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x4fb0ff) }, mid: { value: new THREE.Color(0x9fd8ff) }, bottom: { value: this.horizon.clone() },
      },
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
    // mặt trời tròn mỉm cười
    const sunTex = canvasTex(256, 256, (c) => {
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
    }, false);
    this.sun = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, fog: false, depthWrite: false }));
    this.sun.renderOrder = -9;
    this.scene.add(this.sun);
  }

  _ground() {
    const tex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#86d95f'; c.fillRect(0, 0, w, h);
      const R = rng(5);
      const dot = (x, y, r, col) => { c.fillStyle = col; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill(); } };
      for (let i = 0; i < 260; i++) dot(R() * w, R() * h, 2 + R() * 4, R() < 0.5 ? '#79cf55' : '#97e26f');
      const fl = ['#ffffff', '#ffd1e3', '#fff1a6', '#e2d0ff'];
      for (let i = 0; i < 26; i++) dot(R() * w, R() * h, 2.6, fl[i % fl.length]);
    });
    tex.repeat.set(600 / GROUND_TILE, 600 / GROUND_TILE);
    const mat = bendMaterial(new THREE.MeshLambertMaterial({ map: tex }));
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 1, 150), mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.02;
    this.scene.add(this.ground);
  }

  _track() {
    // 3 làn màu kẹo: hồng - vàng - bạc hà, vạch trắng đứt quãng
    const tex = canvasTex(512, 512, (c, w, h) => {
      const lanes = ['#ffb0c8', '#ffe08a', '#a6e8cf'];
      const lw = w / 3;
      lanes.forEach((col, i) => {
        c.fillStyle = col; c.fillRect(i * lw, 0, lw, h);
        c.fillStyle = 'rgba(255,255,255,0.22)';
        for (let y = 0; y < h; y += 64) c.fillRect(i * lw + lw * 0.18, y + 8, lw * 0.64, 22);
      });
      c.fillStyle = '#ffffff';
      for (const x of [lw, lw * 2]) c.fillRect(x - 5, 0, 10, h / 2);
      c.fillRect(0, 0, 9, h); c.fillRect(w - 9, 0, 9, h);
    });
    tex.repeat.set(1, 420 / TRACK_TILE);
    const mat = bendMaterial(new THREE.MeshLambertMaterial({ map: tex }));
    this.track = new THREE.Mesh(new THREE.PlaneGeometry(LANE_W * 3, 420, 1, 140), mat);
    this.track.rotation.x = -Math.PI / 2;
    this.track.position.y = 0.01;
    this.scene.add(this.track);
    // lề đường sọc kẹo đỏ - trắng (mỗi đoạn 1 đơn vị)
    const N = 420;
    const curb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.22, 1.0), lambert(0xffffff), N * 2);
    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      for (const s of [0, 1]) {
        const k = i * 2 + s;
        curb.setMatrixAt(k, m4.makeTranslation((s ? 1 : -1) * (LANE_W * 1.5 + 0.2), 0.11, N / 2 - i - 0.5));
        curb.setColorAt(k, col.setHex(i % 2 ? 0xffffff : 0xff5c8a));
      }
    }
    curb.frustumCulled = false;
    this.scene.add(curb);
    this.curbs = [curb];
  }

  _scenery() {
    const R = this.R;
    this.pools = [];
    const side = () => (R() < 0.5 ? -1 : 1);
    const layout = (n, xmin, xmax, smin, smax, colors) => Array.from({ length: n }, () => ({
      x: side() * (xmin + R() * (xmax - xmin)), z: -R() * SPAN, s: smin + R() * (smax - smin), r: R() * Math.PI * 2,
      c: colors ? colors[Math.floor(R() * colors.length)] : 0xffffff,
    }));
    const pool = (geo, mat, items, part) => {
      const mesh = new THREE.InstancedMesh(geo, mat, items.length);
      mesh.frustumCulled = false;
      const col = new THREE.Color();
      items.forEach((it, i) => { const p = part(it); if (p.c != null) mesh.setColorAt(i, col.setHex(p.c)); });
      this.scene.add(mesh);
      this.pools.push({ mesh, items, part, ns: new Int32Array(items.length).fill(-999999) });
    };
    const white = 0xffffff;
    const low = this.quality === 'low';
    // cây kẹo mút: thân + tán tròn nhiều màu
    const trees = layout(low ? 40 : 70, 7, 30, 0.8, 1.5, [0x66d17a, 0x3fbf8f, 0xff9ac1, 0xffc94d, 0x8be07a, 0xb9a2ff]);
    const trunkG = new THREE.CylinderGeometry(0.16, 0.24, 1.8, 7);
    const topG = new THREE.IcosahedronGeometry(1, 1);
    pool(trunkG, lambert(white), trees, (it) => ({ y: 0.9 * it.s, s: [it.s, it.s, it.s], c: 0xc68b59 }));
    pool(topG, toon(white), trees, (it) => ({ y: 2.5 * it.s, s: [1.15 * it.s, 1.05 * it.s, 1.15 * it.s], c: it.c }));
    pool(topG, toon(white), trees, (it) => ({ y: 3.3 * it.s, dx: 0.25 * it.s, s: [0.7 * it.s, 0.65 * it.s, 0.7 * it.s], c: it.c }));
    // bụi cây tròn
    const bushes = layout(low ? 30 : 55, 4.8, 12, 0.45, 0.95, [0x5cc96a, 0x7ad86a, 0x49b96b]);
    pool(topG, toon(white), bushes, (it) => ({ y: 0.35 * it.s, s: [it.s, 0.75 * it.s, it.s], c: it.c }));
    // hoa nhỏ ven đường
    const flowers = layout(low ? 70 : 150, 4.3, 14, 0.8, 1.3, [0xff7eb6, 0xffd84d, 0xffffff, 0xb28dff, 0xff9f43]);
    pool(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 4), lambert(0x4caf50), flowers, (it) => ({ y: 0.2 * it.s, s: [it.s, it.s, it.s] }));
    pool(new THREE.IcosahedronGeometry(0.13, 0), toon(white), flowers, (it) => ({ y: 0.42 * it.s, s: [it.s, it.s, it.s], c: it.c }));
    // nấm đỏ chấm trắng
    const mush = layout(low ? 12 : 24, 4.6, 11, 0.6, 1.2);
    pool(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 8), lambert(0xfff3df), mush, (it) => ({ y: 0.2 * it.s, s: [it.s, it.s, it.s] }));
    pool(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(white), mush, (it) => ({ y: 0.36 * it.s, s: [it.s, it.s, it.s], c: it.c === 0xffffff ? 0xff5c5c : 0xff5c5c }));
    pool(new THREE.SphereGeometry(0.07, 8, 6), lambert(0xffffff), mush, (it) => ({ y: 0.6 * it.s, dx: 0.12 * it.s, s: [it.s, it.s, it.s] }));
    // kẹo mút cắm ven đường
    const pops = layout(low ? 8 : 16, 4.5, 6.5, 0.8, 1.2, [0xff5c8a, 0xffd23f, 0x3d8bfd, 0x9b5de5, 0x35c46a]);
    pool(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), lambert(0xffffff), pops, (it) => ({ y: 0.8 * it.s, s: [it.s, it.s, it.s] }));
    pool(new THREE.SphereGeometry(0.42, 14, 10), toon(white), pops, (it) => ({ y: 1.8 * it.s, s: [it.s, it.s, 0.45 * it.s], c: it.c }));
    // đồi xa
    const hills = layout(26, 30, 90, 10, 24, [0x8be07a, 0x74d16c, 0x9ee68a]);
    pool(new THREE.SphereGeometry(1, 20, 10), lambert(white), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.65, it.s], c: it.c }));
  }

  _arches() {
    // cổng cầu vồng trang trí bắc qua đường (lặp lại)
    this.arches = [];
    for (let k = 0; k < 2; k++) {
      const g = this.makeRainbowArch(6.2);
      g.userData.base = -60 - k * (SPAN / 2);
      this.scene.add(g);
      this.arches.push(g);
    }
  }

  makeRainbowArch(radius) {
    const g = new THREE.Group();
    RAINBOW.forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(radius - i * 0.32, 0.17, 8, 40, Math.PI), toon(c));
      g.add(m);
    });
    // mây ở chân cầu vồng
    const puff = new THREE.IcosahedronGeometry(1, 1);
    for (const s of [-1, 1]) {
      for (const [dx, dy, r] of [[0, 0.3, 1.0], [0.8, 0.1, 0.75], [-0.8, 0.1, 0.75], [0.3, 0.9, 0.7]]) {
        const m = new THREE.Mesh(puff, toon(0xffffff));
        m.position.set(s * (radius - 0.8) + dx, dy, 0);
        m.scale.setScalar(r);
        g.add(m);
      }
    }
    return g;
  }

  _clouds() {
    // mây bồng bềnh trên trời (không bị uốn cong, không bị sương)
    this.clouds = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, fog: false });
    const puff = new THREE.IcosahedronGeometry(1, 1);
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
      this.clouds.add(c);
    }
    this.scene.add(this.clouds);
  }

  // Băng rôn chữ (XUẤT PHÁT / VỀ ĐÍCH)
  makeBanner(text, width, color) {
    const { tex } = textTexture(text, { font: '800 120px "Baloo 2", sans-serif', bg: color, color: '#ffffff', stroke: 'rgba(58,35,80,0.35)', strokeW: 12, w: 1024, h: 200, radius: 60 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 200 / 1024), bendMaterial(new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })));
    return m;
  }

  update(dt, focusZ, time = 0) {
    this.focusZ = focusZ;
    // nền & đường bám theo camera, bước nhảy đúng bằng 1 ô hoạ tiết nên không thấy giật
    this.ground.position.z = Math.round((focusZ - 200) / GROUND_TILE) * GROUND_TILE;
    const tz = Math.round((focusZ - 160) / TRACK_TILE) * TRACK_TILE;
    this.track.position.z = tz;
    for (const c of this.curbs) c.position.z = tz;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (const pl of this.pools) {
      let dirty = false;
      for (let i = 0; i < pl.items.length; i++) {
        const it = pl.items[i];
        const n = Math.ceil((it.z - focusZ - 30) / SPAN);
        if (n === pl.ns[i]) continue;
        pl.ns[i] = n;
        const part = pl.part(it);
        p.set(it.x + (part.dx || 0), part.y, it.z - n * SPAN);
        q.setFromAxisAngle(up, it.r);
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
    const cam = this.camera.position;
    this.sky.position.copy(cam);
    this.sun.position.set(cam.x - 120, cam.y + 95, cam.z - 380);
    this.sun.lookAt(cam);
    this.clouds.position.set(cam.x * 0.9, 0, cam.z * 0.92);
    for (const c of this.clouds.children) { c.position.x += c.userData.speed * dt; if (c.position.x > 320) c.position.x = -320; }
  }
}
