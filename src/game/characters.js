// Nhân vật dễ thương tự thiết kế (dựng từ khối 3D bo tròn, chất liệu mềm như đồ chơi nhựa dẻo)
// + nhân vật từ ảnh tải lên (dạng sticker)
import * as THREE from 'three';
import { soft, gloss, glass, basic, bendMaterial, shade, starGeometry, blobTexture, textTexture, shadowize, hi } from './materials.js';
import { clamp, damp } from '../shared/util.js';

export const CHARACTERS = [
  { id: 'meo', name: 'Mèo Cam', kind: 'cat', color: 0xff9f43, belly: 0xfff0dc, accent: 0xff7aa2, shoe: 0x3d8bfd, css: '#ff9f43', desc: 'Nhanh nhẹn, thích nhảy thật cao' },
  { id: 'tho', name: 'Thỏ Hồng', kind: 'bunny', color: 0xff9ec4, belly: 0xfff3f8, accent: 0xff5c8a, shoe: 0x35c46a, css: '#ff8fbd', desc: 'Tai dài, chân chạy thoăn thoắt' },
  { id: 'gau', name: 'Gấu Nâu', kind: 'bear', color: 0xc08552, belly: 0xf6dcb4, accent: 0x7a4a24, shoe: 0xffc93d, css: '#c08552', desc: 'Khoẻ mạnh, không ngại vật cản' },
  { id: 'khung', name: 'Khủng Long Xanh', kind: 'dino', color: 0x5fd068, belly: 0xe2f7a8, accent: 0xff8c42, shoe: 0x9b5de5, css: '#4fc463', desc: 'Đuôi dài, dũng cảm vô cùng' },
];

// khối tròn mịn; màu đỉnh sẫm dần xuống dưới để mỗi bộ phận có khối mềm (dùng với vật liệu vc)
// (mức "Nhẹ" dùng khối ít mặt hơn để TV vẽ kịp)
const SPH_HI = shade(new THREE.SphereGeometry(1, 36, 24), 0.74, 1.04, 0.9);
const SPH_LO = shade(new THREE.SphereGeometry(1, 20, 14), 0.74, 1.04, 0.9);
const SPHS_HI = new THREE.SphereGeometry(1, 16, 12);
const SPHS_LO = new THREE.SphereGeometry(1, 10, 8);
const CAP_ARM = shade(new THREE.CapsuleGeometry(0.085, 0.22, 5, 14), 0.8, 1.02);
const CAP_LEG = shade(new THREE.CapsuleGeometry(0.1, 0.16, 5, 14), 0.78, 1.02);
const CAP_EAR = shade(new THREE.CapsuleGeometry(0.085, 0.36, 5, 14), 0.82, 1.04);
const CAP_TAIL = shade(new THREE.CapsuleGeometry(0.065, 0.2, 5, 12), 0.82, 1.02);
const CONE = shade(new THREE.ConeGeometry(1, 1, 20, 4), 0.8, 1.04);
const SMILE = new THREE.TorusGeometry(0.055, 0.017, 8, 18, Math.PI);
const TOOTH = new THREE.BoxGeometry(0.1, 0.07, 0.03);
const SHADOW = new THREE.PlaneGeometry(1.3, 1.3);
const RIM = new THREE.TorusGeometry(0.34, 0.05, 6, 18);
let shadowMat = null;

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

export class Character {
  constructor(def) {
    this.def = def;
    this.root = new THREE.Group();
    this.pivot = new THREE.Group();
    this.root.add(this.pivot);
    this.phase = Math.random() * 6;
    this.time = Math.random() * 5;
    this.blinkT = 1 + Math.random() * 3;
    this.spin = 0;
    this.baseYaw = 0;
    this.wasStumble = false;
    if (!shadowMat) shadowMat = basic(0xffffff, { map: blobTexture(), transparent: true, depthWrite: false });
    const sh = new THREE.Mesh(SHADOW, shadowMat);
    sh.userData.noShadow = true;
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    sh.renderOrder = 1;
    this.root.add(sh);
    this.shadow = sh;
    if (def.img) this._buildImage(def); else this._buildMesh(def);
    this.headY = def.img ? this.spriteH + 0.15 : 1.62;
    this._buildDizzy();
    shadowize(this.root);
  }

