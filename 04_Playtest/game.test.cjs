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
    check(icons.length === 4 && new Set(icons.map(i => i.offsetWidth + ':' + i.offsetHeight)).size === 1, 'icons');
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
  await p.evaluate(() => { const e = document.querySelector('#evOk'); if (e) e.click(); quiet(); });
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
  await p.evaluate(() => { const e = document.querySelector('#evOk'); if (e) e.click(); quiet(); });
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
      for (const type of ['jacket', 'bag', 'teddy']) for (const kind of Object.keys(G.ITEMS[type].kinds)) {
        const z = G.makeItem(type, { rng: G.rng(seed), kind, plain: true }).zones.find(z => z.type === 'tear');
        if (z) check(Object.values(G.THREADS).some(t => G.deltaE(t.hex, z.fabricHex) < 20), kind + ' ' + z.fabricHex);
      }
      const type = ['jacket', 'bag', 'teddy'][seed % 3], inst = G.makeItem(type, { rng: G.rng(seed), plain: true }), st = inst.zones.find(z => z.type === 'stain');
      const o = { type, inst, base: 1000, wishes: [{ id: 'gentle', zoneId: 'stain' }] };
      if (!st || !['mud', 'coffee'].includes(st.stainType)) continue;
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

scenario('New things to repair: every one can be made, drawn, redone and finished by hand', async p => {
  await p.evaluate(() => {
    const b = G.Bench, at = (x, y) => world({x, y}), go = (x, y, u, v) => { b.ptrDown = true; b.down2(at(x, y)); for (let i = 1; i <= 12; i++) b.task.move(at(x + (u - x) * i / 12, y + (v - y) * i / 12)); b.ptrDown = false; b.task.up(at(u, v)); };
    b.down2 = w => b.task.down(w);
    for (const type of ['radio', 'vase', 'musicbox']) {
      for (let i = 1; i < 25; i++) { const it = G.makeItem(type, {rng: G.rng(i), plain: true}); check(it.zones.length === 3, type + ' three steps'); G.snapshot(it); JSON.stringify(it); }
      check(G.REQ[type].length >= 3 && G.STORY[type].length >= 3, 'words ' + type);
    }
    // radio: a wrong colour is refused, four right ones can be soldered
    let z = work('wires', 'radio'); const J = i => 224 + i * 46, wrong = z.right.findIndex(q => q !== 0);
    go(166, J(0), 334, J(wrong)); check(z.link[0] === -1 && z.wrong === 1, 'wrong colour');
    for (let i = 0; i < 4; i++) go(166, J(i), 334, J(z.right.indexOf(i)));
    check(z.link.every(s => s >= 0), 'all joined');
    for (let i = 0; i < 4; i++) { b.ptrDown = true; b.task.down(at(334, J(z.link[i]))); for (let k = 0; k < 16; k++) b.task.update(.05); b.ptrDown = false; b.task.up(); }
    for (let k = 0; k < 15 && b.task; k++) b.task.update(.05);
    check(z.done && z.quality >= 85, 'wires done ' + z.quality);
    G.resetZone(z); check(!z.done && z.link.every(s => s < 0), 'wires redo');
    // vase: pieces only stay in their own gap
    z = work('shards', 'vase');
    const q = z.pieces[0], o = z.pieces.find(k => k !== q && Math.hypot(k.cx - q.cx, k.cy - q.cy) > 60);
    go(q.cx + q.dx, q.cy + q.dy, o.cx, o.cy); check(!q.home, 'wrong gap');
    for (const k of z.pieces) go(k.cx + k.dx, k.cy + k.dy, k.cx, k.cy);
    for (let k = 0; k < 15 && b.task; k++) b.task.update(.05);
    check(z.done, 'vase whole');
    // music box: only the right size fits
    z = work('gears', 'musicbox');
    const g = z.gears[0], bad = z.pegs.find(k => k.r !== g.r); go(g.x, g.y, bad.x, bad.y); check(g.peg < 0 && z.miss === 1, 'wrong size');
    for (const k of z.gears) { const t = z.pegs.find(m => m.r === k.r); go(k.x, k.y, t.x, t.y); }
    for (let k = 0; k < 30 && b.task; k++) b.task.update(.05);
    check(z.done, 'gears turn');
  });
});

