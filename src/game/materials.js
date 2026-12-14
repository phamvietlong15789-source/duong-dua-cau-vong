// Vật liệu kiểu hoạt hình + hiệu ứng "thế giới cong" (đường chân trời uốn xuống như hành tinh nhỏ)
import * as THREE from 'three';

export const bend = { uBendY: { value: 0.0011 }, uBendX: { value: 0 } };

const BEND_CODE = `
  mvPosition.y -= uBendY * mvPosition.z * mvPosition.z;
  mvPosition.x += uBendX * mvPosition.z * mvPosition.z;
  gl_Position = projectionMatrix * mvPosition;`;

export function bendMaterial(m) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBendY = bend.uBendY;
    shader.uniforms.uBendX = bend.uBendX;
    let vs = 'uniform float uBendY;\nuniform float uBendX;\n' + shader.vertexShader;
    if (vs.includes('#include <project_vertex>')) vs = vs.replace('#include <project_vertex>', '#include <project_vertex>' + BEND_CODE);
    else vs = vs.replace('gl_Position = projectionMatrix * mvPosition;', BEND_CODE);
    shader.vertexShader = vs;
  };
  m.customProgramCacheKey = () => 'bend1';
  return m;
}

let gradTex = null;
function gradientMap() {
  if (gradTex) return gradTex;
  gradTex = new THREE.DataTexture(new Uint8Array([110, 185, 255]), 3, 1, THREE.RedFormat);
  gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
  gradTex.generateMipmaps = false;
  gradTex.needsUpdate = true;
  return gradTex;
}

const cache = new Map();
export function toon(color, extra = {}) {
  const key = 't' + color + JSON.stringify(extra);
  let m = cache.get(key);
  if (!m) {
    m = bendMaterial(new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), ...extra }));
    cache.set(key, m);
  }
  return m;
}

export function lambert(color, extra = {}) {
  const key = 'l' + color + JSON.stringify(extra);
  let m = cache.get(key);
  if (!m) {
    m = bendMaterial(new THREE.MeshLambertMaterial({ color, ...extra }));
    cache.set(key, m);
  }
  return m;
}

export function basic(color, extra = {}) {
  return bendMaterial(new THREE.MeshBasicMaterial({ color, ...extra }));
}

// Vật liệu trong suốt (mũ kính, bong bóng)
export function glass(color = 0xdff6ff, opacity = 0.25) {
  const key = 'g' + color + '/' + opacity;
  let m = cache.get(key);
  if (!m) {
    m = bendMaterial(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    cache.set(key, m);
  }
  return m;
}

export const outlineMat = bendMaterial(new THREE.MeshBasicMaterial({ color: 0x3a2350, side: THREE.BackSide }));

// Hình ngôi sao 5 cánh (dùng cho sao thu thập, sao chóng mặt)
export function starShape(outer = 0.5, inner = 0.22) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i) s.lineTo(x, y); else s.moveTo(x, y);
  }
  s.closePath();
  return s;
}

let starGeo = null;
export function starGeometry() {
  if (!starGeo) {
    starGeo = new THREE.ExtrudeGeometry(starShape(0.42, 0.2), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
    starGeo.center();
  }
  return starGeo;
}

// Chữ vẽ trên canvas -> texture (băng rôn, bảng tên)
export function textTexture(text, { font = '800 72px "Baloo 2", sans-serif', color = '#ffffff', bg = null, stroke = null, strokeW = 10, pad = 24, radius = 40, w = 0, h = 0 } = {}) {
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  ctx.font = font;
  const tw = Math.ceil(ctx.measureText(text).width);
  const size = parseInt(font.match(/(\d+)px/)[1], 10);
  cv.width = w || tw + pad * 2;
  cv.height = h || Math.ceil(size * 1.5) + pad;
  ctx.font = font;
  if (bg) {
    ctx.fillStyle = bg;
    roundRect(ctx, 0, 0, cv.width, cv.height, radius);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const y = cv.height / 2 + size * 0.08;
  if (stroke) { ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(text, cv.width / 2, y); }
  ctx.fillStyle = color;
  ctx.fillText(text, cv.width / 2, y);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: cv.width / cv.height };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Kết cấu tròn mờ cho đổ bóng giả & hạt
export function blobTexture(inner = 'rgba(40,20,60,0.45)', outer = 'rgba(40,20,60,0)') {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  return t;
}
