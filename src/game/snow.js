// Cảnh "Núi Tuyết" (bản 2.6): đường trượt tuyết đổ dốc giữa rừng thông phủ tuyết, nhà gỗ mái tuyết, cáp treo, đồi tuyết phía xa.
// Tự thiết kế theo phong cách hoạt hình 3D mềm của game. File này dựng đường trượt và cảnh vật hai bên; cổng cờ, vật cản, ụ nhảy
// của từng lượt chơi nằm ở skiview.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, matte, glow, makeSoft, shade, lumpy, merged, hi } from './materials.js';
import { P, bake } from './characters.js';
import { rng } from '../shared/util.js';
import { SKI } from './ski.js';

const W = 0xffffff;
const SNOW = 0xf6faff;

// Cây thông ba tầng: [bán kính, cao, đáy tầng]. Trả về phần lá (tô sáng dần lên ngọn) và lớp tuyết phủ trên mỗi tầng.
const PINE = [[1.25, 1.7, 0.7], [0.98, 1.5, 1.55], [0.7, 1.3, 2.4]];
export function pineGeos(seg = 10) {
  const cone = new THREE.ConeGeometry(1, 1, seg, 1);
  const leaf = merged(PINE.map(([r, h, y]) => [cone, [0, y + h / 2, 0], [r, h, r]]));
  // lớp tuyết: nón cùng đỉnh, ngắn hơn và hơi rộng hơn để ôm lấy phần trên của tầng lá
  const cap = merged(PINE.map(([r, h, y]) => [cone, [0, y + h * 0.69, 0], [r * 0.68, h * 0.62, r * 0.68]]));
  cone.dispose();
  return { leaf: shade(leaf, 0.6, 1.05), cap: shade(cap, 0.86, 1.02) };
}
// Một cây thông nhỏ gộp sẵn (thân + lá + tuyết) để làm vật cản trên đường trượt
export function pineObstacleGeo(seg = 10) {
  const cone = new THREE.ConeGeometry(1, 1, seg, 1), cyl = new THREE.CylinderGeometry(0.16, 0.22, 0.9, 8);
  const parts = [P(cyl, 0x8a5a3a, [0, 0.45, 0], 1, null, 0.8, 1)];
  for (const [r, h, y] of PINE) {
    parts.push(P(cone, 0x2f9560, [0, y + h / 2, 0], [r, h, r], null, 0.6, 1.05));
    parts.push(P(cone, SNOW, [0, y + h * 0.69, 0], [r * 0.68, h * 0.62, r * 0.68], null, 0.86, 1.02));
  }
  cone.dispose(); cyl.dispose();
  return bake(parts);
}

// Nhà gỗ mái tuyết: thân gỗ, đầu hồi tam giác, hai mái tuyết dày, ống khói, cửa, khung cửa sổ. Cửa sổ sáng đèn là khối riêng.
function cabinGeos() {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const prism = new THREE.CylinderGeometry(1, 1, 1, 3);
  prism.rotateX(-Math.PI / 2); // lăng trụ tam giác nằm dọc trục z, một đỉnh hướng lên
  const WOOD = 0xb9773f, DARK = 0x8a5630;
  const parts = [
    P(box, WOOD, [0, 0.95, 0], [2.9, 1.9, 2.5], null, 0.72, 1.03),
    P(prism, 0xa9683a, [0, 2.283, 0], [1.674, 0.767, 2.5], null, 0.8, 1.03),
    P(box, SNOW, [0.87, 2.6, 0], [2.1, 0.26, 3.0], [0, 0, -0.67], 0.9, 1.02),
    P(box, SNOW, [-0.87, 2.6, 0], [2.1, 0.26, 3.0], [0, 0, 0.67], 0.9, 1.02),
    P(box, 0x9a6a5a, [0.78, 2.95, -0.55], [0.38, 0.9, 0.38], null, 0.8, 1),
    P(box, SNOW, [0.78, 3.46, -0.55], [0.48, 0.14, 0.48], null, 0.92, 1),
    P(box, DARK, [0, 0.58, 1.27], [0.62, 1.16, 0.08], null, 0.85, 1),
    P(box, SNOW, [0, 0.06, 1.5], [1.1, 0.12, 0.5], null, 0.92, 1), // bậc thềm phủ tuyết
  ];
  for (const sx of [-0.92, 0.92]) parts.push(P(box, 0xfff6e6, [sx, 1.18, 1.26], [0.64, 0.64, 0.06], null, 0.95, 1));
  for (const sz of [-0.5, 0.55]) for (const sx of [-1.46, 1.46]) parts.push(P(box, 0xfff6e6, [sx, 1.18, sz], [0.06, 0.6, 0.6], null, 0.95, 1));
  const body = bake(parts);
  const wins = [];
  for (const sx of [-0.92, 0.92]) wins.push([box, [sx, 1.18, 1.275], [0.5, 0.5, 0.06]]);
  for (const sz of [-0.5, 0.55]) for (const sx of [-1.47, 1.47]) wins.push([box, [sx, 1.18, sz], [0.06, 0.46, 0.46]]);
  const win = merged(wins);
  box.dispose(); prism.dispose();
  return { body, win };
}

