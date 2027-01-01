// Sesler tarayıcıda üretilir: rüzgâr, kanat kumaşı, yaylılar, paketin iki notası, kalp atışı, paraşüt akoru.
(() => {
  'use strict';
  let ctx = null, out = null, wind = null, flut = null, pad = null, muted = false, paused = false, timer = 0, beatAt = 0, callAt = 0, chordAt = 0, chord = 0;
  const state = { speed: 0, low: 0, pack: 0, flight: false, music: true };
  const f = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const CHORDS = [[38, 50, 57, 65], [34, 46, 53, 62], [41, 53, 57, 60], [36, 48, 55, 64]];
  function noiseSource() {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let s = 1, last = 0;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; last = last * 0.6 + (s / 1073741823 - 1) * 0.4; d[i] = last; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.start(); return src;
  }
  function ensure() {
    if (ctx || muted) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp);
    const strip = (type, freq, q) => { const flt = ctx.createBiquadFilter(), g = ctx.createGain(); flt.type = type; flt.frequency.value = freq; flt.Q.value = q; g.gain.value = 0; noiseSource().connect(flt); flt.connect(g); g.connect(out); return { flt, g }; };
    wind = strip('lowpass', 500, 0.4); flut = strip('bandpass', 180, 1.4);
    pad = ctx.createGain(); pad.gain.value = 0.16; pad.connect(out);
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
  function schedule() {
    if (!ctx || muted || paused) return;
    const t = ctx.currentTime;
    const k = state.flight ? Math.min(1, state.speed / 90) : 0.08;
    wind.g.gain.setTargetAtTime(0.06 + k * 0.5, t, 0.2); wind.flt.frequency.setTargetAtTime(260 + k * 1300, t, 0.2);
    flut.g.gain.setTargetAtTime(state.flight ? k * k * 0.5 * (0.7 + 0.3 * Math.sin(t * 27)) : 0, t, 0.05);
    if (state.music && t >= chordAt) {
      for (const n of CHORDS[chord % 4]) tone('sawtooth', f(n), t + 0.02, 4.6, 0.09, pad, { attack: 1.2, cut: 900 });
      tone('triangle', f(CHORDS[chord % 4][3] + 12), t + 1.2, 1.4, 0.16, pad, { cut: 2400 });
      chord += 1; chordAt = t + 4;
    }
    if (state.flight && state.pack > 0 && t >= callAt) { tone('sine', 880, t, 0.16, 0.14); tone('sine', 1175, t + 0.17, 0.2, 0.11); callAt = t + 0.35 + state.pack * 1.4; }
    if (state.flight && state.low > 0 && t >= beatAt) { tone('sine', 62, t, 0.14, 0.6 * state.low); tone('sine', 55, t + 0.18, 0.16, 0.45 * state.low); beatAt = t + 0.75 - 0.3 * state.low; }
  }
  const PLAY = {
    tap(t) { tone('sine', 620, t, 0.07, 0.2); },
    pin(t) { tone('triangle', 300, t, 0.08, 0.3); tone('sine', 900, t + 0.06, 0.2, 0.2); },
    door(t) { tone('sawtooth', 120, t, 0.7, 0.18, out, { slide: 1.6, cut: 500 }); tone('square', 660, t + 0.1, 0.12, 0.08); tone('square', 660, t + 0.35, 0.12, 0.08); },
    catch(t) { tone('triangle', 520, t, 0.12, 0.3); tone('square', 1500, t + 0.18, 0.04, 0.15); tone('square', 1200, t + 0.34, 0.05, 0.18); },
    open(t) { for (const n of [50, 57, 62, 66, 69, 74]) tone('sawtooth', f(n), t, 2.6, 0.08, out, { attack: 0.06, cut: 2200 }); tone('sine', 90, t, 0.4, 0.5, out, { slide: 0.5 }); },
    land(t) { tone('sine', 110, t, 0.16, 0.4, out, { slide: 0.6 }); tone('sine', 100, t + 0.28, 0.14, 0.3, out, { slide: 0.6 }); },
    hook(t) { tone('square', 840, t, 0.08, 0.12, out, { cut: 2500 }); tone('sawtooth', 90, t, 1.4, 0.2, out, { slide: 1.8, cut: 400 }); },
    crash(t) { tone('sine', 140, t, 0.35, 0.5, out, { slide: 0.35 }); },
    good(t) { [62, 66, 69, 74].forEach((n, i) => tone('triangle', f(n), t + i * 0.11, 0.4, 0.25)); },
    why(t) { tone('triangle', 330, t, 0.22, 0.2); tone('triangle', 262, t + 0.2, 0.3, 0.2); },
  };
  window.SES = {
    get muted() { return muted; },
    state,
    unlock() { if (muted || paused) return; const c = ensure(); if (!c) return; if (c.state === 'suspended') c.resume(); if (!timer) timer = setInterval(schedule, 90); },
    set(value) { muted = !!value; if (muted) { clearInterval(timer); timer = 0; ctx?.suspend(); } else if (ctx) this.unlock(); },
    pause() { paused = true; ctx?.suspend(); },
    resume() { paused = false; if (!muted && ctx) ctx.resume(); },
    play(name) { if (muted || paused || !ctx) return; PLAY[name]?.(ctx.currentTime + 0.01); },
  };
})();
