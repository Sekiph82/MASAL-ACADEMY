// Şenlik Meydanı — müzik. Bütün sesler WebAudio ile bu oyunda üretilir; ezgiler bu oyun için yazıldı
// (hiçbir eserden alıntı, kayıt ya da hazır ses yok). Vuruş saati görüntüyü de sürer: ses kapalıyken ritim görülür.
// Sesler gerçek çalgılara yalnız kabaca benzer; makam aralıkları ve usul uygulanmadı (müzik öğretmeni dinlemeli).
(function () {
  'use strict';
  const STEP = 0.22; // sekizlik nota (sn): dörtlük ≈ 136, kıvrak bir yürüyüş
  const LOOP = 32;   // dört ölçü, 4/4
  const HZ = { '.': 0, D2: 73.4, E2: 82.4, G2: 98, A2: 110, D4: 293.7, E4: 329.6, F4: 370, G4: 392, A4: 440, B4: 493.9, C5: 554.4, D5: 587.3, E5: 659.3, F5: 740 };
  const notes = (s) => s.trim().split(/\s+/).map((x) => HZ[x]); // F4, C5, F5 diyezdir (re majör dizisi)
  const beats = (s) => s.replace(/[\s|]/g, '').split('').map((c) => (c === '.' ? 0 : Number(c)));
  // 1 = güçlü vuruş (düm), 2 = hafif vuruş (tek).
  const PARTS = {
    // Perde arkasında ortak çalgılar iki takımı da ele vermeyen düz bir vuruş çalar.
    perde: { davul: beats('1...1... 1...1.1. 1...1... 1...1.1.'), zil: beats('......1. ......1. ......1. ......1.') },
    mehter: {
      davul: beats('1.211.2. 1.211.2. 1.211.2. 1.212222'),
      zil: beats('..1...1. ..1...1. ..1...1. ..1.1.1.'),
      kos: beats('1...1... 1...1... 1...1... 1...1.11'),
      nakkare: beats('1.111.11 1.111.11 1.111.11 11111111'),
      zurna: notes(`D5 . A4 A4 B4 C5 D5 .   E5 D5 C5 B4 A4 . F4 A4
                    B4 . B4 C5 D5 E5 F5 .   E5 C5 D5 B4 A4 . D5 .`),
    },
    bando: {
      davul: beats('1...1... 1...1... 1...1... 1...1.1.'),
      zil: beats('....1... ....1... ....1... ....1.1.'),
      trampet: beats('1.221.2. 1.221.22 1.221.2. 12221222'),
      tuba: notes(`D2 . A2 . D2 . A2 .   D2 . A2 . D2 . A2 A2
                   G2 . D2 . A2 . E2 .   D2 . A2 . D2 . D2 .`),
      trompet: notes(`D4 D4 F4 . A4 . F4 A4   D5 . C5 B4 A4 . . .
                      G4 G4 B4 . A4 G4 F4 E4  F4 A4 D5 . D5 . D5 .`),
    },
  };
  const sideFor = (id) => (PARTS.mehter[id] ? 'mehter' : 'bando');
  const at = (part, step) => PARTS[part.side][part.id]?.[step % LOOP] || 0;

  // Geçit: dört ölçü mehter, dört ölçü bando, sonra dört ölçü hep birlikte (büyük son).
  const paradeSide = (step) => (step < LOOP ? 'mehter' : step < 2 * LOOP ? 'bando' : 'hepsi');
  const paradeCast = (roster) => (step) => (paradeSide(step) === 'hepsi'
    ? [...roster('mehter').map((id) => ({ id, side: 'mehter' })), ...roster('bando').filter((id) => !PARTS.mehter[id]).map((id) => ({ id, side: 'bando' }))]
    : roster(paradeSide(step)).map((id) => ({ id, side: paradeSide(step) })));
  // Meydanda büyüyen döngü: yerine konan her çalgıcı bir katman ekler. Zurna ile trompet birbirine yanıt verir.
  const layerCast = (ids) => (step) => ids
    .filter((id) => !(ids.includes('zurna') && ids.includes('trompet') && id === (step % LOOP < LOOP / 2 ? 'trompet' : 'zurna')))
    .map((id) => ({ id, side: sideFor(id) }));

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
  const VOICE = {
    davul: (t, v) => {
      if (v === 1) { osc('sine', 150, t, 0.28, env(t, 0.62, 0.28), 58); hiss(t, 0.05, 0.16, 'lowpass', 1200); }
      else { osc('triangle', 260, t, 0.07, env(t, 0.14, 0.07), 180); hiss(t, 0.05, 0.14, 'bandpass', 1800); }
    },
    kos: (t) => { osc('sine', 82, t, 0.55, env(t, 0.6, 0.55), 48); osc('triangle', 123, t, 0.25, env(t, 0.16, 0.25), 78); },
    nakkare: (t, v, i) => { const f = i % 2 ? 370 : 294; osc('sine', f, t, 0.11, env(t, 0.22, 0.11), f * 0.72); hiss(t, 0.025, 0.08, 'bandpass', 2200); },
    zil: (t) => { hiss(t, 0.32, 0.09, 'bandpass', 6500, 0.8); [3150, 4470].forEach((f) => osc('square', f, t, 0.18, env(t, 0.007, 0.18))); },
    trampet: (t, v) => { hiss(t, v === 1 ? 0.12 : 0.06, v === 1 ? 0.2 : 0.11, 'bandpass', 2600, 0.7); osc('triangle', 196, t, 0.07, env(t, v === 1 ? 0.14 : 0.07, 0.07)); },
    zurna: (t, f) => wind(t, f, STEP * 1.5, 'sawtooth', 2500, 0.12, true),
    trompet: (t, f) => wind(t, f, STEP * 1.4, 'sawtooth', 2100, 0.14),
    tuba: (t, f) => { wind(t, f, STEP * 1.5, 'square', 380, 0.16); osc('sine', f, t, STEP * 1.4, env(t, 0.22, STEP * 1.4, 0.02)); },
  };
  const sound = (list, step, t) => { for (const p of list) { const v = at(p, step); if (v) VOICE[p.id](t, v, step); } };

  // Çalma. cast: (step) => [{ id, side }]. onBeat her adımda çağrılır (sessizken de).
  let timer = null, step = 0, nextAt = 0, job = null;
  function stop() { if (timer) clearInterval(timer); timer = null; job = null; }
  function play(cast, onBeat, { steps = Infinity, done } = {}) {
    stop();
    job = { cast, onBeat }; step = 0; nextAt = performance.now();
    const tick = () => {
      while (job && performance.now() >= nextAt - 20) {
        if (step >= steps) { stop(); done?.(); return; }
        const list = job.cast(step);
        if (ensure()) sound(list, step, ctx.currentTime + 0.02);
        job.onBeat?.(step, list.filter((p) => at(p, step)), list);
        step += 1; nextAt += STEP * 1000;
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
    PARTS, STEP, LOOP, play, stop, chime, sideFor, paradeSide, paradeCast, layerCast, render,
    setMuted(m) { muted = !!m; if (ctx) { if (m) ctx.suspend(); else ctx.resume(); } },
  };
})();
