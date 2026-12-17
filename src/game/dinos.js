// Các bạn khủng long tự thiết kế cho game (tròn trịa, mắt to long lanh, má hồng, miệng cười — không lấy từ phim hay game nào):
// khủng long con chạy cùng bé, khủng long cổ dài ăn lá bên hồ, thằn lằn bay lượn trên trời (màn Thung Lũng Khủng Long).
// Mỗi con gộp thành vài khối tô màu sẵn (ít lệnh vẽ, chạy nhẹ trên TV); phần cử động (chân, đuôi, cổ, cánh) là khối riêng.
import * as THREE from 'three';
import { soft, gloss, basic, lumpy, textTexture, blobTexture, bendMaterial, shadowize, hi } from './materials.js';
import { P, bake } from './characters.js';
import { clamp, damp } from '../shared/util.js';

let G = null, Gtier = null;
function geos() {
  const t = hi() ? 'h' : 'l';
  if (G && Gtier === t) return G;
  const k = t === 'h' ? 1 : 0.6;
  G = {
    ball: new THREE.SphereGeometry(1, Math.round(24 * k), Math.round(16 * k)),
    sm: new THREE.SphereGeometry(1, Math.round(14 * k), Math.round(10 * k)),
    caps: {},
    cap(r, l) { const key = r + '|' + l; return this.caps[key] || (this.caps[key] = new THREE.CapsuleGeometry(r, l, 4, Math.round(14 * k))); },
    cone: new THREE.ConeGeometry(1, 1, Math.round(14 * k)),
    cyl: new THREE.CylinderGeometry(1, 1, 1, Math.round(16 * k)),
    smile: new THREE.TorusGeometry(1, 0.2, 6, Math.round(18 * k), Math.PI),
    leaf: lumpy(71, 2, 0.16),
  };
  Gtier = t;
  return G;
}
// vật liệu: da mềm (tô màu theo đỉnh) và phần bóng (mắt, móng, trứng)
const skinMat = () => soft(0xffffff, { vc: true, rough: 0.6, rimK: 1.3 });
const shinyMat = () => gloss(0xffffff, { vc: true, rough: 0.18 });

// đôi mắt to: lòng trắng, con ngươi, chấm sáng (mặt nhìn theo hướng +z của đầu); c: tâm mắt, r: cỡ
function eyes(g, c, r, out = 0.6) {
  const parts = [];
  for (const s of [-1, 1]) {
    const [x, y, z] = [c[0] * s, c[1], c[2]];
    const pz = z + r * out * 0.72; // tâm con ngươi (nhô ra trước lòng trắng một chút)
    parts.push(P(g.ball, 0xffffff, [x, y, z], [r, r * 1.12, r * out], [0, s * 0.35, 0], 1, 1));
    parts.push(P(g.sm, 0x2b1d3a, [x + s * r * 0.1, y - r * 0.05, pz], [r * 0.6, r * 0.72, r * 0.3], [0, s * 0.35, 0], 1, 1));
    parts.push(P(g.sm, 0xffffff, [x - s * r * 0.02, y + r * 0.28, pz + r * 0.26], [r * 0.22, r * 0.22, r * 0.1], null, 1, 1));
  }
  return parts;
}
const smile = (g, pos, r, col = 0x6a2c47) => P(g.smile, col, pos, [r, r, r], [0, 0, Math.PI], 1, 1);
const cheeks = (g, x, y, z, r, yaw = 0.6) => [-1, 1].map((s) => P(g.sm, 0xff9db8, [s * x, y, z], [r, r * 0.66, r * 0.34], [0, s * yaw, 0], 1, 1));

