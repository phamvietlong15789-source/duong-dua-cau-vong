// Bắt nhịp bài nhạc ngay trên máy (không gửi đi đâu)
// Đầu vào: mẫu âm thanh một kênh (Float32Array) và tần số lấy mẫu.
// Đầu ra: { bpm, period, t0, conf, ... }
//  - period: số giây mỗi phách của bài; bpm = 60 / period
//  - t0: thời điểm (giây) phách mạnh đầu tiên sau khi bài bắt đầu có tiếng
//  - conf: độ chắc chắn 0..1 (thấp: nên nghe thử / gõ nhịp)
// Cách làm: dòng "khởi âm" (độ tăng phổ âm thanh theo thời gian) → tự tương quan để đoán nhịp
// (ưu tiên quanh 120 nhịp/phút) → bám phách bằng quy hoạch động → khớp một lưới phách đều
// (bài thu sẵn thường giữ nhịp đều) → chọn phách mạnh đầu ô nhịp bằng năng lượng âm trầm.
const N = 512; // cỡ khung FFT (ở ~11–12 kHz ≈ 43 ms)
const HOP = 128; // bước khung (~11 ms)
const LAG = 0.012; // độ trễ cố định của dòng khởi âm so với phách thật (đo bằng nhạc thử)
export const MINB = 55, MAXB = 144; // khoảng nhịp dùng để nhảy: nhanh hơn thì nhảy nửa nhịp, chậm hơn thì gấp đôi

const yieldNow = () => new Promise((r) => setTimeout(r, 0));

function makeFFT(n) {
  const levels = Math.round(Math.log2(n));
  const rev = new Uint32Array(n);
  for (let i = 0; i < n; i++) { let r = 0, x = i; for (let b = 0; b < levels; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
  const cs = new Float32Array(n / 2), sn = new Float32Array(n / 2);
  for (let i = 0; i < n / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / n); sn[i] = Math.sin(2 * Math.PI * i / n); }
  return (re, im) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = i, k = 0; j < i + half; j++, k += step) {
          const l = j + half;
          const tr = re[l] * cs[k] + im[l] * sn[k], ti = im[l] * cs[k] - re[l] * sn[k];
          re[l] = re[j] - tr; im[l] = im[j] - ti; re[j] += tr; im[j] += ti;
        }
      }
    }
  };
}

// Gộp nhiều kênh thành một (AudioBuffer → Float32Array)
export function mixDown(buf) {
  const n = buf.length, ch = buf.numberOfChannels;
  if (ch === 1) return buf.getChannelData(0);
  const out = new Float32Array(n);
  for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i]; }
  for (let i = 0; i < n; i++) out[i] /= ch;
  return out;
}

// Dòng khởi âm: tổng độ tăng của phổ (đã nén log) giữa hai khung liền nhau; thêm dải trầm (< 200 Hz) và độ lớn tiếng
async function onsets(x, sr, maxSec, onProgress) {
  const k = Math.max(1, Math.round(sr / 11025));
  const fs = sr / k;
  const m = Math.min(Math.floor(x.length / k), Math.floor(maxSec * fs));
  const y = new Float32Array(m);
  for (let i = 0, j = 0; i < m; i++) { let s = 0; for (let q = 0; q < k; q++) s += x[j++]; y[i] = s / k; }
  const frames = Math.max(0, Math.floor((m - N) / HOP) + 1);
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
  const fft = makeFFT(N);
  const re = new Float32Array(N), im = new Float32Array(N), prev = new Float32Array(N / 2 + 1), prevE = new Float32Array(N / 2 + 1);
  const env = new Float32Array(frames), low = new Float32Array(frames), mid = new Float32Array(frames), rms = new Float32Array(frames);
  const bLow = Math.max(2, Math.round(150 / (fs / N))); // dưới 150 Hz: trống cái, bass
  const bMid = Math.round(2000 / (fs / N));
  // phổ thô theo 24 dải (60–2000 Hz, chia theo thang log) để nhận ra chỗ đổi hợp âm
  const NBND = 24, band = new Int8Array(N / 2 + 1).fill(-1);
  for (let b = 1; b <= N / 2; b++) { const hz = b * fs / N; if (hz >= 60 && hz < 2000) band[b] = Math.min(NBND - 1, Math.floor(NBND * Math.log(hz / 60) / Math.log(2000 / 60))); }
  const spec = new Float32Array(frames * NBND);
  for (let f = 0; f < frames; f++) {
    const o = f * HOP;
    let e = 0;
    for (let i = 0; i < N; i++) { const v = y[o + i]; re[i] = v * win[i]; im[i] = 0; e += v * v; }
    rms[f] = Math.sqrt(e / N);
    fft(re, im);
    let fl = 0, lo = 0, mi = 0;
    for (let b = 1; b <= N / 2; b++) {
      const p2 = re[b] * re[b] + im[b] * im[b];
      const mag = Math.log1p(1000 * Math.sqrt(p2));
      const d = mag - prev[b];
      if (d > 0) { fl += d; if (b > bLow && b <= bMid) mi += d; }
      if (b <= bLow && p2 > prevE[b]) lo += p2 - prevE[b];
      if (band[b] >= 0) spec[f * NBND + band[b]] += mag;
      prev[b] = mag; prevE[b] = p2;
    }
    env[f] = f ? fl : 0; low[f] = f ? Math.sqrt(lo) : 0; mid[f] = f ? mi : 0;
    if (f % 1500 === 1499) { if (onProgress) onProgress(0.1 + 0.6 * f / frames); await yieldNow(); }
  }
  return { env, low, mid, rms, spec, nb: NBND, fps: fs / HOP, t0: N / 2 / fs, frames };
}

