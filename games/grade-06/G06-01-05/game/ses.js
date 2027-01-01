// Sesler tarayıcıda üretilir: küçük sokak orkestrası (akordeon, telli, el davulu), meyve notaları, kaz sesi.
(() => {
  'use strict';
  let ctx = null, out = null, music = null, muted = false, paused = false, nextAt = 0, step = 0, timer = 0, note = 0, mood = 0;
  const f = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // Özgün ezgi: re majör, 16 adımlık dört ölçü.
  const CHORDS = [[62, 66, 69], [67, 71, 74], [64, 67, 71], [69, 73, 76]];
  const TUNE = [74, 76, 78, 81, 78, 76, 79, 78, 76, 74, 71, 74, 76, 78, 76, 81];
  function ensure() {
    if (ctx || muted) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp);
    music = ctx.createGain(); music.gain.value = 0.32; music.connect(out);
    return ctx;
  }
  function tone(type, freq, at, dur, vol, dest = out, { slide = 0, attack = 0.01, cut = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    let last = o;
    if (cut) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp); last = lp; }
    last.connect(g); g.connect(dest); o.start(at); o.stop(at + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(at, dur, vol, freq, dest = out) {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } }
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = noiseBuf; lp.type = 'lowpass'; lp.frequency.value = freq;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(lp); lp.connect(g); g.connect(dest); src.start(at, 0, dur + 0.02);
  }
  function schedule() {
    if (!ctx || muted || paused) return;
    const beat = mood === 1 ? 0.2 : 0.3;
    while (nextAt < ctx.currentTime + 0.25) {
      const bar = Math.floor(step / 8) % 4, k = step % 8, ch = CHORDS[bar];
      if (k === 0 || k === 4) { tone('triangle', f(ch[0] - 24), nextAt, 0.35, 0.5, music); noise(nextAt, 0.12, 0.3, 300, music); }
      if (k === 2 || k === 6) for (const n of ch) tone('sawtooth', f(n - 12), nextAt, beat * 1.4, 0.05, music, { attack: 0.04, cut: 1400 });
      if (mood === 1 && k % 2 === 1) noise(nextAt, 0.06, 0.14, 900, music);
      if (mood !== 2 && (k === 3 || k === 7 || k === 0)) { const n = TUNE[(bar * 4 + (k === 0 ? 0 : k === 3 ? 1 : 3)) % TUNE.length]; tone('triangle', f(n - 12), nextAt, 0.24, 0.17, music); }
      nextAt += beat; step += 1;
    }
  }
  const PLAY = {
    pick(t) { const n = TUNE[note++ % TUNE.length]; tone('triangle', f(n), t, 0.22, 0.32); tone('sine', f(n + 12), t, 0.16, 0.14); },
    honk(t) { for (const d of [0, 0.19]) { tone('sawtooth', 330, t + d, 0.17, 0.2, out, { slide: 0.72, cut: 1300 }); tone('square', 497, t + d, 0.14, 0.07, out, { slide: 0.75, cut: 1700 }); } },
    jump(t) { tone('sine', 260, t, 0.22, 0.25, out, { slide: 2.2 }); },
    land(t) { noise(t, 0.1, 0.35, 500); },
    slide(t) { noise(t, 0.4, 0.22, 1200); },
    lane(t) { noise(t, 0.07, 0.12, 800); },
    spill(t) { noise(t, 0.2, 0.5, 700); for (let i = 0; i < 5; i++) tone('triangle', 500 - i * 60, t + i * 0.05, 0.1, 0.2); },
    catch(t) { tone('triangle', 880, t, 0.14, 0.25, out, { slide: 1.4 }); },
    crash(t) { noise(t, 0.6, 0.8, 600); tone('sawtooth', 160, t, 0.6, 0.3, out, { slide: 0.4, cut: 900 }); for (let i = 0; i < 9; i++) noise(t + 0.15 + i * 0.09, 0.08, 0.3, 400 + i * 60); },
    throw(t) { tone('sine', 300, t, 0.5, 0.2, out, { slide: 2.6 }); for (let i = 0; i < 8; i++) tone('triangle', f(TUNE[i]), t + 0.3 + i * 0.07, 0.16, 0.2); },
    plop(t) { tone('sine', 360 + (note++ % 8) * 30, t, 0.08, 0.18, out, { slide: 0.7 }); },
    tap(t) { tone('sine', 600, t, 0.07, 0.2); },
    boat(t) { tone('sine', 190, t, 0.12, 0.25, out, { slide: 1.3 }); noise(t, 0.15, 0.16, 500); },
    good(t) { [74, 78, 81, 86].forEach((n, i) => { tone('triangle', f(n), t + i * 0.11, 0.4, 0.3); tone('sine', f(n - 12), t + i * 0.11, 0.4, 0.2); }); },
    bad(t) { [62, 58].forEach((n, i) => tone('triangle', f(n), t + i * 0.2, 0.35, 0.3)); },
  };
  window.SES = {
    get muted() { return muted; },
    unlock() { if (muted || paused) return; const c = ensure(); if (!c) return; if (c.state === 'suspended') c.resume(); if (!timer) { nextAt = c.currentTime + 0.05; timer = setInterval(schedule, 90); } },
    set(value) { muted = !!value; if (muted) { clearInterval(timer); timer = 0; ctx?.suspend(); } else this.unlock(); },
    pause() { paused = true; ctx?.suspend(); },
    resume() { paused = false; if (!muted && ctx) { ctx.resume(); nextAt = ctx.currentTime + 0.05; } },
    mood(m) { mood = m; },
    play(name) { if (muted || paused || !ctx) return; PLAY[name]?.(ctx.currentTime + 0.01); },
    restart() { note = 0; },
  };
})();
