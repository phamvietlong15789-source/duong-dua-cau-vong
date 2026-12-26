// Cảnh "Phố Ván Trượt" (bản 2.7): phố đi bộ ngày hội — mặt đường nhựa, vỉa hè lát gạch, hai dãy nhà phố nhiều màu có mái hiên, cột
// đèn, dây cờ đuôi nheo giăng ngang phố, bóng bay, cây trong bồn, sạp hàng. Không có xe cộ. Tự thiết kế theo phong cách hoạt hình
// 3D mềm của game. File này dựng con phố và cảnh hai bên; cọc tiêu, vật cản, thanh sắt, ụ nhảy của từng lượt nằm ở skiview.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soft, gloss, matte, makeSoft, shade, lumpy, merged, hi } from './materials.js';
import { P, bake } from './characters.js';
import { rng } from '../shared/util.js';
import { SKATE } from './skate.js';

const W = 0xffffff;
const SW = 3.0; // bề ngang vỉa hè
const SLOT = 6.5; // mỗi căn nhà chiếm chừng này mét dọc phố (260 m = 40 căn)
const WALLS = [0xffd1dc, 0xffe3a8, 0xbfe6ff, 0xc9f0c0, 0xffc9a3, 0xe0d0ff, 0xfff1cf, 0xa8e6d8, 0xffb7b2, 0xd4e9ff];
const RAINBOW = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0x3d8bfd, 0x9b5de5];

