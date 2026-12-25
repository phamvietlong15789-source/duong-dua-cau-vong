// Bọc MediaPipe Pose Landmarker: tải mô hình (có thanh tiến trình), mở camera, nhận diện từng khung hình.
// Hình ảnh camera chỉ xử lý ngay trên thiết bị, không gửi đi đâu.
// Chơi 2 bé (bản 2.5): mỗi bé một bộ nhận diện riêng, mỗi bộ chỉ nhìn một vùng của khung hình (xem duo.js) — cách cũ (một bộ
// tìm 2 người trên cả khung hình) hay sót bé thứ hai khi các bé đứng xa camera. Máy nào không tạo được bộ thứ hai thì tự dùng
// cách cũ; muốn ép dùng cách cũ để so sánh: thêm ?duo=0 vào link.
// Kèm một bộ "dò thêm" (chỉ chạy thỉnh thoảng, khi có người được bám đang đứng yên): lỡ bám nhầm người lớn ngồi phía sau / đồ vật
// giống người thì nhường chỗ cho bé đang vận động. Tắt riêng phần này: thêm ?scout=0 vào link.
import { DuoZones } from './duo.js';

const MODEL_URLS = [
  'vendor/mediapipe/pose_landmarker_lite.task', // dùng file cục bộ nếu bạn tự đặt vào thư mục
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
];

const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';

