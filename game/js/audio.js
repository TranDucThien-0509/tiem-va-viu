/* Xưởng Nhỏ - sound: soft synthesised effects (wood, cloth, bells) and a slow lo-fi piano loop. No audio files needed. */
(() => {
  'use strict';
  const AU = (G.audio = { ctx: null, on: localStorage.getItem('tvv_sound') !== '0', master: null, noise: null, room: null });
  AU.unlock = () => { getAC(); if (G.music) G.music.start(); };

  // everything goes through a compressor (no harsh peaks) and a little of it through a small room reverb
  AU.setup = a => {
    AU.ctx = a;
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; comp.connect(a.destination);
    AU.master = a.createGain(); AU.master.gain.value = 0.95; AU.master.connect(comp);
    const n = a.sampleRate, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = b;
    const L = Math.floor(a.sampleRate * 1.3), ir = a.createBuffer(2, L, a.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += ((Math.random() * 2 - 1) - lp) * (0.55 - 0.4 * t); x[i] = lp * Math.pow(1 - t, 3.2); } }
    const conv = a.createConvolver(); conv.buffer = ir; AU.room = a.createGain(); AU.room.gain.value = 0.5; AU.room.connect(conv); conv.connect(AU.master);
  };
  function getAC() {
    if (!AU.on) return null;
    if (!AU.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AU.setup(new C()); }
    if (AU.ctx.state === 'suspended' && AU.ctx.resume) AU.ctx.resume();
    return AU.ctx;
  }
  AU.get = getAC;

  // ---------- building blocks ----------
  // one decaying partial; send = how much goes to the room reverb
  function part(f, dur, vol, o = {}) {
    const a = getAC(); if (!a) return;
    const t = a.currentTime + (o.when || 0), osc = a.createOscillator(), g = a.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = osc; if (o.lp) { const lf = a.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = o.lp; osc.connect(lf); out = lf; }
    out.connect(g); g.connect(o.bus || AU.master); if (o.send) { const s = a.createGain(); s.gain.value = o.send; g.connect(s); s.connect(AU.room); }
    osc.start(t); osc.stop(t + dur + 0.03);
  }
  // filtered noise with a soft start, so quick repeats melt into one brushing sound
  function air(dur, vol, freq, o = {}) {
    const a = getAC(); if (!a) return; vol *= o.type === 'highpass' ? 1.4 : 3; // filtering removes most of the energy
    const t = a.currentTime + (o.when || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = AU.noise; f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.8; f.frequency.setValueAtTime(freq, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.att || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(AU.master); if (o.send) { const q = a.createGain(); q.gain.value = o.send; g.connect(q); q.connect(AU.room); }
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  }
  const wood = (f, vol = 0.16, when = 0, send = 0.12) => { part(f, 0.16, vol, { when, send }); part(f * 3.93, 0.05, vol * 0.35, { when }); air(0.018, vol * 0.5, f * 4, { when }); };
  const marimba = (f, vol = 0.16, when = 0, dur = 0.55) => { part(f, dur, vol, { when, send: 0.35 }); part(f * 3.98, 0.12, vol * 0.28, { when }); };
  const chime = (f, vol = 0.1, when = 0, dur = 1.3) => [[1, 1], [2.76, 0.42], [5.4, 0.18]].forEach(([k, v], i) => part(f * k, dur / (1 + i * 0.9), vol * v, { when, send: 0.4 }));
  const rnd = (a, b) => a + Math.random() * (b - a);

  G.sfx = {
    click() { wood(rnd(560, 600), 0.13, 0, 0.05); },
    bell() { chime(1180, 0.085); chime(1480, 0.07, 0.14); chime(1180, 0.03, 0.3, 0.9); },
    cash() { air(0.05, 0.016, 3200); wood(330, 0.12, 0.02); chime(1568, 0.06, 0.09, 0.9); chime(2093, 0.045, 0.16, 1); [0, 0.05, 0.09].forEach(w => air(0.03, 0.02, rnd(5000, 7000), { when: 0.1 + w, type: 'highpass' })); },
    stitch() { air(0.03, 0.1, rnd(1500, 2100), { q: 1.4 }); part(rnd(150, 175), 0.05, 0.1); air(0.07, 0.035, 3800, { when: 0.025 }); },
    snap() { air(0.06, 0.12, 2400); part(420, 0.22, 0.1, { to: 110, type: 'triangle', lp: 1600 }); },
    scrub(v) { air(0.16, 0.03 + 0.09 * v, rnd(1300, 1900), { q: 0.6, att: 0.05 }); air(0.1, 0.012 + 0.03 * v, rnd(3800, 5200), { att: 0.03 }); if (Math.random() < 0.25) part(rnd(700, 1300), 0.05, 0.02 * v + 0.006, { to: rnd(1300, 1900) }); },
    drop() { part(430, 0.15, 0.24, { to: 1050, send: 0.3 }); part(900, 0.06, 0.05, { when: 0.07, to: 1500, send: 0.3 }); },
    squeeze() { air(0.24, 0.1, 420, { type: 'lowpass', att: 0.05 }); part(rnd(150, 190), 0.12, 0.03, { to: 120 }); },
    pop() { part(360, 0.1, 0.26, { to: 820, send: 0.15 }); air(0.02, 0.06, 1800); },
    success() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => marimba(f, 0.13, i * 0.085)); chime(2093, 0.025, 0.36, 1.2); },
    sparkle() { [2093, 2637, 3136, 3951].forEach((f, i) => part(f, 0.4, 0.035, { when: i * 0.055, send: 0.6 })); },
    fail() { marimba(311, 0.13); marimba(246.9, 0.14, 0.13, 0.7); },
    whoosh() { air(0.34, 0.06, 380, { to: 1100, q: 0.7, att: 0.13 }); },
    step() { air(0.05, 0.05, 240, { type: 'lowpass' }); },
    printer() { part(rnd(190, 260), 0.12, 0.09, { type: 'square', lp: 620, att: 0.02 }); air(0.05, 0.012, 2600); },
    paint() { air(0.15, 0.05, rnd(700, 1000), { type: 'lowpass', att: 0.04 }); },
    clack() { wood(210, 0.34, 0, 0.18); wood(320, 0.14, 0.05); },
    // a little mumbling voice: soft vowel, pitch wanders inside a small scale
    blip(p = 1) { const f = 230 * p * [1, 1.12, 1.25, 1.5][Math.floor(Math.random() * 4)]; part(f, 0.09, 0.16, { type: 'triangle', lp: 900 * Math.sqrt(p), att: 0.014, to: f * rnd(0.94, 1.06) }); },
  };

  // ---------- music: 84 bpm, electric piano + bass + brushes, a melody that repeats its own phrases ----------
  const MU = (G.music = { on: localStorage.getItem('tvv_music') !== '0', timer: null, step: 0, next: 0, bus: null });
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const A1 = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], B1 = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]];
  const FORM = [A1, A1, B1, A1], SCALE = [72, 74, 76, 79, 81, 84], EIGHTH = 60 / 84 / 2;
  // three one-bar rhythms; phrases are picked per section and repeat, so it sounds composed rather than random
  const RHY = [[1, 0, 0, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 0, 0, 1], [1, 0, 1, 0, 0, 0, 0, 0]];
  function phrase(sec) { const r = G.rng(sec * 97 + 5); let k = 2 + Math.floor(r() * 2); return [0, 1, 0, 2].map(i => RHY[(i + sec) % 3].map(on => { if (!on) return null; k = G.clamp(k + Math.floor(r() * 3) - 1, 0, SCALE.length - 1); return SCALE[k]; })); }
  const PH = [phrase(1), phrase(2), phrase(3), phrase(1)];
  function key(m, t, dur, vol) { const w = t - AU.ctx.currentTime; part(hz(m), dur, vol, { when: w, bus: MU.bus, att: 0.012 }); part(hz(m) * 2.001, dur * 0.45, vol * 0.3, { when: w, bus: MU.bus, att: 0.008 }); }
  function msched() {
    const a = AU.ctx; if (!a || !AU.on || !MU.on) return;
    if (MU.next < a.currentTime - 0.5) MU.next = a.currentTime + 0.05; // the tab slept: do not play everything at once
    while (MU.next < a.currentTime + 0.35) MU.play(MU.next);
  }
  MU.play = t0 => {
    const s = MU.step, e = s % 8, bar = Math.floor(s / 8), sec = Math.floor(bar / 4) % 4, ch = FORM[sec][bar % 4], w = t0 - AU.ctx.currentTime + (e % 2 ? EIGHTH * 0.16 : 0), t = AU.ctx.currentTime + w;
    if (e === 0) { ch.forEach((n, i) => key(n, t + i * 0.018, 2.6, 0.05)); key(ch[0] - 24, t, 1.5, 0.15); }
    if (e === 5) { ch.slice(1).forEach(n => key(n, t, 0.8, 0.026)); key(ch[2] - 24, t, 0.7, 0.09); }
    if (e === 0 || e === 5) part(62, 0.16, 0.13, { when: w, bus: MU.bus, to: 40 });
    if (e === 2 || e === 6) mhat(t, 0.028, 1900, 0.12);
    mhat(t, e % 2 ? 0.007 : 0.012, 7500, 0.045);
    // the tune rests every fourth section
    const m = sec === 3 && Math.floor(bar / 16) % 2 ? null : PH[sec][bar % 4][e]; if (m) { key(m, t, 0.95, 0.05); }
    MU.step++; MU.next = t0 + EIGHTH;
  };
  function mhat(t, vol, freq, dur) {
    const a = AU.ctx, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = AU.noise; f.type = freq > 4000 ? 'highpass' : 'bandpass'; f.frequency.value = freq; f.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(MU.bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  }
  MU.open = () => { const a = AU.ctx; if (MU.bus) return; MU.bus = a.createGain(); MU.bus.gain.value = 0.5; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; MU.bus.connect(lp); lp.connect(AU.master); const r = a.createGain(); r.gain.value = 0.22; lp.connect(r); r.connect(AU.room); };
  MU.start = () => {
    if (MU.timer || !AU.on || !MU.on) return;
    const a = getAC(); if (!a) return;
    MU.open(); MU.next = a.currentTime + 0.15; MU.timer = setInterval(msched, 100);
  };
  MU.stop = () => { clearInterval(MU.timer); MU.timer = null; };
})();
