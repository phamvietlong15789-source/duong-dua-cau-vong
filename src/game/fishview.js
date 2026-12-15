// Phần nhìn thấy của màn Hồ Câu Cá: cần câu, dây, phao, bóng cá dưới nước, gợn sóng, cá nhảy lên bờ.
// Các loài cá và đồ vật đều tự thiết kế theo phong cách hoạt hình 3D mềm của game.
import * as THREE from 'three';
import { soft, gloss, matte, basic, hi, textTexture, shadowize, bendMaterial } from './materials.js';
import { P, bake } from './characters.js';
import { POND } from './fishing.js';
import { PG } from './pond.js';
import { clamp, damp, lerp } from '../shared/util.js';

const W = 0xffffff;
const RAINBOW = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];
const INK = 0x2b1d3a;
let G = null;
function geos() {
  if (G) return G;
  const q = hi();
  G = {
    sph: new THREE.SphereGeometry(1, q ? 28 : 16, q ? 18 : 10),
    cone: new THREE.ConeGeometry(1, 1, q ? 16 : 10, 1),
    cap: new THREE.CapsuleGeometry(0.5, 1, 3, q ? 12 : 8),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, q ? 20 : 12),
  };
  return G;
}

// ---------------- Các loài cá (đầu hướng +z, dài khoảng 1 đơn vị) ----------------
// w: nửa bề dày · h: nửa chiều cao · l: nửa chiều dài thân
const LOOK = {
  ro: { w: 0.15, h: 0.2, l: 0.42, body: 0x9fd45a, belly: 0xfff3b0, fin: 0xff9f43, bands: 0x5f9a3a },
  vang: { w: 0.2, h: 0.24, l: 0.38, body: 0xff9a2e, belly: 0xffe08a, fin: 0xffc15a, fan: true },
  chep: { w: 0.18, h: 0.22, l: 0.46, body: 0xff8fb4, belly: 0xffe3ee, fin: 0xff5c8a, whisk: 1 },
  tre: { w: 0.2, h: 0.16, l: 0.5, body: 0x7f93b8, belly: 0xe6ecf8, fin: 0x5a6c94, whisk: 2 },
  noc: { w: 0.33, h: 0.33, l: 0.36, body: 0xffd84d, belly: 0xfffbe0, fin: 0xff9f43, spots: 0xd98a00 },
  loc: { w: 0.14, h: 0.16, l: 0.52, body: 0x3f8a5a, belly: 0xdff2c8, fin: 0x2f6e48, bands: 0x24553a },
  cauvong: { w: 0.19, h: 0.25, l: 0.48, body: 0xffffff, belly: 0xffffff, fin: 0xff7ac8, rainbow: true },
  vua: { w: 0.22, h: 0.28, l: 0.5, body: 0xffc93d, belly: 0xfff3b0, fin: 0xff6b6b, crown: true, fan: true },
};
// thân hai màu chuyển mượt: lưng màu body, bụng màu belly
const _col = new THREE.Color(), _col2 = new THREE.Color();
function twoTone(geo, bodyHex, bellyHex, scale) {
  const g = geo.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const pa = g.attributes.position, n = pa.count, col = new Float32Array(n * 3);
  _col.setHex(bodyHex); _col2.setHex(bellyHex);
  for (let i = 0; i < n; i++) {
    const y = pa.getY(i), z = pa.getZ(i);
    let t = clamp((y + 0.42 - 0.12 * z) / 0.34, 0, 1); t = t * t * (3 - 2 * t); // bụng sáng, kéo dài tới cằm
    const v = 0.8 + 0.25 * (y * 0.5 + 0.5);
    col[i * 3] = (_col2.r + (_col.r - _col2.r) * t) * v; col[i * 3 + 1] = (_col2.g + (_col.g - _col2.g) * t) * v; col[i * 3 + 2] = (_col2.b + (_col.b - _col2.b) * t) * v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.scale(scale[0], scale[1], scale[2]);
  return g;
}
function fishGeo(id) {
  const g = geos(), parts = [];
  const add = (geo, hex, pos, sc, rot, lo, top) => parts.push(P(geo, hex, pos, sc, rot, lo, top));
  if (id === 'ung') { // chiếc ủng cũ có miếng vá, ngọn cỏ nước mắc ở trên
    add(g.cap, 0x9a6a3c, [0, 0.12, -0.12], [0.34, 0.4, 0.34], null, 0.75);
    add(g.sph, 0x9a6a3c, [0, -0.2, 0.12], [0.2, 0.15, 0.38], null, 0.75);
    add(g.sph, 0x5a3d24, [0, -0.31, 0.1], [0.21, 0.05, 0.4]);
    add(g.cyl, 0xc98f5e, [0, 0.42, -0.12], [0.185, 0.05, 0.185]);
    add(g.box, 0xffd23f, [0.165, 0.0, -0.1], [0.03, 0.14, 0.14], [0.3, 0, 0]);
    add(g.cone, 0x5fbf62, [0.05, 0.6, -0.1], [0.04, 0.34, 0.04], [0, 0, -0.3]);
    add(g.cone, 0x7bd06a, [-0.05, 0.56, -0.14], [0.035, 0.26, 0.035], [0, 0, 0.35]);
    return bake(parts);
  }
  if (id === 'ruong') { // rương kho báu nhỏ
    add(g.box, 0xa8703c, [0, -0.08, 0], [0.5, 0.3, 0.72], null, 0.78);
    const lid = g.cyl.clone(); lid.rotateX(Math.PI / 2);
    add(lid, 0xb9824a, [0, 0.07, 0], [0.25, 0.2, 0.72], null, 0.8);
    lid.dispose();
    for (const z of [-0.24, 0.24]) add(g.box, 0xffd23f, [0, 0, z], [0.53, 0.5, 0.07]);
    add(g.box, 0xffd23f, [0.26, 0.02, 0], [0.04, 0.13, 0.12]);
    add(g.sph, INK, [0.285, 0.0, 0], [0.02, 0.03, 0.03]);
    for (const [x, y, z, c] of [[0.1, 0.3, 0.1, 0xff5c8a], [-0.08, 0.31, -0.12, 0x7df9ff], [0.02, 0.32, 0.24, 0xffe066]]) add(g.sph, c, [x, y, z], 0.05);
    return bake(parts);
  }
  const L = LOOK[id] || LOOK.ro, { w, h, l } = L;
  if (L.rainbow) { // thân bảy sắc xếp thành khoanh
    RAINBOW.forEach((c, i) => { const z = l * (0.78 - i * 0.31), k = 1 - Math.abs(i - 2.2) * 0.12; add(g.sph, c, [0, 0, z], [w * k, h * k, l * 0.34], null, 0.82); });
  } else {
    parts.push(twoTone(g.sph, L.body, L.belly, [w, h, l]));
  }
  // đuôi chữ V, vây lưng, vây bên
  const tz = -l - 0.08, ts = L.fan ? 1.45 : 1;
  for (const s of [-1, 1]) add(g.sph, L.fin, [0, s * 0.1 * ts, tz - 0.04 * ts], [0.03, 0.15 * ts, 0.13 * ts], [s * 0.55, 0, 0], 0.8);
  add(g.sph, L.fin, [0, 0, tz + 0.05], [0.035, 0.07, 0.07]);
  add(g.sph, L.fin, [0, h * 0.95, -l * 0.1], [0.028, 0.11 * ts, l * 0.42], [-0.25, 0, 0], 0.8);
  for (const s of [-1, 1]) add(g.sph, L.fin, [s * w * 0.98, -h * 0.42, -l * 0.02], [0.022, 0.06, 0.11], [0.75, 0, s * 0.75], 0.8);
  // mặt: mắt to, má hồng, miệng nhỏ
  const ez = l * 0.62, ex = w * (L.rainbow ? 0.7 : 0.72), ey = h * 0.28;
  for (const s of [-1, 1]) {
    add(g.sph, W, [s * ex, ey, ez], [0.05, 0.075, 0.075], null, 0.95, 1);
    add(g.sph, INK, [s * (ex + 0.032), ey, ez + 0.012], [0.03, 0.048, 0.048], null, 1, 1);
    add(g.sph, W, [s * (ex + 0.055), ey + 0.02, ez + 0.03], 0.014, null, 1, 1);
    add(g.sph, 0xff8fb1, [s * ex * 0.98, ey - 0.1, ez + 0.02], [0.025, 0.035, 0.05], null, 1, 1);
  }
  add(g.sph, 0x7a2c47, [0, -h * 0.12, l * 0.985], [0.05, 0.03, 0.035], null, 1, 1);
  if (L.bands) for (let i = 0; i < 4; i++) { const z = l * (0.25 - i * 0.3), k = Math.sqrt(Math.max(0.1, 1 - (z / l) ** 2)); add(g.sph, L.bands, [0, h * 0.22, z], [w * k * 1.03, h * k * 0.86, 0.035]); }
  if (L.spots) for (const [a, z, r] of [[0.9, 0.1, 0.05], [2.2, -0.05, 0.06], [1.5, -0.2, 0.045], [0.5, -0.15, 0.04], [2.6, 0.15, 0.045], [1.6, 0.2, 0.04]]) {
    const k = Math.sqrt(1 - (z / l) ** 2);
    add(g.sph, L.spots, [Math.cos(a) * w * k * 0.97, Math.sin(a) * h * k * 0.97, z], [r, r, r]);
  }
  if (L.whisk) for (const s of [-1, 1]) for (let i = 0; i < L.whisk; i++) add(g.cap, L.fin, [s * (0.09 + i * 0.04), -h * 0.34 - i * 0.02, l * 0.9], [0.016, 0.11 + i * 0.07, 0.016], [0.9, 0, s * (1.15 + i * 0.25)]);
  if (L.crown) { // vương miện nhỏ
    add(g.cyl, 0xffe066, [0, h * 1.0, l * 0.3], [0.13, 0.07, 0.13]);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; add(g.cone, 0xffe066, [Math.cos(a) * 0.105, h * 1.0 + 0.1, l * 0.3 + Math.sin(a) * 0.105], [0.04, 0.13, 0.04]); add(g.sph, 0xff5c8a, [Math.cos(a) * 0.105, h * 1.0 + 0.17, l * 0.3 + Math.sin(a) * 0.105], 0.022, null, 1, 1); }
  }
  return bake(parts);
}