async function fetchWithProgress(url, onBytes) {
  const res = await fetch(url, { cache: 'force-cache' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const total = Number(res.headers.get('content-length')) || 5_800_000;
  if (!res.body || !res.body.getReader) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onBytes(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  if (got < 100000) throw new Error('File mô hình không hợp lệ');
  return out;
}

export function cameraErrorText(e) {
  const n = (e && e.name) || '';
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'Bạn chưa cho phép dùng camera. Hãy bấm biểu tượng camera trên thanh địa chỉ và chọn "Cho phép", rồi thử lại.';
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Không tìm thấy camera trên thiết bị này. Hãy cắm webcam hoặc dùng điện thoại làm camera.';
  if (n === 'NotReadableError') return 'Camera đang được ứng dụng khác dùng (Zoom, FaceTime…). Hãy tắt ứng dụng đó rồi thử lại.';
  if (!window.isSecureContext) return 'Trình duyệt chỉ cho dùng camera khi game mở bằng đường link https:// hoặc localhost.';
  return 'Không mở được camera (' + (e && e.message ? e.message : n) + ').';
}

export class PoseDetector {
  constructor() {
    this.landmarker = null; this.video = null; this.stream = null;
    this.lastVideoTime = -1; this.lastTs = 0; this.errors = 0; this.delegate = '';
    this.fps = 0; this._fpsN = 0; this._fpsT = 0;
    this.numPoses = 1;
    // mode: 'single' = 1 bé · 'duo' = 2 bé, mỗi bé một bộ nhận diện riêng · 'legacy' = 2 bé theo cách cũ (một bộ tìm 2 người)
    this.mode = 'single';
    this.second = null; this.duo = new DuoZones(); this.cv = [null, null, null]; this.g2 = [null, null, null];
    let off = self.DDCV_DUO === false, noScout = self.DDCV_SCOUT === false;
    try {
      if (/[?&]duo=0(&|$)/.test(location.search)) off = true;
      if (/[?&]scout=0(&|$)/.test(location.search)) noScout = true;
    } catch (e) { /* không có địa chỉ trang */ }
    this.duoAllowed = !off; this.duoWhy = off ? 'tắt bằng ?duo=0' : '';
    // bộ dò thêm (tìm bé đang vận động khi lỡ bám nhầm người / vật đứng yên): tạo sau, không tạo được thì thôi
    this.third = null; this.scoutAllowed = !noScout; this.scoutWhy = noScout ? 'tắt bằng ?scout=0' : ''; this.scoutErrors = 0;
    this.duoErrors = 0; this._modeToken = 0;
    this.ms = 0; // thời gian nhận diện mỗi khung hình (trung bình trượt, mili giây)
  }

  get ready() { return !!this.landmarker; }

  async load(onProgress = () => {}) {
    if (this.landmarker) return;
    const base = new URL('vendor/mediapipe/', document.baseURI).href;
    onProgress(0.02);
    const vision = await import(/* webpackIgnore: true */ base + 'vision_bundle.esm.js');
    this.vision = vision;
    // Bộ wasm của MediaPipe: dùng bản đặt cạnh game nếu có, nếu không thì lấy từ CDN jsDelivr (đúng phiên bản)
    let wasmBase = self.DDCV_WASM_URL || base + 'wasm';
    if (!self.DDCV_WASM_URL) {
      try {
        const r = await fetch(wasmBase + '/vision_wasm_internal.js', { method: 'HEAD' });
        if (!r.ok) wasmBase = WASM_CDN;
      } catch (e) { wasmBase = WASM_CDN; }
    }
    const fileset = await vision.FilesetResolver.forVisionTasks(wasmBase);
    onProgress(0.15);
    let model = null, lastErr = null;
    for (const u of (self.DDCV_MODEL_URLS || MODEL_URLS)) {
      try {
        model = await fetchWithProgress(new URL(u, document.baseURI).href, (f) => onProgress(0.15 + 0.75 * f));
        break;
      } catch (e) { lastErr = e; }
    }
    if (!model) throw new Error('Không tải được mô hình nhận diện (' + (lastErr ? lastErr.message : '') + '). Kiểm tra kết nối Internet.');
    this.model = model;
    this.fileset = fileset;
    if (self.DDCV_DELEGATE === 'CPU') await this._create('CPU'); // (để thử trên máy không có card đồ hoạ)
    else await this._create('GPU').catch(() => this._create('CPU'));
    onProgress(1);
  }

  _make(delegate, numPoses) {
    return this.vision.PoseLandmarker.createFromOptions(this.fileset, {
      baseOptions: { modelAssetBuffer: this.model, delegate },
      runningMode: 'VIDEO',
      numPoses,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
  }

  async _create(delegate) {
    const lm = await this._make(delegate, this.mode === 'legacy' ? 2 : 1);
    if (this.landmarker) try { this.landmarker.close(); } catch (e) { /* bỏ qua */ }
    this._closeSecond();
    this.landmarker = lm;
    this.delegate = delegate;
    this.errors = 0;
    if (this.mode === 'duo') this.mode = 'legacy'; // bộ thứ hai phải tạo lại theo delegate mới
    await this._applyMode();
  }

  _closeSecond() {
    if (this.second) { try { this.second.close(); } catch (e) { /* bỏ qua */ } this.second = null; }
    this._closeScout();
  }

  _closeScout() {
    if (this.third) { try { this.third.close(); } catch (e) { /* bỏ qua */ } this.third = null; }
  }

  // Bộ dò thêm: một bộ nhận diện thứ ba, mỗi lần tìm 1 người ở phần khung hình còn lại. Tạo được thì dùng, không thì thôi.
  async _makeScout(token) {
    if (!this.scoutAllowed || this.third) return;
    try {
      const s = await this.vision.PoseLandmarker.createFromOptions(this.fileset, {
        baseOptions: { modelAssetBuffer: this.model, delegate: this.delegate === 'GPU' ? 'GPU' : 'CPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      if (token !== this._modeToken || this.mode !== 'duo' || this.third) { try { s.close(); } catch (e) { /* bỏ qua */ } return; }
      this.third = s; this.scoutErrors = 0;
    } catch (e) {
      this.scoutAllowed = false; this.scoutWhy = 'không tạo được bộ dò thêm: ' + ((e && e.message) || e);
    }
  }

  // Số người cần nhận diện (1 hoặc 2 bé)
  async setNumPoses(n) {
    n = n === 2 ? 2 : 1;
    if (n === this.numPoses) return;
    this.numPoses = n;
    await this._applyMode();
  }

  // Chuyển cách nhận diện theo số bé. 2 bé: dùng tạm cách cũ ngay (không phải chờ), tạo xong bộ thứ hai thì chuyển sang
  // "mỗi bé một bộ"; không tạo được (máy yếu, hết bộ nhớ…) thì ở lại cách cũ.
  async _applyMode() {
    if (!this.landmarker) return;
    const token = ++this._modeToken;
    const set = async (n) => { try { await this.landmarker.setOptions({ numPoses: n }); } catch (e) { /* giữ cấu hình cũ */ } };
    if (this.numPoses !== 2) {
      this.mode = 'single';
      this._closeSecond();
      await set(1);
      return;
    }
    if (this.mode !== 'duo') { this.mode = 'legacy'; await set(2); }
    if (!this.duoAllowed) return;
    if (this.mode === 'duo') { this._makeScout(token); return; }
    try {
      if (!this.second) {
        const s = await this._make(this.delegate === 'GPU' ? 'GPU' : 'CPU', 1);
        if (token !== this._modeToken || this.numPoses !== 2) { try { s.close(); } catch (e) { /* bỏ qua */ } return; }
        this.second = s;
      }
      await this.landmarker.setOptions({ numPoses: 1 });
      this.duo.reset();
      this.duoErrors = 0;
      this.mode = 'duo';
      this._makeScout(token); // không chờ: có bộ dò thêm lúc nào thì dùng lúc đó
    } catch (e) {
      this.duoAllowed = false; this.duoWhy = 'không tạo được bộ nhận diện thứ hai: ' + ((e && e.message) || e);
      this._closeSecond();
      this.mode = 'legacy';
      await set(2);
    }
  }

  // cắt vùng nhìn của bộ i từ khung hình camera ra một canvas riêng, tô xám các ô che
  _crop(i, v, p, vh) {
    let c = this.cv[i];
    if (!c) { c = this.cv[i] = document.createElement('canvas'); this.g2[i] = c.getContext('2d', { alpha: false }); }
    if (c.width !== p.sw || c.height !== vh) { c.width = p.sw; c.height = vh; }
    const g = this.g2[i];
    g.drawImage(v, p.sx, 0, p.sw, vh, 0, 0, p.sw, vh);
    if (p.masks.length) {
      g.fillStyle = '#808080';
      for (const m of p.masks) g.fillRect(m[0] * p.sw, m[1] * vh, (m[2] - m[0]) * p.sw, (m[3] - m[1]) * vh);
    }
    if (p.segs && p.segs.length) {
      // tay chân bé kia: che bằng nét dày, đầu tròn
      g.strokeStyle = '#808080'; g.lineCap = 'round';
      for (const q of p.segs) {
        g.lineWidth = Math.max(2, 2 * q[4] * p.sw);
        g.beginPath(); g.moveTo(q[0] * p.sw, q[1] * vh); g.lineTo(q[2] * p.sw, q[3] * vh); g.stroke();
      }
    }
    return c;
  }

  // 2 bé, mỗi bé một bộ nhận diện: trả về 0–2 tư thế trong toạ độ cả khung hình (y như cách cũ trả về)
  _detectDuo(v, ts) {
    const vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return [];
    const Z = this.duo, L = [this.landmarker, this.second];
    Z.begin(ts);
    for (let i = 0; i < 2; i++) {
      const p = Z.plan(i, vw, vh);
      const r = L[i].detectForVideo(this._crop(i, v, p, vh), ts);
      Z.commit(i, (r && r.landmarks && r.landmarks[0]) || null);
    }
    if (this.third && Z.scoutDue()) {
      // bộ dò thêm: nhìn phần còn lại của khung hình (đã che hai người đang được bám)
      try {
        const r = this.third.detectForVideo(this._crop(2, v, Z.scoutPlan(vw, vh), vh), ts);
        Z.scoutCommit((r && r.landmarks && r.landmarks[0]) || null);
        this.scoutErrors = 0;
      } catch (e) {
        if (++this.scoutErrors > 3) { this.scoutAllowed = false; this.scoutWhy = 'lỗi khi dò thêm: ' + ((e && e.message) || e); this._closeScout(); }
      }
    }
    return Z.finish();
  }

  async startCamera(video, facing = 'user') {
    this.stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const e = new Error('no mediaDevices'); e.name = window.isSecureContext ? 'NotFoundError' : 'SecurityError'; throw e;
    }
    const want = { audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } } };
    try { this.stream = await navigator.mediaDevices.getUserMedia(want); }
    catch (e) {
      if (e.name === 'OverconstrainedError') this.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      else throw e;
    }
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.srcObject = this.stream;
    await video.play().catch(() => {});
    if (video.readyState < 2) await new Promise((r) => { video.onloadeddata = r; setTimeout(r, 3000); });
    this.video = video;
    this.lastVideoTime = -1;
    this.facing = facing;
    this.duo.reset();
  }

  stopCamera() {
    if (this.stream) for (const t of this.stream.getTracks()) t.stop();
    this.stream = null;
    if (this.video) this.video.srcObject = null;
    this.video = null;
  }

  // Trả về: undefined = chưa có khung hình mới; [] = không thấy ai; [tư thế, ...] = mỗi người một mảng 33 điểm
  detect(now = performance.now()) {
    const v = this.video;
    if (!this.landmarker || !v || v.readyState < 2) return undefined;
    if (v.currentTime === this.lastVideoTime) return undefined;
    this.lastVideoTime = v.currentTime;
    const ts = Math.max(now, this.lastTs + 1);
    this.lastTs = ts;
    this._fpsN++;
    if (now - this._fpsT > 1000) { this.fps = this._fpsN * 1000 / (now - this._fpsT); this._fpsN = 0; this._fpsT = now; }
    const t0 = performance.now();
    try {
      let out;
      if (this.mode === 'duo' && this.second) out = this._detectDuo(v, ts);
      else { const r = this.landmarker.detectForVideo(v, ts); out = (r && r.landmarks) || []; }
      this.errors = 0; this.duoErrors = 0;
      const dt = performance.now() - t0;
      this.ms = this.ms ? this.ms * 0.9 + dt * 0.1 : dt;
      return out;
    } catch (e) {
      if (this.mode === 'duo') {
        // hai bộ nhận diện lỗi nhiều lần liền: thử lại bằng CPU; vẫn lỗi thì quay về cách cũ (một bộ tìm 2 người)
        if (++this.duoErrors > 5) {
          this.duoErrors = 0;
          if (this.delegate === 'GPU') { this.delegate = 'CPU…'; this._create('CPU').catch(() => {}); }
          else { this.duoAllowed = false; this.duoWhy = 'lỗi khi nhận diện: ' + ((e && e.message) || e); this.mode = 'legacy'; this._closeSecond(); this._applyMode(); }
        }
        return [];
      }
      this.errors++;
      if (this.errors > 5 && this.delegate === 'GPU') { this.delegate = 'CPU…'; this._create('CPU').catch(() => {}); }
      return [];
    }
  }
}

// Vẽ hình que lên canvas (dùng cho xem trước camera và màn hình TV)
export function drawSkeleton(ctx, pts, bones, idxOf, w, h, { color = '#ffffff', glow = '#ff5c8a', lw = 6, mirror = false } = {}) {
  if (!pts) return;
  const X = (p) => (mirror ? 1 - p[0] : p[0]) * w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? color : glow;
    ctx.lineWidth = pass ? lw : lw * 2.2;
    ctx.beginPath();
    for (const [a, b] of bones) {
      const pa = pts[idxOf[a]], pb = pts[idxOf[b]];
      if (!pa || !pb || pa[2] < 0.5 || pb[2] < 0.5) continue;
      ctx.moveTo(X(pa), pa[1] * h);
      ctx.lineTo(X(pb), pb[1] * h);
    }
    ctx.stroke();
  }
  const head = pts[idxOf[0]];
  if (head && head[2] >= 0.5) {
    ctx.fillStyle = color;
    ctx.strokeStyle = glow;
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.arc(X(head), head[1] * h, lw * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
