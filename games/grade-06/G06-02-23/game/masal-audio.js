/* masal-audio.js — MASAL oyun içi ses oynatıcı (TASLAK v0.2)
 * Yalnız oyun paketindeki göreli yolları çalar (aynı köken, çevrimdışı; dış ağ isteği yok). Kişisel veri yok.
 * Kurallar: ses kullanıcı etkileşimiyle açılır; efekt/müzik/ortam ayrı ses düzeyi; #mute ve kabuk set_muted;
 * önemli seslerin altyazısı aria-live alanına yazılır; arka plana geçince durur.
 *
 * Kullanım:
 *   const audio = MasalAudio.create({ base: 'assets/audio/', manifest: AUDIO_MANIFEST, muted: false,
 *                                     captionEl: document.querySelector('[data-masal-caption]') });
 *   audio.play('correct');               // varyantlar arasından tekrar etmeyen rastgele seçim
 *   audio.play('star', { step: 2 });     // sıralı varyant (3. yıldız)
 *   audio.loop('ambience-workshop');     // ortam döngüsü (ambience veriyolu)
 *   audio.setMuted(true); audio.setVolume('sfx', 0.8);
 */
(function (root) {
  'use strict';
  const BUS_OF = { ui: 'sfx', feedback: 'sfx', world: 'sfx', reward: 'sfx', ambience: 'ambience', music: 'music' };
  const MIN_GAP_MS = 35;      // aynı sesin art arda tetiklenme sınırı
  const MAX_VOICES = 12;      // aynı anda en çok ses

  function create(opts) {
    const base = opts.base || 'assets/audio/';
    const man = opts.manifest || { sounds: {} };
    const fmt = opts.format || 'ogg';
    let ctx = null, master = null; const buses = {};
    const vol = Object.assign({ sfx: 1, music: 0.6, ambience: 0.5 }, opts.volumes || {});
    let muted = !!opts.muted;
    const buffers = new Map(), loading = new Map(), lastAt = new Map(), lastIdx = new Map();
    const voices = new Set(); const loops = new Map();
    const captionEl = opts.captionEl || null;

    function ensureCtx() {
      if (ctx) return ctx;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      for (const b of ['sfx', 'music', 'ambience']) { buses[b] = ctx.createGain(); buses[b].gain.value = vol[b]; buses[b].connect(master); }
      return ctx;
    }
    // Ses yalnız kullanıcı etkileşiminden sonra açılır (tarayıcı kuralı + TABLET_FIRST).
    const unlock = () => { const c = ensureCtx(); if (c && c.state === 'suspended' && !muted) c.resume(); };
    root.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (!muted) ctx.resume();
    });

    function fileFor(name, i) {
      const s = man.sounds[name]; if (!s) return null;
      const v = s.variants[i]; return v && v[fmt] ? base + v[fmt].path : null;
    }
    function load(url) {
      if (!url) return Promise.resolve(null);
      if (buffers.has(url)) return Promise.resolve(buffers.get(url));
      if (loading.has(url)) return loading.get(url);
      const c = ensureCtx(); if (!c) return Promise.resolve(null);
      const p = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
        .then((ab) => c.decodeAudioData(ab)).then((b) => { buffers.set(url, b); loading.delete(url); return b; })
        .catch(() => { loading.delete(url); return null; }); // ses yoksa sessiz devam
      loading.set(url, p); return p;
    }
    function preload(names) {
      return Promise.all((names || Object.keys(man.sounds)).flatMap((n) =>
        (man.sounds[n] ? man.sounds[n].variants.map((_, i) => load(fileFor(n, i))) : [])));
    }
    function pickIndex(name, step) {
      const n = man.sounds[name].variants.length;
      if (typeof step === 'number') return Math.max(0, Math.min(n - 1, step));
      if (n === 1) return 0;
      let i = Math.floor(Math.random() * n);
      if (i === lastIdx.get(name)) i = (i + 1) % n;
      lastIdx.set(name, i); return i;
    }
    function caption(name) {
      const s = man.sounds[name];
      if (captionEl && s && s.caption) { captionEl.textContent = ''; captionEl.textContent = s.caption; }
    }
    function play(name, o = {}) {
      const s = man.sounds[name]; if (!s) return;
      caption(name); // altyazı ses kapalıyken de gösterilir
      if (muted) return;
      const now = performance.now(); if (now - (lastAt.get(name) || 0) < MIN_GAP_MS) return; lastAt.set(name, now);
      const c = ensureCtx(); if (!c || c.state !== 'running') return;
      if (voices.size >= MAX_VOICES) { const oldest = voices.values().next().value; try { oldest.stop(); } catch (e) { /* */ } voices.delete(oldest); }
      const url = fileFor(name, pickIndex(name, o.step));
      load(url).then((buf) => {
        if (!buf || muted) return;
        const src = c.createBufferSource(); src.buffer = buf;
        if (o.rate) src.playbackRate.value = o.rate;
        const g = c.createGain(); g.gain.value = o.gain == null ? 1 : o.gain;
        src.connect(g).connect(buses[BUS_OF[s.category] || 'sfx']);
        src.onended = () => voices.delete(src); voices.add(src); src.start();
      });
    }
    function loop(name, on = true) {
      const s = man.sounds[name]; if (!s) return;
      if (!on) { const l = loops.get(name); if (l) { try { l.stop(); } catch (e) { /* */ } loops.delete(name); } return; }
      if (loops.has(name)) return;
      const c = ensureCtx(); if (!c) return;
      load(fileFor(name, 0)).then((buf) => {
        if (!buf || loops.has(name)) return;
        const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
        src.connect(buses[BUS_OF[s.category] || 'ambience']); src.start(); loops.set(name, src);
      });
    }
    function setMuted(m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : 1;
      if (ctx) { if (muted) ctx.suspend(); else ctx.resume(); }
    }
    function setVolume(bus, v) { vol[bus] = Math.max(0, Math.min(1, v)); if (buses[bus]) buses[bus].gain.value = vol[bus]; }
    return { play, loop, preload, setMuted, setVolume, get muted() { return muted; }, volumes: () => Object.assign({}, vol) };
  }
  root.MasalAudio = { create };
})(typeof window !== 'undefined' ? window : globalThis);