  _buildMesh(def) {
    const body = new THREE.Group();
    this.pivot.add(body);
    this.body = body;
    const SPH = hi() ? SPH_HI : SPH_LO, SPH_S = hi() ? SPHS_HI : SPHS_LO;
    // lông / da: mịn, hơi nhám, viền sáng rõ; chi tiết nhỏ (mắt, mũi, giày) bóng hơn
    const fur = (color) => soft(color, { vc: true, rough: 0.66, rimK: 1.5 });
    const add = (parent, geo, color, pos, scale, rot, mat) => {
      const m = new THREE.Mesh(geo, mat || fur(color));
      m.position.set(pos[0], pos[1], pos[2]);
      if (scale) m.scale.set(scale[0], scale[1], scale[2]);
      if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
      parent.add(m);
      return m;
    };
    const sph = (parent, color, pos, scale, mat) => add(parent, mat ? SPH_S : SPH, color, pos, scale, null, mat);
    const shiny = (color, rough = 0.2) => gloss(color, { rough });

    // thân & bụng
    sph(body, def.color, [0, 0.6, 0], [0.36, 0.4, 0.33]);
    sph(body, def.belly, [0, 0.57, 0.13], [0.26, 0.3, 0.23]);
    // đầu to tròn
    const head = new THREE.Group();
    head.position.set(0, 1.1, 0);
    body.add(head);
    this.head = head;
    sph(head, def.color, [0, 0, 0], [0.42, 0.39, 0.39]);
    this.eyes = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(0.15 * s, 0.03, 0.31);
      head.add(eye);
      this.eyes.push(eye);
      // mắt to, bóng, có hai đốm sáng
      sph(eye, 0xffffff, [0, 0, 0], [0.108, 0.128, 0.07], shiny(0xffffff, 0.25));
      sph(eye, 0x2b1d3a, [0.008 * s, -0.008, 0.04], [0.08, 0.098, 0.045], shiny(0x2b1d3a, 0.08));
      const hl = sph(eye, 0xffffff, [0.03, 0.04, 0.078], [0.03, 0.03, 0.02], basic(0xffffff));
      const hl2 = sph(eye, 0xffffff, [-0.028, -0.035, 0.08], [0.014, 0.014, 0.01], basic(0xffffff));
      hl.userData.noShadow = hl2.userData.noShadow = true;
      // má hồng mờ
      const blush = sph(head, 0xff8fb1, [0.25 * s, -0.115, 0.285], [0.075, 0.048, 0.03], soft(0xff7fa8, { transparent: true, opacity: 0.55, depthWrite: false, rough: 0.9, rimK: 0 }));
      blush.renderOrder = 1;
    }
    const smile = add(head, SMILE, 0x6a2c47, [0, -0.13, 0.37], null, [0, 0, Math.PI], soft(0x6a2c47, { rough: 0.5 }));

