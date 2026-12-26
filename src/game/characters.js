// Nhân vật dễ thương tự thiết kế (dựng từ khối 3D bo tròn, chất liệu mềm như đồ chơi nhựa dẻo)
// + nhân vật từ ảnh tải lên (dạng sticker).
// Bản 1.4: tỉ lệ đầu to, mắt bóng có tròng màu, miệng cười mở, lông mày, phụ kiện riêng;
// biểu cảm (cười, cười tươi, ngạc nhiên, nháy mắt, mắt cười) và động tác vẫy tay, nhảy múa.
// Các phần không chuyển động tương đối được gộp thành một khối (tô màu theo đỉnh) để TV vẽ nhanh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, glass, basic, bendMaterial, starGeometry, blobTexture, textTexture, shadowize, hi } from './materials.js';
import { clamp, damp } from '../shared/util.js';

export const CHARACTERS = [
  { id: 'meo', name: 'Mèo Cam', kind: 'cat', color: 0xff9f43, belly: 0xfff0dc, accent: 0xff7aa2, shoe: 0x3d8bfd, iris: 0x34b866, css: '#ff9f43', desc: 'Nhanh nhẹn, thích nhảy thật cao' },
  { id: 'tho', name: 'Thỏ Hồng', kind: 'bunny', color: 0xff9ec4, belly: 0xfff3f8, accent: 0xff4f86, shoe: 0x35c46a, iris: 0x8f5cff, css: '#ff8fbd', desc: 'Tai dài, chân chạy thoăn thoắt' },
  { id: 'gau', name: 'Gấu Nâu', kind: 'bear', color: 0xc08552, belly: 0xf6dcb4, accent: 0x3d8bfd, shoe: 0xffc93d, iris: 0xe0892a, css: '#c08552', desc: 'Khoẻ mạnh, không ngại vật cản' },
  { id: 'khung', name: 'Khủng Long Xanh', kind: 'dino', color: 0x5fd068, belly: 0xe2f7a8, accent: 0xff8c42, shoe: 0x9b5de5, iris: 0xff8c42, css: '#4fc463', desc: 'Đuôi dài, dũng cảm vô cùng' },
];

// kích thước đầu (bán trục elip) — mặt, mắt, miệng được "dán" theo bề mặt này
const HA = 0.46, HB = 0.42, HC = 0.42;
const HEAD_Y = 1.12;
const DARK = 0x2a1636;

// ---------- hình khối cơ bản (theo mức đồ hoạ) ----------
const GEO = {};
function geos() {
  const t = hi() ? 'h' : 'l';
  if (GEO[t]) return GEO[t];
  const q = t === 'h';
  GEO[t] = {
    sph: new THREE.SphereGeometry(1, q ? 32 : 18, q ? 22 : 12),
    sm: new THREE.SphereGeometry(1, q ? 16 : 10, q ? 12 : 8),
    arm: new THREE.CapsuleGeometry(0.085, 0.22, q ? 5 : 3, q ? 14 : 8),
    leg: new THREE.CapsuleGeometry(0.1, 0.16, q ? 5 : 3, q ? 14 : 8),
    ear: new THREE.CapsuleGeometry(0.085, 0.36, q ? 5 : 3, q ? 14 : 8),
    tail: new THREE.CapsuleGeometry(0.065, 0.2, q ? 4 : 3, q ? 12 : 8),
    thin: new THREE.CapsuleGeometry(0.008, 0.11, 2, 5),
    brow: new THREE.CapsuleGeometry(0.018, 0.075, 2, q ? 8 : 6),
    cone: new THREE.ConeGeometry(1, 1, q ? 20 : 12, 2),
    arc: new THREE.TorusGeometry(0.07, 0.018, 6, q ? 16 : 10, Math.PI),
    smile: new THREE.TorusGeometry(0.062, 0.019, 6, q ? 18 : 10, Math.PI),
    half: new THREE.CircleGeometry(1, q ? 24 : 14, Math.PI, Math.PI),
    disc: new THREE.CircleGeometry(1, q ? 24 : 14),
    ring: new THREE.TorusGeometry(1, 0.16, q ? 10 : 6, q ? 28 : 16),
    tooth: new THREE.BoxGeometry(0.042, 0.052, 0.02),
  };
  return GEO[t];
}
// quả bông trên mũ len: khối cầu hơi sần
function lumpyBall() {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.1 * Math.sin(p.getX(i) * 9 + p.getY(i) * 7) * Math.cos(p.getZ(i) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.computeVertexNormals();
  return g;
}
const SHADOW = new THREE.PlaneGeometry(1.3, 1.3);
let shadowMat = null;

// Một phần thân: bản sao hình khối, tô màu theo đỉnh (sáng dần lên trên), đặt vị trí / xoay / co giãn
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const _h = new THREE.Vector3(); // (chỗ đầu nhân vật đang ở — để chùm sao "choáng" đi theo đầu khi nhân vật ngã ngồi)
export function P(geo, hex, pos, scale, rot, lo = 0.8, top = 1.03) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, h = Math.max(1e-6, g.boundingBox.max.y - y0);
  _c.setHex(hex);
  const pa = g.attributes.position, n = pa.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = (pa.getY(i) - y0) / h, v = lo + (top - lo) * t;
    col[i * 3] = _c.r * v * (0.95 + 0.05 * t); col[i * 3 + 1] = _c.g * v * (0.97 + 0.03 * t); col[i * 3 + 2] = _c.b * v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  _p.set(...(pos || [0, 0, 0]));
  _q.setFromEuler(_e.set(...(rot || [0, 0, 0])));
  if (Array.isArray(scale)) _s.set(...scale); else _s.setScalar(scale == null ? 1 : scale);
  g.applyMatrix4(_m.compose(_p, _q, _s));
  return g;
}
export const bake = (parts) => { const g = mergeGeometries(parts, false); for (const p of parts) p.dispose(); return g; };

// "Dán" một hình phẳng (đang nằm ở z = 0) lên bề mặt elip tâm c, bán trục r; giữ độ lệch z ban đầu làm lớp
function conform(g, c, r, eps) {
  const pa = g.attributes.position, na = g.attributes.normal, nv = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i) - c[0], y = pa.getY(i) - c[1];
    const k = Math.max(0.03, 1 - (x / r[0]) ** 2 - (y / r[1]) ** 2);
    const z = r[2] * Math.sqrt(k);
    pa.setZ(i, c[2] + z + eps + pa.getZ(i));
    nv.set(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2])).normalize();
    na.setXYZ(i, nv.x, nv.y, nv.z);
  }
  return g;
}
const surfZ = (c, r, x, y) => c[2] + r[2] * Math.sqrt(Math.max(0.03, 1 - ((x - c[0]) / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2));

// Viền trắng kiểu sticker quanh ảnh nhân vật
function stickerCanvas(img) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const pad = Math.round(Math.max(iw, ih) * 0.045) + 3;
  const W = iw + pad * 2, H = ih + pad * 2;
  const sil = document.createElement('canvas');
  sil.width = W; sil.height = H;
  const s = sil.getContext('2d');
  s.drawImage(img, pad, pad);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#ffffff';
  s.fillRect(0, 0, W, H);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const r = pad * 0.75;
  for (let a = 0; a < 20; a++) c.drawImage(sil, Math.cos((a / 20) * Math.PI * 2) * r, Math.sin((a / 20) * Math.PI * 2) * r);
  c.drawImage(img, pad, pad);
  return cv;
}

const ARM_MOVES = ['up', 'armL', 'armR', 'tee', 'clap', 'bow', 'kickL', 'kickR']; // động tác có điều khiển tay (khi đó không bắt chước tay thật của bé)

const BOARD_Y = 0.13; // mặt ván trượt cao hơn mặt đường chừng này

