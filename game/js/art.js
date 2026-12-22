/* Xưởng Nhỏ - shared drawing helpers */
(() => {
  'use strict';
  const A = (G.art = {});
  A.makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  A.rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  A.line = (ctx, x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  A.circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };

  const cache = {};
  A.pattern = (key, w, h, fn) => {
    if (!cache[key]) { const c = A.makeCanvas(w, h); fn(c.getContext('2d'), w, h); cache[key] = G.ctx.createPattern(c, 'repeat'); }
    return cache[key];
  };
  A.denim = hex => A.pattern('denim' + hex, 48, 48, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h);
    const r = G.rng(7);
    x.lineWidth = 1;
    for (let i = -h; i < w + h; i += 3) { x.strokeStyle = 'rgba(255,255,255,.075)'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); }
    for (let i = -h + 1.5; i < w + h; i += 6) { x.strokeStyle = 'rgba(0,0,0,.11)'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); }
    for (let k = 0; k < 170; k++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; x.fillRect(r() * w, r() * h, 1, 1 + r() * 2); }
  });
  A.mesh = hex => A.pattern('mesh' + hex, 24, 24, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const cx = col * 6 + (row % 2) * 3 + 1.5, cy = row * 6 + 3;
      x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.arc(cx, cy, 1.5, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.arc(cx - 0.6, cy - 0.8, 0.8, 0, 7); x.fill();
    }
  });
  A.leather = hex => A.pattern('leather' + hex, 96, 96, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h);
    const r = G.rng(11);
    for (let k = 0; k < 700; k++) { x.fillStyle = 'rgba(0,0,0,.06)'; x.beginPath(); x.ellipse(r() * w, r() * h, 0.6 + r() * 1.8, 0.5 + r() * 1.2, r() * 3, 0, 7); x.fill(); }
    for (let k = 0; k < 260; k++) { x.fillStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.arc(r() * w, r() * h, 0.5 + r(), 0, 7); x.fill(); }
  });
  A.plush = hex => A.pattern('plush' + hex, 40, 40, (x, w, h) => {
    x.fillStyle = hex; x.fillRect(0, 0, w, h);
    const r = G.rng(17); x.lineCap = 'round';
    for (let k = 0; k < 140; k++) {
      const px = r() * w, py = r() * h, a = -1.2 + r() * 0.6, L = 2 + r() * 3;
      x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; x.lineWidth = 0.9;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
    }
  });
  // paint a grid of cells ({x, y} on a regular grid of `step` px) as one soft picture; fn(cell) -> [r, g, b, alpha] or null
  const softBuf = {};
  A.softCells = (ctx, cells, step, fn) => {
    if (!cells.length) return;
    let g = cells.grid;
    if (!g) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of cells) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
      g = { x: x0 - step, y: y0 - step, w: Math.round((x1 - x0) / step) + 3, h: Math.round((y1 - y0) / step) + 3 };
      g.idx = cells.map(q => Math.round((q.y - g.y) / step) * g.w + Math.round((q.x - g.x) / step));
      // empty neighbours copy a filled one, so the colour does not fade out along the outline
      const has = new Set(g.idx); g.edge = [];
      for (const i of [...has]) for (const d of [-1, 1, -g.w, g.w, -g.w - 1, -g.w + 1, g.w - 1, g.w + 1]) if (!has.has(i + d)) { has.add(i + d); g.edge.push([i + d, i]); }
      Object.defineProperty(cells, 'grid', { value: g, enumerable: false });
    }
    const key = g.w + 'x' + g.h, b = (softBuf[key] ??= (() => { const c = A.makeCanvas(g.w, g.h), x = c.getContext('2d'); return { c, x, img: x.createImageData(g.w, g.h) }; })()), D = b.img.data;
    D.fill(0);
    let any = false;
    for (let k = 0; k < cells.length; k++) { const v = fn(cells[k]); if (!v) continue; any = true; const i = g.idx[k] * 4; D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; D[i + 3] = v[3] * 255; }
    if (!any) return;
    for (const [to, from] of g.edge) { const i = to * 4, j = from * 4; if (i < 0 || i >= D.length) continue; D[i] = D[j]; D[i + 1] = D[j + 1]; D[i + 2] = D[j + 2]; D[i + 3] = D[j + 3]; }
    b.x.putImageData(b.img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(b.c, g.x, g.y, g.w * step, g.h * step); ctx.restore();
  };
  // soap foam: a soft white body with loose bubbles of different sizes on top
  A.foam = (ctx, cells, step) => {
    A.softCells(ctx, cells, step, q => q.f > 0.03 ? [250, 252, 255, Math.min(0.94, q.f * 0.8)] : null);
    ctx.lineWidth = 0.8;
    for (let i = 0; i < cells.length; i++) {
      const q = cells[i]; if (!(q.f > 0.25)) continue; const h = (i * 2654435761) >>> 0; if (h % 3) continue;
      const r = (1.5 + (h >>> 8) % 5) * step / 12, x = q.x + ((h >>> 12) % 13) * step / 12, y = q.y + ((h >>> 17) % 13) * step / 12;
      ctx.fillStyle = 'rgba(255,255,255,.55)'; A.circle(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = 'rgba(150,185,210,.55)'; ctx.stroke();
      ctx.fillStyle = '#fff'; A.circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28); ctx.fill();
    }
  };
  A.texture = (kind, hex) => (kind === 'leather' ? A.leather(hex) : kind === 'mesh' ? A.mesh(hex) : A.denim(hex));

  A.wood = (w, h, o = {}) => {
    const c = A.makeCanvas(w, h), x = c.getContext('2d'), r = G.rng(o.seed || 3), ph = o.plank || 120, base = o.base || '#8a5a36';
    for (let y = 0; y < h; y += ph) {
      x.fillStyle = G.shade(base, (r() - 0.5) * 0.2); x.fillRect(0, y, w, ph);
      for (let k = 0; k < 24; k++) {
        const gy = y + r() * ph; x.strokeStyle = r() < 0.6 ? `rgba(0,0,0,${0.04 + r() * 0.06})` : `rgba(255,228,190,${0.03 + r() * 0.05})`;
        x.lineWidth = 0.8 + r() * 1.8; x.beginPath();
        const amp = 1.5 + r() * 5, fr = 0.002 + r() * 0.006, p0 = r() * 6;
        for (let xx = 0; xx <= w; xx += 12) { const yy = gy + Math.sin(xx * fr + p0) * amp; xx ? x.lineTo(xx, yy) : x.moveTo(xx, yy); }
        x.stroke();
      }
      for (let k = 0; k < w / 500; k++) {
        if (r() < 0.5) continue;
        const kx = r() * w, ky = y + ph * (0.3 + r() * 0.4), g = x.createRadialGradient(kx, ky, 1, kx, ky, 22);
        g.addColorStop(0, 'rgba(40,20,8,.35)'); g.addColorStop(1, 'rgba(40,20,8,0)');
        x.fillStyle = g; x.beginPath(); x.ellipse(kx, ky, 24, 9, 0, 0, 7); x.fill();
      }
      x.fillStyle = 'rgba(30,15,5,.5)'; x.fillRect(0, y, w, 2);
      for (let sx = r() * 400; sx < w; sx += 450 + r() * 450) x.fillRect(sx, y, 2, ph);
    }
    return c;
  };

  A.wrap = (ctx, text, maxW) => {
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  };

  A.bubble = (ctx, x, y, text, o = {}) => {
    ctx.save();
    ctx.font = `${o.weight || 600} ${o.size || 15}px ${G.FONT}`;
    const lines = A.wrap(ctx, text, o.w || 230), lh = (o.size || 15) + 6;
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 26, h = lines.length * lh + 16;
    const bx = x - w / 2, by = y - h - 14;
    ctx.shadowColor = 'rgba(40,20,5,.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = o.bg || '#fffaf0';
    A.rr(ctx, bx, by, w, h, 12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 9, by + h - 1); ctx.lineTo(x + 9, by + h - 1); ctx.lineTo(x, y - 2); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = o.color || '#3b2a1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, x, by + 9 + i * lh));
    ctx.restore();
  };

  A.badge = (ctx, x, y, kind, t) => {
    ctx.save();
    const s = 1 + Math.sin(t * 5) * 0.06;
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = kind === 'ready' ? '#3f9a5b' : kind === 'wait' ? '#fffaf0' : '#e8872f';
    A.circle(ctx, 0, 0, 17); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = kind === 'wait' ? '#8a6a4a' : '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'ready') { ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-2, 6); ctx.lineTo(8, -6); ctx.stroke(); }
    else if (kind === 'wait') { ctx.fillStyle = '#8a6a4a'; for (let i = -1; i <= 1; i++) { A.circle(ctx, i * 7, 0, 2.6 + (Math.floor(t * 3) % 3 === i + 1 ? 1 : 0)); ctx.fill(); } }
    else { ctx.font = `800 22px ${G.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 1); }
    ctx.restore();
  };

  // plastic sewing button
  A.button = (ctx, x, y, r, holes, hex, shadow = true) => {
    ctx.save();
    if (shadow) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + r * 0.12, y + r * 0.18, r, r * 0.96, 0, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, G.shade(hex, 0.25)); g.addColorStop(1, G.shade(hex, -0.15));
    ctx.fillStyle = g; A.circle(ctx, x, y, r); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = Math.max(0.6, r * 0.06); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(0.6, r * 0.08); A.circle(ctx, x, y, r * 0.78); ctx.stroke();
    ctx.fillStyle = G.shade(hex, -0.55);
    A.holes(x, y, r, holes).forEach(([hx, hy]) => { A.circle(ctx, hx, hy, Math.max(0.8, r * 0.12)); ctx.fill(); });
    ctx.restore();
  };
  A.holes = (x, y, r, n) => { const a = r * 0.36; return n === 4 ? [[x - a, y - a], [x + a, y + a], [x + a, y - a], [x - a, y + a]] : [[x - a, y], [x + a, y]]; };

  // ---------- person (chibi flat illustration, soft outlines) ----------
  A.person = (ctx, x, foot, L, pose = 'stand', t = 0, sc = 1) => {
    ctx.save(); ctx.translate(x, foot); ctx.scale(sc, sc);
    const walk = pose === 'walk', sit = pose === 'sit';
    // gentle idle life only: slow breathing, no leg swing or bouncing
    const step = 0, sw = 0, bob = Math.sin(t * 1.7) * 1.1;
    const LW = 3.2, OL = c => G.shade(c, -0.42), ink = '#2b1d14';
    const hipY = sit ? -92 : -112;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // helpers: outlined limb stroke and outlined filled shape
    const limb = (x1, y1, x2, y2, w, col) => {
      ctx.strokeStyle = OL(col); ctx.lineWidth = w + LW * 2; A.line(ctx, x1, y1, x2, y2);
      ctx.strokeStyle = col; ctx.lineWidth = w; A.line(ctx, x1, y1, x2, y2);
    };
    const blob = (col, path) => { path(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OL(col); ctx.lineWidth = LW; ctx.stroke(); };
    const shoe = (sx, sy) => {
      blob(L.shoes, () => { ctx.beginPath(); ctx.ellipse(sx, sy, 18, 10, 0, 0, 7); });
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(sx - 4, sy - 4, 8, 3, 0, 0, 7); ctx.fill();
    };

    // ground shadow
    ctx.fillStyle = 'rgba(40,25,15,.18)'; ctx.beginPath(); ctx.ellipse(0, 2, (sit ? 48 : 42) - step * 5, 8, 0, 0, 7); ctx.fill();

    // legs
    if (sit) {
      for (const s of [-1, 1]) { limb(s * 16, hipY, s * 22, -60, 26, L.pants); limb(s * 22, -60, s * 22, -16, 24, L.pants); shoe(s * 24, -9); }
    } else {
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * 14, hipY + bob); ctx.rotate(s * sw);
        limb(0, 0, 0, 92, 24, L.pants); shoe(s * 3, 103);
        ctx.restore();
      }
    }
    ctx.translate(0, bob);
    const top = hipY - 118;

    // arms (drawn in front of the torso sides; on the lap when seated)
    const arms = () => {
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * 38, top + 16); ctx.rotate(sw * 0.5 + s * (sit ? 0.3 : -0.12));
        limb(0, 0, 0, 44, 21, G.shade(L.shirt, -0.06));
        limb(0, 48, 0, 76, 13, L.skin);
        blob(L.skin, () => A.circle(ctx, 0, 84, 9.5));
        ctx.restore();
      }
    };

    // long hair falls down the back: drawn before the neck and torso so the body is in front of it
    if ((L.hairStyle || 'short') === 'long') {
      const hy0 = top - 64;
      blob(L.hair, () => { ctx.beginPath(); ctx.moveTo(-54, hy0 - 6); ctx.quadraticCurveTo(-56, hy0 - 52, 0, hy0 - 54); ctx.quadraticCurveTo(56, hy0 - 52, 54, hy0 - 6); ctx.lineTo(50, top + 40); ctx.quadraticCurveTo(0, top + 50, -50, top + 40); ctx.closePath(); });
    }
    // neck
    ctx.fillStyle = G.shade(L.skin, -0.12); ctx.fillRect(-10, top - 24, 20, 30);

    // torso
    const torso = () => {
      ctx.beginPath();
      ctx.moveTo(-28, top); ctx.quadraticCurveTo(-43, top + 2, -43, top + 24);
      ctx.lineTo(-40, hipY + 4); ctx.quadraticCurveTo(0, hipY + 12, 40, hipY + 4);
      ctx.lineTo(43, top + 24); ctx.quadraticCurveTo(43, top + 2, 28, top); ctx.closePath();
    };
    blob(L.shirt, torso);
    torso();
    const tg = ctx.createLinearGradient(-43, 0, 43, 0);
    tg.addColorStop(0, 'rgba(255,255,255,.14)'); tg.addColorStop(0.35, 'rgba(255,255,255,0)'); tg.addColorStop(0.8, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(0,0,0,.14)');
    ctx.fillStyle = tg; ctx.fill();
    // V collar showing the neck
    ctx.fillStyle = G.shade(L.skin, -0.06); ctx.beginPath(); ctx.moveTo(-12, top - 1); ctx.lineTo(0, top + 15); ctx.lineTo(12, top - 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OL(L.shirt); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-15, top - 1); ctx.lineTo(0, top + 18); ctx.lineTo(15, top - 1); ctx.stroke();
    // little chest pocket
    ctx.strokeStyle = G.rgba(OL(L.shirt), 0.55); ctx.lineWidth = 2; A.rr(ctx, -30, top + 30, 15, 13, [1, 1, 5, 5]); ctx.stroke();
    // waistband
    blob(L.pants, () => A.rr(ctx, -40, hipY - 6, 80, 14, 6));
    arms();

    if (L.carry) { // paper bag with the item
      ctx.save(); ctx.translate(50, hipY - 24); ctx.rotate(0.05);
      ctx.strokeStyle = '#7a5434'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(2, 0, 10, Math.PI, 0); ctx.stroke();
      blob('#d4a571', () => A.rr(ctx, -19, 0, 42, 46, 5));
      ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(-17, 2, 38, 6);
      ctx.fillStyle = '#e46b5a'; ctx.beginPath(); ctx.moveTo(2, 22); ctx.bezierCurveTo(-8, 14, -6, 30, 2, 34); ctx.bezierCurveTo(10, 30, 12, 14, 2, 22); ctx.fill();
      ctx.restore();
    }

    // ---- head ----
    // slight, slow head tilt around the neck
    ctx.translate(0, top); ctx.rotate(Math.sin(t * 0.6 + x * 0.01) * 0.03); ctx.translate(0, -top);
    const hy = top - 64;
    const hs = L.hairStyle || 'short';
    if (hs === 'bun') {
      blob(L.hair, () => A.circle(ctx, 0, hy - 54, 18));
      ctx.fillStyle = '#e46b5a'; A.rr(ctx, -11, hy - 42, 22, 7, 3); ctx.fill();
    }
    // ears + face
    for (const s of [-1, 1]) blob(L.skin, () => A.circle(ctx, s * 50, hy + 8, 9));
    blob(L.skin, () => { ctx.beginPath(); ctx.ellipse(0, hy, 52, 49, 0, 0, 7); });

    // front hair
    if (hs === 'elder') {
      ctx.fillStyle = L.hair; ctx.strokeStyle = OL(L.hair); ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) for (const [dx, dy, r] of [[44, -22, 11], [50, -6, 10], [36, -34, 10]]) { A.circle(ctx, s * dx, hy + dy, r); ctx.fill(); ctx.stroke(); }
      for (const [dx, r] of [[-20, 11], [0, 12], [20, 11]]) { A.circle(ctx, dx, hy - 44, r); ctx.fill(); ctx.stroke(); }
      A.circle(ctx, 0, hy - 38, 14); ctx.fill();
    } else {
      blob(L.hair, () => {
        ctx.beginPath(); ctx.ellipse(0, hy - 4, 55, 52, 0, Math.PI * 1.04, Math.PI * 1.96);
        if (hs === 'long') { // side-parted fringe
          ctx.quadraticCurveTo(48, hy + 4, 46, hy + 20); ctx.quadraticCurveTo(30, hy - 12, 8, hy - 22);
          ctx.quadraticCurveTo(-26, hy - 18, -46, hy + 20); ctx.quadraticCurveTo(-48, hy + 4, -54.6, hy - 10.5);
        } else { // short scalloped fringe
          ctx.quadraticCurveTo(46, hy - 2, 42, hy + 8); ctx.quadraticCurveTo(32, hy - 14, 16, hy - 17);
          ctx.quadraticCurveTo(6, hy - 8, -4, hy - 20); ctx.quadraticCurveTo(-16, hy - 9, -26, hy - 17);
          ctx.quadraticCurveTo(-36, hy - 12, -42, hy + 8); ctx.quadraticCurveTo(-46, hy - 2, -54.6, hy - 10.5);
        }
        ctx.closePath();
      });
    }
    // hair shine
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(-6, hy - 6, 40, Math.PI * 1.2, Math.PI * 1.42); ctx.stroke();

    if (hs === 'cap') {
      const cap = L.cap || '#2f62b8';
      blob(cap, () => { ctx.beginPath(); ctx.ellipse(0, hy - 14, 56, 46, 0, Math.PI, 0); ctx.closePath(); });
      ctx.strokeStyle = G.rgba(OL(cap), 0.6); ctx.lineWidth = 2; A.line(ctx, 0, hy - 58, 0, hy - 16);
      blob(G.shade(cap, -0.15), () => { ctx.beginPath(); ctx.ellipse(32, hy - 14, 36, 8, 0.04, 0, 7); });
      blob(G.shade(cap, 0.25), () => A.circle(ctx, 0, hy - 60, 5));
    }

    // face
    const mood = L.mood || 'neutral';
    const blink = (t + (x % 7)) % 4.3 < 0.13; // blink about every 4 seconds
    const ey = hy + 10, ex = 18;
    // blush
    ctx.fillStyle = mood === 'angry' ? 'rgba(230,80,70,.45)' : 'rgba(240,120,110,.35)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 31, hy + 23, 9, 5.5, 0, 0, 7); ctx.fill(); }
    // eyes
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 3.4;
    if (mood === 'happy') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey + 4, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    } else if (blink) {
      for (const s of [-1, 1]) A.line(ctx, s * ex - 6, ey + 1, s * ex + 6, ey + 1);
    } else {
      const eh = mood === 'sad' ? 7.5 : 8.5;
      for (const s of [-1, 1]) {
        ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(s * ex, ey, 6.5, eh, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; A.circle(ctx, s * ex - 2, ey - 3.5, 2.7); ctx.fill(); A.circle(ctx, s * ex + 2.4, ey + 3.5, 1.2); ctx.fill();
      }
    }
    // brows
    ctx.strokeStyle = L.hair === '#b9b4ac' ? '#7a746c' : G.shade(L.hair, -0.1); ctx.lineWidth = 3.2;
    if (mood === 'angry') { A.line(ctx, -26, ey - 17, -11, ey - 11); A.line(ctx, 11, ey - 11, 26, ey - 17); }
    else if (mood === 'sad') { A.line(ctx, -26, ey - 11, -12, ey - 16); A.line(ctx, 12, ey - 16, 26, ey - 11); }
    else for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey - 4, 11, Math.PI * 1.3, Math.PI * 1.7); ctx.stroke(); }
    // nose
    ctx.fillStyle = G.shade(L.skin, -0.18); ctx.beginPath(); ctx.ellipse(0, hy + 19, 2.6, 1.8, 0, 0, 7); ctx.fill();
    // mouth
    ctx.strokeStyle = '#7a2e24'; ctx.fillStyle = '#7a2e24'; ctx.lineWidth = 2.8;
    if (mood === 'happy') {
      ctx.beginPath(); ctx.arc(0, hy + 26, 9, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ec8a80'; ctx.beginPath(); ctx.arc(0, hy + 31, 4.5, Math.PI * 1.05, Math.PI * 1.95, true); ctx.fill();
    } else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, hy + 35, 7, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    else if (mood === 'angry') { ctx.beginPath(); ctx.moveTo(-7, hy + 30); ctx.quadraticCurveTo(0, hy + 26, 7, hy + 30); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, hy + 23, 7, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
    if (mood === 'sad') { ctx.fillStyle = 'rgba(120,180,240,.85)'; ctx.beginPath(); ctx.ellipse(-ex - 4, ey + 16, 2.6, 3.8, 0, 0, 7); ctx.fill(); }
    if (L.glasses) {
      ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2.6;
      for (const s of [-1, 1]) { A.circle(ctx, s * ex, ey, 13); ctx.stroke(); }
      A.line(ctx, -5, ey - 1, 5, ey - 1);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey, 9, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke(); }
    }
    ctx.restore();
  };

  A.portrait = look => {
    const c = A.makeCanvas(220, 240), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, '#f4e3c3'); g.addColorStop(1, '#e2c79c');
    x.fillStyle = g; x.fillRect(0, 0, 220, 240);
    A.person(x, 110, 440, look, 'stand', 0, 1.15);
    c.className = 'portrait';
    return c;
  };

  // small vector icons for task kinds
  A.icon = (ctx, kind, x, y, s = 1, col = '#3b2a1e') => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'clean') { ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(6, -2, 8, 2, 8, 5); ctx.arc(0, 5, 8, 0, Math.PI); ctx.bezierCurveTo(-8, 2, -6, -2, 0, -10); ctx.fill(); }
    else if (kind === 'sew') { A.line(ctx, -8, 8, 8, -8); ctx.beginPath(); ctx.ellipse(6, -6, 2.5, 1.2, -0.8, 0, 7); ctx.stroke(); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(6, -6); ctx.bezierCurveTo(12, 2, -2, 10, -10, 4); ctx.stroke(); }
    else if (kind === 'paint') { ctx.lineWidth = 3; A.line(ctx, 7, -9, -1, 1); ctx.beginPath(); ctx.moveTo(-1, 1); ctx.quadraticCurveTo(-9, 2, -8, 10); ctx.quadraticCurveTo(-2, 9, 1, 3); ctx.closePath(); ctx.fill(); }
    else if (kind === 'glue') { ctx.save(); ctx.rotate(-0.7); A.rr(ctx, -4, -4, 8, 14, 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(0, -11); ctx.lineTo(2, -4); ctx.fill(); ctx.restore(); }
    else if (kind === 'print') { ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(8, -4); ctx.lineTo(8, 5); ctx.lineTo(0, 10); ctx.lineTo(-8, 5); ctx.lineTo(-8, -4); ctx.closePath(); ctx.stroke(); A.line(ctx, -8, -4, 0, 1); A.line(ctx, 8, -4, 0, 1); A.line(ctx, 0, 1, 0, 10); }
    else if (kind === 'check') { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-2, 6); ctx.lineTo(8, -6); ctx.stroke(); }
    ctx.restore();
  };

  // SVG versions for DOM
  G.TASK_SVG = {
    clean: '<svg viewBox="-12 -12 24 24"><path d="M0-10C6-2 8 2 8 5A8 8 0 0 1-8 5C-8 2-6-2 0-10Z"/></svg>',
    sew: '<svg viewBox="-12 -12 24 24"><path d="M-8 8L8-8" stroke-width="2.4"/><path d="M6-6C12 2-2 10-10 4" fill="none" stroke-width="1.5"/></svg>',
    paint: '<svg viewBox="-12 -12 24 24"><path d="M7-9L-1 1" stroke-width="3"/><path d="M-1 1Q-9 2-8 10Q-2 9 1 3Z"/></svg>',
    glue: '<svg viewBox="-12 -12 24 24"><g transform="rotate(-40)"><rect x="-4" y="-4" width="8" height="14" rx="2"/><path d="M-2-4L0-11L2-4Z"/></g></svg>',
    print: '<svg viewBox="-12 -12 24 24"><path d="M0-9L8-4L8 5L0 10L-8 5L-8-4ZM-8-4L0 1L8-4M0 1L0 10" fill="none" stroke-width="2"/></svg>',
  };
  G.TASK_NAME = { clean: 'Tẩy vết bẩn', sew: 'Khâu', paint: 'Pha màu & sơn', glue: 'Dán keo & ép', print: 'Đo & in 3D' };
  G.TASK_COLOR = { clean: '#3f8fc4', sew: '#c9573f', paint: '#9a5bc4', glue: '#d9932f', print: '#2f8f7f' };
})();
