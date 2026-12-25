// Vẽ đường trượt của màn Núi Tuyết (bản 2.6): cổng cờ, sao, người tuyết, cây thông, khúc gỗ, ụ tuyết, ụ nhảy, cổng xuất phát /
// về đích, bục nhận giải. Mọi thứ tự thiết kế. Có cùng "mặt ngoài" với RaceView (setTheme, setRace, update, clear, start, podium…)
// để main.js dùng chung phần chuẩn bị, đếm ngược và nhận giải của các màn đua.
// Vật trên đường nhiều nên chỉ vẽ đoạn quanh các bé (từ sau lưng 16 m tới trước mặt 150 m), mỗi loại một lệnh vẽ (InstancedMesh).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, basic, bendMaterial, shade, lumpy, merged, starGeometry, blobTexture, shadowize, hi } from './materials.js';
import { Glows } from './fx.js';
import { P, bake } from './characters.js';
import { pineObstacleGeo } from './snow.js';
import { SKI, SKI_THINGS } from './ski.js';

const GATE_COL = [0xff4d4d, 0x2f7bff]; // cổng nằm bên trái đường: cờ đỏ · bên phải: cờ xanh (bé nhìn màu là biết lượn về bên nào)
const GOT = 0xffc83d, MISS = 0xb7c2d6, RAMP_COL = 0xff9f1c, SNOW = 0xf6faff;
const AHEAD = 150, BEHIND = 16;
const ARC_T = [0.3, 0.45, 0.6, 0.75, 0.9]; // chùm sao sau ụ nhảy: 5 ngôi nằm dọc đường bay (giây sau khi rời mép ụ)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

