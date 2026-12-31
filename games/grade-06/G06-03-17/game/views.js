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
/** Bir baskıdaki satırlar (tek satırlık işte maddenin kendisi). */
const parts = (it) => it.parts || [{ ...it, idx: (it.slots || []).map((_, i) => i) }];
const piece = (cx, p) => (typeof p === 'number' ? (cx.S.val[p] < 0 ? '……' : cx.it.slots[p].o[cx.S.val[p]]) : p);
const textOfPart = (cx, p) => esc(p.line.map((x) => piece(cx, x)).join(''));
/** O cümlenin haber fotoğrafı. */
const news = (cx, k, cls = 'news') => img(`n-${cx.n}-${k}`, cls);
/** Büyük dizgi aracı: resmi zemin, denetimler üstünde. */
const prop = (name, inner, cls = '') => `<div class="prop ${cls}" style="background-image:url('assets/t-${name}.webp')">${inner}</div>`;
const levers = (cx, slot) => `<div class="levers">${pick(cx, slot, 0, '⟶⟵<small>Bitişik</small>', 'lever')}${pick(cx, slot, 1, '⟵ ⟶<small>Ayrı</small>', 'lever')}</div>`;

/** İki muhabir işinde her cümleye uyan resim. */
const DUEL = { aksam: 'n-5-aksam', yarin: 'n-5-yarin', yoruldu: 'n-3-dayim', gordum: 'n-15-cumhuriyet', dunku: 'n-7-yorgun', yoldaki: 'n-17-km' };
const VIEWS = {
  wheel(cx) {
    return `<div class="cols">${parts(cx.it).map((p) => {
      const [gap, ch] = p.idx, L = cx.it.slots[ch].o, v = cx.S.val[ch];
      return `<div class="col">${news(cx, p.k)}<p class="strip">${textOfPart(cx, p)}</p>
        <div class="wheel" style="background-image:url('assets/t-cark.webp')">${pick(cx, ch, 0, L[0], `spoke top ${v === 0 ? '' : ''}`)}${pick(cx, ch, 1, L[1], 'spoke bottom')}</div>
        <div class="row">${pick(cx, gap, 0, '⟶⟵<small>Bitişik</small>', 'lever')}${pick(cx, gap, 1, '⟵ ⟶<small>Ayrı</small>', 'lever')}</div></div>`;
    }).join('')}</div>`;
  },
  proof(cx) {
    // Harfler yerinden oynamaz: yay ya da # işareti sözün üstüne (sırayla altına) çizilir.
    let n = 0;
    return `${parts(cx.it).map((p) => {
      const words = p.line.map((x) => {
        if (typeof x !== 'number') return esc(x);
        const apart = cx.S.val[x] === 1, under = n++ % 2 === 1;
        return `<span class="join ${apart ? 'apart' : 'joined'} ${under ? 'under' : ''}">${apart ? ' ' : ''}${flip(cx, x, apart ? '<b>#</b><small>ayır</small>' : '<b>⌒</b><small>bitiştir</small>', `proofmark ${apart ? 'apart' : 'joined'}`)}</span>`;
      }).join('');
      return `<div class="proofrow">${news(cx, p.k, 'thumb')}<p class="galley-line">${words}</p></div>`;
    }).join('')}`;
  },
  weld(cx) {
    return parts(cx.it).map((p) => {
      const [x] = p.idx, v = cx.S.val[x], head = esc(p.line[0]), tail = esc(p.line.slice(2).join(''));
      return `<div class="weldrow">${news(cx, p.k, 'thumb')}${prop('lehim', `<span class="block">${head}</span><span class="spark"></span><span class="block ki" data-drag="w${x}">${tail}</span>`, `rail ${v === 0 ? 'welded' : v === 1 ? 'apart' : 'loose'}`)}
        <div class="docks">${pick(cx, x, 0, '🔥 Kaynat', 'dock', `data-zone="w${x}"`)}${pick(cx, x, 1, '↔ Ayır', 'dock', `data-zone="w${x}"`)}</div></div>`;
    }).join('');
  },
  duel(cx) {
    const who = cx.q.order.indexOf(0) < cx.q.order.indexOf(1) ? ['sincap', 'leylek'] : ['leylek', 'sincap'];
    return parts(cx.it).map((p, n) => {
      const [ver, why] = p.idx, s = cx.it.slots[ver], order = mixed(cx, 2);
      if (n) order.reverse();
      return `<div class="duelrow">${img(DUEL[p.k], 'thumb')}<div class="boards">${order.map((opt, i) => `<div class="reporter">${img(who[i])}${pick(cx, ver, opt, `${esc(p.line[0])}<mark>${esc(s.o[opt])}</mark>${esc(p.line[2])}`, 'board')}</div>`).join('')}</div>
        <div class="row">${mixed(cx, 2).map((o) => pick(cx, why, o, cx.it.slots[why].o[o], 'stampbtn')).join('')}</div></div>`;
    }).join('');
  },
  phone(cx) {
    const L = cx.it.slots[1].o;
    return `${news(cx, cx.it.k)}<p class="pad">${line(cx)}</p>
      <div class="row">
        <div class="dial" style="background-image:url('assets/t-telefon.webp')">${mixed(cx, 4).map((o, n) => pick(cx, 1, o, L[o], `hole h${n}`)).join('')}</div>
        ${levers(cx, 0)}
      </div>`;
  },
  type(cx) {
    const keys = cx.it.seq.keys;
    return `${news(cx, cx.it.k)}${prop('daktilo', `<div class="typepaper"><p>${line(cx)}<i class="caret"></i>?</p></div>
      <div class="typewriter">${mixed(cx, keys.length).map((i) => (keys[i] === ' ' ? '' : key(cx, i, esc(keys[i])))).join('')}
      <div class="row">${key(cx, keys.indexOf(' '), '␣ Boşluk', 'wide space')}${backKey(cx)}</div></div>`, 'machine')}`;
  },
  cork(cx) {
    return `<div class="cork"><div class="heads"><b>AYRI YAZ</b><b>BİTİŞİK YAZ</b></div>${cx.it.cards.map((c, i) => {
      const v = cx.S.val[i], text = v < 0 ? `${c.pre} · ${c.mid}${c.post}` : `${c.pre}${v ? ' ' : ''}${c.mid}${c.post}`;
      return `<div class="pinrow">${pick(cx, i, 1, '📌', 'pin', `data-zone="c${i}" aria-label="Ayrı yaz"`)}<span class="card ${v < 0 ? '' : v ? 'left' : 'right'}" data-drag="c${i}">${esc(text)}</span>${pick(cx, i, 0, '📌', 'pin', `data-zone="c${i}" aria-label="Bitişik yaz"`)}</div>`;
    }).join('')}</div>`;
  },
  sign(cx) {
    return parts(cx.it).map((p) => {
      const html = p.line.map((x) => (typeof x === 'number' ? flip(cx, x, esc(cx.it.slots[x].o[cx.S.val[x]]), 'paint') : x === ' ' ? '<i class="sp"></i>' : `<span>${esc(x)}</span>`)).join('');
      return `<div class="place">${img(p.pic, 'fill')}<div class="signboard">${html}</div><div class="post"></div></div>`;
    }).join('');
  },
  map(cx) {
    return `<div class="townmap">${img('x-town', 'fill')}${cx.it.slots.map((s, i) => flip(cx, i, esc(s.o[cx.S.val[i]]), `roadsign r${mixed(cx, 4).indexOf(i)}`)).join('')}</div>`;
  },
  chute(cx) {
    return `<div class="crates">${parts(cx.it).map((p) => `<div class="cratecol">${img(p.pic, 'crate')}<div class="chutes">${p.idx.map((i) => {
      const s = cx.it.slots[i], rest = p.line[p.line.indexOf(i) + 1], v = cx.S.val[i];
      const word = v < 0 ? up(s.o[0] + rest) : s.o[v] + rest;
      return `<div class="chute">${pick(cx, i, 1, 'BÜYÜK', 'funnel big-f', `data-zone="h${i}"`)}<span class="wordcard ${v < 0 ? '' : v ? 'up' : 'down'}" data-drag="h${i}">${esc(word)}</span>${pick(cx, i, 0, 'küçük', 'funnel small-f', `data-zone="h${i}"`)}</div>`;
    }).join('')}</div></div>`).join('')}</div>`;
  },
  engrave(cx) {
    const n = cx.it.slots.length - 1, v = cx.S.val[n];
    const html = cx.it.line.map((p) => {
      if (p === n) return `<span class="apo">${v ? '’' : ''}</span>`;
      if (typeof p === 'number') return flip(cx, p, esc(cx.it.slots[p].o[cx.S.val[p]]), 'punchcap');
      return p === ' ' ? '<i class="sp"></i>' : `<span>${esc(p)}</span>`;
    }).join('');
    return `<div class="door">${img(cx.it.pic, 'fill')}<p class="plate">${html}</p></div>
      <div class="row"><span class="chip" data-drag="apo">’</span>${pick(cx, n, 1, 'Kesmeyi tak', 'dock', 'data-zone="apo"')}${pick(cx, n, 0, 'Kesme yok', 'dock', 'data-zone="apo"')}</div>`;
  },
  string(cx) {
    return parts(cx.it).map((p) => {
      const [x] = p.idx, v = cx.S.val[x], cards = [[1, p.pics[0], 'Adı belli olan'], [0, p.pics[1], 'Herhangi biri']];
      if (cx.q.order.indexOf(0) > cx.q.order.indexOf(1) !== (x === 1)) cards.reverse();
      const word = v < 0 ? up(cx.it.slots[x].o[0]) : cx.it.slots[x].o[v];
      return `<div class="tierow"><p class="strip">${esc(p.line[0])}<mark data-drag="s${x}">${esc(word)}</mark>${esc(p.line[2])}</p>
        <div class="pics">${cards.map(([opt, pic, label]) => pick(cx, x, opt, `${img(pic)}<small>${label}</small>`, 'pic', `data-zone="s${x}"`)).join('')}</div></div>`;
    }).join('');
  },
  spine(cx) {
    const keys = cx.it.seq.keys;
    return `${news(cx, cx.it.k)}${prop('raf', `<div class="book"><p>${line(cx) || '…'}</p></div>`, 'shelf')}
      <div class="pool">${mixed(cx, keys.length).map((i) => key(cx, i, esc(keys[i]), 'word')).join('')}${backKey(cx)}</div>`;
  },
  drum(cx) {
    let html = '';
    for (let i = 0; i < cx.it.line.length; i++) {
      const p = cx.it.line[i];
      if (typeof p === 'number') { html += `<span class="drumword">${flip(cx, p, esc(cx.S.val[p] < 0 ? '?' : cx.it.slots[p].o[cx.S.val[p]]), 'drum')}<span>${esc(cx.it.line[i + 1])}</span></span>`; i += 1; } else if (p.trim()) html += `<span class="fixed">${esc(p.trim())}</span>`;
    }
    return `${news(cx, cx.it.k)}${prop('takvim', `<p>${html}</p>`, 'calendar')}`;
  },
  hole(cx) {
    return parts(cx.it).map((p) => {
      const [x] = p.idx, s = cx.it.slots[x], v = cx.S.val[x];
      return `<div class="holerow">${news(cx, p.k, 'thumb')}${prop('kasa', `<p>${esc(p.line[0])}<span class="slot" data-zone="h${x}">${v < 0 ? '' : esc(s.o[v])}</span>${esc(p.line[2])}</p>
        <div class="row">${mixed(cx, 2).map((o) => pick(cx, x, o, esc(s.o[o]), 'leadblock', `data-drag="h${x}"`)).join('')}</div>`, 'letterbed')}</div>`;
    }).join('');
  },
  punch(cx) {
    const keys = cx.it.seq.keys;
    return `${news(cx, cx.it.k)}${prop('zimba', `<div class="longname">${esc(cx.it.long)}</div><div class="stampface">${line(cx) || '…'}</div>`, 'presshead')}
      <div class="pool">${mixed(cx, keys.length).map((i) => key(cx, i, esc(keys[i]), 'round')).join('')}${backKey(cx)}</div>`;
  },
  slider(cx) {
    const [abbr, , , post] = cx.it.line, [a, e] = cx.S.val, ends = cx.it.slots[1].o;
    return `${news(cx, cx.it.k)}${prop('cetvel', `<p>${esc(abbr)}<span class="apo">${a < 0 ? '·' : a ? '’' : ''}</span><span class="suffix">${e < 0 ? '___' : esc(ends[e])}</span>${esc(post)}</p>`, 'column')}
      <div class="slide">${ends.map((x, i) => pick(cx, 1, i, `-${esc(x)}`, 'notch')).join('')}</div>
      <div class="row">${pick(cx, 0, 1, 'Kesme ’ var', 'dock')}${pick(cx, 0, 0, 'Kesme yok', 'dock')}</div>`;
  },
  returned(cx) {
    const [pre, , post] = cx.it.line, s = cx.it.slots[0], v = cx.S.val[0];
    return `${news(cx, cx.it.k)}${prop('prova', `<p class="galley-line">${esc(pre)}<em>${v < 0 ? '?' : esc(s.o[v])}</em>${esc(post)}</p>`, 'desk-red')}
      <div class="row">${mixed(cx, 2).map((o) => pick(cx, 0, o, esc(s.o[o]), 'choice')).join('')}</div>
      <div class="row">${mixed(cx, 3).map((o) => pick(cx, 1, o, cx.it.reasons[o], 'stampbtn')).join('')}</div>`;
  },
  front(cx) {
    const rows = mixed(cx, cx.it.slots.length).map((i) => flip(cx, i, esc(cx.it.slots[i].o[cx.S.val[i]]), 'headline')).join('');
    return `<div class="frontpage"><p class="masthead">${cx.t('masthead')}</p>${rows}</div>`;
  },
};