scenario('The story of the first owner can be followed to its end and survives saving', async p => {
  await p.evaluate(() => {
    const D = G.discover, ok = () => { tap('#kvOk'); }, find = n => { const b = G.Bench; for (let i = 0; i < 40; i++) b.update(.05); const s = D.onBench(); check(s, 'something fell out ' + n); const q = b.toScreen(b.inst.ox + s.x, b.inst.oy + s.y); b.down(q.x, q.y); check(D.chapter() === n, 'chapter ' + n); ok(); };
    const day = d => { G.state = JSON.parse(JSON.stringify(G.state)); G.state.day = d; G.state.newsDay = d; G.startDay(); G.setScene(G.Shop); G.ui.closeModal(); quiet(); };
    const drop = () => { const o = G.dayState.orders.find(q => !q.sau && !q.returnKind); o.status = 'accepted'; G.setScene(G.Bench, {order: o}); G.Bench.camTo = null; const z = o.inst.zones[0]; G.Bench.startTask(z); G.Bench.camTo = null; G.Bench.finishTask(100, ''); };
    D.drawer(); check(D.chapter() === 0, 'drawer is locked');
    day(2); drop(); find(1);
    day(3); drop(); check(!(G.dayState.orders.find(o => o.dropped === 'sau')), 'nothing the day after');
    day(4); drop(); find(2);
    G.setScene(G.Shop); G.ui.closeModal(); D.clock(); check(D.chapter() === 3, 'behind the clock'); ok();
    day(5); check(!G.dayState.orders.some(o => o.sau), 'not yet');
    day(6); const r = G.dayState.orders.find(o => o.sau === 3); check(r && r.type === 'radio' && r.customer.name === 'Chú Bảy', 'the radio');
    check(G.dayState.orders.filter(o => o.customer.name === 'Chú Bảy').length === 1, 'only one Chú Bảy');
    r.inst.zones.find(z => z.type === 'tune').station = 'la';
    G.career.onPickup(r, 95, 0); G.state.sau = 3.5; G.save();
    G.state.sau = 4; D.drawer(); check(D.chapter() === 5, 'drawer opens'); ok();
    day(G.state.day + 2); const h = G.dayState.orders.find(o => o.sau === 5); check(h && h.type === 'musicbox' && h.inst.zones.find(z => z.type === 'wind').song === 'sau', 'the music box');
    G.journal.open(4); check(document.querySelectorAll('.jst2').length >= 1, 'journal page'); G.ui.closeModal();
  });
});

scenario('Flea market: buy one, keep it overnight, put it on the shelf or sell it', async p => {
  await p.evaluate(() => {
    const day = d => { G.state = JSON.parse(JSON.stringify(G.state)); G.state.day = d; G.state.newsDay = d; G.startDay(); G.setScene(G.Shop); G.ui.closeModal(); quiet(); };
    G.state.money = 500000; day(3); G.supply.openLaptop(); tap('#aFlea'); check(document.querySelectorAll('[data-lot]').length === 3, 'three lots');
    const price = G.events.lots()[0].price; tap('[data-lot="0"]'); check(G.state.money === 500000 - price && G.state.own, 'paid');
    check(G.dayState.orders.filter(o => o.own).length === 1, 'on the bench');
    G.supply.openLaptop(); tap('#aFlea'); check([...document.querySelectorAll('[data-lot]')].every(e => e.disabled), 'one at a time'); G.ui.closeModal();
    day(4); let o = G.dayState.orders.find(q => q.own); check(o, 'still there in the morning');
    const finish = () => { G.setScene(G.Bench, {order: o}); G.Bench.camTo = null; o.inst.zones.forEach(z => { z.done = true; z.quality = 90; }); G.Bench.complete(); };
    finish(); tap('#ownShow'); check(!G.state.own && G.state.shelf.length === 1, 'on the shelf');
    G.setScene(G.Shop); G.fade.dir = 0; G.fade.a = 0; G.events.openShelf(); const m = G.state.money; tap('[data-sell="0"]'); check(G.state.money > m && !G.state.shelf.length, 'sold from the shelf'); G.ui.closeModal();
    G.supply.openLaptop(); tap('#aFlea'); check(document.querySelectorAll('[data-lot]').length === 5, 'five on market day'); tap('[data-lot="1"]'); o = G.dayState.orders.find(q => q.own && q.status === 'accepted'); const n = G.state.money; finish(); tap('#ownSell'); check(G.state.money > n && !G.state.own, 'sold');
  });
});