// Bỏ phần nền chậm (trừ trung bình trượt), giữ phần dương, chuẩn hoá
function normalize(e, fps) {
  const n = e.length, w = Math.max(2, Math.round(0.25 * fps));
  const out = new Float32Array(n);
  let acc = 0;
  const pre = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) { acc += e[i]; pre[i + 1] = acc; }
  let s2 = 0, cnt = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - w), b = Math.min(n, i + w + 1);
    const v = e[i] - (pre[b] - pre[a]) / (b - a);
    out[i] = v > 0 ? v : 0;
    s2 += out[i] * out[i]; cnt++;
  }
  const sd = Math.sqrt(s2 / Math.max(1, cnt)) || 1;
  for (let i = 0; i < n; i++) out[i] /= sd;
  return out;
}

// Đoán nhịp: tự tương quan của dòng khởi âm, cộng thêm các bội số, nhân với "ưu tiên" quanh 120 nhịp/phút
function tempoGuess(o, fps) {
  const n = o.length;
  const maxLag = Math.min(n - 1, Math.ceil(fps * 60 / 40) * 2 + 2);
  const ac = new Float32Array(maxLag + 1);
  for (let l = 1; l <= maxLag; l++) { let s = 0; for (let i = l; i < n; i++) s += o[i] * o[i - l]; ac[l] = s / (n - l); }
  const at = (x) => { const i = Math.floor(x); if (i < 1 || i + 1 > maxLag) return 0; const f = x - i; return ac[i] * (1 - f) + ac[i + 1] * f; };
  let best = -Infinity, bestBpm = 120;
  const raw = [];
  for (let bpm = 50; bpm <= 210; bpm += 0.25) {
    const lag = fps * 60 / bpm;
    const s = at(lag) + 0.5 * at(2 * lag) + 0.25 * at(lag / 2);
    const pr = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 118) / 0.9, 2));
    raw.push([bpm, s]);
    if (s * pr > best) { best = s * pr; bestBpm = bpm; }
  }
  return { bpm: bestBpm, raw };
}

// Bám phách bằng quy hoạch động (mỗi bước nhảy gần bằng một chu kỳ, dừng ở khởi âm mạnh)
function trackBeats(o, period) {
  const n = o.length, C = new Float32Array(n), back = new Int32Array(n).fill(-1);
  const tight = 100;
  for (let t = 0; t < n; t++) {
    let best = -Infinity, bi = -1;
    const lo = Math.max(0, Math.round(t - 2 * period)), hi = Math.min(t - 1, Math.round(t - period / 2));
    for (let u = lo; u <= hi; u++) {
      const z = Math.log((t - u) / period);
      const sc = C[u] - tight * z * z;
      if (sc > best) { best = sc; bi = u; }
    }
    if (bi >= 0 && best > 0) { C[t] = o[t] + best; back[t] = bi; } else C[t] = o[t];
  }
  // điểm cuối: khung có điểm cộng dồn cao nhất trong chu kỳ cuối
  let end = n - 1, bv = -Infinity;
  for (let t = Math.max(0, n - Math.round(period * 1.5)); t < n; t++) if (C[t] > bv) { bv = C[t]; end = t; }
  const beats = [];
  for (let t = end; t >= 0; t = back[t]) { beats.push(t); if (back[t] < 0) break; }
  return beats.reverse();
}

