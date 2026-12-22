/* Xưởng Nhỏ - dress shoes (Oxford, Derby): full leather restoration workflow */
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
      if (z.type === 'wash') {
        c.save(); c.clip(P);
        const salt = z.stainKind === 'salt';
        for (const cl of z.cells) {
          if (cl.d > 0.02) { c.fillStyle = `rgba(168,156,136,${Math.min(0.4, cl.d * 0.32)})`; A.circle(c, cl.x + 6, cl.y + 6, 9.5); c.fill(); }
          if (cl.s > 0.02) { c.fillStyle = salt ? `rgba(244,240,230,${Math.min(0.7, cl.s * 0.55)})` : `rgba(40,30,22,${Math.min(0.55, cl.s * 0.45)})`; A.circle(c, cl.x + 6, cl.y + 6, 9.5); c.fill(); }
        }
        c.restore();
        // welt dust line
        const wd = z.cells.filter(q => q.y > 384).reduce((a, q) => a + q.d, 0) / Math.max(1, z.cells.filter(q => q.y > 384).length);
        if (wd > 0.03) { c.fillStyle = `rgba(170,160,140,${Math.min(0.85, wd)})`; c.fillRect(94, 395, 644, 9); }
        c.save(); c.clip(P);
        for (const cl of z.cells) {
          if (cl.f < 0.05) continue; const r = 4 + Math.min(1, cl.f) * 6, ox = ((cl.x * 7) % 5) - 2, oy = ((cl.y * 3) % 5) - 2;
          c.fillStyle = `rgba(255,255,255,${Math.min(0.92, cl.f * 0.8)})`; A.circle(c, cl.x + 6 + ox, cl.y + 6 + oy, r); c.fill();
          c.strokeStyle = `rgba(200,220,235,${Math.min(0.5, cl.f * 0.4)})`; c.lineWidth = 0.8; c.stroke();
          if (cl.f > 0.6) { c.fillStyle = 'rgba(255,255,255,.95)'; A.circle(c, cl.x + 4 + ox, cl.y + 3 + oy, 1.4); c.fill(); }
        }
        c.restore();
      } else if (z.type === 'cream') {
        c.save(); c.clip(P);
        const bad = z.creamKey && !z.creamOk;
        for (const cl of z.cells) {
          const k = Math.min(1, cl.m / cl.t), a = 0.16 * (1 - k);
          if (a > 0.01) { c.fillStyle = `rgba(214,204,186,${a * 0.75})`; A.circle(c, cl.x + 6, cl.y + 6, 9.5); c.fill(); }
          if (bad && cl.m > 0.1) { c.fillStyle = G.rgba(z.creamHex, Math.min(0.35, cl.m * 0.24)); A.circle(c, cl.x + 6, cl.y + 6, 9.5); c.fill(); }
        }
        c.restore();
        for (const sc of z.scuffs) { const a = 0.75 * (1 - sc.p); if (a < 0.02) continue; c.strokeStyle = `rgba(214,200,176,${a})`; c.lineWidth = 1.4; c.lineCap = 'round'; for (let k = -1; k <= 1; k++) A.line(c, sc.x + k * 2, sc.y + k * 3, sc.x + Math.cos(sc.a) * sc.l + k * 2, sc.y + Math.sin(sc.a) * sc.l + k * 3); }
      } else if (z.type === 'shine') {
        const n = z.layersToe; if (!n && !(z.fog > 0.02)) continue;
        c.save(); c.clip(P);
        const e = REG.toe, q = Math.min(1, n / 5);
        const g2 = c.createRadialGradient(e.x - e.rx * 0.25, e.y - e.ry * 0.4, 2, e.x, e.y, e.rx);
        g2.addColorStop(0, `rgba(0,0,0,${0.25 * q})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.beginPath(); c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, 7); c.fill();
        const hA = Math.min(0.9, 0.14 * n + z.buff * 0.2), hx = e.x - e.rx * 0.1, hy = e.y - e.ry * 0.42;
        const hg = c.createRadialGradient(hx, hy, 0, hx, hy, e.rx * 0.7); hg.addColorStop(0, `rgba(255,255,255,${hA})`); hg.addColorStop(0.25, `rgba(255,255,255,${hA * 0.45})`); hg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = hg; c.beginPath(); c.ellipse(hx, hy, e.rx * 0.7, e.ry * 0.32, 0.28, 0, 7); c.fill();
        c.fillStyle = `rgba(255,255,255,${hA})`; c.beginPath(); c.ellipse(hx, hy, e.rx * 0.18, 2.2, 0.28, 0, 7); c.fill();
        if (n >= 5) { c.strokeStyle = `rgba(255,255,255,${0.35 + z.buff * 0.3})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x - 6, e.y - e.ry * 0.45, e.rx * 0.55, 4, -0.08, 0, 7); c.stroke(); }
        if (n >= 6) { // mirror: the workshop lamp reflected in the toe
          c.save(); c.translate(e.x + 8, e.y - 6); c.rotate(0.28); c.fillStyle = 'rgba(255,236,190,.85)'; A.rr(c, -9, -5, 18, 7, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; A.rr(c, -6, -4, 12, 3, 1.5); c.fill(); c.strokeStyle = 'rgba(255,240,210,.6)'; c.lineWidth = 1.2; A.line(c, 0, 2, 0, 12); c.restore();
        }
        if (z.fog > 0.02) { c.fillStyle = `rgba(230,226,218,${z.fog * 0.55})`; c.beginPath(); c.ellipse(e.x, e.y, e.rx * 0.95, e.ry * 0.9, 0, 0, 7); c.fill(); }
        c.restore();
      }
    }
  }
  function restoration(it) {
    const z = id => it.zones.find(q => q.id === id), wz = z('wash'), kz = z('cream'), sz = z('shine');
    const parts = [wz ? D.washClean(wz) : 1, kz ? kz.cells.filter(c => c.m >= c.t * 0.85).length / kz.cells.length : 1, kz ? kz.scuffs.reduce((a, s) => a + s.p, 0) / kz.scuffs.length : 1, sz ? Math.min(1, sz.layersToe / 6) : 1];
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
    const S = STYLES[style], r = o.rng, colr = G.pick(S.colors, r), P = upperP(style), rr = G.rng(Math.floor(r() * 1e6));
    const it = { style, color: colr.hex, colorName: colr.name, eyelets: EYE[style], zones: [], seqCounter: 0, inspected: true };
    const pin = (x, y) => ({ x, y }), tmp = A.makeCanvas(1, 1).getContext('2d'), grid = [];
    for (let y = 222; y < 404; y += 12) for (let x = 84; x < 748; x += 12) if (tmp.isPointInPath(P, x + 6, y + 6)) grid.push({ x, y });
    // step 1: dust everywhere (heavier on the welt), plus the style's stain: old wax caked on the toe, or white salt rings
    const salt = S.stain === 'salt', SC = salt ? { x: 430, y: 368, r: 46 } : { x: 676, y: 370, r: 42 };
    const wash = grid.map(({ x, y }) => {
      const d0 = 0.45 + rr() * 0.4 + (y > 384 ? 0.6 : 0), dd = Math.hypot((x + 6 - SC.x) / SC.r, (y + 6 - SC.y) / (SC.r * 0.75));
      const s0 = salt ? (dd < 1.1 ? Math.max(0, 1 - Math.abs(dd - 0.8) * 3.2) + (dd < 0.55 ? 0.25 : 0) : 0) : (dd < 1 ? 0.9 * (1 - dd * dd) + rr() * 0.3 : 0);
      return { x, y, d: d0, s: s0, d0, s0, f: 0 };
    });
    it.zones.push({ id: 'wash', type: 'wash', task: 'wash', step: 1, stainKind: salt ? 'salt' : 'oldwax', label: salt ? 'Bụi bẩn, vết muối ố nước' : 'Bụi bẩn, xi cũ đóng mảng', cells: wash, bbox: { ...BOX }, pin: pin(salt ? 430 : 640, 330), done: false, quality: 0 });
    // step 2: dry, faded leather + scuffs
    const cells = grid.map(({ x, y }) => ({ x, y, m: 0, t: inEll(REG.flex, x + 6, y + 6) ? 1.3 : 1 }));
    const scuffs = [[676, 360, -0.3], [704, 380, 0.4], [648, 384, -0.1], [106, 320, 1.2], [116, 360, 0.9], [520, 350, 0.2]].map(([x, y, a]) => ({ x, y, a, l: 18 + r() * 10, p: 0 }));
    it.zones.push({ id: 'cream', type: 'cream', task: 'cream', step: 2, label: 'Da khô xỉn, trầy xước', cells, scuffs, creamKey: null, creamOk: false, bbox: { ...BOX }, pin: pin(300, 300), done: false, quality: 0 });
    // step 3: toe mirror shine
    it.zones.push({ id: 'shine', type: 'shine', task: 'shine', step: 3, label: 'Mũi giày mất bóng', layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0, fog: 0, bbox: { ...BOX }, pin: pin(722, 340), done: false, quality: 0 });
    return it;
  }

  // ---------- registry ----------
  for (const [k, S] of Object.entries(STYLES)) G.ITEMS[k] = { name: S.name, base: S.base, dress: true, steps: true, draw: drawDress, make: o => makeDress(k, o) };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'prep') { z.unlaced = 0; z.treeIn = false; }
    else if (z.type === 'wash') z.cells.forEach(c => { c.d = Math.max(c.d, c.d0 * 0.4); c.s = Math.max(c.s, c.s0 * 0.4); c.f = 0; });
    else if (z.type === 'cream') { z.cells && z.cells.forEach(c => (c.m = 0)); z.scuffs.forEach(s => (s.p = 0)); z.creamKey = null; z.creamOk = false; }
    else if (z.type === 'shine') Object.assign(z, { layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0, fog: 0, cracked: false });
  };
  Object.assign(G.REDO_TEXT, { wash: 'Tắm lại giày', prep: 'Đặt lại form', dust: 'Chải lại bụi', inside: 'Vệ sinh lại bên trong', fill: 'Cạo lớp trám cũ', cond: 'Dưỡng lại da', cream: 'Lau lớp xi kem cũ', shine: 'Lau lớp sáp cũ' });
  G.TASK_NAME.prep = 'Chuẩn bị'; G.TASK_NAME.brush = 'Chải bụi'; G.TASK_NAME.inside = 'Vệ sinh bên trong'; G.TASK_NAME.fill = 'Trám nứt';
  G.TASK_NAME.condition = 'Dưỡng da'; G.TASK_NAME.cream = 'Lên màu xi kem'; G.TASK_NAME.shine = 'Đánh gương'; G.TASK_NAME.wash = 'Tắm giày bằng bọt xà phòng';
  Object.assign(G.TASK_COLOR, { wash: '#4f9ac4', prep: '#7a5a3a', brush: '#8a8070', inside: '#5a7a9a', fill: '#b08a5a', condition: '#c9963f', cream: '#6b3a26', shine: '#2f6f8f' });
  Object.assign(G.TASK_SVG, {
    wash: '<svg viewBox="-12 -12 24 24"><circle cx="-4" cy="2" r="5" fill="none" stroke-width="2.2"/><circle cx="5" cy="-3" r="3.5" fill="none" stroke-width="2.2"/><circle cx="4" cy="6" r="2"/></svg>',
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
    if (!['wash', 'prep', 'brush', 'inside', 'fill', 'condition', 'cream', 'shine'].includes(kind)) return baseIcon(ctx, kind, x, y, s, col);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    if (kind === 'wash') { ctx.lineWidth = 2.2; A.circle(ctx, -4, 2, 5); ctx.stroke(); A.circle(ctx, 5, -3, 3.5); ctx.stroke(); A.circle(ctx, 4, 6, 2); ctx.fill(); }
    else if (kind === 'prep') { ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(8, 6); ctx.moveTo(-6, 6); ctx.lineTo(-6, -2); ctx.quadraticCurveTo(0, -9, 6, -2); ctx.lineTo(6, 6); ctx.stroke(); }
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
  function circ(t, w) {
    if (t.lp) { const dx = w.x - t.lp.x, dy = w.y - t.lp.y; if (Math.hypot(dx, dy) > 0.4) { const h = Math.atan2(dy, dx); if (t.lh != null) { let da = h - t.lh; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; t.turn = (t.turn || 0) * 0.8 + da * 0.2; } t.lh = h; } }
    t.lp = { x: w.x, y: w.y };
    if (G.time - (t.cT || 0) > 0.09) { t.cT = G.time; SND.cloth(0.6); }
    return G.clamp(Math.abs(t.turn || 0) / 0.22, 0.45, 1) * (G.has('cloth2') ? 1.4 : 1);
  }
  const meter = (...a) => T.meter(...a);
  const roundTag = e => `<span class="tlabel">Độ tròn tay: <b style="color:${e > 0.7 ? '#3f9a5b' : e > 0.4 ? '#d9932f' : '#c9473a'}">${e > 0.7 ? 'đều, tròn' : e > 0.4 ? 'hơi méo' : 'đang chà thẳng'}</b></span>`;
  const wholeView = (b, r = 0) => b.focusRect(b.inst.ox + 70, b.inst.oy + 210, 700, 240, { min: 1.15, max: 1.5, r });

  const TA = G.TOOLART;
  // ===== STEP 1. WASH: saddle-soap foam, then wipe it off with a damp cloth =====
  const washClean = z => { let a = 0, b0 = 0; z.cells.forEach(c => { a += c.d + c.s; b0 += c.d0 + c.s0; }); return 1 - a / Math.max(0.001, b0); };
  const foamLeft = z => z.cells.filter(c => c.f > 0.15).length / z.cells.length;
  D.washClean = washClean;
  T.wash = (b, z) => {
    const t = { last: null, sfxT: 0, used: false, fin: false, mT: 0, spT: 0 };
    function finish() {
      if (t.fin) return; t.fin = true;
      const cl = washClean(z), fl = foamLeft(z);
      b.finishTask(cl * 100 - fl * 30, `Sạch ${Math.round(cl * 100)}%${fl > 0.03 ? `, còn bọt ${Math.round(fl * 100)}%` : ''}.`);
    }
    const tr = G.mkTray(b, () => [
      { k: 'soap', name: 'Xà phòng yên ngựa', sub: G.stockBadge('saddle'), icon: c => TA.jar(c, '#e9dcc0'), art: TA.horse },
      { k: 'cloth', name: 'Khăn ẩm', sub: 'lau sạch bọt', art: c => TA.cloth(c, '#e8e4da') },
    ], { right: () => '<button class="primary" id="wDone">Xong</button>', after: el => (el.querySelector('#wDone').onclick = finish) });
    const soapRadius = 49, clothRadius = 55;
    function work(a, w) {
      // Sample the whole stroke, even when pointer events are far apart.
      const start = b.L(a), end = b.L(w);
      const dx = end.x - start.x, dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);
      if (!distance && a !== w) return;
      const soap = tr.held === 'soap', radius = soap ? soapRadius : clothRadius;
      const steps = Math.max(1, Math.ceil(distance / 16));
      const d = distance ? distance / steps : 4;
      let touched = false, gained = 0;
      for (let i = 0; i < steps; i++) {
        const x = start.x + dx * (i + 0.5) / steps, y = start.y + dy * (i + 0.5) / steps;
        let paid = false;
        for (const cell of z.cells) {
          const u = cell.x + 6 - x, v = cell.y + 6 - y;
          const r2 = u * u + v * v;
          if (r2 >= radius * radius) continue;
          const weight = 1 - r2 / (radius * radius);
          if (soap) {
            if (!paid && !G.usePercent('saddle', d * 0.003)) return;
            paid = true;
            cell.f = Math.min(2.2, cell.f + 0.075 * d * weight);
          } else {
            if (cell.f <= 0) continue;
            const k = Math.min(cell.f, 0.14 * d * weight);
            cell.f -= k;
            const before = cell.d + cell.s, dust = Math.min(cell.d, k * 1.3);
            cell.d -= dust;
            cell.s = Math.max(0, cell.s - (k * 1.3 - dust) * 0.73);
            gained += before - cell.d - cell.s;
          }
          touched = true;
        }
      }
      if (!touched) return;
      if (soap) {
        if (Math.random() < 0.5) b.spawn({ x: w.x + (Math.random() - 0.5) * 30, y: w.y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 20, life: 0.8, r: 2 + Math.random() * 3, kind: 'ring', col: '#ffffff' });
        if (G.time - t.sfxT > 0.07) { t.sfxT = G.time; SND.bristle(0.5); }
      } else {
        if (Math.random() < 0.4) b.spawn({ x: w.x + (Math.random() - 0.5) * 20, y: w.y, vx: 0, vy: 30 + Math.random() * 30, life: 0.5, r: 1.6, kind: 'dot', col: '#b8a890', g: 60 });
        if (G.time - t.sfxT > 0.09) { t.sfxT = G.time; SND.cloth(0.8); }
        if (gained > 0.25 && G.time - t.spT > 0.5) { t.spT = G.time; stars(b, w.x, w.y, 3, 40); SND.sparkle(); }
      }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { wholeView(b); b.hint(`<b>Tắm giày</b><br>Cầm <b>xà phòng yên ngựa</b>, chà cho <b>bọt phủ kín</b> thân giày. Rồi cầm <b>khăn ẩm</b> lau sạch bọt: bọt cuốn theo bụi và ${z.stainKind === 'salt' ? 'vết muối' : 'xi cũ'}. Chỗ bẩn nặng thì chà bọt thêm lần nữa.`); tr.render(); },
      down(w) {
        if (!tr.need()) return;
        t.last = w; work(w, w);
      },
      move(w) { if (b.ptrDown && t.last && tr.held) { work(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (washClean(z) >= 0.97 && foamLeft(z) < 0.02 && !b.ptrDown) finish(); } },
      drawWorld(c) { if (!tr.held) return; const w = b.ptr; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2 / b.cam.z; A.circle(c, w.x, w.y, tr.held === 'soap' ? soapRadius : clothRadius); c.stroke(); },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Sạch bụi & ' + (z.stainKind === 'salt' ? 'vết muối' : 'xi cũ'), washClean(z), '#5a8faf'); meter(c, 1036, 162, 220, 'Bọt còn trên giày', foamLeft(z), '#c9c2b4'); tr.cursor(c); },
    };
  };

  // ===== STEP 2. COLOUR: pick a cream tin, rub circles: dry leather turns rich, scuffs vanish =====
  const creamCov = z => z.cells.filter(c => c.m >= c.t * 0.85).length / z.cells.length;
  const scuffCov = z => z.scuffs.reduce((a, s) => a + s.p, 0) / z.scuffs.length;
  T.cream = (b, z) => {
    const it = b.inst, t = { key: z.creamKey, eff: 0, lp: null, lh: null, turn: 0, mT: 0, fin: false, used: false };
    const judge = k => { if (k === 'neutral') return { ok: true, power: 0.6 }; const dE = G.deltaE(G.CREAMS[k].hex, it.color), Lc = G.lab(G.CREAMS[k].hex)[0], Ls = G.lab(it.color)[0]; return { ok: dE < 25 && Lc >= Ls - 6, power: 1, darker: Lc < Ls - 6 }; };
    function finish() {
      if (t.fin || !t.key) return; t.fin = true; const j = judge(t.key), cv = creamCov(z), sc = scuffCov(z);
      b.finishTask((j.ok ? 20 : j.darker ? 0 : 8) + cv * 55 + sc * 25, `${j.ok ? 'Màu xi hợp tông.' : j.darker ? 'Xi sậm hơn da: lem màu.' : 'Xi lệch màu.'} Phủ ${Math.round(cv * 100)}%, hết trầy ${Math.round(sc * 100)}%.`);
    }
    const tr = G.mkTray(b, () => { const own = G.state.creams || []; return Object.entries(G.CREAMS).map(([k, v]) => ({ k, name: v.name, sub: G.stockBadge('cream:' + k), dis: !own.includes(k), icon: c => TA.tin(c, v.hex), art: c => TA.cloth(c, v.hex) })); }, {
      right: () => `<span id="rnd"></span><button class="primary" id="kDone" ${t.key ? '' : 'disabled'}>Xong</button>`,
      after: el => (el.querySelector('#kDone').onclick = finish),
      onPick: k => {
        const j = judge(k);
        G.ui.toast(j.ok ? `Xi kem <b>${G.CREAMS[k].name}</b> hợp với màu da.` : `Xi kem <b>${G.CREAMS[k].name}</b> ${j.darker ? 'sậm hơn màu da' : 'lệch màu da'}: xoa thử là thấy loang ngay.`, j.ok ? 'good' : 'warn');
      },
    });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { wholeView(b, 0.03); b.hint('<b>Lên màu</b><br>Chọn <b>hộp xi kem</b> cùng tông với màu da (nhạt hơn một chút cũng được), rồi <b>xoa vòng tròn</b> khắp thân giày. Da xỉn khô sẽ đậm và bóng dầu lại, vết trầy biến mất.'); tr.render(); },
      down() { t.lp = null; t.lh = null; tr.need(); },
      move(w) {
        if (!b.ptrDown || !tr.held) return; const e = circ(t, w); t.eff = t.eff * 0.9 + e * 0.1; const L = b.L(w), pw = judge(tr.held).power;
        if (!z.cells.some(c => Math.hypot(c.x+6-L.x,c.y+6-L.y)<40)) return;
        if (!G.usePercent('cream:' + tr.held, 0.014 * e)) return;
        if (t.key !== tr.held) {
          t.key = z.creamKey = tr.held;
          z.creamOk = judge(t.key).ok;
          z.creamHex = G.CREAMS[t.key].hex;
          tr.render();
        }
        z.cells.forEach(c => { const d = Math.hypot(c.x + 6 - L.x, c.y + 6 - L.y); if (d < 40) c.m = Math.min(1.8, c.m + 0.2 * e * pw * (1 - d / 48)); });
        z.scuffs.forEach(s => { const mx = s.x + Math.cos(s.a) * s.l / 2, my = s.y + Math.sin(s.a) * s.l / 2; if (Math.hypot(L.x - mx, L.y - my) < 32) s.p = Math.min(1, s.p + 0.08 * e * pw); });
        if (Math.random() < 0.25) b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.5, r: 3, kind: 'ring', col: z.creamHex || '#f3e2b8' });
      },
      update(dt) { t.mT += dt; if (t.mT > 0.25) { t.mT = 0; const r = document.getElementById('rnd'); if (r && t.key) r.innerHTML = roundTag(t.eff); if (t.key && creamCov(z) >= 0.97 && scuffCov(z) >= 0.97 && !b.ptrDown) { SND.sparkle(); finish(); } } },
      drawWorld(c) { if (!tr.held) return; const w = b.ptr; c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2 / b.cam.z; A.circle(c, w.x, w.y, 36); c.stroke(); },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Da được lên màu', creamCov(z), '#6b3a26'); meter(c, 1036, 162, 220, 'Hết vết trầy', scuffCov(z), '#8a5a34'); tr.cursor(c); },
    };
  };

  // ===== STEP 3. MIRROR SHINE: slow steady circles on the toe, a drop of water between layers =====
  T.shine = (b, z) => {
    const it = b.inst, E = REG.toe, GOAL = 6;
    const t = { used: false, prog: 0, wet: true, lp: null, lh: null, turn: 0, eff: 0, fogHits: 0, warnT: 0, done: false };
    const onToe = L => ((L.x - E.x) / (E.rx * 1.35)) ** 2 + ((L.y - E.y) / (E.ry * 1.6)) ** 2 <= 1;
    const matte = () => (b.order.wishes || []).some(w => w.id === 'matte');
    function finish() {
      if (t.done) return; t.done = true;
      const n = z.layersToe, q = matte() ? (n >= 1 && n <= 2 ? 96 : n === 0 ? 30 : 55) : Math.min(n, GOAL) / GOAL * 88 + 12 - t.fogHits * 2;
      z.buff = Math.min(1, n / GOAL);
      b.finishTask(q, `Mũi giày ${n} lớp sáp${t.fogHits ? `, ${t.fogHits} lần bị mờ do xoay nhanh` : ''}.`);
    }
    const tr = G.mkTray(b, () => [{ k: 'wax', name: 'Xi sáp + khăn', sub: G.stockBadge('wax'), icon: c => TA.tin(c, '#1f1c1a', 'XI SÁP'), art: c => TA.cloth(c, '#2a2522') }],
      { right: () => '<span id="rnd"></span><button class="primary" id="sDone">Xong</button>', after: el => (el.querySelector('#sDone').onclick = finish) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() {
        Object.assign(z, { layersToe: 0, layersHeel: 0, flexWax: 0, buff: 0, fog: 0 });
        b.focusRect(it.ox + 590, it.oy + 316, 190, 110, { max: 3 });
        b.hint(`<b>Đánh gương</b><br>Cầm <b>xi sáp</b>, giữ chuột và <b>xoay vòng tròn chậm, đều</b> trên mũi giày. Xong mỗi lớp, <b>nhấp một cái</b> lên mũi giày để nhỏ giọt nước rồi đánh lớp tiếp. ${matte() ? 'Khách thích <b>bóng mờ tự nhiên</b>: 1-2 lớp là đủ, bấm <b>Xong</b>.' : `Đủ <b>${GOAL} lớp</b> là bóng như gương.`} Xoay quá nhanh sáp sẽ bị mờ.`);
        tr.render();
      },
      down(w) {
        if (!tr.need()) return;
        t.used = true;
        t.lp = null; t.lh = null;
        if (!t.wet && onToe(b.L(w))) {
          t.wet = true; G.sfx.drop();
          for (let n = 0; n < 6; n++) b.spawn({ x: w.x + (Math.random() - 0.5) * 8, y: w.y - 4, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 30, life: 0.45, r: 2, kind: 'dot', col: '#bfe3ff' });
          b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.6, r: 6, kind: 'ring', col: '#bfe3ff' });
        }
      },
      move(w) {
        if (!b.ptrDown || !t.used || t.done || z.layersToe >= GOAL) return;
        const L = b.L(w); if (!onToe(L)) return;
        if (!t.wet) { if (G.time - t.warnT > 2) { t.warnT = G.time; G.ui.toast('Mũi giày khô rồi, <b>nhấp một cái</b> để nhỏ giọt nước.'); } return; }
        const e = circ(t, w); t.eff = t.eff * 0.9 + e * 0.1;
        if ((b.ptrSpeed || 0) * b.cam.z > 1700) { // screen px per second
          z.fog = Math.min(1, z.fog + 0.035); t.prog = Math.max(0, t.prog - 0.004);
          if (G.time - t.warnT > 1.6) { t.warnT = G.time; t.fogHits++; G.ui.toast('Xoay nhanh quá, sáp bị <b>mờ</b>. Chậm lại!', 'warn'); }
          return;
        }
        if (!G.usePercent('wax', 0.08 * e)) return;
        t.prog += 0.024 * e * (1 - z.fog * 0.5); z.fog = Math.max(0, z.fog - 0.012);
        if (z.layersToe >= 1 && Math.random() < 0.12) SND.squeak(z.layersToe);
        if (t.prog >= 1) {
          t.prog = 0; z.layersToe++; t.wet = false; SND.ting(); stars(b, it.ox + E.x, it.oy + E.y, 4 + z.layersToe, E.rx * 1.4);
          if (z.layersToe >= GOAL) { SND.sparkle(); G.ui.toast('<b>Mũi giày bóng như gương!</b>', 'good'); for (let k = 0; k < 3; k++) setTimeout(() => stars(b, it.ox + E.x, it.oy + E.y, 8, E.rx * 1.6), k * 200); setTimeout(finish, 900); }
          else if (matte() && z.layersToe === 2) G.ui.toast('Đủ độ bóng mờ khách thích rồi, bấm <b>Xong</b>.', 'tip');
        }
      },
      update(dt) { z.fog = Math.max(0, z.fog - dt * 0.08); const r = document.getElementById('rnd'); if (r && t.used) r.innerHTML = roundTag(t.eff); },
      drawWorld(c) {
        if (!tr.held || t.done) return;
        c.save(); c.setLineDash([5, 4]); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,215,120,.8)'; c.beginPath(); c.ellipse(it.ox + E.x, it.oy + E.y, E.rx, E.ry, 0, 0, 7); c.stroke(); c.restore();
        if (!t.wet) {
          const u = 1 / b.cam.z, x = it.ox + E.x, y = it.oy + E.y - E.ry - 20 * u + Math.sin(G.time * 5) * 3 * u;
          c.fillStyle = '#7cc4f0'; c.beginPath(); c.moveTo(x, y - 12 * u); c.quadraticCurveTo(x + 8 * u, y, x, y + 5 * u); c.quadraticCurveTo(x - 8 * u, y, x, y - 12 * u); c.fill();
          c.fillStyle = '#fff'; c.font = `700 ${(13 * u).toFixed(2)}px ${G.FONT}`; c.textAlign = 'center'; c.fillText('Nhấp để nhỏ nước', x, y - 18 * u);
        }
      },
      drawScreen(c) {
        meter(c, 1036, 104, 220, `Độ bóng: lớp ${Math.min(z.layersToe, GOAL)}/${GOAL}`, Math.min(1, (z.layersToe + t.prog) / GOAL), '#2f6f8f');
        meter(c, 1036, 162, 220, 'Sáp bị mờ', z.fog, '#c9473a');
        tr.cursor(c);
      },
    };
  };

  // ===== 3. INSIDE: powder, rest, shake by hand =====
  T.inside = (b, z) => {
    const C = { x: 640, y: 390, rx: 330, ry: 190 }, cells = [];
    for (let y = C.y - C.ry; y < C.y + C.ry; y += 18) for (let x = C.x - C.rx; x < C.x + C.rx; x += 18) if (((x + 9 - C.x) / (C.rx * 0.86)) ** 2 + ((y + 9 - C.y) / (C.ry * 0.8)) ** 2 <= 1) cells.push({ x, y, l: 0 });
    const t = { phase: 'sprinkle', used: false, wait: 0, odor: 1, shake: 0, lastX: null, initSum: 0, clumps: 0, cov: 0, fade: 0, idle: 0, wT: 0 };
    const S = w => b.toScreen(w.x, w.y);
    const tr = G.mkTray(b, () => [
      { k: 'powder', name: 'Bột khử mùi', sub: G.stockBadge('powder'), art: TA.powder },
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
          t.used = true;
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
        if (pouring && G.usePercent('powder', dt * 2.5)) {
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
        c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `800 18px ${G.FONT}`; c.textAlign = 'center'; c.fillText('XƯỞNG NHỎ', C.x, C.y + 30);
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

  // ---------- shop integration ----------
  D.STORE = [
    { key: 'saddle', name: 'Xà phòng yên ngựa', desc: 'Tắm giày da: tẩy bụi, xi cũ, vết muối', price: 35000, qty: 3 },
    { key: 'vinegar', name: 'Nước pha giấm', desc: 'Tẩy vết muối, ố nước', price: 15000, qty: 3 },
    { key: 'powder', name: 'Bột vệ sinh khử mùi', desc: 'Rắc bên trong giày', price: 20000, qty: 3 },
    { key: 'wax', name: 'Xi sáp', desc: 'Đánh bóng, đánh gương', price: 45000, qty: 3 },
  ];
  D.storeHtml = s => D.STORE.map(it => `<div class="srow"><div><b>${it.name}</b><small>${it.desc} · đang có ${s.supplies[it.key] || 0}</small></div><span class="price">${G.money(it.price)}<small> / ${it.qty} lần</small></span><button class="primary sm" data-dbuy="${it.key}" ${s.money < it.price ? 'disabled' : ''}>Mua</button></div>`).join('')
    + '<h4>Xi kem màu (mua một lần)</h4>' + Object.entries(G.CREAMS).map(([k, v]) => { const own = (s.creams || []).includes(k); return `<div class="srow"><span class="sw big" style="background:${v.hex}"></span><div><b>Xi kem ${v.name}</b><small>${own ? 'Đã có' : 'Một hộp dùng mãi'}</small></div><span class="price">${own ? '' : G.money(25000)}</span>${own ? '<span class="owned">✓</span>' : `<button class="primary sm" data-dbuy="cream:${k}" ${s.money < 25000 ? 'disabled' : ''}>Mua</button>`}</div>`; }).join('');
  D.storeItem = key => key.startsWith('cream:') ? { key, price: 25000 } : D.STORE.find(q => q.key === key);
  D.give = it => { const s = G.state; if (it.key.startsWith('cream:')) { s.creams = s.creams || []; s.creams.push(it.key.slice(6)); } else s.supplies[it.key] = (s.supplies[it.key] || 0) + it.qty; };
  D.unlock = s => {
    if (s.dressUnlocked) return false;
    s.dressUnlocked = true; s.creams = ['black', 'darkbrown'];
    ['saddle', 'vinegar', 'powder', 'wax'].forEach(k => (s.supplies[k] = (s.supplies[k] || 0) + 2));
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
      derby: ['Đôi derby đi dạy mấy năm, dầm mưa nhiều nên ố muối, da khô cứng, mũi trầy hết. Tiệm làm giúp mình nhé.', 'Giày derby của tôi bụi bẩn, có vết muối, da nứt ở nếp gấp. Sửa giúp tôi cho tươm tất.'],
    });
    Object.assign(G.STORY, {
      oxford: ['Trong giày có tấm thiệp cưới viết dở: “Gửi em, ngày chúng ta…”.', 'Dưới lót giày có ghi: “Quà tốt nghiệp của bố”.'],
      derby: ['Lót giày có dòng chữ: “Tặng thầy - lớp 12A khóa 2015”.', 'Trong giày có một viên phấn trắng đã mòn.'],
    });
    G.ARC['Anh Quân'] = ['Tháng sau mình cưới, muốn đôi giày này thật chỉn chu.', { good: 'Đám cưới ai cũng khen giày bóng như gương! Vợ mình còn hỏi đánh ở đâu.', bad: 'Hôm cưới giày hơi xỉn, chụp ảnh thấy rõ luôn...' }];
    G.ARC['Thầy Phúc'] = ['Đôi này thầy đi dạy mỗi ngày, đi bộ cũng nhiều.', { good: 'Học trò khen giày thầy mới, thầy vui lắm.', bad: 'Đi được ít hôm da lại khô cứng...' }];
    G.PITCH['Anh Quân'] = 0.95; G.PITCH['Thầy Phúc'] = 0.8;
    G.addWish('shine', { id: 'mirror', text: 'Mũi giày phải bóng như gương, soi được mặt luôn nhé.', clarify: 'Đánh đủ 6 lớp sáp ở mũi giày, xoay chậm và nhỏ nước giữa các lớp.', fail: 'Mũi giày chưa bóng như gương mình mong...', check: z => z.layersToe >= 6 });
    G.addWish('shine', { id: 'matte', text: 'Đừng đánh bóng loáng quá, mình thích kiểu mờ tự nhiên.', clarify: 'Chỉ đánh 1-2 lớp sáp rồi dừng, đừng đánh gương.', fail: 'Bóng loáng quá, không đúng kiểu mình thích...', check: z => z.layersToe <= 2 });
    G.addWish('cream', { id: 'keepcolor', text: 'Giữ đúng màu da cũ nhé, đừng làm sậm đi.', clarify: 'Chọn xi kem cùng tông hoặc nhạt hơn một chút.', fail: 'Màu giày bị sậm đi rồi...', check: z => z.creamOk });
    G.addWish('inside', { id: 'fresh', text: 'Bên trong hơi... có mùi, xử lý giúp mình với.', clarify: 'Rắc bột khử mùi rồi lắc sạch ra.', fail: 'Bên trong vẫn còn mùi...', check: z => z.quality >= 75 });
    G.search.add({ id: 'proc', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Phục hồi giày da trong 3 bước', keys: ['quy trinh', 'phuc hoi giay', 'giay da', 'giay tay', 'giay au', 'thu tu'], snippet: 'Tắm giày bằng bọt xà phòng yên ngựa → lên màu xi kem → đánh gương mũi giày...', body: ['<b>1. Tắm giày:</b> chà xà phòng yên ngựa cho nổi bọt, rồi lau khăn ẩm. Bọt cuốn theo bụi, xi cũ và vết muối.', '<b>2. Lên màu:</b> chọn xi kem cùng tông hoặc nhạt hơn màu da một chút, xoa vòng tròn khắp giày.', '<b>3. Đánh gương:</b> xoay chậm, đều trên mũi giày; mỗi lớp xong nhỏ một giọt nước. Khoảng 6 lớp là soi được mặt.'], learn: {} });
    G.search.add({ id: 'oldwax', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Tẩy lớp xi cũ đóng mảng trên giày da', keys: ['xi cu', 'dong mang', 'tay xi', 'lop xi'], snippet: 'Xà phòng yên ngựa (saddle soap) làm mềm và lấy đi lớp xi cũ...', body: ['Lớp xi cũ tẩy tốt nhất bằng <b>xà phòng yên ngựa</b>. Cồn cũng tẩy được nhưng làm da khô, phải dưỡng lại kỹ.', 'Nước lã gần như vô tác dụng với sáp.'], learn: { stain: ['oldwax', { saddle: 'good', alcohol: 'ok', water: 'bad' }] } });
    G.search.add({ id: 'salt', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Vết muối trắng trên giày da sau mùa mưa', keys: ['vet muoi', 'muoi trang', 'o nuoc', 'nuoc mua', 'giam'], snippet: 'Khăn ẩm pha giấm loãng hòa tan muối, sau đó bắt buộc dưỡng da...', body: ['Vết muối tan trong <b>nước pha giấm</b>. Xà phòng yên ngựa chỉ đỡ một phần.', 'Giấm làm da khô: luôn <b>dưỡng da</b> ngay sau đó.'], learn: { stain: ['salt', { vinegar: 'good', saddle: 'ok', alcohol: 'bad' }] } });
    G.search.add({ id: 'mirror', site: 'thoitrangtre.vn', title: 'Đánh giày bóng như gương: bí quyết nhiều lớp mỏng', keys: ['danh guong', 'bong nhu guong', 'mirror', 'xi sap', 'danh bong'], snippet: 'Khoảng 6-7 lớp sáp mỏng ở mũi và gót, nhỏ nước giữa các lớp...', body: ['Đánh gương chỉ ở <b>mũi và gót</b>, khoảng <b>6-7 lớp sáp mỏng</b>, nhỏ vài giọt nước giữa các lớp.', '<b>Tuyệt đối không</b> đánh sáp dày ở vùng nếp gấp: sáp sẽ nứt khi đi.', 'Cuối cùng chải thật nhanh bằng bàn chải lông ngựa.'], learn: {} });
  };

  D.init();
  // test hook
  D.demoState = () => { const s = G.newState(); s.day = 3; s.money = 500000; s.demo = true; s.tut = { bench: 1, shop: 1, first: 1, accept: 1 }; return s; };
})();
