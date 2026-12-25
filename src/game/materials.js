// Chất liệu kiểu "hoạt hình 3D mềm": bề mặt mịn, bóng nhẹ, viền sáng quanh mép (rim light),
// kèm hiệu ứng "thế giới cong" (đường chân trời uốn xuống như hành tinh nhỏ).
// Có 2 mức: 'high' (vật liệu PBR + phản chiếu bầu trời + bóng đổ thật) và 'low' (nhẹ, cho TV yếu).
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../shared/util.js';

// Đồi thật (bản 2.5): ngoài độ cong chung (uBendY, uBendX), cả cảnh được nâng lên / hạ xuống theo độ cao của đường đua.
// uHill: mỗi ô một đỉnh đồi = (bắt đầu ở mét thứ mấy của đường, dài đoạn lên, dài đoạn xuống, cao bao nhiêu) · uHillN: số ô
// đang dùng · uHillRef: độ cao của đường chỗ các bé đang chạy (để chỗ đó luôn ở độ cao 0 trước camera).
export const HILL_MAX = 12;
export const bend = {
  uBendY: { value: 0.0011 }, uBendX: { value: 0 },
  uHill: { value: Array.from({ length: HILL_MAX }, () => new THREE.Vector4(1e6, 1, 1, 0)) }, uHillN: { value: 0 }, uHillRef: { value: 0 },
  uSlope: { value: 0 }, // màn Núi Tuyết: cả đường đổ dốc đều (mét xuống trên mỗi mét dài), cộng thêm các đoạn dốc trong uHill
};
// khai báo dùng chung cho mọi shader có uốn cảnh
export const BEND_PARS = `
uniform float uBendY; uniform float uBendX;
uniform vec4 uHill[${HILL_MAX}]; uniform int uHillN; uniform float uHillRef; uniform float uSlope;
float hillS(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
float hillY(float d) {
  float y = -uHillRef - uSlope * d;
  for (int i = 0; i < ${HILL_MAX}; i++) {
    if (i >= uHillN) break;
    vec4 q = uHill[i];
    y += q.w * (hillS((d - q.x) / q.y) - hillS((d - q.x - q.y) / q.z));
  }
  return y;
}
`;
// Áp vào một điểm đang ở hệ toạ độ camera (biến v): nâng theo độ cao đường đua tại đúng quãng đường của điểm đó
// (đường đua chạy theo trục −z của thế giới, nên đúng với mọi góc camera), rồi uốn cong như trước.
export const bendCode = (v) => `
  if (uHillN > 0 || uSlope != 0.0) ${v}.xyz += viewMatrix[1].xyz * hillY(-dot(viewMatrix[2].xyz, ${v}.xyz - viewMatrix[3].xyz));
  ${v}.y -= uBendY * ${v}.z * ${v}.z;
  ${v}.x += uBendX * ${v}.z * ${v}.z;`;