// Khớp lưới phách đều: t = a + i * T (bình phương nhỏ nhất, bỏ điểm lệch)
function fitGrid(times, T0) {
  const idx = [0];
  for (let i = 1; i < times.length; i++) idx.push(idx[i - 1] + Math.max(1, Math.round((times[i] - times[i - 1]) / T0)));
  let use = times.map(() => true), a = times[0], T = T0;
  for (let it = 0; it < 4; it++) {
    let sx = 0, sy = 0, sxx = 0, sxy = 0, c = 0;
    for (let i = 0; i < times.length; i++) if (use[i]) { const x = idx[i], y = times[i]; sx += x; sy += y; sxx += x * x; sxy += x * y; c++; }
    if (c < 4) break;
    const d = c * sxx - sx * sx;
    if (Math.abs(d) < 1e-9) break;
    T = (c * sxy - sx * sy) / d; a = (sy - T * sx) / c;
    use = times.map((y, i) => Math.abs(y - (a + T * idx[i])) < 0.12 * T);
  }
  let r2 = 0, c = 0;
  for (let i = 0; i < times.length; i++) if (use[i]) { const r = times[i] - (a + T * idx[i]); r2 += r * r; c++; }
  return { a, T, resid: Math.sqrt(r2 / Math.max(1, c)), used: c, total: times.length };
}

// Giá trị dòng khởi âm tại thời điểm t (nội suy)
const sampleAt = (o, fps, t0, t) => { const x = (t - t0) * fps, i = Math.floor(x); if (i < 0 || i + 1 >= o.length) return 0; const f = x - i; return o[i] * (1 - f) + o[i + 1] * f; };
// cửa sổ ±w giây quanh t: lấy giá trị lớn nhất (khởi âm có thể lệch nhẹ khỏi lưới)
function peakNear(o, fps, t0, t, w) {
  const a = Math.max(0, Math.floor((t - w - t0) * fps)), b = Math.min(o.length - 1, Math.ceil((t + w - t0) * fps));
  let m = 0;
  for (let i = a; i <= b; i++) if (o[i] > m) m = o[i];
  return m;
}