/** Yanlış baskının gözle görülen sonucu: her işin kendi sahnesi. Anlam gerçekten değişiyorsa o anlam çizilir. */
const SCENE = [null, null, ['o-okur', 'swing'], ['o-kalabalik', 'split'], ['o-lehim', 'split'], ['o-leylek', 'split'], ['o-telefon', 'swing'], ['o-daktilo', 'fall'], ['o-kagit', 'split'], ['o-tabela', 'swing'], ['o-postaci', 'swing'], ['o-pazar', 'swing'], ['o-harfler', 'fall'], [null, 'swing'], ['o-kutuphane', 'fall'], ['o-takvim', 'fall'], ['o-boya', 'swing'], ['o-mercek', 'pop'], ['o-kulak', 'swing'], ['o-basmurettip', 'pop'], ['o-kalabalik', 'swing']];
/** Basılan yazı tam bu anlama geliyorsa o resim. */
const MEANS = [
  [/Kitapta aldı/, 'o-kitap-bag'], [/Kitap da yazıyor/, 'o-kitap-ek'], [/dolap da kaldı/, 'o-dolap'], [/Simitte aldık/, 'o-simit'], [/sokak da oynuyor/, 'o-sokak'],
  [/Ev de de /, 'o-ev'], [/Okul da da /, 'o-okul'], [/Ge mi /, 'o-gemi'], [/Kale mi /, 'o-kale'],
];
export function consequence(C, R, S) {
  const level = R.level(S), it = R.item(S), all = parts(it);
  const bad = it.slots ? it.slots.findIndex((s, i) => S.val[i] !== s.a) : -1;
  const part = all.find((p) => p.idx.includes(bad)) || all[0];
  const out = it.seq ? R.text(S) : level.view === 'cork' ? (() => { const c = it.cards[bad]; return `${c.pre}${S.val[bad] ? ' ' : ''}${c.mid}${c.post}`; })()
    : level.view === 'map' || level.view === 'front' ? it.slots[bad].o[S.val[bad]] : part.line.map((x) => (typeof x === 'number' ? it.slots[x].o[S.val[x]] : x)).join('');
  let [pic, anim] = SCENE[level.n] || [null, 'swing'], readers = false;
  // Yalnız yanlışın getirdiği anlam gösterilir: doğru yazımda da olan bir parça sayılmaz.
  const right = it.seq ? R.answer(it) : part.line.map((x) => (typeof x === 'number' ? it.slots[x].o[it.slots[x].a] : x)).join('');
  const hit = MEANS.find(([re]) => re.test(out) && !re.test(right));
  if (hit) { pic = hit[1]; readers = true; }
  // İp bağlama: yazılan harf okura öteki resmi gösterir (büyük = adı belli olan, küçük = herhangi biri).
  if (level.view === 'string') { pic = part.pics[S.val[bad] === 1 ? 0 : 1]; readers = true; }
  return { pic, anim, readers, text: out };
}
function scene(cx, C, t) {
  const c = consequence(C, cx.R, cx.S), code = cx.S.fb.key.slice(3);
  // Dökülen harfler: sözler bölünmesin diye her söz kendi kutusunda.
  let at = 0;
  const drop = (ch) => { const i = at++; return `<i style="--n:${i};--r:${((i * 47) % 31) - 15}deg;--y:${(i * 29) % 17}px">${esc(ch)}</i>`; };
  const letters = c.anim === 'fall' ? c.text.split(' ').map((w) => `<b>${Array.from(w).map(drop).join('')}</b>`).join(' ')
    : c.anim === 'split' ? c.text.split(' ').map((w, i) => `<i style="--n:${i}">${esc(w)}</i>`).join(' ') : esc(c.text);
  return `<div class="oops">${img(c.pic, 'fill')}
    <p class="reader-says">${esc(t(`reader.${code}`))}</p>
    ${c.readers ? `<p class="meant">${esc(t('ui.readers'))}</p>` : ''}
    <p class="wrongsign ${c.anim}">${letters}</p></div>`;
}