// ---------------- Khủng long con (cao ~1,1 m, mặt nhìn theo +z) ----------------
export const BABY_LOOKS = [
  { body: 0xffd35c, belly: 0xfff4d6, plate: 0xff8a5c },
  { body: 0xff9f80, belly: 0xffeede, plate: 0xffd23f },
  { body: 0x7cc8f0, belly: 0xeef9ff, plate: 0xffb347 },
  { body: 0x95e0a2, belly: 0xf6ffe2, plate: 0xff8ab8 },
  { body: 0xffb04f, belly: 0xfff2d2, plate: 0x4fc2a6 },
];
export function makeBabyDino(look = BABY_LOOKS[0], { headPlates = true } = {}) {
  const g = geos();
  const skin = skinMat(), shiny = shinyMat();
  const root = new THREE.Group();
  const torso = new THREE.Group(); // nhún lên xuống khi chạy
  root.add(torso);
  // thân tròn, bụng sáng, tay ngắn, hàng gai mềm trên lưng
  const back = [0.35, 0.75, 1.15, 1.55].map((a, i) => {
    const y = 0.64 + 0.4 * Math.cos(a), z = -0.02 - 0.46 * Math.sin(a), h = 0.2 - i * 0.025;
    return P(g.cone, look.plate, [0, y + Math.cos(a) * h * 0.3, z - Math.sin(a) * h * 0.3], [0.05, h, 0.085], [-a, 0, 0]);
  });
  torso.add(new THREE.Mesh(bake([
    P(g.ball, look.body, [0, 0.64, -0.02], [0.37, 0.4, 0.46]),
    P(g.ball, look.belly, [0, 0.57, 0.17], [0.27, 0.3, 0.28], null, 0.9, 1.02),
    P(g.ball, look.body, [0, 0.88, 0.12], [0.22, 0.2, 0.22]),
    ...[-1, 1].map((s) => P(g.cap(0.05, 0.1), look.body, [s * 0.25, 0.68, 0.28], 1, [-0.94, 0, s * 0.3])),
    ...back,
  ]), skin));
  // đầu: mõm tròn, mắt to, má hồng, miệng cười, hai gai nhỏ trên đỉnh
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0.17);
  torso.add(head);
  head.add(new THREE.Mesh(bake([
    P(g.ball, look.body, [0, 0.06, 0], [0.3, 0.28, 0.3]),
    P(g.ball, look.body, [0, -0.05, 0.22], [0.22, 0.17, 0.2]),
    P(g.ball, look.belly, [0, -0.12, 0.2], [0.17, 0.075, 0.16], null, 0.9, 1),
    ...(headPlates ? [P(g.cone, look.plate, [0, 0.36, -0.03], [0.04, 0.13, 0.065], [-0.25, 0, 0]), P(g.cone, look.plate, [0, 0.3, -0.17], [0.035, 0.11, 0.06], [-0.75, 0, 0])] : []),
    ...cheeks(g, 0.19, -0.05, 0.21, 0.065),
    smile(g, [0, -0.07, 0.415], 0.065),
  ]), skin));
  head.add(new THREE.Mesh(bake([
    ...eyes(g, [0.13, 0.15, 0.24], 0.085),
    ...[-1, 1].map((s) => P(g.sm, 0x6a2c47, [s * 0.06, 0.02, 0.41], 0.02, null, 1, 1)),
  ]), shiny));
  // đuôi (lắc lư)
  const tail = new THREE.Group();
  tail.position.set(0, 0.6, -0.38);
  torso.add(tail);
  const td = [0, -Math.sin(0.22), -Math.cos(0.22)];
  tail.add(new THREE.Mesh(bake([
    P(g.cone, look.body, [td[0] * 0.33, td[1] * 0.33, td[2] * 0.33], [0.19, 0.66, 0.19], [-Math.PI / 2 - 0.22, 0, 0]),
    P(g.cone, look.plate, [0, 0.13 + td[1] * 0.18, td[2] * 0.18], [0.035, 0.12, 0.06], [-0.5, 0, 0]),
  ]), skin));
  // hai chân (bước chạy)
  const legs = [-1, 1].map((s) => {
    const L = new THREE.Group();
    L.position.set(s * 0.17, 0.42, 0.02);
    root.add(L);
    L.add(new THREE.Mesh(bake([
      P(g.cap(0.1, 0.12), look.body, [0, -0.15, 0]),
      P(g.ball, look.body, [0, -0.33, 0.07], [0.13, 0.085, 0.18]),
    ]), skin));
    L.add(new THREE.Mesh(bake([-0.06, 0, 0.06].map((x) => P(g.sm, 0xfff6e8, [x, -0.36, 0.24], 0.035, null, 1, 1))), shiny));
    return L;
  });
  return { root, torso, head, tail, legs, phase: Math.random() * 6, look: 0, lookT: 2 + Math.random() * 3 };
}
// run: 0 (đứng chờ) .. 1 (chạy nhanh); side: bên trái (-1) / phải (1) đường để biết quay đầu về phía nào
export function animateBaby(b, dt, t, run, speed = 0, side = 0) {
  b.phase += dt * (4 + speed * 1.15);
  const p = b.phase, k = clamp(run, 0, 1);
  const swing = Math.sin(p);
  b.legs[0].rotation.x = swing * 0.85 * k;
  b.legs[1].rotation.x = -swing * 0.85 * k;
  // đứng chờ thì thỉnh thoảng nhún nhảy tại chỗ
  const hop = (1 - k) * Math.pow(Math.max(0, Math.sin(t * 2.3 + b.phase * 0.01 + b.legs[0].position.x * 9)), 12) * 0.22;
  b.torso.position.y = Math.abs(Math.sin(p)) * 0.07 * k + hop;
  b.legs[0].position.y = b.legs[1].position.y = 0.42 + hop;
  b.torso.rotation.x = 0.12 * k;
  b.tail.rotation.y = Math.sin(p) * 0.28 * (0.4 + k);
  // thỉnh thoảng quay đầu nhìn về phía bé
  b.lookT -= dt;
  if (b.lookT < 0) { b.look = b.look ? 0 : 1; b.lookT = b.look ? 1.3 : 3 + Math.random() * 3; }
  b.head.rotation.y = damp(b.head.rotation.y, b.look ? side * 1.25 : Math.sin(t * 0.7 + p * 0.02) * 0.3 * (1 - k), 5, dt);
  b.head.rotation.x = -0.12 * k + Math.sin(p * 2) * 0.05 * k;
}