export async function analyzeBeats(x, sr, { maxSec = 150, onProgress } = {}) {
  const dur = x.length / sr;
  const dbg = {};
  const O = await onsets(x, sr, maxSec, onProgress);
  const { fps } = O;
  const ft0 = O.t0 + LAG; // thời gian ứng với khung 0
  const o = normalize(O.env, fps), lo = normalize(O.low, fps), mi = normalize(O.mid, fps);
  if (o.length < fps * 6) return { ok: false, reason: 'short', dur };
  if (onProgress) onProgress(0.75);
  await yieldNow();
  const g = tempoGuess(o, fps);
  const period = fps * 60 / g.bpm;
  const bt = trackBeats(o, period).map((f) => ft0 + f / fps);
  if (onProgress) onProgress(0.9);
  await yieldNow();
  if (bt.length < 8) return { ok: false, reason: 'nobeat', dur };
  const fit = fitGrid(bt, 60 / g.bpm);
  let T = fit.T, a = fit.a;
  // tinh chỉnh pha: dịch lưới ±nửa phách để trùng nhiều khởi âm nhất
  let bestD = 0, bestS = -1;
  const nB = Math.floor((O.frames / fps) / T);
  for (let d = -0.5 * T; d <= 0.5 * T; d += 0.004) {
    let s = 0;
    for (let i = 0; i < nB; i++) s += sampleAt(o, fps, ft0, a + d + i * T);
    if (s > bestS) { bestS = s; bestD = d; }
  }
  a += bestD;
  // điểm "nặng" của một phách: tiếng trầm (trống cái) là chính, cộng thêm khởi âm chung
  const heavy = (t) => peakNear(lo, fps, ft0, t, 0.035);
  const sumAt = (a0, step, fn) => { let s = 0; for (let i = 0; i < nB; i++) { const t = a0 + i * step; if (t > ft0) s += fn(t); } return s; };
  // nhịp nhanh (từ 144 trở lên) thì nhảy nửa nhịp; chọn nửa phách có trống cái
  while (60 / T >= MAXB) {
    let s0 = 0, s1 = 0;
    for (let i = 0; i < nB; i++) { const v = heavy(a + i * T); if (i % 2) s1 += v; else s0 += v; }
    if (s1 > s0 * 1.1) a += T;
    T *= 2;
  }
  while (60 / T < MINB) T /= 2;
  // giữa hai phách cũng có khởi âm mạnh (lưới có thể đang nằm trên phách phụ, ví dụ tiếng trống con):
  // chọn bộ phách có trống cái
  {
    const onB = sumAt(a, T, (t) => peakNear(o, fps, ft0, t, 0.03)), midB = sumAt(a + T / 2, T, (t) => peakNear(o, fps, ft0, t, 0.03));
    const hOn = sumAt(a, T, heavy), hMid = sumAt(a + T / 2, T, heavy);
    dbg.half = { onB, midB, hOn, hMid };
    if (midB > 0.3 * onB && hMid > 1.15 * hOn) a += T / 2;
  }
  // độ chắc chắn: khởi âm trên phách so với ở 1/4 và 3/4 khoảng giữa hai phách, và độ khớp lưới
  let on = 0, mid = 0, cnt = 0;
  for (let t = a; t < O.frames / fps + ft0; t += T) {
    if (t < ft0) continue;
    on += peakNear(o, fps, ft0, t, 0.03); mid += 0.5 * (peakNear(o, fps, ft0, t + T / 4, 0.02) + peakNear(o, fps, ft0, t + 3 * T / 4, 0.02)); cnt++;
  }
  const contrast = cnt ? (on - mid) / Math.max(1e-6, on + mid) : 0;
  const steady = Math.max(0, 1 - fit.resid / (0.06 * T));
  const conf = Math.max(0, Math.min(1, 0.65 * Math.max(0, contrast) / 0.35 + 0.35 * steady));
  // bài bắt đầu có tiếng từ đâu
  const r = Array.from(O.rms).sort((p, q) => p - q);
  const loud = r[Math.floor(r.length * 0.9)] || 0;
  let start = 0;
  for (let f = 0; f < O.rms.length; f++) if (O.rms[f] > loud * 0.08) { start = O.t0 + f / fps; break; }
  // phách mạnh đầu ô nhịp: trống cái (phách 1, 3) rồi chỗ đổi hợp âm (phách 1)
  // độ đổi hợp âm ở mỗi phách: phổ trung bình trong phách này khác phách trước bao nhiêu
  const nbd = O.nb, avg = [];
  for (let i = 0; i < nB; i++) {
    const fa = Math.max(0, Math.round((a + i * T - ft0) * fps) + 3), fb = Math.min(O.frames, Math.round((a + (i + 1) * T - ft0) * fps));
    const v = new Float32Array(nbd);
    if (fb > fa) { for (let f = fa; f < fb; f++) for (let q = 0; q < nbd; q++) v[q] += O.spec[f * nbd + q]; for (let q = 0; q < nbd; q++) v[q] /= fb - fa; }
    avg.push(v);
  }
  const L4 = [0, 0, 0, 0], M4 = [0, 0, 0, 0];
  for (let i = 1; i < nB; i++) {
    const t = a + i * T;
    if (t < start) continue;
    const m = ((i % 4) + 4) % 4;
    let nov = 0;
    for (let q = 0; q < nbd; q++) nov += Math.abs(avg[i][q] - avg[i - 1][q]);
    L4[m] += peakNear(lo, fps, ft0, t, 0.035); M4[m] += nov;
  }
  const p02 = L4[0] + L4[2], p13 = L4[1] + L4[3];
  const cand = p02 > p13 * 1.08 ? [0, 2] : p13 > p02 * 1.08 ? [1, 3] : [0, 1, 2, 3];
  let down = cand[0];
  for (const m of cand) if (M4[m] > M4[down]) down = m;
  const acc = cand.map((m) => +M4[m].toFixed(1));
  // phách đầu: phách mạnh đầu tiên không sớm hơn lúc bài có tiếng
  let i0 = Math.ceil((start - 0.08 - a) / T);
  while (((i0 - down) % 4 + 4) % 4) i0++;
  let t0 = a + i0 * T;
  while (t0 < 0) t0 += 4 * T;
  if (onProgress) onProgress(1);
  dbg.acc = acc;
  return { ok: true, bpm: 60 / T, period: T, t0, conf, dur, start, rawBpm: g.bpm, resid: fit.resid, contrast, downbeat: down, dbg };
}

// Gõ theo nhịp: từ các lần gõ (giây, theo thời gian bài) tính chu kỳ và pha
export function tapGrid(taps) {
  if (taps.length < 4) return null;
  const d = [];
  for (let i = 1; i < taps.length; i++) d.push(taps[i] - taps[i - 1]);
  const med = d.slice().sort((p, q) => p - q)[Math.floor(d.length / 2)];
  if (!(med > 0.25 && med < 1.6)) return null;
  const fit = fitGrid(taps, med);
  let T = fit.T;
  if (!(T > 0.25 && T < 1.6)) return null;
  while (60 / T >= MAXB) T *= 2;
  while (60 / T < MINB) T /= 2;
  return { period: T, a: fit.a, bpm: 60 / T, resid: fit.resid };
}
