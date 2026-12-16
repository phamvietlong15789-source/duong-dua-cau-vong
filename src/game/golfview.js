// Phần nhìn thấy của màn Đồi Golf: dựng sân từng hố (đường cỏ ngắn, green, tee, bãi cát, nước, cờ, cây, cầu gỗ,
// cối xay gió, cổng cầu vồng), quả bóng, đường ngắm, gậy golf trong tay nhân vật (vung theo đúng tay bé),
// và camera kể lại từng cú đánh. Mọi thứ tự thiết kế theo phong cách hoạt hình 3D mềm của game.
import * as THREE from 'three';
import { soft, gloss, matte, basic, makeSoft, hi, shade, lumpy, ball, shadowize, textTexture, blobTexture } from './materials.js';
import { canvasTex, causticsTexture, RAINBOW } from './world.js';
import { clamp, damp, lerp, rng } from '../shared/util.js';

const W = 0xffffff;
const FLAGS = [0xff5c8a, 0xffa53d, 0x3d8bfd, 0x9b5de5, 0x2fbf71, 0xff5c5c];
const BALLC = [0xff7aa8, 0x5aa6ff];
const RG = 0.26, SHAFT = 0.56; // từ ngực tới tay cầm, chiều dài cán gậy
const PIV = [0, 0.78, 0.3]; // điểm xoay của cú vung: ngay trước ngực nhân vật
const SHO = [0.2, 0.76, 0.18]; // lúc cầm gậy, vai khép vào trước ngực một chút (tay nhân vật ngắn) cho hai tay chạm được cán gậy
const BALL_R = 0.09, STAND = 0.62; // bán kính bóng, người đứng cách bóng

// ---------------- hoạ tiết ----------------
function stripes(cA, cB, n, fine) {
  return canvasTex(256, 256, (c, w, h) => {
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? cB : cA; c.fillRect(0, (i * h) / n, w, h / n + 1); }
    const R = rng(n * 7 + (fine ? 3 : 1));
    for (let i = 0; i < (fine ? 900 : 600); i++) { // vệt cỏ li ti
      c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(40,110,40,.07)';
      c.fillRect(R() * w, R() * h, 1 + R() * 2, 2 + R() * 4);
    }
    if (fine) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }
  });
}
function sandTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f4e0a6'; c.fillRect(0, 0, w, h);
    const R = rng(41);
    for (let i = 0; i < 2200; i++) { c.fillStyle = R() < 0.5 ? 'rgba(214,180,110,.35)' : 'rgba(255,250,225,.5)'; c.fillRect(R() * w, R() * h, 1.5, 1.5); }
    c.strokeStyle = 'rgba(200,165,95,.25)'; c.lineWidth = 2;
    for (let y = 10; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke(); } // vết cào cát
  });
}

// ---------------- hình phẳng nằm trên mặt sân ----------------
function planarUV(geo, s) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / s; uv[i * 2 + 1] = p.getZ(i) / s; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
function flatGeo(pts, y, uvS = 8) {
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(sh, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return planarUV(g, uvS);
}
function ellPts(e, grow = 0, n = 56) {
  const c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0), out = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, u = Math.cos(a) * (e.rx + grow), v = Math.sin(a) * (e.rz + grow);
    out.push([e.x + u * c - v * s, e.z + u * s + v * c]);
  }
  return out;
}
// viền đường cỏ ngắn: các đoạn thẳng có bề rộng, hai đầu bo tròn (khớp với luật trong golf.js)
function fairwayPts(F, grow = 0) {
  const n = F.length, R = [], L = [];
  const nrm = (i) => {
    const a = F[Math.max(0, i - 1)], b = F[Math.min(n - 1, i + 1)];
    const tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1;
    return [-tz / l, tx / l, tx / l, tz / l]; // pháp tuyến bên phải, tiếp tuyến
  };
  for (let i = 0; i < n; i++) {
    const [x, z, w] = F[i], [nx, nz] = nrm(i), ww = w + grow;
    R.push([x + nx * ww, z + nz * ww]); L.push([x - nx * ww, z - nz * ww]);
  }
  const cap = (i, from, sgn) => { // nửa vòng tròn ở đầu / cuối
    const [x, z, w] = F[i], [nx, nz, tx, tz] = nrm(i), ww = w + grow, out = [];
    for (let k = 1; k < 12; k++) {
      const a = (k / 12) * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
      const dx = from * (nx * ca) + sgn * tx * sa, dz = from * (nz * ca) + sgn * tz * sa;
      out.push([x + dx * ww, z + dz * ww]);
    }
    return out;
  };
  return [...R, ...cap(n - 1, 1, 1), ...L.reverse(), ...cap(0, -1, -1)];
}
function roundRect(cx, cz, hw, hd, r) {
  const out = [];
  const corners = [[hw - r, hd - r, 0], [-(hw - r), hd - r, Math.PI / 2], [-(hw - r), -(hd - r), Math.PI], [hw - r, -(hd - r), Math.PI * 1.5]];
  for (const [x, z, a0] of corners) for (let k = 0; k <= 5; k++) { const a = a0 + (k / 5) * (Math.PI / 2); out.push([cx + x + Math.cos(a) * r, cz + z + Math.sin(a) * r]); }
  return out;
}
const layer = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k * 2; return m; };

export class GolfView {
  constructor(world, scene, fx) {
    this.world = world; this.fx = fx;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.course = null; this.courseOwn = [];
    this.rigs = []; this.game = null; this.holeIdx = -1;
    this.balls = []; this.rings = []; this.ringI = 0;
    this.tier = null;
    this.camPos = new THREE.Vector3(0, 6, 12); this.camLook = new THREE.Vector3(0, 0, -20); this.camInit = false;
    this.focusZ = 0; this.anim = [];
    this.shotT = 9; this.shotFrom = null; this.shotDir = null;
  }