// ---------------- Khủng long cổ dài (cao ~7 m khi vươn cổ, mặt nhìn theo +z) ----------------
export const LONGNECK_LOOKS = [
  { body: 0x6cc6a8, belly: 0xeaf6c8, spot: 0x4fa88c },
  { body: 0x8fb8f0, belly: 0xf0f6ff, spot: 0x6f96d8 },
  { body: 0xf0a878, belly: 0xfff0dc, spot: 0xd88a5c },
];
export function makeLongNeck(look = LONGNECK_LOOKS[0]) {
  const g = geos();
  const skin = skinMat(), shiny = shinyMat();
  const root = new THREE.Group();
  const spot = (pos, sc, rot) => P(g.ball, look.spot, pos, sc, rot, 0.9, 1);
  // thân, bụng, đốm lưng, bốn chân cột tròn, bàn chân có móng
  const legs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    legs.push(P(g.cyl, look.body, [sx * 0.78, 0.9, sz * 1.05], [0.42, 1.8, 0.42], null, 0.72, 1));
    legs.push(P(g.ball, look.body, [sx * 0.78, 0.16, sz * 1.05 + 0.08], [0.5, 0.22, 0.55]));
  }
  root.add(new THREE.Mesh(bake([
    P(g.ball, look.body, [0, 2.45, 0], [1.4, 1.2, 1.95], null, 0.72, 1.04),
    P(g.ball, look.belly, [0, 2.05, 0.3], [1.1, 0.88, 1.45], null, 0.85, 1),
    spot([0.55, 3.5, 0.5], [0.32, 0.1, 0.38]), spot([-0.6, 3.45, -0.4], [0.36, 0.1, 0.4]), spot([0.2, 3.52, -0.9], [0.28, 0.1, 0.32]),
    spot([-0.25, 3.48, 0.95], [0.26, 0.1, 0.3]), spot([1.1, 3.15, -0.2], [0.1, 0.3, 0.36], [0, 0, -0.9]), spot([-1.05, 3.1, 0.6], [0.1, 0.28, 0.34], [0, 0, 0.9]),
    ...legs,
  ]), skin));
  const nails = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const dx of [-0.22, 0, 0.22]) nails.push(P(g.sm, 0xfff6e8, [sx * 0.78 + dx, 0.13, sz * 1.05 + 0.58], [0.1, 0.09, 0.08], null, 1, 1));
  root.add(new THREE.Mesh(bake(nails), shiny));
  // đuôi dài (lắc lư chậm)
  const tail = new THREE.Group();
  tail.position.set(0, 2.35, -1.6);
  root.add(tail);
  const a = 0.3, d = [0, -Math.sin(a), -Math.cos(a)];
  tail.add(new THREE.Mesh(bake([
    P(g.cone, look.body, [0, d[1] * 2.1, d[2] * 2.1], [0.78, 4.2, 0.78], [-Math.PI / 2 - a, 0, 0], 0.75, 1),
    spot([0, 0.55 + d[1] * 1.2, d[2] * 1.2], [0.22, 0.08, 0.3]), spot([0, 0.36 + d[1] * 2.2, d[2] * 2.2], [0.16, 0.07, 0.22]),
  ]), skin));
  // cổ (gập lên / xuống) và đầu (luôn giữ thăng bằng)
  const neck = new THREE.Group();
  neck.position.set(0, 3.0, 1.4);
  root.add(neck);
  const ng = new THREE.CylinderGeometry(0.36, 0.66, 3.8, hi() ? 18 : 10, 4);
  ng.translate(0, 1.9, 0);
  neck.add(new THREE.Mesh(bake([P(ng, look.body, [0, 0, 0], 1, null, 0.85, 1.02), spot([0, 2.2, -0.46], [0.16, 0.3, 0.1], [0.08, 0, 0]), spot([0, 1.1, -0.58], [0.2, 0.36, 0.1], [0.12, 0, 0])]), skin));
  ng.dispose();
  const head = new THREE.Group();
  head.position.set(0, 3.8, 0);
  neck.add(head);
  head.add(new THREE.Mesh(bake([
    P(g.ball, look.body, [0, 0.12, 0.15], [0.55, 0.48, 0.66]),
    P(g.ball, look.body, [0, -0.02, 0.62], [0.44, 0.34, 0.4]),
    P(g.ball, look.belly, [0, -0.17, 0.56], [0.36, 0.14, 0.34], null, 0.9, 1),
    spot([0, 0.58, 0.02], [0.16, 0.12, 0.16]),
    ...cheeks(g, 0.36, -0.04, 0.62, 0.11),
    smile(g, [0, -0.1, 1.0], 0.13),
  ]), skin));
  head.add(new THREE.Mesh(bake([
    ...eyes(g, [0.26, 0.32, 0.6], 0.15),
    ...[-1, 1].map((s) => P(g.sm, 0x4a3050, [s * 0.13, 0.1, 1.0], 0.035, null, 1, 1)),
  ]), shiny));
  // cây cao bên cạnh: lá ở đúng tầm miệng khi vươn cổ lên
  const tr = [1.5, 0, 3.7];
  root.add(new THREE.Mesh(bake([
    P(g.cyl, 0x9a6a44, [tr[0], 2.9, tr[2]], [0.3, 5.8, 0.3], null, 0.7, 1),
    P(g.cyl, 0x9a6a44, [tr[0] + 0.5, 4.6, tr[2] - 0.2], [0.09, 1.2, 0.09], [0, 0, -0.8], 0.8, 1),
    P(g.leaf, 0x4fae5a, [tr[0], 6.5, tr[2]], [1.9, 1.35, 1.9], null, 0.62, 1.03),
    P(g.leaf, 0x63c068, [tr[0] + 0.9, 7.3, tr[2] - 0.5], [1.25, 0.95, 1.25], null, 0.66, 1.05),
    P(g.leaf, 0x3f9f63, [tr[0] - 0.8, 6.0, tr[2] + 0.6], [1.2, 0.9, 1.2], null, 0.62, 1),
    P(g.leaf, 0x5ab870, [tr[0] + 1.3, 5.2, tr[2] - 0.2], [0.8, 0.6, 0.8], null, 0.62, 1),
  ]), skin));
  return { root, neck, head, tail, ph: Math.random() * 6 };
}
// vươn cổ ăn lá trên cây (nhai nhóp nhép) rồi cúi xuống gặm dương xỉ, cứ thế lặp lại
export function animateLongNeck(d, t) {
  const c = 0.5 - 0.5 * Math.cos(t * 0.42 + d.ph); // 0: ngẩng cao, 1: cúi xuống
  const e = c * c * (3 - 2 * c);
  const pitch = 0.16 + 1.62 * e;
  d.neck.rotation.x = pitch;
  d.neck.rotation.y = Math.sin(t * 0.31 + d.ph) * 0.12;
  const chew = Math.sin(t * 7.5 + d.ph) * 0.06 * (1 - Math.abs(2 * e - 1));
  d.head.rotation.x = -pitch + 0.18 + 0.25 * e + chew;
  d.tail.rotation.y = Math.sin(t * 0.8 + d.ph) * 0.22;
}

