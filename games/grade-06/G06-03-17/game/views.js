// Baş Editör — on dokuz işin sahneleri ve basılan sayfalar. Yalnız çizim: her denetim bir data-ga-action düğmesidir.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const up = (s) => s.toLocaleUpperCase('tr');
const img = (name, cls = '') => `<img class="${cls}" src="assets/${name}.webp" alt="">`;

/** Seçenek düğmesi: seçiliyse basılı durur; seçili olana yeniden dokunmak bir şey yapmaz. */
function pick(cx, slot, opt, inner, cls = '', extra = '') {
  const on = cx.S.val[slot] === opt, id = `s-${slot}-${opt}`;
  return `<button type="button" class="${cls}${on ? ' on' : ''}" data-ga-action="${id}" aria-pressed="${on}" ${cx.work && !on ? '' : 'disabled'} ${extra}>${inner}</button>`;
}
/** İki durumlu yer: dokununca öteki seçeneğe geçer (seçilmemişse sırası karışık ilk seçeneğe). */
function flip(cx, slot, inner, cls = '') {
  const v = cx.S.val[slot], next = v < 0 ? cx.q.order[slot % cx.q.order.length] % 2 : 1 - v;
  return `<button type="button" class="${cls}" data-ga-action="s-${slot}-${next}" ${cx.work ? '' : 'disabled'}>${inner}</button>`;
}
const line = (cx) => esc(cx.R.text(cx.S));
const key = (cx, i, label, cls = '') => `<button type="button" class="key ${cls}" data-ga-action="add-${i}" ${cx.legal.has(`add-${i}`) ? '' : 'disabled'}>${label}</button>`;
const backKey = (cx) => `<button type="button" class="key wide" data-ga-action="back" ${cx.legal.has('back') ? '' : 'disabled'}>⌫ Sil</button>`;
/** Seçenekleri her işte karışık sırada dizer. */
const mixed = (cx, n) => cx.q.order.filter((i) => i < n);