export class Character {
  constructor(def) {
    this.def = def;
    this.root = new THREE.Group();
    this.pivot = new THREE.Group();
    this.root.add(this.pivot);
    this.own = [];
    this.phase = Math.random() * 6;
    this.time = Math.random() * 5;
    this.blinkT = 1 + Math.random() * 3;
    this.winkT = 2 + Math.random() * 4;
    this.spin = 0;
    this.baseYaw = 0;
    this.wasStumble = false;
    this.override = null; // biểu cảm tạm thời { mouth, eyes, brows, until }
    this.mouthK = 'grin';
    if (!shadowMat) shadowMat = basic(0xffffff, { map: blobTexture(), transparent: true, depthWrite: false });
    const sh = new THREE.Mesh(SHADOW, shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    sh.renderOrder = 1;
    sh.userData.noShadow = true;
    this.root.add(sh);
    this.shadow = sh;
    if (def.img) this._buildImage(def); else this._buildMesh(def);
    this.headY = def.img ? this.spriteH + 0.15 : 1.68;
    this._buildDizzy();
    shadowize(this.root);
  }

  _mesh(parent, geo, mat, pos) {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    parent.add(m);
    this.own.push(geo);
    return m;
  }

  _buildMesh(def) {
    const G = geos();
    const fur = soft(0xffffff, { vc: true, rough: 0.66, rimK: 1.5 });
    const shiny = gloss(0xffffff, { vc: true, rough: 0.2 });
    const K = def.kind;
    const body = new THREE.Group();
    this.pivot.add(body);
    this.body = body;

    // ---------------- thân ----------------
    const bodyFur = [
      P(G.sph, def.color, [0, 0.58, 0], [0.34, 0.37, 0.31], null, 0.74, 1.04),
      P(G.sph, def.belly, [0, 0.55, 0.12], [0.25, 0.28, 0.22], null, 0.86, 1.04),
    ];
    const bodyGloss = [];
    if (K === 'cat') { // vòng cổ đỏ có chuông vàng
      bodyGloss.push(P(G.ring, 0xff4d6a, [0, 0.9, 0], [0.205, 0.205, 0.2], [Math.PI / 2, 0, 0], 0.85, 1.05));
      bodyGloss.push(P(G.sm, 0xffc93d, [0, 0.85, 0.215], 0.055, null, 0.75, 1.1));
    } else if (K === 'bear') { // khăn quàng xanh
      bodyFur.push(P(G.ring, def.accent, [0, 0.9, 0], [0.205, 0.205, 0.24], [Math.PI / 2, 0, 0], 0.85, 1.05));
      bodyFur.push(P(G.cone, def.accent, [0, 0.79, 0.2], [0.15, 0.2, 0.06], [Math.PI, 0, 0], 0.85, 1.05));
      bodyFur.push(P(G.sph, def.color, [0, 0.42, -0.31], 0.09));
    } else if (K === 'bunny') {
      bodyFur.push(P(G.sph, 0xffffff, [0, 0.42, -0.31], 0.13, null, 0.85, 1.03));
    } else if (K === 'dino') { // gai lưng
      for (const [y, z, r] of [[0.88, -0.27, 0.09], [0.66, -0.35, 0.085], [0.44, -0.35, 0.075]]) {
        bodyFur.push(P(G.cone, def.accent, [0, y, z], [r, r * 1.8, r * 0.6], [Math.atan2(z, y - 0.6), 0, 0], 0.85, 1.08));
      }
    }
    this._mesh(body, bake(bodyFur), fur);
    if (bodyGloss.length) this._mesh(body, bake(bodyGloss), shiny);

    // ---------------- đầu ----------------
    const head = new THREE.Group();
    head.position.set(0, HEAD_Y, 0);
    body.add(head);
    this.head = head;
    const hc = [0, 0, 0], hr = [HA, HB, HC];
    const headFur = [P(G.sph, def.color, [0, 0, 0], [HA, HB, HC], null, 0.74, 1.05)];
    const headGloss = [];
    let mouthC = [0, -0.155], mouthS = [0.085, 0.072], mc = hc, mr = hr; // tâm & cỡ miệng, bề mặt để dán miệng
    if (K === 'cat') {
      for (const s of [-1, 1]) {
        headFur.push(P(G.cone, def.color, [0.26 * s, 0.38, -0.02], [0.16, 0.31, 0.11], [0, 0, -0.36 * s], 0.85, 1.05));
        headFur.push(P(G.cone, 0xffb3c7, [0.252 * s, 0.355, 0.04], [0.085, 0.19, 0.03], [0, 0, -0.36 * s], 0.9, 1.05));
        headFur.push(P(G.sm, def.belly, [0.055 * s, -0.085, surfZ(hc, hr, 0.055, -0.085) - 0.025], [0.08, 0.062, 0.055], null, 0.9, 1.04));
        for (const [dy, a] of [[-0.07, 0.12], [-0.1, -0.1]]) headFur.push(P(G.thin, 0x8a5a3a, [0.2 * s, dy, surfZ(hc, hr, 0.2, dy) - 0.005], 1, [0, -0.3 * s, Math.PI / 2 + a * s], 1, 1));
      }
      headGloss.push(P(G.sm, 0xff6f9a, [0, -0.045, surfZ(hc, hr, 0, -0.045) + 0.012], [0.038, 0.028, 0.026], null, 0.85, 1.1));
      mouthC = [0, -0.165];
    } else if (K === 'bunny') {
      for (const s of [-1, 1]) headFur.push(P(G.sm, 0xffffff, [0.052 * s, -0.085, surfZ(hc, hr, 0.052, -0.085) - 0.022], [0.072, 0.058, 0.05], null, 0.9, 1.04));
      headGloss.push(P(G.sm, 0xff5c8a, [0, -0.045, surfZ(hc, hr, 0, -0.045) + 0.014], [0.042, 0.032, 0.028], null, 0.85, 1.1));
      for (const s of [-1, 1]) headGloss.push(P(G.tooth, 0xffffff, [0.023 * s, -0.172, surfZ(hc, hr, 0.023, -0.172) + 0.01], 1, [-0.3, 0, 0], 0.95, 1));
      mouthC = [0, -0.168];
    } else if (K === 'bear') {
      for (const s of [-1, 1]) {
        headFur.push(P(G.sph, def.color, [0.28 * s, 0.29, -0.03], [0.14, 0.14, 0.085]));
        headFur.push(P(G.sph, def.belly, [0.28 * s, 0.29, 0.035], [0.08, 0.08, 0.05], null, 0.9, 1.05));
      }
      mc = [0, -0.11, 0.3]; mr = [0.18, 0.13, 0.12];
      headFur.push(P(G.sph, def.belly, mc, mr, null, 0.86, 1.05));
      headGloss.push(P(G.sm, 0x3a2350, [0, -0.055, surfZ(mc, mr, 0, -0.055) + 0.01], [0.066, 0.048, 0.04], null, 0.85, 1.25));
      mouthC = [0, -0.17]; mouthS = [0.08, 0.066];
    } else if (K === 'dino') {
      const spikes = [[0.4, -0.05, 0.1], [0.3, -0.26, 0.09], [0.12, -0.37, 0.075]];
      for (const [y, z, r] of spikes) headFur.push(P(G.cone, def.accent, [0, y, z], [r, r * 1.8, r * 0.6], [Math.atan2(z, y), 0, 0], 0.85, 1.08));
      for (const s of [-1, 1]) headGloss.push(P(G.sm, 0x2b1d3a, [0.065 * s, -0.05, surfZ(hc, hr, 0.065, -0.05)], [0.022, 0.017, 0.012], null, 1, 1));
      mouthC = [0, -0.13]; mouthS = [0.1, 0.075];
    }
    this._mesh(head, bake(headFur), fur);
    if (headGloss.length) this._mesh(head, bake(headGloss), shiny);
    // má hồng (mờ, dán lên mặt)
    const blush = bake([-1, 1].map((s) => conform(P(G.disc, 0xffffff, [0.27 * s, -0.115, 0], [0.075, 0.048, 1], null, 1, 1), hc, hr, 0.004)));
    const bm = this._mesh(head, blush, soft(0xff7fa8, { transparent: true, opacity: 0.55, depthWrite: false, rough: 0.9, rimK: 0 }));
    bm.renderOrder = 1;
    bm.userData.noShadow = true;

    // mắt: lòng trắng bóng, tròng màu, con ngươi, hai đốm sáng
    this.eyes = []; this.closed = [];
    const ex = 0.165, ey = -0.005;
    for (const s of [-1, 1]) {
      const ez = surfZ(hc, hr, ex, ey) - 0.022;
      const eye = this._mesh(head, bake([
        P(G.sm, 0xffffff, [0, 0, 0], [0.112, 0.13, 0.06], null, 0.9, 1.02),
        P(G.sm, def.iris, [0, -0.01, 0.03], [0.088, 0.1, 0.04], null, 0.62, 1.2),
        P(G.sm, 0x1d1030, [0, -0.014, 0.05], [0.052, 0.062, 0.03], null, 1, 1),
      ]), shiny, [s * ex, ey, ez]);
      eye.rotation.y = s * 0.3;
      const hl = this._mesh(eye, bake([
        P(G.sm, 0xffffff, [-0.03, 0.044, 0.074], [0.03, 0.034, 0.016], null, 1, 1),
        P(G.sm, 0xffffff, [0.032, -0.042, 0.076], [0.015, 0.015, 0.01], null, 1, 1),
      ]), basic(0xffffff, { vertexColors: true }));
      hl.userData.noShadow = true;
      this.eyes.push(eye);
      // mắt nhắm kiểu cười (^ ^) / nháy mắt
      const arc = this._mesh(head, P(G.arc, DARK, [0, 0, 0], [1, 0.85, 1], null, 1, 1), shiny, [s * ex, ey - 0.01, ez + 0.05]);
      arc.rotation.y = s * 0.3;
      arc.visible = false;
      this.closed.push(arc);
    }
    // lông mày
    const browCol = new THREE.Color(def.color).multiplyScalar(0.42).getHex(); // màu lông sẫm, mềm hơn màu đen
    const brows = bake([-1, 1].map((s) => P(G.brow, browCol, [s * 0.165, 0, surfZ(hc, hr, 0.165, 0.158) - 0.004], [0.8, 0.9, 0.8], [0, s * 0.3, Math.PI / 2 + s * 0.06], 1, 1)));
    this.brows = this._mesh(head, brows, shiny, [0, 0.158, 0]);

    // miệng: cười mở (lưỡi hồng), cười tươi, chữ O, cười khép
    const mz = surfZ(mc, mr, mouthC[0], mouthC[1]);
    const mk = (parts) => {
      const g = bake(parts.map((p) => conform(p, mc, mr, 0.004)));
      g.translate(-mouthC[0], -mouthC[1], -mz);
      return g;
    };
    const openGeo = (k) => mk([
      P(G.half, 0x5a1530, [mouthC[0], mouthC[1], 0], [mouthS[0] * k, mouthS[1] * k, 1], null, 1, 1),
      P(G.half, 0xff7a9a, [mouthC[0], mouthC[1] - mouthS[1] * k * 0.55, 0.002], [mouthS[0] * k * 0.55, mouthS[1] * k * 0.38, 1], null, 1, 1),
    ]);
    this.mouths = {
      open: this._mesh(head, openGeo(1), shiny, [mouthC[0], mouthC[1], mz]),
      wide: this._mesh(head, openGeo(1.32), shiny, [mouthC[0], mouthC[1], mz]),
      o: this._mesh(head, mk([
        P(G.disc, 0x5a1530, [mouthC[0], mouthC[1] - 0.01, 0], [0.042, 0.05, 1], null, 1, 1),
        P(G.half, 0xff7a9a, [mouthC[0], mouthC[1] - 0.03, 0.002], [0.026, 0.02, 1], null, 1, 1),
      ]), shiny, [mouthC[0], mouthC[1], mz]),
      grin: this._mesh(head, P(G.smile, 0x6a2c47, [0, 0.03, 0], 1, [0, 0, Math.PI], 1, 1), shiny, [mouthC[0], mouthC[1], mz + 0.006]),
    };
    for (const k in this.mouths) this.mouths[k].visible = k === 'grin';

    // tai thỏ (chuyển động riêng), có nơ ở tai phải
    if (K === 'bunny') {
      this.ears = [];
      for (const s of [-1, 1]) {
        const ear = new THREE.Group();
        ear.position.set(0.14 * s, 0.3, -0.02);
        ear.rotation.z = -0.14 * s;
        head.add(ear);
        this.ears.push(ear);
        const parts = [P(G.ear, def.color, [0, 0.27, 0], [1, 1, 0.7]), P(G.ear, 0xffd1e1, [0, 0.27, 0.045], [0.55, 0.82, 0.35], null, 0.9, 1.05)];
        if (s > 0) {
          parts.push(P(G.sm, def.accent, [-0.055, 0.12, 0.07], [0.07, 0.05, 0.035], [0, 0, 0.35]));
          parts.push(P(G.sm, def.accent, [0.055, 0.12, 0.07], [0.07, 0.05, 0.035], [0, 0, -0.35]));
          parts.push(P(G.sm, def.accent, [0, 0.12, 0.085], 0.032));
        }
        this._mesh(ear, bake(parts), fur);
      }
    }
    // đuôi
    if (K === 'cat') {
      const tail = new THREE.Group();
      tail.position.set(0, 0.42, -0.28);
      body.add(tail);
      this.tail = tail;
      this._mesh(tail, bake([
        P(G.tail, def.color, [0, 0.08, -0.1], 1, [-0.9, 0, 0]),
        P(G.tail, def.color, [0, 0.3, -0.2], 1, [-0.2, 0, 0]),
        P(G.sph, 0xffffff, [0, 0.46, -0.21], 0.075),
      ]), fur);
    } else if (K === 'dino') {
      const tail = new THREE.Group();
      tail.position.set(0, 0.42, -0.25);
      body.add(tail);
      this.tail = tail;
      this._mesh(tail, P(G.cone, def.color, [0, -0.08, -0.3], [0.17, 0.62, 0.17], [-1.85, 0, 0], 0.8, 1.04), fur);
    }

    // mũ kính tròn (đội khi xuống Đại Dương hoặc lên Vũ Trụ)
    const helm = new THREE.Group();
    const tall = K === 'bunny';
    const dome = new THREE.Mesh(G.sph, glass(0xdff6ff, 0.1, 0.8));
    dome.scale.set(0.64, tall ? 0.95 : 0.62, 0.62);
    dome.position.y = tall ? 0.27 : 0.03;
    dome.renderOrder = 2;
    helm.add(dome);
    const shine = new THREE.Mesh(G.sm, basic(0xffffff, { transparent: true, opacity: 0.7, depthWrite: false }));
    shine.scale.set(0.09, 0.17, 0.04);
    shine.position.set(0.33, 0.3, 0.46);
    shine.rotation.z = -0.5;
    shine.renderOrder = 3;
    helm.add(shine);
    const rim = new THREE.Mesh(G.ring, gloss(0xffffff, { rough: 0.2, metal: 0.3 }));
    rim.scale.set(0.37, 0.37, 0.3);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.38;
    helm.add(rim);
    helm.visible = false;
    head.add(helm);
    this.helmet = helm;

    // tay (kèm bàn tay tròn) & chân (kèm giày bóng đế trắng)
    this.arms = [];
    this.legs = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(0.3 * s, 0.82, 0);
      body.add(sh);
      this.arms.push(sh);
      this._mesh(sh, bake([P(G.arm, def.color, [0.03 * s, -0.15, 0], 1, [0, 0, 0.18 * s]), P(G.sph, def.belly, [0.06 * s, -0.3, 0], 0.088, null, 0.85, 1.04)]), fur);
      const hip = new THREE.Group();
      hip.position.set(0.15 * s, 0.34, 0);
      body.add(hip);
      this.legs.push(hip);
      this._mesh(hip, P(G.leg, def.color, [0, -0.12, 0]), fur);
      this._mesh(hip, bake([
        P(G.sph, def.shoe, [0, -0.27, 0.06], [0.125, 0.085, 0.175], null, 0.75, 1.08),
        P(G.sph, 0xffffff, [0, -0.315, 0.06], [0.13, 0.032, 0.18], null, 0.9, 1),
        P(G.sm, 0xffffff, [0, -0.25, 0.2], [0.05, 0.03, 0.03], null, 1, 1),
      ]), shiny);
    }
  }

