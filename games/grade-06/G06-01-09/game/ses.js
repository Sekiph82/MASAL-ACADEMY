// Özgün, tarayıcıda üretilen sesler (dosya yok, ağ yok). Kapalıyken hiçbir ses kaynağı başlatılmaz.
(() => {
  'use strict';
  window.SM_SES = function (captionEl, captions) {
    let ctx, out, muted = false, music = true, live = false, beat = 0, next = 0, timer = null;
    const SCALE = [0, 2, 4, 7, 9], hz = (n) => 262 * 2 ** (n / 12), deg = (i) => SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
    function open() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC || muted) return null;
      if (!ctx) { ctx = new AC(); out = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = 0.55; out.connect(g).connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(f, at, len, vol, type = 'sine', to) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.03);
    }
    function noise(at, len, vol, freq, q = 1) {
      const n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(out); s.start(ctx.currentTime + at);
    }
    const pluck = (n, at, vol) => { tone(hz(n), at, 0.45, vol, 'triangle'); tone(hz(n) * 2, at, 0.14, vol * 0.3); };
    const S = {
      pick: () => pluck(12, 0, 0.14),
      plop: () => { tone(240, 0, 0.16, 0.3, 'sine', 90); noise(0, 0.08, 0.2, 500); },
      thud: () => tone(150, 0, 0.09, 0.12, 'sine', 80),
      merge: () => { tone(220, 0, 0.14, 0.35, 'sine', 700); noise(0.06, 0.2, 0.6, 1200, 0.8); [0, 2, 4, 5].forEach((d, i) => pluck(12 + deg(d), 0.12 + i * 0.07, 0.2)); },
      bounce: () => { tone(330, 0, 0.14, 0.22, 'square', 160); tone(250, 0.16, 0.2, 0.16, 'square', 120); },
      serve: () => { [0, 4, 7, 12].forEach((n, i) => pluck(n + 12, i * 0.09, 0.22)); noise(0.3, 0.25, 0.25, 3000, 0.6); },
      bell: () => { tone(1568, 0, 1, 0.16); tone(2349, 0, 0.6, 0.08); },
      page: () => noise(0, 0.2, 0.3, 2400, 0.6),
      win: () => { [0, 2, 4, 5, 4, 5, 7, 9, 10].forEach((d, i) => pluck(12 + deg(d), i * 0.11, 0.2)); [0, 4, 7].forEach((n) => tone(hz(n), 0.95, 1.3, 0.07)); },
    };
    const TUNE = [0, 2, 4, null, 2, 4, 5, null, 4, 2, 0, null, 1, 2, null, null, 3, 4, 5, null, 7, 5, 4, null, 2, 4, 2, null, 0, null, null, null];
    function tick() {
      if (!live || muted || !music || !ctx || ctx.state !== 'running') return;
      if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
      while (next < ctx.currentTime + 0.5) { const at = next - ctx.currentTime, d = TUNE[beat % 32]; if (d !== null) pluck(deg(d), at, 0.045); if (beat % 8 === 0) tone(hz(deg([0, 3, -2, 1][(beat / 8) % 4]) - 12), at, 1.8, 0.045); beat++; next += 0.26; }
    }
    return {
      // Zincirde her halka bir basamak daha yükselir.
      chain(k) { if (captions.chain && captionEl) captionEl.textContent = captions.chain; if (!open() || ctx.state === 'closed') return; S.merge(); [0, 2, 4].forEach((d, i) => pluck(12 + deg(d + k * 3), 0.18 + i * 0.06, 0.22)); },
      play(n) { if (captions[n] && captionEl) captionEl.textContent = captions[n]; if (open() && ctx.state !== 'closed') S[n]?.(); },
      mute(v) { muted = !!v; if (ctx) { if (muted) ctx.suspend(); else ctx.resume(); } }, music(v) { music = !!v; },
      run(v) { live = v; if (v && open() && !timer) timer = setInterval(tick, 150); if (!v && timer) { clearInterval(timer); timer = null; } },
    };
  };
})();
