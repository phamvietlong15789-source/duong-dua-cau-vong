// Cảnh "Hồ Câu Cá": hồ nước trong giữa đồng cỏ, cầu gỗ, lau sậy, lá súng, hoa sen, đá, cây, vịt bơi, mây.
// Tự thiết kế theo phong cách hoạt hình 3D mềm của game.
import * as THREE from 'three';
import { soft, gloss, matte, makeSoft, shade, ball, lumpy, merged, hi } from './materials.js';
import { rng } from '../shared/util.js';

// Hồ hình bầu dục: tâm (cx, cz), bán kính rx × rz; mặt nước thấp hơn mặt cầu 0,4 m
export const PG = { cx: 0, cz: -24, rx: 28, rz: 25, water: -0.4, bank: -0.04, deckZ0: -1.4, deckZ1: 3.4 };
const wob = (a) => 1 + 0.03 * Math.sin(3 * a + 2.6) + 0.022 * Math.sin(7 * a + 0.4);
// điểm trên mép hồ theo góc a (a = 0 là mép gần cầu), k: co vào trong (<1) hay ra ngoài (>1)
export const edge = (a, k = 1) => [PG.cx + Math.sin(a) * PG.rx * wob(a) * k, PG.cz + Math.cos(a) * PG.rz * wob(a) * k];
const W = 0xffffff;

