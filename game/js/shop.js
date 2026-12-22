/* Xưởng Nhỏ - shop hub: customers, counter, supplies, days */
(() => {
  'use strict';
  const A = G.art;
  const DOOR_X = 115, FOOT = 560, SEATS = [240, 340, 440];
  // where customers stand: the doorway (back wall), the front counter (close to the player), the waiting bench
  const POS = { door: { x: DOOR_X, foot: 548, sc: 0.9 }, counter: { x: 660, foot: 800, sc: 1.3 } };
  const seatPos = i => ({ x: SEATS[i], foot: FOOT, sc: 0.8 });
  // no walking: a customer pops out and pops in at the new spot ('leave' = say goodbye, then vanish as the door opens)
  // they fade in while rising up, then bob down and settle (and fade out the same way)
  const FADE = 3.2; // per second: about 0.3 s
  function go(sp, to, state) {
    sp.state = state;
    if (state === 'leave') { sp.lt = 0; return; }
    sp.to = to; sp.moving = true;
  }

  const CUSTOMERS = [
    // self = how they call themself, call = how the player calls them (customers always call the player "tiệm")
    { name: 'Nam', self: 'mình', call: 'bạn', role: 'Sinh viên năm hai', look: { skin: '#f1c7a1', hair: '#2a1d15', hairStyle: 'short', shirt: '#e07a3c', pants: '#3b4a6b', shoes: '#2b2b2b' } },
    { name: 'Chị Mai', self: 'chị', call: 'chị', role: 'Nhân viên văn phòng', look: { skin: '#f3cfb0', hair: '#3a2418', hairStyle: 'long', shirt: '#6fa38f', pants: '#2f3440', shoes: '#6b3a2a' } },
    { name: 'Anh Hùng', self: 'anh', call: 'anh', role: 'Dân chạy bộ cuối tuần', look: { skin: '#d9a27a', hair: '#1d1612', hairStyle: 'cap', cap: '#2f62b8', shirt: '#e9e4d8', pants: '#2d2d33', shoes: '#c8382e' } },
    { name: 'Bà Tư', self: 'bà', call: 'bà', role: 'Bán hàng ở chợ', look: { skin: '#e8bb98', hair: '#b9b4ac', hairStyle: 'elder', shirt: '#9b5a8a', pants: '#4a3a32', shoes: '#3a2a22', glasses: true } },
    { name: 'Linh', self: 'mình', call: 'em', role: 'Học sinh lớp 11', look: { skin: '#f6d3b6', hair: '#4a2a1a', hairStyle: 'bun', shirt: '#f0c94a', pants: '#5a6fa8', shoes: '#f2f0ea' } },
    { name: 'Chú Bảy', self: 'chú', call: 'chú', role: 'Tài xế công nghệ', look: { skin: '#c98d66', hair: '#5a5550', hairStyle: 'short', shirt: '#4f7a9a', pants: '#4a4038', shoes: '#2b2b2b', glasses: true } },
    { name: 'Minh', self: 'mình', call: 'bạn', role: 'Lập trình viên', look: { skin: '#f0c8a6', hair: '#151515', hairStyle: 'short', shirt: '#3c3f58', pants: '#26262e', shoes: '#e9e6df', glasses: true } },
    { name: 'Cô Hạnh', self: 'cô', call: 'cô', role: 'Giáo viên', look: { skin: '#f0c4a2', hair: '#2b1a12', hairStyle: 'bun', shirt: '#b8475a', pants: '#3a3340', shoes: '#4a2a22' } },
  ];
  G.CUSTOMERS = CUSTOMERS;
  const REQ = {
    jacket: ['Áo khoác này theo mình mấy năm rồi, giờ rách tay, rơi mất một cái nút, còn dính mực nữa. Cứu nó giúp mình nhé!', 'Cái áo denim yêu thích bị móc rách, mất nút, lại còn bị bẩn. Tiệm sửa được không?', 'Mình mới lục tủ ra cái áo này. Vẫn vừa, chỉ là nó te tua quá.', 'Đi xe máy bị móc vô cổng rào. Áo rách mà mình thì tiếc đứt ruột.', 'Áo này của ba mình hồi trẻ. Mình muốn mặc nó đi chụp ảnh cả nhà.', 'Bạn mình bảo bỏ đi, mình bảo để hỏi tiệm đã. Sao, cứu được không?'],
    sneaker: ['Đôi giày chạy của tôi bị bung đế, bẩn, mũi giày còn trầy phai màu. Tiệm sửa được không?', 'Giày bị há mõm rồi, bẩn nữa, mũi còn trầy. Làm lại giúp mình cho đẹp nhé.', 'Đôi này theo mình lên ba ngọn núi rồi. Cho nó đi thêm ngọn nữa nha.', 'Mình đá banh hăng quá, giày há miệng cười luôn.', 'Đi mưa về là nó ra nông nỗi này. Nhờ tiệm nhé.', 'Tháng lương đầu tiên mình mua đôi này đó. Chưa nỡ thay.'],
    bag: ['Túi da này là quà kỷ niệm, giờ bung chỉ, trầy góc, lại dính vết bẩn. Nhờ tiệm làm khéo giúp.', 'Cái túi bị bung đường may bên hông, góc thì trầy, còn có vết bẩn. Tiệm sửa giúp nhé.', 'Cái túi này đi làm với mình sáu năm, chưa nghỉ ngày nào.', 'Con mình lấy túi làm ghế ngồi. Tiệm nhìn là hiểu rồi ha.', 'Mẹ cho mình cái túi này, dặn giữ kỹ. Mình lại lỡ tay...', 'Cuối tuần mình có hẹn quan trọng. Làm cho nó tươm tất giúp mình nhé.'],
    teddy: ['Con gấu của em gái mình bị rách bụng, rớt mất một mắt, lại còn bẩn. Bé khóc suốt, tiệm cứu giúp với!', 'Gấu bông này theo mình từ nhỏ, giờ bị rách, mất mắt. Sửa lại giúp mình nhé.', 'Bạn gấu này trực đêm mấy năm liền, giờ cần đi khám.', 'Con chó nhà mình tưởng gấu là đồ gặm. Cứu ca này giúp mình!', 'Cháu mình đặt tên nó là Bông. Bông đau, nó cũng đau theo.', 'Mình lớn rồi, mà vẫn không ngủ được nếu thiếu nó. Đừng cười nha.'],
  };
  const REQS = {
    rush: { name: 'Lấy gấp', desc: 'Giao trong 4 phút chơi thì được +20%, trễ bị -25%.' },
    contrast: { name: 'Chỉ tương phản', desc: 'Khách muốn đường khâu nổi bật: chỉ càng khác màu vải càng tốt.' },
    picky: { name: 'Khách khó tính', desc: 'Chất lượng từ 90% được +25%, dưới 75% bị -30%.' },
    vip: { name: 'Khách VIP', desc: 'Chất lượng từ 85% được trả gấp rưỡi.' },
  };
  const UPGRADES = [
    { key: 'needle', name: 'Kim chỉ cao cấp', desc: 'Chỉ bền hơn, khó đứt khi đi kim nhanh', price: 180000 },
    { key: 'brush', name: 'Bàn chải điện', desc: 'Chà sạch vết bẩn nhanh gấp rưỡi', price: 200000 },
    { key: 'clamp', name: 'Kẹp ép có đồng hồ', desc: 'Vùng lực ép chuẩn rộng hơn', price: 220000 },
    { key: 'printer', name: 'Máy in 3D tốc độ cao', desc: 'In nhanh gấp đôi', price: 250000 },
    { key: 'sign', name: 'Biển hiệu đèn neon', desc: 'Tiệm nổi bật hơn: thêm 1 khách mỗi ngày', price: 400000 },
    { key: 'brush2', name: 'Bàn chải lông ngựa Đức', desc: 'Đầu chải to hơn, chải bụi giày nhanh hơn 30%', price: 160000 },
    { key: 'cloth2', name: 'Khăn flannel đánh giày', desc: 'Xoa kem dưỡng, xi kem, xi sáp ăn nhanh hơn 40%', price: 150000 },
    { key: 'coffee', name: 'Máy pha cà phê mời khách', desc: 'Khách ngồi chờ vui hơn: tiền boa gấp đôi', price: 550000 },
    { key: 'cat', name: 'Nhận nuôi mèo tiệm', desc: 'Bé mèo ngủ trên quầy, uy tín tăng nhanh hơn một nửa', price: 900000 },
    { key: 'deed', name: 'Mua đứt mặt bằng', desc: 'Mục tiêu lớn nhất: xưởng là của bạn, từ nay chỉ còn trả tiền điện nước', price: 25000000 },
  ];
  G.UPGRADES = UPGRADES;
  G.rent = day => (G.has('deed') ? 40000 : 80000 + 18000 * Math.min(day - 1, 16));
  const GOAL = 25000000;
  const STORY = {
    jacket: ['Trong túi áo có tờ giấy nhỏ: “Chúc con học tốt - mẹ.”', 'Mặt trong cổ áo có thêu tên viết tắt, đã sờn chỉ.', 'Trong túi ngực còn một tấm vé xem phim từ năm ngoái.', 'Mình soi gương thấy giống ba mình y đúc.', 'Cái áo này từng che mưa cho hai người. Giờ hai người đó cưới nhau rồi.', 'Hồi mua thì rộng thùng thình, giờ mặc vừa khít.', 'Mỗi vết vá là một chuyến đi, mình nhớ hết.'],
    sneaker: ['Dưới lót giày có dòng chữ: “Về đích lần đầu - 2019.”', 'Dây giày được buộc kiểu nút đôi rất chặt, như thói quen nhiều năm.', 'Đế giày còn dính chút cát biển từ chuyến đi nào đó.', 'Hôm nào thắng trận mình cũng mang đôi này.', 'Mình chạy vòng đầu tiên quanh hồ bằng đôi này, mất đúng một tiếng.', 'Đứa bạn thân cũng có một đôi y chang, tụi mình mua chung.', 'Giày cũ mà êm, giày mới đi đau chân lắm.'],
    bag: ['Trong ngăn túi có tấm ảnh cưới cũ đã ngả màu.', 'Mặt trong nắp túi có khắc ngày: 14.02.2010.', 'Trong túi có chiếc khăn tay thêu hoa rất cũ.', 'Trong ngăn nhỏ còn cái kẹo gừng, chắc của bà bỏ vô.', 'Cái túi này từng để quên trên taxi, vậy mà người ta đem trả tận nhà.', 'Mình ký hợp đồng đầu tiên xong là mua nó.', 'Quai túi mòn đúng chỗ tay mẹ mình hay cầm.'],
    teddy: ['Dưới chân gấu có tên viết bằng bút bi: “Bông”.', 'Trong lớp bông có một mẩu giấy: “Tặng con, sinh nhật 5 tuổi”.', 'Một tai gấu sờn hẳn đi, chắc là chỗ bé hay nắm khi ngủ.', 'Nó từng đi lạc ở sân bay, cả nhà quay lại tìm hai tiếng.', 'Gấu này nghe mình kể chuyện nhiều hơn bất cứ ai.', 'Hồi nhỏ mình băng bó cho nó bằng cả cuộn khăn giấy.', 'Tối nay chắc cả nhà ngủ ngon.'],
  };
  const STORE = [
    { cat: 'Dung dịch tẩy', list: [
      { key: 'soap', name: 'Xà phòng giặt', desc: 'Tẩy cà phê, vết bẩn thông thường', price: 15000, qty: 3 },
      { key: 'degreaser', name: 'Dung dịch tẩy dầu', desc: 'Chuyên trị dầu mỡ', price: 30000, qty: 2 },
      { key: 'alcohol', name: 'Cồn 90 độ', desc: 'Hòa tan vết mực', price: 25000, qty: 2 },
    ] },
    { cat: 'Keo dán', list: [
      { key: 'glue_shoe', name: 'Keo dán giày', desc: 'Đàn hồi, bám chắc đế cao su', price: 45000, qty: 2 },
      { key: 'glue_502', name: 'Keo 502', desc: 'Khô nhanh nhưng giòn', price: 15000, qty: 2 },
    ] },
  ];

  G.carry = G.carry || [];
  // ---------- day setup ----------
  let orderSeq = 100;
  // things customers bring in: the first four from the start, the others one after another so there is something new to meet
  G.NEW_ITEMS = { radio: 2, vase: 3, musicbox: 4 };
  G.pool = day => ['jacket', 'sneaker', 'bag', 'teddy'].concat(Object.keys(G.NEW_ITEMS).filter(t => day >= G.NEW_ITEMS[t]));
  // walk through the lines in turn, so the same words do not come back until all of them were used
  const inTurn = (list, day, i, salt) => list[(day * 2 + i + salt) % list.length];
  G.startDay = () => {
    for (const record of G.state.redos || []) orderSeq = Math.max(orderSeq, record.id);
    const s = G.state, r = G.rng(s.day * 7919 + 13), easy = s.day === 1;
    const ALL = G.pool(s.day), debut = Object.keys(G.NEW_ITEMS).find(t => G.NEW_ITEMS[t] === s.day);
    // clothes, shoes, bags and toys come in many kinds, so they come more often
    const OFTEN = ALL.concat('jacket', 'jacket', 'sneaker', 'bag', 'teddy');
    let types;
    if (easy) types = ['jacket', 'sneaker', 'bag'];
    else {
      types = [...new Set(G.shuffle(OFTEN, r))].slice(0, 3);
      if (s.day >= 3) types.push(G.pick(OFTEN, r));
      if (s.day >= 4 && s.rep >= 4.3) types.push(G.pick(OFTEN, r)); // a good name brings one more customer
      if (G.has('sign')) types.push(G.pick(OFTEN, r));
    }
    if (debut) types = [debut].concat(types.filter(t => t !== debut)).slice(0, types.length);
    if (G.dress) G.dress.addToDay(s, types, r);
    if (G.events) G.events.types(s, types, r);
    const mem = (s.mem = s.mem || {});
    const seen = c => mem[c.name] && mem[c.name].visits;
    let people = easy ? [CUSTOMERS[0], CUSTOMERS[2], CUSTOMERS[3]]
      : G.shuffle(CUSTOMERS.filter(seen), r).slice(0, 2).concat(G.shuffle(CUSTOMERS.filter(c => !seen(c)), r), G.shuffle(CUSTOMERS, r));
    const returning = (G.carry || []).map(c => c.o.customer);
    people = [...new Set(people)].filter(c => !returning.includes(c));
    const reqKeys = ['rush', 'picky'];
    if (s.receiptDay !== s.day) { s.receiptDay = s.day; s.receipts = []; }
    const memory = G.deco.memory(s), turn = {};
    G.dayState = {
      day: s.day, receipts: s.receipts,
      orders: types.map((type, i) => {
        const key = 'w' + i, nth = (turn[type] = (turn[type] ?? -1) + 1);
        const inst = memory.keep(G.makeItem(type, { rng: r, easy, kind: easy ? undefined : G.variants.next(type, s.day, nth), avoid: memory.avoid }));
        const req = !easy && r() < 0.3 ? G.pick(reqKeys, r) : null;
        const wishes = pickWishes(inst, r, easy ? 1 : r() < 0.55 ? 1 : 2, easy);
        return { id: ++orderSeq, key, type, inst, customer: people[i % people.length], text: inTurn(G.variants.lines({ type, inst }) || REQ[type], s.day, i, type.length), story: inTurn(STORY[type], s.day, i, type.length), base: G.ITEMS[type].base * (inst.mult || 1), status: 'new', quality: 0, pay: 0, req, wishes, asked: false, deadline: 0, doneAt: 0 };
      }),
      next: 0, sprites: [], spawnT: 1.2, earned: 0, served: 0, qsum: 0, clock: 8, ended: false, elapsed: 0, spent: 0,
    };
    if (G.dress) G.dress.fixCustomers(G.dayState.orders);
    const carry = (G.carry || []).splice(0);
    carry.reverse().forEach(c => {
      const o = c.o; o.inst.zones.forEach(z => { if (c.ids.includes(z.id)) G.resetZone(z); });
      o.resetLabels = o.inst.zones.filter(z => c.ids.includes(z.id)).map(z => z.label);
      if (c.kind === 'late') o.resetLabels = o.inst.zones.filter(z => !z.done && z.found !== false).map(z => z.label);
      Object.assign(o, { key: 'c' + o.id, returnKind: c.kind, returnText: c.text || '', status: 'new', quality: 0, req: null, deadline: 0, doneAt: 0, asked: true });
      G.dayState.orders.unshift(o);
    });
    G.REQS = REQS;
  };

  const RETURN_FEE = 30000, REP_LOSS = 0.2, DUE_HOUR = 12;
  const dueText = G.parcelDueText = o => G.career.fmtClock(DUE_HOUR) + ' ngày ' + o.dueDay;
  const penalty = () => G.money(RETURN_FEE) + ' phí ship và ' + REP_LOSS.toFixed(1).replace('.', ',') + ' ★';
  // Keep the accepted parcel, including its repair and packing progress, at the workshop.
  G.checkParcel = ds => {
    if (G.fade.dir === 1) return;
    for (const sp of ds.sprites.filter(s => s.state === 'parcel')) checkOneParcel(ds, sp);
  };
  function checkOneParcel(ds, sp) {
    const o = sp.order, s = G.state;
    const hours = (o.dueDay - s.day) * 24 + DUE_HOUR - ds.clock;
    if (hours > 0 && ds.clock < 18) {
      if (hours <= 1 && !o.warned) {
        o.warned = true;
        G.ui.toast('📦 Đơn #' + o.id + ' còn dưới 1 giờ. Đóng gói và gọi shipper trước ' + dueText(o) + '.', 'warn');
      }
      return;
    }
    ds.sprites.splice(ds.sprites.indexOf(sp), 1);
    if (hours <= 0) {
      o.status = 'returned';
      removeRedo(o); settle(o);
      ds.returnFees = (ds.returnFees || 0) + RETURN_FEE;
      s.money -= RETURN_FEE;
      s.rep = Math.max(0, s.rep - REP_LOSS);
      G.log('parcelExpired', { order: o.id, fee: RETURN_FEE, rep: -REP_LOSS });
      G.save();
      G.hud.render();
    } else {
      if (o.returnKind === 'redo') G.keepRedoProgress(o);
      else G.carry.push({ kind: 'parcel', o, sp, status: o.status });
      o.status = 'carried';
    }
    if (G.scene === G.Bench && G.Bench.order === o) {
      G.Bench.task?.abort?.();
      G.Bench.task = null;
      G.setScene(G.Shop);
    } else if (G.scene === G.Shop) {
      if (document.querySelector('[data-packing="' + o.id + '"]') || document.getElementById('bClose')) G.ui.closeModal();
      Shop.panel();
    }
    G.ui.toast('📦 Đơn #' + o.id + (hours <= 0 ? ' quá hạn, đã tự hoàn. Trừ ' + penalty() + '.' : ' giữ tại xưởng. Hạn gọi shipper ' + dueText(o) + '.'), 'warn');
  };

  // A separate offer never consumes a walk-in slot or changes the day's RNG.
  G.createOnlineOrder = ds => {
    const r = G.rng(ds.day * 3571 + 19);
    const types = G.pool(ds.day);
    const other = types.filter(t => !ds.orders.some(o => o.type === t));
    const type = G.pick(other.length ? other : types, r);
    const easy = ds.day === 1;
    const mix = (G.state.mix = G.state.mix || {}), inst = G.makeItem(type, { rng: r, easy, kind: easy ? undefined : G.variants.next(type, ds.day, 2), avoid: new Set(Object.keys(mix).filter(k => k !== (G.state.mixOn || {}).sig || G.state.mixOn.day !== ds.day)) });
    if (inst.sig) { mix[inst.sig] ??= ds.day; G.state.mixOn = { day: ds.day, sig: inst.sig }; }
    const people = CUSTOMERS.filter(c => !ds.orders.some(o => o.customer.name === c.name));
    ds.online = {
      id: ++orderSeq, key: 'online', type, inst, customer: G.pick(people.length ? people : CUSTOMERS, r),
      text: inTurn(G.variants.lines({ type, inst }) || REQ[type], ds.day, 1, 7), story: inTurn(STORY[type], ds.day, 1, 7), base: G.ITEMS[type].base * (inst.mult || 1),
      wishes: pickWishes(inst, r, 1, easy), status: 'offer', online: true, courier: true,
      dueDay: ds.day + 1, quality: 0, pay: 0, req: null, asked: true, deadline: 0, doneAt: 0
    };
    if (G.settled(ds.online)) ds.online.status = 'declined';
  };
  const onlineStatus = {
    offer: 'Đơn mới', inbound: 'Đang chờ shipper', arriving: 'Shipper tại quầy',
    accepted: 'Đang sửa', ready: 'Chờ gửi trả', done: 'Đã giao',
    declined: 'Đã từ chối', carried: 'Giữ tại xưởng', returned: 'Đã hoàn'
  };
  G.openOnline = () => {
    const ds = G.dayState, o = ds.online;
    if (!o || ds.ended) return;
    o.before ||= G.snapshot(o.inst);
    const active = o.status === 'offer' && !ds.closed && ds.clock < 18;
    const page = `<section class="onlineOrders">
      <button class="link" id="inboxBack">← Màn hình chính</button>
      <h2>Đơn online</h2>
      <article><img src="${o.before}" alt="${o.inst.name}">
        <div><small>#${o.id} · ${onlineStatus[o.status]}</small><h3>${o.customer.name}</h3>
        <p>${o.text} ${o.wishes.map(w => w.clarify || w.text).join(' ')}</p>
        ${orderCard(o)}</div></article>
      ${active ? '<p>Shipper mang đồ tới khi quầy trống. Sửa xong, đóng gói rồi gọi shipper đến lấy.</p><div class="row"><button id="rejectOnline">Từ chối</button><button id="laterOnline">Xem sau</button><button class="primary" id="takeOnline">Nhận đơn</button></div>' :
        '<p>' + (onlineStatus[o.status] || '') + (o.status === 'inbound' ? ' · Giao tới khi quầy trống.' : o.status === 'arriving' ? ' · Bấm vào shipper để nhận kiện.' : '') + '</p><button id="laterOnline">Về xưởng</button>'}
    </section>`;
    const m = G.ui.laptop(page, 'xuongnho.vn/don-online');
    m.querySelector('#inboxBack').onclick = () => G.supply.openLaptop();
    m.querySelector('#laterOnline').onclick = () => G.ui.closeModal();
    if (!active) return;
    function decide(take) {
      if (o.status !== 'offer' || ds.closed || ds.clock >= 18) { G.ui.closeModal(); return; }
      o.status = take ? 'inbound' : 'declined';
      if (take) {
        ds.orders.splice(ds.next, 0, o);
        ds.next++;
        G.ui.toast('Đã nhận đơn online #' + o.id + '. Shipper sẽ tới khi quầy trống.');
      }
      G.log(take ? 'onlineAccept' : 'onlineDecline', { order: o.id });
      G.ui.closeModal();
      Shop.panel();
    }
    m.querySelector('#takeOnline').onclick = () => decide(true);
    if (ds.next === ds.orders.length && !ds.sprites.length) m.querySelector('#rejectOnline').textContent = 'Từ chối và đóng cửa';
    m.querySelector('#rejectOnline').onclick = () => decide(false);
  };
  function onlineButton(el, ds) {
    if (!ds.online || ds.closed || !['offer', 'inbound', 'arriving'].includes(ds.online.status)) return;
    const button = document.createElement('button');
    button.id = 'onlineOrder';
    button.textContent = 'Đơn online · ' + onlineStatus[ds.online.status];
    button.onclick = G.openOnline;
    el.append(button);
  }

  // ---------- sprites ----------
  function spawnCustomer(order) {
    const ds = G.dayState;
    if (!order.returnKind && !order.online) order.courier = order === ds.orders.filter(o => !o.online && !o.returnKind && !o.overnight)[1];
    if (order.courier) {
      order.dueDay = G.state.day + 1;
      order.warned = false;
      if (order.req === 'rush') order.req = null;
    }
    order.packStep = order.folds = order.taped = 0;
    order.status = 'arriving';
    const sp = { order, ...POS.counter, t: Math.random() * 10, seat: -1, wait: 0.35, alpha: 0, look: { ...order.customer.look, carry: true } };
    if (order.courier) sp.look = { ...CUSTOMERS[0].look, shirt: '#16867b', pants: '#22394b', carry: true };
    go(sp, POS.counter, 'enter');
    G.dayState.sprites.push(sp); G.sfx.bell(); Shop.doorT = 1.6;
    return sp;
  }
  G.closeOnline = ds => {
    const o = ds.online;
    if (!o) return;
    if (o.status === 'offer') o.status = 'declined';
    if (document.querySelector('.onlineOrders')) G.ui.closeModal();
    if (['arriving', 'inbound'].includes(o.status)) {
      const sp = ds.sprites.find(s => s.order === o) || spawnCustomer(o);
      sp.to = null;
      sp.state = 'parcel';
      sp.alpha = 0;
      sp.look.carry = false;
      o.status = 'accepted';
      o.wishes.forEach(w => G.journal.note(o.customer.name, w.id));
      G.checkParcel(ds);
    }
    Shop.panel();
  };
  const atCounter = () => G.dayState.sprites.find(s => ['enter', 'counter', 'toPickup', 'pickup'].includes(s.state));
  // jobs taken on at the same time (walk-ins on the bench, parcels and reworks kept at the workshop)
  const MAX_JOBS = 3;
  const active = () => G.dayState.sprites.filter(s => s.state !== 'leave').length;
  const counterClear = () => !G.dayState.sprites.some(s => ['enter', 'counter', 'toPickup', 'pickup', 'leave'].includes(s.state) || (s.state === 'toSeat' && s.moving));
  function freeSeat() { const used = G.dayState.sprites.filter(s => s.seat >= 0).map(s => s.seat); for (let i = 0; i < SEATS.length; i++) if (!used.includes(i)) return i; return -1; }

  // ---------- room art ----------
  let floorCanvas = null;
  function skyColors(clock) {
    const k = G.clamp((clock - 8) / 10, 0, 1);
    return k < 0.7 ? ['#9fd0ea', '#e8f3f2'] : [G.mixHex('#9fd0ea', '#f0a070', (k - 0.7) / 0.3), G.mixHex('#e8f3f2', '#f8d9a8', (k - 0.7) / 0.3)];
  }
  function drawOutside(c, x, y, w, h, clock) {
    const [s1, s2] = skyColors(clock), g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, s1); g.addColorStop(1, s2);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = 'rgba(120,140,150,.45)'; [[x + 10, 60], [x + 70, 90], [x + 140, 50], [x + 190, 80]].forEach(([bx, bh]) => c.fillRect(bx, y + h - bh, 50, bh));
    c.fillStyle = 'rgba(90,130,80,.8)'; A.circle(c, x + w - 30, y + h - 40, 34); c.fill(); A.circle(c, x + w - 64, y + h - 26, 26); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x + 60 + Math.sin(G.time * 0.05) * 20, y + 40, 30, 10, 0, 0, 7); c.fill();
    G.events.outside(c, x, y, w, h);
    c.restore();
  }
  function drawRoom(c, ds) {
    // wall
    let g = c.createLinearGradient(0, 0, 0, 525); g.addColorStop(0, '#f2e3c6'); g.addColorStop(1, '#e2cca6'); c.fillStyle = g; c.fillRect(0, 0, 1280, 525);
    c.fillStyle = 'rgba(160,110,60,.055)'; for (let x = 0; x < 1280; x += 48) c.fillRect(x, 20, 20, 380);
    c.fillStyle = 'rgba(160,110,60,.1)'; for (let y = 40; y < 390; y += 48) for (let x = 34 + ((y / 48) % 2) * 24; x < 1280; x += 48) { A.circle(c, x, y, 2); c.fill(); }
    c.fillStyle = '#b88a5c'; c.fillRect(0, 0, 1280, 18); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 18, 1280, 4);
    // wainscot
    c.fillStyle = '#9c6d45'; c.fillRect(0, 400, 1280, 125); c.fillStyle = '#7a4f30'; c.fillRect(0, 394, 1280, 12);
    c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 2; for (let x = 18; x < 1280; x += 108) { A.rr(c, x, 420, 88, 86, 6); c.stroke(); }
    // floor
    if (!floorCanvas) floorCanvas = A.wood(1280, 200, { plank: 34, base: '#9a6a42', seed: 5 });
    c.drawImage(floorCanvas, 0, 525);
    g = c.createLinearGradient(0, 525, 0, 720); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(0, 525, 1280, 195);
    c.fillStyle = '#6b4428'; c.fillRect(0, 516, 1280, 12);
    // window
    drawOutside(c, 220, 90, 210, 230, ds ? ds.clock : 10);
    c.strokeStyle = '#7a4f30'; c.lineWidth = 12; A.rr(c, 214, 84, 222, 242, 4); c.stroke();
    c.lineWidth = 6; A.line(c, 325, 90, 325, 320); A.line(c, 220, 205, 430, 205);
    c.fillStyle = '#6b4428'; c.fillRect(204, 324, 242, 12);
    c.fillStyle = '#c95f4a'; for (const [x0, d] of [[196, 1], [454, -1]]) { c.beginPath(); c.moveTo(x0, 70); c.lineTo(x0 + d * 34, 70); c.quadraticCurveTo(x0 + d * 18, 200, x0 + d * 30, 340); c.lineTo(x0, 340); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x0 + (d > 0 ? 8 : -14), 70, 6, 270); c.fillStyle = '#c95f4a'; }
    c.fillStyle = '#7a4f30'; c.fillRect(186, 64, 280, 8);
    // light beam
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,225,160,${['rain', 'moon'].includes(G.events.id()) ? 0 : 0.07})`;
    c.beginPath(); c.moveTo(222, 320); c.lineTo(430, 320); c.lineTo(620, 700); c.lineTo(330, 700); c.closePath(); c.fill(); c.restore();
    if (G.has('sign')) {
      const fl = Math.sin(G.time * 13) > 0.97 ? 0.5 : 1;
      c.save(); c.font = `800 30px ${G.FONT}`; c.textAlign = 'center'; c.lineWidth = 3;
      c.shadowColor = `rgba(255,90,170,${fl})`; c.shadowBlur = 22; c.strokeStyle = `rgba(255,140,200,${fl})`; c.strokeText('XƯỞNG NHỎ', 325, 270, 160);
      c.shadowColor = `rgba(90,230,255,${fl})`; c.font = `700 15px ${G.FONT}`; c.lineWidth = 2; c.strokeStyle = `rgba(150,240,255,${fl})`; c.strokeText(G.dayState?.closed ? 'ĐÃ ĐÓNG CỬA' : 'ĐANG MỞ CỬA', 325, 294);
      c.restore();
    }
    // door
    const open = G.clamp(Shop.doorT, 0, 1);
    drawOutside(c, 48, 178, 134, 345, ds ? ds.clock : 10);
    c.fillStyle = '#5c3a22'; c.fillRect(36, 166, 158, 12); c.fillRect(36, 166, 12, 360); c.fillRect(182, 166, 12, 360);
    const dw = 134 * (1 - open * 0.78);
    c.fillStyle = '#8b5a34'; c.fillRect(48, 178, dw, 345);
    if (dw > 30) {
      c.fillStyle = 'rgba(190,220,235,.75)'; c.fillRect(48 + dw * 0.12, 196, dw * 0.76, 120);
      c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 2; A.rr(c, 48 + dw * 0.12, 336, dw * 0.76, 160, 4); c.stroke();
      c.fillStyle = '#d9b45a'; A.circle(c, 48 + dw * 0.86, 360, 5); c.fill();
      if (open < 0.2) {
        c.fillStyle = '#fffaf0'; A.rr(c, 70, 230, 90, 34, 5); c.fill();
        c.fillStyle = ds?.closed ? '#9c4c20' : '#2f7d4f';
        c.font = `800 14px ${G.FONT}`; c.textAlign = 'center';
        c.fillText(ds?.closed ? 'ĐÓNG CỬA' : 'MỞ CỬA', 115, 252, 82);
        c.strokeStyle = '#6b4428'; c.lineWidth = 1.5; A.line(c, 80, 230, 115, 200); A.line(c, 150, 230, 115, 200);
      }
    }
    c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(115, 150 + Math.sin(open * 20) * 2, 9, Math.PI, 0); c.lineTo(126, 156); c.lineTo(104, 156); c.closePath(); c.fill();
    // waiting bench (back)
    c.fillStyle = '#7a4a2a'; for (let x = 214; x < 450; x += 58) c.fillRect(x, 404, 46, 8);
    c.fillStyle = '#6b4428'; c.fillRect(214, 412, 232, 10);
    // sign
    c.strokeStyle = '#6b4428'; c.lineWidth = 2; A.line(c, 560, 18, 560, 72); A.line(c, 760, 18, 760, 72);
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#5a3820'; A.rr(c, 500, 66, 320, 86, 14); c.fill(); c.restore();
    c.fillStyle = '#6e4628'; A.rr(c, 508, 74, 304, 70, 10); c.fill();
    c.fillStyle = '#f6dfb0'; c.font = `800 34px ${G.FONT}`; c.textAlign = 'center'; c.fillText('XƯỞNG NHỎ', 660, 116);
    c.fillStyle = '#e0b87a'; c.font = `600 13px ${G.FONT}`; c.fillText('KHÂU VÁ · DÁN · PHA MÀU · IN 3D', 660, 136);
    // order board
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#7a4f30'; A.rr(c, 470, 178, 150, 140, 6); c.fill(); c.restore();
    c.fillStyle = '#c99a63'; c.fillRect(478, 186, 134, 124);
    c.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 60; i++) { c.fillRect(478 + ((i * 37) % 134), 186 + ((i * 53) % 124), 2, 2); }
    if (ds) ds.orders.filter(o => ['accepted', 'ready'].includes(o.status)).slice(0, 4).forEach((o, i) => {
      const x = 486 + (i % 2) * 64, y = 194 + Math.floor(i / 2) * 58;
      c.save(); c.translate(x + 28, y + 24); c.rotate((i % 2 ? 1 : -1) * 0.05);
      c.fillStyle = o.status === 'ready' ? '#e3f3e0' : '#fffaf0'; c.fillRect(-28, -24, 56, 50);
      c.fillStyle = '#3b2a1e'; c.font = `700 9px ${G.FONT}`; c.textAlign = 'center'; c.fillText('#' + o.id, 0, -6); c.font = `600 8px ${G.FONT}`; c.fillText(o.inst.name.split(' ')[0], 0, 6); c.fillText(o.status === 'ready' ? 'XONG' : '...', 0, 18);
      c.fillStyle = '#c9473a'; A.circle(c, 0, -22, 3.5); c.fill(); c.restore();
    });
    c.fillStyle = '#3b2a1e'; c.font = `700 11px ${G.FONT}`; c.textAlign = 'center';
    // clock
    const ck = ds ? ds.clock : 9;
    c.save(); c.translate(860, 240); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; c.fillStyle = '#6b4428'; A.circle(c, 0, 0, 32); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#fffaf0'; A.circle(c, 0, 0, 26); c.fill(); c.strokeStyle = '#3b2a1e'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; A.line(c, Math.cos(a) * 21, Math.sin(a) * 21, Math.cos(a) * 24, Math.sin(a) * 24); }
    const ha = ((ck % 12) / 12) * Math.PI * 2 - Math.PI / 2, ma = ((ck % 1) * Math.PI * 2) - Math.PI / 2;
    c.lineWidth = 3; A.line(c, 0, 0, Math.cos(ha) * 13, Math.sin(ha) * 13); c.lineWidth = 2; A.line(c, 0, 0, Math.cos(ma) * 19, Math.sin(ma) * 19); c.restore();
    // pegboard + workbench
    c.fillStyle = '#c9a77a'; A.rr(c, 900, 124, 226, 206, 6); c.fill(); c.fillStyle = 'rgba(80,50,20,.35)'; for (let y = 136; y < 326; y += 16) for (let x = 912; x < 1122; x += 16) { A.circle(c, x, y, 1.6); c.fill(); }
    [['#c9573f', 930], ['#2f62b8', 960], ['#e8b93c', 990], ['#3f9a5b', 1020], ['#ecebe6', 1050], ['#5a3826', 1080]].forEach(([col, x]) => { c.fillStyle = '#d7b98d'; c.fillRect(x - 10, 146, 20, 4); c.fillRect(x - 10, 172, 20, 4); c.fillStyle = col; c.fillRect(x - 8, 150, 16, 22); });
    c.fillStyle = '#e8b93c'; c.fillRect(920, 200, 12, 110); c.fillStyle = '#3b2a1e'; for (let y = 206; y < 306; y += 8) c.fillRect(920, y, 5, 1);
    c.save(); c.translate(980, 250); c.strokeStyle = '#2f343a'; c.lineWidth = 5; A.circle(c, -9, 30, 9); c.stroke(); A.circle(c, 9, 30, 9); c.stroke(); c.fillStyle = '#b9bec4'; c.beginPath(); c.moveTo(-4, 22); c.lineTo(3, -30); c.lineTo(6, -29); c.lineTo(4, 22); c.fill(); c.beginPath(); c.moveTo(4, 22); c.lineTo(-3, -30); c.lineTo(-6, -29); c.lineTo(-4, 22); c.fill(); c.restore();
    c.fillStyle = '#e8b93c'; A.circle(c, 1060, 260, 22); c.fill(); c.fillStyle = '#c99a2a'; A.circle(c, 1060, 260, 8); c.fill();
    // table
    c.fillStyle = '#5c3a22'; c.fillRect(902, 436, 14, 100); c.fillRect(1110, 436, 14, 100);
    c.fillStyle = '#7a4a2a'; A.rr(c, 888, 414, 248, 24, 4); c.fill(); c.fillStyle = '#8f5a34'; c.fillRect(888, 414, 248, 6);
    // sewing machine
    c.fillStyle = '#e8e2d6'; A.rr(c, 918, 384, 120, 30, 6); c.fill(); A.rr(c, 918, 330, 30, 60, 6); c.fill(); A.rr(c, 918, 330, 110, 26, 8); c.fill();
    c.fillStyle = '#b9bec4'; c.fillRect(1012, 356, 6, 26); c.fillStyle = '#c9473a'; A.circle(c, 933, 344, 6); c.fill();
    c.fillStyle = '#3b2a1e'; c.font = `700 8px ${G.FONT}`; c.textAlign = 'left'; c.fillText('XƯỞNG NHỎ', 956, 348, 38);
    // lamp
    c.strokeStyle = '#3b3f45'; c.lineWidth = 5; c.lineCap = 'round'; A.line(c, 1100, 414, 1080, 340); A.line(c, 1080, 340, 1050, 300);
    c.fillStyle = '#c9573f'; c.save(); c.translate(1050, 300); c.rotate(0.5); c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(10, -18); c.lineTo(-10, -18); c.closePath(); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(1040, 320, 4, 1010, 400, 120); lg.addColorStop(0, 'rgba(255,220,150,.11)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = lg; c.fillRect(890, 290, 240, 130); c.restore();
    // supply shelf
    c.fillStyle = '#5c3a22'; c.fillRect(1146, 96, 12, 444); c.fillRect(1262, 96, 12, 444);
    c.fillStyle = '#6e4428'; [96, 196, 296, 396, 496].forEach(y => c.fillRect(1146, y, 128, 10));
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(1158, 106, 104, 390);
    if (G.state) {
      if (G.supply) G.supply.drawShelf(c);
    }
    c.fillStyle = '#fffaf0'; A.rr(c, 1170, 108, 82, 26, 5); c.fill(); c.fillStyle = '#3b2a1e'; c.font = `800 11px ${G.FONT}`; c.textAlign = 'center'; c.fillText('VẬT TƯ', 1211, 125);
    if (G.career) G.career.drawRoom(c, ds);
    G.events.drawRoom(c); G.discover.drawRoom(c);
    if (G.has('coffee')) drawCoffee(c);
  }
  function drawCoffee(c) {
    // side table + espresso machine for waiting customers
    c.fillStyle = '#5c3a22'; c.fillRect(480, 470, 7, 60); c.fillRect(553, 470, 7, 60);
    c.fillStyle = '#8f5a34'; A.rr(c, 470, 462, 100, 10, 4); c.fill();
    c.fillStyle = '#b8433a'; A.rr(c, 488, 404, 50, 58, 7); c.fill(); c.fillStyle = '#d9665b'; A.rr(c, 488, 404, 50, 14, 7); c.fill();
    c.fillStyle = '#2b2f34'; A.rr(c, 494, 426, 38, 26, 3); c.fill(); c.fillStyle = '#c9ced4'; c.fillRect(507, 426, 12, 7); c.fillRect(492, 452, 42, 5);
    c.fillStyle = '#fffaf0'; A.rr(c, 506, 441, 13, 11, 3); c.fill(); c.fillStyle = '#4a2c18'; c.fillRect(508, 442, 9, 2);
    c.fillStyle = '#ffd36b'; A.circle(c, 498, 411, 2.4); c.fill(); c.fillStyle = '#9ff0d4'; A.circle(c, 506, 411, 2.4); c.fill();
    for (const [x, y] of [[546, 451], [557, 451], [551, 441]]) { c.fillStyle = '#fffaf0'; A.rr(c, x - 5, y, 11, 11, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; c.stroke(); }
  }
  // the shop cat, asleep on the counter
  function drawCat(c, x, y, t) {
    const br = Math.sin(t * 1.6) * 1.3, o = '#b8702f', col = '#e59a4c', lt = '#fbe6c8';
    c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, 50, 6, 0, 0, 7); c.fill();
    c.strokeStyle = o; c.lineWidth = 13; c.beginPath(); c.moveTo(38, -10); c.quadraticCurveTo(58, -4, 40, -3); c.quadraticCurveTo(18, -1, 2, -4); c.stroke(); c.strokeStyle = col; c.lineWidth = 9; c.stroke();
    c.fillStyle = col; c.strokeStyle = o; c.lineWidth = 2.4; c.beginPath(); c.ellipse(6, -19 - br / 2, 40, 19 + br, 0, 0, 7); c.fill(); c.stroke();
    c.lineWidth = 3; for (const k of [0, 12, 24]) { c.beginPath(); c.moveTo(8 + k, -37 - br + k * 0.12); c.quadraticCurveTo(12 + k, -31, 9 + k, -25); c.stroke(); }
    c.save(); c.translate(-28, -20 - br * 0.4); c.lineWidth = 2.4;
    for (const s of [-1, 1]) { c.fillStyle = col; c.beginPath(); c.moveTo(s * 17, -8); c.lineTo(s * 15, -25 + (s > 0 && t % 7 < 0.18 ? 4 : 0)); c.lineTo(s * 4, -16); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f0a9a0'; c.beginPath(); c.moveTo(s * 14, -10); c.lineTo(s * 13.5, -19); c.lineTo(s * 7, -14); c.closePath(); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 20, 17, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = lt; c.beginPath(); c.ellipse(0, 7, 10, 7, 0, 0, 7); c.fill();
    c.strokeStyle = '#5a3418'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 8, -1, 4, 0.25, Math.PI - 0.25); c.stroke(); }
    c.fillStyle = '#d9655a'; c.beginPath(); c.ellipse(0, 4, 2.2, 1.6, 0, 0, 7); c.fill(); c.lineWidth = 1.4; c.beginPath(); c.arc(-2.4, 6, 2.4, 0, Math.PI); c.arc(2.4, 6, 2.4, 0, Math.PI); c.stroke();
    c.restore();
    c.fillStyle = 'rgba(90,60,40,.55)'; for (let k = 0; k < 2; k++) { const p = (t * 0.28 + k * 0.5) % 1; c.globalAlpha = Math.sin(p * Math.PI) * 0.8; c.font = `800 ${11 + p * 6}px ${G.FONT}`; c.fillText('z', -44 - p * 10, -42 - p * 24); }
    c.restore();
  }
  function drawSupply(c, x, y, [kind, col]) {
    c.save(); c.translate(x, y);
    if (kind === 'bottle') { c.fillStyle = col; A.rr(c, -8, -40, 16, 40, 4); c.fill(); c.fillStyle = '#5a616a'; c.fillRect(-4, -48, 8, 8); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-6, -30, 12, 10); }
    else if (kind === 'tube') { c.fillStyle = col; A.rr(c, -7, -36, 14, 36, 3); c.fill(); c.fillStyle = '#c9473a'; c.fillRect(-4, -44, 8, 8); }
    else if (kind === 'box') { c.fillStyle = col; c.fillRect(-10, -26, 20, 26); c.strokeStyle = 'rgba(0,0,0,.2)'; c.strokeRect(-10, -26, 20, 26); }
    else if (kind === 'spool') { c.fillStyle = '#d7b98d'; c.fillRect(-9, -30, 18, 4); c.fillRect(-9, -4, 18, 4); c.fillStyle = col; c.fillRect(-7, -26, 14, 22); }
    else { c.fillStyle = '#2b2f34'; A.circle(c, 0, -15, 14); c.fill(); c.fillStyle = col; A.circle(c, 0, -15, 10); c.fill(); c.fillStyle = '#4a5058'; A.circle(c, 0, -15, 3); c.fill(); }
    c.restore();
  }
  // ---------- front counter (the player stands behind it, facing the customer) ----------
  const CT = { x0: 150, x1: 1130, top: 578, S: 1.3 };
  // full-screen pictures that do not change are drawn once per screen size, then reused
  const bakes = {};
  function baked(c, name, draw, stale) {
    let b = bakes[name];
    if (!b || b.pix !== G.pix) { b = bakes[name] = { cv: A.makeCanvas(Math.round(G.W * G.pix), Math.round(G.H * G.pix)), pix: G.pix, t: -9 }; stale = true; }
    if (stale || b.t === -9) { const x = b.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, b.cv.width, b.cv.height); x.setTransform(G.pix, 0, 0, G.pix, 0, 0); draw(x); b.t = G.time; }
    c.drawImage(b.cv, 0, 0, G.W, G.H);
    return b;
  }
  // place an old-layout prop (drawn around oldX on a surface at y=446) onto the front counter at newX
  const onCounter = (c, oldX, newX, fn) => { c.save(); c.translate(newX - oldX * CT.S, CT.top - 446 * CT.S); c.scale(CT.S, CT.S); fn(); c.restore(); };
  const mapRect = (r, oldX, newX) => ({ ...r, x: newX + (r.x - oldX) * CT.S, y: CT.top + (r.y - 446) * CT.S, w: r.w * CT.S, h: r.h * CT.S });
  function drawCounter(c) {
    const { x0, x1, top } = CT, H = G.H || 720;
    // body
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 24; c.shadowOffsetY = -6; c.fillStyle = '#8a5634'; c.fillRect(x0, top + 14, x1 - x0, H - top); c.restore();
    let g = c.createLinearGradient(0, top + 14, 0, H); g.addColorStop(0, '#9a6640'); g.addColorStop(1, '#6a4126'); c.fillStyle = g; c.fillRect(x0, top + 14, x1 - x0, H - top);
    c.strokeStyle = 'rgba(50,25,10,.45)'; c.lineWidth = 3;
    for (let x = x0 + 22; x + 110 <= x1; x += 124) { A.rr(c, x, top + 50, 104, H - top - 30, 10); c.stroke(); }
    // painted stripe + shop name on the front
    c.fillStyle = '#2f7d72'; c.fillRect(x0, top + 22, x1 - x0, 16); c.fillStyle = '#f2c14e'; c.fillRect(x0, top + 38, x1 - x0, 4);
    G.discover.drawDrawer(c);
    // counter top slab
    g = c.createLinearGradient(0, top - 8, 0, top + 22); g.addColorStop(0, '#a06c42'); g.addColorStop(1, '#5e3a22');
    c.fillStyle = g; A.rr(c, x0 - 18, top - 8, x1 - x0 + 36, 30, 8); c.fill();
    c.fillStyle = 'rgba(255,235,200,.25)'; c.fillRect(x0 - 10, top - 6, x1 - x0 + 20, 3);
    // journal (red book) + pencil
    onCounter(c, 492, 232, () => { c.save(); c.translate(492, 440); c.rotate(-0.08); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-24, -6, 50, 12); c.fillStyle = '#7a3b2a'; A.rr(c, -26, -12, 50, 14, 3); c.fill(); c.fillStyle = '#f4ead6'; c.fillRect(-24, -2, 46, 3); c.fillStyle = '#d9b45a'; c.fillRect(-4, -12, 3, 14); c.fillStyle = '#c9473a'; c.fillRect(14, -2, 5, 12); c.restore(); });
    // laptop (Tìm Nhanh)
    onCounter(c, 588, 346, () => {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(562, 444, 52, 5);
      c.fillStyle = '#3a3f45'; c.beginPath(); c.moveTo(568, 446); c.lineTo(608, 446); c.lineTo(614, 450); c.lineTo(562, 450); c.closePath(); c.fill();
      c.fillStyle = '#2b2f34'; A.rr(c, 570, 412, 36, 34, 3); c.fill();
      const sg = c.createLinearGradient(0, 415, 0, 443); sg.addColorStop(0, '#dff1ff'); sg.addColorStop(1, '#b9dcf5'); c.fillStyle = sg; c.fillRect(573, 415, 30, 28);
      [['#3b82c4', 578], ['#e0503a', 584], ['#e8b93c', 590], ['#3f9a5b', 596]].forEach(([col, x]) => { c.fillStyle = col; c.fillRect(x, 424, 4, 4); });
      c.fillStyle = '#fff'; c.fillRect(577, 431, 22, 4);
    });
    // service bell
    onCounter(c, 540, 470, () => { c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(540, 446, 13, Math.PI, 0); c.fill(); c.fillStyle = '#8a6a2a'; c.fillRect(525, 444, 30, 4); c.fillStyle = '#d9b45a'; A.circle(c, 540, 431, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(535, 438, 3, 5, -0.4, 0, 7); c.fill(); });
    // cash register
    onCounter(c, 814, 968, () => {
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#2f7d72'; A.rr(c, 772, 396, 84, 52, 8); c.fill(); c.restore();
      c.fillStyle = '#245f57'; A.rr(c, 784, 370, 60, 30, 6); c.fill(); c.fillStyle = '#9ff0d4'; c.fillRect(792, 377, 44, 14);
      c.fillStyle = '#e9e2d4'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.fillRect(782 + j * 17, 408 + i * 12, 12, 8);
    });
    // thread jar + pin cushion
    c.save(); c.translate(1076, top);
    c.fillStyle = 'rgba(210,235,245,.55)'; A.rr(c, -26, -58, 52, 58, 10); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.stroke();
    [['#c9573f', -12, -16], ['#2f62b8', 10, -18], ['#e8b93c', -2, -36], ['#3f9a5b', 12, -40]].forEach(([col, dx, dy]) => { c.fillStyle = col; A.rr(c, dx - 9, dy - 9, 18, 18, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(dx - 7, dy - 3, 14, 2); });
    c.fillStyle = '#8a5a36'; A.rr(c, -30, -66, 60, 10, 4); c.fill();
    c.restore();
    c.save(); c.translate(160 + 30, top);
    c.fillStyle = '#c9473a'; c.beginPath(); c.ellipse(0, -14, 26, 16, 0, Math.PI, 0); c.fill(); c.fillStyle = '#e8b93c'; c.fillRect(-26, -16, 52, 14);
    [[-10, -26, '#2f62b8'], [4, -30, '#f2f0ea'], [14, -22, '#3f9a5b']].forEach(([dx, dy, col]) => { c.strokeStyle = '#b9bec4'; c.lineWidth = 1.5; A.line(c, dx, dy, dx * 0.8, -14); c.fillStyle = col; A.circle(c, dx, dy, 3.5); c.fill(); });
    c.restore();
  }
  // the item a new customer puts on the counter
  function drawParcel(c, x, id) {
    c.save(); c.translate(x, CT.top);
    c.fillStyle = '#a86638'; c.fillRect(-43, -56, 86, 58);
    c.fillStyle = '#dda56b'; c.fillRect(-41, -54, 82, 52);
    c.fillStyle = '#ffda92'; c.fillRect(-8, -54, 16, 52);
    c.fillStyle = '#fff8ea'; c.fillRect(-32, -40, 53, 25);
    c.fillStyle = '#42332d'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center';
    c.fillText('#' + id, -6, -23);
    c.restore();
  }
  function drawBagOnCounter(c, x) {
    c.save(); c.translate(x, CT.top + 2);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(4, 0, 36, 6, 0, 0, 7); c.fill();
    c.strokeStyle = '#7a5434'; c.lineWidth = 4; c.beginPath(); c.arc(0, -62, 14, Math.PI, 0); c.stroke();
    c.fillStyle = '#d4a571'; A.rr(c, -30, -62, 60, 62, 6); c.fill(); c.strokeStyle = '#8a6440'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(-27, -59, 54, 8);
    c.fillStyle = '#e46b5a'; c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(-14, -42, -12, -18, 0, -12); c.bezierCurveTo(12, -18, 14, -42, 0, -30); c.fill();
    c.restore();
  }

  const HOT = {
    bench: { x: 884, y: 120, w: 256, h: 420, label: 'Bàn làm việc' },
    shelf: { x: 1142, y: 90, w: 136, h: 456, label: 'Kho vật tư' },
    board: { x: 466, y: 174, w: 158, h: 148, label: 'Bảng đơn hàng' },
    clock: { x: 828, y: 208, w: 56, h: 64, label: 'Đồng hồ cũ' },
    show: { x: 842, y: 50, w: 298, h: 68, label: 'Kệ đồ của tiệm' },
    drawer: { x: 672, y: 636, w: 96, h: 54, label: 'Ngăn kéo dưới quầy' },
    journal: mapRect({ x: 460, y: 418, w: 64, h: 40, label: 'Nhật ký thợ' }, 492, 232),
    laptop: mapRect({ x: 562, y: 406, w: 54, h: 48, label: 'Laptop: tra cứu & đặt vật tư' }, 588, 346),
    wall: { x: 636, y: 168, w: 188, h: 176, label: 'Tường thiệp cảm ơn' },
  };

  // ---------- modals ----------
  function stars(q) { const n = q >= 90 ? 5 : q >= 78 ? 4 : q >= 62 ? 3 : q >= 45 ? 2 : 1; return '★'.repeat(n) + '☆'.repeat(5 - n); }
  // ---------- wishes: requests the player has to interpret ----------
  const dE = (a, b) => G.deltaE(a, b);
  const WISHES = {
    tear: [
      { id: 'hide', text: 'Nhớ khâu sao cho không ai nhận ra chỗ rách nhé.', clarify: 'Ý mình là chọn chỉ thật giống màu vải ấy.', fail: 'Ơ... đường khâu lộ rõ quá, mình đã dặn khâu kín đáo mà.', check: z => z.threadHex && dE(z.threadHex, z.fabricHex) < 20 },
      { id: 'bold', text: 'Mình thích cá tính, cứ cho đường khâu nổi bần bật lên!', clarify: 'Kiểu chỉ khác hẳn màu vải ấy, càng nổi càng tốt.', fail: 'Đường khâu chìm quá, mình muốn nó nổi bật cơ.', check: z => z.threadHex && dE(z.threadHex, z.fabricHex) > 35 },
      { id: 'red', text: 'Khâu bằng màu của sự may mắn giúp mình nha.', clarify: 'Màu đỏ đó, đỏ là may mắn mà!', fail: 'Mình dặn màu may mắn, tức là chỉ đỏ mà...', check: z => z.threadKey === 'red' },
      { id: 'white', text: 'Mình thích đường may tinh khôi, trắng như mây.', clarify: 'Chỉ trắng ấy.', fail: 'Mình muốn chỉ trắng tinh khôi cơ...', check: z => z.threadKey === 'white' },
    ],
    fade: [
      { id: 'orig', text: 'Chỗ phai màu thì sơn lại y như màu cũ nhé.', clarify: 'Đúng màu của phần còn lại ấy.', fail: 'Màu sơn lại hơi lệch so với phần còn lại...', check: z => z.mixHex && G.colorMatch(z.mixHex, z.target) >= 85 },
      { id: 'sky', text: 'Sẵn tiện sơn chỗ đó thành màu bầu trời mùa thu cho mình!', clarify: 'Xanh da trời nhạt ấy, chắc là lam pha nhiều trắng.', recipe: { blue: 1, white: 2 }, colorName: 'Bầu trời mùa thu', fail: 'Màu này đâu giống bầu trời mùa thu...', check: z => z.mixHex && G.colorMatch(z.mixHex, z.target) >= 80 },
      { id: 'sun', text: 'Mình muốn chỗ đó có màu nắng sớm, cho tươi tắn!', clarify: 'Vàng tươi, pha thêm chút trắng chắc đẹp.', recipe: { yellow: 3, white: 1 }, colorName: 'Nắng sớm', fail: 'Chưa ra màu nắng sớm mình tưởng tượng...', check: z => z.mixHex && G.colorMatch(z.mixHex, z.target) >= 80 },
      { id: 'leaf', text: 'Đổi chỗ đó thành màu lá non đi, nhìn mát mắt.', clarify: 'Xanh lá nhạt: vàng với lam, thêm chút trắng.', recipe: { yellow: 2, blue: 1, white: 1 }, colorName: 'Lá non', fail: 'Màu này chưa giống lá non lắm...', check: z => z.mixHex && G.colorMatch(z.mixHex, z.target) >= 80 },
    ],
    button: [
      { id: 'same', text: 'Cái mới phải giống y cái còn lại nha.', clarify: 'Cùng màu, cùng số lỗ, cùng cỡ ấy.', fail: 'Cái mới nhìn khác cái cũ quá...', check: z => z.printed && z.printedKey === z.target.color && z.printed.holes === z.target.holes && Math.abs(z.printed.d - z.target.d) <= 0.6 },
      { id: 'odd', text: 'Cái mới làm khác màu cho vui đi, mình thích điểm nhấn.', clarify: 'Miễn đừng trùng màu cái cũ là được.', fail: 'Cái mới lại y chang cái cũ, chẳng có điểm nhấn gì.', check: z => z.printed && z.printedKey !== z.target.color },
      { id: 'shiny', text: 'Cho mình một chi tiết lấp lánh như kim loại nhé.', clarify: 'Nhựa màu bạc ấy.', fail: 'Mình muốn nó ánh kim lấp lánh cơ...', check: z => z.printedKey === 'silver' },
    ],
    stain: [
      { id: 'gentle', when: z => z.stainType === 'mud' || z.stainType === 'coffee', text: 'Vải này mỏng lắm, đừng dùng hóa chất mạnh nha.', clarify: 'Mấy thứ như cồn hay tẩy dầu là mạnh lắm đó.', fail: 'Hình như tiệm dùng hóa chất mạnh, vải hơi bạc màu rồi...', check: z => !(z.used || []).some(c => c === 'alcohol' || c === 'degreaser') },
      { id: 'spotless', text: 'Vết bẩn phải sạch bong, không còn chút dấu vết nào nhé.', clarify: 'Sạch hoàn toàn ấy, còn chút xíu là mình thấy liền.', fail: 'Vẫn còn dấu vết bẩn kìa...', check: z => z.remaining < 0.06 },
    ],
    sole: [
      { id: 'sturdy', text: 'Dán thật chắc vào, mình còn chạy giải đó.', clarify: 'Dùng loại keo chuyên cho giày, ép cho kỹ.', fail: 'Đế hơi lỏng, chạy vài bữa chắc bung lại...', check: z => z.glueUsed === 'glue_shoe' && z.quality >= 75 },
    ],
  };
  const WISH_BY_ID = {}; Object.values(WISHES).flat().forEach(w => (WISH_BY_ID[w.id] = w));
  G.addWish = (type, w) => { (WISHES[type] = WISHES[type] || []).push(w); WISH_BY_ID[w.id] = w; };
  G.WISHES = WISHES;
  function pickWishes(inst, r, n, easy) {
    const mk = (w, z) => {
      if (w.recipe) { z.target = G.recipeHex(w.recipe); z.recipe = w.recipe; z.hideTarget = true; z.wishColorName = w.colorName; }
      z.wish = w.text;
      return { id: w.id, zoneId: z.id, text: w.text, clarify: w.clarify };
    };
    if (easy) {
      const pref = { jacket: 'hide', sneaker: 'sturdy', bag: 'spotless', teddy: 'same' }[inst.type];
      const w = WISH_BY_ID[pref], z = inst.zones.find(q => (WISHES[q.type] || []).includes(w));
      return z ? [mk(w, z)] : [];
    }
    const opts = [];
    inst.zones.forEach(z => (WISHES[z.type] || []).forEach(w => { if (!w.when || w.when(z)) opts.push([w, z]); }));
    const out = [], used = new Set();
    for (const [w, z] of G.shuffle(opts, r)) { if (out.length >= n) break; if (used.has(z.id)) continue; used.add(z.id); out.push(mk(w, z)); }
    return G.deco.ask(inst, out, r, mk);
  }
  const wishResults = o => o.wishes.map(w => { const z = o.inst.zones.find(q => q.id === w.zoneId); return { w, ok: !!(z && WISH_BY_ID[w.id].check(z)) }; });

  // ---------- regulars & story arcs ----------
  // one short life story per regular; {good, bad} depends on how the last job went
  const ARC = {
    'Nam': ['Tuần sau mình đi phỏng vấn xin việc, muốn mặc thật chỉn chu.', { good: 'Mình đậu phỏng vấn rồi đó! Hôm đó ai cũng khen đồ đẹp.', bad: 'Hôm phỏng vấn mình hơi ngại vì chỗ sửa... nhưng vẫn qua vòng một.' }, { good: 'Mình đi làm được một tháng rồi, giờ ghé nhờ tiệm thêm món này.', bad: 'Lần này nhờ tiệm làm thật kỹ giúp mình nhé.' }, 'Sếp hỏi sao mình không mua đồ mới. Mình bảo đồ cũ có chuyện để kể.', 'Tháng lương này mình gửi về cho mẹ. Mẹ gọi lên khóc một trận.', 'Mình đang để dành mở một góc sửa đồ miễn phí cho sinh viên. Tiệm dạy mình nhé?'],
    'Chị Mai': ['Công ty chị dọn văn phòng, người ta bỏ cả đống đồ còn dùng được.', { good: 'Đồng nghiệp hỏi chị mua ở đâu mà đẹp vậy, chị chỉ cười thôi.', bad: 'Chị vẫn dùng đó, nhưng phải giấu cái chỗ sửa đi một chút.' }, 'Chị mới xin nghỉ việc. Sợ lắm, mà cũng nhẹ người.', 'Chị học làm gốm được hai tuần rồi. Cái bát đầu tiên méo xẹo.', 'Có người đặt chị làm mười cái cốc! Méo cũng có người thích.', 'Cuối tháng chị mở gian hàng nhỏ. Ngày khai trương nhất định phải có tiệm.'],
    'Anh Hùng': ['Tháng sau có giải marathon, đồ của mình phải theo mình tới đích.', { good: 'Về đích dưới 4 tiếng nhé! Lần trước tiệm làm chắc tay cực.', bad: 'Giữa đường chỗ sửa hơi lỏng, may mà vẫn về đích.' }, { good: 'Cả câu lạc bộ chạy bộ giờ biết tiếng tiệm rồi đó.', bad: 'Lần này làm chắc giúp anh nhé.' }, 'Bác sĩ bắt anh nghỉ chạy một tháng. Anh đi bộ cho đỡ nhớ.', 'Anh dắt mấy đứa nhỏ trong xóm tập chạy. Đứa nào cũng nhanh hơn anh.', 'Thằng Tí mới về nhất phường! Anh hét khản cả giọng.'],
    'Bà Tư': ['Món này ông nhà tặng bà hồi mới cưới, quý lắm đó.', { good: 'Đứa cháu nội thấy đồ bà đẹp quá, cứ đòi mượn hoài.', bad: 'Bà dùng vẫn được, nhưng hơi tiếc chỗ sửa.' }, { good: 'Bà kể với cả xóm là có tiệm khéo tay lắm.', bad: 'Lần này làm kỹ giùm bà nghe.' }, 'Sạp bà bán thêm chè rồi đó. Rảnh thì ra ăn, bà không lấy tiền.', 'Hôm qua giỗ ông. Bà kể ông nghe chuyện cái tiệm này.', 'Bà lớn tuổi rồi, đang tính truyền sạp cho con Út. Nó nấu chè khéo hơn bà.'],
    'Linh': ['Đồ của em gái mình đó, bé quý nó lắm.', { good: 'Em mình vui lắm, cứ ôm khoe với cả lớp mẫu giáo!', bad: 'Em mình thấy là lạ nhưng vẫn chịu dùng.' }, { good: 'Giờ em mình đòi đem hết đồ hỏng tới tiệm luôn.', bad: 'Lần này làm đẹp giúp mình nha.' }, 'Mình đang ôn thi. Mẹ bảo ngủ sớm, mà ngủ sao nổi!', 'Mình vẽ tặng tiệm một bức, mà quên ở nhà rồi. Hôm khác nha!', 'Mình quyết rồi, sau này học thiết kế. Đồ mình vẽ sẽ bền thiệt bền.'],
    'Chú Bảy': ['Chú chạy xe cả ngày, gặp đủ thứ chuyện. Bữa nào rảnh kể cho nghe.', { good: 'Có ông khách khen đồ của chú, chú chở ổng tới tận đầu phố này luôn.', bad: 'Chú xài tạm vậy, chạy xe thì ai để ý.' }, 'Hồi trẻ chú học nghề sửa đồ, mà tay vụng quá nên bỏ.', 'Hôm qua có chị kia sinh con trên xe chú! Mẹ tròn con vuông.', 'Chị đó đặt tên con là Bảy. Chú nghe mà cay cay mắt.', 'Chú tính nghỉ chạy đêm. Để dành thời gian ra tiệm uống trà với tiệm.'],
    'Minh': ['Mình làm việc ở nhà ba năm rồi, cái gì trong nhà cũng cũ theo.', { good: 'Mình quay phim món đồ hôm trước, được hai ngàn lượt xem đó!', bad: 'Mình có góp ý nhỏ thôi: chỗ sửa hôm trước hơi lộ.' }, 'Mình đang viết phần mềm nhắc người ta sửa đồ thay vì vứt.', 'Phần mềm có người dùng đầu tiên rồi! Là mẹ mình.', 'Có công ty muốn mua phần mềm. Mình từ chối, chắc là mình khùng.', 'Mình ghim tiệm lên đầu bản đồ trong phần mềm luôn. Khỏi cảm ơn.'],
    'Cô Hạnh': ['Lớp cô năm nay quậy lắm, mà đứa nào cũng thương.', { good: 'Cô mang món đồ tới lớp làm bài giảng: “Vì sao nên giữ đồ cũ”.', bad: 'Học trò hỏi sao đồ cô có vết, cô bảo vết đó để nhớ.' }, 'Ba cô ngày xưa cũng khéo tay lắm. Hồi nhỏ cô hay ngồi ngủ gật cạnh bàn thợ.', 'Cô bắt cả lớp mỗi em tự vá một món. Có em vá luôn cả tay áo vào quần.', 'Học trò cũ về thăm, giờ nó làm thợ mộc. Cô mừng quá.', 'Năm sau cô về hưu. Chắc cô sẽ ra tiệm ngồi chơi suốt.'],
    'Anh Quân': ['Cưới xin gì mà lắm việc, đôi giày là thứ duy nhất anh tự chọn được.', { good: 'Hôm cưới ai cũng khen đôi giày, vợ anh ghen với nó luôn.', bad: 'Hôm cưới anh đứng hơi khuất cho khỏi lộ chỗ xước.' }, 'Vợ anh có bầu rồi! Anh đang tập pha sữa.', 'Con gái anh nắm được ngón tay anh rồi đó.'],
    'Thầy Phúc': ['Thầy dạy Văn, mà mê nhất là mùi xi đánh giày.', { good: 'Học trò thầy bảo giày thầy soi gương được.', bad: 'Đi dạy bụi bặm, giày xước chút cũng thường.' }, 'Thầy đang viết tập thơ về những món đồ cũ. Tiệm có một bài.', 'Tập thơ in được ba trăm cuốn. Bán được bốn, mà thầy vui.'],
  };
  // small talk once the story is told
  const CHAT = ['Đi ngang thấy tiệm sáng đèn là mình thấy yên tâm.', 'Hôm nay phố đông ghê, mình len mãi mới tới.', 'Mình mới khoe tiệm với hàng xóm xong.', 'Có mùi gỗ với mùi trà, mình thích cái mùi này.', 'Mình tính ghé chơi thôi, mà lại lòi ra món cần sửa.', 'Bữa nay trời đẹp, tiệm nhớ ra ngoài một chút nha.'];
  G.REQ = REQ; G.STORY = STORY; G.ARC = ARC;
  const PITCH = { 'Nam': 1.1, 'Chị Mai': 1.35, 'Anh Hùng': 0.85, 'Bà Tư': 1.2, 'Linh': 1.5, 'Chú Bảy': 0.75, 'Minh': 1.0, 'Cô Hạnh': 1.3 };
  G.PITCH = PITCH;
  const memOf = name => (G.state.mem[name] = G.state.mem[name] || { visits: 0, lastQ: 0, lastItem: '', lastMet: true });
  function greeting(o) {
    const m = memOf(o.customer.name), arc = ARC[o.customer.name];
    if (!m.visits) { if (arc) G.journal.told(o.customer.name, arc[0]); return 'Chào tiệm! ' + (arc ? arc[0] : 'Lần đầu mình ghé đây.'); }
    const good = m.lastQ >= 75 && m.lastMet, a = arc && arc[m.visits], say = a ? (typeof a === 'object' ? (good ? a.good : a.bad) : a) : inTurn(CHAT, m.visits, 0, o.customer.name.length), item = m.lastItem.toLowerCase();
    if (a) G.journal.told(o.customer.name, say);
    const hi = good ? [`Lại là mình nè! ${m.lastItem} lần trước tiệm sửa đẹp lắm.`, 'Chào tiệm, mình lại tới đây!', `Từ hôm sửa ${item}, mình ghiền chỗ này rồi.`] : [`Mình quay lại nè... ${m.lastItem} lần trước chưa ưng lắm.`];
    return hi[m.visits % hi.length] + ' ' + say;
  }

  // ---------- counter dialogue ----------
  function orderCard(o) {
    const missing = G.supply.shortages(o);
    const it = o.inst;
    return `<div class="dcard"><b>${it.name}</b> · màu ${it.colorName}${o.courier ? `<div class="req sm"><b>Gọi shipper trước ${dueText(o)}</b><span>Quá hạn tự hoàn, mất ${penalty()}.</span></div>` : ""}${o.req ? `<div class="req sm"><b>${REQS[o.req].name}</b><span>${REQS[o.req].desc}</span></div>` : ''}${o.wishes.filter(w => G.journal.knownWish(w.id)).map(w => `<div class="jhint">Nhật ký: “${w.text}” → ${G.journal.knownWish(w.id).meaning}</div>`).join('')}${o.returnKind ? `<div class="req sm"><b>${G.career.RETURN_NAME[o.returnKind]}</b><span>${o.returnKind === 'late' ? 'Làm tiếp: ' : 'Chỉ cần làm lại: '}${o.resetLabels.join(', ')}. ${o.returnKind === 'redo' ? 'Trả 80% tiền công, không có tiền boa.' : o.returnKind === 'late' ? 'Trả đủ tiền công, không có tiền boa.' : 'Khách đã trả tiền hôm trước, sửa miễn phí.'}</span></div>` : ''}${missing.length ? `<div class="req sm"><b>Thiếu vật tư đề xuất</b><span>${missing.join(", ")}. Có thể đặt thêm trên laptop.</span></div>` : ""}<small>Tiền công ${G.money(o.base * 0.2)} – ${G.money(o.base * 1.15)} tùy tay nghề và có làm đúng ý khách không</small></div>`;
  }
  function openReturn(sp) {
    const o = sp.order, c = o.customer, labels = o.resetLabels.join(', ').toLowerCase(), redo = o.returnKind === 'redo';
    const text = o.returnText ? o.returnText : o.returnKind === 'late' ? `Hôm qua tiệm đóng cửa khi đồ của mình chưa xong. Hôm nay làm tiếp giúp mình nhé: ${labels}.` : redo
      ? `Mình tới như đã hẹn nè. Nhờ tiệm sửa lại ${labels} cho đúng ý mình nhé. ${o.wishes.map(w => w.text).join(' ')}`
      : `Đồ hôm qua tiệm sửa, về nhà mình thấy ${labels} không ổn chút nào! Tiệm sửa lại giúp mình nhé, không thì mình không quay lại nữa đâu.`;
    G.dialog.open({ name: c.name, role: c.role, look: { ...c.look, mood: redo || o.returnKind === 'late' ? 'neutral' : 'angry' }, pitch: PITCH[c.name], text, extra: orderCard(o), options: [
      { id: 'oYes', label: redo ? 'Có ngay, để tiệm làm!' : o.returnKind === 'late' ? 'Xin lỗi, hôm nay làm xong ngay!' : 'Xin lỗi, tiệm sửa lại miễn phí', cls: 'primary', fn: () => accept(sp) },
      { id: 'oNo', label: 'Tiệm không nhận lại', fn: () => { decline(sp); G.state.rep = Math.max(0, G.state.rep - (redo ? 0.15 : 0.25)); G.hud.render(); } },
    ] });
  }
  // Keep a separate snapshot so a reload cannot lose an agreed rework.
  function holdForRepair(sp, fails, extra) {
    const o = sp.order, zones = o.inst.zones;
    const ids = new Set(fails.map(f => f.w.zoneId));
    for (const z of zones) {
      if (z.quality < 70 || z.found === false || (extra.fails && z.type === 'cream' && !z.creamOk)) ids.add(z.id);
    }
    if (!ids.size && zones.length) ids.add(zones.reduce((a,b) => a.quality <= b.quality ? a : b).id);
    G.dialog.close(); settle(o);
    o.status = 'carried';
    const day = G.state.day + 1;
    const saved = snapshotRedo(o);
    (G.state.redos ??= []).push({ id: o.id, day, ids: [...ids], saved });
    go(sp, POS.door, 'leave');

    sp.look.carry = false;
    sp.say = { text: 'Để lại xưởng nhé!', until: G.time + 2.5 };
    G.save();
    G.log('redoOffer', { order: o.id, zones: [...ids].join('|') });
    G.ui.toast('Đã giữ đơn #' + o.id + ' tại xưởng. Sửa lại từ sáng ngày ' + day + '.');
    Shop.panel();
  }
  function snapshotRedo(o) {
    return JSON.stringify({ ...o, before: null, after: null }, (key, v) => {
      if (key === 'meshTmp') return undefined;
      if (v instanceof HTMLCanvasElement) return { png: v.toDataURL(), width: v.width, height: v.height };
      return v;
    });
  }
  G.keepRedoProgress = o => {
    const record = G.state.redos?.find(r => r.id === o.id);
    if (!record) return;
    record.saved = snapshotRedo(o);
    record.resuming = true;
    G.save();
  };
  function removeRedo(o) {
    if (o.returnKind === 'redo') G.state.redos = G.state.redos.filter(r => r.id !== o.id);
  }
  function reviveOrder(saved) {
    const o = JSON.parse(saved, (key, v) => {
      if (!v?.png) return v;
      const canvas = A.makeCanvas(v.width, v.height), image = new Image();
      image.onload = () => canvas.getContext('2d').drawImage(image, 0, 0);
      image.src = v.png;
      return canvas;
    });
    o.customer = CUSTOMERS.find(c => c.name === o.customer.name) || o.customer;
    o.inst.zones.forEach(G.reviveZone);
    return o;
  }
  // customers who come back tomorrow and parcels kept overnight are part of the save
  G.packCarry = () => { G.state.carry = G.carry.map(c => ({ kind: c.kind, ids: c.ids, text: c.text, status: c.status, saved: snapshotRedo(c.o) })); };
  G.unpackCarry = s => (s.carry || []).map(c => {
    const o = reviveOrder(c.saved); orderSeq = Math.max(orderSeq, o.id);
    const out = { kind: c.kind, ids: c.ids || [], text: c.text, status: c.status, o };
    if (c.kind === 'parcel') out.sp = { order: o, ...POS.counter, look: { ...CUSTOMERS[0].look, shirt: '#16867b', pants: '#22394b' }, state: 'parcel', alpha: 0, t: 0, seat: -1 };
    return out;
  });
  // orders already finished today do not come again when the page is reloaded
  G.settled = o => !!(G.state.settled && G.state.settled.day === G.state.day && G.state.settled.keys.includes(o.key));
  const settle = o => { const s = G.state; if (!o.key) return; if (!s.settled || s.settled.day !== s.day) s.settled = { day: s.day, keys: [] }; s.settled.keys.push(o.key); };
  G.restoreRedos = ds => {
    for (const record of G.state.redos || []) {
      if (record.day > G.state.day || ds.orders.some(o => o.id === record.id && o.returnKind === 'redo')) continue;
      const o = reviveOrder(record.saved);
      const redo = o.inst.zones.filter(z => record.ids.includes(z.id));
      if (!record.resuming) redo.forEach(z => { G.resetZone(z); z.found = true; });
      Object.assign(o, { key: 'r' + o.id, returnKind: 'redo', overnight: true, resetLabels: redo.map(z => z.label),
        status: record.resuming ? o.status : 'accepted', quality: record.resuming ? o.quality : 0, req: null, asked: true,
        packStep: record.resuming ? o.packStep : 0, folds: record.resuming ? o.folds : 0,
        taped: record.resuming ? o.taped : 0, warned: false, dueDay: record.day + 1 });
      const look = o.courier ? { ...CUSTOMERS[0].look, shirt: '#16867b', pants: '#22394b' } : { ...o.customer.look };
      ds.orders.unshift(o);
      ds.next++;
      ds.sprites.push({ order: o, ...POS.counter, look, state: o.courier ? 'parcel' : 'held', alpha: 0, t: 0, seat: -1 });
    }
  };
  function openOrder(sp) {
    const o = sp.order, c = o.customer, plain = !o.sau && !o.reporter;
    if (o.returnKind) return openReturn(sp);
    o.before = o.before || G.snapshot(o.inst);
    const text = o.asked ? o.wishes.map(w => w.clarify || w.text).join(' ') + ' Vậy được không?' : `${plain ? greeting(o) + ' ' : ''}${o.text} ${o.wishes.map(w => w.text).join(' ')}`;
    const opts = [{ id: 'oYes', label: 'Được, cứ để tiệm lo!', cls: 'primary', fn: () => accept(sp) }];
    if (!o.asked && o.wishes.some(w => w.clarify)) opts.push({ id: 'oAsk', label: 'Ý bạn là sao?', fn: () => { o.asked = true; o.wishes.forEach(w => G.journal.learnWish(WISH_BY_ID[w.id])); G.log('ask', { order: o.id }); openOrder(sp); } });
    opts.push({ id: 'oNo', label: 'Xin lỗi, tiệm không nhận', fn: () => decline(sp) });
    G.dialog.open({ name: c.name, role: c.role, look: { ...c.look, mood: 'neutral' }, pitch: PITCH[c.name], text, extra: (o.courier ? '<b>📦 Đơn gửi đến · Đóng gói trước khi trả</b>' : '') + orderCard(o), options: opts });
  }
  function accept(sp) {
    const o = sp.order; G.dialog.close();
    o.status = 'accepted'; sp.look.carry = false;
    if (o.courier) {
      sp.state = 'parcel';
      sp.alpha = 0;
    } else {
      sp.seat = freeSeat(); go(sp, seatPos(sp.seat), 'toSeat');
    }
    if (o.req === 'rush') o.deadline = G.dayState.elapsed + 240;
    o.wishes.forEach(w => G.journal.note(o.customer.name, w.id));
    if (!o.courier) sp.say = { text: 'Cảm ơn nha! Mình ngồi đợi bên kia.', until: G.time + 2.5 };
    G.log('accept', { order: o.id, item: o.type, req: o.req || '', wishes: o.wishes.map(w => w.id).join('|'), asked: o.asked ? 1 : 0 });
    if (o.courier) G.ui.toast('Đã nhận kiện hàng. Sửa ở bàn rồi bấm Đóng gói trong Việc hôm nay.');
    else G.tutorial('accept', 'Lời dặn của khách được ghi trên <b>phiếu sửa chữa</b>. Bấm vào <b>Bàn làm việc</b> để bắt đầu, hoặc đợi nhận thêm khách.');
    G.dayState.spawnT = Math.max(G.dayState.spawnT, 1.4);
    Shop.panel();
  }
  function decline(sp) {
    const o = sp.order; G.dialog.close(); settle(o);
    o.status = 'declined'; go(sp, POS.door, 'leave'); sp.look.mood = 'sad';
    sp.say = { text: 'Tiếc ghê... thôi mình đi tiệm khác vậy.', until: G.time + 2.5 };
    G.state.rep = Math.max(0, G.state.rep - 0.05); G.hud.render(); G.save();
  }
  function packOrder(sp) {
    const o = sp.order;
    if (sp.state !== 'parcel' || o.status !== 'ready') return;
    if (atCounter()) { G.ui.toast('Gọi shipper khi quầy trống.'); return; }
    G.openPacking(o, () => { G.ui.closeModal(); Shop.panel(); }, () => {
      if (sp.state !== 'parcel' || o.status !== 'ready') return;
      if (atCounter()) { G.ui.toast('Quầy đang bận. Hãy giao dịch xong rồi gọi shipper.', 'warn'); return; }
      G.ui.closeModal();
      sp.wait = 1.5;
      go(sp, POS.counter, 'toPickup');
      G.ui.toast('Đã gọi shipper. Bấm vào shipper ở quầy để giao kiện hàng.');
      Shop.panel();
    });
  }
  function openPickup(sp) {
    const o = sp.order, c = o.customer;
    const ba = o.before && o.after ? `<div class="ba"><figure><img src="${o.before}"><figcaption>Trước</figcaption></figure><figure><img src="${o.after}"><figcaption>Sau</figcaption></figure></div>` : '';
    G.dialog.open({ name: c.name, role: c.role, look: { ...c.look, mood: 'neutral' }, pitch: PITCH[c.name], text: o.courier ? 'Mình nhận được ảnh rồi. Giao kiện hàng cho shipper giúp mình nhé!' : 'Xong rồi hả? Đưa mình xem thử nào...', extra: ba, options: [{ id: 'pLook', label: o.courier ? 'Xác nhận với khách' : 'Mời bạn xem', cls: 'primary', fn: () => reveal(sp) }] });
  }
  function reveal(sp) {
    if (sp.order.advised) {
      const o = sp.order, c = o.customer, fee = G.parts.FEE; sp.look.mood = 'happy';
      G.dialog.open({ name: c.name, role: c.role, look: { ...c.look, mood: 'happy' }, pitch: PITCH[c.name], text: 'Vậy à... tiếc thật, nhưng cảm ơn tiệm đã nói thật. Nhiều chỗ cứ nhận rồi làm qua loa, mình mất tiền oan. Lần sau có gì mình lại mang tới đây!', extra: `<div class="paygrid sm"><div><small>Công kiểm tra</small><b>${G.money(fee)}</b></div><div><small>Uy tín</small><b class="up">+0,2</b></div></div><p class="reqnote">Nói thật với khách: mất đơn hôm nay, được lòng tin lâu dài.</p>`, options: [{ id: 'pOk', label: 'Cảm ơn bạn đã thông cảm', cls: 'primary', fn: () => pay2(sp, fee, 0, 0.2, 80, 0) }] });
      return;
    }
    const o = sp.order, c = o.customer, q = o.quality, res = wishResults(o), fails = res.filter(x => !x.ok);
    res.forEach(x => G.journal.learnWish(WISH_BY_ID[x.w.id]));
    let mult = 1, notes = [];
    if (o.req === 'rush') { const late = o.doneAt > o.deadline; mult *= late ? 0.75 : 1.2; notes.push(late ? 'Giao trễ hạn gấp: -25%' : 'Kịp hạn gấp: +20%'); }
    if (o.req === 'picky') { const k = q >= 90 ? 1.25 : q < 75 ? 0.7 : 1; mult *= k; notes.push(k > 1 ? 'Khách khó tính rất ưng: +25%' : k < 1 ? 'Khách khó tính không ưng: -30%' : 'Khách khó tính tạm chấp nhận'); }
    if (fails.length) { mult *= 1 - 0.25 * fails.length; notes.push(`Sai ý khách ${fails.length} lần: -${25 * fails.length}%`); }
    const ex = G.career.extra(o); if (ex.fails) mult *= Math.max(0.2, 1 - 0.2 * ex.fails); notes.push(...ex.notes);
    if (o.req === 'vip' && q >= 85) notes.push('Khách VIP rất ưng: trả gấp rưỡi');
    if (G.career.level()) notes.push(`Danh hiệu ${G.career.title()}: +${5 * G.career.level()}% tiền công`);
    const ev = G.events.pay(o); mult *= ev.mult; if (ev.note) notes.push(ev.note);
    if (o.returnKind === 'redo') { mult *= 0.8; notes.push('Sửa lại theo hẹn: 80% tiền công'); }
    let pay = Math.round((o.base * (0.2 + 0.8 * (q / 100)) * mult * G.career.payMult(o)) / 1000) * 1000;
    let tip = q >= 85 && !fails.length && !ex.fails && !o.returnKind ? Math.round((o.base * 0.15 * (G.has('coffee') ? 2 : 1) * ev.tip) / 1000) * 1000 : 0;
    if (ev.gift && q >= 75 && !fails.length && !ex.fails) { tip += ev.gift; notes.push('Lì xì đầu năm: ' + G.money(ev.gift)); }
    if (o.returnKind === 'complaint' || o.returnKind === 'conseq') { pay = 0; notes.push('Khách đã thanh toán hôm trước'); }
    let rep = fails.length ? -0.1 * fails.length + (q >= 85 ? 0.1 : 0) : q >= 85 ? 0.25 : q >= 65 ? 0.08 : q >= 45 ? -0.05 : -0.2;
    if (o.returnKind) rep = !fails.length && q >= 75 ? (o.returnKind === 'complaint' ? 0.1 : 0.15) : -0.15;
    rep -= 0.1 * ex.fails;
    const nf = fails.length + ex.fails, mood = !nf && q >= 85 ? 'happy' : nf >= 2 || q < 50 ? 'angry' : nf || q < 70 ? 'sad' : 'neutral';
    const HAPPY = ['Ủa, đây là đồ của mình thiệt hả? Đẹp quá trời!', 'Mình phải chụp gửi cả nhà coi mới được.', 'Từ nay hư gì mình cũng đem ra đây.', 'Khéo dữ vậy trời! Mình nhìn mãi không ra chỗ hư.', 'Trời ơi, đúng y như mình tưởng tượng luôn! Gửi thêm tiền bồi dưỡng nhé.', 'Đỉnh thật sự! Mình sẽ giới thiệu bạn bè tới tiệm.', 'Ôi, như mới mua về vậy! Cảm ơn tiệm nhiều lắm.'];
    let text = fails.length ? fails.map(f => WISH_BY_ID[f.w.id].fail).join(' ') + (q >= 75 ? ' Nhưng phải công nhận tay nghề tốt.' : '') : mood === 'happy' ? G.pick(HAPPY) : q >= 65 ? 'Ừm, sửa ổn đó, cảm ơn nha.' : 'Hơi tiếc... chưa được như mình mong đợi.';
    if (ex.texts.length) text = ex.texts.join(' ') + ' ' + (nf === ex.fails && !fails.length && q >= 75 ? 'Còn lại thì tay nghề tốt đó.' : text);
    const nice = !nf && q >= 75, kv = nice ? G.discover.pickup(o) : null; // something found inside comes up when the item is handed over
    if (nice && !(kv && !o.sau)) text += ' ' + o.story;
    if (kv) { text += ' ' + kv.text; rep += kv.rep; notes.push(kv.note); }
    if (o.returnKind && !fails.length && q >= 75) text = 'Lần này thì ưng rồi! Cảm ơn tiệm đã chịu trách nhiệm tới nơi tới chốn.';
    sp.look.mood = mood;
    const chips = `<div class="paygrid sm"><div><small>Tay nghề</small><b>${G.grade(q)}</b></div><div><small>Đúng ý</small><b class="${fails.length ? 'down' : 'up'}">${res.length ? (res.length - fails.length) + "/" + res.length : "—"}</b></div><div><small>Tiền công</small><b>${G.money(pay)}</b></div><div><small>Tiền boa</small><b>${tip ? G.money(tip) : '—'}</b></div></div>${notes.length ? `<p class="reqnote">${notes.join(' · ')}</p>` : ''}`;
    const keep = !o.returnKind && (nf > 0 || q < 70);
    const action = keep
      ? { id: 'pOk', label: 'Giữ đồ tại xưởng · Sửa lại ngày mai', cls: 'primary', fn: () => holdForRepair(sp, fails, ex) }
      : { id: 'pOk', label: 'Cảm ơn quý khách!', cls: 'primary', fn: () => pay2(sp, pay, tip, rep, q, nf) };
    G.dialog.open({ name: c.name, role: c.role, look: { ...c.look, mood }, pitch: PITCH[c.name],
      text: keep ? text + ' Tiệm giữ lại sửa giúp mình nhé.' : text,
      extra: keep ? '<div class="dcard">Chưa thanh toán · Sửa lại tại xưởng từ sáng mai. Nhận 80% tiền công khi giao.</div>' : chips,
      options: [action] });
    if (mood === 'happy') G.sfx.success(); else if (mood !== 'neutral') G.sfx.fail();
  }
  function pay2(sp, pay, tip, rep, q, failCount) {
    G.dialog.close();
    const o = sp.order, s = G.state, ds = G.dayState, m = memOf(o.customer.name);
    if (rep > 0) rep *= Math.max(0.08, (5 - s.rep) / 3) * (G.has('cat') ? 1.5 : 1);
    s.money += pay + tip; s.rep = G.clamp(s.rep + rep, 0, 5); s.stats.jobs++; s.stats.totalQ += q; s.stats.earned += pay + tip;
    ds.earned += pay + tip; ds.served++; ds.qsum += q; ds.clock = Math.min(18, ds.clock + 0.15);
    m.visits++; m.lastQ = q; m.lastItem = o.inst.name; m.lastMet = failCount === 0; G.journal.addStory(o);
    removeRedo(o); settle(o);
    o.status = 'done'; o.pay = pay + tip; go(sp, POS.door, 'leave');
    G.career.onPickup(o, q, failCount);
    if (o.courier) { sp.look.carry = true; sp.say = { text: 'Đã nhận kiện hàng!', until: G.time + 2 }; }
    else sp.say = { text: sp.look.mood === 'happy' ? 'Hẹn gặp lại tiệm nha!' : sp.look.mood === 'neutral' ? 'Cảm ơn, chào nhé.' : 'Thôi, chào...', until: G.time + 2.5 };
    G.log('pickup', { order: o.id, item: o.type, req: o.req || '', quality: q, wishFails: failCount, pay: pay + tip, rep: +rep.toFixed(2) });
    G.sfx.cash(); G.ui.float('+' + G.money(pay + tip), 760, 360); G.hud.render(); G.save(); Shop.panel();
  }
  function openStore(tab = 0) {
    const s = G.state;
    const tabs = ['Dung dịch & keo', 'Chỉ may', 'Nhựa in 3D', 'Nâng cấp tiệm'].concat(s.dressUnlocked ? ['Đồ đánh giày'] : []);
    let body = '';
    if (tab === 0) body = STORE.map(g => `<h4>${g.cat}</h4>` + g.list.map(it => `<div class="srow"><div><b>${it.name}</b><small>${it.desc} · đang có ${s.supplies[it.key] || 0}</small></div><span class="price">${G.money(it.price)}<small> / ${it.qty} lần</small></span><button class="primary sm" data-buy="${it.key}" ${s.money < it.price ? 'disabled' : ''}>Mua</button></div>`).join('')).join('');
    if (tab === 1) body = Object.entries(G.THREADS).map(([k, v]) => { const own = s.threads.includes(k); return `<div class="srow"><span class="sw big" style="background:${v.hex}"></span><div><b>Chỉ ${v.name}</b><small>${own ? 'Đã có' : 'Một cuộn dùng mãi'}</small></div><span class="price">${own ? '' : G.money(20000)}</span>${own ? '<span class="owned">✓</span>' : `<button class="primary sm" data-thr="${k}" ${s.money < 20000 ? 'disabled' : ''}>Mua</button>`}</div>`; }).join('');
    if (tab === 2) body = Object.entries(G.FILAMENTS).map(([k, v]) => { const own = s.filaments.includes(k); return `<div class="srow"><span class="sw big" style="background:${v.hex}"></span><div><b>Nhựa PLA ${v.name}</b><small>${own ? 'Đã có' : 'Một cuộn 1kg'}</small></div><span class="price">${own ? '' : G.money(35000)}</span>${own ? '<span class="owned">✓</span>' : `<button class="primary sm" data-fil="${k}" ${s.money < 35000 ? 'disabled' : ''}>Mua</button>`}</div>`; }).join('');
    if (tab === 4) body = G.dress.storeHtml(s);
    if (tab === 3) body = UPGRADES.map(u => { const own = G.has(u.key); return `<div class="srow"><div><b>${u.name}</b><small>${u.desc}</small></div><span class="price">${own ? '' : G.money(u.price)}</span>${own ? '<span class="owned">✓ Đã lắp</span>' : `<button class="primary sm" data-upg="${u.key}" ${s.money < u.price ? 'disabled' : ''}>Mua</button>`}</div>`; }).join('') + `<p class="muted small">Tiền thuê mặt bằng & điện nước hôm nay: <b>${G.money(G.rent(s.day))}</b>, trừ khi đóng cửa.</p>`;
    const m = G.ui.modal(`<div class="storeh"><h2>Kệ vật tư</h2><span class="wallet">${G.money(s.money)}</span></div><div class="tabs">${tabs.map((t, i) => `<button class="tab ${i === tab ? 'active' : ''}" data-tab="${i}">${t}</button>`).join('')}</div><div class="slist">${body}</div><div class="row"><button class="primary" id="sClose">Đóng</button></div>`, 'wide');
    m.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => openStore(+b.dataset.tab)));
    m.querySelector('#sClose').onclick = () => G.ui.closeModal();
    const buy = (price, fn, what = '') => { if (s.money < price) return; s.money -= price; if (G.dayState) G.dayState.spent += price; fn(); G.log('buy', { what, price }); G.sfx.cash(); G.save(); G.hud.render(); openStore(tab); };
    m.querySelectorAll('[data-dbuy]').forEach(b => (b.onclick = () => { const it = G.dress.storeItem(b.dataset.dbuy); buy(it.price, () => G.dress.give(it), it.key); }));
    m.querySelectorAll('[data-upg]').forEach(b => (b.onclick = () => { const u = UPGRADES.find(q => q.key === b.dataset.upg); buy(u.price, () => (s.upg[u.key] = 1), u.key); }));
    m.querySelectorAll('[data-buy]').forEach(b => (b.onclick = () => { const it = STORE.flatMap(g => g.list).find(q => q.key === b.dataset.buy); buy(it.price, () => (s.supplies[it.key] = (s.supplies[it.key] || 0) + it.qty)); }));
    m.querySelectorAll('[data-thr]').forEach(b => (b.onclick = () => buy(20000, () => s.threads.push(b.dataset.thr))));
    m.querySelectorAll('[data-fil]').forEach(b => (b.onclick = () => buy(35000, () => s.filaments.push(b.dataset.fil))));
  }
  function openBoard() {
    const ds = G.dayState, list = ds.orders.filter(o => o.status !== 'new' && o.status !== 'arriving');
    const label = { inbound: 'Chờ shipper giao đến', returned: 'Quá hạn · đã hoàn hàng', accepted: 'Đang chờ sửa', ready: 'Đã xong, chờ khách', done: 'Đã giao', declined: 'Đã từ chối', carried: 'Hẹn sửa lại ngày mai' };
    const m = G.ui.modal(`<h2>Bảng đơn hàng · ngày ${G.state.day}</h2>${list.length ? `<div class="slist">${list.map(o => `<div class="srow"><div><b>#${o.id} · ${o.inst.name}</b><small>${o.customer.name} · ${o.returnKind === "redo" ? "Sửa lại: " + o.resetLabels.join(", ") + " · " : ""}${o.courier && o.status === 'ready' ? 'Chờ gửi trả' : label[o.status] || ''}${o.quality ? ' · ' + G.grade(o.quality) : ''}</small></div>${o.status === 'accepted' ? `<button class="primary sm" data-go="${o.id}">Sửa</button>` : ''}</div>`).join('')}</div>` : '<p class="muted">Chưa nhận đơn nào hôm nay.</p>'}<div class="row"><button id="bClose">Đóng</button></div>`);
    m.querySelector('#bClose').onclick = () => G.ui.closeModal();
    m.querySelectorAll('[data-go]').forEach(b => (b.onclick = () => { const o = ds.orders.find(q => q.id === +b.dataset.go); G.ui.closeModal(); G.transition(() => G.setScene(G.Bench, { order: o })); }));
  }
  function goBench() {
    const ds = G.dayState, list = ds.orders.filter(o => o.status === 'accepted');
    const parcel = ds.sprites.find(sp => sp.state === 'parcel' && sp.order.status === 'ready');
    if (parcel && !list.length) return packOrder(parcel);
    if (!list.length) { G.ui.toast(ds.orders.some(o => o.status === 'ready') ? 'Các món đã sửa xong, chờ khách ra nhận.' : 'Chưa có đơn nào. Hãy nhận đơn ở quầy trước.'); return; }
    if (list.length === 1) { G.transition(() => G.setScene(G.Bench, { order: list[0] })); return; }
    const m = G.ui.modal(`<h2>Chọn món để sửa</h2><div class="slist">${list.map(o => `<div class="srow"><div><b>${o.inst.name}</b><small>${o.customer.name} · ${o.inst.zones.filter(z => z.done).length}/${o.inst.zones.length} việc</small></div><button class="primary sm" data-go="${o.id}">Sửa</button></div>`).join('')}</div><div class="row"><button id="bClose">Đóng</button></div>`);
    m.querySelector('#bClose').onclick = () => G.ui.closeModal();
    m.querySelectorAll('[data-go]').forEach(b => (b.onclick = () => { const o = list.find(q => q.id === +b.dataset.go); G.ui.closeModal(); G.transition(() => G.setScene(G.Bench, { order: o })); }));
  }
  function endDay() {
    const ds = G.dayState, s = G.state; ds.ended = true;
    const avg = ds.served ? Math.round(ds.qsum / ds.served) : 0, rent = G.rent(s.day);
    s.money -= rent;
    const net = ds.earned - ds.spent - rent - (ds.returnFees || 0);
    const parcels = G.carry.filter(c => c.kind === 'parcel');
    const visitors = G.carry.length - parcels.length;
    const redoCount = (s.redos || []).length;
    G.log('dayEnd', { served: ds.served, avgQ: avg, earned: ds.earned, spent: ds.spent, returnFees: ds.returnFees || 0, rent, net, money: s.money, rep: +s.rep.toFixed(2), playSeconds: Math.round(ds.elapsed) });
    const m = G.ui.modal(`<h2>Đóng cửa · ngày ${s.day}</h2><div class="paygrid"><div><small>Đơn đã giao</small><b>${ds.served}</b></div><div><small>Chất lượng TB</small><b>${avg ? G.grade(avg) : '—'}</b></div><div><small>Uy tín</small><b>${s.rep.toFixed(1)} ★</b></div><div><small>Thời gian</small><b>${Math.floor(ds.elapsed / 60)}:${String(Math.round(ds.elapsed % 60)).padStart(2, '0')}</b></div></div>
      <table class="ledger"><tr><td>Tiền công & tiền boa</td><td class="up">+${G.money(ds.earned)}</td></tr><tr><td>Mua vật tư & nâng cấp</td><td class="down">-${G.money(ds.spent)}</td></tr>${ds.returnFees ? `<tr><td>Phí hoàn đơn quá hạn</td><td class="down">-${G.money(ds.returnFees)}</td></tr>` : ""}<tr><td>Tiền thuê mặt bằng, điện nước</td><td class="down">-${G.money(rent)}</td></tr><tr class="tot"><td>Lãi trong ngày</td><td class="${net >= 0 ? 'up' : 'down'}">${net >= 0 ? '+' : ''}${G.money(net)}</td></tr><tr><td>Tiền trong két</td><td><b>${G.money(s.money)}</b></td></tr></table>${G.has('deed') ? '' : `<div class="goal"><span>Mục tiêu: mua đứt mặt bằng</span><i><i style="width:${G.clamp(s.money / GOAL * 100, 1, 100)}%"></i></i><b>${G.money(Math.max(0, s.money))} / ${G.money(GOAL)}</b></div>`}
      ${redoCount ? `<p class="reqnote">Giữ tại xưởng: ${redoCount} đơn sửa lại. Xem ở Đơn sửa vào sáng mai.</p>` : ""}${parcels.map(({o}) => `<p class="reqnote">📦 #${o.id} · ${o.inst.name} giữ tại xưởng. Hạn gọi shipper ${dueText(o)}.</p>`).join("")}${visitors ? `<p class="reqnote">Ngày mai có ${visitors} khách quay lại để tiệm sửa lại đồ.</p>` : ''}<p class="muted">${s.money < 0 ? '<b>Tiệm đang âm tiền!</b> Hãy làm thật kỹ để được tiền boa, và cân nhắc trước khi mua vật tư.' : 'Ngày mai khách sẽ mang tới đồ khó hơn, có khách còn yêu cầu đặc biệt. Nhớ xem <b>kho vật tư</b> và đặt hàng trên laptop trước, hàng cần thời gian giao.'}</p><div class="row"><button class="primary" id="dNext">Sang ngày mới</button></div>`, 'wide');
    m.querySelector('#dNext').onclick = () => { G.ui.closeModal(); s.day++; G.packCarry(); G.save(); G.transition(() => { G.startDay(); G.setScene(Shop); }); };
  }

  // ---------- scene ----------
  const Shop = (G.Shop = {
    leave: sp => go(sp, POS.door, 'leave'),
    doorT: 0, hover: null, motes: [],
    enter() {
      if (!G.dayState) G.startDay();
      G.hud.show(true);
      this.hover = null;
      if (!this.motes.length) for (let i = 0; i < 26; i++) this.motes.push({ x: 260 + Math.random() * 300, y: 330 + Math.random() * 360, s: Math.random() * 6 });
      this.panel();
      G.tutorial('shop', 'Chào mừng tới <b>Xưởng Nhỏ</b>! Khách sẽ tới quầy ngay. Bạn có thể nhận tối đa 3 món cùng lúc rồi sửa món nào trước cũng được.');
      if (G.state.dressUnlocked) G.tutorial('dress', '<b>Mở khóa Góc đánh giày!</b> Từ nay có khách mang giày âu tới. Nhà cung cấp tặng bộ đồ nghề khởi đầu, xem ở <b>kho vật tư</b>, kệ Đồ đánh giày.');
    },
    panel() {
      G.ui.clear();
      const ds = G.dayState, act = ds.orders.filter(o => ['accepted', 'ready'].includes(o.status));
      const timer = o => { if (o.courier && ds.sprites.some(sp => sp.order === o && sp.state === 'parcel')) return `<span class="rush ${o.dueDay === G.state.day ? 'hot' : ''}">Hạn ${dueText(o)}</span>`; if (o.req !== 'rush' || o.status !== 'accepted') return ''; const left = Math.max(0, Math.round(o.deadline - ds.elapsed)); return `<span class="rush ${left < 60 ? 'hot' : ''}">⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span>`; };
      const low = G.supply.low().length;
      const today = G.ui.add(`<div class="panel today"><small>VIỆC HÔM NAY · ${G.career ? G.career.fmtClock(ds.clock) + ' · đóng cửa 18:00' : 'tiền thuê ' + G.money(G.rent(G.state.day))}</small>${act.length ? act.map(o => `<div class="trow"><span class="dot ${o.status}"></span>${o.courier ? "📦 " : ""}${o.inst.name}${o.req ? `<span class="rtag">${REQS[o.req].name}</span>` : ''}${timer(o)}<em>${o.status === 'ready' ? 'xong · ' + G.grade(o.quality) : o.inst.zones.filter(z => z.done).length + '/' + o.inst.zones.length}</em></div>`).join('') : '<div class="trow muted">Chưa có đơn</div>'}<div class="trow muted">Đang nhận ${act.filter(o => !o.own).length}/${MAX_JOBS} · Khách còn lại: ${ds.orders.length - ds.next}</div><div class="tbtns"><button id="dayStock">Kho vật tư${low ? ` <i class="cnt">${low}</i>` : ''}</button><button id="dayOrders">Đơn sửa</button></div></div>`);
      today.querySelector('#dayStock').onclick = () => G.supply.openStorage();
      today.querySelector('#dayOrders').onclick = openBoard;
      onlineButton(today, ds);
      const parcel = ds.sprites.find(sp => sp.state === 'parcel' && sp.order.status === 'ready');
      if (parcel && !atCounter()) {
        const button = document.createElement('button');
        button.id = 'packOrder';
        button.className = 'primary';
        button.textContent = parcel.order.packStep === 4 ? 'Trả đơn hàng' : 'Đóng gói';
        button.onclick = () => packOrder(parcel);
        today.append(button);
      }
    },
    update(dt) {
      const ds = G.dayState; if (!ds) return;
      this.doorT = Math.max(0, this.doorT - dt);
      ds.elapsed += dt;
      this.panelT = (this.panelT || 0) + dt; if (this.panelT > 1 && ds.orders.some(o => o.req === 'rush' && o.status === 'accepted')) { this.panelT = 0; this.panel(); }
      ds.clock = Math.min(18, ds.clock + dt / 108);
      G.checkParcel(ds);
      ds.spawnT -= dt;
      if (ds.online?.status === 'inbound' && !G.ui.modalOpen && counterClear() && !G.dialog.isOpen && ds.clock < 18) {
        spawnCustomer(ds.online);
        this.panel();
      }
      // a customer whose item is ready comes to the counter first
      if (!G.ui.modalOpen && counterClear()) { const r = ds.sprites.find(s => ['seated', 'held'].includes(s.state) && s.order.status === 'ready'); if (r) { go(r, POS.counter, 'toPickup'); r.seat = -1; this.panel(); } }
      // then the next walk-in, one at the counter at a time and at most three jobs in the shop
      if (ds.clock < 18 && ds.spawnT <= 0 && ds.next < ds.orders.length && active() < MAX_JOBS && counterClear() && !ds.sprites.some(s => s.order.status === 'ready' && s.state !== 'parcel')) { spawnCustomer(ds.orders[ds.next++]); ds.spawnT = 2.5; this.panel(); }
      for (let i = ds.sprites.length - 1; i >= 0; i--) {
        const s = ds.sprites[i]; s.t += dt; if (s.bounce > 0) s.bounce = Math.max(0, s.bounce - dt);
        if (s.state === 'leave') {
          s.lt += dt;
          if (s.lt > 0.8) { if (!s.doorDone) { s.doorDone = true; this.doorT = 1.2; G.sfx.bell(); } s.alpha = Math.max(0, s.alpha - dt * FADE * 0.8); }
          if (s.lt > 0.8 && s.alpha <= 0) { ds.sprites.splice(i, 1); ds.spawnT = Math.min(ds.spawnT, 0.7); this.panel(); }
          continue;
        }
        if (s.to) {
          if (s.wait > 0) { s.wait -= dt; continue; }
          if (s.moving) { s.alpha = Math.max(0, s.alpha - dt * FADE); if (s.alpha > 0) continue; s.moving = false; s.x = s.to.x; s.foot = s.to.foot; s.sc = s.to.sc; }
          s.alpha = Math.min(1, s.alpha + dt * FADE); if (s.alpha < 1) continue;
          s.bounce = 0.55;
          {
            s.to = null;
            if (s.state === 'enter') { s.state = 'counter'; if (s.order.online) G.ui.toast('Shipper đã tới. Bấm vào shipper để nhận đơn online.'); else G.tutorial('first', 'Khách đang chờ ở quầy. <b>Bấm vào khách</b> để xem yêu cầu sửa chữa.'); }
            else if (s.state === 'toSeat') s.state = 'seated';
            else if (s.state === 'toPickup') { s.state = 'pickup'; if (s.order.courier) { G.sfx.bell(); this.panel(); } }
          }
        }
      }
      if (!ds.ended && ds.next >= ds.orders.length && !ds.sprites.length &&
          ds.orders.every(o => ['done', 'declined', 'carried'].includes(o.status)) && !G.ui.modalOpen && !G.dialog.isOpen) {
        if (ds.online?.status !== 'offer') endDay();
        else if (!ds.remindedOnline && ds.clock < 18) {
          ds.remindedOnline = true;
          G.openOnline();
        }
      }
      this.motes.forEach(m => { m.y -= dt * 6; m.x += Math.sin(G.time + m.s) * dt * 4; if (m.y < 320) m.y = 690; });
    },
    hit(x, y) {
      const ds = G.dayState, on = h => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h;
      for (const k of ['laptop', 'journal']) if (on(HOT[k])) return { kind: k }; // they stand on the counter, in front of the waiting bench
      for (const s of ds.sprites) {
        if (s.alpha < 0.6 || !['counter', 'pickup', 'seated'].includes(s.state)) continue;
        const seated = s.state === 'seated', top = s.foot - (seated ? 326 : 360) * s.sc, bot = Math.min(seated ? s.foot : s.foot - 100 * s.sc, CT.top + 20);
        if (Math.abs(x - s.x) < 58 * s.sc && y > top && y < bot) return { kind: 'cust', s };
      }
      for (const [k, h] of Object.entries(HOT)) if (x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) return { kind: k };
      return null;
    },
    move(x, y) { this.hover = this.hit(x, y); G.cursor(this.hover ? 'pointer' : 'default'); },
    down(x, y) {
      if (G.dialog.isOpen) return;
      const h = this.hit(x, y); if (!h) return;
      if (h.kind === 'cust') {
        if (h.s.state === 'counter' && h.s.order.online) accept(h.s);
        else if (h.s.state === 'counter') openOrder(h.s);
        else if (h.s.state === 'pickup') openPickup(h.s);
        else if (h.s.order.status === 'accepted') G.ui.toast(`${h.s.order.customer.name} đang chờ bạn sửa ${h.s.order.inst.name.toLowerCase()}.`);
      } else if (h.kind === 'bench') goBench();
      else if (h.kind === 'shelf') G.supply.openStorage();
      else if (h.kind === 'board') openBoard();
      else if (h.kind === 'journal') G.journal.open(0);
      else if (h.kind === 'laptop') G.supply.openLaptop();
      else if (h.kind === 'wall') G.career.openWall();
      else if (h.kind === 'clock') G.discover.clock();
      else if (h.kind === 'drawer') G.discover.drawer();
      else if (h.kind === 'show') G.events.openShelf();
    },
    draw(c) {
      const ds = G.dayState, rb = bakes.room;
      // the room only needs a fresh drawing when the door moves, or four times a second for the clock, board and clouds
      baked(c, 'room', x => drawRoom(x, ds), !rb || rb.ds !== ds || this.doorT > 0 || this.wasOpen || G.time - rb.t > 0.25);
      bakes.room.ds = ds; this.wasOpen = this.doorT > 0;
      if (G.career) G.career.drawFx(c);
      const sprites = ds ? ds.sprites.filter(s => s.alpha > 0) : [];
      // fading customers are drawn on their own layer first, so overlapping shapes don't show through each other
      const person = (s, pose) => {
        // rise in from below while fading in, then a small damped bob (down, up, settle)
        const k = s.bounce > 0 ? 1 - s.bounce / 0.55 : 1, bob = s.bounce > 0 ? Math.sin(k * Math.PI * 2) * 9 * (1 - k) : 0;
        const draw = cx => A.person(cx, s.x, s.foot + ((1 - s.alpha) * 34 + bob) * s.sc, s.look, pose, s.t, s.sc * (0.96 + 0.04 * s.alpha));
        if (s.alpha >= 1) return draw(c);
        const W = c.canvas.width, H = c.canvas.height;
        if (!Shop.layer || Shop.layer.width !== W || Shop.layer.height !== H) Shop.layer = A.makeCanvas(W, H);
        const lx = Shop.layer.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.setTransform(c.getTransform()); draw(lx);
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = s.alpha; c.drawImage(Shop.layer, 0, 0); c.restore();
      };
      // seated (behind bench seat front)
      // bench seat first, then the seated customer on top of it (front view: knees come toward the viewer)
      c.fillStyle = '#7a4a2a'; A.rr(c, 190, 488, 300, 16, 4); c.fill(); c.fillStyle = '#5c3a22'; c.fillRect(198, 504, 10, 66); c.fillRect(472, 504, 10, 66);
      const sits = s => s.state === 'seated' || (s.state === 'toSeat' && !s.moving);
      sprites.filter(sits).forEach(s => person(s, 'sit'));
      // walkers / at counter
      sprites.filter(s => !sits(s)).sort((a, b) => a.foot - b.foot).forEach(s => person(s, 'stand'));
      // the counter and the vignette never change: drawn once, then reused (their shadows are costly every frame)
      baked(c, 'counter', drawCounter);
      if (G.has('cat')) drawCat(c, 552, CT.top - 2, G.time);
      sprites.forEach(s => {
        if (s.state !== 'counter' && !(s.order.courier && s.state === 'pickup')) return;
        c.save(); c.globalAlpha = s.alpha;
        if (s.order.courier) drawParcel(c, s.x + 150, s.order.id);
        else if (s.look.carry) drawBagOnCounter(c, s.x + 150);
        c.restore();
      });
      // dust motes in the light
      c.fillStyle = 'rgba(255,240,200,.5)'; this.motes.forEach(m => { A.circle(c, m.x, m.y, 1.2); c.fill(); });
      // badges & bubbles
      sprites.forEach(s => {
        const top = s.foot - (s.state === 'seated' ? 326 : 372) * s.sc, bx = s.x + 40 * s.sc;
        if (s.say && G.time < s.say.until) { A.bubble(c, s.x, top, G.voice(s.order && s.order.customer.name, s.say.text), { w: 210, size: 13 }); return; }
        if (G.dialog.isOpen) return;
        if (s.order.courier && ['counter', 'pickup'].includes(s.state)) {
          A.bubble(c, s.x, top, s.state === 'counter' ? (s.order.online ? 'Bấm nhận đơn online #' + s.order.id : 'Shipper · Có đơn gửi sửa!') : 'Shipper · Mình đến lấy hàng!', { w: 230, size: 14 });
        }
        else if (s.state === 'counter') { A.badge(c, bx + 30, top + 30, 'new', G.time); if (s.t % 8 < 4) A.bubble(c, s.x, top, G.voice(s.order && s.order.customer.name, 'Chào tiệm, sửa giúp mình món này nhé!'), { w: 220, size: 14 }); }
        else if (s.state === 'pickup') { A.badge(c, bx + 30, top + 30, 'ready', G.time); A.bubble(c, s.x, top, G.voice(s.order && s.order.customer.name, 'Đồ của mình xong chưa?'), { w: 220, size: 14 }); }
        else if (s.state === 'seated') A.badge(c, s.x, s.foot - 352 * s.sc, s.order.status === 'ready' ? 'ready' : 'wait', G.time);
      });
      // hover highlight
      if (this.hover && this.hover.kind !== 'cust') {
        const h = HOT[this.hover.kind];
        c.save(); c.strokeStyle = 'rgba(255,214,120,.95)'; c.lineWidth = 3; c.shadowColor = 'rgba(255,200,90,.9)'; c.shadowBlur = 14; A.rr(c, h.x, h.y, h.w, h.h, 12); c.stroke(); c.restore();
        c.font = `700 14px ${G.FONT}`; const w = c.measureText(h.label).width + 24, lx = h.x + h.w / 2 - w / 2;
        c.fillStyle = '#3b2a1e'; A.rr(c, lx, h.y - 34, w, 28, 14); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(h.label, h.x + h.w / 2, h.y - 20); c.textBaseline = 'alphabetic';
      }
      // vignette
      baked(c, 'vignette', v => { const vg = v.createRadialGradient(640, 380, 300, 640, 380, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(25,12,4,.42)'); v.fillStyle = vg; v.fillRect(0, 0, G.W, G.H); });
    },
  });
})();
