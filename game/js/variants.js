/* Xưởng Nhỏ - many kinds of the everyday things (8 jackets, 4 sneakers, 3 bags, 4 soft toys).
   Each material brings a job of its own: combing fleece, shaving wool, patting down back to life, zips, emblems, knitting... */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, V = (G.variants = {}), TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), SND = () => (G.dress && G.dress.SND) || {};
  const tone = (...a) => G.crafts.tone(...a), hiss = (...a) => G.crafts.hiss(...a), clink = () => G.crafts.clink();
  const probe = A.makeCanvas(1, 1).getContext('2d');
  const base = (id, step, label, d) => ({ id, type: id, task: id, step, label, done: false, quality: 0, ...d });
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  const dash = (c, pts, col, w = 1.5, d = [5, 4]) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(d); poly(c, pts); c.stroke(); c.restore(); };

  // ---------- fabrics ----------
  const fleece = hex => A.pattern('fleece' + hex, 64, 64, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h); const r = G.rng(5);
    for (let k = 0; k < 150; k++) { const px = r() * w, py = r() * h, q = 2.4 + r() * 3; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { x.strokeStyle = k % 2 ? 'rgba(255,255,255,.5)' : 'rgba(120,90,50,.17)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px + dx, py + dy, q, k, k + 4.2); x.stroke(); } }
  });
  const wool = hex => A.pattern('wool' + hex, 60, 60, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h); const r = G.rng(9);
    for (let k = 0; k < 520; k++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)'; x.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1); }
    x.strokeStyle = 'rgba(0,0,0,.05)'; for (let i = -h; i < w; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); }
  });
  const knit = hex => A.pattern('knit' + hex, 14, 12, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h); x.lineCap = 'round';
    for (const [c, o, l] of [['rgba(0,0,0,.24)', 1, 4.6], ['rgba(255,255,255,.2)', 0, 2.6]]) { x.strokeStyle = c; x.lineWidth = l; for (const y of [-12, 0, 12]) { x.beginPath(); x.moveTo(1.5, y + o); x.lineTo(7, y + 8 + o); x.lineTo(12.5, y + o); x.stroke(); } }
  });
  const straw = hex => A.pattern('straw' + hex, 32, 24, (x, w, h) => {
    x.fillStyle = G.shade(hex, -0.3); x.fillRect(0, 0, w, h);
    for (let j = 0; j < 2; j++) for (let i = -1; i < 3; i++) { const px = i * 16 + (j ? 8 : 0), py = j * 12; const g = x.createLinearGradient(0, py, 0, py + 11); g.addColorStop(0, G.shade(hex, 0.22)); g.addColorStop(1, G.shade(hex, -0.12)); x.fillStyle = g; x.beginPath(); x.roundRect(px + 0.8, py + 0.8, 14.4, 10.2, 4); x.fill(); }
  });
  const tex0 = A.texture; A.texture = (k, hex) => (k === 'hide' ? A.leather(hex) : tex0(k, hex));

  // ---------- jacket outline shared by all kinds (same places for damage as the denim one) ----------
  const m2 = mir => x => (mir ? 760 - x : x);
  const sleeve = (c, mir) => { const m = m2(mir); c.moveTo(m(240), 76); c.lineTo(m(152), 108); c.quadraticCurveTo(m(96), 250, m(56), 432); c.lineTo(m(140), 466); c.quadraticCurveTo(m(180), 332, m(232), 252); c.closePath(); };
  const body = c => { c.moveTo(238, 66); c.lineTo(522, 66); c.lineTo(540, 490); c.quadraticCurveTo(380, 500, 220, 490); c.closePath(); };
  const cuff = (c, mir, y = 408) => { const m = m2(mir), d = 466 - (y + 34); c.beginPath(); c.moveTo(m(62 - (408 - y) * -0.2), y); c.lineTo(m(147), y + 34); c.lineTo(m(140), y + 34 + d); c.lineTo(m(55), y + d); c.closePath(); };
  const hem = (c, y) => { c.beginPath(); c.moveTo(222, y); c.lineTo(538, y); c.lineTo(540, 490); c.quadraticCurveTo(380, 500, 220, 490); c.closePath(); };
  function shell(c, col, pat, sleevePat = pat, folds = true) {
    c.save(); c.shadowColor = 'rgba(20,12,6,.5)'; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = G.shade(col, -0.3); c.beginPath(); sleeve(c, false); sleeve(c, true); body(c); c.fill(); c.restore();
    for (const mir of [false, true]) {
      const m = m2(mir); c.beginPath(); sleeve(c, mir); c.fillStyle = sleevePat; c.fill();
      const g = c.createLinearGradient(m(60), 0, m(235), 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,.24)'); c.fillStyle = g; c.fill();
      if (folds) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(m(165), 200); c.quadraticCurveTo(m(150), 260, m(120), 330); c.stroke(); }
    }
    c.beginPath(); body(c); c.fillStyle = pat; c.fill();
    const g = c.createLinearGradient(220, 0, 540, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.18, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.05)'); g.addColorStop(0.82, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2; for (const s of [false, true]) { const m = m2(s); c.beginPath(); c.moveTo(m(240), 76); c.quadraticCurveTo(m(234), 160, m(232), 252); c.stroke(); }
    if (folds) { c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 12; c.beginPath(); c.moveTo(300, 280); c.quadraticCurveTo(320, 360, 300, 430); c.stroke(); c.beginPath(); c.moveTo(455, 270); c.quadraticCurveTo(440, 350, 462, 420); c.stroke(); }
  }
  const neck = (c, col) => { c.fillStyle = G.shade(col, -0.45); c.beginPath(); c.ellipse(380, 66, 84, 17, 0, 0, 7); c.fill(); };
  const buttons = (c, it) => [118, 188, 258, 328, 398].forEach((y, i) => { if (i !== 2 || !it.zones.some(z => z.type === 'button')) A.button(c, 380, y, (it.buttonD * G.MM) / 2, 4, it.buttonHex); });
  const rib = (c, path, col) => { c.save(); path(); c.clip(); c.fillStyle = col; c.fillRect(0, 0, 760, 520); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let x = 30; x < 740; x += 7) A.line(c, x, 380, x - 4, 510); c.restore(); };
  const lapels = (c, pat, y, w = 74) => { for (const mir of [false, true]) { const m = m2(mir); c.beginPath(); c.moveTo(m(318), 46); c.quadraticCurveTo(m(290), 60, m(382 - w), 104); c.lineTo(m(300), 132); c.lineTo(m(288), 148); c.lineTo(m(376), y); c.lineTo(m(374), 84); c.closePath(); c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 9; c.shadowOffsetY = 3; c.fillStyle = pat; c.fill(); c.restore(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.4; c.stroke(); } };

  // fleece trims: collar, cuffs, hem
  const TRIM = (() => {
    const p = new Path2D();
    for (const mir of [false, true]) { const m = m2(mir); p.moveTo(m(300), 44); p.bezierCurveTo(m(262), 58, m(270), 118, m(304), 152); p.quadraticCurveTo(m(330), 178, m(354), 172); p.quadraticCurveTo(m(374), 130, m(378), 74); p.quadraticCurveTo(m(344), 38, m(300), 44); p.closePath(); p.moveTo(m(64), 398); p.lineTo(m(150), 432); p.lineTo(m(141), 471); p.lineTo(m(52), 436); p.closePath(); }
    p.moveTo(220, 456); p.lineTo(540, 456); p.lineTo(543, 494); p.quadraticCurveTo(380, 506, 217, 494); p.closePath(); return p;
  })();
  const gridIn = (path, box, stepPx, r) => { const out = []; for (let y = box[1]; y < box[3]; y += stepPx) for (let x = box[0]; x < box[2]; x += stepPx) if (probe.isPointInPath(path, x + stepPx / 2, y + stepPx / 2)) { const k = 0.7 + r() * 0.3; out.push({ x, y, k, k0: k }); } return out; };

  const D = {}; // draw functions
  D.shearling = (c, it) => {
    const col = it.color, dk = G.shade(col, -0.35); shell(c, col, A.plush(col)); neck(c, '#cbb68f');
    for (const s of [false, true]) { const m = m2(s); dash(c, [[m(242), 150], [m(300), 170], [m(352), 176]], dk, 2, []); dash(c, [[m(268), 300], [m(294), 398]], dk, 7, []); dash(c, [[m(278), 298], [m(304), 396]], G.shade(col, 0.25), 1.4); }
    c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(366, 150, 28, 306); c.fillStyle = fleece('#efe3c8'); A.rr(c, 350, 160, 15, 300, 7); c.fill(); dash(c, [[396, 160], [396, 456]], G.shade(col, 0.25), 1.4);
    c.save(); c.shadowColor = 'rgba(40,20,5,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = '#efe3c8'; c.fill(TRIM); c.restore(); c.fillStyle = fleece('#efe3c8'); c.fill(TRIM);
    c.strokeStyle = '#efe3c8'; c.lineWidth = 9; c.setLineDash([0.1, 9]); c.lineCap = 'round'; c.stroke(TRIM); c.setLineDash([]); buttons(c, it);
  };
  D.biker = (c, it) => {
    const col = it.color, pat = A.leather(col), lt = G.shade(col, 0.35); shell(c, col, pat); neck(c, col);
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [false, true]) { const m = m2(s); c.beginPath(); c.moveTo(m(128), 190); c.quadraticCurveTo(m(104), 270, m(86), 350); c.stroke(); }
    lapels(c, pat, 236, 88); for (const [x, y] of [[312, 116], [448, 116], [304, 142], [456, 142]]) { c.fillStyle = '#d5dade'; A.circle(c, x, y, 5); c.fill(); }
    for (const s of [false, true]) { const m = m2(s); c.fillStyle = pat; A.rr(c, m(196) - 34, 84, 68, 18, 6); c.fill(); c.strokeStyle = lt; c.lineWidth = 1; c.stroke(); c.fillStyle = '#d5dade'; A.circle(c, m(222), 93, 3.6); c.fill(); c.strokeStyle = '#b9bec4'; c.lineWidth = 5; A.line(c, m(258), 322, m(302), 372); c.strokeStyle = '#4a4e54'; c.lineWidth = 1.4; c.setLineDash([2, 2]); A.line(c, m(258), 322, m(302), 372); c.setLineDash([]); }
    c.fillStyle = pat; c.fillRect(221, 440, 318, 34); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(221, 440, 318, 34); dash(c, [[224, 445], [536, 445]], lt, 1.2); dash(c, [[224, 469], [536, 469]], lt, 1.2); c.strokeStyle = '#d5dade'; c.lineWidth = 5; A.rr(c, 296, 436, 40, 42, 5); c.stroke(); A.line(c, 300, 457, 330, 457);
  };
  D.puffer = (c, it) => {
    const col = it.color; shell(c, col, col, col, false); neck(c, col);
    const pillow = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,.36)'); g.addColorStop(0.28, 'rgba(255,255,255,.3)'); g.addColorStop(0.5, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.38)'); c.fillStyle = g; };
    c.save(); c.beginPath(); body(c); c.clip(); for (let y = 76; y < 490; y += 60) { pillow(y, y + 60); c.fillRect(200, y, 360, 60); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; A.line(c, 210, y, 550, y); } c.restore();
    for (const s of [false, true]) { c.save(); c.beginPath(); sleeve(c, s); c.clip(); const m = m2(s); for (let y = 60; y < 470; y += 56) { pillow(y + 14, y + 70); c.beginPath(); c.moveTo(m(40), y); c.lineTo(m(250), y + 30); c.lineTo(m(250), y + 86); c.lineTo(m(40), y + 56); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.36)'; c.lineWidth = 2; A.line(c, m(40), y, m(250), y + 30); } c.restore(); }
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = col; A.rr(c, 296, 34, 168, 58, 26); c.fill(); c.restore(); pillow(34, 92); A.rr(c, 296, 34, 168, 58, 26); c.fill();
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(368, 60, 24, 432);
  };
  D.wool = (c, it) => {
    const col = it.color, pat = wool(col); shell(c, col, pat); neck(c, '#7a5a3a'); c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(300, 200, 100, 292); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; A.line(c, 400, 200, 402, 494);
    for (const s of [false, true]) { const m = m2(s); c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = pat; A.rr(c, m(278) - 34, 336, 68, 24, 5); c.fill(); c.restore(); cuff(c, s); c.fillStyle = 'rgba(0,0,0,.13)'; c.fill(); }
    lapels(c, pat, 178, 96); buttons(c, it); [188, 258, 328, 398].forEach(y => A.button(c, 322, y, (it.buttonD * G.MM) / 2, 4, it.buttonHex));
  };
  D.rain = (c, it) => {
    const col = it.color; c.save(); c.shadowColor = 'rgba(20,12,6,.4)'; c.shadowBlur = 16; c.fillStyle = G.shade(col, -0.12); c.beginPath(); c.moveTo(276, 92); c.bezierCurveTo(262, -10, 498, -10, 484, 92); c.closePath(); c.fill(); c.restore(); c.fillStyle = G.shade(col, -0.42); c.beginPath(); c.ellipse(380, 62, 74, 40, 0, 0, 7); c.fill();
    shell(c, col, col); c.fillStyle = G.shade(col, -0.42); c.beginPath(); c.ellipse(380, 66, 78, 16, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)'; for (const s of [false, true]) { const m = m2(s); c.beginPath(); c.moveTo(m(150), 124); c.quadraticCurveTo(m(104), 250, m(78), 380); c.lineTo(m(94), 386); c.quadraticCurveTo(m(118), 250, m(164), 128); c.closePath(); c.fill(); c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 3; c.fillStyle = col; A.rr(c, m(292) - 42, 318, 84, 28, 6); c.fill(); c.restore(); c.fillStyle = 'rgba(0,0,0,.06)'; c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(362, 84, 36, 410); dash(c, [[360, 90], [360, 490]], G.shade(col, -0.35), 1.4); dash(c, [[400, 90], [400, 490]], G.shade(col, -0.35), 1.4); buttons(c, it); c.strokeStyle = '#f6f3ea'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(380 + s * 34, 78); c.quadraticCurveTo(380 + s * 40, 110, 380 + s * 32, 140); c.stroke(); c.fillStyle = '#5a3826'; A.circle(c, 380 + s * 32, 144, 5); c.fill(); }
  };
  D.varsity = (c, it) => {
    const col = it.color; shell(c, col, wool(col), A.leather('#e9dcc0')); neck(c, col);
    for (const s of [false, true]) rib(c, () => cuff(c, s), col); rib(c, () => hem(c, 456), col);
    c.fillStyle = '#f3ead6'; for (const y of [463, 480]) c.fillRect(222, y, 316, 5); for (const s of [false, true]) { const m = m2(s); c.strokeStyle = '#f3ead6'; c.lineWidth = 4; A.line(c, m(61), 416, m(146), 450); A.line(c, m(59), 427, m(143), 461); }
    c.fillStyle = col; c.beginPath(); c.moveTo(292, 56); c.quadraticCurveTo(380, 30, 468, 56); c.quadraticCurveTo(452, 104, 392, 118); c.lineTo(368, 118); c.quadraticCurveTo(308, 104, 292, 56); c.fill(); c.strokeStyle = '#f3ead6'; c.lineWidth = 4; c.beginPath(); c.moveTo(302, 66); c.quadraticCurveTo(320, 100, 372, 108); c.moveTo(458, 66); c.quadraticCurveTo(440, 100, 388, 108); c.stroke(); neck(c, '#4a3a30'); buttons(c, it);
    for (const s of [false, true]) { const m = m2(s); c.strokeStyle = '#f3ead6'; c.lineWidth = 7; c.lineCap = 'round'; A.line(c, m(262), 312, m(288), 398); }
  };
  D.cardigan = (c, it) => {
    const col = it.color, pat = knit(col); shell(c, col, pat); neck(c, col);
    for (const s of [false, true]) rib(c, () => cuff(c, s), G.shade(col, -0.08)); rib(c, () => hem(c, 456), G.shade(col, -0.08));
    c.fillStyle = G.shade(col, -0.3); c.beginPath(); c.moveTo(306, 60); c.lineTo(454, 60); c.lineTo(388, 170); c.lineTo(372, 170); c.fill(); c.strokeStyle = G.shade(col, -0.12); c.lineWidth = 24; c.lineJoin = 'round'; for (const s of [false, true]) { const m = m2(s); c.beginPath(); c.moveTo(m(304), 58); c.lineTo(m(378), 164); c.stroke(); } c.fillStyle = G.shade(col, -0.12); c.fillRect(364, 160, 32, 334); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.6; for (let y = 170; y < 492; y += 6) A.line(c, 366, y, 394, y);
    [188, 328, 398].concat(it.zones.some(z => z.type === 'button') ? [] : 258).forEach(y => A.button(c, 380, y, (it.buttonD * G.MM) / 2, 4, it.buttonHex));
    for (const px of [292, 468]) { c.fillStyle = pat; A.rr(c, px - 34, 326, 68, 14, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.16)'; c.fill(); }
  };

  // ---------- sneakers ----------
  const HIGH = c => { c.beginPath(); c.moveTo(70, 370); c.lineTo(62, 150); c.quadraticCurveTo(58, 58, 84, 46); c.lineTo(258, 38); c.quadraticCurveTo(286, 40, 296, 66); c.lineTo(345, 138); c.lineTo(452, 186); c.quadraticCurveTo(540, 250, 620, 284); c.quadraticCurveTo(706, 312, 724, 372); c.lineTo(724, 392); c.lineTo(70, 380); c.closePath(); };
  const SLIP = c => { c.beginPath(); c.moveTo(70, 370); c.lineTo(66, 262); c.quadraticCurveTo(66, 196, 128, 190); c.quadraticCurveTo(230, 206, 312, 186); c.quadraticCurveTo(372, 138, 432, 180); c.bezierCurveTo(540, 246, 704, 280, 724, 372); c.lineTo(724, 392); c.lineTo(70, 380); c.closePath(); };
  const XEYES = [[297, 74], [313, 98], [329, 123], [345, 148]];
  const ground = c => { c.save(); c.translate(395, 452); c.scale(1, 0.08); const g = c.createRadialGradient(0, 0, 10, 0, 0, 380); g.addColorStop(0, 'rgba(20,12,6,.55)'); g.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = g; A.circle(c, 0, 0, 380); c.fill(); c.restore(); };
  const lace = (c, E, hex) => { c.lineCap = 'round'; for (let i = 0; i < E.length - 1; i++) { c.strokeStyle = hex; c.lineWidth = 5; A.line(c, E[i][0] + 2, E[i][1] - 6, E[i + 1][0] - 2, E[i + 1][1] - 10); } };
  D.hightop = (c, it) => {
    const col = it.color, dk = G.shade(col, -0.3); ground(c); c.save(); c.shadowColor = 'rgba(20,12,6,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; HIGH(c); c.fillStyle = col; c.fill(); c.restore();
    c.fillStyle = '#f0e9da'; c.beginPath(); c.moveTo(262, 44); c.quadraticCurveTo(290, 10, 322, 24); c.lineTo(362, 134); c.lineTo(330, 142); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.4; c.stroke();
    HIGH(c); c.fillStyle = A.denim(col); c.fill(); const g = c.createLinearGradient(0, 40, 0, 390); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fill();
    c.strokeStyle = dk; c.lineWidth = 20; c.lineJoin = 'round'; poly(c, [[292, 76], [342, 152], [448, 200], [520, 246], [560, 272]]); c.stroke(); c.fillStyle = '#f4f1ea'; A.rr(c, 60, 130, 20, 242, 8); c.fill(); dash(c, [[92, 60], [92, 360]], 'rgba(255,255,255,.6)'); dash(c, [[190, 48], [214, 370]], 'rgba(255,255,255,.4)');
    c.fillStyle = '#f8f5ee'; c.beginPath(); c.moveTo(598, 276); c.quadraticCurveTo(706, 306, 724, 372); c.lineTo(724, 392); c.lineTo(604, 388); c.quadraticCurveTo(634, 330, 598, 276); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.stroke();
    [...XEYES.slice(0, 3), [345, 148], [380, 164], [415, 180], [450, 198], [485, 220], [520, 242], [550, 262]].forEach(([x, y]) => { c.fillStyle = '#d9d4c8'; A.circle(c, x, y, 4.6); c.fill(); c.fillStyle = '#2a2622'; A.circle(c, x, y, 2.2); c.fill(); }); lace(c, [[345, 148], [380, 164], [415, 180], [450, 198], [485, 220], [520, 242], [550, 262]], '#f6f3ec');
    G.drawSneakerSole(c, it); c.strokeStyle = '#c9473a'; c.lineWidth = 3; A.line(c, 64, 384, 436, 388);
  };
  D.slipon = (c, it) => {
    ground(c); c.save(); c.shadowColor = 'rgba(20,12,6,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; SLIP(c); c.fillStyle = '#efe8d8'; c.fill(); c.restore(); SLIP(c); c.fillStyle = A.denim('#efe8d8'); c.fill();
    c.save(); SLIP(c); c.clip(); c.fillStyle = it.color; c.beginPath(); c.moveTo(60, 180); c.lineTo(186, 190); c.lineTo(206, 380); c.lineTo(60, 380); c.fill(); c.fillStyle = 'rgba(0,0,0,.65)'; c.beginPath(); c.moveTo(286, 180); c.lineTo(336, 160); c.lineTo(352, 236); c.lineTo(306, 246); c.fill(); c.restore();
    c.strokeStyle = G.shade(it.color, -0.35); c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(72, 250); c.quadraticCurveTo(74, 200, 128, 194); c.quadraticCurveTo(230, 210, 310, 190); c.quadraticCurveTo(370, 144, 426, 182); c.stroke(); dash(c, [[196, 208], [216, 372]], '#fff'); G.drawSneakerSole(c, it);
  };
  const CHK = 25;
  D.lightup = (c, it) => {
    V.base.sneaker(c, it); const lt = '#fff3c4';
    for (const [x, y] of [[352, 116], [430, 160]]) { c.save(); c.translate(x, y); c.rotate(0.42); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = '#ffd24a'; A.rr(c, -22, -16, 104, 36, 10); c.fill(); c.shadowColor = 'transparent'; dash(c, [[-14, -9], [74, -9], [74, 13], [-14, 13], [-14, -9]], '#b0741a', 1.3, [4, 3]); c.restore(); }
    c.fillStyle = lt; c.save(); c.translate(276, 288); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 18 : 42; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.strokeStyle = '#e8963a'; c.lineWidth = 3; c.stroke(); c.restore();
  };

  // ---------- bags ----------
  D.backpack = (c, it) => {
    const col = it.color, pat = A.denim(col), dk = G.shade(col, -0.35); c.save(); c.translate(380, 498); c.scale(1, 0.07); const g = c.createRadialGradient(0, 0, 10, 0, 0, 300); g.addColorStop(0, 'rgba(20,12,6,.6)'); g.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = g; A.circle(c, 0, 0, 300); c.fill(); c.restore();
    c.strokeStyle = dk; c.lineCap = 'round'; c.lineWidth = 20; for (const s of [false, true]) { const m = m2(s); c.beginPath(); c.moveTo(m(214), 160); c.bezierCurveTo(m(110), 220, m(110), 400, m(188), 462); c.stroke(); } c.lineWidth = 14; c.beginPath(); c.moveTo(336, 62); c.bezierCurveTo(338, 8, 422, 8, 424, 62); c.stroke();
    const B = () => { c.beginPath(); c.moveTo(176, 470); c.lineTo(182, 200); c.bezierCurveTo(186, 20, 574, 20, 578, 200); c.lineTo(584, 470); c.quadraticCurveTo(584, 494, 556, 494); c.lineTo(204, 494); c.quadraticCurveTo(176, 494, 176, 470); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(20,12,6,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10; B(); c.fillStyle = col; c.fill(); c.restore(); B(); c.fillStyle = pat; c.fill(); const h = c.createLinearGradient(176, 0, 584, 0); h.addColorStop(0, 'rgba(0,0,0,.32)'); h.addColorStop(0.16, 'rgba(0,0,0,0)'); h.addColorStop(0.45, 'rgba(255,255,255,.09)'); h.addColorStop(0.84, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = h; c.fill();
    c.fillStyle = 'rgba(0,0,0,.4)'; A.rr(c, 200, 208, 360, 26, 10); c.fill();
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = pat; A.rr(c, 232, 296, 296, 180, 24); c.fill(); c.restore(); c.fillStyle = 'rgba(0,0,0,.08)'; c.fill(); dash(c, [[246, 312], [514, 312], [514, 460], [246, 460], [246, 312]], '#e9c98a', 1.6);
    c.fillStyle = '#9a5a26'; for (const x of [286, 474]) { A.rr(c, x - 11, 250, 22, 70, 5); c.fill(); c.fillStyle = '#e2c26c'; A.rr(c, x - 14, 288, 28, 18, 4); c.fill(); c.fillStyle = '#9a5a26'; }
  };
  D.straw = (c, it) => {
    const col = it.color; c.save(); c.translate(380, 498); c.scale(1, 0.07); const g = c.createRadialGradient(0, 0, 10, 0, 0, 320); g.addColorStop(0, 'rgba(20,12,6,.6)'); g.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = g; A.circle(c, 0, 0, 320); c.fill(); c.restore();
    c.lineCap = 'round'; for (const [w, h] of [[22, '#6a3b1e'], [15, '#9a5a30']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(258, 200); c.bezierCurveTo(262, 10, 498, 10, 502, 200); c.stroke(); }
    const B = () => { c.beginPath(); c.moveTo(118, 180); c.quadraticCurveTo(380, 206, 642, 180); c.lineTo(606, 456); c.quadraticCurveTo(598, 494, 556, 494); c.lineTo(204, 494); c.quadraticCurveTo(162, 494, 154, 456); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(20,12,6,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10; B(); c.fillStyle = col; c.fill(); c.restore(); B(); c.fillStyle = straw(col); c.fill(); const h = c.createLinearGradient(118, 0, 642, 0); h.addColorStop(0, 'rgba(60,30,5,.38)'); h.addColorStop(0.2, 'rgba(0,0,0,0)'); h.addColorStop(0.8, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(60,30,5,.38)'); c.fillStyle = h; c.fill();
    c.strokeStyle = G.shade(col, -0.25); c.lineWidth = 18; c.beginPath(); c.moveTo(122, 186); c.quadraticCurveTo(380, 212, 638, 186); c.stroke(); c.strokeStyle = G.shade(col, 0.2); c.lineWidth = 9; c.setLineDash([10, 7]); c.stroke(); c.setLineDash([]); c.fillStyle = '#9a5a30'; for (const x of [258, 502]) { A.rr(c, x - 15, 182, 30, 52, 6); c.fill(); c.fillStyle = '#e2c26c'; A.circle(c, x, 220, 5); c.fill(); c.fillStyle = '#9a5a30'; }
  };

  // ---------- soft toys ----------
  const toy = kind => (c, it) => {
    const col = it.color, pat = A.plush(col), lt = G.shade(col, kind === 'dino' ? 0.5 : 0.38), st = G.shade(col, -0.45);
    const el = (x, y, rx, ry, rot, fill, sh = true) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); if (sh) { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.35, 4, x, y, Math.max(rx, ry)); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; c.fill(); } };
    c.save(); c.translate(380, 500); c.scale(1, 0.08); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 260); sg.addColorStop(0, 'rgba(20,12,6,.55)'); sg.addColorStop(1, 'rgba(20,12,6,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 260); c.fill(); c.restore();
    c.lineCap = 'round';
    if (kind === 'cat') { for (const [w, h] of [[42, st], [36, col]]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(480, 440); c.bezierCurveTo(640, 470, 660, 330, 604, 276); c.stroke(); } }
    if (kind === 'dino') { c.fillStyle = pat; c.beginPath(); c.moveTo(450, 380); c.quadraticCurveTo(600, 400, 676, 470); c.quadraticCurveTo(560, 500, 440, 480); c.fill(); c.fillStyle = '#e8963a'; for (const [x, y, a] of [[380, 66, 0], [326, 82, -0.42], [434, 82, 0.42], [282, 116, -0.86], [478, 116, 0.86], [560, 398, 0.5], [614, 424, 0.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-22, 18); c.quadraticCurveTo(0, -50, 22, 18); c.fill(); c.restore(); } }
    for (const s of [-1, 1]) { el(380 + s * 82, 440, 64, 52, s * 0.3, pat); el(380 + s * 92, 456, 32, 24, s * 0.3, lt, false); el(380 + s * 150, 318, 48, 80, -s * 0.7, pat); el(380 + s * 188, 368, 22, 20, 0, lt, false); }
    el(380, 350, 130, 125, 0, pat); el(380, 372, 80, 84, 0, lt, false); c.fillStyle = A.plush(lt); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(380, 372, 80, 84, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    if (kind === 'dino') { c.strokeStyle = G.rgba(st, 0.35); c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(380, 270 + i * 40, 90, 0.9, Math.PI - 0.9); c.stroke(); } } else dash(c, [[380, 292], [380, 452]], st, 1.3, [4, 4]);
    if (kind === 'rabbit') { for (const s of [-1, 1]) { c.save(); c.translate(380 + s * 56, 96); c.rotate(s * 0.24); el(0, -20, 30, 74, 0, pat); el(0, -16, 15, 54, 0, '#eab0ae', false); c.restore(); } c.fillStyle = '#5a7fb8'; c.beginPath(); c.moveTo(380, 264); c.lineTo(334, 244); c.lineTo(338, 288); c.closePath(); c.fill(); c.beginPath(); c.moveTo(380, 264); c.lineTo(426, 244); c.lineTo(422, 288); c.closePath(); c.fill(); c.fillStyle = '#3f6298'; A.circle(c, 380, 265, 10); c.fill(); }
    if (kind === 'cat') { for (const s of [-1, 1]) for (const [k, h] of [[1, col], [0.55, '#e8a8a0']]) { c.fillStyle = h; c.beginPath(); c.moveTo(380 + s * (74 - 34 * k), 100 - 4 * k); c.lineTo(380 + s * (74 + 16 * k), 66 - 34 * k + 4); c.lineTo(380 + s * (74 + 28 * k), 118); c.closePath(); c.fill(); } }
    el(380, 170, 106, 100, 0, pat);
    if (kind === 'cat') { c.strokeStyle = st; c.lineWidth = 7; for (const x of [-20, 0, 20]) A.line(c, 380 + x, 82, 380 + x * 0.8, 108); c.lineWidth = 2; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) A.line(c, 380 + s * 50, 208 + k * 6, 380 + s * 116, 204 + k * 15); c.fillStyle = '#c9473a'; A.rr(c, 318, 254, 124, 16, 8); c.fill(); c.fillStyle = '#e8c04a'; A.circle(c, 380, 276, 12); c.fill(); c.fillStyle = '#7a5518'; A.rr(c, 372, 277, 16, 3, 1); c.fill(); }
    el(380, 208, 52, 40, 0, lt, false); c.fillStyle = kind === 'dino' ? G.shade(col, -0.5) : '#c9657a'; if (kind === 'dino') { A.circle(c, 366, 196, 4); c.fill(); A.circle(c, 394, 196, 4); c.fill(); } else { c.beginPath(); c.moveTo(368, 192); c.quadraticCurveTo(380, 187, 392, 192); c.quadraticCurveTo(386, 205, 380, 205); c.quadraticCurveTo(374, 205, 368, 192); c.fill(); }
    c.strokeStyle = '#3a2418'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(360, 220); c.quadraticCurveTo(370, 230, 380, 219); c.quadraticCurveTo(390, 230, 400, 220); c.stroke(); if (kind === 'rabbit') { c.fillStyle = '#fff'; A.rr(c, 373, 224, 14, 13, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke(); }
    c.fillStyle = 'rgba(232,120,110,.28)'; A.circle(c, 318, 200, 14); c.fill(); A.circle(c, 442, 200, 14); c.fill(); for (const x of it.zones.some(z => z.type === 'button') ? [338] : [338, 422]) A.button(c, x, 155, (it.eyeD * G.MM) / 2, 2, '#232327');
  };
  D.rabbit = toy('rabbit'); D.cat = toy('cat'); D.dino = toy('dino');

  // =====================================================================================================
  // JOBS
  // =====================================================================================================
  const left = z => z.cells.reduce((a, q) => a + q.k, 0) / z.cells.reduce((a, q) => a + q.k0, 0), done = z => 1 - left(z);
  V.done = done;
  // ---- one engine for everything that is rubbed, combed, shaved or sprayed
  const sweep = (V.sweep = (name, S) => (T[name] = (b, z) => {
    const t = { last: null, sT: 0, fT: 0, fin: false, dir: 0 };
    const finish = () => { if (t.fin) return; t.fin = true; z.foamy = 0; const k = done(z); if (k > 0.94) z.cells.forEach(q => (q.k = 0)); b.finishTask(k * 100, S.note); };
    const tr = G.mkTray(b, () => [{ k: 'tool', name: S.tool, sub: S.sub, art: S.art }], { right: () => '<button class="primary" id="swDone">Xong</button>', after: el => (el.querySelector('#swDone').onclick = finish) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { const B = z.focus; b.focusRect(b.inst.ox + B[0], b.inst.oy + B[1], B[2], B[3], { min: 1, max: 2.4 }); b.hint(`<b>${S.title}</b><br>${S.hint}`); tr.render(); },
      down(w) { if (tr.need()) t.last = w; }, up() { t.last = null; },
      move(w) {
        if (!b.ptrDown || !t.last || !tr.held) return; const L = b.L(w), dx = w.x - t.last.x, dy = w.y - t.last.y, d = Math.min(26, Math.hypot(dx, dy)); t.last = w; if (S.way && !S.way(dx, dy)) return;
        let got = 0, rate = S.rate; const dr = Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy); if (S.flip && dr && t.dir && dr !== t.dir) rate *= S.flip; if (dr) t.dir = dr; if (S.foam) z.foamy = 1; for (const q of z.cells) { if (q.k <= 0) continue; const r = Math.hypot(q.x + (q.c || 0) - L.x, q.y + (q.c || 0) - L.y); if (r < S.r) { const s = Math.min(q.k, rate * d * (1 - r / S.r * 0.75)); q.k -= s; got += s; if (S.foam) q.f = Math.min(1, (q.f || 0) + s * 1.6); } }
        if (G.time - t.sT > 0.09) { t.sT = G.time; S.snd(done(z), got); } if (got > 0.05 && G.time - t.fT > 0.05) { t.fT = G.time; S.fx(b, w, got); }
      },
      update(dt) { if (z.foamy) { let m = 0; z.cells.forEach(q => { if (q.f) m = Math.max(m, (q.f = Math.max(0, q.f - dt * 0.6))); }); if (!m && !b.ptrDown) z.foamy = 0; } if (!b.ptrDown && done(z) >= 0.97) { SND().sparkle && SND().sparkle(); finish(); } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, S.meter, done(z), S.col); tr.cursor(c); }, abort() { z.foamy = 0; },
    };
  }));
  const combArt = c => { c.rotate(0.35); c.fillStyle = '#b9bec4'; for (let i = 0; i < 9; i++) c.fillRect(-26 + i * 6.2, -14, 2.2, 20); c.fillStyle = '#9a5a30'; A.rr(c, -32, -28, 64, 16, 6); c.fill(); A.rr(c, -7, -78, 14, 54, 6); c.fill(); };
  const COMB = { sub: 'chải xuôi xuống', art: combArt, r: 38, rate: 0.052, way: (dx, dy) => dy > -0.5, meter: 'Lông tơi xốp', col: '#d9b98a', snd: () => { SND().bristle && SND().bristle(0.6); }, fx: (b, w) => b.spawn({ x: w.x + rnd(-24, 24), y: w.y + rnd(-8, 8), vx: rnd(-26, 26), vy: rnd(-34, -8), life: 1.1, r: rnd(2, 5), kind: 'puff', col: '#fff6e0' }) };
  sweep('fleece', { ...COMB, tool: 'Lược chải lông cừu', title: 'Chải lông cừu', hint: 'Lông cừu ở cổ, tay và gấu áo bị bết lại. Giữ chuột, <b>chải xuôi từ trên xuống</b> cho tơi xốp. Chải ngược lên thì lông không bung.', note: 'Lông cừu xù bông, mềm như mới.' });
  sweep('fur', { ...COMB, tool: 'Lược chải lông', title: 'Chải lông rối', hint: 'Bạn nhỏ này lâu rồi chưa ai chải lông. Giữ chuột, <b>chải xuôi từ trên xuống</b> cho hết rối.', note: 'Bộ lông mượt lại rồi.' });
  sweep('pill', { tool: 'Máy cắt lông xù', sub: 'lướt trên mặt vải', art: c => { c.rotate(0.3); c.fillStyle = '#e8edf0'; A.rr(c, -15, -74, 30, 58, 12); c.fill(); c.fillStyle = '#4a8fae'; A.rr(c, -15, -74, 30, 22, 12); c.fill(); c.fillStyle = '#9aa3aa'; A.circle(c, 0, -8, 21); c.fill(); c.fillStyle = '#5a636a'; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; A.circle(c, Math.cos(a) * 12, -8 + Math.sin(a) * 12, 3); c.fill(); } }, r: 34, rate: 0.12, meter: 'Hết xù lông', col: '#8fa6b8', title: 'Cắt lông xù', hint: 'Mặc lâu nên vải nổi đầy <b>cục lông xù</b>. Giữ chuột và <b>lướt máy</b> qua, nghe rè rè là cục nào bay cục đó.', note: 'Mặt vải mịn lại, không còn cục nào.',
    snd: (k, got) => { tone(got ? 150 : 210, 0.1, 0.05, { type: 'sawtooth' }); }, fx: (b, w) => b.spawn({ x: w.x + rnd(-14, 14), y: w.y, vx: rnd(-70, 70), vy: rnd(-90, -30), life: 0.9, r: rnd(2, 4), kind: 'puff', col: '#d8cdbb', g: 60 }) });
  sweep('proof', { tool: 'Bình xịt chống nước', sub: 'xịt đều khắp áo', art: c => G.TOOLART.spraycan(c), r: 58, rate: 0.03, meter: 'Lớp chống nước', col: '#4fa3c9', title: 'Phủ lớp chống nước', hint: 'Áo mưa cũ nên thấm nước. Giữ chuột, <b>xịt đều khắp áo</b>. Chỗ nào đủ lớp thì bóng lên.', note: 'Nước đọng thành giọt rồi lăn tuột đi.',
    snd: () => hiss(0.16, 0.06, 5200, 'highpass'), fx: (b, w) => { for (let i = 0; i < 2; i++) b.spawn({ x: w.x + rnd(-44, 44), y: w.y + rnd(-40, 40), vx: 0, vy: 6, life: 0.6, r: rnd(3, 8), kind: 'puff', col: '#eaf6fb' }); } });

  // ---- pat the flattened filling until every pocket stands up again
  T.fluff = (b, z) => {
    const t = { fin: 0, last: null }, k = () => 1 - z.pods.reduce((a, p) => a + p.f, 0) / z.pods.reduce((a, p) => a + p.f0, 0);
    function pat(w) {
      const L = b.L(w); let hit = false; z.pods.forEach(p => { const d = Math.hypot((L.x - p.x) / p.rx, (L.y - p.y) / p.ry); if (d < 1.05) { hit = true; const was = p.f; p.f = Math.max(0, p.f - 0.42); p.p = 1; if (was > 0 && p.f === 0) { tone(520 + k() * 380, 0.16, 0.06, { type: 'triangle' }); b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.5, r: 26, kind: 'ring', col: '#fff6d8' }); } } });
      if (hit) { tone(130, 0.1, 0.16, { type: 'triangle', to: 70 }); for (let i = 0; i < 3; i++) b.spawn({ x: w.x + rnd(-20, 20), y: w.y, vx: rnd(-50, 50), vy: rnd(-70, -20), life: 0.9, r: rnd(2, 4), kind: 'puff', col: '#ffffff' }); }
      if (z.pods.every(p => p.f <= 0) && !t.fin) t.fin = 0.6;
    }
    return {
      z, begin() { b.focusRect(b.inst.ox + 40, b.inst.oy + 20, 680, 490, { min: 1, max: 1.3 }); b.hint(`<b>${z.toy ? 'Vỗ gòn cho phồng' : 'Vỗ phồng áo phao'}</b><br>${z.toy ? 'Gòn bên trong xẹp hết rồi.' : 'Lông vũ bên trong bị vón cục.'} <b>Vỗ bộp bộp</b> vào từng ô xẹp, vài cái là phồng lên. Giữ chuột kéo qua cũng được.`); b.toolbar('<div class="tgroup"><span class="tlabel">Bấm vào chỗ xẹp để vỗ</span></div>'); },
      down(w) { t.last = w; pat(w); }, move(w) { if (b.ptrDown && t.last && Math.hypot(w.x - t.last.x, w.y - t.last.y) > 34) { t.last = w; pat(w); } }, up() { t.last = null; },
      update(dt) { z.pods.forEach(p => { if (p.p) p.p = Math.max(0, p.p - dt * 3); }); if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; b.finishTask(100, 'Phồng căng, ôm rất đã.'); } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Độ phồng', k(), '#8fb8d9'); },
    };
  };

  // ---- zip: hold a bent tooth until it is straight, then pull the slider all the way
  const zipAt = (z, u) => ({ x: z.x0 + (z.x1 - z.x0) * u, y: z.y0 + (z.y1 - z.y0) * u });
  T.zip = (b, z) => {
    const t = { i: -1, dir: 0, drag: false, fin: 0, said: 0 }, bent = () => z.teeth.filter(q => Math.abs(q.a) > 0.15).length;
    const say = () => b.hint(bent() ? '<b>Sửa khóa kéo</b><br>Mấy răng khóa bị <b>cong</b>. Bấm giữ từng răng để uốn, thấy nó <b>thẳng</b> thì thả ra. Giữ lâu quá là cong ngược lại.' : '<b>Kéo khóa</b><br>Răng thẳng hết rồi. Nắm <b>con trượt</b> kéo một mạch tới đầu kia.');
    return {
      z, begin() { const L = Math.min(z.x0, z.x1), U = Math.min(z.y0, z.y1); b.focusRect(b.inst.ox + L - 40, b.inst.oy + U - 30, Math.abs(z.x1 - z.x0) + 80, Math.abs(z.y1 - z.y0) + 60, { min: 1.2, max: 2 }); say(); b.toolbar('<div class="tgroup"><span class="tlabel">Giữ răng cong cho thẳng, rồi kéo khóa</span></div>'); },
      down(w) { const L = b.L(w), i = z.teeth.findIndex(q => { const p = zipAt(z, q.u); return Math.abs(q.a) > 0.05 && Math.hypot(L.x - p.x, L.y - p.y) < 20; }); if (i >= 0) { t.i = i; t.dir = -Math.sign(z.teeth[i].a); return; } const s = zipAt(z, z.s); if (Math.hypot(L.x - s.x, L.y - s.y) < 34) { t.drag = true; G.sfx.pop(); } },
      move(w) {
        if (!t.drag || !b.ptrDown) return; const L = b.L(w), dx = z.x1 - z.x0, dy = z.y1 - z.y0, u = G.clamp(((L.x - z.x0) * dx + (L.y - z.y0) * dy) / (dx * dx + dy * dy), 0, 1), stop = z.teeth.filter(q => Math.abs(q.a) > 0.15 && q.u > z.s).map(q => q.u - 0.03);
        const lim = Math.min(1, ...stop), n = Math.min(lim, Math.max(z.s, u)); if (Math.floor(n * 26) !== Math.floor(z.s * 26)) tone(1500 + n * 900, 0.03, 0.05, { type: 'square' }); z.s = n; if (u > lim + 0.02 && G.time - t.said > 1.5) { t.said = G.time; z.jam = (z.jam || 0) + 1; G.sfx.fail(); G.ui.toast('Kẹt rồi! Còn răng khóa cong ở phía trước.', 'warn'); }
        if (n >= 0.985 && !t.fin) { z.s = 1; t.fin = 0.5; clink(); const p = zipAt(z, 1); b.spawn({ x: b.inst.ox + p.x, y: b.inst.oy + p.y, vx: 0, vy: 0, life: 0.6, r: 4, kind: 'star' }); }
      },
      up() { if (t.i >= 0) { const q = z.teeth[t.i]; if (Math.abs(q.a) <= 0.15) { q.a = 0; clink(); say(); } } t.i = -1; t.drag = false; },
      update(dt) { if (t.i >= 0 && b.ptrDown) { const q = z.teeth[t.i]; q.a = G.clamp(q.a + t.dir * dt * 1.5, -1.1, 1.1); } if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; b.finishTask(100 - 7 * Math.min(6, z.jam || 0), 'Khóa kéo chạy rẹt một phát.'); } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, bent() ? 'Răng khóa thẳng' : 'Kéo khóa', bent() ? 1 - bent() / z.teeth.length : z.s, '#aab4bc'); },
    };
  };

  // ---- emblem: choose one, sew all the way round
  const shape = (c, n, r, k, rot = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); };
  const EMB = (V.EMB = {
    sao: { name: 'Ngôi sao', bg: '#28406e', draw(c) { c.fillStyle = '#ffd24a'; shape(c, 5, 25, 0.42); } },
    tim: { name: 'Trái tim', bg: '#fbe3dc', draw(c) { c.fillStyle = '#d63c4a'; c.beginPath(); c.moveTo(0, 21); c.bezierCurveTo(-36, -4, -18, -30, 0, -10); c.bezierCurveTo(18, -30, 36, -4, 0, 21); c.fill(); } },
    meo: { name: 'Mặt mèo', bg: '#8fc3b4', draw(c) { c.fillStyle = '#3a3230'; c.beginPath(); c.moveTo(-22, -22); c.lineTo(-8, -13); c.lineTo(8, -13); c.lineTo(22, -22); c.lineTo(22, 5); c.quadraticCurveTo(18, 22, 0, 22); c.quadraticCurveTo(-18, 22, -22, 5); c.fill(); c.fillStyle = '#ffe59a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 9, 0, 4, 5.4, 0, 0, 7); c.fill(); } c.fillStyle = '#e88aa0'; A.circle(c, 0, 9, 2.6); c.fill(); } },
    set: { name: 'Tia sét', bg: '#4a3a6a', draw(c) { c.fillStyle = '#ffdc5a'; poly(c, [[6, -26], [-15, 4], [-2, 4], [-7, 26], [15, -5], [2, -5]]); c.closePath(); c.fill(); } },
    hoa: { name: 'Bông hoa', bg: '#5a8a5a', draw(c) { c.fillStyle = '#fff6ea'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; A.circle(c, Math.cos(a) * 14, Math.sin(a) * 14, 9); c.fill(); } c.fillStyle = '#f0b03a'; A.circle(c, 0, 0, 8); c.fill(); } },
  });
  const emblem = (c, k, x, y, r) => { const e = EMB[k]; c.save(); c.translate(x, y); c.scale(r / 36, r / 36); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = e.bg; A.circle(c, 0, 0, 36); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; A.circle(c, 0, 0, 33.4); c.stroke(); e.draw(c); c.restore(); };
  const NST = 22, stAt = (z, i) => { const a = -Math.PI / 2 + i * TAU / NST; return { x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r, a }; };
  T.patch = (b, z) => {
    const t = { fin: 0, off: 0, oT: 0, on: false };
    const tr = G.mkTray(b, () => z.emb ? [{ k: 'needle', name: 'Kim chỉ', sub: 'may vòng quanh', art: c => G.TOOLART.needle(c) }] : Object.entries(EMB).map(([k, e]) => ({ k, name: e.name, sub: 'miếng vải thêu', art: c => { c.translate(0, -36); emblem(c, k, 0, 0, 32); } })), {
      onPick(k) { if (!EMB[k]) return; z.emb = k; G.sfx.pop(); setTimeout(() => { if (b.task && b.task.z === z) { tr.held = 'needle'; tr.render(); } }, 0); b.hint('<b>May huy hiệu</b><br>Giữ chuột, <b>đi kim một vòng</b> theo mép miếng vải cho mũi chỉ kín hết.'); return false; },
      right: () => (z.emb ? '<button id="paBack">Đổi hình khác</button>' : ''), after: el => { const e = el.querySelector('#paBack'); if (e) e.onclick = () => { if (t.fin) return; z.emb = null; z.st = Array(NST).fill(0); tr.held = null; tr.render(); ask(); }; },
    });
    const ask = () => b.hint('<b>May huy hiệu mới</b><br>Miếng cũ rơi mất, chỉ còn vòng chỉ. Chọn một <b>hình</b> trên khay.');
    function stitch(L, w) { let hit = false; for (let i = 0; i < NST; i++) { const p = stAt(z, i); if (!z.st[i] && Math.hypot(p.x - L.x, p.y - L.y) < 11) { z.st[i] = 1; hit = true; } } if (hit) { tone(700 + z.st.filter(Boolean).length * 26, 0.05, 0.05, { type: 'triangle' }); b.spawn({ x: w.x, y: w.y, vx: 0, vy: 10, life: 0.4, r: 1.6, kind: 'dot', col: '#fff3cf' }); if (z.st.every(Boolean)) t.fin = 0.45; } if (Math.abs(Math.hypot(L.x - z.x, L.y - z.y) - z.r) > 20 && G.time - t.oT > 0.35) { t.oT = G.time; t.off++; } }
    return {
      z, hideCursor: () => !!(z.emb && tr.held), begin() { b.focusRect(b.inst.ox + z.x - z.r - 40, b.inst.oy + z.y - z.r - 40, z.r * 2 + 80, z.r * 2 + 80, { max: 3.4 }); z.emb = null; z.st = Array(NST).fill(0); ask(); tr.render(); },
      down(w) { if (!z.emb) { tr.need(); return; } if (tr.need()) { t.on = true; stitch(b.L(w), w); } }, up() { t.on = false; }, move(w) { if (t.on && b.ptrDown && !t.fin) stitch(b.L(w), w); },
      update(dt) { if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; clink(); b.finishTask(100 - Math.min(24, t.off * 3), `Huy hiệu ${EMB[z.emb].name.toLowerCase()} đã nằm chắc.`); } },
      drawScreen(c) { if (z.emb) { T.meter(c, 1036, 104, 220, 'Mũi chỉ', z.st.filter(Boolean).length / NST, '#e0a85a'); tr.cursor(c); } }, abort() { if (!z.done) { z.emb = null; z.st = Array(NST).fill(0); } },
    };
  };

  // ---- catch loop after loop (knitwear) or go over and under (straw)
  const trace = (name, S) => (T[name] = (b, z) => {
    const t = { fin: 0, mT: 0 };
    function at(w) { const L = b.L(w), p = z.pts[z.n]; if (!p) return; if (Math.hypot(p.x - L.x, p.y - L.y) < S.near) { z.n++; tone(420 + z.n * 38, 0.09, 0.07, { type: 'triangle', send: 0.3 }); b.spawn({ x: b.inst.ox + p.x, y: b.inst.oy + p.y, vx: 0, vy: 0, life: 0.4, r: 7, kind: 'ring', col: '#fff3cf' }); if (z.n >= z.pts.length) t.fin = 0.5; } else { const j = z.pts.findIndex((q, i) => i > z.n + 2 && i < z.n + 6 && Math.hypot(q.x - L.x, q.y - L.y) < 7); if (j > 0 && G.time - t.mT > 0.6) { t.mT = G.time; z.miss = (z.miss || 0) + 1; z.n = Math.max(0, z.n - 1); G.sfx.fail(); G.ui.toast(S.slip, 'warn'); } } }
    return {
      z, begin() { const B = z.bbox; b.focusRect(b.inst.ox + B.x - 20, b.inst.oy + B.y - 20, B.w + 40, B.h + 40, { max: 3.4 }); b.hint(`<b>${S.title}</b><br>${S.hint}`); b.toolbar(`<div class="tgroup"><span class="tlabel">${S.bar}</span></div>`); },
      down(w) { at(w); }, move(w) { if (b.ptrDown) at(w); }, up() {}, update(dt) { if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; clink(); b.finishTask(100 - 8 * Math.min(5, z.miss || 0), S.note); } },
      drawWorld(c) { const p = z.pts[z.n]; if (!p) return; const x = b.inst.ox + p.x, y = b.inst.oy + p.y, r = 5.5 + Math.sin(G.time * 6) * 1.4; c.strokeStyle = 'rgba(80,45,10,.6)'; c.lineWidth = 3.4; A.circle(c, x, y, r); c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 2; A.circle(c, x, y, r); c.stroke(); },
      drawScreen(c) { T.meter(c, 1036, 104, 220, S.meter, z.n / z.pts.length, S.col); },
    };
  });
  trace('knit', { near: 11, title: 'Móc lại sợi len tuột', hint: 'Len tuột một hàng dài. Giữ chuột, <b>đưa móc qua từng vòng</b> theo chấm vàng, từ dưới lên. Đừng nhảy cóc.', bar: 'Giữ chuột, đi theo chấm vàng', slip: 'Bỏ sót một vòng, len tuột lại rồi!', note: 'Hàng len khép kín, không thấy chỗ nối.', meter: 'Vòng len', col: '#d98a9a' });
  trace('weave', { near: 12, title: 'Đan lại sợi cói', hint: 'Mấy hàng cói bị đứt. Giữ chuột, luồn sợi mới <b>lên trên, xuống dưới</b> từng nan theo chấm vàng.', bar: 'Giữ chuột, luồn theo chấm vàng', slip: 'Luồn sót một nan, sợi bị tuột!', note: 'Sợi mới khớp vào nan cũ.', meter: 'Nan đã luồn', col: '#d5a85a' });

  // ---- checks: look at the pattern, give every worn square the right colour
  T.checker = (b, z) => {
    const t = { fin: 0, on: false }, ok = () => z.gaps.filter(g => g.v === g.want).length;
    const pen = h => c => { c.rotate(0.5); c.fillStyle = h; c.beginPath(); c.moveTo(0, 0); c.lineTo(6, -13); c.lineTo(-6, -13); c.fill(); c.fillStyle = '#d9d4c8'; c.fillRect(-7, -22, 14, 9); c.fillStyle = h === '#fdfbf4' ? '#c9c2b2' : h; A.rr(c, -9, -84, 18, 62, 6); c.fill(); };
    const tr = G.mkTray(b, () => [{ k: 'b', name: 'Bút màu đậm', sub: 'ô đậm', art: pen('#26221f') }, { k: 'w', name: 'Bút màu trắng', sub: 'ô sáng', art: pen('#fdfbf4') }]);
    function dab(w) { const L = b.L(w), g = z.gaps.find(q => L.x >= q.x && L.x < q.x + CHK && L.y >= q.y && L.y < q.y + CHK); if (!g || g.v === tr.held) return; g.v = tr.held; tone(g.v === g.want ? 880 : 300, 0.07, 0.06, { type: 'triangle' }); if (g.v !== g.want) z.miss = (z.miss || 0) + 1; if (ok() === z.gaps.length) t.fin = 0.5; }
    return {
      z, hideCursor: () => !!tr.held, begin() { b.focusRect(b.inst.ox + 210, b.inst.oy + 176, 480, 210, { max: 2.2 }); b.hint('<b>Tô lại ô ca rô</b><br>Vài ô bị mòn mất màu. Nhìn các ô xung quanh rồi <b>chọn đúng bút</b> đậm hoặc trắng để tô. Tô nhầm thì tô đè lại.'); tr.render(); },
      down(w) { if (tr.need()) { t.on = true; dab(w); } }, move(w) { if (t.on && b.ptrDown && tr.held && !t.fin) dab(w); }, up() { t.on = false; }, update(dt) { if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; clink(); b.finishTask(100 - 5 * Math.min(8, z.miss || 0), 'Ô ca rô đều tăm tắp.'); } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Ô đúng màu', ok() / z.gaps.length, '#3a3a40'); tr.cursor(c); },
    };
  };

  // ---- lights in the sole: watch, remember, repeat
  const LED = [['#ff5a5a', 64], ['#ffd24a', 67], ['#5fe08a', 71], ['#5ab8ff', 76]], ledAt = i => ({ x: 112 + i * 84, y: 398 });
  T.led = (b, z) => {
    const t = { mode: 'show', i: 0, wait: 0.9, got: 0 }, flash = i => { z.lit[i] = 1; G.crafts.pluck(LED[i][1], 0.1); };
    const again = w => { t.mode = 'show'; t.i = 0; t.wait = w; t.got = 0; }, say = () => b.hint(`<b>Nối đèn đế giày · lượt ${Math.min(3, z.round + 1)}/3</b><br>Nhìn đèn nháy <b>theo thứ tự nào</b> rồi bấm lại đúng như vậy.`);
    return {
      z, ready: () => t.mode === 'play', begin() { z.round = 0; b.focusRect(b.inst.ox + 60, b.inst.oy + 330, 360, 120, { max: 2.6 }); say(); b.toolbar('<div class="tgroup"><span class="tlabel" id="ledT">Xem đèn nháy...</span></div>'); },
      down(w) { if (t.mode !== 'play') return; const L = b.L(w), i = LED.findIndex((_, k) => Math.hypot(L.x - ledAt(k).x, L.y - ledAt(k).y) < 30); if (i < 0) return; flash(i); if (z.seq[t.got] !== i) { z.miss = (z.miss || 0) + 1; G.sfx.fail(); G.ui.toast('Sai thứ tự rồi, xem lại nhé.', 'warn'); again(1); return; } if (++t.got >= z.round + 2) { z.round++; if (z.round >= 3) { t.mode = 'end'; t.wait = 0.8; } else { say(); again(0.9); } } }, move() {}, up() {},
      update(dt) { t.wait -= dt; if (t.wait > 0) return; if (t.mode === 'show') { if (t.i < z.round + 2) { flash(z.seq[t.i++]); t.wait = 0.55; } else t.mode = 'play'; } else if (t.mode === 'end') { t.mode = ''; b.finishTask(100 - 9 * Math.min(6, z.miss || 0), 'Bước một bước là đèn nháy một cái.'); } const e = document.getElementById('ledT'), s = t.mode === 'play' ? 'Tới lượt bạn: bấm đúng thứ tự' : 'Xem đèn nháy...'; if (e && e.textContent !== s) e.textContent = s; },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Mạch đèn', z.round / 3, '#5ab8ff'); }, abort() { z.round = 0; },
    };
  };

  V.paths = { sleeve, body, HIGH, SLIP };

  // ---------- what the unfinished and finished jobs look like ----------
  const cv = new WeakMap(); // pictures that only change while somebody works on them
  function cached(z, sig, paint) { let e = cv.get(z); if (!e) { e = { cv: A.makeCanvas(1520, 1040) }; cv.set(z, e); } if (e.sig !== sig && !(e.t && G.time > e.t && G.time - e.t < 0.07)) { e.sig = sig; e.t = G.time; const x = e.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1520, 1040); x.setTransform(2, 0, 0, 2, 0, 0); paint(x); } return e.cv; }
  const O = {
    fleece(c, z) { const s = left(z); if (s < 0.01) return; c.drawImage(cached(z, s, x => { x.save(); x.clip(TRIM); A.softCells(x, z.cells, 9, q => q.k > 0.02 ? [139, 112, 72, Math.min(0.72, q.k * 0.7)] : null); x.lineCap = 'round'; z.cells.forEach((q, i) => { if (i % 2 || q.k < 0.15) return; x.strokeStyle = `rgba(84,60,30,${q.k * 0.5})`; x.lineWidth = 2.4; x.beginPath(); x.moveTo(q.x, q.y); x.quadraticCurveTo(q.x + 6, q.y + 3, q.x + 3 + (i % 5), q.y + 11); x.stroke(); }); x.restore(); }), 0, 0, 760, 520); },
    fur(c, z) { const s = left(z); if (s < 0.01) return; c.drawImage(cached(z, s, x => { x.lineCap = 'round'; z.cells.forEach((q, i) => { if (q.k < 0.06) return; x.strokeStyle = `rgba(50,30,15,${q.k * 0.4})`; x.lineWidth = 2.2; x.beginPath(); x.arc(q.x + 6, q.y + 6, 3.4 + (i % 4), i, i + 4.4); x.stroke(); x.strokeStyle = `rgba(255,255,255,${q.k * 0.22})`; x.lineWidth = 1.2; x.beginPath(); x.arc(q.x + 5, q.y + 5, 3.4 + (i % 4), i, i + 3); x.stroke(); }); }), 0, 0, 760, 520); },
    pill(c, z) { const s = left(z); if (s < 0.004) return; c.drawImage(cached(z, s, x => z.cells.forEach(q => { if (q.k <= 0.05) return; const r = q.r * (0.5 + 0.5 * q.k); x.fillStyle = 'rgba(0,0,0,.25)'; A.circle(x, q.x + 1.2, q.y + 1.8, r); x.fill(); x.fillStyle = z.hex; A.circle(x, q.x, q.y, r); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 0.9; x.beginPath(); x.arc(q.x, q.y, r * 0.6, q.x, q.x + 3.4); x.stroke(); })), 0, 0, 760, 520); },
    proof(c, z) { const s = left(z); if (s > 0.01) { c.save(); c.beginPath(); sleeve(c, false); sleeve(c, true); body(c); c.clip(); A.softCells(c, z.cells, 16, q => q.k > 0.02 ? [128, 108, 66, q.k * 0.42] : null); c.restore(); } if (z.done) for (let i = 0; i < 26; i++) { const p = (G.time * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1, x = 246 + (i * 67) % 270, y = 150 + p * 320; c.fillStyle = `rgba(214,240,255,${0.85 * Math.sin(p * Math.PI)})`; c.beginPath(); c.ellipse(x, y, 3.2, 4.6, 0, 0, 7); c.fill(); c.fillStyle = `rgba(255,255,255,${0.9 * Math.sin(p * Math.PI)})`; A.circle(c, x - 1, y - 1.6, 1.2); c.fill(); } },
    fluff(c, z) { z.pods.forEach((p, i) => { if (p.f > 0.02) { c.save(); c.translate(p.x, p.y); c.rotate(p.a || 0); c.fillStyle = `rgba(10,8,14,${0.34 * p.f})`; c.beginPath(); c.ellipse(0, 0, p.rx, p.ry, 0, 0, 7); c.fill(); c.lineCap = 'round'; for (let k = -1; k <= 1; k++) { c.strokeStyle = `rgba(0,0,0,${0.42 * p.f})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-p.rx * 0.6, p.ry * k * 0.42); c.quadraticCurveTo((i % 3 - 1) * 14, p.ry * (k * 0.42 + 0.3), p.rx * 0.6, p.ry * (k * 0.42 - 0.12)); c.stroke(); c.strokeStyle = `rgba(255,255,255,${0.16 * p.f})`; c.lineWidth = 1.4; c.translate(0, 2.6); c.stroke(); c.translate(0, -2.6); } c.restore(); } if (p.p > 0) { const k = 1 + Math.sin(p.p * Math.PI) * 0.12; c.save(); c.translate(p.x, p.y); c.rotate(p.a || 0); c.scale(k, k); c.fillStyle = `rgba(255,255,255,${p.p * 0.3})`; c.beginPath(); c.ellipse(0, -p.ry * 0.2, p.rx * 0.8, p.ry * 0.55, 0, 0, 7); c.fill(); c.restore(); } }); },
    zip(c, z) {
      const dx = z.x1 - z.x0, dy = z.y1 - z.y0, L = Math.hypot(dx, dy), n = Math.round(L / 8.5), s = z.done ? 1 : z.s; c.save(); c.translate(z.x0, z.y0); c.rotate(Math.atan2(dy, dx)); const gap = u => (u <= s ? 0 : Math.min(1, (u - s) * 5) * 9);
      c.lineJoin = 'round'; for (const d of [-1, 1]) { c.strokeStyle = z.tape || '#26262b'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(L * i / 30, d * (6 + gap(i / 30))); c.stroke(); }
      for (let i = 1; i < n; i++) { const u = i / n, bad = z.teeth.find(q => Math.abs(q.u - u) < 0.5 / n), d = i % 2 ? 1 : -1; c.save(); c.translate(u * L, d * (1.6 + gap(u))); if (bad) { c.rotate(bad.a); c.fillStyle = Math.abs(bad.a) > 0.15 ? '#ff9a4a' : '#e8edf0'; A.rr(c, -3.6, -9, 7.2, 18, 2); } else { c.fillStyle = '#d5dade'; A.rr(c, -2.6, -4.6, 5.2, 9.2, 1.4); } c.fill(); c.restore(); }
      c.translate(s * L, 0); c.fillStyle = 'rgba(0,0,0,.35)'; A.rr(c, -13, -9, 28, 22, 5); c.fill(); c.fillStyle = '#eef1f4'; A.rr(c, -14, -11, 28, 22, 5); c.fill(); c.fillStyle = '#8d949b'; A.rr(c, -5, -4, 10, 8, 2); c.fill(); c.rotate(-Math.atan2(dy, dx)); c.fillStyle = '#c9ced4'; A.rr(c, -5, 4, 10, 28, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); c.restore();
    },
    patch(c, z) {
      if (!z.emb) { c.save(); c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,248,230,.75)'; c.lineWidth = 2; A.circle(c, z.x, z.y, z.r); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.1)'; A.circle(c, z.x, z.y, z.r - 2); c.fill(); c.strokeStyle = 'rgba(255,248,230,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(z.x + z.r * 0.7, z.y + z.r * 0.7); c.quadraticCurveTo(z.x + z.r, z.y + z.r + 6, z.x + z.r * 0.8, z.y + z.r + 16); c.stroke(); c.restore(); return; }
      emblem(c, z.emb, z.x, z.y, z.r); c.lineCap = 'round'; for (let i = 0; i < NST; i++) { const p = stAt(z, i); if (!z.st[i]) { c.fillStyle = 'rgba(255,240,200,.75)'; A.circle(c, p.x, p.y, 1.6); c.fill(); continue; } const nx = Math.cos(p.a), ny = Math.sin(p.a); c.strokeStyle = '#fff3cf'; c.lineWidth = 2.4; A.line(c, p.x - nx * 4, p.y - ny * 4, p.x + nx * 3, p.y + ny * 3); }
    },
    knit(c, z) {
      const N = z.pts.length, X = z.cx, y0 = z.pts[0].y + 6, y1 = z.pts[N - 1].y - 6, yk = z.n >= N ? y1 : z.pts[z.n].y + 5; c.lineCap = 'round';
      if (z.n < N) { c.fillStyle = '#1c120e'; c.beginPath(); c.moveTo(X - 7, y1 - 4); c.quadraticCurveTo(X - 26, (y1 + yk) / 2, X - 12, yk); c.lineTo(X + 12, yk); c.quadraticCurveTo(X + 26, (y1 + yk) / 2, X + 7, y1 - 4); c.closePath(); c.fill(); c.strokeStyle = z.hex; c.lineWidth = 2.6; for (let i = z.n; i < N; i++) { const y = z.pts[i].y; c.beginPath(); c.moveTo(X - 20, y); c.quadraticCurveTo(X, y + 6, X + 20, y); c.stroke(); } }
      for (let i = 0; i < z.n; i++) { const y = z.pts[i].y; for (const [h, w, o] of [[G.shade(z.hex, -0.28), 8, 1.5], [G.shade(z.hex, 0.14), 5, 0]]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(X - 9, y - 5 + o); c.lineTo(X, y + 5 + o); c.lineTo(X + 9, y - 5 + o); c.stroke(); } }
    },
    weave(c, z) {
      const R = z.rows; if (!z.done) { c.fillStyle = '#4a3018'; A.rr(c, z.bbox.x, z.bbox.y, z.bbox.w, z.bbox.h, 10); c.fill(); }
      const post = j => z.px0 + j * z.gap, post2 = (j, a, b2) => { const g = c.createLinearGradient(post(j) - 7, 0, post(j) + 7, 0); g.addColorStop(0, G.shade(z.hex, -0.25)); g.addColorStop(0.5, G.shade(z.hex, 0.1)); g.addColorStop(1, G.shade(z.hex, -0.3)); c.fillStyle = g; c.fillRect(post(j) - 6, a, 12, b2 - a); };
      for (let j = 0; j < z.cols; j++) post2(j, z.bbox.y, z.bbox.y + z.bbox.h);
      for (let r = 0; r < R; r++) { const k = G.clamp(z.n - r * z.cols, 0, z.cols), y = z.y0 + r * z.dy; if (!k) continue; const pts = z.pts.slice(r * z.cols, r * z.cols + k), e = pts[0].x < z.px0 + 60 ? -1 : 1, all = [[pts[0].x + e * 22, y], ...pts.map(p => [p.x, y + (p.y - y) * 0.35])]; if (k === z.cols) all.push([pts[k - 1].x - e * 22, y]); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [h, w] of [[G.shade(z.hex, -0.35), 21], ['#ecd09a', 16]]) { poly(c, all); c.strokeStyle = h; c.lineWidth = w; c.stroke(); } pts.forEach(p => { if (p.y > y) { const j = Math.round((p.x - z.px0) / z.gap); post2(j, y - 11, y + 11); } }); }
    },
    checker(c, z) {
      c.drawImage(cached(z, z.gaps.map(g => g.v || '-').join(''), x => { x.save(); SLIP(x); x.clip(); z.all.forEach(([px, py, k]) => { if (k === 'b') { x.fillStyle = '#26221f'; x.fillRect(px, py, CHK, CHK); } }); z.gaps.forEach(g => { x.fillStyle = g.v === 'b' ? '#26221f' : g.v === 'w' ? '#fdfbf4' : '#b3a489'; x.fillRect(g.x, g.y, CHK, CHK); if (!g.v) { x.strokeStyle = 'rgba(80,60,40,.5)'; x.lineWidth = 1.2; for (let i = 5; i < CHK; i += 6) A.line(x, g.x + i, g.y + 3, g.x + i - 4, g.y + CHK - 3); } }); const g = x.createLinearGradient(0, 180, 0, 390); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(206, 170, 520, 220); x.restore(); }), 0, 0, 760, 520);
    },
    led(c, z) { LED.forEach(([h], i) => { const p = ledAt(i), on = z.done ? (Math.floor(G.time * 4) % 4 === i ? 1 : 0.25) : z.lit[i]; if (z.lit[i] > 0) z.lit[i] = Math.max(0, z.lit[i] - 0.045); if (on > 0) { const g = c.createRadialGradient(p.x, p.y, 2, p.x, p.y, 40); g.addColorStop(0, G.rgba(h, on * 0.85)); g.addColorStop(1, G.rgba(h, 0)); c.fillStyle = g; A.circle(c, p.x, p.y, 40); c.fill(); } c.fillStyle = '#5a5550'; A.circle(c, p.x, p.y, 14); c.fill(); c.fillStyle = on > 0.05 ? G.mixHex('#8a8580', h, 0.35 + on * 0.65) : G.mixHex('#6a6560', h, 0.3); A.circle(c, p.x, p.y, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; A.circle(c, p.x - 4, p.y - 4, 3); c.fill(); }); },
  };
  // a zip that needs no repair is simply closed
  const shut = (x0, y0, x1, y1, tape) => ({ x0, y0, x1, y1, tape, done: true, teeth: [], s: 1 }), STILL = { biker: shut(338, 430, 436, 214, '#1c1b1f'), puffer: shut(380, 470, 380, 84, '#16161a'), backpack: shut(216, 221, 546, 221, '#1c1b1f') };
  const dz = G.drawZones;
  G.drawZones = (c, it) => {
    // these lie under stains, tears and buttons
    for (const z of it.zones) if (['fluff', 'checker', 'pill', 'fleece', 'fur'].includes(z.type)) O[z.type](c, z);
    dz(c, it);
    const S = STILL[it.kind]; if (S && !it.zones.some(z => z.type === 'zip')) O.zip(c, S);
    if (it.kind === 'hightop') { const l = it.zones.find(z => z.type === 'laces'); lace(c, XEYES, l ? G.mixHex('#f6f3ec', '#a89c88', Math.min(1, l.dirt)) : '#f6f3ec'); }
    for (const z of it.zones) if (['zip', 'patch', 'knit', 'weave', 'led', 'proof'].includes(z.type)) O[z.type](c, z);
  };

  // ---------- zones ----------
  const Z = {
    fleece: (r, s) => base('fleece', s, 'Lông cừu bết lại', { cells: gridIn(TRIM, [48, 36, 716, 508], 9, r).map(q => ({ ...q, c: 4.5 })), focus: [40, 30, 680, 480], bbox: { x: 270, y: 44, w: 220, h: 130 }, pin: { x: 300, y: 92 } }),
    pill: (r, s, hex, box = [232, 170, 528, 440]) => base('pill', s, 'Vải nổi cục xù', { hex: G.shade(hex, 0.22), cells: Array.from({ length: 95 }, () => ({ x: box[0] + r() * (box[2] - box[0]), y: box[1] + r() * (box[3] - box[1]), r: 2.4 + r() * 3, k: 1, k0: 1 })), focus: [200, 150, 360, 320], bbox: { x: 232, y: 170, w: 296, h: 270 }, pin: { x: 290, y: 236 } }),
    proof: (r, s) => { const p = new Path2D(); sleeve(p, false); sleeve(p, true); body(p); return base('proof', s, 'Áo thấm nước', { cells: gridIn(p, [50, 60, 720, 500], 16, r).map(q => ({ ...q, c: 8 })), focus: [40, 40, 680, 470], bbox: { x: 60, y: 60, w: 640, h: 430 }, pin: { x: 290, y: 230 } }); },
    fur: (r, s) => { const p = new Path2D(); p.ellipse(380, 170, 98, 92, 0, 0, 7); p.ellipse(380, 350, 122, 116, 0, 0, 7); return base('fur', s, 'Lông rối bù', { cells: gridIn(p, [250, 70, 520, 480], 13, r).filter(() => r() < 0.8).map(q => ({ ...q, c: 6 })), focus: [220, 60, 320, 430], bbox: { x: 260, y: 80, w: 240, h: 380 }, pin: { x: 330, y: 108 } }); },
    fluffCoat: (r, s) => { const pods = []; for (let i = 0; i < 6; i++) for (const x of [300, 460]) pods.push({ x, y: 106 + i * 60, rx: 64, ry: 25 }); for (const sgn of [0, 1]) [[176, 170], [150, 236], [124, 302], [106, 368]].forEach(([x, y]) => pods.push({ x: sgn ? 760 - x : x, y, rx: 42, ry: 23, a: sgn ? -0.14 : 0.14 })); G.shuffle(pods, r).forEach((p, i) => { p.f = p.f0 = i < 12 ? 0.8 : 0; p.p = 0; }); return base('fluff', s, 'Áo xẹp lép', { pods, bbox: { x: 230, y: 90, w: 300, h: 340 }, pin: { x: 300, y: 150 } }); },
    fluffToy: (r, s) => base('fluff', s, 'Gòn bị xẹp', { toy: 1, pods: [[380, 120, 74, 40], [298, 440, 50, 38], [462, 440, 50, 38], [230, 318, 38, 56, 0.7], [530, 318, 38, 56, -0.7], [380, 410, 62, 38]].map(([x, y, rx, ry, a]) => ({ x, y, rx, ry, a: a || 0, f: 0.8, f0: 0.8, p: 0 })), bbox: { x: 240, y: 80, w: 280, h: 400 }, pin: { x: 380, y: 112 } }),
    zip: (r, s, x0, y0, x1, y1, tape) => { const u = G.shuffle([0.24, 0.38, 0.52, 0.66, 0.8], r).slice(0, 3).sort(); return base('zip', s, 'Khóa kéo bị kẹt', { x0, y0, x1, y1, tape, s: 0.05, teeth: u.map(q => ({ u: q, a: 0, a0: 0 })).map(q => ({ ...q, a0: (r() < 0.5 ? -1 : 1) * (0.65 + r() * 0.35) })).map(q => ({ ...q, a: q.a0 })), bbox: { x: Math.min(x0, x1) - 20, y: Math.min(y0, y1) - 20, w: Math.abs(x1 - x0) + 40, h: Math.abs(y1 - y0) + 40 }, pin: { x: x0 + (x1 - x0) * 0.6, y: y0 + (y1 - y0) * 0.6 - 8 } }); },
    patch: (s, x, y, r) => base('patch', s, 'Rơi mất huy hiệu', { x, y, r, emb: null, st: Array(NST).fill(0), bbox: { x: x - r, y: y - r, w: 2 * r, h: 2 * r }, pin: { x, y: y - r * 0.4 } }),
    knit: (s, hex) => base('knit', s, 'Tuột sợi len', { hex, cx: 292, n: 0, pts: Array.from({ length: 10 }, (_, i) => ({ x: 292 + (i % 2 ? 13 : -13), y: 304 - i * 12.5 })), bbox: { x: 252, y: 182, w: 80, h: 132 }, pin: { x: 292, y: 240 } }),
    weave: (s, hex) => { const cols = 6, rows = 3, px0 = 236, gap = 30, y0 = 330, dy = 30, pts = []; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const j = r % 2 ? cols - 1 - i : i; pts.push({ x: px0 + j * gap, y: y0 + r * dy + ((j + r) % 2 ? 10 : -10) }); } return base('weave', s, 'Đứt sợi cói', { hex, cols, rows, px0, gap, y0, dy, n: 0, pts, bbox: { x: 214, y: 310, w: 194, h: 100 }, pin: { x: 310, y: 350 } }); },
    checker: (r, s) => { const p = new Path2D(); SLIP({ beginPath() {}, moveTo: (...a) => p.moveTo(...a), lineTo: (...a) => p.lineTo(...a), quadraticCurveTo: (...a) => p.quadraticCurveTo(...a), bezierCurveTo: (...a) => p.bezierCurveTo(...a), closePath: () => p.closePath() }); const all = [], full = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 21; i++) { const x = 216 + i * CHK, y = 172 + j * CHK, k = (i + j) % 2 ? 'w' : 'b', cs = [[0, 0], [CHK, 0], [0, CHK], [CHK, CHK]].filter(([a, b]) => probe.isPointInPath(p, x + a, y + b)).length; if (!cs || (x < 360 && y < 250)) continue; all.push([x, y, k]); if (cs === 4 && y + CHK < 364) full.push({ x, y, want: k, v: null }); } return base('checker', s, 'Ô ca rô bị mòn', { all, gaps: G.shuffle(full, r).slice(0, 12), bbox: { x: 360, y: 190, w: 320, h: 180 }, pin: { x: 520, y: 280 } }); },
    led: (r, s) => base('led', s, 'Đèn đế không sáng', { seq: Array.from({ length: 4 }, () => Math.floor(r() * 4)), lit: [0, 0, 0, 0], round: 0, bbox: { x: 90, y: 380, w: 290, h: 40 }, pin: { x: 238, y: 380 } }),
  };
  const by = (it, t) => it.zones.find(z => z.type === t), order = zs => zs.map((z, i) => ((z.step = i + 1), z));
  const pickC = (o, list) => G.pick(list, o.rng), paint = (it, col) => { it.color = col.hex; it.colorName = col.name; const t = by(it, 'tear'); if (t) t.fabricHex = col.hex; return it; };
  const C = (name, hex) => ({ name, hex });

  // ---------- the kinds. req: what the customer says about it ----------
  const JK = {
    denim: { name: 'Áo khoác denim' },
    shearling: { name: 'Áo khoác da cừu', mult: 1.35, draw: D.shearling, req: ['Áo da cừu này mặc ấm lắm, mà lông nó bết hết rồi. Tiệm cứu giúp mình.', 'Mình đi núi về, áo da cừu dính đủ thứ. Lông cổ áo hết xù luôn.', 'Áo da cừu cũ của bà mình. Mình muốn nó bông lên như trong ảnh.'], make(o, it) { paint(it, pickC(o, [C('da bò', '#a0653a'), C('nâu đậm', '#64422e'), C('hồng đất', '#c08a80')])); it.zones = order([by(it, 'stain'), by(it, 'tear'), by(it, 'button'), Z.fleece(o.rng)]); } },
    biker: { name: 'Áo da biker', mult: 1.4, draw: D.biker, req: ['Áo da này đi phượt với mình mười năm. Khóa kẹt cứng rồi tiệm ơi.', 'Mình té xe nhẹ thôi, mà cái áo da thì trầy hết cả.', 'Khóa áo kéo tới giữa chừng là đứng im. Giận nó ghê!'], make(o, it) { const c = pickC(o, [{ ...C('đen', '#2b2a2e'), rec: { black: 5, white: 1 } }, { ...C('nâu đậm', ''), rec: { red: 1, yellow: 1, black: 2 } }, { ...C('đỏ rượu', ''), rec: { red: 3, black: 1 } }]), hex = G.recipeHex(c.rec); paint(it, { name: c.name, hex }); it.zones = order([by(it, 'tear'), Object.assign(G.zFade('Vai áo trầy da', [[606, 236], [636, 232], [654, 282], [662, 326], [640, 336], [622, 296]], hex, c.rec, 'hide', Math.floor(o.rng() * 1e6)), {}), Z.zip(o.rng, 0, 338, 430, 436, 214, '#1c1b1f')]); } },
    puffer: { name: 'Áo phao', mult: 1.2, draw: D.puffer, req: ['Mình lỡ giặt máy cái áo phao, giờ nó xẹp như tờ giấy.', 'Áo phao mà mặc không thấy ấm nữa. Chắc lông bên trong vón cục hết.', 'Khóa thì kẹt, áo thì xẹp. Mùa lạnh tới nơi rồi tiệm ơi!'], make(o, it) { paint(it, pickC(o, [C('xanh đậm', '#2d4a7a'), C('đỏ rượu', '#8e2f32'), C('xanh rêu', '#76853a'), C('đen', '#2b2d34')])); it.zones = order([by(it, 'stain'), by(it, 'tear'), Z.zip(o.rng, 0, 380, 470, 380, 84, '#16161a'), Z.fluffCoat(o.rng)]); } },
    wool: { name: 'Áo khoác dạ', mult: 1.3, draw: D.wool, req: ['Áo dạ của mình nổi cục xù khắp người, nhìn như con cừu.', 'Áo này mình chỉ mặc dịp quan trọng. Mà nút rơi, vải xù, ngại quá.', 'Mẹ mình may áo dạ này từ hồi còn trẻ. Làm cho nó mịn lại nhé.'], make(o, it) { const c = pickC(o, [C('kem', '#cfb48c'), C('đen', '#33343c'), C('xanh đậm', '#2f456f')]); paint(it, c); it.zones = order([by(it, 'stain'), by(it, 'tear'), Z.pill(o.rng, 0, c.hex), by(it, 'button')]); } },
    rain: { name: 'Áo mưa vải', mult: 1, draw: D.rain, req: ['Áo mưa mà mặc vô ướt nhiều hơn không mặc. Tiệm xem sao nhé.', 'Cái áo mưa vàng này ai cũng nhận ra mình từ xa. Mình không muốn đổi.', 'Mưa hoài, mà áo mưa thấm nước hết trơn. Giúp mình gấp!'], make(o, it) { paint(it, pickC(o, [C('vàng nắng', '#e6b53a'), C('đỏ cam', '#cf5a3c'), C('xanh bạc hà', '#7fb8a6')])); it.zones = order([by(it, 'stain'), by(it, 'button'), Z.proof(o.rng)]); } },
    varsity: { name: 'Áo bóng chày', mult: 1.1, draw: D.varsity, req: ['Áo đội bóng hồi đại học đó. Huy hiệu rơi đâu mất tiêu rồi.', 'Mình tìm lại được áo của đội cũ. May giúp mình cái huy hiệu mới nhé.', 'Cuối tuần đội cũ họp mặt, mình phải mặc cái áo này!'], make(o, it) { paint(it, pickC(o, [C('xanh đậm', '#2d4a7a'), C('đỏ rượu', '#8e2f32'), C('xanh rêu', '#5f7340')])); it.zones = order([by(it, 'stain'), by(it, 'button'), Z.patch(0, 306, 226, 40), by(it, 'iron')]); } },
    cardigan: { name: 'Áo len cài nút', mult: 1.05, draw: D.cardigan, req: ['Áo len bà mình đan. Mình vướng vào cửa, nó tuột một hàng dài.', 'Con mèo cào cái áo len của mình ra nông nỗi này đây.', 'Áo len mặc hoài nên xù hết, còn tuột chỉ nữa. Cứu nó với!'], make(o, it) { const c = pickC(o, [C('kem', '#d8c19c'), C('hồng phấn', '#cf9492'), C('xanh rêu', '#7a8a3a'), C('đỏ rượu', '#8e2f32')]); paint(it, c); it.zones = order([Z.knit(0, c.hex), Z.pill(o.rng, 0, c.hex, [402, 190, 528, 440]), by(it, 'button')]); it.zones[1].pin = { x: 470, y: 270 }; } },
  };
  const SK = {
    runner: { name: 'Giày sneaker' },
    hightop: { name: 'Giày vải cổ cao', mult: 1.05, draw: D.hightop, req: ['Đôi cổ cao này mình mang từ năm nhất tới giờ. Huy hiệu bên hông rơi mất rồi.', 'Giày vải cổ cao, càng cũ mình càng thích. Nhưng cũ cỡ này thì hơi quá.', 'Ban nhạc của mình ai cũng mang đôi này. Của mình là te tua nhất.'], make(o, it) { it.color = pickC(o, [{ hex: '#2b2d34', n: 'đen' }, { hex: '#a8322e', n: 'đỏ' }, { hex: '#2d4a7a', n: 'xanh đậm' }, { hex: '#d6a83a', n: 'vàng' }]).hex; it.colorName = { '#2b2d34': 'đen', '#a8322e': 'đỏ', '#2d4a7a': 'xanh đậm', '#d6a83a': 'vàng' }[it.color]; it.zones = order([by(it, 'laces'), by(it, 'scrub'), by(it, 'sole'), Z.patch(0, 146, 128, 38)]); } },
    slipon: { name: 'Giày lười ca rô', mult: 1, draw: D.slipon, req: ['Đôi giày lười này mang tiện quá nên mòn mất cả ô ca rô.', 'Mình đi trượt ván bằng đôi này. Ô ca rô bay màu lỗ chỗ rồi.', 'Đi biển về là đôi giày ca rô thành giày... chấm bi.'], make(o, it) { const c = pickC(o, [C('đen', '#26221f'), C('đỏ', '#b0392f'), C('xanh đậm', '#2d4a7a')]); it.color = c.hex; it.colorName = c.name; it.zones = order([by(it, 'scrub'), by(it, 'sole'), Z.checker(o.rng)]); } },
    lightup: { name: 'Giày phát sáng trẻ em', mult: 1.05, draw: D.lightup, req: ['Giày của bé nhà mình hết nháy đèn, bé không chịu đi học luôn.', 'Cháu mình bảo giày hết pin siêu nhân. Tiệm sạc lại giúp nhé!', 'Bé nhảy vũng nước xong là đèn tắt ngúm. Còn sửa được không?'], make(o, it) { const c = pickC(o, [C('xanh dương', '#3f7fc4'), C('hồng', '#d9688a'), C('tím', '#7a5ab0')]); it.color = c.hex; it.colorName = c.name; it.zones = order([by(it, 'scrub'), by(it, 'sole'), Z.led(o.rng)]); by(it, 'scrub').pin = { x: 560, y: 384 }; } },
  };
  const BK = {
    handbag: { name: 'Túi da' },
    backpack: { name: 'Ba lô vải', mult: 1.05, draw: D.backpack, req: ['Ba lô này đi học, đi làm, đi chơi đều có mặt. Giờ khóa kẹt cứng.', 'Mình nhét nhiều sách quá, ba lô bung hết cả. Tiệm cứu với!', 'Ba lô của em mình, nó muốn có huy hiệu mới cho oách.'], make(o, it) { const c = pickC(o, [C('xanh đậm', '#2d4a7a'), C('xanh rêu', '#76853a'), C('đỏ rượu', '#8e2f32')]), t = by(it, 'tear'); it.color = c.hex; it.colorName = c.name; t.fabricHex = c.hex; t.label = 'Rách hông ba lô'; t.pts = t.pts.map(([x, y]) => [x + 58, y - 6]); t.bbox = { ...t.bbox, x: t.bbox.x + 58 }; const s = G.zStain(476, 420, 34, G.pick(['ink', 'coffee', 'mud'], o.rng), Math.floor(o.rng() * 1e6)); it.zones = order([s, t, Z.zip(o.rng, 0, 216, 221, 546, 221, '#1c1b1f'), Z.patch(0, 356, 390, 40)]); } },
    straw: { name: 'Túi cói', mult: 0.95, draw: D.straw, req: ['Túi cói đi biển của mình bị đứt mấy sợi. Đan lại được không tiệm?', 'Bà mình đan cái túi cói này. Mình không biết đan, đành nhờ tiệm.', 'Đi chợ xách nặng quá, túi cói thủng một lỗ rồi.'], make(o, it) { it.color = '#d9b57c'; it.colorName = 'vàng rơm'; it.zones = order([Z.weave(0, '#d9b57c'), G.zStain(492, 288, 36, G.pick(['coffee', 'mud'], o.rng), Math.floor(o.rng() * 1e6)), Z.patch(0, 500, 400, 40)]); } },
  };
  const TK = {
    bear: { name: 'Gấu bông' },
    rabbit: { name: 'Thỏ bông', mult: 1.1, draw: D.rabbit, req: ['Thỏ bông của con mình xẹp lép, tai cũng rũ xuống. Tiệm khám giúp nhé.', 'Bạn thỏ này bị giặt máy ba lần rồi. Tội nó lắm.', 'Mỗi tối phải có thỏ thì em mình mới chịu ngủ.'], make(o, it) { paint(it, pickC(o, [C('trắng kem', '#e6dccb'), C('hồng phấn', '#d39a98'), C('nâu', '#a8744a')])); it.zones = order([...it.zones, Z.fluffToy(o.rng)]); } },
    cat: { name: 'Mèo bông', mult: 1.1, draw: D.cat, req: ['Mèo bông này rối lông y như mèo thật nhà mình.', 'Mèo thật ghen với mèo bông, cào cho một trận. Tiệm xử giúp!', 'Bạn mèo mất một mắt mà vẫn cười. Mình thương nó ghê.'], make(o, it) { paint(it, pickC(o, [C('nâu', '#a8744a'), C('kem', '#d8c19c'), C('đen', '#3a3a42')])); it.zones = order([...it.zones, Z.fur(o.rng)]); } },
    dino: { name: 'Khủng long bông', mult: 1.1, draw: D.dino, req: ['Khủng long này sáu mươi triệu tuổi rồi, xẹp chút cũng phải.', 'Con mình đánh trận với khủng long, khủng long thua. Cứu nó giúp!', 'Bạn khủng long bị rách bụng mà vẫn đòi đi mẫu giáo.'], make(o, it) { paint(it, pickC(o, [C('xanh rêu', '#7f8f45'), C('xanh dương', '#6a8cc0'), C('hồng', '#cf9492')])); it.zones = order([...it.zones, Z.fluffToy(o.rng)]); } },
  };
  V.base = {}; V.KINDS = { jacket: JK, sneaker: SK, bag: BK, teddy: TK };
  for (const [type, kinds] of Object.entries(V.KINDS)) {
    const def = G.ITEMS[type], make = def.make, draw = (V.base[type] = def.draw), first = Object.keys(kinds)[0]; def.kinds = kinds;
    def.make = o => {
      const k = o.kind || (o.easy ? first : G.pick(Object.keys(kinds), o.rng)), K = kinds[k], it = make(o); if (K.make) K.make(o, it);
      if (type === 'teddy') for (const z of it.zones) z.label = z.label.replace(' gấu', '');
      it.kind = k; it.kindName = K.name; it.mult = K.mult || 1; return it;
    };
    def.draw = (c, it) => (it.kind && kinds[it.kind] && kinds[it.kind].draw || draw)(c, it);
  }
  // every kind gets its turn before one comes back
  V.next = (type, day, i = 0) => { const K = V.KINDS[type]; if (!K) return undefined; const l = Object.keys(K), salt = { jacket: 0, sneaker: 1, bag: 2, teddy: 0 }[type]; return l[(day - 1 + salt + i * Math.ceil(l.length / 2)) % l.length]; };
  V.lines = o => { const K = V.KINDS[o.type]; return K && K[o.inst.kind] && K[o.inst.kind].req; };

  // ---------- registry ----------
  const rz = G.resetZone;
  G.resetZone = z => { rz(z); if (['fleece', 'fur', 'pill', 'proof'].includes(z.type)) z.cells.forEach(q => (q.k = q.k0 * 0.7)); else if (z.type === 'fluff') z.pods.forEach(p => (p.f = p.f0)); else if (z.type === 'zip') { z.s = 0.05; z.jam = 0; z.teeth.forEach(q => (q.a = q.a0)); } else if (z.type === 'patch') { z.emb = null; z.st = Array(NST).fill(0); } else if (z.type === 'knit' || z.type === 'weave') { z.n = 0; z.miss = 0; } else if (z.type === 'checker') { z.miss = 0; z.gaps.forEach(g => (g.v = null)); } else if (z.type === 'led') { z.round = 0; z.miss = 0; } };
  const TX = { fleece: ['Chải lông cừu', 'Vò lại để chải cho tơi', '#c08a4a'], fur: ['Chải lông rối', 'Chải lại từ đầu', '#a8744a'], pill: ['Cắt lông xù', 'Lướt máy thêm lần nữa', '#6a8a9a'], proof: ['Xịt chống nước', 'Xịt lại lớp mới', '#3f8fb8'], fluff: ['Vỗ cho phồng', 'Vỗ lại cho đều', '#6a8cc0'], zip: ['Sửa khóa kéo', 'Đã tháo khóa kéo', '#7a848c'], patch: ['May huy hiệu', 'Đã gỡ huy hiệu', '#c9673a'], knit: ['Móc sợi len', 'Đã tháo hàng len', '#c0607a'], weave: ['Đan sợi cói', 'Đã rút sợi cói', '#b08a3a'], checker: ['Tô ô ca rô', 'Đã xóa màu vừa tô', '#3a3a40'], led: ['Nối đèn đế giày', 'Đã tháo mạch đèn', '#3f7fc4'] };
  const ICON = {
    fleece(c) { for (const [x, y] of [[-6, 2], [0, -4], [6, 2], [0, 5]]) { A.circle(c, x, y, 4.4); c.stroke(); } }, fur(c) { for (const x of [-7, -2, 3, 8]) { c.beginPath(); c.moveTo(x, -8); c.quadraticCurveTo(x - 4, 0, x, 8); c.stroke(); } },
    pill(c) { A.circle(c, 0, 0, 8.5); c.stroke(); for (const [x, y] of [[-3, -2], [3, -2], [0, 3]]) { A.circle(c, x, y, 1.8); c.fill(); } }, proof(c) { c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(10, 2, 7, 9, 0, 9); c.bezierCurveTo(-7, 9, -10, 2, 0, -10); c.fill(); },
    fluff(c) { A.rr(c, -9, -6, 18, 13, 6); c.stroke(); A.line(c, -4, -10, -4, -9); A.line(c, 4, -10, 4, -9); }, zip(c) { for (let i = -8; i <= 8; i += 4) A.line(c, i % 8 ? -5 : 0, i, i % 8 ? 0 : 5, i); }, patch(c) { shape(c, 5, 10, 0.45); },
    knit(c) { for (const y of [-7, -1, 5]) { c.beginPath(); c.moveTo(-7, y); c.lineTo(0, y + 5); c.lineTo(7, y); c.stroke(); } }, weave(c) { for (const k of [-5, 0, 5]) { A.line(c, -9, k, 9, k); A.line(c, k, -9, k, 9); } }, checker(c) { c.fillRect(-9, -9, 9, 9); c.fillRect(0, 0, 9, 9); c.strokeRect(-9, -9, 18, 18); },
    led(c) { A.circle(c, 0, 0, 5); c.fill(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; A.line(c, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 11, Math.sin(a) * 11); } },
  };
  const icon0 = A.icon; A.icon = (ctx, k, x, y, s = 1, col = '#3b2a1e') => { if (!ICON[k]) return icon0(ctx, k, x, y, s, col); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = ctx.lineJoin = 'round'; ICON[k](ctx); ctx.restore(); };
  for (const [k, [n, redo, col]] of Object.entries(TX)) { G.TASK_NAME[k] = n; G.REDO_TEXT[k] = redo; G.TASK_COLOR[k] = col; G.TASK_SVG[k] = '<svg viewBox="-12 -12 24 24"><circle r="8" fill="none" stroke-width="2.4"/><circle r="3"/></svg>'; }
  const wish = (id, text, clarify, fail) => G.addWish('patch', { id: 'em_' + id, text, clarify, fail, check: z => z.emb === id });
  wish('sao', 'Huy hiệu mới thì cho mình thứ chỉ thấy lúc trời tối nhé.', 'Ngôi sao đó!', 'Ủa, đâu phải ngôi sao...');
  wish('meo', 'Huy hiệu thì cho mình con vật hay ngủ trên bàn phím ấy.', 'Mặt mèo đó, mình mê mèo lắm!', 'Mèo của mình đâu rồi?');
  wish('set', 'Mình muốn huy hiệu nào nhìn là thấy nhanh như chớp!', 'Tia sét ấy.', 'Cái này nhìn đâu có nhanh...');
  wish('tim', 'Huy hiệu chọn hình nào nhìn vô là thấy thương nha.', 'Trái tim đó mà.', 'Mình tưởng sẽ là trái tim...');
  if (G.search && G.search.add) {
    G.search.add({ id: 'shearling', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Áo da cừu bị bết lông phải làm sao?', keys: ['da cuu', 'long cuu', 'ao long', 'chai long', 'bet long'], snippet: 'Không là, không vò. Chỉ cần lược thưa và chải đúng chiều...', body: ['Lông cừu bết thì dùng <b>lược thưa</b>, chải <b>xuôi từ trên xuống</b>. Chải ngược lông không bung.', 'Tẩy vết bẩn và vá xong rồi hãy chải lông, vì chải là bước cuối.'], learn: {} });
    G.search.add({ id: 'puffer', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Áo phao xẹp sau khi giặt: vỗ là phồng', keys: ['ao phao', 'long vu', 'xep', 'von cuc', 'khoa keo'], snippet: 'Lông vũ vón cục khi ướt. Vỗ đều tay từng ô...', body: ['Vỗ từng ô cho lông vũ tơi ra, ô nào phồng thì chuyển sang ô khác.', 'Khóa kéo kẹt thường vì <b>răng khóa cong</b>. Uốn thẳng trước rồi mới kéo.'], learn: {} });
    G.search.add({ id: 'wool', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Áo dạ, áo len xù lông: đừng dùng tay bứt', keys: ['ao da', 'ao len', 'xu long', 'cat long', 'tuot chi'], snippet: 'Bứt tay sẽ kéo tuột sợi. Dùng máy cắt lông xù lướt nhẹ...', body: ['Máy cắt lông xù lướt trên mặt vải là cục xù bay hết.', 'Len tuột thì <b>móc từng vòng từ dưới lên</b>, đừng bỏ sót vòng nào.'], learn: {} });
  }
})();
