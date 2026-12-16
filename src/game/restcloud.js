// Đua 2 bé: đám mây bông chở bé đang nghỉ (tự vẽ — vài cục bông trắng hơi hồng gộp lại, phần dưới tối hơn cho có khối).
// Gắn vào nhân vật (con của ch.root) nên tự đi theo nhân vật và tự uốn theo đường cong / dốc như mọi thứ trong cảnh.
import * as THREE from 'three';
import { makeSoft, shade, lumpy, merged } from './materials.js';

let shared = null;
function parts() {
  if (shared) return shared;
  const puff = lumpy(33, 2, 0.08);
  const geo = shade(merged([
    [puff, [0, 0, 0], [0.6, 0.34, 0.48]],
    [puff, [-0.48, -0.05, 0.04], [0.4, 0.27, 0.36]],
    [puff, [0.5, -0.04, -0.03], [0.42, 0.28, 0.37]],
    [puff, [-0.18, 0.1, -0.2], [0.36, 0.25, 0.3]],
    [puff, [0.22, 0.12, 0.18], [0.35, 0.24, 0.29]],
    [puff, [-0.8, -0.1, 0.02], [0.25, 0.19, 0.23]],
    [puff, [0.82, -0.09, 0], [0.26, 0.19, 0.24]],
  ]), 0.74, 1, 0.7);
  puff.dispose();
  const mat = makeSoft(0xffffff, { vc: true, emissive: 0xffeef6, emissiveIntensity: 0.36, rimK: 0.7, rough: 0.95 });
  shared = { geo, mat };
  return shared;
}

// Mây cho một nhân vật (tạo một lần, ẩn / hiện theo lúc bé nghỉ)
export function restCloudFor(ch) {
  if (ch.restCloud) return ch.restCloud;
  const { geo, mat } = parts();
  const m = new THREE.Mesh(geo, mat);
  m.visible = false;
  m.scale.setScalar(0.001);
  m.position.y = -0.3; // chân nhân vật lún nhẹ vào lớp bông
  ch.root.add(m);
  ch.restCloud = m;
  ch.restK = 0;
  return m;
}

// Mỗi khung hình: on = bé đang nghỉ. Mây phồng ra (hơi nảy) khi bắt đầu nghỉ, xẹp lại khi bé vào lại; bồng bềnh nhẹ.
export function updateRestCloud(ch, on, dt, time, seed = 0) {
  if (!on && !ch.restCloud) return;
  const m = restCloudFor(ch);
  const k = (ch.restK = on ? Math.min(1, ch.restK + dt / 0.35) : Math.max(0, ch.restK - dt / 0.25));
  m.visible = k > 0.01;
  if (!m.visible) return;
  const pop = on ? 1 + 0.18 * Math.sin(Math.min(1, k) * Math.PI) : 1; // phồng quá một chút rồi về cỡ thật
  m.scale.setScalar(Math.max(0.001, k * pop));
  m.position.y = -0.3 + Math.sin(time * 2.2 + seed) * 0.05;
  m.rotation.y = Math.sin(time * 0.7 + seed) * 0.12;
}

// Bỏ mây khỏi nhân vật (khi nhân vật lên bục nhận giải, đổi màn…)
export function hideRestCloud(ch) {
  if (ch && ch.restCloud) { ch.restCloud.visible = false; ch.restK = 0; }
}
