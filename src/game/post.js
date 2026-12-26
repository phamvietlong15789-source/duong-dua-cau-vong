// Hậu kỳ cho mức đồ hoạ "Đẹp" (bản 2.6): quầng sáng mềm quanh vật phát sáng (mặt trời, sao, vật phẩm, cầu vồng, đèn),
// tia nắng, cảnh xa hơi mờ để có chiều sâu, chỉnh màu riêng cho từng màn và tối nhẹ bốn góc.
// Cách làm: vẽ cảnh vào một tấm ảnh trung gian (đúng màu như khi vẽ thẳng ra màn hình), rồi vài lượt vẽ nhỏ:
//   1. lọc ra phần phát sáng → thu nhỏ dần 4 lần (mỗi lần mờ thêm) → cộng lại thành quầng sáng;
//   2. kéo vệt phần phát sáng về phía mặt trời → tia nắng (bị cây, núi che thì khuất, như thật);
//   3. bản mờ của riêng phần cảnh ở xa → trộn vào theo khoảng cách;
//   4. ghép tất cả + chỉnh màu → màn hình.
// "Phần phát sáng" lấy từ kênh alpha của ảnh: vật thường ghi alpha = 1 (không phát sáng), vật phát sáng ghi alpha < 1
// (xem patch() trong materials.js, Glows / Particles trong fx.js, bầu trời trong world.js). Nhờ vậy nền tuyết trắng hay mây trắng
// không bị loá, chỉ đúng thứ cần sáng mới có quầng.
import * as THREE from 'three';

// Cho từng màn. bloom: quầng sáng mạnh cỡ nào · thr / thrK: chỗ nào sáng hơn thr cũng toả sáng thêm một chút (ánh phản chiếu) ·
// rays: tia nắng (0 = không) · rayCol: màu tia · blur: cảnh xa mờ cỡ nào, far: từ bao nhiêu mét tới bao nhiêu mét ·
// sat: độ tươi màu · con: tương phản (0 = như cũ, 1 = đường cong chữ S hết cỡ) · sh / hi: nhuộm màu vùng tối / vùng sáng · vig: tối bốn góc
const BASE = { bloom: 0.5, thr: 0.9, thrK: 0.5, rays: 0, rayCol: [1.0, 0.95, 0.8], blur: 0.42, far: [95, 230], sat: 1.12, con: 0.16, sh: [1, 1, 1], hi: [1, 1, 1], vig: 0.12 };
export const LOOKS = {
  rainbow: { rays: 0.5, sh: [0.95, 0.97, 1.08], hi: [1.012, 1.006, 0.992] },
  ocean: { bloom: 0.8, thr: 0.86, sh: [0.92, 1.0, 1.1], hi: [0.99, 1.015, 1.02], vig: 0.24, con: 0.24, far: [60, 170], blur: 0.55 },
  space: { bloom: 1.2, thr: 0.78, thrK: 0.9, sh: [0.95, 0.93, 1.12], hi: [1.01, 1.0, 1.03], vig: 0.3, con: 0.3, sat: 1.14, blur: 0.3 },
  dance: { bloom: 1.25, thr: 0.75, thrK: 1.0, sh: [1.02, 0.93, 1.12], hi: [1.02, 1.0, 1.03], vig: 0.32, con: 0.3, sat: 1.15, blur: 0.2, far: [40, 120] },
  zombie: { bloom: 1.1, thr: 0.82, thrK: 0.8, rays: 0.3, rayCol: [1.0, 0.85, 0.7], sh: [0.96, 0.92, 1.12], hi: [1.04, 1.0, 0.96], vig: 0.28, con: 0.26 },
  fish: { rays: 0.45, sh: [0.95, 0.99, 1.07], hi: [1.012, 1.008, 0.992] },
  golf: { rays: 0.45, sat: 1.06, sh: [0.95, 0.99, 1.06], hi: [1.012, 1.008, 0.992] }, // (sân toàn màu xanh lá: tươi thêm ít thôi kẻo chói)
  dino: { rays: 0.5, sh: [0.95, 1.0, 1.06], hi: [1.02, 1.01, 0.985], con: 0.2 },
  dinoLake: { rays: 0.48, sh: [0.94, 1.0, 1.08], hi: [1.01, 1.01, 0.995], con: 0.2 },
  dinoVolcano: { bloom: 0.8, thr: 0.84, rays: 0.34, rayCol: [1.0, 0.82, 0.62], sh: [1.0, 0.93, 1.08], hi: [1.04, 1.0, 0.95], con: 0.26, vig: 0.24 },
  snow: { bloom: 0.5, thr: 1.0, thrK: 0, rays: 0.36, rayCol: [1.0, 0.98, 0.93], sh: [0.9, 0.97, 1.12], hi: [1.004, 1.003, 0.998], con: 0.2, sat: 1.16 },
  // Phố Ván Trượt: nắng chiều ấm trên phố, bóng râm ngả xanh nhẹ
  skate: { bloom: 0.5, thr: 0.94, rays: 0.3, rayCol: [1.0, 0.95, 0.84], sh: [0.94, 0.97, 1.1], hi: [1.015, 1.005, 0.985], con: 0.19, sat: 1.12 },
};
const lookOf = (id) => ({ ...BASE, ...(LOOKS[id] || {}) });

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// lọc phần phát sáng (alpha < 1) + chỗ sáng gắt, thu nhỏ một nửa
const FS_BRIGHT = `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; uniform float uThrK;
varying vec2 vUv;
vec3 pick(vec2 uv) { vec4 s = texture2D(tSrc, uv); float l = dot(s.rgb, vec3(0.299, 0.587, 0.114)); return s.rgb * ((1.0 - s.a) + max(l - uThr, 0.0) * uThrK); }
void main(){ vec2 o = uTexel * 0.5;
  gl_FragColor = vec4((pick(vUv + vec2(-o.x, -o.y)) + pick(vUv + vec2(o.x, -o.y)) + pick(vUv + vec2(-o.x, o.y)) + pick(vUv + vec2(o.x, o.y))) * 0.25, 1.0); }`;
