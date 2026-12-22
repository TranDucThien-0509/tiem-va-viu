/* Xưởng Nhỏ - 3D printed accessories (aglet, clasp knob, heel tip), stretching, dyeing,
   layered dirt, damage severity and "beyond repair" */
(() => {
  'use strict';
  const A = G.art, T = G.TASKS, TA = G.TOOLART, MM = G.MM, ST = G.ST;
  const P = (G.parts = {});
  const meter = (...a) => T.meter(...a);
  const R = (c, x, y, w, h, r) => A.rr(c, x, y, w, h, r);

  G.FILAMENTS.gold = { name: 'Vàng đồng', hex: '#c9a24a' };
  G.FILAMENTS.tpu = { name: 'TPU dẻo (đen)', hex: '#1c1c1e' };

  // ---------- tool art ----------
  Object.assign(TA, {
    pliers(c) {
      c.rotate(0.4);
      c.fillStyle = '#8a9096'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(6, -18); c.lineTo(-6, -18); c.closePath(); c.fill();
      c.fillStyle = '#5a6066'; A.circle(c, 0, -20, 4); c.fill();
      c.fillStyle = '#c9473a'; R(c, -11, -66, 8, 46, 4); c.fill(); R(c, 3, -66, 8, 46, 4); c.fill();
    },
    hammer(c) {
      c.rotate(-0.5);
      c.fillStyle = '#5a6066'; R(c, -6, -8, 30, 12, 3); c.fill(); c.fillStyle = '#8a9096'; R(c, -9, -7, 6, 10, 2); c.fill();
      c.fillStyle = '#a8703e'; R(c, 6, 2, 8, 62, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(8, 6, 2, 54);
    },
    prybar(c) {
      c.rotate(0.3);
      c.strokeStyle = '#4a5058'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -6, -6, -14); c.lineTo(4, -70); c.stroke();
      c.fillStyle = '#c9473a'; R(c, -3, -76, 14, 26, 4); c.fill();
    },
    stretcher(c) {
      c.fillStyle = '#c08a58'; R(c, -30, -22, 60, 22, 10); c.fill();
      c.fillStyle = '#8a9096'; c.fillRect(28, -14, 34, 6); c.fillStyle = '#5a6066'; R(c, 58, -24, 8, 26, 3); c.fill();
    },
    dauber(c, col = '#5e1f22') {
      c.rotate(0.5);
      c.fillStyle = col; A.circle(c, 0, -6, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; A.circle(c, -3, -9, 2.5); c.fill();
      c.fillStyle = '#b9bec4'; c.fillRect(-1.5, -50, 3, 40); c.fillStyle = '#7a4a2a'; R(c, -4, -72, 8, 24, 3); c.fill();
    },
    screwdriver(c) {
      c.rotate(0.5);
      c.fillStyle = '#b9bec4'; c.fillRect(-1.5, -26, 3, 26); c.fillStyle = '#e8b93c'; R(c, -6, -66, 12, 42, 5); c.fill();
    },
  });

  // ---------- part kinds ----------
  const KIND = {
    aglet: { part: 'đầu bọc dây', p1: ['Đường kính', 2, 8, 0.5], p2: ['Chiều dài', 8, 24, 1], hint2: 'thường dài khoảng 15 mm', attach: 'crimp', tool: 'pliers', toolName: 'Kìm bấm' },
    knob: { part: 'núm khóa cài', p1: ['Đường kính', 8, 24, 0.5], p2: ['Độ cao', 3, 10, 0.5], hint2: 'thường cao khoảng 6 mm', attach: 'screw', tool: 'screwdriver', toolName: 'Tua vít' },
    heeltip: { part: 'miếng gót', p1: ['Chiều rộng', 60, 100, 0.5], p2: ['Độ dày', 3, 10, 0.5], hint2: 'miếng gót thường dày khoảng 6 mm, nên in nhựa dẻo TPU cho bám đường', attach: 'nail', tool: 'hammer', toolName: 'Búa đóng đinh', pry: true },
  };
  P.KIND = KIND;
  function zPart(kind, label, x, y, ref, target, pin) {
    return { id: 'part', type: 'part', task: 'part', kind, label, x, y, ref, target, pried: !KIND[kind].pry, placed: false, attached: false, printed: null, bbox: { x: x - 40, y: y - 30, w: 80, h: 60 }, pin: pin || { x, y: y - 16 }, done: false, quality: 0 };
  }
  function drawPartShape(c, kind, x, y, w, l, col, s = 1) {
    // w, l in mm; drawn in item px (MM) times s
    const W = w * MM * s, L = l * MM * s;
    c.save();
    if (kind === 'aglet') { c.fillStyle = col; R(c, x - L / 2, y - W / 2, L, W, W / 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - L / 2 + 1, y - W / 2 + W * 0.2, L - 2, W * 0.18); }
    else if (kind === 'knob') { c.fillStyle = G.shade(col, -0.3); A.circle(c, x, y, W / 2); c.fill(); c.fillStyle = col; A.circle(c, x, y, W / 2 - 1.2 * s); c.fill(); c.strokeStyle = G.shade(col, -0.35); c.lineWidth = 1.2 * s; A.line(c, x - W / 4, y, x + W / 4, y); c.fillStyle = 'rgba(255,255,255,.4)'; A.circle(c, x - W / 6, y - W / 6, W / 8); c.fill(); }
    else { c.fillStyle = col; R(c, x - W / 2, y - L / 2, W, L, 2 * s); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x - W / 2 + 2, y - L / 2 + 1, W - 4, 1.2 * s); }
    c.restore();
  }
  function drawPartZone(c, z) {
    const K = KIND[z.kind], tg = z.target;
    if (z.kind === 'aglet') {
      // reference lace with its aglet, and the frayed lace
      c.strokeStyle = '#f6f3ec'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(548, 262); c.quadraticCurveTo(540, 284, z.ref.x, z.ref.y - 8); c.stroke();
      drawPartShape(c, 'aglet', z.ref.x, z.ref.y + 2, tg.w, tg.l, G.FILAMENTS[tg.color].hex);
      c.beginPath(); c.moveTo(552, 262); c.quadraticCurveTo(570, 280, z.x, z.y - 8); c.stroke();
      if (z.attached || z.placed) drawPartShape(c, 'aglet', z.x, z.y + 2, z.printed.w, z.printed.l, z.printed.hex);
      else { c.strokeStyle = 'rgba(246,243,236,.9)'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) A.line(c, z.x, z.y - 8, z.x + k * 2.2, z.y + 4 + Math.abs(k)); }
    } else if (z.kind === 'knob') {
      if (z.attached || z.placed) drawPartShape(c, 'knob', z.x, z.y, z.printed.w, z.printed.l, z.printed.hex);
      else { c.fillStyle = '#3a2a12'; A.circle(c, z.x, z.y, (tg.w * MM) / 2); c.fill(); c.fillStyle = 'rgba(0,0,0,.5)'; A.circle(c, z.x, z.y, 2); c.fill(); }
    } else if (z.kind === 'heeltip') {
      const W = tg.w * MM;
      const x0 = z.x - W / 2, y0 = z.y - 5;
      // cover the shoe's own top lift, then draw the state of the heel tip
      c.fillStyle = '#4a3020'; c.fillRect(x0 - 1, y0, W + 2, 11);
      c.strokeStyle = 'rgba(255,226,190,.14)'; c.lineWidth = 1; A.line(c, x0, y0 + 3, x0 + W, y0 + 3);
      if (!z.pried) {
        c.fillStyle = '#5c5550'; c.beginPath(); c.moveTo(x0, y0 + 4); c.lineTo(x0 + W, y0 + 4); c.lineTo(x0 + W - 4, y0 + 7); c.lineTo(x0 + 34, y0 + 10); c.lineTo(x0 + 6, y0 + 9); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 0.8; for (let k = 0; k < 7; k++) A.line(c, x0 + 10 + k * 14, y0 + 6, x0 + 16 + k * 14, y0 + 8);
        c.fillStyle = '#b9bec4'; A.circle(c, x0 + 8, y0 + 8, 1.4); c.fill();
      } else if (z.placed || z.attached) {
        drawPartShape(c, 'heeltip', z.x, y0 + 4 + (z.printed.l * MM) / 2, z.printed.w, z.printed.l, z.printed.hex);
        (z.nails || []).forEach((n, i) => { if (n >= 2) { c.fillStyle = '#b9bec4'; A.circle(c, x0 + 12 + i * ((W - 24) / 3), z.y + 1, 1.6); c.fill(); } });
      } else { c.fillStyle = 'rgba(0,0,0,.4)'; [12, 41, 70, 99].forEach(dx => { A.circle(c, x0 + dx * W / 111, y0 + 6, 1.2); c.fill(); }); }
    }
  }
  const baseDZ = G.drawZones;
  G.drawZones = (c, it) => { baseDZ(c, it); for (const z of it.zones) { if (z.type === 'part') drawPartZone(c, z); else if (z.type === 'stretch') drawStretch(c, z); else if (z.type === 'dye') drawDye(c, it, z); else if (z.type === 'beyond') drawBeyond(c, z); } };

  // ---------- the part task: (pry) → measure → design → print → attach ----------
  T.part = (b, z) => {
    const K = KIND[z.kind], tg = z.target, it = b.inst;
    const t = { phase: K.pry && !z.pried ? 'pry' : 'measure', jaw: tg.w + 8, drag: false, w: tg.w, l: (K.p2[1] + K.p2[2]) / 2, fil: G.state.filaments[0], prog: 0, sfxT: 0, pry: 0, pr: 0, inBand: 0, crushed: 0, ang: 0, la: null, miss: 0, nT: 0 };
    z.nails = z.nails || [0, 0, 0, 0];
    const half = () => (tg.w * MM) / 2, fixedX = () => z.ref.x - half(), jawX = () => fixedX() + t.jaw * MM, beamY = () => z.ref.y - Math.max(10, half()) - 14;
    let tr = null;
    const oneTool = (k, name, sub, art) => { tr = G.mkTray(b, () => [{ k, name, sub, art }]); tr.held = k; tr.render(); };
    function toMeasure() {
      t.phase = 'measure'; tr = null;
      { const y0 = beamY() - 34, w = tg.w * MM + 100; b.focusRect(it.ox + fixedX() - 40, it.oy + y0, w, z.ref.y + 24 - y0, { min: 1.4, max: 4 }); }
      b.hint(`<b>Đo ${K.part}</b><br>Kéo <b>hàm thước màu vàng</b> sang trái cho tới khi kẹp sát mép, rồi bấm <b>Ghi số đo</b>.`);
      const el = b.toolbar(`<div class="tgroup"><span class="tlabel">Thước kẹp điện tử</span><span class="readout" id="rd">${t.jaw.toFixed(1)} mm</span></div><div class="tgroup"><button class="primary" id="mRec">Ghi số đo</button></div>`);
      el.querySelector('#mRec').onclick = () => { if (t.jaw > tg.w + 3) { G.ui.toast('Hàm thước còn mở rộng quá, kẹp sát vào mép.'); return; } t.w = Math.round(t.jaw * 10) / 10; G.ui.toast(`Đã ghi số đo: <b>${t.w.toFixed(1)} mm</b>`); toDesign(); };
    }
    function toDesign() {
      t.phase = 'design'; b.view('printer');
      b.hint(`<b>Thiết kế ${K.part}</b><br>Đặt ${K.p1[0].toLowerCase()} theo số đo vừa ghi. ${K.p2[0]}: ${K.hint2}. Chọn <b>loại nhựa</b> hợp với món đồ.`);
      if (!t.fil) t.fil = G.state.filaments[0];
      const own = G.state.filaments;
      const el = b.toolbar(`<div class="tgroup col"><label>${K.p1[0]} <b id="v1">${t.w.toFixed(1)}</b> mm</label><input type="range" id="s1" min="${K.p1[1]}" max="${K.p1[2]}" step="${K.p1[3]}" value="${t.w}"></div>
        <div class="tgroup col"><label>${K.p2[0]} <b id="v2">${t.l.toFixed(1)}</b> mm</label><input type="range" id="s2" min="${K.p2[1]}" max="${K.p2[2]}" step="${K.p2[3]}" value="${t.l}"></div>
        <div class="tgroup"><span class="tlabel">Nhựa</span>${Object.entries(G.FILAMENTS).map(([k, v]) => `<button class="tool sq ${t.fil === k ? 'active' : ''} ${own.includes(k) ? '' : 'locked'}" data-f="${k}" ${own.includes(k) ? '' : 'disabled'} title="${v.name}${own.includes(k) ? '' : ' (hết, đặt thêm trên laptop)'}"><span class="sw" style="background:${v.hex}"></span><small>${G.stockLabel("fil:" + k)}</small></button>`).join('')}</div>
        <div class="tgroup"><button class="primary" id="pGo">In</button></div>`);
      el.querySelector('#s1').oninput = e => { t.w = +e.target.value; el.querySelector('#v1').textContent = t.w.toFixed(1); };
      el.querySelector('#s2').oninput = e => { t.l = +e.target.value; el.querySelector('#v2').textContent = t.l.toFixed(1); };
      el.querySelectorAll('[data-f]').forEach(x => { if (x.classList.contains('locked')) { x.disabled = false; x.onclick = () => G.supply.rush('fil:' + x.dataset.f); } else x.onclick = () => { t.fil = x.dataset.f; toDesign(); }; });
      el.refreshStock = toDesign;
      const cost = () => Math.round(G.clamp(t.w * t.l / 18, 4, 35));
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
    function toAttach() {
      t.phase = 'attach'; z.placed = true; z.printed = { w: t.w, l: t.l, hex: G.FILAMENTS[t.fil].hex, fil: t.fil };
      b.focusRect(it.ox + z.x - 50, it.oy + z.y - 40, 100, 80, { max: 4 });
      const msg = { crimp: 'Giữ chuột để <b>bóp kìm</b>, giữ kim đồng hồ trong <b>vùng xanh</b> cho tới khi đầu bọc bám chặt. Bóp quá tay sẽ bẹp.', screw: '<b>Xoay vòng tròn</b> quanh núm để vặn chặt vào ổ khóa (2 vòng).', nail: 'Bấm vào từng <b>điểm đóng đinh</b> đang sáng, mỗi đinh gõ 2 lần. Gõ trượt sẽ làm móp gót.' }[K.attach];
      b.hint(`<b>Gắn ${K.part}</b><br>${msg}`);
      oneTool(K.tool, K.toolName, '', TA[K.tool]);
    }
    const nailPos = i => { const W = tg.w * MM; return { x: z.x - W / 2 + 12 + i * ((W - 24) / 3), y: z.y + 1 }; };
    function finish() {
      const p = z.printed, sz = G.clamp(100 - Math.abs(p.w - tg.w) * (z.kind === 'heeltip' ? 4 : 14) - Math.abs(p.l - tg.l) * 9, 0, 100);
      const mat = z.kind === 'heeltip' ? (p.fil === 'tpu' ? 100 : 30) : G.colorMatch(p.hex, G.FILAMENTS[tg.color].hex, 1.6);
      const att = G.clamp(100 - t.miss * 8 - t.crushed * 40, 0, 100);
      z.attached = true; z.printedKey = p.fil;
      b.finishTask(sz * 0.55 + mat * 0.25 + att * 0.2, `${Math.abs(p.w - tg.w) <= 0.6 ? 'Vừa khít.' : 'Lệch kích thước.'} ${z.kind === 'heeltip' ? (p.fil === 'tpu' ? 'Nhựa TPU bám đường.' : 'Nhựa cứng, đi dễ trượt!') : 'Màu khớp ' + Math.round(mat) + '%.'}`);
    }
    return {
      z, hideCursor: () => !!(tr && tr.held),
      begin() {
        z.placed = false; z.attached = false;
        if (t.phase === 'pry') { b.focusRect(it.ox + z.x - 80, it.oy + z.y - 60, 160, 100, { max: 3 }); b.hint('<b>Nạy miếng gót cũ</b><br>Cầm <b>xà beng nhỏ</b>, đặt vào mép gót rồi <b>kéo xuống</b> nhiều lần để bẩy miếng gót mòn ra.'); oneTool('prybar', 'Xà beng nhỏ', '', TA.prybar); }
        else toMeasure();
      },
      abort() { z.placed = false; },
      down(w) {
        const L = b.L(w);
        if (t.phase === 'pry') { if (!tr.need()) return; t.pr = L.y; return; }
        if (t.phase === 'measure') { if (Math.abs(L.x - jawX()) < 6 && L.y > beamY() - 12 && L.y < z.ref.y + 14) t.drag = true; return; }
        if (t.phase === 'attach') {
          if (!tr.need()) return;
          if (K.attach === 'nail') {
            const i = z.nails.findIndex(n => n < 2); if (i < 0) return;
            const q = nailPos(i), d = Math.hypot(L.x - q.x, L.y - q.y);
            if (d < 5) { z.nails[i]++; G.sfx.clack(); b.spawn({ x: it.ox + q.x, y: it.oy + q.y, vx: 0, vy: 0, life: 0.3, r: 4, kind: 'ring', col: '#fff3c4' }); if (z.nails.every(n => n >= 2)) setTimeout(finish, 300); }
            else { t.miss++; G.sfx.fail(); }
          }
          if (K.attach === 'screw') t.la = null;
        }
      },
      move(w) {
        const L = b.L(w);
        if (t.phase === 'pry' && b.ptrDown && t.pr != null && tr.held) {
          const dy = L.y - t.pr; if (dy > 0) { t.pry += dy; if (G.time - t.sfxT > 0.12) { t.sfxT = G.time; G.sfx.snap(); } } t.pr = L.y;
          if (t.pry > 140) { z.pried = true; G.sfx.pop(); for (let k = 0; k < 8; k++) b.spawn({ x: it.ox + z.x + (Math.random() - 0.5) * 60, y: it.oy + z.y, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 40, life: 0.7, r: 2, kind: 'dot', col: '#2a2420', g: 300 }); G.ui.toast('Đã nạy được miếng gót mòn ra!', 'good'); toMeasure(); }
        }
        if (t.phase === 'measure' && t.drag) { t.jaw = G.clamp((L.x - fixedX()) / MM, tg.w, tg.w + 30); const rd = document.getElementById('rd'); if (rd) rd.textContent = t.jaw.toFixed(1) + ' mm'; }
        if (t.phase === 'attach' && K.attach === 'screw' && b.ptrDown && tr.held) {
          const a = Math.atan2(L.y - z.y, L.x - z.x);
          if (t.la != null) { let da = a - t.la; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; t.ang += Math.abs(da); if (G.time - t.sfxT > 0.1) { t.sfxT = G.time; G.sfx.stitch(); } }
          t.la = a; if (t.ang >= Math.PI * 4 && !t.done) { t.done = true; G.sfx.clack(); finish(); }
        }
      },
      up() { if (t.drag && t.jaw <= tg.w + 0.05) G.sfx.clack(); t.drag = false; t.pr = null; },
      update(dt) {
        if (t.phase === 'printing') {
          const previous = t.prog;
          t.prog = Math.min(1, t.prog + dt / (G.has('printer') ? 1.2 : 2.6));
          G.usePercent('fil:' + t.fil, (Math.round(t.cost * t.prog * 1000) - Math.round(t.cost * previous * 1000)) / 1000);
          b.printHead = { x: ST.bed.x + Math.sin(G.time * 7) * 30, y: ST.bed.y - 20 - t.prog * 20 - 52 };
          if (G.time - t.sfxT > 0.11) { t.sfxT = G.time; G.sfx.printer(); }
          if (t.prog >= 1) { t.phase = 'printed'; b.printHead = null; G.sfx.success(); setTimeout(toAttach, 350); }
        }
        if (t.phase === 'attach' && K.attach === 'crimp' && !b.camBusy() && tr && tr.held) {
          t.press = G.clamp((t.press || 0) + (b.ptrDown ? 0.7 : -0.6) * dt, 0, 1);
          if (t.press >= 0.55 && t.press <= 0.85) t.inBand += dt;
          if (t.press > 0.95 && !t.crushT) { t.crushed++; t.crushT = 1; G.sfx.fail(); G.ui.toast('Bóp mạnh quá, đầu bọc bị bẹp!', 'warn'); }
          if (t.press < 0.8) t.crushT = 0;
          if (t.inBand >= 1.2 && !t.done) { t.done = true; G.sfx.clack(); finish(); }
        }
      },
      drawWorld(c) {
        c.save(); c.translate(it.ox, it.oy);
        if (t.phase === 'measure') {
          const jx = jawX(), by = beamY(), fx = fixedX();
          c.fillStyle = '#c9cfd6'; c.fillRect(fx - 16, by - 6, (tg.w + 34) * MM + 20, 8);
          c.strokeStyle = '#7d858d'; c.lineWidth = 0.4; for (let mm = 0; mm <= tg.w + 30; mm += 2) A.line(c, fx + mm * MM, by - 6, fx + mm * MM, by - 6 + (mm % 10 ? 2 : 3.5));
          c.fillStyle = '#aab2ba'; c.fillRect(fx - 3, by - 6, 3, z.ref.y - by + 8);
          c.fillStyle = '#e8b93c'; c.fillRect(jx, by - 9, 6, z.ref.y - by + 11);
          c.fillStyle = '#2c3338'; R(c, jx + 8, by - 16, 26, 11, 2); c.fill();
          c.fillStyle = '#9ff0d4'; c.font = `700 5.6px ${G.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.jaw.toFixed(1), jx + 21, by - 10.5); c.textBaseline = 'alphabetic';
        }
        if (t.phase === 'attach' && K.attach === 'nail') { const i = z.nails.findIndex(n => n < 2); if (i >= 0) { const q = nailPos(i), p = 1 + Math.sin(G.time * 6) * 0.15; c.strokeStyle = '#ffd36b'; c.lineWidth = 1; A.circle(c, q.x, q.y, 3.5 * p); c.stroke(); } }
        if (t.phase === 'attach' && K.attach === 'screw') { c.strokeStyle = 'rgba(255,215,120,.8)'; c.setLineDash([3, 3]); c.lineWidth = 1; A.circle(c, z.x, z.y, 22); c.stroke(); c.setLineDash([]); }
        if (t.phase === 'pry') { c.strokeStyle = 'rgba(255,215,120,.9)'; c.lineWidth = 1.5; c.setLineDash([4, 3]); const W = tg.w * MM; c.strokeRect(z.x - W / 2 - 4, z.y - 8, W + 8, 14); c.setLineDash([]); }
        c.restore();
        if (t.phase === 'design' || t.phase === 'printing' || t.phase === 'printed') {
          const B = ST.bed, col = G.FILAMENTS[t.fil]?.hex || '#aaa', s = z.kind === 'heeltip' ? 1.6 : 5;
          if (t.phase === 'design') { c.save(); c.globalAlpha = 0.45; drawPartShape(c, z.kind, B.x, B.y - 10, t.w, t.l, '#7fe3ff', s); c.restore(); }
          else { c.save(); c.beginPath(); c.rect(B.x - 200, B.y + 20 - 60 * t.prog - 40, 400, 200); c.clip(); drawPartShape(c, z.kind, B.x, B.y - 10, t.w, t.l, col, s); c.restore(); }
          c.fillStyle = '#e9f7ff'; c.font = `700 15px ${G.FONT}`; c.textAlign = 'center'; c.fillText(`${K.p1[0]} ${t.w.toFixed(1)} mm · ${K.p2[0].toLowerCase()} ${t.l.toFixed(1)} mm`, B.x, B.y + 58);
          if (t.phase === 'printing') { c.fillStyle = 'rgba(0,0,0,.35)'; R(c, B.x - 110, B.y + 72, 220, 10, 5); c.fill(); c.fillStyle = '#7fe3ff'; R(c, B.x - 110, B.y + 72, 220 * t.prog, 10, 5); c.fill(); }
        }
      },
      drawScreen(c) {
        if (t.phase === 'pry') meter(c, 1036, 104, 220, 'Miếng gót cũ đã bung', Math.min(1, t.pry / 140), '#8a8070');
        if (t.phase === 'attach' && K.attach === 'crimp') { const v = t.press || 0; meter(c, 1036, 104, 220, 'Lực bóp kìm', v, v > 0.85 ? '#c9473a' : v >= 0.55 ? '#3f9a5b' : '#d9932f'); meter(c, 1036, 162, 220, 'Đã bấm chặt', Math.min(1, t.inBand / 1.2), '#3f9a5b'); }
        if (t.phase === 'attach' && K.attach === 'screw') meter(c, 1036, 104, 220, 'Vặn chặt', Math.min(1, t.ang / (Math.PI * 4)), '#d9932f');
        if (t.phase === 'attach' && K.attach === 'nail') meter(c, 1036, 104, 220, 'Đinh đã đóng', z.nails.reduce((a, n) => a + Math.min(2, n), 0) / 8, '#8a9096');
        if (tr) tr.cursor(c);
      },
    };
  };

  // ---------- A1: shoe stretching ----------
  function drawStretch(c, z) { if (z.done) return; c.save(); c.strokeStyle = 'rgba(201,71,58,.55)'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.ellipse(z.x, z.y, 46, 18, 0, 0, 7); c.stroke(); c.restore(); }
  T.stretch = (b, z) => {
    // simple like the press: hold the mouse to crank the stretcher open, let go to ease off; keep it in the wide green zone
    const t = { v: 0, hold: 0, torn: false, red: 0, redAll: 0, sfxT: 0 }, it = b.inst;
    const BAND = [0.45, 0.85], NEED = 2.5;
    const tr = G.mkTray(b, () => [{ k: 'str', name: 'Cây nong giày', sub: 'giữ chuột để nong', art: TA.stretcher }], { right: () => '<button class="primary" id="stDone">Xong</button>', after: el => (el.querySelector('#stDone').onclick = finish) });
    function finish() { if (t.fin2) return; t.fin2 = true; const q = t.torn ? 20 : t.hold >= NEED ? 100 - Math.min(30, t.redAll * 15) : G.clamp(35 + t.hold * 22, 0, 90); b.finishTask(q, t.torn ? 'Nong quá tay: da bị nứt!' : t.hold >= NEED ? 'Da đã giãn vừa chân khách.' : 'Nong chưa đủ lâu, giày vẫn còn hơi chật.'); }
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(it.ox + z.x - 120, it.oy + z.y - 80, 240, 160, { max: 2.6 }); b.hint('<b>Nong giày</b><br>Cầm <b>cây nong</b> rồi <b>giữ chuột</b> để nong rộng dần, nhả chuột để nới. Giữ kim trong <b>vùng xanh</b> một lúc cho da giãn. Để kim nằm ở vùng đỏ quá lâu, da sẽ <b>nứt</b>.'); tr.render(); },
      down() { tr.need(); },
      move() {},
      update(dt) {
        if (t.torn || t.fin) return;
        const press = b.ptrDown && tr.held;
        if (press) t.v += dt * (t.v < BAND[1] ? 0.38 : 0.12); else t.v -= dt * 0.45;
        t.v = G.clamp(t.v, 0, 1);
        if (press && G.time - t.sfxT > 0.16) { t.sfxT = G.time; G.sfx.stitch(); }
        if (t.v >= BAND[0] && t.v <= BAND[1]) t.hold += dt;
        if (t.v > BAND[1]) { t.red += dt; t.redAll += dt; if (t.red > 1.4) { t.torn = true; G.sfx.snap(); G.ui.toast('Rắc! Nong quá tay, da bị nứt.', 'warn'); } } else t.red = Math.max(0, t.red - dt);
        if (t.hold >= NEED) { t.fin = true; G.sfx.success(); finish(); }
      },
      drawWorld(c) { const it2 = b.inst; c.save(); c.translate(it2.ox, it2.oy); c.strokeStyle = 'rgba(255,215,120,.7)'; c.setLineDash([3, 3]); c.lineWidth = 1; A.circle(c, z.x, z.y, 40); c.stroke(); c.setLineDash([]); const k = t.v; c.fillStyle = `rgba(255,${200 - k * 150},${150 - k * 120},${0.15 + k * 0.2})`; c.beginPath(); c.ellipse(z.x, z.y, 46 + k * 8, 18 + k * 3, 0, 0, 7); c.fill(); c.restore(); },
      drawScreen(c) { const v = t.v; meter(c, 1036, 104, 220, 'Độ căng', v, v > BAND[1] ? '#c9473a' : v >= BAND[0] ? '#3f9a5b' : '#d9932f'); meter(c, 1036, 162, 220, 'Da đã giãn', Math.min(1, t.hold / NEED), '#3f9a5b'); tr.cursor(c); },
    };
  };

  // ---------- A1: dye to a new colour ----------
  const DYES = { black: { name: 'Đen', hex: '#1d1b1a' }, burgundy: { name: 'Đỏ rượu', hex: '#5e1f22' }, navy: { name: 'Xanh navy', hex: '#24324f' } };
  function drawDye(c, it, z) {
    if (!z.cells || z.applied) return;
    const PATH = G.dress && G.dress.upperPath ? G.dress.upperPath(it.style) : null; if (!PATH) return;
    c.save(); c.clip(PATH);
    const rgb = G.hex2rgb(z.dyeHex || '#1d1b1a');
    A.softCells(c, z.cells, 14, cl => cl.s > 0.02 ? (cl.s > 2.8 ? [rgb[0] * 0.7, rgb[1] * 0.7, rgb[2] * 0.7, 0.95] : [...rgb, Math.min(0.92, cl.s * 0.55)]) : null);
    c.restore();
  }
  T.dye = (b, z) => {
    const t = { stripped: z.stripped || false, key: null, mT: 0, fin: false, lp: null, lh: null, turn: 0 };
    const want = DYES[z.want];
    const cov = () => z.cells.filter(c => c.s >= 1.2).length / z.cells.length, blot = () => z.cells.filter(c => c.s > 2.8).length / z.cells.length;
    function finish() { if (t.fin) return; t.fin = true; z.dyeKey = t.key; const right = t.key === z.want; if (t.key && cov() >= 0.8) { b.inst.color = DYES[t.key].hex; b.inst.colorName = DYES[t.key].name.toLowerCase(); z.applied = true; } const q = (right ? 30 : 5) + cov() * 60 + (z.stripped ? 10 : 0) - blot() * 60; b.finishTask(q, `${right ? 'Đúng màu khách muốn.' : 'Sai màu khách muốn!'} Phủ đều ${Math.round(cov() * 100)}%${z.stripped ? '' : ', chưa tẩy lớp hoàn thiện nên thuốc khó ăn'}.`); }
    const tr = G.mkTray(b, () => [
      { k: 'strip', name: 'Tẩy bóng', sub: z.stripped ? 'đã tẩy' : 'tẩy lớp phủ cũ', art: c => TA.sponge(c, '#e9e2c4'), icon: c => TA.bottle(c, '#e9e2c4', 'TẨY BÓNG') },
      ...Object.entries(DYES).map(([k, v]) => ({ k, name: 'Nhuộm ' + v.name.toLowerCase(), sub: '', icon: c => TA.bottle(c, v.hex, 'NHUỘM'), art: c => TA.dauber(c, v.hex) })),
    ], { right: () => '<span id="rnd"></span><button class="primary" id="dDone">Xong</button>', after: el => (el.querySelector('#dDone').onclick = finish), onPick: k => { if (k !== 'strip') { t.key = k; z.dyeHex = DYES[k].hex; } } });
    const strip = { sum: 0 };
    return {
      z, hideCursor: () => !!tr.held,
      begin() { b.focusRect(b.inst.ox + 70, b.inst.oy + 210, 700, 240, { min: 1.15, max: 1.5 }); b.hint(`<b>Nhuộm đổi màu</b><br>Khách muốn màu <b>${want.name.toLowerCase()}</b>. Lau <b>dung dịch tẩy bóng</b> khắp thân trước để thuốc ăn màu, rồi quét <b>thuốc nhuộm</b> từng lớp mỏng, đều tay. Quét dày một chỗ sẽ bị loang.`); tr.render(); },
      down() { tr.need(); t.lp = null; t.lh = null; },
      move(w) {
        if (!b.ptrDown || !tr.held) return; const L = b.L(w);
        if (tr.held === 'strip') { strip.sum += 1; if (strip.sum > 120 && !z.stripped) { z.stripped = true; G.sfx.pop(); G.ui.toast('Đã tẩy lớp bóng cũ, da sẵn sàng ăn thuốc.', 'good'); tr.render(); } if (Math.random() < 0.3) b.spawn({ x: w.x, y: w.y, vx: 0, vy: -10, life: 0.6, r: 3, kind: 'bubble', col: '#ffffff' }); return; }
        const k = z.stripped ? 1 : 0.35;
        z.cells.forEach(c => { const d = Math.hypot(c.x + 7 - L.x, c.y + 7 - L.y); if (d < 40) c.s = Math.min(3.2, c.s + 0.12 * k * (1 - d / 46)); });
      },
      update(dt) { t.mT += dt; if (t.mT > 0.3) { t.mT = 0; if (t.key && cov() >= 0.97 && !b.ptrDown) finish(); } },
      drawScreen(c) { meter(c, 1036, 104, 220, 'Phủ màu mới', cov(), want.hex); meter(c, 1036, 162, 220, 'Chỗ loang', Math.min(1, blot() * 4), '#6b3a26'); tr.cursor(c); },
    };
  };

  // ---------- A3: beyond repair ----------
  const BEYOND = { jacket: 'Vải mục, rách tưa nhiều chỗ', sneaker: 'Thân giày mục, rách toạc', bag: 'Da túi mục, bở cả mảng', teddy: 'Bông bên trong mốc đen', oxford: 'Đế mòn thủng tới đường viền', derby: 'Đế mòn thủng tới đường viền', chelsea: 'Da lộn mục, thủng mũi' };
  const BEYOND_POS = { jacket: [300, 330], sneaker: [380, 300], bag: [480, 400], teddy: [360, 330], oxford: [420, 402], derby: [420, 402], chelsea: [560, 380] };
  function drawBeyond(c, z) {
    if (z.patched) { c.fillStyle = 'rgba(120,100,80,.6)'; A.circle(c, z.x, z.y, 12); c.fill(); return; }
    c.save(); c.fillStyle = 'rgba(30,20,12,.55)'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, r = 14 + ((k * 7) % 5) * 2.4; k ? c.lineTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r * 0.7) : c.moveTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r * 0.7); } c.closePath(); c.fill();
    c.strokeStyle = 'rgba(220,210,190,.6)'; c.lineWidth = 0.8; for (let k = 0; k < 9; k++) { const a = k * 0.7; A.line(c, z.x + Math.cos(a) * 10, z.y + Math.sin(a) * 7, z.x + Math.cos(a) * 20, z.y + Math.sin(a) * 13); }
    c.restore();
  }
  T.beyond = (b, z) => ({
    z,
    begin() {
      b.focusZone(z, { max: 3 });
      b.hint('<b>Hư quá nặng</b><br>Chỗ này đã mục hẳn, vá tạm cũng không bền. Thợ có tâm sẽ <b>nói thật với khách</b>; hoặc bạn vẫn có thể vá tạm (khách sẽ sớm quay lại).');
      const el = b.toolbar('<div class="tgroup"><button id="byPatch">Cố vá tạm</button></div><div class="tgroup"><button class="primary" id="byAdvise">Khuyên khách không nên sửa</button></div>');
      el.querySelector('#byPatch').onclick = () => { z.patched = true; b.finishTask(25, 'Vá tạm, không bền.'); };
      el.querySelector('#byAdvise').onclick = () => P.advise(b);
    },
  });
  P.advise = b => {
    const o = b.order; o.advised = true; o.status = 'ready'; o.quality = 0; o.after = G.snapshot(b.inst); b.task = null;
    G.log('advise', { order: o.id, item: o.type });
    const m = G.ui.modal(`<h2>Khuyên khách không sửa</h2><p>Bạn sẽ nói thật với <b>${o.customer.name}</b> rằng ${b.inst.name.toLowerCase()} đã hư quá nặng, sửa tốn tiền mà không bền. Tiệm chỉ thu <b>${G.money(P.FEE)}</b> công kiểm tra.</p><div class="row"><button class="primary" id="adOk">Ra quầy gặp khách</button></div>`);
    m.querySelector('#adOk').onclick = () => { G.ui.closeModal(); G.transition(() => G.setScene(G.Shop)); };
  };
  P.FEE = 30000;

  // ---------- A2 + A3: enrich an order (severity, layered dirt, accessories, services) ----------
  const LAYER = { ink: 'coffee', coffee: 'mud', mud: 'oil', oil: 'coffee', oldwax: 'salt', salt: 'oldwax', gloss: 'salt' };
  function addLayer(z, r, gentle) {
    // "no strong chemicals" must stay possible: never hide oil or ink under a gentle-wash stain
    const under = gentle ? { mud: 'coffee', coffee: 'mud' }[z.stainType] : LAYER[z.stainType]; if (!under) return;
    const lz = G.zStain(z.x, z.y, z.r, under, Math.floor(r() * 1e6));
    z.layers = [{ stainType: under, canvas: lz.canvas, initAlpha: lz.initAlpha }];
  }
  P.SEV = { light: { name: 'nhẹ', mult: 0.85 }, mid: { name: 'vừa', mult: 1 }, heavy: { name: 'nặng', mult: 1.3 }, beyond: { name: 'hết cứu', mult: 1 } };
  P.enrich = (o, r, s) => {
    const it = o.inst, type = o.type, day = s.day;
    if (s.demo && !s.filaments.includes('tpu')) s.filaments.push('tpu');
    let sev = day <= 1 ? 'light' : r() < 0.35 ? 'light' : r() < 0.7 ? 'mid' : 'heavy';
    if (day >= 4 && !s.demo && r() < 0.08) sev = 'beyond';
    o.sev = sev; o.base = Math.round(o.base * P.SEV[sev].mult / 1000) * 1000;
    const st = it.zones.find(z => z.type === 'stain');
    if (st && day >= 2 && (sev === 'heavy' || (sev === 'mid' && r() < 0.4))) addLayer(st, r, (o.wishes || []).some(w => w.id === 'gentle'));
    const chance = sev === 'heavy' ? 1 : sev === 'mid' ? 0.55 : 0.25;
    const dress = type === 'oxford' || type === 'derby';
    if (day >= 2 || s.demo) {
      if (type === 'sneaker' && r() < chance) swapIn(it, 'laces', zPart('aglet', 'Dây giày mất đầu bọc', 580, 304, { x: 534, y: 306 }, { w: 4, l: 14, color: G.pick(['black', 'white'], r) }, { x: 584, y: 292 }));
      if (type === 'bag' && r() < chance) swapIn(it, 'clasp', zPart('knob', 'Mất núm khóa cài', 380, 312, { x: 380, y: 312 }, { w: 14, l: 6, color: 'gold' }, { x: 380, y: 296 }));
      // shoes get at most ONE extra service, so a single pair never piles up too many jobs
      if (dress || type === 'chelsea') {
        if (s.demo || r() < chance) it.zones.push(zHeel());
        else if (dress && r() < 0.35) it.zones.push(zStretch());
        else if (dress && day >= 3 && r() < 0.3) { const d = zDye(it, r); if (d) it.zones.push(d); }
      }
    }
    if (sev === 'beyond' && BEYOND[type]) { const [x, y] = BEYOND_POS[type]; it.zones.push({ id: 'beyond', type: 'beyond', task: 'beyond', label: BEYOND[type], x, y, bbox: { x: x - 40, y: y - 30, w: 80, h: 60 }, pin: { x, y: y - 14 }, done: false, quality: 0 }); }
    trim(o, r);
  };
  // an extra part replaces a small job instead of piling on top of it
  const swapIn = (it, id, part) => { const i = it.zones.findIndex(z => z.id === id); i < 0 ? it.zones.push(part) : it.zones.splice(i, 1, part); };
  const zHeel = () => zPart('heeltip', 'Miếng gót mòn vẹt', 154.5, 431, { x: 154.5, y: 431 }, { w: 85, l: 6, color: 'tpu' }, { x: 154, y: 418 });
  const zStretch = () => ({ id: 'stretch', type: 'stretch', task: 'stretch', label: 'Giày chật, cần nong rộng', x: 520, y: 350, bbox: { x: 440, y: 300, w: 160, h: 100 }, pin: { x: 560, y: 330 }, done: false, quality: 0 });
  function zDye(it, r) {
    const want = G.pick(Object.keys(DYES).filter(k => G.deltaE(DYES[k].hex, it.color) > 20), r); if (!want) return null;
    const cells = []; for (let y = 222; y < 404; y += 14) for (let x = 84; x < 748; x += 14) cells.push({ x, y, s: 0 });
    return { id: 'dye', type: 'dye', task: 'dye', label: `Khách muốn nhuộm sang màu ${DYES[want].name.toLowerCase()}`, want, cells, stripped: false, bbox: { x: 80, y: 218, w: 674, h: 222 }, pin: { x: 300, y: 300 }, done: false, quality: 0 };
  }
  // keep the number of jobs per item small: at most 4 (shoes only; other items already have 3-4)
  const CORE = { oxford: ['wash', 'cream', 'shine'], derby: ['wash', 'cream', 'shine'], chelsea: ['prep', 'dust', 'nap'] };
  const EXTRA = ['part', 'stretch', 'dye', 'beyond'];
  function trim(o, r, target) {
    const core = CORE[o.type]; if (!core) return;
    const it = o.inst, max = target || (o.sev === 'light' ? 3 : 4), wish = (o.wishes || []).map(w => w.zoneId);
    const removable = () => it.zones.filter(z => !core.includes(z.id) && !wish.includes(z.id) && !EXTRA.includes(z.type));
    while (it.zones.length > max && removable().length) { const z = G.pick(removable(), r); it.zones.splice(it.zones.indexOf(z), 1); }
  }
  // ---------- showcase day: every new feature on one day ----------
  P.showcaseState = () => {
    const s = G.newState();
    Object.assign(s, { day: 5, money: 800000, rep: 4, xp: 360, demo: true, showcase: true, dressUnlocked: true, suedeUnlocked: true, tut: { bench: 1, shop: 1, first: 1, accept: 1, dress: 1, inspect: 1 } });
    s.filaments.push('gold', 'tpu', 'brown', 'silver'); s.threads.push('brown', 'red');
    const prev = G.state; G.state = s; if (G.dress) G.dress.STORE.forEach(x => G.dress.give(x)); G.state = prev; s.creams = ['black', 'darkbrown', 'tan', 'neutral'];
    Object.assign(s.supplies, { soap: 6, degreaser: 4, alcohol: 4, glue_shoe: 4 });
    s.cards = ['Nam', 'Bà Tư', 'Linh', 'Anh Hùng', 'Chị Mai'].map((name, i) => ({ name, item: 'Áo khoác denim', text: 'Cảm ơn tiệm đã cứu món đồ của mình!', col: ['#fff3c4', '#ffd9d0', '#d8ecff', '#dff3d8', '#f1e0ff'][i], day: 4, q: 92 }));
    return s;
  };
  P.showcase = (s, ds) => {
    const r = G.rng(77), C = G.CUSTOMERS;
    const mk = (type, cust, sev, text) => ({ id: 7000 + ds.orders.length, type, inst: G.makeItem(type, { rng: r }), customer: cust, text, story: G.pick((G.STORY[type] || ['Món đồ này có cả một câu chuyện.']), r), base: G.ITEMS[type].base, status: 'new', quality: 0, pay: 0, req: null, wishes: [], asked: false, deadline: 0, doneAt: 0, sev });
    ds.orders = [];
    const derby = mk('derby', C[5], 'heavy', 'Đôi giày tây này mòn gót, mà tôi lại muốn nhuộm sang màu khác. Tiệm làm giúp tôi nhé.'); ds.orders.push(derby);
    derby.inst.zones.push(zHeel()); const dy = zDye(derby.inst, r); if (dy) derby.inst.zones.push(dy); trim(derby, r, 4);
    const ox = mk('oxford', C[7], 'mid', 'Giày mới mua mà chật quá, đi đau chân. Tiệm nong rộng giúp tôi, sẵn làm sạch luôn.'); ds.orders.push(ox);
    ox.inst.zones.push(zStretch()); trim(ox, r, 4);
    const bag = mk('bag', C[1], 'heavy', 'Túi của mình mất cái núm khóa, lại dính bẩn mấy lớp chồng lên nhau. Tiệm xem giúp nhé!'); ds.orders.push(bag);
    swapIn(bag.inst, 'clasp', zPart('knob', 'Mất núm khóa cài', 380, 312, { x: 380, y: 312 }, { w: 14, l: 6, color: 'gold' }, { x: 380, y: 296 }));
    const st = bag.inst.zones.find(z => z.type === 'stain'); if (st) addLayer(st, r);
    const sn = mk('sneaker', C[2], 'heavy', 'Giày chạy của anh tuột đầu dây, bẩn mấy lớp, đế lại bung. Làm giúp anh với!'); ds.orders.push(sn);
    swapIn(sn.inst, 'laces', zPart('aglet', 'Dây giày mất đầu bọc', 580, 304, { x: 534, y: 306 }, { w: 4, l: 14, color: 'white' }, { x: 584, y: 292 }));
    const st2 = sn.inst.zones.find(z => z.type === 'stain'); if (st2) addLayer(st2, r);
    const ch = mk('chelsea', C[4], 'mid', G.REQ.chelsea[0]); ds.orders.push(ch); trim(ch, r, 4);
    const jk = mk('jacket', C[6], 'beyond', 'Áo khoác cũ của mình mục nhiều chỗ rồi... tiệm xem còn cứu được không?'); ds.orders.push(jk);
    const [bx, by] = BEYOND_POS.jacket; jk.inst.zones.push({ id: 'beyond', type: 'beyond', task: 'beyond', label: BEYOND.jacket, x: bx, y: by, bbox: { x: bx - 40, y: by - 30, w: 80, h: 60 }, pin: { x: bx, y: by - 14 }, done: false, quality: 0 });
    ds.orders.forEach(o => (o.base = Math.round(o.base * P.SEV[o.sev].mult / 1000) * 1000));
  };
  const baseReset = G.resetZone;
  G.resetZone = z => {
    baseReset(z);
    if (z.type === 'part') Object.assign(z, { pried: !KIND[z.kind].pry, placed: false, attached: false, printed: null, nails: [0, 0, 0, 0] });
    else if (z.type === 'dye') { z.cells.forEach(c => (c.s = 0)); z.stripped = false; z.dyeKey = null; }
    else if (z.type === 'beyond') z.patched = false;
  };
  Object.assign(G.REDO_TEXT, { part: 'Đã tháo phụ kiện cũ', stretch: 'Nong lại', dye: 'Đã tẩy lớp nhuộm', beyond: 'Gỡ miếng vá tạm' });
  Object.assign(G.TASK_NAME, { part: 'In 3D & gắn', stretch: 'Nong giày', dye: 'Nhuộm màu', beyond: 'Hư quá nặng' });
  Object.assign(G.TASK_COLOR, { part: G.TASK_COLOR.print || '#3b82c4', stretch: '#8a5a34', dye: '#5e1f22', beyond: '#6b6b6b' });
  Object.assign(G.TASK_SVG, { part: G.TASK_SVG.print || '', stretch: G.TASK_SVG.prep || G.TASK_SVG.print || '', dye: G.TASK_SVG.paint || '', beyond: G.TASK_SVG.clean || '' });
  const ICON = { part: 'print', stretch: 'prep', dye: 'paint', beyond: 'clean' }, baseIcon = A.icon;
  A.icon = (ctx, kind, ...rest) => baseIcon(ctx, ICON[kind] || kind, ...rest);

  // knowledge: Tìm Nhanh articles
  if (G.search && G.search.add) {
    G.search.add({ id: 'tpu', site: 'congdongin3d.vn · Cộng đồng In 3D', title: 'In miếng gót giày bằng TPU: bền, bám đường', keys: ['tpu', 'mieng got', 'got giay', 'in got', 'nhua deo'], snippet: 'PLA cứng và trơn, đóng làm gót giày rất dễ trượt ngã...', body: ['Miếng gót (heel tip) phải in bằng <b>TPU dẻo</b>: đàn hồi, bám đường, chịu mài mòn. PLA cứng và trơn, đi vài hôm là nứt hoặc trượt.', 'Đo chiều rộng gót bằng thước kẹp, dày khoảng 6 mm là vừa. Đóng 4 đinh, mỗi đinh gõ dứt khoát.'] });
    G.search.add({ id: 'aglet', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Dây giày bị tuột đầu nhựa? Làm lại đầu bọc (aglet)', keys: ['dau boc', 'aglet', 'day giay', 'tuot dau', 'dau nhua'], snippet: 'Đầu bọc dây giày dài khoảng 15 mm, bóp vừa tay để không bẹp...', body: ['Đầu bọc dây giày (aglet) thường dài khoảng 15 mm, đường kính bằng sợi dây.', 'Bóp kìm vừa tay; bóp quá mạnh đầu bọc bẹp, xỏ lỗ khó.'] });
    G.search.add({ id: 'beyond', site: 'thogiay.vn · Diễn đàn Thợ Giày', title: 'Khi nào nên khuyên khách đừng sửa?', keys: ['khong nen sua', 'het cuu', 'muc', 'de mon thung', 'khuyen khach'], snippet: 'Đế mòn thủng tới đường viền, da mục bở thì sửa tốn mà không bền...', body: ['Thợ lâu năm nói: nếu đế mòn thủng tới đường viền hoặc da đã mục, sửa tốn hơn một phần ba giá mua mới mà vẫn không bền.', 'Nói thật với khách thì mất một đơn hôm nay, nhưng được lòng tin lâu dài.'] });
  }
})();
