// Xưởng Nhỏ — tool tray: real tools you pick up instead of buttons
(() => {
  const A = G.art;
  const R = (c, x, y, w, h, r) => A.rr(c, x, y, w, h, r);
  const F = s => `800 ${s}px ${G.FONT}`;

  // Every tool is drawn with its working tip at (0,0) and its body going up.
  const ART = (G.TOOLART = {
    horse(c) {
      c.rotate(-0.18);
      c.fillStyle = '#e6d6b4'; c.fillRect(-27, -15, 54, 15);
      c.strokeStyle = 'rgba(120,95,60,.55)'; c.lineWidth = 1; for (let x = -26; x <= 26; x += 3) A.line(c, x, -15, x + 0.6, 0);
      const g = c.createLinearGradient(0, -42, 0, -14); g.addColorStop(0, '#b0743f'); g.addColorStop(1, '#6e4226');
      c.fillStyle = g; R(c, -32, -42, 64, 28, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; R(c, -26, -39, 40, 5, 3); c.fill();
      c.fillStyle = '#e9c98f'; c.font = F(7); c.textAlign = 'center'; c.fillText('XƯỞNG NHỎ', 0, -24, 30);
    },
    welt(c) {
      c.rotate(0.55);
      c.fillStyle = '#3a2c22'; c.fillRect(-7, -12, 14, 12);
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let x = -6; x <= 6; x += 2.5) A.line(c, x, -12, x, 0);
      c.fillStyle = '#b9bec4'; R(c, -6, -19, 12, 8, 2); c.fill();
      const g = c.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#b07a46'); g.addColorStop(1, '#7a4a28');
      c.fillStyle = g; R(c, -4.5, -76, 9, 58, 4.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-2.5, -72, 2, 50);
    },
    powder(c) {
      c.rotate(0.6);
      const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#d9ceb6'); g.addColorStop(0.4, '#f8f2e4'); g.addColorStop(1, '#c6b99c');
      c.fillStyle = g; R(c, -15, -68, 30, 56, 9); c.fill();
      c.fillStyle = '#5a7a9a'; c.fillRect(-15, -52, 30, 18);
      c.fillStyle = '#fff'; c.font = F(6.5); c.textAlign = 'center'; c.fillText('KHỬ MÙI', 0, -40);
      c.fillStyle = '#fbfaf6'; R(c, -10, -15, 20, 14, 4); c.fill();
      c.fillStyle = '#8d969d'; [[-4, -4], [0, -5], [4, -4], [-2, -9], [2, -9]].forEach(([x, y]) => { A.circle(c, x, y, 1.1); c.fill(); });
    },
    hand(c) {
      c.rotate(-0.12); c.fillStyle = '#efc49a'; c.strokeStyle = '#b98560'; c.lineWidth = 1.5;
      [[-14, -60, 9, 32], [-4, -66, 9, 38], [6, -63, 9, 35], [15, -55, 8, 28]].forEach(([x, y, w, h]) => { R(c, x - w / 2, y, w, h, w / 2); c.fill(); c.stroke(); });
      R(c, -20, -36, 40, 38, 15); c.fill(); c.stroke();
      c.save(); c.translate(-19, -14); c.rotate(-0.9); R(c, -5, -24, 10, 26, 5); c.fill(); c.stroke(); c.restore();
      c.strokeStyle = 'rgba(150,100,70,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, -18); c.quadraticCurveTo(0, -12, 12, -20); c.stroke();
    },
    spatula(c) {
      c.rotate(0.5);
      const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#e6eaee'); g.addColorStop(1, '#929aa2');
      c.fillStyle = g; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(5, -30); c.lineTo(-5, -30); c.closePath(); c.fill();
      c.fillStyle = 'rgba(203,184,154,.95)'; R(c, -7, -6, 14, 5, 2); c.fill();
      c.fillStyle = '#b9bec4'; c.fillRect(-5.5, -34, 11, 5);
      c.fillStyle = '#7a4a2a'; R(c, -5, -76, 10, 44, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-3, -72, 2, 36);
    },
    sand(c) {
      c.rotate(-0.1);
      c.fillStyle = '#c8b48a'; R(c, -23, -8, 46, 8, 2); c.fill();
      c.fillStyle = 'rgba(90,70,40,.55)'; for (let i = 0; i < 34; i++) c.fillRect(-22 + ((i * 37) % 44), -7 + ((i * 13) % 6), 1.2, 1.2);
      const g = c.createLinearGradient(0, -32, 0, -8); g.addColorStop(0, '#5b8a6a'); g.addColorStop(1, '#3d6a4c');
      c.fillStyle = g; R(c, -23, -32, 46, 25, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; R(c, -18, -29, 30, 4, 2); c.fill();
      c.fillStyle = '#e9f0e6'; c.font = F(6.5); c.textAlign = 'center'; c.fillText('P800', 0, -15);
    },
    cloth(c, col = '#f3e2b8') {
      c.rotate(0.35);
      c.fillStyle = '#efc49a'; R(c, -8, -78, 16, 24, 8); c.fill();
      c.fillStyle = '#f4efe6'; c.beginPath(); c.moveTo(-15, -4); c.quadraticCurveTo(-22, -32, -11, -60); c.lineTo(13, -63); c.quadraticCurveTo(23, -32, 15, -4); c.quadraticCurveTo(0, 7, -15, -4); c.fill();
      c.strokeStyle = 'rgba(150,130,110,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -54); c.quadraticCurveTo(-2, -30, -4, -9); c.moveTo(6, -56); c.quadraticCurveTo(9, -32, 5, -9); c.stroke();
      c.fillStyle = G.rgba(col, 0.92); c.beginPath(); c.ellipse(0, -4, 12, 6.5, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-4, -6, 4, 1.6, 0, 0, 7); c.fill();
    },
    sponge(c, col = '#8fc6e8') {
      c.rotate(-0.2);
      c.fillStyle = '#f2d15c'; R(c, -20, -30, 40, 24, 6); c.fill();
      c.fillStyle = '#3f8a4c'; R(c, -20, -10, 40, 10, 3); c.fill();
      c.fillStyle = 'rgba(170,130,30,.45)'; for (let i = 0; i < 14; i++) { A.circle(c, -16 + ((i * 23) % 32), -26 + ((i * 11) % 16), 1.4); c.fill(); }
      c.fillStyle = G.rgba(col, 0.75); R(c, -20, -4, 40, 5, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; [[-12, 2], [4, 3], [14, 1]].forEach(([x, y]) => { A.circle(c, x, y, 2); c.fill(); });
    },
    tin(c, col, lab) {
      const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#8d959c'); g.addColorStop(0.4, '#e3e7ea'); g.addColorStop(1, '#70787f');
      c.fillStyle = g; c.fillRect(-30, -26, 60, 18); c.beginPath(); c.ellipse(0, -8, 30, 9, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#c9ced2'; c.beginPath(); c.ellipse(0, -26, 30, 9, 0, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, -26, 26, 7, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-8, -28, 9, 2.4, 0, 0, 7); c.fill();
      if (lab) { c.fillStyle = '#2a2420'; c.font = F(7); c.textAlign = 'center'; c.fillText(lab, 0, -12); }
    },
    jar(c, col) {
      c.fillStyle = 'rgba(235,228,212,.9)'; R(c, -21, -48, 42, 46, 9); c.fill();
      c.fillStyle = col; R(c, -18, -38, 36, 33, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-15, -40, 4, 30);
      c.fillStyle = '#c0904f'; R(c, -23, -58, 46, 12, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-20, -56, 30, 3);
      c.fillStyle = '#6b4a2a'; c.font = F(6.5); c.textAlign = 'center'; c.fillText('DƯỠNG DA', 0, -22);
    },
    bottle(c, col, lab) {
      c.fillStyle = G.rgba(col, 0.85); R(c, -15, -52, 30, 50, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-11, -48, 4, 40);
      c.fillStyle = G.rgba(col, 0.9); c.fillRect(-6, -64, 12, 13);
      c.fillStyle = '#e9e2d4'; R(c, -8, -72, 16, 9, 3); c.fill();
      c.fillStyle = '#fbf6ec'; c.fillRect(-15, -36, 30, 15);
      if (lab) { c.fillStyle = '#3a2c22'; c.font = F(6); c.textAlign = 'center'; c.fillText(lab, 0, -26); }
    },
    paintbrush(c, col = '#d8cdb8') {
      c.rotate(0.55);
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -8, -5, -20); c.lineTo(5, -20); c.quadraticCurveTo(7, -8, 0, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-2, -18, 1.5, 12);
      c.fillStyle = '#b9bec4'; R(c, -5.5, -30, 11, 11, 2); c.fill();
      const g = c.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#d6533f'); g.addColorStop(1, '#9a3426');
      c.fillStyle = g; c.beginPath(); c.moveTo(-5, -30); c.lineTo(5, -30); c.lineTo(3, -82); c.quadraticCurveTo(0, -86, -3, -82); c.closePath(); c.fill();
    },
    rag(c) {
      c.rotate(-0.15);
      c.fillStyle = '#e9e2d0'; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-26, -20, -14, -34); c.quadraticCurveTo(0, -42, 16, -32); c.quadraticCurveTo(26, -16, 20, 0); c.quadraticCurveTo(0, 6, -22, 0); c.fill();
      c.strokeStyle = 'rgba(140,120,95,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-12, -28); c.quadraticCurveTo(-6, -14, -10, -2); c.moveTo(4, -34); c.quadraticCurveTo(10, -18, 6, -2); c.stroke();
      c.fillStyle = 'rgba(160,90,180,.35)'; c.beginPath(); c.ellipse(8, -12, 6, 4, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(80,150,200,.35)'; c.beginPath(); c.ellipse(-8, -20, 5, 3, -0.3, 0, 7); c.fill();
    },
    needle(c, col = '#c9473a') {
      c.rotate(0.6);
      c.strokeStyle = '#d9dde2'; c.lineWidth = 2.4; c.lineCap = 'round'; A.line(c, 0, 0, 0, -46);
      c.strokeStyle = '#8a9096'; c.lineWidth = 0.8; A.line(c, 0.9, -3, 0.9, -44);
      c.fillStyle = '#5a6066'; c.beginPath(); c.ellipse(0, -41, 0.9, 3, 0, 0, 7); c.fill();
      c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -41); c.quadraticCurveTo(14, -50, 10, -30); c.quadraticCurveTo(6, -14, 18, -6); c.stroke();
    },
    spool(c, col) {
      c.fillStyle = '#c99a62'; R(c, -20, -62, 40, 8, 3); c.fill(); R(c, -20, -8, 40, 8, 3); c.fill();
      c.fillStyle = col; R(c, -15, -54, 30, 46, 3); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let y = -50; y < -10; y += 4) A.line(c, -15, y, 15, y + 1.5);
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-11, -54, 4, 46);
    },
    gluetube(c, col = '#efd98c', lab) {
      c.rotate(0.5);
      c.fillStyle = '#c9a94a'; c.beginPath(); c.moveTo(-2.5, -10); c.lineTo(0, 0); c.lineTo(2.5, -10); c.fill();
      c.fillStyle = '#e6e2d8'; R(c, -6, -18, 12, 9, 2); c.fill();
      const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, G.shade(col, -0.25)); g.addColorStop(0.45, col); g.addColorStop(1, G.shade(col, -0.35));
      c.fillStyle = g; c.beginPath(); c.moveTo(-11, -18); c.lineTo(11, -18); c.lineTo(13, -70); c.lineTo(-13, -70); c.closePath(); c.fill();
      c.fillStyle = '#9aa2aa'; c.fillRect(-14, -76, 28, 7);
      if (lab) { c.save(); c.translate(0, -44); c.rotate(-Math.PI / 2); c.fillStyle = '#3a2c22'; c.font = F(7); c.textAlign = 'center'; c.fillText(lab, 0, 2.5); c.restore(); }
    },
    clamp(c) {
      c.fillStyle = '#5c646d'; c.strokeStyle = '#2e3338'; c.lineWidth = 1.5;
      R(c, -26, -70, 10, 66, 3); c.fill(); c.stroke(); R(c, -26, -70, 44, 10, 3); c.fill(); c.stroke(); R(c, -26, -14, 44, 10, 3); c.fill(); c.stroke();
      c.fillStyle = '#9aa3ad'; c.fillRect(8, -60, 5, 26); c.fillStyle = '#c9cfd6'; R(c, 4, -36, 13, 9, 2); c.fill();
      c.fillStyle = '#d9932f'; R(c, -2, -84, 26, 14, 5); c.fill();
    },
    dish(c, col) {
      c.fillStyle = '#f4efe4'; c.beginPath(); c.ellipse(0, -18, 32, 14, 0, 0, 7); c.fill();
      c.strokeStyle = '#cfc6b4'; c.lineWidth = 1.5; c.stroke();
      if (col) { c.fillStyle = col; c.beginPath(); c.ellipse(0, -18, 20, 8, 0, 0, 7); c.fill(); }
    },
    crepe(c) {
      c.rotate(-0.12);
      c.fillStyle = '#d9a35a'; R(c, -26, -14, 52, 14, 4); c.fill();
      c.fillStyle = 'rgba(150,100,40,.5)'; for (let i = 0; i < 26; i++) { A.circle(c, -23 + ((i * 17) % 46), -11 + ((i * 7) % 10), 1.3); c.fill(); }
      const g = c.createLinearGradient(0, -38, 0, -14); g.addColorStop(0, '#9a6a3c'); g.addColorStop(1, '#6a4422'); c.fillStyle = g; R(c, -28, -38, 56, 25, 10); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; R(c, -22, -35, 34, 4, 2); c.fill();
    },
    brass(c) {
      c.rotate(0.5);
      c.fillStyle = '#c9a24a'; c.fillRect(-8, -12, 16, 12); c.strokeStyle = 'rgba(255,240,180,.7)'; c.lineWidth = 0.8; for (let x = -7; x <= 7; x += 2) A.line(c, x, -12, x, 0);
      c.fillStyle = '#3a2a1e'; R(c, -9, -20, 18, 9, 2); c.fill();
      c.fillStyle = '#7a4a28'; R(c, -4.5, -76, 9, 58, 4.5); c.fill();
    },
    nylon(c) {
      c.rotate(-0.15);
      c.fillStyle = '#2a2a2e'; c.fillRect(-24, -14, 48, 14); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let x = -23; x <= 23; x += 3) A.line(c, x, -14, x, 0);
      c.fillStyle = '#3f6a8a'; R(c, -28, -38, 56, 25, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; R(c, -22, -35, 34, 4, 2); c.fill();
    },
    spraycan(c, col = '#a87c52') {
      c.rotate(0.55);
      c.fillStyle = 'rgba(220,220,220,.35)'; c.beginPath(); c.moveTo(-4, -6); c.lineTo(-16, 10); c.lineTo(16, 10); c.lineTo(4, -6); c.fill();
      c.fillStyle = '#e9e2d4'; R(c, -5, -12, 10, 7, 2); c.fill();
      const g = c.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, '#9aa2aa'); g.addColorStop(0.45, '#e9edf0'); g.addColorStop(1, '#7c848c');
      c.fillStyle = g; R(c, -13, -72, 26, 58, 6); c.fill();
      c.fillStyle = col; c.fillRect(-13, -56, 26, 24); c.fillStyle = '#fff'; c.font = F(6); c.textAlign = 'center'; c.fillText('SUEDE', 0, -42);
    },
    eraser(c) {
      c.rotate(-0.2);
      c.fillStyle = '#c9b9e0'; R(c, -20, -16, 40, 16, 3); c.fill();
      c.fillStyle = '#4a3a6a'; R(c, -20, -32, 40, 17, 3); c.fill();
      c.fillStyle = '#fff'; c.font = F(6.5); c.textAlign = 'center'; c.fillText('GÔM', 0, -20);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-17, -14, 30, 2);
    },
    lens(c) {
      c.strokeStyle = '#5a3820'; c.lineWidth = 9; c.lineCap = 'round'; A.line(c, 40, 40, 72, 72);
      c.strokeStyle = '#c9a24a'; c.lineWidth = 6; A.circle(c, 0, 0, 44); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 36, 3.6, 4.6); c.stroke();
    },
    torch(c) {
      c.rotate(-0.6);
      const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#2c3238'); g.addColorStop(0.5, '#5a646e'); g.addColorStop(1, '#22272c');
      c.fillStyle = '#e8eef2'; R(c, -11, -2, 22, 6, 2); c.fill();
      c.fillStyle = '#3a4048'; R(c, -12, 2, 24, 16, 4); c.fill();
      c.fillStyle = g; R(c, -8, 16, 16, 60, 5); c.fill();
      c.fillStyle = '#c9473a'; R(c, -4, 30, 8, 8, 2); c.fill();
    },
    dropper(c) {
      c.rotate(0.45);
      c.fillStyle = 'rgba(190,225,255,.8)'; c.beginPath(); c.moveTo(-1.5, 0); c.lineTo(1.5, 0); c.lineTo(5, -14); c.lineTo(5, -46); c.lineTo(-5, -46); c.lineTo(-5, -14); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(80,150,225,.65)'; c.fillRect(-4, -26, 8, 12);
      c.fillStyle = '#a33528'; c.fillRect(-7, -50, 14, 5);
      c.fillStyle = '#c9473a'; c.beginPath(); c.ellipse(0, -62, 8, 13, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-3, -66, 2, 5, 0, 0, 7); c.fill();
    },
  });

  // upgraded tools look different on the tray and in the hand
  const has = k => G.has && G.state && G.has(k);
  const _horse = ART.horse, _cloth = ART.cloth, _sponge = ART.sponge, _needle = ART.needle, _clamp = ART.clamp;
  ART.horse = c => {
    _horse(c); if (!has('brush2')) return;
    c.fillStyle = '#f7f2e6'; c.fillRect(-27, -15, 54, 15); c.strokeStyle = 'rgba(150,130,100,.5)'; c.lineWidth = 1; for (let x = -26; x <= 26; x += 3) A.line(c, x, -15, x + 0.6, 0);
    const g = c.createLinearGradient(0, -42, 0, -14); g.addColorStop(0, '#5a3420'); g.addColorStop(1, '#2a160a'); c.fillStyle = g; R(c, -32, -42, 64, 28, 12); c.fill();
    c.fillStyle = '#d9b45a'; R(c, -14, -33, 28, 10, 3); c.fill(); c.fillStyle = '#3b2610'; c.font = F(7); c.textAlign = 'center'; c.fillText('PRO', 0, -25.5);
  };
  ART.cloth = (c, col) => {
    if (!has('cloth2')) return _cloth(c, col);
    c.rotate(0.35);
    c.fillStyle = '#efc49a'; R(c, -8, -78, 16, 24, 8); c.fill();
    c.save(); c.beginPath(); c.moveTo(-15, -4); c.quadraticCurveTo(-22, -32, -11, -60); c.lineTo(13, -63); c.quadraticCurveTo(23, -32, 15, -4); c.quadraticCurveTo(0, 7, -15, -4); c.clip();
    c.fillStyle = '#b8333a'; c.fillRect(-25, -70, 50, 80); c.fillStyle = 'rgba(30,20,20,.35)'; for (let x = -24; x < 26; x += 9) c.fillRect(x, -70, 3, 80); for (let y = -66; y < 10; y += 9) c.fillRect(-25, y, 50, 3);
    c.restore();
    c.fillStyle = G.rgba(col || '#f3e2b8', 0.92); c.beginPath(); c.ellipse(0, -4, 12, 6.5, 0, 0, 7); c.fill();
  };
  ART.sponge = (c, col) => {
    if (!has('brush')) return _sponge(c, col);
    c.rotate(-0.2); const j = Math.sin(G.time * 60) * 0.8;
    c.fillStyle = G.rgba(col || '#8fc6e8', 0.8); c.beginPath(); c.ellipse(j, -2, 18, 5, 0, 0, 7); c.fill();
    c.fillStyle = '#f2f2f2'; c.beginPath(); c.ellipse(j, -8, 17, 6, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; for (let x = -14; x <= 14; x += 3) A.line(c, x + j, -8, x + j, -1);
    c.fillStyle = '#3f6a8a'; R(c, -9, -60, 18, 50, 7); c.fill(); c.fillStyle = '#e8b93c'; R(c, -4, -46, 8, 10, 2); c.fill();
  };
  ART.needle = (c, col) => { _needle(c, col); if (has('needle')) { c.fillStyle = '#e8c06a'; c.beginPath(); c.ellipse(0, -41, 2.2, 4.4, 0, 0, 7); c.fill(); c.fillStyle = '#5a6066'; c.beginPath(); c.ellipse(0, -41, 0.9, 3, 0, 0, 7); c.fill(); } };
  ART.clamp = c => { _clamp(c); if (has('clamp')) { c.fillStyle = '#fffaf0'; A.circle(c, 30, -40, 10); c.fill(); c.strokeStyle = '#3b2a1e'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#c9473a'; A.line(c, 30, -40, 36, -46); } };

  // small wooden clack / soft thud
  function snd(f, dur, vol, type) {
    const a = G.audio; if (!a || !a.on || !a.ctx || !a.master) return; vol *= 1.8;
    const t = a.ctx.currentTime, o = a.ctx.createOscillator(), g = a.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.master); o.start(t); o.stop(t + dur + 0.03);
  }
  G.toolSnd = { pick: () => { snd(620, 0.07, 0.08, 'triangle'); snd(1240, 0.04, 0.03, 'sine'); }, put: () => snd(300, 0.09, 0.08, 'triangle') };

  // A tray of tools at the bottom of the bench. items(): [{k, name, sub, art, icon, dis}]
  G.mkTray = (b, items, opt = {}) => {
    const tr = { held: null, sway: 0, lx: null, press: 0, nT: 0 };
    tr.render = () => {
      const list = items();
      const el = b.toolbar(`<div class="tray">${list.map(i => `<button class="ttool ${tr.held === i.k ? 'held' : ''}" data-k="${i.k}" ${i.dis ? 'disabled' : ''} title="${i.name}"><canvas width="132" height="96"></canvas><span>${i.name}</span>${i.sub ? `<small>${i.sub}</small>` : ''}</button>`).join('')}</div>${opt.right ? `<div class="tgroup">${opt.right()}</div>` : ''}`);
      el.refreshStock = tr.render;
      el.classList.add('traybar');
      el.querySelectorAll('.ttool').forEach((btn, n) => {
        const i = list[n], x = btn.querySelector('canvas').getContext('2d');
        x.translate(66, 88); (i.icon || i.art)(x);
        btn.onclick = () => {
          if (tr.held === i.k) { tr.held = null; G.toolSnd.put(); opt.onPut && opt.onPut(i.k); }
          else { if (opt.onPick && opt.onPick(i.k) === false) return; tr.held = i.k; G.toolSnd.pick(); }
          tr.render();
        };
        // empty supply: the slot becomes an express order button
        const st = btn.querySelector('[data-stock]');
        if (st && G.stock(st.dataset.stock) <= 0) {
          const coming = G.supply.coming(st.dataset.stock);
          btn.disabled = false; btn.classList.add('empty'); st.textContent = coming ? 'Đang giao...' : 'Hết · đặt gấp';
          btn.onclick = () => G.supply.rush(st.dataset.stock);
        }
      });
      if (opt.after) opt.after(el);
      return el;
    };
    tr.item = () => items().find(i => i.k === tr.held);
    tr.need = () => {
      if (tr.held) return true;
      if (G.time - tr.nT > 1.5) { tr.nT = G.time; G.ui.toast('Cầm một dụng cụ trên <b>khay</b> phía dưới trước đã.'); }
      const el = document.querySelector('.tray'); if (el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
      return false;
    };
    tr.cursor = c => {
      const i = tr.item(); if (!i) return;
      const p = b.toScreen(b.ptr.x, b.ptr.y);
      if (tr.lx != null) tr.sway = tr.sway * 0.82 + G.clamp((p.x - tr.lx) * 0.015, -0.45, 0.45) * 0.18;
      tr.lx = p.x; tr.press += ((b.ptrDown ? 1 : 0) - tr.press) * 0.35;
      const s = 1.35 - 0.08 * tr.press;
      c.save(); c.translate(p.x, p.y - 5 * (1 - tr.press)); c.rotate(tr.sway); c.scale(s, s);
      // the tool with its soft shadow is one small picture, refreshed a few times a second (paint colour, vibrating brush)
      const res = 1.35 * G.pix; let sp = tr.sp;
      if (!sp || sp.k !== i.k || sp.res !== res || G.time - sp.t > 0.15) {
        if (!sp || sp.res !== res) sp = tr.sp = { cv: G.art.makeCanvas(Math.ceil(260 * res), Math.ceil(240 * res)), res };
        const x = sp.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, sp.cv.width, sp.cv.height); x.setTransform(res, 0, 0, res, 130 * res, 150 * res);
        x.save(); x.shadowColor = 'rgba(20,10,5,.38)'; x.shadowBlur = 6; x.shadowOffsetX = 7; x.shadowOffsetY = 10; i.art(x); x.restore(); sp.k = i.k; sp.t = G.time;
      }
      c.drawImage(sp.cv, -130, -150, 260, 240); c.restore();
    };
    return tr;
  };
})();