// Dải dài chạy dọc phố (vỉa hè, bó vỉa): tiết diện là một đường gấp khúc [x, y], kéo dài len mét theo trục z, chia segs đoạn để
// uốn theo địa hình. Toạ độ hoạ tiết: u chạy theo tiết diện, v chạy dọc phố.
function ribbon(profile, len, segs) {
  const pos = [], nor = [], uv = [], idx = [];
  let total = 0;
  for (let i = 0; i < profile.length - 1; i++) total += Math.hypot(profile[i + 1][0] - profile[i][0], profile[i + 1][1] - profile[i][1]);
  let u0 = 0;
  for (let i = 0; i < profile.length - 1; i++) {
    const [xa, ya] = profile[i], [xb, yb] = profile[i + 1];
    const dl = Math.hypot(xb - xa, yb - ya), nx = -(yb - ya) / dl, ny = (xb - xa) / dl;
    const base = pos.length / 3;
    for (let k = 0; k <= segs; k++) {
      const z = len / 2 - (k / segs) * len;
      pos.push(xa, ya, z, xb, yb, z);
      nor.push(nx, ny, 0, nx, ny, 0);
      uv.push(u0 / total, k / segs, (u0 + dl) / total, k / segs);
    }
    for (let k = 0; k < segs; k++) { const a = base + k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    u0 += dl;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// ---------- nhà phố (mặt tiền quay về +z; rộng 6,1 m dọc phố, sâu 5 m) ----------
// Mỗi kiểu nhà gồm ba khối: tường (tô màu riêng từng căn), phần cố định (mái, khung cửa, mái hiên, bồn hoa…), kính.
function houseGeos(kind) {
  const box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 8, 6);
  const prism = new THREE.CylinderGeometry(1, 1, 1, 3);
  prism.rotateX(-Math.PI / 2); prism.rotateY(Math.PI / 2); // lăng trụ tam giác nằm dọc trục x (nóc mái chạy dọc phố), một đỉnh hướng lên
  const WD = 6.1, D = 5, F = D / 2;
  const fixed = [], glassP = [];
  const frame = (x, y, w, h) => { fixed.push(P(box, W, [x, y, F + 0.03], [w, h, 0.1], null, 0.92, 1.02)); glassP.push([box, [x, y, F + 0.06], [w - 0.24, h - 0.24, 0.08]]); };
  const flowers = (x, y, w) => {
    fixed.push(P(box, 0x9a6a42, [x, y, F + 0.2], [w, 0.2, 0.3], null, 0.85, 1));
    const cols = [0xff6fa3, 0xffd23f, 0xff5c5c, 0xffffff];
    for (let i = 0; i < 4; i++) fixed.push(P(sph, cols[(i + Math.round(x * 3 + y)) & 3], [x - w / 2 + (i + 0.5) * (w / 4), y + 0.17, F + 0.22], [0.14, 0.12, 0.14], null, 0.85, 1.05));
    fixed.push(P(box, 0x4caf50, [x, y + 0.1, F + 0.2], [w * 0.94, 0.08, 0.26], null, 0.9, 1));
  };
  // mái hiên vải sọc hai màu, dốc xuống phía đường
  const awning = (x, y, w, colA, n = 6) => {
    for (let i = 0; i < n; i++) fixed.push(P(box, i % 2 ? W : colA, [x - w / 2 + (i + 0.5) * (w / n), y, F + 0.62], [w / n, 0.07, 1.35], [0.42, 0, 0], 0.88, 1.03));
    for (let i = 0; i < n; i++) fixed.push(P(box, i % 2 ? W : colA, [x - w / 2 + (i + 0.5) * (w / n), y - 0.38, F + 1.23], [w / n, 0.2, 0.05], null, 0.9, 1.02)); // diềm rủ
  };
  const door = (x, w, h, col) => {
    fixed.push(P(box, W, [x, h / 2, F + 0.03], [w + 0.26, h + 0.13, 0.1], null, 0.92, 1.02));
    fixed.push(P(box, col, [x, h / 2 - 0.04, F + 0.07], [w, h - 0.08, 0.08], null, 0.82, 1.03));
    fixed.push(P(sph, 0xffd23f, [x + w * 0.32, h * 0.46, F + 0.13], 0.06, null, 1, 1));
    glassP.push([box, [x, h * 0.72, F + 0.1], [w * 0.52, h * 0.26, 0.06]]);
  };
  let H;
  if (kind === 0) { // nhà hai tầng mái ngói đỏ, tầng dưới là cửa hàng có mái hiên sọc
    H = 6.0;
    fixed.push(P(prism, 0xd9694a, [0, H + 0.62, 0], [WD + 0.3, 1.24, (D + 0.7) / 1.732], null, 0.78, 1.05));
    fixed.push(P(box, 0xfff6e6, [0, H - 0.02, F + 0.2], [WD + 0.3, 0.2, 0.34], null, 0.9, 1));
    fixed.push(P(box, 0xc9806a, [1.7, H + 1.5, -0.6], [0.5, 1.1, 0.5], null, 0.8, 1));
    fixed.push(P(box, 0xfff6e6, [1.7, H + 2.1, -0.6], [0.62, 0.14, 0.62], null, 0.9, 1));
    frame(-1.0, 1.5, 3.0, 1.9); // tủ kính cửa hàng
    fixed.push(P(box, 0xfff6e6, [-1.0, 0.36, F + 0.05], [3.2, 0.5, 0.14], null, 0.9, 1));
    door(1.95, 1.0, 2.2, 0x4a7fc0);
    awning(-1.0, 2.95, 3.4, 0xff5c5c);
    for (const x of [-1.5, 1.5]) { frame(x, 4.45, 1.3, 1.45); flowers(x, 3.62, 1.36); }
  } else { // nhà ba tầng mái bằng, có ban công và mái hiên xanh trên cửa
    H = 8.6;
    fixed.push(P(box, 0xfff6e6, [0, H + 0.16, 0], [WD + 0.34, 0.34, D + 0.34], null, 0.9, 1.02));
    fixed.push(P(box, 0xdfe6f0, [-1.4, H + 0.95, -0.5], [1.7, 1.3, 1.7], null, 0.8, 1.02));
    fixed.push(P(box, 0xfff6e6, [-1.4, H + 1.65, -0.5], [1.9, 0.14, 1.9], null, 0.9, 1));
    door(0, 1.15, 2.3, 0xb9773f);
    awning(0, 2.95, 2.2, 0x2fb5a8, 4);
    for (const x of [-2.05, 2.05]) frame(x, 1.5, 1.35, 1.7);
    // ban công tầng hai: sàn, lan can trắng, cửa kính phía sau
    frame(0, 4.6, 1.7, 2.1);
    fixed.push(P(box, 0xfff6e6, [0, 3.5, F + 0.55], [3.3, 0.14, 1.1], null, 0.9, 1));
    fixed.push(P(box, W, [0, 4.4, F + 1.06], [3.3, 0.1, 0.08], null, 0.92, 1));
    for (let i = 0; i <= 8; i++) fixed.push(P(box, W, [-1.6 + i * 0.4, 3.97, F + 1.06], [0.07, 0.86, 0.07], null, 0.92, 1));
    for (const x of [-2.25, 2.25]) frame(x, 4.6, 1.0, 1.5);
    for (const x of [-1.9, 0, 1.9]) { frame(x, 7.05, 1.2, 1.4); }
    flowers(-1.9, 6.25, 1.26); flowers(1.9, 6.25, 1.26);
    fixed.push(P(box, 0xfff6e6, [0, 5.95, F + 0.04], [WD + 0.1, 0.14, 0.12], null, 0.9, 1)); // gờ chỉ giữa hai tầng
  }
  const wall = shade(new THREE.BoxGeometry(WD, H, D).translate(0, H / 2, 0), 0.74, 1.03);
  const out = { wall, fixed: bake(fixed), glass: merged(glassP), H };
  box.dispose(); sph.dispose(); prism.dispose();
  return out;
}

// khối nhà cao tầng phía sau (xa hơn, ít chi tiết): thân tô màu riêng, mái trắng; cửa kính là khối riêng
function blockGeos() {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const body = bake([P(box, W, [0, 0.5, 0], [1, 1, 1], null, 0.7, 1.03), P(box, 0xf4f0ea, [0, 1.015, 0], [1.06, 0.03, 1.06], null, 0.95, 1)]);
  const wins = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) wins.push([box, [-0.3 + c * 0.3, 0.2 + r * 0.2, 0.505], [0.17, 0.1, 0.02]]);
  const glass = merged(wins);
  box.dispose();
  return { body, glass };
}

// cột đèn phố: thân xanh sẫm, tay đèn vươn ra đường, chụp đèn tròn màu kem; đỉnh cột có núm để buộc dây cờ
function lampGeo() {
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10), sph = new THREE.SphereGeometry(1, 12, 8), box = new THREE.BoxGeometry(1, 1, 1);
  const DARK = 0x2f4a5a;
  const g = bake([
    P(cyl, DARK, [0, 0.22, 0], [0.2, 0.44, 0.2], null, 0.8, 1.05),
    P(cyl, DARK, [0, 3.6, 0], [0.075, 6.8, 0.075], null, 0.8, 1.08),
    P(sph, 0xffd23f, [0, 7.08, 0], 0.13, null, 0.9, 1.05),
    P(box, DARK, [0, 4.9, 0.45], [0.08, 0.08, 0.95], null, 0.9, 1.05),
    P(cyl, DARK, [0, 4.82, 0.9], [0.2, 0.1, 0.2], null, 0.9, 1.05),
    P(sph, 0xfff3c9, [0, 4.62, 0.9], [0.24, 0.26, 0.24], null, 0.9, 1.06),
  ]);
  cyl.dispose(); sph.dispose(); box.dispose();
  return g;
}
// chùm ba quả bóng bay buộc ở cột đèn
function balloonGeo(cols) {
  const sph = new THREE.SphereGeometry(1, 12, 9), cyl = new THREE.CylinderGeometry(1, 1, 1, 5);
  const parts = [];
  [[0.05, 4.15, 0.5, 0.2], [-0.3, 3.75, 0.72, -0.25], [0.38, 3.6, 0.3, 0.3]].forEach(([x, y, z, tilt], i) => {
    parts.push(P(sph, cols[i % cols.length], [x, y, z], [0.3, 0.37, 0.3], [0, 0, tilt * 0.4], 0.8, 1.08));
    parts.push(P(sph, cols[i % cols.length], [x, y - 0.38, z], [0.05, 0.05, 0.05], null, 0.8, 1));
    parts.push(P(cyl, 0xfdfdfd, [x * 0.5, y / 2 + 0.95, z * 0.5], [0.008, Math.hypot(y - 2.3, x, z), 0.008], [Math.atan2(z, y - 2.3), 0, -Math.atan2(x, y - 2.3)], 1, 1));
  });
  const g = bake(parts);
  sph.dispose(); cyl.dispose();
  return g;
}
// dây cờ đuôi nheo giăng ngang phố: hai đầu buộc ở độ cao 0 (gốc toạ độ), giữa võng xuống; cờ tam giác bảy sắc
function buntingGeo(hw, n) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  const sag = (t) => -0.9 * 4 * t * (1 - t);
  const quad = (a, b, cc) => { // dây: dải mảnh nối hai điểm
    const k = pos.length / 3;
    pos.push(a[0], a[1], 0, b[0], b[1], 0, b[0], b[1] - 0.035, 0, a[0], a[1] - 0.035, 0);
    for (let i = 0; i < 4; i++) col.push(cc.r, cc.g, cc.b);
    idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
  };
  c.setHex(0x55607a);
  const S = n * 2;
  for (let i = 0; i < S; i++) { const t0 = i / S, t1 = (i + 1) / S; quad([-hw + t0 * 2 * hw, sag(t0)], [-hw + t1 * 2 * hw, sag(t1)], c); }
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = -hw + t * 2 * hw, y = sag(t) - 0.02, w = Math.min(0.24, hw / n * 0.72);
    c.setHex(RAINBOW[i % RAINBOW.length]);
    const k = pos.length / 3;
    pos.push(x - w, y, 0, x + w, y, 0, x, y - 0.5, 0);
    for (let j = 0; j < 3; j++) col.push(c.r * (j === 2 ? 0.86 : 1), c.g * (j === 2 ? 0.86 : 1), c.b * (j === 2 ? 0.86 : 1));
    idx.push(k, k + 2, k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// sạp hàng ngày hội: bốn cọc, mái vải sọc vàng trắng, quầy gỗ bày trái cây
function stallGeo() {
  const box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 8, 6), cyl = new THREE.CylinderGeometry(1, 1, 1, 8);
  const parts = [];
  for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) parts.push(P(cyl, 0xf4f0ea, [x, 1.25, z], [0.05, 2.5, 0.05], null, 0.85, 1));
  for (let i = 0; i < 6; i++) {
    const x = -1.25 + (i + 0.5) * (2.5 / 6), c = i % 2 ? W : 0xffc93d;
    parts.push(P(box, c, [x, 2.62, 0.42], [2.5 / 6, 0.06, 0.95], [0.32, 0, 0], 0.88, 1.03));
    parts.push(P(box, c, [x, 2.62, -0.42], [2.5 / 6, 0.06, 0.95], [-0.32, 0, 0], 0.88, 1.03));
    parts.push(P(box, c, [x, 2.36, 0.88], [2.5 / 6, 0.2, 0.04], null, 0.9, 1.02));
  }
  parts.push(P(box, 0xb9773f, [0, 0.5, 0.25], [2.3, 1.0, 0.8], null, 0.75, 1.03));
  parts.push(P(box, 0xd99a5b, [0, 1.03, 0.25], [2.45, 0.08, 0.95], null, 0.9, 1.02));
  const fr = [0xff5c5c, 0xffa53d, 0xffd93d, 0x5fd068, 0xff8ad1, 0x9b5de5];
  for (let i = 0; i < 9; i++) parts.push(P(sph, fr[i % fr.length], [-0.95 + (i % 5) * 0.47 + (i > 4 ? 0.23 : 0), 1.18 + (i > 4 ? 0.14 : 0), 0.3 + (i > 4 ? -0.05 : 0.08)], 0.13, null, 0.8, 1.08));
  const g = bake(parts);
  box.dispose(); sph.dispose(); cyl.dispose();
  return g;
}