  _buildImage(def) {
    const body = new THREE.Group();
    this.pivot.add(body);
    this.body = body;
    const cv = stickerCanvas(def.img);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const aspect = cv.width / cv.height;
    let h = 1.75, w = h * aspect;
    if (w > 1.9) { w = 1.9; h = w / aspect; }
    const mat = basic(0xffffff, { map: tex, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    plane.position.y = h / 2;
    plane.castShadow = true; // tấm ảnh vẫn đổ bóng đúng hình cắt
    body.add(plane);
    this.sprite = plane;
    this.spriteH = h;
    this.eyes = [];
  }

  _buildDizzy() {
    const g = new THREE.Group();
    g.position.y = this.headY + 0.12;
    g.visible = false;
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(starGeometry(), gloss(0xffd23f, { rough: 0.22, emissive: 0xd98a00, emissiveIntensity: 0.5 }));
      m.scale.setScalar(0.32);
      m.userData.noShadow = true;
      const a = (i / 3) * Math.PI * 2;
      m.position.set(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38);
      g.add(m);
    }
    this.root.add(g);
    this.dizzy = g;
  }

  // Bảng tên nhỏ trên đầu (đối thủ); h: cao bao nhiêu, lift: cách đỉnh đầu bao nhiêu (bảng "Đang nghỉ" của bé to hơn, nằm trên mũi tên)
  setTag(text, color, h = 0.34, lift = 0.42) {
    if (this.tag) { this.root.remove(this.tag); this.tag.material.map.dispose(); this.tag.material.dispose(); this.tag = null; }
    if (!text) return;
    const { tex, aspect } = textTexture(text, { font: '800 56px "Baloo 2", sans-serif', bg: color, color: '#ffffff', pad: 26, radius: 44 });
    const sp = new THREE.Sprite(bendMaterial(new THREE.SpriteMaterial({ map: tex, depthWrite: false, toneMapped: false })));
    sp.scale.set(h * aspect, h, 1);
    this.tagLift = lift;
    sp.position.y = this.headY + lift;
    this.root.add(sp);
    this.tag = sp;
  }

  setGear(themeId) {
    if (this.helmet) this.helmet.visible = themeId === 'ocean' || themeId === 'space';
    const ski = themeId === 'snow', skate = themeId === 'skate';
    if (ski && !this.gear) this._buildSkiGear();
    if (this.gear) for (const o of this.gear.all) o.visible = ski;
    if (!ski && this.gear) this.pivot.rotation.x = 0;
    if (skate && !this.sk8) this._buildSkateGear();
    if (this.sk8) for (const o of this.sk8.all) o.visible = skate;
    this.pivot.position.y = skate ? BOARD_Y : 0; // đứng trên mặt ván
    if (!skate) { this.stance = 0; if (this.head) this.head.rotation.y = 0; }
  }

  // Đồ trượt ván (màn Phố Ván Trượt): ván trượt bốn bánh dưới chân, mũ bảo hiểm, hai miếng bảo vệ gối.
  // Ván gắn vào gốc nhân vật (không xoay theo thân) để luôn chĩa theo hướng đi trong lúc nhân vật đứng ngang trên ván.
  // Nhân vật từ ảnh chỉ có ván (tấm ảnh phẳng không có đầu, chân để gắn mũ, đệm gối).
  _buildSkateGear() {
    const def = this.def, all = [];
    const col = def.accent || 0xff5c5c;
    const rb = new RoundedBoxGeometry(1, 1, 1, 2, 0.4), box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 12);
    cyl.rotateZ(Math.PI / 2);
    // mặt ván dài 1 m dọc trục z, hai đầu vểnh lên; mặt trên nhám sẫm có sọc trắng; hai trục thép, bốn bánh màu kem
    const parts = [
      P(rb, col, [0, 0.105, 0], [0.28, 0.035, 0.8], null, 0.85, 1.05),
      P(rb, col, [0, 0.13, 0.47], [0.28, 0.035, 0.25], [-0.42, 0, 0], 0.9, 1.05),
      P(rb, col, [0, 0.13, -0.47], [0.28, 0.035, 0.25], [0.42, 0, 0], 0.9, 1.05),
      P(box, 0x39304a, [0, 0.1245, 0], [0.245, 0.006, 0.74], null, 1, 1),
      P(box, 0xffffff, [0, 0.1285, 0], [0.05, 0.004, 0.7], null, 1, 1),
    ];
    for (const z of [-0.3, 0.3]) {
      parts.push(P(box, 0xb8c2d2, [0, 0.07, z], [0.21, 0.03, 0.07], null, 1, 1));
      for (const x of [-0.125, 0.125]) parts.push(P(cyl, 0xfff1cf, [x, 0.047, z], [0.045, 0.047, 0.047], null, 0.85, 1.05));
    }
    const shiny = gloss(0xffffff, { vc: true, rough: 0.3 });
    const board = this._mesh(this.root, bake(parts), shiny, [0, 0, 0]);
    board.rotation.order = 'YXZ';
    if (def.img) board.scale.setScalar(1.3);
    all.push(board);
    rb.dispose(); box.dispose(); cyl.dispose();
    if (!def.img) {
      // mũ bảo hiểm: vỏ tròn bóng màu của nhân vật, vành trắng, ba khe thoáng, lưỡi trai nhỏ
      const dome = new THREE.SphereGeometry(1, hi() ? 22 : 14, hi() ? 10 : 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const ring = new THREE.TorusGeometry(1, 0.1, 8, hi() ? 24 : 14);
      ring.rotateX(Math.PI / 2);
      const b2 = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 10, 8);
      const hp = [
        P(dome, col, [0, 0.14, -0.01], [0.487, 0.4, 0.457], null, 0.8, 1.08),
        P(ring, 0xffffff, [0, 0.17, -0.01], [0.462, 0.42, 0.432], null, 0.9, 1.02),
        P(b2, 0xffffff, [0, 0.2, 0.47], [0.36, 0.045, 0.16], [0.3, 0, 0], 0.92, 1.02),
      ];
      for (const x of [-0.17, 0, 0.17]) hp.push(P(b2, 0x39304a, [x, 0.14 + 0.4 * Math.sqrt(1 - (x / 0.487) ** 2) * 0.955, 0.1], [0.05, 0.02, 0.22], [-0.24, 0, -x * 1.05], 1, 1));
      all.push(this._mesh(this.head, bake(hp), shiny));
      // bảo vệ gối: miếng đệm tròn màu của nhân vật, giữa có miếng nhựa trắng
      const pad = bake([P(sph, col, [0, 0, 0], [0.098, 0.078, 0.055], null, 0.85, 1.06), P(sph, 0xffffff, [0, 0, 0.032], [0.052, 0.042, 0.03], null, 1, 1)]);
      for (let i = 0; i < 2; i++) all.push(this._mesh(this.legs[i], i ? pad.clone() : pad, shiny, [0, -0.1, 0.082]));
      dome.dispose(); ring.dispose(); b2.dispose(); sph.dispose();
    }
    this.sk8 = { all, board };
    for (const o of all) shadowize(o);
  }

