// Hạt hiệu ứng: lấp lánh khi nhặt sao, bụi chân chạy, vệt cầu vồng khi tăng tốc, pháo giấy khi về đích
import * as THREE from 'three';
import { bend } from './materials.js';

// cỡ hạt tính theo chiều cao màn hình (dùng chung cho mọi hệ hạt)
export const pointScale = { value: 500 };

function tex(kind) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d');
  if (kind === 'star') {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 7 : 30, a = (i * Math.PI) / 4;
      c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
    }
    c.fill();
  } else if (kind === 'square') {
    c.fillStyle = '#ffffff';
    c.fillRect(14, 6, 36, 52);
  } else {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(cv);
}

const VS = `
attribute vec3 pcolor; attribute float psize; attribute float palpha;
uniform float uScale; uniform float uBendY; uniform float uBendX;
varying vec3 vC; varying float vA;
void main() {
  vC = pcolor; vA = palpha;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  mvPosition.y -= uBendY * mvPosition.z * mvPosition.z;
  mvPosition.x += uBendX * mvPosition.z * mvPosition.z;
  gl_PointSize = psize * uScale / max(0.2, -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}`;
const FS = `
uniform sampler2D map; varying vec3 vC; varying float vA;
void main() {
  vec4 t = texture2D(map, gl_PointCoord);
  float a = t.a * vA;
  if (a < 0.02) discard;
  gl_FragColor = vec4(vC * t.rgb, a);
  #include <colorspace_fragment>
}`;

export class Particles {
  constructor(scene, { max = 400, kind = 'soft', additive = false } = {}) {
    this.max = max;
    this.n = 0;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.size0 = new Float32Array(max);
    this.grow = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('pcolor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('psize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('palpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex(kind) }, uScale: pointScale, uBendY: bend.uBendY, uBendX: bend.uBendX },
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    scene.add(this.points);
    this.c = new THREE.Color();
  }

  setScale(px) { pointScale.value = px; }

  emit(count, o) {
    const { x = 0, y = 0, z = 0, spread = 0.3, speed = 3, up = 2, life = 0.8, size = 0.35, gravity = 6, drag = 0.5, colors = [0xffffff], vx = 0, vz = 0, grow = 0 } = o;
    for (let k = 0; k < count; k++) {
      let i = this.n;
      if (i >= this.max) i = Math.floor(Math.random() * this.max);
      else this.n++;
      const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1);
      const sp = speed * (0.4 + Math.random() * 0.6);
      this.pos[i * 3] = x + (Math.random() - 0.5) * spread;
      this.pos[i * 3 + 1] = y + (Math.random() - 0.5) * spread;
      this.pos[i * 3 + 2] = z + (Math.random() - 0.5) * spread;
      this.vel[i * 3] = Math.sin(b) * Math.cos(a) * sp + vx;
      this.vel[i * 3 + 1] = Math.abs(Math.cos(b)) * sp * 0.6 + up * (0.6 + Math.random() * 0.4);
      this.vel[i * 3 + 2] = Math.sin(b) * Math.sin(a) * sp + vz;
      this.c.setHex(colors[Math.floor(Math.random() * colors.length)]);
      this.col[i * 3] = this.c.r; this.col[i * 3 + 1] = this.c.g; this.col[i * 3 + 2] = this.c.b;
      const l = life * (0.7 + Math.random() * 0.6);
      this.life[i] = l; this.maxLife[i] = l;
      this.size0[i] = size * (0.7 + Math.random() * 0.6);
      this.grav[i] = gravity; this.drag[i] = drag; this.grow[i] = grow;
    }
  }

  update(dt) {
    let n = this.n;
    for (let i = 0; i < n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        n--;
        if (i !== n) {
          for (const arr of [this.pos, this.vel, this.col]) { arr[i * 3] = arr[n * 3]; arr[i * 3 + 1] = arr[n * 3 + 1]; arr[i * 3 + 2] = arr[n * 3 + 2]; }
          for (const arr of [this.life, this.maxLife, this.size0, this.grav, this.drag, this.grow]) arr[i] = arr[n];
        }
        i--;
        continue;
      }
      const d = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= d; this.vel[i * 3 + 2] *= d;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d - this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const f = this.life[i] / this.maxLife[i];
      this.alpha[i] = Math.min(1, f * 2.2);
      this.size[i] = this.size0[i] * (1 + this.grow[i] * (1 - f));
    }
    this.n = n;
    this.geo.setDrawRange(0, n);
    for (const k of ['position', 'pcolor', 'psize', 'palpha']) this.geo.attributes[k].needsUpdate = true;
  }

  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
}

// Quầng sáng mềm quanh vật phát sáng (pha lê, đèn, sao): mỗi khung hình đặt lại vị trí rồi commit
export class Glows {
  constructor(parent, max = 160) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('pcolor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('psize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('palpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex('soft') }, uScale: pointScale, uBendY: bend.uBendY, uBendX: bend.uBendX },
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 3;
    parent.add(this.points);
    this.c = new THREE.Color();
    this.n = 0;
  }

  begin() { this.n = 0; }

  add(x, y, z, hex, size, alpha = 0.5) {
    const i = this.n;
    if (i >= this.max) return;
    this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.c.setHex(hex);
    this.col[i * 3] = this.c.r; this.col[i * 3 + 1] = this.c.g; this.col[i * 3 + 2] = this.c.b;
    this.size[i] = size; this.alpha[i] = alpha;
  }

  commit() {
    this.geo.setDrawRange(0, this.n);
    for (const k of ['position', 'pcolor', 'psize', 'palpha']) this.geo.attributes[k].needsUpdate = true;
  }

  dispose() {
    if (this.points.parent) this.points.parent.remove(this.points);
    this.geo.dispose(); this.mat.uniforms.map.value.dispose(); this.mat.dispose();
  }
}