    // đặc điểm từng loài
    if (def.kind === 'cat') {
      for (const s of [-1, 1]) {
        add(head, CONE, def.color, [0.24 * s, 0.37, -0.02], [0.14, 0.3, 0.1], [0, 0, -0.35 * s]);
        add(head, CONE, 0xffb3c7, [0.235 * s, 0.35, 0.035], [0.075, 0.18, 0.03], [0, 0, -0.35 * s]);
      }
      sph(head, 0xff7aa2, [0, -0.05, 0.39], [0.04, 0.03, 0.03], shiny(0xff7aa2));
      const tail = new THREE.Group();
      tail.position.set(0, 0.42, -0.28);
      body.add(tail);
      this.tail = tail;
      add(tail, CAP_TAIL, def.color, [0, 0.08, -0.1], null, [-0.9, 0, 0]);
      add(tail, CAP_TAIL, def.color, [0, 0.3, -0.2], null, [-0.2, 0, 0]);
      sph(tail, 0xffffff, [0, 0.46, -0.21], [0.075, 0.075, 0.075]);
    } else if (def.kind === 'bunny') {
      this.ears = [];
      for (const s of [-1, 1]) {
        const ear = new THREE.Group();
        ear.position.set(0.14 * s, 0.3, -0.02);
        ear.rotation.z = -0.14 * s;
        head.add(ear);
        this.ears.push(ear);
        add(ear, CAP_EAR, def.color, [0, 0.26, 0], [1, 1, 0.7]);
        add(ear, CAP_EAR, 0xffd1e1, [0, 0.26, 0.045], [0.55, 0.82, 0.35]);
      }
      sph(head, 0xff6f9a, [0, -0.05, 0.39], [0.045, 0.035, 0.03], shiny(0xff6f9a));
      add(head, TOOTH, 0xffffff, [0, -0.205, 0.345], null, null, shiny(0xffffff, 0.3));
      smile.position.y = -0.15;
      sph(body, 0xffffff, [0, 0.42, -0.33], [0.13, 0.13, 0.13]);
    } else if (def.kind === 'bear') {
      for (const s of [-1, 1]) {
        sph(head, def.color, [0.27 * s, 0.28, -0.03], [0.13, 0.13, 0.08]);
        sph(head, def.belly, [0.27 * s, 0.28, 0.03], [0.075, 0.075, 0.05]);
      }
      sph(head, def.belly, [0, -0.12, 0.31], [0.17, 0.12, 0.11]);
      sph(head, 0x3a2350, [0, -0.07, 0.415], [0.06, 0.045, 0.04], shiny(0x3a2350, 0.12));
      smile.position.set(0, -0.17, 0.41);
      sph(body, def.color, [0, 0.42, -0.32], [0.09, 0.09, 0.09]);
    } else if (def.kind === 'dino') {
      const spikes = [[0.4, -0.05, 0.1, head], [0.3, -0.26, 0.09, head], [0.12, -0.37, 0.075, head], [0.88, -0.26, 0.09, body], [0.66, -0.36, 0.085, body], [0.44, -0.36, 0.075, body]];
      for (const [y, z, r, parent] of spikes) {
        add(parent, CONE, def.accent, [0, y, z], [r, r * 1.8, r * 0.6], [Math.atan2(z - (parent === body ? 0 : 0), parent === body ? y - 0.6 : y), 0, 0]);
      }
      for (const s of [-1, 1]) sph(head, 0x2b1d3a, [0.07 * s, -0.06, 0.38], [0.022, 0.018, 0.015], shiny(0x2b1d3a));
      const tail = new THREE.Group();
      tail.position.set(0, 0.42, -0.25);
      body.add(tail);
      this.tail = tail;
      add(tail, CONE, def.color, [0, -0.08, -0.3], [0.17, 0.62, 0.17], [-1.85, 0, 0]);
    }

