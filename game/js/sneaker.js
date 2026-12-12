/* Tiệm Vá Víu - sneaker: 4 clear steps (wash laces, scrub the yellowed sole, glue the sole, repaint the toe) */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, S = (G.sneaker = {});
  const EYES = [[345, 148], [380, 164], [415, 180], [450, 198], [485, 220], [520, 242], [550, 262]];
  const DIRTY = '#8a7354', YELLOW = '#d9b45a', MUD = '#5b3d22';
  const midsole = c => { c.beginPath(); c.moveTo(60, 364); c.lineTo(440, 372); c.lineTo(650, 378); c.quadraticCurveTo(716, 382, 732, 398); c.quadraticCurveTo(736, 414, 716, 418); c.lineTo(80, 418); c.quadraticCurveTo(56, 416, 54, 392); c.closePath(); };

  // ---------- zones ----------
  S.zones = (r, it) => {
    const rr = G.rng(Math.floor(r() * 1e6)), cells = [], tmp = A.makeCanvas(1, 1).getContext('2d');
    midsole(tmp);
    const mx = 170 + rr() * 140;
    for (let y = 364; y < 418; y += 9) for (let x = 54; x < 736; x += 9) {
      if (!tmp.isPointInPath(x + 4.5, y + 4.5)) continue;
      const yl = 0.55 + rr() * 0.35 + (y > 400 ? 0.15 : 0), md = Math.max(0, 1 - Math.hypot((x - mx) / 70, (y - 395) / 26)) * (0.8 + rr() * 0.4);
      cells.push({ x, y, y0: yl, m0: md, yl, md });
    }
    return [
      { id: 'laces', type: 'laces', task: 'laces', step: 1, label: 'Dây giày bẩn xám', dirt: 1, bbox: { x: 320, y: 120, w: 250, h: 160 }, pin: { x: 440, y: 150 }, done: false, quality: 0 },
      { id: 'scrub', type: 'scrub', task: 'scrub', step: 2, label: 'Đế ố vàng, dính bùn', cells, bbox: { x: 50, y: 350, w: 690, h: 80 }, pin: { x: mx, y: 360 }, done: false, quality: 0 },
    ];
  };
  const soleClean = z => { let a = 0, b = 0; z.cells.forEach(c => { a += c.yl + c.md; b += c.y0 + c.m0; }); return 1 - a / Math.max(0.001, b); };
  S.soleClean = soleClean;

  // ---------- overlays on the shoe ----------
  const baseDraw = G.drawZones;
  G.drawZones = (c, it) => {
    for (const z of it.zones) {
      if (z.type === 'laces' && z.dirt > 0.02) {
        c.save(); c.lineCap = 'round';
        for (let i = 0; i < EYES.length - 1; i++) { const [ex, ey] = EYES[i], [nx, ny] = EYES[i + 1]; c.strokeStyle = G.mixHex('#f6f3ec', '#a89c88', Math.min(1, z.dirt)); c.lineWidth = 5; A.line(c, ex + 2, ey - 6, nx - 2, ny - 10); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; A.line(c, ex + 2, ey - 4, nx - 2, ny - 8); }
        c.restore();
      } else if (z.type === 'scrub') {
        const sole = it.zones.find(q => q.type === 'sole'), ang = sole ? sole.open * 0.075 : 0, P = sole ? sole.pivot : [440, 370];
        for (const front of [false, true]) {
          c.save();
          if (front && ang >= 0.002) { c.translate(P[0], P[1]); c.rotate(ang); c.translate(-P[0], -P[1]); }
          midsole(c); c.clip();
          for (const q of z.cells) {
            if ((q.x >= 440) !== front) continue;
            if (q.yl > 0.02) { c.fillStyle = G.rgba(YELLOW, Math.min(0.5, q.yl * 0.42)); A.circle(c, q.x + 4.5, q.y + 4.5, 7.5); c.fill(); }
            if (q.md > 0.02) { c.fillStyle = G.rgba(MUD, Math.min(0.7, q.md * 0.6)); A.circle(c, q.x + 4.5 + ((q.y * 7) % 5) - 2, q.y + 4.5 + ((q.x * 3) % 5) - 2, 6.5); c.fill(); }
            if (q.foam > 0.05) { c.fillStyle = `rgba(255,255,255,${Math.min(0.9, q.foam)})`; A.circle(c, q.x + 4.5, q.y + 4.5, 3 + q.foam * 3); c.fill(); }
          }
          c.restore();
        }
      }
    }
    baseDraw(c, it);
  };

  // ---------- sounds ----------
  const SND = () => (G.dress && G.dress.SND) || {};

  // ===== STEP 1. LACES: pull them out, swirl them in a cup of soapy water =====
  T.laces = (b, z) => {
    const C = { x: 640, y: 420, r: 190 }, t = { ang: null, swirl: 0, fade: 0, fin: false, sT: 0, rot: 0, bubbles: [] };
    for (let i = 0; i < 26; i++) t.bubbles.push({ x: (Math.random() - 0.5) * 300, y: Math.random() * 200, r: 2 + Math.random() * 6, s: 20 + Math.random() * 40 });
    const S0 = w => b.toScreen(w.x, w.y);
    function finish() { if (t.fin) return; t.fin = true; G.sfx.success(); setTimeout(() => b.finishTask(100 - z.dirt * 100, 'Dây giày trắng lại, đã xỏ vào giày.'), 500); }
    return {
      z, hideCursor: () => true,
      begin() { b.hint('<b>Ngâm dây giày</b><br>Dây đã được tháo ra thả vào cốc nước xà phòng. <b>Giữ chuột và khuấy vòng tròn</b> trong cốc: dây trắng dần, nước đục dần.'); b.toolbar('<div class="tgroup"><span class="tlabel">Giữ chuột, khuấy vòng tròn trong cốc</span></div>'); },
      down(w) { const p = S0(w); t.ang = Math.atan2(p.y - C.y, p.x - C.x); },
      move(w) {
        if (!b.ptrDown || t.fin) return;
        const p = S0(w); if (Math.hypot(p.x - C.x, p.y - C.y) > C.r * 1.15) { t.ang = null; return; }
        const a = Math.atan2(p.y - C.y, p.x - C.x);
        if (t.ang != null) { let da = a - t.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; t.rot += da; z.dirt = Math.max(0, z.dirt - Math.abs(da) * 0.03); t.swirl = Math.min(1, t.swirl + Math.abs(da) * 0.3); }
        t.ang = a;
        if (G.time - t.sT > 0.12) { t.sT = G.time; const s = SND(); s.shh && s.shh(); }
      },
      up() { t.ang = null; },
      update(dt) { t.fade = Math.min(1, t.fade + dt * 3); t.swirl = Math.max(0, t.swirl - dt * 0.8); t.rot += (b.ptrDown ? 0 : t.swirl * dt * 2); if (z.dirt <= 0.02 && !t.fin) { const s = SND(); s.sparkle && s.sparkle(); finish(); } },
      drawScreen(c) {
        c.save(); c.globalAlpha = t.fade;
        c.fillStyle = 'rgba(12,8,5,.9)'; c.fillRect(0, 0, G.W, G.H);
        // glass
        const water = G.mixHex('#cfe8f2', '#8a7354', (1 - z.dirt) * 0.7);
        c.fillStyle = 'rgba(230,245,250,.18)'; c.beginPath(); c.moveTo(C.x - 200, C.y - 220); c.lineTo(C.x + 200, C.y - 220); c.lineTo(C.x + 170, C.y + 200); c.quadraticCurveTo(C.x, C.y + 225, C.x - 170, C.y + 200); c.closePath(); c.fill();
        c.save(); c.beginPath(); c.moveTo(C.x - 194, C.y - 150); c.lineTo(C.x + 194, C.y - 150); c.lineTo(C.x + 170, C.y + 198); c.quadraticCurveTo(C.x, C.y + 222, C.x - 170, C.y + 198); c.closePath(); c.clip();
        c.fillStyle = G.rgba(water, 0.85); c.fillRect(C.x - 220, C.y - 160, 440, 400);
        // laces swirling
        const lace = G.mixHex('#f6f3ec', DIRTY, z.dirt * 0.85);
        c.lineCap = 'round';
        for (let k = 0; k < 2; k++) {
          c.strokeStyle = G.shade(lace, -0.12); c.lineWidth = 15; c.beginPath();
          for (let i = 0; i <= 40; i++) { const u = i / 40, a = t.rot * 0.8 + k * Math.PI + u * 5.2, rr = 40 + u * 110; const x = C.x + Math.cos(a) * rr, y = C.y + 20 + Math.sin(a) * rr * 0.55; i ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke(); c.strokeStyle = lace; c.lineWidth = 11; c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke();
        }
        // bubbles
        t.bubbles.forEach(q => { const y = C.y + 190 - ((q.y + G.time * q.s * (0.4 + t.swirl)) % 340); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; A.circle(c, C.x + q.x + Math.sin(G.time * 2 + q.r) * 6, y, q.r); c.stroke(); });
        c.restore();
        // foam top
        c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -6; i <= 6; i++) { A.circle(c, C.x + i * 30, C.y - 150 + Math.sin(i * 1.7 + G.time * 2) * 4, 16 + (i % 2) * 5); c.fill(); }
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(C.x - 200, C.y - 220); c.lineTo(C.x - 170, C.y + 200); c.stroke();
        // spoon cursor
        const p = b.toScreen(b.ptr.x, b.ptr.y); c.strokeStyle = '#c9ced4'; c.lineWidth = 8; A.line(c, p.x, p.y, p.x + 40, p.y - 120); c.fillStyle = '#dfe3e8'; c.beginPath(); c.ellipse(p.x, p.y, 12, 18, -0.33, 0, 7); c.fill();
        c.restore();
        T.meter(c, 1036, 104, 220, 'Dây giày trắng lại', 1 - z.dirt, '#4f9ac4');
      },
    };
  };

  // ===== STEP 2. SCRUB: old toothbrush back and forth, yellowed rubber comes out white =====
  T.scrub = (b, z) => {
    const t = { last: null, dir: 0, sT: 0, mT: 0, fin: false, spT: 0 };
    function finish() { if (t.fin) return; t.fin = true; const cl = soleClean(z); z.cells.forEach(q => (q.foam = 0)); b.finishTask(cl * 100, `Đế sạch ${Math.round(cl * 100)}%.`); }
    const tr = G.mkTray(b, () => [{ k: 'brush', name: 'Bàn chải đánh răng cũ', sub: 'chấm xà phòng', art: G.TOOLART.welt }],
      { right: () => '<button class="primary" id="scDone">Xong</button>', after: el => (el.querySelector('#scDone').onclick = finish) });
    function work(a, w) {
      const L = b.L(w), d = Math.min(16, Math.hypot(w.x - a.x, w.y - a.y));
      const dr = Math.sign(w.x - a.x); let boost = 1; if (dr && t.dir && dr !== t.dir) { boost = 2.2; const s = SND(); s.flick && s.flick(); } if (dr) t.dir = dr;
      let gained = 0;
      z.cells.forEach(q => {
        const dd = Math.hypot(q.x + 4.5 - L.x, q.y + 4.5 - L.y); if (dd > 26) return;
        const k = 0.012 * d * boost * (1 - dd / 30), b0 = q.yl + q.md;
        q.md = Math.max(0, q.md - k * 1.3); if (q.md < 0.3) q.yl = Math.max(0, q.yl - k);
        q.foam = Math.min(1, (q.foam || 0) + k * 1.5); gained += b0 - (q.yl + q.md);
      });
      if (Math.random() < 0.5) b.spawn({ x: w.x + (Math.random() - 0.5) * 20, y: w.y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, life: 0.6, r: 2 + Math.random() * 2, kind: 'ring', col: '#ffffff' });
      if (G.time - t.sT > 0.06) { t.sT = G.time; const s = SND(); s.bristle && s.bristle(0.8); }
      if (gained > 0.4 && G.time - t.spT > 0.45) { t.spT = G.time; for (let k = 0; k < 3; k++) b.spawn({ x: w.x + (Math.random() - 0.5) * 30, y: w.y - 10, vx: 0, vy: -8, life: 0.7, r: 3, kind: 'star' }); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + 50, b.inst.oy + 330, 690, 110, { min: 1.3, max: 1.8 }); b.hint('<b>Chà đế trắng</b><br>Cầm <b>bàn chải đánh răng cũ</b>, giữ chuột và <b>chà qua lại</b> dọc đế cao su. Chà đổi chiều liên tục thì sạch nhanh hơn. Bùn đi trước, rồi tới lớp ố vàng.'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; },
      move(w) { if (b.ptrDown && t.last && tr.held) { work(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { z.cells.forEach(q => { if (q.foam) q.foam = Math.max(0, q.foam - dt * 0.35); }); t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (soleClean(z) >= 0.97 && !b.ptrDown) { const s = SND(); s.sparkle && s.sparkle(); finish(); } } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Đế trắng sạch', soleClean(z), '#d9b45a'); tr.cursor(c); },
    };
  };

  // ---------- registry: sneaker uses 4 numbered steps ----------
  const def = G.ITEMS.sneaker, baseMake = def.make;
  def.steps = true;
  def.make = o => {
    const it = baseMake(o), r = o.rng;
    it.zones = it.zones.filter(z => z.type !== 'stain'); // mud now lives on the sole (step 2)
    const sole = it.zones.find(z => z.type === 'sole'), fade = it.zones.find(z => z.type === 'fade');
    sole.step = 3; sole.label = 'Bung đế giày'; fade.step = 4; fade.label = 'Mũi giày trầy, phai màu';
    it.zones = [...S.zones(r, it), sole, fade];
    return it;
  };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'laces') z.dirt = Math.max(z.dirt, 0.5);
    else if (z.type === 'scrub') z.cells.forEach(q => { q.yl = Math.max(q.yl, q.y0 * 0.5); q.md = Math.max(q.md, q.m0 * 0.5); q.foam = 0; });
  };
  Object.assign(G.REDO_TEXT, { laces: 'Ngâm lại dây giày', scrub: 'Chà lại đế' });
  Object.assign(G.TASK_NAME, { laces: 'Ngâm dây giày', scrub: 'Chà đế bằng bàn chải' });
  Object.assign(G.TASK_COLOR, { laces: '#4f9ac4', scrub: '#c9a33f' });
  Object.assign(G.TASK_SVG, {
    laces: '<svg viewBox="-12 -12 24 24"><path d="M-9-6Q0 0 9-6M-9 0Q0 6 9 0M-9 6Q0 12 9 6" fill="none" stroke-width="2.2"/></svg>',
    scrub: '<svg viewBox="-12 -12 24 24"><rect x="-10" y="-2" width="14" height="5" rx="2"/><path d="M-9 3V8M-5 3V8M-1 3V8M3 3V8" stroke-width="1.6"/><path d="M4 0L10-4" stroke-width="2.4"/></svg>',
  });
  const baseIcon = A.icon;
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => {
    if (kind !== 'laces' && kind !== 'scrub') return baseIcon(ctx, kind, x, y, s, col);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    if (kind === 'laces') for (const dy of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(-9, dy); ctx.quadraticCurveTo(0, dy + 6, 9, dy); ctx.stroke(); }
    else { A.rr(ctx, -10, -2, 14, 5, 2); ctx.fill(); for (let i = -9; i <= 3; i += 4) A.line(ctx, i, 3, i, 8); A.line(ctx, 4, 0, 10, -4); }
    ctx.restore();
  };
})();
