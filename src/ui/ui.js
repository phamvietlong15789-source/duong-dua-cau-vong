// Quản lý màn hình, di chuyển tiêu điểm bằng remote/phím mũi tên, bấm bằng chuột / chạm màn hình
// (bản 2.4: bỏ con trỏ bàn tay chọn nút bằng camera — dễ bấm nhầm, rối mắt)
import { mountIcons } from './icons.js';

export class UI {
  constructor({ onAct, sound }) {
    this.onAct = onAct;
    this.sound = sound;
    this.screens = {};
    for (const s of document.querySelectorAll('.screen')) this.screens[s.id.replace('s-', '')] = s;
    this.cur = 'loading';
    this.focusEl = null;
    this.toastEl = document.getElementById('toast');
    mountIcons();
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act], .seg button');
      if (!el || el.disabled) return;
      this.sound.unlock();
      this._fire(el);
    });
    document.addEventListener('pointermove', () => document.body.classList.remove('kbd'), { passive: true });
  }

  _fire(el) {
    this.sound.unlock();
    if (el.closest('.seg')) { this.onAct('seg', el); this.sound.play('select'); return; }
    this.sound.play('select');
    this.onAct(el.dataset.act, el);
  }

  show(name, { focus } = {}) {
    for (const k in this.screens) this.screens[k].classList.toggle('show', k === name);
    this.cur = name;
    document.body.dataset.screen = name;
    const first = (focus && this.screens[name].querySelector(focus)) || this.focusables()[0];
    this.setFocus(first || null, false);
  }

  focusables() {
    const root = this.screens[this.cur];
    if (!root) return [];
    const modal = root.querySelector('.modal:not([hidden])');
    const scope = modal || root;
    return [...scope.querySelectorAll('[data-act], .seg button')].filter((el) => !el.disabled && el.offsetParent !== null);
  }

  setFocus(el, sound = true) {
    if (this.focusEl) this.focusEl.classList.remove('focus');
    this.focusEl = el;
    if (el) {
      el.classList.add('focus');
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
      if (sound) this.sound.play('move');
      if (this.onFocus) this.onFocus(el);
    }
  }

  // Điều hướng không gian: chọn nút gần nhất theo hướng mũi tên
  move(dir) {
    document.body.classList.add('kbd');
    const list = this.focusables();
    if (!list.length) return;
    const cur = list.includes(this.focusEl) ? this.focusEl : null;
    if (!cur) { this.setFocus(list[0]); return; }
    const r0 = cur.getBoundingClientRect();
    const c0 = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 };
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    let best = null, bestScore = Infinity;
    for (const el of list) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - c0.x, dy = r.top + r.height / 2 - c0.y;
      const along = dx * v[0] + dy * v[1];
      if (along <= 4) continue;
      const across = Math.abs(dx * v[1] - dy * v[0]);
      const score = along + across * 2.2;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) this.setFocus(best);
  }

  activate() {
    if (this.focusEl && this.focusables().includes(this.focusEl)) this._fire(this.focusEl);
  }

  toast(text, ms = 2600) {
    const t = this.toastEl;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove('show'), ms);
  }
}
