// Run with Node 20+ and playwright installed: node --test 04_Playtest/game.test.cjs
// Set GAME_URL to exercise a deployment. Each case gets a separate browser context.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = process.env.GAME_URL || pathToFileURL(path.resolve(__dirname, '../game/index.html')).href;
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.CHANNEL || undefined }); });
after(async () => { await browser?.close(); });

function scenario(name, run) {
  test(name, async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.setDefaultTimeout(10000);
    try {
      await page.addInitScript(() => {
        window.check = (ok, label) => { if (!ok) throw Error(label); };
        window.tap = selector => {
          const el = document.querySelector(selector);
          check(el && !el.disabled, selector);
          el.click();
        };
        window.advance = (frames = 55) => {
          for (let i = 0; i < frames; i++) G.scene.update(.05);
        };
        // Open a real repair task without waiting for the camera tween.
        window.work = (task, type) => {
          const orders = G.dayState.orders;
          const order = type
            ? { ...orders[0], type, inst: G.makeItem(type, {rng:G.rng(10), easy:true}), wishes:[] }
            : orders.find(o => o.inst.zones.some(z => z.task === task));
          const z = order.inst.zones.find(z => z.task === task);
          check(z, task);
          G.setScene(G.Bench, {order});
          G.Bench.camTo = null;
          G.Bench.startTask(z);
          G.Bench.camTo = null;
          return z;
        };
        // customers come by themselves: hold them back to look at one thing at a time, or let the next one in
        window.quiet = () => { const ds = G.dayState; ds.sprites = ds.sprites.filter(s => s.order.returnKind === 'redo'); ds.spawnT = 1e9; };
        window.letIn = () => { G.dayState.spawnT = 0; };
        window.world = ({x,y}) => ({x:x + G.Bench.inst.ox, y:y + G.Bench.inst.oy});
      });
      await page.goto(url, {timeout: 45000});
      await page.waitForSelector('#mNew');
      await page.evaluate(() => {
        G.state = G.newState();
        G.state.tut = {shop:1, first:1, accept:1, bench:1};
        G.setScene(G.Shop);
        G.ui.closeModal();
        quiet();
      });
      await run(page);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}

scenario('Laptop, open from the start, prices, shipping and receipts', async p => {
  await p.evaluate(() => {
    const ds = G.dayState;
    check(ds.clock >= 8 && !document.querySelector('#openNow'), 'no preparation hour');
    G.supply.openLaptop();
    const icons = [...document.querySelectorAll('.dic')];
    check(icons.length === 3 && new Set(icons.map(i => i.offsetWidth + ':' + i.offsetHeight)).size === 1, 'icons');
    const frame = document.querySelector('.lap');
    tap('#aMart');
    const tabs = document.querySelectorAll('[data-tab]');
    for (const t of tabs) {
      tap('[data-tab="' + t.dataset.tab + '"]');
      check(frame === document.querySelector('.lap'), 'laptop remounted');
    }
    tap('[data-tab="0"]');
    check(!document.querySelector('details').open, 'details collapsed');
    tap('summary');
    tap('[data-inc=soap]');
    check(document.querySelector('details').open, 'details lost');
    const money = G.state.money, stock = G.stockPercent('soap');
    check(document.querySelectorAll('[name=ship]').length === 2, 'two delivery options');
    tap('#mBuy');
    check(G.state.money === money - 9000, 'standard fee');
    tap('[data-inc=soap]');
    tap('[value=fast]');
    tap('#mBuy');
    check(G.state.money === money - 28000, 'express fee');
    const eta = G.state.deliveries.find(d => d.ship === 'fast').hour;
    check(Math.abs(eta - ds.clock - 1/6) < 1e-8, '10 minutes');
    ds.clock = eta - .01;
    advance(1);
    check(G.stockPercent('soap') === stock, 'early arrival');
    ds.clock = eta;
    advance(3);
    check(G.stockPercent('soap') === stock + 100 && !ds.sprites.length, 'express arrival');
    tap('#lClose');
    ds.clock = 17.9;
    G.supply.openMart();
    check(document.querySelector('[value=fast]').disabled, 'late express');
    tap('#lClose');
    G.state.day++;
    advance(1);
    G.startDay();
    check(G.dayState.receipts.length === 1 && G.stockPercent('soap') === stock + 200, 'morning receipt');
  });
});

scenario('Multi-buy, reserve rollover, selection, consumption and save migration', async p => {
  await p.evaluate(() => {
    const ds = G.dayState, b = G.Bench;
    G.supply.openMart();
    tap('[data-inc=glue_shoe]');
    tap('[data-inc=glue_shoe]');
    tap('[value=fast]');
    const before = G.stockPercent('glue_shoe');
    tap('#mBuy');
    tap('#lClose');
    const glue = work('glue');
    ds.clock += 1/6;
    advance(2);
    check(G.stockPercent('glue_shoe') === before + 200, 'two tubes delivered at bench');
    G.state.supplies.glue_shoe = 2.01;
    for (const [task,key,tool] of [['glue','glue_shoe','glue_shoe'],['clean','soap','soap'],['sew','thread:navy','navy']]) {
      const z = task === 'glue' ? glue : work(task);
      const pct = () => G.stockPercent(key), start = pct();
      for (let i=0; i<3; i++) tap('[data-k="' + tool + '"]');
      check(pct() === start, task + ' selection charged');
      if (task === 'sew') {
        const a = G.resample(z.pts,15)[0], off = z.width + 6;
        b.task.down(world({x:a.x+a.nx*off, y:a.y+a.ny*off}));
        check(pct() === start-1, 'one stitch');
      } else {
        const w = world(task === 'glue' ? z.edge[0] : z);
        b.task.down(w);
        const left = pct();
        b.task.down(w);
        check(pct() < left && left < start, task + ' repeated use');
      }
    }
    check(G.stockPercent('glue_shoe') === 99.3, 'rollover');
    work('paint');
    const tube = G.ST.tubes[0];
    b.task.down(tube);
    b.task.down(tube);
    check(G.stockPercent('paint:'+tube.k) === 96, 'two drops');
    G.save();
    check(G.load().supplies.glue_shoe === G.state.supplies.glue_shoe, 'fractional save');
    const old = G.newState();
    old.stockV = 1;
    old.supplies.glue_shoe = 1;
    delete old.supplies['paint:red'];
    G.supply.init(old);
    check(old.supplies.glue_shoe === 1 && old.supplies['paint:red'] === 1, 'legacy save');
  });
});

scenario('Shoe care and 3D printing consume stock only during use', async p => {
  await p.evaluate(() => {
    const b = G.Bench;
    for (const [task,tool,key] of [['cream','black','cream:black'],['wash','soap','saddle'],
        ['shine','wax','wax'],['inside','powder','powder'],['spray','can','spray']]) {
      const z = work(task, ['inside','spray'].includes(task) ? 'chelsea' : 'oxford');
      const start = G.stockPercent(key);
      tap('[data-k="' + tool + '"]');
      check(G.stockPercent(key) === start, task + ' charged on selection');
      const w = world(task === 'shine' ? {x:684,y:372} : z.cells?.[0] || {x:400,y:300});
      b.ptr = w;
      b.ptrDown = true;
      b.task.down(w);
      b.task.move?.(w);
      b.task.update?.(.05);
      b.ptrDown = false;
      check(G.stockPercent(key) < start, task + ' no charge');
    }
    const z = work('print');
    z.target.d = 33;
    tap('#mRec');
    tap('[data-f=black]');
    const pct = () => G.stockPercent('fil:black'), start = pct();
    tap('#pGo');
    check(pct() === start, 'charged before printing');
    b.task.update(.05);
    check(pct() < start && pct() > start-1, 'partial print');
  });
});

scenario('Stock alerts, empty paint, replacement parts and no charge on rejection', async p => {
  await p.evaluate(() => {
    const ds = G.dayState, money = G.state.money;
    tap('#onlineOrder');
    tap('#rejectOnline');
    check(ds.online.status === 'declined' && G.state.money === money, 'reject');
    G.state.supplies.glue_shoe = 0;
    const order = ds.orders.find(o => o.inst.zones.some(z => z.task === 'glue'));
    check(G.supply.shortages(order).some(s => s.includes('Keo')), 'stock warning');
    G.state.supplies['paint:red'] = .02;
    work('paint');
    const red = G.ST.tubes.find(t => t.k === 'red');
    G.Bench.task.down(red);
    G.Bench.task.down(red);
    check(G.stockPercent('paint:red') === 0, 'negative paint');
    G.parts.showcase(G.state, ds);
    const bag = ds.orders.find(o => o.type === 'bag');
    const part = bag.inst.zones.find(z => z.task === 'part');
    G.setScene(G.Bench, {order:bag});
    G.Bench.camTo = null;
    G.Bench.startTask(part);
    part.target.w += 8; // Align the measurement fixture with the starting jaw.
    tap('#mRec');
    tap('[data-f=black]');
    const start = G.stockPercent('fil:black');
    tap('#pGo');
    check(G.stockPercent('fil:black') === start, 'charged before part print');
    G.Bench.task.update(.05);
    check(G.stockPercent('fil:black') < start, 'part print progress');
  });
});

scenario('Online request, manual packing, resume, courier pickup and payment', async p => {
  await p.click('#onlineOrder');
  await p.click('#laterOnline');
  await p.click('#onlineOrder');
  await p.click('#takeOnline');
  await p.evaluate(() => {
    const ds = G.dayState, o = ds.online;
    advance();
    const sp = ds.sprites[0];
    G.Shop.down(sp.x, sp.foot-250);
    check(sp.state === 'parcel' && o.status === 'accepted', 'receive shipment');
    // Isolate packing from the repair minigames.
    o.status = 'ready';
    o.quality = 91;
    o.wishes = [];
    o.inst.zones.forEach(z => { z.found = z.done = true; z.quality = 91; });
    o.after = o.before;
    G.Shop.panel();
  });
  const desk = p.locator('.packing canvas');
  async function open() {
    await p.click('#packOrder');
    await desk.waitFor();
    await p.locator('.packCard').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  }
  async function drag(x,y,u,v) {
    const b = await desk.boundingBox();
    const move = (x,y,steps=1) => p.mouse.move(b.x+x*b.width/800,b.y+y*b.height/400,{steps});
    await move(x,y);
    await p.mouse.down();
    await move(u,v,12);
    await p.mouse.up();
  }
  async function step(n) {
    assert.equal(await p.evaluate(() => G.dayState.online.packStep), n);
    assert.equal(await p.isDisabled('#packSend'), n !== 4);
  }
  await open();
  await drag(126,200,190,100);
  await step(0);
  await drag(126,200,400,200);
  await step(1);
  await drag(400,60,400,200);
  await step(1);
  await drag(400,340,400,200);
  await step(2);
  await drag(148,200,400,200);
  await p.click('#packLater');
  await open();
  assert.ok(Math.abs(await p.evaluate(() => G.dayState.online.taped) - .5) < .02);
  await drag(400,200,564,200);
  await step(3);
  await drag(672,201,310,140);
  await step(3);
  await drag(672,201,462,259);
  await step(4);
  await p.click('#packSend');
  await p.evaluate(() => {
    advance();
    const sp = G.dayState.sprites[0];
    check(sp.state === 'pickup', 'courier pickup');
    G.Shop.down(sp.x,sp.foot-250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  await p.evaluate(() => {
    const ds = G.dayState;
    check(ds.online.status === 'done' && ds.served === 1 && ds.earned > 0, 'payment');
    letIn();
    advance(145);
    check(ds.sprites[0].state === 'counter' && !ds.sprites[0].order.online, 'walk-in after shipment');
  });
});

scenario('Rework survives reload and customer returns only for pickup', async p => {
  await p.evaluate(() => {
    letIn();
    advance();
    const sp = G.dayState.sprites[0], o = sp.order;
    o.before = o.after = G.snapshot(o.inst);
    o.status = 'ready';
    o.quality = 40;
    o.inst.zones.forEach((z,i) => { z.quality = i ? 90 : 35; z.done = true; });
    o.wishes = [];
    sp.state = 'pickup';
    G.Shop.down(sp.x,sp.foot-250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  await p.evaluate(() => {
    check(G.state.redos.length === 1 && !G.dayState.served, 'retained for rework');
    G.state.day++;
    G.save();
  });
  await p.reload();
  await p.click('#mCont');
  await p.waitForFunction(() => G.scene === G.Shop && !G.fade.dir);
  await p.evaluate(() => quiet());
  await p.click('#dayOrders');
  await p.click('[data-go]');
  await p.waitForFunction(() => G.scene === G.Bench && !G.fade.dir);
  await p.evaluate(() => {
    const ds = G.dayState, sp = ds.sprites[0], o = sp.order;
    check(o.returnKind === 'redo' && !o.inst.zones[0].done && o.inst.zones[1].done, 'repair scope');
    o.status = 'ready';
    o.quality = 90;
    G.setScene(G.Shop);
    advance(2);
    check(['held', 'toPickup'].includes(sp.state), 'waits at the workshop');
    advance();
    check(sp.state === 'pickup', 'pickup without resubmission');
    G.Shop.down(sp.x,sp.foot-250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  assert.deepEqual(await p.evaluate(() => [G.state.redos.length,G.dayState.served]), [0,1]);
});

for (const mode of ['accepted','ready','bench','onTime']) {
  scenario('Overnight and noon deadline: ' + mode, async p => {
    await p.evaluate(mode => {
      const ds = G.dayState;
      tap('#onlineOrder');
      tap('#takeOnline');
      advance();
      const sp = ds.sprites[0], o = sp.order;
      G.Shop.down(sp.x,sp.foot-250);
      o.status = mode === 'accepted' || mode === 'bench' ? 'accepted' : 'ready';
      o.packStep = mode === 'onTime' ? 4 : 2;
      o.quality = 90;
      const rep = G.state.rep;
      ds.clock = 18;
      advance(3);
      check(G.carry.some(c => c.o === o) && rep === G.state.rep && ds.ended, 'overnight');
      G.ui.closeModal();
      G.state.day++;
      G.startDay();
      G.setScene(G.Shop);
      const d = G.dayState;
      check(d.orders[0] === o && d.sprites[0] === sp && o.packStep === (mode === 'onTime'?4:2), 'lost progress');
      if (mode === 'bench') G.setScene(G.Bench,{order:o});
      d.clock = 11.99;
      advance(1);
      const money = G.state.money;
      if (mode === 'onTime') { tap('#packOrder'); tap('#packSend'); }
      d.clock = 12;
      advance(3);
      if (mode === 'onTime') {
        check(G.state.money === money && sp.state === 'toPickup' && G.state.rep === rep, 'on-time penalty');
      } else {
        check(o.status === 'returned' && G.state.money === money-30000 && G.scene === G.Shop, 'return fee');
        check(Math.abs(rep-G.state.rep-.2)<1e-6 && d.returnFees === 30000, 'reputation or duplicate fee');
      }
    }, mode);
  });
}

// ---- regressions found by the 20-day playtest (Dec 2026) ----
scenario('Rework of a painted item keeps drawing after a reload (used to freeze the game)', async p => {
  await p.evaluate(() => {
    letIn();
    advance();
    const sp = G.dayState.sprites[0], o = sp.order;
    o.inst = G.makeItem('bag', { rng: G.rng(3), easy: true });
    o.type = 'bag';
    o.before = o.after = G.snapshot(o.inst);
    o.status = 'ready';
    o.quality = 30;
    o.wishes = [];
    o.inst.zones.forEach(z => { z.done = z.found = true; z.quality = 30; });
    sp.state = 'pickup';
    G.Shop.down(sp.x, sp.foot - 250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  await p.evaluate(() => { G.state.day++; G.save(); });
  await p.reload();
  await p.click('#mCont');
  await p.waitForFunction(() => G.scene === G.Shop && !G.fade.dir);
  await p.evaluate(() => quiet());
  await p.click('#dayOrders');
  await p.click('[data-go]');
  await p.waitForFunction(() => G.scene === G.Bench && !G.fade.dir && !G.Bench.camTo);
  const before = await p.evaluate(() => {
    const z = G.Bench.inst.zones.find(z => z.type === 'fade');
    check(z.path instanceof Path2D, 'paint outline lost');
    G.Bench.draw(G.ctx);
    G.Bench.startTask(z);
    return G.time;
  });
  await p.waitForFunction(t => G.time > t + 0.3, before);
});

scenario('Every fabric has a thread that can hide the seam, and gentle washing is always possible', async p => {
  await p.evaluate(() => {
    for (let seed = 1; seed < 160; seed++) {
      for (const type of ['jacket', 'bag', 'teddy']) {
        const z = G.makeItem(type, { rng: G.rng(seed) }).zones.find(z => z.type === 'tear');
        check(Object.values(G.THREADS).some(t => G.deltaE(t.hex, z.fabricHex) < 20), type + ' ' + z.fabricHex);
      }
      const type = ['jacket', 'bag', 'teddy'][seed % 3], inst = G.makeItem(type, { rng: G.rng(seed) }), st = inst.zones.find(z => z.type === 'stain');
      const o = { type, inst, base: 1000, wishes: [{ id: 'gentle', zoneId: 'stain' }] };
      if (!['mud', 'coffee'].includes(st.stainType)) continue;
      G.parts.enrich(o, G.rng(seed * 7), { day: 9 });
      check(!(st.layers || []).some(l => ['oil', 'ink'].includes(l.stainType)), 'harsh stain under a gentle wash');
      check(inst.zones.filter(z => z.type !== 'beyond').length <= 4, 'too many jobs');
    }
  });
});

scenario('Empty supply can be ordered from the bench and arrives there', async p => {
  await p.evaluate(() => {
    G.dayState.clock = 9;
    G.state.supplies.glue_shoe = 0;
    (G.state.deliveries ||= []).push({ day: G.state.day + 1, hour: 7, items: [['glue_shoe', 1]], ship: 'std' });
    work('glue');
    const money = G.state.money;
    tap('[data-k=glue_shoe].empty');
    check(G.state.money === money - 37000, 'express price');
    tap('[data-k=glue_shoe]');
    check(G.state.money === money - 37000, 'charged twice');
    advance(400);
    check(G.stockPercent('glue_shoe') === 100 && !document.querySelector('.ttool.empty'), 'arrival');
  });
});

scenario('Reloading cannot replay paid orders and keeps customers who return tomorrow', async p => {
  await p.evaluate(() => {
    letIn();
    advance();
    const sp = G.dayState.sprites[0], o = sp.order;
    o.before = o.after = G.snapshot(o.inst);
    o.status = 'ready'; o.quality = 95; o.wishes = [];
    o.inst.zones.forEach(z => { z.done = z.found = true; z.quality = 95; });
    sp.state = 'pickup';
    G.Shop.down(sp.x, sp.foot - 250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  const money = await p.evaluate(() => {
    const o = G.dayState.orders[1];
    G.carry.push({ o, kind: 'late', ids: [] });
    G.packCarry();
    G.save();
    return G.state.money;
  });
  await p.reload();
  await p.click('#mCont');
  await p.waitForFunction(() => G.scene === G.Shop);
  await p.evaluate(money => {
    const ds = G.dayState;
    check(G.state.money === money, 'money');
    check(!ds.orders.some(o => o.key === 'w0'), 'paid order came back');
    check(ds.orders[0].returnKind === 'late' && ds.orders[0].customer === G.CUSTOMERS.find(c => c.name === ds.orders[0].customer.name), 'returning customer lost');
  }, money);
});

// ---- December 2026: three customers at once, no scrollbars ----
scenario('Up to three customers wait together and any of them can be served first', async p => {
  await p.evaluate(() => {
    const ds = G.dayState, extra = ds.orders[0];
    for (let i = 0; i < 3; i++) ds.orders.push({ ...extra, id: 900 + i, key: 'x' + i, status: 'new' });
    const seats = new Set();
    for (let i = 0; i < 3; i++) {
      letIn();
      advance(80);
      const sp = ds.sprites.find(s => s.state === 'counter');
      check(sp && ds.sprites.filter(s => s.state === 'counter').length === 1, 'one at the counter ' + i);
      G.Shop.down(sp.x, sp.foot - 250);
      check(document.querySelector('#oYes') || G.dialog.typing, 'talks ' + i);
      G.dialog.typing && document.querySelector('.dlg-box').click();
      tap('#oYes');
      if (sp.seat >= 0) { check(!seats.has(sp.seat), 'shared seat'); seats.add(sp.seat); }
    }
    letIn();
    advance(120);
    check(ds.orders.filter(o => o.status === 'accepted').length === 3 && !ds.sprites.some(s => s.state === 'counter'), 'a fourth customer came in');
    const last = ds.sprites.find(s => s.seat === Math.max(...seats)), o = last.order;
    o.before = o.after = G.snapshot(o.inst); o.status = 'ready'; o.quality = 95; o.wishes = [];
    o.inst.zones.forEach(z => { z.done = z.found = true; z.quality = 95; });
    advance(60);
    check(last.state === 'pickup', 'the ready one comes first');
    G.Shop.down(last.x, last.foot - 250);
  });
  await p.click('#pLook');
  await p.click('#pOk');
  await p.evaluate(() => { letIn(); advance(120); check(G.dayState.sprites.some(s => s.state === 'counter'), 'a free place is filled again'); });
});

scenario('No scrollbars or sliders anywhere: long lists turn pages and show every item', async p => {
  await p.evaluate(async () => {
    const s = G.state, img = G.snapshot(G.dayState.orders[0].inst), long = 'Đây là một lời nhắn khá dài để kiểm tra trang giấy có đủ chỗ hay không.';
    s.dressUnlocked = 1; s.money = 5e6;
    G.supply.ITEMS.forEach((it, i) => { s.supplies[it.key] = i % 3 ? 0.1 : it.pack * 2; });
    s.deliveries = [{ day: s.day + 1, hour: 8, items: G.supply.ITEMS.map(it => [it.key, 2]), ship: 'std' }];
    s.cards = Array.from({ length: 24 }, (_, i) => ({ name: 'Nam', item: 'Túi da', text: long, col: '#fff3c4', day: i, q: 90 }));
    G.CUSTOMERS.forEach(c => { s.mem[c.name] = { visits: 4, lastQ: 90, notes: ['Thích màu đỏ', 'Ghét đường chỉ lộ', 'Hay vội'], told: [long, long] }; });
    G.journal.open(1);
    s.journal.colors = Array.from({ length: 24 }, (_, i) => ({ name: 'Màu ' + i, hex: '#aa8844', rec: { red: 1, yellow: 2, blue: 1 }, src: 'Túi da', day: i }));
    s.journal.stories = Array.from({ length: 24 }, (_, i) => ({ item: 'Túi da', cust: 'Nam', story: long, q: 90, day: i, img }));
    const wait = () => new Promise(r => setTimeout(r, 120));
    const inspect = async name => {
      await wait();
      const root = document.querySelector('#modal .card'), box = root.querySelector('.paged .pgbar')?.parentNode;
      check(!document.querySelector('input[type=range]'), name + ': slider');
      for (const el of document.querySelectorAll('#stage *')) check(!/auto|scroll/.test(getComputedStyle(el).overflowY), name + ': scrollbar on ' + (el.id || el.className));
      check(root.offsetHeight <= 704, name + ': card too tall ' + root.offsetHeight);
      const seen = new Set(), pages = box ? box._pg.pages.length : 1;
      for (let i = 0; i < pages; i++) {
        if (box) {
          box._pg.show(i);
          const b = box.getBoundingClientRect(), bar = box.querySelector('.pgbar').getBoundingClientRect();
          for (const el of box._pg.pages[i]) { const r = el.getBoundingClientRect(); check(r.height && r.bottom <= bar.top + 3 && r.top >= b.top - 1, name + ': cut item on page ' + (i + 1)); seen.add(el); }
        }
      }
      if (box) { check(pages > 1 && seen.size === new Set(box._pg.pages.flat()).size, name + ': missing item'); box._pg.show(0); document.querySelector('.pgbar button:last-child').click(); check(box._pg.at === 1, name + ': arrow'); }
      return pages;
    };
    for (let t = 0; t < 4; t++) { G.journal.open(t); await inspect('journal ' + t); }
    G.journal.pickRecipe(() => {}); check(await inspect('recipes') > 1, 'recipes paged');
    G.career.openWall(); check(await inspect('cards') > 1, 'cards paged');
    G.supply.openStorage(); await inspect('storeroom');
    check(document.querySelectorAll('.kitem').length === G.supply.ITEMS.length, 'every supply on one screen');
    s.deliveries = [];
    G.supply.refill();
    for (let t = 0; t <= G.supply.CATS.length; t++) { G.supply.openMart(t); await inspect('mart ' + t); }
    document.querySelector('[data-info=cart]').open = true; await wait();
    check(document.querySelector('.clines .pgbar'), 'long order turns pages');
    const col = document.querySelector('.mcart').getBoundingClientRect(), scr = document.querySelector('.br-page').getBoundingClientRect();
    check(col.bottom <= scr.bottom + 1, 'order column cut');
    G.search.open('mau'); await inspect('search');
    G.openOnline(); await inspect('online');
    G.ui.closeModal();
  });
  await p.evaluate(() => { G.setScene(G.Menu); document.querySelector('#mHelp').click(); });
  await p.evaluate(() => { const c = document.querySelector('#modal .card'); check(c.offsetHeight <= 704 && c.querySelector('.pgbar'), 'help'); });
});

scenario('The printer size is set with minus and plus buttons', async p => {
  await p.evaluate(() => {
    const z = work('print');
    G.Bench.task.d = z.target?.d || 20;
  });
  await p.evaluate(() => {
    const b = document.createElement('div'); b.innerHTML = G.ui.stepper('tt', 'to', 1, 3, 0.5, 2); document.querySelector('#ui-scene').append(b);
    let n = 0; b.querySelector('#tt').oninput = () => n++;
    const [minus, plus] = b.querySelectorAll('button');
    plus.click(); plus.click(); plus.click(); check(+b.querySelector('#tt').value === 3 && n === 2, 'upper limit');
    minus.click(); check(+b.querySelector('#tt').value === 2.5, 'minus');
  });
});