// Cabin cáp treo: thân bo tròn, mái trắng, dải cửa kính, móc treo
function gondolaGeo() {
  const rb = new RoundedBoxGeometry(1, 1, 1, 3, 0.18), box = new THREE.BoxGeometry(1, 1, 1);
  const g = bake([
    P(rb, 0xff5c5c, [0, -1.55, 0], [1.25, 1.35, 1.7], null, 0.75, 1.03),
    P(rb, 0xcfeaff, [0, -1.38, 0], [1.29, 0.5, 1.3], null, 0.9, 1.02),
    P(rb, W, [0, -0.86, 0], [1.32, 0.16, 1.76], null, 0.9, 1),
    P(box, 0x6b7890, [0, -0.4, 0], [0.09, 0.82, 0.09], null, 1, 1),
    P(box, 0x6b7890, [0, 0.02, 0], [0.16, 0.12, 0.7], null, 1, 1),
  ]);
  rb.dispose(); box.dispose();
  return g;
}

export function buildSnow(world, { canvasTex, SPAN, TRACK_TILE }) {
  const high = hi(), D = high ? 2 : 1;
  const own = (x) => world.own(x);
  const half = world.tracks === 2 ? SKI.halfDuo : SKI.half;
  const L = (...a) => world._layout(...a);

  // ---------- đường trượt: tuyết đã cào phẳng, có vân lược dọc; hai mép sẫm nhẹ ----------
  const tex = own(canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#eef4fc'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { c.fillStyle = (x / 4) % 2 ? 'rgba(150,182,226,0.16)' : 'rgba(255,255,255,0.4)'; c.fillRect(x, 0, 2, h); }
    const R = rng(43);
    for (let i = 0; i < 26; i++) {
      const x = R() * w, y = R() * h, r = 30 + R() * 60;
      for (const dy of [-h, 0, h]) { const g = c.createRadialGradient(x, y + dy, 0, x, y + dy, r); g.addColorStop(0, 'rgba(196,216,244,0.32)'); g.addColorStop(1, 'rgba(196,216,244,0)'); c.fillStyle = g; c.fillRect(x - r, y + dy - r, r * 2, r * 2); }
    }
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(96,140,206,0.42)'); g.addColorStop(0.07, 'rgba(96,140,206,0)'); g.addColorStop(0.93, 'rgba(96,140,206,0)'); g.addColorStop(1, 'rgba(96,140,206,0.42)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }));
  tex.repeat.set(1, 420 / TRACK_TILE); // một ô hoạ tiết = một bước bám theo camera, nên không thấy giật
  const mat = own(makeSoft(W, { map: tex, rough: 0.5, rimK: 0 }));
  const geo = own(new THREE.PlaneGeometry(half * 2, 420, 1, 140));
  world.trackMeshes = [];
  for (const cx of world.trackX) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, 0.012, 0);
    m.userData.noCast = true;
    world.root.add(m);
    world.trackMeshes.push(m);
  }
  // bờ tuyết thấp dọc hai mép (hai đường cạnh nhau thì chung một bờ giữa)
  const xs = [];
  for (const cx of world.trackX) for (const s of [-1, 1]) {
    const x = cx + s * (half + 0.3);
    const near = xs.findIndex((v) => Math.abs(v - x) < 1.4);
    if (near >= 0) xs[near] = (xs[near] + x) / 2; else xs.push(x);
  }
  const N = 210, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const berm = new THREE.InstancedMesh(own(shade(lumpy(51, 1, 0.14), 0.78, 1.02)), soft(SNOW, { vc: true, rough: 0.9 }), N * xs.length);
  const B = rng(52);
  let k = 0;
  for (let i = 0; i < N; i++) for (const x of xs) {
    e.set(0, (B() - 0.5) * 0.5, 0);
    berm.setMatrixAt(k++, m4.compose(v.set(x + (B() - 0.5) * 0.12, 0.02, 420 / 2 - i * 2 - 1), q.setFromEuler(e), sc.set(0.5 + B() * 0.14, 0.24 + B() * 0.1, 1.15)));
  }
  berm.frustumCulled = false;
  berm.userData.noCast = true;
  world.root.add(berm);
  own(berm);
  world.curb = berm; // (bám theo camera từng bước 2 m như lề đường của các màn đua)
  // cọc mốc đỏ / xanh cách nhau 10 m dọc hai mép ngoài
  const outer = xs.filter((x) => Math.abs(x) > half * 0.5 || world.tracks === 1);
  const cyl = new THREE.CylinderGeometry(0.05, 0.05, 1.25, 8), knob = new THREE.SphereGeometry(0.1, 10, 8);
  const poleGeo = own(merged([[cyl, [0, 0.62, 0], 1], [knob, [0, 1.28, 0], 1]]));
  cyl.dispose(); knob.dispose();
  const PN = 42;
  const poles = new THREE.InstancedMesh(poleGeo, gloss(W, { rough: 0.3 }), PN * outer.length);
  k = 0;
  for (let i = 0; i < PN; i++) for (const x of outer) {
    poles.setMatrixAt(k, m4.makeTranslation(x + Math.sign(x) * 0.25, 0, 420 / 2 - i * 10 - 5));
    poles.setColorAt(k, col.setHex(world.theme.curb[i % 2]));
    k++;
  }
  poles.frustumCulled = false;
  world.root.add(poles);
  own(poles);
  world.snaps.push({ obj: poles, step: 20 });

  // ---------- nhà gỗ mái tuyết, cửa sổ sáng đèn vàng (đặt trước để cây cối tránh ra) ----------
  const cg = cabinGeos();
  const cabins = L(high ? 9 : 6, 12.5, 27, 1.05, 1.4).map((it) => ({ ...it, r: (it.x > 0 ? -1 : 1) * (Math.PI / 2) + (world.R() - 0.5) * 0.9 })); // cửa quay về phía đường trượt
  world._pool(cg.body, soft(W, { vc: true, rough: 0.8 }), cabins, (it) => ({ y: 0, s: [it.s, it.s, it.s] }));
  world._pool(cg.win, glow(0xffd66b, 0.95), cabins, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
  world._glow(cabins, 1.25, 3.4, 0.3, 0xffd98a);
  const clear = (list, r) => list.filter((it) => !cabins.some((c) => Math.abs(it.x - c.x) < r && Math.abs(((it.z - c.z + SPAN * 1.5) % SPAN) - SPAN / 2) < r));

  // ---------- rừng thông phủ tuyết ----------
  const pg = pineGeos(high ? 12 : 8);
  const pines = clear(L(high ? 116 : 64, 6.3, 40, 0.85, 1.75, [0x2f9560, 0x3aa36a, 0x2a8558, 0x46ad70]), 4.2);
  world._pool(shade(new THREE.CylinderGeometry(0.15, 0.22, 0.9, 8, 1), 0.75), matte(0x8a5a3a, { vc: true }), pines, (it) => ({ y: 0.45 * it.s, s: [it.s, it.s, it.s] }));
  world._pool(pg.leaf, soft(W, { vc: true, rough: 0.82 }), pines, (it) => ({ y: 0, s: [it.s, it.s, it.s], c: it.c }));
  world._pool(pg.cap, soft(SNOW, { vc: true, rough: 0.9 }), pines, (it) => ({ y: 0, s: [it.s, it.s, it.s] }), { cast: false });
  // gò tuyết tròn ven đường
  const mounds = clear(L(high ? 70 : 36, 5.8, 20, 0.6, 1.5, [0xf6faff, 0xe9f2fd, 0xffffff]), 3.4);
  world._pool(shade(lumpy(53, D, 0.13), 0.76, 1.02), soft(W, { vc: true, rough: 0.92 }), mounds, (it) => ({ y: 0.05 * it.s, s: [it.s * 1.25, it.s * 0.5, it.s], c: it.c }), { cast: false });
  // tảng đá đội mũ tuyết
  const rocks = clear(L(high ? 26 : 14, 5.6, 26, 0.6, 1.4, [0x8e99b0, 0x7f8aa3, 0x9aa5ba]), 3.6);
  world._pool(shade(lumpy(54, 1, 0.22), 0.62, 1.02), matte(W, { vc: true }), rocks, (it) => ({ y: 0.3 * it.s, s: [it.s * 0.95, it.s * 0.72, it.s * 0.85], c: it.c }));
  world._pool(shade(lumpy(55, 1, 0.16), 0.84, 1.02), soft(SNOW, { vc: true, rough: 0.92 }), rocks, (it) => ({ y: 0.72 * it.s, s: [it.s * 0.8, it.s * 0.32, it.s * 0.72] }), { cast: false });
  // đồi tuyết tròn phía xa
  const hills = L(26, 32, 96, 10, 24, [0xf4f9ff, 0xe8f1fc, 0xffffff]);
  world._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 18 : 12), 0.7, 1.04, 0.6), matte(W, { vc: true }), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.5, it.s * 0.6, it.s], c: it.c }), { cast: false });
  // rừng thông xa trên các đồi (thưa, to)
  const far = L(high ? 46 : 26, 40, 92, 2.0, 3.4, [0x2f8f5c, 0x3a9c66, 0x2a7f55]);
  world._pool(pg.leaf.clone(), soft(W, { vc: true, rough: 0.85 }), far, (it) => ({ y: 2.5, s: [it.s, it.s, it.s], c: it.c }), { cast: false });
  world._pool(pg.cap.clone(), soft(SNOW, { vc: true, rough: 0.9 }), far, (it) => ({ y: 2.5, s: [it.s, it.s, it.s] }), { cast: false });

  // ---------- cáp treo chạy dọc bên trái: cột, dây cáp, cabin đỏ lên xuống ----------
  const px = -(world.sideOff + 17.5);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const pylon = bake([
    P(box, 0x8b9bb4, [0, 4.9, 0], [0.5, 9.8, 0.5], null, 0.7, 1.05),
    P(box, 0x7888a2, [0, 9.75, 0], [3.5, 0.32, 0.45], null, 0.85, 1.02),
    P(box, SNOW, [0, 9.97, 0], [3.5, 0.12, 0.5], null, 0.95, 1),
    P(box, 0xdfe6f0, [0, 0.25, 0], [1.1, 0.5, 1.1], null, 0.85, 1),
  ]);
  box.dispose();
  const pylons = Array.from({ length: 4 }, (_, i) => ({ x: px, z: -18 - i * (SPAN / 4), s: 1, r: 0, c: W }));
  world._pool(pylon, soft(W, { vc: true, rough: 0.6 }), pylons, () => ({ y: 0, s: [1, 1, 1] }));
  const cable = own(new THREE.CylinderGeometry(0.035, 0.035, 420, 5, 60));
  cable.rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(cable, matte(0x5f6a80));
    m.position.set(px + s * 1.4, 9.6, 0);
    m.userData.noCast = true;
    world.root.add(m);
    world.snaps.push({ obj: m, step: 2 });
  }
  const GN = 8;
  const cars = new THREE.InstancedMesh(own(gondolaGeo()), soft(W, { vc: true, rough: 0.4 }), GN);
  cars.frustumCulled = false;
  world.root.add(cars);
  own(cars);
  const sway = new THREE.Euler();
  world.anim.push((dt, time, focusZ) => {
    const win = focusZ + 30;
    for (let i = 0; i < GN; i++) {
      const up = i % 2 === 0; // dây bên phải đi lên núi (ngược chiều bé trượt), dây bên trái đi xuống
      let z = -i * (SPAN / GN) + (up ? 1 : -1) * time * 2.6;
      z -= Math.ceil((z - win) / SPAN) * SPAN;
      sway.set(Math.sin(time * 1.1 + i) * 0.05, 0, Math.sin(time * 0.9 + i * 2) * 0.04);
      cars.setMatrixAt(i, m4.compose(v.set(px + (up ? 1.4 : -1.4), 9.6, z), q.setFromEuler(sway), sc.set(1, 1, 1)));
    }
    cars.instanceMatrix.needsUpdate = true;
  });

  // ---------- mây trắng trôi chậm trên trời ----------
  const cmat = own(makeSoft(W, { vc: true, emissive: 0xf2f8ff, emissiveIntensity: 0.4, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
  const puff = own(shade(lumpy(57, 2, 0.1), 0.74, 1, 0.7));
  const C = rng(58);
  const clouds = [];
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group();
    const n = 3 + Math.floor(C() * 3);
    for (let j = 0; j < n; j++) {
      const m = new THREE.Mesh(puff, cmat);
      m.position.set((j - n / 2) * 5.6 + C() * 2.5, C() * 2.4, C() * 2.5);
      m.scale.setScalar(4.2 + C() * 3.4);
      m.scale.y *= 0.7;
      m.rotation.y = C() * 6;
      c.add(m);
    }
    const a = (i / 10) * Math.PI * 2 + C() * 0.3;
    c.position.set(Math.sin(a) * (190 + C() * 80), 62 + C() * 38, -Math.cos(a) * (190 + C() * 80));
    c.userData.speed = 0.5 + C() * 0.7;
    world.decor.add(c);
    clouds.push(c);
  }
  world.anim.push((dt) => { for (const c of clouds) { c.position.x += c.userData.speed * dt; if (c.position.x > 330) c.position.x = -330; } });
}
