// Kho bài nhạc của bé cho màn Sân Khấu Nhảy
// Bài nhạc chỉ lưu ngay trong trình duyệt của máy này (IndexedDB), không gửi lên mạng.
// Lưu file gốc (MP3/M4A/WAV…) + thông tin nhịp; khi chơi mới giải mã ra âm thanh.
import { analyzeBeats } from './beat.js';

export const MAX_SONGS = 20;
export const MAX_BYTES = 30 * 1024 * 1024; // 30 MB mỗi bài
const PLAY_SR = 32000; // giải mã ở 32 kHz một kênh: đủ nghe trên loa TV mà nhẹ bộ nhớ
const MAX_PLAY = 300; // chỉ giữ tối đa 5 phút đầu của bài
const DB_NAME = 'ddcv-songs';

let dbp = null;
const mem = { meta: new Map(), data: new Map() }; // dự phòng khi trình duyệt không cho lưu
function db() {
  if (!dbp) {
    dbp = new Promise((res) => {
      try {
        const r = indexedDB.open(DB_NAME, 1);
        r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' }); if (!d.objectStoreNames.contains('data')) d.createObjectStore('data'); };
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
        r.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
  }
  return dbp;
}
const wait = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const done = (t) => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('abort')); });

export async function listSongs() {
  const d = await db();
  const all = d ? await wait(d.transaction('meta', 'readonly').objectStore('meta').getAll()) : [...mem.meta.values()];
  return all.sort((a, b) => a.added - b.added);
}
export async function getSong(id) {
  const d = await db();
  return d ? await wait(d.transaction('meta', 'readonly').objectStore('meta').get(id)) : mem.meta.get(id);
}
export async function getSongBytes(id) {
  const d = await db();
  return d ? await wait(d.transaction('data', 'readonly').objectStore('data').get(id)) : mem.data.get(id);
}
export async function saveSong(meta, bytes) {
  const d = await db();
  if (!d) { mem.meta.set(meta.id, meta); if (bytes) mem.data.set(meta.id, bytes); return; }
  const t = d.transaction(['meta', 'data'], 'readwrite');
  t.objectStore('meta').put(meta);
  if (bytes) t.objectStore('data').put(bytes, meta.id);
  await done(t);
}
export async function removeSong(id) {
  const d = await db();
  if (!d) { mem.meta.delete(id); mem.data.delete(id); return; }
  const t = d.transaction(['meta', 'data'], 'readwrite');
  t.objectStore('meta').delete(id);
  t.objectStore('data').delete(id);
  await done(t);
}

// Tên bài lấy từ tên file: bỏ đuôi, gạch dưới → dấu cách, tối đa 40 ký tự
export function songName(file) {
  return String(file || 'Bài nhạc').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Bài nhạc';
}

// Giải mã file nhạc → một kênh 32 kHz (Float32Array), tối đa 5 phút
export async function decodeSong(bytes) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new OAC(1, 1, PLAY_SR);
  const buf = await new Promise((res, rej) => {
    const p = ctx.decodeAudioData(bytes.slice(0), res, rej);
    if (p && p.then) p.then(res, rej);
  });
  const n = Math.min(buf.length, Math.floor(MAX_PLAY * buf.sampleRate));
  const ch = buf.numberOfChannels, mono = new Float32Array(n);
  for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i]; }
  if (ch > 1) for (let i = 0; i < n; i++) mono[i] /= ch;
  return { data: mono, sr: buf.sampleRate, dur: n / buf.sampleRate, full: buf.length / buf.sampleRate };
}

// Độ lớn tiếng (để chỉnh âm lượng các bài cho đều nhau): mức to thứ 90% của từng đoạn 50 ms
export function loudness(x, sr) {
  const w = Math.max(1, Math.floor(sr * 0.05)), out = [];
  for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let j = i; j < i + w; j++) s += x[j] * x[j]; out.push(Math.sqrt(s / w)); }
  out.sort((a, b) => a - b);
  return out[Math.floor(out.length * 0.9)] || 0;
}

// Đọc file + giải mã + bắt nhịp → bài chờ xác nhận (chưa lưu)
export async function prepareSong(bytes, name, onProgress) {
  const dec = await decodeSong(bytes);
  if (dec.dur < 8) throw Object.assign(new Error('short'), { code: 'short' });
  if (onProgress) onProgress(0.08);
  const r = await analyzeBeats(dec.data, dec.sr, { onProgress: (p) => onProgress && onProgress(0.08 + 0.9 * p) });
  const loud = loudness(dec.data, dec.sr);
  const meta = {
    id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, size: bytes.byteLength, added: Date.now(), dur: dec.dur, full: dec.full,
    vol: Math.max(0.25, Math.min(1.5, 0.14 / Math.max(1e-4, loud))),
    ok: !!r.ok, conf: r.ok ? r.conf : 0, adj: false,
    period: r.ok ? r.period : 60 / 112, t0: r.ok ? r.t0 : Math.max(0, r.start || 0), bpm: r.ok ? r.bpm : 112,
  };
  return { meta, dec, bytes };
}

// Số phách dùng được của bài (từ phách đầu tới gần hết bài)
export const songBeats = (meta, dur) => Math.max(0, Math.floor(((dur || meta.dur) - meta.t0 - 0.25) / meta.period));
