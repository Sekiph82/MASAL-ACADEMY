// Basketbol Koçu canlı sürüm sesleri: hepsi burada üretilir (WebAudio), dosya yok.
(() => {
  'use strict';
  let ac = null, out = null, noise = null, muted = false;
  try { muted = localStorage.getItem('masal-bk-mute') === '1'; } catch { /* depo yoksa ses açık */ }
  function start() {
    if (ac || muted) return ac;
    try {
      ac = new AudioContext();
      out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      let seed = 1;
      for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741824 - 1; }
    } catch { ac = null; }
    return ac;
  }
  function env(t0, dur, vol, attack = 0.008) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(out); return g;
  }
  function tone(f, dur, type, vol, delay = 0, slide = 0) {
    const t0 = ac.currentTime + delay, o = ac.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + dur);
    o.connect(env(t0, dur, vol)); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function hiss(dur, freq, q, vol, attack = 0.01, delay = 0) {
    const t0 = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(env(t0, dur, vol, attack)); s.start(t0); s.stop(t0 + dur + 0.05);
  }
  const SOUNDS = {
    sekme: () => { tone(160, 0.1, 'sine', 0.45, 0, 0.5); hiss(0.04, 900, 1, 0.12); },
    pas: () => { hiss(0.18, 1500, 0.8, 0.16, 0.04); },
    tutus: () => { tone(130, 0.07, 'sine', 0.3, 0, 0.6); hiss(0.05, 2200, 1, 0.14); },
    adim: () => { tone(90, 0.06, 'triangle', 0.25, 0.05); tone(90, 0.06, 'triangle', 0.25, 0.25); hiss(0.2, 3000, 2, 0.05, 0.02, 0.3); },
    at: () => { hiss(0.22, 1100, 0.7, 0.12, 0.05); },
    pano: () => { tone(220, 0.18, 'square', 0.12, 0, 0.8); hiss(0.08, 500, 1, 0.25); },
    demir: () => { tone(620, 0.3, 'triangle', 0.22); tone(947, 0.22, 'triangle', 0.12); },
    cember: () => { for (let i = 0; i < 4; i++) tone(700 - i * 30, 0.12, 'triangle', 0.08, i * 0.2); },
    file: () => { hiss(0.35, 3800, 0.9, 0.28, 0.02); },
    carp: () => { tone(200, 0.1, 'sine', 0.35, 0, 0.4); hiss(0.1, 700, 1, 0.3); },
    iyi: () => { tone(784, 0.14, 'sine', 0.2); tone(1046, 0.22, 'sine', 0.18, 0.1); tone(1318, 0.3, 'sine', 0.14, 0.2); hiss(0.9, 1200, 0.5, 0.1, 0.2); },
    kayip: () => { tone(300, 0.18, 'triangle', 0.18); tone(220, 0.3, 'triangle', 0.16, 0.14); },
    karar: () => { tone(85, 0.08, 'sine', 0.2); },
    seyirci: () => { hiss(1.6, 700, 0.6, 0.22, 0.25); hiss(1.4, 1500, 0.8, 0.14, 0.35); },
    alkis: () => { for (let i = 0; i < 9; i++) hiss(0.05, 1700 + (i % 3) * 300, 1.2, 0.14, 0.004, i * 0.07); },
    uff: () => { hiss(0.7, 320, 1.4, 0.2, 0.12); tone(190, 0.5, 'sine', 0.06, 0, 0.6); },
    hazirPerde: () => { tone(120, 0.08, 'sine', 0.25); },
    click: () => { tone(620, 0.05, 'sine', 0.12); },
    duduk: () => { tone(2350, 0.18, 'square', 0.05); tone(2420, 0.18, 'square', 0.04); },
  };
  start(); // ses aygıtı yüklemede açılır: ilk dokunuşta takılma olmasın
  window.BKSES = {
    get muted() { return muted; },
    set(value) {
      muted = !!value;
      try { localStorage.setItem('masal-bk-mute', muted ? '1' : '0'); } catch { /* yalnız bu oturum */ }
      if (ac) muted ? ac.suspend() : ac.resume();
    },
    unlock() { if (start() && !muted && ac.state === 'suspended') ac.resume(); },
    play(name) { if (!muted && ac && ac.state === 'running') SOUNDS[name]?.(); },
    pause() { ac?.suspend(); },
    resume() { if (!muted) ac?.resume(); },
  };
})();