export function bendUniforms(u) {
  u.uBendY = bend.uBendY; u.uBendX = bend.uBendX; u.uHill = bend.uHill; u.uHillN = bend.uHillN; u.uHillRef = bend.uHillRef; u.uSlope = bend.uSlope;
  return u;
}
// đặt các quả đồi của cuộc đua (null / rỗng = đường phẳng); slope: độ dốc đều của cả đường (màn Núi Tuyết)
export function setHills(list, slope = 0) {
  const n = Math.min(HILL_MAX, list ? list.length : 0);
  for (let i = 0; i < n; i++) bend.uHill.value[i].set(list[i].d0, list[i].up, list[i].down, list[i].h);
  bend.uHillN.value = n;
  bend.uSlope.value = slope;
  if (!n && !slope) bend.uHillRef.value = 0;
}
// Vật phát sáng trong suốt (mặt trời, quầng sáng, hạt lấp lánh, cầu vồng trên trời): vẽ màu như cũ, còn kênh alpha của ảnh thì
// GIẢM đi theo độ đậm của vật — phần hậu kỳ (post.js) coi "alpha thấp" là chỗ phát sáng để làm quầng sáng và tia nắng.
// Vật thường (không gọi hàm này) luôn để alpha = 1 nên không bao giờ bị loá. additive: cộng màu (quầng sáng) thay vì phủ màu.
// CHỈ bật kiểu ghi alpha này khi đang vẽ qua hậu kỳ (setEmit(true)). Lúc vẽ thẳng ra màn hình (mức "Nhẹ", hoặc tắt hiệu ứng) mọi thứ
// ghi alpha y như trước, vì khung vẽ của trang có kênh alpha: alpha thấp sẽ làm chỗ đó trong suốt, lộ nền trang.
export const fxU = { uGlowOn: { value: 0 } };
const emitters = new Set();
function applyEmit(m) {
  const additive = m.userData.emit === 2;
  if (fxU.uGlowOn.value > 0.5) {
    m.blending = THREE.CustomBlending;
    m.blendEquation = THREE.AddEquation;
    m.blendSrc = THREE.SrcAlphaFactor;
    m.blendDst = additive ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
    m.blendSrcAlpha = THREE.ZeroFactor;
    m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  } else m.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
}
export function emitBlend(m, additive = false) {
  m.userData.emit = additive ? 2 : 1;
  emitters.add(m);
  m.addEventListener('dispose', () => emitters.delete(m));
  applyEmit(m);
  return m;
}
// bật / tắt việc đánh dấu "phát sáng" trong kênh alpha (gọi khi bật / tắt hậu kỳ)
export function setEmit(on) {
  fxU.uGlowOn.value = on ? 1 : 0;
  for (const m of emitters) applyEmit(m);
}
export const rim = { uRimColor: { value: new THREE.Color(0xffffff) }, uRimStrength: { value: 0.3 } };
export const clock = { uTime: { value: 0 } };
export const gfx = { tier: 'high' };

const BEND_CODE = bendCode('mvPosition') + `
  gl_Position = projectionMatrix * mvPosition;`;

// đung đưa theo "gió / dòng nước": gốc đứng yên, ngọn lắc nhiều (hình khối phải có gốc ở y = 0)
const SWAY_CODE = (k) => `
  #ifdef USE_INSTANCING
    float swPh = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.6;
  #else
    float swPh = 0.0;
  #endif
  float swK = position.y * position.y * ${k.toFixed(3)};
  transformed.x += sin(uTime * 1.5 + swPh + position.y * 2.0) * swK;
  transformed.z += cos(uTime * 1.1 + swPh * 1.3) * swK * 0.5;`;

// Gắn vào vật liệu có sẵn của three.js: uốn cong thế giới + viền sáng + (tuỳ chọn) trong dần ở giữa, đung đưa
export function patch(m, { rimK = 0, fresnel = 0, sway = 0, flatWorld = false, glowK = 0 } = {}) {
  m.onBeforeCompile = (shader) => {
    // vật đặc tự phát sáng (đèn, pha lê, ngôi sao): ghi alpha = 1 − độ phát sáng để phần hậu kỳ làm quầng sáng quanh nó
    if (glowK > 0 && !m.transparent) {
      shader.uniforms.uGlowOn = fxU.uGlowOn;
      shader.fragmentShader = 'uniform float uGlowOn;\n' + shader.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n  gl_FragColor.a = 1.0 - uGlowOn * ${glowK.toFixed(3)};`);
    }
    let vs = shader.vertexShader;
    if (!flatWorld) { // vật ở rất xa trên trời (mây, hành tinh) thì không uốn theo mặt đất
      bendUniforms(shader.uniforms);
      vs = BEND_PARS + vs;
      if (vs.includes('#include <project_vertex>')) vs = vs.replace('#include <project_vertex>', '#include <project_vertex>' + BEND_CODE);
      else vs = vs.replace('gl_Position = projectionMatrix * mvPosition;', BEND_CODE);
    }
    if (sway) {
      shader.uniforms.uTime = clock.uTime;
      vs = 'uniform float uTime;\n' + vs.replace('#include <begin_vertex>', '#include <begin_vertex>' + SWAY_CODE(sway));
    }
    shader.vertexShader = vs;
    if (rimK || fresnel) {
      shader.uniforms.uRimColor = rim.uRimColor;
      shader.uniforms.uRimStrength = rim.uRimStrength;
      const code = `
        float rimF = 1.0 - saturate(dot(normalize(normal), normalize(vViewPosition)));
        rimF = rimF * rimF * (0.4 + 0.6 * rimF);
        outgoingLight += mix(uRimColor, diffuseColor.rgb, 0.35) * (rimF * uRimStrength * ${rimK.toFixed(2)} * (0.6 + 0.4 * normal.y));
        ${fresnel ? `diffuseColor.a = mix(diffuseColor.a, 1.0, min(1.0, rimF * ${fresnel.toFixed(2)}));` : ''}
        #include <opaque_fragment>`;
      shader.fragmentShader = 'uniform vec3 uRimColor;\nuniform float uRimStrength;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', code);
    }
  };
  m.customProgramCacheKey = () => 'soft6|' + rimK + '|' + fresnel + '|' + sway + '|' + flatWorld + '|' + glowK;
  return m;
}
export const bendMaterial = (m) => patch(m);

