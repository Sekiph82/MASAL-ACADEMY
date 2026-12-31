// İyilik Şehri — ada sesi: dalga, rüzgâr, sakin ezgi ve ayak sesi. Hepsi tarayıcıda üretilir (dosya yok). Tek ses düğmesi hepsini susturur.
export function makeAmbience() {
  let ac = null, master = null, noise = null, muted = true, nextNote = 0, nextStep = 0, beat = 0;
  // Re majör beşsesli, kendi kısa ezgimiz (0: es).
  const SCALE = [293.7, 329.6, 370, 440, 493.9, 587.3];
  const TUNE = [1, 0, 3, 4, 0, 3, 2, 0, 4, 6, 0, 4, 3, 2, 1, 0, 3, 0, 5, 4, 0, 2, 1, 0];
  const bed = (type, freq, gain, rate, depth) => {
    const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = gain;
    const lfo = ac.createOscillator(), amp = ac.createGain(); lfo.frequency.value = rate; amp.gain.value = depth; lfo.connect(amp).connect(g.gain);
    src.connect(f).connect(g).connect(master); src.start(); lfo.start();
  };
  function start() {
    if (ac || muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = noise.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 3; }
    bed('lowpass', 520, 0.11, 0.13, 0.08); // dalga
    bed('bandpass', 900, 0.025, 0.07, 0.018); // rüzgâr
    nextNote = ac.currentTime + 1;
  }
  const tone = (freq, at, len, gain) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.03); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(master); o.start(at); o.stop(at + len);
  };
  return {
    setMuted(m) { muted = m; if (ac) { if (m) ac.suspend(); else ac.resume(); } },
    start,
    get running() { return !!ac && ac.state === 'running'; },
    update(walking) {
      if (!ac || muted) return;
      const now = ac.currentTime;
      while (nextNote < now + 0.2) {
        const n = TUNE[beat % TUNE.length];
        if (n) tone(SCALE[n - 1], Math.max(now, nextNote), 1.1, 0.05);
        if (beat % 8 === 0) tone(SCALE[0] / 2, Math.max(now, nextNote), 2.6, 0.04);
        beat += 1; nextNote += 0.48;
      }
      if (walking && now > nextStep) {
        nextStep = now + 0.29;
        const src = ac.createBufferSource(); src.buffer = noise;
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 + Math.random() * 500;
        const g = ac.createGain(); g.gain.setValueAtTime(0.35, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        src.connect(f).connect(g).connect(master); src.start(now, Math.random() * 2, 0.1);
      }
    },
  };
}
