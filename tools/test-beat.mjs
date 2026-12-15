// Thử bộ bắt nhịp (src/game/beat.js) bằng nhạc tổng hợp có nhịp biết trước:
// trống, bass, hợp âm, giai điệu, đoạn ngắt trống, nhịp lửng, swing, 6/8, không trống, ồn, lệch tay, mở đầu dài.
// Chạy: node tools/test-beat.mjs
import { analyzeBeats, MINB, MAXB } from '../src/game/beat.js';

// Tạo bài nhạc thử có nhịp biết trước (trống, bass, hợp âm, giai điệu), có đoạn ngắt trống, có tiếng ồn
function synthSong({ bpm, sr = 44100, dur = 70, lead = 1.2, seed = 1, drums = true, swing = 0, six8 = false, pickup = 0, breakBars = [8, 10], noise = 0.004, vol = 0.6, jitter = 0, drift = 0, introBars = 0 }) {
  let s = seed >>> 0;
  const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const n = Math.floor(sr * dur), x = new Float32Array(n);
  const T = 60 / bpm;
  const add = (t, fn, len) => { const a = Math.floor(t * sr), b = Math.min(n, a + Math.floor(len * sr)); for (let i = Math.max(0, a); i < b; i++) x[i] += fn((i - a) / sr); };
  const kick = (t) => add(t, (u) => Math.sin(2 * Math.PI * (55 * u + 60 * (1 - Math.exp(-u * 30)) / 30)) * Math.exp(-u * 18) * 0.9, 0.25);
  const snare = (t) => add(t, (u) => ((R() * 2 - 1) * 0.5 + Math.sin(2 * Math.PI * 190 * u) * 0.3) * Math.exp(-u * 22), 0.18);
  let hp = 0;
  const hat = (t, v) => add(t, (u) => { const w = R() * 2 - 1; const o = w - hp; hp = w; return o * v * Math.exp(-u * 60); }, 0.06);
  const tone = (t, f, len, v, type = 'tri') => add(t, (u) => { const ph = (f * u) % 1; const w = type === 'tri' ? (4 * Math.abs(ph - 0.5) - 1) : type === 'saw' ? (2 * ph - 1) : Math.sin(2 * Math.PI * f * u); return w * v * Math.min(1, u * 200) * Math.exp(-u * (type === 'pluck' ? 6 : 2.2)); }, len);
  const prog = [[220, 277, 330], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
  const beatsPerBar = six8 ? 2 : 4; // 6/8: 2 phách (chấm) mỗi ô nhịp, mỗi phách 3 móc đơn
  const sub = six8 ? 3 : 2;
  const first = lead + pickup * T;
  const beats = [];
  let tt = first;
  for (let b = 0; tt < dur - 0.5; b++) {
    const t = tt + (jitter ? (R() * 2 - 1) * jitter : 0);
    beats.push(tt);
    tt += T * (1 - drift * (b / (dur / T))); // nhịp nhanh dần (ban nhạc chơi sống)
    const bar = Math.floor(b / beatsPerBar), bib = b % beatsPerBar;
    const inBreak = (bar >= breakBars[0] && bar < breakBars[1]) || bar < introBars;
    const ch = prog[bar % 4];
    if (drums && !inBreak) {
      if (bib === 0 || (!six8 && bib === 2)) kick(t);
      if (!six8 && (bib === 1 || bib === 3)) snare(t);
      if (six8 && bib === 1) snare(t);
      for (let k = 0; k < sub; k++) hat(t + (k ? (k + (k % 2 ? swing : 0)) * T / sub : 0), k ? 0.12 : 0.18);
    }
    tone(t, ch[0] / 2, T * 0.9, inBreak ? 0.12 : 0.22, 'saw');
    if (bib === 0) for (const f of ch) tone(t, f, T * beatsPerBar * 0.95, 0.06, 'sine');
    for (let k = 0; k < sub; k++) if (R() < 0.55) tone(t + k * T / sub, ch[Math.floor(R() * 3)] * 2, T / sub * 0.9, 0.08, drums ? 'tri' : 'pluck');
  }
  // đoạn mở đầu chỉ có tiếng đệm nhẹ (pickup)
  for (let k = 0; k < pickup; k++) tone(lead + k * T, 440, T * 0.8, 0.05, 'sine');
  for (let i = 0; i < n; i++) x[i] = x[i] * vol + (R() * 2 - 1) * noise;
  return { x, sr, beats, first, T, beatsPerBar };
}

const fold = (b) => { while (b >= MAXB) b /= 2; while (b < MINB) b *= 2; return b; };
const cases = [];
[88, 95, 100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 146, 152, 160, 168, 176].forEach((bpm, i) => cases.push([`trống ${bpm}`, { bpm, seed: i + 3, lead: 0.4 + (i % 5) * 0.55, dur: 60 + (i % 3) * 15 }]));
[96, 112, 126].forEach((bpm, i) => cases.push([`không trống ${bpm}`, { bpm, seed: 50 + i, drums: false, lead: 1 + i * 0.3 }]));
[100, 120].forEach((bpm, i) => cases.push([`nhịp lửng ${bpm}`, { bpm, seed: 70 + i, pickup: 2, lead: 0.8 }]));
[118, 132].forEach((bpm, i) => cases.push([`swing ${bpm}`, { bpm, seed: 80 + i, swing: 0.2 }]));
[66, 76].forEach((bpm, i) => cases.push([`6/8 ${bpm}`, { bpm, seed: 90 + i, six8: true }]));
cases.push(['nhỏ tiếng + ồn 120', { bpm: 120, seed: 99, vol: 0.08, noise: 0.01 }]);
cases.push(['lệch tay 20 ms 128', { bpm: 128, seed: 202, jitter: 0.02 }]);
cases.push(['mở đầu 12 ô không trống 108', { bpm: 108, seed: 203, introBars: 12, dur: 80 }]);
cases.push(['rất ồn 100', { bpm: 100, seed: 207, noise: 0.05 }]);
let bad = 0;
for (const [name, opt] of cases) {
  const S = synthSong(opt);
  const r = await analyzeBeats(S.x, S.sr);
  const want = fold(opt.bpm), Tw = 60 / want;
  const bpmOk = r.ok && Math.abs(r.bpm - want) / want < 0.004;
  let ph = NaN, down = false;
  if (r.ok) {
    const k = (r.t0 - S.first) / Tw;
    ph = (k - Math.round(k)) * Tw;
    const per = Math.round(S.beatsPerBar * (60 / opt.bpm) / Tw) || 1;
    down = ((Math.round(k) % per) + per) % per === 0;
  }
  const ok = bpmOk && Math.abs(ph) < 0.035;
  if (!ok) bad++;
  console.log(`${ok ? 'ĐẠT ' : 'SAI '} ${name.padEnd(28)} → ${r.ok ? r.bpm.toFixed(2) : r.reason} nhịp/phút (cần ${want.toFixed(1)}), lệch pha ${(ph * 1000).toFixed(0)} ms, đầu ô nhịp ${down ? 'đúng' : 'sai'}, tin cậy ${r.ok ? r.conf.toFixed(2) : '-'}`);
}
console.log(bad ? `\nCÓ ${bad} CA SAI` : '\nTẤT CẢ ĐẠT ✓');
if (bad) process.exitCode = 1;
