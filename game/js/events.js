/* Xưởng Nhỏ - special days (weather, seasons, a reporter), the morning news card, the flea market and the shop's own shelf */
(() => {
  'use strict';
  const A = G.art, E = (G.events = {}), TAU = Math.PI * 2;

  // ---------- special days ----------
  const EV = (E.EV = {
    rain: { name: 'Mưa rào cả ngày', text: 'Phố vắng hẳn, ai cũng lội bì bõm. Giày sẽ hư nhiều lắm đây.', gain: 'Sửa giày: tiền công +20%', pay: o => (['sneaker', 'oxford', 'derby', 'chelsea'].includes(o.type) ? 1.2 : 1), put: ['sneaker'] },
    flea: { name: 'Phiên chợ đồ cũ', text: 'Dãy bạt trải kín đầu phố, món nào cũng có thể là báu vật hoặc đồ bỏ đi.', gain: 'Chợ Đồ Cũ trên laptop: giảm nửa giá, có 5 món', put: [] },
    school: { name: 'Mùa tựu trường', text: 'Sân trường lại đông. Túi đi học và giày thể thao được lôi hết trong tủ ra.', gain: 'Túi và giày sneaker: tiền công +15%', pay: o => (['bag', 'sneaker'].includes(o.type) ? 1.15 : 1), put: ['bag', 'sneaker'] },
    reporter: { name: 'Phóng viên ghé phố', text: 'Báo Phường đang tìm một tiệm nhỏ để viết bài. Hôm nay có thể họ sẽ gõ cửa bạn.', gain: 'Làm cô phóng viên hài lòng: lên báo, uy tín tăng mạnh', put: [] },
    moon: { name: 'Đêm Trung thu', text: 'Đèn ông sao treo khắp phố. Người lớn cũng muốn sửa lại món đồ hồi bé.', gain: 'Gấu bông và hộp nhạc: tiền công +25%', pay: o => (['teddy', 'musicbox'].includes(o.type) ? 1.25 : 1), put: ['teddy', 'musicbox'] },
    wedding: { name: 'Ngày lành tháng tốt', text: 'Cả phố có ba đám cưới. Ai cũng muốn đồ của mình phải thật tươm tất.', gain: 'Khách vui: tiền boa gấp đôi', tip: 2, put: ['vase'] },
    tet: { name: 'Giáp Tết', text: 'Dọn nhà cuối năm, nhà nào cũng lôi ra được một món cần sửa.', gain: 'Thêm một khách, và ai hài lòng cũng lì xì 20.000đ', gift: 20000, put: ['radio'], more: 1 },
  });
  const SEQ = ['rain', null, 'flea', 'school', null, 'reporter', 'moon', null, 'wedding', 'flea', null, 'tet'];
  E.of = day => (day >= 2 ? SEQ[(day - 2) % SEQ.length] : null);
  const today = () => (G.state && !G.state.demo ? EV[E.of(G.state.day)] : null), id = () => (G.state && !G.state.demo ? E.of(G.state.day) : null);
  E.today = today; E.id = id;
  E.types = (s, types, r) => {
    if (s.demo) return; const ev = EV[E.of(s.day)]; if (!ev) return;
    ev.put.filter(t => G.pool(s.day).includes(t) && !types.includes(t)).forEach((t, i) => { const k = types.findIndex((q, n) => n > 0 && !G.ITEMS[q].dress && !ev.put.includes(q)); if (k > 0) types[k] = t; });
    if (ev.more) types.push(G.pick(G.pool(s.day), r));
  };
  // money at pickup: read by the shop
  E.pay = o => { const ev = today(); if (!ev || o.returnKind) return { mult: 1, tip: 1, gift: 0 }; const mult = ev.pay ? ev.pay(o) : 1; return { mult, tip: ev.tip || 1, gift: ev.gift || 0, note: mult > 1 ? `${ev.name}: +${Math.round((mult - 1) * 100)}%` : '' }; };

  const REPORTER = { name: 'Vy', role: 'Phóng viên Báo Phường', look: { skin: '#f3cfb0', hair: '#1d1512', hairStyle: 'bun', shirt: '#2f6f8a', pants: '#2b3040', shoes: '#e9e6df', glasses: true } };
  const SHELF_MAX = 4, OWNER = { name: 'Đồ của tiệm', role: 'Mua ở chợ đồ cũ', look: { skin: '#f0c8a6', hair: '#2a1d15', hairStyle: 'short', shirt: '#2f7d72', pants: '#3a3430', shoes: '#2b2b2b' } };

  // ---------- flea market: a photo, a hint, a price; what is wrong with it is seen on the bench ----------
  const TALK = {
    jacket: ['“Áo bụi lắm em ơi, rách tí thôi.”', '“Hàng xưa đó, giặt là mặc liền.”'], sneaker: ['“Giày này đi được cả đời, dán lại là xong.”', '“Đôi này hồi đó mắc lắm nha.”'],
    bag: ['“Da thật trăm phần trăm, tin anh.”', '“Lau sơ là bóng, khỏi lo.”'], teddy: ['“Con gấu này nhìn vậy chứ còn ôm tốt.”', '“Bé nhà anh lớn rồi, để lại rẻ.”'],
    radio: ['“Máy còn zin, chỉ là... không kêu.”', '“Bán xác đó, em tự chịu nha.”'], vase: ['“Đủ mảnh hết nha, anh đếm rồi.”', '“Đồ cổ hay không thì anh không dám nói.”'], musicbox: ['“Lắc lắc nghe có tiếng, chắc là còn nhạc.”', '“Của một bà cụ, bà nói bán cho ai biết thương nó.”'],
  };
  E.lots = () => {
    const s = G.state, r = G.rng(s.day * 6151 + 41), flea = id() === 'flea', pool = G.shuffle(G.pool(Math.max(4, s.day)), r).slice(0, flea ? 5 : 3);
    return pool.map((type, i) => { const base = 24000 + Math.floor(r() * 5) * 4000; return { i, type, seed: s.day * 100 + i, price: Math.round(base * (flea ? 0.5 : 1) / 1000) * 1000, talk: G.pick(TALK[type], r), worth: 1.05 + r() * 0.7 }; });
  };
  const bought = () => { const s = G.state; if (!s.lots || s.lots.day !== s.day) s.lots = { day: s.day, got: [] }; return s.lots.got; };
  const shots = {};
  const names = {}, nameOf = l => (names[l.type + l.seed] ||= mkItem(l).name);
  const shot = l => (shots[l.type + l.seed] ||= G.snapshot(mkItem(l)));
  const mkItem = l => { const it = G.makeItem(l.type, { rng: G.rng(l.seed * 31 + 7) }); if (l.type === 'musicbox') it.zones.find(z => z.type === 'wind').song = G.pick(['buom', 'sao', 'vui', 'elise', 'ru'].filter(k => !G.discover.has('nhac', k)).concat('ru'), G.rng(l.seed)); return it; };
  let kept = null; // the unfinished item itself, so a night does not undo the work
  function ownOrder(own) {
    if (!kept || kept.seed !== own.seed || kept.state !== G.state) kept = { seed: own.seed, state: G.state, inst: mkItem(own) };
    const o = { id: 9000 + own.seed % 900, key: 'own' + own.seed, type: own.type, inst: kept.inst, customer: OWNER, text: '', story: '', base: G.ITEMS[own.type].base, status: 'accepted', quality: 0, pay: 0, req: null, wishes: [], asked: true, deadline: 0, doneAt: 0, own: true, overnight: true, worth: own.worth };
    o.before = G.snapshot(mkItem(own));
    const r = G.rng(own.seed + 5), news = G.discover.KV.filter(k => k.on.includes(own.type) && !k.money && !G.discover.has('kv', k.id)); if (news.length && r() < 0.75) o.kv = G.pick(news, r).id;
    return o;
  }
  E.openMarket = () => {
    const s = G.state, got = bought(), flea = id() === 'flea', busy = !!s.own;
    const m = G.ui.laptop(`<section class="fleam"><button class="link" id="flBack">← Màn hình chính</button><h2>Chợ Đồ Cũ ${flea ? '<em>Phiên chợ hôm nay · nửa giá</em>' : ''}</h2>
      <p>${busy ? `Trên bàn còn <b>${nameOf(s.own).toLowerCase()}</b> của tiệm chưa sửa xong. Xong món đó rồi hãy mua tiếp.` : 'Mua đồ hư về tự sửa, rồi <b>bán lại</b> hoặc <b>trưng lên kệ</b>. Hư tới đâu thì đem về mới biết.'}</p>
      <div class="lots">${E.lots().map(l => `<article class="${got.includes(l.i) ? 'sold' : ''}"><img src="${shot(l)}" alt=""><b>${nameOf(l)}</b><small>${l.talk}</small><button class="primary sm" data-lot="${l.i}" ${got.includes(l.i) || busy || s.money < l.price || G.dayState.closed ? 'disabled' : ''}>${got.includes(l.i) ? 'Đã mua' : 'Mua · ' + G.money(l.price)}</button></article>`).join('')}</div></section>`, 'chodocu.vn/gan-ban');
    m.querySelector('#flBack').onclick = () => G.supply.openLaptop();
    m.querySelectorAll('[data-lot]').forEach(b => (b.onclick = () => {
      const l = E.lots()[+b.dataset.lot]; if (s.own || s.money < l.price) return;
      s.money -= l.price; G.dayState.spent += l.price; got.push(l.i); s.own = { type: l.type, seed: l.seed, worth: l.worth, price: l.price };
      G.dayState.orders.unshift(ownOrder(s.own)); G.dayState.next++; G.sfx.cash(); G.log('flea', { item: l.type, price: l.price }); G.save(); G.hud.render(); G.ui.closeModal(); G.Shop.panel();
      G.ui.toast(`Đã mua <b>${nameOf(l).toLowerCase()}</b>. Món đồ nằm sẵn trên bàn làm việc.`);
    }));
  };
  const lap = G.supply.openLaptop;
  G.supply.openLaptop = () => { lap(); const d = document.querySelector('#modal .desk'); if (!d || G.state.demo) return; const e = G.ui.el(`<button class="dapp" id="aFlea"><span class="dic">🪑</span><b>Chợ Đồ Cũ</b><small>${id() === 'flea' ? 'Phiên chợ: nửa giá!' : 'Mua về sửa rồi bán'}</small></button>`); e.onclick = E.openMarket; d.append(e); d.classList.add('four'); };

  // ---------- finished: sell it or keep it on the shelf ----------
  const value = o => Math.round(o.base * (0.35 + 0.65 * o.quality / 100) * o.worth / 1000) * 1000;
  function thumb(it) { const c = A.makeCanvas(228, 156), x = c.getContext('2d'); x.scale(0.3, 0.3); G.ITEMS[it.type].draw(x, it); G.drawZones(x, it); return c.toDataURL('image/png'); }
  const done0 = G.Bench.complete;
  G.Bench.complete = function () {
    done0.call(this); const o = this.order; if (!o.own) return;
    const s = G.state, v = value(o), full = (s.shelf || []).length >= SHELF_MAX;
    const m = G.ui.modal(`<h2>${o.inst.name} của tiệm đã xong</h2><div class="ba"><figure><img src="${o.before}"><figcaption>Lúc mua về</figcaption></figure><figure><img src="${o.after}"><figcaption>Bây giờ</figcaption></figure></div><div class="qbig ${o.quality >= 80 ? 'good' : o.quality >= 55 ? 'mid' : 'bad'}">${G.grade(o.quality)}</div><p class="muted">Mua vào ${G.money(s.own ? s.own.price : 0)}. Trưng trên kệ thì khách tin tay nghề hơn: mỗi món +3% tiền công.${full ? ' Kệ đang đầy.' : ''}</p><div class="row"><button id="ownShow" ${full ? 'disabled' : ''}>Trưng lên kệ</button><button class="primary" id="ownSell">Bán · ${G.money(v)}</button></div>`);
    const end = () => { o.status = 'done'; s.own = null; kept = null; G.save(); G.hud.render(); G.ui.closeModal(); G.transition(() => G.setScene(G.Shop)); };
    m.querySelector('#ownSell').onclick = () => { s.money += v; s.stats.earned += v; G.dayState.earned += v; G.sfx.cash(); G.log('ownSell', { item: o.type, pay: v }); end(); };
    m.querySelector('#ownShow').onclick = () => { (s.shelf = s.shelf || []).push({ type: o.type, name: o.inst.name, q: o.quality, worth: v, png: thumb(o.inst), day: s.day }); G.sfx.success(); G.log('ownShow', { item: o.type }); end(); };
  };
  E.openShelf = () => {
    const s = G.state, L = s.shelf || [];
    const m = G.ui.modal(`<h2>Kệ đồ của tiệm</h2>${L.length ? `<p class="muted">Khách ngắm kệ là tin tay nghề ngay: tiền công +${3 * L.length}%.</p><div class="lots mine">${L.map((q, i) => `<article><img src="${q.png}" alt=""><b>${q.name || G.ITEMS[q.type].name}</b><small>Trưng từ ngày ${q.day}</small><button class="sm" data-sell="${i}">Bán · ${G.money(q.worth)}</button></article>`).join('')}</div>` : '<p class="muted">Kệ còn trống. Mua đồ hư ở <b>Chợ Đồ Cũ</b> trên laptop, sửa xong rồi trưng lên đây.</p>'}<div class="row"><button class="primary" id="shClose">Đóng</button></div>`, 'wide');
    m.querySelector('#shClose').onclick = () => G.ui.closeModal();
    m.querySelectorAll('[data-sell]').forEach(b => (b.onclick = () => { const q = L.splice(+b.dataset.sell, 1)[0]; if (!q) return; s.money += q.worth; if (G.dayState) G.dayState.earned += q.worth; G.sfx.cash(); G.save(); G.hud.render(); E.openShelf(); }));
  };
  const mult = G.career.payMult; G.career.payMult = o => mult(o) * (1 + 0.03 * (G.state.shelf || []).length);
  const imgs = new Map();
  const img = src => { let i = imgs.get(src); if (!i) { i = new Image(); i.src = src; imgs.set(src, i); } return i; };

  // ---------- decorations ----------
  // a five-pointed Mid-Autumn lantern
  function star(c, x, y, r, hue, sway) {
    c.save(); c.translate(x, 18); c.rotate(sway); c.strokeStyle = 'rgba(80,45,20,.7)'; c.lineWidth = 1.5; A.line(c, 0, 0, 0, y - 18 - r); c.translate(0, y - 18);
    const g = c.createRadialGradient(0, 0, 2, 0, 0, r * 2.1); g.addColorStop(0, G.rgba('#ffd98a', 0.55)); g.addColorStop(1, G.rgba('#ffd98a', 0)); c.fillStyle = g; A.circle(c, 0, 0, r * 2.1); c.fill();
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = hue; c.fill(); c.strokeStyle = '#ffe9a8'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,240,180,.75)'; A.circle(c, 0, 0, r * 0.3); c.fill(); c.strokeStyle = '#ffe9a8'; c.lineWidth = 1.6; A.circle(c, 0, 0, r); c.stroke(); c.strokeStyle = hue; c.lineWidth = 2; for (const s of [-1, 0, 1]) A.line(c, s * 3, r, s * 5, r + 16); c.restore();
  }
  const flower = (c, x, y, r, hue) => { c.fillStyle = hue; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + x; A.circle(c, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.62); c.fill(); } c.fillStyle = '#ffe59a'; A.circle(c, x, y, r * 0.36); c.fill(); };
  E.outside = (c, x, y, w, h) => { // called while the view is clipped to the glass
    const k = id();
    if (k === 'rain') { c.fillStyle = 'rgba(88,104,122,.55)'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(70,80,96,.5)'; for (const [a, b, q] of [[20, 24, 46], [90, 34, 60], [170, 22, 50]]) { c.beginPath(); c.ellipse(x + a, y + b, q, 18, 0, 0, 7); c.fill(); } }
    if (k === 'moon') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(22,30,74,.9)'); g.addColorStop(1, 'rgba(92,62,110,.82)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,240,190,.22)'; A.circle(c, x + w * 0.7, y + 54, 44); c.fill(); c.fillStyle = '#fff3c4'; A.circle(c, x + w * 0.7, y + 54, 28); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 12; i++) { A.circle(c, x + (i * 53) % w, y + (i * 37) % (h * 0.6), 1.1); c.fill(); } c.fillStyle = '#ffcf7a'; for (let i = 0; i < 6; i++) c.fillRect(x + 16 + i * 33, y + h - 30 - (i % 3) * 12, 7, 9); }
    if (k === 'tet') { c.strokeStyle = '#6a4630'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w, y + h * 0.75); c.quadraticCurveTo(x + w * 0.6, y + h * 0.6, x + w * 0.5, y + h * 0.3); c.stroke(); c.lineWidth = 3; A.line(c, x + w * 0.66, y + h * 0.58, x + w * 0.34, y + h * 0.5); for (let i = 0; i < 12; i++) flower(c, x + w * (0.36 + (i * 0.17) % 0.56), y + h * (0.3 + (i * 0.11) % 0.42), 9, '#f4a8bc'); }
    if (k === 'flea') { for (let i = 0; i < 4; i++) { const px = x + i * w / 3.4 - 10; c.fillStyle = ['#c9573f', '#e8b93c', '#3f8a7a', '#5a7ab8'][i]; c.beginPath(); c.moveTo(px, y + h - 58); c.lineTo(px + 58, y + h - 58); c.lineTo(px + 66, y + h - 40); c.lineTo(px - 8, y + h - 40); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(px + 10, y + h - 58, 10, 18); c.fillRect(px + 34, y + h - 58, 10, 18); c.fillStyle = '#7a5434'; c.fillRect(px, y + h - 18, 58, 18); } }
  };
  E.drawRoom = c => {
    const k = id(), s = G.state; if (!s) return;
    // the shop's own shelf above the peg board
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(848, 118, 290, 5); c.fillStyle = '#7a4f30'; A.rr(c, 844, 110, 296, 9, 3); c.fill(); c.fillStyle = '#9c6d45'; c.fillRect(846, 110, 292, 3);
    (s.shelf || []).forEach((q, i) => { const m = img(q.png); if (m.complete && m.naturalWidth) c.drawImage(m, 842 + i * 73, 53, 88, 60); });
    if (!(s.shelf || []).length) { c.fillStyle = '#fffaf0'; A.rr(c, 938, 92, 108, 18, 4); c.fill(); c.fillStyle = '#7a5a3a'; c.font = `700 10px ${G.FONT}`; c.textAlign = 'center'; c.fillText('ĐỒ CỦA TIỆM', 992, 105); }
    // newspaper cutting
    if (s.press) { c.save(); c.translate(860, 302); c.rotate(-0.05); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-28, -22, 58, 48); c.fillStyle = '#f3efe2'; c.fillRect(-30, -24, 58, 48); c.fillStyle = '#2b2420'; c.font = `800 9px ${G.FONT}`; c.textAlign = 'center'; c.fillText('BÁO PHƯỜNG', -1, -14); c.fillRect(-26, -10, 24, 18); c.fillStyle = 'rgba(40,35,30,.45)'; for (let i = 0; i < 4; i++) c.fillRect(2, -9 + i * 5, 22, 2); for (let i = 0; i < 3; i++) c.fillRect(-26, 12 + i * 4, 50, 2); c.fillStyle = '#c9473a'; A.circle(c, -1, -23, 3); c.fill(); c.restore(); }
    if (k === 'tet') { for (const x of [488, 794]) { c.fillStyle = 'rgba(40,10,5,.3)'; c.fillRect(x + 2, 59, 38, 106); c.fillStyle = '#c0302a'; c.fillRect(x, 56, 38, 106); c.fillStyle = '#e8b93c'; c.fillRect(x, 56, 38, 5); c.fillRect(x, 157, 38, 5); c.fillStyle = '#ffd86a'; c.font = `800 13px ${G.FONT}`; c.textAlign = 'center'; (x < 600 ? ['PHÚC', 'ĐẦY', 'NHÀ'] : ['LỘC', 'ĐẦY', 'CỬA']).forEach((t, i) => c.fillText(t, x + 19, 84 + i * 30, 34)); } }
    if (k === 'wedding') { c.strokeStyle = '#d9566a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(480 + i * 60, 24); c.quadraticCurveTo(510 + i * 60, 62, 540 + i * 60, 24); } c.stroke(); for (let i = 0; i <= 6; i++) flower(c, 480 + i * 60, 28, 9, i % 2 ? '#fff' : '#f4a8bc'); }
    if (k === 'school') { c.fillStyle = '#2f5a48'; A.rr(c, 40, 88, 138, 56, 5); c.fill(); c.strokeStyle = '#a9744a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#f4f7f0'; c.font = `700 17px 'Patrick Hand', ${G.FONT}`; c.textAlign = 'center'; c.fillText('Chào năm học mới!', 109, 121, 126); }
    if (k === 'flea') { ['#c9573f', '#e8b93c', '#3f8a7a', '#5a7ab8'].forEach((h, i, a) => { for (let j = 0; j < 7; j++) { const n = i + j * 4, x = 470 + n * 13; if (x > 830) return; c.fillStyle = a[n % 4]; c.beginPath(); c.moveTo(x, 22 + Math.sin(n / 27 * Math.PI) * 22); c.lineTo(x + 13, 22 + Math.sin((n + 1) / 27 * Math.PI) * 22); c.lineTo(x + 6, 42 + Math.sin(n / 27 * Math.PI) * 22); c.fill(); } }); }
  };
  E.drawFx = c => { // redrawn every frame, behind the customers
    const k = id();
    if (k === 'rain') { c.save(); c.beginPath(); c.rect(226, 96, 96, 106); c.rect(329, 96, 96, 106); c.rect(226, 209, 96, 108); c.rect(329, 209, 96, 108); c.clip(); c.strokeStyle = 'rgba(225,238,250,.6)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 64; i++) { const x = 226 + (i * 47) % 214, y = 80 + ((i * 61 + G.time * (420 + (i % 5) * 60)) % 250); c.moveTo(x, y); c.lineTo(x - 5, y + 18); } c.stroke(); c.restore(); }
    if (k === 'moon') [[496, 214, 20, '#d9433a'], [842, 176, 22, '#e8963a'], [1150, 72, 18, '#c23a6a'], [18, 122, 17, '#d9433a']].forEach(([x, y, r, h], i) => star(c, x, y, r, h, Math.sin(G.time * 1.1 + i) * 0.05));
    if (k === 'tet') for (let i = 0; i < 14; i++) { const p = (G.time * 0.05 + i * 0.071) % 1, x = 220 + (i * 83) % 640 + Math.sin(G.time + i) * 18; c.save(); c.globalAlpha = Math.sin(p * Math.PI) * 0.9; c.translate(x, 60 + p * 470); c.rotate(G.time + i); c.fillStyle = '#f4a8bc'; c.beginPath(); c.ellipse(0, 0, 5, 3, 0, 0, 7); c.fill(); c.restore(); }
  };
  const fx = G.career.drawFx; G.career.drawFx = c => { E.drawFx(c); fx(c); };

  // ---------- morning card ----------
  const s_day = () => G.state.day * 7 + 1;
  function picture(ev, key, debut) {
    const c = A.makeCanvas(880, 300), x = c.getContext('2d'); x.scale(2, 2); x.save(); A.rr(x, 0, 0, 440, 150, 12); x.clip();
    const g = x.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#9fd0ea'); g.addColorStop(1, '#f6ecd2'); x.fillStyle = g; x.fillRect(0, 0, 440, 150);
    x.fillStyle = 'rgba(120,140,150,.4)'; [[10, 60], [70, 86], [150, 52], [300, 70], [370, 92]].forEach(([a, h]) => x.fillRect(a, 150 - h, 56, h)); if (ev) E.outside(x, 0, 0, 440, 150);
    if (key === 'rain') { x.strokeStyle = 'rgba(230,240,250,.7)'; x.lineWidth = 1.6; for (let i = 0; i < 80; i++) A.line(x, (i * 71) % 440, (i * 37) % 150, (i * 71) % 440 - 5, (i * 37) % 150 + 16); }
    if (key === 'moon') [[70, 70, 24, '#d9433a'], [150, 54, 18, '#e8963a'], [378, 100, 20, '#c23a6a']].forEach(q => star(x, ...q, 0));
    if (key === 'wedding') for (let i = 0; i < 14; i++) flower(x, 16 + i * 32, 16 + (i % 2) * 12, 11, i % 2 ? '#fff' : '#f4a8bc');
    if (key === 'reporter') { x.save(); x.translate(110, 78); x.rotate(-0.08); x.fillStyle = '#fbf8ee'; x.fillRect(-64, -52, 128, 112); x.fillStyle = '#2b2420'; x.font = `800 17px ${G.FONT}`; x.textAlign = 'center'; x.fillText('BÁO PHƯỜNG', 0, -32); x.fillRect(-54, -22, 52, 40); x.fillStyle = 'rgba(40,35,30,.4)'; for (let i = 0; i < 7; i++) x.fillRect(6, -21 + i * 6, 48, 3); for (let i = 0; i < 5; i++) x.fillRect(-54, 25 + i * 6, 108, 3); x.restore(); }
    if (key === 'school') { x.fillStyle = '#2f5a48'; A.rr(x, 24, 24, 170, 78, 6); x.fill(); x.strokeStyle = '#a9744a'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#fff'; x.font = `700 24px 'Patrick Hand', ${G.FONT}`; x.textAlign = 'center'; x.fillText('Chào năm học mới', 109, 70, 150); }
    const show = debut || (ev && ev.put[0]); if (show) { x.save(); x.translate(250, 14); x.scale(0.25, 0.25); const it = G.makeItem(show, { rng: G.rng(ev ? s_day() : 3), plain: true }); G.ITEMS[show].draw(x, it); G.drawZones(x, it); x.restore(); }
    x.restore(); return c;
  }
  E.morning = () => {
    const s = G.state, key = id(), ev = EV[key], debut = Object.keys(G.NEW_ITEMS).find(t => G.NEW_ITEMS[t] === s.day); if (s.demo || s.newsDay === s.day || (!ev && !debut)) return;
    s.newsDay = s.day; const yest = s.press && s.press.day === s.day - 1 ? `<p class="reqnote">Báo Phường hôm nay đăng bài về <b>${s.press.item.toLowerCase()}</b> bạn sửa. Tấm báo đã được ghim lên tường.</p>` : '';
    const m = G.ui.modal(`<div class="news"><div class="nhead"><b>BẢN TIN SÁNG</b><span>Ngày ${s.day}</span></div><div class="npic"></div><h2>${ev ? ev.name : 'Có món mới trong phố'}</h2><p>${ev ? ev.text : 'Mấy hôm nay bà con hay hỏi nhau chỗ sửa một món lạ tay.'}</p>${ev ? `<p class="reqnote">${ev.gain}</p>` : ''}${debut ? `<p class="reqnote">Lần đầu nhận: ${G.ITEMS[debut].name.toLowerCase()}</p>` : ''}${yest}</div><div class="row"><button class="primary" id="evOk">Mở cửa tiệm</button></div>`, 'find');
    m.querySelector('.npic').append(picture(ev, key, debut)); m.querySelector('#evOk').onclick = () => { G.ui.closeModal(); G.save(); };
  };
  const enter = G.Shop.enter;
  G.Shop.enter = function () { enter.call(this); E.morning(); };

  // ---------- the days ----------
  const start = G.startDay;
  G.startDay = () => {
    start(); const s = G.state, ds = G.dayState; if (s.demo) return; ds.event = id();
    if (ds.event === 'reporter' && !(s.press && s.press.tried === s.day)) { const o = ds.orders.find(q => !q.returnKind && !q.overnight && !q.sau && q.status === 'new' && !G.ITEMS[q.type].dress); if (o) Object.assign(o, { customer: REPORTER, reporter: true, req: null, text: 'Mình là Vy bên Báo Phường, đang viết về những người còn giữ nghề sửa đồ. ' + o.text, story: 'Mình có tựa bài rồi: “Người giữ đồ cũ cho cả phố”.' }); }
    if (s.own) { ds.orders.unshift(ownOrder(s.own)); ds.next++; }
  };
  const pick = G.career.onPickup;
  G.career.onPickup = (o, q, f) => {
    pick(o, q, f); const s = G.state; if (!o.reporter) return;
    if (q >= 80 && !f) { s.press = { day: s.day, tried: s.day, item: o.inst.name }; s.rep = Math.min(5, s.rep + 0.3); G.ui.toast('<b>Lên báo rồi!</b> Bài viết sẽ ra vào sáng mai. Uy tín tăng.', 'good'); G.hud.render(); } else if (!s.press) s.press = null;
  };
  // at closing time the shop's own item simply waits on the bench; with nobody left the day may be ended early
  const upd = G.Shop.update;
  G.Shop.update = dt => {
    upd(dt); const ds = G.dayState; if (!ds) return; const own = ds.orders.find(o => o.own && o.status === 'accepted');
    if (own && ds.closed) own.status = 'carried';
  };
  const panel = G.Shop.panel;
  G.Shop.panel = function () {
    panel.call(this); const ds = G.dayState, el = document.querySelector('.today'); if (!el || !ds || ds.closed || ds.ended) return;
    const own = ds.orders.find(o => o.own && o.status === 'accepted'); if (!own || ds.next < ds.orders.length || ds.sprites.length || (ds.online && ds.online.status === 'inbound')) return;
    const b = G.ui.el('<button id="closeEarly">Đóng cửa, mai sửa tiếp</button>'); b.onclick = () => { ds.clock = 18; }; el.append(b);
  };
})();
