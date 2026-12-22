/* Xưởng Nhỏ - repair tasks (mini-games) */
(() => {
  'use strict';
  const A = G.art, MM = G.MM;
  const T = (G.TASKS = {});

  // Workbench stations (world coordinates)
  G.ST = {
    overview: { x: 1200, y: 575, z: 1.05, r: 0 },
    palette: { x: 606, y: 522, z: 1.05, r: 0 },
    printer: { x: 2080, y: 540, z: 1.22, r: 0 },
    tubes: G.PIG_ORDER.map((k, i) => ({ k, x: 200 + i * 65, y: 372 })),
    dish: { x: 330, y: 605, rx: 92, ry: 70 },
    card: { x: 545, y: 492, w: 236, h: 196 },
    bed: { x: 2080, y: 672 },
  };
  const ST = G.ST;
  const ring = (c, x, y, r, col, w, t) => { const p = 1 + Math.sin(t * 6) * 0.15; c.strokeStyle = col; c.lineWidth = w; A.circle(c, x, y, r * p); c.stroke(); };
  const meter = (c, x, y, w, label, v, col = '#3f9a5b') => {
    c.save(); c.fillStyle = 'rgba(0,0,0,.1)'; for (const g of [5, 3, 1]) { A.rr(c, x - g, y - g + 2, w + g * 2, 50 + g * 2, 12 + g); c.fill(); } c.fillStyle = '#fbf4e6'; A.rr(c, x, y, w, 50, 12); c.fill();
    c.fillStyle = '#3b2a1e'; c.font = `600 13px ${G.FONT}`; c.textBaseline = 'top'; c.fillText(label, x + 14, y + 8);
    c.fillStyle = 'rgba(0,0,0,.12)'; A.rr(c, x + 14, y + 30, w - 28, 9, 5); c.fill();
    c.fillStyle = col; A.rr(c, x + 14, y + 30, Math.max(9, (w - 28) * G.clamp(v, 0, 1)), 9, 5); c.fill(); c.restore();
  };
  T.meter = meter;
  const supply = k => G.state.supplies[k] || 0;

  // ================= CLEAN =================
  T.clean = (b, z) => {
    const CL0 = [
      { id: 'water', name: 'Nước sạch', hex: '#8fc6e8' },
      { id: 'soap', name: 'Xà phòng', sup: 'soap', hex: '#efe6c6' },
      { id: 'degreaser', name: 'Tẩy dầu', sup: 'degreaser', hex: '#f0b44a' },
      { id: 'alcohol', name: 'Cồn', sup: 'alcohol', hex: '#b8a6e8' },
    ];
    const EFF = {
      mud: { water: 1, soap: 0.8, degreaser: 0.35, alcohol: 0.3 }, coffee: { water: 0.3, soap: 1, degreaser: 0.45, alcohol: 0.4 },
      oil: { water: 0.06, soap: 0.35, degreaser: 1, alcohol: 0.45 }, ink: { water: 0.05, soap: 0.15, degreaser: 0.4, alcohol: 1 },
    };
    EFF.oldwax = { water: 0.1, saddle: 1, vinegar: 0.3, alcohol: 0.75 }; EFF.salt = { water: 0.45, saddle: 0.5, vinegar: 1, alcohol: 0.2, eraser: 0.45 }; EFF.gloss = { water: 0.1, eraser: 1, vinegar: 0.3, alcohol: 0.35 };
    const CL = z.cleanerSet === 'leather' ? [
      { id: 'water', name: 'Nước sạch', hex: '#8fc6e8' },
      { id: 'saddle', name: 'Xà phòng yên ngựa', sup: 'saddle', hex: '#d9b77a' },
      { id: 'vinegar', name: 'Nước pha giấm', sup: 'vinegar', hex: '#eee6c4' },
      { id: 'alcohol', name: 'Cồn', sup: 'alcohol', hex: '#b8a6e8' },
    ] : z.cleanerSet === 'suede' ? [
      { id: 'eraser', name: 'Gôm da lộn', sup: 'eraser', hex: '#c9b9e0' },
      { id: 'vinegar', name: 'Nước pha giấm', sup: 'vinegar', hex: '#eee6c4' },
      { id: 'water', name: 'Nước sạch', hex: '#8fc6e8' },
      { id: 'alcohol', name: 'Cồn', sup: 'alcohol', hex: '#b8a6e8' },
    ] : CL0;
    const BR = z.cleanerSet === 'leather' || z.cleanerSet === 'suede' ? 22 : 18;
    const t = { z, chosen: null, wrong: 0, smear: 0, last: null, sfxT: 0, measureT: 0, remain: z.remaining, warned: false, scrubbed: 0 };
    let sctx = z.canvas.getContext('2d', { willReadFrequently: true });
    const TA = G.TOOLART, short = n => n.replace('Xà phòng yên ngựa', 'Xà phòng yên').replace('Nước pha giấm', 'Nước giấm');
    const tr = G.mkTray(b, () => CL.map(c => {
      const n = c.sup ? supply(c.sup) : '∞', h = G.journal.stainHint(z.stainType, c.id);
      return { k: c.id, name: c.name, sub: (c.sup ? G.stockBadge(c.sup) : 'miễn phí') + (h ? ' · ' + (h === 'good' ? '✓ hợp' : h === 'ok' ? '△ tạm' : '✗') : ''), dis: c.sup && n <= 0 && t.chosen !== c.id, icon: x => (c.id === 'eraser' ? TA.eraser(x) : TA.bottle(x, c.hex, short(c.name).toUpperCase())), art: x => (c.id === 'eraser' ? TA.eraser(x) : TA.sponge(x, c.hex)) };
    }), { right: () => '<button class="primary" id="tDone">Xong</button>', after: el => (el.querySelector('#tDone').onclick = finish), onPick: id => choose(id) });
    const bar = () => tr.render();
    function choose(id) {
      if (t.chosen === id) return;
      const c = CL.find(q => q.id === id);
      if (c.sup) { if (supply(c.sup) <= 0) { G.ui.toast(`Hết ${c.name}. Đặt thêm trên laptop (Xưởng Nhỏ Mart).`); return false; } }
      t.chosen = id; t.applied = false;
      t.warned = false; t.scrubbed = 0;
      b.hint(`<b>${z.label}</b> · đang dùng <b>${c.name}</b><br>Giữ chuột và chà đều lên vết bẩn. Bọt càng nhiều, vết càng tan.`);
    }
    function scrub(a, w, press = false) {
      const e = EFF[z.stainType][t.chosen], R = z.RES, L = b.L(a), M = b.L(w), ox = z.x - z.r, oy = z.y - z.r;
      const d = Math.hypot(w.x - a.x, w.y - a.y);
      if (Math.hypot(M.x-z.x, M.y-z.y) > z.r + BR) return;
      const cleaner = CL.find(c => c.id === t.chosen);
      if (cleaner.sup && !G.usePercent(cleaner.sup, press ? 0.25 : d * 0.004)) return;
      if (!t.applied) {
        (z.used ||= []).push(t.chosen);
        if (e < 0.5) t.wrong++;
        t.applied = true;
      }
      sctx.save(); sctx.globalCompositeOperation = 'destination-out'; sctx.lineCap = 'round'; sctx.lineWidth = BR * 2 * R;
      sctx.strokeStyle = `rgba(0,0,0,${Math.min(1, e * (z.cleanerSet === 'leather' || z.cleanerSet === 'suede' ? 1.8 : 1) * (G.has('brush') ? 0.75 : 0.5) * (0.35 + Math.min(d, 30) / 30))})`;
      sctx.beginPath(); sctx.moveTo((L.x - ox) * R, (L.y - oy) * R); sctx.lineTo((M.x - ox) * R + 0.01, (M.y - oy) * R); sctx.stroke(); sctx.restore();
      if (z.stainType === 'ink' && t.chosen === 'water') {
        const px = Math.round((M.x - ox) * R), py = Math.round((M.y - oy) * R);
        if (px >= 0 && py >= 0 && px < z.canvas.width && py < z.canvas.height) {
          const a = sctx.getImageData(px, py, 1, 1).data[3] / 255;
          if (a > 0.15 && t.smear < 1.5) { sctx.save(); sctx.fillStyle = `rgba(27,42,120,${0.035 * a})`; A.circle(sctx, px, py, BR * R * 1.3); sctx.fill(); sctx.restore(); t.smear += d * 0.0015 * a; }
        }
      }
      t.scrubbed += d;
      if (e < 0.5 && t.scrubbed > 900 && !t.warned) { t.warned = true; G.ui.toast('Vết bẩn gần như không trôi... có lẽ nên đổi dung dịch khác.'); }
      const n = Math.min(4, 1 + Math.floor(d / 8));
      for (let i = 0; i < n; i++) b.spawn({ x: w.x + (Math.random() - 0.5) * BR * 1.6, y: w.y + (Math.random() - 0.5) * BR * 1.6, vx: (Math.random() - 0.5) * 20, vy: -10 - Math.random() * 20, life: 0.7 + Math.random() * 0.6, r: 1.5 + Math.random() * 3.5, kind: 'bubble', col: t.chosen === 'water' ? '#d6efff' : '#ffffff' });
      if (G.time - t.sfxT > 0.07) { t.sfxT = G.time; G.sfx.scrub(Math.min(1, d / 25)); }
    }
    function finish() {
      t.remain = G.clamp(G.alphaSum(z.canvas) / z.initAlpha, 0, 1.5); z.remaining = t.remain;
      const left = (z.layers || []).length; if (left) z.remaining = 1;
      const q = (1 - Math.min(1, t.remain)) * 100 - left * 30 - t.wrong * 6 - Math.min(1.5, t.smear) * 12;
      G.journal.learnStain(z.stainType, z.used || [], EFF);
      b.finishTask(q, t.remain < 0.06 ? 'Sạch bong.' : t.remain < 0.25 ? 'Vẫn còn hơi ố.' : 'Vết bẩn còn khá rõ.');
    }
    return {
      z,
      hideCursor: () => !!tr.held,
      begin() { b.focusZone(z); b.hint(`<b>${z.label}</b><br>Lấy <b>lọ dung dịch</b> phù hợp với loại vết bẩn trên khay, rồi giữ chuột chà lên vết.`); bar(); },
      down(w) { if (!tr.need()) return; t.last = w; scrub(w, { x: w.x + 0.1, y: w.y }, true); },
      move(w) { if (b.ptrDown && tr.held && t.last) { scrub(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) {
        t.measureT += dt; if (t.measureT > 0.25) { t.measureT = 0; t.remain = G.clamp(G.alphaSum(z.canvas) / z.initAlpha, 0, 1.5);
          if (t.applied && !(z.layers || []).length && t.remain < 0.05 && !b.ptrDown) { sctx.clearRect(0, 0, z.canvas.width, z.canvas.height); G.sfx.sparkle(); finish(); return; }
          if (z.layers && z.layers.length && t.remain < 0.1 && !b.ptrDown) {
            const L = z.layers.shift(); z.peeled = (z.peeled || 0) + 1;
            Object.assign(z, { stainType: L.stainType, canvas: L.canvas, initAlpha: L.initAlpha }); sctx = z.canvas.getContext('2d', { willReadFrequently: true }); t.remain = 1; t.warned = false; t.scrubbed = 0;
            G.sfx.pop(); for (let k = 0; k < 8; k++) b.spawn({ x: b.inst.ox + z.x + (Math.random() - 0.5) * z.r, y: b.inst.oy + z.y + (Math.random() - 0.5) * z.r, vx: 0, vy: -10, life: 0.8, r: 3, kind: 'star' });
            document.querySelector('#bBar .ttool.held')?.click(); // put the sponge down: the next stain may need another cleaner
            G.ui.toast(`Lớp trên sạch rồi, nhưng bên dưới còn <b>vết ${G.STAIN[z.stainType].name.toLowerCase()}</b>! Có thể phải đổi dung dịch.`, 'tip'); bar();
          }
        }
      },
      drawWorld(c) {
        if (!tr.held) return; const w = b.ptr; c.save();
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.2 / b.cam.z; A.circle(c, w.x, w.y, BR); c.stroke();
        c.restore();
      },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Độ sạch', 1 - Math.min(1, t.remain), '#3f8fc4'); tr.cursor(c); },
    };
  };

  // ================= PAINT (mix + apply) =================
  T.paint = (b, z) => {
    const BRUSH = 7;
    const t = { phase: 'mix', drops: { red: 0, yellow: 0, blue: 0, white: 0, black: 0 }, mix: null, prev: null, swirl: 0, falling: [], hints: 0, cov: 0, last: null, covT: 0, sfxT: 0 };
    const total = () => Object.values(t.drops).reduce((a, v) => a + v, 0) + t.falling.length;
    const match = () => (t.mix ? G.colorMatch(t.mix, z.target) : 0);
    let mask = null;
    function buildMask() {
      const R = z.RES, bb = z.bbox, W = z.paintCanvas.width, H = z.paintCanvas.height, tmp = A.makeCanvas(1, 1).getContext('2d'), idx = [];
      for (let y = 1; y < H; y += 3) for (let x = 1; x < W; x += 3) if (tmp.isPointInPath(z.path, bb.x + x / R, bb.y + y / R)) idx.push(y * W + x);
      mask = idx;
    }
    function coverage() {
      if (!mask) buildMask();
      const d = z.paintCanvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, z.paintCanvas.width, z.paintCanvas.height).data;
      let n = 0; for (const i of mask) if (d[i * 4 + 3] > 140) n++;
      return mask.length ? n / mask.length : 0;
    }
    function recompute() { t.prev = t.mix; t.mix = G.mixPaint(G.PIG_ORDER.map(k => ({ hex: G.PIGMENTS[k].hex, w: t.drops[k] }))); t.swirl = 1; }
    function addDrop(k) {
      if (t.phase !== 'mix') return;
      if (total() >= 16) { G.ui.toast('Đĩa pha đã đầy. Đổ bỏ để pha lại.'); return; }
      if (!G.stock('paint:' + k)) { G.supply.rush('paint:' + k); return; }
      if (!G.usePercent('paint:' + k, 2)) return;
      const tb = ST.tubes.find(q => q.k === k);
      t.falling.push({ k, x: tb.x, y: tb.y + 108, vy: 0, tx: ST.dish.x + (Math.random() - 0.5) * 40, ty: ST.dish.y + (Math.random() - 0.5) * 24 });
      b.tubeSqueeze = { k, t: 0.25 };
    }
    const TA = G.TOOLART; let tr = null;
    const nearDish = w => { const D = ST.dish; return ((w.x - D.x) / D.rx) ** 2 + ((w.y - D.y) / D.ry) ** 2 <= 1.3; };
    function clearDish() { if (!total()) return; G.PIG_ORDER.forEach(k => (t.drops[k] = 0)); t.mix = null; t.falling = []; G.sfx.whoosh(); for (let k = 0; k < 8; k++) b.spawn({ x: ST.dish.x + (Math.random() - 0.5) * 60, y: ST.dish.y, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 30, life: 0.6, r: 5, kind: 'puff', col: '#e9e2d0' }); mixBar(); }
    function mixBar() {
      const held = tr && tr.mode === 'mix' ? tr.held : null;
      tr = G.mkTray(b, () => [
        { k: 'brush', name: 'Cọ vẽ', sub: t.mix ? 'chấm màu, đi tô' : 'pha màu trước', dis: !t.mix, art: c => TA.paintbrush(c, t.mix || '#d8cdb8') },
        { k: 'rag', name: 'Khăn lau', sub: 'lau đĩa, pha lại', art: TA.rag },
      ], {
        right: () => '<button id="pBook">Sổ công thức</button><button id="pHint">Gợi ý</button>',
        after: el => { el.querySelector('#pHint').onclick = hint; el.querySelector('#pBook').onclick = () => G.journal.pickRecipe(c => { G.PIG_ORDER.forEach(k => (t.drops[k] = 0)); t.mix = null; t.falling = []; t.queue = []; Object.entries(c.rec).forEach(([k, n]) => { for (let i = 0; i < n; i++) t.queue.push(k); }); t.qT = 0; G.ui.toast('Đang pha theo công thức <b>' + c.name + '</b>'); mixBar(); }); },
        onPick: k => { if (k === 'brush') { if (!t.mix) return false; G.sfx.drop(); toApply(); return false; } },
      });
      tr.mode = 'mix'; tr.held = held; tr.render();
    }
    function hint() {
      const rec = Object.entries(z.recipe).sort((a, b) => b[1] - a[1]);
      t.hints = Math.min(rec.length, t.hints + 1);
      const shown = rec.slice(0, t.hints).map(([k, w]) => `${G.PIGMENTS[k].name} ${w} giọt`).join(', ');
      G.ui.toast(`Ghi chú nhà sản xuất: <b>${shown}</b>${t.hints < rec.length ? ', ...' : ''}<br><small>Mỗi lần xem gợi ý trừ 5 điểm chất lượng. Tra cứu trên laptop thì không bị trừ.</small>`, 'tip');
    }
    function toApply() {
      t.phase = 'apply';
      b.focusZone(z, { r: -0.12 });
      b.hint(`<b>${z.label}</b><br>Tô kín vùng bị phai bằng màu vừa pha.${z.hideTarget ? '' : ` Độ khớp màu: <b>${match()}%</b>.`}`);
      const doneFn = () => { const cov = coverage(); z.mixHex = t.mix; if (cov > 0.94) { const pc = z.paintCanvas.getContext('2d'), R = z.RES; pc.save(); pc.globalCompositeOperation = 'destination-over'; pc.setTransform(R, 0, 0, R, -z.bbox.x * R, -z.bbox.y * R); pc.fillStyle = t.mix; pc.fill(z.path); pc.restore(); } if (match() >= 85) G.journal.addColor(z.wishColorName || (b.inst.colorName.charAt(0).toUpperCase() + b.inst.colorName.slice(1) + ' · ' + b.inst.name.toLowerCase()), { ...t.drops }, t.mix, 'Pha cho ' + b.order.customer.name); b.finishTask(match() * 0.7 + cov * 30 - t.hints * 5, `Khớp màu ${match()}%, phủ ${Math.round(cov * 100)}%.`); };
      tr = G.mkTray(b, () => [
        { k: 'brush', name: 'Cọ vẽ', sub: z.hideTarget ? 'màu tự pha' : 'khớp ' + match() + '%', art: c => TA.paintbrush(c, t.mix) },
        { k: 'dish', name: 'Đĩa pha màu', sub: 'quay lại pha', icon: c => TA.dish(c, t.mix), art: c => TA.dish(c, t.mix) },
      ], {
        right: () => `<button class="primary" id="pDone" ${t.cov >= 0.85 ? '' : 'disabled'}>Xong</button>`,
        after: el => (el.querySelector('#pDone').onclick = doneFn),
        onPick: k => { if (k === 'dish') { t.phase = 'mix'; b.view('palette'); b.hint('Pha thêm cho khớp màu gốc, rồi cầm <b>cọ vẽ</b> chấm vào màu để đi tô.'); mixBar(); return false; } },
      });
      tr.mode = 'apply'; tr.held = 'brush'; tr.render();
    }
    function paintSeg(a, w) {
      const c = z.paintCanvas.getContext('2d', { willReadFrequently: true }), R = z.RES, bb = z.bbox, L = b.L(a), M = b.L(w);
      c.save(); c.setTransform(R, 0, 0, R, -bb.x * R, -bb.y * R); c.clip(z.path);
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = t.mix; c.globalAlpha = 0.8; c.lineWidth = BRUSH * 2;
      c.beginPath(); c.moveTo(L.x, L.y); c.lineTo(M.x + 0.01, M.y); c.stroke();
      c.globalAlpha = 0.18; c.lineWidth = 1;
      const dx = M.x - L.x, dy = M.y - L.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = -3; i <= 3; i++) { c.strokeStyle = i % 2 ? G.shade(t.mix, 0.25) : G.shade(t.mix, -0.25); c.beginPath(); c.moveTo(L.x + nx * i * 2, L.y + ny * i * 2); c.lineTo(M.x + nx * i * 2, M.y + ny * i * 2); c.stroke(); }
      c.restore();
      if (G.time - t.sfxT > 0.09) { t.sfxT = G.time; G.sfx.paint(); }
    }
    return {
      z,
      hideCursor: () => !!(tr && tr.held),
      begin() { b.view('palette'); b.hint(`<b>${z.label}</b><br>Bấm vào <b>tuýp màu</b> để bóp từng giọt vào đĩa, pha ra đúng <b>màu gốc</b>. Pha xong, cầm <b>cọ vẽ</b> trên khay để đi tô.`); if (z.hideTarget) b.hint(`<b>${z.label}</b><br>Khách dặn: <i>“${z.wish}”</i><br>Hãy tự pha ra màu khách muốn.`); mixBar(); },
      down(w) {
        if (t.phase === 'mix') { for (const tb of ST.tubes) if (Math.abs(w.x - tb.x) < 24 && w.y > tb.y - 10 && w.y < tb.y + 110) { addDrop(tb.k); return; } if (tr && tr.held === 'rag' && nearDish(w)) clearDish(); return; }
        if (!tr.need()) return; t.last = w; paintSeg(w, { x: w.x + 0.1, y: w.y });
      },
      move(w) { if (t.phase === 'apply' && b.ptrDown && t.last && tr.held) { paintSeg(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) {
        if (t.queue && t.queue.length && t.phase === 'mix') { t.qT -= dt; if (t.qT <= 0) { t.qT = 0.32; addDrop(t.queue.shift()); } }
        if (t.phase === 'mix' && tr && tr.held === 'rag' && b.ptrDown && nearDish(b.ptr) && total()) clearDish();
        t.swirl = Math.max(0, t.swirl - dt * 0.8);
        for (let i = t.falling.length - 1; i >= 0; i--) {
          const f = t.falling[i]; f.vy += 1400 * dt; f.y += f.vy * dt; f.x += (f.tx - f.x) * Math.min(1, dt * 4);
          if (f.y >= f.ty) { t.falling.splice(i, 1); t.drops[f.k]++; recompute(); G.sfx.drop(); for (let k = 0; k < 6; k++) b.spawn({ x: f.tx, y: f.ty, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 80, life: 0.35, r: 2 + Math.random() * 2, kind: 'drop', col: G.PIGMENTS[f.k].hex, g: 500 }); if (t.phase === 'mix') tr.render(); }
        }
        if (t.phase === 'apply') { t.covT += dt; if (t.covT > 0.3) { t.covT = 0; t.cov = coverage(); const btn = document.getElementById('pDone'); if (btn) btn.disabled = t.cov < 0.85; } }
      },
      drawWorld(c) {
        const D = ST.dish;
        if (t.mix) {
          c.save(); c.beginPath(); c.ellipse(D.x, D.y, D.rx * 0.72, D.ry * 0.68, 0, 0, 7); c.clip();
          c.fillStyle = t.mix; c.fillRect(D.x - D.rx, D.y - D.ry, D.rx * 2, D.ry * 2);
          if (t.swirl > 0 && t.prev) {
            c.globalAlpha = t.swirl; c.strokeStyle = t.prev; c.lineWidth = 9; c.lineCap = 'round';
            const a0 = G.time * 4;
            for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(D.x, D.y, 18 + k * 16, 12 + k * 11, 0, a0 + k, a0 + k + 2.4); c.stroke(); }
            c.globalAlpha = 1;
          }
          const hg = c.createRadialGradient(D.x - 20, D.y - 18, 2, D.x, D.y, D.rx * 0.7); hg.addColorStop(0, 'rgba(255,255,255,.35)'); hg.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(D.x - D.rx, D.y - D.ry, D.rx * 2, D.ry * 2);
          c.restore();
        }
        t.falling.forEach(f => { c.fillStyle = G.PIGMENTS[f.k].hex; c.beginPath(); c.ellipse(f.x, f.y, 5, 7, 0, 0, 7); c.fill(); });
        // swatch card content
        const C = ST.card;
        c.save(); if (z.hideTarget) { c.fillStyle = '#fffaf0'; c.fillRect(C.x + 14, C.y + 10, 104, 20); c.fillStyle = '#b4651e'; c.font = '700 12px ' + G.FONT; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('KHÁCH MUỐN', C.x + 18, C.y + 24); c.fillStyle = '#efe8da'; A.rr(c, C.x + 18, C.y + 34, 92, 62, 8); c.fill(); c.fillStyle = '#8a7a66'; c.font = '800 30px ' + G.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', C.x + 64, C.y + 64); } else { c.fillStyle = z.target; A.rr(c, C.x + 18, C.y + 34, 92, 62, 8); c.fill(); }
        c.fillStyle = t.mix || '#e8e2d4'; A.rr(c, C.x + 126, C.y + 34, 92, 62, 8); c.fill();
        if (!t.mix) { c.strokeStyle = '#c9c0ae'; c.setLineDash([4, 3]); c.lineWidth = 1.5; A.rr(c, C.x + 126, C.y + 34, 92, 62, 8); c.stroke(); c.setLineDash([]); }
        const m = match();
        c.fillStyle = m >= 90 ? '#2f8a4f' : m >= 70 ? '#c48a2a' : '#b24a3a'; c.font = `800 34px ${G.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(z.hideTarget ? (t.mix ? '?' : '--') : t.mix ? m + '%' : '--', C.x + C.w / 2, C.y + 128);
        c.fillStyle = '#6b5a48'; c.font = `600 11px ${G.FONT}`; c.fillText('ĐỘ KHỚP MÀU', C.x + C.w / 2, C.y + 154);
        c.font = `600 10.5px ${G.FONT}`; c.fillText(G.PIG_ORDER.filter(k => t.drops[k]).map(k => G.PIGMENTS[k].name + ' ' + t.drops[k]).join(' · ') || 'Chưa có giọt nào', C.x + C.w / 2, C.y + 178);
        c.restore();
        if (t.phase === 'apply' && tr.held) { const w = b.ptr; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2 / b.cam.z; A.circle(c, w.x, w.y, BRUSH); c.stroke(); }
      },
      drawScreen(c) { if (t.phase === 'apply') meter(c, 1036, 104, 220, 'Đã phủ màu', t.cov, '#9a5bc4'); if (tr) tr.cursor(c); },
    };
  };

  // ================= SEW =================
  T.sew = (b, z) => {
    const SP = 15, TOL = 10;
    const t = { phase: 'thread', i: 0, tension: 0, snaps: 0, err: 0, lastMove: 0, pullStart: null, threadQ: 0, flash: 0 };
    const off = z.width + 6;
    const P = G.resample(z.pts, SP);
    const targets = P.map((p, k) => ({ bx: p.x, by: p.y, nx: p.nx, ny: p.ny, side: k % 2 ? -1 : 1 }));
    const tpos = s => ({ x: s.bx + s.nx * s.side * off, y: s.by + s.ny * s.side * off });
    const first = z.pts[0], lastP = z.pts[z.pts.length - 1];
    let rot = Math.PI / 2 - Math.atan2(lastP[1] - first[1], lastP[0] - first[0]);
    while (rot > Math.PI / 2) rot -= Math.PI; while (rot < -Math.PI / 2) rot += Math.PI;
    const TA = G.TOOLART;
    const tr = G.mkTray(b, () => Object.entries(G.THREADS).map(([k, v]) => { const own = G.state.threads.includes(k); return { k, name: 'Chỉ ' + v.name.toLowerCase(), sub: G.stockBadge('thread:' + k), dis: !own, icon: c => TA.spool(c, v.hex), art: c => TA.needle(c, v.hex) }; }), {
      onPick: k => { if (t.phase === 'pull') return false; if (z.threadKey === k && t.phase === 'stitch') return; if (z.stitches.length) G.ui.toast('Đổi chỉ: tháo đường khâu cũ, khâu lại từ đầu.'); chooseThread(k); },
    });
    const threadBar = () => tr.render();
    function chooseThread(k) {
      const wish = ((b.order && b.order.wishes) || []).find(w => w.zoneId === z.id), contrast = (b.order && b.order.req === 'contrast') || (wish && wish.id === 'bold'), dE = G.deltaE(G.THREADS[k].hex, z.fabricHex);
      z.threadHex = G.THREADS[k].hex; z.threadKey = k; t.threadQ = wish && (wish.id === 'red' || wish.id === 'white') ? 100 : contrast ? G.clamp(dE * 2, 0, 100) : G.clamp(100 - dE * 1.6, 0, 100);
      z.stitches = []; z.open = 1; t.i = 0; t.phase = 'stitch';
      if (t.threadQ < 70) G.ui.toast(contrast ? 'Khách muốn <b>chỉ tương phản</b>, màu này còn quá giống màu vải.' : 'Chỉ này lệch màu khá nhiều, đường khâu sẽ bị lộ. Lần sau có thể đặt chỉ hợp màu hơn trên <b>laptop</b>.', 'tip');
      b.hint(`<b>${z.label}</b> · chỉ <b>${G.THREADS[k].name}</b><br>Giữ chuột và đưa mũi kim lần lượt qua các điểm sáng. Đi quá nhanh, chỉ sẽ <b>đứt</b>.`);
    }
    function tryHit(w, now = false) {
      if (t.phase !== 'stitch' || t.i >= targets.length) return;
      const L = b.L(w), p = tpos(targets[t.i]), A0 = t.lp || L, dx = L.x - A0.x, dy = L.y - A0.y, k = G.clamp(((p.x - A0.x) * dx + (p.y - A0.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const pass = Math.hypot(A0.x + dx * k - p.x, A0.y + dy * k - p.y), d = Math.hypot(L.x - p.x, L.y - p.y);
      t.lp = L;
      if (pass <= TOL) t.best = Math.min(t.best ?? 99, pass);
      const away = d > (t.near ?? 99) + 0.2; t.near = d;
      if (t.best != null && (now || t.best <= 2 || away)) {
        if (!G.usePercent('thread:' + z.threadKey, 1)) return;
        t.err += t.best; t.best = null; t.near = null; t.wait = 0; z.stitches.push(targets[t.i]); t.i++; G.sfx.stitch();
        b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.35, r: 6, kind: 'ring', col: '#fff3c4' });
        if (t.i >= targets.length) { t.phase = 'pull'; b.hint('Kéo chỉ: <b>giữ chuột và kéo ra xa</b> để siết đường khâu, vết rách sẽ khép lại.'); }
      }
    }
    function snap() {
      t.snaps++; t.tension = 0.25; const n = Math.min(2, z.stitches.length); z.stitches.splice(-n, n); t.i -= n; t.flash = 1;
      G.sfx.snap(); G.ui.toast('Chỉ bị đứt! Đi kim chậm lại.', 'warn');
    }
    return {
      z,
      hideCursor: () => !!tr.held,
      begin() { b.focusZone(z, { r: rot, max: 3.2 }); if (z.wish) b.hint(`<b>${z.label}</b><br>Khách dặn: <i>“${z.wish}”</i><br>Lấy <b>cuộn chỉ</b> trên khay cho đúng ý khách.`); else b.hint(b.order && b.order.req === 'contrast' ? `<b>${z.label}</b><br>Khách muốn <b>chỉ tương phản</b>: chọn màu chỉ thật khác màu vải để đường khâu nổi bật.` : `<b>${z.label}</b><br>Chọn màu chỉ gần với màu vải nhất để đường khâu không bị lộ.`); threadBar(); z.stitches = []; z.open = 1; },
      abort() { z.stitches = []; z.open = 1; },
      down(w) { t.lastMove = performance.now(); if (t.phase === 'pull') { t.pullStart = w; return; } if (!tr.need()) return; t.lp = null; t.best = t.near = null; tryHit(w, true); },
      move(w) {
        if (!b.ptrDown) return;
        const now = performance.now(), dtm = Math.max(0.001, (now - t.lastMove) / 1000); t.lastMove = now;
        if (t.phase === 'stitch' && tr.held) {
          const sp = (b.ptrSpeed || 0), lim = G.has('needle') ? 640 : 420;
          if (sp > lim) t.tension += ((sp - lim) / lim) * dtm * 2.2;
          if (t.tension >= 1) snap(); else tryHit(w);
        } else if (t.phase === 'pull' && t.pullStart) {
          const pull = G.clamp((Math.hypot(w.x - t.pullStart.x, w.y - t.pullStart.y) * b.cam.z) / 200, 0, 1); z.open = Math.min(z.open, 1 - pull);
          if (z.open <= 0.03) { z.open = 0; G.sfx.pop(); const n = targets.length; const q = (100 - Math.max(0, t.err / n - 1) * 5 - t.snaps * 9) * 0.75 + t.threadQ * 0.25; b.finishTask(q, `Đứt chỉ ${t.snaps} lần, hợp màu ${Math.round(t.threadQ)}%.`); }
        }
      },
      up() { t.pullStart = null; },
      update(dt) { if (t.phase === 'stitch' && t.best != null && b.ptrDown) { t.wait = (t.wait || 0) + dt; if (t.wait > 0.15) tryHit(b.ptr, true); } t.tension = Math.max(0, t.tension - dt * 0.45); t.flash = Math.max(0, t.flash - dt * 2); },
      drawWorld(c) {
        const it = b.inst; c.save(); c.translate(it.ox, it.oy);
        if (t.phase === 'stitch') {
          targets.forEach((s, k) => { if (k < t.i) return; const p = tpos(s); if (k === t.i) { ring(c, p.x, p.y, 6, '#ffd36b', 1.6, G.time); c.fillStyle = '#ffd36b'; A.circle(c, p.x, p.y, 1.6); c.fill(); } else { c.fillStyle = 'rgba(255,255,255,.55)'; A.circle(c, p.x, p.y, 1.3); c.fill(); } });
          if (b.ptrDown && z.stitches.length) { const s = z.stitches[z.stitches.length - 1], p = { x: s.bx + s.nx * s.side * (z.width + 5), y: s.by + s.ny * s.side * (z.width + 5) }, L = b.L(b.ptr); c.strokeStyle = z.threadHex; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + L.x) / 2, (p.y + L.y) / 2 + 8, L.x, L.y); c.stroke(); }
        }
        c.restore();
      },
      drawScreen(c) {
        if (t.phase === 'stitch') {
          meter(c, 1036, 104, 220, `Mũi khâu ${t.i}/${targets.length}`, t.i / targets.length, '#c9573f');
          const v = t.tension, col = v > 0.75 ? '#c9473a' : v > 0.45 ? '#d9932f' : '#3f9a5b';
          meter(c, 1036, 162, 220, 'Lực căng chỉ', v, col);
        }
        if (t.flash > 0) { c.fillStyle = `rgba(200,60,40,${t.flash * 0.25})`; c.fillRect(0, 0, G.W, G.H); }
        tr.cursor(c);
      },
    };
  };

  // ================= GLUE =================
  T.glue = (b, z) => {
    const GL = [{ id: 'glue_shoe', name: 'Keo dán giày', hex: '#efd98c' }, { id: 'glue_502', name: 'Keo 502', hex: '#f4f2ea' }];
    const S = G.resample(z.edge, 8), K = S.length;
    const t = { phase: 'pick', chosen: null, hit: new Array(K).fill(false), spill: 0, spillAcc: 0, pressure: 0, inBand: 0, ooze: 0, oozeT: 0, last: null, cov: 0, sfxT: 0 };
    const NEED = 2.4, BAND = G.has('clamp') ? [0.4, 0.92] : [0.45, 0.88];
    const e0 = z.edge[0], e1 = z.edge[z.edge.length - 1], rot = -Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) - 0.1;
    const TA = G.TOOLART;
    const tr = G.mkTray(b, () => [
      ...GL.map(g => ({ k: g.id, name: g.name, sub: G.stockBadge(g.id), dis: (supply(g.id) <= 0 && t.chosen !== g.id) || t.phase === 'clamp', icon: c => TA.gluetube(c, g.hex, g.id === 'glue_502' ? '502' : 'KEO GIÀY'), art: c => TA.gluetube(c, g.hex) })),
      { k: 'clamp', name: 'Kẹp ép', sub: t.cov >= 0.9 ? 'sẵn sàng' : 'phết keo trước', dis: t.cov < 0.9 || t.phase !== 'apply', art: TA.clamp },
    ], { onPick: k => { if (k === 'clamp') { toClamp(); return false; } return pick(k); } });
    const bar = () => tr.render();
    function pick(id) {
      if (t.phase !== 'pick' && t.phase !== 'apply') return;
      if (t.chosen === id) return;
      if (supply(id) <= 0) { G.ui.toast('Hết keo này. Đặt thêm trên laptop (Xưởng Nhỏ Mart).'); return false; }
      t.chosen = id; t.phase = 'apply';
      b.hint(`<b>${z.label}</b> · ${GL.find(g => g.id === id).name}<br>Giữ chuột và rê <b>dọc mép đế</b> (đường nét đứt) để phết keo đều. Lem ra ngoài sẽ bị trừ điểm. Phết xong thì cầm <b>kẹp ép</b>.`);
    }
    function apply(a, w) {
      const L = b.L(w), d = Math.hypot(w.x - a.x, w.y - a.y);
      if (!G.usePercent(t.chosen, a === w ? 0.6 : d * 0.045)) return;
      z.glueUsed = t.chosen;
      let best = 1e9;
      S.forEach((p, i) => { const dd = Math.hypot(L.x - p.x, L.y - p.y); if (dd < best) best = dd; if (dd < 11) t.hit[i] = true; });
      if (best < 22) z.glueDots.push([L.x + (Math.random() - 0.5) * 2, L.y + (Math.random() - 0.5) * 2, best > 11]);
      else { t.spillAcc += d; if (t.spillAcc > 16) { t.spillAcc = 0; t.spill++; z.oozeDots.push([L.x, L.y]); } }
      if (G.time - t.sfxT > 0.12) { t.sfxT = G.time; G.sfx.squeeze(); }
      t.cov = t.hit.filter(Boolean).length / K;
      if (t.cov >= 0.9 && !t.ready) { t.ready = true; G.sfx.pop(); tr.render(); }
    }
    function toClamp() {
      t.phase = 'clamp'; tr.held = null;
      const c = b.cam; b.moveCam({ x: c.x, y: c.y - 10, z: c.z * 0.82, r: c.r * 0.5 }, 0.6);
      b.hint('<b>Kẹp ép:</b> giữ chuột để siết kẹp, nhả để nới. Giữ kim đồng hồ trong <b>vùng xanh</b> cho tới khi keo bám chắc. Ép quá tay (vùng đỏ) keo sẽ trào ra.');
      b.toolbar('<div class="tgroup"><span class="tlabel">Giữ chuột trên bàn để tăng lực ép</span></div>');
    }
    function done() {
      G.journal.learnGlue(z.glueUsed, z.glueUsed === z.correct);
      const gq = z.glueUsed === z.correct ? 35 : 12;
      const q = t.cov * 35 + gq + Math.max(0, 30 - t.spill * 3 - t.ooze * 7);
      b.finishTask(q, `${z.glueUsed === z.correct ? 'Keo đúng loại.' : 'Keo 502 giòn, dễ bung lại.'} Lem ${t.spill}, trào ${t.ooze}.`);
    }
    return {
      z,
      hideCursor: () => t.phase === 'apply' && !!tr.held,
      begin() { z.glueDots = []; z.oozeDots = []; z.open = 1; b.focusZone(z, { r: rot, max: 2.6 }); b.hint(`<b>${z.label}</b><br>Lấy <b>tuýp keo</b> phù hợp với đế cao su trên khay.`); bar(); },
      abort() { z.glueDots = []; z.oozeDots = []; z.open = 1; },
      down(w) { if (t.phase === 'apply' || t.phase === 'pick') { if (!tr.need()) return; t.last = w; apply(w, w); } },
      move(w) { if (t.phase === 'apply' && b.ptrDown && t.last && tr.held) { apply(t.last, w); t.last = w; } },
      up() { t.last = null; },
      update(dt) {
        if (t.phase !== 'clamp' || b.camBusy()) return;
        // pressure rises slower near the top, so a little too much is easy to correct
        if (b.ptrDown) t.pressure += dt * (t.pressure < BAND[1] ? 0.45 : 0.08); else t.pressure -= dt * 0.5;
        t.pressure = G.clamp(t.pressure, 0, 1);
        // a bit over the green band still bonds (only slower); only real over-pressure makes glue ooze
        if (t.pressure >= BAND[0]) t.inBand += dt; // over-pressing still bonds; it only squeezes glue out
        if (t.pressure > 0.96) { t.oozeT += dt; if (t.oozeT > 0.35) { t.oozeT = 0; t.ooze++; const p = S[Math.floor(Math.random() * K)]; z.oozeDots.push([p.x + (Math.random() - 0.5) * 6, p.y + 4]); G.sfx.squeeze(); } }
        // the gap closes as soon as you press (no gap while squeezing, however hard), and stays shut once bonded
        z.open = Math.max(0, 1 - t.inBand / NEED) * (1 - 0.95 * Math.min(1, t.pressure / BAND[0]));
        if (t.inBand >= NEED) { z.open = 0; t.phase = 'done'; G.sfx.clack(); done(); }
      },
      drawWorld(c) {
        const it = b.inst; c.save(); c.translate(it.ox, it.oy);
        if (t.phase === 'apply' || t.phase === 'pick') {
          c.save(); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,215,120,.9)'; c.lineWidth = 1.4; c.beginPath(); z.edge.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
          S.forEach((p, i) => { if (!t.hit[i]) { c.fillStyle = 'rgba(255,215,120,.5)'; A.circle(c, p.x, p.y, 1.4); c.fill(); } });
        }
        if (t.phase === 'clamp' || t.phase === 'done') {
          const mid = S[Math.floor(K / 2)], jaw = 18 + (1 - t.pressure) * 22;
          c.save(); c.translate(mid.x, mid.y);
          c.fillStyle = '#5c646d'; c.strokeStyle = '#2e3338'; c.lineWidth = 1.5;
          // compact C-clamp that only grips the sole seam, so it never hides the laces
          c.translate(30, 0);
          A.rr(c, -10, -64, 16, 160, 6); c.fill(); c.stroke();
          A.rr(c, -10, -64, 58, 14, 5); c.fill(); c.stroke();
          A.rr(c, -10, 82, 58, 14, 5); c.fill(); c.stroke();
          c.fillStyle = '#c9cfd6'; A.rr(c, 26, -50 + (40 - jaw) * 0.9, 18, 10, 3); c.fill();
          c.fillStyle = '#9aa3ad'; c.fillRect(32, -64, 6, 14 + (40 - jaw) * 0.9);
          c.fillStyle = '#d9932f'; A.rr(c, 18, -82, 34, 18, 6); c.fill();
          c.restore();
        }
        c.restore();
      },
      drawScreen(c) {
        if (t.phase === 'apply') { meter(c, 1036, 104, 220, 'Phủ keo dọc mép', t.cov, '#d9932f'); tr.cursor(c); }
        if (t.phase === 'clamp') {
          const x = 1170, y = 150, h = 280;
          c.save(); c.fillStyle = 'rgba(251,244,230,.95)'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; A.rr(c, x - 30, y - 34, 110, h + 90, 14); c.fill(); c.shadowColor = 'transparent';
          c.fillStyle = '#3b2a1e'; c.font = `700 13px ${G.FONT}`; c.textAlign = 'center'; c.fillText('Lực ép', x + 25, y - 14);
          c.fillStyle = '#e9dcc6'; A.rr(c, x, y, 26, h, 8); c.fill();
          c.fillStyle = 'rgba(63,154,91,.55)'; c.fillRect(x, y + h * (1 - BAND[1]), 26, h * (BAND[1] - BAND[0]));
          c.fillStyle = 'rgba(201,71,58,.45)'; c.fillRect(x, y, 26, h * 0.04);
          const py = y + h * (1 - t.pressure); c.fillStyle = '#3b2a1e'; c.beginPath(); c.moveTo(x + 30, py); c.lineTo(x + 44, py - 8); c.lineTo(x + 44, py + 8); c.closePath(); c.fill();
          c.fillStyle = '#3b2a1e'; c.font = `600 12px ${G.FONT}`; c.fillText(`${Math.min(NEED, t.inBand).toFixed(1)} / ${NEED}s`, x + 25, y + h + 26);
          c.fillStyle = 'rgba(0,0,0,.12)'; A.rr(c, x - 14, y + h + 36, 78, 8, 4); c.fill(); c.fillStyle = '#3f9a5b'; A.rr(c, x - 14, y + h + 36, 78 * Math.min(1, t.inBand / NEED), 8, 4); c.fill();
          c.restore();
        }
      },
    };
  };

  // ================= PRINT (measure, design, print, attach) =================
  T.print = (b, z) => {
    const tg = z.target, refR = (tg.d * MM) / 2;
    const t = { phase: 'measure', jaw: 34, drag: false, measured: null, d: 15, th: 2.5, holes: 2, fil: G.state.filaments[0], prog: 0, sfxT: 0, ai: 0, aerr: 0, amiss: 0 };
    const fixedX = z.ref.x - refR, beamY = z.ref.y - refR - 16;
    const jawX = () => fixedX + t.jaw * MM;
    function measureBar() {
      const el = b.toolbar(`<div class="tgroup"><span class="tlabel">Thước kẹp điện tử</span><span class="readout" id="rd">${t.jaw.toFixed(1)} mm</span></div><div class="tgroup"><button class="primary" id="mRec">Ghi số đo</button></div>`);
      el.querySelector('#mRec').onclick = () => {
        t.measured = Math.round(t.jaw * 10) / 10;
        if (t.jaw > tg.d + 4) { G.ui.toast('Hàm thước còn mở rộng quá, hãy kẹp sát vào mép nút.'); return; }
        G.ui.toast(`Đã ghi số đo: <b>Ø ${t.measured.toFixed(1)} mm</b>`); t.d = t.measured; toDesign();
      };
    }
    function toDesign() {
      t.phase = 'design'; b.view('printer');
      b.hint(`<b>Thiết kế ${z.part || 'nút'}</b><br>Đặt thông số theo số đo vừa ghi. Nhìn kỹ chi tiết cũ để chọn <b>số lỗ</b> và <b>màu nhựa</b> (thường dày khoảng 3 mm).`);
      designBar();
    }
    function designBar() {
      if (!t.fil) t.fil = G.state.filaments[0];
      const el = b.toolbar(`<div class="tgroup col"><label>Đường kính <b id="vD">${t.d.toFixed(1)}</b> mm</label><input type="range" id="sD" min="10" max="30" step="0.5" value="${t.d}"></div>
        <div class="tgroup col"><label>Độ dày <b id="vT">${t.th.toFixed(1)}</b> mm</label><input type="range" id="sT" min="1.5" max="5" step="0.5" value="${t.th}"></div>
        <div class="tgroup"><span class="tlabel">Số lỗ</span><button class="tool ${t.holes === 2 ? 'active' : ''}" data-h="2">2</button><button class="tool ${t.holes === 4 ? 'active' : ''}" data-h="4">4</button></div>
        <div class="tgroup"><span class="tlabel">Nhựa</span>${Object.entries(G.FILAMENTS).map(([k, v]) => { const own = G.state.filaments.includes(k); return `<button class="tool sq ${t.fil === k ? 'active' : ''} ${own ? '' : 'locked'}" data-f="${k}" ${own ? '' : 'disabled'} title="${own ? v.name : 'Hết, đặt thêm trên laptop'}"><span class="sw" style="background:${v.hex}"></span><small>${G.stockLabel("fil:" + k)}</small></button>`; }).join('')}</div>
        <div class="tgroup"><button class="primary" id="pGo">In</button></div>`);
      el.querySelector('#sD').oninput = e => { t.d = +e.target.value; el.querySelector('#vD').textContent = t.d.toFixed(1); };
      el.querySelector('#sT').oninput = e => { t.th = +e.target.value; el.querySelector('#vT').textContent = t.th.toFixed(1); };
      el.querySelectorAll('[data-h]').forEach(x => (x.onclick = () => { t.holes = +x.dataset.h; designBar(); }));
      el.querySelectorAll('[data-f]').forEach(x => { if (x.classList.contains('locked')) { x.disabled = false; x.onclick = () => G.supply.rush('fil:' + x.dataset.f); } else x.onclick = () => { t.fil = x.dataset.f; designBar(); }; });
      el.refreshStock = designBar;
      const cost = () => Math.round(G.clamp(t.d * t.d * t.th / 60, 4, 35));
      const button = el.querySelector('#pGo');
      const estimate = () => { button.textContent = t.fil ? 'In · ' + cost() + '% nhựa' : 'Hết nhựa'; };
      el.oninput = estimate;
      estimate();
      button.onclick = () => {
        if (!t.fil || G.stockPercent('fil:' + t.fil) < cost()) {
          G.ui.toast('Không đủ nhựa. Chọn cuộn khác hoặc đặt thêm trên laptop.', 'warn');
          return;
        }
        t.cost = cost(); t.phase = 'printing'; t.prog = 0;
        b.toolbar('<div class="tgroup"><span class="tlabel">Đang in · Nhựa còn ' + G.stockBadge('fil:' + t.fil) + '</span></div>');
        b.hint('Máy in đang đắp từng lớp nhựa.');
      };
    }
    function holesW() { const r = (t.d * MM) / 2; return A.holes(z.x, z.y, r, t.holes); }
    const seq = () => (t.holes === 4 ? [0, 1, 2, 3] : [0, 1, 0, 1]);
    function toAttach() {
      t.phase = 'attach';
      z.printed = { d: t.d, th: t.th, holes: t.holes, hex: G.FILAMENTS[t.fil].hex }; z.placed = true; z.stitchedHoles = 0;
      const it = b.inst; let best = null, bd = 1e9;
      G.state.threads.forEach(k => { const d = G.deltaE(G.THREADS[k].hex, it.color); if (d < bd) { bd = d; best = k; } });
      z.threadHex = best ? G.THREADS[best].hex : it.color;
      b.focusRect(it.ox + z.x - 26, it.oy + z.y - 26, 52, 52, { max: 4.2, r: 0.18 });
      b.hint(`<b>Khâu ${z.part || 'nút'} vào chỗ cũ</b><br>Nhấp lần lượt vào các lỗ đang sáng để kéo chỉ qua.`);
      b.toolbar('<div class="tgroup"><span class="tlabel">Chỉ tự chọn theo màu áo</span></div>');
    }
    function finish() {
      const dq = G.clamp(100 - Math.abs(t.d - tg.d) * 12 - Math.abs(t.th - tg.t) * 14 - (t.holes !== tg.holes ? 30 : 0), 0, 100);
      const bw = ((b.order && b.order.wishes) || []).find(w => w.zoneId === z.id); z.printedKey = t.fil;
      const cq = bw && bw.id !== 'same' ? 100 : G.colorMatch(G.FILAMENTS[t.fil].hex, G.FILAMENTS[tg.color].hex, 1.6);
      const aq = G.clamp(100 - t.aerr * 6 - t.amiss * 8, 0, 100);
      z.sewn = true;
      const fit = Math.abs(t.d - tg.d) <= 0.5 ? 'Nút vừa khít khuyết.' : t.d > tg.d ? 'Nút hơi to, khó cài.' : 'Nút hơi nhỏ, dễ tuột.';
      b.finishTask(dq * 0.6 + cq * 0.25 + aq * 0.15, `${fit} Màu nhựa khớp ${cq}%.`);
    }
    return {
      z,
      begin() {
        z.placed = false; z.sewn = false; z.stitchedHoles = 0;
        const it = b.inst; b.focusRect(it.ox + z.ref.x - 40, it.oy + z.ref.y - 40, 80, 80, { max: 4, r: 0 });
        b.hint(`<b>Đo ${z.part || 'nút'} bên cạnh</b><br>Kéo <b>hàm thước màu vàng</b> sang trái cho tới khi kẹp sát mép, rồi bấm <b>Ghi số đo</b>.`);
        measureBar();
      },
      abort() { z.placed = false; z.stitchedHoles = 0; },
      down(w) {
        const L = b.L(w);
        if (t.phase === 'measure') { if (Math.abs(L.x - jawX()) < 9 && L.y > beamY - 14 && L.y < z.ref.y + 10) t.drag = true; return; }
        if (t.phase === 'attach') {
          const H = holesW(), s = seq(), h = H[s[t.ai]], d = Math.hypot(L.x - h[0], L.y - h[1]);
          if (d <= 3.6) { t.aerr += d; t.ai++; z.stitchedHoles = t.ai; G.sfx.stitch(); b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.3, r: 3, kind: 'ring', col: '#fff3c4' }); if (t.ai >= 4) finish(); }
          else { t.amiss++; G.sfx.fail(); }
        }
      },
      move(w) {
        if (t.phase === 'measure' && t.drag) {
          const L = b.L(w); t.jaw = G.clamp((L.x - fixedX) / MM, tg.d, 40);
          const rd = document.getElementById('rd'); if (rd) rd.textContent = t.jaw.toFixed(1) + ' mm';
        }
      },
      up() { if (t.drag && t.jaw <= tg.d + 0.05) G.sfx.clack(); t.drag = false; },
      update(dt) {
        if (t.phase === 'printing') {
          const previous = t.prog;
          t.prog = Math.min(1, t.prog + dt / (G.has('printer') ? 1.4 : 3));
          G.usePercent('fil:' + t.fil, (Math.round(t.cost * t.prog * 1000) - Math.round(t.cost * previous * 1000)) / 1000);
          const h = t.th * MM * 5 * t.prog, ax = Math.sin(G.time * 7) * ((t.d * MM) / 2) * 5 * 0.8;
          b.printHead = { x: ST.bed.x + ax, y: ST.bed.y - h - 52 };
          if (G.time - t.sfxT > 0.11) { t.sfxT = G.time; G.sfx.printer(); }
          if (t.prog >= 1) { t.phase = 'printed'; b.printHead = null; G.sfx.success(); setTimeout(toAttach, 350); }
        }
      },
      drawWorld(c) {
        const it = b.inst;
        if (t.phase === 'measure') {
          c.save(); c.translate(it.ox, it.oy);
          const jx = jawX();
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(fixedX - 20 + 1.5, beamY - 7 + 2, 90, 10);
          c.fillStyle = '#c9cfd6'; c.fillRect(fixedX - 20, beamY - 7, 90, 10);
          c.strokeStyle = '#7d858d'; c.lineWidth = 0.4; for (let mm = 0; mm <= 40; mm += 2) A.line(c, fixedX + mm * MM, beamY - 7, fixedX + mm * MM, beamY - 7 + (mm % 10 ? 2.5 : 4.5));
          c.fillStyle = '#aab2ba'; c.beginPath(); c.moveTo(fixedX - 3, beamY - 7); c.lineTo(fixedX, beamY - 7); c.lineTo(fixedX, z.ref.y + 4); c.lineTo(fixedX - 3, z.ref.y); c.closePath(); c.fill();
          c.fillStyle = '#e8b93c'; c.beginPath(); c.moveTo(jx, beamY - 10); c.lineTo(jx + 8, beamY - 10); c.lineTo(jx + 8, beamY + 4); c.lineTo(jx + 3, z.ref.y); c.lineTo(jx, z.ref.y + 4); c.closePath(); c.fill();
          c.fillStyle = '#2c3338'; A.rr(c, jx + 9, beamY - 16, 24, 12, 2); c.fill();
          c.fillStyle = '#9ff0d4'; c.font = `700 5.4px ${G.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.jaw.toFixed(1), jx + 21, beamY - 10);
          if (!t.drag) ring(c, jx + 4, beamY - 3, 6, 'rgba(255,215,100,.95)', 0.8, G.time);
          c.restore();
        }
        if (t.phase === 'design' || t.phase === 'printing' || t.phase === 'printed') {
          const B = ST.bed, rx = ((t.d * MM) / 2) * 5, ry = rx * 0.34, H = t.th * MM * 5, col = G.FILAMENTS[t.fil]?.hex || '#aaa';
          const prog = t.phase === 'design' ? 1 : t.prog, layers = Math.max(1, Math.round(t.th * 4)), shown = Math.ceil(layers * prog);
          if (t.phase === 'design') { c.save(); c.globalAlpha = 0.55; c.strokeStyle = '#7fe3ff'; c.lineWidth = 1.2; c.setLineDash([4, 3]); c.beginPath(); c.ellipse(B.x, B.y, rx, ry, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(B.x, B.y - H, rx, ry, 0, 0, 7); c.stroke(); A.line(c, B.x - rx, B.y, B.x - rx, B.y - H); A.line(c, B.x + rx, B.y, B.x + rx, B.y - H); c.restore(); }
          for (let i = 0; i < (t.phase === 'design' ? 0 : shown); i++) { const y = B.y - (H * (i + 1)) / layers; c.fillStyle = i % 2 ? col : G.shade(col, i === shown - 1 ? 0.2 : -0.08); c.beginPath(); c.ellipse(B.x, y + H / layers, rx, ry, 0, 0, 7); c.fill(); }
          if (t.phase !== 'design' && shown > 0) {
            const top = B.y - (H * shown) / layers; c.fillStyle = G.shade(col, 0.1); c.beginPath(); c.ellipse(B.x, top, rx, ry, 0, 0, 7); c.fill();
            if (prog >= 1) { c.fillStyle = G.shade(col, -0.55); const a = rx * 0.36; (t.holes === 4 ? [[-a, -a * 0.34], [a, a * 0.34], [a, -a * 0.34], [-a, a * 0.34]] : [[-a, 0], [a, 0]]).forEach(([hx, hy]) => { c.beginPath(); c.ellipse(B.x + hx, top + hy, rx * 0.12, ry * 0.12, 0, 0, 7); c.fill(); }); }
          }
          c.fillStyle = '#e9f7ff'; c.font = `700 15px ${G.FONT}`; c.textAlign = 'center';
          c.fillText(`Ø ${t.d.toFixed(1)} mm · dày ${t.th.toFixed(1)} mm · ${t.holes} lỗ`, B.x, B.y + 58);
          if (t.phase === 'printing') { c.fillStyle = 'rgba(0,0,0,.35)'; A.rr(c, B.x - 110, B.y + 72, 220, 10, 5); c.fill(); c.fillStyle = '#7fe3ff'; A.rr(c, B.x - 110, B.y + 72, 220 * t.prog, 10, 5); c.fill(); }
        }
        if (t.phase === 'attach') {
          const H = holesW(), s = seq(); c.save(); c.translate(it.ox, it.oy);
          if (t.ai < 4) { const h = H[s[t.ai]]; ring(c, h[0], h[1], 2.6, '#ffd36b', 0.6, G.time); }
          c.restore();
        }
      },
      drawScreen() {},
    };
  };
})();