// ---------------- Thằn lằn bay (sải cánh ~4,4 m, mặt nhìn theo +z) ----------------
export const PTERO_LOOKS = [
  { body: 0xff9f6e, wing: 0xffc792, crest: 0xffd23f, belly: 0xfff0dc },
  { body: 0x9f8cf0, wing: 0xc9bcff, crest: 0xff8ab8, belly: 0xf3efff },
  { body: 0x5ec8b0, wing: 0x9fe6d6, crest: 0xffb347, belly: 0xeafff8 },
];
export function makePterosaur(look = PTERO_LOOKS[0]) {
  const g = geos();
  const skin = skinMat(), shiny = shinyMat();
  const root = new THREE.Group();
  root.add(new THREE.Mesh(bake([
    P(g.ball, look.body, [0, 0, 0], [0.32, 0.3, 0.56]),
    P(g.ball, look.belly, [0, -0.09, 0.06], [0.25, 0.2, 0.42], null, 0.9, 1),
    P(g.cone, look.body, [0, 0.02, -0.68], [0.1, 0.4, 0.1], [-Math.PI / 2, 0, 0]),
    ...[-1, 1].map((s) => P(g.cap(0.04, 0.16), look.body, [s * 0.1, -0.22, -0.34], 1, [-1.2, 0, 0])),
    // đầu: mào cong ra sau, mỏ tròn đầu
    P(g.ball, look.body, [0, 0.22, 0.58], [0.27, 0.25, 0.3]),
    P(g.cap(0.085, 0.42), 0xffb347, [0, 0.16, 0.98], 1, [Math.PI / 2, 0, 0]),
    P(g.cone, look.crest, [0, 0.5, 0.3], [0.09, 0.5, 0.15], [-0.93, 0, 0]),
    ...cheeks(g, 0.17, 0.12, 0.74, 0.06),
  ]), skin));
  root.add(new THREE.Mesh(bake(eyes(g, [0.14, 0.3, 0.78], 0.075)), shiny));
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.22, 0.08, 0.06);
    root.add(w);
    w.add(new THREE.Mesh(bake([
      P(g.ball, look.wing, [s * 1.0, 0, -0.04], [1.0, 0.05, 0.44], null, 1, 1),
      P(g.ball, look.wing, [s * 1.9, -0.02, -0.18], [0.45, 0.04, 0.22], [0, s * 0.25, 0], 1, 1),
      P(g.cap(0.045, 1.6), look.body, [s * 1.0, 0.02, 0.36], 1, [0, 0, Math.PI / 2]),
    ]), skin));
    return w;
  });
  return { root, wings, ph: Math.random() * 6 };
}
// vỗ cánh rồi lượn
export function animatePterosaur(p, t) {
  const glide = Math.sin(t * 0.45 + p.ph) > 0.35 ? 0.25 : 1;
  const f = Math.sin(t * 6.5 + p.ph) * 0.55 * glide + 0.08;
  p.wings[0].rotation.z = -f;
  p.wings[1].rotation.z = f;
}