scenario('Thirty days bring at least a hundred different sets of jobs, and a saved day comes back the same', async p => {
  await p.evaluate(() => {
    const seen = new Set(), sig = () => G.dayState.orders.map(o => G.deco.sig(o.inst)).join(); let n = 0;
    G.state.rep = 4.6;
    for (let d = 1; d <= 30; d++) {
      G.state.day = d; G.carry = []; G.startDay(); const a = sig();
      G.dayState.orders.forEach(o => { n++; seen.add(G.deco.sig(o.inst)); check(o.inst.zones.filter(z => !['beyond', 'part'].includes(z.type)).length <= 4, 'too many jobs: ' + G.deco.sig(o.inst)); });
      G.state = JSON.parse(JSON.stringify(G.state)); G.startDay(); check(sig() === a, 'day ' + d + ' changed after loading');
    }
    check(seen.size >= 100, seen.size + ' different of ' + n);
  });
});

scenario('Every kind can carry every decoration and dirt, be drawn before and after, opened and redone', async p => {
  await p.evaluate(() => {
    const b = G.Bench;
    for (const [type, kinds] of Object.entries(G.variants.KINDS)) for (const kind of Object.keys(kinds)) {
      const tried = new Set();
      for (let i = 1; i < 26; i++) {
        const it = G.makeItem(type, { rng: G.rng(i * 31), kind }); check(it.name === kinds[kind].name, 'name of ' + kind); check(it.zones.length >= 2 && it.zones.length <= 4, kind + ' has ' + it.zones.length);
        if (it.zones.every(z => tried.has(z.type))) continue;
        G.snapshot(it); JSON.stringify(it);
        const o = { ...G.dayState.orders[0], type, inst: it, status: 'accepted', wishes: [] }; G.setScene(b, { order: o }); b.camTo = null;
        for (const z of it.zones) { if (tried.has(z.type)) continue; tried.add(z.type); check(G.TASKS[z.task] && G.TASK_NAME[z.type] !== undefined || G.TASK_NAME[z.task], 'no job ' + z.type); b.startTask(z); b.camTo = null; b.update(.05); b.draw(G.ctx); const a = document.querySelector('#bAbort'); if (a) a.click(); b.task = null; }
        it.zones.forEach(z => { z.done = true; z.quality = 90; }); G.snapshot(it); it.zones.forEach(z => G.resetZone(z)); G.snapshot(it);
      }
    }
  });
});

