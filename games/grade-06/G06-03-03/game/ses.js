// Özgün, tarayıcıda üretilen sesler (dosya yok, ağ yok). Kapalıyken hiçbir ses kaynağı başlatılmaz.
(() => {
  'use strict';
  window.KE_SES = function (captionEl, captions) {
    let ctx, out, muted = false, music = true, live = false, beat = 0, next = 0, timer = null, warm = 0;
    const SCALE = [0, 2, 4, 7, 9], hz = (n) => 220 * 2 ** (n / 12), deg = (i) => SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
    function open() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || muted) return null;
      if (!ctx) { ctx = new AC(); out = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = 0.55; out.connect(g).connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(f, at, len, vol, type = 'sine', to) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.03);
    }
    function noise(at, len, vol, freq, q = 1) {
      const n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(out); s.start(ctx.currentTime + at);
    }
    // Tahta kalimba tınısı: temel ses + üst sesin kısa parıltısı.
    const pluck = (n, at, vol) => { tone(hz(n), at, 0.7, vol, 'sine'); tone(hz(n) * 3.01, at, 0.12, vol * 0.25, 'sine'); };
    const S = {
      crumb: (i) => pluck(12 + deg(i % 10), 0, 0.12),
      tap: () => pluck(19, 0, 0.12), face: () => { pluck(7, 0, 0.12); pluck(12, 0.09, 0.12); },
      right: () => { noise(0, 0.12, 0.5, 900); [0, 2, 4, 5, 7].forEach((d, i) => pluck(12 + deg(d), 0.06 + i * 0.075, 0.22)); },
      wrong: () => { tone(196, 0, 0.16, 0.2, 'triangle', 150); tone(165, 0.17, 0.26, 0.18, 'triangle', 120); },
      lens: () => { for (let i = 0; i < 9; i++) pluck(24 + deg(i), i * 0.05, 0.09); tone(330, 0, 0.9, 0.08, 'sine', 660); },
      splash: () => { noise(0, 0.35, 0.8, 420, 0.7); noise(0.08, 0.3, 0.4, 1100, 0.8); tone(300, 0, 0.3, 0.2, 'sine', 90); },
      lamp: () => { [0, 4, 7, 12].forEach((n, i) => pluck(12 + n, i * 0.09, 0.16)); noise(0, 0.5, 0.2, 3200, 0.5); },
      page: () => noise(0, 0.22, 0.35, 2600, 0.6),
      win: () => { [0, 2, 4, 5, 4, 5, 7, 9, 10].forEach((d, i) => pluck(12 + deg(d), i * 0.12, 0.2)); [0, 4, 7].forEach((n) => tone(hz(n), 0.95, 1.4, 0.07)); },
    };
    // Gece ezgisi: seyrek, sakin; kütüphane aydınlandıkça bir üst ses katılır.
    const TUNE = [0, null, 2, null, 4, null, 2, 1, 0, null, 1, null, 3, null, null, null, -1, null, 1, null, 4, null, 3, 2, 0, null, 2, null, 1, null, null, null];
    function tick() {
      if (!live || muted || !music || !ctx || ctx.state !== 'running') return;
      if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
      while (next < ctx.currentTime + 0.5) { const at = next - ctx.currentTime, d = TUNE[beat % 32]; if (d !== null) pluck(deg(d), at, 0.055); if (beat % 8 === 0) tone(hz(deg([0, 3, -2, 1][(beat / 8) % 4]) - 12), at, 2.1, 0.05); if (warm > 0.5 && beat % 4 === 2) pluck(24 + deg((beat / 2) % 5), at, 0.025); beat++; next += 0.3; }
    }
    return {
      play(n, i) { if (captions[n] && captionEl) captionEl.textContent = captions[n]; if (open() && ctx.state !== 'closed') S[n]?.(i || 0); },
      mute(v) { muted = !!v; if (ctx) { if (muted) ctx.suspend(); else ctx.resume(); } }, music(v) { music = !!v; },
      run(v) { live = v; if (v && open() && !timer) timer = setInterval(tick, 150); if (!v && timer) { clearInterval(timer); timer = null; } }, warm(v) { warm = v; }, get muted() { return muted; },
    };
  };
})();