// Một loại vật vẽ hàng loạt: mỗi khung hình ghi lại các bản đang nằm trong tầm nhìn
class Pack {
  constructor(parent, geo, mat, max, { cast = true } = {}) {
    const m = (this.mesh = new THREE.InstancedMesh(geo, mat, max));
    m.frustumCulled = false;
    m.count = 0;
    if (!cast) m.userData.noCast = true;
    parent.add(m);
    this.max = max; this.n = 0;
  }
  begin() { this.n = 0; }
  // vị trí, xoay (rx, ry, rz), co giãn (sx, sy, sz), màu (hex hoặc null)
  add(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, color = null) {
    if (this.n >= this.max) return;
    _e.set(rx, ry, rz, 'YXZ');
    this.mesh.setMatrixAt(this.n, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e), _s.set(sx, sy, sz)));
    if (color != null) this.mesh.setColorAt(this.n, _c.setHex(color));
    this.n++;
  }
  commit() {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// biểu tượng "bật nhảy": vòng tròn xanh lá, mũi tên trắng chỉ lên (giống các màn đua để bé nhận ra ngay)
function jumpIcon() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
  c.fillStyle = '#35c46a'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill();
  c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(64, 96); c.lineTo(64, 40); c.stroke();
  c.beginPath(); c.moveTo(64, 22); c.lineTo(88, 54); c.lineTo(40, 54); c.closePath(); c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// vạch dưới chân cổng: thanh bo tròn, giữa sáng hơn, có ba mũi tên chỉ tới trước
function stripTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 64;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
  c.fillStyle = g;
  c.beginPath(); c.roundRect(4, 14, 248, 36, 18); c.fill();
  c.strokeStyle = 'rgba(255,255,255,1)'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const x of [92, 128, 164]) { c.beginPath(); c.moveTo(x - 11, 40); c.lineTo(x, 24); c.lineTo(x + 11, 40); c.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- hình khối ----------
function poleGeo() {
  const cyl = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 10), knob = new THREE.SphereGeometry(0.12, 12, 8);
  const g = merged([[cyl, [0, 1.3, 0], 1], [knob, [0, 2.65, 0], 1]]);
  cyl.dispose(); knob.dispose();
  return g;
}
// lá cờ đuôi nheo: gắn ở cột (x = 0), chĩa sang +x
function flagGeo() {
  const sh = new THREE.Shape();
  sh.moveTo(0, 2.56); sh.lineTo(1.28, 2.2); sh.lineTo(0, 1.84); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: false });
  g.translate(0, 0, -0.012);
  g.deleteAttribute('uv');
  return g;
}
function snowmanGeo() {
  const sph = new THREE.SphereGeometry(1, hi() ? 20 : 12, hi() ? 14 : 9), cone = new THREE.ConeGeometry(1, 1, 8, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14);
  const ring = new THREE.TorusGeometry(0.33, 0.09, 8, 16), box = new THREE.BoxGeometry(1, 1, 1);
  ring.rotateX(Math.PI / 2);
  const noseG = cone.clone(); noseG.rotateX(Math.PI / 2); // mũi cà rốt chĩa về phía bé đang trượt tới (+z)
  const DARK = 0x39304a;
  const parts = [
    P(sph, SNOW, [0, 0.52, 0], [0.64, 0.56, 0.62], null, 0.76, 1.03),
    P(sph, SNOW, [0, 1.3, 0], [0.43, 0.41, 0.42], null, 0.8, 1.03),
    P(ring, 0xff4d4d, [0, 0.99, 0], 1, null, 0.85, 1.05),
    P(box, 0xff4d4d, [0.24, 0.8, 0.3], [0.13, 0.36, 0.07], [0.15, 0, -0.12], 0.85, 1.02),
    P(noseG, 0xff8a2a, [0, 1.29, 0.56], [0.075, 0.075, 0.36], null, 0.9, 1.05),
    P(cyl, 0x3d8bfd, [0, 1.84, 0], [0.27, 0.36, 0.27], null, 0.8, 1.05),
    P(cyl, 0x3d8bfd, [0, 1.67, 0], [0.42, 0.05, 0.42], null, 0.85, 1.05),
    P(cyl, 0xffd23f, [0, 1.73, 0], [0.285, 0.08, 0.285], null, 0.9, 1.02),
    P(cyl, 0x8a5a3a, [0.78, 0.98, 0], [0.035, 0.62, 0.035], [0, 0, -1.05], 1, 1),
    P(cyl, 0x8a5a3a, [-0.78, 0.98, 0], [0.035, 0.62, 0.035], [0, 0, 1.05], 1, 1),
  ];
  for (const s of [-1, 1]) parts.push(P(sph, DARK, [0.15 * s, 1.41, 0.37], 0.055, null, 1, 1));
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.3; parts.push(P(sph, DARK, [Math.sin(a) * 0.2, 1.17 - Math.cos(a) * 0.05 + 0.03, 0.385 - Math.abs(a) * 0.03], 0.03, null, 1, 1)); }
  for (const y of [0.76, 0.5]) parts.push(P(sph, DARK, [0, y, y > 0.6 ? 0.56 : 0.61], 0.055, null, 1, 1));
  const g = bake(parts);
  for (const x of [sph, cone, cyl, ring, box, noseG]) x.dispose();
  return g;
}
// khúc gỗ phủ tuyết nằm ngang đường (dài 3,2 m)
function logGeo() {
  const cyl = new THREE.CylinderGeometry(1, 1, 1, hi() ? 16 : 10), lump = lumpy(71, 1, 0.16);
  const side = cyl.clone(); side.rotateZ(Math.PI / 2);
  const parts = [
    P(side, 0x9a6a42, [0, 0.25, 0], [3.2, 0.25, 0.25], null, 0.72, 1.05),
    P(side, 0xe9c99c, [1.605, 0.25, 0], [0.02, 0.19, 0.19], null, 1, 1),
    P(side, 0xe9c99c, [-1.605, 0.25, 0], [0.02, 0.19, 0.19], null, 1, 1),
    P(side, SNOW, [0, 0.4, 0], [3.0, 0.14, 0.22], null, 0.9, 1.02),
    P(lump, SNOW, [-0.9, 0.5, 0.02], [0.34, 0.14, 0.26], null, 0.88, 1.02),
    P(lump, SNOW, [0.7, 0.5, -0.02], [0.4, 0.15, 0.27], null, 0.88, 1.02),
    P(cyl, 0x8a5a3a, [0.35, 0.47, 0.08], [0.045, 0.3, 0.045], [0.5, 0, -0.3], 0.9, 1),
  ];
  const g = bake(parts);
  cyl.dispose(); lump.dispose(); side.dispose();
  return g;
}
// ụ nhảy: nêm băng xanh cong dần lên, hai thành bên màu cam, ba mũi tên vàng chỉ lên dốc (nhìn là biết "lao lên đây"). Gốc toạ độ
// ở chân mép ụ; thân ụ nằm về phía +z (phía bé trượt tới).
function rampGeo(w, len, hgt) {
  const slab = (depth) => {
    const sh = new THREE.Shape();
    sh.moveTo(len, 0); sh.quadraticCurveTo(len * 0.38, hgt * 0.1, 0, hgt); sh.lineTo(-0.35, hgt * 0.82); sh.lineTo(-0.5, 0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 10 });
    g.rotateY(-Math.PI / 2); // trục hình vẽ → z, chiều đùn → −x
    g.translate(depth / 2, 0, 0);
    g.deleteAttribute('uv');
    return g;
  };
  const wedge = slab(w), rail = slab(0.2);
  const tri = new THREE.Shape();
  tri.moveTo(0, -0.42); tri.lineTo(0.62, 0.3); tri.lineTo(0.2, 0.3); tri.lineTo(0.2, 0.62); tri.lineTo(-0.2, 0.62); tri.lineTo(-0.2, 0.3); tri.lineTo(-0.62, 0.3); tri.closePath();
  const arrow = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false });
  arrow.rotateX(-Math.PI / 2); // nằm phẳng, mũi tên chỉ về −z... (y của hình vẽ → −z)
  arrow.rotateY(Math.PI);
  arrow.deleteAttribute('uv');
  // độ cao và độ nghiêng của mặt dốc tại z (mặt nêm là đường cong bậc hai: tìm tham số t ứng với z rồi tính y)
  const yAt = (z) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const t = (a + b) / 2; if ((1 - t) * (1 - 0.24 * t) * len > z) a = t; else b = t; } const t = (a + b) / 2; return hgt * (2 * (1 - t) * t * 0.1 + t * t); };
  const at = (z) => { const y = yAt(z), y2 = yAt(z - 0.1); return [y, Math.atan2(y2 - y, 0.1)]; };
  const parts = [P(wedge, 0x8fcbff, [0, 0, 0], 1, null, 0.8, 1.06), P(rail, RAMP_COL, [w / 2, 0, 0], [1, 1.08, 1.01], null, 0.85, 1.05), P(rail, RAMP_COL, [-w / 2, 0, 0], [1, 1.08, 1.01], null, 0.85, 1.05)];
  for (const z of [len * 0.74, len * 0.47, len * 0.2]) { const [y, a] = at(z); parts.push(P(arrow, 0xffd23f, [0, y + 0.035, z], [1.3, 1, 1.15], [a, 0, 0], 1, 1)); }
  const g = bake(parts);
  wedge.dispose(); rail.dispose(); arrow.dispose();
  return g;
}