scenario('Kits: parts can be grabbed anywhere, turned, swapped with their twin and always fit', async p => {
  await p.evaluate(() => {
    const b = G.Bench, at = (x, y) => b.toWorld(640 + x, 330 + y), S = 1.25;
    const pull = (x, y, u, v) => { b.ptrDown = true; b.task.down(at(x, y)); b.task.move(at((x + u) / 2, (y + v) / 2)); b.task.move(at(u, v)); b.ptrDown = false; b.task.up(at(u, v)); };
    const press = (x, y) => { b.ptrDown = true; b.task.down(at(x, y)); b.ptrDown = false; b.task.up(at(x, y)); for (let i = 0; i < 40; i++) b.task.update(.05); };
    const open = (kit, type, kind) => { const it = G.makeItem(type, { rng: G.rng(3), kind, plain: true }); let z, i = 1; do z = G.deco.make.build(it, G.rng(i++)); while (z.kit !== kit); it.zones = [z]; G.setScene(b, { order: { ...G.dayState.orders[0], type, inst: it, status: 'accepted', wishes: [] } }); b.camTo = null; b.startTask(z); b.camTo = null; b.draw(G.ctx); return z; };
    const L = [['non', 'teddy', 'bear'], ['kinh', 'teddy', 'cat'], ['no', 'jacket', 'denim'], ['robot', 'jacket', 'denim'], ['chongchong', 'bag', 'backpack'], ['maybay', 'jacket', 'denim'], ['canh', 'sneaker', 'runner']];
    for (const [kit, type, kind] of L) {
      const z = open(kit, type, kind), K = G.deco.KIT[kit].parts;
      for (let i = 0; i < K.length; i++) { for (let n = 0; n < 4 && z.pos[i].q % 4 && !z.pos[i].ok; n++) press(z.pos[i].x, z.pos[i].y); if (!z.pos[i].ok) pull(z.pos[i].x, z.pos[i].y, K[i].x * S + 9, K[i].y * S - 8); check(z.pos[i].ok, kit + ' part ' + i); }
      for (let i = 0; i < 30 && b.task; i++) b.task.update(.05);
      check(z.done, kit + ' finished');
    }
    // the hat: held by its tip, and the star fits however it is turned
    let z = open('non', 'teddy', 'bear'), q = z.pos[0]; while (q.q % 4) press(q.x, q.y);
    pull(q.x, q.y - 90, 0, -90); check(z.pos[0].ok, 'cone by its tip'); press(z.pos[2].x, z.pos[2].y); pull(z.pos[2].x, z.pos[2].y, 0, -25); check(z.pos[2].ok, 'star');
    // glasses: the left arm turned round is a right arm
    z = open('kinh', 'teddy', 'bear'); while (z.pos[0].q % 4 !== 2) press(z.pos[0].x, z.pos[0].y);
    pull(z.pos[0].x, z.pos[0].y, 120, -5); check(z.pos[1].ok && !z.pos[0].ok, 'arms swap');
  });
});

scenario('Special days, new customers\' chapters and words that do not repeat', async p => {
  await p.evaluate(() => {
    const seen = new Set(), c = document.createElement('canvas').getContext('2d');
    for (let d = 1; d <= 26; d++) {
      G.state.day = d; G.state.newsDay = 0; G.startDay(); const e = G.events.id(); if (e) seen.add(e);
      G.events.outside(c, 0, 0, 210, 230); G.events.drawRoom(c); G.events.drawFx(c);
      G.ui.closeModal(); G.events.morning(); const card = document.querySelector('#evOk'); check(!!card === !!(e || Object.values(G.NEW_ITEMS).includes(d)), 'card on day ' + d); if (card) tap('#evOk');
      const names = G.dayState.orders.filter(o => !o.own && !o.overnight && !o.returnKind).map(o => o.customer.name); check(new Set(names).size === names.length, 'same person twice on day ' + d + ': ' + names);
      const words = G.dayState.orders.map(o => o.text); check(new Set(words).size === words.length, 'same words on day ' + d);
    }
    check(seen.size === 7, 'all special days ' + [...seen]);
    G.state.day = 2; check(G.events.pay({type: 'sneaker'}).mult === 1.2 && G.events.pay({type: 'bag'}).mult === 1, 'rain pays for shoes');
    for (const [n, a] of Object.entries(G.ARC)) check(a.length >= 4, n);
    for (const t of Object.keys(G.REQ)) if (['jacket', 'sneaker', 'bag', 'teddy'].includes(t)) check(G.REQ[t].length >= 6 && G.STORY[t].length >= 7, t);
  });
});