const VIEWS = {
  wheel(cx) {
    const L = cx.it.slots[1].o;
    return `<p class="strip">${line(cx)}</p>
      <div class="row">
        <div class="wheel" style="rotate:${cx.S.val[1] < 0 ? 0 : cx.S.val[1] ? 180 : 0}deg">${pick(cx, 1, 0, `<span>${L[0]}</span>`, 'spoke top')}${pick(cx, 1, 1, `<span>${L[1]}</span>`, 'spoke bottom')}</div>
        <div class="levers">${pick(cx, 0, 0, '⟶⟵<small>Bitişik</small>', 'lever')}${pick(cx, 0, 1, '⟵ ⟶<small>Ayrı</small>', 'lever')}</div>
      </div>`;
  },
  proof(cx) {
    const parts = cx.it.line.map((p) => (typeof p === 'number' ? flip(cx, p, cx.S.val[p] ? '<b>#</b><small>ayır</small>' : '<b>⌒</b><small>birleştir</small>', `proofmark ${cx.S.val[p] ? 'apart' : 'joined'}`) : `<span>${esc(p)}</span>`)).join('');
    return `<div class="galley"><p class="galley-line">${parts}</p><p class="galley-out">${line(cx)}</p></div>`;
  },
  weld(cx) {
    const v = cx.S.val[0], head = esc(cx.it.line[0]), tail = esc(cx.it.line.slice(2).join(''));
    return `<div class="rail ${v === 0 ? 'welded' : v === 1 ? 'apart' : 'loose'}"><span class="block">${head}</span><span class="spark"></span><span class="block ki" data-drag="weld">${cx.it.slots[0].o.length ? 'ki' : ''}${tail.replace(/^ki/, '')}</span></div>
      <div class="row">${pick(cx, 0, 0, '🔥<small>Kaynat: bitişik</small>', 'dock', 'data-zone="weld"')}${pick(cx, 0, 1, '↔<small>Uzak bırak: ayrı</small>', 'dock', 'data-zone="weld"')}</div>`;
  },
  duel(cx) {
    const s = cx.it.slots[0], order = mixed(cx, 2), rest = esc(cx.it.line[2]), pre = esc(cx.it.line[0]);
    const who = ['sincap', 'leylek'];
    return `<div class="duel">${order.map((opt, n) => `<div class="reporter">${pick(cx, 0, opt, `${pre}<mark>${esc(s.o[opt])}</mark>${rest}`, 'board')}${img(who[n])}</div>`).join('')}</div>
      <div class="row">${mixed(cx, 2).map((o) => pick(cx, 1, o, cx.it.slots[1].o[o], 'stampbtn')).join('')}</div>`;
  },
  phone(cx) {
    const L = cx.it.slots[1].o;
    return `<p class="pad">${line(cx)}</p>
      <div class="row">
        <div class="dial">${mixed(cx, 4).map((o, n) => pick(cx, 1, o, L[o], `hole h${n}`)).join('')}<span class="hub">☎</span></div>
        <div class="levers">${pick(cx, 0, 0, '⟶⟵<small>Bitişik</small>', 'lever')}${pick(cx, 0, 1, '⟵ ⟶<small>Ayrı</small>', 'lever')}</div>
      </div>`;
  },
  type(cx) {
    const keys = cx.it.seq.keys;
    return `<div class="typepaper"><p>${line(cx)}<i class="caret"></i>?</p></div>
      <div class="typewriter">${mixed(cx, keys.length).map((i) => (keys[i] === ' ' ? '' : key(cx, i, esc(keys[i])))).join('')}
      <div class="row">${key(cx, keys.indexOf(' '), '␣ Boşluk', 'wide space')}${backKey(cx)}</div></div>`;
  },
  cork(cx) {
    return `<div class="cork"><div class="heads"><b>AYRI YAZ</b><b>BİTİŞİK YAZ</b></div>${cx.it.cards.map((c, i) => {
      const v = cx.S.val[i], text = v < 0 ? `${c.pre} · ${c.mid}${c.post}` : `${c.pre}${v ? ' ' : ''}${c.mid}${c.post}`;
      return `<div class="pinrow">${pick(cx, i, 1, '📌', 'pin', `data-zone="c${i}" aria-label="Ayrı yaz"`)}<span class="card ${v < 0 ? '' : v ? 'left' : 'right'}" data-drag="c${i}">${esc(text)}</span>${pick(cx, i, 0, '📌', 'pin', `data-zone="c${i}" aria-label="Bitişik yaz"`)}</div>`;
    }).join('')}</div>`;
  },
  sign(cx) {
    const parts = cx.it.line.map((p) => (typeof p === 'number' ? flip(cx, p, esc(cx.it.slots[p].o[cx.S.val[p]]), 'paint') : p === ' ' ? '<i class="sp"></i>' : `<span>${esc(p)}</span>`)).join('');
    return `<div class="place">${img(cx.it.pic, 'fill')}<div class="signboard">${parts}</div><div class="post"></div></div>`;
  },
  map(cx) {
    return `<div class="townmap">${img('x-town', 'fill')}${cx.it.slots.map((s, i) => flip(cx, i, esc(s.o[cx.S.val[i]]), `roadsign r${mixed(cx, 4).indexOf(i)}`)).join('')}</div>`;
  },
  chute(cx) {
    const words = cx.it.line.filter((p, i) => typeof p === 'number' || (p !== ' ' && typeof cx.it.line[i - 1] !== 'number'));
    const cols = [];
    cx.it.slots.forEach((s, i) => {
      const at = cx.it.line.indexOf(i), rest = cx.it.line[at + 1], v = cx.S.val[i];
      const word = v < 0 ? up(s.o[0] + rest) : s.o[v] + rest;
      cols.push(`<div class="chute">${pick(cx, i, 1, '<small>BÜYÜK harfle</small>', 'funnel big-f', `data-zone="w${i}"`)}<span class="wordcard ${v < 0 ? '' : v ? 'up' : 'down'}" data-drag="w${i}">${esc(word)}</span>${pick(cx, i, 0, '<small>küçük harfle</small>', 'funnel small-f', `data-zone="w${i}"`)}</div>`);
    });
    void words;
    return `${img(cx.it.pic, 'crate')}<div class="chutes">${cols.join('')}</div>`;
  },
  engrave(cx) {
    const n = cx.it.slots.length - 1, v = cx.S.val[n];
    const parts = cx.it.line.map((p) => {
      if (p === n) return `<span class="apo">${v ? '’' : ''}</span>`;
      if (typeof p === 'number') return flip(cx, p, esc(cx.it.slots[p].o[cx.S.val[p]]), 'punchcap');
      return p === ' ' ? '<i class="sp"></i>' : `<span>${esc(p)}</span>`;
    }).join('');
    return `<div class="door">${img(cx.it.pic, 'fill')}<p class="plate">${parts}</p></div>
      <div class="row"><span class="chip" data-drag="apo">’</span>${pick(cx, n, 1, 'Kesmeyi tak', 'dock', 'data-zone="apo"')}${pick(cx, n, 0, 'Kesme yok', 'dock', 'data-zone="apo"')}</div>`;
  },
  string(cx) {
    const v = cx.S.val[0], cards = [[1, cx.it.pics[0], 'Adı belli olan'], [0, cx.it.pics[1], 'Herhangi biri']];
    if (cx.q.order.indexOf(0) > cx.q.order.indexOf(1)) cards.reverse();
    const word = v < 0 ? up(cx.it.slots[0].o[0]) : cx.it.slots[0].o[v];
    return `<p class="strip">${esc(cx.it.line[0])}<mark data-drag="str">${esc(word)}</mark>${esc(cx.it.line[2])}</p>
      <div class="pics">${cards.map(([opt, pic, label]) => pick(cx, 0, opt, `${img(pic)}<small>${label}</small>`, 'pic', 'data-zone="str"')).join('')}</div>`;
  },
  spine(cx) {
    const keys = cx.it.seq.keys;
    return `<div class="book"><p>${line(cx) || '…'}</p></div>
      <div class="pool">${mixed(cx, keys.length).map((i) => key(cx, i, esc(keys[i]), 'word')).join('')}${backKey(cx)}</div>`;
  },
  drum(cx) {
    const parts = cx.it.line.map((p) => (typeof p === 'number' ? flip(cx, p, esc(cx.S.val[p] < 0 ? '?' : cx.it.slots[p].o[cx.S.val[p]]), 'drum') : null));
    let html = '';
    for (let i = 0; i < cx.it.line.length; i++) {
      const p = cx.it.line[i];
      if (typeof p === 'number') { html += `<span class="drumword">${parts[i]}<span>${esc(cx.it.line[i + 1])}</span></span>`; i += 1; } else if (p.trim()) html += `<span class="fixed">${esc(p.trim())}</span>`;
    }
    return `<div class="calendar"><div class="rings"></div><p>${html}</p></div>`;
  },
  hole(cx) {
    const s = cx.it.slots[0], v = cx.S.val[0];
    return `<div class="letterbed"><p>${esc(cx.it.line[0])}<span class="slot">${v < 0 ? '' : esc(s.o[v])}</span>${esc(cx.it.line[2])}</p></div>
      <div class="row">${mixed(cx, 2).map((o) => `<span class="blockwrap">${pick(cx, 0, o, esc(s.o[o]), 'leadblock', 'data-drag="hole"')}</span>`).join('')}<span class="dropmark" data-zone="hole"></span></div>`;
  },
  punch(cx) {
    const keys = cx.it.seq.keys;
    return `<div class="longname">${esc(cx.it.long)}</div><div class="stampface">${line(cx) || '…'}</div>
      <div class="pool">${mixed(cx, keys.length).map((i) => key(cx, i, esc(keys[i]), 'round')).join('')}${backKey(cx)}</div>`;
  },
  slider(cx) {
    const [abbr, , , post] = cx.it.line, [a, e] = cx.S.val, ends = cx.it.slots[1].o;
    return `<div class="column"><p>${esc(abbr)}<span class="apo">${a < 0 ? '·' : a ? '’' : ''}</span><span class="suffix">${e < 0 ? '___' : esc(ends[e])}</span>${esc(post)}</p></div>
      <div class="slide">${ends.map((x, i) => pick(cx, 1, i, `-${esc(x)}`, 'notch')).join('')}</div>
      <div class="row">${pick(cx, 0, 1, 'Kesme ’ var', 'dock')}${pick(cx, 0, 0, 'Kesme yok', 'dock')}</div>`;
  },
  returned(cx) {
    const [pre, , post] = cx.it.line, s = cx.it.slots[0], v = cx.S.val[0];
    return `<div class="galley red"><p class="galley-line">${esc(pre)}<em>${v < 0 ? '?' : esc(s.o[v])}</em>${esc(post)}</p></div>
      <div class="row">${mixed(cx, 2).map((o) => pick(cx, 0, o, esc(s.o[o]), 'choice')).join('')}</div>
      <div class="row">${mixed(cx, 3).map((o) => pick(cx, 1, o, cx.it.reasons[o], 'stampbtn')).join('')}</div>`;
  },
  front(cx) {
    const rows = mixed(cx, cx.it.slots.length).map((i) => flip(cx, i, esc(cx.it.slots[i].o[cx.S.val[i]]), 'headline')).join('');
    return `<div class="frontpage"><p class="masthead">${cx.t('masthead')}</p>${rows}</div>`;
  },
};