// bóng cá dưới nước (nhìn từ trên xuống): thân bầu dục + đuôi
function shadowGeo(kind) {
  const s = new THREE.Shape();
  if (kind === 'blob') { s.absellipse(0, 0, 0.42, 0.34, 0, Math.PI * 2); }
  else {
    s.moveTo(0, 0.5);
    s.bezierCurveTo(0.2, 0.42, 0.2, -0.1, 0.03, -0.3);
    s.lineTo(0.17, -0.52); s.lineTo(0, -0.44); s.lineTo(-0.17, -0.52); s.lineTo(-0.03, -0.3);
    s.bezierCurveTo(-0.2, -0.1, -0.2, 0.42, 0, 0.5);
  }
  const g = new THREE.ShapeGeometry(s, 8);
  g.rotateX(Math.PI / 2); // nằm trên mặt phẳng ngang, đầu hướng +z, mặt quay lên
  return g;
}
const shadowLen = (cm) => clamp(0.55 + cm * 0.02, 0.8, 2.6);
export const showLen = (cm) => 0.5 + cm * 0.012;

const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _side = new THREE.Vector3(), _dir = new THREE.Vector3(), _right = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

export class FishView {
  constructor(world, parent, fx) {
    this.world = world;
    this.fx = fx; // { puffs, sparkle }
    this.root = new THREE.Group();
    parent.add(this.root);
    this.own = [];
    this.rigs = [];
    this.fishCache = new Map();
    this.game = null;
    const o = (x) => { this.own.push(x); return x; };
    this.shadowGeo = { fish: o(shadowGeo('fish')), blob: o(shadowGeo('blob')) };
        this.ringGeo = o(new THREE.RingGeometry(0.86, 1, hi() ? 40 : 24));
    this.dotGeo = o(new THREE.CircleGeometry(1, 18));
    this.rings = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(this.ringGeo, o(basic(W, { transparent: true, opacity: 0, depthWrite: false })));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; m.userData.noShadow = true;
      this.root.add(m);
      this.rings.push({ m, t: 0, life: 0, r0: 0, r1: 1 });
    }
    this.ringI = 0;
  }

  dispose() {
    this.clear();
    for (const g of this.fishCache.values()) g.dispose();
    this.fishCache.clear();
    for (const x of this.own) x.dispose();
    this.root.parent && this.root.parent.remove(this.root);
  }

  clear() {
    for (const r of this.rigs) {
      if (r.rod.parent) r.rod.parent.remove(r.rod);
      this.root.remove(r.g);
      r.lineGeo.dispose();
      for (const m of r.mats) m.dispose();
    }
    this.rigs = [];
    this.game = null;
    for (const r of this.rings) { r.m.visible = false; r.life = 0; }
  }

  fishModel(id) {
    let geo = this.fishCache.get(id);
    if (!geo) { geo = fishGeo(id); this.fishCache.set(id, geo); }
    const m = new THREE.Mesh(geo, soft(W, { vc: true, rough: 0.34, rimK: 1.3 }));
    shadowize(m);
    return m;
  }

  ripple(x, z, r1 = 1.2, life = 1.1, color = W) {
    const r = this.rings[this.ringI++ % this.rings.length];
    r.t = 0; r.life = life; r.r0 = r1 * 0.15; r.r1 = r1;
    r.m.position.set(x, PG.water + 0.02, z);
    r.m.material.color.setHex(color);
    r.m.visible = true;
  }

  splash(x, z, n = 14, k = 1) {
    this.fx.puffs.emit(n, { x, y: PG.water + 0.1, z, spread: 0.25 * k, speed: 2.6 * k, up: 3.2 * k, life: 0.7, size: 0.3 * k, gravity: 9, colors: [0xffffff, 0xd9f7ff, 0x9fe8ff] });
    this.ripple(x, z, 1.4 * k, 1.0);
    this.ripple(x, z, 2.2 * k, 1.5);
  }

  // game: Fishing · chars: nhân vật của từng bé · colors: màu của từng bé
  setup(game, chars, colors) {
    this.clear();
    this.game = game;
    const duo = game.n === 2;
    game.players.forEach((Pl, i) => {
      const ch = chars[i], col = colors[i];
      const mats = [];
      const om = (m) => { mats.push(m); return m; };
      const g = new THREE.Group();
      this.root.add(g);
      // --- cần câu 4 đốt (cong được khi cá kéo), máy câu có tay quay ---
      const rod = new THREE.Group();
      const segs = [];
      let par = rod;
      const lens = [0.6, 0.6, 0.58, 0.55], rad = [0.04, 0.032, 0.024, 0.016, 0.009];
      lens.forEach((len, k) => {
        const s = new THREE.Group();
        s.position.y = k ? lens[k - 1] : 0;
        const cg = new THREE.CylinderGeometry(rad[k + 1], rad[k], len, 8);
        cg.translate(0, len / 2, 0);
        mats.push(cg);
        s.add(new THREE.Mesh(cg, k === 0 ? gloss(0x3a2350) : gloss(k % 2 ? 0xffb347 : 0xff8a5c)));
        par.add(s);
        segs.push(s);
        par = s;
      });
      const tip = new THREE.Object3D();
      tip.position.y = lens[3];
      par.add(tip);
      const grip = new THREE.Mesh(geos().cyl, matte(0x5a3d24)); grip.scale.set(0.048, 0.22, 0.048); grip.position.y = -0.02; rod.add(grip);
      const reel = new THREE.Group(); reel.position.set(0, 0.16, 0.05); rod.add(reel);
      const drum = new THREE.Mesh(geos().cyl, gloss(col)); drum.scale.set(0.085, 0.07, 0.085); drum.rotation.z = Math.PI / 2; reel.add(drum);
      const crank = new THREE.Group(); crank.position.x = 0.07; reel.add(crank);
      const armC = new THREE.Mesh(geos().box, gloss(0xdfe6f0)); armC.scale.set(0.016, 0.12, 0.026); armC.position.y = 0.055; crank.add(armC);
      const knob = new THREE.Mesh(geos().sph, gloss(0xffffff)); knob.scale.setScalar(0.03); knob.position.set(0.03, 0.115, 0); crank.add(knob);
      shadowize(rod);
      // --- dây câu: dải mảnh luôn quay mặt về camera ---
      const NP = 12;
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
      const idx = [];
      for (let k = 0; k < NP - 1; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      lineGeo.setIndex(idx);
      const line = new THREE.Mesh(lineGeo, om(basic(0xffffff, { transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })));
      line.frustumCulled = false; line.userData.noShadow = true; line.renderOrder = 4;
      g.add(line);
      // --- phao đỏ trắng ---
      const bob = new THREE.Group();
      const top = new THREE.Mesh(geos().sph, gloss(0xff4d4d)); top.scale.set(0.13, 0.13, 0.13); top.position.y = 0.05; bob.add(top);
      const bot = new THREE.Mesh(geos().sph, gloss(0xffffff)); bot.scale.set(0.125, 0.11, 0.125); bot.position.y = -0.03; bob.add(bot);
      const ant = new THREE.Mesh(geos().cyl, gloss(col)); ant.scale.set(0.014, 0.2, 0.014); ant.position.y = 0.22; bob.add(ant);
      const antTip = new THREE.Mesh(geos().sph, gloss(col)); antTip.scale.setScalar(0.035); antTip.position.y = 0.33; bob.add(antTip);
      bob.userData.noShadow = true;
      bob.visible = false;
      g.add(bob);
      // dấu "!" nảy trên phao khi cá cắn
      const { tex, aspect } = textTexture('!', { font: '800 120px "Baloo 2", sans-serif', color: '#ffffff', bg: '#ff3d6e', pad: 22, radius: 70, w: 150, h: 150 });
      const bang = new THREE.Sprite(om(bendMaterial(new THREE.SpriteMaterial({ map: tex, depthWrite: false, depthTest: false, toneMapped: false }))));
      mats.push(tex);
      bang.scale.set(0.9 * aspect, 0.9, 1); bang.visible = false; bang.renderOrder = 9;
      g.add(bang);
      // --- đường ngắm: hàng chấm trên mặt nước khi bé giơ cần ---
      const dots = [];
      const dmat = om(basic(col, { transparent: true, opacity: 0.75, depthWrite: false }));
      for (let k = 0; k < 9; k++) {
        const d = new THREE.Mesh(this.dotGeo, dmat);
        d.rotation.x = -Math.PI / 2; d.userData.noShadow = true; d.renderOrder = 3; d.visible = false;
        g.add(d);
        dots.push(d);
      }
      // --- bóng cá ---
      const shadows = Pl.fish.map(() => {
        const s = new THREE.Mesh(this.shadowGeo.fish, om(basic(0x0e3f63, { transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide })));
        s.userData.noShadow = true; s.renderOrder = 3; s.visible = false;
        g.add(s);
        return { m: s, a: 0, ref: null };
      });
      this.rigs.push({
        i, P: Pl, ch, col, g, rod, segs, tip, crank, line, lineGeo, bob, bang, dots, shadows, mats, NP,
        hand: -1, phi: 0.9, bend: 0, crankA: 0, bobY: 0, sag: 0.4, tipW: new THREE.Vector3(), lureW: new THREE.Vector3(Pl.x0, 1, -1),
        castT: 9, hookT: 9, show: null, arm: -0.9, duo,
      });
    });
  }

  // gắn cần vào tay đang cầm (tay bên phải màn hình ↔ tay số 0 của nhân vật quay lưng)
  _hold(r, hand) {
    if (r.hand === hand) return;
    r.hand = hand;
    const ch = r.ch;
    if (r.rod.parent) r.rod.parent.remove(r.rod);
    if (ch.arms) {
      const k = hand ? 0 : 1, s = k ? 1 : -1;
      ch.arms[k].add(r.rod);
      r.rod.position.set(0.06 * s, -0.31, 0.03);
      r.armK = k;
    } else { // nhân vật làm từ ảnh: cần gắn cạnh thân
      ch.pivot.add(r.rod);
      r.rod.position.set(hand ? 0.42 : -0.42, 0.7, -0.05);
      r.armK = -1;
    }
  }

  onEvent(e) {
    const r = this.rigs[e.p];
    if (!r) return;
    const L = r.P.lure;
    switch (e.t) {
      case 'cast': r.castT = 0; break;
      case 'plop': this.splash(L.x, L.z, 10, 0.8); break;
      case 'nibble': this.ripple(L.x, L.z, 0.7, 0.7); break;
      case 'bite': this.splash(L.x, L.z, 8, 0.7); break;
      case 'hooked': r.hookT = 0; this.splash(L.x, L.z, 16, 1.1); break;
      case 'run': this.splash(L.x, L.z, 12, 1); break;
      case 'strain': this.splash(L.x, L.z, 12, 1); break;
      case 'snap': this.splash(L.x, L.z, 18, 1.2); break;
      case 'missed': case 'early': this.ripple(L.x, L.z, 1.6, 1.0); break;
      case 'catch': {
        this.splash(L.x, L.z, 26, 1.4);
        if (r.show) r.g.remove(r.show.m);
        const m = this.fishModel(e.fish.id);
        const len = showLen(e.fish.cm);
        m.scale.setScalar(len);
        r.g.add(m);
        r.show = { m, t: 0, x0: L.x, z0: L.z, len, fish: e.fish };
        break;
      }
      default: break;
    }
  }

  // inp[i]: { up, aim, reel, hand, lift (0..1: tay thật của bé giơ cao tới đâu, null nếu không có) } · trả về tư thế cho nhân vật
  update(dt, time, inp, cam) {
    const poses = [];
    for (const g of this.rings) {
      if (g.life <= 0) continue;
      g.t += dt;
      const u = g.t / g.life;
      if (u >= 1) { g.life = 0; g.m.visible = false; continue; }
      const s = lerp(g.r0, g.r1, 1 - (1 - u) * (1 - u));
      g.m.scale.set(s, s, 1);
      g.m.material.opacity = 0.75 * (1 - u);
    }
    for (const r of this.rigs) {
      const Pl = r.P, c = inp[r.i] || {}, ph = Pl.phase;
      r.castT += dt; r.hookT += dt;
      this._hold(r, c.hand == null ? 1 : c.hand);
      // --- tư thế tay cầm cần (ax: âm = đưa ra trước, -3 = giơ thẳng lên) và góc cần so với mặt ngang ---
      let ax = -0.95, phi = 0.9, bend = 0, other = { ax: -0.2, az: 0.12 }, mouth = 'grin', eyes = 'open', lean = 0, by = 0;
      if (ph === 'ready') {
        if (c.up) { ax = -2.75; phi = 1.95; mouth = 'open'; }
        if (c.lift != null) ax = lerp(-0.7, -2.9, clamp(c.lift, 0, 1));
        lean = -(c.aim || 0) * 0.12;
      } else if (ph === 'fly') { ax = -1.25; phi = r.castT < 0.22 ? 0.25 : 0.55; mouth = 'wide'; }
      else if (ph === 'wait') { ax = -1.0; phi = 0.62; if (Pl.target && Pl.target.st === 'nibble') mouth = 'o'; }
      else if (ph === 'bite') { ax = -1.05; phi = 0.4 + Math.sin(time * 30) * 0.05; bend = 0.25; mouth = 'o'; }
      else if (ph === 'fight') {
        const run = Pl.run && Pl.run.t >= 0;
        ax = r.hookT < 0.35 ? -2.3 : -1.55; phi = r.hookT < 0.35 ? 1.5 : 1.12 + (run ? 0.1 : 0);
        bend = 0.25 + Pl.tension * 0.9 + (run ? 0.25 + Math.sin(time * 22) * 0.08 : 0);
        r.crankA += dt * (c.reel || 0) * 16;
        other = { ax: -1.25 + Math.sin(r.crankA) * 0.22, az: -0.32 + Math.cos(r.crankA) * 0.16 };
        mouth = run ? 'o' : 'open';
        lean = run ? Pl.run.dir * 0.1 : 0;
        by = -0.04;
      } else if (ph === 'show') { ax = -1.9; phi = 1.35; other = { ax: -0.2, az: 2.3 + Math.sin(time * 9) * 0.2 }; mouth = 'wide'; eyes = 'happy'; by = Math.max(0, Math.sin(time * 9)) * 0.12; }
      else if (ph === 'lost') { ax = -0.8; phi = 0.8; mouth = 'o'; }
      else if (ph === 'end') { ax = -0.9; phi = 1.3; }
      r.phi = damp(r.phi, phi, ph === 'fly' && r.castT < 0.3 ? 26 : 10, dt);
      r.bend = damp(r.bend, bend, 9, dt);
      r.crank.rotation.x = r.crankA;
      const armRot = r.armK >= 0 ? r.ch.arms[r.armK].rotation.x : -1.0;
      r.rod.rotation.x = r.armK >= 0 ? Math.PI / 2 - r.phi - armRot : r.phi - Math.PI / 2; // nhân vật từ ảnh không quay lưng được: cần chĩa ra xa camera
      for (let k = 1; k < r.segs.length; k++) r.segs[k].rotation.x = r.bend * 0.3;
      const q = { by, bz: lean, ll: 0, rl: 0, hx: ph === 'wait' ? 0.05 : 0, mouth, eyes, k: 1.5, azL: 0.12, azR: 0.12 };
      if (r.armK === 0) { q.axL = ax; q.axR = other.ax; q.azR = other.az; } else { q.axR = ax; q.axL = other.ax; q.azL = other.az; }
      poses.push(q);

      // --- đầu cần, phao, dây ---
      r.ch.root.updateMatrixWorld(true);
      r.tip.getWorldPosition(r.tipW);
      const L = Pl.lure, wy = PG.water;
      const lw = r.lureW;
      let showBob = false, sag = 0.5, bobDip = 0;
      if (ph === 'fly') {
        const f = Pl.fly, u = clamp(Pl.t / f.dur, 0, 1);
        const hgt = 1.4 + 2.6 * Pl.pow;
        lw.set(lerp(r.tipW.x, f.x1, u), lerp(r.tipW.y, wy + 0.05, u) + 4 * hgt * u * (1 - u), lerp(r.tipW.z, f.z1, u));
        showBob = true; sag = 0.15;
      } else if (ph === 'wait' || ph === 'bite') {
        const T = Pl.target;
        if (ph === 'bite') bobDip = 0.2 + Math.sin(time * 26) * 0.03;
        else if (T && T.st === 'nibble' && T.dip > 0) bobDip = 0.09 * Math.sin((T.dip / 0.35) * Math.PI);
        lw.set(L.x, wy + 0.05 + Math.sin(time * 2.3 + r.i) * 0.015 - bobDip, L.z);
        showBob = true; sag = ph === 'bite' ? 0.1 : 0.55;
      } else if (ph === 'fight') {
        lw.set(L.x, wy - 0.05, L.z);
        sag = 0.02;
        if (Math.random() < dt * (Pl.run && Pl.run.t >= 0 ? 9 : 2.5)) this.ripple(L.x + (Math.random() - 0.5) * 0.4, L.z + (Math.random() - 0.5) * 0.4, 0.9, 0.8);
        if (Pl.run && Pl.run.t >= 0 && Math.random() < dt * 7) this.fx.puffs.emit(3, { x: L.x, y: wy + 0.1, z: L.z, spread: 0.3, speed: 2.2, up: 2.6, life: 0.5, size: 0.24, gravity: 9, colors: [0xffffff, 0xd9f7ff] });
      } else if (ph === 'show' && r.show) {
        lw.copy(r.show.m.position); lw.y += r.show.len * 0.35;
        sag = 0.02;
      } else { // mồi treo ở đầu cần
        lw.set(r.tipW.x, r.tipW.y - 0.5, r.tipW.z);
        sag = 0;
      }
      r.sag = damp(r.sag, sag, 6, dt);
      const dist = Math.hypot(lw.x - Pl.x0, lw.z);
      r.bob.visible = showBob;
      if (showBob) { r.bob.position.copy(lw); r.bob.scale.setScalar(1 + dist * 0.1); r.bob.rotation.z = ph === 'bite' ? Math.sin(time * 24) * 0.35 : Math.sin(time * 1.7) * 0.08; }
      r.bang.visible = ph === 'bite';
      if (ph === 'bite') { const s = 0.9 + dist * 0.07 + Math.abs(Math.sin(time * 10)) * 0.25; r.bang.scale.set(s, s, 1); r.bang.position.set(L.x, wy + 1.0 + dist * 0.05, L.z); }
      this._line(r, cam, lw, ph);

      // --- đường ngắm khi giơ cần ---
      const aiming = ph === 'ready' && !!c.up;
      for (let k = 0; k < r.dots.length; k++) {
        const d = r.dots[k];
        d.visible = aiming;
        if (!aiming) continue;
        const ang = clamp(c.aim || 0, -1, 1) * POND.maxAng, dd = POND.near + ((POND.far - POND.near) * k) / (r.dots.length - 1);
        const x = clamp(Pl.x0 + Math.sin(ang) * dd, Pl.zone[0] + 0.3, Pl.zone[1] - 0.3);
        const pulse = 0.5 + 0.5 * Math.sin(time * 6 - k * 0.8);
        d.position.set(x, wy + 0.025, -Math.cos(ang) * dd);
        d.scale.setScalar((0.16 + dd * 0.016) * (0.8 + 0.4 * pulse));
      }

      // --- bóng cá ---
      Pl.fish.forEach((f, k) => {
        const s = r.shadows[k];
        if (!s) return;
        if (s.ref !== f) { s.ref = f; s.a = 0; s.m.geometry = f.sp.junk || f.sp.chest ? this.shadowGeo.blob : this.shadowGeo.fish; }
        const vis = f.st !== 'gone';
        s.a = damp(s.a, vis ? (f.st === 'hooked' ? 0.5 : 0.36) : 0, vis ? 2.5 : 8, dt);
        s.m.visible = s.a > 0.02;
        if (!s.m.visible) return;
        const len = shadowLen(f.cm), wig = Math.sin(time * (f.st === 'swim' ? 5 : 11) + f.wob) * (f.st === 'swim' ? 0.12 : 0.3);
        s.m.position.set(f.x, wy + 0.012, f.z); // vẽ sát mặt nước cho dễ thấy, trông như bóng cá bơi bên dưới
        s.m.rotation.y = f.hd + wig;
        s.m.scale.set(len * (1 + 0.1 * Math.sin(time * 5 + f.wob)), 1, len);
        s.m.material.opacity = s.a;
      });

      // --- cá vừa câu được: nhảy khỏi mặt nước, bay tới trước mặt bé ---
      if (r.show) {
        const S = r.show;
        S.t += dt;
        // khoe cá ngay trước camera: 1 bé thì bên phải màn hình, 2 bé thì mỗi bé một bên
        cam.getWorldDirection(_dir);
        _right.crossVectors(_dir, _up).normalize();
        const side = r.duo ? (r.i ? 1 : -1) * 1.5 : 0.85;
        const tx = cam.position.x + _dir.x * 3.3 + _right.x * side, ty = cam.position.y + _dir.y * 3.3 + (r.duo ? -0.25 : 0.2), tz = cam.position.z + _dir.z * 3.3 + _right.z * side;
        const u = clamp(S.t / 0.6, 0, 1), e = 1 - (1 - u) * (1 - u);
        const m = S.m;
        m.position.set(lerp(S.x0, tx, e), lerp(wy, ty, e) + 1.2 * 4 * u * (1 - u) * 0.5 + (u >= 1 ? Math.sin(time * 3) * 0.05 : 0), lerp(S.z0, tz, e));
        m.rotation.set(u < 1 ? -1.2 * (1 - u) : Math.sin(time * 12) * 0.12, Math.PI / 2 + Math.sin(time * 1.6) * 0.5 + (u < 1 ? u * 6 : 0), 0);
        let k = S.len;
        if (ph !== 'show') { S.out = (S.out || 0) + dt; k = S.len * Math.max(0, 1 - S.out / 0.35); m.position.y -= S.out * 2; }
        m.scale.setScalar(k);
        if (S.out > 0.35) { r.g.remove(m); r.show = null; }
      }
    }
    return poses;
  }

  // dây câu: cong võng nhẹ từ đầu cần tới phao
  _line(r, cam, lw, ph) {
    const pos = r.lineGeo.attributes.position, n = r.NP;
    const a = r.tipW, b = lw;
    const wy = PG.water + 0.02;
    const hw = 0.012;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1);
      _v.lerpVectors(a, b, u);
      _v.y -= r.sag * 4 * u * (1 - u) * (0.6 + 0.4 * u);
      if (ph !== 'fly' && ph !== 'ready' && ph !== 'show' && _v.y < wy && u < 0.98) _v.y = wy;
      _a.subVectors(b, a).normalize();
      _b.subVectors(cam.position, _v);
      _side.crossVectors(_a, _b).normalize().multiplyScalar(hw * (1 + _b.length() * 0.12));
      pos.setXYZ(k * 2, _v.x - _side.x, _v.y - _side.y, _v.z - _side.z);
      pos.setXYZ(k * 2 + 1, _v.x + _side.x, _v.y + _side.y, _v.z + _side.z);
    }
    pos.needsUpdate = true;
  }
}