/** İşin sahnesi. Yanlış baskıda sahnenin yerine sonucu gelir; doğruda alta basılan şerit. */
export function drawDesk(desk, S, { C, R, t, legal }) {
  const level = R.level(S), it = R.item(S), q = S.queue[S.i];
  const cx = { S, R, t, it, q, legal, n: level.n, work: S.stage === 'work' };
  const bad = S.stage === 'misprint';
  let html = `<p class="note">${esc(it.note)}</p><div class="scene v-${level.view}">${bad ? scene(cx, C, t) : VIEWS[level.view](cx)}</div>`;
  if (S.stage === 'printed') html += `<div class="slip ok"><p class="printed">${esc(R.text(S))}</p><p class="stamp">${t('ui.stampOk')}</p></div>`;
  desk.dataset.view = level.view; desk.dataset.stage = S.stage;
  desk.innerHTML = html;
}

const ART = [null, 'p-kedi-bag', 'p-vapur-ek', 'x-city', 'p-balon-bag', 'p3-kiz-kopek', 'p-vapur-bag', 'p3-dede-papagan', 'x-lake', 'x-town', 'x-fistik', 'x-parliament', 'x-mansion', 'x-gazebo', 'x-villagers', 'p3-balon-yalniz', 'x-mountain', 'p-kedi-ek', 'x-river', 'x-town'];
/** Haber resmi olan işlerde sayfaya son basılan haberin resmi girer. */
const NEWS = new Set([2, 3, 4, 6, 7, 14, 15, 16, 17, 18, 19]);
export function pageArt(C, R, page, li) {
  const k = page.rows[page.rows.length - 1].k, first = k.split('+')[0], n = C.LEVELS[li].n;
  if (C.LEVELS[li].art) return C.LEVELS[li].art;
  if (n === 1) return R.byKey(0, k).photo;
  if (n === 5) return DUEL[first];
  return NEWS.has(n) ? `n-${n}-${first}` : ART[n - 1];
}

/** Basılan sayfa: o işte dizilen her satır gazetede okunur. */
export function drawPage(desk, S, li, { C, R, t }) {
  const level = C.LEVELS[li], page = S.pages.find((p) => p.li === li);
  // Çok satırlı işlerde (harita, kart, son okuma) son iki baskı yeter; sığsın.
  const long = ['map', 'cork', 'front', 'wheel', 'proof', 'weld', 'duel', 'string', 'hole', 'sign', 'chute'].includes(level.view);
  const rows = page.rows.slice(long ? -2 : -5).map((r) => {
    const it = R.byKey(li, r.k);
    const pic = li === 0 ? img(it.photo) : '';
    return `<li>${pic}<span>${esc(r.text).replace(/\n|  •  /g, ' • ')}</span></li>`;
  });
  desk.dataset.view = 'page'; desk.dataset.stage = 'page';
  desk.innerHTML = `<article class="sheet"><p class="masthead">${t('masthead')}</p><h2>${li + 1}. sayfa: ${esc(level.title)}</h2>
    ${li === 0 ? '' : img(pageArt(C, R, page, li), 'hero')}<ul class="${li === 0 ? 'photos' : ''}">${rows.join('')}</ul></article>`;
}