/** İşin sahnesi; baskıdan sonra alta basılan şerit gelir (yanlışsa okurun tepkisiyle). */
export function drawDesk(desk, S, { C, R, t, legal }) {
  const level = R.level(S), it = R.item(S), q = S.queue[S.i];
  const cx = { S, R, t, it, q, legal, work: S.stage === 'work' };
  let html = `<p class="note">${esc(it.note)}</p><div class="scene v-${level.view}">${VIEWS[level.view](cx)}</div>`;
  if (S.stage !== 'work') {
    const bad = S.stage === 'misprint', code = bad ? S.fb.key.slice(3) : '';
    const reader = ['sincap', 'leylek', 'pamuk'][(S.li + S.i) % 3];
    html += `<div class="slip ${bad ? 'bad' : 'ok'}"><p class="printed">${esc(R.text(S))}</p><p class="stamp">${t(bad ? 'ui.stampType' : 'ui.stampOk')}</p>${bad ? `<div class="reader">${img(reader)}<p>${esc(t(`reader.${code}`))}</p></div>` : ''}</div>`;
  }
  desk.dataset.view = level.view; desk.dataset.stage = S.stage;
  desk.innerHTML = html;
  void C;
}

const ART = [null, 'p-kedi-bag', 'p-vapur-ek', 'x-city', 'p-balon-bag', 'p3-kiz-kopek', 'p-vapur-bag', 'p3-dede-papagan', 'x-lake', 'x-town', 'x-fistik', 'x-parliament', 'x-mansion', 'x-gazebo', 'x-villagers', 'p3-balon-yalniz', 'x-mountain', 'p-kedi-ek', 'x-river', 'x-town'];
export const pageArt = (C, R, page, li) => (li === 0 ? R.byKey(0, page.rows[page.rows.length - 1].k).photo : ART[li]);

/** Basılan sayfa: o işte dizilen her satır gazetede okunur. */
export function drawPage(desk, S, li, { C, R, t }) {
  const level = C.LEVELS[li], page = S.pages[li];
  // Çok satırlı işlerde (harita, kart, son okuma) son iki baskı yeter; sığsın.
  const long = ['map', 'cork', 'front'].includes(level.view);
  const rows = page.rows.slice(long ? -2 : -5).map((r) => {
    const it = R.byKey(li, r.k);
    const pic = li === 0 ? img(it.photo) : it.pic ? img(it.pic) : '';
    return `<li>${pic}<span>${esc(r.text).replace(/\n|  •  /g, ' • ')}</span></li>`;
  });
  desk.dataset.view = 'page'; desk.dataset.stage = 'page';
  desk.innerHTML = `<article class="sheet"><p class="masthead">${t('masthead')}</p><h2>${li + 1}. sayfa: ${esc(level.title)}</h2>
    ${li === 0 || level.items.some((i) => i.pic) ? '' : img(ART[li], 'hero')}<ul class="${li === 0 ? 'photos' : ''}">${rows.join('')}</ul></article>`;
}