  // Ván trượt: chĩa theo hướng lượn, nghiêng theo khúc lượn, chúc mũi lên lúc bật nhảy; không trượt (reo mừng, bục nhận giải…)
  // thì ván nằm ngang dưới chân.
  _animBoard(dt, st, mode) {
    const b = this.sk8.board;
    let ry = Math.PI / 2, rx = 0, rz = 0;
    if (mode === 'skate') {
      const lv = st.laneV || 0;
      ry = st.yaw || 0;
      rz = clamp(lv * 0.06, -0.36, 0.36);
      this.airT = st.air ? (this.airT || 0) + dt : 0;
      if (this.sat) { ry += 0.9; } // đang ngồi dưới đất: ván nằm yên, lệch hướng
      else if (st.stumble > 0) { rx = Math.sin(this.time * 14) * 0.3; rz = Math.sin(this.time * 11) * 0.4; }
      else if (st.air) rx = 0.42 * Math.max(0, 1 - this.airT / 0.28) - 0.08; // bật nhảy: mũi ván chúc lên rồi bằng lại
    }
    const away = mode === 'skate' && this.sat ? 1 : 0; // bé ngã ngồi: ván trôi lên trước, hơi lệch sang bên; bé dậy thì ván về dưới chân
    b.position.z = damp(b.position.z, -0.8 * away, 7, dt);
    b.position.x = damp(b.position.x, 0.3 * away, 7, dt);
    b.rotation.y = damp(b.rotation.y, ry, 12, dt);
    b.rotation.x = damp(b.rotation.x, rx, 16, dt);
    b.rotation.z = damp(b.rotation.z, rz, 10, dt);
  }

