// Zombie hoạt hình dễ thương (tự thiết kế cho game, không lấy từ game nào): đầu tròn to màu pastel,
// mắt to nhỏ lệch nhau, băng cá nhân trên trán, má hồng, tóc ba sợi, áo vá, giày hai màu, tay giơ ra trước, đi lắc lư.
// Chúng chỉ muốn cướp kẹo / sao của bé, không làm hại ai: bị chạy thoát thì vấp ngã lăn ra, về đích thì nhảy múa.
import * as THREE from 'three';
import { soft, gloss, starGeometry, hi } from './materials.js';
import { P, bake } from './characters.js';
import { clamp, damp } from '../shared/util.js';

export const ZOMBIE_LOOKS = [
  { skin: 0x9fe08a, shirt: 0xff9ec4, patch: 0xffe36b, pants: 0x6f7fd8, hair: 0x4f8a45, shoes: [0xff6b6b, 0x5aa8ff] },
  { skin: 0xc8b8f6, shirt: 0x7fd8e8, patch: 0xff9ec4, pants: 0x8a6ad0, hair: 0x6a52b0, shoes: [0xffb347, 0x7ad86a] },
  { skin: 0xa6e8cf, shirt: 0xffd36b, patch: 0x7fd8e8, pants: 0x5a9ad8, hair: 0x3f8f78, shoes: [0xc59bff, 0xff6b6b] },
  { skin: 0xbfe59a, shirt: 0xc59bff, patch: 0x9fe08a, pants: 0xff8f6b, hair: 0x5f8a3a, shoes: [0x5aa8ff, 0xffd36b] },
];

let G = null, Gtier = null;
function geos() {
  const t = hi() ? 'h' : 'l';
  if (G && Gtier === t) return G;
  const k = t === 'h' ? 1 : 0.65;
  G = {
    ball: new THREE.SphereGeometry(1, Math.round(30 * k), Math.round(22 * k)),
    cap: (r, l) => new THREE.CapsuleGeometry(r, l, 4, Math.round(14 * k)),
    cone: new THREE.ConeGeometry(1, 1, Math.round(10 * k)),
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, Math.round(16 * k)),
  };
  Gtier = t;
  return G;
}

const HEAD_Y = 1.46, HR = 0.44;
// điểm trên mặt cầu đầu (để dán mắt, má, băng cá nhân)
const onHead = (x, y, out = 0) => [x, y, Math.sqrt(Math.max(0.01, HR * HR - x * x - y * y)) * 0.97 + out];

