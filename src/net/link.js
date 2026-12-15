// Ghép nối TV <-> điện thoại bằng WebRTC (PeerJS). Máy chủ ghép nối chỉ dùng lúc bắt tay;
// sau đó lệnh điều khiển đi thẳng giữa hai thiết bị (cùng Wi-Fi thì không ra Internet).
import Peer from 'peerjs';
import { makeCode } from '../shared/util.js';
import { encodeArm, decodeArm } from '../motion/arms.js';
import { encodeSwing, decodeSwing } from '../motion/swing.js';

export const PREFIX = 'ddcv-'; // "đường đua cầu vồng"
const peerOpts = () => Object.assign({ debug: 1 }, self.DDCV_PEER || {});

// ---- Mã hoá trạng thái điều khiển gọn nhẹ ----
export function encodeState(s, pts) {
  const m = {
    t: 'c', p: s.present ? 1 : 0, r: Math.round(s.run * 100), l: s.lane, x: Math.round(s.laneX * 100),
    c: s.crouch ? 1 : 0, a: s.air ? 1 : 0, j: s.jumpSeq, b: s.boostSeq, u: s.handsUp ? 1 : 0, s: s.steps,
    cp: Math.round(s.calibProgress * 100), cd: s.calibrated ? 1 : 0, cl: s.calibrating ? 1 : 0, h: s.hint, f: s.fullBody ? 1 : 0,
  };
  if (s.cursor) m.k = [Math.round(s.cursor.x * 1000), Math.round(s.cursor.y * 1000)];
  if (s.arm) m.g = encodeArm(s.arm); // động tác tay (câu cá)
  if (s.swing) m.w = encodeSwing(s.swing); // cú vung golf
  if (pts) {
    const q = [];
    for (const [x, y, v] of pts) q.push(Math.round(x * 1000), Math.round(y * 1000), v > 0.5 ? 1 : 0);
    m.q = q;
  }
  return m;
}

export function decodeState(m) {
  return {
    present: !!m.p, run: (m.r || 0) / 100, lane: m.l || 0, laneX: (m.x || 0) / 100, crouch: !!m.c, air: !!m.a,
    jumpSeq: m.j || 0, boostSeq: m.b || 0, handsUp: !!m.u, steps: m.s || 0, calibProgress: (m.cp || 0) / 100,
    calibrated: !!m.cd, calibrating: !!m.cl, hint: m.h || 'ok', fullBody: !!m.f,
    cursor: m.k ? { x: m.k[0] / 1000, y: m.k[1] / 1000 } : null,
    arm: decodeArm(m.g),
    swing: decodeSwing(m.w),
  };
}

export function decodePoints(q) {
  if (!q) return null;
  const out = [];
  for (let i = 0; i + 2 < q.length; i += 3) out.push([q[i] / 1000, q[i + 1] / 1000, q[i + 2]]);
  return out;
}

// ---- Phía TV / Mac (chờ điện thoại kết nối) ----
export class HostLink {
  constructor({ onMessage, onStatus }) {
    this.onMessage = onMessage; this.onStatus = onStatus;
    this.peer = null; this.conn = null; this.code = ''; this.closed = true; this.lastMsg = 0; this.state = 'idle';
  }

  _status(s, info) { this.state = s; this.onStatus && this.onStatus(s, info); }

  start() {
    this.destroy();
    this.closed = false;
    this.code = makeCode();
    this._status('starting');
    let peer;
    try { peer = new Peer(PREFIX + this.code, peerOpts()); }
    catch (e) { this._status('neterror', e); return; }
    this.peer = peer;
    peer.on('open', () => { if (peer === this.peer) this._status(this.conn ? 'connected' : 'waiting'); });
    peer.on('connection', (conn) => this._accept(conn));
    peer.on('disconnected', () => {
      if (this.closed || peer !== this.peer) return;
      setTimeout(() => { if (!this.closed && peer === this.peer && !peer.destroyed) try { peer.reconnect(); } catch (e) { /* thử lại sau */ } }, 1500);
    });
    peer.on('error', (err) => {
      if (peer !== this.peer) return;
      if (err.type === 'unavailable-id') { this.start(); return; }
      if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'ssl-unavailable'].includes(err.type)) {
        if (!this.connected) this._status('neterror', err);
      }
    });
  }

  _accept(conn) {
    if (!this.connected) this._status('pairing');
    conn.on('open', () => {
      if (this.conn && this.conn !== conn) { try { this.conn.close(); } catch (e) { /* bỏ qua */ } }
      this.conn = conn;
      this.lastMsg = performance.now();
      this._status('connected');
    });
    conn.on('data', (msg) => {
      if (conn !== this.conn || !msg || typeof msg !== 'object') return;
      this.lastMsg = performance.now();
      this.onMessage(msg);
    });
    conn.on('close', () => { if (conn === this.conn) { this.conn = null; if (!this.closed) this._status('waiting'); } });
    conn.on('error', () => {});
  }

  get connected() { return !!(this.conn && this.conn.open); }

  send(msg) {
    if (!this.connected) return;
    try { this.conn.send(msg); } catch (e) { /* bỏ qua */ }
  }

  destroy() {
    this.closed = true;
    const p = this.peer;
    this.peer = null; this.conn = null;
    if (p) try { p.destroy(); } catch (e) { /* bỏ qua */ }
  }
}

