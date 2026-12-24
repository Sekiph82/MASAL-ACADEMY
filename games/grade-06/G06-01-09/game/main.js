(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), fast = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || fast, KEY = 'supermarket-v1';
  const ICON = { sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', map: 'M4 6h16M4 12h16M4 18h16', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', listen: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4' };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  let busy = false, chainTimer, opts = { music: true, view: 'auto' }, muted = params.has('mute'), paused = false, open = null, queued = false, saveTimer, aim = 0.5, aimY = null, drag = null, swallow = -1e4, wipe = true, mood = '', moodTimer, spoken = '';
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
    clearTimeout(chainTimer); busy = true;
    const born = K.S.born;
    const look = (last) => () => {
      if (K.S.born !== born || born === null) { busy = false; return; }
      const next = paused ? null : R.chainable(K.S).find((x) => sahne.touching(born, x.id));
      if (next) { busy = false; api.step('chain-' + next.id); if (K.S.born !== null) chain(); }
      else if (last) busy = false; else chainTimer = setTimeout(look(true), 320);
    };
    chainTimer = setTimeout(look(false), reduced ? 120 : 520);
  }

  // --- sahne ve yerleşim
  const sahne = window.SM_SAHNE({ parent: $('stage'), reduced, onFrame: () => place(), onQuality: (q) => { document.documentElement.dataset.quality = q; } });
  sahne.quality(params.has('low') ? 'low' : opts.view);
  const rect = (id) => $(id).getBoundingClientRect();
  const crateRect = () => { const r = rect('crate'); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const playing = () => K.S.step === 'play' || K.S.step === 'basket';
  const rbase = () => { const c = crateRect(); return Math.round(Math.min(72, Math.max(42, Math.sqrt((c.w * c.h) / (18 * 4.3))))); };
  // Boy üç çeşittir ve ağırlıktan bağımsızdır.
  const radius = (x) => Math.round(rbase() * [0.9, 1, 1.1][x.sz]);
  // Manavın elindeki meyve kasanın manav tarafında bekler; sıradaki onun yanında küçük durur.
  const handY = () => { const h = rect('hand'); return h.top + h.height / 2 + 12; };
  const handPos = () => ({ x: crateRect().x + rbase() + 6, y: handY() });
  const nextPos = () => ({ x: crateRect().x + rbase() * 3 + 66, y: handY() + 8 });
  // Sabit, üst üste binmeyen dizilim (yeni sipariş, kayıttan dönüş).
  function slot(i, r) { const c = crateRect(), d = 2 * rbase() + 6, cols = Math.max(1, Math.floor(c.w / d)), row = Math.floor(i / cols), col = i % cols, gap = c.w / cols; return { x: c.x + gap * (col + 0.5) + (row % 2 ? 9 : -9), y: c.y + c.h - 6 - r - row * d * 0.97 }; }
  function panPos(i, n) { const p = rect('load'), per = 3, row = Math.floor(i / per), inRow = Math.min(per, n - row * per); return { x: p.left + p.width / 2 + ((i % per) - (inRow - 1) / 2) * 104, y: p.bottom - 58 - row * 66 }; }
  function relayout() { sahne.resize(crateRect()); wipe = true; refresh(); }
  addEventListener('resize', () => requestAnimationFrame(relayout));

  // --- etiketler
  const tags = new Map();
  const grid = (n) => `<svg class="grid" viewBox="0 0 100 100" role="img" aria-label="${t('h.say', { n })}">${Array.from({ length: 100 }, (_, i) => `<rect x="${Math.floor(i / 10) * 10 + 0.6}" y="${(i % 10) * 10 + 0.6}" width="8.8" height="8.8" fill="${i < n ? '#d9532a' : '#fff'}" stroke="#7b4a1f" stroke-width=".7"/>`).join('')}</svg>`;
  const written = (x) => R.write(x.t, x.k);
  function label(x) { const s = written(x); return x.k === 'w' ? s.replace(' ', '\n') : s + ' kg'; }
  function place() {
    for (const [id, e] of tags) {
      const n = sahne.get(id); if (!n) continue; const w = e.offsetWidth, h = e.offsetHeight;
      const x = Math.round(Math.max(0, Math.min(innerWidth - w, n.x - w / 2))), y = Math.round(Math.max(0, Math.min(innerHeight - h, n.y + n.r * 0.36 - h / 2)));
      if (e._at && Math.abs(e._at.x - x) < 3 && Math.abs(e._at.y - y) < 3) continue;
      e._at = { x, y }; e.style.transform = `translate(${x}px, ${y}px)`;
    }
  }
  function tag(x) {
    let e = tags.get(x.id); const key = x.t + x.k;
    if (e && e.dataset.key !== key) { e.remove(); e = null; }
    if (!e) {
      e = el($('tags'), 'button', 'tag'); e.type = 'button'; e.dataset.key = key; tags.set(x.id, e);
      e.textContent = label(x); if (x.k === 'w' || label(x).length > 9) e.classList.add('long');
      e.setAttribute('aria-label', t('fruit', { w: `${written(x)} kg` }));
    }
    return e;
  }
  function dropTag(id) { tags.get(id)?.remove(); tags.delete(id); }
  // Sıradaki meyve: planlamak için görünür, dokunulmaz.
  function nextFruit(S) {
    const n = S.step === 'play' && S.next, key = n ? `${n.t}${n.k}${n.sp}${n.sz}` : '', box = $('next');
    let node = sahne.get('next');
    if (node && node.key !== key) { sahne.remove('next'); node = null; }
    box.hidden = !n; if (!n) return;
    const p = nextPos();
    if (!node) { node = sahne.add('next', { sp: n.sp, r: Math.round(radius(n) * 0.68), x: p.x, y: p.y, physical: false }); node.key = key; }
    box.replaceChildren(); el(box, 'small', '', t('next')); el(box, 'b', '', label(n));
    box.style.transform = `translate(${Math.round(p.x + node.r + 6)}px, ${Math.round(p.y - 30)}px)`;
  }

  // --- kurallar → sahne
  function sync() {
    const S = K.S;
    if (wipe) { sahne.clear(); for (const id of [...tags.keys()]) dropTag(id); wipe = false; }
    const last = S.last, handId = R.held(S)?.id, born = last?.type === 'merge' ? last : null;
    const where = born && sahne.get(born.at) ? { x: sahne.get(born.at).x, y: sahne.get(born.at).y } : null;
    for (const id of [...sahne.nodes.keys()]) {
      if (id === 'next' || S.items.some((x) => x.id === id)) continue;
      let to = null, ms = 0;
      if (born?.ids.includes(id) && where) { to = { ...where, grow: 0.6 }; ms = 180; }
      else if (S.cleared?.includes(id)) { const g = rect('grocer'); to = { x: g.left + g.width / 2, y: g.top + g.height / 2 }; ms = 560; }
      else if (last?.type === 'serve') { const p = rect('pan'); to = { x: p.left + p.width / 2, y: p.top + p.height / 2 }; ms = 520; }
      sahne.remove(id, to, ms); dropTag(id);
    }
    let packed = 0;
    for (const x of S.items) {
      const onPan = S.scale.includes(x.id), r = radius(x), inHand = x.id === handId;
      let n = sahne.get(x.id);
      if (n && (n.sp !== x.sp || n.r !== r)) { sahne.remove(x.id); n = null; }
      if (!n) {
        if (inHand) sahne.add(x.id, { sp: x.sp, r, ...handPos(), physical: false, fall: true, gold: x.gold });
        else if (born?.born === x.id && where) { sahne.add(x.id, { sp: x.sp, r, x: where.x, y: where.y - 6, physical: true, pop: true }); sahne.burst(where.x, where.y, x.sp, born.chain > 0 || born.gold); }
        else sahne.add(x.id, { sp: x.sp, r, ...slot(packed, r), physical: true, gold: x.gold });
      }
      if (!inHand) packed++;
      n = sahne.get(x.id);
      if (onPan) { const p = panPos(S.scale.indexOf(x.id), S.scale.length); n.grow = 0.66; sahne.moveTo(x.id, p.x, p.y, 320); n.pan = true; }
      else if (inHand) { const h = handPos(); if (!drag || drag.id !== x.id) sahne.moveTo(x.id, h.x, h.y, 0); }
      else if (n.pan) { n.pan = false; n.grow = 1; const c = crateRect(); sahne.moveTo(x.id, c.x + 70 + ((x.id * 97) % Math.max(1, c.w - 140)), c.y + 20, 0); sahne.setPhysical(x.id, true); }
      else if (last?.type === 'park' && last.ids.includes(x.id) && !n.physical) { const c = crateRect(), px = c.x + Math.max(n.r, Math.min(c.w - n.r, aim * c.w)); sahne.toss(x.id, px, Math.max(c.y + n.r, Math.min(aimY ?? c.y + 40, c.y + c.h - n.r))); }
      else if (!n.physical && !n.flying && !(drag && drag.id === x.id)) sahne.setPhysical(x.id, true);
      const e = tag(x); e.dataset.gaAction = 'f-' + x.id; e.classList.toggle('sel', S.sel === x.id || onPan); e.classList.toggle('gold', !!x.gold); e.setAttribute('aria-pressed', String(S.sel === x.id || onPan));
    }
    sahne.select(S.sel);
    nextFruit(S);
    if (last?.type === 'bounce') { sahne.nudge(...last.ids); for (const id of last.ids) { const e = tags.get(id); if (e) { e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 700); } } }
    place();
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
  const row = (x, extra) => ({ t: x.t, label: x.k === 'h' ? `${x.t / 10}/100` : x.k === 'w' ? R.dec(x.t) : R.write(x.t, x.k), ...extra });
  const same = (x) => t('eq', { d: R.write(x.t, x.k === 'h' || x.k === 'w' ? 'd' : x.k), w: R.words(x.t) });
  // Yanlıştan sonra başka bir örnek: yanlışta geçen sayılardan farklı bir rakamla.
  function example(used) { const n = [7, 9, 4, 3, 6].find((v) => !used.some((u) => [v, v * 10, v * 100].includes(u))) || 7; return t('example', { a: R.dec(n * 100), b: R.dec(n * 100, 2), c: R.dec(n * 10), n }); }
  function slate(S) {
    const box = $('slate'), n = S.note, p = S.praise, lv = R.level(S), sel = S.sel !== null && R.item(S, S.sel); box.replaceChildren(); box.classList.toggle('bad', !!n);
    if (!playing()) { box.hidden = true; return; }
    if (n) {
      el(box, 'h3', '', t('slate.' + n.type));
      if (n.type === 'sum') { table(box, [...n.parts.map((x) => row(x)), { t: n.total, label: t('pl.total'), sum: true }, { t: n.b.t, label: t('pl.want') }]); el(box, 'p', '', t('why.sum.' + n.err, { a: R.words(n.total), b: R.words(n.b.t) })); }
      else {
        const hit = n.err === 'E_PLACE';
        table(box, [row(n.a, { hit }), row(n.b, { hit })]);
        el(box, 'p', '', t(`why.${n.type}.${n.err}`, { a: R.words(n.a.t), b: R.words(n.b.t) }));
        if (hit && !lv.basket && lv.help && n.type === 'merge') el(box, 'p', '', example([n.a.t, n.b.t]));
      }
    } else if (p) {
      if (p.type === 'merge') { const m = p.links[0]; el(box, 'h3', '', t('slate.ok')); table(box, [row(m.a), row(m.b), { t: m.t, label: t('pl.total'), sum: true }]); el(box, 'p', '', t('why.ok', { a: R.words(m.a.t), c: R.words(m.t) })); }
      else if (p.type === 'chain') { el(box, 'h3', 'chain', t('slate.chain', { n: p.links.length })); for (const m of p.links.slice(-4)) el(box, 'p', 'link', t('chain.link', { a: R.write(m.a.t, m.a.k), b: R.write(m.b.t, m.b.k), c: R.dec(m.t) })); }
      else { el(box, 'h3', '', t('slate.sold')); if (p.type === 'serve') { table(box, [row(p.a), row(p.b)]); el(box, 'p', '', same(p.a)); } else table(box, [...p.parts.map((x) => row(x)), { t: p.b.t, label: t('pl.total'), sum: true }]); }
    } else if (sel && (lv.help === 2 || S.hint)) {
      el(box, 'h3', '', t('slate.look')); table(box, [row(sel)]); el(box, 'p', '', same(sel));
    } else { box.hidden = true; return; }
    box.hidden = false;
  }

  // --- yazılar
  function render() {
    queued = false; const S = K.S, lv = R.level(S), L = legal(), o = R.order(S);
    const card = !playing(); $('app').classList.toggle('carded', card);
    sync(); slate(S);
    const want = $('want'), wk = o ? `${S.li}:${S.ti}:${o.v}${o.k}` : 'x', who = (S.seed + S.li * 2 + S.ti) % 4;
    if (want.dataset.k !== wk) {
      want.dataset.k = wk; want.replaceChildren();
      if (o) { if (o.k === 'h') want.innerHTML = grid(o.v / 10); else want.append((o.k === 'w' ? R.words(o.v) : R.write(o.v, o.k)) + ' kg'); el(want, 'small', '', o.k === 'h' ? t('want.h') : t(lv.basket ? 'want.basket' : S.tries ? 'want.changed' : `cust.${who}.want`)); want.classList.remove('pop'); void want.offsetWidth; want.classList.add('pop'); }
      $('customer').src = `assets/img/customer-${who}.webp`;
    }
    $('who').textContent = o ? t('who', { name: t(`cust.${who}.name`) }) : t('who.done');
    $('count').textContent = !o ? '' : lv.basket ? t('count.rush', { n: S.ti + 1, total: lv.n }) : t('count', { n: S.ti + 1, total: lv.n });
    $('grocer').src = `assets/img/grocer-${mood || 'idle'}.webp`;
    const park = $('park'); park.hidden = !L.has('crate'); if (park.hidden) delete park.dataset.gaAction; else park.dataset.gaAction = 'crate';
    const pan = $('pan'), live = L.has('scale'); pan.classList.toggle('live', live); pan.dataset.label = t('pan.put'); if (live) { pan.dataset.gaAction = 'scale'; pan.disabled = false; pan.textContent = ''; pan.setAttribute('aria-label', t('pan.put')); } else { delete pan.dataset.gaAction; pan.disabled = true; pan.textContent = S.scale.length || S.note || S.praise ? '' : t('pan.idle'); pan.removeAttribute('aria-label'); }
    const bell = $('bell'); bell.hidden = !lv.basket; bell.disabled = !L.has('bell'); if (L.has('bell')) bell.dataset.gaAction = 'bell'; else delete bell.dataset.gaAction;
    // Terazi yalnız tartıldıktan sonra rakam gösterir (önizleme yok).
    const rd = $('reading'); rd.style.right = lv.basket ? '126px' : '8px'; rd.textContent = S.note?.type === 'sum' ? `${R.dec(S.note.total)} kg` : S.note?.type === 'scale' ? `${R.dec(S.note.a.t)} kg` : S.praise?.b ? `${R.dec(S.praise.b.t)} kg ✓` : t('reading.wait');
    const h = $('hint'); h.hidden = !L.has('hint'); h.textContent = t('hint'); if (h.hidden) delete h.dataset.gaAction; else h.dataset.gaAction = 'hint';
    let text, cls = '';
    if (S.note) { text = t('goal.wrong.' + S.note.type); cls = 'bad'; }
    else if (S.praise) { text = S.praise.type === 'serve' ? t(`cust.${(who + 3) % 4}.thanks`) : t('goal.good.' + S.praise.type); cls = 'good'; }
    else if (S.step === 'basket') text = t(S.scale.length ? 'goal.bell' : 'goal.basket');
    else if (S.step === 'play') text = S.sel !== null ? t(S.hint || lv.help === 2 ? 'goal.partner.help' : 'goal.partner') : t(S.li === 0 && !S.right ? 'goal.first' : 'goal.play');
    else text = t(S.step === 'end' ? 'goal.end' : S.li0 ? 'goal.lesson2' : 'goal.lesson');
    if (S.last?.gold) text = t('goal.gold'); else if (S.cleared?.length && !S.praise) text = t('goal.cleared');
    $('goal').textContent = text; $('band').className = 'paper ' + cls;
    // Dinle: o anki yönerge, tahtadaki açıklama ve sipariş.
    spoken = [text, ...($('slate').hidden ? [] : [...$('slate').querySelectorAll('h3,p')].map((e) => e.textContent)), o ? t('say.want', { w: o.k === 'h' ? t('h.say', { n: o.v / 10 }) : (o.k === 'w' ? R.words(o.v) : R.write(o.v, o.k) + ' kg') }) : ''].join(' ').trim();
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
    drag = { pid: e.pointerId, id: id ?? null, x: e.clientX, y: e.clientY, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || drag.pid !== e.pointerId || drag.id === null || K.S.step !== 'play') return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 24) return;
    drag.moved = true; sahne.moveTo(drag.id, e.clientX, e.clientY, 0); place();
  });
  addEventListener('pointerup', (e) => {
    if (!drag || drag.pid !== e.pointerId) return; const d = drag; drag = null; const x = e.clientX, y = e.clientY;
    if (d.moved) {
      swallow = performance.now(); const target = actionAt(x, y, d.id), hand = R.held(K.S)?.id === d.id;
      if (target) { if (K.S.sel !== d.id) { if (K.S.sel !== null) act('f-' + K.S.sel); act('f-' + d.id); } act(target); }
      else if (hand && inCrate(x, y)) { const c = crateRect(); aim = (x - c.x) / c.w; aimY = y; act('crate'); }
      refresh(); return;
    }
    if (d.id !== null) { swallow = performance.now(); act('f-' + d.id); }
    else if ((inCrate(x, y) || (y > rect('hand').top && y < crateRect().y + 4 && x > crateRect().x && x < crateRect().x + crateRect().w)) && legal().has('crate')) { const c = crateRect(); aim = (x - c.x) / c.w; aimY = Math.max(y, c.y + 30); act('crate'); }
  });
  addEventListener('pointercancel', () => { drag = null; refresh(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ga-action]'); if (!b || (b.classList.contains('tag') && performance.now() - swallow < 400)) return; if (b.id === 'park') { aim = 0.5; aimY = null; } act(b.dataset.gaAction);
  });

  // --- çekirdek olayları
  function relay() { for (const e of K.S.events) bridge.emit(e.type, e.payload); }
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* */ } }
  function feel(m, hopId) { mood = m; clearTimeout(moodTimer); moodTimer = setTimeout(() => { mood = ''; refresh(); }, 1600); const e = $(hopId); e.classList.remove('hop', 'nod'); void e.offsetWidth; e.classList.add(m === 'happy' ? 'hop' : 'nod'); }
  function speak() { if (muted || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(['lesson', 'end'].includes(K.S.step) ? [...$('card').querySelectorAll('h2,p')].map((e) => e.textContent).join(' ') : spoken); u.lang = 'tr-TR'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  function onStep(id) {
    const S = K.S;
    if (id === 'listen') { speak(); return; }
    if (id.startsWith('chain-')) { ses.chain(S.links.length); feel('happy', 'customer'); return; }
    if (S.note) { ses.play('bounce'); feel('think', 'grocer'); }
    else if (S.praise) { const sold = S.praise.type === 'serve' || S.praise.type === 'basket'; ses.play(sold ? 'serve' : 'merge'); feel('happy', sold ? 'customer' : 'grocer'); if (id === 'bell') ses.play('bell'); if (S.step === 'end') { ses.play('win'); ses.run(false); } }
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
