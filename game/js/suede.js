/* Tiệm Vá Víu - suede Chelsea boots: nap direction, crepe vs brass brush, colour spray */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, TA = G.TOOLART;
  const S = (G.suede = {});
  const BOX = { x: 80, y: 112, w: 674, h: 328 }, R = 1.2, GRID = 12;
  const COLORS = [{ name: 'nâu cát', hex: '#a87c52' }, { name: 'nâu sô-cô-la', hex: '#5e3d2a' }, { name: 'xanh rêu', hex: '#56603f' }];
  const MOUTH = { x: 184, y: 146 };

  // ---------- shape ----------
  function upperPath(c) {
    c.moveTo(98, 400);
    c.bezierCurveTo(84, 330, 90, 220, 108, 128);
    c.quadraticCurveTo(180, 118, 262, 128);
    c.bezierCurveTo(268, 190, 290, 236, 340, 262);
    c.bezierCurveTo(410, 292, 456, 304, 506, 316);
    c.bezierCurveTo(600, 336, 686, 350, 726, 378);
    c.quadraticCurveTo(744, 396, 728, 404);
    c.lineTo(600, 404); c.quadraticCurveTo(420, 398, 300, 398); c.lineTo(98, 400); c.closePath();
  }
  const P = new Path2D(); upperPath(P);
  const GUS = new Path2D(); GUS.moveTo(150, 124); GUS.quadraticCurveTo(168, 200, 182, 262); GUS.quadraticCurveTo(198, 200, 220, 122); GUS.closePath();
  const texCache = {};
  function tex(hex) {
    if (texCache[hex]) return texCache[hex];
    const cv = A.makeCanvas(BOX.w, BOX.h), x = cv.getContext('2d'), r = G.rng(11);
    x.fillStyle = hex; x.fillRect(0, 0, BOX.w, BOX.h);
    for (let i = 0; i < 14000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; x.fillRect(r() * BOX.w, r() * BOX.h, 1 + r() * 1.6, 1 + r() * 1.6); }
    return (texCache[hex] = cv);
  }
  const stitch = (c, fn, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 1.2; c.setLineDash([3.5, 2.5]); c.beginPath(); fn(c); c.stroke(); c.restore(); };

  function drawBoot(c, it) {
    const col = it.color, z = id => it.zones.find(q => q.id === id);
    c.save(); c.translate(418, 438); c.scale(1, 0.06); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 370); sg.addColorStop(0, 'rgba(15,8,4,.65)'); sg.addColorStop(1, 'rgba(15,8,4,0)'); c.fillStyle = sg; A.circle(c, 0, 0, 370); c.fill(); c.restore();
    // heel + sole
    c.beginPath(); c.moveTo(94, 404); c.lineTo(216, 404); c.lineTo(210, 432); c.lineTo(99, 432); c.closePath();
    const hg = c.createLinearGradient(0, 404, 0, 432); hg.addColorStop(0, '#4a3020'); hg.addColorStop(1, '#2c1d12'); c.fillStyle = hg; c.fill();
    c.fillStyle = '#151211'; c.fillRect(99, 430, 111, 5);
    c.beginPath(); c.moveTo(94, 401); c.lineTo(734, 401); c.quadraticCurveTo(752, 404, 744, 411); c.quadraticCurveTo(700, 419, 540, 420); c.quadraticCurveTo(360, 420, 300, 413); c.quadraticCurveTo(250, 409, 216, 411); c.lineTo(216, 404); c.lineTo(94, 404); c.closePath();
    const sgr = c.createLinearGradient(0, 401, 0, 420); sgr.addColorStop(0, '#3e2a1c'); sgr.addColorStop(1, '#1c130c'); c.fillStyle = sgr; c.fill();
    c.fillStyle = G.shade(col, -0.45); A.rr(c, 94, 396, 644, 7, 3); c.fill();
    stitch(c, x => { x.moveTo(100, 399.5); x.lineTo(732, 399.5); }, 'rgba(235,220,195,.6)');
    // upper suede
    c.save(); c.shadowColor = 'rgba(15,8,4,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = col; c.fill(P); c.restore();
    c.save(); c.clip(P); c.drawImage(tex(col), BOX.x, BOX.y);
    const gv = c.createLinearGradient(0, 120, 0, 404); gv.addColorStop(0, 'rgba(255,255,255,.06)'); gv.addColorStop(0.6, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = gv; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    const gh = c.createLinearGradient(90, 0, 745, 0); gh.addColorStop(0, 'rgba(0,0,0,.35)'); gh.addColorStop(0.15, 'rgba(0,0,0,0)'); gh.addColorStop(0.85, 'rgba(0,0,0,0)'); gh.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = gh; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    // elastic gusset
    c.fillStyle = '#2a2420'; c.fill(GUS); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; for (let x = 154; x < 220; x += 4) A.line(c, x, 124, 182 + (x - 184) * 0.2, 260);
    c.restore();
    stitch(c, x => { x.moveTo(146, 124); x.quadraticCurveTo(164, 200, 180, 266); x.quadraticCurveTo(200, 200, 224, 122); }, G.shade(col, 0.4));
    // vamp seam + heel counter
    c.save(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(262, 140); c.bezierCurveTo(300, 230, 290, 330, 300, 400); c.stroke(); c.restore();
    stitch(c, x => { x.moveTo(256, 142); x.bezierCurveTo(292, 230, 284, 330, 293, 398); }, G.shade(col, 0.4));
    stitch(c, x => { x.moveTo(104, 300); x.quadraticCurveTo(160, 304, 186, 398); }, G.shade(col, 0.4));
    // collar + pull tab
    c.strokeStyle = G.shade(col, -0.35); c.lineWidth = 4; c.beginPath(); c.moveTo(108, 129); c.quadraticCurveTo(180, 119, 262, 129); c.stroke();
    c.fillStyle = '#3a2618'; A.rr(c, 102, 96, 16, 40, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.6)'; A.rr(c, 106, 100, 8, 22, 4); c.fill();
    stitch(c, x => { x.moveTo(104, 132); x.lineTo(104, 100); x.lineTo(116, 100); x.lineTo(116, 132); }, 'rgba(235,220,195,.6)');
    const pz = z('prep');
    if (pz && pz.treeIn) { c.fillStyle = '#b07a4a'; A.rr(c, MOUTH.x - 18, MOUTH.y - 34, 36, 24, 7); c.fill(); c.fillStyle = '#8a5a34'; A.circle(c, MOUTH.x, MOUTH.y - 34, 9); c.fill(); }
  }

  // ---------- overlays ----------
  function restoration(it) {
    const z = id => it.zones.find(q => q.id === id);
    const sp = z('spray'), nz = z('nap'), dz = z('dust'), st = z('stain');
    return [dz ? 1 - dz.rem : 1, st ? 1 - Math.min(1, st.remaining) : 1, sp ? sp.cells.filter(c => c.w >= 0.8).length / sp.cells.length : 1, nz ? uniform(nz) : 1].reduce((a, v) => a + v, 0) / 4;
  }
  const uniform = nz => { const n = nz.cells.length; return Math.max(nz.cells.filter(c => c.d > 0.6).length, nz.cells.filter(c => c.d < -0.6).length) / n; };
  // cell values are painted 1 px per cell, then scaled up with smoothing so the shading looks soft like real nap
  const GX = 84, GY = BOX.y, COLS = Math.ceil((748 - GX) / GRID), ROWS = Math.ceil((404 - GY) / GRID);
  const soft = A.makeCanvas(COLS, ROWS), sx = soft.getContext('2d'), img = sx.createImageData(COLS, ROWS);
  function smooth(c, cells, fn) {
    img.data.fill(0);
    for (const cl of cells) { const i = (((cl.y - GY) / GRID) * COLS + (cl.x - GX) / GRID) * 4, v = fn(cl); if (!v) continue; img.data[i] = v[0]; img.data[i + 1] = v[1]; img.data[i + 2] = v[2]; img.data[i + 3] = v[3] * 255; }
    sx.putImageData(img, 0, 0);
    c.save(); c.clip(P); c.imageSmoothingEnabled = true; c.drawImage(soft, GX, GY, COLS * GRID, ROWS * GRID); c.restore();
  }
  function drawOverlays(c, it) {
    for (const z of it.zones) {
      if (z.type === 'sdust') c.drawImage(z.canvas, BOX.x, BOX.y, BOX.w, BOX.h);
      else if (z.type === 'spray') smooth(c, z.cells, cl => (cl.w < 1 ? [232, 222, 200, 0.32 * (1 - cl.w)] : cl.w > 3.2 ? [20, 12, 8, Math.min(0.4, (cl.w - 3.2) * 0.35)] : null));
      else if (z.type === 'nap') smooth(c, z.cells, cl => (cl.d > 0 ? [255, 248, 232, 0.16 * cl.d] : [0, 0, 0, 0.2 * -cl.d]));
    }
    const dull = 1 - restoration(it);
    if (dull > 0.02) { c.save(); c.clip(P); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${0.55 * dull})`; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); c.restore(); }
  }
  const baseDZ = G.drawZones;
  G.drawZones = (c, it) => { baseDZ(c, it); if (G.ITEMS[it.type] && G.ITEMS[it.type].suede) drawOverlays(c, it); };

  // ---------- item ----------
  function maskCanvas(fn) { const cv = A.makeCanvas(Math.ceil(BOX.w * R), Math.ceil(BOX.h * R)); const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(R, 0, 0, R, -BOX.x * R, -BOX.y * R); fn(x); return cv; }
  function grid() { const tmp = A.makeCanvas(1, 1).getContext('2d'), out = []; for (let y = BOX.y; y < 404; y += GRID) for (let x = 84; x < 748; x += GRID) if (tmp.isPointInPath(P, x + 6, y + 6) && !tmp.isPointInPath(GUS, x + 6, y + 6)) out.push({ x, y }); return out; }
  function makeBoot(o) {
    const r = o.rng, colr = G.pick(COLORS, r), rr = G.rng(Math.floor(r() * 1e6)), pin = (x, y) => ({ x, y });
    const it = { style: 'chelsea', color: colr.hex, colorName: colr.name, eyelets: [], zones: [], seqCounter: 0 };
    it.zones.push({ id: 'prep', type: 'sprep', task: 'sprep', label: 'Đặt cây giữ form', treeIn: false, bbox: { ...BOX }, pin: pin(150, 120), done: false, quality: 0 });
    const dust = maskCanvas(x => { x.save(); x.clip(P); x.fillStyle = 'rgba(190,180,160,.3)'; x.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); for (let k = 0; k < 700; k++) { x.fillStyle = `rgba(${170 + rr() * 50 | 0},${160 + rr() * 40 | 0},${140 + rr() * 30 | 0},${0.2 + rr() * 0.3})`; x.beginPath(); x.arc(BOX.x + rr() * BOX.w, BOX.y + rr() * BOX.h, 0.6 + rr() * 2.4, 0, 7); x.fill(); } x.restore(); });
    it.zones.push({ id: 'dust', type: 'sdust', task: 'crepe', label: 'Bụi bám, lông da xẹp', canvas: dust, init: G.alphaSum(dust), rem: 1, harsh: 0, bbox: { ...BOX }, pin: pin(380, 300), done: false, quality: 0 });
    const gloss = r() < 0.5, sz = gloss ? G.zStain(650, 372, 36, 'gloss', Math.floor(r() * 1e6)) : G.zStain(450, 360, 42, 'salt', Math.floor(r() * 1e6));
    sz.label = gloss ? 'Vết bóng lì do cọ xát' : 'Vết ố nước mưa'; sz.cleanerSet = 'suede'; sz.pin = pin(sz.x, sz.y - 10);
    it.zones.push(sz);
    it.zones.push({ id: 'inside', type: 'inside', task: 'inside', label: 'Bên trong bẩn, có mùi', bbox: { x: 130, y: 120, w: 120, h: 60 }, pin: pin(236, 168), done: false, quality: 0 });
    it.zones.push({ id: 'spray', type: 'spray', task: 'spray', label: 'Bạc màu, mất chống thấm', cells: grid().map(c => ({ ...c, w: 0 })), bbox: { ...BOX }, pin: pin(560, 330), done: false, quality: 0 });
    it.zones.push({ id: 'nap', type: 'nap', task: 'nap', label: 'Lông da rối, loang màu', cells: grid().map(c => ({ ...c, d: (rr() * 2 - 1) * 0.9 })), bbox: { ...BOX }, pin: pin(440, 250), done: false, quality: 0 });
    const ord = G.shuffle(it.zones.map((_, i) => i), r);
    it.zones = ord.map(i => it.zones[i]);
    return it;
  }
  function checkProcedure(it) {
    const z = id => it.zones.find(q => q.id === id), has = (...ids) => ids.every(id => z(id) && z(id).found !== false), s = id => (z(id) && z(id).seq) || 99, out = [];
    const pen = (id, amt) => { const q = z(id); if (q) q.quality = Math.max(0, q.quality - amt); };
    const add = (ok, text) => out.push({ ok, text });
    const r1 = it.zones.every(q => q.id === 'prep' || q.found === false || s(q.id) > s('prep')); add(r1, r1 ? 'Đặt cây giữ form trước tiên' : 'Chải khi chưa có form: da lộn bị móp'); if (!r1) it.zones.forEach(q => { if (q.id !== 'prep' && s(q.id) < s('prep')) pen(q.id, 10); });
    if (has('dust', 'stain')) { const r = s('dust') < s('stain'); add(r, r ? 'Chải bụi trước khi tẩy vết' : 'Tẩy khi còn bụi: bụi bị gôm ép vào lông da'); if (!r) pen('stain', 15); }
    if (has('stain', 'spray')) { const r = s('stain') < s('spray'); add(r, r ? 'Tẩy vết trước khi xịt phục màu' : 'Xịt màu đè lên vết bẩn: vết bị khóa lại'); if (!r) pen('spray', 20); }
    if (has('nap', 'spray')) { const r = s('nap') > s('spray'); add(r, r ? 'Chải dựng lông là bước cuối' : 'Chải lông trước khi xịt: lông bị bết lại'); if (!r) pen('nap', 25); }
    if (has('stain')) { const wet = (z('stain').used || []).includes('water'); add(!wet, wet ? 'Dùng nước trên da lộn: da bị loang' : 'Không dùng nước trên da lộn'); if (wet) pen('stain', 15); }
    return out;
  }
  G.ITEMS.chelsea = { name: 'Bốt Chelsea da lộn', base: 340000, suede: true, draw: drawBoot, make: makeBoot, checkProcedure };
  G.STAIN.gloss = { name: 'Bóng lì', hex: '#2a1d14' };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'sprep') z.treeIn = false;
    else if (z.type === 'spray') z.cells.forEach(c => (c.w = 0));
    else if (z.type === 'nap') z.cells.forEach(c => (c.d = (Math.random() * 2 - 1) * 0.9));
  };
  Object.assign(G.REDO_TEXT, { sprep: 'Đã rút cây giữ form', sdust: 'Chải lại', spray: 'Đã lau lớp xịt cũ', nap: 'Chải rối lại' });
  G.TASK_NAME = G.TASK_NAME || {}; G.TASK_COLOR = G.TASK_COLOR || {}; G.TASK_SVG = G.TASK_SVG || {};
  Object.assign(G.TASK_NAME, { sprep: 'Chuẩn bị', crepe: 'Chải bụi da lộn', spray: 'Xịt phục màu', nap: 'Chải dựng lông' });
  Object.assign(G.TASK_COLOR, { sprep: G.TASK_COLOR.prep || '#8a5a34', crepe: G.TASK_COLOR.brush || '#7a6a58', spray: '#b0607a', nap: '#6a7a3e' });
  Object.assign(G.TASK_SVG, { sprep: G.TASK_SVG.prep || '', crepe: G.TASK_SVG.brush || '', spray: G.TASK_SVG.paint || '', nap: G.TASK_SVG.brush || '' });
  const ICON = { sprep: 'prep', crepe: 'brush', nap: 'brush', spray: 'paint' }, baseIcon = A.icon;
  A.icon = (ctx, kind, ...rest) => baseIcon(ctx, ICON[kind] || kind, ...rest);

  // ---------- sounds ----------
  function noise(dur, vol, freq, type) {
    const a = G.audio; if (!a || !a.on || !a.ctx || !a.noise || !a.master) return;
    const t = a.ctx.currentTime, s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
    s.buffer = a.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const SND = { crepe: v => noise(0.1, 0.03 + 0.05 * v, 900, 'lowpass'), brass: v => noise(0.06, 0.04 + 0.07 * v, 7500, 'highpass'), nylon: v => noise(0.08, 0.03 + 0.06 * v, 2600, 'bandpass'), hiss: () => noise(0.12, 0.05, 5000, 'highpass') };
  const meter = (...a) => T.meter(...a);
  const stars = (b, x, y) => { for (let k = 0; k < 3; k++) b.spawn({ x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 24, vx: 0, vy: -8, life: 0.7, r: 2.5 + Math.random() * 2, kind: 'star' }); };
  const sup = k => G.state.supplies[k] || 0;
  const whole = b => b.focusRect(b.inst.ox + 70, b.inst.oy + 110, 700, 330, { min: 1.1, max: 1.4 });

  // ===== prep: shoe tree only (no laces) =====
  T.sprep = (b, z) => {
    const it = b.inst, home = { x: it.ox - 120, y: it.oy + 250 }, t = { drag: false, tx: home.x, ty: home.y };
    return {
      z,
      begin() { b.focusRect(it.ox - 180, it.oy + 80, 460, 280, { min: 1.2, max: 2 }); b.hint('<b>Đặt cây giữ form</b><br>Bốt Chelsea không có dây. Kéo <b>cây giữ form</b> vào miệng giày để da lộn căng, không móp khi chải.'); b.toolbar('<div class="tgroup"><span class="tlabel">Kéo cây giữ form vào miệng giày</span></div>'); },
      down(w) { if (Math.hypot(w.x - t.tx, w.y - t.ty) < 55) t.drag = true; },
      move(w) { if (t.drag) { t.tx = w.x; t.ty = w.y; } },
      up() { if (!t.drag) return; t.drag = false; if (Math.hypot(t.tx - it.ox - MOUTH.x, t.ty - it.oy - MOUTH.y) < 60) { z.treeIn = true; G.sfx.clack(); b.finishTask(100, 'Đã đặt cây giữ form.'); } else { t.tx = home.x; t.ty = home.y; G.ui.toast('Thả cây giữ form vào <b>miệng giày</b> (vòng tròn nét đứt).'); } },
      drawWorld(c) {
        c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,215,120,.9)'; c.lineWidth = 2; A.circle(c, it.ox + MOUTH.x, it.oy + MOUTH.y, 36); c.stroke(); c.restore();
        c.save(); c.translate(t.tx, t.ty); c.rotate(-0.15); c.fillStyle = '#c08a58'; c.beginPath(); c.ellipse(60, 0, 70, 24, 0, 0, 7); c.fill(); c.fillStyle = '#a8743f'; A.rr(c, -70, -16, 60, 32, 12); c.fill(); c.fillStyle = '#8a5a34'; A.circle(c, -74, 0, 10); c.fill(); c.restore();
      },
    };
  };

  // ===== crepe vs brass brush: lifts dust, also lays the nap =====
  T.crepe = (b, z) => {
    const TOOLS = { crepe: { r: 30, s: 0.5 }, brass: { r: 13, s: 1 } };
    const t = { last: null, mT: 0, sfxT: 0, warned: false, fin: false };
    const cx = z.canvas.getContext('2d', { willReadFrequently: true }), nz = b.inst.zones.find(q => q.id === 'nap');
    const finish = () => { if (t.fin) return; t.fin = true; measure(); const pen = Math.max(0, (z.harsh - 1200) / 60); b.finishTask((1 - z.rem) * 90 + 10 - pen, `Sạch bụi ${Math.round((1 - z.rem) * 100)}%${pen > 3 ? ', bàn chải đồng làm xơ da' : ''}.`); };
    const tr = G.mkTray(b, () => [
      { k: 'crepe', name: 'Bàn chải crepe', sub: 'cao su, êm da', art: TA.crepe },
      { k: 'brass', name: 'Bàn chải đồng', sub: 'mạnh, dễ xơ da', art: TA.brass },
    ], { right: () => '<button class="primary" id="tDone">Xong</button>', after: el => (el.querySelector('#tDone').onclick = finish) });
    function measure() { const old = z.rem; z.rem = G.clamp(G.alphaSum(z.canvas) / z.init, 0, 1); if (old - z.rem > 0.02 && b.ptrDown) stars(b, b.ptr.x, b.ptr.y); }
    function stroke(a, w) {
      const T0 = TOOLS[tr.held], L = b.L(a), M = b.L(w), d = Math.hypot(w.x - a.x, w.y - a.y), r = T0.r * (G.has('brush2') ? 1.25 : 1);
      cx.save(); cx.globalCompositeOperation = 'destination-out'; cx.lineCap = 'round'; cx.lineWidth = r * 2; cx.strokeStyle = `rgba(0,0,0,${Math.min(1, T0.s * (0.4 + Math.min(d, 30) / 30))})`; cx.beginPath(); cx.moveTo(L.x, L.y); cx.lineTo(M.x + 0.01, M.y); cx.stroke(); cx.restore();
      const dir = Math.sign(M.x - L.x);
      if (nz && dir) nz.cells.forEach(cl => { if (Math.hypot(cl.x + 6 - M.x, cl.y + 6 - M.y) < r) cl.d = G.clamp(cl.d + dir * 0.08, -1, 1); });
      if (tr.held === 'brass') { z.harsh += d; if (z.harsh > 1200 && !t.warned) { t.warned = true; G.ui.toast('Bàn chải đồng cứng quá, chà nhiều sẽ làm <b>xơ da lộn</b>!', 'warn'); } }
      for (let k = 0; k < 2; k++) b.spawn({ x: w.x + (Math.random() - 0.5) * 20, y: w.y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, life: 0.8, r: 4 + Math.random() * 4, kind: 'puff', col: '#d8ccb4' });
      if (G.time - t.sfxT > 0.07) { t.sfxT = G.time; SND[tr.held](Math.min(1, d / 20)); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { whole(b); b.hint('<b>Chải bụi da lộn</b><br><b>Bàn chải crepe</b> êm, an toàn cho da lộn. <b>Bàn chải đồng</b> sạch nhanh nhưng dùng nhiều sẽ làm xơ da. Để ý: chải chiều nào, lông da ngả màu theo chiều đó.'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; stroke(w, { x: w.x + 0.1, y: w.y }); },
      move(w) { if (b.ptrDown && t.last && tr.held) { stroke(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; measure(); if (z.rem < 0.03 && !b.ptrDown) finish(); } },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Sạch bụi', 1 - z.rem, '#8a8070'); meter(c, 1036, 162, 220, 'Độ xơ da', Math.min(1, z.harsh / 2400), z.harsh > 1200 ? '#c9473a' : '#b0a090'); tr.cursor(c); },
    };
  };

  // ===== colour restore spray =====
  T.spray = (b, z) => {
    const t = { used: false, mT: 0, fin: false, hT: 0, still: 0, lp: null };
    const cov = () => z.cells.filter(c => c.w >= 0.8).length / z.cells.length, blot = () => z.cells.filter(c => c.w > 3.2).length;
    const finish = () => { if (t.fin) return; t.fin = true; const bl = blot(); b.finishTask(cov() * 82 + 18 - (bl / z.cells.length) * 120, `Phủ màu ${Math.round(cov() * 100)}%, loang đậm ${bl} chỗ.`); };
    const tr = G.mkTray(b, () => [{ k: 'can', name: 'Xịt phục màu', sub: `còn ${sup('spray')}`, art: c => TA.spraycan(c, b.inst.color) }],
      { right: () => '<button class="primary" id="sDone">Xong</button>', after: el => (el.querySelector('#sDone').onclick = finish) });
    return {
      z, hideCursor: () => !!tr.held,
      begin() { whole(b); b.hint('<b>Xịt phục màu & chống thấm</b><br>Giữ chuột và <b>lia đều tay</b> khắp thân giày. Dừng một chỗ quá lâu sẽ bị <b>loang đậm</b>.'); tr.render(); },
      down() { if (!tr.need()) return; if (!t.used) { if (sup('spray') <= 0) { G.ui.toast('Hết bình xịt phục màu. Mua thêm ở kệ vật tư (tab Đồ đánh giày).', 'warn'); return; } G.state.supplies.spray--; t.used = true; tr.render(); } },
      update(dt) {
        if (b.ptrDown && t.used && tr.held && !b.camBusy()) {
          const L = b.L(b.ptr), slow = (b.ptrSpeed || 0) < 60 ? 1.8 : 1;
          z.cells.forEach(c => { const d = Math.hypot(c.x + 6 - L.x, c.y + 6 - L.y); if (d < 46) c.w += dt * 3.5 * slow * (1 - d / 46); });
          for (let k = 0; k < 3; k++) b.spawn({ x: b.ptr.x + (Math.random() - 0.5) * 50, y: b.ptr.y + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 30, vy: -10, life: 0.7, r: 5 + Math.random() * 5, kind: 'puff', col: b.inst.color });
          t.hT += dt; if (t.hT > 0.1) { t.hT = 0; SND.hiss(); }
        }
        t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (t.used && cov() >= 0.97 && !b.ptrDown) finish(); }
      },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Phủ màu đều', cov(), '#b0607a'); meter(c, 1036, 162, 220, 'Chỗ loang đậm', Math.min(1, blot() / z.cells.length * 3), '#6b3a26'); tr.cursor(c); },
    };
  };

  // ===== raise the nap: brush everything one way =====
  T.nap = (b, z) => {
    const t = { last: null, mT: 0, sfxT: 0, fin: false, best: 0 };
    const finish = () => { if (t.fin) return; t.fin = true; const u = uniform(z); b.finishTask(u * 92 + 8, `Lông da đều ${Math.round(u * 100)}%.`); };
    const tr = G.mkTray(b, () => [{ k: 'nylon', name: 'Bàn chải nylon', sub: 'chải dựng lông', art: TA.nylon }],
      { right: () => '<button class="primary" id="nDone">Xong</button>', after: el => (el.querySelector('#nDone').onclick = finish) });
    function stroke(a, w) {
      const L = b.L(a), M = b.L(w), dx = M.x - L.x, d = Math.hypot(w.x - a.x, w.y - a.y), dir = Math.sign(dx), r = 34 * (G.has('brush2') ? 1.25 : 1);
      if (dir) z.cells.forEach(c => { if (Math.hypot(c.x + 6 - M.x, c.y + 6 - M.y) < r) c.d = G.clamp(c.d + dir * Math.min(Math.abs(dx), 20) / 20 * 0.4, -1, 1); });
      if (G.time - t.sfxT > 0.07) { t.sfxT = G.time; SND.nylon(Math.min(1, d / 20)); }
    }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { whole(b); b.hint('<b>Chải dựng lông</b><br>Chải <b>tất cả theo cùng một chiều</b> (ví dụ từ cổ giày xuống mũi). Lông da ngả cùng chiều thì màu sẽ đều, mịn như nhung.'); tr.render(); },
      down(w) { if (!tr.need()) return; t.last = w; },
      move(w) { if (b.ptrDown && t.last && tr.held) { stroke(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; const u = uniform(z); if (u - t.best > 0.05) { t.best = u; stars(b, b.ptr.x, b.ptr.y); } if (u >= 0.95 && !b.ptrDown) finish(); } },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Lông da cùng chiều', uniform(z), '#6a7a3e'); tr.cursor(c); },
    };
  };

  // ---------- shop integration ----------
  S.STORE = [
    { key: 'eraser', name: 'Gôm da lộn', desc: 'Tẩy vết bóng lì, vết bẩn khô trên da lộn', price: 30000, qty: 3 },
    { key: 'spray', name: 'Xịt phục màu da lộn', desc: 'Phục màu và chống thấm cho da lộn', price: 60000, qty: 2 },
  ];
  if (G.dress && G.dress.STORE) G.dress.STORE.push(...S.STORE);
  S.starter = s => { s.supplies.eraser = (s.supplies.eraser || 0) + 3; s.supplies.spray = (s.supplies.spray || 0) + 2; s.supplies.powder = (s.supplies.powder || 0) + 1; s.supplies.vinegar = (s.supplies.vinegar || 0) + 1; };
  G.REQ.chelsea = ['Đôi bốt da lộn này đi mưa một trận là loang hết, lông thì xẹp lép. Tiệm cứu giúp với!', 'Bốt Chelsea của mình bạc màu, bẩn, lông da rối tung. Làm lại cho mịn giúp mình nhé.'];
  G.STORY.chelsea = ['Trong bốt có tấm vé tàu đi Đà Lạt, chắc là chuyến đi đầu tiên với đôi bốt này.', 'Mặt trong cổ bốt có tên viết tay bằng bút dạ, đã mờ.', 'Gót bốt mòn lệch một bên, đúng kiểu dáng đi của chủ nó.'];
  S.addToDay = (s, ds, r) => {
    const want = s.demo ? true : s.suedeUnlocked && r() < 0.65;
    if (!want || ds.orders.some(o => o.type === 'chelsea')) return;
    if (s.demo) { s.supplies.eraser = Math.max(3, s.supplies.eraser || 0); s.supplies.spray = Math.max(2, s.supplies.spray || 0); }
    const used = ds.orders.map(o => o.customer), cust = G.CUSTOMERS.find(c => !used.includes(c)) || G.pick(G.CUSTOMERS, r);
    const inst = G.makeItem('chelsea', { rng: r });
    const o = { id: 5000 + s.day * 10 + ds.orders.length, type: 'chelsea', inst, customer: cust, text: G.pick(G.REQ.chelsea, r), story: G.pick(G.STORY.chelsea, r), base: G.ITEMS.chelsea.base, status: 'new', quality: 0, pay: 0, req: null, wishes: [], asked: false, deadline: 0, doneAt: 0 };
    ds.orders.splice(Math.min(s.demo ? 2 : 1, ds.orders.length), 0, o);
  };
})();