// ---- Phía điện thoại ----
export class ControllerLink {
  constructor({ code, onMessage, onStatus }) {
    this.code = code; this.onMessage = onMessage; this.onStatus = onStatus;
    this.peer = null; this.conn = null; this.closed = true; this.rt = null; this.state = 'idle';
    this.sid = Math.random().toString(36).slice(2, 8);
  }

  _status(s, info) { this.state = s; this.onStatus && this.onStatus(s, info); }

  connect() {
    this.closed = false;
    this._status('connecting');
    let peer;
    try { peer = new Peer(peerOpts()); }
    catch (e) { this._status('neterror', e); this._retry(4000); return; }
    this.peer = peer;
    peer.on('open', () => { if (peer === this.peer) this._dial(); });
    peer.on('error', (err) => {
      if (peer !== this.peer) return;
      if (err.type === 'peer-unavailable') { this._status('notfound'); this._retry(3000); }
      else if (!this.connected) { this._status('neterror', err); this._retry(4000, true); }
    });
    peer.on('disconnected', () => {
      if (this.closed || peer !== this.peer) return;
      setTimeout(() => { if (!this.closed && peer === this.peer && !peer.destroyed) try { peer.reconnect(); } catch (e) { /* bỏ qua */ } }, 1500);
    });
  }

  _dial() {
    if (this.closed || !this.peer) return;
    const conn = this.peer.connect(PREFIX + this.code, { reliable: true });
    this.conn = conn;
    const timer = setTimeout(() => { if (conn === this.conn && !conn.open) { try { conn.close(); } catch (e) { /* bỏ qua */ } this._status('slow'); this._retry(500); } }, 10000);
    conn.on('open', () => {
      clearTimeout(timer);
      if (conn !== this.conn) return;
      this._status('connected');
      this.send({ t: 'hello', sid: this.sid });
    });
    conn.on('data', (m) => { if (conn === this.conn && m && typeof m === 'object') this.onMessage(m); });
    conn.on('close', () => { clearTimeout(timer); if (conn === this.conn) { this.conn = null; if (!this.closed) { this._status('lost'); this._retry(1500); } } });
    conn.on('error', () => {});
  }

  _retry(ms, rebuild = false) {
    clearTimeout(this.rt);
    if (this.closed) return;
    this.rt = setTimeout(() => {
      if (this.closed || this.connected) return;
      if (!rebuild && this.peer && !this.peer.destroyed && this.peer.open) this._dial();
      else { const p = this.peer; this.peer = null; if (p) try { p.destroy(); } catch (e) { /* bỏ qua */ } this.connect(); }
    }, ms);
  }

  get connected() { return !!(this.conn && this.conn.open); }
  // số byte đang chờ gửi trên kênh dữ liệu (gửi file lớn từng mảnh, chờ bớt rồi gửi tiếp)
  get buffered() { try { return this.conn && this.conn.dataChannel ? this.conn.dataChannel.bufferedAmount : 0; } catch (e) { return 0; } }

  send(msg) {
    if (!this.connected) return false;
    try { this.conn.send(msg); return true; } catch (e) { return false; }
  }

  destroy() {
    this.closed = true;
    clearTimeout(this.rt);
    const p = this.peer;
    this.peer = null; this.conn = null;
    if (p) try { p.destroy(); } catch (e) { /* bỏ qua */ }
  }
}
