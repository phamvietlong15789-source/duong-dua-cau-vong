// Vật phẩm trên đường đua (bản 2.3): hình vật phẩm nằm trong bong bóng trên đường, và hiệu ứng trên nhân vật khi bé đang dùng:
// Giày Gió (vệt gió — vẽ bằng hạt trong main.js), Khiên Bong Bóng (bong bóng trong suốt bao quanh bé),
// Nam Châm (nam châm đỏ bay trên đầu, vòng sáng quanh người), Khủng Long Con (bé ngồi trên lưng bạn khủng long con chạy).
// Mọi hình đều tự vẽ bằng khối tròn bo mềm (không lấy hình từ game nào).
import * as THREE from 'three';
import { soft, gloss, glass, glow, starGeometry, hi } from './materials.js';
import { P, bake } from './characters.js';
import { makeBabyDino, animateBaby, BABY_LOOKS } from './dinos.js';

export const ITEM_INFO = {
  shoe: { name: 'Giày Gió', color: '#2fa8ec', glow: 0x7fd8ff, say: 'Giày Gió! Chạy nhanh hơn!', first: 'Giày Gió! Bé chạy nhanh hơn trong 6 giây!' },
  shield: { name: 'Khiên Bong Bóng', color: '#16a9c4', glow: 0x9ff0ff, say: 'Khiên Bong Bóng!', first: 'Khiên Bong Bóng! Va vào vật cản cũng không sao!' },
  magnet: { name: 'Nam Châm', color: '#f0475a', glow: 0xff9a9a, say: 'Nam Châm! Hút sao về!', first: 'Nam Châm! Sao tự bay về phía bé!' },
  dino: { name: 'Khủng Long Con', color: '#3fa83a', glow: 0xb8f07a, say: 'Cưỡi Khủng Long Con!', first: 'Cưỡi Khủng Long Con! Húc bay mọi vật cản!' },
};

let G = null, Gtier = null;
function geos() {
  const t = hi() ? 'h' : 'l';
  if (G && Gtier === t) return G;
  const q = t === 'h';
  G = {
    ball: new THREE.SphereGeometry(1, q ? 24 : 14, q ? 16 : 10),
    cyl: new THREE.CylinderGeometry(1, 1, 1, q ? 16 : 10),
    arc: new THREE.TorusGeometry(0.2, 0.075, q ? 10 : 6, q ? 24 : 14, Math.PI),
    ring: new THREE.TorusGeometry(0.3, 0.035, 8, q ? 32 : 18),
    star: starGeometry(),
    bubble: new THREE.SphereGeometry(1, q ? 28 : 16, q ? 20 : 12),
  };
  Gtier = t;
  return G;
}
const skinMat = () => soft(0xffffff, { vc: true, rough: 0.5, rimK: 1.2 });
const shinyMat = () => gloss(0xffffff, { vc: true, rough: 0.2 });

