/* Xưởng Nhỏ - demo bot: plays a fresh game (no saving) to show how to reach 5 stars.
   Load it from the browser console or with ?bot=1, then call BOT.start(). */
(() => {
  'use strict';
  const B = () => G.Bench;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, t = 30000) => { const s = performance.now(); while (!f()) { if (performance.now() - s > t) throw new Error('timeout'); await sleep(40); } };
  const camIdle = () => until(() => !B().camTo);
  const sc = (x, y) => B().toScreen(x, y);
  const $ = id => document.getElementById(id);
  const BOT = (window.BOT = { log: [], stop: false, running: false });
  let badge = null;
  const say = m => { BOT.log.push(m); if (badge) badge.innerHTML = `<b>BOT ĐANG CHƠI</b> · ${m}<br><small>Uy tín ${G.state ? G.state.rep.toFixed(2) : '-'} ★ · ngày ${G.state ? G.state.day : '-'}</small>`; };

  const PRICES = { soap: [15000, 3], degreaser: [30000, 2], alcohol: [25000, 2], glue_shoe: [45000, 2] };
  function buy(price, fn, what) {
    const s = G.state; if (s.money < price) return false;
    s.money -= price; if (G.dayState) G.dayState.spent += price; fn(); G.hud.render(); G.sfx.cash();
    G.ui.toast(`Bot mua <b>${what}</b> ở kệ vật tư (-${G.money(price)})`, 'tip'); return true;
  }
  const wishOf = (o, z) => (o.wishes || []).find(w => w.zoneId === z.id);
  function threadFor(o, z, pool) { const w = wishOf(o, z); if (w && w.id === 'red') return 'red'; if (w && w.id === 'white') return 'white'; return bestThread(z, w && w.id === 'bold', pool); }
  function filamentFor(o, z) { const w = wishOf(o, z), t = z.target.color; if (w && w.id === 'shiny') return 'silver'; if (w && w.id === 'odd') return G.state.filaments.find(f => f !== t) || 'white'; return t; }
  function bestThread(z, contrast, pool) {
    let best = null, bv = contrast ? -1 : 1e9;
    for (const k of pool) { const d = G.deltaE(G.THREADS[k].hex, z.fabricHex); if (contrast ? d > bv : d < bv) { bv = d; best = k; } }
    return best;
  }
  function prepare(o) {
    const s = G.state;
    for (const z of o.inst.zones) {
      if (z.type === 'stain') { const need = { coffee: 'soap', ink: 'alcohol', oil: 'degreaser' }[z.stainType]; if (need && (s.supplies[need] || 0) < 1) { const [p, q] = PRICES[need]; buy(p, () => (s.supplies[need] = (s.supplies[need] || 0) + q), need === 'soap' ? 'xà phòng' : need === 'alcohol' ? 'cồn' : 'tẩy dầu'); } }
      if (z.type === 'sole' && (s.supplies.glue_shoe || 0) < 1) { const [p, q] = PRICES.glue_shoe; buy(p, () => (s.supplies.glue_shoe += q), 'keo dán giày'); }
      if (z.type === 'tear') { const k = threadFor(o, z, Object.keys(G.THREADS)); if (!s.threads.includes(k)) buy(20000, () => s.threads.push(k), 'chỉ ' + G.THREADS[k].name); }
      if (z.type === 'button') { const f = filamentFor(o, z); if (!s.filaments.includes(f)) buy(35000, () => s.filaments.push(f), 'nhựa in ' + G.FILAMENTS[f].name); }
    }
  }

  // ---------- skills ----------
  async function clean(z) {
    await camIdle(); await sleep(500);
    const it = B().inst, right = { mud: 'water', coffee: 'soap', ink: 'alcohol', oil: 'degreaser' }[z.stainType];
    $('bBar').querySelector(`[data-k=${right}]`).click(); await sleep(500);
    const cx = it.ox + z.x, cy = it.oy + z.y, R = z.r + 6;
    for (let pass = 0; pass < 8; pass++) {
      let s = sc(cx - R, cy - R); B().down(s.x, s.y);
      let row = 0;
      for (let yy = -R; yy <= R; yy += 6, row++) for (let xx = -R; xx <= R; xx += 9) { const q = sc(cx + ((row + pass) % 2 ? -xx : xx), cy + yy); B().move(q.x, q.y); await sleep(3); }
      B().up();
      if (G.alphaSum(z.canvas) / z.initAlpha < 0.02) break;
    }
    await sleep(400); $('tDone').click();
  }
  async function paint(z) {
    await camIdle(); await sleep(500);
    for (const [k, n] of Object.entries(z.recipe)) for (let i = 0; i < n; i++) { const tb = G.ST.tubes.find(q => q.k === k), q = sc(tb.x, tb.y + 50); B().down(q.x, q.y); B().up(); await sleep(500); }
    await sleep(1200); $('bBar').querySelector('[data-k=brush]').click(); await camIdle(); await sleep(400);
    const it = B().inst, bb = z.bbox; let row = 0;
    let s = sc(it.ox + bb.x, it.oy + bb.y); B().down(s.x, s.y);
    for (let y = bb.y; y <= bb.y + bb.h; y += 5, row++) for (let x = bb.x; x <= bb.x + bb.w; x += 7) { const xx = row % 2 ? bb.x + bb.w - (x - bb.x) : x; const q = sc(it.ox + xx, it.oy + y); B().move(q.x, q.y); await sleep(4); }
    B().up();
    await until(() => $('pDone') && !$('pDone').disabled, 6000).catch(() => {});
    await sleep(400); $('pDone').click();
  }
  async function sew(z) {
    await camIdle(); await sleep(500);
    const it = B().inst, k = threadFor(B().order, z, G.state.threads);
    $('bBar').querySelector(`[data-k=${k}]`).click(); await sleep(600);
    const off = z.width + 6, P = G.resample(z.pts, 15);
    const tg = P.map((p, i) => { const s = i % 2 ? -1 : 1; return { x: it.ox + p.x + p.nx * s * off, y: it.oy + p.y + p.ny * s * off }; });
    let s0 = sc(tg[0].x, tg[0].y); B().down(s0.x, s0.y); await sleep(300);
    for (let i = 1; i < tg.length; i++) {
      const a = tg[i - 1], b = tg[i], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), stop = Math.max(0, (L - 13) / L);
      for (let j = 1; j <= 10; j++) { const f = (stop * j) / 10, q = sc(a.x + dx * f, a.y + dy * f); B().move(q.x, q.y); await sleep(24); }
      const q = sc(b.x, b.y); B().move(q.x, q.y); await sleep(180);
    }
    B().up(); await sleep(600);
    B().down(640, 360); for (let j = 1; j <= 30; j++) { B().move(640 + j * 9, 360 + j * 2); await sleep(25); } B().up();
  }
  async function glue(z) {
    await camIdle(); await sleep(500);
    $('bBar').querySelector('[data-k=glue_shoe]').click(); await sleep(500);
    const it = B().inst, S = G.resample(z.edge, 3);
    let s = sc(it.ox + S[0].x, it.oy + S[0].y); B().down(s.x, s.y);
    for (const p of S) { const q = sc(it.ox + p.x, it.oy + p.y); B().move(q.x, q.y); await sleep(14); }
    B().up(); await sleep(400);
    $('bBar').querySelector('[data-k=clamp]').click(); await camIdle(); await sleep(150);
    let est = 0, last = performance.now();
    await new Promise(res => {
      const f = t => { const dt = Math.min(0.05, (t - last) / 1000); last = t; const hold = est < 0.68; B().ptrDown = hold; est = G.clamp(est + (hold ? 0.55 : -0.5) * dt, 0, 1); if (z.done || !B().task) { B().ptrDown = false; res(); } else requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }
  async function print(z) {
    await camIdle(); await sleep(600);
    const it = B().inst, MM = G.MM, tg = z.target, refR = (tg.d * MM) / 2, fixedX = z.ref.x - refR, beamY = z.ref.y - refR - 16;
    let s = sc(it.ox + fixedX + 34 * MM + 3, it.oy + beamY); B().down(s.x, s.y); await sleep(250);
    for (let mm = 34; mm >= tg.d - 2; mm -= 0.5) { const q = sc(it.ox + fixedX + mm * MM, it.oy + beamY); B().move(q.x, q.y); await sleep(30); }
    B().up(); await sleep(700);
    $('mRec').click(); await camIdle(); await sleep(600);
    $('bBar').querySelector(`[data-h="${tg.holes}"]`).click(); await sleep(350);
    const sT = $('sT'); sT.value = tg.t; sT.oninput({ target: sT }); await sleep(350);
    $('bBar').querySelector(`[data-f=${filamentFor(B().order, z)}]`).click(); await sleep(500);
    $('pGo').click();
    await until(() => z.placed, 20000); await camIdle(); await sleep(600);
    const r = (z.printed.d * MM) / 2, H = G.art.holes(z.x, z.y, r, z.printed.holes), seq = z.printed.holes === 4 ? [0, 1, 2, 3] : [0, 1, 0, 1];
    for (const i of seq) { const q = sc(it.ox + H[i][0], it.oy + H[i][1]); B().move(q.x, q.y); await sleep(250); B().down(q.x, q.y); B().up(); await sleep(450); }
  }
  const SKILL = { clean, paint, sew, glue, print };

  async function fixAll(o) {
    await sleep(600); if (B().inspecting) B().skipInspect();
    for (const z of B().inst.zones) {
      if (z.done) continue;
      if (!SKILL[z.task]) { z.done = true; z.quality = 60; continue; }
      await camIdle(); say(`${o.inst.name}: ${z.label}`);
      B().startTask(z); await sleep(250);
      await SKILL[z.task](z);
      await until(() => z.done, 40000);
      say(`${z.label}: ${z.quality}%`);
      await until(() => !B().task && $('bDone'), 6000); await sleep(700); await camIdle();
    }
    await sleep(600); $('bDone').click(); await sleep(2800); $('cOk').click();
    await until(() => G.scene === G.Shop); await sleep(700);
  }

  BOT.start = async () => {
    if (BOT.running) return; BOT.running = true; BOT.stop = false;
    G.save = () => {}; G.log = () => {};
    badge = document.createElement('div'); badge.className = 'botbadge'; document.getElementById('stage').appendChild(badge);
    G.ui.closeModal();
    G.state = G.newState(); G.state.tut = { bench: 1, shop: 1, first: 1, accept: 1 }; G.dayState = null;
    G.transition(() => G.setScene(G.Shop)); await until(() => G.scene === G.Shop);
    say('Mở cửa ngày 1');
    try {
      while (!BOT.stop) {
        await sleep(250);
        const ds = G.dayState;
        if (G.ui.modalOpen) {
          const t = document.querySelector('#modal .card').innerText;
          if (t.includes('Đóng cửa')) { say(`Hết ngày ${G.state.day}`); await sleep(4000); $('dNext').click(); await until(() => !G.ui.modalOpen && G.scene === G.Shop); say(`Mở cửa ngày ${G.state.day}`); }
          continue;
        }
        if (G.scene !== G.Shop) continue;
        if (ds.online?.status === 'offer') { G.openOnline(); $('rejectOnline').click(); continue; }
        if ($('openNow')) { $('openNow').click(); continue; }
        if ($('packOrder')) {
          $('packOrder').click();
          const canvas = document.querySelector('.packing canvas');
          if (!canvas) continue;
          const b = canvas.getBoundingClientRect();
          const stroke = (x,y,u,v) => {
            const fire = (type,a,d) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: b.left+a*b.width/800, clientY: b.top+d*b.height/400 }));
            fire('pointerdown',x,y);
            for(let i=1;i<=20;i++) fire('pointermove',x+(u-x)*i/20,y+(v-y)*i/20);
            fire('pointerup',u,v);
          };
          stroke(126,200,400,200); stroke(400,60,400,200); stroke(400,340,400,200);
          stroke(148,200,565,200); stroke(672,201,462,259);
          $('packSend')?.click(); continue;
        }
        const c = ds.sprites.find(s => s.state === 'counter');
        if (c && (G.ITEMS[c.order.type].dress || G.ITEMS[c.order.type].suede)) { say('Bot chưa biết đánh giày âu, từ chối đơn'); G.Shop.down(c.x, c.foot - 250); await until(() => $('oNo'), 15000); await sleep(1200); $('oNo').click(); await sleep(1200); continue; }
        if (c) { say('Nhận đơn của ' + c.order.customer.name); G.Shop.down(c.x, c.foot - 250); await until(() => $('oYes'), 15000); await sleep(1800); $('oYes').click(); await sleep(1500); continue; }
        const p = ds.sprites.find(s => s.state === 'pickup');
        if (p) {
          say('Giao đồ cho ' + p.order.customer.name); G.Shop.down(p.x, p.foot - 250); await until(() => $('pLook'), 15000); await sleep(1800); $('pLook').click();
          await until(() => $('pOk'), 15000); await sleep(3000);
          const before = G.state.rep; $('pOk').click(); await sleep(500);
          say(`Uy tín ${before.toFixed(2)} → ${G.state.rep.toFixed(2)}`); await sleep(1500);
          if (G.state.rep >= 4.999) { say('ĐẠT 5 SAO UY TÍN!'); G.sfx.success(); G.ui.toast('<b>Tiệm đạt 5 sao uy tín!</b>', 'good'); break; }
          continue;
        }
        const o = ds.orders.find(q => q.status === 'accepted');
        if (o) { prepare(o); say('Sửa ' + o.inst.name); G.transition(() => G.setScene(G.Bench, { order: o })); await until(() => G.scene === G.Bench); await sleep(1300); await camIdle(); await fixAll(o); }
      }
    } catch (e) { say('Bot dừng: ' + e.message); BOT.error = e; }
    BOT.running = false;
  };
})();
