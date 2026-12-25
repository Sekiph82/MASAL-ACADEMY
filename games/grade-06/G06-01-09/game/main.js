(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), fast = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || fast, KEY = 'supermarket-v1';
  const compact = () => innerHeight <= 640; // kısa ekran: etiket yalnız sayıdır ve meyvenin altında durur
  const ICON = { sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', map: 'M4 6h16M4 12h16M4 18h16', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', listen: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4' };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  let busy = false, chainTimer, opts = { music: true, view: 'auto' }, muted = params.has('mute'), paused = false, open = null, queued = false, saveTimer, aim = 0.5, drag = null, swallow = -1e4, wipe = true, mood = '', moodTimer, spoken = '', asking = null, askTimer;
  try { Object.assign(opts, JSON.parse(localStorage.getItem(KEY + '-ayar')) || {}); } catch { /* depolama kapalı olabilir */ }
  const ses = window.SM_SES($('caption'), { merge: t('cap.merge'), bounce: t('cap.bounce'), serve: t('cap.serve'), bell: t('cap.bell'), win: t('cap.win'), chain: t('cap.chain') });
  function setMute(v) { muted = !!v; ses.mute(muted); if (muted) window.speechSynthesis?.cancel(); $('mute').innerHTML = icon(muted ? 'mute' : 'sound'); $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); }
  setMute(muted); $('mute').onclick = () => setMute(!muted); $('map').innerHTML = icon('map'); $('gear').innerHTML = icon('gear'); $('listen').innerHTML = icon('listen');
  $('map').onclick = () => { open = open === 'map' ? null : 'map'; render(); }; $('gear').onclick = () => { open = open === 'gear' ? null : 'gear'; render(); };
  const el = (p, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; };
  const btn = (p, id, txt, cls) => { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; return e; };
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) {
    if (paused || busy || !legal().has(id)) return false;
    ses.run(true);
    if (K.S.done && id !== 'listen') { const s = api.snapshot(); R.apply(s, { id }); api.restore(s); relay(); save(); return true; }
    api.step(id); if (K.S.born !== null) chain(); return true;
  }
  // Zincir: doğru birleşmeden sonra yeni meyve eşit ağırlıkta birine değiyorsa o da erir.
  function chain() {
    clearTimeout(chainTimer); busy = false;
    if (!R.chainable(K.S).length) return; // yuvarlanacak eş yoksa dokunma beklemez
    busy = true;
    const born = K.S.born;
    const look = (last) => () => {
      if (K.S.born !== born || born === null) { busy = false; return; }
      const next = paused ? null : R.chainable(K.S)[0];
      if (!next) { busy = false; if (paused && last) chainTimer = setTimeout(look(true), 500); return; }
      // Yeni meyve eş ağırlığına kendiliğinden yuvarlanır: zincir gözle görülür.
      const go = () => { busy = false; api.step('chain-' + next.id); if (K.S.born !== null) chain(); }, to = sahne.get(next.id), me = sahne.get(born);
      if (reduced || !to || !me) { go(); return; }
      sahne.moveTo(born, to.x, to.y, 420, 'Sine.easeInOut'); me.flying = true; ses.play('plop'); chainTimer = setTimeout(go, 430);
    };
    chainTimer = setTimeout(look(true), reduced ? 120 : 1150);
  }

  // --- sahne ve yerleşim
  const sahne = window.SM_SAHNE({ parent: $('stage'), reduced, onFrame: () => place(), onQuality: (q) => { document.documentElement.dataset.quality = q; } });
  sahne.quality(params.has('low') ? 'low' : opts.view);
  const rect = (id) => $(id).getBoundingClientRect();
  const crateRect = () => { const r = rect('crate'); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const playing = () => K.S.step === 'play' || K.S.step === 'basket';
  const rbase = () => { const c = crateRect(); return R.fit(c.w, c.h); };
  // Boy üç çeşittir ve ağırlıktan bağımsızdır.
  const radius = (x) => R.radius(x, rbase());
  // Manavın elindeki ve sıradaki meyve kasanın YANINDA durur; yığınla hiç üst üste binmez.
  const handPos = () => { const h = rect('hand'); return { x: h.left + h.width / 2, y: h.top + rbase() * 1.25 + 4 }; };
  const nextPos = () => { const h = rect('hand'); return { x: h.left + h.width / 2, y: h.top + rbase() * 3.3 + 6 }; };
  const others = (skip) => { const c = crateRect(), out = []; for (const [id, n] of sahne.nodes) if (id !== skip && id !== 'next' && !n.pan && K.S.items.some((x) => x.id === id && !x.held)) out.push({ x: n.x - c.x, y: n.y - c.y, r: n.r }); return out; };
  // Atılacak meyvenin duracağı yer: ekrandaki halka ve gerçek atış aynı hesabı kullanır.
  function landing(id, x) { const c = crateRect(), n = sahne.get(id), r = n ? n.r : rbase(), p = R.land(x - c.x, r, others(id), c.w, c.h); return { x: c.x + p.x, y: c.y + p.y, r }; }
  function ghost() {
    const g = $('ghost'), h = K.S.step === 'play' && R.held(K.S);
    g.hidden = !h; if (!h) return;
    const c = crateRect(), at = landing(h.id, drag && drag.id === h.id && drag.moved ? drag.cx : c.x + aim * c.w);
    Object.assign(g.style, { width: `${2 * at.r}px`, height: `${2 * at.r}px`, transform: `translate(${Math.round(at.x - at.r)}px, ${Math.round(at.y - at.r)}px)` });
  }
  let crateKey = '';
  function relayout() { const c = crateRect(); crateKey = `${c.x}|${c.y}|${c.w}|${c.h}`; sahne.resize(c); wipe = true; refresh(); }
  addEventListener('resize', () => requestAnimationFrame(relayout));

  // --- etiketler
  const tags = new Map();
  const grid = (n) => `<svg class="grid" viewBox="0 0 100 100" role="img" aria-label="${t('h.say', { n })}">${Array.from({ length: 100 }, (_, i) => `<rect x="${Math.floor(i / 10) * 10 + 0.6}" y="${(i % 10) * 10 + 0.6}" width="8.8" height="8.8" fill="${i < n ? '#d9532a' : '#fff'}" stroke="#7b4a1f" stroke-width=".7"/>`).join('')}</svg>`;
  const written = (x) => R.write(x.t, x.k);
  // Dar kasada (ya da uzun kesirde) birim alt satıra iner: etiketler komşusunun altında kesilmez.
  function label(x) { const s = written(x); return x.k === 'w' ? s.replace(' ', '\n') : s + (rbase() < 54 || s.length > 6 ? '\nkg' : ' kg'); }
  const tagText = (x) => (compact() && x.k !== 'w' ? written(x) : label(x));
  let tick = 0, crateNow = null;
  function place() {
    if (++tick % 8 === 0) ghost();
    for (const [id, e] of tags) {
      const n = sahne.get(id); if (!n) continue; const w = e.offsetWidth, h = e.offsetHeight;
      // Kasadaki meyvenin etiketi kasanın direklerinin dışına taşmaz. Kısa ekranda alt kenara iner: yüz açık kalır.
      const c = crateNow, inside = c && n.x > c.x && n.x < c.x + c.w, lo = inside ? c.x - 4 : 0, hi = inside ? c.x + c.w + 4 : innerWidth;
      const x = Math.round(Math.max(lo, Math.min(hi - w, n.x - w / 2))), y = Math.round(Math.max(0, Math.min(innerHeight - h, compact() ? n.y + n.r * 1.2 - h : n.y + n.r * 0.36 - h / 2)));
      if (e._at && Math.abs(e._at.x - x) < 3 && Math.abs(e._at.y - y) < 3) continue;
      e._at = { x, y }; e.style.transform = `translate(${x}px, ${y}px)`;
    }
  }
  function tag(x) {
    let e = tags.get(x.id); const key = x.t + x.k + tagText(x);
    if (e && e.dataset.key !== key) { e.remove(); e = null; }
    if (!e) {
      e = el($('tags'), 'button', 'tag'); e.type = 'button'; e.dataset.key = key; tags.set(x.id, e);
      el(e, 'span', '', tagText(x)); if (x.k === 'w' || written(x).length > 7) e.classList.add('long');
      e.setAttribute('aria-label', t('fruit', { w: `${written(x)} kg` }));
    }
    return e;
  }
  function dropTag(id) { tags.get(id)?.remove(); tags.delete(id); }
  // Birleşince alt şeritte bitmiş cümle durur (“0,1 + 0,1 = 0,2 kg”): cevaplanamayan soru sorulmaz.
  function say(link, n) {
    if (link.t === R.order(K.S)?.v) return;
    asking = `${n > 1 ? t('chain.combo', { n }) + '  ' : ''}${R.write(link.a.t, link.a.k)} + ${R.write(link.b.t, link.b.k)} = ${R.dec(link.t)} kg`;
    clearTimeout(askTimer); askTimer = setTimeout(() => { asking = null; refresh(); }, 1600);
  }
  // Seçmeli soru açıkken cevabı hiçbir yerde yazmaz: aynı ağırlıktaki etiketler, sıradaki meyve ve tahta saklanır.
  const quizOpen = (S) => !reduced && !!S.quiz && quizShown(S);
  function veil() {
    const S = K.S, on = quizOpen(S), v = on ? S.quiz.t : undefined;
    $('app').classList.toggle('asking', on);
    $('next').classList.toggle('veiled', on && S.next?.t === v);
    for (const [id, e] of tags) e.classList.toggle('wait', on && R.item(S, id)?.t === v);
  }
  // Seçmeli soru en çok 8 sn durur; sonra ya da başka bir yere dokununca kaybolur.
  let quizKey = '', quizGone = '', quizTimer;
  const quizShown = (S) => !!S.quiz && JSON.stringify(S.quiz) + S.merges !== quizGone;
  function quiz(S) {
    const box = $('quiz'), on = quizOpen(S) && !busy, key = on ? JSON.stringify(S.quiz) + S.merges : '';
    box.hidden = !on; if (key === quizKey) return; quizKey = key; box.replaceChildren(); clearTimeout(quizTimer); if (!on) return;
    el(box, 'span', '', `${R.write(S.quiz.a.t, S.quiz.a.k)} + ${R.write(S.quiz.b.t, S.quiz.b.k)} = ?  ${t('ask.pick')}`);
    S.quiz.options.forEach((v, i) => btn(box, 'say-' + i, `${R.dec(v)} kg`));
    quizTimer = setTimeout(() => { quizGone = key; refresh(); }, 8000);
  }
  // Üçlü zincir ödülü: pazara asılan fenerler.
  function lanterns(S) {
    const box = $('lanterns'), n = R.level(S).rungs?.length === 4 ? S.lanterns : 0; box.hidden = !n;
    if (box.childElementCount !== n) { box.replaceChildren(); for (let i = 0; i < n; i++) el(box, 'i'); box.setAttribute('aria-label', t('lantern', { n })); }
  }
  // Tartılan meyve kefenin ÜSTÜNDE, tam görünür.
  const fruitImg = (p, sp) => { const i = el(p, 'img'); i.src = `assets/img/fruit-${sp}.webp`; i.alt = ''; return i; };
  function weighed(x) { const box = el($('fx'), 'div', 'weighed'), p = rect('pan'); fruitImg(box, x.sp); el(box, 'b', '', label(x).replace('\n', ' ')); box.style.left = `${p.left + p.width / 2}px`; box.style.top = `${p.top + p.height / 2}px`; setTimeout(() => box.remove(), 1100); }
  // Vitrin basamakları ve akşam pazarı tepsisi kasanın üstünde durur; meyveler oraya çıkar.
  function shelf(S) {
    const box = $('shelf'), lv = R.level(S), c = crateRect(), o = R.order(S), n = lv.basket && S.step === 'basket' ? (lv.line ? S.items.length : Math.max(5, S.scale.length)) : 0;
    const key = `${n}|${!!lv.line}|${o?.down}|${c.x}|${c.y}|${c.w}|${c.h}`; if (box.dataset.k === key) return; box.dataset.k = key; box.replaceChildren();
    const r = rbase() * 1.1;
    for (let i = 0; i < (lv.line ? n : n ? 1 : 0); i++) {
      const p = R.shelf(i, n, c.w, c.h, lv.line ? !!o.down : undefined), e = el(box, 'div', lv.line ? 'step' : 'step tray', lv.line ? String(i + 1) : t('tray'));
      Object.assign(e.style, lv.line ? { left: `${c.x + p.x - c.w / n / 2 + 3}px`, width: `${c.w / n - 6}px` } : { left: `${c.x + 4}px`, width: `${c.w - 8}px` });
      e.style.top = `${c.y + p.y + r - 6}px`;
    }
  }
  // Sıradaki meyve: planlamak için görünür, dokunulmaz.
  function nextFruit(S) {
    const n = S.step === 'play' && S.next, key = n ? `${n.t}${n.k}${n.sp}${n.sz}` : '', box = $('next');
    let node = sahne.get('next');
    if (node && node.key !== key) { sahne.remove('next'); node = null; }
    box.hidden = !n; if (!n) return;
    const p = nextPos();
    if (!node) { node = sahne.add('next', { sp: n.sp, r: Math.round(radius(n) * 0.68), x: p.x, y: p.y, physical: false }); node.key = key; }
    box.replaceChildren(); el(box, 'small', '', t('next')); el(box, 'b', '', n.k === 'w' ? label(n) : label(n).replace('\n', ' '));
    box.style.transform = `translate(${Math.round(p.x - box.offsetWidth / 2)}px, ${Math.round(p.y + node.r + 4)}px)`;
  }

  const tilt = (S, c) => {
    const on = S.scale.map((id) => R.item(S, id).t), sum = on.reduce((a, b) => a + b, 0);
    return sum ? +(on.reduce((a, w, i) => a + w * (R.shelf(i, on.length, c.w, c.h).x - c.w / 2), 0) / (sum * c.w / 2) * 2.5).toFixed(2) : 0;
  };
  // Zil çalınınca sepetteki meyveler yerinden ayrılır: yanlışsa sallanıp düşer, doğruysa müşteriye uçar. Dokunmayı engellemez.
  function farewell(id, x, wrong) {
    const n = sahne.get(id); if (!n || reduced) return;
    const box = el($('fx'), 'div', wrong ? 'gone wob' : 'gone fly'), to = rect('customer'); fruitImg(box, x.sp);
    Object.assign(box.style, { left: `${n.x - n.r}px`, top: `${n.y - n.r}px`, width: `${2 * n.r}px`, height: `${2 * n.r}px` });
    box.style.setProperty('--dx', `${to.left + to.width / 2 - n.x}px`); box.style.setProperty('--dy', `${to.top + to.height / 2 - n.y}px`);
    setTimeout(() => box.remove(), 1000);
  }

  // --- basamak bozma kartı: on küçük birlik, sipariş kartındaki yüzlük kartta bir büyük birliğe dönüşür
  const xgrid = (place) => {
    const cell = (i, fill, cls) => `<rect class="${cls}" style="--i:${i % 10}" x="${Math.floor(i / 10) * 10 + 0.6}" y="${(i % 10) * 10 + 0.6}" width="8.8" height="8.8" fill="${fill}" stroke="#7b4a1f" stroke-width=".7"/>`;
    const n = place === 2 ? 10 : place === 1 ? 100 : 1, cells = Array.from({ length: 100 }, (_, i) => cell(i, i < n ? '#d9532a' : '#fff', i < n ? 'on' : '')).join('');
    const [w, h] = place === 1 ? [100, 100] : place === 2 ? [10, 100] : [10, 10];
    const card = `<svg class="grid xg" viewBox="-2 -2 104 104" aria-hidden="true">${cells}<rect class="one" x="-1.2" y="-1.2" width="${w + 2.4}" height="${h + 2.4}" fill="none" stroke="#157f72" stroke-width="1.6"/></svg>`;
    if (place !== 3) return card;
    // Binde: karttaki tek kare büyütülür ve on ince dilimden oluştuğu görülür.
    const thin = Array.from({ length: 10 }, (_, k) => `<rect class="on" style="--i:${k}" x="${k * 10 + 1}" y="0" width="8" height="100" fill="${k % 2 ? '#e8774f' : '#c4431f'}"/>`).join('');
    return `${card}<svg class="grid xg" viewBox="-2 -2 104 104" aria-hidden="true">${thin}<rect class="one" x="0" y="0" width="100" height="100" fill="none" stroke="#157f72" stroke-width="3.5"/></svg>`;
  };
  function xrows(box, places) { for (const p of places) { const r = el(box, 'div', 'xrow'); r.insertAdjacentHTML('beforeend', xgrid(p)); el(r, 'p', '', t('xch.' + p)); } }
  let xKey = '', xGone = '', xTimer;
  function exchange(S) {
    const box = $('exchange'), lv = R.level(S), past = S.praise?.type === 'basket' ? S.praise.parts.map((p) => p.t) : null;
    // Tepside: toplam doğru yazılınca (ya da yanlış yazılıp açıklanırken). Doğru sepetten sonra kısaca yinelenir.
    const live = S.step === 'basket' && !!lv.tally && S.scale.length > 0 && (S.armed || S.note?.type === 'tally');
    const places = S.step !== 'basket' ? [] : live ? R.exchanges(S.scale.map((id) => R.item(S, id).t)) : past && !S.scale.length ? R.exchanges(past) : [];
    const key = places.length ? `${live}|${places}|${S.ti}|${S.tries}` : '';
    const on = !!key && key !== xGone; box.hidden = !on;
    if (on) { const c = crateRect(), tray = c.y + R.shelf(0, 5, c.w, c.h).y + rbase() * 1.1 + 24; Object.assign(box.style, { left: `${c.x + 6}px`, width: `${c.w - 12}px`, top: `${tray}px` }); }
    if (key === xKey) return; xKey = key; box.replaceChildren(); clearTimeout(xTimer); if (!on) return;
    if (!live) { el(box, 'b', '', t('xch.prev')); xTimer = setTimeout(() => { xGone = key; refresh(); }, 4500); }
    box.classList.toggle('two', places.length > 1); xrows(box, places);
  }

  // --- kurallar → sahne
  let shown = new Map(), deck = -1, handled = null;
  function sync() {
    const S = K.S;
    $('app').classList.toggle('basket', !!R.level(S).basket);
    const c0 = crateRect(); if (`${c0.x}|${c0.y}|${c0.w}|${c0.h}` !== crateKey) { crateKey = `${c0.x}|${c0.y}|${c0.w}|${c0.h}`; sahne.resize(c0); wipe = true; }
    // Aynı hamle yalnız bir kez canlandırılır (sonraki çizimler onu yinelemez).
    const last = S.last === handled ? null : S.last; handled = S.last; const handId = R.held(S)?.id, born = last?.type === 'merge' ? last : null;
    // Yeni sipariş: manav kasayı yeniden dizer.
    const fresh = wipe || S.deck !== deck; deck = S.deck;
    if (last?.type === 'serve' || last?.type === 'refuse') for (const id of last.ids) if (shown.has(id)) {
      if (!R.level(S).basket) weighed(shown.get(id)); else farewell(id, shown.get(id), last.type === 'refuse');
    }
    if (fresh) { sahne.clear(); for (const id of [...tags.keys()]) dropTag(id); wipe = false; }
    const where = born && sahne.get(born.at) ? { x: sahne.get(born.at).x, y: sahne.get(born.at).y } : null;
    for (const id of [...sahne.nodes.keys()]) {
      if (id === 'next' || S.items.some((x) => x.id === id)) continue;
      let to = null, ms = 0;
      if (born?.ids.includes(id) && where) { to = { x: where.x, y: where.y, grow: 0.6 }; ms = 180; }
      sahne.remove(id, to, ms); dropTag(id);
    }
    const c = crateRect(), lv = R.level(S), spots = R.layout(S.items.filter((x) => !x.held), S.deck, c.w, c.h, rbase());
    // Tepsi, üstündeki ağırlıkların sağa ya da sola yığılmasına göre eğilir (toplamı değil, dengeyi gösterir).
    const lean = lv.basket && !lv.line && !reduced ? tilt(S, c) : 0; $('shelf').querySelector('.tray')?.style.setProperty('rotate', `${lean}deg`);
    for (const x of S.items) {
      const r = radius(x), inHand = x.id === handId;
      let n = sahne.get(x.id);
      if (n && (n.sp !== x.sp || n.r !== r)) { sahne.remove(x.id); n = null; }
      if (!n) {
        if (inHand) sahne.add(x.id, { sp: x.sp, r, ...handPos(), physical: false, fall: true });
        else if (born?.born === x.id && where) {
          sahne.add(x.id, { sp: x.sp, r, x: where.x, y: where.y, physical: true, pop: true });
          sahne.burst(where.x, where.y, x.sp, born.chain > 0);
        } else {
          const p = !fresh && x.at ? x.at : spots[x.id];
          sahne.add(x.id, { sp: x.sp, r, x: c.x + p.x, y: c.y + p.y, physical: true });
        }
      }
      n = sahne.get(x.id);
      const up = S.scale.indexOf(x.id);
      if (up >= 0) { // rafa / tepsiye çıkar
        const p = R.shelf(up, lv.line ? S.items.length : S.scale.length, c.w, c.h, lv.line ? !!R.order(S).down : undefined);
        p.y += (p.x - c.w / 2) * Math.tan(lean * Math.PI / 180);
        const to = `${Math.round(c.x + p.x)},${Math.round(c.y + p.y)}`;
        if (n.placed !== to || n.physical) { if (!(drag && drag.id === x.id)) { sahne.hop(x.id, c.x + p.x, c.y + p.y, reduced || fresh ? 0 : 300); /* geri yüklenen sahne canlandırılmaz */ n.placed = to; } }
      } else if (n.placed) { delete n.placed; const p = spots[x.id]; sahne.toss(x.id, c.x + p.x, c.y + p.y, 300); }
      else if (inHand) { const h = handPos(); if (!drag || drag.id !== x.id) sahne.moveTo(x.id, h.x, h.y, 0); }
      else if (last?.type === 'park' && last.ids.includes(x.id) && !n.physical) { const p = landing(x.id, c.x + aim * c.w); sahne.toss(x.id, p.x, p.y); }
      else if (!n.physical && !n.flying && !(drag && drag.id === x.id)) { const p = spots[x.id]; if (p && (lv.basket || n.x < c.x || n.x > c.x + c.w)) sahne.toss(x.id, c.x + p.x, c.y + p.y, 300); else sahne.setPhysical(x.id, true); }
      const e = tag(x); e.dataset.gaAction = 'f-' + x.id; e.classList.toggle('sel', S.sel === x.id); const at = S.scale.indexOf(x.id); e.classList.toggle('placed', at >= 0); e.dataset.n = at + 1; e.setAttribute('aria-pressed', String(S.sel === x.id));
    }
    if (lv.line) [...$('shelf').children].forEach((e, i) => e.classList.toggle('full', i < S.scale.length));
    crateNow = c;
    const g = R.guide(S);
    for (const [id, e] of tags) { e.classList.toggle('g1', !!g && id === g[0] && S.sel === null); e.classList.toggle('g2', !!g && id === g[1]); }
    if (born) say(S.links[S.links.length - 1], S.links.length);
    shelf(S);
    shown = new Map(S.items.map((x) => [x.id, { t: x.t, k: x.k, sp: x.sp }]));
    sahne.select(S.sel);
    nextFruit(S);
    if (last?.type === 'bounce') { sahne.nudge(...last.ids); for (const id of last.ids) { const e = tags.get(id); if (e) { e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 700); } } }
    place(); ghost();
  }

  // --- yazı tahtası: basamak tablosu
  function table(box, rows, sum) {
    const tb = el(box, 'table', 'place'), head = el(tb, 'tr');
    for (const k of ['pl.label', 'pl.ones', 'pl.tenth', 'pl.hundredth', 'pl.thousandth']) el(head, 'th', '', t(k));
    for (const row of rows) {
      const tr = el(tb, 'tr', row.sum ? 'sum' : ''), d = R.digits(row.t); el(tr, 'td', 'lbl', row.label);
      const lastNz = d.reduce((a, v, i) => (v ? i : a), 0);
      d.forEach((v, i) => el(tr, 'td', i > lastNz ? 'dim' : row.hit && v ? 'hit' : '', i === 1 ? ',' + v : String(v)));
    }
    return tb;
  }
  const notation = (x) => x.k === 'h' ? `${x.t / 10}/100` : x.k === 'w' ? R.dec(x.t) : R.write(x.t, x.k);
  const row = (x, extra) => ({ t: x.t, label: notation(x), ...extra });
  const said = (v) => (v ? R.words(v) : t('zero'));
  const same = (x) => t('eq', { d: R.write(x.t, x.k === 'h' || x.k === 'w' ? 'd' : x.k), w: R.words(x.t) });
  // Yanlıştan sonra başka bir örnek: yanlışta geçen sayılardan farklı bir rakamla.
  function example(used) { const n = [7, 9, 4, 3, 6].find((v) => !used.some((u) => [v, v * 10, v * 100].includes(u))) || 7; return t('example', { a: R.dec(n * 100), b: R.dec(n * 100, 2), c: R.dec(n * 10), n }); }
  function slate(S) {
    const box = $('slate'), n = S.note, p = S.praise, lv = R.level(S), sel = S.sel !== null && R.item(S, S.sel); box.replaceChildren(); box.classList.toggle('bad', !!n);
    if (!playing() || quizOpen(S)) { box.hidden = true; return; }
    if (n) {
      // Sipariş değiştiyse eski sayı tablosu kalkar: balondaki yeni siparişle karışmasın; neden, geçmiş zamanla söylenir.
      const old = ['scale', 'sum', 'order'].includes(n.type);
      el(box, 'h3', '', t(old ? 'slate.prev' : 'slate.' + n.type));
      if (n.type === 'sum') { el(box, 'p', '', t(n.total > n.b.t ? 'why.sum.heavy' : 'why.sum.light', { a: said(n.total), b: R.words(n.b.t), p: t('place.' + R.firstDiff(n.total, n.b.t)) })); }
      else if (n.type === 'scale') el(box, 'p', '', t('why.scale.' + n.err, { a: R.words(n.a.t), b: R.words(n.b.t) }));
      else if (n.type === 'tally') { table(box, [{ t: n.a.t, label: t('pl.dialled') }]); el(box, 'p', '', t('why.tally.' + n.err, { a: said(n.a.t) })); }
      else if (n.type === 'dial') { table(box, [{ t: n.a.t, label: t('pl.dialled') }]); el(box, 'p', '', t('why.dial.' + n.err, { a: said(n.a.t) })); }
      else if (n.type === 'order') { el(box, 'p', '', t(`why.order.${n.err}.${n.down ? 'down' : 'up'}`, { a: R.words(n.parts[n.i - 1].t), b: R.words(n.parts[n.i].t) })); }
      else {
        const hit = n.err === 'E_PLACE';
        table(box, [row(n.a, { hit }), row(n.b, { hit })]);
        el(box, 'p', '', t(`why.${n.type}.${n.err}`, { a: R.words(n.a.t), b: R.words(n.b.t) }));
        if (hit && !lv.basket && lv.help && n.type === 'merge') el(box, 'p', '', example([n.a.t, n.b.t]));
        if (n.type === 'merge') el(box, 'p', 'tries', n.again ? t('bounce.again') : t('bounce.count', { n: S.bounces }));
      }
    } else if (p && (p.type === 'merge' || p.type === 'chain')) { // satıştan sonra eski toplam yeni siparişin yanında kalmaz
      if (p.type === 'merge') { const m = p.links[0]; el(box, 'h3', '', t('slate.ok')); table(box, [row(m.a), row(m.b), { t: m.t, label: t('pl.total'), sum: true }]); el(box, 'p', '', t('why.ok', { a: R.words(m.a.t), c: R.words(m.t) })); }
      else { el(box, 'h3', 'chain', t('slate.chain', { n: p.links.length })); for (const m of p.links.slice(-4)) el(box, 'p', 'link', t('chain.link', { a: R.write(m.a.t, m.a.k), b: R.write(m.b.t, m.b.k), c: R.dec(m.t) })); }
    } else if (sel && (lv.help === 2 || S.hint)) {
      el(box, 'h3', '', t('slate.look')); table(box, [row(sel)]); el(box, 'p', '', same(sel));
    } else { box.hidden = true; return; }
    box.hidden = false;
  }

  // --- yazılar
  function render() {
    queued = false; const S = K.S, lv = R.level(S), L = legal(), o = R.order(S);
    const card = !playing(); $('app').classList.toggle('carded', card);
    sync(); slate(S); quiz(S); veil(); lanterns(S); exchange(S);
    $('app').classList.toggle('long', !$('slate').hidden && $('slate').querySelectorAll('tr').length > 5);
    const want = $('want'), line = !!lv.line, wk = o ? `${S.li}:${S.ti}:${o.v}${o.k}${!!o.down}` : 'x', who = (S.seed + S.li * 2 + S.ti) % 4;
    if (want.dataset.k !== wk) {
      want.dataset.k = wk; want.replaceChildren();
      if (o) { if (line) want.append(t(o.down ? 'want.down' : 'want.up')); else if (o.k === 'h') want.innerHTML = grid(o.v / 10); else want.append((o.k === 'w' ? R.words(o.v) : R.write(o.v, o.k)) + ' kg'); el(want, 'small', '', line ? t('want.line') : o.k === 'h' ? t('want.h') : t(lv.basket ? 'want.basket' : S.tries ? 'want.changed' : `cust.${who}.want`)); want.classList.remove('pop'); void want.offsetWidth; want.classList.add('pop'); }
      $('customer').src = `assets/img/customer-${who}.webp`;
    }
    $('who').textContent = o ? t('who', { name: t(`cust.${who}.name`) }) : t('who.done');
    $('count').textContent = !o ? '' : line ? t('count.line', { n: S.ti + 1, total: lv.n }) : lv.basket ? t('count.rush', { n: S.ti + 1, total: lv.n }) : t('count', { n: S.ti + 1, total: lv.n });
    $('grocer').src = `assets/img/grocer-${mood || 'idle'}.webp`;
    const dialling = !S.armed && ((!!lv.dials && S.step === 'play') || (!!lv.tally && S.step === 'basket' && S.scale.length > 0));
    $('arm').textContent = t(lv.tally ? 'arm.sum' : 'arm');
    $('app').classList.toggle('dialling', dialling); $('app').classList.toggle('line', line); $('dials').hidden = !dialling;
    if (dialling) S.dial.forEach((v, i) => { $('d' + i).textContent = (i === 1 ? ',' : '') + v; });
    const park = $('park'); park.hidden = !L.has('crate'); if (park.hidden) delete park.dataset.gaAction; else park.dataset.gaAction = 'crate';
    const pan = $('pan'), live = L.has('scale'); pan.classList.toggle('live', live); pan.dataset.label = t('pan.put'); if (live) { pan.dataset.gaAction = 'scale'; pan.disabled = false; pan.textContent = ''; pan.setAttribute('aria-label', t('pan.put')); } else { delete pan.dataset.gaAction; pan.disabled = true; pan.textContent = S.scale.length || S.note || S.praise ? '' : t('pan.idle'); pan.removeAttribute('aria-label'); }
    const bell = $('bell'); bell.hidden = !lv.basket; bell.disabled = !L.has('bell'); if (L.has('bell')) bell.dataset.gaAction = 'bell'; else delete bell.dataset.gaAction;
    // Terazi yalnız tartıldıktan sonra rakam gösterir (önizleme yok).
    const rd = $('reading'); rd.style.right = lv.basket ? '126px' : '8px'; rd.textContent = lv.tally && S.armed && S.scale.length ? `${R.dec(R.total(S))} kg` : t('reading.wait');
    const h = $('hint'); h.hidden = !L.has('hint'); h.textContent = t('hint'); if (h.hidden) delete h.dataset.gaAction; else h.dataset.gaAction = 'hint';
    const m = R.message(S), cls = m.cls || '', text = m.key === 'thanks' ? t(`cust.${(who + 3) % 4}.thanks`) : t(m.key, { v: m.v, n: m.n, p: m.p });
    const q = !$('quiz').hidden; $('goal').hidden = q; $('goal').textContent = asking || text; $('band').className = 'paper ' + (q ? 'ask' : asking ? 'ask' : cls);
    if (q) $('hint').hidden = true;
    // Dinle: o anki yönerge, tahtadaki açıklama ve sipariş.
    spoken = [text, ...($('slate').hidden ? [] : [...$('slate').querySelectorAll('h3,p')].map((e) => e.textContent)), o ? line ? t(o.down ? 'want.down' : 'want.up') : t('say.want', { w: o.k === 'h' ? t('h.say', { n: o.v / 10 }) : (o.k === 'w' ? R.words(o.v) : R.write(o.v, o.k) + ' kg') }) : ''].join(' ').trim();
    cards(S, L); sheets(S, L);
  }
  function cards(S, L) {
    const p = $('card'); p.hidden = !['lesson', 'end'].includes(S.step); if (p.hidden) { p.dataset.k = ''; return; }
    const key = `${S.seed}:${S.li}:${S.visits[R.level(S).id]}:${S.step}:${S.li0}`; if (p.dataset.k === key) return; p.dataset.k = key; p.replaceChildren(); p.className = 'paper';
    if (S.step === 'lesson') {
      const k = `less.${S.li}.${S.li0}.`;
      if (S.li === 0 && S.li0 === 0) { const i = el(p, 'img', 'cover'); i.src = 'assets/img/cover.webp'; i.alt = ''; }
      el(p, 'h2', '', t(k + 't')); el(p, 'p', '', t(k + 'a'));
      if (S.li === 0 && S.li0 === 0) table(p, [{ t: 300, label: '0,3' }, { t: 300, label: '0,30' }, { t: 30, label: '0,03' }]);
      if (S.li === 1) { const d = el(p, 'div', 'demo'); el(d, 'span', '', '0,4  =  4/10  =  40/100  ='); d.insertAdjacentHTML('beforeend', grid(40)); }
      el(p, 'p', '', t(k + 'b'));
      const b = btn(p, 'learn', t(S.li0 + 1 < R.level(S).cards ? 'learn' : 'learn.go'), 'go'); if (S.li === 0 && S.li0 === 0) b.dataset.gaPrompt = 'learn';
      return;
    }
    const r = S.result, id = R.level(S).id, names = (x) => t('level.' + R.LEVELS.findIndex((l) => l.id === x));
    const i = el(p, 'img', 'cover'); i.src = 'assets/img/grocer-happy.webp'; i.alt = ''; i.style.height = '150px'; i.style.boxShadow = 'none';
    el(p, 'h2', '', t(S.done ? 'end.won' : 'end.title'));
    el(p, 'p', '', t('end.clean', r));
    const last = S.praise?.type === 'basket' ? R.exchanges(S.praise.parts.map((x) => x.t)) : [];
    if (last.length) { el(p, 'p', '', t('xch.prev')); xrows(p, last); }
    const nxt = L.has('onward'); el(p, 'p', '', t(S.mastered[id] ? 'end.star' : !r.pass ? (nxt ? 'end.open' : 'end.retry') : S.done ? 'end.done' : 'end.pass'));
    if (r.repair && r.repair !== id) el(p, 'p', '', t('end.weak', { what: names(r.repair) }));
    if (nxt) btn(p, 'onward', t('onward'), 'go'); btn(p, 'again', t('again'), nxt ? 'alt' : 'go'); if (L.has('repair')) btn(p, 'repair', t('repair', { what: names(r.repair) }), 'alt');
  }
  function sheets(S, L) {
    $('map').setAttribute('aria-expanded', String(open === 'map')); $('gear').setAttribute('aria-expanded', String(open === 'gear'));
    const m = $('levels'); m.hidden = open !== 'map'; m.replaceChildren(); if (open === 'map') R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), st = S.mastered[l.id] ? 'star' : S.completed[l.id] ? 'ok' : on || i === S.li ? '' : 'locked', b = btn(m, on ? 'level-' + i : null, `${i + 1}. ${t('level.' + i)}${st ? ' · ' + t('level.' + st) : ''}`); if (i === S.li) b.setAttribute('aria-current', 'true'); else if (!on) b.setAttribute('aria-disabled', 'true'); });
    const g = $('settings'); g.hidden = open !== 'gear'; g.replaceChildren(); if (open !== 'gear') return;
    const rowOf = (title, key, list) => { el(g, 'p', '', t(title)); const d = el(g, 'div'); for (const [v, k] of list) { const b = btn(d, null, t(k)); b.setAttribute('aria-pressed', String(opts[key] === v)); b.onclick = () => { opts[key] = v; applyOpts(); render(); }; } };
    rowOf('set.music', 'music', [[true, 'set.on'], [false, 'set.off']]); rowOf('set.view', 'view', [['auto', 'set.auto'], ['low', 'set.low']]);
  }
  function applyOpts() { ses.music(opts.music); sahne.quality(opts.view); try { localStorage.setItem(KEY + '-ayar', JSON.stringify(opts)); } catch { /* */ } }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };

  // --- dokunma: etikete ya da meyvenin kendisine dokun; istersen sürükle.
  const actionAt = (x, y, skip) => {
    for (const e of document.elementsFromPoint(x, y)) { const a = e.closest?.('[data-ga-action]')?.dataset.gaAction; if (a && a !== 'f-' + skip && /^(f-|scale)/.test(a)) return a; }
    const n = sahne.hit(x, y, skip); return n === null ? null : 'f-' + n;
  };
  const inCrate = (x, y) => { const c = crateRect(); return x > c.x && x < c.x + c.w && y > c.y - 20 && y < c.y + c.h; };
  $('app').addEventListener('pointerdown', (e) => {
    if (paused || !playing() || drag) return;
    const tagEl = e.target.closest('.tag'), other = e.target.closest('button') && !tagEl; if (other) return;
    const id = tagEl ? Number(tagEl.dataset.gaAction?.slice(2)) : sahne.hit(e.clientX, e.clientY);
    drag = { pid: e.pointerId, id: id ?? null, x: e.clientX, y: e.clientY, cx: e.clientX, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || drag.pid !== e.pointerId || drag.id === null || !playing() || busy) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 24) return;
    drag.moved = true; drag.cx = e.clientX; sahne.moveTo(drag.id, e.clientX, e.clientY, 0); place(); ghost();
  });
  addEventListener('pointerup', (e) => {
    if (!drag || drag.pid !== e.pointerId) return; const d = drag; drag = null; const x = e.clientX, y = e.clientY;
    if (d.moved && K.S.step === 'basket') {
      // Yukarı sürüklemek rafa/tepsiye koyar, aşağı sürüklemek geri alır.
      swallow = performance.now(); const c = crateRect(); if ((y < c.y + c.h * 0.55) !== K.S.scale.includes(d.id)) act('f-' + d.id);
      else { const n = sahne.get(d.id); if (n) delete n.placed; }
      refresh(); return;
    }
    if (d.moved) {
      swallow = performance.now(); const target = actionAt(x, y, d.id), hand = R.held(K.S)?.id === d.id;
      if (target) { if (K.S.sel !== d.id) { if (K.S.sel !== null) act('f-' + K.S.sel); act('f-' + d.id); } act(target); }
      else if (hand && inCrate(x, y)) { const c = crateRect(); aim = (x - c.x) / c.w; act('crate'); }
      refresh(); return;
    }
    if (d.id !== null) { swallow = performance.now(); act('f-' + d.id); }
    // Boş yere (yığının üstü her zaman boştur) ilk dokunuş halkayı oraya götürür; halkaya yine dokununca atılır.
    else if (inCrate(x, y) && legal().has('crate')) {
      const c = crateRect(), at = landing(R.held(K.S).id, c.x + aim * c.w), to = landing(R.held(K.S).id, x);
      if (Math.abs(to.x - at.x) < at.r * 0.8) act('crate'); else { aim = (x - c.x) / c.w; ghost(); ses.play('pick'); }
    }
  });
  addEventListener('pointercancel', () => { drag = null; refresh(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ga-action]'); if (!b || (b.classList.contains('tag') && performance.now() - swallow < 400)) return; act(b.dataset.gaAction);
  });

  // --- çekirdek olayları
  function relay() { for (const e of K.S.events) bridge.emit(e.type, e.payload); }
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* */ } }
  function feel(m, hopId) { mood = m; clearTimeout(moodTimer); moodTimer = setTimeout(() => { mood = ''; refresh(); }, 1600); const e = $(hopId); e.classList.remove('hop', 'nod'); void e.offsetWidth; e.classList.add(m === 'happy' ? 'hop' : 'nod'); }
  function speak() { if (muted || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(['lesson', 'end'].includes(K.S.step) ? [...$('card').querySelectorAll('h2,p')].map((e) => e.textContent).join(' ') : spoken); u.lang = 'tr-TR'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  function onStep(id) {
    const S = K.S;
    if (id === 'listen') { speak(); return; }
    if (id.startsWith('say-')) { ses.play(S.said?.ok ? 'merge' : 'bounce'); feel(S.said?.ok ? 'happy' : 'think', 'grocer'); return; }
    if (S.lit) ses.play('bell');
    if (id.startsWith('chain-')) { ses.chain(S.links.length); feel('happy', 'customer'); return; }
    if (S.note) { ses.play('bounce'); feel('think', 'grocer'); if (['order', 'sum'].includes(S.note.type)) { const e = $('customer'); e.classList.remove('hop', 'nod', 'bad'); void e.offsetWidth; e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 700); } }
    else if (S.praise) { const sold = ['serve', 'basket', 'order'].includes(S.praise.type); ses.play(sold ? 'serve' : 'merge'); feel('happy', sold ? 'customer' : 'grocer'); if (id === 'bell') ses.play('bell'); if (S.step === 'end') { ses.play('win'); ses.run(false); } }
    else if (id === 'crate') ses.play('plop'); else ses.play(id === 'learn' ? 'page' : 'pick');
    if (/^(level-|onward|again|repair)/.test(id)) { open = null; wipe = true; }
  }
  K.on((type, a) => { if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); onStep(a.id); $('goal').dataset.gaConfirmed = a.id; $('card').dataset.gaConfirmed = a.id; } else { wipe = true; } refresh(); });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-01-09', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  const valid = (s) => s && Array.isArray(s.tasks) && Array.isArray(s.items) && Array.isArray(s.scale) && R.LEVELS[s.li] && typeof s.step === 'string';
  const go = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li) act('level-' + i); };
  bridge.on('init', (p) => { setMute(!!p.muted); if (valid(p.savedSnapshot)) api.restore(p.savedSnapshot); go(p.startLevelId); });
  bridge.on('start', (p) => go(p.levelId)); bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; drag = null; ses.run(false); window.speechSynthesis?.cancel(); save(); }); bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save);
  window.__GA__ = api; window.__SM__ = { sahne, info: () => sahne.info(), ready: () => sahne.ready };
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) api.restore(s); } catch { /* kayıt yok */ }
  ses.music(opts.music); relayout(); render(); document.fonts?.ready.then(() => relayout());
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
})();