// Hình vật phẩm (cỡ ~0,6 m, tâm ở gốc toạ độ)
export function itemModel(kind) {
  const g = geos();
  const root = new THREE.Group();
  if (kind === 'shoe') { // giày thể thao xanh có đôi cánh trắng
    root.add(new THREE.Mesh(bake([
      P(g.ball, 0x3dbbf5, [0, 0.05, -0.02], [0.17, 0.14, 0.29]),
      P(g.ball, 0x2a9fe0, [0, 0.16, -0.12], [0.13, 0.08, 0.12]),
      P(g.ball, 0xffffff, [0, 0.0, 0.2], [0.15, 0.1, 0.13], null, 0.92, 1),
      P(g.ball, 0xffffff, [0, -0.08, 0.0], [0.19, 0.055, 0.34], null, 0.92, 1),
      ...[-1, 1].map((s) => P(g.ball, 0xffd23f, [s * 0.155, 0.05, 0.0], [0.02, 0.05, 0.14], null, 1, 1)),
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => P(g.ball, 0xffffff, [s * (0.19 + k * 0.03), 0.14 + k * 0.05, -0.12 - k * 0.02], [0.03, 0.06, 0.17 - k * 0.03], [0.7, 0, s * (0.6 + k * 0.25)], 0.95, 1))),
    ]), skinMat()));
  } else if (kind === 'shield') { // khiên tròn xanh ngọc viền vàng, ngôi sao trắng ở giữa
    root.add(new THREE.Mesh(bake([
      P(g.ball, 0x36c2d8, [0, 0, 0], [0.3, 0.34, 0.09], null, 0.85, 1.05),
      P(g.ring, 0xffd23f, [0, 0, 0.02], [1.02, 1.14, 1.4], null, 1, 1),
      P(g.star, 0xffffff, [0, 0.0, 0.07], [0.42, 0.42, 0.3], null, 1, 1),
    ]), shinyMat()));
  } else if (kind === 'magnet') { // nam châm chữ U màu đỏ, hai đầu bạc
    root.add(new THREE.Mesh(bake([
      P(g.arc, 0xf0475a, [0, -0.05, 0], 1, [0, 0, Math.PI], 0.85, 1.05),
      ...[-1, 1].map((s) => P(g.cyl, 0xf0475a, [s * 0.2, 0.05, 0], [0.075, 0.2, 0.075], null, 0.9, 1.05)),
      ...[-1, 1].map((s) => P(g.cyl, 0xe4ebf2, [s * 0.2, 0.19, 0], [0.079, 0.09, 0.079], null, 1, 1)),
    ]), shinyMat()));
  } else { // bạn khủng long con tí hon
    const b = makeBabyDino(BABY_LOOKS[1]);
    b.root.scale.setScalar(0.44);
    b.root.position.y = -0.26;
    b.root.rotation.y = 0.5;
    root.add(b.root);
  }
  return root;
}

// Bong bóng bọc vật phẩm trên đường: trong suốt ở giữa, sáng dần ra mép, chấm sáng phía trên
export function itemBubble() {
  const g = geos();
  const grp = new THREE.Group();
  const b = new THREE.Mesh(g.bubble, glass(0xeafcff, 0.16, 0.9));
  b.scale.setScalar(0.6);
  b.renderOrder = 2;
  const hl = new THREE.Mesh(g.ball, soft(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6, transparent: true, opacity: 0.85, depthWrite: false }));
  hl.position.set(-0.2, 0.26, 0.4);
  hl.scale.set(0.11, 0.07, 0.04);
  hl.rotation.z = 0.6;
  hl.renderOrder = 3;
  grp.add(b, hl);
  return grp;
}

const RIDE_LIFT = 1.0; // bé ngồi cao hơn mặt đất bao nhiêu khi cưỡi khủng long con

function fxOf(ch) {
  if (ch.itemFx) return ch.itemFx;
  const g = geos();
  const F = { rideK: 0, shieldK: 0, magK: 0 };
  // khủng long con để cưỡi (to hơn bạn chạy bên đường), mặt nhìn về phía trước như nhân vật
  F.mount = makeBabyDino(BABY_LOOKS[3]);
  F.mount.root.rotation.y = Math.PI;
  F.mount.root.visible = false;
  ch.root.add(F.mount.root);
  // bong bóng bảo vệ
  F.bubble = new THREE.Group();
  const sph = new THREE.Mesh(g.bubble, glass(0xc8f6ff, 0.2, 1.0));
  sph.renderOrder = 4;
  const hl = new THREE.Mesh(g.ball, soft(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.7, transparent: true, opacity: 0.8, depthWrite: false }));
  hl.position.set(-0.4, 0.5, 0.62);
  hl.scale.set(0.16, 0.1, 0.05);
  hl.rotation.z = 0.6;
  hl.renderOrder = 5;
  F.bubble.add(sph, hl);
  F.bubble.visible = false;
  ch.root.add(F.bubble);
  // nam châm bay trên đầu + vòng sáng quanh người
  F.magnet = itemModel('magnet');
  F.magnet.visible = false;
  ch.root.add(F.magnet);
  F.ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 6, 40), glow(0xff7a8a, 0.9, { transparent: true, opacity: 0.75, depthWrite: false }));
  F.ring.rotation.x = Math.PI / 2;
  F.ring.visible = false;
  ch.root.add(F.ring);
  for (const o of [F.mount.root, F.bubble, F.magnet, F.ring]) o.traverse((m) => { if (m.isMesh) { m.castShadow = o === F.mount.root; m.receiveShadow = false; } });
  ch.itemFx = F;
  return F;
}