export class SkiView {
  constructor(world) {
    this.world = world;
    this.scene = world.scene;
    this.group = new THREE.Group(); // vật vẽ hàng loạt (đổi theo từng khung hình)
    this.static = new THREE.Group(); // cổng xuất phát, đích, bục nhận giải
    this.scene.add(this.group, this.static);
    this.owned = [];
    this.icons = [];
    this.theme = null;
    this.race = null;
    this.start = new THREE.Group(); // (để main.js bật / tắt được ngay cả khi chưa dựng đường)
    this.podium = new THREE.Group();
    this.podiumHeights = [1.1, 0.75, 0.5, 0];
    this.podiumX = [0, -1.9, 1.9, 3.7];
    this.banners = [];
    this.setActive(false);
  }

  own(x) { this.owned.push(x); return x; }
  setActive(on) { this.group.visible = on; this.static.visible = on; }

  // Đổi chủ đề / mức đồ hoạ: dựng lại hình khối và vật liệu
  setTheme(theme) {
    this.theme = theme;
    for (const c of [...this.group.children]) this.group.remove(c);
    for (const c of [...this.static.children]) this.static.remove(c);
    for (const o of this.owned) if (o && o.dispose) o.dispose();
    this.owned = []; this.icons = [];
    if (this.glow) this.glow.dispose();
    this.packs = null; this.glow = null;
    if (!theme || !theme.ski) { this.setActive(false); return; }
    this.setActive(true);
    const G = this.group, high = hi();
    const vc = soft(0xffffff, { vc: true, rough: 0.78 });
    const stripTex = this.own(stripTexture());
    this.iconTex = this.own(jumpIcon());
    this.shadowMat = this.own(basic(0xffffff, { map: this.own(blobTexture('rgba(30,50,110,0.4)')), transparent: true, depthWrite: false, opacity: high ? 0.55 : 1 }));
    const flat = (g) => { g.rotateX(-Math.PI / 2); return g; };
    this.packs = {
      pole: new Pack(G, this.own(poleGeo()), gloss(0xffffff, { rough: 0.3 }), 96),
      flag: new Pack(G, this.own(flagGeo()), soft(0xffffff, { rough: 0.55, side: THREE.DoubleSide }), 96),
      strip: new Pack(G, this.own(flat(new THREE.PlaneGeometry(1, 1))), this.own(basic(0xffffff, { map: stripTex, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), 40, { cast: false }),
      star: new Pack(G, starGeometry(), gloss(theme.star[0], { emissive: theme.star[1], emissiveIntensity: 0.35 }), 200), // (hình ngôi sao dùng chung cả game: không huỷ ở đây)
      ramp: new Pack(G, this.own(rampGeo(3.4, 5, 1.15)), vc, 8),
      snowman: new Pack(G, this.own(snowmanGeo()), vc, 16),
      tree: new Pack(G, this.own(pineObstacleGeo(high ? 12 : 8)), vc, 16),
      log: new Pack(G, this.own(logGeo()), vc, 16),
      mogul: new Pack(G, this.own(shade(lumpy(72, high ? 2 : 1, 0.12), 0.62, 1.04)), soft(0xb4d8ff, { vc: true, rough: 0.7 }), 16), // ụ tuyết ngả xanh băng cho nổi trên nền tuyết trắng
      blob: new Pack(G, this.own(flat(new THREE.PlaneGeometry(1, 1))), this.shadowMat, 48, { cast: false }),
    };
    this.packs.strip.mesh.renderOrder = 1;
    this.packs.blob.mesh.renderOrder = 1;
    this.packs.blob.mesh.userData.noShadow = true;
    this.packs.strip.mesh.userData.noShadow = true;
    shadowize(G);
    this.glow = new Glows(G, 120);
    if (this.race) this.setRace(this.race);
  }

  // Dựng phần cố định của một lượt: cổng xuất phát, đích, bục nhận giải
  setRace(ski) {
    this.race = ski && ski.ski ? ski : null;
    for (const c of [...this.static.children]) this.static.remove(c);
    this.start = new THREE.Group();
    this.podium = new THREE.Group();
    this.banners = [];
    if (!this.race || !this.packs) return;
    const w = this.world, th = this.theme, half = w.halfW, full = half * 2;
    const T = ski.tracks;
    this.g0 = 0; this.s0 = 0; this.t0 = 0; this.r0 = 0;
    // trạng thái đã thấy lần trước + lúc đổi trạng thái (để làm hoạt cảnh): cổng, vật cản
    this.gSt = ski.gates.map(() => [0, 0]); this.gT = ski.gates.map(() => [-9, -9]);
    this.tSt = ski.things.map(() => [0, 0]); this.tT = ski.things.map(() => [-9, -9]);
    const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(this.own(geo), mat); m.position.set(x, y, z); return m; };
    const flatM = (wd, dp, mat, y, z) => { const m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(wd, dp)), mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.userData.noCast = true; return m; };
    const post = (x, z, hgt, colA, colB) => {
      const g = new THREE.Group();
      const n = 5, seg = hgt / n;
      for (let i = 0; i < n; i++) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, seg, 14), gloss(i % 2 ? colB : colA, { rough: 0.3 }), 0, seg * (i + 0.5), 0));
      g.add(mesh(new THREE.SphereGeometry(0.3, 18, 12), gloss(0xffd23f, { rough: 0.2 }), 0, hgt + 0.12, 0));
      g.add(mesh(shade(lumpy(73, 1, 0.14), 0.8, 1.02), soft(SNOW, { vc: true, rough: 0.9 }), 0, 0.06, 0)).scale.set(0.55, 0.26, 0.55);
      g.position.set(x, 0, z);
      return g;
    };
    // --- xuất phát: hai cột sọc đỏ trắng, băng rôn, vạch xanh trên tuyết ---
    const st = this.start;
    st.add(flatM(full, 0.45, this.own(basic(0x2f7bff, { transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), 0.03, -0.4));
    for (const s of [-1, 1]) st.add(post(s * (half + 0.9), -0.4, 5.4, 0xff4d4d, 0xffffff));
    const sb = w.makeBanner('XUẤT PHÁT', Math.min(full - 0.6, 6.4 + (T - 1) * 3), th.banner[0]);
    sb.position.set(0, 4.9, -0.4);
    st.add(sb);
    this.banners.push(sb);
    this.static.add(shadowize(st));
    // --- về đích: vạch ca rô, cổng hai cột sọc xanh trắng, băng rôn, bóng bay ---
    const fin = new THREE.Group();
    fin.position.z = -ski.length;
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 64;
    const c = cv.getContext('2d');
    for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#24407a' : '#ffffff'; c.fillRect(x * 32, y * 32, 32, 32); }
    const ct = this.own(new THREE.CanvasTexture(cv)); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = THREE.RepeatWrapping; ct.repeat.x = T * 1.5;
    fin.add(flatM(full, 1.8, this.own(basic(0xffffff, { map: ct, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), 0.03, 0));
    for (const s of [-1, 1]) fin.add(post(s * (half + 0.9), 0, 6.2, 0x2f7bff, 0xffffff));
    const beam = mesh(new RoundedBoxGeometry(full + 2.4, 0.5, 0.5, 3, 0.2), gloss(0xff4d4d, { rough: 0.3 }), 0, 6.1, 0);
    fin.add(beam);
    const fb = w.makeBanner('VỀ ĐÍCH', 6.4 + (T - 1) * 2, th.banner[1]);
    fb.position.set(0, 5.1, 0.3);
    fin.add(fb);
    this.banners.push(fb);
    const bg = this.own(new THREE.SphereGeometry(0.5, 20, 14));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(bg, gloss(th.balloons[(i * 2 + (s > 0 ? 1 : 0)) % th.balloons.length], { rough: 0.16 }));
      b.scale.set(1, 1.2, 1);
      b.position.set(s * (half + 2.2 + (i % 2) * 0.8), 2.4 + i * 0.55, (i - 2) * 0.5);
      fin.add(b);
    }
    this.static.add(shadowize(fin));
    this.finish = fin;
    // --- bục nhận giải (dùng ở màn hình kết quả) ---
    const pod = this.podium;
    pod.position.z = -ski.length - SKI.podium;
    [[0, 1.1, 0xffd23f], [-1.9, 0.75, 0xd9e3f0], [1.9, 0.5, 0xffb27a]].forEach(([x, h, col]) => {
      pod.add(mesh(new RoundedBoxGeometry(1.8, h + 0.3, 1.6, hi() ? 4 : 2, 0.12), gloss(col, { rough: 0.3, metal: 0.25 }), x, h / 2 - 0.15, 0));
    });
    this.static.add(shadowize(pod));
  }

  _icon(i) {
    let sp = this.icons[i];
    if (!sp) {
      sp = new THREE.Sprite(bendMaterial(new THREE.SpriteMaterial({ map: this.iconTex, depthTest: false, transparent: true, toneMapped: false })));
      sp.renderOrder = 5;
      this.group.add(sp);
      this.icons.push(sp);
    }
    sp.visible = true;
    return sp;
  }

  update(dt, ski, time) {
    const K = this.packs;
    if (!K || !ski || !ski.ski) return;
    for (const k in K) K[k].begin();
    this.glow.begin();
    const tx = this.world.trackX, T = ski.tracks, Pl = ski.players;
    let dMin = 1e9, dMax = -1e9;
    for (const P_ of Pl) { dMin = Math.min(dMin, P_.d); dMax = Math.max(dMax, P_.d); }
    const lo = dMin - BEHIND, hiD = dMax + AHEAD;
    const starC = this.theme.star[0];
    let iconN = 0;

    // ----- cổng cờ -----
    const gates = ski.gates;
    for (; this.g0 < gates.length && gates[this.g0].d < lo; this.g0++);
    for (let k = this.g0; k < gates.length && gates[k].d < hiD; k++) {
      const g = gates[k], z = -g.d, hw = g.w / 2;
      for (let t = 0; t < T; t++) {
        const st = g.got[t];
        if (st !== this.gSt[k][t]) { this.gSt[k][t] = st; this.gT[k][t] = time; }
        const ft = time - this.gT[k][t]; // giây kể từ lúc bé qua / hụt cổng
        const col = st === 1 ? GOT : st < 0 ? MISS : GATE_COL[g.side];
        const cx = tx[t] + g.x;
        // qua cổng: cờ phồng lên; sau đó (cả khi hụt) cổng thu nhỏ rồi biến mất trước khi camera lướt tới, khỏi che màn hình
        const pop = st === 1 ? 1 + 0.4 * Math.max(0, 1 - ft / 0.3) : 1;
        const keep = st === 0 ? 1 : Math.max(0, Math.min(1, 1 - (ft - 0.3) / 0.22));
        if (keep > 0.01) for (const s of [-1, 1]) {
          const flut = Math.sin(time * 5 + k * 1.7 + s) * 0.22;
          K.pole.add(cx + s * hw, 0, z, 0, 0, 0, keep, keep, keep, col);
          K.flag.add(cx + s * hw, 2.6 * (keep - 1), z, 0, (s > 0 ? Math.PI : 0) + flut, 0, pop * keep, 1, pop * keep, col); // cờ chĩa vào giữa cổng
        }
        if (st === 0) {
          K.strip.add(cx, 0.03, z, 0, 0, 0, g.w - 0.5, 1, 0.9, GATE_COL[g.side]);
          const sy = 1.35 + Math.sin(time * 2.4 + k) * 0.12;
          K.star.add(cx, sy, z, 0, time * 2.2 + k, 0, 0.92);
          this.glow.add(cx, sy, z, starC, 2.6, 0.3);
        } else if (st === 1 && ft < 0.5) {
          const u = ft / 0.5; // vạch chuyển vàng, loang rộng ra rồi tan
          K.strip.add(cx, 0.03, z, 0, 0, 0, (g.w - 0.5) * (1 + u * 0.25), 1, 0.9 * (1 - u), GOT);
        }
      }
    }

    // ----- vệt sao dẫn đường -----
    const trail = ski.trail;
    for (; this.s0 < trail.length && trail[this.s0].d < lo; this.s0++);
    for (let k = this.s0; k < trail.length && trail[k].d < hiD; k++) {
      const s = trail[k];
      for (let t = 0; t < T; t++) {
        if (s.got[t]) continue;
        K.star.add(tx[t] + s.x, s.h + Math.sin(time * 3 + k * 0.9) * 0.08, -s.d, 0, time * 2.6 + k * 0.7, 0, 0.5);
      }
    }

    // ----- ụ nhảy + chùm sao trên không -----
    const ramps = ski.ramps;
    for (; this.r0 < ramps.length && ramps[this.r0].d + 30 < lo; this.r0++);
    for (let k = this.r0; k < ramps.length && ramps[k].d - 6 < hiD; k++) {
      const r = ramps[k], z = -r.d;
      for (let t = 0; t < T; t++) {
        const cx = tx[t] + r.x;
        K.ramp.add(cx, 0, z);
        K.blob.add(cx, 0.025, z + r.len * 0.45, 0, 0, 0, r.w + 1.6, 1, r.len + 2.4);
        for (const s of [-1, 1]) { // hai lá cờ cam nhỏ hai bên mép ụ, chĩa ra ngoài
          K.pole.add(cx + s * (r.w / 2 + 0.45), 0, z + 0.2, 0, 0, 0, 1, 0.66, 1, RAMP_COL);
          K.flag.add(cx + s * (r.w / 2 + 0.45), -0.92, z + 0.2, 0, (s > 0 ? 0 : Math.PI) + Math.sin(time * 5 + k + s) * 0.22, 0, 0.7, 1, 0.7, RAMP_COL);
        }
        if (r.ring.got[t] === 0) {
          ARC_T.forEach((a, i) => {
            const y = 0.9 + SKI.rampV * a - 0.5 * SKI.grav * SKI.rampGrav * a * a;
            K.star.add(cx, y, z - r.v * a, 0, time * 2.4 + i, 0, 0.62);
            if (i === 2) this.glow.add(cx, y, z - r.v * a, starC, 4.2, 0.28);
          });
        }
      }
    }

    // ----- vật cản -----
    const things = ski.things;
    for (; this.t0 < things.length && things[this.t0].d < lo; this.t0++);
    for (let k = this.t0; k < things.length && things[k].d < hiD; k++) {
      const o = things[k], Q = SKI_THINGS[o.type], z = -o.d;
      for (let t = 0; t < T; t++) {
        const st = o.hit[t];
        if (st !== this.tSt[k][t]) { this.tSt[k][t] = st; this.tT[k][t] = time; }
        const ft = st === 1 ? time - this.tT[k][t] : -1; // giây kể từ lúc bị va
        const x = tx[t] + o.x;
        if (o.type === 'snowman') {
          const u = ft < 0 ? 0 : Math.min(1, ft / 0.35), e = 1 - (1 - u) * (1 - u);
          K.snowman.add(x, -0.25 * e, z - 0.5 * e, -1.4 * e, Math.sin(k * 3.1) * 0.3, 0, 1); // bị va: ngã ngửa ra sau
          K.blob.add(x, 0.025, z, 0, 0, 0, 2.0, 1, 1.7);
        } else if (o.type === 'tree') {
          const sh = ft < 0 ? 0 : Math.sin(ft * 30) * 0.22 * Math.exp(-ft * 4); // bị va: rung lắc rồi đứng yên
          K.tree.add(x, 0, z, 0, k * 1.3, sh, 0.62);
          K.blob.add(x, 0.025, z, 0, 0, 0, 2.2, 1, 1.9);
        } else if (o.type === 'log') {
          const b = ft < 0 ? 0 : Math.sin(Math.min(1, ft / 0.3) * Math.PI);
          K.log.add(x, b * 0.22, z, -b * 0.7, Math.sin(k * 2.3) * 0.08, 0, 1);
          K.blob.add(x, 0.025, z, 0, 0, 0, 4.0, 1, 1.3);
        } else {
          const sq = ft < 0 ? 0 : 0.3 * Math.exp(-ft * 5);
          K.mogul.add(x, 0.04, z, 0, k * 1.9, 0, Q.r * (1 + sq * 0.4), 0.46 * (1 - sq), 0.95);
          K.blob.add(x, 0.025, z, 0, 0, 0, Q.r * 2.6, 1, 2.2);
        }
        // nhắc "bật nhảy" khi bé đang lao thẳng tới khúc gỗ / ụ tuyết
        if (Q.h > 0 && st === 0 && iconN < 6) {
          const P_ = Pl[t], ahead = o.d - P_.d;
          if (ahead > 5 && ahead < 46 && Math.abs(o.x - P_.x) < Q.r + 1.6 && !P_.finished && !P_.resting) {
            const ic = this._icon(iconN++);
            const sc = 1.15 + Math.sin(time * 6) * 0.08;
            ic.position.set(x, 2.0 + Math.sin(time * 4) * 0.12, z);
            ic.scale.set(sc, sc, 1);
          }
        }
      }
    }
    for (let i = iconN; i < this.icons.length; i++) this.icons[i].visible = false;
    // bóng mềm dưới ván của từng người trượt (nền tuyết trắng nên cần bóng rõ để thấy đang chạm đất hay đang bay)
    for (const R of ski.racers) {
      if (!R.isPlayer && R.d < dMin - 0.8 && !R.finished) continue; // (bạn thú tụt sau lưng bé đã được ẩn đi)
      const sk = Math.max(0.45, 1 - R.y * 0.12);
      K.blob.add(tx[R.track] + R.x, 0.022, -R.d + 0.05, 0, 0, 0, 1.9 * sk, 1, 2.5 * sk);
    }
    for (const k in K) K[k].commit();
    this.glow.commit();
  }

  clear() {
    for (const s of this.icons) s.visible = false;
    if (!this.packs) return;
    for (const k in this.packs) { this.packs[k].begin(); this.packs[k].commit(); }
    this.glow.begin(); this.glow.commit();
  }
}
