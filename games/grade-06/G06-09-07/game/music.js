// Şenlik Meydanı — müzik. Bütün sesler WebAudio ile bu oyunda üretilir; ezgiler bu oyun için yazıldı
// (hiçbir eserden alıntı, kayıt ya da hazır ses yok). Vuruş saati görüntüyü de sürer: ses kapalıyken ritim görülür.
// Sesler gerçek çalgılara yalnız kabaca benzer; makam aralıkları ve usul uygulanmadı (müzik öğretmeni dinlemeli).
(function () {
  'use strict';
  const STEP = 0.22; // sekizlik nota (sn): dörtlük ≈ 136, kıvrak bir yürüyüş
  const LOOP = 32;   // dört ölçü, 4/4
  const HZ = { '.': 0, D2: 73.4, E2: 82.4, G2: 98, A2: 110, D3: 146.8, E3: 164.8, G3: 196, A3: 220, B3: 246.9, D4: 293.7, E4: 329.6, F4: 370, G4: 392, A4: 440, B4: 493.9, C5: 554.4, D5: 587.3, E5: 659.3, F5: 740, G5: 784, A5: 880 };
  const notes = (s) => s.trim().split(/\s+/).map((x) => HZ[x]); // F, C diyezdir (re majör dizisi)
  const beats = (s) => s.replace(/[\s|]/g, '').split('').map((c) => (c === '.' ? 0 : Number(c)));
  // Kendi ezgilerimiz (hiçbir eserden alıntı yok).
  const YURUYUS = notes(`D5 . A4 A4 B4 C5 D5 .   E5 D5 C5 B4 A4 . F4 A4   B4 . B4 C5 D5 E5 F5 .   E5 C5 D5 B4 A4 . D5 .`);
  const HORON = notes(`A4 B4 A4 F4 A4 B4 D5 A4   B4 A4 G4 F4 E4 F4 A4 .   D5 E5 D5 B4 D5 E5 F5 D5   E5 D5 B4 A4 D5 . D5 .`);
  const FASILEZ = notes(`D4 . F4 G4 A4 . A4 B4   C5 B4 A4 . G4 F4 G4 .   A4 . D5 . C5 B4 A4 G4   F4 G4 E4 . D4 . . .`);
  const SAKIN = notes(`A4 . . . B4 . A4 .   G4 . . . F4 . . .   E4 . F4 . G4 . A4 .   E4 . . . D4 . . .`);
  const BANDOEZ = notes(`D4 D4 F4 . A4 . F4 A4   D5 . C5 B4 A4 . . .   G4 G4 B4 . A4 G4 F4 E4   F4 A4 D5 . D5 . D5 .`);
  const low = (mel, every = 1) => mel.map((f, i) => (i % every ? 0 : f / 2));
  const thin = (mel) => mel.map((f, i) => (i % 2 ? 0 : f));
  const DUM = beats('1...2.1. 1...2.1. 1...2.1. 1.2.2.1.'), TEK = beats('1.2.1.22 1.2.1.22 1.2.1.22 1.2.1222');
  // 1 = güçlü vuruş (düm), 2 = hafif vuruş (tek); sayı yerine frekans: ezgi.
  const PARTS = {
    perde: { davul: beats('1...1... 1...1.1. 1...1... 1...1.1.'), zil: beats('......1. ......1. ......1. ......1.') },
    mehter: {
      davul: beats('1.211.2. 1.211.2. 1.211.2. 1.212222'), zil: beats('..1...1. ..1...1. ..1...1. ..1.1.1.'),
      kos: beats('1...1... 1...1... 1...1... 1...1.11'), nakkare: beats('1.111.11 1.111.11 1.111.11 11111111'),
      zurna: YURUYUS, kudum: beats('1..21.2. 1..21.2. 1..21.2. 1..21222'),
    },
    bando: {
      davul: beats('1...1... 1...1... 1...1... 1...1.1.'), zil: beats('....1... ....1... ....1... ....1.1.'),
      trampet: beats('1.221.2. 1.221.22 1.221.2. 12221222'),
      tuba: notes(`D2 . A2 . D2 . A2 .   D2 . A2 . D2 . A2 A2   G2 . D2 . A2 . E2 .   D2 . A2 . D2 . D2 .`),
      trompet: BANDOEZ,
    },
    halk: {
      baglama: HORON, cura: HORON.map((f) => f * 2), kaval: HORON, kabak: thin(HORON), kemence: HORON,
      zurna: HORON, davul: beats('1..21.2. 1..21.2. 1..21.2. 1..21222'), darbuka: TEK, def: beats('..2...2. ..2...2. ..2...2. ..2.2.2.'),
    },
    sanat: {
      ud: low(FASILEZ), kanun: FASILEZ, keman: FASILEZ, tambur: low(FASILEZ), klarnet: FASILEZ, ney: thin(FASILEZ), darbuka: DUM, def: beats('1...2... 1...2... 1...2... 1...2.2.'),
    },
    tasavvuf: {
      ney: SAKIN, rebap: low(SAKIN), kudum: beats('1.......2...2... 1.......2...2...'), bendir: beats('1...2... 1...2... 1...2... 1...2...'),
    },
    caz: { kontrbas: notes(`D3 . F4 . A3 . B3 .   D4 . A3 . G3 . E3 .`), saksofon: FASILEZ, bateri: beats('1.221.22 1.221.22') },
    rock: { gitar: low(HORON), baglama: HORON, bateri: beats('1.2.1.2. 1.211.2. 1.2.1.2. 1.212222'), davul: beats('1...1... 1...1...') },
    pop: { klavye: BANDOEZ, soyleyici: thin(BANDOEZ), bateri: beats('1.2.1.2. 1.2.11.2') },
  };
  // Bir çalgının bir topluluktaki bölümü (yoksa bildiği ilk bölüm).
  const home = (id, side) => (PARTS[side]?.[id] ? side : Object.keys(PARTS).find((k) => k !== 'perde' && PARTS[k][id]));
  const part = (id, side) => PARTS[home(id, side)]?.[id] || [];
  const hit = (id, side, step) => { const d = part(id, side); return d.length ? d[step % d.length] : 0; };
  // Bir topluluk: verilen çalgıların o adımda çaldıkları. shift: perde sayısı (salınım için kullanılmaz).
  const band = (ids, side) => (step) => ids.map((id) => ({ id, v: hit(id, side, step) })).filter((e) => e.v);

  // ---------------------------------------------------------------- ses üretimi
  let ctx = null, out = null, noise = null, muted = false;
  function bus(c) {
    const master = c.createGain(), comp = c.createDynamicsCompressor();
    master.gain.value = 0.62;
    comp.threshold.value = -16; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.18;
    master.connect(comp).connect(c.destination);
    const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0);
    let s = 7;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    return { master, buf };
  }
  function ensure() {
    if (muted) return false;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const b = bus(ctx); out = b.master; noise = b.buf;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch { return false; }
  }
  const env = (t, peak, len, attack = 0.004) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    g.connect(out); return g;
  };
  function osc(type, f, t, len, dest, f2) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len * 0.6);
    o.connect(dest); o.start(t); o.stop(t + len + 0.02); return o;
  }
  function hiss(t, len, peak, type, f, q = 1) {
    const n = ctx.createBufferSource(), flt = ctx.createBiquadFilter();
    n.buffer = noise; flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    n.connect(flt).connect(env(t, peak, len)); n.start(t); n.stop(t + len + 0.02);
  }
  // Üflemeli: süzgeçli dalga, yumuşak giriş ve tutulan gövde.
  function wind(t, f, len, type, cutoff, peak, vib) {
    const flt = ctx.createBiquadFilter(), g = ctx.createGain();
    flt.type = 'lowpass'; flt.frequency.value = cutoff; flt.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.025);
    g.gain.linearRampToValueAtTime(peak * 0.7, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    flt.connect(g).connect(out);
    const o = osc(type, f, t, len, flt);
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = f * 0.01; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + len); }
  }
  // Telli (mızraplı): hızlı sönen iki dalga. Yaylı: süzgeçli testere + titreşim.
  const pluck = (t, f, len, peak, cutoff, type = 'sawtooth') => {
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.setValueAtTime(cutoff, t); flt.frequency.exponentialRampToValueAtTime(cutoff / 4, t + len); flt.connect(env(t, peak, len));
    osc(type, f, t, len, flt); osc('triangle', f * 2.003, t, len * 0.6, flt);
  };
  const drum = (t, f, len, peak, f2, noisePeak, band) => { osc('sine', f, t, len, env(t, peak, len), f2); if (noisePeak) hiss(t, 0.03, noisePeak, 'bandpass', band); };
  function sing(t, f, len, peak) {
    const g = env(t, peak, len, 0.03);
    for (const [fc, q] of [[800, 6], [1150, 8]]) { const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = fc; flt.Q.value = q; flt.connect(g); wobble(osc('sawtooth', f, t, len, flt), f, t, len, 0.012); }
  }
  function wobble(o, f, t, len, depth) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * depth; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + len); }
  const VOICE = {
    davul: (t, v) => {
      if (v === 1) { osc('sine', 150, t, 0.28, env(t, 0.5, 0.28), 58); hiss(t, 0.05, 0.16, 'lowpass', 1200); }
      else { osc('triangle', 260, t, 0.07, env(t, 0.14, 0.07), 180); hiss(t, 0.05, 0.14, 'bandpass', 1800); }
    },
    kos: (t) => { osc('sine', 82, t, 0.55, env(t, 0.46, 0.55), 48); osc('triangle', 123, t, 0.25, env(t, 0.16, 0.25), 78); },
    nakkare: (t, v, i) => drum(t, i % 2 ? 370 : 294, 0.11, 0.22, (i % 2 ? 370 : 294) * 0.72, 0.08, 2200),
    kudum: (t, v) => drum(t, v === 1 ? 170 : 250, 0.16, v === 1 ? 0.3 : 0.18, v === 1 ? 130 : 210, 0.06, 1500),
    bendir: (t, v) => { drum(t, v === 1 ? 110 : 190, 0.3, v === 1 ? 0.32 : 0.14, v === 1 ? 80 : 150, 0.07, 900); },
    darbuka: (t, v) => (v === 1 ? drum(t, 190, 0.18, 0.36, 90, 0.08, 1200) : drum(t, 620, 0.05, 0.16, 500, 0.2, 2600)),
    def: (t, v) => { hiss(t, 0.14, v === 1 ? 0.2 : 0.13, 'bandpass', 4200, 1.4); if (v === 1) drum(t, 180, 0.12, 0.2, 110); },
    zil: (t) => { hiss(t, 0.32, 0.2, 'bandpass', 5200, 0.9); [3150, 4470].forEach((f) => osc('square', f, t, 0.18, env(t, 0.012, 0.18))); },
    trampet: (t, v) => { hiss(t, v === 1 ? 0.12 : 0.06, v === 1 ? 0.42 : 0.22, 'bandpass', 2400, 0.7); osc('triangle', 196, t, 0.07, env(t, v === 1 ? 0.14 : 0.07, 0.07)); },
    bateri: (t, v) => { if (v === 1) drum(t, 120, 0.22, 0.45, 45); else hiss(t, 0.11, 0.26, 'bandpass', 2000, 0.8); hiss(t, 0.035, 0.07, 'highpass', 6500); },
    zurna: (t, f) => wind(t, f, STEP * 1.5, 'sawtooth', 2600, 0.24, true),
    trompet: (t, f) => wind(t, f, STEP * 1.4, 'sawtooth', 2300, 0.27),
    tuba: (t, f) => { wind(t, f, STEP * 1.5, 'square', 380, 0.16); osc('sine', f, t, STEP * 1.4, env(t, 0.22, STEP * 1.4, 0.02)); },
    klarnet: (t, f) => wind(t, f, STEP * 1.6, 'square', 1500, 0.16, true),
    saksofon: (t, f) => wind(t, f, STEP * 1.5, 'sawtooth', 1400, 0.24, true),
    ney: (t, f) => { wobble(osc('sine', f, t, STEP * 3, env(t, 0.24, STEP * 3, 0.07)), f, t, STEP * 3, 0.008); hiss(t, STEP * 1.5, 0.03, 'bandpass', f * 2, 6); },
    kaval: (t, f) => { wobble(osc('triangle', f, t, STEP * 1.6, env(t, 0.22, STEP * 1.6, 0.03)), f, t, STEP * 1.6, 0.01); hiss(t, STEP, 0.04, 'bandpass', f * 2, 5); },
    keman: (t, f) => wind(t, f, STEP * 1.6, 'sawtooth', 2400, 0.13, true),
    kemence: (t, f) => wind(t, f, STEP * 1.2, 'sawtooth', 3200, 0.13, true),
    kabak: (t, f) => wind(t, f, STEP * 2.4, 'sawtooth', 1500, 0.15, true),
    rebap: (t, f) => wind(t, f, STEP * 3, 'sawtooth', 900, 0.17, true),
    baglama: (t, f) => { pluck(t, f, 0.3, 0.2, 3600); pluck(t + 0.012, f * 1.004, 0.25, 0.1, 3000); },
    cura: (t, f) => pluck(t, f, 0.18, 0.18, 4500),
    ud: (t, f) => pluck(t, f, 0.5, 0.3, 1500, 'triangle'),
    tambur: (t, f) => pluck(t, f, 0.75, 0.24, 2000),
    kanun: (t, f) => { pluck(t, f, 0.4, 0.16, 5000); pluck(t + 0.008, f * 2, 0.25, 0.06, 5000); },
    kontrbas: (t, f) => pluck(t, f, 0.45, 0.4, 700, 'triangle'),
    gitar: (t, f) => { pluck(t, f, 0.35, 0.14, 2600, 'square'); pluck(t, f * 1.5, 0.3, 0.07, 2000); },
    klavye: (t, f) => pluck(t, f, 0.35, 0.2, 2400, 'square'),
    soyleyici: (t, f) => sing(t, f, STEP * 2.2, 0.5),
  };
  // e.g: o sesin yüksekliği (meşkte her çalgıyı çocuk ayarlar).
  const sound = (list, step, t) => {
    for (const e of list) {
      const voice = VOICE[e.voice || e.id];
      if (!voice) continue;
      const main = out;
      if (e.g !== undefined) { out = ctx.createGain(); out.gain.value = e.g; out.connect(main); }
      voice(t + (e.delay || 0), e.v, step);
      out = main;
    }
  };

  // Çalma. cast: (step) => [{ id (kim hareket eder), v (vuruş 1/2 ya da frekans), voice?, delay? }]. Sessizken de onBeat çağrılır.
  let timer = null, step = 0, nextAt = 0, job = null;
  function stop() { if (timer) clearInterval(timer); timer = null; job = null; }
  function play(cast, onBeat, { steps = Infinity, done, gap = STEP } = {}) {
    stop();
    job = { cast, onBeat }; step = 0; nextAt = performance.now();
    const tick = () => {
      while (job && performance.now() >= nextAt - 20) {
        if (step >= steps) { stop(); done?.(); return; }
        const list = job.cast(step);
        if (ensure()) sound(list, step, ctx.currentTime + 0.02);
        job.onBeat?.(step, list);
        step += 1; nextAt += gap * 1000;
      }
    };
    timer = setInterval(tick, 25); tick();
  }
  function chime(ok) {
    if (!ensure()) return;
    (ok ? [587, 740, 880, 1175] : [247, 208]).forEach((f, i) => { const t = ctx.currentTime + i * (ok ? 0.08 : 0.16); osc('triangle', f, t, 0.3, env(t, 0.2, 0.3)); });
  }
  // Ölçüm ve dinleme dosyası için aynı seslerle çevrimdışı üretim (qa/render.mjs).
  async function render(cast, steps, rate = 32000) {
    const live = [ctx, out, noise];
    const off = new OfflineAudioContext(1, Math.ceil((steps * STEP + 1) * rate), rate);
    ctx = off; const b = bus(off); out = b.master; noise = b.buf;
    for (let i = 0; i < steps; i++) sound(cast(i), i, 0.05 + i * STEP);
    [ctx, out, noise] = live;
    return (await off.startRendering()).getChannelData(0);
  }
  window.MEYDAN_MUSIC = {
    PARTS, HZ, STEP, LOOP, play, stop, chime, part, hit, band, render,
    setMuted(m) { muted = !!m; if (ctx) { if (m) ctx.suspend(); else ctx.resume(); } },
  };
})();
