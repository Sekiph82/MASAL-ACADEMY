// Işık Dedektifi — sesler. Tümü WebAudio ile üretilir; ses dosyası yok.
// Ortam döngüsünün kurgusu Solstice Crypt'in SoundSynth sınıfından uyarlandı (MIT (c) 2026 kanyingidickson):
// tembel AudioContext, rastgele beş sesli notalar, yumuşak giriş-çıkış. Tınılar, dalga sesi ve efektler yeni.
(() => {
  let ac = null, out = null, muted = false, ambient = null, noteTimer = null;
  function ctx() {
    if (muted) return null;
    try {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ac = new C();
        out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
    } catch { return null; }
    return ac;
  }
  function tone(f, { d = 0.3, type = 'sine', v = 0.12, delay = 0, to = null, attack = 0.015 } = {}) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(seconds) {
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate);
    const data = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
    return s;
  }
  /** Uzak dalga sesi ve seyrek fener çanı. */
  function startAmbient() {
    if (ambient || !ctx()) return;
    const src = noise(6), low = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), depth = ac.createGain();
    low.type = 'lowpass'; low.frequency.value = 420;
    g.gain.value = 0.05;
    lfo.frequency.value = 0.11; depth.gain.value = 0.035; lfo.connect(depth); depth.connect(g.gain);
    src.connect(low); low.connect(g); g.connect(out); src.start(); lfo.start();
    ambient = { src, lfo };
    const notes = [392, 440, 523.25, 587.33, 659.25];
    const next = () => {
      tone(notes[Math.floor(Math.random() * notes.length)], { d: 2.6, v: 0.022, attack: 0.4 });
      noteTimer = setTimeout(next, 4200 + Math.random() * 3000);
    };
    noteTimer = setTimeout(next, 1500);
  }
  function stopAmbient() {
    clearTimeout(noteTimer);
    if (!ambient) return;
    try { ambient.src.stop(); ambient.lfo.stop(); } catch { /* zaten durmuş */ }
    ambient = null;
  }
  window.ISIK_AUDIO = {
    start: startAmbient,
    setMuted(m) { muted = m; if (m) stopAmbient(); else startAmbient(); },
    lamp() { tone(180, { d: 0.12, type: 'square', v: 0.04 }); tone(320, { to: 960, d: 0.7, v: 0.07, delay: 0.05 }); tone(1280, { d: 0.9, v: 0.03, delay: 0.3, attack: 0.2 }); },
    bounce(n = 0) { tone(880 * 1.25 ** n, { d: 0.45, v: 0.09 }); tone(1760 * 1.25 ** n, { d: 0.3, v: 0.03, delay: 0.01 }); },
    turn() { tone(230, { d: 0.07, type: 'triangle', v: 0.1 }); tone(460, { d: 0.05, type: 'triangle', v: 0.05, delay: 0.03 }); },
    chalk() { tone(1500, { to: 900, d: 0.05, type: 'triangle', v: 0.03 }); },
    ok() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { d: 0.6, v: 0.09, delay: i * 0.1 })); },
    miss() { tone(220, { to: 160, d: 0.4, type: 'triangle', v: 0.1 }); },
    note() { tone(700, { d: 0.12, type: 'triangle', v: 0.07 }); tone(1050, { d: 0.18, v: 0.06, delay: 0.08 }); },
  };
})();