  // Đồ trượt tuyết (màn Núi Tuyết): đôi ván cong hai đầu dưới chân, hai cây gậy cầm tay, mũ len có quả bông.
  // Nhân vật từ ảnh chỉ có đôi ván (tấm ảnh phẳng không có tay, đầu để gắn gậy, mũ).
  _buildSkiGear() {
    const def = this.def, all = [];
    const col = def.accent || 0xff5c5c;
    // ván: thân dài bo tròn + hai đầu vểnh lên (cong hai đầu nên quay mặt hướng nào cũng đúng)
    const rb = new RoundedBoxGeometry(1, 1, 1, 2, 0.4), box = new THREE.BoxGeometry(1, 1, 1);
    const ski = bake([
      P(rb, col, [0, 0, 0], [0.135, 0.04, 1.2], null, 0.85, 1.05),
      P(rb, col, [0, 0.045, 0.66], [0.135, 0.04, 0.26], [-0.5, 0, 0], 0.9, 1.05),
      P(rb, col, [0, 0.03, -0.64], [0.135, 0.04, 0.2], [0.4, 0, 0], 0.9, 1.05),
      P(box, 0xffffff, [0, 0.022, 0.05], [0.1, 0.012, 0.5], null, 1, 1),
      P(rb, 0x3a2350, [0, 0.04, 0.05], [0.15, 0.06, 0.26], null, 0.9, 1),
    ]);
    rb.dispose(); box.dispose();
    const skiMat = gloss(0xffffff, { vc: true, rough: 0.3 });
    const wide = def.img ? 0.24 : 0.16;
    for (const s of [-1, 1]) all.push(this._mesh(this.pivot, s < 0 ? ski : ski.clone(), skiMat, [wide * s, 0.035, 0.1]));
    const gear = { all, poles: [], skis: all.slice(0, 2) };
    if (!def.img) {
      // gậy: đầu trên nằm ở bàn tay, có vòng chặn gần mũi gậy
      const cyl = new THREE.CylinderGeometry(1, 1, 1, 8), disc = new THREE.CylinderGeometry(1, 1, 1, 12);
      const pole = bake([
        P(cyl, 0xdfe6f0, [0, -0.5, 0], [0.016, 1.04, 0.016], null, 1, 1),
        P(cyl, 0x3a2350, [0, 0.02, 0], [0.024, 0.16, 0.024], null, 1, 1),
        P(disc, col, [0, -0.93, 0], [0.065, 0.015, 0.065], null, 1, 1),
      ]);
      cyl.dispose(); disc.dispose();
      for (const s of [-1, 1]) {
        const m = this._mesh(this.arms[s < 0 ? 0 : 1], s < 0 ? pole : pole.clone(), skiMat, [0.06 * s, -0.3, 0]);
        gear.poles.push(m);
        all.push(m);
      }
      // mũ len: chỏm tròn màu của nhân vật, vành trắng gấp mép, quả bông trắng trên đỉnh
      const dome = new THREE.SphereGeometry(1, hi() ? 22 : 14, hi() ? 10 : 6, 0, Math.PI * 2, 0, Math.PI / 2);
      const ring = new THREE.TorusGeometry(1, 0.16, 8, hi() ? 24 : 14);
      ring.rotateX(Math.PI / 2);
      const pom = lumpyBall();
      const hat = bake([
        P(dome, col, [0, 0.16, -0.01], [0.475, 0.36, 0.445], null, 0.8, 1.06),
        P(ring, 0xffffff, [0, 0.19, -0.01], [0.445, 0.5, 0.415], null, 0.9, 1.02),
        P(pom, 0xffffff, [0, 0.55, -0.02], 0.115, null, 0.85, 1.03),
      ]);
      dome.dispose(); ring.dispose(); pom.dispose();
      all.push(this._mesh(this.head, hat, soft(0xffffff, { vc: true, rough: 0.92, rimK: 1.2 })));
    }
    this.gear = gear;
    for (const o of all) shadowize(o);
  }

  // Mũi tên trên đầu (người chơi)
  setMarker(on, color = 0xffd23f) {
    if (on && (!this.marker || this.markerColor !== color)) {
      if (this.marker) this.root.remove(this.marker);
      this.markerColor = color;
      const m = new THREE.Mesh(geos().cone, gloss(color, { rough: 0.25, emissive: color, emissiveIntensity: 0.35 }));
      m.scale.set(0.16, 0.26, 0.16);
      m.rotation.x = Math.PI;
      m.userData.noShadow = true;
      this.root.add(m);
      this.marker = m;
    }
    if (this.marker) this.marker.visible = on;
  }

  setFacing(f) { this.baseYaw = f === 'away' && !this.def.img ? Math.PI : 0; }

  // Biểu cảm tạm thời: mouth 'open' | 'wide' | 'o' | 'grin'; eyes 'open' | 'happy' | 'winkL' | 'winkR'
  express(mouth, eyes = 'open', brows = 0, dur = 0.8) {
    this.override = { mouth, eyes, brows, until: this.time + dur };
  }

  _busyFace() { return !!this.override && this.time < this.override.until; } // đang có biểu cảm tạm thời

  _face(mouth, eyes, brows, dt, mouthOpen = 1) {
    if (!this.mouths) return;
    if (this.override && this.time < this.override.until) ({ mouth, eyes, brows } = this.override);
    // chớp mắt ngẫu nhiên khi đang mở mắt
    this.blinkT -= dt;
    const blink = this.blinkT < 0.12;
    if (this.blinkT < 0) this.blinkT = 2.2 + Math.random() * 3;
    if (mouth !== this.mouthK) { this.mouthK = mouth; for (const k in this.mouths) this.mouths[k].visible = k === mouth; }
    const m = this.mouths[mouth];
    m.scale.y = damp(m.scale.y, mouthOpen, 14, dt);
    const shut = [eyes === 'happy' || eyes === 'winkL', eyes === 'happy' || eyes === 'winkR'];
    for (let i = 0; i < 2; i++) {
      this.eyes[i].visible = !shut[i];
      this.closed[i].visible = shut[i];
      this.eyes[i].scale.y = shut[i] ? 1 : blink ? 0.12 : damp(this.eyes[i].scale.y, brows > 0.5 ? 1.12 : 1, 12, dt);
    }
    this.brows.position.y = damp(this.brows.position.y, 0.158 + brows * 0.035, 10, dt);
  }

