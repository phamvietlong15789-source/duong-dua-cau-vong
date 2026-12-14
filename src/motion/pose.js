// Bọc MediaPipe Pose Landmarker: tải mô hình (có thanh tiến trình), mở camera, nhận diện từng khung hình.
// Hình ảnh camera chỉ xử lý ngay trên thiết bị, không gửi đi đâu.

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
    await this._create('GPU').catch(() => this._create('CPU'));
    onProgress(1);
  }

  async _create(delegate) {
    const lm = await this.vision.PoseLandmarker.createFromOptions(this.fileset, {
      baseOptions: { modelAssetBuffer: this.model, delegate },
      runningMode: 'VIDEO',
      numPoses: this.numPoses,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    if (this.landmarker) try { this.landmarker.close(); } catch (e) { /* bỏ qua */ }
    this.landmarker = lm;
    this.delegate = delegate;
    this.errors = 0;
  }

  // Số người cần nhận diện (1 hoặc 2 bé)
  async setNumPoses(n) {
    n = n === 2 ? 2 : 1;
    if (n === this.numPoses) return;
    this.numPoses = n;
    if (this.landmarker) { try { await this.landmarker.setOptions({ numPoses: n }); } catch (e) { /* giữ cấu hình cũ */ } }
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
    try {
      const r = this.landmarker.detectForVideo(v, ts);
      this.errors = 0;
      return (r && r.landmarks) || [];
    } catch (e) {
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