export function buildStreet(world, { canvasTex, SPAN, TRACK_TILE }) {
  const high = hi(), D = high ? 2 : 1;
  const own = (x) => world.own(x);
  const duo = world.tracks === 2;
  const half = duo ? SKATE.halfDuo : SKATE.half;
  const R = world.R;
  const LEN = 420;

  // ---------- mặt đường nhựa: mịn, hai mép sẫm nhẹ, vạch trắng mảnh hai bên, vạch đứt giữa phố ----------
  const tex = own(canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#75819f'; c.fillRect(0, 0, w, h);
    const Q = rng(61);
    for (let i = 0; i < 34; i++) {
      const x = Q() * w, y = Q() * h, r = 30 + Q() * 70, light = Q() < 0.5;
      for (const dy of [-h, 0, h]) { const g = c.createRadialGradient(x, y + dy, 0, x, y + dy, r); g.addColorStop(0, light ? 'rgba(150,164,196,0.2)' : 'rgba(84,96,128,0.2)'); g.addColorStop(1, 'rgba(120,130,160,0)'); c.fillStyle = g; c.fillRect(x - r, y + dy - r, r * 2, r * 2); }
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = Q() < 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(40,50,80,0.1)'; c.fillRect(Q() * w, Q() * h, 2, 2); }
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(52,62,92,0.5)'); g.addColorStop(0.06, 'rgba(52,62,92,0)'); g.addColorStop(0.94, 'rgba(52,62,92,0)'); g.addColorStop(1, 'rgba(52,62,92,0.5)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.72)';
    c.fillRect(20, 0, 6, h); c.fillRect(w - 26, 0, 6, h); // vạch mép
    c.fillStyle = 'rgba(255,241,190,0.8)';
    c.beginPath(); c.roundRect(w / 2 - 4, 150, 8, 212, 4); c.fill(); // vạch đứt giữa phố (mỗi ô 8 m một vạch dài 3,3 m)
  }));
  tex.repeat.set(1, LEN / TRACK_TILE);
  const roadMat = own(makeSoft(W, { map: tex, rough: 0.82, rimK: 0 }));
  world.trackMeshes = [];
  const road = new THREE.Mesh(own(new THREE.PlaneGeometry(half * 2, LEN, 1, 140)), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.012, 0);
  road.userData.noCast = true;
  world.root.add(road);
  world.trackMeshes.push(road);

  // ---------- bó vỉa đá sáng + vỉa hè lát gạch (hai bên, đối xứng) ----------
  const tile = own(canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#eadfcd'; c.fillRect(0, 0, w, h);
    const Q = rng(62);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { // gạch 1 m × 0,75 m xếp so le
      const x = (k + (r % 2) * 0.5) * 64, y = r * 64;
      const t = Q();
      c.fillStyle = t < 0.33 ? '#efe5d5' : t < 0.66 ? '#e4d7c2' : '#eadfcd';
      for (const dx of [0, -w]) c.fillRect(x + dx + 1.5, y + 1.5, 61, 61);
    }
    c.strokeStyle = 'rgba(150,128,104,0.35)'; c.lineWidth = 2;
    for (let r = 0; r <= 8; r++) { c.beginPath(); c.moveTo(0, r * 64); c.lineTo(w, r * 64); c.stroke(); }
    for (let r = 0; r < 8; r++) for (let k = 0; k <= 4; k++) { const x = (k + (r % 2) * 0.5) * 64; for (const dx of [0, -w]) { c.beginPath(); c.moveTo(x + dx, r * 64); c.lineTo(x + dx, r * 64 + 64); c.stroke(); } }
  }));
  tile.repeat.set(1, LEN / TRACK_TILE);
  const walkMat = own(makeSoft(W, { map: tile, rough: 0.9, rimK: 0 }));
  const curbMat = soft(0xf4f0ea, { rough: 0.8, rimK: 0 });
  const curbGeo = own(ribbon([[0, 0], [0, 0.17], [0.3, 0.17]], LEN, 140));
  const walkGeo = own(ribbon([[0.3, 0.16], [SW, 0.16]], LEN, 140));
  for (const s of [-1, 1]) for (const [geo, mat] of [[curbGeo, curbMat], [walkGeo, walkMat]]) {
    const m = new THREE.Mesh(geo, mat);
    m.position.x = s * half;
    m.scale.x = s;
    m.userData.noCast = true;
    world.root.add(m);
    world.trackMeshes.push(m);
  }
  world.curb = null;

  // ---------- hai dãy nhà phố: mỗi bên 40 ô, cứ 5 ô chừa một ô trống (ngõ nhỏ có cây to, sạp hàng) ----------
  const front = half + SW + 0.25, cx = front + 2.5; // mặt tiền sát mép ngoài vỉa hè
  const houses = [[], []], alleys = [];
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) {
    const z = -(i + 0.5) * SLOT;
    if ((i + (s > 0 ? 2 : 0)) % 5 === 4) { alleys.push({ x: s * cx, z, s: 1, r: 0, c: W, side: s }); continue; }
    const kind = R() < 0.56 ? 0 : 1;
    houses[kind].push({ x: s * (cx + R() * 0.25), z, s: 1, r: s > 0 ? -Math.PI / 2 : Math.PI / 2, c: WALLS[Math.floor(R() * WALLS.length)], sy: 0.94 + R() * 0.16 });
  }
  const glassMat = gloss(0xa9dcff, { rough: 0.12, emissive: 0x4f93d6, emissiveIntensity: 0.22 });
  for (const kind of [0, 1]) {
    const g = houseGeos(kind), part = (it) => ({ y: 0, s: [1, it.sy, 1], c: it.c });
    world._pool(g.wall, soft(W, { vc: true, rough: 0.84 }), houses[kind], part);
    world._pool(g.fixed, soft(W, { vc: true, rough: 0.7 }), houses[kind], (it) => ({ y: 0, s: [1, it.sy, 1] }));
    world._pool(g.glass, glassMat, houses[kind], (it) => ({ y: 0, s: [1, it.sy, 1] }), { cast: false });
  }
  // khối nhà cao phía sau dãy phố (lấp đường chân trời)
  const bg = blockGeos();
  const blocks = world._layout(high ? 46 : 30, front + 9 - world.sideOff, front + 34 - world.sideOff, 1, 1, [0xffd9c2, 0xcfe4ff, 0xfff0c9, 0xd9f2d0, 0xe6d9ff, 0xffe0e8, 0xf4f0ea])
    .map((it) => ({ ...it, r: it.x > 0 ? -Math.PI / 2 : Math.PI / 2, w: 6 + R() * 5, h: 9 + R() * 10, d: 6 + R() * 4 }));
  world._pool(bg.body, soft(W, { vc: true, rough: 0.88 }), blocks, (it) => ({ y: 0, s: [it.w, it.h, it.d], c: it.c }));
  world._pool(bg.glass, glassMat, blocks, (it) => ({ y: 0, s: [it.w, it.h, it.d] }), { cast: false });

  // ---------- cây: thân thon, tán ba cụm tròn; cây nhỏ trong bồn trên vỉa hè, cây to ở các ngõ ----------
  const walkX = half + 1.75;
  const small = [];
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) small.push({ x: s * walkX, z: -i * 26 - (s > 0 ? 4 : 17), s: 0.78 + R() * 0.2, r: R() * 6, c: [0x5cc96a, 0x49b96b, 0x7ad86a, 0xff9ac1, 0x66d17a][Math.floor(R() * 5)] });
  const big = alleys.map((a) => ({ x: a.x + a.side * 1.2, z: a.z + (R() - 0.5) * 2, s: 1.35 + R() * 0.45, r: R() * 6, c: [0x4fb866, 0x3fa85f, 0x66c97a][Math.floor(R() * 3)] }));
  const far = world._layout(high ? 30 : 16, front + 7 - world.sideOff, front + 30 - world.sideOff, 1.5, 2.6, [0x4fb866, 0x3fa85f, 0x66c97a, 0x58c070]);
  const trees = [...small, ...big, ...far];
  world._pool(shade(new THREE.CylinderGeometry(0.11, 0.2, 1.9, 8, 2), 0.7), matte(W, { vc: true }), trees, (it) => ({ y: 0.95 * it.s + 0.16, s: [it.s, it.s, it.s], c: 0xa9764a }));
  const leaf = () => soft(W, { vc: true, rough: 0.82 });
  world._pool(shade(lumpy(63, D, 0.15), 0.58, 1, 0.85), leaf(), trees, (it) => ({ y: 2.6 * it.s + 0.16, s: [1.15 * it.s, 1.05 * it.s, 1.15 * it.s], c: it.c }));
  world._pool(shade(lumpy(64, D, 0.15), 0.66, 1, 0.85), leaf(), trees, (it) => ({ y: 3.4 * it.s + 0.16, dx: 0.28 * it.s, s: [0.75 * it.s, 0.7 * it.s, 0.75 * it.s], c: it.c }));
  world._pool(shade(lumpy(65, 1, 0.15), 0.6, 1, 0.85), leaf(), trees, (it) => ({ y: 2.25 * it.s + 0.16, dx: -0.58 * it.s, dz: 0.28 * it.s, s: [0.68 * it.s, 0.6 * it.s, 0.68 * it.s], c: it.c }));
  // bồn cây tròn trên vỉa hè
  const cylG = new THREE.CylinderGeometry(1, 1, 1, 14), box = new THREE.BoxGeometry(1, 1, 1);
  const planter = bake([P(cylG, 0xd98a5a, [0, 0.22, 0], [0.55, 0.44, 0.55], null, 0.78, 1.04), P(cylG, 0xf0b48a, [0, 0.45, 0], [0.6, 0.07, 0.6], null, 0.9, 1.02), P(cylG, 0x6b4a34, [0, 0.47, 0], [0.5, 0.05, 0.5], null, 1, 1)]);
  world._pool(planter, soft(W, { vc: true, rough: 0.8 }), small, () => ({ y: 0.16, s: [1, 1, 1] }));

  // ---------- cột đèn hai bên, cách nhau 26 m; dây cờ đuôi nheo giăng ngang phố giữa từng đôi cột; bóng bay ----------
  const lampX = half + 0.75;
  const lamps = [];
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) lamps.push({ x: s * lampX, z: -i * 26 - 10, s: 1, r: s > 0 ? -Math.PI / 2 : Math.PI / 2, c: W, i });
  world._pool(lampGeo(), soft(W, { vc: true, rough: 0.45 }), lamps, () => ({ y: 0.16, s: [1, 1, 1] }));
  world._pool(balloonGeo(world.theme.balloons), gloss(W, { vc: true, rough: 0.18 }), lamps.filter((l) => (l.i + (l.x > 0 ? 1 : 0)) % 2 === 0), () => ({ y: 0.16, s: [1, 1, 1] }));
  const strings = Array.from({ length: 10 }, (_, i) => ({ x: 0, z: -i * 26 - 10, s: 1, r: 0, c: W }));
  world._pool(buntingGeo(lampX, duo ? 28 : 24), soft(W, { vc: true, rough: 0.7, side: THREE.DoubleSide, sway: 0.12, rimK: 0.3 }), strings, () => ({ y: 7.2, s: [1, 1, 1] }), { cast: false });
  // dây cờ thứ hai, cao hơn và thưa hơn (buộc giữa hai dãy nhà, cách nhau 52 m) cho phố thêm rộn ràng
  const strings2 = Array.from({ length: 5 }, (_, i) => ({ x: 0, z: -i * 52 - 23, s: 1, r: 0, c: W }));
  world._pool(buntingGeo(front - 0.1, duo ? 34 : 30), soft(W, { vc: true, rough: 0.7, side: THREE.DoubleSide, sway: 0.12, rimK: 0.3 }), strings2, () => ({ y: 8.6, s: [1, 1, 1] }), { cast: false });

  // ---------- sạp hàng ở các ngõ; ghế đá, chậu hoa trên vỉa hè ----------
  const stalls = alleys.filter((_, i) => i % 2 === 0).map((a) => ({ x: a.side * (front + 1.3), z: a.z, s: 1, r: a.side > 0 ? -Math.PI / 2 : Math.PI / 2, c: W }));
  world._pool(stallGeo(), soft(W, { vc: true, rough: 0.72 }), stalls, () => ({ y: 0.02, s: [1, 1, 1] }));
  const rb = new RoundedBoxGeometry(1, 1, 1, 2, 0.12), sph = new THREE.SphereGeometry(1, 8, 6);
  const pot = bake([
    P(rb, 0xfff6e6, [0, 0.26, 0], [1.3, 0.52, 0.5], null, 0.82, 1.03),
    P(box, 0x4caf50, [0, 0.56, 0], [1.16, 0.14, 0.38], null, 0.9, 1),
    ...[0xff6fa3, 0xffd23f, 0xff5c5c, 0xffffff, 0xff8ad1].map((c, i) => P(sph, c, [-0.46 + i * 0.23, 0.68, (i % 2 ? 0.07 : -0.06)], [0.13, 0.11, 0.13], null, 0.85, 1.05)),
  ]);
  const pots = [];
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) if ((i + (s > 0 ? 1 : 0)) % 2) pots.push({ x: s * (half + SW - 0.3), z: -i * 13 - 2.5, s: 1, r: Math.PI / 2, c: W });
  world._pool(pot, soft(W, { vc: true, rough: 0.8 }), pots, () => ({ y: 0.16, s: [1, 1, 1] }));
  cylG.dispose(); box.dispose(); rb.dispose(); sph.dispose();

  // ---------- mây trắng trôi chậm trên trời ----------
  const cmat = own(makeSoft(W, { vc: true, emissive: 0xfff6ea, emissiveIntensity: 0.4, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
  const puff = own(shade(lumpy(67, 2, 0.1), 0.74, 1, 0.7));
  const C = rng(68);
  const clouds = [];
  for (let i = 0; i < 9; i++) {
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
    const a = (i / 9) * Math.PI * 2 + C() * 0.3;
    c.position.set(Math.sin(a) * (190 + C() * 80), 70 + C() * 36, -Math.cos(a) * (190 + C() * 80));
    c.userData.speed = 0.5 + C() * 0.7;
    world.decor.add(c);
    clouds.push(c);
  }
  world.anim.push((dt) => { for (const c of clouds) { c.position.x += c.userData.speed * dt; if (c.position.x > 330) c.position.x = -330; } });
}