  // vật liệu, hình khối dùng chung (dựng lại khi đổi mức đồ hoạ)
  _shared() {
    const tier = hi() ? 'high' : 'low';
    if (this.tier === tier && this.S) return this.S;
    if (this.S) for (const x of this.S.own) x.dispose();
    const own = [];
    const o = (x) => { own.push(x); return x; };
    const q = hi();
    const S = { own };
    S.fairTex = o(stripes('#94e06a', '#86d45f', 2, false));
    S.greenTex = o(stripes('#aef080', '#9fe676', 2, true));
    S.sandTex = o(sandTex());
    S.waterTex = o(causticsTexture(256, 5, 13)); S.waterTex.repeat.set(1 / 6, 1 / 6);
    S.fair = layer(o(makeSoft(W, { map: S.fairTex, rough: 0.95, rimK: 0 })), 1);
    S.fringe = layer(o(makeSoft(0x8fdb68, { rough: 0.95, rimK: 0 })), 2);
    S.green = layer(o(makeSoft(W, { map: S.greenTex, rough: 0.9, rimK: 0 })), 3);
    S.sandLip = layer(o(makeSoft(0xd8bd78, { rough: 0.95, rimK: 0 })), 4);
    S.sand = layer(o(makeSoft(W, { map: S.sandTex, rough: 0.98, rimK: 0 })), 5);
    S.bank = layer(o(makeSoft(0xe9d49a, { rough: 0.95, rimK: 0 })), 4);
    S.water = layer(o(makeSoft(0x3fb8ea, { rough: 0.12, transparent: true, opacity: q ? 0.82 : 0.9, depthWrite: false, emissive: 0xd6fbff, emissiveMap: S.waterTex, emissiveIntensity: 0.2, rimK: 0.4 })), 6);
    S.cup = layer(o(basic(0x1d1530)), 8);
    S.cupRim = layer(o(basic(0xffffff)), 7);
    S.sph = o(ball(q ? 3 : 2));
    S.cyl = o(new THREE.CylinderGeometry(1, 1, 1, q ? 14 : 8));
    S.box = o(new THREE.BoxGeometry(1, 1, 1));
    S.trunk = o(shade(new THREE.CylinderGeometry(0.16, 0.24, 1.6, 8).translate(0, 0.8, 0), 0.65, 1.0));
    S.crown = o(shade(lumpy(31, q ? 2 : 1, 0.16), 0.62, 1.08, 0.7));
    S.bush = o(shade(lumpy(37, q ? 2 : 1, 0.14), 0.6, 1.05, 0.7));
    S.disc = o(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2));
    S.blob = o(blobTexture('rgba(30,40,20,0.5)', 'rgba(30,40,20,0)'));
    S.shadowMat = o(new THREE.MeshBasicMaterial({ map: S.blob, transparent: true, depthWrite: false, toneMapped: false }));
    this.S = S; this.tier = tier;
    return S;
  }

  // ---------------- dựng sân một hố ----------------
  buildHole(H, D) {
    this._clearCourse();
    const S = this._shared(), q = hi();
    const g = (this.course = new THREE.Group());
    this.root.add(g);
    const own = (x) => { this.courseOwn.push(x); return x; };
    const add = (geo, mat, noCast = true) => { const m = new THREE.Mesh(own(geo), mat); m.receiveShadow = true; m.userData.noCast = noCast; g.add(m); return m; };
    this.anim = [];
    // đường cỏ ngắn, tee, viền quanh green, green
    add(flatGeo(fairwayPts(H.fairway), 0.006, 8), S.fair);
    add(flatGeo(roundRect(0, 0, 2.2, 1.6, 0.6), 0.016, 4), S.green);
    add(flatGeo(ellPts(H.green, 0.75), 0.01, 8), S.fringe);
    add(flatGeo(ellPts(H.green), 0.016, 5), S.green);
    // bãi cát (có gờ cỏ sẫm quanh mép)
    for (const s of H.sand) { add(flatGeo(ellPts(s, 0.22), 0.018, 3), S.sandLip); add(flatGeo(ellPts(s), 0.022, 3), S.sand); }
    // nước: bờ cát mịn + mặt nước có vân sáng
    for (const w of H.water) { add(flatGeo(ellPts(w, 0.5, 64), 0.014, 3), S.bank); const m = add(flatGeo(ellPts(w, 0, 64), 0.026, 6), S.water); m.renderOrder = 2; m.receiveShadow = false; }
    this.anim.push((dt, time) => { S.waterTex.offset.set(time * 0.012, time * 0.018); });
    // lỗ golf + cờ
    const cupR = D.cupR;
    const cupM = add(new THREE.CircleGeometry(cupR, 28).rotateX(-Math.PI / 2).translate(H.cupX, 0.03, H.cupZ), S.cup);
    cupM.receiveShadow = false;
    add(new THREE.RingGeometry(cupR, cupR + 0.045, 28).rotateX(-Math.PI / 2).translate(H.cupX, 0.029, H.cupZ), S.cupRim).receiveShadow = false;
    this._flag(H, g, own);
    // điểm phát bóng: hai cột mốc màu
    for (const sx of [-2.0, 2.0]) { const m = new THREE.Mesh(S.sph, gloss(FLAGS[H.idx % FLAGS.length])); m.scale.set(0.09, 0.07, 0.09); m.position.set(sx, 0.06, -0.9); g.add(m); }
    // cây, bụi, hoa quanh sân
    this._trees(H, g, own, q);
    this._deco(H, g, own, q);
    shadowize(g);
    // đường ngắm (chấm trên mặt cỏ)
    const dm = own(basic(0xffffff, { transparent: true, opacity: 0.85, depthWrite: false }));
    this.dots = [];
    for (let k = 0; k < 16; k++) { const d = new THREE.Mesh(S.disc, dm); d.renderOrder = 3; d.userData.noShadow = true; d.visible = false; g.add(d); this.dots.push(d); }
    const tm = own(basic(0xffd23f, { transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    this.target = new THREE.Mesh(own(new THREE.RingGeometry(0.75, 0.95, 32).rotateX(-Math.PI / 2)), tm);
    this.target.renderOrder = 3; this.target.visible = false; g.add(this.target);
    this.holeIdx = H.idx;
  }

  _flag(H, g, own) {
    const S = this.S, col = FLAGS[H.idx % FLAGS.length];
    const pole = new THREE.Group();
    pole.position.set(H.cupX, 0, H.cupZ);
    const p = new THREE.Mesh(S.cyl, gloss(W)); p.scale.set(0.035, 2.4, 0.035); p.position.y = 1.2; pole.add(p);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(S.cyl, gloss(col)); b.scale.set(0.038, 0.16, 0.038); b.position.y = 0.35 + k * 0.62; pole.add(b); }
    const top = new THREE.Mesh(S.sph, gloss(0xffd23f)); top.scale.setScalar(0.07); top.position.y = 2.42; pole.add(top);
    const { tex } = textTexture(String(H.id), { font: '800 110px "Baloo 2", sans-serif', color: '#ffffff', bg: '#' + col.toString(16).padStart(6, '0'), pad: 18, radius: 10, w: 220, h: 150 });
    own(tex);
    const fg = own(new THREE.PlaneGeometry(1.0, 0.68, 10, 1));
    fg.translate(0.5, 0, 0);
    const fm = own(makeSoft(W, { map: tex, side: THREE.DoubleSide, rough: 0.8, rimK: 0 }));
    const flag = new THREE.Mesh(fg, fm);
    flag.position.y = 2.02;
    pole.add(flag);
    g.add(pole);
    const pos = fg.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i));
    this.anim.push((dt, time) => { // cờ bay phấp phới
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(time * 5 - x0[i] * 4) * 0.09 * x0[i]);
      pos.needsUpdate = true;
    });
    this.flagPole = pole;
  }

  _trees(H, g, own, q) {
    const S = this.S, R = rng(H.id * 131 + 7), B = H.bounds, T = [], bushes = [], flowers = [];
    const tree = (x, z, s) => T.push([x, z, s * (0.85 + R() * 0.4), R() * 6]);
    for (const side of [-1, 1]) { // hai hàng cây hai bên sân
      const x0 = side < 0 ? B.x0 : B.x1;
      for (let z = B.z0 + 2; z > B.z1 - 6; z -= 4.2 + R() * 2.5) {
        tree(x0 + side * (2.2 + R() * 2.5), z, 1.05);
        if (R() < (q ? 0.8 : 0.45)) tree(x0 + side * (6.5 + R() * 6), z + R() * 2, 1.3);
      }
      for (let z = B.z0; z > B.z1; z -= 2.2) bushes.push([x0 + side * (0.7 + R() * 0.5), z + R(), 0.55 + R() * 0.35, side]);
    }
    for (let x = B.x0 - 3; x < B.x1 + 3; x += 4 + R() * 2.5) { tree(x, B.z1 - 2.5 - R() * 3, 1.2); if (R() < 0.6) tree(x + 2, B.z1 - 9 - R() * 6, 1.45); }
    for (let x = B.x0; x < B.x1; x += 2.3) bushes.push([x + R(), B.z1 - 0.6, 0.6 + R() * 0.3, 0]);
    // hoa quanh điểm phát bóng và mép sân
    const FC = [0xffffff, 0xffd1e3, 0xfff1a6, 0xe2d0ff, 0xffb3c8];
    const patch = (cx, cz, n, r) => { for (let k = 0; k < n; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * r; flowers.push([cx + Math.cos(a) * d, cz + Math.sin(a) * d, FC[k % FC.length]]); } };
    patch(-3.6, 1.2, q ? 26 : 12, 1.2); patch(3.6, 1.0, q ? 26 : 12, 1.2);
    if (H.deco.flowers) { patch(-7, -10, 30, 1.6); patch(8, -20, 30, 1.6); patch(-6.5, -32, 24, 1.4); }
    for (let k = 0; k < (q ? 10 : 5); k++) patch(R() < 0.5 ? B.x0 + 1.5 + R() * 2 : B.x1 - 1.5 - R() * 2, B.z0 - 4 - R() * (B.z0 - B.z1 - 8), 8, 0.8);
    const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    const inst = (geo, mat, list, fn, cast = true) => {
      const m = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((it, i) => { const r = fn(it, i); e.set(0, r.ry || 0, 0); qt.setFromEuler(e); m.setMatrixAt(i, m4.compose(v.set(...r.p), qt, sc.set(...r.s))); if (r.c != null) m.setColorAt(i, c.setHex(r.c)); });
      m.castShadow = cast; m.receiveShadow = true;
      if (!cast) m.userData.noCast = true;
      g.add(m);
      own(m); // dựng hố khác thì giải phóng bộ đệm vị trí của từng cây
      return m;
    };
    const CR = [0x5fc46a, 0x4cb563, 0x78d070, 0x93dc7c, 0x63c98f];
    inst(S.trunk, matte(0x9a6a3c), T, (t) => ({ p: [t[0], 0, t[1]], s: [t[2], t[2] * 1.1, t[2]], ry: t[3] }));
    inst(S.crown, soft(W, { vc: true, rough: 0.75 }), T, (t, i) => ({ p: [t[0], 2.2 * t[2], t[1]], s: [1.25 * t[2], 1.05 * t[2], 1.25 * t[2]], ry: t[3], c: CR[i % CR.length] }));
    inst(S.bush, soft(W, { vc: true, rough: 0.8 }), bushes, (b, i) => ({ p: [b[0], 0.25 * b[2], b[1]], s: [b[2], b[2] * 0.8, b[2]], ry: i, c: [0x4fae5a, 0x5cbc63, 0x46a352][i % 3] }));
    if (flowers.length) inst(S.sph, soft(W, { rough: 0.6 }), flowers, (f) => ({ p: [f[0], 0.08, f[1]], s: [0.09, 0.06, 0.09], c: f[2] }), false);
  }

  _deco(H, g, own, q) {
    const S = this.S, d = H.deco;
    if (d.bridge) { // cầu gỗ cong bắc qua suối
      const [bx, bz] = d.bridge, br = new THREE.Group();
      const wood = matte(0xc98f5e), dark = matte(0x9a6a3c);
      for (let k = -4; k <= 4; k++) {
        const z = k * 0.55, y = 0.5 * (1 - (k / 4.6) * (k / 4.6));
        const pl = new THREE.Mesh(S.box, k % 2 ? wood : matte(0xd9a066)); pl.scale.set(1.8, 0.12, 0.5); pl.position.set(0, y + 0.12, z); pl.rotation.x = -Math.atan2(-2 * 0.5 * k / (4.6 * 4.6) / 0.55 * 0.55, 1) * 0.9; br.add(pl);
        for (const sx of [-0.85, 0.85]) if (k % 2 === 0) { const p = new THREE.Mesh(S.cyl, dark); p.scale.set(0.06, 0.6, 0.06); p.position.set(sx, y + 0.42, z); br.add(p); }
      }
      for (const sx of [-0.85, 0.85]) { const rail = new THREE.Mesh(S.box, wood); rail.scale.set(0.08, 0.08, 4.6); rail.position.set(sx, 0.95, 0); br.add(rail); }
      br.position.set(bx, 0, bz);
      g.add(br);
    }
    if (d.windmill) { // cối xay gió nhỏ màu kẹo
      const [wx, wz] = d.windmill, wm = new THREE.Group();
      const base = new THREE.Mesh(own(shade(new THREE.CylinderGeometry(0.9, 1.3, 3.2, q ? 16 : 10).translate(0, 1.6, 0), 0.75, 1.05)), soft(0xffe1ec, { vc: true }));
      const roof = new THREE.Mesh(own(new THREE.ConeGeometry(1.15, 1.2, q ? 16 : 10).translate(0, 3.8, 0)), gloss(0xff5c8a));
      const door = new THREE.Mesh(S.box, matte(0x9a6a3c)); door.scale.set(0.6, 0.9, 0.1); door.position.set(0, 0.45, 1.18);
      wm.add(base, roof, door);
      const hub = new THREE.Group(); hub.position.set(0, 3.1, 1.05); wm.add(hub);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(S.box, gloss(k % 2 ? 0xffffff : 0x7fd0f5)); b.scale.set(0.42, 1.9, 0.06); b.position.y = 1.0; const arm = new THREE.Group(); arm.rotation.z = (k * Math.PI) / 2; arm.add(b); hub.add(arm); }
      wm.position.set(wx, 0, wz); wm.rotation.y = -0.6;
      g.add(wm);
      this.anim.push((dt) => { hub.rotation.z += dt * 1.1; });
    }
    if (d.arch != null) { // cổng cầu vồng bắc ngang đường cỏ
      const a = this.world.makeArch(7.4);
      a.position.set(0, 0, d.arch);
      g.add(a);
    }
    if (d.hills) { // đồi cỏ tròn hai bên
      const hg = own(shade(new THREE.SphereGeometry(1, q ? 32 : 18, q ? 14 : 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.78, 1.05, 0.6));
      for (const [x, z, s, col] of [[-30, -20, 9, 0x8be07a], [30, -36, 11, 0x74d16c], [-29, -58, 10, 0x9ee68a], [31, -72, 8, 0x86dc76]]) {
        const m = new THREE.Mesh(hg, soft(col, { vc: true, rough: 0.9 })); m.scale.set(s * 1.3, s * 0.45, s); m.position.set(x, -0.1, z); g.add(m);
      }
    }
    if (d.lilies) { // lá súng, hoa sen trên hồ
      const R = rng(55), w = H.water[0];
      const lg = own(new THREE.CircleGeometry(1, 16, 0.25, Math.PI * 2 - 0.5).rotateX(-Math.PI / 2));
      for (let k = 0; k < (q ? 14 : 8); k++) {
        const a = R() * 6.28, r = 0.35 + R() * 0.55, x = w.x + Math.cos(a) * w.rx * r, z = w.z + Math.sin(a) * w.rz * r;
        const m = new THREE.Mesh(lg, soft(0x4fbf6a, { rough: 0.6 })); m.scale.setScalar(0.45 + R() * 0.3); m.rotation.y = R() * 6; m.position.set(x, 0.04, z); g.add(m);
        if (k % 3 === 0) { const f = new THREE.Mesh(S.sph, gloss(0xff9ec4)); f.scale.set(0.16, 0.12, 0.16); f.position.set(x + 0.1, 0.12, z); g.add(f); }
      }
    }
  }

  _clearCourse() {
    if (this.course) { this.root.remove(this.course); this.course = null; }
    for (const x of this.courseOwn) x.dispose();
    this.courseOwn = [];
    this.dots = []; this.target = null; this.anim = [];
    this.holeIdx = -1;
  }

  // ---------------- gậy golf trong tay nhân vật ----------------
  _club(ch, col) {
    const S = this._shared();
    const rig = new THREE.Group();
    rig.position.set(...PIV);
    const plane = new THREE.Group(); rig.add(plane);
    const arm = new THREE.Group(); plane.add(arm);
    const club = new THREE.Group(); club.position.y = -RG; arm.add(club);
    const grip = new THREE.Mesh(S.cyl, gloss(col)); grip.scale.set(0.036, 0.3, 0.036); grip.position.y = 0.08; club.add(grip);
    const shaft = new THREE.Mesh(S.cyl, gloss(0xdfe6f0, { metal: 0.3 })); shaft.scale.set(0.014, SHAFT, 0.014); shaft.position.y = -SHAFT / 2; club.add(shaft);
    const heads = {};
    const H = (id, parts) => { const h = new THREE.Group(); for (const p of parts) h.add(p); h.position.y = -SHAFT; club.add(h); heads[id] = h; h.visible = false; return h; };
    const mk = (geo, mat, p, s) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); return m; };
    H('wood', [mk(S.sph, gloss(0x3a2350), [0, -0.02, 0.07], [0.075, 0.055, 0.1]), mk(S.sph, gloss(col), [0, 0.012, 0.07], [0.06, 0.03, 0.08])]);
    H('iron', [mk(S.box, gloss(0xe8eef6, { metal: 0.4 }), [0, -0.03, 0.06], [0.025, 0.07, 0.13])]);
    H('wedge', [mk(S.box, gloss(0xe8eef6, { metal: 0.4 }), [0, -0.03, 0.06], [0.03, 0.08, 0.12])]);
    H('sand', [mk(S.box, gloss(0xffd23f), [0, -0.03, 0.06], [0.03, 0.08, 0.12])]);
    H('putter', [mk(S.box, gloss(0x3a2350), [0, -0.02, 0.06], [0.05, 0.04, 0.15]), mk(S.box, gloss(col), [0, 0.005, 0.06], [0.052, 0.012, 0.06])]);
    shadowize(rig);
    (ch.body || ch.pivot).add(rig);
    return { rig, plane, arm, club, heads, cur: null };
  }

  // game: Golf · chars: nhân vật từng bé · colors: màu từng bé · liveSide: chơi bằng camera (nhân vật soi gương bé)
  setup(game, chars, colors, liveSide = false) {
    this.liveSide = liveSide;
    this.clear();
    this.game = game;
    this.shotFrom = null; this.shotDir = null; this.shotClub = null; this.shotT = 9;
    const S = this._shared();
    game.players.forEach((P, i) => {
      const ch = chars[i];
      const club = this._club(ch, colors[i]);
      const bm = game.n === 2 ? gloss(BALLC[i], { rough: 0.3 }) : gloss(W, { rough: 0.32, emissive: 0xffffff, emissiveIntensity: 0.12 });
      const ballM = new THREE.Mesh(S.sph, bm); ballM.scale.setScalar(BALL_R); ballM.castShadow = true; ballM.userData.noShadow = false;
      const sh = new THREE.Mesh(S.disc, S.shadowMat); sh.scale.setScalar(0.22); sh.renderOrder = 2; sh.userData.noShadow = true;
      this.root.add(ballM, sh);
      this.rigs.push({ i, ch, club, ballM, sh, col: colors[i], phi: 0, side: this.liveSide ? 1 : -1, anim: null, cheer: 0, face: 'grin', yaw: 0 });
    });
    this.camInit = false;
  }

  clear() {
    for (const r of this.rigs) {
      this._arms(r);
      if (r.club.rig.parent) r.club.rig.parent.remove(r.club.rig);
      this.root.remove(r.ballM, r.sh);
    }
    this.rigs = [];
    this._clearCourse();
    this.game = null;
    for (const g of this.rings) { g.m.visible = false; g.life = 0; }
  }

  // ---------------- hiệu ứng ----------------
  ripple(x, z, r1 = 1.2, life = 1.1) {
    if (!this.rings.length) {
      const geo = new THREE.RingGeometry(0.86, 1, 36).rotateX(-Math.PI / 2);
      for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(geo, basic(W, { transparent: true, opacity: 0.8, depthWrite: false })); m.visible = false; m.renderOrder = 3; this.root.add(m); this.rings.push({ m, t: 0, life: 0, r1: 1 }); }
    }
    const r = this.rings[this.ringI++ % this.rings.length];
    r.t = 0; r.life = life; r.r1 = r1;
    r.m.position.set(x, 0.05, z); r.m.visible = true;
  }

  onEvent(e) {
    const G = this.game;
    if (!G) return;
    const P = G.players[e.p], B = P && P.ball;
    switch (e.t) {
      case 'hole': this.buildHole(G.hole, G.D); this.camInit = false; this.introT = 0; break;
      case 'shot': this.shotT = 0; this.shotFrom = { x: B.x, z: B.z }; this.shotDir = G.aimDir(P); this.shotClub = e.club; break;
      case 'bounce':
        if (e.s === 'sand') this.fx.puffs.emit(10, { x: B.x, y: 0.15, z: B.z, spread: 0.3, speed: 1.6, up: 1.6, life: 0.7, size: 0.32, gravity: 5, colors: [0xf4e0a6, 0xe9d49a, 0xfff3d0] });
        else if (e.v > 4) this.fx.puffs.emit(4, { x: B.x, y: 0.08, z: B.z, spread: 0.2, speed: 1.0, up: 0.8, life: 0.45, size: 0.22, gravity: 3, colors: [0xc8f0b0, 0xffffff] });
        break;
      case 'water':
        this.fx.puffs.emit(22, { x: e.x, y: 0.15, z: e.z, spread: 0.3, speed: 2.6, up: 3.6, life: 0.8, size: 0.32, gravity: 9, colors: [0xffffff, 0xd9f7ff, 0x9fe8ff] });
        this.ripple(e.x, e.z, 1.4, 1.0); this.ripple(e.x, e.z, 2.4, 1.5);
        break;
      case 'holed': {
        const H = G.hole;
        this.fx.sparkle.emit(26, { x: H.cupX, y: 0.4, z: H.cupZ, spread: 0.4, speed: 3.4, up: 3.4, life: 1.0, size: 0.28, gravity: 3, colors: [0xffe066, 0xffffff, 0xffc2dc] });
        const r = this.rigs[e.p]; if (r) r.cheer = 2.6;
        break;
      }
      default: break;
    }
  }

  // ---------------- vung gậy: bàn phím / đánh giúp (camera thì gậy đi theo tay thật của bé) ----------------
  charge(i, q) { const r = this.rigs[i]; if (r) r.anim = { k: 'charge', q, t: 0 }; }
  // đánh: gậy đang ở trên cao thì vung xuống luôn; gậy chưa lên cao (bé vung nhanh quá, camera chưa kịp theo) thì vung lên thật nhanh rồi mới vung xuống — lúc nào cũng là một cú vung trọn
  release(i) { const r = this.rigs[i]; if (r) r.anim = Math.abs(r.phi) < 0.9 ? { k: 'whip', t: 0, from: r.phi } : { k: 'down', t: 0, from: r.phi }; }
  autoSwing(i, q = 0.7) { const r = this.rigs[i]; if (r) r.anim = { k: 'auto', q, t: 0 }; }

  // người đang đánh đứng bên nào của màn hình (1: bên phải) — để bảng lời nhắc tránh sang bên kia
  get golferSide() { const G = this.game, r = G && this.rigs[G.turn]; return r ? r.side : -1; }

  // tư thế đứng chuẩn bị đánh: hướng mặt F, vị trí người, bên lấy đà trên màn hình
  _stance(r, B, dir) {
    // nhìn từ camera trước mặt: lấy đà sang bên phải màn hình (side = 1) thì mục tiêu ở bên trái màn hình
    const rx = -dir.z, rz = dir.x; // bên phải đường bóng
    const F = r.side > 0 ? { x: -rx, z: -rz } : { x: rx, z: rz };
    return { F, x: B.x - F.x * STAND, z: B.z - F.z * STAND, yaw: Math.atan2(F.x, F.z) };
  }

  // inputs[i]: { hands: {x, y} | null (tay thật của bé, toạ độ golf), side (bên lấy đà gần nhất), live: true nếu camera }
  update(dt, time, inputs, cam) {
    const G = this.game;
    if (!G || !G.hole) return;
    const S = this.S;
    for (const fn of this.anim) fn(dt, time);
    for (const g of this.rings) {
      if (g.life <= 0) continue;
      g.t += dt;
      const u = g.t / g.life;
      if (u >= 1) { g.life = 0; g.m.visible = false; continue; }
      const s = lerp(0.2, g.r1, 1 - (1 - u) * (1 - u));
      g.m.scale.set(s, 1, s); g.m.material.opacity = 0.8 * (1 - u);
    }
    const ph = G.phase, act = G.active, H = G.hole;
    this.shotT += dt;
    if (G.done) { // hết lượt: chỉ còn cờ bay, mặt nước (nhân vật và camera do màn kết quả lo)
      for (const r of this.rigs) { r.ballM.visible = false; r.sh.visible = false; r.club.rig.visible = false; this._arms(r); }
      if (this.dots) for (const d of this.dots) d.visible = false;
      if (this.target) this.target.visible = false;
      return;
    }
    const aimDir = G.aimDir(act);
    // ---- bóng ----
    this.rigs.forEach((r, i) => {
      const P = G.players[i], B = P.ball;
      const vis = !['splash', 'gone'].includes(B.mode) && !(B.mode === 'sink' && B.sinkT > 0.6) && !(P.holed && B.mode !== 'sink');
      r.ballM.visible = vis; r.sh.visible = vis;
      let y = B.y + BALL_R;
      if (B.mode === 'sink') y = BALL_R - Math.min(0.4, B.sinkT * 0.9);
      r.ballM.position.set(B.x, y, B.z);
      if (B.mode === 'roll' || B.mode === 'fly' || B.mode === 'auto') { r.ballM.rotation.x -= (B.vz || 0) * dt * 9; r.ballM.rotation.z += (B.vx || 0) * dt * 9; }
      r.sh.position.set(B.x, 0.035, B.z);
      r.sh.scale.setScalar(0.24 + B.y * 0.05);
      r.sh.material.opacity = 1;
      if (B.mode === 'fly' && i === G.turn && Math.random() < dt * 40) this.fx.sparkle.emit(1, { x: B.x, y: y, z: B.z, spread: 0.05, speed: 0.2, up: 0, life: 0.45, size: 0.28, gravity: 0, colors: [r.col, 0xffffff] });
    });
    // ---- người chơi & gậy ----
    const live = (i) => inputs[i] && inputs[i].live;
    this.rigs.forEach((r, i) => {
      const P = G.players[i], B = P.ball, inp = inputs[i] || {};
      const isAct = i === G.turn && (ph === 'aim' || ph === 'fly' || ph === 'roll' || ph === 'stop' || ph === 'drop' || ph === 'auto' || ph === 'holed');
      if (inp.side && ph === 'aim' && r.anim == null && !(live(i) && inp.busy)) r.side = inp.side; // bé lấy đà sang bên nào thì nhân vật đứng soi gương theo bên đó
      const club = G.clubFor(P);
      let pose;
      if (isAct && ph !== 'holed') {
        const dir = ph === 'aim' ? aimDir : this.shotDir || aimDir;
        const ball0 = ph === 'aim' ? B : this.shotFrom || B;
        const st = this._stance(r, ball0, dir);
        r.ch.root.position.set(st.x, 0, st.z);
        r.ch.root.rotation.y = st.yaw;
        // góc gậy
        let target = 0;
        const A = r.anim;
        if (A) {
          A.t += dt;
          const sd = r.side, amp = (ph === 'aim' ? club : this.shotClub || club) === 'putter' ? 0.55 : 1; // gậy gạt vung ngắn hơn
          if (A.k === 'charge') target = sd * (0.5 + 1.8 * clamp(A.q, 0, 1));
          else if (A.k === 'whip') { const u = Math.min(1, A.t / 0.12); target = lerp(A.from, sd * 1.9 * amp, u * (2 - u)); r.phi = target; if (A.t >= 0.12) r.anim = { k: 'down', t: 0, from: r.phi }; }
          else if (A.k === 'auto') { target = sd * (0.5 + 1.6 * A.q) * Math.min(1, A.t / 0.7); if (A.t > 0.85) r.anim = { k: 'down', t: 0, from: r.phi }; }
          else if (A.k === 'down') { const u = Math.min(1, A.t / 0.2); target = lerp(A.from, -sd * 2.1 * amp, u * u); r.phi = target; if (A.t > 0.2) r.anim = { k: 'follow', t: 0 }; }
          else if (A.k === 'follow') { target = -sd * 2.1 * amp; if (A.t > 0.9) r.anim = { k: 'back', t: 0 }; }
          else if (A.k === 'back') { target = 0; if (A.t > 0.8) r.anim = null; }
        } else if (live(i) && inp.hands) { // gậy đi theo tay thật của bé (như soi gương); tay giơ thẳng lên đầu thì giữ bên cũ
          let a = Math.atan2(inp.hands.x, inp.hands.y);
          if (inp.hands.y < 0 && Math.abs(inp.hands.x) < 0.15) a = Math.abs(a) * (Math.sign(r.phi * (inp.side ? inp.side * r.side : 1)) || 1);
          target = a * (inp.side ? inp.side * r.side : 1);
        }
        if (club === 'putter' && ph === 'aim' && !A) target = clamp(target, -1.0, 1.0);
        target = clamp(target, -2.6, 2.6);
        r.phi = A && (A.k === 'down' || A.k === 'whip') ? r.phi : damp(r.phi, target, live(i) ? 22 : 12, dt);
        this._pose(r, club, ph === 'aim' ? club : this.shotClub || club);
        pose = r.pose;
      } else if (ph === 'intro') { // mở màn: các bé đứng sẵn ở điểm phát bóng
        r.anim = null; r.phi = damp(r.phi, 0, 6, dt);
        const st = this._stance(r, B, G.aimDir(P));
        r.ch.root.position.set(st.x, 0, st.z); r.ch.root.rotation.y = st.yaw;
        this._pose(r, club, club);
        pose = r.pose;
      } else {
        // không tới lượt: đứng xem phía sau người đang đánh; vào lỗ rồi thì nhảy mừng
        r.anim = null; r.phi = damp(r.phi, 0, 6, dt);
        if (!isAct) {
          const a = this.rigs[G.turn];
          if (a && a !== r) { // đứng sau lưng bạn đang đánh (chỗ bạn ấy vừa đánh, không chạy theo quả bóng)
            const aim = ph === 'aim', d = aim ? aimDir : this.shotDir || aimDir;
            const st = this._stance(a, aim ? G.players[G.turn].ball : this.shotFrom || G.players[G.turn].ball, d);
            r.ch.root.position.set(st.x - st.F.x * 2.6 - d.x * 1.6, 0, st.z - st.F.z * 2.6 - d.z * 1.6);
            r.ch.root.rotation.y = st.yaw;
          }
        }
        this._pose(r, club, club);
        pose = null;
      }
      r.cheer = Math.max(0, r.cheer - dt);
      r.club.rig.visible = !(r.cheer > 0) && (isAct || G.n === 1 || ph === 'intro');
      if (!r.club.rig.visible || !pose) this._arms(r, false);
      if (r.cheer > 0) r.ch.animate(dt, { mode: 'cheer' });
      else if (pose) r.ch.animate(dt, { mode: 'pose', pose, yaw: r.yaw });
      else r.ch.animate(dt, { mode: 'idle' });
    });
    // ---- đường ngắm ----
    const showAim = ph === 'aim' && this.dots && this.dots.length;
    if (this.dots) {
      const B = act.ball, d = G.distOf(act), plan = showAim ? G.plan(act) : null;
      const len = showAim ? Math.min(d, plan.club === 'putter' ? d : 26) : 0;
      this.dots.forEach((m, k) => {
        const u = (k + 1) / this.dots.length, s = len * u;
        m.visible = showAim && s > 0.5 && s < len + 0.01;
        if (!m.visible) return;
        m.position.set(B.x + aimDir.x * s, 0.05, B.z + aimDir.z * s);
        m.scale.setScalar(0.07 + 0.06 * u * (plan.club === 'putter' ? 0.4 : 1));
      });
      if (this.target) {
        this.target.visible = showAim;
        if (showAim) { this.target.position.set(H.cupX, 0.045, H.cupZ); const k = 1 + 0.08 * Math.sin(time * 5); this.target.scale.set(k * (plan.club === 'putter' ? 0.55 : 1), 1, k * (plan.club === 'putter' ? 0.55 : 1)); }
      }
    }
    this._camera(dt, time, cam, aimDir);
  }

  // trả hai vai, hai tay của nhân vật về như thường (khi không cầm gậy)
  _arms(r) {
    const arms = r.ch.arms;
    if (!arms) return;
    arms.forEach((a, k) => { a.position.set(k ? 0.3 : -0.3, 0.82, 0); a.scale.y = 1; });
  }

  // tư thế nhân vật cầm gậy (theo góc gậy r.phi) + đổi đầu gậy
  _pose(r, clubNow, clubShown) {
    const C = r.club, putt = clubShown === 'putter';
    if (C.cur !== clubShown) { for (const k in C.heads) C.heads[k].visible = k === clubShown; C.cur = clubShown; }
    const tilt = putt ? 0.28 : 0.35, phi = r.phi;
    C.plane.rotation.x = -tilt;
    C.arm.rotation.z = phi;
    const hinge = putt ? 0 : clamp((Math.abs(phi) - 0.6) / 1.2, 0, 1) * 0.9 * Math.sign(phi);
    C.club.rotation.z = hinge;
    // hai tay hướng về chỗ tay cầm gậy (vai khép vào trước ngực, tay dài ra chút xíu nếu cần)
    const ct = Math.cos(tilt), stl = Math.sin(tilt);
    const gx = RG * Math.sin(phi), gy = PIV[1] - RG * Math.cos(phi) * ct, gz = PIV[2] + RG * Math.cos(phi) * stl;
    const q = { by: putt ? -0.02 : -0.04, bx: putt ? 0.2 : 0.12 + 0.05 * Math.cos(phi), bz: -phi * 0.04, ll: 0, rl: 0, hx: 0.22, hz: 0, k: 3, mouth: 'grin', eyes: 'open' };
    const arms = r.ch.arms;
    if (arms) for (const [k, s] of [[0, -1], [1, 1]]) {
      const sx = s * SHO[0];
      let dx = gx - sx, dy = gy - SHO[1], dz = gz - SHO[2];
      const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
      const rz = Math.asin(clamp(dx, -1, 1)) - 0.197 * s, rx = Math.atan2(-dz, -dy); // 0,197: tay nhân vật vốn chĩa ra ngoài một chút
      if (k === 0) { q.axL = rx; q.azL = -rz; } else { q.axR = rx; q.azR = rz; }
      arms[k].position.set(sx, SHO[1], SHO[2]);
      arms[k].scale.y = clamp(L / 0.31, 0.8, 1.3);
    }
    r.yaw = phi * 0.2;
    r.pose = q;
  }

  // ---------------- camera ----------------
  _camera(dt, time, cam, aimDir) {
    const G = this.game, H = G.hole, act = G.active, B = act.ball, r = this.rigs[G.turn];
    const ph = G.phase;
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    let rate = 3;
    const wide = cam.aspect < 1.4;
    if (ph === 'intro') { // bay ngang trên cao nhìn toàn hố
      const mx = H.cupX * 0.55, mz = H.cupZ * 0.55;
      pos.set(H.cupX * 0.2 + 8, 15 + H.len * 0.12, 9);
      look.set(mx, 0, mz);
      rate = this.camInit ? 2 : 99;
    } else if ((ph === 'aim' || ph === 'stop' || ph === 'drop') && r) {
      const ball0 = ph === 'aim' ? B : B;
      const st = this._stance(r, ball0, aimDir);
      const putt = G.clubFor(act) === 'putter';
      if (ph === 'aim') {
        const back = (putt ? 4.3 : 4.3) + (wide ? 1.0 : 0), lead = putt ? Math.min(2.4, 0.6 + G.distOf(act) * 0.25) : 1.5;
        pos.set(st.x + st.F.x * back - aimDir.x * lead * 0.35, putt ? 1.5 : 1.6, st.z + st.F.z * back - aimDir.z * lead * 0.35);
        look.set(st.x + aimDir.x * lead + st.F.x * 0.3, putt ? 0.55 : 0.75, st.z + aimDir.z * lead + st.F.z * 0.3);
        rate = 2.6;
      } else { // bóng vừa dừng / đang đặt lại: nhìn chỗ bóng
        const p = ph === 'drop' && act.dropAt ? act.dropAt : B;
        const d = this.shotDir || aimDir;
        pos.set(p.x - d.x * 6, 3.4, p.z - d.z * 6); look.set(p.x, 0.2, p.z); rate = 2.2;
      }
    } else if (ph === 'fly' || ph === 'roll' || ph === 'auto') {
      const d = this.shotDir || aimDir, f = this.shotFrom || B;
      const early = this.shotT < 0.35 && this.shotClub !== 'putter';
      if (early) { pos.copy(this.camPos); look.set(B.x + d.x * 3, Math.max(0.4, B.y * 0.7), B.z + d.z * 3); rate = 6; }
      else {
        const putt = this.shotClub === 'putter' || ph === 'auto';
        const back = putt ? 3.2 : 7.5, hgt = putt ? 1.7 : 3.4 + B.y * 0.5;
        pos.set(B.x - d.x * back, hgt, B.z - d.z * back);
        look.set(B.x + d.x * (putt ? 1.5 : 3), Math.max(0.2, B.y * 0.8), B.z + d.z * (putt ? 1.5 : 3));
        rate = putt ? 3 : 2.2;
      }
      void f;
    } else if (ph === 'holed' || ph === 'last') { // đứng phía sau lỗ nhìn ngược lại: thấy bóng rơi vào lỗ, bé nhảy mừng phía sau
      const d = this.shotDir || aimDir;
      pos.set(H.cupX + d.x * 3.3 + d.z * 1.1, 1.7, H.cupZ + d.z * 3.3 - d.x * 1.1);
      look.set(H.cupX - d.x * 1.2, 0.35, H.cupZ - d.z * 1.2);
      rate = 2.4;
    } else { pos.copy(this.camPos); look.copy(this.camLook); }
    if (!this.camInit) { this.camPos.copy(pos); this.camLook.copy(look); this.camInit = true; }
    const k = 1 - Math.exp(-rate * dt);
    this.camPos.lerp(pos, k);
    this.camLook.lerp(look, Math.min(1, k * 1.4));
    cam.position.copy(this.camPos);
    cam.lookAt(this.camLook);
    this.focusZ = this.camLook.z + 20;
  }
}
