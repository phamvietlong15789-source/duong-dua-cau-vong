// Âm thanh tổng hợp bằng Web Audio (không cần file nhạc): hiệu ứng vui tai + nhạc nền nhẹ nhàng
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Nhạc nền: 4 nhịp, hợp âm C - G - Am - F, giai điệu ngũ cung tươi vui
const SONGS = {
  race: {
    bpm: 136,
    melody: [72, 76, 79, 76, 72, 76, 79, 81, 79, 74, 71, 74, 79, 0, 74, 76, 76, 72, 69, 72, 76, 0, 79, 76, 77, 72, 69, 72, 77, 79, 81, 79,
      84, 81, 79, 76, 79, 81, 79, 76, 74, 79, 74, 71, 74, 76, 74, 71, 72, 76, 81, 76, 72, 0, 76, 79, 77, 81, 77, 72, 74, 76, 74, 0],
    bass: [48, 43, 45, 41],
    lead: 'square', leadVol: 0.07, drums: true,
  },
  // Đại Dương: nhịp nhàng như sóng (Fa trưởng ngũ cung)
  ocean: {
    bpm: 116,
    melody: [65, 69, 72, 74, 72, 69, 65, 0, 67, 70, 74, 77, 74, 70, 67, 0, 69, 72, 77, 81, 77, 72, 69, 0, 72, 74, 77, 74, 72, 69, 67, 0,
      77, 74, 72, 69, 72, 74, 77, 0, 79, 77, 74, 70, 74, 77, 79, 0, 81, 77, 72, 69, 72, 77, 81, 0, 79, 77, 74, 72, 69, 67, 65, 0],
    bass: [41, 46, 41, 48, 41, 46, 45, 48],
    lead: 'triangle', leadVol: 0.11, drums: true,
  },
  // Vũ Trụ: hợp âm rải lấp lánh (La thứ)
  space: {
    bpm: 126,
    melody: [69, 76, 81, 76, 84, 81, 76, 72, 65, 72, 77, 72, 81, 77, 72, 69, 72, 79, 84, 79, 88, 84, 79, 76, 67, 74, 79, 74, 83, 79, 74, 71,
      81, 0, 84, 0, 88, 84, 81, 76, 77, 0, 81, 0, 84, 81, 77, 72, 84, 0, 88, 0, 91, 88, 84, 79, 83, 0, 79, 0, 74, 79, 83, 86],
    bass: [45, 41, 48, 43],
    lead: 'sine', leadVol: 0.13, drums: true,
  },
  // Trốn Zombie: nhạc rón rén tinh nghịch (Mi thứ, có nốt luyến chromatic)
  zombie: {
    bpm: 132,
    melody: [64, 0, 67, 0, 71, 70, 69, 0, 64, 0, 67, 0, 71, 72, 71, 0, 76, 0, 74, 0, 72, 71, 69, 67, 66, 0, 71, 0, 64, 0, 0, 0,
      64, 64, 67, 69, 71, 0, 71, 0, 72, 71, 69, 67, 69, 0, 0, 0, 76, 75, 74, 73, 72, 71, 70, 69, 67, 0, 71, 0, 64, 0, 76, 0],
    bass: [40, 40, 36, 35, 40, 45, 36, 35],
    lead: 'square', leadVol: 0.065, drums: true,
  },
  // Hồ Câu Cá: thong thả, trong trẻo như buổi sáng bên hồ (Son trưởng ngũ cung)
  pond: {
    bpm: 92,
    melody: [79, 0, 83, 0, 86, 0, 83, 0, 81, 0, 79, 0, 76, 0, 0, 0, 74, 0, 79, 0, 83, 0, 81, 0, 79, 0, 0, 0, 74, 0, 0, 0,
      83, 0, 86, 0, 88, 0, 86, 0, 83, 0, 81, 0, 79, 0, 0, 0, 76, 0, 79, 0, 81, 0, 83, 0, 79, 0, 0, 0, 0, 0, 0, 0],
    bass: [43, 40, 36, 38, 43, 40, 45, 38],
    lead: 'sine', leadVol: 0.12, drums: false,
  },
  // Đồi Golf: nhún nhảy, vui tươi như buổi sáng trên đồi cỏ (Đô trưởng)
  golf: {
    bpm: 100,
    melody: [67, 0, 72, 0, 76, 74, 72, 0, 69, 0, 72, 0, 77, 76, 74, 0, 71, 0, 74, 0, 79, 77, 76, 0, 72, 74, 76, 79, 77, 0, 0, 0,
      76, 0, 79, 0, 84, 81, 79, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 77, 76, 74, 72, 71, 0, 72, 0, 67, 0, 72, 0, 0, 0],
    bass: [48, 45, 41, 43, 48, 45, 43, 48],
    lead: 'triangle', leadVol: 0.11, drums: false,
  },
  // Thung Lũng Khủng Long: nhạc phiêu lưu nhún nhảy (Rê trưởng ngũ cung), tiếng trống "bum bum" như bước chân khủng long
  dino: {
    bpm: 128,
    melody: [74, 0, 78, 81, 83, 81, 78, 0, 76, 0, 78, 76, 74, 71, 69, 0, 74, 0, 78, 81, 86, 83, 81, 0, 83, 81, 78, 76, 78, 0, 0, 0,
      81, 81, 83, 81, 78, 0, 76, 78, 81, 0, 78, 76, 74, 0, 71, 0, 69, 71, 74, 76, 78, 81, 83, 86, 83, 0, 81, 0, 74, 0, 0, 0],
    bass: [50, 43, 47, 45, 50, 43, 45, 50],
    lead: 'square', leadVol: 0.065, drums: true,
  },
  // Núi Tuyết: tươi vui, lanh canh như chuông gió trên núi (Son trưởng ngũ cung), tự sáng tác
  snow: {
    bpm: 132,
    melody: [79, 0, 83, 86, 83, 0, 79, 0, 81, 0, 79, 76, 74, 0, 76, 0, 79, 0, 83, 86, 88, 86, 83, 0, 81, 79, 81, 83, 79, 0, 0, 0,
      86, 86, 88, 86, 83, 0, 81, 83, 86, 0, 83, 81, 79, 0, 76, 0, 74, 76, 79, 81, 83, 86, 88, 91, 88, 0, 86, 0, 79, 0, 0, 0],
    bass: [43, 40, 36, 38, 43, 40, 38, 43],
    lead: 'triangle', leadVol: 0.11, drums: true, bells: true,
  },
  // Phố Ván Trượt: nhạc đường phố nhún nhảy, đảo phách (La thứ ngũ cung), tự sáng tác
  skate: {
    bpm: 124,
    melody: [69, 0, 72, 74, 0, 76, 74, 72, 69, 0, 67, 69, 0, 0, 72, 0, 74, 0, 76, 79, 0, 76, 74, 76, 72, 0, 69, 0, 67, 69, 0, 0,
      81, 0, 79, 76, 0, 79, 81, 0, 84, 0, 81, 79, 76, 0, 74, 0, 76, 79, 76, 74, 72, 0, 74, 72, 69, 0, 72, 0, 69, 0, 0, 0],
    bass: [45, 45, 43, 41, 45, 45, 48, 43],
    lead: 'square', leadVol: 0.062, drums: true,
  },
  menu: {
    bpm: 104,
    melody: [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 74, 0, 71, 74, 0, 69, 0, 72, 76, 0, 72, 69, 0, 72, 0, 77, 72, 0, 74, 76, 0],
    bass: [48, 43, 45, 41],
    lead: 'triangle', leadVol: 0.12, drums: false,
  },
};