// Mỗi khung hình (bé đang đua): R là bé (R.fx: còn bao nhiêu giây). Trả về độ nâng nhân vật (cưỡi khủng long).
export function updateItemFx(ch, R, dt, time) {
  const fx = R.fx;
  if (!ch.itemFx && !(fx.dino > 0 || fx.shield > 0 || fx.magnet > 0)) return 0;
  const F = fxOf(ch);
  const step = (k, on, tIn, tOut) => (on ? Math.min(1, k + dt / tIn) : Math.max(0, k - dt / tOut));
  // cưỡi khủng long con: khủng long phồng ra dưới chân bé, bé được nâng lên lưng
  F.rideK = step(F.rideK, fx.dino > 0, 0.3, 0.3);
  const rk = F.rideK, lift = RIDE_LIFT * (rk * rk * (3 - 2 * rk));
  const M = F.mount;
  M.root.visible = rk > 0.01;
  if (M.root.visible) {
    const pop = fx.dino > 0 ? 1 + 0.15 * Math.sin(Math.min(1, rk) * Math.PI) : 1;
    M.root.scale.setScalar(Math.max(0.001, 1.45 * rk * pop));
    M.root.position.y = -lift;
    animateBaby(M, dt, time, 1, R.speed || 0, 0);
  }
  // bong bóng bảo vệ: rung rinh, sắp hết thì nhấp nháy
  F.shieldK = step(F.shieldK, fx.shield > 0, 0.25, 0.18);
  F.bubble.visible = F.shieldK > 0.01 && !(fx.shield > 0 && fx.shield < 1.5 && Math.sin(time * 20) < -0.3);
  if (F.bubble.visible) {
    const w = Math.sin(time * 5) * 0.04, s = (rk > 0.5 ? 1.6 : 1.18) * F.shieldK;
    F.bubble.scale.set(s * (1 + w), s * (1 - w), s * (1 + w));
    F.bubble.position.y = rk > 0.5 ? 0.25 : 1.0;
  }
  // nam châm: bay lơ lửng trên đầu, xoay; vòng sáng quanh hông
  F.magK = step(F.magK, fx.magnet > 0, 0.25, 0.2);
  const mv = F.magK > 0.01 && !(fx.magnet > 0 && fx.magnet < 1.5 && Math.sin(time * 20) < -0.3);
  F.magnet.visible = F.ring.visible = mv;
  if (mv) {
    F.magnet.scale.setScalar(1.1 * F.magK);
    F.magnet.position.set(0, (ch.headY || 1.68) + 0.95 + Math.sin(time * 4) * 0.08, 0);
    F.magnet.rotation.set(0, time * 2.5, Math.sin(time * 3) * 0.2);
    F.ring.position.y = 0.85;
    F.ring.scale.setScalar(F.magK * (1 + 0.08 * Math.sin(time * 9)));
    F.ring.rotation.z = time * 2;
  }
  return lift;
}

// Tư thế ngồi trên lưng khủng long con, hai tay giơ lên reo hò
export function ridePose(time) {
  const c = Math.sin(time * 8);
  return { by: -0.22, bx: 0.08, ll: -1.3, rl: -1.3, axL: -0.25, axR: -0.25, azL: 2.05 + c * 0.25, azR: 2.05 - c * 0.25, hz: c * 0.06, mouth: 'wide', eyes: 'happy', k: 1.4 };
}

// Tắt hết hiệu ứng (lên bục nhận giải, đổi cuộc đua…)
export function hideItemFx(ch) {
  const F = ch && ch.itemFx;
  if (!F) return;
  F.rideK = F.shieldK = F.magK = 0;
  F.mount.root.visible = F.bubble.visible = F.magnet.visible = F.ring.visible = false;
}