// Tạo vật liệu mềm (không lưu đệm) — dùng khi có texture riêng
export function makeSoft(color, { rough = 0.62, metal = 0, rimK = 1, vc = false, emissive = null, emissiveIntensity = 1, map = null, emissiveMap = null,
  transparent = false, opacity = 1, side = null, fresnel = 0, depthWrite = null, fog = true, flat = false, sway = 0, flatWorld = false, glowK = null } = {}) {
  // độ phát sáng cho quầng sáng hậu kỳ: tự suy ra từ độ tự sáng của vật liệu (đèn, pha lê sáng mạnh thì quầng rõ; mây chỉ hơi ửng)
  if (glowK == null) glowK = emissive != null && !transparent && !emissiveMap ? Math.max(0, Math.min(0.85, (emissiveIntensity - 0.25) * 1.1)) : 0;
  const base = { color, vertexColors: vc, transparent, opacity, fog, flatShading: flat };
  if (map) base.map = map;
  if (emissive != null) { base.emissive = emissive; base.emissiveIntensity = emissiveIntensity; }
  if (emissiveMap) base.emissiveMap = emissiveMap;
  if (side != null) base.side = side;
  if (depthWrite != null) base.depthWrite = depthWrite;
  let m;
  if (gfx.tier === 'high') m = new THREE.MeshStandardMaterial({ ...base, roughness: rough, metalness: metal });
  else if (rough < 0.35) m = new THREE.MeshPhongMaterial({ ...base, shininess: 70, specular: 0x555555 });
  else m = new THREE.MeshLambertMaterial(base);
  return patch(m, { rimK, fresnel, sway, flatWorld, glowK: +glowK.toFixed(2) });
}

const cache = new Map();
// Vật liệu mềm dùng chung (lưu đệm theo màu + tuỳ chọn + mức đồ hoạ)
export function soft(color, o) {
  const key = gfx.tier + '|' + color + '|' + (o ? JSON.stringify(o) : '');
  let m = cache.get(key);
  if (!m) { m = makeSoft(color, o || {}); cache.set(key, m); }
  return m;
}
export const gloss = (color, o) => soft(color, { rough: 0.24, ...(o || {}) }); // bóng như kẹo, nhựa
export const matte = (color, o) => soft(color, { rough: 0.92, rimK: 0.6, ...(o || {}) }); // nhám: đất, gỗ, đá
// Phát sáng (đèn, pha lê)
export const glow = (color, k = 0.6, o) => soft(color, { rough: 0.3, emissive: color, emissiveIntensity: k, ...(o || {}) });
// Trong suốt, mép sáng dần (mũ kính, bong bóng, vòm kính)
export function glass(color = 0xdff6ff, opacity = 0.25, fresnel = 0.75) {
  return soft(color, { rough: 0.08, transparent: true, opacity, fresnel, depthWrite: false, emissive: color, emissiveIntensity: 0.22, rimK: 1.8 });
}

export function basic(color, extra = {}) {
  return patch(new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra }));
}

