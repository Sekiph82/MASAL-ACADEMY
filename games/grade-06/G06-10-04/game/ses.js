// Takım Menajeri sesleri: hepsi burada üretilir (WebAudio). Kayıt, dosya, dış kaynak yok.
(() => {
  'use strict';
  let ac = null, out = null, noise = null, muted = false, musicOn = false, nextNote = 0, step = 0;
  try { muted = localStorage.getItem('masal-tm-mute') === '1'; } catch { /* depo yoksa ses açık */ }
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
  function hiss(dur, freq, q, vol, attack = 0.01, delay = 0, type = 'bandpass') {
    const t0 = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(env(t0, dur, vol, attack)); s.start(t0); s.stop(t0 + dur + 0.05);
  }
  const SOUNDS = {
    kick: () => { tone(150, 0.12, 'sine', 0.5, 0, 0.4); hiss(0.05, 1800, 0.8, 0.25); },
    trap: () => { tone(110, 0.07, 'sine', 0.22, 0, 0.6); },
    bounce: () => { tone(180, 0.09, 'sine', 0.2, 0, 0.5); },
    slide: () => { hiss(0.45, 900, 0.6, 0.18, 0.05); },
    burst: () => { hiss(0.35, 2600, 0.7, 0.14, 0.04); tone(220, 0.25, 'triangle', 0.08, 0, 2.2); },
    tackle: () => { hiss(0.1, 600, 1, 0.3); },
    save: () => { tone(240, 0.14, 'triangle', 0.3, 0, 0.5); hiss(0.12, 1200, 1, 0.2); },
    whistle: () => { for (const d of [0, 0.2]) { tone(2350, 0.16, 'square', 0.05, d); tone(2420, 0.16, 'square', 0.04, d); } },
    goal: () => { hiss(1.7, 1100, 0.5, 0.3, 0.25); for (let i = 0; i < 7; i++) tone(620 + ((i * 137) % 480), 0.35, 'sawtooth', 0.025, 0.05 + i * 0.09, 1.35); },
    ok: () => { tone(784, 0.14, 'sine', 0.2); tone(1046, 0.22, 'sine', 0.18, 0.1); tone(1318, 0.3, 'sine', 0.14, 0.2); },
    again: () => { tone(330, 0.16, 'triangle', 0.16); tone(262, 0.24, 'triangle', 0.14, 0.12); },
    click: () => { tone(620, 0.05, 'sine', 0.12); },
    call: () => { tone(520, 0.07, 'triangle', 0.07, 0, 1.4); tone(690, 0.09, 'triangle', 0.06, 0.07); },
    gold: () => { tone(1568, 0.09, 'sine', 0.12); },
    bird: () => { for (let i = 0; i < 3; i++) tone(3100 + i * 260, 0.07, 'sine', 0.025, i * 0.11, 1.25); },
  };
  // Hafif, neşeli çalgı döngüsü (kendi bestemiz; beşli dizi).
  const TUNE = [523, 0, 659, 784, 0, 659, 880, 784, 0, 587, 659, 0, 523, 440, 523, 0, 587, 0, 784, 880, 0, 784, 659, 587, 0, 523, 659, 0, 440, 523, 392, 0];
  const BASS = [131, 175, 196, 147];
  function music() {
    if (!ac || muted || !musicOn) return;
    while (nextNote < ac.currentTime + 0.25) {
      const delay = Math.max(0, nextNote - ac.currentTime), n = TUNE[step % TUNE.length];
      if (n) tone(n, 0.32, 'triangle', 0.045, delay);
      if (step % 8 === 0) tone(BASS[(step / 8) % BASS.length], 0.9, 'sine', 0.09, delay);
      if (step % 2 === 1) hiss(0.04, 7000, 1, 0.025, 0.004, delay, 'highpass');
      step += 1; nextNote += 0.23;
    }
  }
  window.SES = {
    get muted() { return muted; },
    get count() { return step; },
    set(value) {
      muted = !!value;
      try { localStorage.setItem('masal-tm-mute', muted ? '1' : '0'); } catch { /* yalnız bu oturum */ }
      if (ac) muted ? ac.suspend() : ac.resume();
    },
    unlock() { if (start() && !muted && ac.state === 'suspended') ac.resume(); },
    play(name) { if (!muted && ac && ac.state === 'running') SOUNDS[name]?.(); },
    music(on) { musicOn = on; if (on && ac && nextNote < ac.currentTime) nextNote = ac.currentTime; },
    tick: music,
    pause() { ac?.suspend(); },
    resume() { if (!muted) ac?.resume(); },
  };
})();
