/* Xưởng Nhỏ - three new kinds of things to repair, three short jobs each, none of them shared with the older items:
   old radio (join wires, wipe the dial, tune in), broken vase (fit the shards, gold seams, stencil), music box (gears, comb, winding key) */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, K = (G.crafts = {});
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- sounds ----------
  const ready = () => { const a = G.audio; return a && a.on && a.ctx && a.master && a.noise ? a : null; };
  function tone(f, dur, vol, o = {}) {
    const a = ready(); if (!a) return;
    const t = a.ctx.currentTime + (o.when || 0), s = a.ctx.createOscillator(), g = a.ctx.createGain();
    s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(a.master); if (a.room && o.send) { const q = a.ctx.createGain(); q.gain.value = o.send; g.connect(q); q.connect(a.room); }
    s.start(t); s.stop(t + dur + 0.04);
  }
  function hiss(dur, vol, freq, type = 'bandpass', q = 0.8) {
    const a = ready(); if (!a) return;
    const t = a.ctx.currentTime, s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
    s.buffer = a.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.04);
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // a plucked steel tooth: bright, with a little ring
  const pluck = (m, vol = 0.12, when = 0, bend = 0) => { const f = hz(m + bend); tone(f, 1.1, vol, { when, send: 0.5 }); tone(f * 2.01, 0.5, vol * 0.35, { when }); tone(f * 5.4, 0.12, vol * 0.18, { when }); };
  const clink = () => { tone(rnd(1900, 2300), 0.18, 0.07, { send: 0.4 }); tone(rnd(3100, 3600), 0.1, 0.04); };
  const clunk = () => { tone(180, 0.12, 0.16, { type: 'triangle', to: 90 }); hiss(0.05, 0.12, 900); };
  K.pluck = pluck; K.tone = tone; K.hiss = hiss; K.clink = clink;

  // ---------- tunes for the music box and the radio ([semitones above C5, beats]); all old tunes nobody owns, plus one written for this game ----------
  const SONGS = (K.SONGS = {
    buom: { name: 'Kìa con bướm vàng', n: [[0, 1], [2, 1], [4, 1], [0, 1], [0, 1], [2, 1], [4, 1], [0, 1], [4, 1], [5, 1], [7, 2], [4, 1], [5, 1], [7, 2]] },
    sao: { name: 'Ngôi sao lấp lánh', n: [[0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2], [5, 1], [5, 1], [4, 1], [4, 1], [2, 1], [2, 1], [0, 2]] },
    vui: { name: 'Khúc hoan ca', n: [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1], [4, 1.5], [2, 0.5], [2, 2]] },
    elise: { name: 'Thư gửi Elise', n: [[16, 0.5], [15, 0.5], [16, 0.5], [15, 0.5], [16, 0.5], [11, 0.5], [14, 0.5], [12, 0.5], [9, 1.5], [0, 0.5], [4, 0.5], [9, 0.5], [11, 1.5], [4, 0.5], [8, 0.5], [11, 0.5], [12, 2]] },
    ru: { name: 'Khúc hát ru', n: [[4, 0.5], [4, 0.5], [7, 2], [4, 0.5], [4, 0.5], [7, 2], [4, 0.5], [7, 0.5], [12, 1], [11, 1], [9, 1], [9, 1], [7, 2]] },
    sau: { name: 'Bài ông Sáu tự soạn', n: [[7, 1], [9, 0.5], [7, 0.5], [4, 1], [2, 1], [4, 0.5], [7, 0.5], [9, 2], [12, 1], [9, 0.5], [7, 0.5], [4, 1], [2, 1], [0, 0.5], [2, 0.5], [0, 2]] },
  });
  K.length = id => SONGS[id].n.reduce((s, n) => s + n[1], 0) * 0.34;
  K.playSong = (id, off = []) => { let t = 0.05; SONGS[id].n.forEach(([n, d], i) => { pluck(72 + n, 0.11, t, off.length ? off[i % off.length] : 0); t += d * 0.34; }); };

  const found = (...a) => G.discover && G.discover.add(...a);
  const step = (z, d) => { z.done = false; z.quality = 0; return Object.assign(z, d); };

  // =====================================================================================================
  // 1. OLD RADIO
  // =====================================================================================================
  const RADIO_COL = [{ name: 'gỗ nâu', hex: '#8a5532' }, { name: 'xanh bạc hà', hex: '#7fb3a2' }, { name: 'đỏ gạch', hex: '#b5503f' }, { name: 'kem', hex: '#d9c39a' }];
  const DIAL = { x: 400, y: 180, w: 226, h: 88 }, KNOB = { x: 562, y: 362, r: 42 }, BAY = { x: 128, y: 176, w: 246, h: 232 };
  const WIRE = [['#d4483b', 'đỏ'], ['#e8b93c', 'vàng'], ['#3a7bd0', 'xanh dương'], ['#3f9a5b', 'xanh lá']];
  const STN = (K.STATIONS = {
    nhac: { name: 'Đài Nhạc Xưa', lines: ['...và sau đây là một bản nhạc cũ, tặng những ai đang ngồi bên cửa sổ...', '...bài hát này từng vang lên ở mọi góc phố, ba mươi năm trước...'] },
    tin: { name: 'Đài Tin Tức', lines: ['...chiều nay trời nắng nhẹ, chợ phường họp đến sáu giờ...', '...một tiệm sửa đồ nhỏ đang được bà con trong phố nhắc tới nhiều...'] },
    truyen: { name: 'Đài Kể Chuyện', lines: ['...ngày xưa, có người thợ vá được cả một buổi chiều buồn...', '...cô bé đặt con gấu lên quầy và nói: nó đau ở đây nè...'] },
    la: { name: 'Sóng lạ lúc nửa đêm', lines: ['...a lô, Sáu đây... ai nghe được thì ghé tiệm nghen, đèn vẫn sáng...', '...xưởng nhỏ gọi xưởng nhỏ... đồ hư thì sửa, đừng bỏ...'] },
  });

  function wood(c, x, y, w, h, r, hex) {
    c.save(); A.rr(c, x, y, w, h, r); c.clip();
    c.fillStyle = hex; c.fillRect(x, y, w, h);
    const q = G.rng(33); c.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) { const yy = y + q() * h, a = 3 + q() * 7; c.strokeStyle = q() < 0.5 ? 'rgba(40,18,5,.10)' : 'rgba(255,225,180,.10)'; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + w * 0.3, yy - a, x + w * 0.6, yy + a, x + w, yy); c.stroke(); }
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(0.16, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.restore();
  }
  function knob(c, x, y, r, a = 0) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.28)'; A.circle(c, 2, 5, r + 1); c.fill();
    c.fillStyle = '#3a2a20'; A.circle(c, 0, 0, r); c.fill();
    c.rotate(a); c.strokeStyle = 'rgba(255,240,215,.16)'; c.lineWidth = 2; for (let i = 0; i < 28; i++) { const q = i * TAU / 28; A.line(c, Math.cos(q) * (r - 5), Math.sin(q) * (r - 5), Math.cos(q) * r, Math.sin(q) * r); }
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#f0d79a'); g.addColorStop(1, '#a87a34'); c.fillStyle = g; A.circle(c, 0, 0, r * 0.7); c.fill();
    c.strokeStyle = 'rgba(80,45,15,.4)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#5a3418'; A.rr(c, -2.5, -r * 0.62, 5, r * 0.36, 2.5); c.fill();
    c.restore();
  }
  function drawRadio(c, it) {
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(384, 462, 300, 22, 0, 0, 7); c.fill();
    // antenna and handle
    c.lineCap = 'round'; c.strokeStyle = '#8d949b'; c.lineWidth = 7; A.line(c, 618, 138, 660, 66); c.lineWidth = 4; c.strokeStyle = '#c9ced4'; A.line(c, 660, 66, 694, 8); c.fillStyle = '#e3e6e9'; A.circle(c, 694, 8, 6); c.fill();
    c.strokeStyle = '#4a2f1e'; c.lineWidth = 15; c.beginPath(); c.moveTo(214, 142); c.quadraticCurveTo(222, 74, 290, 74); c.lineTo(450, 74); c.quadraticCurveTo(518, 74, 526, 142); c.stroke();
    c.strokeStyle = 'rgba(255,225,190,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(212, 134); c.quadraticCurveTo(222, 69, 290, 69); c.lineTo(450, 69); c.stroke();
    c.fillStyle = '#3a2a20'; A.rr(c, 150, 438, 60, 24, 8); c.fill(); A.rr(c, 550, 438, 60, 24, 8); c.fill();
    wood(c, 88, 128, 584, 322, 44, it.color);
    c.strokeStyle = 'rgba(50,25,10,.45)'; c.lineWidth = 3; A.rr(c, 88, 128, 584, 322, 44); c.stroke();
    // cream front
    c.fillStyle = '#f3e6c8'; A.rr(c, 110, 150, 540, 278, 30); c.fill(); c.strokeStyle = 'rgba(120,80,40,.4)'; c.lineWidth = 2; c.stroke();
    // speaker cloth
    c.save(); A.rr(c, BAY.x, BAY.y, BAY.w, BAY.h, 22); c.clip(); c.fillStyle = '#a5794c'; c.fillRect(BAY.x, BAY.y, BAY.w, BAY.h);
    c.strokeStyle = 'rgba(60,30,10,.28)'; c.lineWidth = 1.6; for (let x = BAY.x; x < BAY.x + BAY.w; x += 7) A.line(c, x, BAY.y, x, BAY.y + BAY.h); c.strokeStyle = 'rgba(255,230,180,.2)'; for (let y = BAY.y; y < BAY.y + BAY.h; y += 7) A.line(c, BAY.x, y, BAY.x + BAY.w, y);
    const g = c.createRadialGradient(251, 292, 20, 251, 292, 130); g.addColorStop(0, 'rgba(30,14,4,.42)'); g.addColorStop(0.8, 'rgba(30,14,4,.12)'); g.addColorStop(1, 'rgba(30,14,4,0)'); c.fillStyle = g; c.fillRect(BAY.x, BAY.y, BAY.w, BAY.h); c.restore();
    c.strokeStyle = '#c99a3a'; c.lineWidth = 4; A.rr(c, BAY.x, BAY.y, BAY.w, BAY.h, 22); c.stroke();
    c.fillStyle = '#c99a3a'; A.rr(c, 196, 384, 110, 20, 6); c.fill(); c.fillStyle = '#4a2f1e'; c.font = `800 12px ${G.FONT}`; c.textAlign = 'center'; c.fillText('SAO MAI', 251, 398);
    // small keys + volume
    for (let i = 0; i < 4; i++) { c.fillStyle = '#c9b48a'; A.rr(c, 404 + i * 56, 284, 48, 18, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(408 + i * 56, 286, 40, 3); }
    knob(c, 448, 366, 30, -0.6);
  }
  const freqX = f => DIAL.x + 18 + (f - 88) / 20 * (DIAL.w - 36);
  function drawDial(c, z, lit) {
    const D = DIAL;
    c.save(); A.rr(c, D.x, D.y, D.w, D.h, 12); c.clip();
    const g = c.createLinearGradient(0, D.y, 0, D.y + D.h); g.addColorStop(0, lit ? '#ffdf97' : '#4a3c2c'); g.addColorStop(1, lit ? '#eea94a' : '#2e241a'); c.fillStyle = g; c.fillRect(D.x, D.y, D.w, D.h);
    c.strokeStyle = c.fillStyle = lit ? '#5a3010' : '#b89a6a'; c.lineWidth = 1.4; c.font = `700 12px ${G.FONT}`; c.textAlign = 'center';
    for (let f = 88; f <= 108; f++) { const x = freqX(f), big = f % 4 === 0; A.line(c, x, D.y + 40, x, D.y + (big ? 56 : 49)); if (big) c.fillText(f, x, D.y + 32); }
    c.fillText('MHz', D.x + D.w - 24, D.y + 78);
    c.fillStyle = '#d63c2f'; c.fillRect(freqX(z ? z.f : 94) - 1.5, D.y + 14, 3, D.h - 24);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(D.x, D.y); c.lineTo(D.x + 90, D.y); c.lineTo(D.x + 40, D.y + D.h); c.lineTo(D.x, D.y + D.h); c.fill();
    c.restore();
    c.strokeStyle = '#c99a3a'; c.lineWidth = 4; A.rr(c, D.x, D.y, D.w, D.h, 12); c.stroke();
  }
  let bay = null; // the speaker cover is only off while the wires are being joined
  const jointY = i => BAY.y + 48 + i * 46;
  function wirePath(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.bezierCurveTo(x1 + 44, y1 + 12, x2 - 44, y2 + 12, x2, y2); }
  function drawBay(c, z) {
    const B = BAY;
    c.save(); A.rr(c, B.x, B.y, B.w, B.h, 22); c.clip();
    c.fillStyle = '#2b2119'; c.fillRect(B.x, B.y, B.w, B.h); c.fillStyle = '#2f6b52'; A.rr(c, B.x + 60, B.y + 18, B.w - 120, B.h - 36, 8); c.fill();
    c.strokeStyle = 'rgba(190,230,190,.28)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(B.x + 70 + i * 19, B.y + 24); c.lineTo(B.x + 70 + i * 19, B.y + 60 + i * 18); c.lineTo(B.x + 90 + i * 15, B.y + 80 + i * 18); c.lineTo(B.x + 90 + i * 15, B.y + B.h - 22); c.stroke(); }
    [['#d98a3a', 212, 208], ['#4a6fb0', 286, 226], ['#c9c0a8', 226, 370], ['#8a3a30', 288, 356]].forEach(([col, x, y]) => { c.fillStyle = 'rgba(0,0,0,.3)'; A.circle(c, x + 2, y + 3, 11); c.fill(); c.fillStyle = col; A.circle(c, x, y, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; A.circle(c, x - 3, y - 3, 4); c.fill(); });
    c.lineCap = 'round';
    const bands = (x, y, i) => { c.fillStyle = '#fff8e6'; for (let k = 0; k <= i; k++) c.fillRect(x + k * 4, y - 4, 1.8, 8); };
    z.right.forEach((ci, s) => { const y = jointY(s); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 11; A.line(c, B.x + B.w, y + 2, B.x + B.w - 34, y + 2); c.strokeStyle = WIRE[ci][0]; c.lineWidth = 9; A.line(c, B.x + B.w, y, B.x + B.w - 34, y); bands(B.x + B.w - 26, y, ci); c.fillStyle = '#d98f4a'; A.circle(c, B.x + B.w - 40, y, 5.5); c.fill(); });
    WIRE.forEach(([hex], i) => {
      const y = jointY(i), s = z.link[i], x0 = B.x + 34;
      let ex = x0 + 6, ey = y; if (s >= 0) { ex = B.x + B.w - 40; ey = jointY(s); } else if (bay && bay.drag === i) { ex = bay.p.x; ey = bay.p.y; }
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 11; A.line(c, B.x, y + 2, x0, y + 2);
      c.strokeStyle = hex; c.lineWidth = 9; A.line(c, B.x, y, x0, y); if (ex !== x0 + 6) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 9; wirePath(c, x0, y + 3, ex, ey + 3); c.stroke(); c.strokeStyle = hex; c.lineWidth = 7; wirePath(c, x0, y, ex, ey); c.stroke(); }
      bands(B.x + 8, y, i); c.fillStyle = '#e0a060'; A.circle(c, ex, ey, 5.5); c.fill();
      if (s >= 0) { const h = z.heat[i]; if (h > 0) { c.fillStyle = z.burnt[i] ? '#4a4038' : G.mixHex('#8a8f96', '#e9edf2', Math.min(1, h)); A.circle(c, ex, ey, 6 + Math.min(1, h) * 4); c.fill(); if (h >= 1 && !z.burnt[i]) { c.fillStyle = '#fff'; A.circle(c, ex - 3, ey - 3, 2.6); c.fill(); } } }
    });
    c.restore(); c.strokeStyle = '#c99a3a'; c.lineWidth = 4; A.rr(c, B.x, B.y, B.w, B.h, 22); c.stroke();
  }
  const glassClean = (K.glassClean = z => 1 - z.cells.reduce((a, q) => a + q.k, 0) / z.cells.reduce((a, q) => a + q.k0, 0));
  function radioZones(c, it) {
    const z = t => it.zones.find(q => q.type === t), tu = z('tune'), w = z('wires'), gl = z('glass');
    const lit = !!(tu && (tu.done || (bay === null && tuning === tu)));
    drawDial(c, tu, lit); knob(c, KNOB.x, KNOB.y, KNOB.r, tu ? tu.a : 0);
    if (gl) { c.save(); A.rr(c, DIAL.x, DIAL.y, DIAL.w, DIAL.h, 12); c.clip(); A.softCells(c, gl.cells, 7, q => q.k > 0.02 ? [168, 150, 122, Math.min(0.95, q.k * 0.95)] : null); c.restore(); }
    if (w && bay && bay.z === w) drawBay(c, w);
    else if (w && !w.done) { c.strokeStyle = 'rgba(40,20,8,.55)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(300, 236); c.lineTo(320, 258); c.lineTo(308, 272); c.lineTo(334, 300); c.stroke(); WIRE.slice(0, 3).forEach(([hex], i) => { c.strokeStyle = hex; c.lineWidth = 4; c.beginPath(); c.moveTo(314 + i * 5, 262 + i * 9); c.quadraticCurveTo(346 + i * 6, 262 + i * 14, 344 + i * 8, 292 + i * 14); c.stroke(); }); }
    if (tu && tu.done) for (let i = 0; i < 3; i++) { const p = (G.time * 0.35 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(p * Math.PI) * 0.85; c.fillStyle = '#fff3cf'; c.font = `800 ${22 + i * 4}px ${G.FONT}`; c.textAlign = 'center'; c.fillText(i % 2 ? '♪' : '♫', 250 + Math.sin(G.time + i * 2) * 26 + i * 26 - 26, 210 - p * 110); c.restore(); }
  }

  // ---- wires: pull each wire to the end with the same colour, then touch the joint with the iron until it shines
  const ironArt = c => { c.rotate(0.5); c.fillStyle = '#b9bec4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(4, -12); c.lineTo(4, -34); c.lineTo(-4, -34); c.lineTo(-4, -12); c.closePath(); c.fill(); c.fillStyle = '#e8823a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(3, -9); c.lineTo(-3, -9); c.fill(); c.fillStyle = '#5a6066'; c.fillRect(-7, -40, 14, 7); c.fillStyle = '#c9473a'; A.rr(c, -7, -86, 14, 47, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-4, -80, 3, 34); };
  T.wires = (b, z) => {
    const t = { fin: 0, hot: -1, sT: 0 };
    const linked = () => z.link.every(s => s >= 0), all = () => z.heat.every(h => h >= 1);
    const tr = G.mkTray(b, () => [{ k: 'iron', name: 'Mỏ hàn', sub: linked() ? 'chạm vào mối nối' : 'nối dây trước đã', dis: !linked(), art: ironArt, icon: c => { c.translate(-14, 0); c.scale(0.9, 0.9); ironArt(c); } }]);
    const say = () => b.hint(linked() ? '<b>Hàn mối nối</b><br>Chạm <b>mỏ hàn</b> vào từng mối, giữ tới khi thiếc <b>sáng bóng</b> thì nhấc ra. Giữ lâu quá sẽ cháy.' : '<b>Nối lại dây</b><br>Kéo từng sợi bên trái sang đầu dây <b>cùng màu</b> ở bên phải.');
    const joint = i => ({ x: BAY.x + BAY.w - 40, y: jointY(z.link[i]) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { bay = { z, drag: -1, p: { x: 0, y: 0 } }; G.sfx.clack(); b.focusRect(b.inst.ox + BAY.x - 20, b.inst.oy + BAY.y - 10, BAY.w + 40, BAY.h + 20, { max: 2.2 }); say(); tr.render(); },
      down(w) {
        const L = b.L(w);
        if (linked()) { if (!tr.need()) return; t.hot = z.link.findIndex((s, i) => Math.hypot(L.x - joint(i).x, L.y - joint(i).y) < 22); return; }
        const i = WIRE.findIndex((_, k) => z.link[k] < 0 && Math.abs(L.y - jointY(k)) < 20 && L.x < BAY.x + 70); if (i >= 0) { bay.drag = i; bay.p = L; G.sfx.pop(); }
      },
      move(w) { const L = b.L(w); if (bay && bay.drag >= 0) bay.p = L; if (t.hot >= 0 && Math.hypot(L.x - joint(t.hot).x, L.y - joint(t.hot).y) > 30) t.hot = -1; },
      up() {
        t.hot = -1; if (!bay || bay.drag < 0) return;
        const i = bay.drag, s = z.right.findIndex((_, k) => Math.hypot(bay.p.x - (BAY.x + BAY.w - 40), bay.p.y - jointY(k)) < 26); bay.drag = -1; if (s < 0) return;
        const wp = { x: b.inst.ox + BAY.x + BAY.w - 40, y: b.inst.oy + jointY(s) };
        if (z.right[s] === i) { z.link[i] = s; clink(); b.spawn({ ...wp, vx: 0, vy: 0, life: 0.5, r: 9, kind: 'ring', col: '#ffe08a' }); if (linked()) { tr.held = 'iron'; tr.render(); say(); } }
        else { z.wrong = (z.wrong || 0) + 1; G.sfx.fail(); for (let k = 0; k < 10; k++) b.spawn({ ...wp, vx: rnd(-90, 90), vy: rnd(-120, 10), life: 0.5, r: 1.6, kind: 'dot', col: '#ffd36b', g: 300 }); G.ui.toast('Tóe lửa! Hai đầu dây phải <b>cùng màu</b>.', 'warn'); }
      },
      update(dt) {
        if (t.fin) { t.fin -= dt; if (t.fin <= 0) { t.fin = 0; bay = null; G.sfx.clack(); const burn = z.burnt.filter(Boolean).length; b.finishTask(100 - 8 * (z.wrong || 0) - 12 * burn, burn ? 'Có mối hàn bị cháy.' : 'Loa kêu trở lại rồi!'); } return; }
        if (t.hot >= 0 && b.ptrDown) {
          const i = t.hot, was = z.heat[i]; z.heat[i] += dt / 0.65; t.sT -= dt;
          const p = { x: b.inst.ox + joint(i).x, y: b.inst.oy + joint(i).y };
          if (t.sT <= 0) { t.sT = 0.09; hiss(0.12, 0.05, 5200, 'highpass'); b.spawn({ x: p.x, y: p.y - 6, vx: rnd(-6, 6), vy: -24, life: 0.9, r: 4, kind: 'puff', col: z.heat[i] > 1.7 ? '#5a5048' : '#e6e6e6' }); }
          if (was < 1 && z.heat[i] >= 1) { clink(); b.spawn({ x: p.x, y: p.y, vx: 0, vy: 0, life: 0.6, r: 3, kind: 'star' }); }
          if (z.heat[i] > 2.1 && !z.burnt[i]) { z.burnt[i] = true; G.sfx.fail(); G.ui.toast('Giữ mỏ hàn lâu quá, mối nối bị cháy.', 'warn'); }
        }
        if (linked() && all() && !b.ptrDown) t.fin = 0.5;
      },
      drawScreen(c) { T.meter(c, 1036, 104, 220, linked() ? 'Mối hàn' : 'Dây đã nối', linked() ? z.heat.filter(h => h >= 1).length / 4 : z.link.filter(s => s >= 0).length / 4, '#e0a040'); tr.cursor(c); },
      abort() { bay = null; },
    };
  };

  // ---- wipe the dial
  T.glass = (b, z) => {
    const t = { last: null, sT: 0, fin: false };
    const finish = () => { if (t.fin) return; t.fin = true; const s = glassClean(z); if (s > 0.94) z.cells.forEach(q => (q.k = 0)); b.finishTask(s * 100, 'Mặt kính trong veo, thấy rõ từng vạch.'); };
    const tr = G.mkTray(b, () => [{ k: 'cloth', name: 'Khăn ẩm', sub: 'lau mặt kính', art: c => G.TOOLART.cloth(c, '#bcd8e6') }], { right: () => '<button class="primary" id="gDone">Xong</button>', after: el => (el.querySelector('#gDone').onclick = finish) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + DIAL.x - 20, b.inst.oy + DIAL.y - 20, DIAL.w + 40, DIAL.h + 40, { max: 3.2 }); b.hint('<b>Lau mặt kính</b><br>Bụi mấy chục năm phủ kín dãy số. Cầm <b>khăn ẩm</b> rồi lau cho trong.'); tr.render(); },
      down(w) { if (tr.need()) t.last = w; }, up() { t.last = null; },
      move(w) {
        if (!b.ptrDown || !t.last || !tr.held) return; const L = b.L(w), d = Math.min(26, Math.hypot(w.x - t.last.x, w.y - t.last.y)); t.last = w;
        z.cells.forEach(q => { const r = Math.hypot(q.x + 3 - L.x, q.y + 3 - L.y); if (r < 22 && q.k > 0) q.k = Math.max(0, q.k - 0.035 * d * (1 - r / 26)); });
        if (G.time - t.sT > 0.1) { t.sT = G.time; const s = (G.dress && G.dress.SND) || {}; s.cloth && s.cloth(0.6); if (glassClean(z) > 0.6 && Math.random() < 0.4) s.squeak && s.squeak(3); if (Math.random() < 0.5) b.spawn({ x: w.x, y: w.y + 6, vx: rnd(-20, 20), vy: 20, life: 0.6, r: 2.4, kind: 'puff', col: '#a8967a' }); }
      },
      update() { if (!b.ptrDown && glassClean(z) >= 0.97) finish(); },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Mặt kính trong', glassClean(z), '#7fc3dd'); tr.cursor(c); },
    };
  };

  // ---- tune: turn the big knob by hand, the text and the wave clear up near a station; the player picks which one to keep
  let tuning = null;
  const nearest = z => { let best = null; for (const [id, f] of Object.entries(z.st)) { const k = Math.max(0, 1 - Math.abs(z.f - f) / 1.1); if (!best || k > best.k) best = { id, k }; } return best; };
  K.nearest = nearest;
  T.tune = (b, z) => {
    const t = { ang: null, sT: 0, tT: 0, note: 0, beat: 0, line: 0, wave: 0 };
    const song = ['ru', 'vui', 'sao'][Math.floor(z.st.nhac * 10) % 3];
    const angle = w => { const L = b.L(w); return Math.atan2(L.y - KNOB.y, L.x - KNOB.x); };
    function keep() { const n = nearest(z); if (n.k < 0.35) return; tuning = null; z.station = n.id; z.clear = n.k; found('dai', n.id); b.finishTask(35 + 65 * Math.min(1, n.k * 1.12), `Đang bắt ${STN[n.id].name}.`); }
    const fog = (s, k) => [...s].map((ch, i) => ch === ' ' || Math.sin(i * 12.9 + Math.floor(G.time * 6) * 3.7) * 0.5 + 0.5 < k * 1.25 - 0.12 ? ch : '·~-:'[(i + Math.floor(G.time * 6)) % 4]).join('');
    return {
      z,
      begin() {
        tuning = z; b.focusRect(b.inst.ox + DIAL.x - 26, b.inst.oy + DIAL.y - 14, DIAL.w + 52, 246, { max: 2 });
        b.hint('<b>Dò đài</b><br>Giữ chuột trên <b>núm lớn</b> rồi xoay vòng tròn. Rè bớt là sắp tới đài. Nghe rõ đài nào ưng ý thì bấm <b>Giữ đài này</b>.');
        const el = b.toolbar('<div class="rtune"><canvas id="rdW" width="300" height="64"></canvas><p id="rdT"></p><button class="primary" id="rdK" disabled>Giữ đài này</button></div>'); el.querySelector('#rdK').onclick = keep;
      },
      down(w) { const L = b.L(w); if (Math.hypot(L.x - KNOB.x, L.y - KNOB.y) < 110) t.ang = angle(w); },
      up() { t.ang = null; },
      move(w) {
        if (t.ang == null || !b.ptrDown) return; const a = angle(w); let d = a - t.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; t.ang = a; if (Math.abs(d) > 1.2) return;
        const f = G.clamp(z.f + d * 1.15, 88, 108); if (Math.floor(f * 2) !== Math.floor(z.f * 2)) tone(900, 0.02, 0.03, { type: 'square' }); if (f !== z.f) z.a += d; z.f = f;
      },
      update(dt) {
        const n = nearest(z); t.sT -= dt; t.tT -= dt; t.beat -= dt;
        if (t.sT <= 0) { t.sT = 0.11; const v = 0.075 * (1 - n.k); if (v > 0.004) hiss(0.2, v, rnd(1400, 3200), 'bandpass', 0.4); }
        if (n.k > 0.45 && t.beat <= 0) {
          if (n.id === 'nhac') { const q = SONGS[song].n[t.note++ % SONGS[song].n.length]; pluck(60 + q[0], 0.07 * n.k); t.beat = q[1] * 0.34; }
          else if (n.id === 'la') { tone(hz(72 + [0, 7, 3][t.note++ % 3]), 0.5, 0.05 * n.k, { send: 0.8 }); t.beat = 0.6; }
          else { G.sfx.blip(n.id === 'tin' ? 0.8 : 1.25); t.beat = rnd(0.1, 0.2); }
        }
        if (t.tT > 0) return; t.tT = 0.12; const el = document.getElementById('rdT'); if (!el) return;
        const lines = STN[n.id].lines; el.innerHTML = n.k < 0.08 ? '<i>rè rè rè...</i>' : `<b>${n.k > 0.6 ? STN[n.id].name : '???'} · ${z.f.toFixed(1)}</b>${fog(lines[Math.floor(z.st[n.id] * 10) % lines.length], n.k)}`;
        document.getElementById('rdK').disabled = n.k < 0.35;
        const x = document.getElementById('rdW').getContext('2d'); x.fillStyle = '#1d2a26'; x.fillRect(0, 0, 300, 64); x.strokeStyle = n.k > 0.6 ? '#9ff0a8' : '#e8c46a'; x.lineWidth = 2; x.beginPath();
        for (let i = 0; i <= 300; i += 4) { const y = 32 + Math.sin(i * 0.07 + G.time * 7) * 20 * n.k + (Math.random() - 0.5) * 50 * (1 - n.k); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke();
      },
      drawWorld(c) {
        const r = KNOB.r + 13, x = b.inst.ox + KNOB.x, y = b.inst.oy + KNOB.y, p = G.time * 1.4;
        if (t.ang != null) return; c.save(); c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 3; c.lineCap = 'round';
        for (const k of [0, Math.PI]) { c.beginPath(); c.arc(x, y, r, p + k, p + k + 1.5); c.stroke(); const e = p + k + 1.5, ex = x + Math.cos(e) * r, ey = y + Math.sin(e) * r; A.line(c, ex, ey, ex - Math.cos(e - 1) * 9, ey - Math.sin(e - 1) * 9); } c.restore();
      },
      abort() { tuning = null; },
    };
  };

  G.ITEMS.radio = {
    name: 'Radio cũ', base: 100000, draw: drawRadio, steps: true,
    make(o) {
      const r = o.rng, col = G.pick(RADIO_COL, r), cells = [];
      for (let y = DIAL.y; y < DIAL.y + DIAL.h; y += 7) for (let x = DIAL.x; x < DIAL.x + DIAL.w; x += 7) { const k = 0.72 + r() * 0.28; cells.push({ x, y, k, k0: k }); }
      const spots = G.shuffle([90.5, 94, 98, 101.5, 105.5], r), st = {}; ['nhac', 'tin', 'truyen', 'la'].forEach((id, i) => (st[id] = +(spots[i] + (r() - 0.5) * 1.2).toFixed(1)));
      return { color: col.hex, colorName: col.name, zones: [
        step({ id: 'wires', type: 'wires', task: 'wires', step: 1, label: 'Đứt dây loa', right: G.shuffle([0, 1, 2, 3], r), link: [-1, -1, -1, -1], heat: [0, 0, 0, 0], burnt: [0, 0, 0, 0], bbox: { ...BAY }, pin: { x: 250, y: 310 } }),
        step({ id: 'glass', type: 'glass', task: 'glass', step: 2, label: 'Mặt kính phủ bụi', cells, bbox: { ...DIAL }, pin: { x: 470, y: 236 } }),
        step({ id: 'tune', type: 'tune', task: 'tune', step: 3, label: 'Không bắt được đài', st, f: 88 + r() * 1.2, a: 0, station: null, bbox: { x: 480, y: 290, w: 170, h: 150 }, pin: { x: KNOB.x, y: KNOB.y } }),
      ] };
    },
  };

  // =====================================================================================================
  // 2. BROKEN VASE
  // =====================================================================================================
  const VASE_COL = [{ name: 'men ngọc', hex: '#a3c9b6', ink: '#2f5a63' }, { name: 'men trắng', hex: '#ece8dc', ink: '#2c4f9a' }, { name: 'men hổ phách', hex: '#c98a4a', ink: '#5a2c14' }, { name: 'men hồng đất', hex: '#dba392', ink: '#7a2f3a' }];
  function vasePath(c) {
    c.beginPath(); c.moveTo(322, 52); c.lineTo(438, 52); c.quadraticCurveTo(448, 66, 422, 80); c.bezierCurveTo(410, 128, 420, 150, 474, 178); c.bezierCurveTo(572, 230, 570, 356, 486, 432); c.quadraticCurveTo(466, 452, 458, 478); c.lineTo(302, 478); c.quadraticCurveTo(294, 452, 274, 432); c.bezierCurveTo(190, 356, 188, 230, 286, 178); c.bezierCurveTo(340, 150, 350, 128, 338, 80); c.quadraticCurveTo(312, 66, 322, 52); c.closePath();
  }
  const MB = { x: 288, y: 210, w: 184, h: 176 };
  const petal = (c, a, l, w) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -l * 0.35, -w * 0.7, -l * 0.8, 0, -l); c.bezierCurveTo(w * 0.7, -l * 0.8, w, -l * 0.35, 0, 0); c.fill(); c.restore(); };
  const MOTIF = (K.MOTIF = {
    sen: { name: 'Hoa sen', draw(c) { c.translate(92, 112); for (const [a, l, w] of [[-1.25, 66, 17], [1.25, 66, 17], [-0.82, 78, 19], [0.82, 78, 19], [-0.4, 86, 19], [0.4, 86, 19], [0, 92, 20]]) petal(c, a, l, w); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 3; for (const a of [-1.03, -0.61, -0.2, 0.2, 0.61, 1.03]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -80); c.stroke(); c.restore(); } c.globalCompositeOperation = 'source-over'; c.lineWidth = 7; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 10); c.quadraticCurveTo(s * 34, 34, s * 78, 20); c.stroke(); } c.beginPath(); c.moveTo(-34, 46); c.quadraticCurveTo(0, 34, 34, 46); c.stroke(); } },
    ca: { name: 'Cá chép', draw(c) { c.translate(92, 88); c.rotate(-0.18); c.beginPath(); c.moveTo(-70, 4); c.bezierCurveTo(-46, -44, 22, -42, 46, 0); c.bezierCurveTo(60, -30, 82, -40, 84, -36); c.bezierCurveTo(72, -10, 74, 16, 86, 40); c.bezierCurveTo(68, 40, 54, 24, 46, 8); c.bezierCurveTo(16, 44, -46, 42, -70, 4); c.fill(); c.beginPath(); c.moveTo(-26, -30); c.quadraticCurveTo(-4, -66, 26, -52); c.quadraticCurveTo(12, -42, 14, -24); c.fill(); c.beginPath(); c.moveTo(-14, 30); c.quadraticCurveTo(-14, 60, 14, 64); c.quadraticCurveTo(8, 44, 12, 28); c.fill(); c.globalCompositeOperation = 'destination-out'; A.circle(c, -46, -4, 5); c.fill(); c.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) { c.beginPath(); c.arc(-14 + i * 14, j * 13 + (i % 2) * 5 - 2, 7, -1.2, 1.2); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.lineWidth = 5; c.lineCap = 'round'; for (const y of [66, 78]) { c.beginPath(); c.moveTo(-70, y); c.quadraticCurveTo(-46, y - 12, -22, y); c.quadraticCurveTo(0, y + 10, 24, y); c.stroke(); } } },
    truc: { name: 'Cành trúc', draw(c) { c.lineCap = 'round'; c.lineWidth = 9; for (const [x, y0, y1, k] of [[62, 170, 8, 6], [118, 172, 34, -5]]) for (let y = y0; y > y1; y -= 38) { c.beginPath(); c.moveTo(x + (y0 - y) * k * 0.012, y); c.lineTo(x + (y0 - y + 31) * k * 0.012, y - 31); c.stroke(); } const leaf = (x, y, a, l) => { c.save(); c.translate(x, y); petal(c, a, l, 9); c.restore(); }; for (const [x, y] of [[64, 58], [66, 122], [116, 70], [114, 134]]) { leaf(x, y, 1.05, 48); leaf(x, y, 1.65, 44); leaf(x, y, -1.15, 48); leaf(x, y, -1.8, 38); } } },
  });
  const shapes = {};
  const motifCv = k => { if (!shapes[k]) { const cv = A.makeCanvas(MB.w * 2, MB.h * 2), x = cv.getContext('2d'); x.scale(2, 2); x.fillStyle = x.strokeStyle = '#000'; MOTIF[k].draw(x); shapes[k] = cv; } return shapes[k]; };
  const inkOf = it => (VASE_COL.find(v => v.hex === it.color) || VASE_COL[0]).ink;
  // the painted motif: only what the sponge has covered shows
  const tmpM = {};
  function inked(z, hex, plate) {
    const cv = (tmpM.cv ||= A.makeCanvas(MB.w * 2, MB.h * 2)), x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = hex;
    z.cells.forEach(q => { if (q.p > 0.02) { x.globalAlpha = Math.min(1, q.p); x.beginPath(); x.arc((q.x - MB.x + 5) * 2, (q.y - MB.y + 5) * 2, 17, 0, 7); x.fill(); } }); x.globalAlpha = 1;
    if (!plate) { x.globalCompositeOperation = 'destination-in'; x.drawImage(motifCv(z.motif), 0, 0); }
    return cv;
  }
  const caches = new WeakMap();
  function vaseCanvas(it) {
    const st = it.zones.find(z => z.type === 'stencil'), pin = st && st.motif ? st.cells.reduce((a, q) => a + q.p, 0).toFixed(1) + st.motif : '', sig = it.color + pin;
    let e = caches.get(it); if (e && e.sig === sig) return e.cv;
    if (!e) { e = { cv: A.makeCanvas(1520, 1040) }; caches.set(it, e); } e.sig = sig;
    const x = e.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1520, 1040); x.setTransform(2, 0, 0, 2, 0, 0);
    x.save(); vasePath(x); x.clip(); x.fillStyle = it.color; x.fillRect(180, 40, 400, 450);
    const q = G.rng(21); x.strokeStyle = 'rgba(60,50,40,.10)'; x.lineWidth = 0.8; for (let i = 0; i < 60; i++) { let px = 190 + q() * 380, py = 60 + q() * 410; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (q() - 0.5) * 34; py += (q() - 0.5) * 34; x.lineTo(px, py); } x.stroke(); }
    // painted bands
    const ink = inkOf(it); x.strokeStyle = G.rgba(ink, 0.75); for (const [y, w, l] of [[98, 60, 3], [106, 60, 1.4], [436, 130, 1.4], [446, 130, 4]]) { x.lineWidth = l; x.beginPath(); x.ellipse(380, y - 8, w + 40, 10, 0, 0.1, Math.PI - 0.1); x.stroke(); }
    x.fillStyle = G.rgba(ink, 0.6); for (let i = -4; i <= 4; i++) { x.save(); x.translate(380 + i * 34, 196 - Math.abs(i) * -4); petal(x, Math.PI, 16, 7); x.restore(); }
    if (st) { x.globalAlpha = 0.13; x.fillStyle = ink; x.drawImage(motifCv(st.old), MB.x, MB.y, MB.w, MB.h); x.globalAlpha = 1; if (st.motif) x.drawImage(inked(st, ink), MB.x, MB.y, MB.w, MB.h); }
    const g = x.createLinearGradient(210, 0, 552, 0); g.addColorStop(0, 'rgba(30,20,15,.42)'); g.addColorStop(0.22, 'rgba(255,255,255,.12)'); g.addColorStop(0.36, 'rgba(255,255,255,.3)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,20,15,.48)'); x.fillStyle = g; x.fillRect(180, 40, 400, 450);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(292, 262, 9, 46, 0.22, 0, 7); x.fill(); x.restore();
    vasePath(x); x.strokeStyle = 'rgba(50,35,25,.5)'; x.lineWidth = 2.4; x.stroke();
    x.fillStyle = 'rgba(40,25,18,.75)'; x.beginPath(); x.ellipse(380, 55, 54, 7, 0, 0, 7); x.fill();
    return e.cv;
  }
  const poly = (c, pts) => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  let holding = null;
  function drawVaseShadow(c) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(388, 482, 128, 16, 0, 0, 7); c.fill(); }
  function vaseZones(c, it) {
    const cv = vaseCanvas(it), sh = it.zones.find(z => z.type === 'shards'), go = it.zones.find(z => z.type === 'gold'), P = sh ? sh.pieces : [], loose = P.filter(p => !p.home);
    c.save(); if (loose.length) { c.beginPath(); c.rect(0, 0, 760, 520); loose.forEach(p => poly(c, p.pts)); c.clip('evenodd'); } c.drawImage(cv, 0, 0, 760, 520); c.restore();
    if (loose.length) { c.save(); c.beginPath(); loose.forEach(p => poly(c, p.pts)); const g = c.createRadialGradient(400, 290, 20, 400, 290, 150); g.addColorStop(0, '#2a1b14'); g.addColorStop(1, '#4a3428'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,245,230,.5)'; c.lineWidth = 2; c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(40,25,18,.7)'; c.lineWidth = 1.6; c.lineJoin = 'round'; P.filter(p => p.home).forEach(p => { c.beginPath(); poly(c, p.pts); c.stroke(); });
    if (go) {
      const on = go.cells.map(q => q.g); c.lineCap = c.lineJoin = 'round';
      const path = () => { c.beginPath(); go.cells.forEach((q, i) => { if (!on[i]) return; if (i && on[i - 1] && go.cells[i - 1].l === q.l) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y); if (!(on[i + 1] && go.cells[i + 1].l === q.l)) c.lineTo(q.x + 0.1, q.y); }); };
      path(); c.strokeStyle = 'rgba(70,35,5,.45)'; c.lineWidth = 8.5; c.stroke(); c.strokeStyle = '#c98f2c'; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = '#ffe59a'; c.lineWidth = 2.2; c.stroke();
      go.blobs.forEach(q => { c.fillStyle = '#c98f2c'; A.circle(c, q.x, q.y, 3.6); c.fill(); c.fillStyle = '#ffe59a'; A.circle(c, q.x - 1, q.y - 1, 1.3); c.fill(); });
      if (go.done) { const i = Math.floor(G.time * 26) % (go.cells.length + 60), q = go.cells[i]; if (q && q.g) { c.fillStyle = 'rgba(255,255,240,.95)'; A.circle(c, q.x, q.y, 3.4); c.fill(); } }
    }
    loose.slice().sort((a, b) => (a === holding) - (b === holding)).forEach(p => {
      const up = p === holding ? 6 : 0;
      c.save(); c.translate(p.cx + p.dx, p.cy + p.dy - up); c.rotate(p.rot); c.translate(-p.cx, -p.cy);
      c.save(); c.translate(3 + up / 2, 5 + up); c.beginPath(); poly(c, p.pts); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); c.restore();
      c.beginPath(); poly(c, p.pts); c.fillStyle = '#efe3d0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#c9a88a'; c.stroke();
      c.save(); c.beginPath(); poly(c, p.pts); c.clip(); c.drawImage(cv, 0, 0, 760, 520); c.restore(); c.restore();
    });
  }

  // ---- shards: drag every piece back to its own gap
  T.shards = (b, z) => {
    const t = { fin: 0, off: null }; const left = () => z.pieces.filter(p => !p.home).length;
    return {
      z,
      begin() { holding = null; b.focusRect(b.inst.ox + 20, b.inst.oy + 30, 720, 460, { min: 1.1, max: 1.35 }); b.hint('<b>Ghép mảnh vỡ</b><br>Kéo từng mảnh về đúng <b>chỗ khuyết</b> trên thân bình. Khớp cạnh là mảnh tự hít vào.'); },
      down(w) { const L = b.L(w); let best = null, bd = 62; z.pieces.forEach(p => { if (p.home) return; const d = Math.hypot(L.x - p.cx - p.dx, L.y - p.cy - p.dy); if (d < bd) { bd = d; best = p; } }); if (!best) return; holding = best; t.off = { x: best.dx - L.x, y: best.dy - L.y }; G.sfx.pop(); },
      move(w) { if (!holding || !b.ptrDown) return; const L = b.L(w); holding.dx = L.x + t.off.x; holding.dy = L.y + t.off.y; },
      up() {
        const p = holding; holding = null; if (!p) return; const d = Math.hypot(p.dx, p.dy);
        if (d < 26) { p.home = true; p.dx = p.dy = p.rot = 0; clink(); for (let k = 0; k < 3; k++) b.spawn({ x: b.inst.ox + p.cx + rnd(-26, 26), y: b.inst.oy + p.cy + rnd(-20, 20), vx: 0, vy: -8, life: 0.6, r: 2.6, kind: 'star' }); if (!left()) t.fin = 0.55; }
        else { tone(320, 0.08, 0.06, { type: 'triangle' }); if (d < 110) { z.miss = (z.miss || 0) + 1; if (z.miss === 1) G.ui.toast('Chưa khớp. Nhìn hình dáng cạnh vỡ rồi thử chỗ khuyết khác.'); } }
      },
      update(dt) { if (holding) { const near = Math.hypot(holding.dx, holding.dy) < 130; holding.rot += ((near ? 0 : holding.rot0) - holding.rot) * Math.min(1, dt * 9); } if (t.fin && (t.fin -= dt) <= 0) { t.fin = 0; b.finishTask(100 - 5 * Math.min(8, z.miss || 0), 'Bình lại nguyên hình rồi.'); } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Mảnh đã ghép', 1 - left() / z.pieces.length, '#8fb8c9'); },
      abort() { holding = null; },
    };
  };

  // ---- gold: follow the cracks with a fine brush
  T.gold = (b, z) => {
    const t = { last: null, sT: 0, fin: false }, cov = () => z.cells.filter(q => q.g).length / z.cells.length;
    const finish = () => { if (t.fin) return; t.fin = true; const k = cov(); if (k > 0.95) z.cells.forEach(q => (q.g = 1)); b.finishTask(Math.min(1, k * 1.02) * 100 - Math.min(20, z.blobs.length * 1.5), z.blobs.length > 4 ? 'Vàng hơi lem ra ngoài.' : 'Vết nứt thành đường vàng, đẹp hơn cả lúc chưa vỡ.'); };
    const tr = G.mkTray(b, () => [{ k: 'gold', name: 'Bút nhũ vàng', sub: 'đi theo vết nứt', art: c => G.TOOLART.paintbrush(c, '#f0c04a') }], { right: () => '<button class="primary" id="auDone">Xong</button>', after: el => (el.querySelector('#auDone').onclick = finish) });
    function dab(L, w) {
      let dm = 99, hit = 0; z.cells.forEach(q => { const d = Math.hypot(q.x - L.x, q.y - L.y); if (d < dm) dm = d; if (d < 9 && !q.g) { q.g = 1; hit++; } });
      if (dm > 20 && z.blobs.length < 14 && (!t.bl || Math.hypot(L.x - t.bl.x, L.y - t.bl.y) > 26)) { t.bl = L; z.blobs.push({ x: L.x, y: L.y }); }
      if (hit && G.time - t.sT > 0.07) { t.sT = G.time; tone(1400 + cov() * 1500, 0.12, 0.025, { send: 0.5 }); b.spawn({ x: w.x + rnd(-5, 5), y: w.y + rnd(-5, 5), vx: 0, vy: 12, life: 0.7, r: 1.8, kind: 'star' }); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + 262, b.inst.oy + 176, 280, 244, { max: 2.1 }); b.hint('<b>Hàn vàng</b><br>Người xưa không giấu vết vỡ mà tô vàng lên đó. Giữ chuột, <b>đi bút theo các đường nứt</b>. Ra ngoài nhiều sẽ bị lem.'); tr.render(); },
      down(w) { if (tr.need()) { t.last = w; } }, up() { t.last = null; },
      move(w) { if (!b.ptrDown || !t.last || !tr.held) return; const a = b.L(t.last), e = b.L(w), n = Math.max(1, Math.ceil(Math.hypot(e.x - a.x, e.y - a.y) / 6)); for (let i = 1; i <= n; i++) dab({ x: G.lerp(a.x, e.x, i / n), y: G.lerp(a.y, e.y, i / n) }, w); t.last = w; },
      update() { if (!b.ptrDown && cov() >= 0.985) finish(); },
      drawWorld(c) { if (cov() > 0.985) return; c.save(); c.translate(b.inst.ox, b.inst.oy); c.fillStyle = `rgba(255,226,140,${0.55 + Math.sin(G.time * 5) * 0.25})`; z.cells.forEach((q, i) => { if (!q.g && i % 3 === 0) { A.circle(c, q.x, q.y, 1.9); c.fill(); } }); c.restore(); },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Đường vàng', cov(), '#e0b040'); tr.cursor(c); },
    };
  };

  // ---- stencil: choose a pattern, dab the ink, peel the paper off
  const inkCov = (K.inkCov = z => z.cells.filter(q => q.p >= 0.85).length / z.cells.length);
  let plate = null;
  T.stencil = (b, z) => {
    const t = { last: null, sT: 0, peel: 0 };
    const icon = k => c => { c.fillStyle = '#f4ecd8'; A.rr(c, -36, -74, 72, 70, 5); c.fill(); c.strokeStyle = '#b99a6a'; c.lineWidth = 1.5; c.stroke(); c.drawImage(motifCv(k), -32, -70, 64, 61); };
    const tr = G.mkTray(b, () => z.motif ? [{ k: 'sponge', name: 'Bông chấm màu', sub: 'chấm kín khuôn', art: c => G.TOOLART.sponge(c, inkOf(b.inst)) }] : Object.entries(MOTIF).map(([k, m]) => ({ k, name: m.name, sub: 'khuôn giấy', art: icon(k) })), {
      onPick(k) { if (!MOTIF[k]) return; z.motif = k; plate = { z, y: -120, k: 0 }; G.sfx.whoosh(); tr.held = 'sponge'; setTimeout(() => { if (b.task && b.task.z === z) { tr.held = 'sponge'; tr.render(); } }, 0); b.hint('<b>Chấm màu qua khuôn</b><br>Giữ chuột rồi rê <b>bông</b> cho màu phủ kín khuôn giấy. Kín rồi thì khuôn tự gỡ ra.'); return false; },
      right: () => (z.motif ? '<button id="stBack">Đổi khuôn</button><button class="primary" id="stDone">Gỡ khuôn</button>' : ''),
      after: el => { const x = el.querySelector('#stBack'), y = el.querySelector('#stDone'); if (x) x.onclick = () => { if (t.peel) return; z.motif = null; z.cells.forEach(q => (q.p = 0)); plate = null; tr.held = null; tr.render(); ask(); }; if (y) y.onclick = lift; },
    });
    const ask = () => b.hint('<b>Vẽ lại hoa văn</b><br>Hoa văn cũ chỉ còn vệt mờ. Chọn một <b>khuôn giấy</b> trên khay.');
    function lift() { if (t.peel || !z.motif) return; t.peel = 0.8; hiss(0.4, 0.07, 3800, 'highpass'); }
    return {
      z, hideCursor: () => !!(z.motif && tr.held),
      begin() { z.motif = null; z.cells.forEach(q => (q.p = 0)); plate = null; b.focusRect(b.inst.ox + MB.x - 40, b.inst.oy + MB.y - 30, MB.w + 80, MB.h + 60, { max: 2.2 }); ask(); tr.render(); },
      down(w) { if (z.motif && tr.need()) { t.last = w; this.move(w); } else if (!z.motif) tr.need(); }, up() { t.last = null; },
      move(w) {
        if (!b.ptrDown || !t.last || !z.motif || t.peel) return; const L = b.L(w), d = Math.min(20, Math.hypot(w.x - t.last.x, w.y - t.last.y) + 1); t.last = w;
        z.cells.forEach(q => { const r = Math.hypot(q.x + 5 - L.x, q.y + 5 - L.y); if (r < 25) q.p = Math.min(1, q.p + 0.075 * d * (1 - r / 32)); });
        if (G.time - t.sT > 0.12) { t.sT = G.time; hiss(0.07, 0.09, 500, 'lowpass'); }
      },
      update(dt) {
        if (plate) plate.y += (0 - plate.y) * Math.min(1, dt * 9);
        if (z.motif && !t.peel && !b.ptrDown && inkCov(z) >= 0.97) lift();
        if (t.peel) { t.peel -= dt; if (plate) plate.k = 1 - Math.max(0, t.peel) / 0.8; if (t.peel <= 0) { t.peel = 0; plate = null; const k = inkCov(z); if (k > 0.95) z.cells.forEach(q => (q.p = 1)); caches.delete(b.inst); clink(); b.finishTask(k * 102, `Bình có hoa văn ${MOTIF[z.motif].name.toLowerCase()}.`); } }
      },
      drawWorld(c) {
        if (!plate || !z.motif) return; const k = plate.k;
        c.save(); c.translate(b.inst.ox + MB.x + MB.w / 2, b.inst.oy + MB.y + MB.h + plate.y); c.rotate(k * -0.5); c.translate(k * 60, -k * 190); c.globalAlpha = 1 - k * k; c.translate(-MB.w / 2, -MB.h);
        const cv = (tmpM.pl ||= A.makeCanvas(MB.w * 2 + 40, MB.h * 2 + 40)), x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, cv.width, cv.height); x.globalAlpha = 0.75; x.drawImage(inked(z, inkOf(b.inst), true), 20, 20); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.drawImage(motifCv(z.motif), 20, 20);
        c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.drawImage(cv, -10, -10, MB.w + 20, MB.h + 20); c.restore();
      },
      drawScreen(c) { if (z.motif) { T.meter(c, 1036, 104, 220, 'Màu đã phủ', inkCov(z), inkOf(b.inst)); tr.cursor(c); } },
      abort() { plate = null; if (!z.done) { z.motif = null; z.cells.forEach(q => (q.p = 0)); } },
    };
  };

  const SLOT = [[112, 128, 0.7], [662, 116, -0.6], [672, 300, 0.9], [96, 330, -0.8], [642, 452, 0.5]];
  function scatter(z, r) { const s = G.shuffle(SLOT, r); z.pieces.forEach((p, i) => { p.home = false; p.dx = s[i][0] - p.cx; p.dy = s[i][1] - p.cy; p.rot = p.rot0 = s[i][2]; }); }
  G.ITEMS.vase = {
    name: 'Bình gốm vỡ', base: 105000, draw: drawVaseShadow, steps: true,
    make(o) {
      const r = o.rng, col = G.pick(VASE_COL, r), j = (x, y, k = 12) => [x + (r() - 0.5) * k * 2, y + (r() - 0.5) * k * 2];
      const Q = [j(326, 218), j(420, 202), j(506, 250), j(520, 332, 8), j(452, 398), j(346, 388), j(276, 306, 8)], C = j(402, 296, 14);
      const jag = (a, b) => { const m = [], n = 3, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (let i = 1; i < n; i++) { const k = i / n, h = (i % 2 ? 1 : -1) * (4 + r() * 6); m.push([a[0] + dx * k - dy / l * h, a[1] + dy * k + dx / l * h]); } return [a, ...m, b]; };
      const ring = Q.map((q, i) => jag(q, Q[(i + 1) % 7])), sp = {}; [0, 1, 2, 4, 5].forEach(i => (sp[i] = jag(C, Q[i])));
      const part = (a, rs, b) => { const out = sp[a].slice(); rs.forEach(i => out.push(...ring[i].slice(1))); out.push(...sp[b].slice(1, -1).reverse()); return out; };
      const pieces = [part(0, [0], 1), part(1, [1], 2), part(2, [2, 3], 4), part(4, [4], 5), part(5, [5, 6], 0)].map(pts => ({ pts, cx: pts.reduce((s, p) => s + p[0], 0) / pts.length, cy: pts.reduce((s, p) => s + p[1], 0) / pts.length }));
      const cells = []; [...ring, ...Object.values(sp)].forEach((l, i) => G.resample(l, 7).forEach(p => cells.push({ x: p.x, y: p.y, l: i, g: 0 })));
      const mc = []; for (let y = MB.y; y < MB.y + MB.h; y += 11) for (let x = MB.x; x < MB.x + MB.w; x += 11) mc.push({ x, y, p: 0 });
      const zs = step({ id: 'shards', type: 'shards', task: 'shards', step: 1, label: 'Vỡ thành nhiều mảnh', pieces, bbox: { x: 260, y: 190, w: 280, h: 220 }, pin: { x: 300, y: 250 } }); scatter(zs, r);
      return { color: col.hex, colorName: col.name, zones: [zs,
        step({ id: 'gold', type: 'gold', task: 'gold', step: 2, label: 'Đường nứt còn lộ', cells, blobs: [], bbox: { x: 260, y: 190, w: 280, h: 220 }, pin: { x: 470, y: 330 } }),
        step({ id: 'stencil', type: 'stencil', task: 'stencil', step: 3, label: 'Hoa văn phai mất', cells: mc, motif: null, old: G.pick(Object.keys(MOTIF), r), bbox: { ...MB }, pin: { x: 380, y: 420 } }),
      ] };
    },
  };

  // =====================================================================================================
  // 3. MUSIC BOX
  // =====================================================================================================
  const BOX_COL = [{ name: 'gỗ hồng', hex: '#a4593f', v: '#7a2338' }, { name: 'gỗ óc chó', hex: '#6f4a30', v: '#2f5a55' }, { name: 'sơn xanh', hex: '#5f86a6', v: '#8a3a4a' }, { name: 'sơn kem', hex: '#dcc8a4', v: '#4a5a86' }];
  const PLATE = { x: 146, y: 232, w: 306, h: 200 }, KEY = { x: 668, y: 330 }, COMB = { x: 178, y: 422, gap: 33, top: 386, amp: 13 }, NOTE = [72, 74, 76, 77, 79, 81, 83, 84];
  function gear(c, x, y, r, a, col = '#d9a93e') {
    const n = Math.round(r / 3.4), ro = r + 3.5, ri = r - 4;
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.3)'; A.circle(c, 2, 4, r); c.fill(); c.rotate(a);
    c.beginPath(); for (let i = 0; i < n; i++) { const s = TAU / n, q = i * s; [[ri, 0], [ro, 0.18], [ro, 0.5], [ri, 0.68]].forEach(([R, k], m) => { const px = Math.cos(q + s * k) * R, py = Math.sin(q + s * k) * R; i || m ? c.lineTo(px, py) : c.moveTo(px, py); }); } c.closePath();
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, G.mixHex(col, '#ffffff', 0.45)); g.addColorStop(1, G.mixHex(col, '#5a3408', 0.4)); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(70,40,5,.6)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = 'rgba(60,35,10,.55)'; for (let i = 0; i < 4; i++) { const q = i * TAU / 4; A.circle(c, Math.cos(q) * r * 0.5, Math.sin(q) * r * 0.5, r * 0.19); c.fill(); }
    c.fillStyle = '#8a6420'; A.circle(c, 0, 0, 7); c.fill(); c.fillStyle = '#f5dc98'; A.circle(c, -1.5, -1.5, 3); c.fill(); c.restore();
  }
  function drawBox(c, it) {
    const v = (BOX_COL.find(b => b.hex === it.color) || BOX_COL[0]).v;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(390, 488, 290, 18, 0, 0, 7); c.fill();
    // lid, open behind, with an oval mirror
    wood(c, 124, 18, 512, 196, 20, it.color); c.strokeStyle = 'rgba(40,20,10,.5)'; c.lineWidth = 2.5; A.rr(c, 124, 18, 512, 196, 20); c.stroke();
    c.fillStyle = v; A.rr(c, 146, 38, 468, 160, 12); c.fill(); c.strokeStyle = 'rgba(255,230,190,.12)'; c.lineWidth = 1.2; for (let x = 160; x < 740; x += 26) { c.save(); A.rr(c, 146, 38, 468, 160, 12); c.clip(); A.line(c, x, 38, x - 130, 198); A.line(c, x - 130, 38, x, 198); c.restore(); }
    const mg = c.createLinearGradient(270, 50, 490, 190); mg.addColorStop(0, '#eef6f8'); mg.addColorStop(0.45, '#a9c4cc'); mg.addColorStop(0.55, '#e2eef1'); mg.addColorStop(1, '#8fabb5'); c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(380, 118, 122, 70, 0, 0, 7); c.fill(); c.fillStyle = mg; c.beginPath(); c.ellipse(380, 118, 112, 60, 0, 0, 7); c.fill();
    // body
    wood(c, 106, 206, 548, 272, 22, it.color); c.strokeStyle = 'rgba(40,20,10,.5)'; c.lineWidth = 2.5; A.rr(c, 106, 206, 548, 272, 22); c.stroke();
    c.fillStyle = v; A.rr(c, 130, 218, 500, 226, 12); c.fill(); const sg = c.createLinearGradient(0, 218, 0, 262); sg.addColorStop(0, 'rgba(0,0,0,.4)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(130, 218, 500, 44);
    c.fillStyle = '#e8c06a'; for (const x of [250, 380, 510]) { c.save(); c.translate(x, 462); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -6, 3, 5, 0, 0, 7); c.fill(); } c.restore(); }
    // brass plate of the movement
    const g = c.createLinearGradient(PLATE.x, PLATE.y, PLATE.x + PLATE.w, PLATE.y + PLATE.h); g.addColorStop(0, '#cfae6a'); g.addColorStop(0.5, '#a9843f'); g.addColorStop(1, '#80602a'); c.fillStyle = g; A.rr(c, PLATE.x, PLATE.y, PLATE.w, PLATE.h, 10); c.fill(); c.strokeStyle = 'rgba(50,30,5,.6)'; c.lineWidth = 2; c.stroke();
    for (const [x, y] of [[158, 244], [440, 244], [158, 420], [440, 420]]) { c.fillStyle = '#e8d3a0'; A.circle(c, x, y, 5); c.fill(); c.strokeStyle = '#6a4a18'; c.lineWidth = 1.4; A.line(c, x - 3, y - 3, x + 3, y + 3); }
  }
  let dance = null; // {z, t}: while the finished box plays
  function dancer(c, x, y, a) {
    const w = Math.cos(a), hue = '#f7d9e0';
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 60, 48, 12, 0, 0, 7); c.fill(); const g = c.createLinearGradient(0, 44, 0, 66); g.addColorStop(0, '#f5dc98'); g.addColorStop(1, '#b0843a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 54, 46, 12, 0, 0, 7); c.fill();
    c.lineCap = 'round'; c.strokeStyle = '#f0c8a6'; c.lineWidth = 5; A.line(c, 0, 14, 0, 50); A.line(c, 2 * w, 14, 16 * w, 34); A.line(c, 16 * w, 34, 3 * w, 40);
    c.fillStyle = hue; c.beginPath(); c.ellipse(0, 10, 32, 9 + Math.abs(w) * 3, w * 0.06, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 7, 26, 6, 0, 0, 7); c.fill(); c.fillStyle = '#e88aa0'; A.rr(c, -7 - Math.abs(w) * 2, -22, 14 + Math.abs(w) * 4, 30, 6); c.fill();
    c.strokeStyle = '#f0c8a6'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-6, -18); c.quadraticCurveTo(-26 * Math.abs(w) - 6, -40, -5, -62); c.stroke(); c.beginPath(); c.moveTo(6, -18); c.quadraticCurveTo(26 * Math.abs(w) + 6, -40, 5, -62); c.stroke();
    c.fillStyle = '#f0c8a6'; A.circle(c, 0, -34, 10); c.fill(); c.fillStyle = '#5a3020'; c.beginPath(); c.arc(0, -36, 10.5, Math.PI, 0); c.fill(); A.circle(c, 0, -48, 5); c.fill();
    if (w > 0) { c.fillStyle = '#3a2418'; A.circle(c, -3.6 * w, -33, 1.3); c.fill(); A.circle(c, 3.6 * w, -33, 1.3); c.fill(); c.strokeStyle = '#c9566a'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -31, 3, 0.4, Math.PI - 0.4); c.stroke(); }
    c.restore();
  }
  function drawKey(c, a) {
    c.save(); c.fillStyle = '#a9843f'; c.fillRect(648, KEY.y - 6, 14, 12); c.translate(KEY.x + 12, KEY.y); c.rotate(a);
    const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#f5dc98'); g.addColorStop(1, '#a87a2c'); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(3, 5, 38, 15, 0, 0, 7); c.fill(); c.fillStyle = g; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 20, 0, 19, 14, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,40,5,.5)'; c.lineWidth = 1.5; c.stroke(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#6a4a18'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 21, 0, 9, 6, 0, 0, 7); c.fill(); } c.fillStyle = '#e8c06a'; A.circle(c, 0, 0, 8); c.fill(); c.restore();
  }
  function boxZones(c, it) {
    const z = t => it.zones.find(q => q.type === t), ge = z('gears'), co = z('comb') || { done: true, teeth: Array.from({ length: 8 }, () => ({ off: 0 })) }, wi = z('wind'), playing = dance && dance.z === wi;
    const run = playing || (ge && ge.spin > 0) ? G.time * 1.7 : 0;
    if (ge) {
      ge.pegs.forEach(p => { c.fillStyle = '#4a3010'; A.circle(c, p.x, p.y, 7); c.fill(); c.fillStyle = '#f0dca8'; A.circle(c, p.x, p.y, 4.5); c.fill(); if (!ge.done) { c.strokeStyle = 'rgba(60,35,5,.35)'; c.lineWidth = 1.5; c.setLineDash([4, 4]); A.circle(c, p.x, p.y, p.r); c.stroke(); c.setLineDash([]); } });
      ge.gears.slice().sort((a, b) => (a === holding) - (b === holding)).forEach(g => { const p = g.peg >= 0 ? ge.pegs[g.peg] : null; gear(c, p ? p.x : g.x, p ? p.y : g.y - (g === holding ? 6 : 0), g.r, p ? run * (g.peg % 2 ? -1 : 1) * 40 / g.r + (g.peg % 2 ? 0.1 : 0) : g.r, g.col); });
    }
    if (co) {
      c.fillStyle = '#6f7880'; A.rr(c, COMB.x - 18, COMB.y - 6, COMB.gap * 7 + 36, 15, 4); c.fill();
      if (combing === co) { c.strokeStyle = 'rgba(255,240,190,.95)'; c.lineWidth = 1.4; c.setLineDash([5, 4]); A.line(c, COMB.x - 16, COMB.top, COMB.x + COMB.gap * 7 + 16, COMB.top); c.setLineDash([]); }
      co.teeth.forEach((q, i) => {
        const x = COMB.x + i * COMB.gap, y = COMB.top + q.off * COMB.amp, s = q.shake > 0 ? Math.sin(G.time * 90) * q.shake * 3 : 0, ok = Math.abs(q.off) < 0.13;
        const g = c.createLinearGradient(x - 8, 0, x + 8, 0); g.addColorStop(0, '#f2f5f7'); g.addColorStop(1, '#8f99a2'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 8, COMB.y); c.lineTo(x - 6 + s, y); c.lineTo(x + 6 + s, y); c.lineTo(x + 8, COMB.y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,40,50,.5)'; c.lineWidth = 1; c.stroke();
        if (combing === co) { c.fillStyle = ok ? '#5fc07a' : '#e06a4a'; A.circle(c, x, COMB.y + 1, 3.4); c.fill(); }
      });
    }
    const da = playing ? G.time * 3 : 0.35; dancer(c, 542, 344, da); if (playing) { c.save(); c.globalAlpha = 0.35; c.translate(380, 134); c.scale(0.6, 0.6); dancer(c, 0, 0, da + Math.PI); c.restore(); }
    drawKey(c, wi ? wi.ka : 0);
    if (playing) for (let i = 0; i < 6; i++) { const p = (G.time * 0.4 + i / 6) % 1; c.save(); c.globalAlpha = Math.sin(p * Math.PI); c.fillStyle = ['#ffe59a', '#ffc4d4', '#c9ecff'][i % 3]; c.font = `800 26px ${G.FONT}`; c.fillText(i % 2 ? '♪' : '♫', 150 + i * 90 + Math.sin(G.time * 2 + i) * 14, 220 - p * 190); c.restore(); }
  }

  // ---- gears: only the right size meshes with its neighbours
  T.gears = (b, z) => {
    const t = { fin: 0, off: null };
    return {
      z,
      begin() { holding = null; b.focusRect(b.inst.ox + 130, b.inst.oy + 60, 630, 420, { min: 1.2, max: 1.45 }); b.hint('<b>Lắp bánh răng</b><br>Ba bánh to nhỏ khác nhau. Kéo từng bánh vào trục sao cho <b>răng vừa khít</b> với bánh bên cạnh. Vòng nét đứt là cỡ bánh cũ.'); },
      down(w) { const L = b.L(w); const g = z.gears.filter(q => q.peg < 0).sort((p, q) => Math.hypot(L.x - p.x, L.y - p.y) - Math.hypot(L.x - q.x, L.y - q.y))[0]; if (!g || Math.hypot(L.x - g.x, L.y - g.y) > g.r + 14) return; holding = g; t.off = { x: g.x - L.x, y: g.y - L.y }; G.sfx.pop(); },
      move(w) { if (!holding || !b.ptrDown) return; const L = b.L(w); holding.x = L.x + t.off.x; holding.y = L.y + t.off.y; },
      up() {
        const g = holding; holding = null; if (!g) return; const i = z.pegs.findIndex((p, k) => Math.hypot(p.x - g.x, p.y - g.y) < 30 && !z.gears.some(q => q.peg === k)); if (i < 0) return;
        if (Math.abs(z.pegs[i].r - g.r) < 1) { g.peg = i; clink(); clunk(); b.spawn({ x: b.inst.ox + z.pegs[i].x, y: b.inst.oy + z.pegs[i].y, vx: 0, vy: 0, life: 0.5, r: g.r * 0.8, kind: 'ring', col: '#ffe08a' }); if (z.gears.every(q => q.peg >= 0)) { t.fin = 1.3; z.spin = 1; } }
        else { z.miss = (z.miss || 0) + 1; clunk(); G.ui.toast(g.r > z.pegs[i].r ? 'Bánh này <b>to quá</b>, răng cấn vào nhau.' : 'Bánh này <b>nhỏ quá</b>, răng không chạm tới bánh bên cạnh.', 'warn'); g.x = g.hx; g.y = g.hy; }
      },
      update(dt) { if (t.fin) { if (Math.random() < 0.2) tone(rnd(1000, 1300), 0.03, 0.03, { type: 'square' }); t.fin -= dt; if (t.fin <= 0) { t.fin = 0; z.spin = 0; b.finishTask(100 - 8 * Math.min(6, z.miss || 0), 'Ba bánh răng quay êm.'); } } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Bánh răng', z.gears.filter(g => g.peg >= 0).length / 3, '#d9a93e'); },
      abort() { holding = null; z.spin = 0; },
    };
  };

  // ---- comb: bend the crooked teeth back to the line; you can hear them come into tune
  let combing = null;
  T.comb = (b, z) => {
    const t = { i: -1, last: 0, fin: 0 }, good = q => Math.abs(q.off) < 0.13, all = () => z.teeth.every(good);
    const ring = i => { const q = z.teeth[i]; pluck(NOTE[i], 0.12, 0, q.off * 1.3); q.shake = 1; };
    const finish = () => { if (t.fin) return; t.fin = 1.1; z.teeth.forEach((q, i) => setTimeout(() => { if (combing === z) ring(i); }, i * 110)); };
    return {
      z,
      begin() { combing = z; b.focusRect(b.inst.ox + COMB.x - 26, b.inst.oy + COMB.top - 34, COMB.gap * 7 + 52, 90, { max: 3.2 }); b.hint('<b>Nắn lược thép</b><br>Mỗi răng là một nốt. Răng cong thì nốt bị lạc. Kéo răng lên xuống cho đầu răng <b>chạm vạch vàng</b>, nghe trong là đúng.'); b.toolbar('<button id="cbAll">Nghe thử cả hàng</button><button class="primary" id="cbDone">Xong</button>'); document.getElementById('cbAll').onclick = () => z.teeth.forEach((q, i) => setTimeout(() => { if (combing === z) ring(i); }, i * 150)); document.getElementById('cbDone').onclick = finish; },
      down(w) { const L = b.L(w), i = Math.round((L.x - COMB.x) / COMB.gap); if (i < 0 || i > 7 || Math.abs(L.x - COMB.x - i * COMB.gap) > 14 || L.y < COMB.top - 30 || L.y > COMB.y + 14) return; t.i = i; t.y = L.y; t.o = z.teeth[i].off; ring(i); },
      move(w) { if (t.i < 0 || !b.ptrDown) return; const q = z.teeth[t.i], was = good(q); q.off = G.clamp(t.o + (b.L(w).y - t.y) / COMB.amp, -1.5, 1.5); if (G.time - t.last > 0.16) { t.last = G.time; ring(t.i); } if (!was && good(q)) { clink(); b.spawn({ x: b.inst.ox + COMB.x + t.i * COMB.gap, y: b.inst.oy + COMB.top, vx: 0, vy: -6, life: 0.6, r: 2.4, kind: 'star' }); } },
      up() { if (t.i >= 0) { const q = z.teeth[t.i]; if (good(q)) q.off *= 0.4; } t.i = -1; if (all()) finish(); },
      update(dt) { z.teeth.forEach(q => { if (q.shake > 0) q.shake = Math.max(0, q.shake - dt * 3); }); if (t.fin) { t.fin -= dt; if (t.fin <= 0) { const n = z.teeth.reduce((s, q) => s + Math.min(1, Math.max(0, Math.abs(q.off) - 0.1)), 0); combing = null; b.finishTask(100 - n * 26, all() ? 'Cả hàng nốt nghe trong vắt.' : 'Vẫn còn nốt hơi lạc.'); } } },
      drawScreen(c) { T.meter(c, 1036, 104, 220, 'Nốt đúng', z.teeth.filter(good).length / 8, '#8fd0e0'); },
      abort() { combing = null; },
    };
  };

  // ---- wind the spring, let go in the green, listen
  T.wind = (b, z) => {
    const t = { ang: null, idle: 0, play: 0, sT: 0 }, FULL = TAU * 5;
    const angle = w => { const L = b.L(w); return Math.atan2(L.y - KEY.y, L.x - KEY.x - 12); };
    return {
      z,
      begin() { z.w = 0; b.focusRect(b.inst.ox + 380, b.inst.oy + 200, 380, 250, { min: 1.3, max: 1.8 }); b.hint('<b>Lên dây cót</b><br>Giữ chuột trên <b>chìa khóa</b> rồi xoay <b>theo chiều kim đồng hồ</b>. Dừng tay khi kim vào <b>vùng xanh</b>. Căng quá là cót rên đó.'); },
      down(w) { const L = b.L(w); if (!t.play && Math.hypot(L.x - KEY.x - 12, L.y - KEY.y) < 95) t.ang = angle(w); }, up() { t.ang = null; t.idle = 0; },
      move(w) {
        if (t.ang == null || !b.ptrDown || t.play) return; const a = angle(w); let d = a - t.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; t.ang = a; if (d <= 0 || d > 1.4) return;
        z.ka += d; const was = z.w; z.w = Math.min(1.35, z.w + d / FULL); if (Math.floor(was * 40) !== Math.floor(z.w * 40)) { tone(rnd(700, 820) + z.w * 300, 0.03, 0.05, { type: 'square' }); hiss(0.02, 0.05, 3000); }
        if (z.w > 1.1 && was <= 1.1) { tone(110, 0.5, 0.12, { type: 'sawtooth', to: 80 }); G.ui.toast('Cót đang rên! Nhẹ tay thôi.', 'warn'); }
      },
      update(dt) {
        if (t.play) { t.play -= dt; if (t.play <= 0) { t.play = 0; dance = null; const over = Math.max(0, z.w - 1.08), under = Math.max(0, 0.78 - z.w); found('nhac', z.song); b.finishTask(100 - over * 160 - under * 120, `Hộp ngân bài “${SONGS[z.song].name}”.`); } return; }
        if (t.ang == null && z.w > 0.3) { t.idle += dt; if (t.idle > (z.w >= 0.78 ? 0.35 : 1.6)) { const co = b.inst.zones.find(q => q.type === 'comb'); K.playSong(z.song, co && !co.done ? co.teeth.map(q => q.off * 1.2) : []); t.play = K.length(z.song) + 0.5; dance = { z }; b.moveCam({ x: b.inst.ox + 390, y: b.inst.oy + 250, z: 1.32, r: 0 }, 0.8); b.hint(`<b>♪ ${SONGS[z.song].name}</b><br>Nghe thử một chút nào...`); } }
      },
      drawScreen(c) {
        if (t.play) return; const x = 1048, y = 130, w = 196, k = G.clamp(z.w / 1.35, 0, 1);
        c.save(); c.fillStyle = 'rgba(251,244,230,.96)'; A.rr(c, x - 12, y - 26, w + 24, 56, 12); c.fill(); c.fillStyle = '#3b2a1e'; c.font = `700 13px ${G.FONT}`; c.textAlign = 'left'; c.fillText('Dây cót', x, y - 8);
        c.fillStyle = 'rgba(60,35,15,.18)'; A.rr(c, x, y + 4, w, 14, 7); c.fill(); c.fillStyle = '#5fc07a'; c.fillRect(x + w * 0.78 / 1.35, y + 4, w * 0.3 / 1.35, 14); c.fillStyle = '#d65a4a'; A.rr(c, x + w * 1.1 / 1.35, y + 4, w * 0.25 / 1.35, 14, 7); c.fill(); c.fillStyle = '#3b2a1e'; A.rr(c, x + w * k - 3, y, 6, 22, 3); c.fill(); c.restore();
      },
      abort() { dance = null; z.w = 0; },
    };
  };

  G.ITEMS.musicbox = {
    name: 'Hộp nhạc', base: 110000, draw: drawBox, steps: true,
    make(o) {
      const r = o.rng, col = G.pick(BOX_COL, r), R = G.shuffle([29, 38, 48], r), pegs = [{ x: 164 + R[0], y: 298, r: R[0] }];
      const next = (a, i, d) => pegs.push({ x: a.x + Math.cos(d) * (a.r + R[i]), y: a.y + Math.sin(d) * (a.r + R[i]), r: R[i] }); next(pegs[0], 1, 0.36); next(pegs[1], 2, -0.36);
      const homes = G.shuffle([[716, 120], [712, 236], [708, 446]], r), cols = ['#d9a93e', '#c98a5a', '#cfc08a'], gears = G.shuffle(R, r).map((q, i) => ({ r: q, col: cols[i], peg: -1, x: homes[i][0], y: homes[i][1], hx: homes[i][0], hy: homes[i][1] }));
      const teeth = NOTE.map(() => ({ off: 0, shake: 0 })); G.shuffle([0, 1, 2, 3, 4, 5, 6, 7], r).slice(0, 3).forEach(i => (teeth[i].off = teeth[i].off0 = (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.5)));
      return { color: col.hex, colorName: col.name, zones: [
        step({ id: 'gears', type: 'gears', task: 'gears', step: 1, label: 'Rơi bánh răng', pegs, gears, spin: 0, bbox: { ...PLATE }, pin: { x: 300, y: 270 } }),
        step({ id: 'comb', type: 'comb', task: 'comb', step: 2, label: 'Vài nốt bị lạc', teeth, bbox: { x: 160, y: 370, w: 270, h: 60 }, pin: { x: 210, y: 398 } }),
        step({ id: 'wind', type: 'wind', task: 'wind', step: 3, label: 'Hết dây cót', w: 0, ka: 0, song: G.pick(['buom', 'sao', 'vui', 'elise', 'ru'], r), bbox: { x: 600, y: 270, w: 130, h: 120 }, pin: { x: 676, y: 320 } }),
      ] };
    },
  };

  // ---------- registry ----------
  const baseDraw = G.drawZones;
  G.drawZones = (c, it) => { baseDraw(c, it); if (it.type === 'radio') radioZones(c, it); else if (it.type === 'vase') vaseZones(c, it); else if (it.type === 'musicbox') boxZones(c, it); };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'wires') { z.link = [-1, -1, -1, -1]; z.heat = [0, 0, 0, 0]; z.burnt = [0, 0, 0, 0]; z.wrong = 0; }
    else if (z.type === 'glass') z.cells.forEach(q => (q.k = Math.max(q.k, q.k0 * 0.6)));
    else if (z.type === 'tune') { z.station = null; z.f = 88.4; z.a = 0; }
    else if (z.type === 'shards') { z.miss = 0; scatter(z, G.rng(z.redos * 17 + 3)); }
    else if (z.type === 'gold') { z.cells.forEach(q => (q.g = 0)); z.blobs = []; }
    else if (z.type === 'stencil') { z.motif = null; z.cells.forEach(q => (q.p = 0)); }
    else if (z.type === 'gears') { z.miss = 0; z.gears.forEach(g => { g.peg = -1; g.x = g.hx; g.y = g.hy; }); }
    else if (z.type === 'comb') z.teeth.forEach(q => (q.off = q.off0 || 0));
    else if (z.type === 'wind') { z.w = 0; z.ka = 0; }
  };
  Object.assign(G.REDO_TEXT, { wires: 'Đã gỡ mối nối cũ', glass: 'Lau lại mặt kính', tune: 'Dò lại đài', shards: 'Đã tháo các mảnh', gold: 'Đã cạo lớp vàng cũ', stencil: 'Đã lau hoa văn cũ', gears: 'Đã tháo bánh răng', comb: 'Nắn lại lược thép', wind: 'Đã xả dây cót' });
  Object.assign(G.TASK_NAME, { wires: 'Nối và hàn dây', glass: 'Lau mặt kính', tune: 'Dò đài', shards: 'Ghép mảnh gốm', gold: 'Hàn vàng', stencil: 'In hoa văn', gears: 'Lắp bánh răng', comb: 'Nắn lược thép', wind: 'Lên dây cót' });
  Object.assign(G.TASK_COLOR, { wires: '#c9673a', glass: '#4a8fae', tune: '#b8473a', shards: '#5a8a9a', gold: '#c99a2a', stencil: '#3a5a9a', gears: '#a8802a', comb: '#6a7a86', wind: '#a34a6a' });
  const SVG = d => `<svg viewBox="-12 -12 24 24">${d}</svg>`;
  Object.assign(G.TASK_SVG, { wires: SVG('<path d="M-10 0H-3M3 0H10M-3-4V4M3-4V4" fill="none" stroke-width="2.4"/>'), glass: G.TASK_SVG.clean || '', tune: SVG('<circle r="8" fill="none" stroke-width="2.4"/><path d="M0 0V-7"/>'), shards: SVG('<path d="M-8-6L2-9L8 0L0 9L-9 4Z"/>'), gold: G.TASK_SVG.paint || '', stencil: G.TASK_SVG.paint || '', gears: SVG('<circle r="7" fill="none" stroke-width="4"/>'), comb: SVG('<path d="M-8 8V-6M-3 8V-8M3 8V-4M8 8V-7" fill="none" stroke-width="2.4"/>'), wind: SVG('<path d="M7-5A9 9 0 1 0 9 3" fill="none" stroke-width="2.6"/>') });
  const ICONS = {
    wires(c) { A.line(c, -10, 0, -4, 0); A.line(c, 4, 0, 10, 0); c.beginPath(); c.arc(-2, 0, 5, Math.PI / 2, -Math.PI / 2); c.fill(); c.beginPath(); c.arc(2, 0, 5, -Math.PI / 2, Math.PI / 2); c.fill(); },
    glass(c) { A.rr(c, -9, -7, 18, 14, 3); c.stroke(); A.line(c, -4, 3, 1, -3); A.line(c, 0, 4, 5, -2); },
    tune(c) { A.circle(c, 0, 0, 8); c.stroke(); A.line(c, 0, 0, 4, -5); }, shards(c) { c.beginPath(); c.moveTo(-9, -4); c.lineTo(-1, -9); c.lineTo(0, 1); c.lineTo(-6, 7); c.closePath(); c.fill(); c.beginPath(); c.moveTo(3, -8); c.lineTo(9, -1); c.lineTo(3, 9); c.lineTo(3, 0); c.closePath(); c.fill(); },
    gold(c) { c.beginPath(); c.moveTo(-9, 6); c.lineTo(-3, -1); c.lineTo(1, 3); c.lineTo(8, -8); c.stroke(); }, stencil(c) { for (const a of [-0.9, 0, 0.9]) { c.save(); c.translate(0, 7); petal(c, a, 15, 5); c.restore(); } },
    gears(c) { A.circle(c, 0, 0, 5.5); c.lineWidth = 3.4; c.stroke(); for (let i = 0; i < 8; i++) { const q = i * TAU / 8; A.line(c, Math.cos(q) * 7, Math.sin(q) * 7, Math.cos(q) * 9.5, Math.sin(q) * 9.5); } }, comb(c) { [-8, -3, 2, 7].forEach((x, i) => A.line(c, x, 8, x, -8 + (i % 2) * 4)); },
    wind(c) { c.beginPath(); c.arc(0, 0, 7.5, -0.6, Math.PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(11, -7); c.lineTo(9, 1); c.lineTo(3, -4); c.fill(); },
  };
  const baseIcon = A.icon;
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => { if (!ICONS[kind]) return baseIcon(ctx, kind, x, y, s, col); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = ctx.lineJoin = 'round'; ICONS[kind](ctx); ctx.restore(); };

  // ---------- customers' words ----------
  Object.assign(G.REQ, {
    radio: ['Cái radio này hồi trước sáng nào cũng kêu, giờ im re, mặt kính mờ căm. Tiệm cứu được không?', 'Mình lục kho thấy cái radio cũ. Vặn hoài không ra tiếng. Tiệm làm cho nó hát lại nhé.', 'Nhà mình ai cũng nói vứt đi mua loa mới. Mình thì tiếc, nó còn chắc lắm.'],
    vase: ['Mình lỡ tay làm vỡ cái bình của nhà. Mình gom đủ mảnh rồi, tiệm ghép lại giúp nhé.', 'Con mèo nhà mình nhảy lên kệ, thế là xong cái bình. Còn cứu được không tiệm?', 'Cái bình này không đắt, nhưng năm nào nhà mình cũng cắm hoa vào nó. Nhờ tiệm nhé.'],
    musicbox: ['Hộp nhạc này lắc nghe lạch cạch, mà vặn không ra bài nữa. Tiệm xem giúp mình.', 'Mình còn nhớ mang máng giai điệu của nó, mà quên tên bài rồi. Sửa xong chắc sẽ nhớ ra.', 'Cô vũ công trong hộp đứng yên mấy năm nay rồi. Làm cho cô ấy xoay lại giúp mình nhé.'],
  });
  Object.assign(G.STORY, {
    radio: ['Hồi đó cả xóm chỉ có cái radio này, tối nào cũng đông người ngồi nghe ké.', 'Ba mình hay vặn nhỏ xíu để khỏi đánh thức cả nhà, sáng nào cũng vậy.', 'Mặt dưới radio có dán giấy ghi tay: “Đừng vặn to, bà ngủ.”', 'Nhờ cái radio này mà mẹ mình học thuộc cả trăm bài hát.'],
    vase: ['Mẹ mình nói vết vàng này đẹp hơn cả lúc bình còn nguyên.', 'Cái bình đi theo nhà mình qua ba lần dọn nhà, không ngờ lại vỡ vì con mèo.', 'Dưới đáy bình có dấu tay nhỏ xíu của người thợ gốm.', 'Từ nay nhìn đường vàng là mình nhớ có người đã ngồi ghép từng mảnh.'],
    musicbox: ['Đúng bài này rồi! Hồi nhỏ mình nghe nó tới lúc ngủ quên.', 'Trong ngăn hộp còn chiếc nhẫn cỏ khô, chắc của bà ngoại.', 'Bà mình từng mở hộp này mỗi khi nhớ quê.', 'Mình định để dành hộp này cho con gái sau này.'],
  });
  const W = (id, type, text, clarify, fail, check) => ({ type, w: { id, text, clarify, fail, check } });
  [
    W('st_nhac', 'tune', 'Chỉnh sẵn cho mình đài nào có nhạc nhé.', 'Đài Nhạc Xưa ấy, mở lên là có nhạc liền.', 'Ủa, mình muốn đài có nhạc cơ mà...', z => z.station === 'nhac'),
    W('st_tin', 'tune', 'Sáng nào mình cũng cần biết hôm nay mưa hay nắng.', 'Tức là đài Tin Tức, có dự báo thời tiết đó.', 'Mở lên không nghe thời tiết gì hết vậy?', z => z.station === 'tin'),
    W('st_truyen', 'tune', 'Tối nào nhà mình cũng cần có người kể gì đó cho dễ ngủ.', 'Đài Kể Chuyện ấy, giọng đọc chậm chậm.', 'Đài này đâu có kể chuyện...', z => z.station === 'truyen'),
    W('mo_sen', 'stencil', 'Vẽ cho mình loài hoa mọc trong bùn mà vẫn thơm nhé.', 'Hoa sen đó.', 'Ơ, mình tưởng sẽ là hoa sen...', z => z.motif === 'sen'),
    W('mo_ca', 'stencil', 'Cho mình con vật ông Táo cưỡi về trời ấy.', 'Cá chép đó!', 'Ông Táo đâu có cưỡi cái này...', z => z.motif === 'ca'),
    W('mo_truc', 'stencil', 'Mình thích loài cây rỗng ruột mà chẳng gãy bao giờ.', 'Cành trúc ấy.', 'Mình muốn cành trúc cơ mà...', z => z.motif === 'truc'),
  ].forEach(q => G.addWish(q.type, q.w));
  if (G.search && G.search.add) {
    G.search.add({ id: 'kintsugi', site: 'langgom.vn · Làng Gốm', title: 'Hàn vàng: khi vết vỡ thành nét đẹp', keys: ['gom', 'binh vo', 'han vang', 'kintsugi', 'manh vo'], snippet: 'Người thợ Nhật ghép mảnh gốm rồi tô nhũ vàng lên đường nứt...', body: ['Kỹ thuật này tên là <b>kintsugi</b>. Thay vì giấu vết vỡ, người thợ tô vàng để món đồ kể lại chuyện của nó.', 'Nên <b>ghép mảnh trước</b>, tô vàng sau, in hoa văn cuối cùng.'], learn: {} });
    G.search.add({ id: 'radio', site: 'dodien.vn · Hội Đồ Điện Xưa', title: 'Radio im tiếng: kiểm tra từ đâu?', keys: ['radio', 'do dai', 'day loa', 'mo han', 'song'], snippet: 'Đa số radio cũ im vì đứt dây loa, không phải vì cháy mạch...', body: ['Nối dây theo <b>đúng màu</b>, rồi chạm mỏ hàn tới khi thiếc <b>sáng bóng</b> là nhấc ra.', 'Khuya khuya vặn qua khỏi các đài quen, có người nói nghe được <b>một sóng lạ</b>.'], learn: {} });
    G.search.add({ id: 'musicbox', site: 'dodien.vn · Hội Đồ Điện Xưa', title: 'Bên trong hộp nhạc có gì?', keys: ['hop nhac', 'day cot', 'banh rang', 'luoc thep', 'vu cong'], snippet: 'Bánh răng, lược thép và dây cót: ba thứ làm nên một giai điệu...', body: ['Bánh răng phải <b>vừa cỡ</b> mới ăn khớp với nhau.', 'Đừng lên cót <b>quá căng</b>. Vặn đủ rồi thả tay ra là nhạc chạy.'], learn: {} });
  }
})();
