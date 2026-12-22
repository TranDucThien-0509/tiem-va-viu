/* Xưởng Nhỏ - supplies: every supply is counted, a storeroom to look at what is left, and an online shop on the laptop that delivers later */
(() => {
  'use strict';
  const A = G.art, SP = (G.supply = {});

  // ---------- catalogue: every supply has a count (s.supplies[key]); one pack adds `pack` uses ----------
  const CATS = [];
  const cat = (name, list) => CATS.push({ name, list });
  cat('Dung dịch & keo', [
    { key: 'soap', name: 'Xà phòng giặt', desc: 'Tẩy cà phê, vết bẩn thông thường', price: 15000, pack: 3, start: 4, look: ['bottle', '#efe6c6'] },
    { key: 'degreaser', name: 'Dung dịch tẩy dầu', desc: 'Chuyên trị dầu mỡ', price: 30000, pack: 2, start: 3, look: ['bottle', '#f0b44a'] },
    { key: 'alcohol', name: 'Cồn 90 độ', desc: 'Hòa tan vết mực', price: 25000, pack: 2, start: 3, look: ['bottle', '#b8a6e8'] },
    { key: 'glue_shoe', name: 'Keo dán giày', desc: 'Đàn hồi, bám chắc đế cao su', price: 45000, pack: 2, start: 3, look: ['tube', '#efd98c'] },
    { key: 'glue_502', name: 'Keo 502', desc: 'Khô nhanh nhưng giòn', price: 15000, pack: 2, start: 2, look: ['tube', '#f4f2ea'] },
  ]);
  cat('Chỉ may', Object.entries(G.THREADS).map(([k, v]) => ({ key: 'thread:' + k, name: 'Chỉ ' + v.name.toLowerCase(), desc: 'Tiêu hao theo số mũi khâu', price: 20000, pack: 4, start: 4, look: ['spool', v.hex] })));
  cat('Nhựa in 3D', Object.entries(G.FILAMENTS).map(([k, v]) => ({ key: 'fil:' + k, name: 'Nhựa ' + v.name.toLowerCase(), desc: 'Tiêu hao theo kích thước và tiến độ in', price: 35000, pack: 3, start: 3, look: ['reel', v.hex] })));
  const SHOE_LOOK = { saddle: ['bar', '#d9a86a'], vinegar: ['bottle', '#e4ecc8'], powder: ['jar', '#f4f1ea'], wax: ['tin', '#2b2b2b'], eraser: ['block', '#c9b48a'], spray: ['can', '#7a5ac4'] };
  cat('Đồ đánh giày', ((G.dress && G.dress.STORE) || []).map(it => ({ key: it.key, name: it.name, desc: it.desc, price: it.price, pack: it.qty, start: 3, look: SHOE_LOOK[it.key] || ['bottle', '#ddd'] }))
    .concat(Object.entries(G.CREAMS || {}).map(([k, v]) => ({ key: 'cream:' + k, name: 'Xi kem ' + v.name.toLowerCase(), desc: 'Tiêu hao khi xoa lên da', price: 25000, pack: 4, start: 3, look: ['tin', v.hex] }))));
  cat('Màu vẽ', G.PIG_ORDER.map(k => ({ key: 'paint:' + k, name: 'Màu ' + G.PIGMENTS[k].name.toLowerCase(),
    desc: 'Mỗi giọt dùng 2% tuýp màu', price: 20000, pack: 1, start: 1, look: ['tube', G.PIGMENTS[k].hex] })));
  const ITEMS = CATS.flatMap(c => c.list), byKey = k => ITEMS.find(q => q.key === k);
  // Reduce consumable prices only. Equipment keeps its own price list.
  ITEMS.forEach(it => { it.price = Math.round(it.price * 0.6); });
  SP.CATS = CATS; SP.ITEMS = ITEMS;

  // ---------- counts ----------
  G.stock = k => (G.state && G.state.supplies[k]) || 0;
  // the old "owned" lists (threads / filaments / creams) are kept as a view of what still has uses left
  G.syncStock = (s = G.state) => {
    if (!s) return;
    s.threads = Object.keys(G.THREADS).filter(k => (s.supplies['thread:' + k] || 0) > 0);
    s.filaments = Object.keys(G.FILAMENTS).filter(k => (s.supplies['fil:' + k] || 0) > 0);
    s.creams = Object.keys(G.CREAMS || {}).filter(k => (s.supplies['cream:' + k] || 0) > 0);
  };
  // Preserve old saves: one sealed container equals it.pack legacy units.
  // Use the open container first. All others are full, so only the total is stored.
  const units = { tube:'tuýp', bottle:'chai', spool:'cuộn', reel:'cuộn', bar:'bánh', jar:'hộp', tin:'hộp', block:'viên', can:'bình' };
  const unit = it => units[it.look[0]] || 'hộp';
  G.stockPercent = k => Math.round(G.stock(k) * 1000000 / byKey(k).pack) / 10000;
  G.stockLabel = k => {
    const pct = G.stockPercent(k);
    if (!pct) return '0%';
    const spare = Math.ceil(pct / 100) - 1;
    const left = pct - spare * 100;
    const label = left < 1 ? '<1%' : Math.floor(left) + '%';
    return label + (spare ? ' + ' + spare + ' ' + unit(byKey(k)) : '');
  };
  G.stockBadge = k => '<span data-stock="' + k + '">' + G.stockLabel(k) + '</span>';
  let warnAt = -Infinity;
  G.usePercent = (k, amount) => {
    const it = byKey(k), pct = G.stockPercent(k);
    if (!pct) {
      if (G.time >= warnAt) {
        G.ui.toast('Hết ' + it.name + '.' + (G.scene === G.Bench ? ' Bấm vào ô đó trên khay để đặt gấp.' : ' Đặt thêm trên laptop.'), 'warn');
        warnAt = G.time + 2;
      }
      return false;
    }
    if (!(amount > 0)) return true;
    const left = Math.max(0, Math.round((pct - amount) * 10000) / 10000);
    G.state.supplies[k] = left * it.pack / 100;
    if (Math.floor(left) !== Math.floor(pct) || !left || Math.ceil(left / 100) !== Math.ceil(pct / 100)) {
      const el = document.querySelector('[data-stock="' + k + '"]');
      if (el) el.textContent = G.stockLabel(k);
    }
    if (!left) {
      G.syncStock();
      G.ui.toast('Đã dùng hết ' + it.name + '. Bấm vào ô đó trên khay để đặt gấp.', 'warn');
      setTimeout(() => document.getElementById('bBar')?.refreshStock?.(), 0);
      warnAt = G.time + 2;
    } else if (Math.ceil(left / 100) < Math.ceil(pct / 100)) {
      G.ui.toast('Đã mở ' + unit(it) + ' mới · ' + it.name);
    }
    return true;
  };
  // day one: every supply is on the shelf, each with a limited count
  SP.init = s => {
    if (!s || s.stockV >= 3) return s;
    if (s.stockV) { // older save: only add the supplies it does not know yet
      ITEMS.forEach(it => { s.supplies[it.key] ??= Math.ceil(it.start / it.pack) * it.pack; });
      s.stockV = 3;
      G.syncStock(s);
      return s;
    }
    s.supplies = s.supplies || {};
    ITEMS.forEach(it => { s.supplies[it.key] = Math.max(s.supplies[it.key] || 0, Math.ceil(it.start / it.pack) * it.pack); });
    s.deliveries = s.deliveries || []; s.stockV = 3; G.syncStock(s);
    return s;
  };
  const baseNew = G.newState; G.newState = () => SP.init(baseNew());
  const baseLoad = G.load; G.load = () => { const s = baseLoad(); return s ? SP.init(s) : s; };
  if (G.dress && G.dress.unlock) { const u = G.dress.unlock; G.dress.unlock = s => { const r = u(s); G.syncStock(s); return r; }; }

  // Estimate one use per unfinished step. Alternatives remain playable.
  const cleaners = { coffee: 'soap', oil: 'degreaser', ink: 'alcohol', oldwax: 'saddle', salt: 'vinegar', gloss: 'eraser' };
  const materials = { glue: 'glue_shoe', wash: 'saddle', shine: 'wax', inside: 'powder', spray: 'spray' };
  const groups = { thread: 'Chỉ may', fil: 'Nhựa in 3D', cream: 'Xi kem' };
  SP.shortages = order => {
    const need = new Map();
    for (const z of order.inst.zones) {
      if (z.done || z.found === false) continue;
      let key = materials[z.task];
      if (z.task === 'clean') key = cleaners[z.stainType];
      if (z.task === 'sew') {
        const wish = order.wishes.find(w => w.zoneId === z.id);
        key = wish && ['red', 'white'].includes(wish.id) ? 'thread:' + wish.id : 'thread';
      }
      if (z.task === 'cream' && !z.creamKey) key = 'cream';
      if (z.task === 'print' || z.task === 'part') key = 'fil';
      if (key) need.set(key, (need.get(key) || 0) + 1);
    }
    const missing = [];
    for (const [key, count] of need) {
      const have = groups[key] ? ITEMS.reduce((n, it) => n + (it.key.startsWith(key + ':') ? G.stockPercent(it.key) : 0), 0) : G.stockPercent(key);
      if (have < count * 28) missing.push((groups[key] || byKey(key)?.name || key) + (have > 0 ? ' (sắp hết)' : ' (hết)'));
    }
    return missing;
  };

  // ---------- deliveries ----------
  const SHIP = [
    { id: 'std', name: 'Sáng mai', fee: 0 },
    { id: 'fast', name: 'Hỏa tốc · 10 phút', fee: 10000 },
  ];
  const clock = () => G.dayState?.clock ?? 8;
  const fastAvailable = () => clock() <= 18 - 10 / 60;
  const hhmm = h => G.career.fmtClock(h);
  function eta(shipId) {
    const d = G.state.day;
    if (shipId === 'fast') return { day: d, hour: clock() + 10 / 60 };
    return { day: d + 1, hour: 8 };
  }
  const etaText = e => e.day === G.state.day ? `hôm nay lúc ${hhmm(e.hour)}` : e.day === G.state.day + 1 ? `sáng mai (ngày ${e.day}) lúc ${hhmm(e.hour)}` : `ngày ${e.day} lúc ${hhmm(e.hour)}`;
  SP.deliver = () => {
    const s = G.state; if (!s || !s.deliveries || !s.deliveries.length) return;
    if (G.dayState?.day !== s.day) return; // The prior scene still updates during the overnight fade.
    const now = clock(), due = s.deliveries.filter(d => s.day > d.day || (s.day === d.day && now >= d.hour));
    if (!due.length) return;
    s.deliveries = s.deliveries.filter(d => !due.includes(d));
    due.forEach(d => d.items.forEach(([k, n]) => {
      if (k.startsWith('upg:')) { s.upg[k.slice(4)] = 1; if (k === 'upg:deed') setTimeout(G.career.win, 700); }
      else { const it = byKey(k); s.supplies[k] = (s.supplies[k] || 0) + n * (it ? it.pack : 1); }
    }));
    G.dayState.receipts.push(...due);
    G.syncStock(s); G.save();
    if (document.getElementById('kMart')) SP.openStorage();
    if (document.querySelector('#modal .mart')) SP.openMart();
    if (G.scene === G.Bench) document.getElementById("bBar")?.refreshStock?.();
    G.sfx.bell?.();
    G.ui.toast(`📦 <b>Hàng từ Xưởng Nhỏ Mart đã tới!</b><br><small>${(l => (l.length > 4 ? l.slice(0, 3).join(', ') + ` và ${l.length - 3} món khác` : l.join(', ')))(due.flatMap(d => d.items.map(([k, n]) => `${nameOf(k)} ×${n}`)))}. Đã cất vào kho.</small>`, 'good');
    G.log('delivered', { n: due.length });
  };
  // express order straight from the workbench (or an empty paint tube)
  SP.coming = (k, today = true) => (G.state.deliveries || []).some(d => (!today || d.day <= G.state.day) && d.items.some(q => q[0] === k)); // an order for tomorrow does not help now
  SP.rush = k => {
    const it = byKey(k), s = G.state, cost = it.price + SHIP[1].fee;
    if (SP.coming(k)) { G.ui.toast(`<b>${it.name}</b> đang trên đường tới, chờ một chút nhé.`); return; }
    if (s.money < cost) { G.ui.toast(`Không đủ tiền đặt gấp ${it.name} (${G.money(cost)}).`, 'warn'); return; }
    s.money -= cost; if (G.dayState) G.dayState.spent = (G.dayState.spent || 0) + cost;
    (s.deliveries ||= []).push({ day: s.day, hour: Math.min(18, clock() + 10 / 60), items: [[k, 1]], ship: 'fast' });
    G.log('rush', { item: k, cost }); G.sfx.cash(); G.save(); G.hud.render();
    G.ui.toast(`Đã đặt gấp <b>${it.name}</b> · ${G.money(cost)}. Khoảng 20 giây nữa tới.`, 'good');
    document.getElementById('bBar')?.refreshStock?.();
  };
  // what is worth restocking now
  SP.low = () => ITEMS.filter(it => {
    const s = G.state, k = it.key;
    if (/^(saddle|vinegar|powder|wax|cream:)/.test(k) && !s.dressUnlocked) return false;
    if (/^(eraser|spray)$/.test(k) && !s.suedeUnlocked) return false;
    return G.stockPercent(k) <= 35 && !SP.coming(k, false);
  });
  SP.refill = () => { SP.low().forEach(it => { cart[it.key] = Math.max(1, cart[it.key] || 0); }); SP.openMart(0); document.querySelector('[data-info=cart]')?.setAttribute('open', ''); };
  const nameOf = k => k.startsWith('upg:') ? (G.UPGRADES.find(u => u.key === k.slice(4)) || {}).name : (byKey(k) || {}).name || k;
  // morning deliveries arrive when the shop opens; express ones during the day
  const baseStart = G.startDay; G.startDay = (...a) => { const r = baseStart(...a); G.syncStock(); SP.deliver(); return r; };
  const shopUpd = G.Shop.update;
  G.Shop.update = function (dt) {
    shopUpd.call(this, dt);
    SP.deliver();
    if (!G.ui.modalOpen) return;
    const arrival = document.querySelector('#modal .arrival');
    if (arrival && ship === 'fast') {
      if (!fastAvailable()) {
        SP.openMart();
        G.ui.toast('Đã hết giờ hỏa tốc. Đã chuyển sang giao sáng mai.', 'warn');
      } else {
        const text = 'Giao ' + etaText(eta(ship));
        if (arrival.textContent !== text) arrival.textContent = text;
      }
    }
  };
  if (G.Bench) { const be = G.Bench.enter; G.Bench.enter = function (a) { G.syncStock(); return be.call(this, a); }; }

  // ---------- little drawings of each supply (shelf in the shop, storeroom, online shop) ----------
  SP.drawIcon = (c, [kind, col], x, y, s = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const sh = (a, b) => G.shade(a, b), hi = 'rgba(255,255,255,.45)';
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, 14, 3, 0, 0, 7); c.fill();
    if (kind === 'bottle') { c.fillStyle = col; A.rr(c, -10, -44, 20, 44, 5); c.fill(); c.fillStyle = '#5a616a'; c.fillRect(-5, -53, 10, 10); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-7, -32, 14, 13); c.fillStyle = hi; c.fillRect(-7, -42, 3, 30); }
    else if (kind === 'tube') { c.fillStyle = col; c.beginPath(); c.moveTo(-9, -6); c.lineTo(9, -6); c.lineTo(7, -40); c.lineTo(-7, -40); c.closePath(); c.fill(); c.fillStyle = sh(col, -0.25); c.fillRect(-9, -8, 18, 8); c.fillStyle = '#c9473a'; c.fillRect(-4, -50, 8, 10); c.fillStyle = hi; c.fillRect(-5, -36, 3, 26); }
    else if (kind === 'spool') { c.fillStyle = '#d7b98d'; A.rr(c, -12, -36, 24, 5, 2); c.fill(); A.rr(c, -12, -5, 24, 5, 2); c.fill(); c.fillStyle = col; c.fillRect(-9, -31, 18, 26); c.strokeStyle = sh(col, -0.2); c.lineWidth = 1; for (let i = -28; i < -6; i += 4) A.line(c, -9, i, 9, i + 2); c.fillStyle = hi; c.fillRect(-7, -30, 3, 24); }
    else if (kind === 'reel') { c.fillStyle = '#2b2f34'; A.circle(c, 0, -20, 19); c.fill(); c.fillStyle = col; A.circle(c, 0, -20, 15); c.fill(); c.strokeStyle = sh(col, -0.2); c.lineWidth = 1; for (let r = 8; r < 15; r += 3) { A.circle(c, 0, -20, r); c.stroke(); } c.fillStyle = '#4a5058'; A.circle(c, 0, -20, 5); c.fill(); }
    else if (kind === 'tin') { c.fillStyle = '#b9bec4'; c.beginPath(); c.ellipse(0, -6, 16, 6, 0, 0, 7); c.fill(); c.fillRect(-16, -16, 32, 10); c.fillStyle = col; c.beginPath(); c.ellipse(0, -16, 16, 6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-4, -18, 7, 2, 0, 0, 7); c.fill(); c.strokeStyle = '#8a9096'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -16, 16, 6, 0, 0, 7); c.stroke(); }
    else if (kind === 'bar') { c.fillStyle = sh(col, -0.2); A.rr(c, -16, -18, 32, 18, 5); c.fill(); c.fillStyle = col; A.rr(c, -16, -22, 32, 16, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.font = `800 7px ${G.FONT}`; c.textAlign = 'center'; c.fillText('SOAP', 0, -11); }
    else if (kind === 'jar') { c.fillStyle = col; A.rr(c, -12, -34, 24, 34, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#3f7d6a'; A.rr(c, -12, -40, 24, 8, 3); c.fill(); c.fillStyle = '#3f7d6a'; c.fillRect(-8, -24, 16, 9); }
    else if (kind === 'can') { c.fillStyle = col; A.rr(c, -10, -46, 20, 46, 4); c.fill(); c.fillStyle = '#d9dde2'; A.rr(c, -7, -54, 14, 9, 3); c.fill(); c.fillStyle = '#2b2b2b'; c.fillRect(-2, -58, 4, 5); c.fillStyle = hi; c.fillRect(-7, -42, 3, 36); }
    else if (kind === 'block') { c.fillStyle = sh(col, -0.2); c.fillRect(-15, -14, 30, 14); c.fillStyle = col; c.fillRect(-15, -20, 30, 8); c.fillStyle = '#7a5ac4'; c.fillRect(-15, -14, 30, 5); }
    else { c.fillStyle = col; c.fillRect(-14, -30, 28, 30); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.2; c.strokeRect(-14, -30, 28, 30); c.fillStyle = '#e8d3a8'; c.fillRect(-3, -30, 6, 30); }
    c.restore();
  };
  const iconURL = {}; // cached data URLs for the HTML pages
  const icon = (look, w = 56, h = 66) => { const id = look.join() + w; if (!iconURL[id]) { const cv = A.makeCanvas(w, h), x = cv.getContext('2d'); SP.drawIcon(x, look, w / 2, h - 6, w / 56); iconURL[id] = cv.toDataURL(); } return `<img class="supimg" src="${iconURL[id]}" alt="">`; };

  // the shelf in the shop shows what is actually there
  SP.drawShelf = c => {
    const s = G.state; if (!s) return;
    const rows = [
      ['soap', 'degreaser', 'alcohol', 'vinegar', 'saddle'], ['glue_shoe', 'glue_502', 'wax', 'spray', 'powder'],
      Object.keys(G.THREADS).filter(k => G.stock('thread:' + k) > 0).slice(0, 5).map(k => 'thread:' + k),
      Object.keys(G.FILAMENTS).filter(k => G.stock('fil:' + k) > 0).slice(0, 4).map(k => 'fil:' + k),
    ];
    [196, 296, 396, 496].forEach((y, r) => rows[r].forEach((k, i) => { const it = byKey(k); if (it && G.stock(k) > 0) SP.drawIcon(c, it.look, 1172 + i * 21, y, it.look[0] === 'reel' ? 0.62 : 0.55); }));
  };

  // ---------- storeroom: look at everything that is left ----------
  SP.openStorage = () => {
    const s = G.state; G.syncStock(s);
    const lvl = n => (n <= 0 ? 'out' : n <= 20 ? 'low' : ''), due = s.deliveries || [];
    const coming = k => due.reduce((n, d) => n + d.items.reduce((q, [i, c]) => q + (i === k ? c : 0), 0), 0);
    const shelf = i => `<div class="kshelf" style="flex:${CATS[i].list.length}"><h4>${CATS[i].name}</h4><div class="krow">${CATS[i].list.map(it => { const n = G.stockPercent(it.key), w = coming(it.key); return `<div class="kitem ${lvl(n)}" title="${it.desc}">${icon(it.look, 42, 50)}<b>${it.name}</b><span class="kcount">${G.stockLabel(it.key)}</span>${w ? `<em>+${w}</em>` : ''}</div>`; }).join('')}</div><div class="kplank"></div></div>`;
    // what is on the way: totals only, the shelf itself shows a small +n on each item
    const tally = items => { const up = items.filter(([k]) => k.startsWith('upg:')).map(([k]) => nameOf(k)), n = items.reduce((q, [k, c]) => q + (k.startsWith('upg:') ? 0 : c), 0); return [n ? n + ' món vật tư' : '', ...up].filter(Boolean).join(', '); };
    const byTime = new Map(); due.forEach(d => { const t = etaText(d); byTime.set(t, (byTime.get(t) || []).concat(d.items)); });
    const got = (G.dayState?.receipts || []).flatMap(d => d.items);
    const info = `<div class="kin"><b>Đang giao</b>${byTime.size ? [...byTime].slice(0, 2).map(([t, items]) => `<p>📦 ${tally(items)}<small>tới ${t}</small></p>`).join('') : '<p>Không có đơn nào.</p>'}${got.length ? `<p>✓ Hôm nay đã nhận ${tally(got)}</p>` : ''}<small>Phần trăm là lượng đang dùng, số sau dấu + là hàng dự phòng.</small></div>`;
    const m = G.ui.modal(`<div class="storeh"><h2>Kho vật tư</h2><span class="wallet">${G.money(s.money)}</span></div><div class="kroom"><div class="kline">${shelf(0)}${shelf(2)}</div><div class="kline">${shelf(1)}</div><div class="kline">${shelf(3)}</div><div class="kline">${shelf(4)}${info}</div></div><div class="row">${SP.low().length ? `<button id="kRefill">Mua bù ${SP.low().length} món sắp hết</button>` : ''}<button id="kMart">Mở laptop đặt hàng</button><button class="primary" id="kClose">Đóng</button></div>`, 'store');
    m.querySelector('#kClose').onclick = () => G.ui.closeModal();
    m.querySelector('#kMart').onclick = () => SP.openMart();
    const rf = m.querySelector('#kRefill'); if (rf) rf.onclick = SP.refill;
  };

  // ---------- laptop: desktop with the search engine and the online shop ----------
  SP.openLaptop = () => {
    const m = G.ui.laptop(`<div class="desk"><button class="dapp" id="aSearch"><span class="dic tn">🔍</span><b>Tìm Nhanh</b><small>Tra cứu cách sửa</small></button><button class="dapp" id="aMart"><span class="dic cart-icon">🛒</span><b>Xưởng Nhỏ Mart</b><small>Đặt vật tư, giao tận tiệm</small></button><button class="dapp" id="aOnline"><span class="dic">📨</span><b>Đơn online</b><small>${G.dayState.online?.status === "offer" ? "1 yêu cầu mới" : "Xem đơn hôm nay"}</small></button></div>`, 'Màn hình chính');
    m.querySelector('#aOnline').onclick = G.openOnline;
    m.querySelector('#aSearch').onclick = () => G.search.open();
    m.querySelector('#aMart').onclick = () => SP.openMart();
  };
  let cart = {}, ship = 'std', tab = 0;
  const TABS = () => CATS.map(c => c.name).concat(['Thiết bị']);
  SP.openMart = (t = tab) => {
    if (ship === 'fast' && !fastAvailable()) ship = 'std';
    const previous = document.querySelector('#modal .mart');
    const sameTab = previous && t === tab;
    const at = q => (sameTab && previous.querySelector(q)?._pg?.at) || 0, page1 = at('.mlist'), page2 = at('.clines');
    const expanded = new Set([...previous?.querySelectorAll('details[open]') || []].map(d => d.dataset.info));
    const details = (id, title, body) => `<details data-info="${id}" ${expanded.has(id) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
    tab = t; const s = G.state;
    const qty = k => cart[k] || 0;
    const rows = tab < CATS.length
      ? CATS[tab].list.map(it => `<div class="mrow">${details(it.key, icon(it.look, 40, 48) + it.name, `<p>${it.desc}<br>1 ${unit(it)} mới = 100% · Kho: ${G.stockLabel(it.key)}</p>`)}<span class="mp">${G.money(it.price)}<small>/${unit(it)}</small></span><div class="step"><button data-dec="${it.key}">−</button><span>${qty(it.key)}</span><button data-inc="${it.key}">+</button></div></div>`).join('')
      : G.UPGRADES.map(u => { const k = 'upg:' + u.key, own = G.has(u.key), coming = (s.deliveries || []).some(d => d.items.some(([q]) => q === k)); return `<div class="mrow">${details(k, icon(["box", "#c99b66"], 40, 48) + u.name, `<p>${u.desc}</p>`)}<span class="mp">${own ? '' : G.money(u.price)}</span>${own ? '<span class="owned">✓ Đã lắp</span>' : coming ? '<span class="owned">Đang giao</span>' : `<div class="step"><button data-tog="${k}" class="${qty(k) ? 'on' : ''}">${qty(k) ? '✓ Trong giỏ' : 'Thêm'}</button></div>`}</div>`; }).join('') + `<p class="muted small">Tiền thuê mặt bằng & điện nước hôm nay: <b>${G.money(G.rent(s.day))}</b>, trừ khi đóng cửa.</p>`;
    const priceOf = k => k.startsWith('upg:') ? G.UPGRADES.find(u => u.key === k.slice(4)).price : byKey(k).price;
    const lines = Object.entries(cart).filter(([, n]) => n > 0), sub = lines.reduce((a, [k, n]) => a + priceOf(k) * n, 0);
    const shp = SHIP.find(x => x.id === ship), fee = lines.length ? shp.fee : 0, total = sub + fee;
    const cartHtml = lines.length ? lines.map(([k, n]) => `<div class="cl"><span>${nameOf(k)} ×${n}</span><b>${G.money(priceOf(k) * n)}</b></div>`).join('') : '<p class="muted small">Giỏ hàng trống. Bấm + để thêm.</p>';
    const shipHtml = SHIP.map(x => `<label class="ship ${ship === x.id ? 'on' : ''}"><input type="radio" name="ship" value="${x.id}" ${x.id === "fast" && !fastAvailable() ? "disabled" : ""} ${ship === x.id ? 'checked' : ''}><span><b>${x.name}</b> · ${x.fee ? G.money(x.fee) : 'miễn phí'}<small>${x.id === 'fast' && !fastAvailable() ? 'Đã hết giờ nhận đơn (17:50)' : etaText(eta(x.id))}</small></span></label>`).join('');
    const cartInfo = lines.length ? details('cart', 'Giỏ hàng · ' + lines.reduce((n, [, qty]) => n + qty, 0), '<div class="clines">' + cartHtml + '</div><div class="cl tot">Tạm tính <b>' + G.money(sub) + '</b></div>') : '<p class="muted small">Giỏ hàng trống</p>';
    const shipping = details('ship', shp.name + ' · ' + (fee ? G.money(fee) : 'Miễn phí'), shipHtml);
    const page = `<div class="mart"><div class="mhead"><b class="mlogo">Xưởng Nhỏ <i>Mart</i></b><span class="wallet">Ví: ${G.money(s.money)}</span></div>
      <div class="mbody"><div class="mleft"><div class="tabs">${TABS().map((n, i) => `<button class="tab ${i === tab ? 'active' : ''}" data-tab="${i}">${n}</button>`).join('')}</div><div class="mlist">${rows}</div></div>
      <div class="mcart">${cartInfo}${shipping}<small class="arrival">Giao ${etaText(eta(ship))}</small><div class="cl tot"><span>Tổng</span><b>${G.money(total)}</b></div>
      <button class="primary wide" id="mBuy" ${!lines.length || s.money < total ? 'disabled' : ''}>${lines.length && s.money < total ? 'Không đủ tiền' : 'Đặt hàng'}</button><button class="link" id="mBack">← Màn hình chính</button></div></div></div>`;
    const m = G.ui.laptop(page, 'xuongnhomart.vn' + (tab < CATS.length ? '/' + ['dung-dich', 'chi-may', 'nhua-in', 'danh-giay', 'mau-ve'][tab] : '/thiet-bi'));
    G.ui.paged(m.querySelector('.mlist'), undefined, page1);
    const lines2 = m.querySelector('.clines'), pg2 = lines2 && G.ui.paged(lines2, 176, page2);
    // one drawer open at a time, so the order column always fits
    const drawers = [...m.querySelectorAll('.mcart > details')];
    drawers.forEach(d => (d.ontoggle = () => { if (d.open) drawers.forEach(q => { if (q !== d) q.open = false; }); if (pg2) pg2.layout(); }));
    m.querySelector('#mBack').onclick = () => SP.openLaptop();
    m.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => SP.openMart(+b.dataset.tab)));
    m.querySelectorAll('[data-inc]').forEach(b => (b.onclick = () => { cart[b.dataset.inc] = Math.min(9, qty(b.dataset.inc) + 1); G.sfx.click(); SP.openMart(); }));
    m.querySelectorAll('[data-dec]').forEach(b => (b.onclick = () => { cart[b.dataset.dec] = Math.max(0, qty(b.dataset.dec) - 1); G.sfx.click(); SP.openMart(); }));
    m.querySelectorAll('[data-tog]').forEach(b => (b.onclick = () => { cart[b.dataset.tog] = qty(b.dataset.tog) ? 0 : 1; G.sfx.click(); SP.openMart(); }));
    m.querySelectorAll('input[name=ship]').forEach(r => (r.onchange = () => { ship = r.value; r.closest('details').open = false; SP.openMart(); }));
    m.querySelector('#mBuy').onclick = () => {
      if (!lines.length || s.money < total) return;
      if (ship === 'fast' && !fastAvailable()) { SP.openMart(); G.ui.toast('Đã quá 17:50. Kiểm tra lại phí giao trước khi đặt.', 'warn'); return; }
      const e = eta(ship);
      s.money -= total; if (G.dayState) G.dayState.spent = (G.dayState.spent || 0) + total;
      s.deliveries = s.deliveries || []; s.deliveries.push({ day: e.day, hour: e.hour, items: lines.map(([k, n]) => [k, n]), ship });
      G.log('order', { items: lines.map(([k, n]) => k + 'x' + n).join('|'), total, ship });
      cart = {}; G.sfx.cash(); G.save(); G.hud.render();
      G.ui.toast(`Đã đặt hàng <b>${G.money(total)}</b>. Hàng tới ${etaText(e)}.`, 'good');
      SP.openMart();
    };
  };
})();