  // st: { mode: 'run'|'idle'|'cheer'|'clap'|'wave'|'dance'|'pose', speed, air, slide, stumble, laneV, y, yaw,
  //       (dance) beat, energy, armL, armR, lean, squat, handsUp, move, freeze, happy }
  animate(dt, st) {
    const mode = st.mode || 'idle';
    const speed = st.speed || 0;
    const stumble = st.stumble || 0;
    this.time += dt;
    if (stumble > 0 && !this.wasStumble) { this.spin = Math.PI * 2; this.express('o', 'open', 1, 1.1); }
    this.wasStumble = stumble > 0;
    this.spin = damp(this.spin, 0, 4.5, dt);
    this.dizzy.visible = stumble > 0;
    if (stumble > 0) this.dizzy.rotation.y += dt * 7;
    // Hai màn trượt: ngã là xoay một vòng rồi NGỒI PHỊCH xuống đất, choáng một lúc, rồi đứng dậy (trước bản 2.7 chỉ đứng lắc lư).
    // fallT = đã ngã được bao lâu · st.fall = còn bao lâu nữa thì dậy (không cho thì coi như còn lâu) · sat = đang ngồi dưới đất
    const glide = mode === 'ski' || mode === 'skate';
    this.fallT = glide && stumble > 0 ? (this.fallT || 0) + dt : 0;
    const sat = this.fallT > 0.1 && (st.fall == null ? 9 : st.fall) > 0.26;
    this.sat = sat && !this.def.img; // (nhân vật làm từ ảnh là hình phẳng: vẫn chỉ lắc lư như cũ, ván không rời chân)
    if (stumble > 0 && !glide) this.dizzy.position.set(0, this.headY + 0.12, 0);
    if (this.marker) this.marker.position.y = this.headY + 0.45 + Math.abs(Math.sin(this.time * 4)) * 0.18;
    if (this.tag) this.tag.position.y = this.headY + (this.tagLift || 0.42);
    this.shadow.scale.setScalar(clamp(1 - (st.y || 0) * 0.25, 0.5, 1) * (hi() ? 0.85 : 1));
    this.shadow.position.y = 0.03 - (st.y || 0);

    if (st.freeze) { // đứng im như tượng: giữ nguyên tư thế
      this._face('grin', 'open', 0.6, dt);
      return;
    }
    // trượt ván: đứng ngang trên ván (stance = xoay người sang phải so với hướng đi; đang đạp thì xoay về phía trước nhiều hơn)
    const sk8 = mode === 'skate';
    this.stance = damp(this.stance || 0, !sk8 ? 0 : stumble > 0 || this.def.img ? 0 : st.push > 0.08 && !st.tuck && !st.air && !st.grind ? -0.55 : -1.28, 7, dt);
    this.pivot.rotation.y = this.baseYaw + this.spin + (st.yaw || 0) + this.stance;
    if (this.sk8 && this.sk8.board.visible) this._animBoard(dt, st, mode);
    const amp = mode === 'run' ? clamp(0.35 + speed / 14, 0.3, 1.25) : 0;
    this.phase += dt * (mode === 'run' ? 1.3 + speed * 0.12 : 0) * Math.PI * 2;
    const s = Math.sin(this.phase);
    if (this.def.img) return this._animImage(dt, st, mode, amp, s);

    // tư thế đích: thân (by, bx, bz), chân (ll, rl), tay (ax*, az* = giơ sang ngang), đầu (hx, hz)
    let by = 0, bx = 0, bz = clamp(-(st.laneV || 0) * 0.05, -0.32, 0.32), ll = 0, rl = 0, axL = 0, axR = 0, azL = 0.1, azR = 0.1, hx = 0, hz = 0;
    let mouth = 'grin', eyes = 'open', mo = 1, k = 1, lzL = 0, lzR = 0, pole = 0.4, hy = 0;
    const brows = 0;
    if (mode === 'run') {
      mouth = 'open';
      if (st.slide) { ll = -1.35; rl = -1.2; axL = axR = 0.7; by = -0.3; bx = -0.95; azL = azR = 0.4; }
      else if (st.air) { ll = -1.0; rl = -0.3; axL = axR = -0.5; azL = azR = 1.9; bx = 0.08; mouth = 'wide'; }
      else { ll = s * 0.95 * amp; rl = -ll; axL = -s * 0.85 * amp; axR = -axL; by = Math.abs(s) * 0.07 * amp; bx = 0.13 * amp + (st.slope || 0) * 0.2; hx = -0.1 * amp - (st.slope || 0) * 0.12; }
    } else if (mode === 'cheer') {
      const c = Math.sin(this.time * 9);
      by = Math.max(0, c) * 0.32;
      azL = azR = 2.3 + c * 0.2;
      ll = rl = -0.35 * Math.max(0, c);
      mouth = 'wide'; eyes = 'happy';
    } else if (mode === 'clap') {
      const c = Math.sin(this.time * 15);
      axL = axR = -1.15;
      azL = azR = -0.38 - 0.18 * c;
      by = 0.02 * Math.abs(c);
      mouth = 'wide';
    } else if (mode === 'wave') {
      const w = Math.sin(this.time * 8);
      azR = 2.25 + w * 0.3; axR = -0.25;
      azL = 0.15 + Math.sin(this.time * 2) * 0.05;
      by = Math.abs(Math.sin(this.time * 4)) * 0.025;
      bz = Math.sin(this.time * 2) * 0.06;
      hz = Math.sin(this.time * 2 + 0.6) * 0.1;
      mouth = 'wide';
      this.winkT -= dt;
      if (this.winkT < 0) { this.winkT = 2.5 + Math.random() * 3; if (!this._busyFace()) this.express('wide', Math.random() < 0.5 ? 'winkL' : 'winkR', 0, 0.45); }
    } else if (mode === 'dance') {
      ({ by, bx, bz, ll, rl, axL, axR, azL, azR, hx, hz, mo, lzL = 0, lzR = 0 } = this._dancePose(st));
      mouth = st.happy ? 'wide' : 'open'; eyes = st.happy ? 'happy' : 'open';
      k = 1.6; // động tác nhảy dứt khoát hơn
    } else if (mode === 'ski') {
      // trượt tuyết: gối chùng, người đổ về trước, nghiêng vào khúc lượn. st.tuck ngồi thấp thu người · st.air đang bay ·
      // st.push (0..1) đang chống gậy đẩy · st.stumble đang ngã lăn
      bz = clamp(-(st.laneV || 0) * 0.075, -0.5, 0.5);
      mouth = 'open';
      if (sat) { by = -0.2 + Math.sin(this.time * 9) * 0.012; bx = -0.5; bz = 0; ll = -1.07; rl = -1.0; lzL = -0.2; lzR = 0.2; axL = axR = 0.85; azL = azR = 0.45; hx = 0.4; hz = Math.sin(this.time * 6) * 0.2; mouth = 'o'; pole = 1.5; }
      else if (stumble > 0) { by = 0.1 * Math.abs(Math.sin(this.time * 15)); bx = Math.sin(this.time * 11) * 0.45; ll = -0.6; rl = 0.5; axL = -1.2; axR = 0.8; azL = azR = 1.2; mouth = 'o'; pole = 1.3; }
      else if (st.air) { by = 0.04; bx = 0.2; ll = rl = -0.55; axL = axR = -0.2; azL = azR = 1.35; hx = -0.15; mouth = 'wide'; eyes = 'happy'; pole = 1.1; }
      else if (st.tuck) { by = -0.1; bx = 0.62; ll = rl = -0.8; axL = axR = -1.25; azL = azR = -0.12; hx = -0.55; pole = 1.5; }
      else if (st.push > 0.05) { const c = Math.sin(this.time * 10); by = -0.04 - 0.03 * c; bx = 0.3 + 0.14 * c; ll = rl = -0.42; axL = axR = -0.55 + 0.75 * c; azL = azR = 0.3; hx = -0.2; pole = 0.25 + 0.5 * c; mouth = 'wide'; }
      else { by = -0.04 + Math.sin(this.time * 5) * 0.012; bx = 0.26 + (st.slope || 0) * 0.12; ll = rl = -0.42; axL = axR = -0.5; azL = azR = 0.34; hx = -0.18; }
    } else if (mode === 'skate') {
      // trượt ván: đứng ngang, hai chân dạng dọc thân ván (chân số 0 là chân sau), gối chùng, hai tay dang giữ thăng bằng, đầu quay
      // về hướng đi. st.push (0..1) đang đạp: chân sau đạp đất ra sau rồi thu về theo nhịp · st.tuck ngồi thấp · st.air đang bay
      // (co chân, ván đi theo chân) · st.grind đang trượt trên thanh sắt · st.stumble đang ngã
      // Nghiêng theo khúc lượn (cùng kiểu với trượt tuyết: thân ngả ngược chiều đang lượn, ván đẩy ra ngoài). Vì đứng ngang nên
      // phần lớn độ nghiêng là ngả người ra trước / sau (bx), phần còn lại là nghiêng sang bên (bz).
      const A = clamp((st.laneV || 0) * 0.075, -0.45, 0.45), th = this.baseYaw + this.stance;
      const lx = -A * Math.sin(th);
      bz = A * Math.cos(th);
      mouth = 'open';
      lzL = -0.3; lzR = 0.3;
      hy = clamp(-this.stance * 0.6, 0, 0.8);
      if (sat) { by = -0.2 - BOARD_Y + Math.sin(this.time * 9) * 0.012; bx = -0.5; bz = 0; ll = -1.07; rl = -1.0; lzL = -0.2; lzR = 0.2; axL = axR = 0.85; azL = azR = 0.45; hx = 0.4; hz = Math.sin(this.time * 6) * 0.2; mouth = 'o'; hy = 0; }
      else if (stumble > 0) { by = 0.1 * Math.abs(Math.sin(this.time * 15)); bx = Math.sin(this.time * 11) * 0.45; ll = -0.6; rl = 0.5; axL = -1.2; axR = 0.8; azL = azR = 1.2; mouth = 'o'; hy = 0; }
      else if (st.grind) { const c = Math.sin(this.time * 8); by = -0.07; bx = 0.14 + c * 0.05 + lx * 0.4; ll = rl = -0.52; lzL = -0.38; lzR = 0.38; axL = axR = 0; azL = 1.45 + c * 0.16; azR = 1.45 - c * 0.16; mouth = 'wide'; eyes = 'happy'; }
      else if (st.air) { by = 0.03; bx = 0.16 + lx; ll = rl = -0.8; lzL = -0.44; lzR = 0.44; axL = axR = -0.15; azL = azR = 1.5; hx = -0.1; mouth = 'wide'; eyes = 'happy'; }
      else if (st.tuck) { by = -0.25; bx = 0.5 + lx * 0.6; ll = rl = -1.15; lzL = -0.36; lzR = 0.36; axL = axR = -1.05; azL = azR = 0.25; hx = -0.4; }
      else if (st.push > 0.08) {
        this.kick = (this.kick || 0) + dt * (1.7 + 2.3 * st.push) * Math.PI * 2;
        const c = Math.sin(this.kick), dn = Math.max(0, c);
        by = -0.06 - 0.035 * dn; bx = 0.26 + 0.07 * c + lx;
        ll = 0.2 + 0.85 * c; rl = -0.46; // chân sau quạt ra sau đạp đất; chân trước chùng gối trên ván
        lzL = -0.1; lzR = 0.14;
        axL = -0.65 * c - 0.1; axR = 0.6 * c - 0.15; azL = azR = 0.34; hx = -0.1; mouth = 'wide';
      } else { by = -0.05 + Math.sin(this.time * 5) * 0.012; bx = 0.14 + lx + (st.slope || 0) * 0.06; ll = rl = -0.34; axL = axR = -0.1; azL = 0.82 + A * 0.5; azR = 0.9 - A * 0.5; hx = -0.06; }
    } else if (mode === 'pose') { // tư thế cho sẵn (câu cá…): st.pose = { by, bx, bz, ll, rl, axL, axR, azL, azR, hx, hz, mouth, eyes, k }
      const q = st.pose || {};
      by = q.by || 0; bx = q.bx || 0; bz = q.bz || 0; ll = q.ll || 0; rl = q.rl || 0; axL = q.axL || 0; axR = q.axR || 0;
      azL = q.azL == null ? 0.1 : q.azL; azR = q.azR == null ? 0.1 : q.azR; hx = q.hx || 0; hz = q.hz || 0;
      mouth = q.mouth || 'grin'; eyes = q.eyes || 'open'; k = q.k || 1.4;
    } else {
      by = Math.sin(this.time * 2.2) * 0.015;
      axL = Math.sin(this.time * 1.6) * 0.08;
      axR = -axL;
      this.winkT -= dt;
      if (this.winkT < 0) { this.winkT = 4 + Math.random() * 4; if (!this._busyFace()) this.express('open', Math.random() < 0.6 ? 'open' : 'winkR', 0, 0.6); }
    }
    if (st.wob > 0 && !stumble) { // vừa chạm vào bạn: loạng choạng một lúc (lắc người, tay quơ giữ thăng bằng)
      const w = Math.min(1, st.wob * 3), c = Math.sin(this.time * 21);
      bz += c * 0.2 * w; bx += Math.cos(this.time * 17) * 0.08 * w; azL = Math.max(azL, 1.1 + c * 0.5 * w); azR = Math.max(azR, 1.1 - c * 0.5 * w); mouth = 'o';
    }
    const b = this.body;
    b.position.y = damp(b.position.y, by, 18 * k, dt);
    b.rotation.x = damp(b.rotation.x, bx, 12 * k, dt);
    this.pivot.rotation.z = damp(this.pivot.rotation.z, bz, 10 * k, dt);
    this.legs[0].rotation.x = damp(this.legs[0].rotation.x, ll, 22, dt);
    this.legs[1].rotation.x = damp(this.legs[1].rotation.x, rl, 22, dt);
    this.legs[0].rotation.z = damp(this.legs[0].rotation.z, lzL, 18, dt); // đá chân sang bên
    this.legs[1].rotation.z = damp(this.legs[1].rotation.z, lzR, 18, dt);
    this.arms[0].rotation.x = damp(this.arms[0].rotation.x, axL, 18, dt);
    this.arms[1].rotation.x = damp(this.arms[1].rotation.x, axR, 18, dt);
    this.arms[0].rotation.z = damp(this.arms[0].rotation.z, -azL, 12 * k, dt);
    this.arms[1].rotation.z = damp(this.arms[1].rotation.z, azR, 12 * k, dt);
    if (this.gear && this.gear.poles.length) { // gậy trượt tuyết: giữ góc so với mặt đất dù tay đưa tới đâu (pole = góc ngả về sau)
      this.poleA = damp(this.poleA || 0.4, pole, 12, dt);
      this.gear.poles[0].rotation.x = this.poleA - this.arms[0].rotation.x;
      this.gear.poles[1].rotation.x = this.poleA - this.arms[1].rotation.x;
    }
    if (this.tail) this.tail.rotation.y = Math.sin(this.time * (mode === 'run' || mode === 'dance' ? 9 : 4)) * 0.35;
    if (this.ears) this.ears.forEach((e, i) => { e.rotation.x = -0.3 * amp + Math.sin(this.phase + i) * 0.12 * amp + (mode === 'dance' ? Math.sin((st.beat || 0) * Math.PI * 2 + i) * 0.15 : 0); });
    this.head.rotation.x = damp(this.head.rotation.x, hx, 8, dt);
    this.head.rotation.z = damp(this.head.rotation.z, hz, 8, dt);
    if (hy || this.head.rotation.y) this.head.rotation.y = damp(this.head.rotation.y, hy, 8, dt); // (trượt ván: quay đầu về hướng đi)
    if (glide && stumble > 0) { // chùm sao "choáng" quay ngay trên đầu, kể cả khi nhân vật đang ngồi dưới đất
      this.head.getWorldPosition(_h); this.root.worldToLocal(_h);
      this.dizzy.position.set(_h.x, _h.y + this.headY + 0.12 - HEAD_Y, _h.z);
    }
    this._face(mouth, eyes, brows, dt, mo);
  }

