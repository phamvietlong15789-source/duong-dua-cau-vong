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
  menu: {
    bpm: 104,
    melody: [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 79, 74, 0, 71, 74, 0, 69, 0, 72, 76, 0, 72, 69, 0, 72, 0, 77, 72, 0, 74, 76, 0],
    bass: [48, 43, 45, 41],
    lead: 'triangle', leadVol: 0.12, drums: false,
  },
};

export class Sound {
  constructor() {
    this.ctx = null; this.sfxOn = true; this.musicOn = true; this.song = null; this.timer = null; this.noiseBuf = null;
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
  }

  setMusic(on) { this.musicOn = on; }
  setSfx(on) { this.sfxOn = on; }
}
