/* Xưởng Nhỏ - workbench scene with moving camera */
(() => {
  'use strict';
  const A = G.art, ST = G.ST;
  let woodCanvas = null, worldCanvas = null; const still = {}, moving = {}, glow = {};
  // quality is shown as a word, never a number
  G.grade = q => (q >= 90 ? 'Xuất sắc' : q >= 75 ? 'Tốt' : q >= 55 ? 'Tạm được' : 'Chưa đạt');

  // ---------- static bench world ----------
  function drawMat(c) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#2f5d4c'; A.rr(c, 760, 250, 880, 620, 22); c.fill(); c.restore();
    c.save(); A.rr(c, 760, 250, 880, 620, 22); c.clip();
    const g = c.createRadialGradient(1200, 560, 50, 1200, 560, 600); g.addColorStop(0, '#3b6f5c'); g.addColorStop(1, '#2a5444'); c.fillStyle = g; c.fillRect(760, 250, 880, 620);
    for (let x = 785; x < 1640; x += 25) { c.strokeStyle = (x - 785) % 125 === 0 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.08)'; c.lineWidth = 1; A.line(c, x, 250, x, 870); }
    for (let y = 275; y < 870; y += 25) { c.strokeStyle = (y - 275) % 125 === 0 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.08)'; A.line(c, 760, y, 1640, y); }
    c.strokeStyle = 'rgba(255,230,160,.35)'; c.lineWidth = 1.5; A.line(c, 760, 300, 1640, 860);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.font = `600 11px ${G.FONT}`;
    for (let i = 0; i < 34; i++) c.fillText(String(i), 788 + i * 25, 264);
    c.restore();
  }
  function drawPaletteStation(c, squeeze) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = '#f4f1ea'; A.rr(c, 150, 480, 360, 250, 30); c.fill(); c.restore();
    c.strokeStyle = '#d9d3c6'; c.lineWidth = 2; A.rr(c, 156, 486, 348, 238, 26); c.stroke();
    const D = ST.dish, g = c.createRadialGradient(D.x, D.y - 10, 10, D.x, D.y, D.rx);
    g.addColorStop(0, '#ece7dc'); g.addColorStop(0.75, '#ddd6c7'); g.addColorStop(1, '#c4bcac');
    c.fillStyle = g; c.beginPath(); c.ellipse(D.x, D.y, D.rx, D.ry, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 2; c.stroke();
    [[200, 520], [460, 520], [200, 690], [460, 690]].forEach(([x, y], i) => {
      c.fillStyle = '#e2dccf'; c.beginPath(); c.ellipse(x, y, 26, 18, 0, 0, 7); c.fill();
      c.fillStyle = G.rgba(G.PIGMENTS[G.PIG_ORDER[i]].hex, 0.35); c.beginPath(); c.ellipse(x - 4, y + 2, 12, 7, 0.3, 0, 7); c.fill();
    });
    // tubes
    ST.tubes.forEach(tb => {
      const col = G.PIGMENTS[tb.k].hex, sq = squeeze && squeeze.k === tb.k ? squeeze.t * 12 : 0;
      c.save(); c.translate(tb.x, tb.y);
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
      c.fillStyle = '#e9ebee'; c.beginPath(); c.moveTo(-20 + sq / 3, 0); c.lineTo(20 - sq / 3, 0); c.lineTo(15 - sq / 2, 82); c.lineTo(-15 + sq / 2, 82); c.closePath(); c.fill(); c.restore();
      c.fillStyle = '#b5bcc4'; c.fillRect(-20, -4, 40, 8);
      c.fillStyle = col; c.fillRect(-17 + sq / 3, 22, 34 - (sq * 2) / 3, 34);
      c.fillStyle = tb.k === 'white' || tb.k === 'yellow' ? '#3b2a1e' : 'rgba(255,255,255,.9)'; c.font = `700 10px ${G.FONT}`; c.textAlign = 'center'; c.fillText(G.PIGMENTS[tb.k].name.toUpperCase(), 0, 43);
      c.fillStyle = '#413229'; c.font = `800 10px ${G.FONT}`;
      c.fillText(G.stockLabel('paint:' + tb.k), 0, 71, 32);
      c.fillStyle = '#5b6168'; A.rr(c, -9, 82, 18, 14, 3); c.fill();
      c.fillStyle = col; A.rr(c, -4, 96, 8, 7, 2); c.fill();
      c.restore();
    });
  }
  function drawCard(c) {
    const C = ST.card;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = '#fffaf0'; A.rr(c, C.x, C.y, C.w, C.h, 10); c.fill(); c.restore();
    c.fillStyle = '#6b5a48'; c.font = `700 12px ${G.FONT}`; c.textAlign = 'left'; c.fillText('MÀU GỐC', C.x + 18, C.y + 24); c.fillText('MÀU PHA', C.x + 126, C.y + 24);
  }
  function drawBrush(c) {
    c.save(); c.translate(620, 790); c.rotate(1.1); c.fillStyle = '#b5683a'; A.rr(c, -5, -90, 10, 120, 4); c.fill(); c.fillStyle = '#c0c6cc'; c.fillRect(-6, 30, 12, 16); c.fillStyle = '#3b2a1e'; c.beginPath(); c.moveTo(-6, 46); c.quadraticCurveTo(0, 70, 6, 46); c.fill(); c.restore();
  }
  // part: 'static' = frame, bed and spool (baked once); 'dyn' = rail, moving head and filament (every frame)
  function drawPrinter(c, head, part) {
    const hx = head ? head.x : 2080, hy = head ? head.y : 520;
    if (part === 'dyn') {
      c.fillStyle = '#6a7179'; c.fillRect(1934, hy - 8, 292, 14);
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.fillStyle = '#d9dde2'; A.rr(c, hx - 30, hy - 14, 60, 46, 8); c.fill(); c.restore();
      c.fillStyle = '#2f343a'; A.circle(c, hx - 8, hy + 9, 12); c.fill(); c.strokeStyle = '#59606a'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = G.time * 20 + (k * Math.PI) / 2; A.line(c, hx - 8, hy + 9, hx - 8 + Math.cos(a) * 10, hy + 9 + Math.sin(a) * 10); }
      c.fillStyle = '#c99a3a'; c.beginPath(); c.moveTo(hx + 8, hy + 32); c.lineTo(hx + 22, hy + 32); c.lineTo(hx + 15, hy + 52); c.closePath(); c.fill();
      c.fillStyle = '#e04f3a'; A.circle(c, hx + 22, hy - 4, 3); c.fill();
      c.strokeStyle = 'rgba(236,235,230,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(2110, 260); c.quadraticCurveTo(2160, 380, hx + 15, hy - 14); c.stroke();
      return;
    }
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 10; c.fillStyle = '#353a40'; A.rr(c, 1880, 690, 400, 86, 14); c.fill(); c.restore();
    c.fillStyle = '#2a2e33'; A.rr(c, 1890, 700, 380, 66, 10); c.fill();
    c.fillStyle = '#0f2a2a'; A.rr(c, 2196, 716, 60, 34, 5); c.fill(); c.fillStyle = '#7fe3d0'; c.font = `700 10px ${G.FONT}`; c.textAlign = 'center'; c.fillText('READY', 2226, 737);
    c.fillStyle = '#4a5058'; c.fillRect(1912, 290, 22, 410); c.fillRect(2226, 290, 22, 410);
    c.fillStyle = '#5a616a'; A.rr(c, 1900, 276, 360, 26, 6); c.fill();
    const bg = c.createLinearGradient(0, 672, 0, 692); bg.addColorStop(0, '#6a717a'); bg.addColorStop(1, '#3a4047');
    c.fillStyle = bg; A.rr(c, 1950, 672, 260, 18, 4); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; for (let x = 1960; x < 2210; x += 12) A.line(c, x, 674, x, 688);
    // spool
    c.save(); c.translate(2080, 236); c.fillStyle = '#2b2f34'; A.circle(c, 0, 0, 52); c.fill(); c.fillStyle = '#ecebe6'; A.circle(c, 0, 0, 40); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.08)'; for (let r = 18; r < 40; r += 4) { A.circle(c, 0, 0, r); c.stroke(); }
    c.fillStyle = '#4a5058'; A.circle(c, 0, 0, 12); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.font = `800 13px ${G.FONT}`; c.fillText('XƯỞNG NHỎ · IN 3D', 2080, 293);
  }
  function drawDecor(c) {
    // thread spools
    [['#c9573f', 700, 200], ['#2f62b8', 742, 186], ['#e8b93c', 784, 204], ['#3f9a5b', 720, 240], ['#ecebe6', 764, 236]].forEach(([col, x, y]) => {
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = '#d7b98d'; A.circle(c, x, y, 19); c.fill(); c.restore();
      c.fillStyle = col; A.circle(c, x, y, 15); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; for (let r = 7; r < 15; r += 3) { A.circle(c, x, y, r); c.stroke(); }
      c.fillStyle = '#a8865a'; A.circle(c, x, y, 5); c.fill();
    });
    // scissors
    c.save(); c.translate(1720, 330); c.rotate(-0.5); c.strokeStyle = '#2f343a'; c.lineWidth = 7; A.circle(c, -18, 50, 14); c.stroke(); A.circle(c, 18, 50, 14); c.stroke();
    c.fillStyle = '#c0c6cc'; c.beginPath(); c.moveTo(-6, 36); c.lineTo(4, -60); c.lineTo(8, -58); c.lineTo(6, 36); c.fill(); c.beginPath(); c.moveTo(6, 36); c.lineTo(-4, -60); c.lineTo(-8, -58); c.lineTo(-6, 36); c.fill();
    c.fillStyle = '#2f343a'; A.circle(c, 0, 26, 4); c.fill(); c.restore();
    // pin cushion
    c.save(); c.translate(1700, 790); c.fillStyle = '#b8473a'; A.circle(c, 0, 0, 34); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(0, 0, 34, 10 + k * 3, (k * Math.PI) / 6, 0, 7); c.stroke(); }
    [[-12, -20, '#e8b93c'], [10, -24, '#2f62b8'], [18, -6, '#ecebe6'], [-20, 4, '#3f9a5b']].forEach(([x, y, col]) => { c.strokeStyle = '#c0c6cc'; c.lineWidth = 1.5; A.line(c, x, y, x + 8, y - 22); c.fillStyle = col; A.circle(c, x + 8, y - 22, 4); c.fill(); });
    c.restore();
    // tape measure
    c.save(); c.translate(720, 860); c.fillStyle = '#e8b93c'; A.circle(c, 0, 0, 30); c.fill(); c.fillStyle = '#c99a2a'; A.circle(c, 0, 0, 12); c.fill();
    c.fillStyle = '#f2d36b'; c.fillRect(24, -6, 140, 12); c.fillStyle = '#3b2a1e'; for (let x = 30; x < 160; x += 8) c.fillRect(x, -6, 1, x % 40 === 30 ? 7 : 4); c.restore();
    // coffee mug
    c.save(); c.translate(1740, 160); c.fillStyle = 'rgba(0,0,0,.35)'; A.circle(c, 4, 6, 36); c.fill(); c.fillStyle = '#e9e2d4'; A.circle(c, 0, 0, 34); c.fill(); c.fillStyle = '#4a2c18'; A.circle(c, 0, 0, 26); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-8, -8, 10, 5, -0.6, 0, 7); c.fill(); c.strokeStyle = '#e9e2d4'; c.lineWidth = 8; c.beginPath(); c.arc(40, 0, 12, -1.2, 1.2); c.stroke(); c.restore();
  }

  // ---------- scene ----------
  const B = (G.Bench = {
    // the big table picture is prepared ahead of time (on the menu), so the first visit to the bench does not stutter
    warm() {
      if (worldCanvas) return;
      woodCanvas = A.wood(2800, 1100, { plank: 160, base: '#7d5333', seed: 21 });
      worldCanvas = A.makeCanvas(woodCanvas.width, woodCanvas.height); const w = worldCanvas.getContext('2d'); w.drawImage(woodCanvas, 0, 0); drawMat(w); drawPaletteStation(w, null); drawBrush(w); drawPrinter(w, null, 'static'); drawDecor(w);
      woodCanvas = null; // no longer needed: frees about 12 MB
      G.base(); G.ctx.drawImage(worldCanvas, 0, 0, 1, 1); // hand it to the graphics card now
    },
    enter({ order }) {
      this.order = order; this.inst = order.inst; this.task = null; this.parts = []; this.ptr = { x: 0, y: 0 }; this.ptrDown = false; this.ptrSpeed = 0;
      this.cam = { x: 1200, y: 560, z: 0.55, r: -0.08 }; this.camTo = null; this.hover = -1; this.printHead = null; this.tubeSqueeze = null; this.lastPtr = null;
      G.hud.show(true);
      this.moveCam(ST.overview, 0.7);
      this.sheet();
      // the customer already told us what's wrong: every damage is listed right away (no magnifier/flashlight hunt)
      if (!this.inst.inspected) { this.inst.inspected = true; this.inst.zones.forEach(z => (z.found = true)); }
      G.tutorial('bench', 'Mỗi <b>ghim tròn</b> là một chỗ hư hỏng. Bấm vào ghim (hoặc dòng trong phiếu) để bắt đầu sửa.');
    },
    exit() { G.ui.clear(); },
    // camera
    moveCam(to, dur = 0.8, cb) { this.camFrom = { ...this.cam }; this.camTo = { x: to.x, y: to.y, z: to.z, r: to.r || 0 }; this.camT = 0; this.camDur = dur; this.camCb = cb; G.sfx.whoosh(); },
    camBusy() { return !!this.camTo; },
    view(name, cb) { this.moveCam(ST[name], 0.6, cb); },
    focusRect(x, y, w, h, o = {}) { const zz = G.clamp(Math.min(880 / w, 470 / h), o.min || 1.6, o.max || 3.4); this.moveCam({ x: x + w / 2, y: y + h / 2 + 18 / zz, z: zz, r: o.r || 0 }, o.dur || 0.55, o.cb); },
    focusZone(z, o = {}) { const it = this.inst; this.focusRect(it.ox + z.bbox.x, it.oy + z.bbox.y, z.bbox.w, z.bbox.h, o); },
    toWorld(sx, sy) { const c = this.cam, dx = (sx - 640) / c.z, dy = (sy - 360) / c.z, cs = Math.cos(c.r), sn = Math.sin(c.r); return { x: c.x + dx * cs + dy * sn, y: c.y - dx * sn + dy * cs }; },
    toScreen(wx, wy) { const c = this.cam, dx = wx - c.x, dy = wy - c.y, cs = Math.cos(c.r), sn = Math.sin(c.r); return { x: 640 + (dx * cs - dy * sn) * c.z, y: 360 + (dx * sn + dy * cs) * c.z }; },
    L(w) { return { x: w.x - this.inst.ox, y: w.y - this.inst.oy }; },
    spawn(p) { p.max = p.life; this.parts.push(p); },
    // ui
    toolbar(html) { let el = document.getElementById('bBar'); if (!el) el = G.ui.add('<div class="toolbar" id="bBar"></div>'); el.refreshStock = null; el.className = 'toolbar'; el.innerHTML = html; return el; },
    hint(html) { let el = document.getElementById('bHint'); if (!el) el = G.ui.add('<div class="hintcard" id="bHint"></div>'); el.innerHTML = html; },
    sheet() {
      G.ui.clear();
      const it = this.inst, o = this.order, vis = z => z.found !== false, all = it.zones.filter(vis).every(z => z.done);
      // a paper job sheet: each damage is a handwritten line; done = ticked + crossed out in red pen; click a done line to rub it out and redo
      const TICK = '<svg viewBox="0 0 24 24"><path d="M4 13c3 2 5 5 6 7c2-7 6-12 11-16"/></svg>', STRIKE = '<svg class="pstrike" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M1 6C20 3 35 8 55 5S85 4 99 6"/></svg>';
      const rows = it.zones.map((z, i) => !vis(z) ? '' : `<div class="prow ${z.done ? 'done' : ''}" data-i="${i}" title="${z.done ? 'Bấm để tẩy và làm lại' : G.TASK_NAME[z.task]}"><span class="pbox">${z.done ? TICK : ''}</span><span class="ptxt">${z.label}${STRIKE}</span>${z.done ? `<span class="pq">${G.grade(z.quality)}</span>` : ''}</div>`).join('');
      const retHtml = o.returnKind ? `<div class="req sm"><b>${(G.career && G.career.RETURN_NAME[o.returnKind]) || 'Khách quay lại'}</b><span>Cần làm lại: ${(o.resetLabels || []).join(', ')}</span></div>` : '';
      const reqHtml = retHtml + (o.req && G.REQS ? `<div class="req sm"><b>${G.REQS[o.req].name}</b><span>${G.REQS[o.req].desc}</span></div>` : '') + this.wishHtml();
      const el = G.ui.add(`<div class="panel sheet paper"><span class="ptape"></span><div class="sheet-h"><small>PHIẾU SỬA CHỮA · #${o.id}</small><h3>${it.name}</h3><p>Khách: <b>${o.customer.name}</b> · màu ${it.colorName}</p>${reqHtml}</div><div class="zlist">${rows}</div><button class="primary wide pstamp" id="bDone" ${all ? '' : 'disabled'}>Hoàn tất & gói hàng</button></div>`);
      el.querySelectorAll('.prow').forEach(r => (r.onclick = () => {
        const z = it.zones[+r.dataset.i];
        if (!z.done) return this.openZone(z);
        if (this.camTo || r.classList.contains('erasing')) return;
        r.classList.add('erasing'); G.sfx.snap(); setTimeout(() => this.openZone(z), 420); // rub out the tick and strike, then redo
      }));
      el.querySelector('#bDone').onclick = () => this.complete();
      const back = G.ui.add('<button class="backbtn" id="bBack">← Về cửa hàng</button>');
      back.onclick = () => G.transition(() => G.setScene(G.Shop));
    },
    wishHtml() {
      const w = this.order.wishes || [], v = t => G.voice(this.order.customer.name, t);
      return w.length ? `<div class="wishnote"><small>Lời dặn của khách</small>${w.map(x => `<p>“${v(x.text)}”</p>${this.order.asked && x.clarify ? `<em>${v(x.clarify)}</em>` : ''}`).join('')}</div>` : '';
    },
    // click a finished job to redo it right away (no separate "Làm lại" button)
    openZone(z) {
      if (this.camTo || !z) return;
      if (z.done) { const oldQ = z.quality; G.resetZone(z); G.sfx.snap(); G.ui.toast(`Làm lại <b>${z.label}</b>`); G.log('redo', { order: this.order.id, item: this.inst.type, zone: z.label, oldQ }); }
      this.startTask(z);
    },
    startTask(z) {
      if (this.camTo) return;
      G.ui.clear();
      if ((this.order.wishes || []).length) G.ui.add(`<div class="panel wishcard">${this.wishHtml()}</div>`);
      document.querySelectorAll('.toast.tip').forEach(q => q.remove()); // old tips must not cover the work
      this.taskStart = performance.now();
      this.task = G.TASKS[z.task](this, z);
      const ab = G.ui.add('<button class="backbtn" id="bAbort">Bỏ dở</button>');
      ab.onclick = () => { if (this.task && this.task.abort) this.task.abort(); this.task = null; this.moveCam(ST.overview, 0.8); this.sheet(); };
      this.task.begin();
    },
    finishTask(q, note) {
      const z = this.task.z; z.done = true; z.quality = Math.round(G.clamp(q, 0, 100)); z.seq = (this.inst.seqCounter = (this.inst.seqCounter || 0) + 1); this.task = null; G.cursor('default');
      G.log('task', { order: this.order.id, item: this.inst.type, task: z.task, zone: z.label, quality: z.quality, seconds: Math.round((performance.now() - this.taskStart) / 100) / 10, note: note || '' });
      G.sfx.success();
      // no percentages on screen (only the colour match while mixing paint): drop the "... 87%" clauses from the note
      const nt = (note || '').split(/(?<=[.,])\s*/).filter(s => !/\d\s*%/.test(s)).join(' ').replace(/,\s*$/, '.').trim();
      G.ui.toast(`<b>${z.label}</b> · <b>${G.grade(z.quality)}</b>${nt ? `<br><small>${nt}</small>` : ''}`, z.quality >= 80 ? 'good' : z.quality >= 55 ? '' : 'warn');
      this.ptrDown = false;
      setTimeout(() => { this.moveCam(ST.overview, 0.6); this.sheet(); }, 300);
    },
    complete() {
      const it = this.inst, proc = G.ITEMS[it.type].checkProcedure ? G.ITEMS[it.type].checkProcedure(it) : null;
      const procHtml = proc ? `<div class="proc"><h4>Kiểm tra quy trình</h4>${proc.map(p => `<div class="${p.ok ? 'pok' : 'pbad'}">${p.ok ? '✓' : '✗'} ${p.text}</div>`).join('')}</div>` : '';
      if (proc && G.journal) G.journal.learnProc(proc);
      const fz = it.zones.filter(z => z.found !== false); let q = Math.round(fz.reduce((a, z) => a + z.quality, 0) / Math.max(1, fz.length));
      // suggested order: doing the numbered steps in order gives a cleaner result
      let orderHtml = '';
      if (G.ITEMS[it.type].steps) {
        const st = fz.filter(z => z.step).sort((a, b) => a.seq - b.seq); let bad = 0;
        for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) if (st[i].step > st[j].step) bad++;
        const bonus = bad ? -Math.min(12, bad * 3) : 8; q = G.clamp(q + bonus, 0, 100);
        orderHtml = `<div class="proc"><div class="${bad ? 'pbad' : 'pok'}">${bad ? `✗ Thứ tự làm chưa hợp lý (${bad} chỗ), đồ kém đẹp hơn` : '✓ Làm theo thứ tự hợp lý, đồ đẹp hơn'}</div></div>`;
      }
      this.order.quality = q; this.order.status = 'ready';
      this.order.after = G.snapshot(it); if (G.dayState) this.order.doneAt = G.dayState.elapsed;
      G.log('complete', { order: this.order.id, item: it.type, quality: q });
      G.sfx.success();
      const ba = this.order.before ? `<div class="ba"><figure><img src="${this.order.before}"><figcaption>Trước</figcaption></figure><figure><img src="${this.order.after}"><figcaption>Sau</figcaption></figure></div>` : '';
      const m = G.ui.modal(`<h2>Đã sửa xong ${it.name.toLowerCase()}</h2>${ba}<div class="qbig ${q >= 80 ? 'good' : q >= 55 ? 'mid' : 'bad'}">${G.grade(q)}</div><ul class="qlist">${fz.map(z => `<li><span>${z.label}</span><b>${G.grade(z.quality)}</b></li>`).join('')}</ul>${procHtml}${orderHtml}<p class="muted">${this.order.courier ? 'Về cửa hàng, bấm <b>Đóng gói</b> rồi gọi shipper đến lấy.' : 'Khách sẽ ra quầy nhận đồ.'}</p><div class="row"><button class="primary" id="cOk">Về cửa hàng</button></div>`);
      m.querySelector('#cOk').onclick = () => { G.ui.closeModal(); G.transition(() => G.setScene(G.Shop)); };
    },
    // ---------- 5. diagnosis: magnifier + flashlight ----------
    startInspect() {
      const b = this, it = this.inst, DARK = z => ['inside', 'cond', 'fill', 'nap'].includes(z.type), t = { hov: {}, t0: performance.now() };
      const count = () => it.zones.filter(z => z.found).length;
      const finish = () => {
        if (!count()) { G.ui.toast('Chưa phát hiện chỗ hư nào. Soi kỹ lại nhé.'); return; }
        it.inspected = true; b.task = null; b.inspecting = false; G.cursor('default');
        G.log('inspect', { order: b.order.id, item: it.type, found: count(), total: it.zones.length, seconds: Math.round((performance.now() - t.t0) / 1000) });
        b.moveCam(ST.overview, 0.8); b.sheet();
      };
      const tr = G.mkTray(b, () => [
        { k: 'lens', name: 'Kính lúp', sub: 'soi bề mặt', art: c => { c.scale(0.55, 0.55); G.TOOLART.lens(c); }, icon: c => { c.translate(-10, -40); c.scale(0.5, 0.5); G.TOOLART.lens(c); } },
        { k: 'torch', name: 'Đèn pin', sub: 'rọi chỗ khuất', art: G.TOOLART.torch, icon: c => { c.translate(0, -10); G.TOOLART.torch(c); } },
      ], { right: () => `<span class="tlabel" id="insN">Đã thấy ${count()} chỗ hư</span><button class="primary" id="iDone">Xong kiểm tra</button>`, after: el => (el.querySelector('#iDone').onclick = finish) });
      G.ui.clear();
      this.inspecting = true;
      // looking inside the shoe: click the opening with the torch to peek in
      const inZ = it.zones.find(z => z.type === 'inside'), C = { x: 640, y: 390, rx: 330, ry: 190 };
      const GRIME = [[-140, 10, 48], [70, 44, 40], [170, -24, 34], [-30, 74, 36], [-215, -46, 28]];
      Object.assign(t, { peek: 0, peekOn: false, seen: 0, exitT: 0 });
      const HINT = '<b>Kiểm tra đồ trước khi sửa</b><br>Cầm <b>kính lúp</b> soi bề mặt, <b>đèn pin</b> rọi chỗ khuất (da khô, nếp gấp). Muốn xem <b>bên trong giày</b>, cầm đèn pin và bấm vào miệng giày. Chỗ nào bỏ sót, khách sẽ phát hiện khi nhận đồ!';
      const exitPeek = () => { t.peekOn = false; t.exitT = 0; G.sfx.whoosh(); b.hint(HINT); };
      const found = z => { z.found = true; G.sfx.pop(); G.ui.toast(`Phát hiện: <b>${z.label}</b>`, 'tip'); const el = document.getElementById('insN'); if (el) el.textContent = `Đã thấy ${count()} chỗ hư`; };
      function drawInside(c, a) {
        c.save(); c.globalAlpha = a;
        c.fillStyle = 'rgba(10,6,4,.96)'; c.fillRect(0, 0, G.W, G.H);
        c.fillStyle = G.shade(it.color, 0.1); c.beginPath(); c.ellipse(C.x, C.y, C.rx + 30, C.ry + 26, 0, 0, 7); c.fill();
        const g = c.createRadialGradient(C.x, C.y - 40, 40, C.x, C.y, C.rx); g.addColorStop(0, '#d2ab7e'); g.addColorStop(1, '#5e3e24');
        c.fillStyle = g; c.beginPath(); c.ellipse(C.x, C.y, C.rx, C.ry, 0, 0, 7); c.fill();
        c.fillStyle = '#b98f66'; c.beginPath(); c.ellipse(C.x, C.y + 20, C.rx * 0.86, C.ry * 0.8, 0, 0, 7); c.fill();
        c.strokeStyle = 'rgba(80,50,25,.35)'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(C.x, C.y + 20, C.rx * 0.8, C.ry * 0.72, 0, 0, 7); c.stroke(); c.setLineDash([]);
        if (inZ && !inZ.done) {
          GRIME.forEach(([dx, dy, r]) => { const gg = c.createRadialGradient(C.x + dx, C.y + dy, 2, C.x + dx, C.y + dy, r); gg.addColorStop(0, 'rgba(60,38,18,.75)'); gg.addColorStop(1, 'rgba(60,38,18,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(C.x + dx, C.y + dy, r, r * 0.6, 0.3, 0, 7); c.fill(); });
          c.fillStyle = 'rgba(120,150,90,.55)'; for (let i = 0; i < 26; i++) { A.circle(c, C.x - 220 + ((i * 53) % 260), C.y - 60 + ((i * 37) % 70), 1.6 + (i % 3)); c.fill(); }
          c.strokeStyle = 'rgba(150,190,90,.45)'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 0; y < 90; y += 6) { const x = C.x - 120 + k * 120 + Math.sin(y * 0.15 + G.time * 3 + k) * 10; y ? c.lineTo(x, C.y - 110 - y) : c.moveTo(x, C.y - 110 - y); } c.stroke(); }
        }
        c.fillStyle = 'rgba(255,255,255,.55)'; c.font = `800 18px ${G.FONT}`; c.textAlign = 'center'; c.fillText('XƯỞNG NHỎ', C.x, C.y + 34);
        c.fillStyle = 'rgba(255,250,240,.85)'; c.font = `700 14px ${G.FONT}`; c.fillText('Bấm ra ngoài vùng lót giày để quay lại', C.x, C.y + C.ry + 62);
        c.restore();
      }
      this.task = {
        hideCursor: () => !!tr.held,
        begin() {},
        down(w) {
          if (!tr.need()) return;
          const p = b.toScreen(w.x, w.y);
          if (t.peekOn) { if (((p.x - C.x) / C.rx) ** 2 + ((p.y - C.y) / C.ry) ** 2 > 1.15) exitPeek(); return; }
          const m = inZ && b.pinPos(inZ);
          if (m && Math.hypot(p.x - m.x, p.y - m.y) < 70) {
            if (tr.held !== 'torch') { G.ui.toast('Bên trong giày tối lắm, cầm <b>đèn pin</b> mới nhìn thấy.'); return; }
            t.peekOn = true; t.seen = 0; G.sfx.whoosh();
            b.hint('<b>Soi bên trong giày</b><br>Rọi đèn pin khắp lót giày xem có bẩn, mốc, có mùi không.');
          }
        },
        update(dt) {
          t.peek = G.clamp(t.peek + (t.peekOn ? 1 : -1) * dt * 4, 0, 1);
          if (t.exitT > 0) { t.exitT -= dt; if (t.exitT <= 0 && t.peekOn) exitPeek(); }
          if (!tr.held || b.camBusy()) return;
          const p = b.toScreen(b.ptr.x, b.ptr.y);
          if (t.peekOn) {
            if (inZ && !inZ.found && tr.held === 'torch' && GRIME.some(([dx, dy, r]) => Math.hypot(p.x - C.x - dx, p.y - C.y - dy) < r + 40)) {
              t.seen += dt; if (t.seen > 0.7) { found(inZ); t.exitT = 1.4; }
            }
            return;
          }
          it.zones.forEach(z => {
            if (z.found || z === inZ) return;
            const q = b.pinPos(z), ok = DARK(z) ? tr.held === 'torch' : tr.held === 'lens', d = Math.hypot(p.x - q.x, p.y - q.y);
            if (ok && d < 60) { t.hov[z.id] = (t.hov[z.id] || 0) + dt; if (t.hov[z.id] > 0.35) { const w = b.toWorld(q.x, q.y); b.spawn({ x: w.x, y: w.y, vx: 0, vy: 0, life: 0.7, r: 14, kind: 'ring', col: '#ffd36b' }); found(z); } }
            else t.hov[z.id] = Math.max(0, (t.hov[z.id] || 0) - dt);
          });
        },
        drawScreen(c) {
          const p = b.toScreen(b.ptr.x, b.ptr.y);
          if (t.peek > 0) drawInside(c, t.peek);
          if (t.peek < 0.5 && inZ && !inZ.found && tr.held === 'torch') {
            const m = b.pinPos(inZ), pu = 1 + Math.sin(G.time * 5) * 0.08;
            c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,215,120,.9)'; c.lineWidth = 2; A.circle(c, m.x, m.y, 40 * pu); c.stroke(); c.restore();
            c.font = `700 12px ${G.FONT}`; const tw = c.measureText('Bấm để soi vào trong').width + 18; c.fillStyle = 'rgba(59,42,30,.9)'; A.rr(c, m.x - tw / 2, m.y - 72, tw, 24, 12); c.fill();
            c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Bấm để soi vào trong', m.x, m.y - 60); c.textBaseline = 'alphabetic';
          }
          if (t.peek > 0 && inZ && inZ.found) { c.fillStyle = '#c9473a'; A.circle(c, C.x, C.y - 30, 16); c.fill(); c.fillStyle = '#fff'; c.font = `800 20px ${G.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', C.x, C.y - 29); c.textBaseline = 'alphabetic'; }
          if (t.peekOn && inZ && !inZ.found && t.seen > 0.02) { c.strokeStyle = '#ffd36b'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 30, -Math.PI / 2, -Math.PI / 2 + (t.seen / 0.7) * Math.PI * 2); c.stroke(); }
          if (tr.held === 'torch') {
            const g = c.createRadialGradient(p.x, p.y, 50, p.x, p.y, 260); g.addColorStop(0, 'rgba(6,4,2,0)'); g.addColorStop(1, 'rgba(6,4,2,.86)'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
            c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 120); lg.addColorStop(0, 'rgba(255,240,200,.18)'); lg.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = lg; c.fillRect(p.x - 120, p.y - 120, 240, 240); c.restore();
          }
          if (tr.held === 'lens') {
            const k = c.canvas.width / G.W;
            c.save(); c.beginPath(); c.arc(p.x, p.y, 24, 0, 7); c.clip(); c.drawImage(c.canvas, (p.x - 12) * k, (p.y - 12) * k, 24 * k, 24 * k, p.x - 24, p.y - 24, 48, 48); c.restore();
          }
          if (t.peek < 0.5) it.zones.forEach(z => {
            if (z === inZ && !z.found) return;
            const q = b.pinPos(z), h = t.hov[z.id] || 0;
            if (z.found) { const pu = 1 + Math.sin(G.time * 4 + q.x) * 0.06; c.save(); c.translate(q.x, q.y - 22); c.scale(pu, pu); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 2; c.fillStyle = '#fff'; A.circle(c, 0, 0, 17); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#d63c2f'; A.circle(c, 0, 0, 14); c.fill(); c.fillStyle = '#fff'; c.font = `900 19px ${G.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 1); c.textBaseline = 'alphabetic'; c.restore(); }
            else if (h > 0.02) { c.strokeStyle = '#ffd36b'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 26, -Math.PI / 2, -Math.PI / 2 + (h / 0.35) * Math.PI * 2); c.stroke(); }
          });
          tr.cursor(c);
        },
      };
      this.moveCam(ST.overview, 0.6);
      this.hint(inZ ? HINT : '<b>Kiểm tra đồ trước khi sửa</b><br>Cầm <b>kính lúp</b> soi bề mặt, <b>đèn pin</b> rọi chỗ khuất. Chỗ nào bỏ sót, khách sẽ phát hiện khi nhận đồ!');
      tr.render();
      G.tutorial('inspect', 'Thợ giỏi phải <b>tự tìm ra hư hỏng</b>. Giữ kính lúp hoặc đèn pin rà qua món đồ, chỗ hư sẽ hiện dấu <b>!</b> đỏ.');
    },
    skipInspect() { this.inst.zones.forEach(z => (z.found = true)); this.inst.inspected = true; this.task = null; this.inspecting = false; this.sheet(); },
    // input
    down(x, y) {
      const w = this.toWorld(x, y); this.ptr = w; this.ptrDown = true; this.lastPtr = { x: w.x, y: w.y, t: performance.now() };
      if (this.camTo) return;
      if (this.task) { if (this.task.down) this.task.down(w); return; }
      if (this.hover < 0) return;
      const z = this.inst.zones[this.hover];
      if (!z.done) return this.openZone(z);
      // a finished job is never restarted by a stray click on the shoe: redo only by rubbing out its line on the paper
      const row = document.querySelector(`.prow[data-i="${this.hover}"]`);
      if (row) { row.classList.remove('pnudge'); void row.offsetWidth; row.classList.add('pnudge'); }
      if (!this.nudgeT || G.time - this.nudgeT > 2.5) { this.nudgeT = G.time; G.ui.toast(`<b>${z.label}</b> đã xong.<br><small>Muốn làm lại thì bấm vào dòng đó trên phiếu để tẩy.</small>`); }
    },
    move(x, y) {
      const w = this.toWorld(x, y); this.ptr = w;
      const now = performance.now();
      if (this.lastPtr) { const dt = Math.max(0.001, (now - this.lastPtr.t) / 1000); const sp = Math.hypot(w.x - this.lastPtr.x, w.y - this.lastPtr.y) / dt; this.ptrSpeed = this.ptrSpeed * 0.6 + sp * 0.4; }
      this.lastPtr = { x: w.x, y: w.y, t: now };
      if (this.camTo) return;
      if (this.task) { const tk = this.task; if (tk.move) tk.move(w); G.cursor(this.task && tk.hideCursor && tk.hideCursor() ? 'none' : this.task ? 'crosshair' : 'default'); return; }
      this.hover = -1;
      this.inst.zones.forEach((z, i) => { if (z.found === false) return; const p = this.pinPos(z); if (Math.hypot(x - p.x, y - (p.y - 34)) < 24) this.hover = i; });
      G.cursor(this.hover >= 0 && !this.inst.zones[this.hover].done ? 'pointer' : 'default');
    },
    up() { this.ptrDown = false; this.ptrSpeed = 0; if (this.task && this.task.up) this.task.up(this.ptr); },
    pinPos(z) { const it = this.inst; if (z.pin) return this.toScreen(it.ox + z.pin.x, it.oy + z.pin.y); return this.toScreen(it.ox + z.bbox.x + z.bbox.w / 2, it.oy + z.bbox.y + z.bbox.h / 2); },
    update(dt) {
      if (G.dayState) { G.dayState.elapsed += dt; G.dayState.clock = Math.min(18, G.dayState.clock + dt / 108); G.supply.deliver(); }
      if (this.camTo) {
        this.camT += dt; const k = G.ease.inOut(Math.min(1, this.camT / this.camDur)), f = this.camFrom, t = this.camTo;
        this.cam = { x: G.lerp(f.x, t.x, k), y: G.lerp(f.y, t.y, k), z: f.z * Math.pow(t.z / f.z, k), r: G.lerp(f.r, t.r, k) };
        if (this.camT >= this.camDur) { this.cam = { ...t }; this.camTo = null; const cb = this.camCb; this.camCb = null; if (cb) cb(); }
      }
      if (this.tubeSqueeze) { this.tubeSqueeze.t -= dt; if (this.tubeSqueeze.t <= 0) this.tubeSqueeze = null; }
      if (this.task && this.task.update) this.task.update(dt);
      for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.life -= dt; if (p.life <= 0) { this.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; }
    },
    draw(c) {
      c.fillStyle = '#1c130d'; c.fillRect(0, 0, G.W, G.H);
      const cam = this.cam, view = x => { x.translate(640, 360); x.scale(cam.z, cam.z); x.rotate(cam.r); x.translate(-cam.x, -cam.y); };
      // everything that never moves is baked once into one picture (shadows are costly to redraw every frame)
      if (!worldCanvas) this.warm();
      const scene = x => { x.save(); view(x); x.drawImage(worldCanvas, 0, 0); x.translate(this.inst.ox, this.inst.oy); G.ITEMS[this.inst.type].draw(x, this.inst); x.restore(); };
      if (this.camTo) {
        const I = this.inst, sole = I.zones.find(q => q.id === 'sole'), prep = I.zones.find(q => q.id === 'prep'), sig = [this.order.id, I.type, I.color, sole ? sole.open : 0, prep ? prep.treeIn : 0].join();
        if (moving.sig !== sig || moving.inst !== I) { moving.cv ||= A.makeCanvas(1720, 1240); const x = moving.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1720, 1240); x.setTransform(2, 0, 0, 2, 100, 100); G.ITEMS[I.type].draw(x, I); moving.sig = sig; moving.inst = I; }
        c.save(); view(c); c.drawImage(worldCanvas, 0, 0); c.drawImage(moving.cv, I.ox - 50, I.oy - 50, 860, 620); c.restore();
      }
      else {
        // table + item only change when the camera or the item itself changes; the damage and tools are drawn live on top
        const I = this.inst, zz = id => I.zones.find(q => q.id === id), sole = zz('sole'), prep = zz('prep');
        const sig = [G.pix, cam.x, cam.y, cam.z, cam.r, I.type, this.order.id, I.color, sole ? sole.open : 0, prep ? prep.treeIn : 0].join();
        if (still.sig !== sig || still.inst !== I) {
          const w = Math.round(G.W * G.pix), h = Math.round(G.H * G.pix); if (!still.cv || still.cv.width !== w || still.cv.height !== h) still.cv = A.makeCanvas(w, h);
          const x = still.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#1c130d'; x.fillRect(0, 0, w, h); x.setTransform(G.pix, 0, 0, G.pix, 0, 0); scene(x); still.sig = sig; still.inst = I;
        }
        c.drawImage(still.cv, 0, 0, G.W, G.H);
      }
      c.save(); view(c);
      if (this.tubeSqueeze) drawPaletteStation(c, this.tubeSqueeze);
      if (this.task && this.task.z && this.task.z.type === 'fade') drawCard(c); // only while mixing paint, so it does not stick out behind other jobs
      if (this.task || this.camTo) drawPrinter(c, this.printHead, 'dyn');
      const it = this.inst;
      c.save(); c.translate(it.ox, it.oy); G.drawZones(c, it); c.restore();
      if (this.task && this.task.drawWorld) this.task.drawWorld(c);
      for (const p of this.parts) {
        const a = p.life / p.max;
        if (p.kind === 'bubble') { c.fillStyle = G.rgba(p.col, 0.55 * a); A.circle(c, p.x, p.y, p.r); c.fill(); c.strokeStyle = `rgba(255,255,255,${0.8 * a})`; c.lineWidth = 0.6; c.stroke(); c.fillStyle = `rgba(255,255,255,${a})`; A.circle(c, p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25); c.fill(); }
        else if (p.kind === 'puff') { c.fillStyle = G.rgba(p.col, 0.32 * a); A.circle(c, p.x, p.y, p.r * (2.2 - a)); c.fill(); }
        else if (p.kind === 'star') { const s = p.r * (0.5 + Math.sin((1 - a) * Math.PI)); c.fillStyle = `rgba(255,255,240,${Math.min(1, a * 1.5)})`; c.beginPath(); c.moveTo(p.x, p.y - s * 2); c.lineTo(p.x + s * 0.35, p.y - s * 0.35); c.lineTo(p.x + s * 2, p.y); c.lineTo(p.x + s * 0.35, p.y + s * 0.35); c.lineTo(p.x, p.y + s * 2); c.lineTo(p.x - s * 0.35, p.y + s * 0.35); c.lineTo(p.x - s * 2, p.y); c.lineTo(p.x - s * 0.35, p.y - s * 0.35); c.closePath(); c.fill(); }
        else if (p.kind === 'ring') { c.strokeStyle = G.rgba(p.col, a); c.lineWidth = 1.2; A.circle(c, p.x, p.y, p.r * (1.8 - a)); c.stroke(); }
        else { c.fillStyle = G.rgba(p.col, a); A.circle(c, p.x, p.y, p.r); c.fill(); }
      }
      c.restore();
      const light = c => {
      c.save(); view(c);
      // warm lamp light
      const lg = c.createRadialGradient(1200, 520, 100, 1200, 520, 900); lg.addColorStop(0, 'rgba(255,214,150,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.28)');
      c.fillStyle = lg; c.fillRect(-200, -200, 2800, 1500);
      c.restore();
      // screen vignette (stronger when zoomed for a depth-of-field feel)
      const vz = G.clamp((cam.z - 1) / 2.5, 0, 1);
      const vg = c.createRadialGradient(640, 360, 260 - vz * 60, 640, 360, 760);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,6,3,${0.45 + vz * 0.3})`);
      c.fillStyle = vg; c.fillRect(0, 0, G.W, G.H);
      };
      if (this.camTo) light(c);
      else {
        const sig = [cam.x, cam.y, cam.z, cam.r].join();
        if (glow.sig !== sig) { glow.cv ||= A.makeCanvas(640, 360); const x = glow.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 360); x.setTransform(0.5, 0, 0, 0.5, 0, 0); light(x); glow.sig = sig; }
        c.drawImage(glow.cv, 0, 0, G.W, G.H);
      }
      // pins
      if (!this.task && !this.camTo) {
        // bigger pins with a pulsing halo; every open job gets a label, placed so labels do not overlap
        const vis = it.zones.map((z, i) => ({ z, i })).filter(q => q.z.found !== false), placed = [];
        const overlaps = r => placed.some(q => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
        const labels = [];
        vis.forEach(({ z, i }, n) => {
          const p = this.pinPos(z), hov = i === this.hover, s = (hov ? 1.2 : 1.08), col = z.done ? '#3f9a5b' : G.TASK_COLOR[z.task];
          const bob = z.done ? 0 : Math.sin(G.time * 3 + i) * 3;
          c.save(); c.translate(p.x, p.y); c.scale(s, s);
          c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 2, 8, 3.5, 0, 0, 7); c.fill();
          if (!z.done) { const ph = (G.time * 0.9 + n * 0.23) % 1; c.strokeStyle = G.rgba(col, 0.55 * (1 - ph)); c.lineWidth = 3; A.circle(c, 0, -34 + bob, 20 + ph * 14); c.stroke(); }
          c.translate(0, bob);
          c.fillStyle = 'rgba(0,0,0,.13)'; for (const g of [6, 3]) { c.beginPath(); c.arc(0, -31, 20 + g, 0, 7); c.fill(); }
          c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, -22); c.arc(0, -34, 20, Math.PI * 0.78, Math.PI * 2.22); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(59,42,30,.25)'; c.lineWidth = 1.5; c.stroke();
          c.fillStyle = col; A.circle(c, 0, -34, 16); c.fill();
          A.icon(c, z.done ? 'check' : z.task, 0, -34, 0.95, '#fff');
          c.restore();
          if (!z.done || hov) labels.push({ z, p: { x: p.x, y: p.y + bob * s - 34 * s }, hov });
        });
        vis.forEach(({ z }) => { const p = this.pinPos(z); placed.push({ x: p.x - 20, y: p.y - 56, w: 40, h: 56 }); }); // labels keep clear of every pin
        c.font = `700 13px ${G.FONT}`;
        const lab = (z, hov) => (z.done && hov ? 'Đã xong: ' + z.label : z.label);
        labels.forEach(({ z, p, hov }) => {
          const w = c.measureText(lab(z, hov)).width + 22, h = 26, tries = [[26, -13], [-26 - w, -13], [26, -42], [26, 16], [-26 - w, -42], [-26 - w, 16], [-w / 2, 38], [-w / 2, -52], [-20, 66]];
          let r = null; for (const [dx, dy] of tries) { const q = { x: p.x + dx, y: p.y + dy, w, h }; if (q.x < 318) continue; /* the paper covers the left side */ if (!overlaps(q) || hov) { r = q; break; } }
          if (!r) return; placed.push(r);
          c.fillStyle = hov ? '#3b2a1e' : 'rgba(59,42,30,.9)'; A.rr(c, r.x, r.y, w, h, 13); c.fill();
          c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(lab(z, hov), r.x + 11, r.y + h / 2 + 0.5); c.textBaseline = 'alphabetic';
        });
      }
      if (this.task && this.task.drawScreen) { G.base(); this.task.drawScreen(c); }
    },
  });
})();
