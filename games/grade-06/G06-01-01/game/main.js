// Faktör Fabrikası (G06-01-01) — görünüm. Kurallar rules.js'te (saf); görünüm durumu okur, eylemleri kernel'e iletir.
// Ana görünüm 3D (view3d.js, Three.js r187). WebGL yok / bağlam kaybı / ?view=2d → aynı sahne modeli 2D canvas'ta (teknik yedek).
// Bütün eylemler DOM data-ga-action düğmeleridir (≥48 px); 3D pres düğmesi raycast ile aynı düğmeye tıklar.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage');
  const g = canvas.getContext('2d');
  const hot = $('hotspots');
  const book = $('notebook');
  const fb = $('feedback');
  const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const root = document.documentElement;
  let view = null;

  // ------------------------------------------------------------ ses (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute');
  let ac = null;
  const tone = (f, d = 0.12, type = 'sine', v = 0.16, delay = 0) => {
    if (muted || FAST) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), gn = ac.createGain(); const t0 = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const sfx = {
    ok: () => { tone(660, 0.08, 'square', 0.06); tone(880, 0.1, 'square', 0.06, 0.07); tone(1175, 0.22, 'sine', 0.12, 0.14); },
    press: () => { tone(110, 0.18, 'sawtooth', 0.08); tone(220, 0.08, 'square', 0.05, 0.12); },
    warn: () => { tone(150, 0.25, 'triangle', 0.14); tone(120, 0.2, 'triangle', 0.08, 0.1); },
    key: () => tone(520, 0.04, 'sine', 0.05),
    bell: () => { tone(1318, 0.5, 'sine', 0.1); tone(1760, 0.6, 'sine', 0.05, 0.02); },
  };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
  syncMute();

  // ------------------------------------------------------------ yerleşim: dünya kutusu (defter ve bantların dışı)
  const cam = { W: 0, H: 0, box: { x: 0, y: 0, w: 1, h: 1 } };
  let dirty = true;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * dpr); canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
    const nb = book.getBoundingClientRect();
    const top = $('hud').getBoundingClientRect().bottom + 4;
    const bottom = document.querySelector('.band.bottom').getBoundingClientRect().top - 4;
    const portrait = cam.H > cam.W;
    cam.box = portrait
      ? { x: 8, y: top, w: cam.W - 16, h: Math.max(160, nb.top - top - fb.offsetHeight - 14) }
      : { x: 8, y: top, w: Math.max(200, nb.left - 16), h: Math.max(160, bottom - top - fb.offsetHeight - 6) };
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (view) view.resize(cam.box, cam.W, cam.H);
    dirty = true;
  }

  // ------------------------------------------------------------ sahne modeli (3D ve 2D aynı veriyi çizer)
  const divs = (n) => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
  let lastScene = null; // sayısız adım (ör. seçim) aynı görevin son sahnesini gösterir
  function sceneOf(S) {
    const m = sceneRaw(S);
    const tid = S.done ? null : R.task(S).id;
    if (!m.n && lastScene && lastScene.tid === tid) return { ...lastScene.m, pressable: false };
    if (m.n) lastScene = { tid, m };
    return m;
  }
  function sceneRaw(S) {
    if (S.done) return { n: 0, grid: null, pile: 0, pairs: [], pressable: false };
    const st = R.step(S); const w = S.w;
    const n = st.n || 0;
    let grid = null, pile = 0, pairs = [], pressable = false;
    const groups = (k) => ({ rows: Math.floor(n / k), cols: k, rem: n % k });
    switch (st.kind) {
      case 'number':
        if (st.palet) {
          const cols = R.independent(S) ? 0 : Number(w.value) || 0; // bağımsızda canlı önizleme yok
          if (cols && st.rows * cols <= 400) { const cap = st.rows * cols; grid = { rows: st.rows, cols, filled: Math.min(n, cap), rem: Math.max(0, n - cap) }; } else pile = n;
        } else pile = n <= 150 ? n : 0;
        break;
      case 'palet':
        pressable = true; pairs = w.pairs;
        if (w.last) grid = { rows: w.last.rows, cols: w.last.cols, rem: w.last.rem }; else pile = n;
        break;
      case 'multi':
        if (n && (st.src === 'kalan' || st.src === 'plan')) {
          const lastId = w.sel[w.sel.length - 1]; const o = st.options.find((x) => x.id === lastId);
          if (o && o.value) grid = groups(o.value); else pile = n;
        } else if (st.claim && R.content(S).help !== 'none') {
          // öğrenme vardiyasında seçilen sayının paletleri gösterilir (karşı örnek/destek denetimi); bağımsızda gösterilmez
          const o = st.options.find((x) => x.id === w.sel[w.sel.length - 1]);
          if (o && o.value) {
            const v = o.value; const ps = divs(v).filter((a) => a * a <= v).map((a) => [a, v / a]);
            const [r, c] = ps[ps.length - 1];
            return { n: v, grid: { rows: r, cols: c, rem: 0 }, pile: 0, pairs: ps, pressable: false };
          }
        }
        break;
      case 'list': {
        if (w.last && n % w.last === 0) grid = { rows: w.last, cols: n / w.last, rem: 0 };
        else if (w.last) grid = groups(w.last);
        else pile = n;
        pairs = divs(n).filter((a) => a * a <= n && w.list.includes(a) && w.list.includes(n / a)).map((a) => [a, n / a]);
        break;
      }
      case 'choice':
        if (st.cevre) {
          // denenen (yanlış) kenar çifti depo olarak kurulur, çiti gösterilir; doğru çift önceden gösterilmez
          const off = w.off[w.off.length - 1]; const mm = off && /^p(\d+)x(\d+)$/.exec(off);
          if (mm) return { n, grid: { rows: Number(mm[1]), cols: Number(mm[2]), rem: 0 }, pile: 0, pairs: [], pressable, fence: 2 * (Number(mm[1]) + Number(mm[2])) };
          pile = n; break;
        }
        pile = n && n <= 150 ? n : 0;
        break;
      default:
        pile = n && n <= 150 ? n : 0;
    }
    if (grid && (grid.rows * grid.cols > 160 || grid.rows > 40)) grid = null; // dev ızgaralar 3D'de gösterilmez (etiket kalır)
    return { n, grid, pile, pairs, pressable, preview: st.palet ? w.value : null };
  }

  // ------------------------------------------------------------ 2D teknik yedek (aynı model)
  function drawWorld(now) {
    const S = K.S; const m = sceneOf(S); const b = cam.box;
    g.clearRect(0, 0, cam.W, cam.H);
    const grd = g.createLinearGradient(0, 0, 0, cam.H); grd.addColorStop(0, '#cfe3ea'); grd.addColorStop(1, '#9aa3a6');
    g.fillStyle = grd; g.fillRect(0, 0, cam.W, cam.H);
    const gr = m.grid;
    const cols = gr ? gr.cols : 10, rows = gr ? gr.rows : Math.ceil((m.pile || 1) / 10);
    const cell = Math.max(6, Math.min(44, (b.w * 0.6) / Math.max(cols, 1), (b.h * 0.7) / Math.max(rows, 1)));
    const ox = b.x + 24, oy = b.y + (b.h - rows * cell) / 2;
    g.fillStyle = '#b9824a'; g.fillRect(ox - 8, oy - 8, cols * cell + 16, rows * cell + 16);
    const crate = (x, y, s, rem) => { g.fillStyle = rem ? '#ffb08a' : '#d9a566'; g.fillRect(x + 1, y + 1, s - 2, s - 2); g.strokeStyle = '#8a5a2b'; g.lineWidth = Math.max(1, s * 0.08); g.strokeRect(x + 2, y + 2, s - 4, s - 4); };
    if (gr) {
      const fill = gr.filled ?? gr.rows * gr.cols;
      for (let k = 0; k < gr.rows * gr.cols; k++) {
        const x = ox + (k % gr.cols) * cell, y = oy + Math.floor(k / gr.cols) * cell;
        if (k < fill) crate(x, y, cell, false); else { g.strokeStyle = '#ffffffaa'; g.setLineDash([4, 4]); g.strokeRect(x + 3, y + 3, cell - 6, cell - 6); g.setLineDash([]); }
      }
    } else for (let k = 0; k < (m.pile || 0); k++) crate(ox + (k % 10) * cell, oy + Math.floor(k / 10) * cell, cell, false);
    // kalan kovası
    const bx = b.x + b.w - 170, by = b.y + b.h - 170;
    g.fillStyle = '#e4572e'; g.fillRect(bx, by, 150, 150); g.fillStyle = '#f7d4c8'; g.fillRect(bx + 8, by + 8, 134, 134);
    for (let k = 0; k < (gr?.rem || 0) && k < 36; k++) crate(bx + 12 + (k % 6) * 21, by + 12 + Math.floor(k / 6) * 21, 21, true);
  }

  // ------------------------------------------------------------ dünya bindirmeleri (DOM): sipariş, ızgara, kalan, Duvar, karakter
  const IMG = 'assets/ff3d/';
  function overlay(S) {
    hot.replaceChildren();
    if (S.done) return;
    const m = sceneOf(S); const b = cam.box; const st = R.step(S);
    const tag = (cls, text, x, y) => { const p = document.createElement('p'); p.className = `tag ${cls}`; p.textContent = text; p.style.left = `${x}px`; p.style.top = `${y}px`; hot.append(p); return p; };
        if (m.n) tag('order', t(R.content(S).context === 'fabrika' ? 'ui.order' : 'ui.model', { n: m.n }), b.x + 10, b.y + 6);
    if (m.fence) tag('warn', t('ui.fence', { a: m.grid.rows, b: m.grid.cols, p: m.fence }), b.x + 10, b.y + 44);
    else if (m.grid) {
      const filled = m.grid.filled ?? m.grid.rows * m.grid.cols;
      const full = filled === m.grid.rows * m.grid.cols;
      tag(`grid ${full && !m.grid.rem ? 'ok' : 'warn'}`, full ? t(m.grid.rem ? 'ui.gridRem' : 'ui.gridFull', { r: m.grid.rows, c: m.grid.cols, p: m.grid.rows * m.grid.cols, k: m.grid.rem }) : t('ui.gridGap', { r: m.grid.rows, c: m.grid.cols, e: m.grid.rows * m.grid.cols - filled }), b.x + 10, b.y + 44);
      tag(`bin ${m.grid.rem ? 'warn' : ''}`, t('ui.remainder', { k: m.grid.rem || 0 }), b.x + 10, b.y + 82);
    }
    if (m.pairs && m.pairs.length) {
      const wall = document.createElement('div'); wall.className = 'wall'; wall.setAttribute('aria-label', t('ui.wall'));
      const h = document.createElement('h3'); h.textContent = t('ui.wall'); wall.append(h);
      for (const [a, c] of m.pairs) { const s = document.createElement('span'); s.textContent = `${a} × ${c}`; wall.append(s); }
      wall.style.left = `${b.x + 10}px`; wall.style.top = `${b.y + b.h - 64}px`; wall.style.maxWidth = `${b.w - 200}px`;
      hot.append(wall);
    }
    // karakter kartı: model adımında Usta Nehir; teşhiste robotlar (görsel yoksa gizlenir)
    const chars = st.robots ? ['piril', 'tork'] : (st.role === 'model' ? ['usta-nehir'] : []);
    chars.forEach((c, i) => {
      const im = document.createElement('img'); im.className = 'char'; im.alt = ''; im.src = `${IMG}card-${c}.webp`;
      im.onerror = () => im.remove();
      im.style.right = `${cam.W - (b.x + b.w) + 8 + (chars.length - 1 - i) * 110}px`; im.style.top = `${b.y + 4}px`; im.style.height = `${Math.min(200, b.h * 0.36)}px`;
      hot.append(im);
    });
  }

  // ------------------------------------------------------------ defter (soru + adım arayüzü)
  function el(tagName, cls, text, parent) { const e = document.createElement(tagName); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.append(e); return e; }
  function button(action, cls, label, parent) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; if (action) b.dataset.gaAction = action;
    if (label !== null) b.textContent = label;
    parent.append(b); return b;
  }
  const notes = {}; // yazma ürünleri: yalnız bu sayfada; kayda/köprüye gitmez
  function keypad(parent, ids, extra) {
    const pad = el('div', 'keypad', null, parent); pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
    for (const k of [7, 8, 9, 4, 5, 6, 1, 2, 3]) button(`key-${k}`, 'key', String(k), pad).setAttribute('aria-keyshortcuts', String(k));
    const del = button('key-del', 'key', '⌫', pad); del.setAttribute('aria-label', t('ui.del')); del.setAttribute('aria-keyshortcuts', 'Backspace');
    button('key-0', 'key', '0', pad).setAttribute('aria-keyshortcuts', '0');
    for (const [id, label, cls] of extra) if (ids.has(id)) { const b = button(id, `key ${cls}`, label, pad); if (id === 'check') b.setAttribute('aria-keyshortcuts', 'Enter'); }
    return pad;
  }
  function renderNotebook(S, legal) {
    book.replaceChildren();
    if (S.done) { el('p', 'prompt', t('ending.won'), book); return; }
    const ids = new Set(legal.map((a) => a.id));
    const L = R.level(S); const T = R.task(S); const st = R.step(S); const c = R.content(S); const w = S.w;
    const head = el('div', 'head', null, book);
    el('span', `chip phase-${L.phase}`, t(`phase.${L.phase}`), head);
    el('span', 'chip', t('hud.task', { i: S.ti + 1, n: L.taskIds.length }), head);
    if (T.steps.length > 1) el('span', 'chip', t('hud.step', { i: S.si + 1, n: T.steps.length }), head);
    el('p', 'question', c.question, book);
    if (c.help === 'full' && c.steps && c.steps.length && L.part !== 'exam') {
      const d = el('details', 'worked', null, book); if (st.role === 'model') d.open = true;
      el('summary', null, t('ui.worked'), d); const ol = el('ol', null, null, d); for (const s of c.steps) el('li', null, s, ol);
    }
    const card = el('section', 'step', null, book);
    el('h2', null, st.kind === 'verdict' ? t('ui.verdictTitle') : (st.label || t('ui.yourTurn')), card);
    if (st.prompt) el('p', 'prompt', st.prompt, card);
    const first = S.served === 0 && S.li === 0 && S.si === 0;
    const good = R.goodActions(S);
    const markFirst = (b) => { if (first && b && good.has(b.dataset.gaAction)) b.dataset.gaPrompt = 'first'; };
    switch (st.kind) {
      case 'choice': {
        const list = el('div', 'opts', null, card);
        for (const o of st.options) {
          const b = button(`pick-${o.id}`, 'opt', null, list);
          if (st.robots) { const r = st.robots.find((x) => (x.by === 'Pırıl' ? 'piril' : 'tork') === o.id); el('strong', null, r.by, b); el('span', null, r.work, b); }
          else b.textContent = o.text;
          b.disabled = !ids.has(`pick-${o.id}`); if (b.disabled) b.classList.add('off');
        }
        break;
      }
      case 'multi': {
        const numeric = st.options.every((o) => /^\d+$/.test(o.text));
        const list = el('div', numeric ? 'opts nums' : 'opts', null, card);
        if (st.src === 'kalan' || st.src === 'plan') list.before(el('p', 'note', t(st.src === 'plan' ? 'ui.planNote' : 'ui.kalanNote', { n: st.n }), card));
        for (const o of st.options) {
          const on = w.sel.includes(o.id);
          const b = button(`tog-${o.id}`, `opt tog${on ? ' on' : ''}`, o.text, list); b.setAttribute('aria-pressed', String(on));
        }
        button('check', 'key check wide', t('ui.check'), card);
        break;
      }
      case 'number': {
        const row = el('div', 'field', null, card);
        el('span', 'lab', st.palet ? t('ui.colsFor', { r: st.rows }) : (st.when ? t('ui.countWhen') : t('ui.answer')), row);
        el('span', 'val', w.value || '▍', row);
        markFirst(keypad(card, ids, [['check', t('ui.check'), 'check']]).querySelector(`[data-ga-action="${[...good][0]}"]`));
        break;
      }
      case 'list': {
        const row = el('div', 'listrow', null, card);
        for (const v of w.list) button(`rm-${v}`, 'chipbtn', `${v} ✕`, row).setAttribute('aria-label', t('ui.remove', { v }));
        if (!w.list.length) el('span', 'muted', t('ui.listEmpty'), row);
        const f = el('div', 'field', null, card); el('span', 'lab', t('ui.typeFactor'), f); el('span', 'val', w.value || '▍', f);
        keypad(card, ids, [['add', t('ui.add'), 'add'], ['check', t('ui.saveList'), 'check']]);
        break;
      }
      case 'palet': {
        const f = el('div', 'field', null, card); el('span', 'lab', t('ui.rowsFor', { n: st.n }), f); el('span', 'val', w.value || '▍', f);
        if (st.mode === 'all') el('p', 'note', t('ui.paletAll', { k: w.pairs.length }), card);
        keypad(card, ids, [['press', t('ui.press'), 'press'], ['check', t('ui.wallDone'), 'check']]);
        break;
      }
      case 'sort': {
        const it = st.items[w.idx];
        el('p', 'big', it.text, card); el('p', 'muted', t('ui.progress', { i: w.idx + 1, n: st.items.length }), card);
        const list = el('div', 'opts', null, card);
        for (const bn of st.bins) button(`bin-${bn.id}`, 'opt', bn.label, list);
        break;
      }
      case 'match': {
        el('p', 'big', st.left[w.idx], card); el('p', 'muted', t('ui.progress', { i: w.idx + 1, n: st.left.length }), card);
        const list = el('div', 'opts', null, card);
        st.right.forEach((r, j) => button(`match-${j}`, 'opt', r, list));
        break;
      }
      case 'order': {
        const done = el('ol', 'ordered', null, card); for (const k of w.ord) el('li', null, st.items[k], done);
        const list = el('div', 'opts', null, card);
        for (const k of st.shown) if (!w.ord.includes(k)) button(`ord-${k}`, 'opt', st.items[k], list);
        break;
      }
      case 'chips': {
        const bar = el('p', 'sentence', null, card);
        if (!w.chips.length) bar.textContent = t('ui.plateEmpty');
        for (const id of w.chips) el('span', 'chipword', st.chips.find((x) => x.id === id).text, bar);
        const list = el('div', 'chips', null, card);
        for (const ch of st.chips) button(`chip-${ch.id}`, 'chipbtn', ch.text, list);
        const row = el('div', 'row2', null, card);
        button('chip-del', 'key', '⌫', row).setAttribute('aria-label', t('ui.del'));
        button('check', 'key check', t('ui.stamp'), row);
        break;
      }
      case 'verdict': {
        el('p', 'claim', `“${st.text}”`, card);
        const list = el('div', 'opts three', null, card);
        for (const v of ['her_zaman', 'bazen', 'hicbir_zaman']) { const b = button(`ver-${v}`, 'opt', t(`ui.ver.${v}`), list); b.disabled = !ids.has(`ver-${v}`); if (b.disabled) b.classList.add('off'); }
        break;
      }
      case 'write': {
        const key = `${T.id}:${st.id}`;
        const ta = el('textarea', 'write', null, card); ta.rows = 4; ta.value = notes[key] || ''; ta.setAttribute('aria-label', st.label || t('ui.write'));
        ta.addEventListener('input', () => { notes[key] = ta.value; });
        el('p', 'muted', t('ui.privacy'), card);
        const row = el('div', 'row2', null, card);
        if (ids.has('example-note')) button('example-note', 'ga-button', t('ui.example'), row);
        button('save-note', 'key check', t('ui.saveNote'), row);
        break;
      }
      default: break;
    }
    if (first && !book.querySelector('[data-ga-prompt]')) { const b = book.querySelector(`[data-ga-action="${[...good][0]}"]`); if (b) b.dataset.gaPrompt = 'first'; }
  }

  // ------------------------------------------------------------ HUD, araçlar, harita
  let lastAction = null;
  function renderHud(S) {
    const L = R.level(S);
    $('level').textContent = t('hud.level', { n: L.n, total: R.LEVELS.length, title: L.title });
    $('progress').textContent = t('hud.progress', { p: Math.round(R.progress(S) * 100) });
    const f = S.feedback || { key: 'fb.start', tone: 'info' };
    fb.textContent = f.text || t(f.key, f.vars || {});
    fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = S.done;
    $('result').hidden = !won; $('result').textContent = t('ending.won');
    const end = $('end-actions'); end.replaceChildren();
    if (won) { const retry = button(null, 'ga-button', t('ui.again'), end); retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart'); }
  }
  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint }), tools);
    if (ids.has('skip')) button('skip', 'ga-button tool', t('ui.skip'), tools);
    if (ids.has('repair')) button('repair', 'ga-button tool warn', t('ui.repair', { title: R.LEVELS.find((l) => l.id === S.repair.levelId).title }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    button(null, 'ga-button tool', t('ui.map'), tools).addEventListener('click', openMap);
  }
  const mapDlg = $('map');
  function openMap() {
    const S = K.S; const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const b = button(null, 'opt', `${l.n}. ${l.title}${S.completed[l.id] ? ' ✓' : ''}`, list);
      b.disabled = i > S.unlocked;
      b.addEventListener('click', () => { jump(i); mapDlg.close(); });
    }
    mapDlg.showModal();
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) {
    const snap = K.api.snapshot();
    if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); }
  }

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
  let saveTimer = null;
  function save() {
    if (!bridge.embedded) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250);
  }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (p.savedSnapshot) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  function onStep(action) {
    const S = K.S; const id = action.id; lastAction = id;
    if (id.startsWith('key-')) sfx.key();
    if (id === 'press') sfx.press();
    if ((S.events || []).some((e) => e.type === 'served')) sfx.bell();
    else if (S.feedback?.tone === 'ok') sfx.ok();
    if (S.feedback?.tone === 'warn') { sfx.warn(); book.classList.remove('shake'); void book.offsetWidth; if (!reduced.matches) book.classList.add('shake'); }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest?.('textarea')) return;
    const id = /^[0-9]$/.test(e.key) ? `key-${e.key}` : e.key === 'Backspace' ? 'key-del' : e.key === 'Enter' ? 'check' : null;
    if (id && K.api.legalActions().some((a) => a.id === id)) { e.preventDefault(); K.api.step(id); }
  });
  function render() {
    const S = K.S; const legal = K.api.legalActions();
    root.dataset.part = S.done ? 'done' : R.level(S).part; // sınav: düz sayfa (3D ve dekor gizli)
    renderNotebook(S, legal); renderTools(S, legal); renderHud(S);
    if (view) view.update(sceneOf(S));
    overlay(S);
    dirty = true;
  }
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else lastAction = null; scheduleRender(); });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'G06-01-01', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1);
  addEventListener('resize', () => { resize(); render(); });
  resize(); render();

  // ------------------------------------------------------------ 3D ana görünüm / 2D teknik yedek
  function to2D(reason) {
    if (view) { try { view.dispose(); } catch { /* yoksay */ } }
    view = null;
    const c3 = $('stage3d'); if (c3) c3.remove();
    canvas.hidden = false;
    root.dataset.view = '2d'; root.dataset.viewReason = reason;
    resize(); render();
  }
  async function boot3D() {
    if (params.get('view') === '2d') return to2D('param');
    try {
      const m = await import('./view3d.js');
      const c3 = document.createElement('canvas'); c3.id = 'stage3d'; c3.setAttribute('aria-hidden', 'true'); c3.style.visibility = 'hidden';
      hot.before(c3);
      const v = await m.createView3D({
        canvas: c3, reduced, fast: FAST, quality: params.get('q'),
        onTap: (id) => { const b = document.querySelector(`[data-ga-action="${id}"]`); if (b && !b.disabled) b.click(); },
        onLost: () => to2D('context-lost'),
      });
      if (!v) { c3.remove(); return to2D('no-webgl'); }
      view = v; canvas.hidden = true; c3.style.visibility = ''; root.dataset.view = '3d';
      window.__VIEW3D__ = { pointFor: (id) => v.pointFor(id), pick: (x, y) => v.pick(x, y), stats: () => v.stats(), tier: () => v.tier() };
      resize(); render();
    } catch (e) { console.warn('3D açılamadı', e); to2D('error'); }
  }
  await boot3D();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (view) view.frame(now);
    else if (dirty || !reduced.matches) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
