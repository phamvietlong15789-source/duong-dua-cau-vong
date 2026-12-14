// Tiện ích dùng chung cho game (TV/Mac) và trang điều khiển (điện thoại)

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
// Làm mượt theo hàm mũ, không phụ thuộc FPS
export const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));

// Sinh số ngẫu nhiên có hạt giống (để đường đua lặp lại được)
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const storage = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  },
};

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Bộ lọc One Euro: khử rung điểm khớp mà vẫn nhanh khi cử động mạnh
class LowPass {
  constructor() { this.y = null; }
  f(x, a) { this.y = this.y == null ? x : a * x + (1 - a) * this.y; return this.y; }
}
const alphaOf = (cutoff, dt) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));

export class OneEuro {
  constructor(minCutoff = 1.0, beta = 8, dCutoff = 1.0) {
    this.minCutoff = minCutoff; this.beta = beta; this.dCutoff = dCutoff;
    this.reset();
  }
  reset() { this.x = new LowPass(); this.dx = new LowPass(); this.tPrev = null; this.prev = null; }
  filter(x, t) {
    if (this.tPrev == null) { this.tPrev = t; this.prev = x; this.x.y = x; this.dx.y = 0; return x; }
    const dt = Math.max(1e-3, t - this.tPrev);
    this.tPrev = t;
    const edx = this.dx.f((x - this.prev) / dt, alphaOf(this.dCutoff, dt));
    const y = this.x.f(x, alphaOf(this.minCutoff + this.beta * Math.abs(edx), dt));
    this.prev = y;
    return y;
  }
}

// Mã phòng 6 ký tự, bỏ các ký tự dễ nhầm (0/O, 1/I)
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function makeCode() {
  let s = '';
  const buf = new Uint32Array(6);
  (self.crypto || window.crypto).getRandomValues(buf);
  for (let i = 0; i < 6; i++) s += CODE_ABC[buf[i] % CODE_ABC.length];
  return s;
}
export const normCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const prettyCode = (c) => c.slice(0, 3) + ' ' + c.slice(3);

// Xử lý ảnh nhân vật: thu nhỏ, xoá nền đơn sắc (nếu ảnh không có nền trong suốt), cắt sát viền
export async function prepareCharacterImage(src, { removeBg = true, maxSize = 384 } = {}) {
  const img = await loadImage(src);
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(8, Math.round(img.naturalWidth * scale));
  const h = Math.max(8, Math.round(img.naturalHeight * scale));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  let transparent = 0;
  for (let i = 3; i < px.length; i += 16) if (px[i] < 200) transparent++;
  const hasAlpha = transparent > px.length / 16 * 0.02;
  if (removeBg && !hasAlpha) floodRemove(px, w, h);
  ctx.putImageData(data, 0, 0);
  // cắt sát phần còn lại
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (px[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const out = document.createElement('canvas');
  out.width = cw; out.height = ch;
  out.getContext('2d').drawImage(cv, x0, y0, cw, ch, 0, 0, cw, ch);
  return { dataUrl: out.toDataURL('image/png'), width: cw, height: ch };
}

function floodRemove(px, w, h) {
  // lấy màu nền trung bình ở 4 góc
  const corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
  let r = 0, g = 0, b = 0;
  for (const [x, y] of corners) { const i = (y * w + x) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; }
  r /= 4; g /= 4; b /= 4;
  const tol = 42 * 42 * 3;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, 0, x, h - 1); }
  for (let y = 0; y < h; y++) { stack.push(0, y, w - 1, y); }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    const k = y * w + x;
    if (seen[k]) continue;
    seen[k] = 1;
    const i = k * 4;
    const dr = px[i] - r, dg = px[i + 1] - g, db = px[i + 2] - b;
    if (dr * dr + dg * dg + db * db > tol) continue;
    px[i + 3] = 0;
    if (x > 0) stack.push(x - 1, y);
    if (x < w - 1) stack.push(x + 1, y);
    if (y > 0) stack.push(x, y - 1);
    if (y < h - 1) stack.push(x, y + 1);
  }
  // làm mềm viền: điểm sát vùng đã xoá thì giảm độ đậm một nửa
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x;
    if (seen[k] && px[k * 4 + 3] === 0) continue;
    if (px[(k - 1) * 4 + 3] === 0 || px[(k + 1) * 4 + 3] === 0 || px[(k - w) * 4 + 3] === 0 || px[(k + w) * 4 + 3] === 0) {
      px[k * 4 + 3] = Math.min(px[k * 4 + 3], 150);
    }
  }
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không đọc được ảnh'));
    img.src = src;
  });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
}
