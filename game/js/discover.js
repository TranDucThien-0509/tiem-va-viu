/* Xưởng Nhỏ - things to discover: keepsakes that drop out while you work, the story of the shop's first owner, stations and tunes */
(() => {
  'use strict';
  const A = G.art, D = (G.discover = {}), TAU = Math.PI * 2;
  const F = (n, w = 700) => `${w} ${n}px ${G.FONT}`;
  const col = (s = G.state) => { const q = (s.col = s.col || {}); for (const k of ['kv', 'dai', 'nhac', 'sau']) q[k] = q[k] || {}; return q; };
  D.col = col;
  D.has = (kind, id) => !!(G.state && col()[kind][id]);

  // ---------- little pictures, drawn around 0,0 about 120 wide ----------
  const paper = (c, w, h, hex = '#fbf3df', a = 0) => { c.rotate(a); c.save(); c.shadowColor = 'rgba(40,20,5,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.fillStyle = hex; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); };
  const lines = (c, x, y, w, n, gap = 9, hue = 'rgba(70,60,110,.6)') => { c.strokeStyle = hue; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.beginPath(); for (let k = 0; k <= 10; k++) { const px = x + w * (i === n - 1 ? 0.6 : 1) * k / 10, py = y + i * gap + Math.sin(k * 2.1 + i) * 1.4; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } };
  const man = (c, x, y, s, shirt, hair = '#3a2a20') => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = shirt; A.rr(c, -12, 6, 24, 30, 9); c.fill(); c.fillStyle = '#e8c09a'; A.circle(c, 0, -6, 11); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(0, -8, 11.5, Math.PI, 0); c.fill(); c.fillStyle = '#3a2418'; A.circle(c, -4, -4, 1.3); c.fill(); A.circle(c, 4, -4, 1.3); c.fill(); c.strokeStyle = '#a05040'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -2, 4, 0.3, Math.PI - 0.3); c.stroke(); c.restore(); };
  const gold = (c, r) => { const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fbe7ae'); g.addColorStop(0.5, '#d9a93e'); g.addColorStop(1, '#8a6420'); return g; };
  const ART = {
    photo(c) { paper(c, 112, 90, '#fffdf6', -0.07); c.fillStyle = '#c9b48a'; c.fillRect(-48, -37, 96, 62); c.fillStyle = '#a89468'; c.fillRect(-48, 6, 96, 19); man(c, -16, -8, 0.8, '#5a5040'); man(c, 16, -6, 0.76, '#f3ead6', '#2a1c14'); c.fillStyle = 'rgba(180,140,70,.25)'; c.fillRect(-48, -37, 96, 62); },
    ticket(c) { paper(c, 116, 56, '#e9b98a', 0.1); c.strokeStyle = 'rgba(90,40,10,.5)'; c.setLineDash([4, 4]); A.line(c, 24, -26, 24, 26); c.setLineDash([]); c.fillStyle = '#6a3415'; c.font = F(13, 800); c.textAlign = 'center'; c.fillText('VÉ TÀU', -18, -6); c.font = F(10); c.fillText('một chiều', -18, 12); c.font = F(16, 800); c.fillText('07', 41, 6); },
    letter(c) { paper(c, 88, 104, '#fbf3df', 0.06); lines(c, -34, -36, 66, 8); c.fillStyle = '#c9473a'; c.beginPath(); c.moveTo(24, 40); c.bezierCurveTo(14, 30, 10, 44, 24, 50); c.bezierCurveTo(38, 44, 34, 30, 24, 40); c.fill(); },
    lottery(c) { paper(c, 116, 62, '#f7d5dc', -0.05); c.strokeStyle = '#c9473a'; c.lineWidth = 2; c.strokeRect(-53, -26, 106, 52); c.fillStyle = '#b8333a'; c.font = F(12, 800); c.textAlign = 'center'; c.fillText('VÉ SỐ', 0, -10); c.fillStyle = '#3b2a1e'; c.font = F(21, 800); c.fillText('27 09 86', 0, 15); },
    leaf(c) { c.rotate(0.4); c.fillStyle = '#c9612f'; for (let i = 0; i < 5; i++) { c.save(); c.rotate((i - 2) * 0.72); c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(-18, -18, 0, -52 + Math.abs(i - 2) * 8); c.quadraticCurveTo(18, -18, 0, 8); c.fill(); c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = 1.5; A.line(c, 0, 6, 0, -38); c.restore(); } c.strokeStyle = '#8a4020'; c.lineWidth = 3; A.line(c, 0, 6, 4, 48); },
    medal(c) { c.fillStyle = '#c9473a'; c.beginPath(); c.moveTo(-24, -58); c.lineTo(-6, -58); c.lineTo(8, -10); c.lineTo(-6, -8); c.fill(); c.fillStyle = '#3a6ab0'; c.beginPath(); c.moveTo(24, -58); c.lineTo(6, -58); c.lineTo(-8, -10); c.lineTo(6, -8); c.fill(); c.fillStyle = gold(c, 32); A.circle(c, 0, 20, 33); c.fill(); c.strokeStyle = 'rgba(90,60,10,.5)'; c.lineWidth = 2; A.circle(c, 0, 20, 26); c.stroke(); c.fillStyle = '#7a5518'; c.font = F(24, 800); c.textAlign = 'center'; c.fillText('42', 0, 29); },
    shell(c) { c.fillStyle = '#f0c9b0'; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-70, 10, -50, -46, 0, -46); c.bezierCurveTo(50, -46, 70, 10, 0, 38); c.fill(); c.strokeStyle = 'rgba(160,90,70,.55)'; c.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(i * 12, 0, i * 13, -40 + Math.abs(i) * 5); c.stroke(); } c.fillStyle = '#e8b49a'; A.rr(c, -14, 32, 28, 12, 5); c.fill(); },
    coin(c) { c.fillStyle = gold(c, 40); A.circle(c, 0, 0, 42); c.fill(); c.strokeStyle = '#7a5518'; c.lineWidth = 3; A.circle(c, 0, 0, 36); c.stroke(); c.fillStyle = '#5a3a10'; c.fillRect(-11, -11, 22, 22); c.fillStyle = '#7a5518'; c.font = F(13, 800); c.textAlign = 'center'; c.fillText('BÌNH', 0, -19); c.fillText('AN', 0, 30); },
    key(c) { c.rotate(-0.6); c.strokeStyle = '#b98a3a'; c.lineWidth = 9; A.circle(c, 0, -30, 17); c.stroke(); c.lineCap = 'round'; A.line(c, 0, -12, 0, 48); c.lineWidth = 7; A.line(c, 0, 46, 16, 46); A.line(c, 0, 30, 12, 30); c.strokeStyle = 'rgba(255,240,190,.6)'; c.lineWidth = 2; A.line(c, -2, -8, -2, 44); },
    hankie(c) { c.rotate(0.12); c.fillStyle = '#fffaf2'; c.save(); c.shadowColor = 'rgba(40,20,5,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.beginPath(); c.moveTo(-50, -34); c.quadraticCurveTo(0, -44, 50, -36); c.quadraticCurveTo(56, 6, 46, 40); c.quadraticCurveTo(0, 32, -48, 42); c.quadraticCurveTo(-56, 0, -50, -34); c.fill(); c.restore(); c.strokeStyle = '#d98aa0'; c.lineWidth = 2; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]); for (const [x, y, h] of [[-4, 0, '#d9566a'], [18, 12, '#e8a03c'], [-24, 14, '#8a6ac0']]) { c.fillStyle = h; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; A.circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5); c.fill(); } c.fillStyle = '#ffe59a'; A.circle(c, x, y, 3.5); c.fill(); } c.strokeStyle = '#4f8a52'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-4, 8); c.quadraticCurveTo(0, 26, 16, 30); c.stroke(); },
    tooth(c) { c.fillStyle = '#e8dcc0'; A.rr(c, -44, -10, 88, 50, 10); c.fill(); c.fillStyle = '#c9b48a'; A.rr(c, -44, -10, 88, 16, 8); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-18, -40); c.quadraticCurveTo(0, -30, 18, -40); c.quadraticCurveTo(30, -18, 14, 12); c.quadraticCurveTo(8, 18, 5, -4); c.quadraticCurveTo(0, -12, -5, -4); c.quadraticCurveTo(-8, 18, -14, 12); c.quadraticCurveTo(-30, -18, -18, -40); c.fill(); c.strokeStyle = 'rgba(120,100,80,.4)'; c.lineWidth = 2; c.stroke(); },
    drawing(c) { paper(c, 108, 84, '#fff', 0.05); c.lineCap = 'round'; c.strokeStyle = '#e8a03c'; c.lineWidth = 4; A.circle(c, 34, -24, 9); c.stroke(); c.strokeStyle = '#4f8a52'; c.beginPath(); c.moveTo(-48, 30); c.quadraticCurveTo(0, 20, 48, 30); c.stroke(); c.strokeStyle = '#c9473a'; c.strokeRect(-40, -6, 28, 30); c.beginPath(); c.moveTo(-44, -6); c.lineTo(-26, -24); c.lineTo(-8, -6); c.stroke(); c.strokeStyle = '#3a6ab0'; for (const [x, h] of [[8, 1], [26, 0.65]]) { A.circle(c, x, 8 - 10 * h, 6 * h); c.stroke(); A.line(c, x, 8 - 4 * h, x, 8 + 12 * h); A.line(c, x - 8 * h, 8 + 2 * h, x + 8 * h, 8 + 2 * h); } },
    beads(c) { c.strokeStyle = '#a08a6a'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 44, 32, 0, 0, 7); c.stroke(); const h = ['#e06a6a', '#e8b93c', '#5fae7a', '#5a8ad0', '#b87ac8']; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; c.fillStyle = h[i % 5]; A.circle(c, Math.cos(a) * 44, Math.sin(a) * 32, 7.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; A.circle(c, Math.cos(a) * 44 - 2, Math.sin(a) * 32 - 3, 2.2); c.fill(); } },
    seeds(c) { paper(c, 76, 96, '#d9c39a', -0.08); c.fillStyle = '#4f8a52'; c.font = F(12, 800); c.textAlign = 'center'; c.fillText('HẠT GIỐNG', 0, -28); c.fillStyle = '#c9566a'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; A.circle(c, Math.cos(a) * 11, 8 + Math.sin(a) * 11, 8); c.fill(); } c.fillStyle = '#ffe59a'; A.circle(c, 0, 8, 7); c.fill(); c.fillStyle = '#4a3020'; for (const [x, y] of [[44, 42], [54, 30], [50, 54]]) { c.beginPath(); c.ellipse(x, y, 5, 3, 0.6, 0, 7); c.fill(); } },
    ring(c) { c.strokeStyle = '#8a9a4a'; c.lineWidth = 8; A.circle(c, 0, 14, 28); c.stroke(); c.strokeStyle = '#c9c07a'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; A.line(c, Math.cos(a) * 24, 14 + Math.sin(a) * 24, Math.cos(a + 0.25) * 32, 14 + Math.sin(a + 0.25) * 32); } c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; c.beginPath(); c.ellipse(Math.cos(a) * 10, -24 + Math.sin(a) * 10, 7, 5, a, 0, 7); c.fill(); } c.fillStyle = '#e8b93c'; A.circle(c, 0, -24, 6); c.fill(); },
    postcard(c) { paper(c, 116, 78, '#fbf3df', -0.06); c.fillStyle = '#9fd0ea'; c.fillRect(-52, -33, 104, 66); c.fillStyle = '#f6dfa8'; c.fillRect(-52, 14, 104, 19); c.fillStyle = '#5fa3c9'; c.fillRect(-52, -2, 104, 16); c.fillStyle = '#e8823a'; A.circle(c, 24, -12, 10); c.fill(); c.fillStyle = '#7a4a2a'; c.fillRect(-30, -14, 4, 34); c.fillStyle = '#4f8a52'; for (let i = 0; i < 5; i++) { c.save(); c.translate(-28, -14); c.rotate(-2.6 + i * 0.55); c.beginPath(); c.ellipse(13, 0, 14, 4, 0, 0, 7); c.fill(); c.restore(); } },
    stamp(c) { paper(c, 96, 74, '#ecd9ae', 0.05); c.strokeStyle = '#a8432f'; c.lineWidth = 3; c.strokeRect(-41, -30, 82, 60); c.fillStyle = '#a8432f'; c.textAlign = 'center'; c.font = F(10, 800); c.fillText('TIỆM', 0, -14); c.font = F(17, 800); c.fillText('SÁU KHÉO', 0, 5, 74); c.font = F(11); c.fillText('1987', 0, 22); },
    note(c) { paper(c, 104, 70, '#f3e6c0', -0.05); lines(c, -42, -20, 82, 5, 10, 'rgba(40,60,120,.65)'); },
    photo2(c) { paper(c, 124, 92, '#fffdf6', 0.05); c.fillStyle = '#b8a47a'; c.fillRect(-54, -38, 108, 66); c.fillStyle = '#6a4a2e'; c.fillRect(-46, -34, 92, 16); c.fillStyle = '#f3e2b8'; c.font = F(9, 800); c.textAlign = 'center'; c.fillText('TIỆM SÁU KHÉO', 0, -23); c.fillStyle = '#4a3422'; c.fillRect(-12, -14, 24, 42); man(c, -28, 0, 0.72, '#efe4c8', '#2a1c14'); man(c, 28, 0, 0.72, '#5a6a7a', '#1d1410'); c.fillStyle = 'rgba(170,130,60,.28)'; c.fillRect(-54, -38, 108, 66); },
    book(c) { c.rotate(-0.08); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-44, -48, 96, 106); c.fillStyle = '#7a3b2a'; A.rr(c, -48, -54, 96, 106, 6); c.fill(); c.fillStyle = '#5a2a1c'; c.fillRect(-48, -54, 14, 106); c.fillStyle = '#e8c06a'; c.font = F(14, 800); c.textAlign = 'center'; c.fillText('SỔ NGHỀ', 8, -14); c.font = F(11); c.fillText('Nguyễn Văn Sáu', 8, 6, 72); c.strokeStyle = '#e8c06a'; c.lineWidth = 1.5; c.strokeRect(-26, -42, 66, 82); },
    lamp(c) { ART.photo2(c); },
  };
  D.ART = ART;
  // art into a <canvas>
  const pic = (kind, w = 200, h = 150, k = 1) => { const cv = A.makeCanvas(w * 2, h * 2), x = cv.getContext('2d'); cv.style.width = w + 'px'; cv.style.height = h + 'px'; x.scale(2, 2); x.translate(w / 2, h / 2); x.scale(k, k); ART[kind](x); return cv; };
  D.pic = pic;

  // ---------- keepsakes ----------
  // line = what the customer says when they get it back
  const KV = (D.KV = [
    { id: 'thu', art: 'letter', on: ['jacket', 'bag'], name: 'Lá thư chưa gửi', text: 'Tờ giấy gấp tư, mở đầu bằng “Gửi cậu bàn bên”. Người viết chưa bao giờ bỏ vào phong bì.', line: 'Trời... lá thư này mình tưởng mất từ hồi cấp ba! Chắc giờ gửi cũng chưa muộn.' },
    { id: 've', art: 'ticket', on: ['jacket', 'sneaker'], name: 'Vé tàu một chiều', text: 'Vé tàu đi biển, chỗ số 7. Góc vé có ghi vội: “Nhớ mang áo ấm.”', line: 'Chuyến tàu đó mình đi với người bạn thân nhất. Mình tìm cái vé này mãi!' },
    { id: 'veso', art: 'lottery', on: ['jacket', 'bag'], money: 40000, name: 'Tờ vé số', text: 'Vé số còn nguyên, dò lại thì trúng giải khuyến khích 40.000đ. Khách chưa biết.', line: 'Trúng thật hả? Tiệm mà im thì mình cũng chẳng hay. Quý tiệm ghê!', miss: 'À, hình như trong túi mình có tờ vé số... Tiệm có thấy không? Thôi, chắc mình nhớ nhầm.' },
    { id: 'la', art: 'leaf', on: ['jacket', 'bag', 'vase'], name: 'Chiếc lá ép', text: 'Lá đỏ ép phẳng, giòn tan. Có người đã giữ nó rất cẩn thận.', line: 'Lá này ở sân trường cũ đó. Người ta chặt cái cây mất rồi, còn mỗi nó.' },
    { id: 'huychuong', art: 'medal', on: ['sneaker'], name: 'Huy chương 42 km', text: 'Huy chương nhỏ xíu nhét dưới lót giày. Mặt sau khắc: “Về cuối, nhưng về tới.”', line: 'Mình giấu nó dưới lót giày cho may mắn đó, đừng cười nha!' },
    { id: 'vo', art: 'shell', on: ['sneaker', 'vase', 'teddy'], name: 'Vỏ sò', text: 'Áp vào tai vẫn nghe ù ù như có sóng.', line: 'Vỏ sò của chuyến đi biển đầu tiên! Áp tai nghe thử đi, có sóng thật đó.' },
    { id: 'xu', art: 'coin', on: ['sneaker', 'bag', 'radio'], name: 'Đồng xu bình an', text: 'Đồng xu lỗ vuông, mòn nhẵn vì được cầm quá nhiều.', line: 'Đồng xu ông nội cho. Lần nào đi thi mình cũng nắm nó trong tay.' },
    { id: 'khan', art: 'hankie', on: ['bag', 'musicbox'], name: 'Khăn tay thêu', text: 'Ba bông hoa thêu tay, một bông thêu lệch. Chắc là bài tập đầu tiên.', line: 'Bông hoa lệch là do mình thêu hồi bảy tuổi. Mẹ mình giữ tới giờ luôn hả...' },
    { id: 'anh', art: 'photo', on: ['bag', 'radio', 'musicbox'], name: 'Tấm ảnh cưới', text: 'Hai người đứng thẳng đơ trước ống kính, tay nắm rất chặt.', line: 'Ba mẹ mình đó! Cả nhà chỉ còn đúng tấm này thôi, cảm ơn tiệm nhiều lắm.' },
    { id: 'rang', art: 'tooth', on: ['teddy', 'musicbox'], name: 'Chiếc răng sữa', text: 'Hộp giấy bé tẹo, bên trong là chiếc răng sữa đầu tiên. Bà tiên răng quên ghé.', line: 'Thảo nào hồi đó mình chờ hoài không thấy tiền dưới gối!' },
    { id: 'tranh', art: 'drawing', on: ['teddy', 'vase'], name: 'Bức tranh sáp màu', text: 'Ngôi nhà, mặt trời, và hai người nắm tay nhau. Góc tranh ghi “Con và gấu”.', line: 'Tranh này mà để lên tường phòng khách thì đẹp nhất nhà!' },
    { id: 'hat', art: 'beads', on: ['teddy', 'musicbox'], name: 'Vòng hạt màu', text: 'Mười tám hạt, xâu bằng chỉ may. Nhỏ tới mức chỉ vừa cổ tay em bé.', line: 'Vòng tay tình bạn hồi mẫu giáo đó! Bạn mình cũng còn giữ một cái.' },
    { id: 'giong', art: 'seeds', on: ['vase', 'jacket'], name: 'Gói hạt giống', text: 'Hạt mười giờ, trên gói ghi: “Trồng khi nào thấy buồn.”', line: 'Mẹ mình để lại đó. Hôm nay mình về gieo liền, có hoa sẽ đem biếu tiệm.' },
    { id: 'nhan', art: 'ring', on: ['musicbox', 'bag'], name: 'Nhẫn cỏ', text: 'Chiếc nhẫn bện bằng cỏ, gắn một bông cúc dại đã khô.', line: 'Ông cầu hôn bà bằng chiếc nhẫn này đó. Nhẫn vàng thì mãi sau mới có.' },
    { id: 'buu', art: 'postcard', on: ['radio', 'jacket', 'sneaker'], name: 'Tấm bưu thiếp', text: 'Bãi biển, cây dừa. Mặt sau chỉ có một dòng: “Ở đây vui, mà thiếu bạn.”', line: 'Bưu thiếp của đứa bạn đi xa. Tối nay mình gọi cho nó mới được.' },
    { id: 'chia', art: 'key', on: ['radio', 'teddy', 'vase'], name: 'Chìa khóa không tên', text: 'Chìa khóa cũ, buộc sợi chỉ xanh. Chẳng biết mở cửa nào.', line: 'Chìa khóa nhà cũ của mình... nhà bán lâu rồi, mà cầm lại vẫn thấy vui.' },
  ]);
  const byId = id => KV.find(k => k.id === id);

  // ---------- the first owner ----------
  // s.sau counts how far the story went; HINT tells what to look for next
  const SAU = (D.SAU = [
    { art: 'stamp', name: 'Con tem giấy', text: 'Dán kín bên trong món đồ là con tem ngả vàng: “Tiệm Sáu Khéo, sửa lần thứ nhất, 1987”. Địa chỉ ghi trên tem chính là tiệm này!' },
    { art: 'note', name: 'Mẩu giấy gấp nhỏ', text: '“Gửi người thợ tới sau. Nếu cái đồng hồ treo tường của tôi còn đó, thử ngó sau lưng nó một chút. - Sáu”' },
    { art: 'photo2', name: 'Tấm ảnh sau đồng hồ', text: 'Hai người đàn ông trẻ đứng trước tiệm. Mặt sau ghi: “Sáu và Bảy, ngày khai trương”. Bảy... có khi nào là chú Bảy hay ghé tiệm?' },
    { art: 'key', name: 'Chìa khóa ngăn kéo', text: 'Chú Bảy đặt vào tay bạn chiếc chìa khóa nhỏ: “Anh Sáu dặn chú, ai làm cái radio này hát lại thì đưa cho người đó. Ngăn kéo dưới quầy đó con.”' },
    { art: 'book', name: 'Sổ nghề của ông Sáu', text: 'Trong ngăn kéo là cuốn sổ chép tay ba mươi năm nghề, và một hộp nhạc tháo dở. Trang cuối ghi: “Cho bé Hạnh. Ba sửa chưa xong, ba xin lỗi con.”' },
    { art: 'lamp', name: 'Bài hát về tới nhà', text: 'Cô Hạnh ngồi nghe hết bài mới lên tiếng: “Bài này ba cô tự nghĩ ra, chưa ai nghe trọn bao giờ.” Tấm ảnh khai trương giờ treo lại trên tường tiệm, đúng chỗ cũ.' },
  ]);
  const HINT = ['Hình như bên trong đồ cũ đôi khi còn sót lại dấu của người thợ trước.', 'Ông Sáu là ai? Cứ để ý những món đồ mang tới tiệm.', 'Mẩu giấy nhắc tới cái đồng hồ treo tường.', 'Đợi chú Bảy ghé tiệm rồi hỏi chuyện tấm ảnh.', 'Chìa khóa này mở ngăn kéo dưới quầy.', 'Bé Hạnh trong cuốn sổ... chắc là người quen.', 'Câu chuyện của ông Sáu đã trọn vẹn.'];
  const ch = () => (G.state && G.state.sau) || 0;
  D.chapter = ch;
  // two quiet days between the big steps, so the story lasts longer than a few evenings
  const rested = n => G.state.day >= ((col().sau[n] || {}).day || 0) + 2;

  // ---------- one card for everything that is found ----------
  function card(o) {
    const m = G.ui.modal(`<div class="findcard"><small>${o.tag}</small><div class="fpic"></div><h2>${o.name}</h2><p>${o.text}</p>${o.extra || ''}</div><div class="row center">${o.keep ? `<button id="kvKeep">${o.keep}</button>` : ''}<button class="primary" id="kvOk">${o.ok}</button></div>`, 'find');
    m.querySelector('.fpic').append(pic(o.art, 240, 170, 1.25)); G.sfx.sparkle();
    m.querySelector('#kvOk').onclick = () => { G.ui.closeModal(); o.fn && o.fn(true); };
    if (o.keep) m.querySelector('#kvKeep').onclick = () => { G.ui.closeModal(); o.fn(false); };
    return m;
  }
  D.card = card;
  // wait for a quiet moment in the shop
  function later(fn, ms = 1100) { const at = G.state; setTimeout(() => { if (G.state !== at) return; if (G.scene !== G.Shop || G.fade.dir || G.ui.modalOpen || G.dialog.isOpen || !G.dayState || G.dayState.ended) return later(fn, 900); fn(); }, ms); }
  D.later = later;
  function chapter(n, extra) {
    const s = G.state, q = SAU[n - 1]; s.sau = n; col().sau[n] = { day: s.day }; G.journal.unread = true; G.log('sau', { chapter: n }); G.save(); G.hud.render();
    card({ tag: `CHUYỆN ÔNG SÁU · ${n}/${SAU.length}`, art: q.art, name: q.name, text: q.text, extra: extra || `<p class="reqnote">${HINT[n]}</p>`, ok: n === SAU.length ? 'Cảm ơn ông Sáu' : 'Cất vào nhật ký', fn: () => { G.Shop && G.scene === G.Shop && G.Shop.panel(); } });
  }
  D.add = (kind, id) => {
    const q = col()[kind]; if (q[id]) return; q[id] = { day: G.state.day }; G.journal.unread = true; G.hud.render();
    const name = kind === 'dai' ? G.crafts.STATIONS[id].name : kind === 'nhac' ? G.crafts.SONGS[id].name : ''; if (name) setTimeout(() => G.ui.toast(`<b>Nhật ký +</b> ${kind === 'dai' ? 'đài' : 'bản nhạc'} “${name}”`, 'tip'), 900);
  };

  // ---------- on the bench: something slips out and lies on the mat ----------
  let glint = null; // {o, kind, t}
  const SPOT = { x: 736, y: 500 };
  D.onBench = () => (glint && G.scene === G.Bench && !G.Bench.task && !G.Bench.camTo && glint.t > 0.6 && glint.o === G.Bench.order ? SPOT : null);
  function drop(b) {
    const o = b.order, s = G.state; if (o.dropped || s.demo) return;
    let kind = null;
    if (!o.own && !o.sau && !o.returnKind) { if ((ch() === 0 && s.day >= 2) || (ch() === 1 && rested(1))) kind = 'sau'; }
    if (!kind && o.kv) kind = 'kv'; if (!kind) return;
    o.dropped = kind; glint = { o, kind, t: 0 }; setTimeout(() => { if (glint) G.sfx.pop(); }, 700);
    G.tutorial('glint', 'Có gì đó <b>rơi ra</b> từ món đồ. Bấm vào chỗ lấp lánh trên thảm để xem.');
  }
  function openGlint() {
    const { o, kind } = glint; glint = null;
    if (kind === 'sau') return chapter(ch() + 1);
    const k = byId(o.kv), fresh = !D.has('kv', k.id); col().kv[k.id] = col().kv[k.id] || { day: G.state.day, who: o.own ? '' : o.customer.name }; G.journal.unread = true; G.hud.render(); G.save();
    if (o.own) return card({ tag: fresh ? 'KỶ VẬT MỚI' : 'KỶ VẬT', art: k.art, name: k.name, text: k.text, ok: 'Cất vào hộp kỷ vật' });
    card({ tag: fresh ? 'KỶ VẬT MỚI' : 'KỶ VẬT', art: k.art, name: k.name, text: k.text, ok: 'Để dành đưa khách', keep: k.money ? 'Giữ luôn' : '', fn: back => { o.kvFound = back ? 'back' : 'keep'; if (!back) { G.state.money += k.money; if (G.dayState) G.dayState.earned += k.money; G.hud.render(); G.sfx.cash(); } G.log('keepsake', { id: k.id, back: back ? 1 : 0 }); } });
  }
  // what it changes at pickup: read by the shop when the customer pays
  D.pickup = o => {
    if (!o.kvFound || o.kvDone) return null; const k = byId(o.kv); o.kvDone = true;
    return o.kvFound === 'back' ? { text: k.line, rep: 0.12, note: `Trả lại: ${k.name.toLowerCase()}` } : { text: k.miss, rep: -0.2, note: 'Khách hơi ngờ ngợ' };
  };

  const B = G.Bench, fin = B.finishTask, down = B.down, draw = B.draw, upd = B.update, enter = B.enter;
  B.enter = function (a) { if (glint && glint.o !== a.order) { glint.o.dropped = null; glint = null; } enter.call(this, a); };
  B.finishTask = function (q, n) { fin.call(this, q, n); drop(this); };
  B.update = function (dt) { upd.call(this, dt); if (glint && !this.task) glint.t += dt; };
  B.down = function (x, y) {
    if (D.onBench()) { const p = this.toScreen(this.inst.ox + SPOT.x, this.inst.oy + SPOT.y); if (Math.hypot(x - p.x, y - p.y) < 46) return openGlint(); }
    down.call(this, x, y);
  };
  B.draw = function (c) {
    draw.call(this, c); if (!glint || glint.o !== this.order || this.task || this.camTo) return; G.base();
    const p = this.toScreen(this.inst.ox + SPOT.x, this.inst.oy + SPOT.y), k = Math.min(1, glint.t / 0.7), y = p.y - (1 - k) * 150 - Math.abs(Math.sin(k * Math.PI * 2)) * 16 * (1 - k), pu = 1 + Math.sin(G.time * 4) * 0.06;
    c.save(); c.translate(p.x, y); if (k >= 1) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 58 * pu); g.addColorStop(0, 'rgba(255,226,140,.75)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; A.circle(c, 0, 0, 58 * pu); c.fill(); }
    c.rotate((1 - k) * 3); c.scale(0.5 * pu, 0.5 * pu); ART[glint.kind === 'sau' ? SAU[ch()].art : byId(glint.o.kv).art](c); c.restore();
    if (k >= 1) for (let i = 0; i < 4; i++) { const q = (G.time * 0.8 + i / 4) % 1, a = i * 1.7 + 0.4, s = 5 * Math.sin(q * Math.PI); c.fillStyle = '#fffbe0'; c.save(); c.translate(p.x + Math.cos(a) * 38, p.y + Math.sin(a) * 30); c.beginPath(); c.moveTo(0, -s * 2); c.lineTo(s * 0.4, -s * 0.4); c.lineTo(s * 2, 0); c.lineTo(s * 0.4, s * 0.4); c.lineTo(0, s * 2); c.lineTo(-s * 0.4, s * 0.4); c.lineTo(-s * 2, 0); c.lineTo(-s * 0.4, -s * 0.4); c.fill(); c.restore(); }
  };

  // ---------- in the shop: the clock and the drawer ----------
  D.clock = () => { if (ch() === 2) return chapter(3); G.ui.toast(ch() > 2 ? 'Chiếc đồng hồ của ông Sáu vẫn chạy đúng giờ.' : 'Chiếc đồng hồ cũ, có sẵn từ lúc bạn thuê tiệm.'); G.sfx.clack(); };
  D.drawer = () => {
    if (ch() < 4) { G.sfx.clack(); return G.ui.toast('Ngăn kéo khóa chặt. Không biết ai giữ chìa.'); }
    if (ch() === 4) { G.sfx.clack(); return chapter(5, '<p class="reqnote">Học được mẹo trong sổ: từ nay tiền công +5%.</p>'); }
    card({ tag: 'NGĂN KÉO CỦA ÔNG SÁU', art: 'book', name: 'Sổ nghề', text: ['“Đồ hư không đáng sợ. Đáng sợ là người ta quên vì sao từng thương nó.”', '“Đừng hỏi khách món này bao nhiêu tiền. Hỏi họ có nó từ khi nào.”', '“Tay nhanh thì được việc, tay chậm thì được đồ.”', '“Vết sửa đẹp là vết sửa kể được chuyện.”'][G.state.day % 4], ok: 'Khép sổ lại' });
  };
  const sDraw = G.Shop.draw;
  G.Shop.draw = function (c) {
    sDraw.call(this, c); const n = ch(); if (n !== 2 && n !== 4 || G.dialog.isOpen) return; const [x, y] = n === 2 ? [860, 240] : [720, 662];
    for (let i = 0; i < 5; i++) { const q = (G.time * 0.6 + i / 5) % 1, a = i * 1.26 + 0.3; c.globalAlpha = Math.sin(q * Math.PI); c.fillStyle = '#ffe9a0'; A.circle(c, x + Math.cos(a) * 34, y + Math.sin(a) * 26 - q * 8, 3); c.fill(); } c.globalAlpha = 1;
  };
  // the drawer is part of the counter; the framed photo comes back at the end of the story
  D.drawDrawer = c => {
    c.fillStyle = 'rgba(40,20,8,.35)'; A.rr(c, 670, 634, 100, 58, 8); c.fill(); const g = c.createLinearGradient(0, 636, 0, 690); g.addColorStop(0, '#a9744a'); g.addColorStop(1, '#7a4c2c'); c.fillStyle = g; A.rr(c, 673, 637, 94, 52, 7); c.fill(); c.strokeStyle = 'rgba(50,25,10,.5)'; c.lineWidth = 2; A.rr(c, 680, 644, 80, 38, 5); c.stroke();
    c.fillStyle = '#d9b45a'; A.rr(c, 711, 653, 18, 21, 6); c.fill(); c.fillStyle = '#3b2610'; A.circle(c, 720, 660, 3.4); c.fill(); c.beginPath(); c.moveTo(718.4, 661); c.lineTo(721.6, 661); c.lineTo(723, 669); c.lineTo(717, 669); c.fill();
  };
  D.drawRoom = c => {
    if (ch() < SAU.length) return; c.save(); c.translate(860, 362); c.fillStyle = '#5a3820'; A.rr(c, -32, -26, 64, 52, 4); c.fill(); c.fillStyle = '#d9b45a'; c.fillRect(-29, -23, 58, 46); c.scale(0.44, 0.44); c.beginPath(); c.rect(-62, -48, 124, 96); c.clip(); c.rotate(-0.05); ART.photo2(c); c.restore();
  };

  // ---------- the days ----------
  const plan = {
    3: { who: 'Chú Bảy', type: 'radio', wish: 'st_la', text: 'Tiệm có tấm ảnh đó à? Người đứng cạnh chú là anh Sáu, chủ cũ của tiệm này. Cái radio này của ảnh. Hồi đó khuya khuya ảnh hay phát sóng nói chuyện một mình. Làm nó hát lại giúp chú đi.', story: 'Đúng giọng anh Sáu rồi... Chú tưởng không bao giờ được nghe lại nữa.' },
    5: { who: 'Cô Hạnh', type: 'musicbox', text: 'Chú Bảy kể với cô rồi. Hộp nhạc này ba cô làm dở, cô tìm nó suốt hai mươi năm. Tiệm làm nốt phần còn lại giúp ba cô nhé.', story: 'Đây là bài ba cô tự soạn. Cô nhớ ra rồi, ba hay huýt sáo bài này mỗi lần dọn hàng.' },
  };
  const waiting = n => (G.state.redos || []).some(r => (r.saved || '').includes(`"sau":${n}`)) || G.carry.some(c => c.o && c.o.sau === n);
  const start = G.startDay;
  G.startDay = () => {
    start(); const s = G.state, ds = G.dayState, r = G.rng(s.day * 4241 + 29); if (s.demo) return;
    const plain = ds.orders.filter(o => !o.returnKind && !o.overnight && !o.own && o.status === 'new'), n = ch(), p = plan[n];
    const o0 = plain.find(o => !o.reporter && !G.ITEMS[o.type].dress) || plain[0];
    if (p && o0 && !ds.orders.some(o => o.sau === n) && !waiting(n) && rested(n)) {
      const cust = G.CUSTOMERS.find(c => c.name === p.who), twin = ds.orders.find(o => o !== o0 && o.customer === cust); if (twin) twin.customer = o0.customer;
      const inst = G.makeItem(p.type, { rng: r, plain: true }); if (p.type === 'musicbox') inst.zones.find(z => z.type === 'wind').song = 'sau';
      const w = p.wish && G.WISHES.tune.find(q => q.id === p.wish);
      Object.assign(o0, { type: p.type, inst, customer: cust, text: p.text, story: p.story, base: G.ITEMS[p.type].base * 1.5, req: null, sev: 'light', sau: n, reporter: false, grownUp: false, wishes: w ? [{ id: w.id, zoneId: 'tune', text: w.text, clarify: w.clarify }] : [] });
    }
    // which orders carry a keepsake: things not found yet come first
    const all = plain.concat(ds.online ? [ds.online] : []);
    all.forEach((o, i) => {
      if (o.sau || o.kv) return; if (s.day === 1 ? i !== 0 : r() > 0.6) return;
      const fit = KV.filter(k => k.on.includes(o.type) && !all.some(q => q.kv === k.id)), news = fit.filter(k => !D.has('kv', k.id)), list = news.length ? news : fit; if (list.length && (news.length || r() < 0.35)) o.kv = G.pick(list, r).id;
    });
  };
  const pick0 = G.career.onPickup;
  G.career.onPickup = (o, q, f) => { pick0(o, q, f); if (o.sau === 3 && ch() === 3) { G.state.sau = 3.5; later(() => { if (ch() === 3.5) chapter(4); }); } if (o.sau === 5 && ch() === 5) { G.state.sau = 5.5; later(() => { if (ch() !== 5.5) return; G.crafts.playSong('sau'); chapter(6, '<p class="reqnote">Uy tín +0,5. Cả xóm nhớ lại Tiệm Sáu Khéo.</p>'); G.state.rep = Math.min(5, G.state.rep + 0.5); G.hud.render(); }, 1600); } };
  // a reload between the pickup and the card must not lose the chapter
  const sEnter = G.Shop.enter;
  G.Shop.enter = function () { sEnter.call(this); const n = ch(); if (n === 3.5) later(() => { if (ch() === 3.5) chapter(4); }); if (n === 5.5) later(() => { if (ch() === 5.5) chapter(6); }); };
  const mult = G.career.payMult; G.career.payMult = o => mult(o) * (ch() >= 5 ? 1.05 : 1);
  G.addWish('tune', { id: 'st_la', when: () => false, text: 'Mấy đài quen chú nghe chán rồi. Tìm giúp chú cái sóng không có tên ấy.', clarify: 'Dò thật chậm giữa các đài. Chỗ nào nghe giọng một người nói vọng lại là nó.', fail: 'Không phải đài này. Chú tìm cái sóng không tên cơ...', check: z => z.station === 'la' });

  // ---------- journal page ----------
  D.page = () => {
    const q = col(), n = Math.floor(ch()), K = G.crafts, cnt = k => Object.keys(q[k]).length;
    const kv = KV.map((k, i) => q.kv[k.id] ? `<div class="jfind" data-kv="${i}"><i></i><b>${k.name}</b><small>${q.kv[k.id].who ? 'của ' + q.kv[k.id].who + ' · ' : ''}ngày ${q.kv[k.id].day}</small></div>` : '<div class="jfind unk"><i>?</i><b>Chưa tìm thấy</b><small>&nbsp;</small></div>').join('');
    const snd = (list, kind, ic) => Object.entries(list).map(([id, v]) => q[kind][id] ? `<button class="jsnd" data-${kind}="${id}">${ic} ${v.name}</button>` : `<span class="jsnd unk">${ic} ???</span>`).join('');
    return `<h4>Chuyện ông Sáu <small>${n}/${SAU.length}</small></h4><div class="jsau">${SAU.map((c, i) => i < n ? `<div class="jst2" data-sau="${i}"><i></i><div><b>${c.name}</b><p>${c.text}</p></div></div>` : '').join('')}<p class="jhint2">${HINT[n]}</p></div>
      <h4>Hộp kỷ vật <small>${cnt('kv')}/${KV.length}</small></h4><div class="jfinds">${kv}</div>
      <h4>Bản nhạc <small>${cnt('nhac')}/${Object.keys(K.SONGS).length} · bấm để nghe</small></h4><div class="jsnds">${snd(K.SONGS, 'nhac', '♪')}</div><h4>Đài đã dò được <small>${cnt('dai')}/${Object.keys(K.STATIONS).length}</small></h4><div class="jsnds">${snd(K.STATIONS, 'dai', '📻')}</div>`;
  };
  D.mount = m => {
    m.querySelectorAll('[data-kv]').forEach(e => { const k = KV[+e.dataset.kv]; e.querySelector('i').append(pic(k.art, 96, 72, 0.6)); e.title = k.text; });
    m.querySelectorAll('[data-sau]').forEach(e => e.querySelector('i').append(pic(SAU[+e.dataset.sau].art, 104, 78, 0.68)));
    m.querySelectorAll('[data-nhac]').forEach(e => (e.onclick = () => G.crafts.playSong(e.dataset.nhac)));
    m.querySelectorAll('[data-dai]').forEach(e => (e.onclick = () => G.ui.toast(G.crafts.STATIONS[e.dataset.dai].lines[0])));
  };
})();
