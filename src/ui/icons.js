// Biểu tượng SVG tự vẽ (không dùng emoji để hiển thị giống nhau trên mọi TV)
const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
// hình que minh hoạ động tác (khung 100x100)
const F = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="currentColor" stroke="none"/>`;

export const ICONS = {
  fish: S('<path d="M3 12c3.2-4.6 9-5.6 13 0-4 5.6-9.8 4.6-13 0z"/><path d="M16 12l5-3.6v7.2z"/><circle cx="7.6" cy="11" r=".9" fill="currentColor" stroke="none"/>'),
  golf: S('<path d="M7 3.2l9.6 13.4"/><path d="M15.2 15.6l3.6-1.4 1.2 2.6-4.6 1.4z" fill="currentColor"/><circle cx="6.6" cy="18.4" r="2.6" fill="currentColor" stroke="none"/>'),
  flag: S('<path d="M6 21V3.5"/><path d="M6 4l11 3.6L6 11.2z" fill="currentColor"/><ellipse cx="9.5" cy="20.6" rx="5.5" ry="1.4"/>'),
  ruler: S('<rect x="2.5" y="8" width="19" height="8" rx="1.6"/><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4"/>'),
  play: S('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
  camera: S('<rect x="3" y="7" width="18" height="12" rx="3"/><circle cx="12" cy="13" r="3.4"/><path d="M8.5 7l1.6-2.5h3.8L15.5 7"/>'),
  phone: S('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10 18.5h4"/><rect x="9.4" y="6.5" width="5.2" height="5.2" rx=".6"/>'),
  remote: S('<rect x="7" y="2.5" width="10" height="19" rx="4"/><circle cx="12" cy="8.5" r="2.3"/><path d="M10 14h.01M14 14h.01M10 17.5h.01M14 17.5h.01"/>'),
  gear: S('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
  help: S('<circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 4"/><path d="M12 17.6h.01"/>'),
  home: S('<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>'),
  star: S('<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/>'),
  trophy: S('<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20.5h8"/>'),
  retry: S('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4.2h4.2"/>'),
  back: S('<path d="M15 5l-7 7 7 7"/>'),
  left: S('<path d="M15 4.5L7.5 12 15 19.5"/>'),
  right: S('<path d="M9 4.5l7.5 7.5L9 19.5"/>'),
  check: S('<path d="M4.5 12.5l5 5 10-11"/>'),
  pause: S('<path d="M9 5v14M15 5v14"/>'),
  smile: S('<circle cx="12" cy="12" r="9.2"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),
  image: S('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15l-5-5-8.5 9.5"/>'),
  trash: S('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
  clock: S('<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5l3.2 2"/>'),
  qr: S('<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5M20.5 14v6.5H14v-3"/>'),
  music: S('<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  wifi: S('<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9.2 16a4 4 0 0 1 5.6 0"/><path d="M12 19.5h.01"/>'),
  zombie: S('<circle cx="12" cy="13.5" r="8"/><circle cx="9" cy="12.5" r="1.9" fill="currentColor"/><circle cx="15.4" cy="13" r="1.1" fill="currentColor"/><path d="M10 17.6h4M7.5 6l3.4 2.2M10.9 6L7.5 8.2M12 5.5V3.5"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  expand: S('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
  share: S('<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M7 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H17"/>'),
  snow: S('<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.4 4.4L12 6.6l2.6-2.2M9.4 19.6l2.6-2.2 2.6 2.2"/>'),
  sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  shield: S('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  lock: S('<rect x="5" y="10.5" width="14" height="10" rx="2.4" fill="currentColor" stroke="none"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  crown: S('<path d="M3.6 18.2l-1.1-10 5.3 4.2L12 5.2l4.2 7.2 5.3-4.2-1.1 10z" fill="currentColor" stroke="none"/><path d="M4.6 21.2h14.8"/>'),
  // ---- vật phẩm trên đường đua (2.3) ----
  it_shoe: S('<path d="M2.5 16.4c0-2.3 1.2-3.8 3-3.8 1.5 0 2.2 1 3.4 1 1.7 0 2.5-3.2 3.9-3.2.9 0 1.4.8 1.7 1.7l.8 2.2c3.1.4 6.2 1.3 6.2 3.1v1.2H2.5z" fill="currentColor" stroke="none"/><path d="M2.5 19.6h19"/><path d="M8 8.6C6.4 7.5 4.3 7.5 2.8 8.4M9.6 5.8C7.8 4.2 5.2 3.9 3.2 4.9"/>'),
  it_shield: S('<circle cx="12" cy="12" r="9.2"/><path d="M7.4 8.6a5.4 5.4 0 0 1 3.2-2.5"/><path d="M12 8l1.25 2.6 2.85.4-2.05 2 .5 2.8L12 14.45 9.45 15.8l.5-2.8-2.05-2 2.85-.4z" fill="currentColor" stroke="none"/>'),
  it_magnet: S('<path d="M4.6 3.2h4.6v8.4a2.8 2.8 0 0 0 5.6 0V3.2h4.6v8.4a7.4 7.4 0 0 1-14.8 0z" fill="currentColor" stroke="none"/><path d="M4.6 7.1h4.6M14.8 7.1h4.6" stroke="#fff" stroke-width="2.4"/>'),
  it_dino: S('<path d="M3.2 20c0-7 3.9-11.8 9.8-11.8 4.7 0 7.6 2.7 7.6 6.2 0 2.9-2.3 4.7-5.5 4.7h-3.7v.9z" fill="currentColor" stroke="none"/><circle cx="14.8" cy="12.3" r="1.5" fill="#fff" stroke="none"/><path d="M5.6 9.6L4.3 6.8M8.4 7.4L8 4.4M11.4 6.5l.6-2.8"/>'),
  // ---- hình que minh hoạ động tác ----
  stand: F(head(50, 16) + '<path d="M50 26v30M50 33L35 50M50 33l15 17M50 56L40 88M50 56l10 32"/>'),
  run: F(head(54, 14) + '<path d="M51 24l-4 30M50 31l13 11 7-11M50 31L38 42l-5 12M47 54l15 9-6 16M47 54l-3 18-3 18"/>'),
  leanL: F(head(34, 18) + '<path d="M40 27l12 29M43 34L28 46M43 34l15 11M52 56l-8 32M52 56l10 32M22 70H6M13 63l-7 7 7 7"/>'),
  leanR: F(head(66, 18) + '<path d="M60 27L48 56M57 34l15 12M57 34L42 45M48 56l8 32M48 56l-10 32M78 70h16M87 63l7 7-7 7"/>'),
  jump: F(head(50, 12) + '<path d="M50 22v26M50 28L36 13M50 28l14-15M50 48l-11 11 4 11M50 48l11 11-4 11M30 92h40" /><path d="M24 80h8M68 80h8" stroke-width="5"/>'),
  crouch: F(head(48, 38) + '<path d="M49 48l-2 20M48 53l16 6M48 53l-12 9M47 68l16 6-5 16M47 68l-12 8 3 14"/>'),
  hands: F(head(50, 26) + '<path d="M50 36v28M50 41L36 15M50 41l14-26M50 64l-8 26M50 64l8 26M28 8l-4-4M72 8l4-4M20 18h-5M80 18h5" />'),
  point: F(head(42, 20) + '<path d="M42 30v30M42 36l16-6 14-14M42 36l-9 18M42 60l-8 28M42 60l8 28" /><circle cx="80" cy="10" r="6" stroke-width="5"/>'),
};

export function mountIcons(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) {
    const svg = ICONS[el.dataset.icon];
    if (svg && !el.firstElementChild) el.innerHTML = svg;
    el.classList.add('ic');
  }
}