  // Tư thế nhảy: theo nhịp nhạc (beat), độ hăng (energy), động tác mẫu (move) hoặc bắt chước bé (armL/armR/lean/squat)
  _dancePose(st) {
    const ph = st.beat || 0, e = clamp(st.energy == null ? 1 : st.energy, 0, 1);
    const bt = ph - Math.floor(ph);
    const pulse = 0.5 - 0.5 * Math.cos(bt * Math.PI * 2);
    const sw = Math.sin(ph * Math.PI);
    const o = {
      by: -0.05 * pulse * (0.35 + 0.65 * e), bx: 0.04, bz: sw * 0.1 * (0.3 + 0.7 * e),
      ll: -0.45 * e * Math.max(0, sw), rl: -0.45 * e * Math.max(0, -sw), // bước nhún chân theo nhịp
      axL: -0.25, axR: -0.25, azL: 0.45 + Math.max(0, sw) * 0.6 * e, azR: 0.45 + Math.max(0, -sw) * 0.6 * e,
      hx: 0.05 * pulse, hz: -sw * 0.12 * e, mo: 0.75 + 0.35 * Math.abs(sw),
    };
    const mvs = st.moves || (st.move ? [st.move] : []); // một động tác, hoặc hai động tác ghép
    const has = (m) => mvs.includes(m);
    const lean = has('left') ? -1 : has('right') ? 1 : clamp(st.lean || 0, -1, 1);
    if (Math.abs(lean) > 0.05) {
      o.bz = -lean * 0.4; // nghiêng về đúng phía bé nghiêng trên màn hình
      if (lean < 0) { o.azR = 1.3 + 0.9 * -lean; o.azL = 0.5; } else { o.azL = 1.3 + 0.9 * lean; o.azR = 0.5; }
      o.hz = -lean * 0.15;
    }
    if (has('up') || st.handsUp) { o.azL = o.azR = 2.42 + Math.sin(ph * Math.PI * 2) * 0.1; o.axL = o.axR = -0.1; }
    const sq = has('squat') ? 1 : clamp(st.squat || 0, 0, 1);
    if (sq > 0) {
      o.by = -0.22 * sq; o.ll = o.rl = -1.15 * sq; o.bx = 0.22 * sq;
      o.axL = o.axR = -1.3 * sq; o.azL = o.azR = 0.25;
    }
    if (has('jump') || st.air) { o.azL = o.azR = 2.2; o.ll = -0.8; o.rl = -0.35; o.mo = 1.25; }
    if (has('stomp')) {
      const r = Math.sin(this.time * 11);
      o.ll = r * 0.9; o.rl = -o.ll; o.axL = -r * 0.85; o.axR = -o.axL; o.azL = o.azR = 0.35; o.by = Math.abs(r) * 0.05;
    }
    // --- động tác tay chân (mức Vừa / Khó). Nhân vật quay mặt ra: tay / chân số 0 nằm bên trái màn hình ---
    if (has('armL')) { o.azL = 2.55; o.axL = -0.1; if (!has('armR')) o.azR = Math.min(o.azR, 0.3); }
    if (has('armR')) { o.azR = 2.55; o.axR = -0.1; if (!has('armL')) o.azL = Math.min(o.azL, 0.3); }
    if (has('tee')) { o.azL = o.azR = 1.5; o.axL = o.axR = 0; }
    if (has('clap')) { const c = Math.sin(this.time * 15) > 0 ? 0.28 : 0; o.azL = o.azR = 2.62 + c; o.axL = o.axR = -0.12; o.mo = 1.2; }
    if (has('kneeL')) { o.ll = -1.3; o.rl = 0; o.by = 0.02; }
    if (has('kneeR')) { o.rl = -1.3; o.ll = 0; o.by = 0.02; }
    if (has('kickL')) { o.lzL = -0.85; o.ll = 0; o.rl = 0; o.bz = 0.12; if (!has('tee')) { o.azL = o.azR = 0.75; } }
    if (has('kickR')) { o.lzR = 0.85; o.ll = 0; o.rl = 0; o.bz = -0.12; if (!has('tee')) { o.azL = o.azR = 0.75; } }
    if (has('bow')) { o.bx = 0.95; o.by = -0.03; o.axL = o.axR = -0.25; o.azL = o.azR = 0.12; o.hx = -0.45; o.ll = o.rl = 0; }
    // bắt chước góc tay thật của bé (khi có hình que từ camera)
    if (!mvs.some((m) => ARM_MOVES.includes(m)) && !st.handsUp && sq <= 0) {
      if (st.armL != null) o.azL = clamp(st.armL, -0.2, 2.5); // tay giơ cao vẫn chếch ra ngoài, không lẫn vào đầu
      if (st.armR != null) o.azR = clamp(st.armR, -0.2, 2.5);
    }
    return o;
  }