export function buildPond(world, { canvasTex, GROUND, causticsTexture }) {
  const high = hi(), D = high ? 3 : 2;
  const R = rng(4242);
  const own = (x) => world.own(x);
  const g = new THREE.Group();
  world.root.add(g);
  const duo = world.tracks === 2;

  // ---------- bờ cỏ (khoét lỗ hình hồ) ----------
  const sh = new THREE.Shape();
  sh.moveTo(-230, -130); sh.lineTo(230, -130); sh.lineTo(230, 250); sh.lineTo(-230, 250); sh.closePath();
  const hole = new THREE.Path();
  const N = 80;
  for (let i = 0; i < N; i++) { const [x, z] = edge((i / N) * Math.PI * 2); if (i) hole.lineTo(x, -z); else hole.moveTo(x, -z); }
  hole.closePath();
  sh.holes.push(hole);
  const bankGeo = own(new THREE.ExtrudeGeometry(sh, { depth: 0.56, bevelEnabled: false }));
  bankGeo.rotateX(-Math.PI / 2);
  const grass = own(canvasTex(512, 512, GROUND.rainbow));
  grass.repeat.set(1 / 22, 1 / 22);
  const bank = new THREE.Mesh(bankGeo, [own(makeSoft(W, { map: grass, rough: 0.96, rimK: 0 })), matte(0xc79a63)]);
  bank.position.y = -0.6;
  bank.userData.noCast = true;
  g.add(bank);
  // dải cát mịn viền quanh mép nước
  const sand = new THREE.Mesh(own(new THREE.RingGeometry(0.955, 1.0, high ? 96 : 56)), matte(0xf2deaa));
  sand.rotation.x = -Math.PI / 2;
  sand.scale.set(PG.rx * 1.04, PG.rz * 1.04, 1);
  sand.position.set(PG.cx, PG.water + 0.03, PG.cz);
  sand.userData.noShadow = true;
  g.add(sand);

  // ---------- mặt nước trong, có vân sáng trôi nhẹ ----------
  const wtex = own(causticsTexture(256, 5, 9));
  wtex.repeat.set(13, 13);
  const water = new THREE.Mesh(own(new THREE.CircleGeometry(1, high ? 80 : 44)), own(makeSoft(0x43bfe6, {
    rough: 0.12, transparent: true, opacity: high ? 0.72 : 0.8, depthWrite: false, emissive: 0xd6fbff, emissiveMap: wtex, emissiveIntensity: 0.17, rimK: 0.5,
  })));
  water.rotation.x = -Math.PI / 2;
  water.scale.set(PG.rx * 1.06, PG.rz * 1.06, 1);
  water.position.set(PG.cx, PG.water, PG.cz);
  water.userData.noShadow = true;
  water.renderOrder = 2;
  g.add(water);
  world.anim.push((dt, time) => { wtex.offset.set(time * 0.011, time * 0.017); });

  // ---------- cầu gỗ ----------
  const dw = duo ? 10.4 : 6.6, dl = PG.deckZ1 - PG.deckZ0, dzc = (PG.deckZ0 + PG.deckZ1) / 2;
  const wood = own(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d9a066'; c.fillRect(0, 0, w, h);
    const Q = rng(8);
    for (let i = 0; i < 4; i++) { // 4 tấm ván, mỗi tấm một sắc gỗ, có vân
      const y = (i * h) / 4;
      c.fillStyle = ['#dca56a', '#cf9558', '#e0ad74', '#d39b5e'][i]; c.fillRect(0, y, w, h / 4);
      c.strokeStyle = 'rgba(120,72,30,.22)'; c.lineWidth = 2;
      for (let k = 0; k < 5; k++) { c.beginPath(); const yy = y + 8 + Q() * (h / 4 - 16); c.moveTo(0, yy); c.bezierCurveTo(w * 0.3, yy + Q() * 8 - 4, w * 0.7, yy + Q() * 8 - 4, w, yy); c.stroke(); }
      c.fillStyle = 'rgba(92,52,20,.55)'; c.fillRect(0, y, w, 4);
      c.fillStyle = 'rgba(255,240,210,.35)'; c.fillRect(0, y + 4, w, 3);
      for (const x of [18, w - 18]) { c.fillStyle = 'rgba(90,60,40,.7)'; c.beginPath(); c.arc(x, y + h / 8 + 3, 4, 0, 7); c.fill(); }
    }
  }));
  wood.repeat.set(dw / 3.2, dl / 1.6);
  const deck = new THREE.Mesh(own(new THREE.BoxGeometry(dw, 0.2, dl)), [matte(0xb9824a), matte(0xb9824a), own(makeSoft(W, { map: wood, rough: 0.85, rimK: 0.4 })), matte(0x9a6a3c), matte(0xb9824a), matte(0xb9824a)]);
  deck.position.set(0, -0.1, dzc);
  g.add(deck);
  const postGeo = own(shade(new THREE.CylinderGeometry(0.15, 0.17, 1.3, 12, 2), 0.7));
  const capGeo = own(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2));
  const postMat = matte(W, { vc: true });
  for (const sx of [-1, 1]) for (const z of [PG.deckZ0 + 0.25, dzc - 0.3, PG.deckZ1 - 0.3]) {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(sx * (dw / 2 - 0.05), -0.25, z);
    p.scale.set(1, z < 0 ? 1.25 : 1, 1);
    g.add(p);
    if (z < dzc) { // cọc phía mặt hồ: đầu bo tròn sơn trắng
      p.position.y = 0.0;
      const c = new THREE.Mesh(capGeo, gloss(0xfff6e6));
      c.position.set(p.position.x, 0.8, z);
      g.add(c);
    }
  }
  // xô nước và hộp đồ câu ở góc cầu
  const bucket = new THREE.Mesh(own(new THREE.CylinderGeometry(0.3, 0.23, 0.42, 20, 1, true)), gloss(0x3d8bfd, { side: THREE.DoubleSide }));
  bucket.position.set(-dw / 2 + 0.75, 0.21, 2.2);
  g.add(bucket);
  const bw = new THREE.Mesh(own(new THREE.CircleGeometry(0.27, 20)), gloss(0x7fd8f7));
  bw.rotation.x = -Math.PI / 2; bw.position.set(bucket.position.x, 0.36, 2.2); bw.userData.noShadow = true;
  g.add(bw);
  const box = new THREE.Mesh(own(new THREE.BoxGeometry(0.62, 0.3, 0.4)), gloss(0xff6b6b));
  box.position.set(dw / 2 - 0.8, 0.15, 2.4); box.rotation.y = 0.3;
  g.add(box);
  const lid = new THREE.Mesh(own(new THREE.BoxGeometry(0.66, 0.07, 0.44)), gloss(0xffd23f));
  lid.position.set(dw / 2 - 0.8, 0.33, 2.4); lid.rotation.y = 0.3;
  g.add(lid);

  // ---------- lau sậy quanh mép hồ ----------
  const reeds = [];
  for (let i = 0; i < (high ? 120 : 60); i++) {
    const a = R() * Math.PI * 2;
    const [x, z] = edge(a, 0.965 + R() * 0.05);
    if (z > -3.5 && Math.abs(x) < dw / 2 + 2.5) continue; // chừa chỗ trước cầu cho bé quăng câu
    reeds.push({ x, z, s: 0.8 + R() * 0.7, r: R() * 6.28 });
  }
  const stem = new THREE.CylinderGeometry(0.018, 0.03, 1.5, 5, 3); stem.translate(0, 0.75, 0);
  const leaf = new THREE.ConeGeometry(0.05, 1.1, 4, 3); leaf.translate(0, 0.55, 0);
  const head = new THREE.CapsuleGeometry(0.06, 0.26, 3, 8); head.translate(0, 1.42, 0);
  const tilt = [[0, 0, 0, 0, 1], [0.16, 0.05, 0, -0.14, 0.82], [-0.14, -0.06, 0.1, 0.16, 0.9]];
  const stems = merged(tilt.flatMap(([x, z, rx, rz, s]) => [[stem, [x, 0, z], s, [rx, 0, rz]], [leaf, [x + 0.07, 0, z], s, [rx + 0.2, 1, rz - 0.3]], [leaf, [x - 0.06, 0, z + 0.04], s * 0.8, [rx - 0.25, 2, rz + 0.3]]]));
  const heads = merged(tilt.map(([x, z, rx, rz, s]) => [head, [x, 0, z], s, [rx, 0, rz]]));
  stem.dispose(); leaf.dispose(); head.dispose();
  world._pool(shade(stems, 0.6), soft(W, { vc: true, sway: 0.1, rough: 0.8 }), reeds, (it) => ({ y: PG.water - 0.05, s: [it.s, it.s, it.s], c: it.r > 3 ? 0x5fbf62 : 0x7bd06a }), { cast: false });
  world._pool(heads, soft(0x8a5a34, { sway: 0.1, rough: 0.8 }), reeds, (it) => ({ y: PG.water - 0.05, s: [it.s, it.s, it.s] }), { cast: false });

  // ---------- lá súng + hoa sen (ngoài vùng quăng câu) ----------
  const pads = [];
  for (let i = 0; pads.length < (high ? 46 : 24) && i < 400; i++) {
    const a = R() * Math.PI * 2, k = 0.25 + R() * 0.68;
    const [x, z] = edge(a, k);
    if (Math.abs(x) < 11.5 && z > -18.5) continue;
    pads.push({ x, z, s: 0.7 + R() * 0.9, r: R() * 6.28, c: [0x4fbf6a, 0x66cf7a, 0x3fae66][i % 3], fl: R() < 0.4 });
  }
  const pad = new THREE.CircleGeometry(0.5, 22, 0.28, Math.PI * 2 - 0.56); pad.rotateX(-Math.PI / 2);
  world._pool(pad, soft(W, { rough: 0.55 }), pads, (it) => ({ y: PG.water + 0.012, s: [it.s, 1, it.s], c: it.c }), { cast: false });
  const pet = ball(high ? 1 : 0);
  const lotus = merged([
    ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283; return [pet, [Math.cos(a) * 0.13, 0.09, Math.sin(a) * 0.13], [0.1, 0.045, 0.06], [0, -a, 0.5]]; }),
    ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 6.283 + 0.5; return [pet, [Math.cos(a) * 0.07, 0.15, Math.sin(a) * 0.07], [0.075, 0.05, 0.05], [0, -a, 0.95]]; }),
  ]);
  const flw = pads.filter((p) => p.fl);
  world._pool(lotus, soft(W, { rough: 0.5 }), flw, (it) => ({ y: PG.water + 0.02, dx: 0.12 * it.s, s: [it.s * 1.3, it.s * 1.3, it.s * 1.3], c: it.r > 3 ? 0xff9ec4 : 0xffffff }), { cast: false });
  const core = merged([[pet, [0, 0.17, 0], [0.05, 0.04, 0.05]]]);
  pet.dispose();
  world._pool(core, gloss(0xffd23f), flw, (it) => ({ y: PG.water + 0.02, dx: 0.12 * it.s, s: [it.s * 1.3, it.s * 1.3, it.s * 1.3] }), { cast: false });

  // ---------- đá cuội ở mép nước ----------
  const rocks = [];
  for (let i = 0; i < (high ? 34 : 18); i++) {
    const a = R() * Math.PI * 2;
    const [x, z] = edge(a, 0.97 + R() * 0.07);
    if (z > -3 && Math.abs(x) < dw / 2 + 1.5) continue;
    rocks.push({ x, z, s: 0.35 + R() * 0.75, r: R() * 6.28, c: [0xbfc4cf, 0xa9afbd, 0xd2d6de][i % 3] });
  }
  world._pool(shade(lumpy(51, D - 1, 0.2), 0.62), soft(W, { vc: true, rough: 0.8 }), rocks, (it) => ({ y: PG.water + 0.12 * it.s, s: [it.s, it.s * 0.62, it.s * 0.85], c: it.c }));

  // ---------- cây, bụi, hoa trên bờ ----------
  const around = (n, k0, k1, s0, s1, colors, keep) => {
    const out = [];
    for (let i = 0; out.length < n && i < n * 20; i++) {
      const a = R() * Math.PI * 2;
      const [x, z] = edge(a, k0 + R() * (k1 - k0));
      if (keep && !keep(x, z)) continue;
      out.push({ x, z, s: s0 + R() * (s1 - s0), r: R() * 6.28, c: colors[Math.floor(R() * colors.length)] });
    }
    return out;
  };
  const clearCam = (x, z) => !(z > -6 && Math.abs(x) < 15); // không che camera và hai bên cầu
  const fluffy = () => soft(W, { vc: true, rough: 0.8 });
  const trees = around(high ? 56 : 30, 1.12, 2.1, 0.9, 1.7, [0x5cc96a, 0x49b96b, 0x7ad86a, 0x66d17a, 0xff9ac1, 0x8be07a], clearCam);
  world._pool(shade(new THREE.CylinderGeometry(0.13, 0.25, 1.9, 10, 3), 0.7), matte(W, { vc: true }), trees, (it) => ({ y: 0.95 * it.s + PG.bank, s: [it.s, it.s, it.s], c: 0xb9824a }));
  world._pool(shade(lumpy(11, D, 0.15), 0.58, 1, 0.85), fluffy(), trees, (it) => ({ y: 2.55 * it.s, s: [1.22 * it.s, 1.1 * it.s, 1.22 * it.s], c: it.c }));
  world._pool(shade(lumpy(12, D, 0.15), 0.66, 1, 0.85), fluffy(), trees, (it) => ({ y: 3.4 * it.s, dx: 0.3 * it.s, s: [0.78 * it.s, 0.72 * it.s, 0.78 * it.s], c: it.c }));
  world._pool(shade(lumpy(13, D - 1, 0.15), 0.6, 1, 0.85), fluffy(), trees, (it) => ({ y: 2.2 * it.s, dx: -0.62 * it.s, dz: 0.3 * it.s, s: [0.7 * it.s, 0.62 * it.s, 0.7 * it.s], c: it.c }));
  const bushes = around(high ? 44 : 22, 1.04, 1.3, 0.45, 0.95, [0x5cc96a, 0x7ad86a, 0x49b96b], (x, z) => !(z > -1 && Math.abs(x) < dw / 2 + 1.2));
  world._pool(shade(lumpy(14, D - 1, 0.14), 0.6), fluffy(), bushes, (it) => ({ y: 0.36 * it.s + PG.bank, s: [it.s, 0.78 * it.s, it.s], c: it.c }));
  world._pool(shade(lumpy(15, D - 1, 0.14), 0.64), fluffy(), bushes, (it) => ({ y: 0.5 * it.s + PG.bank, dx: 0.6 * it.s, dz: 0.2 * it.s, s: [0.62 * it.s, 0.55 * it.s, 0.62 * it.s], c: it.c }));
  const flowers = around(high ? 150 : 60, 1.02, 1.28, 0.8, 1.3, [0xff7eb6, 0xffd84d, 0xffffff, 0xb28dff, 0xff9f43], (x, z) => !(z > PG.deckZ0 && Math.abs(x) < dw / 2 + 0.4));
  const fstem = new THREE.CylinderGeometry(0.022, 0.028, 0.42, 5, 2); fstem.translate(0, 0.21, 0);
  world._pool(fstem, soft(0x4caf50, { sway: 0.3 }), flowers, (it) => ({ y: PG.bank, s: [it.s, it.s, it.s] }), { cast: false });
  const pt = ball(high ? 1 : 0);
  const petals = merged(Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return [pt, [Math.cos(a) * 0.105, 0.45, Math.sin(a) * 0.105], [0.085, 0.04, 0.085]]; }));
  world._pool(petals, soft(W, { sway: 0.3, rough: 0.7 }), flowers, (it) => ({ y: PG.bank, s: [it.s, it.s, it.s], c: it.c }), { cast: false });
  const fcore = merged([[pt, [0, 0.47, 0], [0.06, 0.05, 0.06]]]);
  pt.dispose();
  world._pool(fcore, gloss(0xffc93d, { sway: 0.3 }), flowers, (it) => ({ y: PG.bank, s: [it.s, it.s, it.s] }), { cast: false });
  // đồi tròn phía xa
  const hills = around(22, 2.4, 4.6, 10, 22, [0x8be07a, 0x74d16c, 0x9ee68a], (x, z) => z < 8);
  world._pool(shade(new THREE.SphereGeometry(1, high ? 36 : 24, high ? 18 : 12), 0.6, 1.08, 0.55), matte(W, { vc: true }), hills, (it) => ({ y: -0.35 * it.s, s: [it.s * 1.4, it.s * 0.6, it.s], c: it.c }), { cast: false });

  // ---------- đàn vịt bơi vòng quanh phía xa ----------
  const sph = own(ball(high ? 2 : 1));
  const beak = own(new THREE.ConeGeometry(0.07, 0.2, 8));
  const ducks = [];
  const mkDuck = (body, s) => {
    const d = new THREE.Group();
    const add = (geo, mat, p, sc, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...sc); if (rot) m.rotation.set(...rot); d.add(m); return m; };
    add(sph, soft(body, { rough: 0.6 }), [0, 0.16, 0], [0.26, 0.2, 0.36]);
    add(sph, soft(body, { rough: 0.6 }), [0, 0.28, -0.3], [0.1, 0.1, 0.14], [0.5, 0, 0]); // đuôi vểnh
    add(sph, soft(body, { rough: 0.6 }), [0, 0.44, 0.22], [0.17, 0.17, 0.17]);
    add(beak, gloss(0xff9f43), [0, 0.41, 0.42], [1, 1, 0.6], [Math.PI / 2, 0, 0]);
    for (const sx of [-1, 1]) add(sph, gloss(0x2b1d3a), [sx * 0.09, 0.5, 0.33], [0.03, 0.036, 0.03]);
    d.scale.setScalar(s);
    g.add(d);
    return d;
  };
  for (let i = 0; i < (high ? 5 : 3); i++) ducks.push({ m: mkDuck(i === 0 ? 0xffffff : 0xffe36b, i === 0 ? 1.25 : 0.7), lag: i * 0.11 + (i ? 0.05 : 0) });
  world.anim.push((dt, time) => {
    for (const d of ducks) { // vịt mẹ dẫn đàn con bơi theo hình bầu dục
      const a = time * 0.05 - d.lag + 2.2;
      const x = Math.sin(a) * 15, z = -27 + Math.cos(a) * 6.5;
      d.m.position.set(x, PG.water - 0.03 + Math.sin(time * 2.4 + d.lag * 30) * 0.015, z);
      d.m.rotation.y = Math.atan2(Math.cos(a) * 15, -Math.sin(a) * 6.5);
      d.m.rotation.z = Math.sin(time * 3 + d.lag * 40) * 0.05;
    }
  });

  // ---------- mây ----------
  const cmat = own(makeSoft(W, { vc: true, emissive: 0xfff6f0, emissiveIntensity: 0.42, fog: false, rimK: 0.4, rough: 1, flatWorld: true }));
  const puff = own(shade(lumpy(21, 2, 0.1), 0.72, 1, 0.7));
  const C = rng(91);
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Group();
    const n = 3 + Math.floor(C() * 3);
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(puff, cmat);
      m.position.set((k - n / 2) * 5.6 + C() * 2.5, C() * 2.4, C() * 2.5);
      m.scale.setScalar(4.2 + C() * 3.4);
      m.scale.y *= 0.72;
      m.rotation.y = C() * 6;
      c.add(m);
    }
    const a = (i / 12) * Math.PI * 2 + C() * 0.3;
    c.position.set(Math.sin(a) * (180 + C() * 80), 48 + C() * 35, -Math.cos(a) * (180 + C() * 80));
    c.userData.speed = 0.5 + C() * 0.7;
    world.decor.add(c);
  }
  world.anim.push((dt) => { for (const c of world.decor.children) { c.position.x += (c.userData.speed || 0) * dt; if (c.position.x > 320) c.position.x = -320; } });
}