// thu nhỏ một nửa và làm mờ (lấy điểm giữa + 4 điểm chéo)
const FS_DOWN = `
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main(){ vec2 o = uTexel;
  vec4 c = texture2D(tSrc, vUv) * 4.0 + texture2D(tSrc, vUv + vec2(-o.x, -o.y)) + texture2D(tSrc, vUv + vec2(o.x, -o.y)) + texture2D(tSrc, vUv + vec2(-o.x, o.y)) + texture2D(tSrc, vUv + vec2(o.x, o.y));
  gl_FragColor = c / 8.0; }`;
// bản mờ của riêng phần cảnh ở xa: mỗi điểm góp theo "độ xa" của chính nó (lưu tổng trọng số ở alpha), nên vật ở gần không lem màu sang nền xa
const FS_FAR = `
#include <packing>
uniform sampler2D tSrc; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear; uniform float uFar; uniform vec2 uRange; uniform vec2 uTan;
varying vec2 vUv;
vec4 pick(vec2 uv) { float z = -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar) * length(vec3((uv * 2.0 - 1.0) * uTan, 1.0)); float w = smoothstep(uRange.x * 0.8, uRange.x * 1.15, z); return vec4(texture2D(tSrc, uv).rgb * w, w); }
void main(){ vec2 o = uTexel * 0.5;
  gl_FragColor = (pick(vUv + vec2(-o.x, -o.y)) + pick(vUv + vec2(o.x, -o.y)) + pick(vUv + vec2(-o.x, o.y)) + pick(vUv + vec2(o.x, o.y))) * 0.25; }`;
