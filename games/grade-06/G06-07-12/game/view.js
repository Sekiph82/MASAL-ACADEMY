// Mini oyun ekranı: benzetimi çizer. Kurallar rules.js'te; burada yalnız görüntü ve küçük efektler.
window.StudioView = (() => {
  'use strict';
  const names = ['bg-rifki', 'bg-nevin', 'bg-pitir', 'studio', 'run1', 'run2', 'jump', 'fall', 'f1', 'f2', 'f3', 'f4', 'sock', 'sockjump', 'star', 'door', 'dooropen', 'plank',
    'rifki', 'nevin', 'pitir', 'rifki-no', 'nevin-no', 'pitir-no',
    'bg-paytak', 'bg-baykus', 'bg-kirpi', 'paytak', 'baykus', 'kirpi', 'it-elmaK', 'it-elmaY', 'it-elmaS', 'it-domates', 'it-topK', 'it-armutY', 'it-armutS', 'it-topY', 'it-domatesY', 'it-domatesS', 'it-armutK', 'it-topS'];
  const img = {};
  const ready = Promise.all(names.map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `assets/${n}.webp`; img[n] = i; })));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let parts = [], age = 0;
  // Aynı söz havadayken yenisi basılmaz (üst üste binip okunmaz oluyordu).
  const pop = (x, y, text, color) => {
    if (parts.some((p) => p.text === text && p.life > 14 && Math.abs(p.x - x) < 120)) return;
    // havadaki sözlerin hiçbirine değmeyen ilk yükseklik
    const hit = (at) => parts.some((p) => p.life > 0 && Math.abs(p.x - x) < 170 && Math.abs(p.y - at) < 40);
    let at = y; while (hit(at)) at -= 40;
    parts.push({ x, y: at, text, color, life: 32, vx: 0, vy: -1.8 }); if (parts.length > 24) parts.shift();
  };
  const WORDS = { jump: ['HOP!', '#fff6e6'], score: ['+1', '#ffc43d'], call: ['★ bloğum', '#8ef0c8'], flag: ['bayrak!', '#fff6e6'], turn: ['DÖN', '#1fb5a8'], sockjump: ['AY!', '#ff6b57'], door: ['KLİK', '#ffc43d'], plank: ['TAK', '#fff6e6'], squash: ['YASS!', '#ffc43d'], push: ['HOOP!', '#ff6b57'], sound_boing: ['♪ boing', '#1fb5a8'], sound_pling: ['♫ pling', '#ffc43d'] };
  const clampX = (x) => Math.max(90, Math.min(870, x));
  function events(sim, say) {
    if (sim.tapped && sim.events.includes('jump')) pop(clampX(sim.hero.x), sim.hero.y - 150, say('word.olay'), '#fff6e6');
    for (const e of sim.events) {
      // koşul oyunun içinde görünür: soru ve cevabı
      if (e.startsWith('ask:') || e === 'save') { pop(clampX(sim.hero ? sim.hero.x : 480), 230, say(e === 'save' ? 'word.save' : `word.ask_${e.slice(4)}`), e === 'save' ? '#8ef0c8' : '#ffb3a6'); continue; }
      if (e.startsWith('check:')) { const [, k, yes] = e.split(':'); const who = sim.hero; pop(clampX(who ? who.x : 480), (who ? who.y : 300) - 130, `${say(`word.${k}`)} ${say(yes === '1' ? 'word.yes' : 'word.no')}`, yes === '1' ? '#8ef0c8' : '#ffb3a6'); continue; }
      const w = WORDS[e]; if (!w || (e === 'plank' && sim.looped)) continue;
      if (e === 'squash' || e === 'push') { pop(clampX(sim.hero.x), sim.hero.y - 170, say(`word.${e}`), w[1]); continue; }
      const who = (e === 'sockjump' || (e === 'turn' && sim.sock)) && sim.sock ? sim.sock : sim.hero || sim.sock;
      const x = e === 'door' ? sim.door.x : e === 'plank' ? sim.gap.x + sim.planks * 60 - 30 : who ? who.x : 480;
      pop(clampX(x), e === 'door' ? 300 : e === 'plank' ? 390 : Math.max(120, (who ? who.y : 300) - 95), w[0], w[1]);
    }
    if (sim.events.some((e) => e.startsWith('loop:'))) sim.looped = true;
  }
  const word = (x, y, text, color) => pop(clampX(x), y, text, color);
  const sprite = (c, n, x, y, h, flip, squash = 1) => {
    const i = img[n]; if (!i || !i.naturalWidth) { c.fillStyle = '#ff6b57'; c.fillRect(x - h / 3, y - h, h * 0.66, h); return; }
    const w = h * i.naturalWidth / i.naturalHeight;
    c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); c.drawImage(i, -w / (2 * squash), -h * squash, w / squash, h * squash); c.restore();
  };
  // Manzara bütün pencereyi doldurur; oyun alanı (960×540) pencerenin altına oturur.
  function scenery(c, canvas, cust) {
    const bg = img[`bg-${cust}`], H = canvas.height, side = Math.max(960, H + 60);
    if (bg?.naturalWidth) c.drawImage(bg, (960 - side) / 2, H + 60 - side, side, side); else { c.fillStyle = '#5aa9c9'; c.fillRect(0, 0, 960, H); }
  }
  function draw(canvas, sim, frame, o) {
    const c = canvas.getContext('2d'), W = 960, H = 540, G = 440;
    c.setTransform(1, 0, 0, 1, 0, 0);
    scenery(c, canvas, o.cust);
    const lift = o.lift || 0;
    c.translate(0, canvas.height - H - lift);
    age = sim.n;
    // muhallebi çukuru ve zemin
    const gap = sim.gap;
    const slab = (x, w) => {
      c.fillStyle = '#8a4b2f'; c.fillRect(x, G, w, H - G + lift);
      c.fillStyle = '#2fae66'; c.fillRect(x, G, w, 18);
      c.fillStyle = '#5fd18a'; for (let i = x + 12; i < x + w - 8; i += 34) { c.beginPath(); c.arc(i, G + 4, 9, Math.PI, 0); c.fill(); }
      c.fillStyle = '#6e3823'; for (let i = x + 20; i < x + w - 16; i += 70) { c.beginPath(); c.arc(i, G + 55 + (i % 3) * 8, 7, 0, 7); c.fill(); }
      c.strokeStyle = '#22132e'; c.lineWidth = 4; c.strokeRect(x, G, w, H - G + 4);
    };
    if (gap) {
      c.fillStyle = '#ffd98a'; c.fillRect(gap.x, G + 48, gap.w, H - G);
      c.fillStyle = '#fff0c2'; c.beginPath(); c.moveTo(gap.x, G + 56);
      for (let x = 0; x <= gap.w; x += 8) c.lineTo(gap.x + x, G + 50 + Math.sin((x + frame * 3) / 17) * 5);
      c.lineTo(gap.x + gap.w, H); c.lineTo(gap.x, H); c.fill();
      slab(-10, gap.x + 10); slab(gap.x + gap.w, W - gap.x - gap.w + 10);
      // döngü görünür: tahtalar tek tek konur ve sayılır
      const shown = sim.looped ? Math.min(sim.planks, Math.floor(age / 7) + 1) : sim.planks;
      for (let k = 0; k < shown; k++) {
        const fits = gap.w / 60, over = k - fits;
        const x = over < 0 ? gap.x + k * 60 : gap.x + gap.w - 34, y = over < 0 ? G - 2 : G - 26 - over * 26;
        if (img.plank?.naturalWidth) c.drawImage(img.plank, x - 2, y, 64, 24); else { c.fillStyle = '#c98a45'; c.fillRect(x, y, 60, 20); }
        if (sim.looped && over < 0) { c.fillStyle = '#22132e'; c.beginPath(); c.arc(x + 30, y - 18, 15, 0, 7); c.fill(); c.fillStyle = '#ffc43d'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.fillText(String(k + 1), x + 30, y - 10); }
      }
    } else slab(-10, W + 20);
    if (sim.door) sprite(c, sim.door.open ? 'dooropen' : 'door', sim.door.x + 26, G + 4, 150);
    for (const x of sim.crates) {
      c.fillStyle = '#d9964a'; c.strokeStyle = '#22132e'; c.lineWidth = 4;
      c.beginPath(); c.roundRect(x - 24, G - 46, 48, 46, 6); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 20, G - 42); c.lineTo(x + 20, G - 4); c.moveTo(x + 20, G - 42); c.lineTo(x - 20, G - 4); c.stroke();
    }
    // bayraklar: kahraman yanından geçince olay olur
    for (const post of sim.posts || []) {
      c.fillStyle = '#22132e'; c.fillRect(post.x - 4, G - 120, 8, 120);
      c.fillStyle = post.in ? '#ffc43d' : '#ff6b57'; c.strokeStyle = '#22132e'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(post.x + 4, G - 120); c.lineTo(post.x + 62, G - 102); c.lineTo(post.x + 4, G - 84); c.closePath(); c.fill(); c.stroke();
    }
    for (const s of sim.stars) if (!s.gone) sprite(c, 'star', s.x, s.y + 24 + (reduce ? 0 : Math.sin(frame / 7 + s.x) * 4), 48);
    const k = sim.sock;
    if (k) {
      const sc = sim.scene.sock;
      for (const x of [sc.min - 46, sc.max + 46]) { // duvarlar
        c.fillStyle = '#c4573f'; c.strokeStyle = '#22132e'; c.lineWidth = 4;
        for (let y = G - 30; y >= G - 90; y -= 30) { c.fillRect(x - 16, y, 32, 30); c.strokeRect(x - 16, y, 32, 30); }
      }
      sprite(c, k.y < G - 4 ? 'sockjump' : 'sock', k.x, k.y + 4, 104, k.dir < 0, !reduce && k.y >= G ? 1 + Math.sin(frame / 3) * 0.04 : 1);
    }
    // düşman çoraplar: ezilince yassılır
    for (const e of sim.enemies) {
      if (e.dead) { c.save(); c.translate(e.x, G + 4); c.scale(1.5, 0.28); sprite(c, 'sock', 0, 0, 104, true); c.restore(); }
      else sprite(c, 'sock', e.x, G + 4, 108, true, !reduce ? 1 + Math.sin(frame / 4 + e.x) * 0.04 : 1);
    }
    const h = sim.hero;
    if (h && sim.scene.skin !== null) { // kahraman seçilmeden sahne boş durur
      const bonk = sim.end === 'crate' || sim.end === 'blocked';
      const n = bonk || (!h.ground && h.vy > 3) ? 'fall' : !h.ground ? 'jump' : Math.floor(frame / 5) % 2 ? 'run1' : 'run2';
      const cheer = o.cheer && sim.end === 'win', squeeze = bonk && !reduce ? 0.85 : 1;
      if (sim.scene.skin === 'sock') sprite(c, !h.ground ? 'sockjump' : 'sock', h.x, h.y + 6, 136, h.dir > 0 ? false : true, squeeze);
      else sprite(c, cheer ? 'f4' : n, h.x, h.y + 8, cheer ? 176 : 144, h.dir < 0, squeeze);
    }
    // puan rozeti oyun alanında durur (alttaki düğmelerin altında kalmaz), konuşma balonunun altında
    if (sim.scene.hud) {
      const by = Math.min(250, Math.max(56, (o.top || 0) - (canvas.height - H - lift) + 8));
      c.fillStyle = 'rgba(34,19,46,.85)'; c.beginPath(); c.roundRect(752, by, 190, 54, 27); c.fill();
      sprite(c, 'star', 784, by + 46, 40);
      c.fillStyle = sim.score > sim.stars.length ? '#ff6b57' : '#fff6e6'; c.font = '800 30px sans-serif'; c.textAlign = 'left'; c.fillText(`Puan: ${sim.score}`, 814, by + 38);
    }
    words(c);
    const END = { crate: 'PAT!', fell: 'ŞLOP!', blocked: 'TOK TOK?', left: 'Nereye?!', sockgone: 'Çorap kaçtı!', win: o.cheer ? o.say('ui.cheer') : o.say('ui.gotit') };
    // kapıdan geçmek yetmeyebilir: yıldız kaldıysa ya da istek karşılanmadıysa bunu söyler
    const short = sim.end === 'win' && (sim.stars.some((s) => !s.gone) ? 'ui.winLeft' : o.unmet ? 'ui.winNot' : null);
    if (short) END.win = o.say(short);
    if (END[sim.end]) { c.textAlign = 'center'; c.font = `900 ${short ? 36 : o.cheer ? 64 : 48}px sans-serif`; c.lineWidth = 11; c.strokeStyle = '#22132e'; const ey = Math.max(180, (o.top || 0) - (canvas.height - H - lift) + 56); c.strokeText(END[sim.end], 480, ey); c.fillStyle = sim.end === 'win' ? (o.cheer ? '#ffc43d' : '#fff6e6') : '#ff6b57'; c.fillText(END[sim.end], 480, ey); }
    if (o.finger && h) { c.font = '64px sans-serif'; c.textAlign = 'center'; c.fillText('👆', Math.min(900, h.x + 70), 330); }
  }
  function words(c) {
    c.textAlign = 'center'; c.font = '900 30px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#22132e';
    parts = parts.filter((p) => p.life-- > 0);
    for (const p of parts) { if (!reduce) p.y += p.vy; c.strokeText(p.text, p.x, p.y); c.fillStyle = p.color; c.fillText(p.text, p.x, p.y); }
  }
  /** Film görevinde ekranın kendisi sinema: seçilen kare kendi manzarasında oynar. */
  function film(canvas, frameName, label, cust, lift = 0, top = 0) {
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); scenery(c, canvas, cust); c.translate(0, canvas.height - 540 - lift);
    // kart konuşma balonunun altında başlar
    const y = Math.min(280, Math.max(110, top - (canvas.height - 540 - lift) + 8));
    c.fillStyle = '#22132e'; c.beginPath(); c.roundRect(230, y, 500, 480 - y, 28); c.fill();
    c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(246, y + 16, 468, 448 - y, 18); c.fill();
    const i = img[frameName]; if (i?.naturalWidth) { const k = Math.min(420 / i.naturalWidth, (430 - y) / i.naturalHeight); c.drawImage(i, 480 - i.naturalWidth * k / 2, 455 - i.naturalHeight * k, i.naturalWidth * k, i.naturalHeight * k); }
    if (label) { c.fillStyle = '#22132e'; c.font = '800 30px sans-serif'; c.textAlign = 'left'; c.fillText(label, 264, y + 52); }
    words(c);
  }
  /** Tanıyıcı bandı: ürünler taramadan geçer; istenen sayılanlar sepete, ötekiler kenara ayrılır. Neye benzettiği görünür. */
  function belt(canvas, o) {
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); scenery(c, canvas, o.cust); c.translate(0, canvas.height - 630 - o.lift); // düğmelerin üstünde dursun
    const pic = (id, x, y, h) => sprite(c, `it-${id}`, x, y, h);
    const box = (x, y, w, h, fill) => { c.fillStyle = fill; c.strokeStyle = '#22132e'; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill(); c.stroke(); };
    const text = (s, x, y, size = 24, color = '#22132e') => { c.fillStyle = color; c.font = `800 ${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y); };
    // bant ve tarayıcı
    box(40, 330, 880, 34, '#6b3fa0');
    for (let x = 60; x < 910; x += 40) { c.fillStyle = '#22132e'; c.beginPath(); c.arc(x, 347, 6, 0, 7); c.fill(); }
    box(400, 180, 160, 40, '#1fb5a8'); text(o.say('ui.scanner'), 480, 208, 22);
    const passed = o.results ? o.ids.slice(0, o.at) : [];
    const yes = passed.filter((id, i) => o.results[i].yes), no = passed.filter((id, i) => !o.results[i].yes);
    for (const [list, x, key, fill] of [[yes, 40, 'ui.basket', '#c9f2df'], [no, 500, 'ui.aside', '#ffe0da']]) {
      box(x, 376, 420, 148, fill); text(o.say(key), x + 210, 402);
      list.forEach((id, i) => pic(id, x + 34 + i * Math.min(51, 354 / Math.max(1, list.length - 1)), 492 + (i % 2) * 22, 56));
    }
    if (o.at < o.ids.length) {
      const id = o.ids[o.at];
      // bekleyenler
      o.ids.slice(o.at + 1).forEach((w, i) => pic(w, 860 - i * Math.min(52, 290 / Math.max(1, o.ids.length - 2)), 330, 44));
      const x = o.running ? 90 + Math.min(1, o.step * 2) * 390 : 150;
      pic(id, x, 332, 92);
      if (o.running && o.step > 0.5) {
        const r = o.results[o.at];
        box(250, 226, 460, 84, '#fff6e6'); text(o.say('ui.likest'), 360, 275, 22);
        r.near.slice(0, 4).forEach((k, i) => pic(k, 480 + i * 62, 300, 62));
      }
    }
    words(c);
  }
  return { ready, draw, film, belt, events, word, clear: () => { parts = []; }, img };
})();
