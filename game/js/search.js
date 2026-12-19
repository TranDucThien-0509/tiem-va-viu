/* Xưởng Nhỏ - "Tìm Nhanh": an in-game, fictional search engine on the shop laptop */
(() => {
  'use strict';
  const SR = (G.search = {});
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  const COST = 10; // in-game seconds per search

  // learn: { wish: id } | { stain: [stain, {cleaner: level}] } | { recipe: [name, rec] } | { glue: {id: level} }
  const A = [
    // ----- wishes -----
    { id: 'red', site: 'vanhoaviet.vn', title: 'Màu may mắn trong văn hóa Việt là màu gì?', keys: ['may man', 'mau may man', 'mau do', 'tet', 'hen gap'], snippet: 'Từ phong bao lì xì tới câu đối Tết, màu đỏ luôn được xem là màu của may mắn...', body: ['Trong văn hóa Việt và nhiều nước châu Á, <b>màu đỏ</b> tượng trưng cho may mắn, tài lộc và niềm vui.', 'Vì vậy khi ai đó nhờ "dùng màu may mắn", gần như chắc chắn họ muốn <b>màu đỏ</b>.'], learn: { wish: 'red' } },
    { id: 'hide', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Mẹo khâu vá không ai nhận ra', keys: ['khong ai nhan ra', 'khau kin', 'an duong chi', 'khong lo', 'cung mau vai', 'kin dao'], snippet: 'Bí quyết số một: chọn chỉ trùng màu vải nhất có thể, đi mũi nhỏ và đều...', body: ['Muốn chỗ vá "biến mất", hãy chọn <b>chỉ có màu gần nhất với màu vải</b>. Đường khâu cùng màu sẽ chìm vào nền.', 'Mẹo nhỏ: đặt cuộn chỉ lên vải dưới ánh sáng ban ngày để so màu.'], learn: { wish: 'hide' } },
    { id: 'bold', site: 'thoitrangtre.vn', title: 'Xu hướng đường may tương phản: cá tính và nổi bật', keys: ['noi bat', 'ca tinh', 'tuong phan', 'noi ban bat', 'khau noi'], snippet: 'Contrast stitching đang hot: đường chỉ khác hẳn màu vải biến chỗ vá thành điểm nhấn...', body: ['Đường may tương phản dùng <b>chỉ có màu khác hẳn màu vải</b> (ví dụ chỉ trắng hoặc đỏ trên vải xanh đậm).', 'Càng khác màu, đường khâu càng nổi bần bật.'], learn: { wish: 'bold' } },
    { id: 'white', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Đường may "tinh khôi như mây" là gì?', keys: ['tinh khoi', 'trang nhu may', 'chi trang', 'mau may'], snippet: 'Khách hay dùng chữ "tinh khôi" để chỉ màu trắng...', body: ['"Tinh khôi", "trắng như mây" đều là cách nói về <b>chỉ trắng</b>.'], learn: { wish: 'white' } },
    { id: 'orig', site: 'hoasi.vn · Góc Họa Sĩ', title: 'Pha sơn khớp đúng màu cũ của món đồ', keys: ['mau cu', 'dung mau', 'khop mau', 'mau goc', 'son lai', 'phai mau'], snippet: 'Quan sát phần màu còn nguyên, pha từng giọt nhỏ và so sánh liên tục...', body: ['Luôn so với phần <b>chưa bị phai</b> của món đồ. Thêm từng giọt một, đừng đổ nhiều cùng lúc.', 'Pha khớp rồi thì ghi công thức lại để lần sau dùng ngay.'], learn: { wish: 'orig' } },
    { id: 'sky', site: 'tudienmau.vn · Từ điển Màu Sắc', title: 'Màu bầu trời mùa thu pha như thế nào?', keys: ['bau troi', 'mua thu', 'xanh da troi', 'troi thu', 'xanh nhat'], snippet: 'Trời thu Hà Nội xanh trong và nhạt: lam pha nhiều trắng...', body: ['Màu bầu trời mùa thu là <b>xanh da trời nhạt</b>.', 'Công thức gợi ý: <b>Lam 1 : Trắng 2</b>.'], learn: { wish: 'sky', recipe: ['Bầu trời mùa thu', { blue: 1, white: 2 }] } },
    { id: 'sun', site: 'tudienmau.vn · Từ điển Màu Sắc', title: 'Màu nắng sớm: vàng tươi ấm áp', keys: ['nang som', 'vang tuoi', 'mau nang', 'binh minh'], snippet: 'Vàng tươi pha chút trắng cho cảm giác nắng mai dịu nhẹ...', body: ['"Nắng sớm" là <b>vàng tươi hơi sáng</b>.', 'Công thức gợi ý: <b>Vàng 3 : Trắng 1</b>.'], learn: { wish: 'sun', recipe: ['Nắng sớm', { yellow: 3, white: 1 }] } },
    { id: 'leaf', site: 'tudienmau.vn · Từ điển Màu Sắc', title: 'Màu lá non: xanh lá nhạt mát mắt', keys: ['la non', 'xanh la', 'mat mat', 'mau la'], snippet: 'Vàng trộn lam ra xanh lá, thêm trắng để ra sắc non tơ...', body: ['Xanh lá được tạo từ <b>vàng và lam</b>, thêm <b>trắng</b> để ra màu lá non.', 'Công thức gợi ý: <b>Vàng 2 : Lam 1 : Trắng 1</b>.'], learn: { wish: 'leaf', recipe: ['Lá non', { yellow: 2, blue: 1, white: 1 }] } },
    { id: 'same', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Thay khuy, mắt gấu giống y cái cũ', keys: ['giong y', 'giong het', 'cai con lai', 'thay nut', 'thay khuy', 'mat gau'], snippet: 'Đo cái còn lại bằng thước kẹp, đếm số lỗ, so màu...', body: ['Đo đường kính chi tiết còn lại bằng <b>thước kẹp</b>, đếm <b>số lỗ</b>, và chọn <b>cùng màu nhựa</b>.'], learn: { wish: 'same' } },
    { id: 'odd', site: 'thoitrangtre.vn', title: 'Mix chi tiết khác màu: điểm nhấn cho đồ cũ', keys: ['diem nhan', 'khac mau', 'cho vui', 'mix mau'], snippet: 'Một chiếc nút khác màu có thể làm cả chiếc áo trẻ trung hơn...', body: ['Khi khách muốn "điểm nhấn", hãy chọn <b>màu khác với các chi tiết cũ</b>, miễn đừng trùng.'], learn: { wish: 'odd' } },
    { id: 'shiny', site: 'in3d.vn · Cộng đồng In 3D', title: 'Nhựa in 3D nào cho hiệu ứng kim loại lấp lánh?', keys: ['lap lanh', 'kim loai', 'anh kim', 'mau bac', 'nhua bac'], snippet: 'PLA màu bạc (silk silver) cho bề mặt ánh kim rất giống kim loại...', body: ['Muốn chi tiết "lấp lánh như kim loại", dùng <b>nhựa màu bạc</b>.', 'Có thể đặt cuộn nhựa bạc trên Xưởng Nhỏ Mart (laptop ở quầy).'], learn: { wish: 'shiny' } },
    { id: 'gentle', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Vải mỏng: tránh hóa chất mạnh nào?', keys: ['hoa chat manh', 'vai mong', 'nhe tay', 'vai yeu'], snippet: 'Cồn và dung dịch tẩy dầu có thể làm bạc màu vải mỏng...', body: ['Với vải mỏng, <b>tránh cồn và dung dịch tẩy dầu</b>. Ưu tiên nước sạch hoặc xà phòng loãng.'], learn: { wish: 'gentle' } },
    { id: 'spotless', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Làm sao tẩy sạch bong không còn dấu vết?', keys: ['sach bong', 'dau vet', 'sach hoan toan', 'khong con'], snippet: 'Dùng đúng dung dịch và chà đều cho tới khi không còn quầng ố...', body: ['Chọn đúng dung dịch cho từng loại vết bẩn, rồi chà đều tới khi thanh độ sạch gần <b>100%</b>.'], learn: { wish: 'spotless' } },
    { id: 'sturdy', site: 'chaybo.vn · Hội Chạy Bộ', title: 'Dán đế giày chạy bộ thế nào cho chắc?', keys: ['dan chac', 'de giay', 'keo dan giay', 'chay giai', 'bung de', 'ha mom'], snippet: 'Keo 502 khô giòn sẽ nứt khi giày uốn, hãy dùng keo chuyên dụng...', body: ['Dùng <b>keo dán giày</b> (loại đàn hồi), phết đều dọc mép và <b>ép đủ lực, đủ lâu</b>.', '<b>Keo 502</b> khô nhanh nhưng giòn, đế sẽ bung lại sau vài lần chạy.'], learn: { wish: 'sturdy', glue: { glue_shoe: 'good', glue_502: 'bad' } } },
    // ----- stains -----
    { id: 'ink', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Cách tẩy vết mực bút bi trên vải', keys: ['muc', 'but bi', 'tay muc', 'vet muc'], snippet: 'Đừng dùng nước, mực sẽ loang! Thấm cồn rồi chà nhẹ...', body: ['Vết mực tan tốt trong <b>cồn</b>.', '<b>Không dùng nước</b>: mực sẽ loang rộng hơn. Xà phòng gần như không tác dụng.'], learn: { stain: ['ink', { alcohol: 'good', water: 'bad', soap: 'bad' }] } },
    { id: 'coffee', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Đổ cà phê lên đồ? Xử lý ngay thế này', keys: ['ca phe', 'tay ca phe', 'vet ca phe', 'tra'], snippet: 'Xà phòng giặt là vũ khí số một với vết cà phê...', body: ['Vết cà phê tan tốt với <b>xà phòng</b>.', 'Nước lã chỉ làm nhạt bớt, không sạch hẳn.'], learn: { stain: ['coffee', { soap: 'good', water: 'bad' }] } },
    { id: 'oil', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Tẩy vết dầu mỡ bám lâu ngày', keys: ['dau mo', 'vet dau', 'tay dau', 'mo'], snippet: 'Dầu không tan trong nước, cần dung dịch tẩy dầu chuyên dụng...', body: ['Vết dầu mỡ cần <b>dung dịch tẩy dầu</b>.', 'Nước gần như vô dụng, xà phòng chỉ tác dụng một phần.'], learn: { stain: ['oil', { degreaser: 'good', water: 'bad', soap: 'ok' }] } },
    { id: 'mud', site: 'meonha.vn · Góc Mẹo Nhà', title: 'Giặt sạch vết bùn đất', keys: ['bun', 'dat', 'vet bun', 'bun dat'], snippet: 'Để bùn khô rồi chải, sau đó rửa bằng nước sạch...', body: ['Vết bùn đất sạch nhất với <b>nước sạch</b> và bàn chải. Xà phòng cũng hiệu quả.', 'Không cần hóa chất mạnh như cồn hay tẩy dầu.'], learn: { stain: ['mud', { water: 'good', soap: 'good', alcohol: 'bad' }] } },
    // ----- general tips & flavour -----
    { id: 'thread', site: 'thomayviet.vn · Diễn đàn Thợ May Việt', title: 'Đi kim thế nào để chỉ không bị đứt?', keys: ['dut chi', 'di kim', 'khau', 'luc cang'], snippet: 'Đi kim chậm và đều tay, đừng giật mạnh...', body: ['Chỉ đứt khi bạn <b>kéo kim quá nhanh</b>. Hãy đi chậm, đặt kim đúng tâm từng điểm.', 'Kim chỉ cao cấp (đặt trên Xưởng Nhỏ Mart, mục Thiết bị) bền hơn nhiều.'], learn: {} },
    { id: 'caliper', site: 'in3d.vn · Cộng đồng In 3D', title: 'Đo chi tiết bằng thước kẹp cho người mới', keys: ['thuoc kep', 'do', 'duong kinh', 'kich thuoc', 'in 3d'], snippet: 'Kẹp sát hai hàm vào mép chi tiết rồi đọc số...', body: ['Kéo hàm thước <b>sát vào mép</b> chi tiết mẫu, đọc số trên màn hình.', 'Nút áo thường dày khoảng <b>3 mm</b>; nhìn kỹ số lỗ (2 hoặc 4).'], learn: {} },
    { id: 'mix', site: 'hoasi.vn · Góc Họa Sĩ', title: 'Nhập môn pha màu: bánh xe màu cơ bản', keys: ['pha mau', 'tron mau', 'banh xe mau', 'mau sac'], snippet: 'Đỏ + vàng = cam, vàng + lam = xanh lá, thêm trắng để sáng, thêm đen để tối...', body: ['<b>Đỏ + Vàng</b> ra cam, <b>Vàng + Lam</b> ra xanh lá, <b>Đỏ + Lam</b> ra tím.', 'Thêm <b>Trắng</b> cho sáng hơn, thêm <b>Đen</b> cho trầm hơn. Màu nâu là cam pha chút đen.'], learn: {} },
    { id: 'rival', site: 'tinphuong.vn · Tin Phường', title: 'Tiệm "Sửa Lẹ" sắp khai trương ở đầu phố', keys: ['sua le', 'tiem moi', 'doi thu', 'khai truong', 'tin tuc'], snippet: 'Hứa hẹn "sửa trong 5 phút, giá rẻ bất ngờ"...', body: ['Một tiệm sửa đồ mới tên "Sửa Lẹ" sẽ khai trương tháng sau, quảng cáo sửa siêu nhanh, giá siêu rẻ.', 'Người dân trong phố bàn tán: nhanh thì nhanh, nhưng có kỹ bằng tiệm quen không?'], learn: {} },
  ];
  const ART = {}; A.forEach(a => (ART[a.id] = a));
  const WISH_Q = { hide: 'khâu không ai nhận ra', bold: 'đường may nổi bật cá tính', red: 'màu may mắn là màu gì', white: 'tinh khôi như mây', orig: 'pha sơn đúng màu cũ', sky: 'màu bầu trời mùa thu', sun: 'màu nắng sớm', leaf: 'màu lá non', same: 'thay nút giống y cái cũ', odd: 'điểm nhấn khác màu', shiny: 'lấp lánh như kim loại', gentle: 'vải mỏng hóa chất mạnh', spotless: 'tẩy sạch bong', sturdy: 'dán đế giày chắc' };

  function search(q) {
    const nq = norm(q).trim(); if (!nq) return [];
    const STOP = new Set(['mau', 'la', 'gi', 'cach', 'nhu', 'the', 'nao', 'cho', 'khong', 'va', 'cua', 'tren', 'voi', 'de', 'lam', 'sao', 'mot', 'nhung', 'cac', 'bang', 'duoc', 'thi', 'co', 'trong', 'vet', 'tay']);
    const toks = nq.split(/[^a-z0-9]+/).filter(t => t.length > 1 && !STOP.has(t));
    return A.map(a => {
      let s = 0;
      a.keys.forEach(k => { if (nq.includes(k)) s += 3 * k.split(' ').length; });
      const nt = norm(a.title + ' ' + a.snippet);
      toks.forEach(t => { if (nt.includes(t)) s += 1; });
      return [a, s];
    }).filter(x => x[1] >= 3).sort((x, y) => y[1] - x[1]).slice(0, 6).map(x => x[0]);
  }
  function learn(a) {
    const L = a.learn || {}, J = G.journal, s = G.state;
    s.readArticles = s.readArticles || [];
    const first = !s.readArticles.includes(a.id); if (first) s.readArticles.push(a.id);
    if (L.wish) { const w = Object.values(G.WISHES).flat().find(x => x.id === L.wish); if (w) J.learnWish(w); }
    if (L.stain) J.learnFacts(L.stain[0], L.stain[1]);
    if (L.glue) J.learnGlueFacts(L.glue);
    if (L.proc) J.learnProc();
    if (L.recipe) J.addColor(L.recipe[0], L.recipe[1], G.recipeHex(L.recipe[1]), 'Tra cứu trên Tìm Nhanh');
    return first;
  }
  function suggestions() {
    const s = new Set(), ds = G.dayState, dict = (G.state.journal && G.state.journal.dict) || {};
    if (ds) ds.orders.filter(o => o.status === 'accepted' || o.status === 'arriving').forEach(o => {
      (o.wishes || []).forEach(w => { if (!dict[w.id] && WISH_Q[w.id]) s.add(WISH_Q[w.id]); });
      o.inst.zones.forEach(z => { if (z.type === 'stain') s.add('cách tẩy vết ' + G.STAIN[z.stainType].name.toLowerCase()); });
    });
    ['pha màu cơ bản', 'đi kim không đứt chỉ', 'đo bằng thước kẹp'].forEach(x => s.add(x));
    return [...s].slice(0, 6);
  }
  function spendTime() {
    const ds = G.dayState; if (!ds) return;
    ds.elapsed += COST; ds.clock = Math.min(18, ds.clock + COST / 90);
  }

  // ---------- UI ----------
  let st = { q: '', results: null, art: null };
  function chrome(inner, url) {
    return `<div class="lap"><div class="lap-screen"><div class="br-bar"><span class="br-dots"><i></i><i></i><i></i></span><span class="br-url">${url}</span><button id="sClose" class="br-x">×</button></div><div class="br-page">${inner}</div></div><div class="lap-base"></div></div>`;
  }
  const logo = big => `<div class="tn-logo ${big ? 'big' : ''}"><span class="tn-mag"></span><b class="tn-a">Tìm</b><b class="tn-b">Nhanh</b></div>`;
  const box = q => `<form class="tn-form" id="sForm"><input id="sQ" autocomplete="off" placeholder="Gõ điều bạn muốn tìm..." value="${(q || '').replace(/"/g, '&quot;')}"><button class="primary">Tìm</button></form>`;
  function render() {
    let inner, url = 'timnhanh.vn';
    if (st.art) {
      const a = st.art; url = a.site.split(' ')[0] + '/' + a.id;
      inner = `<div class="tn-top">${logo(false)}${box(st.q)}</div><div class="tn-art"><button class="link" id="sBack">← Quay lại kết quả</button><small>${a.site}</small><h2>${a.title}</h2>${a.body.map(p => `<p>${p}</p>`).join('')}${st.learned ? '<div class="tn-saved">Đã ghi vào <b>Nhật ký thợ</b></div>' : ''}</div>`;
    } else if (st.results) {
      url = 'timnhanh.vn/tim?q=' + encodeURIComponent(st.q);
      inner = `<div class="tn-top">${logo(false)}${box(st.q)}</div><div class="tn-meta">Khoảng ${st.results.length ? st.results.length * 12345 : 0} kết quả (mất ${COST} giây trong game)</div>${st.results.length ? st.results.map(a => `<div class="tn-res" data-a="${a.id}"><small>${a.site}</small><h3>${a.title}</h3><p>${a.snippet}</p>${(G.state.readArticles || []).includes(a.id) ? '<em>Đã đọc</em>' : ''}</div>`).join('') : `<div class="tn-none">Không tìm thấy kết quả nào cho “${st.q}”.<br>Thử từ khóa khác, ví dụ: ${suggestions().slice(0, 3).map(s => `<a class="tn-chip" data-q="${s}">${s}</a>`).join(' ')}</div>`}`;
    } else {
      inner = `<div class="tn-home">${logo(true)}${box('')}<div class="tn-sugg"><small>Gợi ý cho đơn đang làm</small>${suggestions().map(s => `<a class="tn-chip" data-q="${s}">${s}</a>`).join('')}</div></div>`;
    }
    const m = G.ui.modal(chrome(inner, url), 'laptop');
    m.querySelector('#sClose').onclick = () => { G.ui.closeModal(); };
    const f = m.querySelector('#sForm'); if (f) f.onsubmit = e => { e.preventDefault(); go(m.querySelector('#sQ').value); };
    m.querySelectorAll('[data-q]').forEach(c => (c.onclick = () => go(c.dataset.q)));
    m.querySelectorAll('[data-a]').forEach(r => (r.onclick = () => openArt(ART[r.dataset.a])));
    const back = m.querySelector('#sBack'); if (back) back.onclick = () => { st.art = null; render(); };
    const inp = m.querySelector('#sQ'); if (inp && !st.art) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function go(q) {
    if (!q.trim()) return;
    st = { q, results: search(q), art: null }; spendTime(); G.sfx.click();
    G.log('search', { q, results: st.results.map(a => a.id).join('|') });
    render();
  }
  function openArt(a) { st.art = a; st.learned = learn(a) && Object.keys(a.learn || {}).length > 0; G.log('read', { article: a.id }); render(); }
  SR.open = q => { st = { q: '', results: null, art: null }; if (q) go(q); else render(); };
  SR.search = search; SR.articles = A;
  SR.add = a => { if (!ART[a.id]) { A.push(a); ART[a.id] = a; } };
})();