    // mũ kính tròn (đội khi xuống Đại Dương hoặc lên Vũ Trụ)
    const helm = new THREE.Group();
    const tall = def.kind === 'bunny';
    const dome = new THREE.Mesh(SPH, glass(0xdff6ff, 0.1, 0.8));
    dome.scale.set(0.6, tall ? 0.9 : 0.6, 0.6);
    dome.position.y = tall ? 0.27 : 0.03;
    dome.renderOrder = 2;
    helm.add(dome);
    const shine = new THREE.Mesh(SPH_S, basic(0xffffff, { transparent: true, opacity: 0.7, depthWrite: false }));
    shine.scale.set(0.09, 0.17, 0.04);
    shine.position.set(0.3, 0.3, 0.44);
    shine.rotation.z = -0.5;
    shine.renderOrder = 3;
    helm.add(shine);
    const rim = new THREE.Mesh(RIM, gloss(0xffffff, { rough: 0.2, metal: 0.3 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.36;
    helm.add(rim);
    helm.visible = false;
    head.add(helm);
    this.helmet = helm;

    // tay chân + giày thể thao
    this.arms = [];
    this.legs = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(0.3 * s, 0.82, 0);
      body.add(sh);
      this.arms.push(sh);
      add(sh, CAP_ARM, def.color, [0.03 * s, -0.15, 0], null, [0, 0, 0.18 * s]);
      sph(sh, def.belly, [0.06 * s, -0.3, 0], [0.085, 0.085, 0.085]);
      const hip = new THREE.Group();
      hip.position.set(0.15 * s, 0.34, 0);
      body.add(hip);
      this.legs.push(hip);
      add(hip, CAP_LEG, def.color, [0, -0.12, 0]);
      // giày thể thao bóng, đế trắng
      sph(hip, def.shoe, [0, -0.27, 0.06], [0.12, 0.08, 0.17], gloss(def.shoe, { rough: 0.3 }));
      sph(hip, 0xffffff, [0, -0.31, 0.06], [0.125, 0.03, 0.175], gloss(0xffffff, { rough: 0.35 }));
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
    plane.castShadow = true; // tấm ảnh vẫn đổ bóng đúng hình cắt (bóng dùng alphaTest của ảnh)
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

  // Bảng tên nhỏ trên đầu (đối thủ) hoặc mũi tên vàng (người chơi)
  setTag(text, color) {
    if (this.tag) { this.root.remove(this.tag); this.tag = null; }
    if (!text) return;
    const { tex, aspect } = textTexture(text, { font: '800 56px "Baloo 2", sans-serif', bg: color, color: '#ffffff', pad: 26, radius: 44 });
    const sp = new THREE.Sprite(bendMaterial(new THREE.SpriteMaterial({ map: tex, depthWrite: false, toneMapped: false })));
    const h = 0.34;
    sp.scale.set(h * aspect, h, 1);
    sp.position.y = this.headY + 0.42;
    this.root.add(sp);
    this.tag = sp;
  }

  setGear(themeId) {
    if (this.helmet) this.helmet.visible = themeId === 'ocean' || themeId === 'space';
  }

  setMarker(on, color = 0xffd23f) {
    if (on && (!this.marker || this.markerColor !== color)) {
      if (this.marker) this.root.remove(this.marker);
      this.markerColor = color;
      const m = new THREE.Mesh(CONE, gloss(color, { vc: true, rough: 0.25, emissive: color, emissiveIntensity: 0.35 }));
      m.scale.set(0.16, 0.26, 0.16);
      m.rotation.x = Math.PI;
      m.userData.noShadow = true;
      this.root.add(m);
      this.marker = m;
    }
    if (this.marker) this.marker.visible = on;
  }

  setFacing(f) { this.baseYaw = f === 'away' && !this.def.img ? Math.PI : 0; }

  // st: { mode: 'run'|'idle'|'cheer'|'clap', speed, air, slide, stumble, laneV }
  animate(dt, st) {
    const mode = st.mode || 'idle';
    const speed = st.speed || 0;
    const stumble = st.stumble || 0;
    this.time += dt;
    if (stumble > 0 && !this.wasStumble) this.spin = Math.PI * 2;
    this.wasStumble = stumble > 0;
    this.spin = damp(this.spin, 0, 4.5, dt);
    this.pivot.rotation.y = this.baseYaw + this.spin + (st.yaw || 0);
    this.pivot.rotation.z = damp(this.pivot.rotation.z, clamp(-(st.laneV || 0) * 0.05, -0.32, 0.32), 10, dt);
    this.dizzy.visible = stumble > 0;
    if (stumble > 0) this.dizzy.rotation.y += dt * 7;
    if (this.marker) this.marker.position.y = this.headY + 0.45 + Math.abs(Math.sin(this.time * 4)) * 0.18;
    if (this.tag) this.tag.position.y = this.headY + 0.42;
    this.shadow.scale.setScalar(clamp(1 - (st.y || 0) * 0.25, 0.5, 1) * (hi() ? 0.85 : 1));
    this.shadow.position.y = 0.03 - (st.y || 0);

    const amp = mode === 'run' ? clamp(0.35 + speed / 14, 0.3, 1.25) : 0;
    this.phase += dt * (mode === 'run' ? 1.3 + speed * 0.12 : 0) * Math.PI * 2;
    const s = Math.sin(this.phase);
    if (this.def.img) return this._animImage(dt, st, mode, amp, s);

    let by = 0, bx = 0, ll = 0, rl = 0, la = 0, ra = 0, armZ = 0;
    if (mode === 'run') {
      if (st.slide) { ll = -1.35; rl = -1.2; la = 0.7; ra = 0.7; by = -0.3; bx = -0.95; armZ = 0.4; }
      else if (st.air) { ll = -1.0; rl = -0.3; la = -0.5; ra = -0.5; armZ = 1.9; bx = 0.08; }
      else { ll = s * 0.95 * amp; rl = -ll; la = -s * 0.85 * amp; ra = -la; by = Math.abs(s) * 0.07 * amp; bx = 0.13 * amp; armZ = 0.1; }
    } else if (mode === 'cheer') {
      const c = Math.sin(this.time * 9);
      by = Math.max(0, c) * 0.32;
      armZ = 2.5 + c * 0.3;
      ll = rl = -0.35 * Math.max(0, c);
    } else if (mode === 'clap') {
      const c = Math.sin(this.time * 15);
      la = ra = -1.15;
      armZ = -0.38 - 0.18 * c;
      by = 0.02 * Math.abs(c);
    } else {
      by = Math.sin(this.time * 2.2) * 0.015;
      la = Math.sin(this.time * 1.6) * 0.08;
      ra = -la;
    }
    const b = this.body;
    b.position.y = damp(b.position.y, by, 18, dt);
    b.rotation.x = damp(b.rotation.x, bx, 12, dt);
    this.legs[0].rotation.x = damp(this.legs[0].rotation.x, ll, 22, dt);
    this.legs[1].rotation.x = damp(this.legs[1].rotation.x, rl, 22, dt);
    this.arms[0].rotation.x = damp(this.arms[0].rotation.x, la, 18, dt);
    this.arms[1].rotation.x = damp(this.arms[1].rotation.x, ra, 18, dt);
    this.arms[0].rotation.z = damp(this.arms[0].rotation.z, -armZ, 12, dt);
    this.arms[1].rotation.z = damp(this.arms[1].rotation.z, armZ, 12, dt);
    if (this.tail) this.tail.rotation.y = Math.sin(this.time * (mode === 'run' ? 9 : 4)) * 0.35;
    if (this.ears) this.ears.forEach((e, i) => { e.rotation.x = -0.3 * amp + Math.sin(this.phase + i) * 0.12 * amp; });
    this.head.rotation.x = damp(this.head.rotation.x, mode === 'run' && !st.slide ? -0.1 * amp : 0, 8, dt);
    this.blinkT -= dt;
    const closed = this.blinkT < 0.12;
    if (this.blinkT < 0) this.blinkT = 2.2 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = closed ? 0.15 : 1;
  }

  _animImage(dt, st, mode, amp, s) {
    let by = 0, rz = 0, sy = 1, rx = 0;
    if (mode === 'run') {
      if (st.slide) { sy = 0.6; rx = -0.5; }
      else if (st.air) { sy = 1.07; }
      else { by = Math.abs(s) * 0.13 * amp; rz = s * 0.1 * amp; sy = 1 - (1 - Math.abs(s)) * 0.05 * amp; }
    } else if (mode === 'cheer') {
      const c = Math.sin(this.time * 9);
      by = Math.max(0, c) * 0.35;
      rz = Math.sin(this.time * 4) * 0.08;
    } else if (mode === 'clap') {
      rz = Math.sin(this.time * 7) * 0.07;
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
    this.root.traverse((o) => {
      if (o.isSprite && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
      if (o === this.sprite) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); }
    });
  }
}

// Hình đại diện SVG nhỏ cho thanh tiến trình / danh sách
export function avatarSVG(def) {
  if (def.img) return `<img alt="" src="${def.image}">`;
  const c = def.css;
  const ears = {
    cat: `<path d="M14 22 L18 4 L30 16Z M50 22 L46 4 L34 16Z" fill="${c}" stroke="#3a2350" stroke-width="3" stroke-linejoin="round"/>`,
    bunny: `<ellipse cx="23" cy="8" rx="6" ry="13" fill="${c}" stroke="#3a2350" stroke-width="3"/><ellipse cx="41" cy="8" rx="6" ry="13" fill="${c}" stroke="#3a2350" stroke-width="3"/>`,
    bear: `<circle cx="14" cy="16" r="8" fill="${c}" stroke="#3a2350" stroke-width="3"/><circle cx="50" cy="16" r="8" fill="${c}" stroke="#3a2350" stroke-width="3"/>`,
    dino: `<path d="M26 10 L32 0 L38 10Z" fill="#ff8c42" stroke="#3a2350" stroke-width="3" stroke-linejoin="round"/>`,
  }[def.kind] || '';
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${ears}<circle cx="32" cy="36" r="24" fill="${c}" stroke="#3a2350" stroke-width="3"/>` +
    `<circle cx="24" cy="34" r="4.5" fill="#2b1d3a"/><circle cx="40" cy="34" r="4.5" fill="#2b1d3a"/><circle cx="25.5" cy="32.5" r="1.5" fill="#fff"/><circle cx="41.5" cy="32.5" r="1.5" fill="#fff"/>` +
    `<circle cx="17" cy="43" r="4" fill="#ff8fb1" opacity=".8"/><circle cx="47" cy="43" r="4" fill="#ff8fb1" opacity=".8"/>` +
    `<path d="M27 44 Q32 49 37 44" fill="none" stroke="#6a2c47" stroke-width="3" stroke-linecap="round"/></svg>`;
}