  _animImage(dt, st, mode, amp, s) {
    let by = 0, rz = 0, sy = 1, rx = 0;
    if (mode === 'run') {
      if (st.slide) { sy = 0.6; rx = -0.5; }
      else if (st.air) { sy = 1.07; }
      else { by = Math.abs(s) * 0.13 * amp; rz = s * 0.1 * amp; sy = 1 - (1 - Math.abs(s)) * 0.05 * amp; }
    } else if (mode === 'ski' || mode === 'skate') { // nghiêng theo khúc lượn, ngồi thấp thì co lại, ngã thì lắc lư
      rz = clamp(-(st.laneV || 0) * 0.06, -0.4, 0.4);
      if (st.stumble) { rz = Math.sin(this.time * 13) * 0.6; by = 0.1 * Math.abs(Math.sin(this.time * 15)); }
      else if (st.air) sy = 1.06;
      else if (st.tuck) { sy = 0.66; rx = -0.25; }
      else if (st.wob > 0) rz += Math.sin(this.time * 21) * 0.22 * Math.min(1, st.wob * 3); // vừa chạm vào bạn: loạng choạng
      else if (mode === 'skate' && st.push > 0.08) { this.kick = (this.kick || 0) + dt * (1.7 + 2.3 * st.push) * Math.PI * 2; by = Math.abs(Math.sin(this.kick / 2)) * 0.05; rz += Math.sin(this.kick / 2) * 0.05; } // đang đạp ván: nhún theo nhịp
      else by = Math.sin(this.time * 5) * 0.012;
    } else if (mode === 'cheer' || mode === 'wave') {
      const c = Math.sin(this.time * 9);
      by = Math.max(0, c) * (mode === 'cheer' ? 0.35 : 0.12);
      rz = Math.sin(this.time * 4) * 0.08;
    } else if (mode === 'clap') {
      rz = Math.sin(this.time * 7) * 0.07;
    } else if (mode === 'pose') {
      const q = st.pose || {};
      by = q.by || 0; rz = q.bz || 0;
    } else if (mode === 'dance') {
      const ph = st.beat || 0, e = clamp(st.energy == null ? 1 : st.energy, 0, 1);
      const mvs = st.moves || (st.move ? [st.move] : []);
      const lean = mvs.includes('left') || mvs.includes('kickR') ? -1 : mvs.includes('right') || mvs.includes('kickL') ? 1 : (st.lean || 0);
      by = Math.abs(Math.sin(ph * Math.PI)) * 0.12 * (0.3 + 0.7 * e);
      rz = -lean * 0.3 + Math.sin(ph * Math.PI) * 0.06 * e;
      sy = mvs.includes('squat') || mvs.includes('bow') || st.squat ? 0.62 : 1 + (mvs.includes('up') || mvs.includes('clap') || st.handsUp ? 0.08 : 0);
    } else {
      sy = 1 + Math.sin(this.time * 2.2) * 0.02;
    }
    const b = this.body;
    b.position.y = damp(b.position.y, by, 18, dt);
    b.rotation.z = damp(b.rotation.z, rz, 14, dt);
    b.rotation.x = damp(b.rotation.x, rx, 12, dt);
    b.scale.y = damp(b.scale.y, sy, 16, dt);
  }

  dispose() {
    for (const g of this.own) g.dispose();
    this.own = [];
    if (this.tag) { this.tag.material.map.dispose(); this.tag.material.dispose(); this.tag = null; }
    if (this.sprite) { this.sprite.material.map.dispose(); this.sprite.material.dispose(); this.sprite.geometry.dispose(); }
  }
}

// Hình đại diện SVG nhỏ cho thanh tiến trình / danh sách (mắt to có tròng màu, miệng cười mở)
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
export function avatarSVG(def) {
  if (def.img) return `<img alt="" src="${def.image}">`;
  if (def.king) { // Khủng Long Vua: mặt vàng tròn, vương miện, má hồng
    const ink = '#3a2350';
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 17l4-13 7 8 4-10 4 10 7-8 4 13z" fill="#ffd23f" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="32" cy="38" r="23" fill="#ffc23d" stroke="${ink}" stroke-width="3"/>`
      + `<ellipse cx="32" cy="48" rx="13" ry="8" fill="#fff3cf"/><ellipse cx="23" cy="34" rx="5.6" ry="6.6" fill="#fff" stroke="${ink}" stroke-width="1.5"/><ellipse cx="41" cy="34" rx="5.6" ry="6.6" fill="#fff" stroke="${ink}" stroke-width="1.5"/>`
      + `<ellipse cx="23.6" cy="35" rx="3.2" ry="3.9" fill="#1d1030"/><ellipse cx="41.6" cy="35" rx="3.2" ry="3.9" fill="#1d1030"/><circle cx="22.2" cy="33" r="1.4" fill="#fff"/><circle cx="40.2" cy="33" r="1.4" fill="#fff"/>`
      + `<ellipse cx="15.5" cy="43" rx="4" ry="2.6" fill="#ff9db8"/><ellipse cx="48.5" cy="43" rx="4" ry="2.6" fill="#ff9db8"/><path d="M26 47q6 5 12 0" fill="none" stroke="#6a2c47" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="12" r="2.4" fill="#ff5c8a"/></svg>`;
  }
  const c = def.css, ink = '#3a2350', ir = hex(def.iris || 0x3a2350), bel = hex(def.belly || 0xffffff);
  const ears = {
    cat: `<path d="M12 24 L15 3 L30 15Z M52 24 L49 3 L34 15Z" fill="${c}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M16 18 L17 9 L24 15Z M48 18 L47 9 L40 15Z" fill="#ffb3c7"/>`,
    bunny: `<ellipse cx="22" cy="10" rx="6.5" ry="13" fill="${c}" stroke="${ink}" stroke-width="3"/><ellipse cx="42" cy="10" rx="6.5" ry="13" fill="${c}" stroke="${ink}" stroke-width="3"/><ellipse cx="22" cy="11" rx="3" ry="8" fill="#ffd1e1"/><ellipse cx="42" cy="11" rx="3" ry="8" fill="#ffd1e1"/>`,
    bear: `<circle cx="13" cy="17" r="8.5" fill="${c}" stroke="${ink}" stroke-width="3"/><circle cx="51" cy="17" r="8.5" fill="${c}" stroke="${ink}" stroke-width="3"/><circle cx="13" cy="17" r="4" fill="${bel}"/><circle cx="51" cy="17" r="4" fill="${bel}"/>`,
    dino: `<path d="M25 13 L32 1 L39 13Z" fill="#ff8c42" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
  }[def.kind] || '';
  const muzzle = def.kind === 'bear' ? `<ellipse cx="32" cy="46" rx="9" ry="6.5" fill="${bel}"/>` : '';
  const eye = (x) => `<ellipse cx="${x}" cy="35" rx="6" ry="7" fill="#fff" stroke="${ink}" stroke-width="1.5"/><ellipse cx="${x}" cy="36" rx="4.6" ry="5.4" fill="${ir}"/><ellipse cx="${x}" cy="36.5" rx="2.6" ry="3.2" fill="#1d1030"/><circle cx="${x - 1.6}" cy="33.4" r="1.6" fill="#fff"/>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${ears}<circle cx="32" cy="37" r="24" fill="${c}" stroke="${ink}" stroke-width="3"/>${muzzle}` +
    eye(23) + eye(41) +
    `<ellipse cx="15" cy="45" rx="4.2" ry="2.8" fill="#ff8fb1" opacity=".8"/><ellipse cx="49" cy="45" rx="4.2" ry="2.8" fill="#ff8fb1" opacity=".8"/>` +
    `<path d="M26.5 46.5 Q32 53.5 37.5 46.5 Z" fill="#5a1530" stroke="#5a1530" stroke-width="1.6" stroke-linejoin="round"/><path d="M29.2 49.6 Q32 52.2 34.8 49.6 Q32 48.4 29.2 49.6Z" fill="#ff7a9a"/></svg>`;
}