// Các đoạn phát bài liền mạch (bỏ qua các lần đứng im), kèm số phách nhạc đã dùng trước mỗi đoạn
// Chuông báo trong màn nhảy: 1 = động tác mới (đầu mỗi ô động tác, hoặc mỗi động tác mẫu của đoạn nhớ bài), 2 = tới lượt bé làm lại
function danceCue(s, lb) {
  if (s.type === 'memo') return lb === 8 ? 2 : lb >= 2 && lb < 8 && lb % 2 === 0 ? 1 : 0;
  if (s.type !== 'follow') return 0;
  return (s.slots ? s.slots.some((q) => q.b === lb) : lb % 4 === 0) ? 1 : 0;
}
function songRuns(show) {
  const runs = [];
  let m = 0, cur = null;
  for (const s of show.secs) {
    if (s.type === 'freeze') { cur = null; continue; }
    if (cur && cur.b1 === s.b0) cur.b1 = s.b1;
    else { cur = { b0: s.b0, b1: s.b1, m0: m, fade: null }; runs.push(cur); }
    if (s.type === 'pose') cur.fade = s.b0;
    m += s.b1 - s.b0;
  }
  return runs;
}

export class Sound {
  constructor() {
    this.ctx = null; this.sfxOn = true; this.musicOn = true; this.song = null; this.timer = null; this.noiseBuf = null;
    this.songSrcs = []; // các đoạn bài nhạc của bé đang phát / đã hẹn giờ phát
    this.songLog = [];
    this.prev = null; // nghe thử nhịp
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = new AC();
        this.ctx = c;
        this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination);
        this.sfx = c.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
        this.music = c.createGain(); this.music.gain.value = 0.55; this.music.connect(this.master);
        const len = c.sampleRate;
        this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        if (this.wantSong) this.startMusic(this.wantSong);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* trình duyệt không hỗ trợ âm thanh */ }
  }

  tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, delay = 0, attack = 0.005, out } = {}) {
    const c = this.ctx;
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(out || this.sfx);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  noise(dur, { vol = 0.2, freq = 1500, q = 1, delay = 0, out, type = 'bandpass' } = {}) {
    const c = this.ctx;
    if (!c) return;
    const t0 = c.currentTime + delay;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(out || this.sfx);
    s.start(t0, Math.random() * 0.5);
    s.stop(t0 + dur + 0.05);
  }

  play(name) {
    if (!this.ctx || !this.sfxOn) return;
    switch (name) {
      case 'star':
        this.tone(1046, 0.12, { type: 'triangle', vol: 0.22 });
        this.tone(1568, 0.2, { type: 'triangle', vol: 0.2, delay: 0.06 });
        break;
      case 'jump': this.tone(330, 0.28, { vol: 0.35, slide: 520 }); break;
      case 'slide':
        this.noise(0.35, { vol: 0.25, freq: 900 });
        this.tone(520, 0.3, { vol: 0.14, slide: -320 });
        break;
      case 'bump':
        this.tone(240, 0.3, { type: 'square', vol: 0.1, slide: -150 });
        this.tone(150, 0.45, { vol: 0.32, slide: -70, delay: 0.04 });
        this.tone(600, 0.5, { type: 'triangle', vol: 0.08, slide: -420, delay: 0.12 });
        break;
      case 'boost':
        for (let i = 0; i < 6; i++) this.tone(mtof(72 + i * 2), 0.14, { type: 'triangle', vol: 0.18, delay: i * 0.05 });
        this.noise(0.7, { vol: 0.12, freq: 3000, q: 0.7 });
        break;
      case 'pad': this.tone(400, 0.45, { type: 'sawtooth', vol: 0.08, slide: 900 }); break;
      case 'bounce':
        this.tone(240, 0.5, { vol: 0.3, slide: 760 });
        [0, 0.07, 0.15, 0.24].forEach((d, i) => this.tone(900 + i * 260, 0.07, { vol: 0.12, slide: 300, delay: d }));
        break;
      case 'count': this.tone(660, 0.2, { type: 'square', vol: 0.12 }); break;
      case 'go':
        this.tone(988, 0.5, { type: 'square', vol: 0.12 });
        this.tone(1318, 0.5, { type: 'triangle', vol: 0.14 });
        break;
      case 'finish':
        [72, 76, 79, 84, 79, 84].forEach((m, i) => this.tone(mtof(m), 0.24, { type: 'triangle', vol: 0.22, delay: i * 0.12 }));
        this.noise(1.4, { vol: 0.1, freq: 2000, q: 0.5, delay: 0.3 });
        break;
      case 'select':
        this.tone(880, 0.08, { type: 'triangle', vol: 0.18 });
        this.tone(1320, 0.12, { type: 'triangle', vol: 0.16, delay: 0.05 });
        break;
      case 'move': this.tone(700, 0.05, { vol: 0.1 }); break;
      case 'good': [79, 83, 86].forEach((m, i) => this.tone(mtof(m), 0.16, { type: 'triangle', vol: 0.18, delay: i * 0.08 })); break;
      case 'nope': this.tone(300, 0.18, { type: 'triangle', vol: 0.14, slide: -80 }); break;
      case 'freeze': // tiếng đĩa nhạc dừng đột ngột
        this.tone(620, 0.45, { type: 'sawtooth', vol: 0.07, slide: -520 });
        this.noise(0.25, { vol: 0.08, freq: 900, q: 1.2 });
        break;
      case 'yay': [72, 76, 79, 84].forEach((m, i) => this.tone(mtof(m), 0.2, { type: 'triangle', vol: 0.17, delay: i * 0.07 })); break;
      case 'oops': this.tone(520, 0.22, { type: 'triangle', vol: 0.12, slide: -260 }); this.tone(390, 0.26, { type: 'triangle', vol: 0.1, slide: -200, delay: 0.14 }); break;
      case 'flash': this.noise(0.35, { vol: 0.12, freq: 5000, q: 0.6 }); this.tone(1760, 0.3, { type: 'sine', vol: 0.08 }); break;
      // --- Hồ Câu Cá ---
      case 'cast': this.noise(0.32, { vol: 0.16, freq: 2600, q: 1.2 }); this.tone(900, 0.28, { type: 'sine', vol: 0.06, slide: 900 }); break; // tiếng cần vút
      case 'plop': this.tone(520, 0.16, { vol: 0.22, slide: -360 }); this.noise(0.14, { vol: 0.1, freq: 900, q: 0.8, delay: 0.03 }); break;
      case 'nibble': this.tone(880, 0.07, { vol: 0.12 }); break;
      case 'bite': [0, 0.13, 0.26].forEach((d) => { this.tone(1568, 0.2, { type: 'triangle', vol: 0.2, delay: d }); this.tone(2093, 0.16, { vol: 0.1, delay: d }); }); break; // chuông leng keng
      case 'hooked': this.tone(392, 0.12, { type: 'triangle', vol: 0.2, slide: 400 }); this.noise(0.2, { vol: 0.14, freq: 1400, q: 0.7, delay: 0.05 }); break;
      case 'reel': this.tone(1500 + Math.random() * 200, 0.025, { type: 'square', vol: 0.035 }); break; // tiếng máy câu tạch tạch
      case 'splash': this.noise(0.3, { vol: 0.18, freq: 1100, q: 0.6 }); this.tone(300, 0.2, { vol: 0.12, slide: -160 }); break;
      case 'strain': this.tone(210, 0.35, { type: 'sawtooth', vol: 0.07, slide: 160 }); break; // dây căng kêu ken két
      case 'snap': this.tone(1200, 0.08, { type: 'square', vol: 0.14, slide: -900 }); this.tone(300, 0.3, { type: 'triangle', vol: 0.12, slide: -160, delay: 0.08 }); break;
      case 'catch': [72, 76, 79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.22, { type: 'triangle', vol: 0.18, delay: i * 0.07 })); this.noise(0.3, { vol: 0.12, freq: 1300, q: 0.6 }); break;
      case 'tick': this.tone(990, 0.07, { type: 'square', vol: 0.08 }); break;
      // --- Đồi Golf ---
      case 'whack': // gậy chạm bóng "cạch" rồi bóng vút đi
        this.noise(0.05, { vol: 0.3, freq: 3400, q: 1.6 });
        this.tone(1150, 0.08, { type: 'triangle', vol: 0.22, slide: -520 });
        this.noise(0.4, { vol: 0.06, freq: 2300, q: 0.8, delay: 0.05 });
        break;
      case 'tap': this.tone(1450, 0.05, { type: 'sine', vol: 0.2, slide: -320 }); this.noise(0.03, { vol: 0.12, freq: 4200, q: 2 }); break; // gạt bóng "cốc"
      case 'thud': this.tone(190, 0.12, { vol: 0.16, slide: -70 }); this.noise(0.07, { vol: 0.05, freq: 700, q: 0.7 }); break;
      case 'sandhit': this.noise(0.28, { vol: 0.16, freq: 900, q: 0.5 }); break;
      case 'lip': this.tone(980, 0.05, { type: 'triangle', vol: 0.16 }); this.tone(760, 0.06, { type: 'triangle', vol: 0.14, delay: 0.07 }); break;
      case 'cup': [0, 0.09, 0.16].forEach((d, i) => this.tone(720 - i * 130, 0.07, { type: 'triangle', vol: 0.2, delay: d })); break; // bóng rơi lộc cộc vào lỗ
      // --- vật phẩm (2.3) ---
      case 'item': // nhặt vật phẩm: chuỗi nốt lấp lánh đi lên
        [76, 81, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.14, { type: 'triangle', vol: 0.17, delay: i * 0.05 }));
        this.noise(0.4, { vol: 0.06, freq: 5200, q: 0.7, delay: 0.05 });
        break;
      case 'itemend': this.tone(700, 0.22, { type: 'triangle', vol: 0.1, slide: -380 }); break;
      // ---- Núi Tuyết ----
      case 'gate': this.tone(1319, 0.09, { type: 'triangle', vol: 0.2 }); this.tone(1760, 0.16, { type: 'triangle', vol: 0.2, delay: 0.07 }); break; // qua cổng cờ "ting-ting"
      case 'gatemiss': this.tone(260, 0.14, { type: 'triangle', vol: 0.1, slide: -70 }); break; // hụt cổng: tiếng trầm khẽ
      case 'poof': this.noise(0.42, { vol: 0.26, freq: 520, q: 0.5 }); this.tone(210, 0.3, { vol: 0.16, slide: -130 }); break; // ngã vào tuyết "phụp"
      case 'swish': this.noise(0.26, { vol: 0.09, freq: 3400, q: 0.7 }); break; // ván xới tuyết
      case 'ramp': this.tone(280, 0.5, { type: 'triangle', vol: 0.2, slide: 760 }); this.noise(0.3, { vol: 0.08, freq: 2600, q: 0.8 }); break; // ụ nhảy hất lên "víu"
      // ---- Phố Ván Trượt + va chạm giữa các nhân vật (bản 2.7) ----
      case 'grind': this.noise(0.55, { vol: 0.11, freq: 4300, q: 2.2 }); this.tone(1175, 0.45, { type: 'sawtooth', vol: 0.03, slide: 90 }); break; // ván miết trên thanh sắt "xoẹt"
      case 'clack': this.noise(0.05, { vol: 0.2, freq: 1900, q: 1 }); this.tone(190, 0.08, { vol: 0.2, slide: -70 }); break; // bánh ván chạm đất "cạch"
      case 'thud': this.tone(175, 0.16, { vol: 0.27, slide: -65 }); this.noise(0.08, { vol: 0.1, freq: 720, q: 0.7 }); break; // chạm vai nhau "bộp"
      case 'crash': // tông mạnh "rầm"
        this.noise(0.3, { vol: 0.22, freq: 620, q: 0.5 });
        this.tone(210, 0.34, { type: 'square', vol: 0.09, slide: -130 });
        this.tone(125, 0.42, { vol: 0.3, slide: -55, delay: 0.03 });
        break;

      case 'boing': this.tone(300, 0.32, { vol: 0.25, slide: 420 }); this.tone(520, 0.2, { type: 'triangle', vol: 0.08, slide: -200, delay: 0.12 }); break;
      case 'smash': // húc bay vật cản "bụp"
        this.noise(0.2, { vol: 0.24, freq: 900, q: 0.6 });
        this.tone(220, 0.25, { type: 'square', vol: 0.08, slide: 300 });
        [0.08, 0.16].forEach((d) => this.tone(900, 0.06, { type: 'triangle', vol: 0.1, delay: d }));
        break;
      case 'roar': // Khủng Long Vua kêu "ồ-ồ" hiền khô
        this.tone(150, 0.6, { type: 'sawtooth', vol: 0.06, slide: -40, attack: 0.06 });
        this.tone(225, 0.6, { type: 'triangle', vol: 0.12, slide: -60, attack: 0.06 });
        this.tone(300, 0.35, { type: 'triangle', vol: 0.06, slide: 80, attack: 0.04, delay: 0.42 });
        break;
      case 'splat': // lội vũng bùn "bõm"
        this.noise(0.24, { vol: 0.2, freq: 620, q: 0.9 });
        this.tone(190, 0.22, { vol: 0.22, slide: -100 });
        this.tone(430, 0.12, { type: 'triangle', vol: 0.08, slide: -220, delay: 0.06 });
        break;
      case 'zgroan': // zombie rên "ư…" khe khẽ, nghe ngộ nghĩnh
        this.tone(170, 0.7, { type: 'sawtooth', vol: 0.045, slide: -55, attack: 0.12 });
        this.tone(255, 0.7, { type: 'triangle', vol: 0.05, slide: -70, attack: 0.12 });
        break;
      case 'zgrab': this.tone(620, 0.14, { type: 'square', vol: 0.09, slide: -280 }); this.tone(330, 0.22, { type: 'triangle', vol: 0.14, slide: -120, delay: 0.1 }); break;
      case 'ztrip': this.tone(980, 0.5, { type: 'sine', vol: 0.1, slide: -760, delay: 0.25 }); this.noise(0.18, { vol: 0.12, freq: 600, q: 0.8, delay: 0.7 }); break;
      default: break;
    }
  }

  startMusic(name) {
    this.wantSong = name;
    if (!this.ctx) return;
    if (this.song && this.song.name === name) return;
    this.stopMusic();
    const def = SONGS[name];
    if (!def) return;
    const c = this.ctx;
    const st = { name, def, step: 0, next: c.currentTime + 0.1 };
    this.song = st;
    const stepDur = 60 / def.bpm / 2;
    const tick = () => {
      if (this.song !== st) return;
      while (st.next < c.currentTime + 0.35) {
        if (this.musicOn) this._playStep(def, st.step, st.next, stepDur);
        st.step++;
        st.next += stepDur;
      }
    };
    tick();
    this.timer = setInterval(tick, 90);
  }

  _playStep(def, step, t, sd) {
    const c = this.ctx;
    const delay = Math.max(0, t - c.currentTime);
    const m = def.melody[step % def.melody.length];
    if (m) this.tone(mtof(m), sd * 0.9, { type: def.lead, vol: def.leadVol, delay, out: this.music, attack: 0.01 });
    const bar = Math.floor(step / 8) % def.bass.length;
    if (step % 4 === 0) this.tone(mtof(def.bass[bar]), sd * 1.8, { type: 'triangle', vol: 0.2, delay, out: this.music, attack: 0.01 });
    if (step % 8 === 4) this.tone(mtof(def.bass[bar] + 7), sd * 1.5, { type: 'triangle', vol: 0.14, delay, out: this.music, attack: 0.01 });
    if (def.bells && step % 2 === 0) this.tone(mtof(step % 8 === 0 ? 98 : 103), 0.07, { type: 'sine', vol: 0.028, delay, out: this.music }); // lục lạc lanh canh
    if (def.drums) {
      if (step % 4 === 0) this.tone(150, 0.12, { vol: 0.3, slide: -100, delay, out: this.music });
      if (step % 2 === 1) this.noise(0.05, { vol: 0.05, freq: 7000, q: 0.8, delay, out: this.music, type: 'highpass' });
      if (step % 8 === 4) this.noise(0.12, { vol: 0.09, freq: 1800, q: 0.6, delay, out: this.music });
    }
  }

  stopMusic() {
    clearInterval(this.timer);
    this.timer = null;
    this.song = null;
    this.wantSong = null;
  }

  // ---------------- Nhạc màn nhảy: lập lịch theo phách của bài (đồng bộ với luật chấm điểm) ----------------
  // song (tuỳ chọn): bài nhạc của bé { buffer, t0, loopBeats, vol } — phát bài thay cho nhạc của game
  startDance(show, song = null) {
    this.stopMusic();
    this.stopPreview();
    this._songStop(0.02);
    this.songLog = [];
    this.dance = { show, anchor: null, step: 0, song: song ? { ...song, runs: songRuns(show), next: 0 } : null };
  }
  stopDance() { this._songStop(0.12); this.dance = null; }
  // tạm dừng màn nhảy: tắt ngay bài của bé (nhạc của game tự im vì không lập lịch thêm)
  danceHold() { this._songStop(0.06); if (this.dance) this.dance.anchor = null; }
  get audioRunning() { return !!this.ctx && this.ctx.state === 'running'; }
  // Thời gian bài theo đồng hồ âm thanh (chính xác hơn đồng hồ khung hình) — null nếu chưa có âm thanh
  danceClock() {
    const d = this.dance;
    if (!d || d.anchor == null || !this.audioRunning) return null;
    return this.ctx.currentTime - d.anchor;
  }
  // gọi mỗi khung hình khi đang nhảy; songT: thời gian bài (giây)
  danceTick(songT) {
    const d = this.dance;
    if (!d || !this.audioRunning) return;
    const c = this.ctx, spb = 60 / d.show.bpm, sd = spb / 2;
    const want = c.currentTime - songT;
    if (d.anchor == null || Math.abs(want - d.anchor) > 0.08) {
      d.anchor = want + 0.03; d.step = Math.max(0, Math.ceil(songT / sd));
      if (d.song) { this._songStop(0.03); d.song.next = 0; }
    }
    if (d.song && this.musicOn) this._songTick(d, songT);
    while (d.step * sd < songT + 0.3) {
      const at = d.anchor + d.step * sd;
      if (at >= c.currentTime - 0.01 && this.musicOn) (d.song ? this._songDeco : this._danceStep).call(this, d.show, d.step, at, sd);
      d.step++;
    }
  }

  // ---- Bài nhạc của bé: phát từng đoạn liền mạch giữa các lần đứng im, đúng theo lưới phách ----
  _songTick(d, songT) {
    const S = d.song, spb = 60 / d.show.bpm;
    for (let k = S.next; k < S.runs.length; k++) {
      const r = S.runs[k];
      if (r.b0 * spb > songT + 0.6) break;
      S.next = k + 1;
      const to = r.b1 * spb;
      if (to <= songT + 0.05) continue; // đoạn đã qua
      this._songPlay(S, r, Math.max(r.b0 * spb, songT + 0.04), to, spb, d.anchor);
    }
  }
  _songPlay(S, r, from, to, spb, anchor) {
    const c = this.ctx;
    const loop = Math.max(1, S.loopBeats) * spb; // bài ngắn hơn lượt nhảy: phát lại từ phách đầu
    let pos = r.m0 * spb + (from - r.b0 * spb), at = anchor + from, left = to - from;
    const fadeAt = r.fade != null ? anchor + r.fade * spb : null; // đoạn cuối (tạo dáng): nhỏ dần
    while (left > 0.02) {
      const p = pos % loop;
      if (loop - p < 0.01) { pos += loop - p; continue; } // đúng chỗ phát lại từ đầu
      const chunk = Math.min(left, loop - p);
      const src = c.createBufferSource(), g = c.createGain();
      src.buffer = S.buffer;
      src.connect(g); g.connect(this.music);
      const end = at + chunk;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(S.vol, at + 0.025);
      if (fadeAt != null && fadeAt < end) {
        g.gain.setValueAtTime(S.vol, Math.max(at + 0.03, fadeAt));
        g.gain.linearRampToValueAtTime(0.0001, end);
      } else {
        g.gain.setValueAtTime(S.vol, Math.max(at + 0.03, end - 0.07));
        g.gain.linearRampToValueAtTime(0.0001, end);
      }
      const late = Math.max(0, c.currentTime - at); // hẹn giờ trễ (máy chậm): bắt đầu ngay, nhảy tới đúng chỗ
      src.start(at + late, S.t0 + p + late, Math.max(0.01, chunk - late) + 0.03);
      this.songLog.push({ at: at + late, off: S.t0 + p + late, anchor }); // để kiểm tra khớp phách (giữ 40 lần gần nhất)
      if (this.songLog.length > 40) this.songLog.shift();
      const item = { src, g };
      src.onended = () => { const i = this.songSrcs.indexOf(item); if (i >= 0) this.songSrcs.splice(i, 1); };
      this.songSrcs.push(item);
      pos += chunk; at += chunk; left -= chunk;
    }
  }
  _songStop(fade = 0.05) {
    if (!this.ctx) { this.songSrcs = []; return; }
    const now = this.ctx.currentTime;
    for (const { src, g } of this.songSrcs) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0.0001, now + fade);
        src.stop(now + fade + 0.02);
      } catch (e) { /* đoạn chưa bắt đầu hoặc đã dừng */ }
    }
    this.songSrcs = [];
  }
  // tiếng điểm xuyết khi nhảy theo bài của bé: tích tắc lúc đứng im, chuông đổi động tác, đếm 3-2-1, "ta-da"
  _songDeco(show, step, at, sd) {
    const beat = step / 2, off = step % 2 === 1;
    const s = show.secs.find((x) => beat >= x.b0 && beat < x.b1);
    if (!s || off) return;
    const lb = beat - s.b0, o = this.music, dl = Math.max(0, at - this.ctx.currentTime);
    const T = (m, dur, type, vol) => this.tone(mtof(m), dur, { type, vol, delay: dl, out: o, attack: 0.008 });
    if (s.type === 'freeze') { if (lb >= 1) this.tone(1250, 0.05, { type: 'triangle', vol: 0.07, delay: dl, out: o }); return; }
    const cue = danceCue(s, lb);
    if (cue) { T(88, 0.18, 'triangle', 0.12); T(cue === 2 ? 95 : 91, 0.22, 'triangle', 0.1); if (cue === 2) T(100, 0.3, 'triangle', 0.09); return; }
    if (s.type === 'pose' && lb === 3) for (const k of [0, 4, 7, 12]) T(72 + k, sd * 5, 'triangle', 0.08);
  }

  // ---- Nghe thử nhịp: phát bài từ một phách, kèm tiếng "tích" mỗi phách (phách đầu ô nhịp cao hơn) ----
  // grid: { t0, period }; trả về hàm đổi giờ âm thanh → thời gian trong bài
  previewSong(buffer, grid, { from = grid.t0, vol = 0.8, ticks = true } = {}) {
    this.stopPreview();
    if (!this.ctx) return null;
    const c = this.ctx, at = c.currentTime + 0.08;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buffer; src.connect(g); g.connect(this.music);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.05);
    src.start(at, from);
    const P = { src, g, at, from, grid: { ...grid }, ticks, next: 0, timer: null };
    P.tick = () => {
      if (this.prev !== P) return;
      const songNow = P.from + (c.currentTime - P.at);
      if (songNow > buffer.duration + 0.5) { clearInterval(P.timer); return; }
      const { t0, period } = P.grid;
      let k = Math.max(P.next, Math.ceil((songNow - t0) / period));
      for (; t0 + k * period < songNow + 0.35; k++) {
        const t = t0 + k * period, when = P.at + (t - P.from);
        if (P.ticks && when >= c.currentTime - 0.005) this.tone(((k % 4) + 4) % 4 === 0 ? 1760 : 1320, 0.05, { type: 'square', vol: 0.06, delay: when - c.currentTime, out: this.sfx });
      }
      P.next = k;
    };
    P.timer = setInterval(P.tick, 60);
    P.tick();
    this.prev = P;
    const lat = (c.outputLatency || c.baseLatency || 0);
    return () => P.from + (c.currentTime - P.at) - lat; // thời gian bài đang nghe thấy
  }
  // đổi lưới phách khi đang nghe thử (nhanh gấp đôi / chậm một nửa / lệch nửa phách / gõ nhịp)
  previewGrid(grid) { if (this.prev) { this.prev.grid = { ...grid }; this.prev.next = 0; } }
  previewTicks(on) { if (this.prev) this.prev.ticks = on; }
  stopPreview() {
    const P = this.prev;
    if (!P) return;
    this.prev = null;
    clearInterval(P.timer);
    try { const now = this.ctx.currentTime; P.g.gain.cancelScheduledValues(now); P.g.gain.setValueAtTime(P.g.gain.value, now); P.g.gain.linearRampToValueAtTime(0.0001, now + 0.08); P.src.stop(now + 0.1); } catch (e) { /* đã dừng */ }
  }
  // tạm dừng / chơi tiếp: neo lại đồng hồ ở lần gọi danceTick sau
  danceResync() { if (this.dance) this.dance.anchor = null; }

  _danceStep(show, step, at, sd) {
    const beat = step / 2, off = step % 2 === 1;
    const s = show.secs.find((x) => beat >= x.b0 && beat < x.b1);
    if (!s) return;
    const lb = beat - s.b0, bib = Math.floor(beat) % 4; // phách trong ô nhịp
    const bar = Math.floor(beat / 4) % 4;
    const root = [48, 45, 41, 43][bar], minor = bar === 1;
    const chord = [0, minor ? 3 : 4, 7];
    const o = this.music, now = this.ctx.currentTime, dl = Math.max(0, at - now);
    const T = (m, dur, type, vol) => this.tone(mtof(m), dur, { type, vol, delay: dl, out: o, attack: 0.008 });
    const kick = () => this.tone(150, 0.16, { vol: 0.34, slide: -105, delay: dl, out: o });
    const clap = () => { this.noise(0.13, { vol: 0.13, freq: 1500, q: 0.7, delay: dl, out: o }); this.noise(0.08, { vol: 0.06, freq: 2400, q: 0.9, delay: dl + 0.012, out: o }); };
    const hat = (v = 0.05) => this.noise(0.045, { vol: v, freq: 8000, q: 0.8, delay: dl, out: o, type: 'highpass' });
    if (s.type === 'freeze') { // nhạc dừng: chỉ còn tiếng tích tắc nhẹ mỗi phách
      if (!off && lb >= 1) this.tone(1250, 0.05, { type: 'triangle', vol: 0.05, delay: dl, out: o });
      return;
    }
    if (s.type === 'intro') {
      if (lb < 4) {
        if (step % 8 === 0) for (const k of chord) T(root + 12 + k, sd * 7, 'sine', 0.07);
        if (!off) T([72, 76, 79, 84][Math.floor(lb)], sd * 1.5, 'triangle', 0.08);
      } else {
        if (!off) kick();
        else hat(0.04);
        if (!off) T(60 + [0, 4, 7, 12][Math.floor(lb) - 4], sd * 1.2, 'triangle', 0.1);
      }
      return;
    }
    if (s.type === 'pose') {
      if (!off && (bib === 0 || bib === 2 || bib === 3)) {
        for (const k of [0, 4, 7, 12]) T(60 + k + (bib === 3 ? 12 : 0), bib === 3 ? sd * 5 : sd * 1.4, 'triangle', 0.09);
        kick();
        this.noise(bib === 3 ? 1.2 : 0.3, { vol: 0.08, freq: 6000, q: 0.5, delay: dl, out: o, type: 'highpass' });
      }
      return;
    }
    // trống: bass drum mỗi phách, vỗ tay phách 2 & 4, chũm choẹ nhịp lẻ
    if (!off) kick();
    if (!off && (bib === 1 || bib === 3)) clap();
    if (off) hat(bib === 3 ? 0.08 : 0.05);
    if (s.type === 'free') {
      T(root + (off ? 12 : 0), sd * 0.9, 'triangle', 0.2); // bass nảy quãng tám
      if (off && (bib === 1 || bib === 3)) for (const k of chord) T(root + 24 + k, sd * 0.6, 'triangle', 0.045);
      const MEL = [76, 0, 79, 0, 81, 79, 76, 0, 72, 0, 76, 0, 79, 76, 72, 0, 74, 0, 77, 0, 81, 77, 74, 72, 74, 0, 79, 0, 83, 81, 79, 0];
      const m = MEL[step % 32];
      if (m) { T(m, sd * 0.85, 'triangle', 0.11); T(m + 12, sd * 0.5, 'sine', 0.03); }
    } else if (s.type === 'follow' || s.type === 'memo') {
      if (!off) T(root, sd * 1.6, 'triangle', 0.2);
      const MEL = [84, 0, 0, 0, 0, 0, 79, 0, 81, 0, 0, 0, 0, 0, 76, 0, 77, 0, 0, 0, 81, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0];
      const m = MEL[step % 32];
      if (m) T(m, sd * 1.4, 'sine', 0.09);
      const cue = off ? 0 : danceCue(s, lb);
      if (cue) { T(88, 0.18, 'triangle', 0.1); T(cue === 2 ? 95 : 91, 0.22, 'triangle', 0.08); if (cue === 2) T(100, 0.3, 'triangle', 0.07); } // chuông báo động tác mới / tới lượt bé
    }
  }

  setMusic(on) { this.musicOn = on; }
  setSfx(on) { this.sfxOn = on; }
}
