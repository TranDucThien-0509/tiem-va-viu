/* Xưởng Nhỏ - items (art + damage zones) */
(() => {
  'use strict';
  const A = G.art;
  const MM = (G.MM = 1.3); // local px per millimetre

  G.PIGMENTS = {
    red: { name: 'Đỏ', hex: '#d0262b' },
    yellow: { name: 'Vàng', hex: '#f2c41a' },
    blue: { name: 'Lam', hex: '#1f4fa8' },
    white: { name: 'Trắng', hex: '#f6f3ea' },
    black: { name: 'Đen', hex: '#26221f' },
  };
  G.PIG_ORDER = ['red', 'yellow', 'blue', 'white', 'black'];
  G.recipeHex = rec => G.mixPaint(Object.entries(rec).map(([k, w]) => ({ hex: G.PIGMENTS[k].hex, w })));

  G.THREADS = {
    navy: { name: 'Xanh navy', hex: '#28406e' }, black: { name: 'Đen', hex: '#1d1d22' }, white: { name: 'Trắng', hex: '#efeae0' },
    blue: { name: 'Xanh dương', hex: '#5a7fb8' }, tan: { name: 'Nâu bò', hex: '#9a5a26' }, brown: { name: 'Nâu đậm', hex: '#5a3826' },
    red: { name: 'Đỏ rượu', hex: '#8e2f32' }, olive: { name: 'Xanh rêu', hex: '#7a8a3a' },
    cream: { name: 'Kem', hex: '#d5bd97' }, pink: { name: 'Hồng', hex: '#cf9492' },
  };
  G.FILAMENTS = {
    black: { name: 'Đen', hex: '#232327' }, white: { name: 'Trắng', hex: '#ecebe6' }, brown: { name: 'Nâu', hex: '#6a4630' },
    silver: { name: 'Bạc', hex: '#b9bec4' },
  };
  G.STAIN = {
    mud: { name: 'Bùn đất', hex: '#5b3d22' }, oil: { name: 'Dầu mỡ', hex: '#3a2f1c' },
    ink: { name: 'Mực bút', hex: '#1b2a78' }, coffee: { name: 'Cà phê', hex: '#6e3f17' },
    oldwax: { name: 'Xi cũ', hex: '#cfc6b2' }, salt: { name: 'Muối', hex: '#f1ede2' },
  };

  // ---------- helpers ----------
  G.alphaSum = c => { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 3; i < d.length; i += 8) s += d[i]; return s / 255; };
  const polyPath = pts => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); return p; };
  const bboxOf = (pts, m) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x = Math.min(...xs) - m, y = Math.min(...ys) - m; return { x, y, w: Math.max(...xs) + m - x, h: Math.max(...ys) + m - y }; };
  const jag = (a, b, r, n, amp) => { const out = [a]; for (let i = 1; i < n; i++) { const t = i / n; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); out.push([a[0] + dx * t - (dy / L) * (r() - 0.5) * amp, a[1] + dy * t + (dx / L) * (r() - 0.5) * amp]); } out.push(b); return out; };

  function makeStain(type, rad, seed) {
    const RES = 2, size = Math.ceil(rad * 2 * RES), c = A.makeCanvas(size, size), x = c.getContext('2d', { willReadFrequently: true }), r = G.rng(seed), m = size / 2;
    const hex = G.STAIN[type].hex;
    const blob = (bx, by, br, a) => { const g = x.createRadialGradient(bx, by, br * 0.2, bx, by, br); g.addColorStop(0, G.rgba(hex, a)); g.addColorStop(0.7, G.rgba(hex, a * 0.8)); g.addColorStop(1, G.rgba(hex, 0)); x.fillStyle = g; x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); };
    if (type === 'mud' || type === 'oldwax') {
      for (let i = 0; i < 16; i++) { const a = r() * 7, d = r() * m * 0.5; blob(m + Math.cos(a) * d, m + Math.sin(a) * d, m * (0.2 + r() * 0.3), 0.55 + r() * 0.3); }
      for (let i = 0; i < 140; i++) { const a = r() * 7, d = r() * m * 0.9; x.fillStyle = G.rgba(G.shade(hex, -0.3), 0.3 + r() * 0.5); x.beginPath(); x.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, 0.8 + r() * 3, 0, 7); x.fill(); }
    } else if (type === 'oil') {
      for (let i = 0; i < 6; i++) { const a = r() * 7, d = r() * m * 0.3; blob(m + Math.cos(a) * d, m + Math.sin(a) * d, m * (0.45 + r() * 0.3), 0.5); }
      x.strokeStyle = G.rgba(G.shade(hex, -0.3), 0.35); x.lineWidth = 3; x.beginPath(); x.ellipse(m, m, m * 0.62, m * 0.55, r(), 0, 7); x.stroke();
    } else if (type === 'ink') {
      blob(m, m, m * 0.42, 0.9);
      for (let i = 0; i < 12; i++) { const a = r() * 7, L = m * (0.35 + r() * 0.5); x.strokeStyle = G.rgba(hex, 0.8); x.lineWidth = 2 + r() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(m, m); x.lineTo(m + Math.cos(a) * L, m + Math.sin(a) * L); x.stroke(); }
      for (let i = 0; i < 18; i++) { const a = r() * 7, d = m * (0.5 + r() * 0.42); x.fillStyle = G.rgba(hex, 0.85); x.beginPath(); x.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, 1 + r() * 4, 0, 7); x.fill(); }
    } else {
      x.strokeStyle = G.rgba(hex, 0.55); x.lineWidth = 7; x.beginPath(); x.ellipse(m, m, m * 0.6, m * 0.55, 0, 0, 7); x.stroke();
      blob(m, m, m * 0.6, 0.3);
      for (let i = 0; i < 4; i++) { const a = r() * 7; blob(m + Math.cos(a) * m * 0.7, m + Math.sin(a) * m * 0.7, m * 0.12, 0.6); }
    }
    return { canvas: c, RES };
  }

  function zStain(x, y, r, type, seed) {
    const s = makeStain(type, r, seed);
    const z = { id: 'stain', type: 'stain', task: 'clean', label: 'Vết ' + G.STAIN[type].name.toLowerCase(), x, y, r, stainType: type, canvas: s.canvas, RES: s.RES, bbox: { x: x - r - 20, y: y - r - 20, w: 2 * r + 40, h: 2 * r + 40 }, done: false, quality: 0 };
    z.initAlpha = G.alphaSum(z.canvas); z.remaining = 1;
    return z;
  }
  G.zStain = (...a) => zStain(...a);
  G.zFade = (...a) => zFade(...a);
  function zTear(label, pts, width, fabricHex) {
    return { id: 'tear', type: 'tear', task: 'sew', label, pts, width, open: 1, stitches: [], threadHex: null, fabricHex, bbox: bboxOf(pts, 40), done: false, quality: 0 };
  }
  function zFade(label, poly, target, recipe, tex, seed) {
    const bbox = bboxOf(poly, 18), RES = 2;
    const r = G.rng(seed), scratches = [];
    for (let i = 0; i < 26; i++) { const sx = bbox.x + r() * bbox.w, sy = bbox.y + r() * bbox.h, a = -0.4 + r() * 0.8, L = 6 + r() * 22; scratches.push([sx, sy, sx + Math.cos(a) * L, sy + Math.sin(a) * L]); }
    return {
      id: 'fade', type: 'fade', task: 'paint', label, poly, path: polyPath(poly), target, recipe, tex,
      faded: G.mixHex(target, '#d8d0c2', 0.55), scratches, bbox, RES,
      paintCanvas: A.makeCanvas(Math.ceil(bbox.w * RES), Math.ceil(bbox.h * RES)), done: false, quality: 0,
    };
  }
  G.reviveZone = z => { if (z.type === 'fade') { z.path = polyPath(z.poly); z.meshTmp = null; } return z; };
  function zButton(x, y, ref, target, label = 'Mất nút áo', part = 'nút') {
    return { id: 'button', type: 'button', task: 'print', label, part, x, y, ref, target, placed: false, sewn: false, printed: null, threadHex: null, stitchedHoles: 0, bbox: { x: x - 34, y: y - 34, w: 68, h: 68 }, done: false, quality: 0 };
  }
  function zSole(edge, pivot) {
    return { id: 'sole', type: 'sole', task: 'glue', label: 'Bung đế giày', edge, pivot, open: 1, glueDots: [], oozeDots: [], correct: 'glue_shoe', bbox: { x: 420, y: 320, w: 330, h: 150 }, done: false, quality: 0 };
  }

  // ---------- variants ----------
  const JACKET_COLORS = [{ name: 'xanh đậm', hex: '#2d4a7a' }, { name: 'đen', hex: '#2b2d34' }, { name: 'xanh nhạt', hex: '#6c8dbd' }];
  const SNEAKER_COLORS = [{ name: 'đỏ', rec: { red: 3, yellow: 1 } }, { name: 'xanh dương', rec: { blue: 3, white: 1 } }, { name: 'xanh rêu', rec: { blue: 1, yellow: 2 } }];
  const BAG_COLORS = [{ name: 'nâu bò', rec: { red: 1, yellow: 2, black: 1 } }, { name: 'nâu đậm', rec: { red: 1, yellow: 1, black: 2 } }, { name: 'đỏ rượu', rec: { red: 3, black: 1 } }];

  // ============ JACKET ============
  const sleevePath = (c, mir) => { const m = x => (mir ? 760 - x : x); c.moveTo(m(240), 76); c.lineTo(m(152), 108); c.quadraticCurveTo(m(96), 250, m(56), 432); c.lineTo(m(140), 466); c.quadraticCurveTo(m(180), 332, m(232), 252); c.closePath(); };
  const bodyPath = c => { c.moveTo(238, 66); c.lineTo(522, 66); c.lineTo(540, 490); c.quadraticCurveTo(380, 500, 220, 490); c.closePath(); };
  const stitchLine = (c, pts, col, w = 1.6, dash = [5, 4]) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); };

  function drawJacket(c, it) {
    const col = it.color, pat = A.denim(col), dk = G.shade(col, -0.3), st = '#d69a45';
    // drop shadow
    c.save(); c.shadowColor = 'rgba(20,12,6,.5)'; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = dk;
    c.beginPath(); sleevePath(c, false); sleevePath(c, true); bodyPath(c); c.fill(); c.restore();
    // sleeves
    for (const mir of [false, true]) {
      const m = x => (mir ? 760 - x : x);
      c.beginPath(); sleevePath(c, mir); c.fillStyle = pat; c.fill();
      const g = c.createLinearGradient(m(60), 0, m(235), 0); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
      c.fillStyle = g; c.fill();
      c.beginPath(); c.moveTo(m(62), 408); c.lineTo(m(146), 442); c.lineTo(m(140), 466); c.lineTo(m(56), 432); c.closePath(); c.fillStyle = pat; c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill();
      stitchLine(c, [[m(64), 414], [m(144), 447]], st);
      stitchLine(c, [[m(150), 112], [m(98), 250], [m(62), 405]], st, 1.4);
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(m(165), 200); c.quadraticCurveTo(m(150), 260, m(120), 330); c.stroke();
    }
    // body
    c.beginPath(); bodyPath(c); c.fillStyle = pat; c.fill();
    const gb = c.createLinearGradient(220, 0, 540, 0); gb.addColorStop(0, 'rgba(0,0,0,.28)'); gb.addColorStop(0.18, 'rgba(0,0,0,0)'); gb.addColorStop(0.5, 'rgba(255,255,255,.05)'); gb.addColorStop(0.82, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.28)');
    c.fillStyle = gb; c.fill();
    // armhole seams
    stitchLine(c, [[240, 76], [236, 160], [232, 252]], st, 1.4); stitchLine(c, [[520, 76], [524, 160], [528, 252]], st, 1.4);
    // yoke
    stitchLine(c, [[240, 128], [380, 146], [520, 128]], st); stitchLine(c, [[240, 134], [380, 152], [520, 134]], st);
    // hem band
    c.beginPath(); c.moveTo(223, 452); c.lineTo(537, 452); c.lineTo(540, 490); c.quadraticCurveTo(380, 500, 220, 490); c.closePath(); c.fillStyle = 'rgba(0,0,0,.14)'; c.fill();
    stitchLine(c, [[224, 458], [536, 458]], st); stitchLine(c, [[222, 482], [538, 482]], st);
    // folds
    c.strokeStyle = 'rgba(0,0,0,.09)'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(300, 280); c.quadraticCurveTo(320, 360, 300, 430); c.stroke();
    c.beginPath(); c.moveTo(455, 270); c.quadraticCurveTo(440, 350, 462, 420); c.stroke();
    // welt pockets
    for (const mir of [false, true]) {
      const m = x => (mir ? 760 - x : x);
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.lineCap = 'round'; A.line(c, m(262), 300, m(288), 392);
      stitchLine(c, [[m(255), 298], [m(281), 394]], st, 1.3); stitchLine(c, [[m(270), 296], [m(296), 390]], st, 1.3);
    }
    // collar
    c.fillStyle = dk; c.beginPath(); c.ellipse(380, 66, 84, 17, 0, 0, 7); c.fill();
    for (const mir of [false, true]) {
      const m = x => (mir ? 760 - x : x);
      c.beginPath(); c.moveTo(m(296), 50); c.quadraticCurveTo(m(340), 42, m(378), 70); c.lineTo(m(370), 130); c.quadraticCurveTo(m(330), 112, m(298), 94); c.closePath();
      c.fillStyle = pat; c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill();
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke(); c.restore();
      stitchLine(c, [[m(304), 56], [m(340), 50], [m(370), 72], [m(364), 120]], st, 1.3);
    }
    // placket
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(368, 120, 24, 370);
    stitchLine(c, [[364, 126], [364, 486]], st, 1.4); stitchLine(c, [[396, 126], [396, 486]], st, 1.4);
    // chest pockets
    for (const px of [310, 450]) {
      A.rr(c, px - 38, 176, 76, 76, 6); c.fillStyle = 'rgba(0,0,0,.06)'; c.fill();
      c.save(); c.strokeStyle = st; c.lineWidth = 1.4; c.setLineDash([5, 4]); A.rr(c, px - 34, 180, 68, 68, 5); c.stroke(); c.restore();
      c.beginPath(); c.moveTo(px - 42, 150); c.lineTo(px + 42, 150); c.lineTo(px + 42, 178); c.lineTo(px, 196); c.lineTo(px - 42, 178); c.closePath();
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = pat; c.fill(); c.restore();
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fill();
      stitchLine(c, [[px - 37, 155], [px + 37, 155], [px + 37, 175], [px, 190], [px - 37, 175], [px - 37, 155]], st, 1.3);
      A.button(c, px, 180, 6, 4, it.buttonHex);
    }
    // placket buttons (index 2 is the damage zone)
    const r = (it.buttonD * MM) / 2;
    [118, 188, 258, 328, 398].forEach((y, i) => { if (i !== 2 || !it.zones.some(z => z.type === 'button')) A.button(c, 380, y, r, 4, it.buttonHex); });
    // hem tabs
    for (const tx of [250, 510]) { A.rr(c, tx - 18, 462, 36, 16, 5); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); A.button(c, tx + 8, 470, 5, 2, it.buttonHex); }
  }

  // ============ SNEAKER ============
  const upperPath = c => {
    c.moveTo(70, 370); c.lineTo(66, 262); c.quadraticCurveTo(66, 176, 128, 166); c.quadraticCurveTo(196, 172, 250, 204); c.lineTo(298, 190);
    c.quadraticCurveTo(316, 126, 350, 112); c.quadraticCurveTo(372, 108, 382, 124); c.lineTo(452, 186); c.quadraticCurveTo(540, 250, 620, 284);
    c.quadraticCurveTo(706, 312, 724, 372); c.lineTo(724, 392); c.lineTo(70, 380); c.closePath();
  };
  function drawSolePart(c, front) {
    // the two halves overlap by a few px so no hairline crack shows at the hinge (it looked like the sole was still open)
    c.save(); c.beginPath(); if (front) c.rect(434, 0, 406, 520); else c.rect(0, 0, 446, 520); c.clip();
    // midsole
    c.beginPath(); c.moveTo(60, 364); c.lineTo(440, 372); c.lineTo(650, 378); c.quadraticCurveTo(716, 382, 732, 398); c.quadraticCurveTo(736, 414, 716, 418); c.lineTo(80, 418); c.quadraticCurveTo(56, 416, 54, 392); c.closePath();
    const g = c.createLinearGradient(0, 364, 0, 418); g.addColorStop(0, '#fbf9f3'); g.addColorStop(1, '#d9d4c8');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; A.line(c, 70, 396, 720, 400);
    // outsole
    c.beginPath(); c.moveTo(76, 418); c.lineTo(716, 418); c.quadraticCurveTo(732, 422, 726, 436); c.quadraticCurveTo(718, 448, 694, 448); c.lineTo(96, 448); c.quadraticCurveTo(70, 446, 70, 430); c.closePath();
    c.fillStyle = '#3d3936'; c.fill();
    c.fillStyle = '#2a2725'; for (let x = 90; x < 710; x += 16) c.fillRect(x, 440, 9, 8);
    c.restore();
  }
  const toeCap = c => { c.beginPath(); c.moveTo(580, 276); c.quadraticCurveTo(700, 300, 724, 372); c.lineTo(724, 390); c.lineTo(640, 386); c.quadraticCurveTo(610, 330, 580, 276); c.closePath(); };
  function drawSneaker(c, it) {
    const col = it.color, pat = A.mesh(col), dk = G.shade(col, -0.3), lt = G.shade(col, 0.3);
    // ground shadow
    c.save(); c.translate(395, 452); c.scale(1, 0.08); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 380); sg.addColorStop(0, 'rgba(20,12,6,.55)'); sg.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 380); c.fill(); c.restore();
    // upper
    c.save(); c.shadowColor = 'rgba(20,12,6,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.beginPath(); upperPath(c); c.fillStyle = col; c.fill(); c.restore();
    c.beginPath(); upperPath(c); c.fillStyle = pat; c.fill();
    const ug = c.createLinearGradient(0, 110, 0, 390); ug.addColorStop(0, 'rgba(255,255,255,.12)'); ug.addColorStop(0.6, 'rgba(0,0,0,0)'); ug.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = ug; c.fill();
    // heel counter
    c.beginPath(); c.moveTo(70, 370); c.lineTo(66, 262); c.quadraticCurveTo(66, 200, 100, 178); c.quadraticCurveTo(150, 250, 170, 372); c.closePath();
    c.fillStyle = dk; c.fill(); stitchLine(c, [[96, 186], [140, 260], [158, 368]], lt, 1.3);
    // toe cap
    toeCap(c); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); stitchLine(c, [[586, 284], [616, 334], [640, 380]], lt, 1.3);
    // side stripe
    c.beginPath(); c.moveTo(170, 352); c.quadraticCurveTo(330, 330, 520, 250); c.lineTo(540, 268); c.quadraticCurveTo(360, 352, 190, 372); c.closePath();
    c.fillStyle = '#f4f1ea'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; c.stroke();
    // eyestay + laces
    c.beginPath(); c.moveTo(332, 132); c.lineTo(452, 186); c.quadraticCurveTo(520, 228, 572, 262); c.lineTo(556, 282); c.quadraticCurveTo(500, 250, 440, 210); c.lineTo(322, 156); c.closePath();
    c.fillStyle = dk; c.fill();
    const eyes = [[345, 148], [380, 164], [415, 180], [450, 198], [485, 220], [520, 242], [550, 262]];
    eyes.forEach(([ex, ey], i) => {
      c.fillStyle = '#d9d4c8'; A.circle(c, ex, ey, 4.2); c.fill(); c.fillStyle = '#2a2622'; A.circle(c, ex, ey, 2.2); c.fill();
      if (i < eyes.length - 1) { c.strokeStyle = '#f6f3ec'; c.lineWidth = 5; c.lineCap = 'round'; A.line(c, ex + 2, ey - 6, eyes[i + 1][0] - 2, eyes[i + 1][1] - 10); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1; A.line(c, ex + 2, ey - 4, eyes[i + 1][0] - 2, eyes[i + 1][1] - 8); }
    });
    // tongue & collar
    c.beginPath(); c.moveTo(300, 192); c.quadraticCurveTo(316, 120, 350, 108); c.quadraticCurveTo(376, 104, 384, 126); c.lineTo(332, 134); c.closePath(); c.fillStyle = lt; c.fill();
    c.strokeStyle = G.shade(col, -0.45); c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(72, 250); c.quadraticCurveTo(76, 178, 128, 170); c.quadraticCurveTo(196, 176, 250, 206); c.stroke();
    // heel tab
    A.rr(c, 58, 196, 16, 50, 6); c.fillStyle = '#f4f1ea'; c.fill();
    G.drawSneakerSole(c, it);
  }
  G.drawSneakerSole = (c, it) => {
    const sole = it.zones.find(z => z.type === 'sole'), ang = sole ? sole.open * 0.075 : 0, P = sole ? sole.pivot : [440, 370];
    // sole gap wedge (when separated)
    if (ang >= 0.002) {
      const rot = (x, y) => { const dx = x - P[0], dy = y - P[1], cs = Math.cos(ang), sn = Math.sin(ang); return [P[0] + dx * cs - dy * sn, P[1] + dx * sn + dy * cs]; };
      const topE = [[440, 372], [560, 375], [650, 378], [716, 384], [732, 398]];
      c.beginPath(); topE.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = topE.length - 1; i >= 0; i--) { const q = rot(topE[i][0], topE[i][1]); c.lineTo(q[0], q[1]); }
      c.closePath(); c.fillStyle = '#17110c'; c.fill();
    }
    if (ang < 0.002) { drawSolePart(c, false); drawSolePart(c, true); }
    else { drawSolePart(c, false); c.save(); c.translate(P[0], P[1]); c.rotate(ang); c.translate(-P[0], -P[1]); drawSolePart(c, true); c.restore(); }
  };

  // ============ BAG ============
  const bagBody = c => { c.moveTo(140, 196); c.lineTo(620, 196); c.lineTo(648, 462); c.quadraticCurveTo(650, 492, 620, 492); c.lineTo(140, 492); c.quadraticCurveTo(110, 492, 112, 462); c.closePath(); };
  function drawBag(c, it) {
    const col = it.color, pat = A.leather(col), dk = G.shade(col, -0.35), lt = G.shade(col, 0.45);
    c.save(); c.translate(380, 498); c.scale(1, 0.07); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 320); sg.addColorStop(0, 'rgba(20,12,6,.6)'); sg.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 320); c.fill(); c.restore();
    // handles
    for (const [x1, x2] of [[235, 365], [395, 525]]) {
      c.lineCap = 'round';
      c.strokeStyle = dk; c.lineWidth = 24; c.beginPath(); c.moveTo(x1, 210); c.bezierCurveTo(x1, 30, x2, 30, x2, 210); c.stroke();
      c.strokeStyle = pat; c.lineWidth = 18; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x1 - 4, 205); c.bezierCurveTo(x1 - 4, 40, x2 + 4, 40, x2 + 4, 205); c.stroke();
      c.save(); c.strokeStyle = lt; c.lineWidth = 1.3; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x1, 205); c.bezierCurveTo(x1, 38, x2, 38, x2, 205); c.stroke(); c.restore();
    }
    // body
    c.save(); c.shadowColor = 'rgba(20,12,6,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.beginPath(); bagBody(c); c.fillStyle = col; c.fill(); c.restore();
    c.beginPath(); bagBody(c); c.fillStyle = pat; c.fill();
    const bg = c.createLinearGradient(112, 0, 648, 0); bg.addColorStop(0, 'rgba(0,0,0,.32)'); bg.addColorStop(0.12, 'rgba(0,0,0,.02)'); bg.addColorStop(0.5, 'rgba(255,255,255,.07)'); bg.addColorStop(0.88, 'rgba(0,0,0,.02)'); bg.addColorStop(1, 'rgba(0,0,0,.32)');
    c.fillStyle = bg; c.fill();
    const bv = c.createLinearGradient(0, 300, 0, 492); bv.addColorStop(0, 'rgba(0,0,0,0)'); bv.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = bv; c.fill();
    stitchLine(c, [[150, 470], [148, 480], [612, 480], [630, 466]], lt, 1.3, [4, 4]);
    stitchLine(c, [[152, 206], [126, 460]], lt, 1.3, [4, 4]); stitchLine(c, [[608, 206], [634, 460]], lt, 1.3, [4, 4]);
    // handle tabs
    for (const tx of [235, 365, 395, 525]) {
      A.rr(c, tx - 15, 186, 30, 52, 6); c.fillStyle = dk; c.fill(); c.fillStyle = pat; A.rr(c, tx - 13, 188, 26, 48, 5); c.fill();
      c.fillStyle = '#d9b45a'; A.circle(c, tx, 226, 4.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; A.circle(c, tx - 1.2, 224.8, 1.5); c.fill();
    }
    // flap
    c.beginPath(); c.moveTo(136, 196); c.lineTo(624, 196); c.lineTo(614, 292); c.quadraticCurveTo(380, 334, 146, 292); c.closePath();
    c.save(); c.shadowColor = 'rgba(20,12,6,.45)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = col; c.fill(); c.restore();
    c.fillStyle = pat; c.fill();
    const fg = c.createLinearGradient(0, 196, 0, 320); fg.addColorStop(0, 'rgba(255,255,255,.08)'); fg.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = fg; c.fill();
    stitchLine(c, [[150, 208], [610, 208], [602, 282], [380, 320], [158, 282], [150, 208]], lt, 1.3, [4, 4]);
    // clasp
    A.rr(c, 352, 292, 56, 40, 8); c.fillStyle = '#b8913e'; c.fill(); A.rr(c, 358, 298, 44, 28, 6); c.fillStyle = '#e2c26c'; c.fill();
    c.fillStyle = '#8a6a2a'; A.rr(c, 374, 306, 12, 12, 3); c.fill();
  }

  // ============ TEDDY ============
  const TEDDY_COLORS = [{ name: 'nâu', hex: '#a8744a' }, { name: 'kem', hex: '#d8c19c' }, { name: 'hồng phấn', hex: '#d39a98' }];
  function drawTeddy(c, it) {
    const col = it.color, pat = A.plush(col), lt = G.shade(col, 0.35), dk = G.shade(col, -0.3), st = G.shade(col, -0.45);
    const blob = (x, y, rx, ry, rot, fill, shade = true) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
      if (shade) { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.35, 4, x, y, Math.max(rx, ry)); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; c.fill(); }
    };
    c.save(); c.translate(380, 500); c.scale(1, 0.08); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 260); sg.addColorStop(0, 'rgba(20,12,6,.55)'); sg.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 260); c.fill(); c.restore();
    c.save(); c.shadowColor = 'rgba(20,12,6,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    c.fillStyle = col; c.beginPath(); c.ellipse(380, 350, 130, 125, 0, 0, 7); c.fill(); c.restore();
    // legs & arms
    for (const s of [-1, 1]) {
      blob(380 + s * 82, 440, 64, 52, s * 0.3, pat); blob(380 + s * 92, 456, 32, 24, s * 0.3, lt, false);
      for (let k = -1; k <= 1; k++) { c.fillStyle = G.shade(lt, 0.15); A.circle(c, 380 + s * 92 + k * 12, 436, 5); c.fill(); }
      blob(380 + s * 150, 318, 48, 80, -s * 0.7, pat); blob(380 + s * 188, 368, 22, 20, 0, lt, false);
    }
    // body
    blob(380, 350, 130, 125, 0, pat); blob(380, 372, 80, 84, 0, lt, false);
    c.fillStyle = A.plush(lt); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(380, 372, 80, 84, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    stitchLine(c, [[380, 292], [380, 452]], st, 1.3, [4, 4]);
    // ribbon
    c.fillStyle = '#c9473a'; c.beginPath(); c.moveTo(380, 262); c.lineTo(340, 242); c.lineTo(342, 286); c.closePath(); c.fill(); c.beginPath(); c.moveTo(380, 262); c.lineTo(420, 242); c.lineTo(418, 286); c.closePath(); c.fill();
    c.fillStyle = '#a8352a'; A.circle(c, 380, 264, 10); c.fill();
    // head
    for (const s of [-1, 1]) { blob(380 + s * 80, 92, 40, 40, 0, pat); blob(380 + s * 80, 96, 22, 22, 0, lt, false); }
    blob(380, 170, 106, 100, 0, pat);
    blob(380, 208, 52, 40, 0, lt, false); c.fillStyle = A.plush(lt); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(380, 208, 52, 40, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#3a2418'; c.beginPath(); c.moveTo(366, 192); c.quadraticCurveTo(380, 186, 394, 192); c.quadraticCurveTo(388, 208, 380, 208); c.quadraticCurveTo(372, 208, 366, 192); c.fill();
    c.strokeStyle = '#3a2418'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(380, 208); c.lineTo(380, 218); c.quadraticCurveTo(370, 228, 360, 222); c.moveTo(380, 218); c.quadraticCurveTo(390, 228, 400, 222); c.stroke();
    c.fillStyle = 'rgba(232,120,110,.25)'; A.circle(c, 318, 200, 14); c.fill(); A.circle(c, 442, 200, 14); c.fill();
    // left eye (right eye is the damage zone)
    for (const x of it.zones.some(z => z.type === 'button') ? [338] : [338, 422]) A.button(c, x, 155, (it.eyeD * MM) / 2, 2, '#232327');
  }

  // ---------- item registry ----------
  G.ITEMS = {
    jacket: {
      name: 'Áo khoác denim', base: 200000, draw: drawJacket,
      make(o) {
        const r = o.rng, col = o.easy ? JACKET_COLORS[0] : G.pick(JACKET_COLORS, r);
        const btn = o.easy ? 'black' : G.pick(['black', 'black', 'brown', 'silver'], r);
        const d = o.easy ? 18 : G.pick([16, 18, 20], r);
        const stain = o.easy ? 'ink' : G.pick(['ink', 'coffee'], r);
        const it = { color: col.hex, colorName: col.name, buttonHex: G.FILAMENTS[btn].hex, buttonD: d, zones: [] };
        it.zones.push(zTear('Rách tay áo', jag([112, 276], [156, 356], r, 5, 10), 7, col.hex));
        it.zones.push(zButton(380, 258, { x: 380, y: 188 }, { d, t: 3, holes: 4, color: btn }));
        it.zones.push(zStain(470, 392, 42, stain, Math.floor(r() * 1e6)));
        return it;
      },
    },
    sneaker: {
      name: 'Giày sneaker', base: 240000, draw: drawSneaker,
      make(o) {
        const r = o.rng, col = o.easy ? SNEAKER_COLORS[0] : G.pick(SNEAKER_COLORS, r), hex = G.recipeHex(col.rec);
        const stain = o.easy ? 'mud' : G.pick(['mud', 'oil'], r);
        const it = { color: hex, colorName: col.name, zones: [] };
        it.zones.push(zSole([[452, 374], [530, 376], [600, 378], [660, 381], [714, 390]], [440, 370]));
        it.zones.push(zStain(250, 380, 46, stain, Math.floor(r() * 1e6)));
        it.zones.push(zFade('Mũi giày trầy, phai màu', [[612, 300], [662, 314], [700, 338], [716, 366], [690, 372], [652, 356], [624, 330]], hex, col.rec, 'mesh', Math.floor(r() * 1e6)));
        return it;
      },
    },
    bag: {
      name: 'Túi da', base: 300000, draw: drawBag,
      make(o) {
        const r = o.rng, col = o.easy ? BAG_COLORS[0] : G.pick(BAG_COLORS, r), hex = G.recipeHex(col.rec);
        const stain = o.easy ? 'oil' : G.pick(['oil', 'coffee'], r);
        const it = { color: hex, colorName: col.name, zones: [] };
        it.zones.push(zFade('Góc túi trầy da', [[566, 418], [614, 410], [640, 440], [642, 474], [614, 486], [572, 484], [554, 452]], hex, col.rec, 'leather', Math.floor(r() * 1e6)));
        it.zones.push(zTear('Bung chỉ hông túi', jag([150, 312], [134, 446], r, 6, 6), 5, hex));
        it.zones.push(zStain(318, 404, 44, stain, Math.floor(r() * 1e6)));
        return it;
      },
    },
  };
  G.ITEMS.teddy = {
    name: 'Gấu bông', base: 160000, draw: drawTeddy,
    make(o) {
      const r = o.rng, col = G.pick(TEDDY_COLORS, r), d = G.pick([12, 14, 16], r), stain = G.pick(['coffee', 'mud', 'ink'], r);
      const it = { color: col.hex, colorName: col.name, eyeD: d, zones: [] };
      it.zones.push(zTear('Rách bụng gấu', jag([270, 318], [298, 402], r, 5, 9), 7, col.hex));
      it.zones.push(zButton(422, 155, { x: 338, y: 155 }, { d, t: 3, holes: 2, color: 'black' }, 'Mất mắt gấu', 'mắt'));
      it.zones.push(zStain(470, 436, 36, stain, Math.floor(r() * 1e6)));
      return it;
    },
  };
  G.ITEMS.jacket.base = 80000; G.ITEMS.sneaker.base = 95000; G.ITEMS.bag.base = 105000; G.ITEMS.teddy.base = 70000;
  G.snapshot = it => {
    const c = A.makeCanvas(380, 260), x = c.getContext('2d');
    x.fillStyle = '#2f5d4c'; x.fillRect(0, 0, 380, 260);
    x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1; for (let i = 0; i < 380; i += 13) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 260); x.stroke(); } for (let j = 0; j < 260; j += 13) { x.beginPath(); x.moveTo(0, j); x.lineTo(380, j); x.stroke(); }
    if (it.zones.some(z => z.type === 'bloom')) { x.translate(13, 18); x.scale(0.465, 0.465); } else x.scale(0.5, 0.5); // flowers stand higher than the picture
    G.ITEMS[it.type].draw(x, it); G.drawZones(x, it);
    return c.toDataURL('image/jpeg', 0.85);
  };
  G.resetZone = z => {
    z.done = false; z.quality = 0; z.redos = (z.redos || 0) + 1;
    if (z.type === 'tear') { z.stitches = []; z.open = 1; z.threadHex = null; z.threadKey = null; }
    else if (z.type === 'sole') { z.open = 1; z.glueDots = []; z.oozeDots = []; z.glueUsed = null; }
    else if (z.type === 'button') { z.placed = false; z.sewn = false; z.printed = null; z.printedKey = null; z.stitchedHoles = 0; }
    else if (z.type === 'fade') { z.paintCanvas.getContext('2d').clearRect(0, 0, z.paintCanvas.width, z.paintCanvas.height); z.mixHex = null; }
    else if (z.type === 'stain') { z.used = []; }
  };
  G.REDO_TEXT = { tear: 'Đã tháo đường khâu cũ', sole: 'Đã gỡ đế để dán lại', button: 'Đã cắt bỏ chi tiết cũ', fade: 'Đã cạo lớp sơn cũ', stain: 'Tẩy thêm cho sạch hơn' };
  G.makeItem = (type, o) => { const def = G.ITEMS[type]; const it = def.make(o); if (def.steps && o.rng) it.zones = G.shuffle(it.zones, o.rng); /* don't give the order away */ it.type = type; it.name = it.kindName || def.name; it.ox = 820; it.oy = 300; return it; };

  // ---------- zone overlays ----------
  function tearOutline(z, w) {
    const P = G.resample(z.pts, 6), L = [], R = [];
    P.forEach((p, i) => { const k = Math.sin((i / (P.length - 1)) * Math.PI); const ww = w * (0.25 + 0.75 * k); L.push([p.x + p.nx * ww, p.y + p.ny * ww]); R.push([p.x - p.nx * ww, p.y - p.ny * ww]); });
    return { P, L, R };
  }
  function drawTear(c, z) {
    const o = z.open;
    if (o > 0.02) {
      const { P, L, R } = tearOutline(z, z.width * o);
      c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath();
      c.fillStyle = '#140f0b'; c.fill();
      c.strokeStyle = G.shade(z.fabricHex, 0.35); c.lineWidth = 1;
      P.forEach((p, i) => { if (i % 2) return; for (const s of [1, -1]) { const bx = p.x + p.nx * s * z.width * o * 0.8, by = p.y + p.ny * s * z.width * o * 0.8; A.line(c, bx, by, bx - p.nx * s * 4 + (i % 3) - 1, by - p.ny * s * 4 + 1); } });
    } else {
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); z.pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
    }
    if (z.stitches.length && z.threadHex) {
      const off = z.width * (0.45 + 0.55 * o) + 5;
      const pts = z.stitches.map(s => [s.bx + s.nx * s.side * off, s.by + s.ny * s.side * off]);
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3.4; c.stroke();
      c.strokeStyle = z.threadHex; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.8; c.stroke();
      c.fillStyle = 'rgba(0,0,0,.45)'; pts.forEach(p => { A.circle(c, p[0], p[1], 1.4); c.fill(); });
    }
  }
  // fresh paint on a mesh sneaker: put the knit dots and the upper's top-to-bottom shading back over the painted pixels, so it doesn't look like a flat patch
  function drawMeshOnPaint(c, z) {
    const pc = z.paintCanvas, R = z.RES, bb = z.bbox;
    if (!z.meshTmp || !z.meshTmp.getContext) z.meshTmp = A.makeCanvas(pc.width, pc.height);
    const x = z.meshTmp.getContext('2d'), leather = z.tex === 'leather';
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, pc.width, pc.height);
    x.setTransform(R, 0, 0, R, -bb.x * R, -bb.y * R);
    x.fillStyle = leather ? A.leather('rgba(0,0,0,0)') : A.mesh('rgba(0,0,0,0)'); x.fillRect(bb.x, bb.y, bb.w, bb.h);
    if (leather) { // same shading as the bag body
      const bg = x.createLinearGradient(112, 0, 648, 0); bg.addColorStop(0, 'rgba(0,0,0,.32)'); bg.addColorStop(0.12, 'rgba(0,0,0,.02)'); bg.addColorStop(0.5, 'rgba(255,255,255,.07)'); bg.addColorStop(0.88, 'rgba(0,0,0,.02)'); bg.addColorStop(1, 'rgba(0,0,0,.32)'); x.fillStyle = bg; x.fillRect(bb.x, bb.y, bb.w, bb.h);
      const bv = x.createLinearGradient(0, 300, 0, 492); bv.addColorStop(0, 'rgba(0,0,0,0)'); bv.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = bv; x.fillRect(bb.x, bb.y, bb.w, bb.h);
      const lt = 'rgba(255,240,214,.5)'; stitchLine(x, [[150, 470], [148, 480], [612, 480], [630, 466]], lt, 1.3, [4, 4]); stitchLine(x, [[608, 206], [634, 460]], lt, 1.3, [4, 4]);
    } else {
      const ug = x.createLinearGradient(0, 110, 0, 390); ug.addColorStop(0, 'rgba(255,255,255,.12)'); ug.addColorStop(0.6, 'rgba(0,0,0,0)'); ug.addColorStop(1, 'rgba(0,0,0,.25)');
      x.fillStyle = ug; x.fillRect(bb.x, bb.y, bb.w, bb.h);
      toeCap(x); x.fillStyle = 'rgba(255,255,255,.1)'; x.fill();
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(pc, 0, 0);
    c.drawImage(z.meshTmp, bb.x, bb.y, bb.w, bb.h);
  }
  function drawFade(c, z) {
    c.save(); c.clip(z.path);
    c.fillStyle = z.faded; c.fillRect(z.bbox.x, z.bbox.y, z.bbox.w, z.bbox.h);
    c.globalAlpha = 0.55; c.fillStyle = A.texture(z.tex, z.faded); c.fillRect(z.bbox.x, z.bbox.y, z.bbox.w, z.bbox.h); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.1; c.lineCap = 'round';
    z.scratches.forEach(s => A.line(c, s[0], s[1], s[2], s[3]));
    c.drawImage(z.paintCanvas, z.bbox.x, z.bbox.y, z.bbox.w, z.bbox.h);
    if (z.tex === 'mesh' || z.tex === 'leather') drawMeshOnPaint(c, z);
    if (z.tex === 'leather') { c.restore(); return; }
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.35; c.fillStyle = A.texture(z.tex, '#dcdcdc'); c.fillRect(z.bbox.x, z.bbox.y, z.bbox.w, z.bbox.h);
    c.restore();
  }
  function drawButtonZone(c, z) {
    const r0 = (z.target.d * MM) / 2;
    if (!z.placed) {
      c.save(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.setLineDash([2, 2]); A.circle(c, z.x, z.y, r0); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#cfc4a8'; c.lineWidth = 0.9; A.holes(z.x, z.y, r0, 4).forEach(([hx, hy]) => A.line(c, hx - 1.5, hy - 1.5, hx + 2, hy + 1));
      c.restore();
      return;
    }
    const p = z.printed, r = (p.d * MM) / 2, H = A.holes(z.x, z.y, r, p.holes);
    A.button(c, z.x, z.y, r, p.holes, p.hex);
    if (z.threadHex) {
      const seq = p.holes === 4 ? [[0, 1], [2, 3]] : [[0, 1]];
      c.strokeStyle = z.threadHex; c.lineWidth = 1.4; c.lineCap = 'round';
      const pairs = Math.floor(z.stitchedHoles / 2);
      for (let i = 0; i < Math.min(pairs, seq.length); i++) A.line(c, H[seq[i][0]][0], H[seq[i][0]][1], H[seq[i][1]][0], H[seq[i][1]][1]);
    }
  }
  function drawSoleGlue(c, z) {
    if (z.open > 0.03) z.glueDots.forEach(d => { c.fillStyle = d[2] ? 'rgba(240,226,170,.75)' : 'rgba(248,236,180,.9)'; A.circle(c, d[0], d[1], d[2] ? 4.5 : 3); c.fill(); });
    z.oozeDots.forEach(d => { c.fillStyle = 'rgba(245,232,175,.85)'; c.beginPath(); c.ellipse(d[0], d[1], 5, 3, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; A.circle(c, d[0] - 1.5, d[1] - 1, 1.2); c.fill(); });
  }
  G.drawZones = (c, it) => {
    for (const z of it.zones) {
      if (z.type === 'stain') { c.save(); c.globalCompositeOperation = (z.stainType === 'oldwax' || z.stainType === 'salt') ? 'source-over' : 'multiply'; c.drawImage(z.canvas, z.x - z.r, z.y - z.r, z.r * 2, z.r * 2); c.restore(); }
      else if (z.type === 'fade') drawFade(c, z);
      else if (z.type === 'tear') drawTear(c, z);
      else if (z.type === 'button') drawButtonZone(c, z);
      else if (z.type === 'sole') drawSoleGlue(c, z);
    }
  };
})();
