/* Tiệm Vá Víu - dress shoes (Oxford, Derby): full leather restoration workflow */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS;
  const D = (G.dress = {});

  // ---------- data ----------
  G.CREAMS = {
    black: { name: 'Đen', hex: '#1b1a19' }, darkbrown: { name: 'Nâu sẫm', hex: '#4a2c1c' }, tan: { name: 'Nâu bò', hex: '#8a5a34' },
    burgundy: { name: 'Đỏ rượu', hex: '#5e1f22' }, neutral: { name: 'Không màu', hex: '#ece6d6' },
  };
  const STYLES = {
    oxford: { name: 'Giày Oxford', base: 320000, colors: [{ name: 'đen', hex: '#22201f' }, { name: 'nâu sẫm', hex: '#3f2619' }], stain: 'oldwax' },
    derby: { name: 'Giày Derby', base: 300000, colors: [{ name: 'nâu sẫm', hex: '#4a2c1c' }, { name: 'nâu bò', hex: '#7a4a2a' }], stain: 'salt' },
  };
  const REG = { toe: { x: 684, y: 372, rx: 56, ry: 28 }, heel: { x: 118, y: 336, rx: 32, ry: 56 }, flex: { x: 520, y: 340, rx: 50, ry: 26 } };
  const inEll = (e, x, y) => ((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2 <= 1;
  const BOX = { x: 80, y: 218, w: 674, h: 222 };
  const R = 1.2;

  // Side profile of a dress shoe: sleek almond toe with toe spring, raised waist, stacked heel.
  function upperPath(c, st) {
    const d = st === 'derby' ? 1 : 0;
    c.moveTo(98, 400);
    c.bezierCurveTo(84, 352, 88, 292, 106, 262 - d * 6);
    c.quadraticCurveTo(160, 268 - d * 4, 222, 284 - d * 4);
    c.quadraticCurveTo(264, 268 - d * 6, 296, 234 - d * 8);
    c.lineTo(314, 232 - d * 8);
    c.bezierCurveTo(380, 258 - d * 6, 440, 290 - d * 4, 502, 312 - d * 2);
    c.bezierCurveTo(600, 334, 686, 348 + d * 2, 726, 378 + d * 2);
    c.quadraticCurveTo(744, 396, 728, 404);
    c.lineTo(600, 404);
    c.quadraticCurveTo(420, 398, 300, 398);
    c.lineTo(98, 400);
    c.closePath();
  }
  const PCache = {};
  D.upperPath = st => upperP(st);
  const upperP = st => { if (!PCache[st]) { const p = new Path2D(); upperPath(p, st); PCache[st] = p; } return PCache[st]; };
  const EYE = { oxford: [[320, 250], [342, 259], [364, 268], [386, 277], [408, 286]], derby: [[316, 240], [340, 250], [364, 260], [388, 270]] };
  const stitch = (c, pts, col, w = 1.2, dash = [3.5, 2.5]) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); };
  const curveStitch = (c, fn, col, w = 1.2) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash([3.5, 2.5]); c.beginPath(); fn(c); c.stroke(); c.restore(); };
  const seam = (c, fn) => { c.save(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.6; c.beginPath(); fn(c); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 0.8; c.translate(0.8, 0.8); c.beginPath(); fn(c); c.stroke(); c.restore(); };

  // ---------- drawing ----------
  function drawDress(c, it) {
    const st = it.style, col = it.color, P = upperP(st), dk = G.shade(col, -0.5), lt = G.shade(col, 0.55), thread = G.shade(col, 0.42), z = id => it.zones.find(q => q.id === id);
    const d = st === 'derby' ? 1 : 0;
    // floor shadow
    c.save(); c.translate(418, 438); c.scale(1, 0.06); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 370); sg.addColorStop(0, 'rgba(15,8,4,.65)'); sg.addColorStop(1, 'rgba(15,8,4,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 370); c.fill(); c.restore();
    // stacked leather heel + rubber top lift
    c.beginPath(); c.moveTo(94, 404); c.lineTo(216, 404); c.lineTo(210, 430); c.lineTo(99, 430); c.closePath();
    const hg = c.createLinearGradient(0, 404, 0, 430); hg.addColorStop(0, '#5a3e29'); hg.addColorStop(1, '#3a2719'); c.fillStyle = hg; c.fill();
    c.strokeStyle = 'rgba(255,226,190,.14)'; c.lineWidth = 1; for (let y = 409; y < 428; y += 5) A.line(c, 96, y, 212, y);
    c.fillStyle = '#151211'; c.beginPath(); c.moveTo(99, 428); c.lineTo(210, 428); c.lineTo(209, 434); c.lineTo(100, 434); c.closePath(); c.fill();
    // leather sole: raised waist, flat forepart, toe spring
    c.beginPath(); c.moveTo(94, 401); c.lineTo(734, 401); c.quadraticCurveTo(752, 404, 744, 411); c.quadraticCurveTo(700, 419, 540, 420);
    c.quadraticCurveTo(360, 420, 300, 413); c.quadraticCurveTo(250, 409, 216, 411); c.lineTo(216, 404); c.lineTo(94, 404); c.closePath();
    const sgr = c.createLinearGradient(0, 401, 0, 420); sgr.addColorStop(0, '#6a4a32'); sgr.addColorStop(0.5, '#4a3322'); sgr.addColorStop(1, '#2c1e14'); c.fillStyle = sgr; c.fill();
    c.strokeStyle = 'rgba(255,230,200,.22)'; c.lineWidth = 1; A.line(c, 100, 402, 732, 402);
    // welt band with stitching
    c.fillStyle = G.shade(col, -0.35); A.rr(c, 94, 396, 644, 7, 3); c.fill();
    stitch(c, [[100, 399.5], [732, 399.5]], 'rgba(235,220,195,.75)', 1, [2.5, 2]);
    // upper
    c.save(); c.shadowColor = 'rgba(15,8,4,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = col; c.fill(P); c.restore();
    c.save(); c.clip(P);
    c.globalAlpha = 0.16; c.fillStyle = A.leather(col); c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); c.globalAlpha = 1;
    // patina: burnished (darker) toe and heel, lighter waist
    const gh = c.createLinearGradient(90, 0, 745, 0);
    gh.addColorStop(0, G.rgba(dk, 0.75)); gh.addColorStop(0.14, G.rgba(dk, 0)); gh.addColorStop(0.5, G.rgba(lt, 0.10)); gh.addColorStop(0.82, G.rgba(dk, 0)); gh.addColorStop(1, G.rgba(dk, 0.7));
    c.fillStyle = gh; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    const gv = c.createLinearGradient(0, 230, 0, 404); gv.addColorStop(0, 'rgba(255,255,255,.10)'); gv.addColorStop(0.5, 'rgba(255,255,255,0)'); gv.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = gv; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    // creases across the flex zone
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(488 + k * 13, 318 + k * 3); c.quadraticCurveTo(504 + k * 13, 336, 494 + k * 14, 362 + k * 2); c.stroke(); }
    // specular highlights
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 16; c.beginPath(); c.moveTo(340, 266); c.bezierCurveTo(410, 290, 470, 314, 530, 330); c.bezierCurveTo(610, 350, 670, 358, 708, 378); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(350, 264); c.bezierCurveTo(420, 288, 478, 312, 536, 328); c.bezierCurveTo(612, 347, 668, 354, 704, 372); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(688, 366, 30, 7, 0.32, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 5; c.beginPath(); c.moveTo(100, 380); c.bezierCurveTo(92, 340, 96, 300, 110, 274); c.stroke();
    c.restore();
    // heel counter
    seam(c, x => { x.moveTo(108, 284); x.quadraticCurveTo(176, 296, 200, 400); });
    curveStitch(c, x => { x.moveTo(112, 290); x.quadraticCurveTo(172, 302, 194, 398); }, thread);
    // collar lining + tongue
    c.save(); c.strokeStyle = '#c49a6c'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(110, 265 - d * 6); c.quadraticCurveTo(160, 271 - d * 4, 222, 287 - d * 4); c.quadraticCurveTo(262, 272 - d * 6, 294, 238 - d * 8); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(108, 262 - d * 6); c.quadraticCurveTo(160, 268 - d * 4, 222, 284 - d * 4); c.quadraticCurveTo(264, 268 - d * 6, 296, 234 - d * 8); c.stroke(); c.restore();
    c.fillStyle = G.shade(col, 0.12); A.rr(c, 294, 224 - d * 8, 26, 14, 5); c.fill();
    curveStitch(c, x => { x.moveTo(112, 270 - d * 6); x.quadraticCurveTo(162, 276 - d * 4, 222, 292 - d * 4); }, thread);
    if (st === 'oxford') {
      // closed lacing: quarters stitched under the vamp
      c.beginPath(); c.moveTo(296, 240); c.lineTo(416, 292); c.lineTo(410, 302); c.lineTo(292, 250); c.closePath(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill();
      curveStitch(c, x => { x.moveTo(298, 246); x.lineTo(412, 296); }, thread);
      seam(c, x => { x.moveTo(416, 294); x.quadraticCurveTo(392, 344, 378, 400); });
      curveStitch(c, x => { x.moveTo(422, 296); x.quadraticCurveTo(399, 346, 385, 398); }, thread);
      // cap toe with double stitch
      seam(c, x => { x.moveTo(604, 334); x.quadraticCurveTo(590, 372, 612, 402); });
      curveStitch(c, x => { x.moveTo(598, 336); x.quadraticCurveTo(584, 372, 606, 400); }, thread);
      curveStitch(c, x => { x.moveTo(610, 335); x.quadraticCurveTo(596, 372, 618, 401); }, thread);
    } else {
      // open lacing: quarter flap sewn on top of the vamp, with brogue perforations
      const flap = x => { x.moveTo(300, 228); x.bezierCurveTo(360, 254, 404, 274, 440, 292); x.quadraticCurveTo(428, 344, 396, 402); };
      c.save(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 4; c.beginPath(); flap(c); c.stroke(); c.restore();
      seam(c, flap);
      curveStitch(c, x => { x.moveTo(296, 236); x.bezierCurveTo(356, 261, 398, 280, 432, 296); x.quadraticCurveTo(420, 346, 389, 400); }, thread);
      c.fillStyle = 'rgba(0,0,0,.55)';
      for (let t = 0.06; t < 0.96; t += 0.05) { const x0 = 440 - (440 - 396) * t * t - 6, y0 = 292 + (402 - 292) * t; A.circle(c, x0 - 8 + t * 6, y0, 1.6); c.fill(); }
      // brogue toe medallion
      [[690, 372], [680, 366], [700, 366], [690, 360], [680, 378], [700, 378], [670, 372], [710, 372]].forEach(([x, y]) => { A.circle(c, x, y, 1.4); c.fill(); });
    }
    // eyelets + laces
    const pz = z('prep'), n = it.eyelets.length;
    it.eyelets.forEach(([ex, ey], i) => {
      c.fillStyle = 'rgba(0,0,0,.5)'; A.circle(c, ex, ey, 3.6); c.fill(); c.fillStyle = '#0d0b0a'; A.circle(c, ex, ey, 1.9); c.fill();
      const laced = pz ? (pz.relaced || i < n - pz.unlaced) : true;
      if (laced) { c.strokeStyle = '#141110'; c.lineWidth = 3.4; c.lineCap = 'round'; A.line(c, ex, ey, ex + 9, ey - 12); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; A.line(c, ex + 1, ey - 1, ex + 9, ey - 11); }
    });
    if (!pz || pz.relaced || pz.unlaced === 0) { const [bx, by] = it.eyelets[0]; c.strokeStyle = '#141110'; c.lineWidth = 3; c.beginPath(); c.ellipse(bx + 2, by - 20, 11, 5, -0.6, 0, 7); c.stroke(); c.beginPath(); c.ellipse(bx + 14, by - 18, 9, 4, 0.4, 0, 7); c.stroke(); A.line(c, bx + 6, by - 16, bx - 4, by + 4); A.line(c, bx + 8, by - 16, bx + 4, by + 6); }
    // shoe tree knob
    if (pz && pz.treeIn && !pz.relaced) { c.fillStyle = '#b07a4a'; A.rr(c, 182, 262, 36, 22, 7); c.fill(); c.fillStyle = '#8a5a34'; A.circle(c, 200, 262, 9); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; A.circle(c, 197, 259, 3); c.fill(); }
  }

  // ---------- overlays ----------
  function drawOverlays(c, it) {
    const st = it.style, P = upperP(st);
    for (const z of it.zones) {
      if (z.type === 'dust') { c.drawImage(z.canvas, BOX.x, BOX.y, BOX.w, BOX.h); c.drawImage(z.welt, BOX.x, BOX.y, BOX.w, BOX.h); }
      else if (z.type === 'cond') {
        c.save(); c.clip(P);
        for (const cell of z.cells) { const a = 0.13 * (1 - Math.min(1, cell.m / cell.t)); if (a > 0.01) { c.fillStyle = `rgba(214,204,186,${a})`; c.fillRect(cell.x, cell.y, 12, 12); } }
        c.restore();
      } else if (z.type === 'fill') {
        const cz = it.zones.find(q => q.id === 'cream'), covered = cz && cz.done && cz.creamOk && (cz.seq > z.seq);
        for (const cr of z.cracks) {
          const fl = cr.reduce((a, p) => a + Math.min(1, p.l), 0) / cr.length; c.strokeStyle = `rgba(10,6,4,${covered ? 0.1 + 0.15 * (1 - fl) : 0.85 - 0.45 * fl})`; c.lineWidth = 1.6; c.beginPath(); cr.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
          cr.forEach(p => {
            if (p.l <= 0.05) return;
            c.fillStyle = covered ? G.rgba(it.color, 0.9) : `rgba(203,184,154,${Math.min(1, p.l)})`; A.circle(c, p.x, p.y, 2.2 * Math.min(p.l, 1.4)); c.fill();
            if (p.l > 1.2 && !covered) { c.fillStyle = 'rgba(255,255,255,.5)'; A.circle(c, p.x - 0.6, p.y - 0.8, 0.9); c.fill(); }
          });
        }
      } else if (z.type === 'cream') {
        for (const s of z.scuffs) { const a = 0.75 * (1 - s.p); if (a < 0.02) continue; c.strokeStyle = `rgba(214,200,176,${a})`; c.lineWidth = 1.4; c.lineCap = 'round'; for (let k = -1; k <= 1; k++) A.line(c, s.x + k * 2, s.y + k * 3, s.x + Math.cos(s.a) * s.l + k * 2, s.y + Math.sin(s.a) * s.l + k * 3); }
      } else if (z.type === 'shine') {
        c.save(); c.clip(P);
        [['toe', z.layersToe], ['heel', z.layersHeel]].forEach(([k, n]) => {
          if (!n) return; const e = REG[k], g2 = c.createRadialGradient(e.x - e.rx * 0.25, e.y - e.ry * 0.4, 2, e.x, e.y, e.rx);
          const q = Math.min(1, n / 5);
          g2.addColorStop(0, `rgba(0,0,0,${0.22 * q})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.beginPath(); c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 7); c.fill();
          const hA = Math.min(0.85, 0.12 * n + z.buff * 0.25), hx = e.x - e.rx * 0.1, hy = e.y - e.ry * 0.42;
          const hg = c.createRadialGradient(hx, hy, 0, hx, hy, e.rx * 0.7); hg.addColorStop(0, `rgba(255,255,255,${hA})`); hg.addColorStop(0.25, `rgba(255,255,255,${hA * 0.45})`); hg.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = hg; c.beginPath(); c.ellipse(hx, hy, e.rx * 0.7, e.ry * 0.32, k === 'toe' ? 0.28 : -1.2, 0, 7); c.fill();
          c.fillStyle = `rgba(255,255,255,${hA})`; c.beginPath(); c.ellipse(hx, hy, e.rx * 0.18, 2.2, k === 'toe' ? 0.28 : -1.2, 0, 7); c.fill();
          if (n >= 5) { c.strokeStyle = `rgba(255,255,255,${0.25 + z.buff * 0.3})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x - 6, e.y - e.ry * 0.45, e.rx * 0.55, 4, -0.08, 0, 7); c.stroke(); }
        });
        if (z.flexWax > 0.05) { const e = REG.flex; c.fillStyle = `rgba(240,232,214,${Math.min(0.45, z.flexWax * 0.6)})`; c.beginPath(); c.ellipse(e.x, e.y, e.rx * 0.8, e.ry * 0.7, 0, 0, 7); c.fill();
          if (z.cracked) { c.strokeStyle = 'rgba(250,245,235,.8)'; c.lineWidth = 0.9; for (let k = 0; k < 7; k++) A.line(c, e.x - 30 + k * 9, e.y - 14 + (k % 3) * 6, e.x - 24 + k * 9, e.y + 2 + (k % 2) * 8); } }
        c.restore();
      }
    }
  }
  function restoration(it) {
    const z = id => it.zones.find(q => q.id === id), dz = z('dust'), st = z('stain'), cz = z('condition'), kz = z('cream'), sz = z('shine');
    const parts = [dz ? 1 - dz.remB : 1, st ? 1 - Math.min(1, st.remaining) : 1, cz ? cz.cells.filter(c => c.m >= c.t * 0.85).length / cz.cells.length : 1, kz ? kz.scuffs.reduce((a, s) => a + s.p, 0) / kz.scuffs.length : 1, sz ? Math.min(1, (sz.layersToe + sz.layersHeel) / 8) : 1];
    return parts.reduce((a, v) => a + v, 0) / parts.length;
  }
  function drawJuice(c, it) {
    const P = upperP(it.style), dull = 1 - restoration(it), sz = it.zones.find(q => q.id === 'shine') || { layersToe: 0, layersHeel: 0, buff: 0 };
    c.save(); c.clip(P);
    if (dull > 0.02) {
      c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${0.6 * dull})`; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(175,165,150,${0.16 * dull})`; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    }
    const fresh = Math.max(0, (1 - dull - 0.4) / 0.6);
    if (fresh > 0.02) {
      c.fillStyle = G.rgba(G.shade(it.color, -0.25), 0.3 * fresh); c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
      c.lineCap = 'round';
      c.strokeStyle = `rgba(255,255,255,${0.35 * fresh})`; c.lineWidth = 2; c.beginPath(); c.moveTo(350, 262); c.bezierCurveTo(420, 286, 478, 310, 536, 326); c.bezierCurveTo(612, 345, 668, 352, 706, 370); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${0.12 * fresh})`; c.lineWidth = 10; c.stroke();
    }
    // sweeping glint over polished areas
    [['toe', sz.layersToe], ['heel', sz.layersHeel]].forEach(([k, n], i) => {
      if (n < 2) return;
      const e = REG[k], ph = ((G.time * 0.45 + i * 0.5) % 1.7);
      if (ph < 1) {
        const x = e.x - e.rx + ph * e.rx * 2, a = Math.min(0.75, 0.12 + 0.07 * n + 0.25 * sz.buff);
        c.save(); c.beginPath(); c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 7); c.clip();
        const g = c.createLinearGradient(x - 16, 0, x + 16, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.translate(x, e.y); c.rotate(0.35); c.translate(-x, -e.y); c.fillRect(x - 16, e.y - e.ry * 1.6, 32, e.ry * 3.2); c.restore();
      }
      if (n >= 4) for (let j = 0; j < 3; j++) {
        const p = (G.time * 1.1 + j * 0.37 + i * 0.2) % 1, s = Math.sin(p * Math.PI) * (2 + n * 0.6), px = e.x + Math.cos(j * 2.1 + i) * e.rx * 0.5, py = e.y - e.ry * 0.35 + Math.sin(j * 1.7) * e.ry * 0.25;
        c.fillStyle = `rgba(255,255,245,${0.9 * Math.sin(p * Math.PI)})`; c.beginPath(); c.moveTo(px, py - s * 2); c.lineTo(px + s * 0.35, py - s * 0.35); c.lineTo(px + s * 2, py); c.lineTo(px + s * 0.35, py + s * 0.35); c.lineTo(px, py + s * 2); c.lineTo(px - s * 0.35, py + s * 0.35); c.lineTo(px - s * 2, py); c.lineTo(px - s * 0.35, py - s * 0.35); c.closePath(); c.fill();
      }
    });
    c.restore();
  }
  const baseDrawZones = G.drawZones;
  G.drawZones = (c, it) => { baseDrawZones(c, it); if (G.ITEMS[it.type] && G.ITEMS[it.type].dress) { drawOverlays(c, it); drawJuice(c, it); } };

  // ---------- zones ----------
  function maskCanvas(fn) { const cv = A.makeCanvas(Math.ceil(BOX.w * R), Math.ceil(BOX.h * R)); const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(R, 0, 0, R, -BOX.x * R, -BOX.y * R); fn(x); return cv; }
  function makeDress(style, o) {
    const S = STYLES[style], r = o.rng, colr = G.pick(S.colors, r), P = upperP(style);
    const it = { style, color: colr.hex, colorName: colr.name, eyelets: EYE[style], zones: [], seqCounter: 0 };
    const pin = (x, y) => ({ x, y });
    it.zones.push({ id: 'prep', type: 'prep', task: 'prep', label: 'Tháo dây & đặt cây giữ form', unlaced: 0, treeIn: false, relaced: false, bbox: { ...BOX }, pin: pin(300, 214), done: false, quality: 0 });
    // dust
    const rr = G.rng(Math.floor(r() * 1e6));
    const dust = maskCanvas(x => { x.save(); x.clip(P); x.fillStyle = 'rgba(176,168,154,.26)'; x.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(${150 + rr() * 60 | 0},${140 + rr() * 50 | 0},${120 + rr() * 40 | 0},${0.15 + rr() * 0.3})`; x.beginPath(); x.arc(BOX.x + rr() * BOX.w, BOX.y + rr() * BOX.h, 0.6 + rr() * 2.2, 0, 7); x.fill(); } x.restore(); });
    const welt = maskCanvas(x => { x.fillStyle = 'rgba(170,160,140,.85)'; x.fillRect(94, 395, 644, 10); for (let k = 0; k < 200; k++) { x.fillStyle = 'rgba(120,110,92,.6)'; x.fillRect(96 + rr() * 640, 395 + rr() * 9, 2, 2); } });
    it.zones.push({ id: 'dust', type: 'dust', task: 'brush', label: 'Bụi bám thân & đường may', canvas: dust, welt, initB: G.alphaSum(dust), initW: G.alphaSum(welt), remB: 1, remW: 1, bbox: { ...BOX }, pin: pin(300, 352), done: false, quality: 0 });
    // old wax / salt
    const sz = S.stain === 'oldwax' ? G.zStain(676, 372, 40, 'oldwax', Math.floor(r() * 1e6)) : G.zStain(430, 372, 44, 'salt', Math.floor(r() * 1e6));
    sz.label = S.stain === 'oldwax' ? 'Xi cũ đóng mảng ở mũi' : 'Vết muối, ố nước mưa'; sz.cleanerSet = 'leather'; sz.pin = pin(sz.x, sz.y - 10);
    it.zones.push(sz);
    it.zones.push({ id: 'inside', type: 'inside', task: 'inside', label: 'Bên trong bẩn, có mùi', bbox: { x: 130, y: 226, w: 180, h: 80 }, pin: pin(206, 262), done: false, quality: 0 });
    // cracks in the flex area
    const cr = [[[482, 326], [498, 334], [514, 330], [530, 338]], [[488, 350], [505, 356], [522, 352], [538, 358]], [[478, 374], [496, 380], [514, 376], [532, 382]]].map(l => G.resample(l, 4).map(p => ({ x: p.x, y: p.y, l: 0 })));
    it.zones.push({ id: 'fill', type: 'fill', task: 'fill', label: 'Nứt da ở nếp gấp', cracks: cr, bbox: { x: 462, y: 306, w: 104, h: 96 }, pin: pin(516, 318), done: false, quality: 0 });
    // conditioning grid
    const tmp = A.makeCanvas(1, 1).getContext('2d'), cells = [];
    for (let y = 222; y < 404; y += 12) for (let x = 84; x < 748; x += 12) if (tmp.isPointInPath(P, x + 6, y + 6)) cells.push({ x, y, m: 0, t: inEll(REG.flex, x + 6, y + 6) ? 1.3 : 1 });
    it.zones.push({ id: 'condition', type: 'cond', task: 'condition', label: 'Da khô, cứng', cells, bbox: { ...BOX }, pin: pin(420, 350), done: false, quality: 0 });
    const scuffs = [[676, 360, -0.3], [704, 380, 0.4], [648, 384, -0.1], [106, 320, 1.2], [116, 360, 0.9]].map(([x, y, a]) => ({ x, y, a, l: 18 + r() * 10, p: 0 }));
    it.zones.push({ id: 'cream', type: 'cream', task: 'cream', label: 'Trầy xước, mất màu', scuffs, creamKey: null, creamOk: false, bbox: { ...BOX }, pin: pin(660, 352), done: false, quality: 0 });
    it.zones.push({ id: 'shine', type: 'shine', task: 'shine', label: 'Mất độ bóng', layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0, cracked: false, bbox: { ...BOX }, pin: pin(722, 350), done: false, quality: 0 });
    // shuffle listing order so the player has to decide the procedure
    const order = G.shuffle(it.zones.map((_, i) => i), r);
    it.zones = order.map(i => it.zones[i]);
    return it;
  }

  // ---------- procedure rules ----------
  function checkProcedure(it) {
    // rules only apply to the steps this shoe actually needs
    const z = id => it.zones.find(q => q.id === id), has = (...ids) => ids.every(id => z(id) && z(id).found !== false), s = id => (z(id) && z(id).seq) || 99, out = [];
    const pen = (id, amt, cap) => { const q = z(id); if (q) q.quality = Math.max(0, Math.min(cap == null ? 100 : cap, q.quality - amt)); };
    const add = (ok, text) => out.push({ ok, text });
    const prepFirst = it.zones.every(q => q.id === 'prep' || q.found === false || s(q.id) > s('prep'));
    add(prepFirst, prepFirst ? 'Tháo dây, đặt cây giữ form trước tiên' : 'Xử lý khi chưa đặt cây giữ form: da bị nhăn');
    if (!prepFirst) it.zones.forEach(q => { if (q.id !== 'prep' && s(q.id) < s('prep')) pen(q.id, 10); });
    if (has('dust', 'stain')) { const r = s('dust') < s('stain'); add(r, r ? 'Chải bụi trước khi tẩy' : 'Tẩy khi còn bụi: bụi bị chà vào thớ da'); if (!r) pen('stain', 15); }
    if (has('stain') && (has('cream') || has('shine'))) { const r = (!has('cream') || s('stain') < s('cream')) && (!has('shine') || s('stain') < s('shine')); add(r, r ? 'Tẩy xi cũ trước khi lên xi mới' : 'Xi mới đánh đè lên lớp cũ: không bám, kém bóng'); if (s('cream') < s('stain')) pen('cream', 0, 60); if (s('shine') < s('stain')) pen('shine', 0, 60); }
    if (has('fill', 'cream')) { const r = s('fill') < s('cream'); add(r, r ? 'Trám nứt trước khi lên màu' : 'Lên màu trước khi trám: vết trám lộ màu khác'); if (!r) { pen('fill', 25); pen('cream', 15); } }
    if (has('condition', 'stain')) { const strong = (z('stain').used || []).some(c => c === 'alcohol' || c === 'vinegar'); const r = s('condition') > s('stain'); add(r, r ? 'Dưỡng da sau khi làm sạch' : (strong ? 'Dùng cồn/giấm mà không dưỡng lại: da nứt' : 'Dưỡng da trước khi làm sạch: kem dưỡng bị tẩy mất')); if (!r) pen('condition', strong ? 35 : 20); }
    if (has('condition', 'cream')) { const r = s('condition') < s('cream'); add(r, r ? 'Dưỡng da trước khi lên màu' : 'Lên màu trên da khô: màu loang'); if (!r) pen('cream', 10); }
    if (has('shine', 'cream')) { const r = s('shine') > s('cream'); add(r, r ? 'Đánh bóng là bước cuối' : 'Đánh bóng trước xi kem: lớp bóng bị phủ mờ'); if (!r) pen('shine', 0, 60); }
    if (has('shine')) { const sz = z('shine'), r = sz.flexWax < 0.3; add(r, r ? 'Không đánh sáp vào vùng gập' : 'Sáp ở vùng gập sẽ nứt khi đi'); if (!r) { pen('shine', 25); sz.cracked = true; } }
    if (z('prep')) z('prep').relaced = true;
    return out;
  }

  // ---------- registry ----------
  for (const [k, S] of Object.entries(STYLES)) G.ITEMS[k] = { name: S.name, base: S.base, dress: true, draw: drawDress, make: o => makeDress(k, o), checkProcedure };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'prep') { z.unlaced = 0; z.treeIn = false; }
    else if (z.type === 'cond') z.cells.forEach(c => (c.m = 0));
    else if (z.type === 'fill') z.cracks.forEach(cr => cr.forEach(p => (p.l = 0)));
    else if (z.type === 'cream') { z.scuffs.forEach(s => (s.p = 0)); z.creamKey = null; z.creamOk = false; }
    else if (z.type === 'shine') Object.assign(z, { layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0, cracked: false });
    else if (z.type === 'dust') { z.remB = Math.max(z.remB, 0.4); }
  };
  Object.assign(G.REDO_TEXT, { prep: 'Đặt lại form', dust: 'Chải lại bụi', inside: 'Vệ sinh lại bên trong', fill: 'Cạo lớp trám cũ', cond: 'Dưỡng lại da', cream: 'Lau lớp xi kem cũ', shine: 'Lau lớp sáp cũ' });
  G.TASK_NAME.prep = 'Chuẩn bị'; G.TASK_NAME.brush = 'Chải bụi'; G.TASK_NAME.inside = 'Vệ sinh bên trong'; G.TASK_NAME.fill = 'Trám nứt';
  G.TASK_NAME.condition = 'Dưỡng da'; G.TASK_NAME.cream = 'Lên màu xi kem'; G.TASK_NAME.shine = 'Đánh bóng, đánh gương';
  Object.assign(G.TASK_COLOR, { prep: '#7a5a3a', brush: '#8a8070', inside: '#5a7a9a', fill: '#b08a5a', condition: '#c9963f', cream: '#6b3a26', shine: '#2f6f8f' });
  Object.assign(G.TASK_SVG, {
    prep: '<svg viewBox="-12 -12 24 24"><path d="M-8 6H8M-6 6V-2Q0-9 6-2V6" fill="none" stroke-width="2.4"/></svg>',
    brush: '<svg viewBox="-12 -12 24 24"><rect x="-8" y="-3" width="16" height="6" rx="2"/><path d="M-7 3V9M-3 3V9M1 3V9M5 3V9" stroke-width="1.6"/></svg>',
    inside: '<svg viewBox="-12 -12 24 24"><ellipse cx="0" cy="2" rx="9" ry="6" fill="none" stroke-width="2.4"/><circle cx="-3" cy="-6" r="1.5"/><circle cx="2" cy="-8" r="1.5"/><circle cx="4" cy="-4" r="1.5"/></svg>',
    fill: '<svg viewBox="-12 -12 24 24"><path d="M-9 8L4-5L8-1L-5 12Z"/><path d="M4-5L7-9" stroke-width="2.4"/></svg>',
    condition: '<svg viewBox="-12 -12 24 24"><circle cx="0" cy="0" r="7" fill="none" stroke-width="2.4"/><path d="M5-7L8-4L4-3Z"/></svg>',
    cream: '<svg viewBox="-12 -12 24 24"><ellipse cx="0" cy="3" rx="9" ry="5"/><rect x="-9" y="-4" width="18" height="7"/></svg>',
    shine: '<svg viewBox="-12 -12 24 24"><path d="M0-10L2-2L10 0L2 2L0 10L-2 2L-10 0L-2-2Z"/></svg>',
  });
  // canvas icons for pins
  const baseIcon = A.icon;
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => {
    if (!['prep', 'brush', 'inside', 'fill', 'condition', 'cream', 'shine'].includes(kind)) return baseIcon(ctx, kind, x, y, s, col);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    if (kind === 'prep') { ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(8, 6); ctx.moveTo(-6, 6); ctx.lineTo(-6, -2); ctx.quadraticCurveTo(0, -9, 6, -2); ctx.lineTo(6, 6); ctx.stroke(); }
    else if (kind === 'brush') { A.rr(ctx, -8, -4, 16, 6, 2); ctx.fill(); for (let i = -7; i <= 5; i += 4) A.line(ctx, i, 2, i, 8); }
    else if (kind === 'inside') { ctx.beginPath(); ctx.ellipse(0, 2, 9, 6, 0, 0, 7); ctx.stroke(); [[-3, -6], [2, -8], [4, -4]].forEach(([a, b]) => { A.circle(ctx, a, b, 1.5); ctx.fill(); }); }
    else if (kind === 'fill') { ctx.beginPath(); ctx.moveTo(-9, 8); ctx.lineTo(4, -5); ctx.lineTo(8, -1); ctx.lineTo(-5, 12); ctx.closePath(); ctx.fill(); }
    else if (kind === 'condition') { A.circle(ctx, 0, 0, 7); ctx.stroke(); }
    else if (kind === 'cream') { ctx.beginPath(); ctx.ellipse(0, 3, 9, 5, 0, 0, 7); ctx.fill(); ctx.fillRect(-9, -4, 18, 7); }
    else { ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(2, -2); ctx.lineTo(10, 0); ctx.lineTo(2, 2); ctx.lineTo(0, 10); ctx.lineTo(-2, 2); ctx.lineTo(-10, 0); ctx.lineTo(-2, -2); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  };

  // ---------- juice: synth sounds ----------
  const AUX = {
    ok: () => G.audio.on && G.audio.ctx && G.audio.noise && G.audio.master,
    noise(dur, vol, freq, type = 'bandpass', q = 1) {
      if (!AUX.ok()) return; const a = G.audio.ctx, t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = G.audio.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(G.audio.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    },
    tone(f0, dur, vol, type = 'sine', f1 = null, when = 0) {
      if (!AUX.ok()) return; const a = G.audio.ctx, t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(G.audio.master); o.start(t); o.stop(t + dur + 0.05);
    },
  };
  const SND = (D.SND = {
    bristle: v => AUX.noise(0.07, 0.03 + 0.09 * v, 3200 + Math.random() * 1600, 'bandpass', 1.2),
    flick: () => AUX.noise(0.05, 0.07, 6500, 'highpass'),
    cloth: v => AUX.noise(0.13, 0.02 + 0.05 * v, 650 + Math.random() * 350, 'lowpass'),
    squeak: lv => AUX.tone(1500 + lv * 170 + Math.random() * 200, 0.07, 0.018 + 0.006 * lv, 'sine', 2100 + lv * 220),
    ting: () => { AUX.tone(2093, 0.5, 0.07); AUX.tone(2637, 0.6, 0.05, 'sine', null, 0.08); },
    sparkle: () => [2637, 3136, 3520].forEach((f, i) => AUX.tone(f, 0.25, 0.035, 'sine', null, i * 0.05)),
    shh: () => AUX.noise(0.13, 0.045, 7000, 'highpass'),
    rattle: () => { AUX.noise(0.08, 0.12, 320, 'lowpass'); AUX.tone(140, 0.06, 0.05, 'triangle'); },
    sand: () => AUX.noise(0.08, 0.06, 5200, 'bandpass', 0.7),
  });
  const stars = (b, x, y, n = 3, spread = 30) => { for (let k = 0; k < n; k++) b.spawn({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread * 0.6, vx: 0, vy: -8, life: 0.7, r: 2.5 + Math.random() * 2, kind: 'star' }); };

  // ---------- helpers for tasks ----------
  const sup = k => G.state.supplies[k] || 0;
  function useSupply(k, name) { if (sup(k) <= 0) { G.ui.toast(`Hết <b>${name}</b>. Mua thêm ở kệ vật tư (tab Đồ đánh giày).`, 'warn'); return false; } G.state.supplies[k]--; return true; }
  function circ(t, w) {
    if (t.lp) { const dx = w.x - t.lp.x, dy = w.y - t.lp.y; if (Math.hypot(dx, dy) > 0.4) { const h = Math.atan2(dy, dx); if (t.lh != null) { let da = h - t.lh; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; t.turn = (t.turn || 0) * 0.8 + da * 0.2; } t.lh = h; } }
    t.lp = { x: w.x, y: w.y };
    if (G.time - (t.cT || 0) > 0.09) { t.cT = G.time; SND.cloth(0.6); }
    return G.clamp(Math.abs(t.turn || 0) / 0.22, 0.45, 1) * (G.has('cloth2') ? 1.4 : 1);
  }
  const meter = (...a) => T.meter(...a);
  const roundTag = e => `<span class="tlabel">Độ tròn tay: <b style="color:${e > 0.7 ? '#3f9a5b' : e > 0.4 ? '#d9932f' : '#c9473a'}">${e > 0.7 ? 'đều, tròn' : e > 0.4 ? 'hơi méo' : 'đang chà thẳng'}</b></span>`;
  const wholeView = (b, r = 0) => b.focusRect(b.inst.ox + 70, b.inst.oy + 210, 700, 240, { min: 1.15, max: 1.5, r });

  // ===== 0. PREP: unlace + shoe tree =====
  T.prep = (b, z) => {
    const it = b.inst, E = it.eyelets, home = { x: it.ox - 120, y: it.oy + 300 };
    const t = { phase: 'unlace', i: E.length - 1 - z.unlaced, drag: false, miss: 0, tx: home.x, ty: home.y };
    return {
      z,
      begin() { z.treeIn = false; b.focusRect(it.ox + 290, it.oy + 200, 160, 110, { max: 3 }); b.hint('<b>Tháo dây</b><br>Nhấp lần lượt vào các lỗ xỏ dây đang sáng để rút dây ra.'); b.toolbar('<div class="tgroup"><span class="tlabel">Tháo dây → đặt cây giữ form vào giày</span></div>'); if (t.i < 0) this.toTree(); },
      toTree() { t.phase = 'tree'; b.focusRect(it.ox - 180, it.oy + 180, 440, 250, { min: 1.2, max: 2 }); b.hint('<b>Đặt cây giữ form</b><br>Kéo cây giữ form bằng gỗ vào miệng giày. Form giúp da không nhăn khi chà, đánh.'); },
      down(w) {
        const L = b.L(w);
        if (t.phase === 'unlace') { const e = E[t.i]; if (Math.hypot(L.x - e[0], L.y - e[1]) < 9) { z.unlaced++; t.i--; G.sfx.pop(); if (t.i < 0) this.toTree(); } else { t.miss++; G.sfx.fail(); } }
        else if (Math.hypot(w.x - t.tx, w.y - t.ty) < 50) t.drag = true;
      },
      move(w) { if (t.drag) { t.tx = w.x; t.ty = w.y; } },
      up() {
        if (!t.drag) return; t.drag = false;
        if (Math.hypot(t.tx - it.ox - 200, t.ty - it.oy - 260) < 55) { z.treeIn = true; G.sfx.clack(); b.finishTask(100 - t.miss * 5, 'Đã tháo dây và đặt cây giữ form.'); }
        else { t.tx = home.x; t.ty = home.y; G.ui.toast('Thả cây giữ form vào <b>miệng giày</b> (vòng tròn nét đứt).'); }
      },
      drawWorld(c) {
        if (t.phase === 'unlace' && t.i >= 0) { const e = E[t.i], p = 1 + Math.sin(G.time * 6) * 0.15; c.strokeStyle = '#ffd36b'; c.lineWidth = 1; A.circle(c, it.ox + e[0], it.oy + e[1], 6 * p); c.stroke(); }
        if (t.phase === 'tree') {
          c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,215,120,.9)'; c.lineWidth = 2; A.circle(c, it.ox + 200, it.oy + 260, 34); c.stroke(); c.restore();
          c.save(); c.translate(t.tx, t.ty); c.rotate(-0.15);
          c.fillStyle = '#c08a58'; c.beginPath(); c.ellipse(60, 0, 70, 24, 0, 0, 7); c.fill(); c.fillStyle = '#a8743f'; A.rr(c, -70, -16, 60, 32, 12); c.fill();
          c.strokeStyle = '#8a9096'; c.lineWidth = 4; A.line(c, -12, 0, -2, 0); c.fillStyle = '#8a5a34'; A.circle(c, -74, 0, 10); c.fill();
          c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(60, -8, 50, 6, 0, 0, 7); c.fill(); c.restore();
        }
      },
    };
  };

  // ===== 1. BRUSH: horsehair + welt brush (picked from the tray) =====
  const TA = G.TOOLART;
  T.brush = (b, z) => {
    const TOOLS = { horse: { r: 34, b: 0.6, w: 0.05 }, welt: { r: 11, b: 0.2, w: 0.95 } };
    const t = { last: null, mT: 0, sfxT: 0, fin: false };
    const cB = z.canvas.getContext('2d', { willReadFrequently: true }), cW = z.welt.getContext('2d', { willReadFrequently: true });
    function finish() { if (t.fin) return; t.fin = true; measure(); b.finishTask((1 - z.remB) * 70 + (1 - z.remW) * 30, `Thân sạch ${Math.round((1 - z.remB) * 100)}%, đường may ${Math.round((1 - z.remW) * 100)}%.`); }
    const tr = G.mkTray(b, () => [
      { k: 'horse', name: 'Bàn chải lông ngựa', sub: 'thân giày', art: TA.horse },
      { k: 'welt', name: 'Bàn chải nhỏ', sub: 'đường may đế', art: TA.welt },
    ], { right: () => '<button class="primary" id="tDone">Xong</button>', after: el => (el.querySelector('#tDone').onclick = finish) });
    function measure() { const old = z.remB + z.remW; z.remB = G.clamp(G.alphaSum(z.canvas) / z.initB, 0, 1); z.remW = G.clamp(G.alphaSum(z.welt) / z.initW, 0, 1); if (old - (z.remB + z.remW) > 0.02 && b.ptrDown) { stars(b, b.ptr.x, b.ptr.y, 3, 50); if (G.time - (t.spT || 0) > 0.7) { t.spT = G.time; SND.sparkle(); } } }
    function stroke(a, w) {
      const T00 = TOOLS[tr.held], up = G.has('brush2') ? 1.3 : 1, T0 = { r: T00.r * up, b: T00.b * up, w: T00.w * up }, L = b.L(a), M = b.L(w), d = Math.hypot(w.x - a.x, w.y - a.y);
      [[cB, T0.b], [cW, T0.w]].forEach(([cx, s]) => { cx.save(); cx.globalCompositeOperation = 'destination-out'; cx.lineCap = 'round'; cx.lineWidth = T0.r * 2; cx.strokeStyle = `rgba(0,0,0,${Math.min(1, s * (0.4 + Math.min(d, 30) / 30))})`; cx.beginPath(); cx.moveTo(L.x, L.y); cx.lineTo(M.x + 0.01, M.y); cx.stroke(); cx.restore(); });
      for (let k = 0; k < 3; k++) b.spawn({ x: w.x + (Math.random() - 0.5) * 24, y: w.y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 50, vy: -25 - Math.random() * 35, life: 0.9, r: 4 + Math.random() * 5, kind: 'puff', col: '#cfc4b0' });
      if (G.time - t.sfxT > 0.06) { t.sfxT = G.time; SND.bristle(Math.min(1, d / 20)); }
      const dir = Math.sign(w.x - a.x); if (dir && t.dir && dir !== t.dir) SND.flick(); if (dir) t.dir = dir;
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { wholeView(b); b.hint('<b>Chải bụi</b><br>Cầm <b>bàn chải lông ngựa</b> trên khay để chải thân giày. Bụi kẹt ở <b>đường may viền đế</b> thì đổi sang bàn chải nhỏ.'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; stroke(w, { x: w.x + 0.1, y: w.y }); },
      move(w) { if (b.ptrDown && t.last && tr.held) { stroke(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; measure(); if (z.remB < 0.025 && z.remW < 0.03 && !b.ptrDown) { SND.sparkle(); finish(); } } },
      drawWorld(c) { if (!tr.held) return; const w = b.ptr, r = TOOLS[tr.held].r * (G.has('brush2') ? 1.3 : 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2 / b.cam.z; A.rr(c, w.x - r, w.y - r * 0.5, r * 2, r, 3); c.stroke(); },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Thân giày sạch bụi', 1 - z.remB, '#8a8070'); meter(c, 1036, 162, 220, 'Đường may viền đế', 1 - z.remW, '#6b5a48'); tr.cursor(c); },
    };
  };

  // ===== 3. INSIDE: powder, rest, shake by hand =====
  T.inside = (b, z) => {
    const C = { x: 640, y: 390, rx: 330, ry: 190 }, cells = [];
    for (let y = C.y - C.ry; y < C.y + C.ry; y += 18) for (let x = C.x - C.rx; x < C.x + C.rx; x += 18) if (((x + 9 - C.x) / (C.rx * 0.86)) ** 2 + ((y + 9 - C.y) / (C.ry * 0.8)) ** 2 <= 1) cells.push({ x, y, l: 0 });
    const t = { phase: 'sprinkle', used: false, wait: 0, odor: 1, shake: 0, lastX: null, initSum: 0, clumps: 0, cov: 0, fade: 0, idle: 0, wT: 0 };
    const S = w => b.toScreen(w.x, w.y);
    const tr = G.mkTray(b, () => [
      { k: 'powder', name: 'Bột khử mùi', sub: `còn ${sup('powder')}`, art: TA.powder },
      { k: 'hand', name: 'Tay lắc giày', sub: 'đổ bột ra', art: TA.hand },
    ]);
    const say = m => { if (G.time - t.wT > 1.6) { t.wT = G.time; G.ui.toast(m); } };
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + 130, b.inst.oy + 220, 170, 80, { max: 3.2, r: -0.25 }); b.hint('<b>Vệ sinh bên trong</b><br>Cầm <b>lọ bột</b> trên khay, giữ chuột để rắc phủ đều lót giày. Rắc quá nhiều một chỗ sẽ vón cục.'); tr.render(); },
      down(w) {
        if (!tr.need()) return;
        if (tr.held === 'powder') {
          if (t.phase !== 'sprinkle') { say('Đủ bột rồi! Đổi sang <b>tay</b> để lắc giày.'); return; }
          if (!t.used) { if (!useSupply('powder', 'bột vệ sinh')) return; t.used = true; tr.render(); }
        } else if (t.phase === 'shake') t.lastX = S(w).x;
        else say(t.phase === 'wait' ? 'Chờ bột hút ẩm đã...' : 'Rắc bột phủ đều lót giày trước đã.');
      },
      move(w) {
        if (t.phase === 'shake' && b.ptrDown && tr.held === 'hand') { const x = S(w).x; if (t.lastX != null) { const dx = Math.abs(x - t.lastX); t.shake += dx; const dr = Math.sign(x - t.lastX); if (dr && t.sd && dr !== t.sd) SND.rattle(); if (dr) t.sd = dr; const k = Math.max(0, 1 - dx * 0.0045); cells.forEach(c => (c.l *= k)); } t.lastX = x; }
      },
      up() { t.lastX = null; },
      update(dt) {
        t.fade = Math.min(1, t.fade + dt * 3);
        const pouring = t.phase === 'sprinkle' && b.ptrDown && t.used && tr.held === 'powder' && !b.camBusy();
        if (pouring) {
          t.idle = 0;
          const p = S(b.ptr); let tot = 0, cov = 0;
          cells.forEach(c => { const d = Math.hypot(c.x + 9 - p.x, c.y + 9 - p.y); if (d < 80) c.l += dt * 3.2 * (1 - d / 80); tot++; if (c.l >= 0.5) cov++; });
          t.cov = cov / tot;
          if (Math.random() < 0.6) b.spawn({ x: b.ptr.x + (Math.random() - 0.5) * 6, y: b.ptr.y, vx: 0, vy: 30, life: 0.4, r: 1, kind: 'dot', col: '#ffffff' });
          if (G.time - (t.sT || 0) > 0.11) { t.sT = G.time; SND.shh(); }
        } else if (t.phase === 'sprinkle' && t.cov >= 0.85) {
          t.idle += dt;
          if (t.idle > 0.8) { t.phase = 'wait'; t.wait = 0; t.initSum = cells.reduce((a, c) => a + c.l, 0); b.hint('Đủ bột rồi. Chờ bột hút ẩm và khử mùi...'); }
        }
        if (t.phase === 'wait') { t.wait += dt; t.odor = Math.max(0, 1 - t.wait / 2.5); if (t.wait >= 2.5) { t.phase = 'shake'; t.clumps = cells.filter(c => c.l > 2.6).length; G.sfx.pop(); b.hint('<b>Lắc giày</b><br>Cầm <b>tay</b> trên khay, giữ chuột và <b>rê qua lại thật nhanh</b> để đổ hết bột ra.'); } }
        if (t.phase === 'shake') {
          const rem = cells.reduce((a, c) => a + c.l, 0) / Math.max(0.01, t.initSum);
          if (rem < 0.05) { t.phase = 'done'; const q = t.cov * 55 + (1 - t.clumps / cells.length) * 15 + 30; G.sfx.success(); b.finishTask(q, `Phủ bột ${Math.round(t.cov * 100)}%, vón cục ${t.clumps} chỗ. Hết mùi.`); }
        }
      },
      drawScreen(c) {
        if (t.phase === 'done') return;
        const sh = t.phase === 'shake' && b.ptrDown && tr.held === 'hand' ? Math.sin(G.time * 60) * 6 : 0;
        c.save(); c.globalAlpha = t.fade;
        c.fillStyle = 'rgba(12,8,5,.92)'; c.fillRect(0, 0, G.W, G.H);
        c.translate(sh, 0);
        const col = b.inst.color;
        c.fillStyle = G.shade(col, 0.1); c.beginPath(); c.ellipse(C.x, C.y, C.rx + 30, C.ry + 26, 0, 0, 7); c.fill();
        const g = c.createRadialGradient(C.x, C.y - 40, 40, C.x, C.y, C.rx); g.addColorStop(0, '#d2ab7e'); g.addColorStop(1, '#6e4a2c');
        c.fillStyle = g; c.beginPath(); c.ellipse(C.x, C.y, C.rx, C.ry, 0, 0, 7); c.fill();
        c.fillStyle = '#b98f66'; c.beginPath(); c.ellipse(C.x, C.y + 20, C.rx * 0.86, C.ry * 0.8, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(70,45,25,.35)'; [[-120, 10], [60, 40], [150, -20], [-40, 70]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(C.x + dx, C.y + dy, 40, 22, 0.3, 0, 7); c.fill(); });
        c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `800 18px ${G.FONT}`; c.textAlign = 'center'; c.fillText('VÁ VÍU', C.x, C.y + 30);
        cells.forEach(cl => { if (cl.l < 0.05) return; const al = Math.min(0.9, cl.l * 0.65); c.fillStyle = `rgba(250,248,240,${al})`; A.circle(c, cl.x + 9, cl.y + 9, 12); c.fill(); c.fillStyle = `rgba(255,255,255,${al * 0.6})`; A.circle(c, cl.x + 4 + ((cl.x * 7) % 9), cl.y + 4 + ((cl.y * 5) % 9), 3); c.fill(); if (cl.l > 2.6) { c.fillStyle = '#fffdf7'; A.circle(c, cl.x + 9, cl.y + 9, 7); c.fill(); } });
        if (t.odor > 0.05) { c.strokeStyle = `rgba(150,190,90,${0.6 * t.odor})`; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 0; y < 90; y += 6) { const x = C.x - 120 + k * 120 + Math.sin(y * 0.15 + G.time * 3 + k) * 10; y ? c.lineTo(x, C.y - 120 - y) : c.moveTo(x, C.y - 120 - y); } c.stroke(); } }
        c.restore();
        if (t.phase === 'sprinkle') meter(c, 1036, 104, 220, 'Phủ bột lên lót', t.cov, '#5a7a9a');
        if (t.phase === 'wait') meter(c, 1036, 104, 220, 'Mùi hôi', t.odor, '#7a9a3a');
        if (t.phase === 'shake') { const rem = cells.reduce((a, cc) => a + cc.l, 0) / Math.max(0.01, t.initSum); meter(c, 1036, 104, 220, 'Đã đổ bột ra', 1 - rem, '#5a7a9a'); }
        tr.cursor(c);
      },
    };
  };

  // ===== 4. FILL cracks: spatula, let it dry, sandpaper =====
  T.fill = (b, z) => {
    const t = { used: false, last: null, dry: 0, sfxT: 0, wT: 0, dried: false };
    const pts = () => z.cracks.flat();
    const avg = () => pts().reduce((a, p) => a + p.l, 0) / pts().length;
    const say = m => { if (G.time - t.wT > 1.6) { t.wT = G.time; G.ui.toast(m, 'warn'); } };
    function finish() {
      if (t.used && t.dry < 2) { say('Kem trám còn ướt, chờ khô đã.'); return; }
      const P = pts(), err = P.reduce((a, p) => a + Math.abs(p.l - 1), 0) / P.length, lumps = P.filter(p => p.l > 1.2).length, holes = P.filter(p => p.l < 0.7).length;
      b.finishTask(100 - err * 110 - lumps * 0.8 - holes * 0.8, `Độ phẳng ${Math.round((1 - err) * 100)}%, cộm ${lumps}, hở ${holes}.`);
    }
    const tr = G.mkTray(b, () => [
      { k: 'spatula', name: 'Dao trám', sub: `kem còn ${sup('filler')}`, art: TA.spatula },
      { k: 'sand', name: 'Giấy nhám', sub: 'mài chỗ cộm', art: TA.sand },
    ], { right: () => '<button class="primary" id="fDone">Xong</button>', after: el => (el.querySelector('#fDone').onclick = finish) });
    function work(a, w) {
      const L = b.L(w), d = Math.hypot(w.x - a.x, w.y - a.y), sanding = tr.held === 'sand';
      if (sanding && t.dry < 2) { say('Kem trám còn ướt, chà nhám bây giờ sẽ lem. Chờ khô đã.'); return; }
      if (!sanding) { t.dry = 0; t.dried = false; }
      pts().forEach(p => { const dd = Math.hypot(L.x - p.x, L.y - p.y); if (dd < (sanding ? 12 : 10)) { if (!sanding) p.l = Math.min(2, p.l + 0.09 * Math.min(d, 6)); else if (p.l > 0.97) p.l = Math.max(0.95, p.l - 0.08 * Math.min(d, 6)); } });
      if (sanding) for (let k = 0; k < 2; k++) b.spawn({ x: w.x, y: w.y, vx: (Math.random() - 0.5) * 40, vy: -10 - Math.random() * 20, life: 0.4, r: 0.8, kind: 'dot', col: '#d8c8a8', g: 80 });
      if (G.time - t.sfxT > 0.1) { t.sfxT = G.time; sanding ? SND.sand() : G.sfx.squeeze(); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusZone(z, { max: 3.6, r: 0.05 }); b.hint('<b>Trám nứt</b><br>Cầm <b>dao trám</b>, gạt dọc các vết nứt cho <b>đầy vừa đủ</b>. Để kem tự khô, rồi dùng <b>giấy nhám</b> mài chỗ cộm.'); tr.render(); },
      down(w) {
        if (!tr.need()) return;
        if (tr.held === 'spatula' && !t.used) { if (!useSupply('filler', 'kem trám da')) return; t.used = true; tr.render(); }
        t.last = w; work(w, w);
      },
      move(w) { if (b.ptrDown && t.last && tr.held) { work(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) {
        if (t.used && avg() >= 0.9 && !(b.ptrDown && tr.held === 'spatula')) {
          t.dry = Math.min(2, t.dry + dt);
          if (t.dry >= 2 && !t.dried) { t.dried = true; G.sfx.pop(); b.hint('<b>Kem đã khô</b><br>Cầm <b>giấy nhám</b> mài những chỗ <b>cộm</b> cho phẳng với mặt da. Chỗ trám thiếu thì gạt thêm kem.'); }
        }
      },
      drawScreen(c) { const P = pts(), lev = P.filter(p => p.l >= 0.85 && p.l <= 1.15).length / P.length; meter(c, 1036, 104, 220, 'Độ đầy vừa khít', lev, '#b08a5a'); if (t.used) meter(c, 1036, 162, 220, t.dry >= 2 ? 'Kem trám đã khô' : 'Kem trám đang khô', t.dry / 2, '#8a8070'); tr.cursor(c); },
    };
  };

  // ===== 5. CONDITION: cloth + conditioner, circular rubbing =====
  T.condition = (b, z) => {
    const t = { used: false, eff: 0, lp: null, lh: null, turn: 0, mT: 0, fin: false };
    const cov = () => z.cells.filter(c => c.m >= c.t * 0.85).length / z.cells.length;
    const finish = () => { if (t.fin) return; t.fin = true; b.finishTask(cov() * 92 + 8 * Math.min(1, t.eff), `Phủ dưỡng ${Math.round(cov() * 100)}%.`); };
    const tr = G.mkTray(b, () => [{ k: 'cond', name: 'Kem dưỡng da', sub: `còn ${sup('conditioner')}`, icon: c => TA.jar(c, '#f3e2b8'), art: c => TA.cloth(c, '#f3e2b8') }],
      { right: () => '<span id="rnd"></span><button class="primary" id="cDone">Xong</button>', after: el => (el.querySelector('#cDone').onclick = finish) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { wholeView(b, -0.04); b.hint('<b>Dưỡng da</b><br>Lấy <b>hũ kem dưỡng</b> trên khay, <b>xoa vòng tròn nhỏ</b> khắp thân giày. Vùng nếp gấp khô hơn, cần xoa kỹ hơn.'); tr.render(); },
      down() { if (!tr.need()) return; if (!t.used) { if (!useSupply('conditioner', 'kem dưỡng da')) return; t.used = true; tr.render(); } t.lp = null; t.lh = null; },
      move(w) {
        if (!b.ptrDown || !t.used || !tr.held) return;
        const e = circ(t, w); t.eff = t.eff * 0.9 + e * 0.1; const L = b.L(w);
        z.cells.forEach(c => { const d = Math.hypot(c.x + 6 - L.x, c.y + 6 - L.y); if (d < 40) c.m = Math.min(1.8, c.m + 0.2 * e * (1 - d / 48)); });
        if (Math.random() < 0.3) b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.5, r: 3, kind: 'ring', col: '#f3e2b8' });
      },
      update(dt) { t.mT += dt; if (t.mT > 0.25) { t.mT = 0; const r = document.getElementById('rnd'); if (r && t.used) r.innerHTML = roundTag(t.eff); if (cov() >= 0.97 && !b.ptrDown) { SND.sparkle(); finish(); } } },
      drawWorld(c) { if (!tr.held) return; const w = b.ptr; c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2 / b.cam.z; A.circle(c, w.x, w.y, 36); c.stroke(); },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Da được dưỡng', cov(), '#c9963f'); tr.cursor(c); },
    };
  };

  // ===== 6. CREAM polish colour: pick a tin =====
  T.cream = (b, z) => {
    const it = b.inst, t = { key: null, eff: 0, lp: null, lh: null, turn: 0, mT: 0, fin: false };
    const cov = () => z.scuffs.reduce((a, s) => a + s.p, 0) / z.scuffs.length;
    const judge = k => { if (k === 'neutral') return { ok: true, power: 0.55 }; const dE = G.deltaE(G.CREAMS[k].hex, it.color), Lc = G.lab(G.CREAMS[k].hex)[0], Ls = G.lab(it.color)[0]; return { ok: dE < 25 && Lc >= Ls - 6, power: 1, darker: Lc < Ls - 6 }; };
    function finish() { if (t.fin || !t.key) return; t.fin = true; const j = judge(t.key); b.finishTask((j.ok ? 50 : j.darker ? 15 : 25) + cov() * 50, `${j.ok ? 'Màu xi hợp tông.' : j.darker ? 'Xi sậm hơn da: lem màu.' : 'Xi lệch màu.'} Phủ trầy ${Math.round(cov() * 100)}%.`); }
    const tr = G.mkTray(b, () => { const own = G.state.creams || []; return Object.entries(G.CREAMS).map(([k, v]) => ({ k, name: v.name, sub: own.includes(k) ? (t.key === k ? 'đang dùng' : '') : 'chưa có', dis: !own.includes(k), icon: c => TA.tin(c, v.hex), art: c => TA.cloth(c, v.hex) })); }, {
      right: () => `<span id="rnd"></span><button class="primary" id="kDone" ${t.key ? '' : 'disabled'}>Xong</button>`,
      after: el => (el.querySelector('#kDone').onclick = finish),
      onPick: k => { if (t.key === k) return; t.key = k; const j = judge(k); z.creamKey = k; z.creamOk = j.ok; G.ui.toast(`Xi kem <b>${G.CREAMS[k].name}</b>${j.darker ? ' — hơi sậm hơn màu da' : ''}`); },
    });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { wholeView(b, 0.03); b.hint('<b>Lên màu bằng xi kem</b><br>Chọn <b>hộp xi</b> cùng tông hoặc nhạt hơn một chút so với màu da, rồi xoa vòng tròn lên các vết trầy.'); tr.render(); },
      down() { t.lp = null; t.lh = null; tr.need(); },
      move(w) {
        if (!b.ptrDown || !tr.held) return; const e = circ(t, w); t.eff = t.eff * 0.9 + e * 0.1; const L = b.L(w), pw = judge(tr.held).power;
        z.scuffs.forEach(s => { const mx = s.x + Math.cos(s.a) * s.l / 2, my = s.y + Math.sin(s.a) * s.l / 2; if (Math.hypot(L.x - mx, L.y - my) < 32) s.p = Math.min(1, s.p + 0.08 * e * pw); });
      },
      update(dt) { t.mT += dt; if (t.mT > 0.25) { t.mT = 0; const r = document.getElementById('rnd'); if (r && t.key) r.innerHTML = roundTag(t.eff); if (t.key && cov() >= 0.97 && !b.ptrDown) { SND.sparkle(); finish(); } } },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Phủ vết trầy', cov(), '#6b3a26'); tr.cursor(c); },
    };
  };

  // ===== 7. SHINE: wax tin, dropper, horsehair brush =====
  T.shine = (b, z) => {
    const t = { used: false, prog: { toe: 0, heel: 0 }, wet: { toe: true, heel: true }, eff: 0, lp: null, lh: null, turn: 0, warned: false, mT: 0 };
    const L2 = k => (k === 'toe' ? 'layersToe' : 'layersHeel');
    const near = (k, L) => { const e = REG[k]; return ((L.x - e.x) / (e.rx * 1.4)) ** 2 + ((L.y - e.y) / (e.ry * 1.6)) ** 2 <= 1; };
    function finish() {
      const matte = (b.order.wishes || []).some(w => w.id === 'matte');
      const q = (matte ? (z.layersToe >= 1 && z.layersToe <= 2 ? 45 : 15) : Math.min(z.layersToe, 7) / 6 * 45) + Math.min(z.layersHeel, 7) / 6 * 25 + z.buff * 20 + 10 - Math.min(1, z.flexWax) * 30;
      b.finishTask(q, `Mũi ${z.layersToe} lớp, gót ${z.layersHeel} lớp, chải bóng ${Math.round(z.buff * 100)}%.`);
    }
    const tr = G.mkTray(b, () => [
      { k: 'wax', name: 'Xi sáp', sub: `còn ${sup('wax')}`, icon: c => TA.tin(c, '#1f1c1a', 'XI SÁP'), art: c => TA.cloth(c, '#2a2522') },
      { k: 'drop', name: 'Ống nhỏ giọt', sub: 'nhỏ nước', art: TA.dropper },
      { k: 'horse', name: 'Bàn chải', sub: 'chải bóng', art: TA.horse },
    ], { right: () => '<span id="rnd"></span><button class="primary" id="sDone">Xong</button>', after: el => (el.querySelector('#sDone').onclick = finish), onPick: k => { if (k === 'horse') b.hint('<b>Chải bóng</b><br>Giữ chuột và chải <b>thật nhanh</b> qua lại. Chải chậm không lên bóng.'); } });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { Object.assign(z, { layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0 }); b.focusRect(b.inst.ox + 80, b.inst.oy + 300, 680, 130, { min: 1.2, max: 1.6 }); b.hint('<b>Đánh gương</b><br>Lấy <b>xi sáp</b>, xoa vòng tròn nhỏ ở mũi và gót (vòng nét vàng). Mỗi lớp xong, dùng <b>ống nhỏ giọt</b> nhỏ nước lên rồi xoa tiếp. Mục tiêu 6 lớp, cuối cùng cầm <b>bàn chải</b> chải nhanh. <b>Tránh vùng nếp gấp!</b>'); tr.render(); },
      down(w) {
        if (!tr.need()) return;
        t.lp = null; t.lh = null;
        if (tr.held === 'wax' && !t.used) { if (!useSupply('wax', 'xi sáp')) return; t.used = true; tr.render(); }
        if (tr.held === 'drop') {
          const L = b.L(w), k = ['toe', 'heel'].find(q => near(q, L));
          if (!k) { G.ui.toast('Nhỏ nước lên <b>mũi</b> hoặc <b>gót</b> giày.'); return; }
          t.wet[k] = true; G.sfx.drop();
          for (let n = 0; n < 6; n++) b.spawn({ x: w.x + (Math.random() - 0.5) * 8, y: w.y - 4, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 30, life: 0.45, r: 2, kind: 'dot', col: '#bfe3ff' });
          b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.6, r: 6, kind: 'ring', col: '#bfe3ff' });
        }
      },
      move(w) {
        if (!b.ptrDown) return;
        const L = b.L(w);
        if (tr.held === 'wax' && t.used) {
          const e = circ(t, w); t.eff = t.eff * 0.9 + e * 0.1;
          if (inEll(REG.flex, L.x, L.y)) { z.flexWax += 0.01; if (!t.warned && z.flexWax > 0.1) { t.warned = true; G.ui.toast('Đang đánh sáp vào <b>vùng nếp gấp</b>! Sáp ở đây sẽ nứt khi đi.', 'warn'); } return; }
          for (const k of ['toe', 'heel']) {
            if (!inEll(REG[k], L.x, L.y)) continue;
            const slow = z[L2(k)] >= 2 && !t.wet[k] ? 0.25 : 1;
            t.prog[k] += 0.03 * e * slow;
            if (z[L2(k)] >= 2 && Math.random() < 0.14) SND.squeak(z[L2(k)]);
            if (t.prog[k] >= 1) { t.prog[k] = 0; z[L2(k)]++; t.wet[k] = false; SND.ting(); stars(b, b.inst.ox + REG[k].x, b.inst.oy + REG[k].y, 5, REG[k].rx * 1.4); if (z[L2(k)] === 2) G.ui.toast('Từ lớp này, mỗi lớp xong hãy dùng <b>ống nhỏ giọt</b> nhỏ nước để lớp sau lên bóng nhanh.', 'tip'); if (z[L2(k)] === 6) G.ui.toast(`<b>${k === 'toe' ? 'Mũi' : 'Gót'} giày đã bóng như gương!</b>`, 'good'); }
          }
        } else if (tr.held === 'horse') {
          if ((b.ptrSpeed || 0) > 380) { z.buff = Math.min(1, z.buff + 0.018); if (G.time - (t.bT || 0) > 0.07) { t.bT = G.time; SND.bristle(1); if (Math.random() < 0.3) { const e = Math.random() < 0.6 ? REG.toe : REG.heel; b.spawn({ x: b.inst.ox + e.x + (Math.random() - 0.5) * e.rx, y: b.inst.oy + e.y + (Math.random() - 0.5) * e.ry, vx: 0, vy: 0, life: 0.6, r: 3, kind: 'star' }); } } }
        }
      },
      update(dt) { t.mT += dt; if (t.mT > 0.25) { t.mT = 0; const r = document.getElementById('rnd'); if (r && t.used) r.innerHTML = roundTag(t.eff); } },
      drawWorld(c) {
        const it = b.inst;
        if (tr.held !== 'wax' && tr.held !== 'drop') return;
        c.save(); c.setLineDash([5, 4]); c.lineWidth = 1.2;
        c.strokeStyle = 'rgba(255,215,120,.8)'; [REG.toe, REG.heel].forEach(e => { c.beginPath(); c.ellipse(it.ox + e.x, it.oy + e.y, e.rx, e.ry, 0, 0, 7); c.stroke(); });
        c.strokeStyle = 'rgba(230,80,60,.8)'; const f = REG.flex; c.beginPath(); c.ellipse(it.ox + f.x, it.oy + f.y, f.rx, f.ry, 0, 0, 7); c.stroke(); c.restore();
        c.fillStyle = 'rgba(230,80,60,.9)'; c.font = `700 9px ${G.FONT}`; c.textAlign = 'center'; c.fillText('VÙNG GẬP', it.ox + f.x, it.oy + f.y - f.ry - 4);
        ['toe', 'heel'].forEach(k => { if (!t.wet[k] || z[L2(k)] < 2) return; const e = REG[k], x = it.ox + e.x + e.rx * 0.6, y = it.oy + e.y - e.ry - 6; c.fillStyle = '#7cc4f0'; c.beginPath(); c.moveTo(x, y - 7); c.quadraticCurveTo(x + 5, y, x, y + 3); c.quadraticCurveTo(x - 5, y, x, y - 7); c.fill(); });
      },
      drawScreen(c) {
        const lab = k => `${k === 'toe' ? 'Mũi' : 'Gót'}: lớp ${z[L2(k)]}/6${!t.wet[k] && z[L2(k)] >= 2 ? ' · cần nhỏ nước' : ''}`;
        meter(c, 1036, 104, 220, lab('toe'), Math.min(1, (z.layersToe + t.prog.toe) / 6), '#2f6f8f');
        meter(c, 1036, 162, 220, lab('heel'), Math.min(1, (z.layersHeel + t.prog.heel) / 6), '#2f6f8f');
        meter(c, 1036, 220, 220, 'Chải bóng', z.buff, '#5a8faf');
        tr.cursor(c);
      },
    };
  };

  // ---------- shop integration ----------
  D.STORE = [
    { key: 'saddle', name: 'Xà phòng yên ngựa', desc: 'Tẩy bẩn và lớp xi cũ trên da', price: 35000, qty: 3 },
    { key: 'vinegar', name: 'Nước pha giấm', desc: 'Tẩy vết muối, ố nước', price: 15000, qty: 3 },
    { key: 'powder', name: 'Bột vệ sinh khử mùi', desc: 'Rắc bên trong giày', price: 20000, qty: 3 },
    { key: 'filler', name: 'Kem trám da', desc: 'Lấp vết nứt, lỗ nhỏ', price: 40000, qty: 2 },
    { key: 'conditioner', name: 'Kem dưỡng da', desc: 'Làm mềm, nuôi da', price: 40000, qty: 3 },
    { key: 'wax', name: 'Xi sáp', desc: 'Đánh bóng, đánh gương', price: 45000, qty: 3 },
  ];
  D.storeHtml = s => D.STORE.map(it => `<div class="srow"><div><b>${it.name}</b><small>${it.desc} · đang có ${s.supplies[it.key] || 0}</small></div><span class="price">${G.money(it.price)}<small> / ${it.qty} lần</small></span><button class="primary sm" data-dbuy="${it.key}" ${s.money < it.price ? 'disabled' : ''}>Mua</button></div>`).join('')
    + '<h4>Xi kem màu (mua một lần)</h4>' + Object.entries(G.CREAMS).map(([k, v]) => { const own = (s.creams || []).includes(k); return `<div class="srow"><span class="sw big" style="background:${v.hex}"></span><div><b>Xi kem ${v.name}</b><small>${own ? 'Đã có' : 'Một hộp dùng mãi'}</small></div><span class="price">${own ? '' : G.money(25000)}</span>${own ? '<span class="owned">✓</span>' : `<button class="primary sm" data-dbuy="cream:${k}" ${s.money < 25000 ? 'disabled' : ''}>Mua</button>`}</div>`; }).join('');
  D.storeItem = key => key.startsWith('cream:') ? { key, price: 25000 } : D.STORE.find(q => q.key === key);
  D.give = it => { const s = G.state; if (it.key.startsWith('cream:')) { s.creams = s.creams || []; s.creams.push(it.key.slice(6)); } else s.supplies[it.key] = (s.supplies[it.key] || 0) + it.qty; };
  D.unlock = s => {
    if (s.dressUnlocked) return false;
    s.dressUnlocked = true; s.creams = ['black', 'darkbrown'];
    ['saddle', 'vinegar', 'powder', 'filler', 'conditioner', 'wax'].forEach(k => (s.supplies[k] = (s.supplies[k] || 0) + (k === 'filler' ? 1 : 2)));
    return true;
  };
  D.addToDay = (s, types, r) => {
    if (s.day < 3 && !s.demo) return;
    const first = D.unlock(s);
    if (s.demo) { const rest = types.filter(t => !(G.ITEMS[t] && G.ITEMS[t].dress)).slice(0, 1); types.splice(0, types.length, 'oxford', 'derby', ...rest); return; }
    const pick = first || s.demo ? 'oxford' : G.pick(['oxford', 'derby'], r);
    if (types.length >= 3) types[types.length - 1] = pick; else types.push(pick);
    if (s.demo && !types.includes('derby')) types.splice(1, 0, 'derby');
  };
  const NEWC = [
    { name: 'Anh Quân', role: 'Sắp làm chú rể', look: { skin: '#f0c8a6', hair: '#1a1410', hairStyle: 'short', shirt: '#2b3245', pants: '#22252e', shoes: '#1d1b1a' } },
    { name: 'Thầy Phúc', role: 'Giáo viên dạy Văn', look: { skin: '#e0b090', hair: '#3a3530', hairStyle: 'short', shirt: '#8a6a4a', pants: '#3a3430', shoes: '#4a2c1c', glasses: true } },
  ];
  D.fixCustomers = orders => {
    const today = new Set(orders.map(o => o.customer));
    orders.forEach(o => {
      if (!G.ITEMS[o.type].dress) return;
      const want = G.CUSTOMERS.find(c => c.name === (o.type === 'oxford' ? 'Anh Quân' : 'Thầy Phúc'));
      if (want && o.customer !== want) { const other = orders.find(q => q.customer === want); if (other) other.customer = o.customer; o.customer = want; }
    });
  };
  D.init = () => {
    NEWC.forEach(c => { if (!G.CUSTOMERS.find(q => q.name === c.name)) G.CUSTOMERS.push(c); });
    Object.assign(G.REQ, {
      oxford: ['Đôi oxford này mình định mang trong đám cưới, mà giờ bụi bặm, xi cũ đóng mảng, da khô nứt cả rồi. Tiệm phục hồi giúp mình nhé.', 'Giày oxford để lâu trong tủ, giờ vừa bẩn vừa xỉn, bên trong còn có mùi. Nhờ tiệm làm lại như mới.'],
      derby: ['Đôi derby đi dạy mấy năm, dầm mưa nhiều nên ố muối, da khô cứng, mũi trầy hết. Tiệm làm giúp thầy nhé.', 'Giày derby của tôi bụi bẩn, có vết muối, da nứt ở nếp gấp. Sửa giúp tôi cho tươm tất.'],
    });
    Object.assign(G.STORY, {
      oxford: ['Trong giày có tấm thiệp cưới viết dở: “Gửi em, ngày chúng ta…”.', 'Dưới lót giày có ghi: “Quà tốt nghiệp của bố”.'],
      derby: ['Lót giày có dòng chữ: “Tặng thầy - lớp 12A khóa 2015”.', 'Trong giày có một viên phấn trắng đã mòn.'],
    });
    G.ARC['Anh Quân'] = ['Tháng sau mình cưới, muốn đôi giày này thật chỉn chu.', { good: 'Đám cưới ai cũng khen giày bóng như gương! Vợ mình còn hỏi đánh ở đâu.', bad: 'Hôm cưới giày hơi xỉn, chụp ảnh thấy rõ luôn...' }];
    G.ARC['Thầy Phúc'] = ['Đôi này thầy đi dạy mỗi ngày, đi bộ cũng nhiều.', { good: 'Học trò khen giày thầy mới, thầy vui lắm.', bad: 'Đi được ít hôm da lại khô cứng...' }];
    G.PITCH['Anh Quân'] = 0.95; G.PITCH['Thầy Phúc'] = 0.8;
    G.addWish('shine', { id: 'mirror', text: 'Mũi giày phải bóng như gương, soi được mặt luôn nhé.', clarify: 'Đánh xi sáp nhiều lớp mỏng ở mũi (từ 6 lớp), nhớ nhỏ nước.', fail: 'Mũi giày chưa bóng như gương mình mong...', check: z => z.layersToe >= 6 });
    G.addWish('shine', { id: 'matte', text: 'Đừng đánh bóng loáng quá, mình thích kiểu mờ tự nhiên.', clarify: 'Chỉ cần vài lớp sáp mỏng (tối đa 2 lớp), đừng đánh gương.', fail: 'Bóng loáng quá, không đúng kiểu mình thích...', check: z => z.layersToe <= 2 });
    G.addWish('cream', { id: 'keepcolor', text: 'Giữ đúng màu da cũ nhé, đừng làm sậm đi.', clarify: 'Chọn xi kem cùng tông hoặc nhạt hơn một chút.', fail: 'Màu giày bị sậm đi rồi...', check: z => z.creamOk });
    G.addWish('cond', { id: 'soft', text: 'Da cứng quá, làm sao cho nó mềm lại giúp mình.', clarify: 'Dưỡng da thật kỹ, nhất là chỗ nếp gấp.', fail: 'Da vẫn còn cứng...', check: z => z.quality >= 80 });
    G.addWish('inside', { id: 'fresh', text: 'Bên trong hơi... có mùi, xử lý giúp mình với.', clarify: 'Rắc bột khử mùi rồi lắc sạch ra.', fail: 'Bên trong vẫn còn mùi...', check: z => z.quality >= 75 });
    G.search.add({ id: 'proc', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Quy trình phục hồi giày da của thợ lâu năm', keys: ['quy trinh', 'phuc hoi giay', 'giay da', 'giay tay', 'giay au', 'thu tu'], snippet: 'Tháo dây, đặt form → chải bụi → tẩy xi cũ → vệ sinh trong → trám → dưỡng → xi kem → đánh bóng...', body: ['Thứ tự chuẩn: <b>1.</b> Tháo dây, đặt cây giữ form. <b>2.</b> Chải bụi (cả đường may viền đế). <b>3.</b> Tẩy xi cũ / vết muối. <b>4.</b> Vệ sinh bên trong (có thể làm sau bước 1). <b>5.</b> Trám vết nứt. <b>6.</b> Dưỡng da. <b>7.</b> Lên màu xi kem. <b>8.</b> Đánh bóng, đánh gương.', 'Sai thứ tự sẽ phản tác dụng: đánh xi đè lên xi cũ thì không bám, lên màu trước khi trám thì vết trám lộ màu, dùng cồn hay giấm mà không dưỡng lại thì da nứt.'], learn: { proc: true } });
    G.search.add({ id: 'oldwax', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Tẩy lớp xi cũ đóng mảng trên giày da', keys: ['xi cu', 'dong mang', 'tay xi', 'lop xi'], snippet: 'Xà phòng yên ngựa (saddle soap) làm mềm và lấy đi lớp xi cũ...', body: ['Lớp xi cũ tẩy tốt nhất bằng <b>xà phòng yên ngựa</b>. Cồn cũng tẩy được nhưng làm da khô, phải dưỡng lại kỹ.', 'Nước lã gần như vô tác dụng với sáp.'], learn: { stain: ['oldwax', { saddle: 'good', alcohol: 'ok', water: 'bad' }] } });
    G.search.add({ id: 'salt', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Vết muối trắng trên giày da sau mùa mưa', keys: ['vet muoi', 'muoi trang', 'o nuoc', 'nuoc mua', 'giam'], snippet: 'Khăn ẩm pha giấm loãng hòa tan muối, sau đó bắt buộc dưỡng da...', body: ['Vết muối tan trong <b>nước pha giấm</b>. Xà phòng yên ngựa chỉ đỡ một phần.', 'Giấm làm da khô: luôn <b>dưỡng da</b> ngay sau đó.'], learn: { stain: ['salt', { vinegar: 'good', saddle: 'ok', alcohol: 'bad' }] } });
    G.search.add({ id: 'mirror', site: 'thoitrangtre.vn', title: 'Đánh giày bóng như gương: bí quyết nhiều lớp mỏng', keys: ['danh guong', 'bong nhu guong', 'mirror', 'xi sap', 'danh bong'], snippet: 'Khoảng 6-7 lớp sáp mỏng ở mũi và gót, nhỏ nước giữa các lớp...', body: ['Đánh gương chỉ ở <b>mũi và gót</b>, khoảng <b>6-7 lớp sáp mỏng</b>, nhỏ vài giọt nước giữa các lớp.', '<b>Tuyệt đối không</b> đánh sáp dày ở vùng nếp gấp: sáp sẽ nứt khi đi.', 'Cuối cùng chải thật nhanh bằng bàn chải lông ngựa.'], learn: {} });
  };

  D.init();
  // test hook
  D.demoState = () => { const s = G.newState(); s.day = 3; s.money = 500000; s.demo = true; s.tut = { bench: 1, shop: 1, first: 1, accept: 1 }; return s; };
})();