// tia nắng: cộng dồn phần phát sáng dọc đường từ điểm ảnh về phía mặt trời
const FS_RAYS = `
uniform sampler2D tSrc; uniform vec2 uSun; uniform float uK; varying vec2 vUv;
void main(){ vec2 d = uSun - vUv; vec3 acc = vec3(0.0); float w = 1.0, tot = 0.0;
  for (int i = 0; i < 16; i++) { acc += texture2D(tSrc, vUv + d * (float(i) / 16.0) * 0.92).rgb * w; tot += w; w *= 0.93; }
  gl_FragColor = vec4(acc / tot * uK, 1.0); }`;
// ghép: cảnh + cảnh xa mờ + quầng sáng + tia nắng, rồi chỉnh màu
const FS_MIX = `
#include <packing>
uniform sampler2D tScene; uniform sampler2D tDepth; uniform sampler2D tB1; uniform sampler2D tB2; uniform sampler2D tB3; uniform sampler2D tB4; uniform sampler2D tRays; uniform sampler2D tSoft;
uniform float uBloom; uniform float uRays; uniform vec3 uRayCol; uniform float uBlur; uniform vec2 uRange; uniform float uNear; uniform float uFar;
uniform float uSat; uniform float uCon; uniform vec3 uSh; uniform vec3 uHi; uniform float uVig; uniform float uAspect; uniform vec2 uTan;
varying vec2 vUv;
void main(){
  vec3 col = texture2D(tScene, vUv).rgb;
  // khoảng cách thật từ máy quay tới điểm ảnh (không phải độ sâu theo hướng nhìn: ở mép màn hình hai số này lệch nhau tới 1,5 lần)
  float z = -perspectiveDepthToViewZ(texture2D(tDepth, vUv).x, uNear, uFar) * length(vec3((vUv * 2.0 - 1.0) * uTan, 1.0));
  float back = smoothstep(235.0, 300.0, z); // 1 = phông nền vẽ (núi xa) và bầu trời
  vec4 soft = texture2D(tSoft, vUv);
  float k = smoothstep(uRange.x, uRange.y, z) * uBlur * smoothstep(0.02, 0.3, soft.a) * mix(1.0, 0.3, back); // (núi vẽ ở phông nền chỉ mờ rất nhẹ, để đỉnh núi vẫn nét)
  col = mix(col, soft.rgb / max(soft.a, 0.001), k);
  vec3 glow = texture2D(tB1, vUv).rgb * 0.28 + texture2D(tB2, vUv).rgb * 0.3 + texture2D(tB3, vUv).rgb * 0.25 + texture2D(tB4, vUv).rgb * 0.17;
  // tia nắng: rõ trên cảnh vật (đồi, cây, đường), chỉ thoảng nhẹ trên nền trời để trời vẫn trong
  glow = glow * uBloom + texture2D(tRays, vUv).rgb * uRayCol * (uRays * mix(1.0, 0.22, back));
  col = 1.0 - (1.0 - col) * (1.0 - min(glow, vec3(1.0))); // cộng kiểu "màn chiếu": sáng thêm mà không cháy trắng
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, uSat);
  col = clamp(col, 0.0, 1.0);
  col = mix(col, col * col * (3.0 - 2.0 * col), uCon); // tương phản theo đường cong chữ S: đậm đà hơn mà không cháy sáng, bệt tối
  col *= mix(uSh, uHi, smoothstep(0.12, 0.88, l));
  // tối dần về bốn góc. Chỗ tối: nhân cho tối đi. Chỗ sáng (trời, tuyết): làm đậm màu chứ không nhân, kẻo trời xanh thành xám đục
  vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
  float vg = uVig * smoothstep(0.42, 1.0, length(q) * 1.25);
  col = mix(col * (1.0 - vg), pow(col, vec3(1.0 + vg * 2.0)), smoothstep(0.4, 0.8, dot(col, vec3(0.299, 0.587, 0.114))));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class PostFX {
  constructor(renderer) {
    this.renderer = renderer;
    this.ok = renderer.capabilities.isWebGL2 !== false;
    this.size = new THREE.Vector2(0, 0);
    this.look = lookOf('rainbow');
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(tri, null);
    this.quad.frustumCulled = false;
    this.qScene = new THREE.Scene();
    this.qScene.add(this.quad);
    this.qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mk = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
    const T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() }), F = (v) => ({ value: v }), V3 = () => ({ value: new THREE.Vector3(1, 1, 1) });
    this.mBright = mk(FS_BRIGHT, { tSrc: T(), uTexel: V2(), uThr: F(0.9), uThrK: F(0.6) });
    this.mDown = mk(FS_DOWN, { tSrc: T(), uTexel: V2() });
    this.mFar = mk(FS_FAR, { tSrc: T(), tDepth: T(), uTexel: V2(), uNear: F(0.1), uFar: F(700), uRange: V2(), uTan: V2() });
    this.mRays = mk(FS_RAYS, { tSrc: T(), uSun: V2(), uK: F(1) });
    this.mMix = mk(FS_MIX, {
      tScene: T(), tDepth: T(), tB1: T(), tB2: T(), tB3: T(), tB4: T(), tRays: T(), tSoft: T(),
      uBloom: F(1), uRays: F(0), uRayCol: V3(), uBlur: F(0.5), uRange: V2(), uNear: F(0.1), uFar: F(700),
      uSat: F(1), uCon: F(1), uSh: V3(), uHi: V3(), uVig: F(0.15), uAspect: F(1.78), uTan: V2(),
    });
    this.rt = null;
    this.checked = false;
    this.buf = new THREE.Vector2();
    this.v = new THREE.Vector3();
    this.fwd = new THREE.Vector3();
    this.rayK = 0;
  }

  setTheme(id) { this.look = lookOf(id); }

  _alloc(w, h) {
    this.dispose();
    const small = (ww, hh) => new THREE.WebGLRenderTarget(Math.max(2, ww), Math.max(2, hh), { depthBuffer: false, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const scene = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.UnsignedByteType, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h) });
    // Mẹo: đánh dấu như ảnh đích của kính thực tế ảo để three.js vẫn chỉnh tông màu + đổi sang sRGB ngay trong lúc vẽ cảnh —
    // ảnh trung gian nhờ vậy giống hệt lúc vẽ thẳng ra màn hình (tắt hiệu ứng thì hình không đổi màu).
    scene.isXRRenderTarget = true;
    scene.texture.colorSpace = THREE.SRGBColorSpace;
    scene.texture.internalFormat = 'RGBA8'; // lưu nguyên giá trị đã đổi sang sRGB, không để máy đổi thêm lần nữa
    const h2 = [w >> 1, h >> 1], h4 = [w >> 2, h >> 2], h8 = [w >> 3, h >> 3], h16 = [w >> 4, h >> 4];
    this.rt = { scene, b1: small(...h2), b2: small(...h4), b3: small(...h8), b4: small(...h16), rays: small(...h4), s1: small(...h2), s2: small(...h4) };
    this.size.set(w, h);
  }

  dispose() {
    if (!this.rt) return;
    for (const k in this.rt) { const t = this.rt[k]; if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    this.rt = null;
    this.size.set(0, 0);
  }

  _pass(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.qScene, this.qCam);
  }

  // sun: vị trí mặt trời trong thế giới (hoặc null) — dùng cho tia nắng
  render(scene, camera, sun) {
    const r = this.renderer, L = this.look;
    r.getDrawingBufferSize(this.buf);
    const w = Math.round(this.buf.x), h = Math.round(this.buf.y);
    if (!this.rt || this.size.x !== w || this.size.y !== h) this._alloc(w, h);
    const R = this.rt;
    r.setRenderTarget(R.scene);
    r.render(scene, camera);
    // quầng sáng
    let u = this.mBright.uniforms;
    u.tSrc.value = R.scene.texture; u.uTexel.value.set(1 / w, 1 / h); u.uThr.value = L.thr; u.uThrK.value = L.thrK;
    this._pass(this.mBright, R.b1);
    u = this.mDown.uniforms;
    for (const [src, dst] of [[R.b1, R.b2], [R.b2, R.b3], [R.b3, R.b4]]) { u.tSrc.value = src.texture; u.uTexel.value.set(1 / src.width, 1 / src.height); this._pass(this.mDown, dst); }
    // tia nắng: chỉ khi mặt trời ở phía trước; mờ dần khi mặt trời ra xa mép màn hình
    let rayK = 0;
    if (L.rays > 0 && sun) {
      camera.getWorldDirection(this.fwd);
      this.v.copy(sun).sub(camera.position).normalize();
      if (this.v.dot(this.fwd) > 0.12) {
        this.v.copy(sun).project(camera);
        const far = Math.max(Math.abs(this.v.x), Math.abs(this.v.y));
        rayK = L.rays * THREE.MathUtils.smoothstep(1.9 - far, 0, 0.8);
        this.mRays.uniforms.uSun.value.set(this.v.x * 0.5 + 0.5, this.v.y * 0.5 + 0.5);
      }
    }
    this.rayK = rayK;
    if (rayK > 0.01) { this.mRays.uniforms.tSrc.value = R.b2.texture; this.mRays.uniforms.uK.value = 1.5; this._pass(this.mRays, R.rays); }
    // cảnh xa mờ
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    u = this.mFar.uniforms;
    u.tSrc.value = R.scene.texture; u.tDepth.value = R.scene.depthTexture; u.uTexel.value.set(1 / w, 1 / h); u.uNear.value = camera.near; u.uFar.value = camera.far; u.uRange.value.set(L.far[0], L.far[1]); u.uTan.value.set(tan * camera.aspect, tan);
    this._pass(this.mFar, R.s1);
    u = this.mDown.uniforms;
    u.tSrc.value = R.s1.texture; u.uTexel.value.set(1 / R.s1.width, 1 / R.s1.height);
    this._pass(this.mDown, R.s2);
    // ghép ra màn hình
    u = this.mMix.uniforms;
    u.tScene.value = R.scene.texture; u.tDepth.value = R.scene.depthTexture;
    u.tB1.value = R.b1.texture; u.tB2.value = R.b2.texture; u.tB3.value = R.b3.texture; u.tB4.value = R.b4.texture;
    u.tRays.value = (rayK > 0.01 ? R.rays : R.b4).texture; u.tSoft.value = R.s2.texture;
    u.uBloom.value = L.bloom; u.uRays.value = rayK > 0.01 ? rayK : 0; u.uRayCol.value.set(L.rayCol[0], L.rayCol[1], L.rayCol[2]);
    u.uBlur.value = L.blur; u.uRange.value.set(L.far[0], L.far[1]); u.uNear.value = camera.near; u.uFar.value = camera.far;
    u.uSat.value = L.sat; u.uCon.value = L.con; u.uSh.value.set(L.sh[0], L.sh[1], L.sh[2]); u.uHi.value.set(L.hi[0], L.hi[1], L.hi[2]); u.uVig.value = L.vig; u.uAspect.value = w / h; u.uTan.value.set(tan * camera.aspect, tan);
    this._pass(this.mMix, null);
    if (!this.checked) { // lần đầu: máy không dựng được ảnh trung gian (card đồ hoạ thiếu tính năng) thì thôi dùng hiệu ứng, vẽ thẳng như trước
      this.checked = true;
      const gl = r.getContext();
      if (gl.getError() !== gl.NO_ERROR) { console.warn('Không dùng được hiệu ứng ánh sáng trên máy này: vẽ thẳng như mức thường.'); this.ok = false; this.dispose(); }
    }
  }
}