// Đổi mức đồ hoạ: bỏ hết vật liệu đã lưu đệm (nơi gọi phải dựng lại cảnh)
export function setTier(t) {
  t = t === 'low' ? 'low' : 'high';
  if (gfx.tier === t) return false;
  gfx.tier = t;
  for (const m of cache.values()) m.dispose();
  cache.clear();
  return true;
}
export const hi = () => gfx.tier === 'high';

// ---------------- Hình khối ----------------
// Tô dốc sáng–tối theo chiều cao vào màu đỉnh: phần dưới hơi tối và lạnh hơn (giả bóng mềm tự che)
export function shade(geo, lo = 0.7, top = 1, pow = 1) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const p = geo.attributes.position;
  const c = new Float32Array(p.count * 3);
  const h = Math.max(1e-6, max.y - min.y);
  for (let i = 0; i < p.count; i++) {
    const t = Math.pow(clamp01((p.getY(i) - min.y) / h), pow);
    const v = lo + (top - lo) * t;
    c[i * 3] = v * (0.94 + 0.06 * t); c[i * 3 + 1] = v * (0.97 + 0.03 * t); c[i * 3 + 2] = v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Khối cầu mịn (không lộ mặt phẳng)
export function ball(detail = 2) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv');
  return g;
}

// Khối tròn sần nhẹ, bề mặt vẫn mịn: tán cây, mây, đá cuội, san hô
export function lumpy(seed, detail = 2, amount = 0.18, freq = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3();
  const R = rng(seed);
  const ph = Array.from({ length: 6 }, () => R() * 6.283);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = Math.sin(v.x * freq * 3.1 + ph[0]) * Math.sin(v.y * freq * 2.7 + ph[1]) * Math.sin(v.z * freq * 3.3 + ph[2])
      + 0.5 * Math.sin(v.x * freq * 5.3 + ph[3]) * Math.sin(v.y * freq * 4.7 + ph[4]) * Math.sin(v.z * freq * 5.9 + ph[5]);
    v.multiplyScalar(1 + n * amount);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Gộp nhiều khối (đã đặt vị trí) thành một, để vẽ hàng loạt bằng một lệnh
export function merged(parts) {
  const list = parts.map(([geo, pos, scale, rot]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...(pos || [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))),
      Array.isArray(scale) ? new THREE.Vector3(...scale) : new THREE.Vector3(scale || 1, scale || 1, scale || 1));
    g.applyMatrix4(m);
    return g;
  });
  const out = mergeGeometries(list, false);
  for (const g of list) g.dispose();
  return out;
}

// Ngôi sao 5 cánh bo tròn, phồng như gối (sao thu thập, sao chóng mặt, sao biển)
export function starShape(outer = 0.5, inner = 0.24) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const s = new THREE.Shape();
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[9], pts[0]);
  s.moveTo(m0[0], m0[1]);
  for (let i = 0; i < 10; i++) {
    const c = pts[i], n = mid(pts[i], pts[(i + 1) % 10]);
    s.quadraticCurveTo(c[0], c[1], n[0], n[1]);
  }
  s.closePath();
  return s;
}

const starGeos = {};
export function starGeometry() {
  const t = gfx.tier;
  if (!starGeos[t]) { // mức "Nhẹ": ít mặt hơn (mỗi khung hình có vài chục ngôi sao)
    const fine = t === 'high';
    starGeos[t] = new THREE.ExtrudeGeometry(starShape(0.5, 0.25), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: fine ? 4 : 2, curveSegments: fine ? 5 : 2 });
    starGeos[t].center();
  }
  return starGeos[t];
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
    // ánh sáng nhẹ phía trên cho bảng có khối
    const g = ctx.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,20,60,0.16)');
    ctx.fillStyle = g;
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

// Kết cấu tròn mờ cho bóng tiếp đất & hạt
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

// Bật đổ bóng / nhận bóng cho cả cụm vật thể (bỏ qua vật trong suốt và vật tự phát sáng không cần bóng)
export function shadowize(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (!o.isMesh || o.userData.noShadow) return;
    const m = o.material;
    if (!m || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial) return;
    o.castShadow = cast && !o.userData.noCast;
    o.receiveShadow = receive;
  });
  return obj;
}
