/* Xưởng Nhỏ - craftsman's journal: customers, colour recipes, knowledge, stories */
(() => {
  'use strict';
  const J = (G.journal = {});
  const S = () => { const s = G.state; s.journal = s.journal || {}; const j = s.journal; j.colors = j.colors || []; j.know = j.know || {}; j.dict = j.dict || {}; j.stories = j.stories || []; return j; };
  const notify = msg => { G.ui.toast(`<b>Nhật ký +</b> ${msg}`, 'tip'); J.unread = true; G.hud.render(); };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const memOf = name => (G.state.mem[name] = G.state.mem[name] || { visits: 0, lastQ: 0, lastItem: '', lastMet: true });

  const NOTE = {
    hide: 'Thích đường khâu kín đáo', bold: 'Thích phong cách nổi bật', red: 'Tin màu đỏ là may mắn', white: 'Thích chỉ trắng tinh khôi',
    orig: 'Muốn giữ đúng màu cũ', sky: 'Từng muốn đổi sang màu bầu trời', sun: 'Từng muốn đổi sang màu nắng sớm', leaf: 'Từng muốn đổi sang màu lá non',
    same: 'Muốn chi tiết mới giống hệt cũ', odd: 'Thích điểm nhấn khác màu', shiny: 'Thích chi tiết ánh kim',
    gentle: 'Đồ mỏng, cần tẩy nhẹ tay', spotless: 'Rất kỹ chuyện sạch sẽ', sturdy: 'Cần đồ thật chắc chắn',
  };
  const CLEANERS = [['water', 'Nước'], ['soap', 'Xà phòng'], ['degreaser', 'Tẩy dầu'], ['alcohol', 'Cồn']];
  const LEATHER = [['water', 'Nước'], ['saddle', 'Xà phòng yên ngựa'], ['vinegar', 'Nước giấm'], ['alcohol', 'Cồn']];
  const SYM = { good: ['✓', 'good', 'hiệu quả'], ok: ['△', 'mid', 'tạm được'], bad: ['✗', 'bad', 'không hợp'] };

  // ---------- recording API ----------
  J.addColor = (name, drops, hex, src) => {
    const j = S(), ent = Object.entries(drops).filter(([, v]) => v > 0); if (!ent.length) return;
    const g = ent.reduce((a, [, v]) => gcd(a, v), 0), rec = {}; ent.forEach(([k, v]) => (rec[k] = v / g));
    const key = JSON.stringify(rec);
    if (j.colors.some(c => c.name === name || JSON.stringify(c.rec) === key)) return;
    j.colors.push({ name, rec, hex, src, day: G.state.day }); notify(`công thức màu “${name}”`);
  };
  J.learnStain = (stain, used, eff) => {
    const j = S(), k = (j.know[stain] = j.know[stain] || {}); let added = false;
    for (const c of new Set(used)) { if (k[c]) continue; const e = eff[stain][c]; k[c] = e >= 0.8 ? 'good' : e >= 0.4 ? 'ok' : 'bad'; added = true; }
    if (added) notify(`kiến thức tẩy vết ${G.STAIN[stain].name.toLowerCase()}`);
  };
  J.stainHint = (stain, c) => (S().know[stain] || {})[c];
  J.learnGlue = (id, ok) => { const j = S(), k = (j.know.glue = j.know.glue || {}); if (!k[id]) { k[id] = ok ? 'good' : 'bad'; notify('kiến thức về keo dán'); } };
  J.learnFacts = (stain, map) => {
    const j = S(), k = (j.know[stain] = j.know[stain] || {}); let added = false;
    Object.entries(map).forEach(([c, v]) => { if (!k[c]) { k[c] = v; added = true; } });
    if (added) notify(`kiến thức tẩy vết ${G.STAIN[stain].name.toLowerCase()}`);
  };
  J.learnGlueFacts = map => {
    const j = S(), k = (j.know.glue = j.know.glue || {}); let added = false;
    Object.entries(map).forEach(([c, v]) => { if (!k[c]) { k[c] = v; added = true; } });
    if (added) notify('kiến thức về keo dán');
  };
  J.learnProc = res => {
    const j = S(); j.proc = j.proc || {};
    let added = false;
    if (!j.proc.known) { j.proc.known = true; added = true; }
    (res || []).forEach(r => { j.proc.seen = j.proc.seen || []; if (!j.proc.seen.includes(r.text)) { j.proc.seen.push(r.text); added = true; } });
    if (added) notify('quy trình phục hồi giày da');
  };
  J.learnWish = w => { const j = S(); if (j.dict[w.id] || !w.clarify) return; j.dict[w.id] = { text: w.text, meaning: w.clarify }; notify('giải mã một lời dặn mới'); };
  J.knownWish = id => S().dict[id];
  J.note = (name, wishId) => { const m = memOf(name), t = NOTE[wishId]; if (!t) return; m.notes = m.notes || []; if (!m.notes.includes(t)) m.notes.push(t); };
  J.told = (name, line) => { const m = memOf(name); m.told = m.told || []; if (line && !m.told.includes(line)) m.told.push(line); };
  J.addStory = o => {
    const j = S();
    j.stories.unshift({ item: o.inst.name, cust: o.customer.name, story: o.story, q: o.quality, day: G.state.day, img: o.after || '' });
    j.stories = j.stories.slice(0, 24);
  };

  // ---------- book UI ----------
  const recipeHtml = rec => Object.entries(rec).map(([k, v]) => `<span class="rchip"><i style="background:${G.PIGMENTS[k].hex}"></i>${G.PIGMENTS[k].name} ${v}</span>`).join('');
  const empty = t => `<div class="jempty">${t}</div>`;
  function pageCustomers() {
    return `<div class="jgrid">${G.CUSTOMERS.map((c, i) => {
      const m = G.state.mem[c.name];
      if (!m || (!m.visits && !(m.told || []).length && !(m.notes || []).length)) return `<div class="jcust unknown"><div class="jpor q">?</div><div><b>???</b><small>Chưa phục vụ</small></div></div>`;
      return `<div class="jcust"><div class="jpor" data-i="${i}"></div><div><b>${c.name}</b><small>${c.role} · ${m.visits ? `đã ghé ${m.visits} lần · lần gần nhất ${G.grade(m.lastQ).toLowerCase()}` : 'đang phục vụ lần đầu'}</small>
        <div class="jtags">${(m.notes || []).map(n => `<span class="jtag">${n}</span>`).join('') || '<span class="jtag dim">Chưa rõ sở thích</span>'}</div>
        ${(m.told || []).map(t => `<p class="jq">“${t}”</p>`).join('')}</div></div>`;
    }).join('')}</div>`;
  }
  function pageColors() {
    const j = S();
    return j.colors.length ? `<p class="jintro">Màu pha khớp từ 85% trở lên được ghi lại. Ở khay màu, bấm <b>Sổ công thức</b> để dùng lại.</p><div class="jcolors">${j.colors.map(c => `<div class="jcol"><span class="jsw" style="background:${c.hex}"></span><div><b>${c.name}</b><div>${recipeHtml(c.rec)}</div><em>${c.src} · ngày ${c.day}</em></div></div>`).join('')}</div>`
      : empty('Chưa có công thức nào.<br>Pha màu khớp từ 85% trở lên, công thức sẽ tự được ghi vào đây.');
  }
  function pageKnow() {
    const j = S(), dict = Object.values(G.WISHES || {}).flat().filter(w => w.clarify);
    const known = dict.filter(w => j.dict[w.id]);
    const cell = v => { if (!v) return '<td class="unk">?</td>'; const [s, cls, t] = SYM[v]; return `<td class="${cls}" title="${t}">${s}</td>`; };
    const stains = ['mud', 'coffee', 'oil', 'ink'];
    const glue = j.know.glue || {};
    return `<h4>Vết bẩn × dung dịch</h4><table class="jtable"><tr><th></th>${CLEANERS.map(c => `<th>${c[1]}</th>`).join('')}</tr>${stains.map(s => `<tr><th>${G.STAIN[s].name}</th>${CLEANERS.map(c => cell((j.know[s] || {})[c[0]])).join('')}</tr>`).join('')}</table>
      <p class="jlegend"><span class="good">✓</span> hiệu quả · <span class="mid">△</span> tạm được · <span class="bad">✗</span> không hợp · <span class="unk">?</span> chưa thử</p>
      ${j.know.oldwax || j.know.salt ? `<h4>Vết trên giày da × dung dịch</h4><table class="jtable"><tr><th></th>${LEATHER.map(c => `<th>${c[1]}</th>`).join('')}</tr>${['oldwax', 'salt'].map(s => `<tr><th>${G.STAIN[s].name}</th>${LEATHER.map(c => cell((j.know[s] || {})[c[0]])).join('')}</tr>`).join('')}</table>` : ''}
      ${j.proc && j.proc.known ? `<h4>Quy trình phục hồi giày da</h4><ol class="jproc"><li>Tháo dây, đặt cây giữ form</li><li>Chải bụi (cả đường may viền đế)</li><li>Tẩy xi cũ / vết muối</li><li>Vệ sinh bên trong</li><li>Trám vết nứt</li><li>Dưỡng da</li><li>Lên màu xi kem</li><li>Đánh bóng, đánh gương (tránh vùng gập)</li></ol>${(j.proc.seen || []).length ? `<div class="jdict">${j.proc.seen.map(t => `<div class="jd"><span>${t}</span></div>`).join('')}</div>` : ''}` : ''}
      <h4>Keo dán đế giày</h4><table class="jtable small"><tr><th>Keo dán giày</th>${cell(glue.glue_shoe)}<th>Keo 502</th>${cell(glue.glue_502)}</tr></table>
      <h4>Từ điển lời dặn <small>${known.length}/${dict.length} đã giải mã</small></h4>
      <div class="jdict">${dict.map(w => j.dict[w.id] ? `<div class="jd"><i>“${w.text}”</i><span>→ ${w.clarify}</span></div>` : '<div class="jd unk"><i>??? chưa gặp</i></div>').join('')}</div>`;
  }
  function pageStories() {
    const j = S();
    return j.stories.length ? `<div class="jstories">${j.stories.map(s => `<div class="jst">${s.img ? `<img src="${s.img}">` : ''}<div><b>${s.item}</b> <small>· ${s.cust} · ngày ${s.day} · ${G.grade(s.q)}</small><p>${s.story}</p></div></div>`).join('')}</div>`
      : empty('Chưa có câu chuyện nào.<br>Mỗi món đồ giao cho khách sẽ được lưu lại ở đây cùng kỷ niệm của nó.');
  }
  J.open = (tab = 0) => {
    J.unread = false; G.hud.render();
    const tabs = ['Khách hàng', 'Công thức màu', 'Kiến thức', 'Câu chuyện', 'Khám phá'];
    const body = [pageCustomers, pageColors, pageKnow, pageStories, G.discover.page][tab]();
    const m = G.ui.modal(`<div class="jbook"><div class="jpage"><div class="jhead"><h2>Nhật ký thợ <small>· ${tabs[tab]}</small></h2><button id="jClose">Đóng</button></div><div class="jbody">${body}</div></div>
      <div class="jtabs">${tabs.map((t, i) => `<button class="jtab t${i} ${i === tab ? 'active' : ''}" data-t="${i}">${t}</button>`).join('')}</div></div>`, 'journal');
    m.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => J.open(+b.dataset.t)));
    m.querySelector('#jClose').onclick = () => G.ui.closeModal();
    if (tab === 4) G.discover.mount(m);
    G.ui.paged(m.querySelector('.jbody'));
    m.querySelectorAll('.jpor[data-i]').forEach(el => el.appendChild(G.art.portrait(G.CUSTOMERS[+el.dataset.i].look)));
  };
  // recipe picker used from the paint station
  J.pickRecipe = cb => {
    const j = S();
    const m = G.ui.modal(`<h2>Sổ công thức màu</h2>${j.colors.length ? `<div class="slist">${j.colors.map((c, i) => `<div class="srow"><span class="sw big" style="background:${c.hex}"></span><div><b>${c.name}</b><small>${recipeHtml(c.rec)}</small></div><button class="primary sm" data-c="${i}">Dùng</button></div>`).join('')}</div>` : '<p class="muted">Chưa có công thức nào được ghi lại.</p>'}<div class="row"><button id="rClose">Đóng</button></div>`);
    m.querySelector('#rClose').onclick = () => G.ui.closeModal();
    m.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { G.ui.closeModal(); cb(j.colors[+b.dataset.c]); }));
  };
})();
