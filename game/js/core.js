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
  const ctx = (G.ctx = canvas.getContext('2d', { alpha: false }));
  G.pix = 1; G.quality = 1;
  function fit() {
    const s = Math.min(window.innerWidth / G.W, window.innerHeight / G.H);
    G.scale = s;
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
    const dpr = window.devicePixelRatio || 1;
    G.pix = Math.max(0.6, Math.min(1.75, Math.max(1, s * dpr)) * G.quality);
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
      if (!page.querySelector('.mart, .desk')) G.ui.paged(page);
      return card;
    },
    modal(html, cls = '') {
      modal.innerHTML = `<div class="card ${cls}">${html}</div>`; modal.classList.add('show');
      const card = modal.firstElementChild;
      if (!/journal|laptop|packCard|store/.test(cls) && card.offsetHeight > 660) {
        // too tall: title and buttons stay, the middle is split into pages
        const kids = [...card.children], body = kids.filter((k, i) => !(k.matches('h2, .storeh, .tabs') && i < 2) && !(k.matches('.row') && i === kids.length - 1));
        const box = document.createElement('div'); box.className = 'pgbox'; body[0].before(box); box.append(...body);
        G.ui.paged(box, 660 - (card.offsetHeight - box.offsetHeight));
      }
      return card;
    },
    // No scrollbars in this game: a list that does not fit is turned page by page (arrows, dots, mouse wheel, arrow keys).
    // Only whole items are shown, a heading stays with what follows it.
    paged(box, height = box.clientHeight, start = 0) {
      const KEEP = '.tn-top, .tn-meta, .jintro, .pgbar', LIST = '.jgrid, .jcolors, .jdict, .jstories, .slist, .cardwall, .jfinds, .jsau, .jsnds', BAR = 42;
      const cs = getComputedStyle(box), padT = parseFloat(cs.paddingTop), padB = parseFloat(cs.paddingBottom);
      const pg = (box._pg = { at: start, pages: [] });
      const topOf = b => { let y = 0; while (b && b !== box) { y += b.offsetTop; b = b.offsetParent; } return y; };
      const items = (el, max) => [...el.children].flatMap(k => k.matches(KEEP) ? [] : k.matches(LIST) || (k.offsetHeight > max && k.children.length) ? items(k, max) : [k]);
      let all = [], bar = null, last = 0;
      box.classList.add('paged');
      pg.show = n => {
        pg.at = G.clamp(n, 0, Math.max(0, pg.pages.length - 1));
        const on = new Set(pg.pages[pg.at]); all.forEach(b => b.classList.toggle('pg-off', !on.has(b)));
        if (!bar) return;
        bar.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i === pg.at));
        bar.firstElementChild.disabled = !pg.at; bar.lastElementChild.disabled = pg.at === pg.pages.length - 1;
      };
      pg.layout = anchor => {
        const first = anchor || (pg.pages[pg.at] || [])[0];
        all.forEach(b => b.classList.remove('pg-off')); if (bar) bar.remove(); bar = null; box.style.minHeight = '';
        all = items(box, height - padT - padB - BAR).filter(b => b.offsetHeight);
        pg.pages = [all]; if (!all.length) return;
        const rows = [];
        all.forEach(b => {
          const t = topOf(b), e = t + b.offsetHeight, r = rows[rows.length - 1];
          if (r && (Math.abs(r.t - t) < 5 || b.matches('.jlegend'))) { r.list.push(b); r.e = Math.max(r.e, e); } else rows.push({ t, e, list: [b] });
        });
        const top = rows[0].t;
        if (rows[rows.length - 1].e <= height - padB + 1) { pg.show(0); return; }
        const room = height - padB - BAR - top; let cur = []; pg.pages = [];
        rows.forEach(r => {
          if (cur.length && r.e - cur[0].t > room) {
            const head = cur.length > 1 && cur[cur.length - 1].list[0].matches('h2, h3, h4') ? [cur.pop()] : [];
            pg.pages.push(cur.flatMap(q => q.list)); cur = head;
          }
          cur.push(r);
        });
        pg.pages.push(cur.flatMap(q => q.list));
        box.style.minHeight = height + 'px';
        bar = G.ui.el(`<div class="pgbar"><button aria-label="Trang trước">‹</button><span>${pg.pages.map((_, i) => `<i data-p="${i}"></i>`).join('')}</span><button aria-label="Trang sau">›</button></div>`);
        bar.firstElementChild.onclick = () => pg.show(pg.at - 1); bar.lastElementChild.onclick = () => pg.show(pg.at + 1);
        bar.querySelectorAll('i').forEach(d => (d.onclick = () => pg.show(+d.dataset.p)));
        box.append(bar);
        const k = first ? pg.pages.findIndex(q => q.includes(first)) : pg.at;
        pg.show(k < 0 ? pg.at : k);
      };
      box.addEventListener('wheel', e => { if (!bar) return; e.preventDefault(); if (Math.abs(e.deltaY) < 4 || e.timeStamp - last < 260) return; last = e.timeStamp; pg.show(pg.at + Math.sign(e.deltaY)); }, { passive: false });
      box.addEventListener('toggle', e => pg.layout(all.find(b => b.contains(e.target) && !b.classList.contains('pg-off'))), true);
      box.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => box.isConnected && pg.layout(), { once: true }); });
      pg.layout();
      return pg;
    },
    // a number with − and + buttons (hold to go on); the hidden input fires "input" like a slider would
    stepper: (id, out, min, max, step, val) => `<span class="stepper"><button data-s="-1" aria-label="Giảm">−</button><b id="${out}">${(+val).toFixed(1)}</b><button data-s="1" aria-label="Tăng">+</button><input type="hidden" id="${id}" data-min="${min}" data-max="${max}" data-step="${step}" value="${val}"></span>`,
    closeModal() { modal.classList.remove('show'); modal.innerHTML = ''; },
    get modalOpen() { return modal.classList.contains('show'); },
    toast(msg, kind = '') {
      while (toastEl.children.length > 2) toastEl.firstChild.remove(); // never a wall of messages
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

  let hold = 0;
  const stepBy = b => {
    const i = b.parentNode.querySelector('input'), v = G.clamp(+(+i.value + b.dataset.s * i.dataset.step).toFixed(2), +i.dataset.min, +i.dataset.max);
    if (v !== +i.value) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }
  };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.stepper button'); if (!b || e.button) return;
    const more = () => { if (!b.isConnected) return; stepBy(b); hold = setTimeout(more, 70); };
    stepBy(b); clearTimeout(hold); hold = setTimeout(more, 380);
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(k => window.addEventListener(k, () => clearTimeout(hold)));
  document.addEventListener('click', e => { const b = e.detail === 0 && e.target.closest('.stepper button'); if (b) stepBy(b); }); // keyboard
  document.addEventListener('keydown', e => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const bar = modal.querySelector('.pgbar'); if (bar) bar.parentNode._pg.show(bar.parentNode._pg.at + (e.key === 'ArrowRight' ? 1 : -1));
  });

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
        <div class="hud-r"><button class="chipbtn jour ${G.journal && G.journal.unread ? 'unread' : ''}" id="hJour">Nhật ký</button><button class="chipbtn" id="hSearch">Tra cứu</button><button class="chipbtn" id="hMus">${G.music.on ? 'Nhạc: Bật' : 'Nhạc: Tắt'}</button><button class="chipbtn" id="hSnd">${G.audio.on ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</button><button class="chipbtn" id="hMenu">Menu</button></div>`;
      hudEl.querySelector('#hSnd').onclick = () => { const AU = G.audio; AU.on = !AU.on; localStorage.setItem('tvv_sound', AU.on ? '1' : '0'); if (!AU.on) { G.music.stop(); if (AU.ctx) AU.ctx.suspend(); } else { AU.get(); G.music.start(); } G.hud.render(); };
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
    requestAnimationFrame(frame); // first, so an error below costs one frame instead of freezing the game
    const gap = t - last, dt = Math.min(0.05, gap / 1000); last = t; G.time += dt;
    tuneQuality(gap);
    try { tick(dt); } catch (e) { fit(); /* also resets a half-finished canvas state */ if (!frame.err) { frame.err = true; console.error(e); G.log('error', { note: String(e && e.message) }); } }
  }
  // slow machine: draw fewer pixels instead of dropping frames
  let slow = 0, seen = 0;
  function tuneQuality(gap) {
    if (document.hidden || gap > 400) { slow = seen = 0; return; }
    seen++; if (gap > 24) slow++;
    if (seen < 150) return;
    if (slow > 70 && G.quality > 0.55) { G.quality = Math.max(0.55, G.quality - 0.2); fit(); }
    slow = seen = 0;
  }
  let shown = 0, shownPix = 0;
  function tick(dt) {
    // behind an open window the scene is blurred out of attention anyway: 12 pictures a second are enough
    if (G.ui.modalOpen && !G.fade.dir && G.scene && G.scene.update && shownPix === G.pix && G.time - shown < 0.08) { G.scene.update(dt); return; }
    shown = G.time; shownPix = G.pix;
    G.base(); ctx.clearRect(0, 0, G.W, G.H);
    if (G.scene) { if (G.scene.update) G.scene.update(dt); G.base(); G.scene.draw(ctx); }
    const F = G.fade;
    if (F.dir === 1) { F.a += dt * 4; if (F.a >= 1) { F.a = 1; const cb = F.cb; F.cb = null; F.dir = -1; if (cb) cb(); } }
    else if (F.dir === -1) { F.a -= dt * 3; if (F.a <= 0) { F.a = 0; F.dir = 0; } }
    if (F.a > 0) { G.base(); ctx.fillStyle = `rgba(26,17,10,${F.a})`; ctx.fillRect(0, 0, G.W, G.H); }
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

  G.save = () => {
    if (!G.state || G.state.demo) return;
    try { localStorage.setItem('tvv_save', JSON.stringify(G.state)); }
    catch (_) { // storage full: keep the money and stock, drop the bulky carried items
      try { localStorage.removeItem('tvv_log'); localStorage.setItem('tvv_save', JSON.stringify({ ...G.state, carry: [] })); } catch (e) { console.error(e); }
    }
  };
  G.load = () => { try { const s = JSON.parse(localStorage.getItem('tvv_save')); if (s && s.money != null) { s.upg = s.upg || {}; s.tut = s.tut || {}; s.mem = s.mem || {}; return s; } } catch (_) {} return null; };
  G.has = k => !!(G.state && G.state.upg && G.state.upg[k]);
  G.tutorial = (key, msg) => { if (!G.state || G.state.tut[key]) return; G.state.tut[key] = 1; G.ui.toast(msg, 'tip'); };
})();
