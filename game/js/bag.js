/* Tiệm Vá Víu - leather bag: 4 numbered steps (remove stain, sew the seam, recolour the corner, polish the brass clasp) */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, Bg = (G.bag = {});
  const CL = { x: 352, y: 292, w: 56, h: 40 };
  const SND = () => (G.dress && G.dress.SND) || {};

  Bg.zone = r => {
    const cells = [];
    for (let y = CL.y; y < CL.y + CL.h; y += 4) for (let x = CL.x; x < CL.x + CL.w; x += 4) cells.push({ x, y, k: 0.6 + r() * 0.4, k0: 0 });
    cells.forEach(c => (c.k0 = c.k));
    return { id: 'clasp', type: 'clasp', task: 'polish', step: 4, label: '4 · Khóa đồng xỉn đen', cells, bbox: { x: CL.x - 30, y: CL.y - 20, w: CL.w + 60, h: CL.h + 40 }, pin: { x: 380, y: 288 }, done: false, quality: 0 };
  };
  const shine = z => 1 - z.cells.reduce((a, c) => a + c.k, 0) / z.cells.reduce((a, c) => a + c.k0, 0);
  Bg.shine = shine;

  const baseDraw = G.drawZones;
  G.drawZones = (c, it) => {
    baseDraw(c, it);
    for (const z of it.zones) {
      if (z.type !== 'clasp') continue;
      c.save(); A.rr(c, CL.x, CL.y, CL.w, CL.h, 8); c.clip();
      for (const q of z.cells) if (q.k > 0.02) { c.fillStyle = `rgba(52,58,36,${Math.min(0.92, q.k * 0.9)})`; c.fillRect(q.x, q.y, 4, 4); }
      const s = shine(z);
      if (s > 0.5) { // fresh brass gleam
        const ph = (G.time * 0.6) % 1.6, gx = CL.x - 20 + ph * (CL.w + 40);
        const g = c.createLinearGradient(gx - 10, 0, gx + 10, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,250,220,${0.8 * (s - 0.5) * 2})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(gx - 10, CL.y, 20, CL.h);
      }
      c.restore();
    }
  };

  // ===== STEP 4. POLISH: brass cream on a cloth, rub the clasp until it glows =====
  T.polish = (b, z) => {
    const t = { last: null, sT: 0, mT: 0, fin: false, used: false, spT: 0 };
    function finish() { if (t.fin) return; t.fin = true; const s = shine(z); b.finishTask(s * 100, `Khóa sáng bóng ${Math.round(s * 100)}%.`); }
    const tr = G.mkTray(b, () => [{ k: 'cloth', name: 'Khăn + kem đánh đồng', sub: 'chà cho sáng', art: c => G.TOOLART.cloth(c, '#e8d9a8') }],
      { right: () => '<button class="primary" id="pDone">Xong</button>', after: el => (el.querySelector('#pDone').onclick = finish) });
    function rub(a, w) {
      const L = b.L(w), d = Math.min(12, Math.hypot(w.x - a.x, w.y - a.y)); let gained = 0;
      z.cells.forEach(q => { const dd = Math.hypot(q.x + 2 - L.x, q.y + 2 - L.y); if (dd < 14 && q.k > 0) { const s = Math.min(q.k, 0.02 * d * (1 - dd / 16)); q.k -= s; gained += s; } });
      if (Math.random() < 0.35) b.spawn({ x: w.x + (Math.random() - 0.5) * 10, y: w.y, vx: (Math.random() - 0.5) * 30, vy: 10 + Math.random() * 20, life: 0.5, r: 1.2, kind: 'dot', col: '#3a3e28', g: 60 });
      if (G.time - t.sT > 0.09) { t.sT = G.time; const s = SND(); s.cloth && s.cloth(0.7); }
      if (gained > 0.3 && G.time - t.spT > 0.4) { t.spT = G.time; b.spawn({ x: w.x, y: w.y - 6, vx: 0, vy: -8, life: 0.6, r: 2.5, kind: 'star' }); const s = SND(); s.squeak && s.squeak(Math.round(shine(z) * 6)); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + CL.x - 40, b.inst.oy + CL.y - 30, CL.w + 80, CL.h + 60, { max: 4.5 }); b.hint('<b>Bước 4 · Đánh bóng khóa đồng</b><br>Cầm <b>khăn có kem đánh đồng</b>, giữ chuột và <b>chà qua lại</b> trên khóa. Lớp xỉn đen bong ra, đồng vàng sáng lên.'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; },
      move(w) { if (b.ptrDown && t.last && tr.held) { rub(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (shine(z) >= 0.97 && !b.ptrDown) { const s = SND(); s.ting && s.ting(); finish(); } } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Khóa sáng bóng', shine(z), '#d9b45a'); tr.cursor(c); },
    };
  };

  // ---------- registry ----------
  const def = G.ITEMS.bag, baseMake = def.make;
  def.steps = true;
  def.make = o => {
    const it = baseMake(o), r = o.rng, by = t => it.zones.find(z => z.type === t);
    const st = by('stain'), te = by('tear'), fa = by('fade');
    st.step = 1; st.label = '1 · ' + st.label; te.step = 2; te.label = '2 · ' + te.label; fa.step = 3; fa.label = '3 · ' + fa.label;
    it.zones = [st, te, fa, Bg.zone(r)];
    return it;
  };
  const baseReset = G.resetZone;
  G.resetZone = z => { baseReset(z); if (z.type === 'clasp') z.cells.forEach(q => (q.k = Math.max(q.k, q.k0 * 0.5))); };
  Object.assign(G.REDO_TEXT, { clasp: 'Đánh lại khóa' });
  Object.assign(G.TASK_NAME, { polish: 'Đánh bóng khóa đồng' });
  Object.assign(G.TASK_COLOR, { polish: '#c99a3a' });
  Object.assign(G.TASK_SVG, { polish: '<svg viewBox="-12 -12 24 24"><rect x="-9" y="-6" width="18" height="12" rx="3"/><path d="M6-10L7-7L10-6L7-5L6-2L5-5L2-6L5-7Z" fill="#fff"/></svg>' });
  const baseIcon = A.icon;
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => {
    if (kind !== 'polish') return baseIcon(ctx, kind, x, y, s, col);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; A.rr(ctx, -9, -5, 18, 12, 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -11); ctx.lineTo(7, -8); ctx.lineTo(10, -7); ctx.lineTo(7, -6); ctx.lineTo(6, -3); ctx.lineTo(5, -6); ctx.lineTo(2, -7); ctx.lineTo(5, -8); ctx.closePath(); ctx.fill(); ctx.restore();
  };
})();
