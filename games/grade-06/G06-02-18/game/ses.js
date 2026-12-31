// Termal Mühendis sesleri: hepsi burada üretilir (WebAudio). Keskin tıslama yok; dosya ve dış kaynak yok.
(() => {
  'use strict';
  let ac = null, out = null, noise = null, muted = false, layers = null, beat = 0;
  try { muted = localStorage.getItem('masal-g060218-mute') === '1'; } catch { /* depo yoksa ses açık */ }
  function loop(freq, q, type = 'lowpass') {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f).connect(g).connect(out); s.start(); return { g: g.gain, f: f.frequency };
  }
  function start() {
    if (muted) return null;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    try {
      ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0.7; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); let seed = 1, last = 0;
      for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; last = (last + 0.14 * (seed / 1073741824 - 1)) / 1.04; d[i] = last * 3.2; }
      layers = { wind: loop(520, 0.4), board: loop(1100, 0.6, 'bandpass'), ash: loop(130, 0.9), lava: loop(300, 1.4, 'bandpass') };
    } catch { ac = null; }
    return ac;
  }
  function tone(f, dur, type, vol, delay = 0, slide = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(25, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, freq, vol, delay = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
  }
  const PLAY = {
    jump: () => burst(0.18, 900, 0.25), land: () => { burst(0.3, 420, 0.7); tone(90, 0.18, 'sine', 0.3, 0, 0.5); },
    crash: () => { burst(0.9, 600, 1); tone(120, 0.6, 'triangle', 0.45, 0, 0.3); burst(0.4, 300, 0.6, 0.35); },
    boost: () => { tone(160, 0.8, 'sawtooth', 0.12, 0, 3); burst(0.7, 1600, 0.3); }, grind: () => { tone(740, 0.5, 'triangle', 0.1); tone(1108, 0.4, 'sine', 0.06); },
    bombWarn: () => tone(520, 0.9, 'sine', 0.12, 0, 0.3), boom: () => { burst(1.1, 200, 1); tone(60, 0.8, 'sine', 0.5, 0, 0.6); },
    bonus: () => { tone(660, 0.12, 'triangle', 0.14); tone(990, 0.18, 'triangle', 0.12, 0.08); },
    ok: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, i * 0.09)), no: () => { tone(220, 0.3, 'triangle', 0.2); tone(165, 0.4, 'triangle', 0.18, 0.14); },
    tap: () => tone(480, 0.07, 'triangle', 0.12), heat: () => tone(300, 0.5, 'sine', 0.16, 0, 1.8), thunder: () => burst(1.6, 160, 0.8),
  };
  window.SES = {
    get muted() { return muted; },
    set(m) { muted = !!m; try { localStorage.setItem('masal-g060218-mute', muted ? '1' : '0'); } catch { /* */ } if (out) out.gain.value = muted ? 0 : 0.7; if (!muted) start(); },
    unlock: start,
    pause() { ac?.suspend(); }, resume() { if (!muted) ac?.resume(); },
    play(k) { if (ac && !muted) PLAY[k]?.(); },
    /** Her karede: hız, kül yakınlığı (0..1), yerde mi, lavda mı. */
    frame(dt, { speed = 0, near = 0, ground = false, lava = 0, riding = false }) {
      if (!layers || muted) return;
      const t = ac.currentTime, set = (p, v) => p.setTargetAtTime(v, t, 0.12);
      set(layers.wind.g, riding ? 0.06 + speed / 160 : 0.04); set(layers.wind.f, 300 + speed * 18);
      set(layers.board.g, riding && ground ? 0.03 + speed / 500 : 0); set(layers.ash.g, riding ? near * near * 0.9 + 0.05 : 0); set(layers.lava.g, lava ? 0.25 : 0);
      if (!riding) return;
      beat -= dt;
      if (beat <= 0) { beat = 0.62 - near * 0.34; tone(62, 0.24, 'sine', 0.28 + near * 0.25, 0, 0.55); tone(98, 0.14, 'sine', 0.1, beat * 0.5, 0.7); if (near > 0.5) tone(196, beat * 1.6, 'triangle', 0.05); }
    },
  };
})();
