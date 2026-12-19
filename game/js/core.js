/* Xưởng Nhỏ - core: canvas, loop, input, audio, UI helpers, save */
(() => {
  'use strict';
  const G = window.G = {};
  G.W = 1280; G.H = 720; G.time = 0;
  G.FONT = '"Be Vietnam Pro","Segoe UI",system-ui,sans-serif';

  // ---------- utils ----------
  G.$ = (s, r = document) => r.querySelector(s);
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  G.ease = {
    inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: t => 1 - Math.pow(1 - t, 3),
    back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  };
  G.rng = seed => {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  G.pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
  G.shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  G.money = v => Math.round(v).toLocaleString('vi-VN') + 'đ';

  // ---------- colors ----------
  G.hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  G.rgb2hex = c => '#' + c.map(v => G.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  G.shade = (hex, amt) => { const c = G.hex2rgb(hex), t = amt < 0 ? 0 : 255, p = Math.abs(amt); return G.rgb2hex(c.map(v => v + (t - v) * p)); };
  G.mixHex = (a, b, t) => { const A = G.hex2rgb(a), B = G.hex2rgb(b); return G.rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
  G.rgba = (hex, a) => { const c = G.hex2rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  // subtractive-ish paint mixing: weighted geometric mean of reflectance
  G.mixPaint = list => {
    let tw = 0; const acc = [0, 0, 0];
    for (const { hex, w } of list) {
      if (w <= 0) continue;
      const c = G.hex2rgb(hex);
      for (let i = 0; i < 3; i++) acc[i] += w * Math.log(Math.max(0.02, c[i] / 255));
      tw += w;
    }
    if (!tw) return null;
    return G.rgb2hex(acc.map(v => Math.exp(v / tw) * 255));
  };
  G.lab = hex => {
    const c = G.hex2rgb(hex).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    const x = (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047;
    const y = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
    const z = (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883;
    const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  };
  G.deltaE = (a, b) => { const A = G.lab(a), B = G.lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  G.colorMatch = (a, b, k = 2.4) => G.clamp(Math.round(100 - G.deltaE(a, b) * k), 0, 100);

  // polyline resample -> points with normals
  G.resample = (pts, step) => {
    const segs = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
    const n = Math.max(2, Math.round(total / step) + 1), out = [];
    for (let k = 0; k < n; k++) {
      let d = (total * k) / (n - 1), i = 0;
      while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
      const t = segs[i] ? Math.min(1, d / segs[i]) : 0;
      const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
      out.push({ x: ax + dx * t, y: ay + dy * t, nx: -dy / L, ny: dx / L });
    }
    return out;
  };

  // ---------- canvas ----------
  const stage = document.getElementById('stage');
  const canvas = (G.canvas = document.getElementById('game'));
  const ctx = (G.ctx = canvas.getContext('2d'));
  G.pix = 1;
  function fit() {
    const s = Math.min(window.innerWidth / G.W, window.innerHeight / G.H);
    G.scale = s;
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
    const dpr = window.devicePixelRatio || 1;
    G.pix = Math.min(2.5, Math.max(1, s * dpr));
    canvas.width = Math.round(G.W * G.pix);
    canvas.height = Math.round(G.H * G.pix);
  }
  window.addEventListener('resize', fit);
  fit();
  G.base = () => ctx.setTransform(G.pix, 0, 0, G.pix, 0, 0);
  G.cursor = c => { if (canvas.style.cursor !== c) canvas.style.cursor = c; };

  // ---------- input ----------
  G.pointer = { x: 0, y: 0, down: false };
  const pt = e => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * G.W, ((e.clientY - r.top) / r.height) * G.H]; };
  canvas.addEventListener('pointerdown', e => {
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    const [x, y] = pt(e); G.pointer = { x, y, down: true };
    G.audio.unlock();
    if (G.scene && G.scene.down && !G.fade.dir) G.scene.down(x, y, e);
  });
  canvas.addEventListener('pointermove', e => {
    const [x, y] = pt(e); G.pointer.x = x; G.pointer.y = y;
    if (G.scene && G.scene.move) G.scene.move(x, y, e);
  });
  const up = e => { const [x, y] = pt(e); G.pointer.down = false; if (G.scene && G.scene.up) G.scene.up(x, y, e); };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- audio (synth) ----------
  const AU = (G.audio = { ctx: null, on: localStorage.getItem('tvv_sound') !== '0', master: null, noise: null });
  AU.unlock = () => { getAC(); if (G.music) G.music.start(); };
  function getAC() {
    if (!AU.on) return null;
    if (!AU.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      const a = (AU.ctx = new C());
      AU.master = a.createGain(); AU.master.gain.value = 0.55; AU.master.connect(a.destination);
      const len = a.sampleRate; const b = a.createBuffer(1, len, a.sampleRate); const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      AU.noise = b;
    }
    if (AU.ctx.state === 'suspended') AU.ctx.resume();
    return AU.ctx;
  }
  function tone(f, dur, type = 'sine', vol = 0.2, when = 0, slide = null) {
    const a = getAC(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.2, freq = 2000, type = 'bandpass', when = 0, q = 1) {
    const a = getAC(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = AU.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(AU.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  G.sfx = {
    click() { tone(880, 0.06, 'triangle', 0.1); },
    bell() { tone(1318, 1.0, 'sine', 0.14); tone(1760, 0.9, 'sine', 0.09, 0.13); },
    cash() { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.25, 'triangle', 0.11, i * 0.06)); noise(0.12, 0.08, 6000, 'highpass'); },
    stitch() { tone(520 + Math.random() * 120, 0.05, 'square', 0.04); noise(0.04, 0.07, 4000); },
    snap() { noise(0.25, 0.25, 1500); tone(320, 0.2, 'sawtooth', 0.07, 0, 80); },
    scrub(v) { noise(0.09, 0.04 + 0.12 * v, 2200 + Math.random() * 1800, 'bandpass', 0, 0.8); },
    drop() { tone(520, 0.14, 'sine', 0.12, 0, 1150); },
    squeeze() { noise(0.25, 0.1, 450, 'lowpass'); },
    pop() { tone(420, 0.09, 'sine', 0.14, 0, 900); },
    success() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, i * 0.09)); },
    fail() { tone(300, 0.25, 'triangle', 0.12, 0, 190); },
    whoosh() { noise(0.45, 0.06, 700, 'bandpass', 0, 0.6); },
    step() { noise(0.05, 0.04, 260, 'lowpass'); },
    printer() { tone(200 + Math.random() * 90, 0.08, 'square', 0.02); },
    paint() { noise(0.1, 0.05, 900, 'lowpass'); },
    clack() { tone(180, 0.08, 'triangle', 0.12); noise(0.05, 0.08, 1200); },
    blip(p = 1) { tone((260 + Math.random() * 120) * p, 0.05, 'square', 0.025); },
  };

  // ---------- forms of address ----------
  // every customer always calls themself the same way (lines are written with "mình"/"tôi") and always calls the player "tiệm";
  // the player's buttons call the customer by their role ("bạn" in a label becomes "chị", "bà", ...)
  const PRON = { 'chị': ['chị', 'chị'], 'anh': ['anh', 'anh'], 'bà': ['bà', 'bà'], 'ông': ['ông', 'ông'], 'chú': ['chú', 'chú'], 'cô': ['cô', 'cô'], 'bác': ['bác', 'bác'] };
  G.pron = name => {
    const c = (G.CUSTOMERS || []).find(q => q.name === name);
    if (c && c.self) return { self: c.self, call: c.call || 'bạn' };
    const p = PRON[String(name || '').split(' ')[0].toLowerCase()];
    return p ? { self: p[0], call: p[1] } : { self: 'mình', call: 'bạn' };
  };
  const cap = (w, s) => (w[0] === w[0].toUpperCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const NOL = '(?<![\\p{L}])', NOR = '(?![\\p{L}])';
  const RE_SELF = new RegExp(`${NOL}(mình|tôi)${NOR}`, 'giu'), RE_YOU = new RegExp(`${NOL}(bạn)${NOR}(?! bè)`, 'giu');
  G.voice = (name, text) => { if (!text || !name) return text; const p = G.pron(name); return p.self === 'mình' ? text.replace(RE_SELF, w => cap(w, 'mình')) : text.replace(RE_SELF, w => cap(w, p.self)); };
  G.callIn = (name, label) => { if (!label || !name) return label; const p = G.pron(name); return label.replace(RE_YOU, w => cap(w, p.call)); };

  // ---------- dialogue box (typewriter, Good Pizza style) ----------
  G.dialog = {
    el: null, tm: null, typing: false,
    open(o) {
      if (o.name && !o.raw) { o = { ...o, text: G.voice(o.name, o.text), options: o.options.map(op => ({ ...op, label: G.callIn(o.name, op.label) })) }; }
      const stg = document.getElementById('stage');
      if (!this.el) { this.el = document.createElement('div'); this.el.id = 'dialog'; stg.appendChild(this.el); }
      const el = this.el; el.className = 'show'; stg.classList.add('dlg-open');
      el.innerHTML = `<div class="dlg-por"></div><div class="dlg-box"><div class="dlg-name">${o.name}${o.role ? `<small>${o.role}</small>` : ''}</div>${o.extra ? `<div class="dlg-extra">${o.extra}</div>` : ''}<div class="dlg-text"></div><div class="dlg-opts"></div></div>`;
      if (o.look) el.querySelector('.dlg-por').appendChild(G.art.portrait(o.look));
      const tEl = el.querySelector('.dlg-text'), opts = el.querySelector('.dlg-opts');
      const plain = o.text.replace(/<[^>]+>/g, '');
      let i = 0; clearInterval(this.tm); this.typing = true;
      const done = () => {
        clearInterval(this.tm); this.typing = false; tEl.innerHTML = o.text;
        opts.innerHTML = o.options.map(op => `<button id="${op.id}" class="${op.cls || ''}">${op.label}</button>`).join('');
        o.options.forEach(op => (opts.querySelector('#' + op.id).onclick = () => op.fn()));
      };
      this.tm = setInterval(() => { i += 2; tEl.textContent = plain.slice(0, i); if (i % 6 === 0) G.sfx.blip(o.pitch || 1); if (i >= plain.length) done(); }, 28);
      el.querySelector('.dlg-box').onclick = e => { if (this.typing && !e.target.closest('button')) done(); };
    },
    close() { if (!this.el) return; clearInterval(this.tm); this.typing = false; this.el.className = ''; this.el.innerHTML = ''; document.getElementById('stage').classList.remove('dlg-open'); },
    get isOpen() { return !!(this.el && this.el.className === 'show'); },
  };

  // ---------- UI helpers ----------
  const uiScene = document.getElementById('ui-scene');
  const modal = document.getElementById('modal');
  const toastEl = document.getElementById('toast');
  G.ui = {
    clear() { uiScene.innerHTML = ''; },
    el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
    add(html) { const e = G.ui.el(html); uiScene.appendChild(e); return e; },
    laptop(inner, url) {
      let card = modal.querySelector('.card.laptop');
      if (!card) {
        card = G.ui.modal('<div class="lap"><div class="lap-screen"><div class="br-bar"><span class="br-dots"><i></i><i></i><i></i></span><span class="br-url"></span><button id="lClose" class="br-x" aria-label="Đóng">×</button></div><div class="br-page"></div></div><div class="lap-base"></div></div>', 'laptop');
        card.querySelector('#lClose').onclick = () => G.ui.closeModal();
      }
      card.querySelector('.br-url').textContent = url;
      const page = card.querySelector('.br-page');
      page.innerHTML = inner;
      page.scrollTop = 0;
      return card;
    },
    modal(html, cls = '') { modal.innerHTML = `<div class="card ${cls}">${html}</div>`; modal.classList.add('show'); return modal.firstElementChild; },
    closeModal() { modal.classList.remove('show'); modal.innerHTML = ''; },
    get modalOpen() { return modal.classList.contains('show'); },
    toast(msg, kind = '') {
      const d = document.createElement('div'); d.className = 'toast ' + kind; d.innerHTML = msg; toastEl.appendChild(d);
      setTimeout(() => d.classList.add('out'), 2800); setTimeout(() => d.remove(), 3400);
    },
    float(text, x, y, color = '#2f7d4f') {
      const d = document.createElement('div'); d.className = 'floater'; d.textContent = text;
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = color; stage.appendChild(d);
      setTimeout(() => d.remove(), 1600);
    },
  };
  document.getElementById('stage').addEventListener('click', e => {
    const b = e.target.closest('button'); if (b && !b.disabled) G.sfx.click();
  }, true);

  // ---------- HUD ----------
  const hudEl = document.getElementById('hud');
  G.hud = {
    visible: false,
    show(v) { G.hud.visible = v; G.hud.render(); },
    render() {
      if (!G.hud.visible || !G.state) { hudEl.innerHTML = ''; return; }
      const s = G.state, n = Math.round(s.rep);
      let stars = ''; for (let i = 1; i <= 5; i++) stars += i <= n ? '★' : '☆';
      hudEl.innerHTML = `<div class="hud-l"><div class="brand">Xưởng Nhỏ</div>
        <div class="chip"><span class="lbl">Ngày</span><b>${s.day}</b></div>
        <div class="chip"><span class="lbl">Tiền</span><b id="hudMoney">${G.money(s.money)}</b></div>
        <div class="chip"><span class="lbl">Uy tín</span><b class="stars">${stars}</b></div>${G.career ? G.career.chip() : ''}</div>
        <div class="hud-r"><button class="chipbtn jour ${G.journal && G.journal.unread ? 'dot' : ''}" id="hJour">Nhật ký</button><button class="chipbtn" id="hSearch">Tra cứu</button><button class="chipbtn" id="hMus">${G.music.on ? 'Nhạc: Bật' : 'Nhạc: Tắt'}</button><button class="chipbtn" id="hSnd">${AU.on ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</button><button class="chipbtn" id="hMenu">Menu</button></div>`;
      hudEl.querySelector('#hSnd').onclick = () => { AU.on = !AU.on; localStorage.setItem('tvv_sound', AU.on ? '1' : '0'); if (!AU.on) { G.music.stop(); if (AU.ctx) AU.ctx.suspend(); } else { getAC(); G.music.start(); } G.hud.render(); };
      hudEl.querySelector('#hJour').onclick = () => G.journal.open(0);
      hudEl.querySelector('#hSearch').onclick = () => G.search.open();
      hudEl.querySelector('#hMus').onclick = () => { G.music.on = !G.music.on; localStorage.setItem('tvv_music', G.music.on ? '1' : '0'); if (G.music.on) G.music.start(); else G.music.stop(); G.hud.render(); };
      hudEl.querySelector('#hMenu').onclick = () => {
        const m = G.ui.modal(`<h2>Tạm dừng</h2><p>Tiền và vật tư đã được lưu. Các đơn đang làm dở trong ngày sẽ bắt đầu lại khi bạn quay lại.</p><div class="row"><button id="mBack">Chơi tiếp</button><button class="primary" id="mMenu">Về màn hình chính</button></div>`);
        m.querySelector('#mBack').onclick = () => G.ui.closeModal();
        m.querySelector('#mMenu').onclick = () => { G.save(); G.ui.closeModal(); G.dayState = null; G.transition(() => G.setScene(G.Menu)); };
      };
    },
  };

  // ---------- scenes & loop ----------
  G.scene = null;
  G.setScene = (s, args) => {
    if (G.scene && G.scene.exit) G.scene.exit();
    G.scene = s; G.ui.clear(); G.ui.closeModal(); G.dialog.close(); G.cursor('default');
    if (s.enter) s.enter(args || {});
  };
  G.fade = { a: 0, dir: 0, cb: null };
  // A visible button can be clicked while the new scene is fading in.
  // Only reject a transition if another scene change is still pending.
  G.transition = cb => { if (G.fade.dir === 1) return; G.fade.dir = 1; G.fade.cb = cb; };
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; G.time += dt;
    G.base(); ctx.clearRect(0, 0, G.W, G.H);
    if (G.scene) { if (G.scene.update) G.scene.update(dt); G.base(); G.scene.draw(ctx); }
    const F = G.fade;
    if (F.dir === 1) { F.a += dt * 4; if (F.a >= 1) { F.a = 1; const cb = F.cb; F.cb = null; F.dir = -1; if (cb) cb(); } }
    else if (F.dir === -1) { F.a -= dt * 3; if (F.a <= 0) { F.a = 0; F.dir = 0; } }
    if (F.a > 0) { G.base(); ctx.fillStyle = `rgba(26,17,10,${F.a})`; ctx.fillRect(0, 0, G.W, G.H); }
    requestAnimationFrame(frame);
  }
  G.start = () => requestAnimationFrame(frame);

  // ---------- save ----------
  G.newState = () => ({
    money: 150000, rep: 3, day: 1,
    supplies: { soap: 3, degreaser: 1, alcohol: 1, glue_shoe: 1, glue_502: 2 },
    threads: ['navy', 'black', 'white'], filaments: ['black', 'white'],
    stats: { jobs: 0, totalQ: 0, earned: 0 }, tut: {}, upg: {}, mem: {},
  });

  // ---------- playtest telemetry ----------
  G.log = (type, data = {}) => {
    try {
      const L = JSON.parse(localStorage.getItem('tvv_log') || '[]');
      L.push({ time: new Date().toISOString(), day: G.state ? G.state.day : 0, type, ...data });
      localStorage.setItem('tvv_log', JSON.stringify(L.slice(-3000)));
    } catch (_) {}
  };
  G.logRows = () => { try { return JSON.parse(localStorage.getItem('tvv_log') || '[]'); } catch (_) { return []; } };
  G.exportLog = () => {
    const rows = G.logRows(); if (!rows.length) return false;
    const keys = [...new Set(rows.flatMap(r => Object.keys(r)))];
    const esc = v => (v == null ? '' : /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
    const csv = '﻿' + [keys.join(','), ...rows.map(r => keys.map(k => esc(r[k])).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'playtest_xuong_nho.csv'; document.body.appendChild(a); a.click(); a.remove();
    return true;
  };

  // ---------- background music (procedural lo-fi) ----------
  const MU = (G.music = { on: localStorage.getItem('tvv_music') !== '0', timer: null, step: 0, next: 0, bus: null });
  const CH = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]];
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function mnote(m, t, dur, type, vol) {
    const a = AU.ctx, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = type; o.frequency.value = mf(m); f.type = 'lowpass'; f.frequency.value = 1800;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(MU.bus); o.start(t); o.stop(t + dur + 0.05);
  }
  function mhat(t, vol) {
    const a = AU.ctx, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(MU.bus); s.start(t, Math.random() * 0.5); s.stop(t + 0.08);
  }
  function msched() {
    const a = AU.ctx; if (!a || !AU.on || !MU.on) return;
    while (MU.next < a.currentTime + 0.35) {
      const s = MU.step, t = MU.next, ch = CH[Math.floor(s / 8) % 4], beat = s % 8;
      if (beat === 0) { ch.forEach(n => mnote(n, t, 2.9, 'triangle', 0.035)); mnote(ch[0] - 12, t, 1.4, 'sine', 0.11); }
      if (beat === 4) mnote(ch[0] - 12, t, 1.2, 'sine', 0.08);
      if (beat % 2 === 1 && Math.random() < 0.55) mnote(ch[(beat * 3) % 4] + 12, t, 0.6, 'sine', 0.028);
      if (beat % 2 === 0) mhat(t, beat % 4 === 2 ? 0.03 : 0.015);
      MU.step++; MU.next += 0.375;
    }
  }
  MU.start = () => {
    if (MU.timer || !AU.on || !MU.on) return;
    const a = getAC(); if (!a) return;
    if (!MU.bus) { MU.bus = a.createGain(); MU.bus.gain.value = 0.5; MU.bus.connect(AU.master); }
    MU.next = a.currentTime + 0.15; MU.timer = setInterval(msched, 100);
  };
  MU.stop = () => { clearInterval(MU.timer); MU.timer = null; };
  G.save = () => { if (G.state && !G.state.demo) localStorage.setItem('tvv_save', JSON.stringify(G.state)); };
  G.load = () => { try { const s = JSON.parse(localStorage.getItem('tvv_save')); if (s && s.money != null) { s.upg = s.upg || {}; s.tut = s.tut || {}; s.mem = s.mem || {}; return s; } } catch (_) {} return null; };
  G.has = k => !!(G.state && G.state.upg && G.state.upg[k]);
  G.tutorial = (key, msg) => { if (!G.state || G.state.tut[key]) return; G.state.tut[key] = 1; G.ui.toast(msg, 'tip'); };
})();