// ---------------- Khủng Long Vua (chặng cuối hành trình): to, hiền, vương miện vàng, áo choàng đỏ ----------------
// Chạy cạnh đường đua (không vào làn của bé, không đuổi bắt ai), thỉnh thoảng quay sang nhìn bé và cười.
export const KING_DEF = { id: 'king', name: 'Khủng Long Vua', css: '#f0a020', king: true, desc: 'Vua của thung lũng, rất hiền' };
const KING_LOOK = { body: 0xffc23d, belly: 0xfff3cf, plate: 0xff7a3d };
export function makeKingDino() {
  const g = geos();
  const b = makeBabyDino(KING_LOOK, { headPlates: false });
  const gems = [0xff5c8a, 0x5ec8e8, 0x8bd450];
  b.head.add(new THREE.Mesh(bake([
    P(g.cyl, 0xffd23f, [0, 0.36, 0.0], [0.18, 0.09, 0.18], null, 0.88, 1.06),
    ...[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return P(g.cone, 0xffd23f, [Math.sin(a) * 0.15, 0.48, Math.cos(a) * 0.15], [0.05, 0.14, 0.05], null, 0.9, 1.06); }),
    ...[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return P(g.sm, gems[k % 3], [Math.sin(a) * 0.183, 0.36, Math.cos(a) * 0.183], 0.032, null, 1, 1); }),
  ]), shinyMat()));
  b.torso.add(new THREE.Mesh(bake([
    P(g.ball, 0xe8424f, [0, 0.7, -0.33], [0.36, 0.4, 0.12], [0.28, 0, 0], 0.8, 1.05),
    P(g.cyl, 0xffd23f, [0, 0.98, -0.2], [0.16, 0.05, 0.16], [0.6, 0, 0], 0.9, 1.05),
  ]), skinMat()));
  return b;
}
export class KingDino {
  constructor() {
    this.def = KING_DEF;
    this.root = new THREE.Group();
    this.b = makeKingDino();
    this.b.root.scale.setScalar(2.3);
    this.b.root.rotation.y = Math.PI;
    this.root.add(this.b.root);
    shadowize(this.b.root);
    this.headY = 2.6;
    this.time = 0;
    this.tag = null;
    this.tagLift = 0.45;
    this.podiumMode = null;
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), basic(0xffffff, { map: blobTexture(), transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.03;
    this.root.add(this.shadow);
  }
  setFacing(f) { this.b.root.rotation.y = f === 'camera' ? 0 : Math.PI; }
  setGear() {}
  setMarker() {}
  express() {}
  setTag(text, color, h = 0.62, lift = 0.5) {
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
  animate(dt, st) {
    this.time += dt;
    const mode = st.mode || 'idle';
    const run = mode === 'run' ? clamp((st.speed || 0) / 11, 0.35, 1) : 0;
    animateBaby(this.b, dt, this.time, run, (st.speed || 0) * 0.45, 1);
    if (mode === 'cheer' || mode === 'clap') { // nhún nhảy mừng
      const c = Math.abs(Math.sin(this.time * 6));
      this.b.torso.position.y = c * 0.14;
      this.b.legs[0].position.y = this.b.legs[1].position.y = 0.42 + c * 0.14;
    }
    this.shadow.position.y = 0.03 - (st.y || 0);
    if (this.tag) this.tag.position.y = this.headY + this.tagLift;
  }
  dispose() {}
}
