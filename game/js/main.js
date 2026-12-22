/* Xưởng Nhỏ - main menu & boot */
(() => {
  'use strict';
  const A = G.art;
  const HELP = `<h2>Cách chơi</h2>
    <div class="help">
      <p><b>Cửa hàng.</b> Khách bước vào và đứng ở quầy. Bấm vào khách để xem món đồ và các chỗ hư hỏng, rồi <b>Nhận việc</b>. Khách sẽ ngồi chờ ở ghế.</p>
      <p><b>Bàn làm việc.</b> Mỗi chỗ hư hỏng là một ghim. Bấm vào ghim để camera tiến lại gần và bắt đầu thao tác:</p>
      <ul>
        <li><b>Tẩy vết bẩn:</b> chọn đúng dung dịch (bùn: nước, cà phê: xà phòng, dầu: tẩy dầu, mực: cồn) rồi giữ chuột chà.</li>
        <li><b>Pha màu & sơn:</b> camera lia sang khay màu. Bóp từng giọt cho tới khi khớp màu gốc, rồi tô kín vùng phai.</li>
        <li><b>Khâu:</b> chọn chỉ hợp màu vải, giữ chuột đưa kim qua từng điểm. Đi nhanh quá chỉ sẽ đứt. Cuối cùng kéo chỉ để khép vết rách.</li>
        <li><b>Dán & ép:</b> chọn keo phù hợp, phết dọc mép, rồi giữ chuột để siết kẹp trong vùng xanh.</li>
        <li><b>Đo & in 3D:</b> kéo thước kẹp đo nút bên cạnh, thiết kế nút trên máy in, chờ in xong rồi khâu nút vào áo.</li>
        <li><b>Chà & gỡ:</b> bẩn văng khắp nơi thì dùng bàn chải cọ, đổi chiều liên tục sẽ sạch nhanh hơn. Kẹo cao su phải chườm đá cho cứng rồi mới cạo.</li>
        <li><b>Trang trí:</b> dán hình, ép hình, in móc treo, lắp phụ kiện, đính hạt, cắm hoa. Khách tả bằng lời, bạn đoán đúng ý thì được thưởng.</li>
      </ul>
      <p><b>Đơn online.</b> Mỗi ngày có thêm một yêu cầu sửa trên laptop. Xem ảnh và lời dặn trước. Nếu nhận đơn, bấm vào shipper tại quầy để nhận món. Sửa xong, đóng gói và gọi shipper trước 12:00 hôm sau.</p>
      <p><b>Kho vật tư & laptop.</b> Chọn dụng cụ không tốn vật tư. Mỗi tuýp, chai, hộp hoặc cuộn mới có 100%. Ví dụ 60% + 2 tuýp nghĩa là còn 60% trong tuýp đang dùng và 2 tuýp nguyên. Xưởng tự mở tuýp tiếp theo khi hết. Hết vật tư giữa chừng thì bấm vào ô đó trên khay để đặt gấp. Đặt trên laptop để nhận miễn phí vào sáng hôm sau hoặc trả 10.000đ để nhận sau 10 phút trong game. Món khách chưa ưng được giữ tại xưởng để sửa lại vào ngày mai. Chọn đúng màu sẽ được điểm cao hơn. Mục <b>Thiết bị</b> trên Xưởng Nhỏ Mart bán kim cao cấp, bàn chải điện, kẹp có đồng hồ, máy in nhanh và biển hiệu neon (thêm khách).</p>
      <p><b>Nhận nhiều khách.</b> Có thể nhận tối đa 3 món cùng lúc. Khách ngồi đợi ở ghế, bạn sửa món nào trước cũng được.</p>
      <p><b>Yêu cầu đặc biệt.</b> Từ ngày 2, có khách <b>lấy gấp</b> (có đồng hồ đếm ngược) hoặc <b>khó tính</b> (thưởng/phạt theo chất lượng).</p>
      <p><b>Khám phá.</b> Trong đồ khách gửi đôi khi có vật bị bỏ quên. Sau ngày 4 có <b>Chợ Đồ Cũ</b> trên laptop: mua đồ hư, tự sửa rồi bán hoặc trưng trên kệ. Vài ngày lại có một ngày đặc biệt.</p>
      <p><b>Mục tiêu.</b> Để dành 25.000.000đ rồi đặt <b>Mua đứt mặt bằng</b> ở mục Thiết bị trên Xưởng Nhỏ Mart. Uy tín từ 4,3 sao thì mỗi ngày có thêm một khách.</p>
      <p><b>Trả đồ & cuối ngày.</b> Khách ra quầy nhận đồ, xem ảnh trước/sau và trả tiền theo chất lượng. Cuối ngày trừ <b>tiền thuê mặt bằng</b>, nên hãy cân nhắc khi mua sắm.</p>
    </div><div class="row"><button class="primary" id="hOk">Đã hiểu</button></div>`;

  const Menu = (G.Menu = {
    enter() {
      G.hud.show(false);
      const save = G.load();
      const el = G.ui.add(`<div class="menu"><div class="logo"><small>ĐỒ ÁN MÔN THIẾT KẾ GAME</small><h1>Xưởng Nhỏ</h1><p>Sửa đồ cũ bằng kim chỉ, keo, màu vẽ và máy in 3D</p></div>
        <div class="mbtns">${save ? `<button class="primary big" id="mCont">Tiếp tục · ngày ${save.day}</button>` : ''}<button class="${save ? '' : 'primary'} big" id="mNew">Chơi mới</button><button class="big" id="mHelp">Cách chơi</button><button class="big" id="mDress">Thử giày âu (bản demo, không lưu)</button><button class="big" id="mNewF">★ Xem tính năng mới (demo, không lưu)</button><button class="big" id="mData">Dữ liệu playtest</button></div>
        <div class="mfoot">Bấm chuột để tương tác · âm thanh có thể bật/tắt trong game</div></div>`);
      const start = s => { G.state = s; G.dayState = null; G.carry = G.unpackCarry(s); G.transition(() => G.setScene(G.Shop)); };
      if (save) el.querySelector('#mCont').onclick = () => start(save);
      el.querySelector('#mNew').onclick = () => {
        if (save) { const m = G.ui.modal('<h2>Chơi lại từ đầu?</h2><p>Dữ liệu đã lưu (tiền, vật tư, ngày) sẽ bị xóa.</p><div class="row"><button id="nNo">Thôi</button><button class="primary" id="nYes">Chơi mới</button></div>'); m.querySelector('#nNo').onclick = () => G.ui.closeModal(); m.querySelector('#nYes').onclick = () => { G.ui.closeModal(); start(G.newState()); }; }
        else start(G.newState());
      };
      el.querySelector('#mHelp').onclick = () => { const m = G.ui.modal(HELP, 'wide'); m.querySelector('#hOk').onclick = () => G.ui.closeModal(); };
      el.querySelector('#mDress').onclick = () => start(G.dress.demoState());
      el.querySelector('#mNewF').onclick = () => start(G.parts.showcaseState());
      el.querySelector('#mData').onclick = () => {
        const rows = G.logRows(), tasks = rows.filter(r => r.type === 'task');
        const by = {}; tasks.forEach(r => { (by[r.task] = by[r.task] || []).push(r); });
        const avg = (a, k) => (a.length ? Math.round(a.reduce((s, r) => s + (+r[k] || 0), 0) / a.length * 10) / 10 : 0);
        const tbl = Object.keys(by).length ? `<table class="ledger"><tr><td><b>Kỹ năng</b></td><td><b>Lượt</b></td><td><b>Chất lượng TB</b></td><td><b>Thời gian TB</b></td></tr>${Object.entries(by).map(([k, a]) => `<tr><td>${G.TASK_NAME[k] || k}</td><td>${a.length}</td><td>${avg(a, 'quality')}%</td><td>${avg(a, 'seconds')}s</td></tr>`).join('')}</table>` : '<p class="muted">Chưa có dữ liệu. Hãy cho người chơi thử vài lượt.</p>';
        const m = G.ui.modal(`<h2>Dữ liệu playtest</h2><p class="muted">Game tự ghi lại mỗi thao tác (chất lượng, thời gian, ghi chú), mỗi lần nhận/giao đơn và tổng kết ngày. Dữ liệu chỉ lưu trên máy này. Tổng cộng <b>${rows.length}</b> dòng.</p>${tbl}<div class="row"><button id="dClear">Xóa dữ liệu</button><button id="dClose">Đóng</button><button class="primary" id="dCsv" ${rows.length ? '' : 'disabled'}>Tải file CSV</button></div>`, 'wide');
        m.querySelector('#dClose').onclick = () => G.ui.closeModal();
        m.querySelector('#dCsv').onclick = () => G.exportLog();
        m.querySelector('#dClear').onclick = () => { localStorage.removeItem('tvv_log'); G.ui.closeModal(); G.ui.toast('Đã xóa dữ liệu playtest.'); };
      };
      this.items = [
        { type: 'jacket', x: 210, y: 520, s: 0.36, r: -0.12 },
        { type: 'sneaker', x: 1010, y: 560, s: 0.4, r: 0.08 },
        { type: 'bag', x: 1050, y: 230, s: 0.32, r: -0.06 },
      ].map(o => ({ ...o, inst: G.makeItem(o.type, { rng: G.rng(42 + o.x), easy: true }) }));
      this.items.forEach(o => o.inst.zones.forEach(z => { if (z.type === 'sole') z.open = 0; if (z.type === 'tear') z.open = 0; }));
      if (!this.wood) this.wood = A.wood(1280, 720, { plank: 120, base: '#7d5333', seed: 9 });
    },
    draw(c) {
      c.drawImage(this.wood, 0, 0);
      this.items.forEach((o, i) => {
        c.save(); c.translate(o.x, o.y + Math.sin(G.time * 0.8 + i) * 4); c.rotate(o.r); c.scale(o.s, o.s); c.translate(-380, -260);
        if (!o.pic) { o.pic = A.makeCanvas(900, 660); const x = o.pic.getContext('2d'); x.scale(1, 1); x.translate(70, 70); G.ITEMS[o.type].draw(x, o.inst); }
        c.drawImage(o.pic, -70, -70); c.restore();
      });
      // spools & scissors decor
      [['#c9573f', 160, 140], ['#2f62b8', 230, 120], ['#e8b93c', 196, 190]].forEach(([col, x, y]) => { c.fillStyle = '#d7b98d'; A.circle(c, x, y, 30); c.fill(); c.fillStyle = col; A.circle(c, x, y, 24); c.fill(); c.fillStyle = '#a8865a'; A.circle(c, x, y, 8); c.fill(); });
      if (!this.vig) { this.vig = A.makeCanvas(640, 360); const v = this.vig.getContext('2d'), vg = v.createRadialGradient(320, 180, 60, 320, 180, 390); vg.addColorStop(0, 'rgba(20,10,4,.35)'); vg.addColorStop(1, 'rgba(20,10,4,.78)'); v.fillStyle = vg; v.fillRect(0, 0, 640, 360); }
      c.drawImage(this.vig, 0, 0, G.W, G.H);
    },
  });

  // boot
  G.setScene(Menu);
  G.start();
  setTimeout(() => G.Bench.warm(), 500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
})();
