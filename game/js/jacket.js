/* Xưởng Nhỏ - jacket: 4 numbered steps (remove stain, sew the tear, print & sew the button, iron it flat) */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, J = (G.jacket = {});
  // same outline as the jacket drawing in items.js
  const shape = (() => {
    const p = new Path2D();
    for (const mir of [false, true]) { const m = x => (mir ? 760 - x : x); p.moveTo(m(240), 76); p.lineTo(m(152), 108); p.quadraticCurveTo(m(96), 250, m(56), 432); p.lineTo(m(140), 466); p.quadraticCurveTo(m(180), 332, m(232), 252); p.closePath(); }
    p.moveTo(238, 66); p.lineTo(522, 66); p.lineTo(540, 490); p.quadraticCurveTo(380, 500, 220, 490); p.closePath();
    return p;
  })();
  const SND = () => (G.dress && G.dress.SND) || {};

  // ---------- zone: creases all over the jacket ----------
  J.zone = r => {
    const tmp = A.makeCanvas(1, 1).getContext('2d'), creases = [];
    for (let k = 0; creases.length < 70 && k < 2000; k++) {
      const x = 60 + r() * 640, y = 80 + r() * 410;
      if (!tmp.isPointInPath(shape, x, y)) continue;
      const a = -1.2 + r() * 2.4, L = 22 + r() * 34, ex = Math.cos(a) * (L / 2 + 5), ey = Math.sin(a) * (L / 2 + 5);
      if (!tmp.isPointInPath(shape, x - ex, y - ey) || !tmp.isPointInPath(shape, x + ex, y + ey)) continue; // fully inside: no costly clipping needed
      creases.push({ x, y, a, L, bend: (r() - 0.5) * 14, w: 0.7 + r() * 0.3 });
    }
    return { id: 'iron', type: 'iron', task: 'iron', step: 4, label: 'Áo nhăn nhúm', creases, scorch: [], bbox: { x: 50, y: 60, w: 660, h: 440 }, pin: { x: 600, y: 300 }, done: false, quality: 0 };
  };
  const flat = z => 1 - z.creases.reduce((a, c) => a + c.w, 0) / z.creases.length;
  J.flat = flat;

  const creaseCache = {};
  const baseDraw = G.drawZones;
  G.drawZones = (c, it) => {
    baseDraw(c, it);
    for (const z of it.zones) {
      if (z.type !== 'iron') continue;
      c.save(); c.lineCap = 'round';
      // redrawn only when the iron has changed something
      const sum = z.creases.reduce((a, k) => a + k.w, 0), live = c; let cr = creaseCache;
      if (cr.z !== z || cr.sum !== sum) {
        cr.cv ||= A.makeCanvas(760 * 2, 520 * 2); c = cr.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1520, 1040); c.setTransform(2, 0, 0, 2, 0, 0); c.lineCap = 'round'; cr.z = z; cr.sum = sum;
      for (const k of z.creases) {
        if (k.w < 0.03) continue;
        const dx = Math.cos(k.a) * k.L / 2, dy = Math.sin(k.a) * k.L / 2, nx = -Math.sin(k.a) * k.bend, ny = Math.cos(k.a) * k.bend;
        c.beginPath(); c.moveTo(k.x - dx, k.y - dy); c.quadraticCurveTo(k.x + nx, k.y + ny, k.x + dx, k.y + dy);
        c.strokeStyle = `rgba(0,0,0,${0.32 * k.w})`; c.lineWidth = 3.4; c.stroke();
        c.translate(1.6, -1.6); c.strokeStyle = `rgba(255,255,255,${0.16 * k.w})`; c.lineWidth = 2; c.stroke(); c.translate(-1.6, 1.6);
      }
      }
      c = live; if (sum > 0.03) c.drawImage(cr.cv, 0, 0, 760, 520);
      for (const s of z.scorch) { const g = c.createRadialGradient(s.x, s.y, 2, s.x, s.y, 26); g.addColorStop(0, 'rgba(70,35,10,.7)'); g.addColorStop(1, 'rgba(70,35,10,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(s.x, s.y, 30, 20, s.a, 0, 7); c.fill(); }
      c.restore();
    }
  };

  // ===== STEP 4. IRON: glide the hot iron over the jacket; don't park it in one spot =====
  T.iron = (b, z) => {
    const t = { last: null, still: 0, sT: 0, mT: 0, fin: false, burnWarn: false, burned: false };
    function finish() { if (t.fin) return; t.fin = true; const f = flat(z); if (f >= 0.95) z.creases.forEach(k => (k.w = 0)); b.finishTask(f * 100 - z.scorch.length * 25, `Phẳng ${Math.round(f * 100)}%${z.scorch.length ? `, ${z.scorch.length} vết cháy sém` : ''}.`); }
    const tr = G.mkTray(b, () => [{ k: 'iron', name: 'Bàn là hơi nước', sub: 'kéo trượt đều tay', icon: J.ironArt, art: J.ironArt }],
      { right: () => '<button class="primary" id="iDone">Xong</button>', after: el => (el.querySelector('#iDone').onclick = finish) });
    function glide(a, w) {
      const L = b.L(w), d = Math.hypot(w.x - a.x, w.y - a.y);
      if (d > 2) { t.still = 0; t.burned = false; t.burnWarn = false; }
      let gained = 0;
      z.creases.forEach(k => { const dd = Math.hypot(k.x - L.x, k.y - L.y); if (dd < 48 && k.w > 0) { const s = Math.min(k.w, 0.03 * Math.min(d, 20) * (1 - dd / 56)); k.w -= s; gained += s; } });
      if (Math.random() < 0.6) b.spawn({ x: w.x + (Math.random() - 0.5) * 40, y: w.y - 10, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 30, life: 1, r: 6 + Math.random() * 8, kind: 'puff', col: '#ffffff' });
      if (G.time - t.sT > 0.12) { t.sT = G.time; const s = SND(); s.shh && s.shh(); }
      if (gained > 0.15 && Math.random() < 0.3) b.spawn({ x: w.x, y: w.y, vx: 0, vy: -8, life: 0.6, r: 2.5, kind: 'star' });
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + 40, b.inst.oy + 50, 680, 460, { min: 1, max: 1.3 }); b.hint('<b>Là phẳng áo</b><br>Cầm <b>bàn là</b>, giữ chuột và <b>kéo trượt đều</b> khắp áo: nếp nhăn phẳng ra, hơi nước bốc lên. <b>Đừng giữ bàn là đứng yên một chỗ</b>, vải sẽ bị cháy sém!'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; t.still = 0; },
      move(w) { if (b.ptrDown && t.last && tr.held) { glide(t.last, w); t.last = w; } },
      up() { t.last = null; t.still = 0; },
      update(dt) {
        if (b.ptrDown && tr.held && t.last && !b.camBusy() && !t.burned) {
          t.still += dt;
          if (t.still > 0.7 && !t.burnWarn) { t.burnWarn = true; G.ui.toast('Bàn là đứng yên lâu quá, <b>kéo đi ngay</b> kẻo cháy áo!', 'warn'); }
          if (t.still > 1.6) { const L = b.L(t.last); z.scorch.push({ x: L.x, y: L.y, a: Math.random() }); G.sfx.fail(); G.ui.toast('Cháy sém mất rồi! Lần sau nhớ kéo bàn là đi liên tục.', 'warn'); t.still = 0; t.burned = true; }
        } else if (!b.ptrDown) t.still = 0;
        t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (flat(z) >= 0.97 && !b.ptrDown) { const s = SND(); s.sparkle && s.sparkle(); finish(); } }
      },
      drawWorld(c) {
        if (!tr.held || !b.ptrDown || t.still < 0.4) return;
        const w = b.ptr, k = Math.min(1, (t.still - 0.4) / 1.1);
        c.fillStyle = `rgba(255,110,40,${0.15 + 0.35 * k})`; c.beginPath(); c.ellipse(w.x, w.y, 34, 22, 0, 0, 7); c.fill();
      },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Áo phẳng phiu', flat(z), '#3f8fc4'); if (z.scorch.length) T.meter(c, 1036, 162, 220, `Vết cháy sém: ${z.scorch.length}`, Math.min(1, z.scorch.length / 3), '#c9473a'); tr.cursor(c); },
    };
  };
  J.ironArt = c => {
    c.save(); c.translate(0, -20);
    c.fillStyle = '#3f8fc4'; c.beginPath(); c.moveTo(-40, 14); c.quadraticCurveTo(-40, -14, -6, -18); c.lineTo(38, -18); c.quadraticCurveTo(46, -2, 40, 14); c.closePath(); c.fill();
    c.fillStyle = '#c9ced4'; c.beginPath(); c.moveTo(-44, 14); c.lineTo(42, 14); c.lineTo(40, 22); c.lineTo(-48, 22); c.closePath(); c.fill();
    c.strokeStyle = '#2b2f34'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -18); c.quadraticCurveTo(-10, -40, 12, -40); c.lineTo(30, -40); c.quadraticCurveTo(36, -30, 34, -18); c.stroke();
    c.fillStyle = '#e8b93c'; A.circle(c, 14, -4, 5); c.fill();
    c.restore();
  };

  // ---------- registry: number the jacket's steps ----------
  const def = G.ITEMS.jacket, baseMake = def.make;
  def.steps = true;
  def.make = o => {
    const it = baseMake(o), r = o.rng, by = t => it.zones.find(z => z.type === t);
    const st = by('stain'), te = by('tear'), bt = by('button');
    st.step = 1; te.step = 2; bt.step = 3; 
    it.zones = [st, te, bt, J.zone(r)];
    return it;
  };
  const baseReset = G.resetZone;
  G.resetZone = z => { baseReset(z); if (z.type === 'iron') { z.creases.forEach(k => (k.w = Math.max(k.w, 0.5))); z.scorch = []; } };
  Object.assign(G.REDO_TEXT, { iron: 'Vò lại để là cho đều' });
  Object.assign(G.TASK_NAME, { iron: 'Là phẳng bằng bàn là' });
  Object.assign(G.TASK_COLOR, { iron: '#3f8fc4' });
  Object.assign(G.TASK_SVG, { iron: '<svg viewBox="-12 -12 24 24"><path d="M-10 6Q-10-4 0-5H9Q11 0 10 6Z"/><path d="M-3-5Q-2-10 3-10H7" fill="none" stroke-width="2"/></svg>' });
  const baseIcon = A.icon;
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => {
    if (kind !== 'iron') return baseIcon(ctx, kind, x, y, s, col);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(-10, -4, 0, -5); ctx.lineTo(9, -5); ctx.quadraticCurveTo(11, 0, 10, 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, -5); ctx.quadraticCurveTo(-2, -10, 3, -10); ctx.lineTo(7, -10); ctx.stroke(); ctx.restore();
  };
})();