export class Zombie {
  constructor(look = ZOMBIE_LOOKS[0], seed = 0) {
    const g = geos();
    this.look = look;
    this.root = new THREE.Group();
    this.pivot = new THREE.Group(); // nghiêng / lắc cả người quanh bàn chân
    this.root.add(this.pivot);
    const fur = soft(0xffffff, { vc: true, rough: 0.7, rimK: 1.4 });
    const shiny = gloss(0xffffff, { vc: true, rough: 0.22 });
    this.mats = [fur, shiny];
    this.geos = [];
    const own = (geo) => { this.geos.push(geo); return geo; };
    const L = look;
    // thân: áo vá, gấu áo rách răng cưa, cạp quần
    const body = own(bake([
      P(g.cap(0.3, 0.22), L.shirt, [0, 0.8, 0], [1.08, 1, 0.86]),
      P(g.box, L.patch, [0.13, 0.86, 0.255], [0.16, 0.15, 0.03], [0, 0, 0.2]),
      P(g.box, L.patch, [-0.1, 0.78, -0.255], [0.14, 0.13, 0.03], [0, 0, -0.3]),
      ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return P(g.cone, L.shirt, [Math.sin(a) * 0.27, 0.52, Math.cos(a) * 0.23], [0.07, 0.1, 0.07], [Math.PI, 0, 0]); }),
      P(g.cyl, L.pants, [0, 0.52, 0], [0.27, 0.12, 0.23]),
      P(g.cyl, L.skin, [0, 1.07, 0], [0.11, 0.12, 0.11]),
    ]));
    this.body = new THREE.Mesh(body, fur);
    this.pivot.add(this.body);
    // đầu: tóc ba sợi, tai, mắt to nhỏ lệch nhau, má hồng, băng cá nhân chéo
    this.head = new THREE.Group();
    this.head.position.y = HEAD_Y;
    this.pivot.add(this.head);
    const eyeL = onHead(-0.15, 0.05, -0.02), eyeR = onHead(0.16, 0.07, -0.02);
    const headParts = [
      P(g.ball, L.skin, [0, 0, 0], [HR, HR * 0.93, HR * 0.95]),
      P(g.ball, L.skin, [-HR * 0.97, -0.02, 0], [0.08, 0.1, 0.07]),
      P(g.ball, L.skin, [HR * 0.97, -0.02, 0], [0.08, 0.1, 0.07]),
      P(g.cone, L.hair, [-0.1, HR * 0.9, 0.04], [0.05, 0.2, 0.05], [0, 0, 0.5]),
      P(g.cone, L.hair, [0.02, HR * 0.96, 0], [0.055, 0.24, 0.055], [0, 0, -0.05]),
      P(g.cone, L.hair, [0.13, HR * 0.88, -0.02], [0.045, 0.18, 0.045], [0, 0, -0.6]),
      P(g.ball, 0xffffff, eyeL, [0.135, 0.14, 0.07]),
      P(g.ball, 0xffffff, eyeR, [0.095, 0.1, 0.06]),
      P(g.ball, 0x2b1d3a, [eyeL[0] - 0.03, eyeL[1] + 0.03, eyeL[2] + 0.05], [0.06, 0.065, 0.03]),
      P(g.ball, 0x2b1d3a, [eyeR[0] + 0.025, eyeR[1] - 0.01, eyeR[2] + 0.045], [0.045, 0.048, 0.025]),
      P(g.ball, 0xffffff, [eyeL[0] - 0.045, eyeL[1] + 0.055, eyeL[2] + 0.075], [0.02, 0.02, 0.01]),
      P(g.ball, 0xffffff, [eyeR[0] + 0.012, eyeR[1] + 0.01, eyeR[2] + 0.065], [0.015, 0.015, 0.008]),
      P(g.ball, 0xff8fb1, onHead(-0.26, -0.13, -0.035), [0.075, 0.05, 0.03]),
      P(g.ball, 0xff8fb1, onHead(0.26, -0.12, -0.035), [0.075, 0.05, 0.03]),
      P(g.ball, L.skin, onHead(0.01, -0.06, -0.01), [0.05, 0.04, 0.04], null, 0.75, 0.9),
      P(g.box, 0xffe2bd, onHead(-0.1, 0.27, 0.005), [0.24, 0.07, 0.025], [-0.55, -0.2, 0.6]),
      P(g.box, 0xffe2bd, onHead(-0.1, 0.27, 0.01), [0.24, 0.07, 0.025], [-0.55, -0.2, -0.6]),
    ];
    this.headMesh = new THREE.Mesh(own(bake(headParts)), fur);
    this.head.add(this.headMesh);
    // miệng (mở / khép khi rên "ư…"), một chiếc răng
    const mouthPos = onHead(0.03, -0.2, -0.015);
    this.mouth = new THREE.Mesh(own(bake([
      P(g.ball, 0x6a2a4a, [0, 0, 0], [0.1, 0.07, 0.04]),
      P(g.box, 0xffffff, [-0.03, 0.045, 0.025], [0.035, 0.035, 0.015]),
    ])), shiny);
    this.mouth.position.set(...mouthPos);
    this.head.add(this.mouth);
    // tay: tay áo + cẳng tay + bàn tay (trỏ xuống dưới, xoay ra phía trước khi đi)
    const armGeo = (side) => own(bake([
      P(g.cap(0.105, 0.16), L.shirt, [0, -0.13, 0]),
      P(g.cap(0.085, 0.2), L.skin, [0, -0.36, 0]),
      P(g.ball, L.skin, [0, -0.55, 0.01], [0.11, 0.1, 0.09]),
      P(g.cone, L.skin, [side * 0.07, -0.6, 0.03], [0.03, 0.08, 0.03], [0, 0, side * 0.4]),
    ]));
    this.arms = [-1, 1].map((side) => {
      const a = new THREE.Group();
      a.position.set(side * 0.34, 1.0, 0);
      a.add(new THREE.Mesh(armGeo(side), fur));
      this.pivot.add(a);
      return a;
    });
    // chân: ống quần + giày hai màu khác nhau
    this.legs = [-1, 1].map((side, i) => {
      const l = new THREE.Group();
      l.position.set(side * 0.14, 0.5, 0);
      l.add(new THREE.Mesh(own(bake([
        P(g.cap(0.11, 0.2), L.pants, [0, -0.17, 0]),
        P(g.cyl, 0xffffff, [0, -0.34, 0], [0.1, 0.05, 0.1]),
      ])), fur));
      const shoe = new THREE.Mesh(own(bake([P(g.ball, L.shoes[i], [0, -0.43, 0.05], [0.13, 0.08, 0.18])])), shiny);
      l.add(shoe);
      this.pivot.add(l);
      return l;
    });
    // sao quay vòng trên đầu khi vấp ngã
    this.dizzy = new THREE.Group();
    const sg = own(starGeometry());
    const sm = gloss(0xffd23f, { rough: 0.25, emissive: 0xd98a00, emissiveIntensity: 0.5 });
    this.mats.push(sm);
    for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(sg, sm); st.scale.setScalar(0.32); this.dizzy.add(st); }
    this.dizzy.visible = false;
    this.root.add(this.dizzy);
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.ph = seed * 1.7; this.time = seed; this.mode = 'idle'; this.modeT = 0;
    this.yaw = 0;
  }

  setMode(m) { if (m !== this.mode) { this.mode = m; this.modeT = 0; } }

  // st: { speed }
  update(dt, st = {}) {
    this.time += dt; this.modeT += dt;
    const sp = st.speed || 0, m = this.mode, t = this.modeT;
    this.ph += dt * (1.3 + sp * 0.3) * Math.PI * 2;
    const s = Math.sin(this.ph), c = Math.cos(this.ph);
    // tư thế mục tiêu
    let bx = 0, bz = 0, by = 0, aL = -1.35, aR = -1.35, azL = 0.05, azR = -0.05, lL = 0, lR = 0, hz = 0, hx = 0, mouth = 0.5, k = 10;
    if (m === 'chase') {
      bx = 0.16; bz = s * 0.11; by = Math.abs(s) * 0.05;
      aL = -1.42 + s * 0.16; aR = -1.42 - s * 0.16; lL = s * 0.55; lR = -s * 0.55;
      hz = Math.sin(this.ph * 0.5) * 0.16; hx = 0.05;
      mouth = 0.35 + 0.45 * Math.max(0, Math.sin(this.time * 1.9));
    } else if (m === 'lunge') {
      bx = 0.42; by = 0.08; aL = aR = -1.62; azL = 0.25; azR = -0.25; lL = 0.6; lR = -0.3; mouth = 1; k = 16;
    } else if (m === 'trip') {
      // ngã sấp mặt, nằm chóng mặt một chút rồi lồm cồm đứng dậy
      const fall = clamp(t / 0.32, 0, 1), up = clamp((t - 1.15) / 0.45, 0, 1);
      bx = 1.38 * fall * (1 - up); by = -0.05 * fall * (1 - up);
      aL = -2.7 * fall * (1 - up) - 1.2 * up; aR = aL; azL = 0.5 * fall; azR = -0.5 * fall;
      lL = -0.5 * fall * (1 - up) + Math.sin(this.time * 14) * 0.25 * fall * (1 - up); lR = -lL;
      mouth = 0.8; k = 14;
      if (t > 1.8) this.setMode(st.after || 'chase');
    } else if (m === 'dance') {
      bz = Math.sin(this.time * 6) * 0.18; by = Math.abs(Math.sin(this.time * 6)) * 0.12;
      aL = -2.6 + Math.sin(this.time * 6) * 0.3; aR = -2.6 - Math.sin(this.time * 6) * 0.3; azL = 0.4; azR = -0.4;
      lL = Math.max(0, Math.sin(this.time * 6)) * 0.5; lR = Math.max(0, -Math.sin(this.time * 6)) * 0.5;
      hz = Math.sin(this.time * 3) * 0.22; mouth = 0.9;
    } else { // đứng lắc lư, rên khe khẽ
      bz = Math.sin(this.time * 1.6) * 0.06; aL = -1.25 + Math.sin(this.time * 2) * 0.08; aR = -1.25 - Math.sin(this.time * 2) * 0.08;
      hz = Math.sin(this.time * 0.9) * 0.12; mouth = 0.3 + 0.4 * Math.max(0, Math.sin(this.time * 1.3));
    }
    const p = this.pivot;
    p.rotation.x = damp(p.rotation.x, bx, k, dt);
    p.rotation.z = damp(p.rotation.z, bz, k, dt);
    p.position.y = damp(p.position.y, by, k, dt);
    const [A0, A1] = this.arms, [L0, L1] = this.legs;
    A0.rotation.x = damp(A0.rotation.x, aL, k, dt); A1.rotation.x = damp(A1.rotation.x, aR, k, dt);
    A0.rotation.z = damp(A0.rotation.z, azL, k, dt); A1.rotation.z = damp(A1.rotation.z, azR, k, dt);
    L0.rotation.x = damp(L0.rotation.x, lL, k, dt); L1.rotation.x = damp(L1.rotation.x, lR, k, dt);
    this.head.rotation.z = damp(this.head.rotation.z, hz, 8, dt);
    this.head.rotation.x = damp(this.head.rotation.x, hx, 8, dt);
    this.mouth.scale.y = damp(this.mouth.scale.y, 0.35 + mouth * 0.9, 12, dt);
    this.root.rotation.y = this.yaw;
    // sao chóng mặt
    const dz = m === 'trip' && t > 0.3 && t < 1.5;
    this.dizzy.visible = dz;
    if (dz) {
      const hp = new THREE.Vector3(0, HEAD_Y + 0.1, 0).applyEuler(p.rotation);
      this.dizzy.children.forEach((st2, i) => {
        const a = this.time * 5 + (i / 3) * Math.PI * 2;
        st2.position.set(hp.x + Math.cos(a) * 0.42, hp.y + 0.15 + Math.sin(a * 2) * 0.05, hp.z + Math.sin(a) * 0.42);
        st2.rotation.y = a;
      });
    }
  }

  dispose() {
    for (const g of this.geos) g.dispose();
    this.geos = [];
  }
}

