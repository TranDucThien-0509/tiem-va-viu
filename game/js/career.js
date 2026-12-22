/* Xưởng Nhỏ - career: titles, shop growth, thank-you wall, growing regulars, closing time, delayed consequences */
(() => {
  'use strict';
  const A = G.art;
  const C = (G.career = {});

  // ---------- 14. titles + 13. shop growth ----------
  const TITLES = [
    { name: 'Học việc', xp: 0, perk: 'Mới vào nghề.' },
    { name: 'Thợ phụ', xp: 60, perk: 'Tiền công +5%. Trải thảm mới cho tiệm.' },
    { name: 'Thợ chính', xp: 170, perk: 'Tiền công +10%. Kệ trưng bày giày trên cửa. Khách khó tính tới nhiều hơn.' },
    { name: 'Thợ cả', xp: 340, perk: 'Tiền công +15%. Mở khóa giày da lộn Chelsea, kèm bộ đồ nghề da lộn.' },
    { name: 'Nghệ nhân', xp: 600, perk: 'Tiền công +20%. Biển hiệu đồng. Khách VIP trả gấp rưỡi.' },
    { name: 'Bậc thầy', xp: 1300, perk: 'Tiền công +25%. Thợ trẻ trong phố bắt đầu tới xin học nghề.' },
    { name: 'Huyền thoại phố nhỏ', xp: 2300, perk: 'Tiền công +30%. Ai trong phố cũng biết tên tiệm.' },
  ];
  C.TITLES = TITLES;
  C.level = (s = G.state) => { let l = 0; TITLES.forEach((t, i) => { if ((s.xp || 0) >= t.xp) l = i; }); return l; };
  C.title = () => TITLES[C.level()].name;
  C.payMult = o => (1 + 0.05 * C.level()) * (o && o.req === 'vip' && o.quality >= 85 ? 1.5 : 1);
  C.chip = () => {
    const s = G.state, l = C.level(), cur = TITLES[l], nx = TITLES[l + 1];
    const p = nx ? ((s.xp || 0) - cur.xp) / (nx.xp - cur.xp) : 1;
    return `<div class="chip title" title="${nx ? 'Còn ' + (nx.xp - (s.xp || 0)) + ' điểm nghề để lên ' + nx.name : 'Danh hiệu cao nhất'}"><span class="lbl">Thợ</span><b>${cur.name}</b><i class="xpbar"><i style="width:${Math.round(p * 100)}%"></i></i></div>`;
  };
  function gainXp(q, fails) {
    const s = G.state, before = C.level();
    s.xp = (s.xp || 0) + Math.max(1, Math.round(q / 10) + (q >= 90 && !fails ? 4 : 0));
    const after = C.level();
    if (after > before) setTimeout(() => celebrate(after), 900);
  }
  function celebrate(l) {
    const t = TITLES[l], s = G.state;
    if (l >= 3 && !s.suedeUnlocked) { s.suedeUnlocked = true; if (G.suede) G.suede.starter(s); }
    G.sfx.success(); G.save(); G.hud.render();
    const m = G.ui.modal(`<div class="levelup"><small>LÊN DANH HIỆU</small><h2>${t.name}</h2><div class="medal">${'★'.repeat(l)}</div><p>${t.perk}</p></div><div class="row"><button class="primary" id="lvOk">Tuyệt!</button></div>`);
    m.querySelector('#lvOk').onclick = () => G.ui.closeModal();
    G.log('levelUp', { title: t.name, xp: s.xp });
  }

  // the shop is finally yours: a short look back, then keep playing
  C.win = () => {
    const s = G.state; if (!s) return; if (G.ui.modalOpen || G.dialog.isOpen) return void setTimeout(C.win, 1500);
    G.sfx.success(); setTimeout(() => G.sfx.sparkle(), 500); G.log('win', { day: s.day, jobs: s.stats.jobs });
    const avg = s.stats.jobs ? s.stats.totalQ / s.stats.jobs : 0;
    const m = G.ui.modal(`<div class="levelup"><small>NGÀY ${s.day}</small><h2>Xưởng Nhỏ là của bạn!</h2><div class="medal">★★★★★</div><p>Từ một tiệm thuê nhỏ, giờ bạn đã mua đứt mặt bằng. Cả xóm tới chúc mừng.</p>
      <div class="paygrid"><div><small>Món đã sửa</small><b>${s.stats.jobs}</b></div><div><small>Tay nghề TB</small><b>${G.grade(avg)}</b></div><div><small>Tổng thu nhập</small><b>${G.money(s.stats.earned)}</b></div><div><small>Thiệp cảm ơn</small><b>${(s.cards || []).length}</b></div></div></div><div class="row"><button class="primary" id="lvOk">Chơi tiếp</button></div>`);
    m.querySelector('#lvOk').onclick = () => G.ui.closeModal();
  };

  // ---------- 11. thank-you wall ----------
  const CARD_TEXT = ['Hôm nay về nhà ai cũng hỏi mình sửa ở đâu.', 'Mình cứ tưởng phải bỏ nó rồi. May mà có tiệm.', 'Đồ thì cũ, mà niềm vui thì mới tinh.', 'Mẹ mình rưng rưng luôn đó, cảm ơn tiệm!', 'Lần sau mình dẫn cả nhà tới.', 'Tiệm nhỏ mà tay nghề không nhỏ.', 'Mình đặt nó ngay chỗ đẹp nhất trong nhà.', 'Cảm ơn vì đã không khuyên mình mua cái mới.', 'Cảm ơn tiệm đã cứu món đồ của mình!', 'Như mới mua về vậy, cảm ơn nhiều lắm!', 'Tay nghề đỉnh thật sự, sẽ quay lại!', 'Đồ cũ mà nhìn như mới, quá đã!', 'Cảm ơn vì đã làm đúng ý mình!'];
  const CARD_COL = ['#fff3c4', '#ffd9d0', '#d8ecff', '#dff3d8', '#f1e0ff'];
  function addCard(o) {
    const s = G.state; s.cards = s.cards || [];
    s.cards.push({ name: o.customer.name, item: o.inst.name, text: G.pick(CARD_TEXT), col: G.pick(CARD_COL), day: s.day, q: o.quality });
  }
  C.openWall = () => {
    const cs = (G.state.cards || []).slice().reverse();
    const m = G.ui.modal(`<h2>Tường thiệp cảm ơn</h2>${cs.length ? `<div class="cardwall">${cs.map(c => `<div class="tcard" style="--c:${c.col}"><p>“${G.voice(c.name, c.text)}”</p><small>${c.name} · ${c.item} · ngày ${c.day}</small></div>`).join('')}</div>` : '<p class="muted">Chưa có tấm thiệp nào. Làm thật kỹ, đúng ý khách để khách gửi thiệp cảm ơn.</p>'}<div class="row"><button class="primary" id="wClose">Đóng</button></div>`, 'wide');
    m.querySelector('#wClose').onclick = () => G.ui.closeModal();
  };
  C.WALL = { x: 636, y: 168, w: 188, h: 176 };
  C.drawRoom = (c, ds) => {
    const s = G.state; if (!s) return;
    const l = C.level(), W = C.WALL;
    // cork board with cards
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#7a4f30'; A.rr(c, W.x, W.y, W.w, W.h, 6); c.fill(); c.restore();
    c.fillStyle = '#c89a62'; c.fillRect(W.x + 7, W.y + 7, W.w - 14, W.h - 14);
    c.fillStyle = 'rgba(90,55,20,.18)'; for (let i = 0; i < 70; i++) { c.fillRect(W.x + 8 + ((i * 41) % (W.w - 16)), W.y + 8 + ((i * 67) % (W.h - 16)), 2, 2); }
    const cs = (s.cards || []).slice(-12);
    cs.forEach((cd, i) => {
      const col = i % 4, row = Math.floor(i / 4), x = W.x + 28 + col * 44, y = W.y + 34 + row * 52;
      c.save(); c.translate(x, y); c.rotate(((i * 37) % 9 - 4) * 0.035);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-17, -19, 38, 40); c.fillStyle = cd.col; c.fillRect(-19, -21, 38, 40);
      c.strokeStyle = 'rgba(80,50,30,.45)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) A.line(c, -13, -6 + k * 7, 13 - k * 4, -6 + k * 7);
      c.fillStyle = '#d65a5a'; c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(-6, -18, -10, -11, 0, -6); c.bezierCurveTo(10, -11, 6, -18, 0, -12); c.fill();
      c.fillStyle = '#c9473a'; A.circle(c, 0, -19, 2.6); c.fill(); c.restore();
    });
    c.fillStyle = '#fffaf0'; A.rr(c, W.x + 44, W.y - 12, 100, 20, 5); c.fill(); c.fillStyle = '#3b2a1e'; c.font = `800 10px ${G.FONT}`; c.textAlign = 'center'; c.fillText(cs.length ? `THIỆP CẢM ƠN · ${(s.cards || []).length}` : 'THIỆP CẢM ƠN', W.x + 94, W.y + 2);
    // level 1: rug
    if (l >= 1) {
      c.save(); c.translate(150, 590); c.scale(0.75, 0.2);
      c.fillStyle = '#8e3b32'; A.circle(c, 0, 0, 150); c.fill(); c.strokeStyle = '#e8c06a'; c.lineWidth = 9; A.circle(c, 0, 0, 128); c.stroke(); c.strokeStyle = '#3d5a7a'; c.lineWidth = 12; A.circle(c, 0, 0, 92); c.stroke(); c.fillStyle = '#e8c06a'; A.circle(c, 0, 0, 30); c.fill();
      c.restore();
    }
    // level 2: shoe display shelf above the door
    if (l >= 2) {
      c.fillStyle = '#6b4428'; c.fillRect(30, 140, 170, 8); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(30, 148, 170, 4);
      [['#22201f', 58], ['#7a4a2a', 112], ['#a07850', 164]].forEach(([col, x]) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(x - 22, 140); c.quadraticCurveTo(x - 24, 120, x - 14, 118); c.lineTo(x - 2, 124); c.quadraticCurveTo(x + 18, 128, x + 24, 136); c.lineTo(x + 24, 140); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x + 14, 131, 6, 2, 0.3, 0, 7); c.fill();
      });
    }
    // level 4: brass sign overlay
    if (l >= 4) {
      const g = c.createLinearGradient(0, 74, 0, 144); g.addColorStop(0, '#f3d58a'); g.addColorStop(0.5, '#c99a3a'); g.addColorStop(1, '#8a6420');
      c.fillStyle = g; A.rr(c, 508, 74, 304, 70, 10); c.fill();
      c.fillStyle = '#3b2610'; c.font = `800 32px ${G.FONT}`; c.textAlign = 'center'; c.fillText('XƯỞNG NHỎ', 660, 116);
      c.font = `700 12px ${G.FONT}`; c.fillText('NGHỆ NHÂN PHỤC CHẾ · KHÂU VÁ · ĐÁNH GIÀY', 660, 136, 284);
    }
  };
  C.drawFx = c => {
    if (!G.state) return; const l = C.level();
    if (l >= 2) { c.save(); c.fillStyle = 'rgba(255,240,200,.9)'; for (let i = 0; i < 3; i++) { const t = (G.time * 0.7 + i * 0.33) % 1; c.globalAlpha = Math.sin(t * Math.PI); A.circle(c, 72 + i * 52, 126 - t * 6, 1.6); c.fill(); } c.restore(); }
    if (l >= 4) { const sx = 500 + ((G.time * 120) % 900); if (sx < 830) { c.save(); A.rr(c, 508, 74, 304, 70, 10); c.clip(); const sg = c.createLinearGradient(sx - 20, 0, sx + 20, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.4)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(sx - 20, 74, 40, 70); c.restore(); } }
  };

  // ---------- 10. regulars grow up ----------
  const GROW = {
    'Nam': { role: 'Nhân viên mới đi làm', look: { shirt: '#3c5a8a', pants: '#2a2d36', shoes: '#22201f' }, item: 'oxford', line: 'Mình đi làm rồi! Sếp dặn đi làm phải mang giày tây, đây là đôi giày da đầu tiên của mình. Nhờ tiệm chăm nó giúp nhé.' },
    'Linh': { role: 'Sinh viên năm nhất', look: { shirt: '#7a5ac4', hairStyle: 'long' }, item: 'bag', line: 'Mình đỗ đại học rồi đó! Mẹ cho lại cái túi cũ của mẹ, nhờ tiệm làm mới giúp để mình mang đi học.' },
    'Anh Hùng': { role: 'Huấn luyện viên chạy bộ', look: { shirt: '#2f8a5a', cap: '#e8b93c' }, item: 'sneaker', line: 'Giờ anh làm huấn luyện viên cho câu lạc bộ rồi. Đôi này của học trò đầu tiên, làm kỹ giúp anh nhé!' },
    'Bà Tư': { role: 'Bà nội sắp đi đám cưới cháu', look: { shirt: '#c9573f' }, item: 'derby', line: 'Đôi giày này của ông nhà để lại. Tuần sau thằng cháu nội cưới vợ, bà muốn nó mang đôi này. Tiệm làm cho bóng giúp bà nhé.' },
  };
  C.GROW = GROW;
  function applyGrowth() {
    const mem = G.state.mem || {};
    G.CUSTOMERS.forEach(c => {
      if (!c._orig) c._orig = { role: c.role, look: { ...c.look } };
      const g = GROW[c.name], m = mem[c.name];
      if (g && m && m.grown) { c.role = g.role; c.look = { ...c._orig.look, ...g.look }; }
      else { c.role = c._orig.role; c.look = { ...c._orig.look }; }
    });
  }
  function growOrders(ds, r) {
    const s = G.state, mem = s.mem || {};
    ds.orders.forEach(o => {
      if (o.returnKind) return;
      const g = GROW[o.customer.name], m = mem[o.customer.name];
      if (!g || !m || m.grown || m.visits < 2 || m.lastQ < 75 || !m.lastMet) return;
      if (G.ITEMS[g.item].dress && !s.dressUnlocked) return;
      m.grown = true; applyGrowth();
      const inst = G.makeItem(g.item, { rng: r });
      Object.assign(o, { type: g.item, inst, text: g.line, story: G.pick(G.STORY[g.item] || ['Món đồ này có cả một câu chuyện phía sau.'], r), base: G.ITEMS[g.item].base, wishes: [], grownUp: true });
      G.log('grow', { name: o.customer.name, item: g.item });
    });
  }

  // ---------- 7. closing time ----------
  C.fmtClock = h => `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  function closeShop(ds) {
    ds.closed = true; ds.next = ds.orders.length;
    G.closeOnline(ds);
    let late = 0;
    ds.orders.forEach(o => { if (o.status === 'new') o.status = 'declined'; });
    ds.sprites.forEach(sp => {
      const o = sp.order;
      if (sp.state === 'counter' || sp.state === 'enter') { o.status = 'declined'; G.Shop.leave(sp); sp.say = { text: 'Tiệm đóng cửa rồi à... thôi để hôm khác.', until: G.time + 3 }; }
      else if (sp.state === 'held' && o.status === 'accepted') {
        G.keepRedoProgress(o);
        o.status = 'carried';
        G.Shop.leave(sp);
      }
      else if (sp.state === 'seated' && o.status === 'accepted') {
        o.status = 'carried'; G.carry.push({ o, kind: 'late', ids: [] }); late++;
        G.Shop.leave(sp); sp.seat = -1; sp.look.mood = 'sad'; sp.say = { text: 'Chưa xong à... mai mình quay lại lấy vậy.', until: G.time + 3 };
      }
    });
    if (late) { G.state.rep = Math.max(0, G.state.rep - 0.05 * late); G.hud.render(); }
    G.ui.toast(`<b>18:00 · Tiệm đóng cửa.</b>${late ? ` ${late} khách chưa nhận được đồ, mai sẽ quay lại.` : ''}`, late ? 'warn' : '');
    G.log('close', { late });
  }
  function clockWarn(ds) {
    if (!ds) return;
    if (ds.clock >= 17 && !ds.warn17) { ds.warn17 = true; G.ui.toast('<b>17:00</b> · Còn 1 tiếng nữa là tiệm đóng cửa.', 'tip'); }
    if (ds.clock >= 18 && !ds.warn18 && G.scene === G.Bench) { ds.warn18 = true; G.ui.toast('<b>Đã 18:00!</b> Làm nốt món này rồi ra đóng cửa.', 'warn'); }
  }
  C.drawBenchClock = c => {
    const ds = G.dayState; if (!ds) return;
    const o = G.Bench.order;
    const parcel = o?.courier;
    const late = ds.clock >= 17 || (parcel && o.warned), txt = C.fmtClock(ds.clock);
    c.save(); c.fillStyle = late ? 'rgba(201,71,58,.92)' : 'rgba(251,244,230,.92)'; A.rr(c, 14, 676, parcel ? 210 : 150, 30, 15); c.fill();
    c.fillStyle = late ? '#fff' : '#3b2a1e'; c.font = `800 14px ${G.FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('🕐 ' + txt, 26, 691); c.font = `600 10px ${G.FONT}`; c.fillText(parcel ? '· Hạn ' + G.parcelDueText(o) : '· đóng 18:00', 92, 692); c.restore();
  };

  // ---------- 8. delayed consequences + reactions at pickup ----------
  const hash = s => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);
  C.extra = o => {
    const out = { fails: 0, texts: [], notes: [] };
    const missed = o.inst.zones.filter(z => z.found === false);
    if (missed.length) { out.fails += missed.length; out.texts.push(`Ủa, còn ${missed.map(z => z.label.toLowerCase()).join(', ')} tiệm chưa sửa kìa!`); out.notes.push(`Bỏ sót ${missed.length} chỗ hư khi kiểm tra: -${20 * missed.length}%`); }
    const kz = o.inst.zones.find(z => z.type === 'cream');
    if (kz && kz.creamKey && kz.creamKey !== 'neutral' && kz.done) {
      const dE = G.deltaE(G.CREAMS[kz.creamKey].hex, o.inst.color), darker = G.lab(G.CREAMS[kz.creamKey].hex)[0] < G.lab(o.inst.color)[0] - 6;
      if (darker || dE > 25) {
        if (hash(o.customer.name) % 2) { out.texts.push('Ồ, giày đổi sang màu sậm hơn trước... nhìn lại sang hơn đó chứ!'); out.notes.push('Đổi màu xi: khách này lại thích'); }
        else { out.fails++; out.texts.push('Sao giày của tôi bị đổi màu thế này? Tôi đâu có bảo nhuộm lại!'); out.notes.push('Xi lệch màu: khách không ưng'); }
      }
    }
    return out;
  };
  function scheduleConsequences(o) {
    if (G.carry.some(c => c.o === o)) return;
    const z = t => o.inst.zones.find(q => q.type === t);
    const sole = z('sole'), sh = z('shine'), part = o.inst.zones.find(q => q.type === 'part' && q.kind === 'heeltip' && q.done), by = z('beyond');
    if (by && by.patched) { G.carry.push({ o, kind: 'conseq', ids: [by.id], text: 'Chỗ tiệm vá tạm bục ra lại rồi... Hay là tiệm xem giúp mình còn cứu được không?' }); G.log('consequence', { order: o.id }); return; }
    if (part && part.printedKey !== 'tpu' && Math.random() < 0.7) { G.carry.push({ o, kind: 'conseq', ids: [part.id], text: 'Miếng gót tiệm đóng cứng và trơn quá, hôm qua tôi suýt trượt ngã ở cầu thang! Làm lại giúp tôi loại bám đường.' }); G.log('consequence', { order: o.id }); return; }
    if (sole && sole.glueUsed === 'glue_502' && Math.random() < 0.7) G.carry.push({ o, kind: 'conseq', ids: [sole.id], text: 'Đế giày bung lại rồi nè! Keo hôm trước giòn quá, chạy được hai bữa là há mõm. Tiệm dán lại giúp mình nhé.' });
    else if (sh && sh.flexWax >= 0.3) G.carry.push({ o, kind: 'conseq', ids: [sh.id], text: 'Chỗ nếp gấp mũi giày nứt trắng hết rồi! Hình như tiệm đánh sáp vào chỗ đó. Sửa lại giúp tôi.' });
    else return;
    G.log('consequence', { order: o.id });
  }
  C.RETURN_NAME = { redo: 'Hẹn sửa lại', complaint: 'Khách khiếu nại', conseq: 'Hư lại sau khi giao', late: 'Quay lại lấy đồ' };

  // ---------- hooks ----------
  C.onPickup = (o, q, fails) => {
    gainXp(q, fails);
    if (q >= 85 && !fails && !o.returnKind) addCard(o);
    if (!o.returnKind && !o.advised) scheduleConsequences(o);
  };
  C.init = () => {
    const baseStart = G.startDay;
    G.startDay = () => {
      const s = G.state; s.xp = s.xp || 0; s.cards = s.cards || [];
      applyGrowth();
      const parcels = G.carry.filter(c => c.kind === 'parcel');
      G.carry = G.carry.filter(c => c.kind !== 'parcel');
      baseStart();
      const ds = G.dayState, r = G.rng(s.day * 104729 + 7), l = C.level();
      growOrders(ds, r);
      ds.orders.forEach(o => {
        if (o.returnKind || o.req) return;
        if (l >= 2 && r() < 0.08 * l) o.req = 'picky';
      });
      if (l >= 4) { const o = ds.orders.find(q => !q.returnKind && !q.req); if (o) o.req = 'vip'; }
      if (G.suede) G.suede.addToDay(s, ds, r);
      if (G.parts && s.showcase) G.parts.showcase(s, ds);
      else if (G.parts) ds.orders.forEach(o => { if (!o.returnKind && !o.sev) G.parts.enrich(o, r, s); });
      ds.orders = ds.orders.filter(o => !G.settled(o));
      G.restoreRedos(ds);
      // Restore only after generation so the existing item never gets new damage.
      for (const {o, sp, status} of parcels) {
        o.key = 'p' + o.id;
        if (G.settled(o)) continue;
        o.status = status;
        o.overnight = true;
        ds.orders.unshift(o);
        ds.next++;
        ds.sprites.push(sp);
        G.ui.toast('📦 Đơn #' + o.id + ' đang ở xưởng. ' + (status === 'ready' ? 'Tiếp tục đóng gói.' : 'Tiếp tục sửa tại bàn.'));
      }
      G.createOnlineOrder(ds);
    };
    const shopUpd = G.Shop.update.bind(G.Shop);
    G.Shop.update = dt => { shopUpd(dt); const ds = G.dayState; if (!ds) return; clockWarn(ds); if (ds.clock >= 18 && G.fade.dir !== 1 && !ds.closed && !G.dialog.isOpen) closeShop(ds); };
    const benchUpd = G.Bench.update.bind(G.Bench);
    G.Bench.update = dt => { benchUpd(dt); G.checkParcel(G.dayState); clockWarn(G.dayState); };
    const benchDraw = G.Bench.draw.bind(G.Bench);
    G.Bench.draw = c => { benchDraw(c); G.base(); C.drawBenchClock(c); };
  };
  C.init();
})();