// Mặt zombie nhỏ (SVG) cho bảng điểm
export function zombieSVG(look = ZOMBIE_LOOKS[0]) {
  const h = (n) => '#' + n.toString(16).padStart(6, '0');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 14l6 12M50 8v14M68 14l-6 12" stroke="${h(look.hair)}" stroke-width="7" stroke-linecap="round"/>
<circle cx="50" cy="56" r="38" fill="${h(look.skin)}"/><rect x="27" y="24" width="22" height="7" rx="3" fill="#ffe2bd" transform="rotate(-30 38 27)"/><rect x="27" y="24" width="22" height="7" rx="3" fill="#ffe2bd" transform="rotate(30 38 27)"/>
<circle cx="35" cy="52" r="12" fill="#fff"/><circle cx="66" cy="54" r="8.5" fill="#fff"/><circle cx="32" cy="49" r="6" fill="#2b1d3a"/><circle cx="68" cy="55" r="4.5" fill="#2b1d3a"/>
<circle cx="30" cy="46" r="2" fill="#fff"/><ellipse cx="25" cy="68" rx="7" ry="4" fill="#ff8fb1"/><ellipse cx="76" cy="68" rx="7" ry="4" fill="#ff8fb1"/>
<ellipse cx="52" cy="75" rx="10" ry="7" fill="#6a2a4a"/><rect x="46" y="68" width="5" height="5" rx="1" fill="#fff"/></svg>`;
}
