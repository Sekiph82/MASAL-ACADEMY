// Renk Laboratuvarı kuralları: saf, tohumlu durum makinesi (DOM ve zaman yok).
// Tek bilim kuralı `look()`: bir yüzeyin göze dönen ışığı = gelen ışığın bileşenleri ∩ yüzeyin yansıttığı bileşenler.
// Görünüm (view3d.js) ve doğruluk aynı kuraldan çıkar. Boyalar idealleştirilmiştir (kırmızı taş yalnız kırmızıyı yansıtır).
(function () {
  'use strict';
  const G = 'G06-02-14-L0';
  // Bileşenler: [kırmızı, yeşil, mavi]
  const COLORS = { kirmizi: [1, 0, 0], yesil: [0, 1, 0], mavi: [0, 0, 1], beyaz: [1, 1, 1], siyah: [0, 0, 0], sari: [1, 1, 0], camgobegi: [0, 1, 1], eflatun: [1, 0, 1] };
  const BASIC = ['kirmizi', 'yesil', 'mavi'], LAMPS = ['kirmizi', 'yesil', 'mavi', 'beyaz'];
  const look = (surface, lamp) => COLORS[surface].map((x, i) => x * COLORS[lamp][i]);
  const nameOf = (rgb) => Object.keys(COLORS).find((k) => COLORS[k].every((x, i) => x === rgb[i]));
  const seen = (surface, lamp) => look(surface, lamp).some(Boolean);
  // Prizmaya ulaşan renkler. Renkli süzgeç camı YALNIZ kendi rengindeki ışığı geçirir, öbürlerini soğurur.
  // Bir renk ancak fenerde varsa ve yoldaki bütün camlar o renkteyse ulaşır. Prizma renk eklemez, yalnız ayırır.
  const passes = (lamp, filters) => BASIC.filter((c, i) => COLORS[lamp][i] && filters.every((f) => f === c));
  // Ulaşmayan bir renk nerede kaldı: fener hiç göndermediyse 'lamp', gönderip cam soğurduysa 'glass'.
  const stopAt = (lamp, colour) => (COLORS[lamp][BASIC.indexOf(colour)] ? 'glass' : 'lamp');
  const amount = (surface, lamp) => COLORS[lamp].reduce((n, x, i) => n + (x && !COLORS[surface][i] ? 1 : 0), 0); // soğurulan bileşen sayısı

  // Bağımsız bölümlerde `need`: bir turda ilk denemede geçilmesi gereken geçit sayısı. Tutmazsa yeni geçitlerle yeni tur.
  const LEVELS = [
    { id: G + 1, phase: 'model', hints: 3, plan: [['path', { lamp: 'beyaz', rows: 2, intro: 'white', rep: 2 }], ['rays', { intro: 'rays', rep: 3 }], ['path', { lamp: 'kirmizi', rows: 2, intro: 'red', rep: 2, again: { lamp: null } }]] },
    { id: G + 2, phase: 'guided', hints: 3, plan: [['lamp', { rep: 2 }], ['path', { rows: 3, rep: 1 }], ['prism', { intro: 'prism', coach: true, rep: 2 }], ['ice', { lamp: 'beyaz', intro: 'ice', rep: 2 }], ['path', { rows: 2, sneak: true, intro: 'sneak', coach: true, rep: 1 }], ['sign', { intro: 'sign', coach: true, rep: 1 }]] },
    { id: G + 3, phase: 'independent', hints: 1, strict: true, plan: [['path', { rows: 3, note: true, rep: 1 }], ['clue', { rep: 1 }], ['prism', { mode: 'choose', rep: 2 }], ['rays', { reverse: true, rep: 1 }]] },
    { id: G + 4, phase: 'transfer', hints: 1, strict: true, plan: [['prism', { mode: 'double', intro: 'four' }], ['path', { rows: 3, sneak: true }], ['prism', { mode: 'double', rep: 1 }], ['ice', { colored: true, rep: 2 }], ['prism', { mode: 'double', rep: 1 }]] },
    { id: G + 5, phase: 'independent', hints: 1, strict: true, streak: true, plan: [['window', { mode: 'one', intro: 'window', rep: 1 }], ['window', { mode: 'two', rep: 2 }], ['window', { mode: 'stuck', rep: 2, mix: ['bare', 'stuck'] }], ['window', { mode: 'bare', rep: 1, mix: ['stuck'] }], ['window', { mode: 'photo', rep: 1 }]] },
    { id: G + 6, phase: 'transfer', hints: 1, strict: true, streak: true, plan: [['camp', { mode: 'dress', intro: 'camp', rep: 1, mix: ['noon'] }], ['camp', { mode: 'lamp', rep: 2 }], ['camp', { mode: 'third', rep: 2 }], ['camp', { mode: 'noon' }], ['camp', { mode: 'which', rep: 1 }]] },
  ];
  // Üç yeni iş: deney kur (7), bir iddiayı çürüt (8), sonucu önceden sırala (9).
  LEVELS.push(
    { id: G + 7, phase: 'independent', hints: 1, strict: true, plan: [['test', { ask: 'ortu', intro: 'test', rep: 2 }], ['test', { ask: 'uzaklik', rep: 2 }], ['test', { ask: 'fener', rep: 2 }]] },
    { id: G + 8, phase: 'independent', hints: 1, strict: true, plan: [['claim', { claim: 'her', intro: 'claim', rep: 2 }], ['claim', { claim: 'yalniz', rep: 1 }], ['claim', { claim: 'beyaz', rep: 1 }], ['claim', { claim: 'kara', rep: 2 }]] },
    { id: G + 9, phase: 'transfer', hints: 1, strict: true, plan: [['race', { intro: 'race', rep: 1 }], ['race', { echo: true, rep: 2 }], ['race', { cool: true, rep: 2 }]] },
  );
  const LABS = ['test', 'claim', 'race'], PICK = ['window', 'camp', 'test', 'claim']; // PICK: parçaları tek tek seçilen geçitler
  // Bir bölümün planlı karar sayısı: her asıl geçit ve hemen ardından gelen tekrarları. Atlama yoktur.
  const size = (lv) => lv.plan.reduce((n, [, o]) => n + 1 + (o.rep || 0), 0);
  // Bir oturumda en çok on geçit: uzun bölüm eşit parçalara bölünür, arada dinlenme kartı gelir.
  const sittings = (n) => { const k = Math.ceil(n / 10); return Array.from({ length: k - 1 }, (_, i) => Math.round((n * (i + 1)) / k)); };
  const ERROR_TO_LEVEL = { E_KEEPS_COLOR: G + 1, E_BLACK: G + 1, E_ONE_LAMP: G + 2, E_WHITE: G + 2, E_PRISM_ADDS: G + 2, E_FILTER: G + 2, E_WHERE: G + 2, E_RAYS: G + 1, E_ABSORB: G + 2, E_SAME_COLOR: G + 2, E_CLOAK: G + 2, E_WINDOW: G + 5, E_HEAT: G + 6, E_FAIR: G + 7, E_CLAIM: G + 8, E_ORDER: G + 9 };
  const STONES = ['kirmizi', 'yesil', 'mavi', 'beyaz'];
  // Kalas sorusunun dört durumu; her birinin doğru cevabı başkadır:
  // white: beyaz fener, camın rengi yanar · same: fener camla aynı renk, o renk yanar ·
  // glass: başka renk fener, sorulan ışık fenerden çıkıp camda kalır · lamp: başka renk fener, sorulan ışık fenerden hiç çıkmaz.
  const CASES = ['white', 'same', 'glass', 'lamp'];
  const ROWS = ['clue', 'sign'];

  // ---- tohumlu rastgelelik (mulberry32)
  function rand(s) { s.rs = (s.rs + 0x6d2b79f5) >>> 0; let t = s.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const pick = (s, a) => a[Math.floor(rand(s) * a.length)];
  function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const level = (s) => LEVELS[s.li];
  const task = (s) => s.tasks[s.ti];
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });

  // ---- görev üretimi
  // Kanıt kalıpları (hepsi eşit olasılıkta): A iki fenerde/taşta da siyah → adı geçmeyen üçüncü renk;
  // B biri görünür biri siyah → görünen renk; C ikisi de görünür → beyaz. Tek kalıp her soruyu çözmez.
  function evidence(s, avoid) {
    for (;;) {
      const type = pick(s, ['A', 'B', 'C']), answer = type === 'C' ? 'beyaz' : pick(s, BASIC);
      if (answer === avoid) continue;
      const two = type === 'A' ? BASIC.filter((c) => c !== answer) : type === 'B' ? [answer, pick(s, BASIC.filter((c) => c !== answer))] : shuffle(s, BASIC).slice(0, 2);
      return { type, answer, two: shuffle(s, two) };
    }
  }
  const twoRows = (s, row) => { const a = evidence(s), b = evidence(s, a.answer); return [row(a), row(b)]; };
  const safe = (t, r, c) => (t.want[r] === 'dark') !== seen(c, t.lamps[r]);
  const make = {
    // Yol: Pırıl sıra sıra zıplar; her sırada isteneni sağlayan tek taş var. note: fener rengi gece notundan bulunur.
    // sneak: fener her sırada değişir; kimi sırada Pırıl kararan taşta gizlenir, kimi sırada parlayan taşta görünür.
    path(s, o) {
      let lamp = o.lamp || pick(s, BASIC), note = null;
      if (o.note) { const e = evidence(s); lamp = e.answer; note = e.two.map((c) => [c, nameOf(look(c, lamp))]); }
      const lamps = o.sneak ? shuffle(s, BASIC).slice(0, o.rows) : Array(o.rows).fill(lamp);
      const want = o.sneak ? shuffle(s, ['dark', 'seen', pick(s, ['dark', 'seen'])].slice(0, o.rows)) : Array(o.rows).fill('seen');
      const whites = new Set(shuffle(s, [...Array(o.rows).keys()]).slice(0, Math.floor(o.rows / 2)));
      const rows = lamps.map((l, r) => {
        const others = BASIC.filter((c) => c !== l);
        if (o.sneak) return shuffle(s, want[r] === 'dark' ? [l, 'beyaz', pick(s, others)] : [...others, pick(s, [l, 'beyaz'])]);
        if (l === 'beyaz') return shuffle(s, [pick(s, BASIC), 'siyah', 'siyah']);
        return shuffle(s, [whites.has(r) ? 'beyaz' : l, ...(r % 2 ? others : [pick(s, others), 'siyah'])]);
      });
      return { lamp: lamps[0], lamps, want, note, sneak: !!o.sneak, coach: !!o.coach, rows, picks: rows.map(() => null), key: lamps.map((l) => l[0]).join('') + want.map((w) => w[0]).join('') + '-' + rows.map((r) => r.map((c) => c[0]).join('')).join('-') };
    },
    // Bir fener: ya yoldaki bütün taşlar görünür ya da yalnız adı geçen renk karanlıkta kalır.
    lamp(s) {
      let stones, hide = null;
      if (rand(s) < 0.25) stones = shuffle(s, [...shuffle(s, BASIC).slice(0, 2 + Math.floor(rand(s) * 2)), 'beyaz']);
      else { const [c, d] = shuffle(s, BASIC); hide = d; stones = shuffle(s, [c, d, 'beyaz']); }
      return { stones, hide, options: LAMPS.slice(), choice: null, key: (hide || 'hep') + '-' + stones.map((x) => x[0]).join('') };
    },
    // Prizma köprüsü. Renkli cam tek rengi geçirdiği için köprüde ya üç kalas, ya tek kalas yanar ya da hiçbiri.
    // choose: istenen köprü verilir, fener ve cam birlikte seçilir; bir parça bozuktur, yol tek değildir ama ezber de yetmez.
    // Öbür kurgular: fener ile cam verilir, hangi kalasın yanacağı söylenir; ayrıca yanmayan bir rengin ışığının
    // nerede kaldığı (fener mi, cam mı) nesneye dokunularak gösterilir. İkisi birlikte hem feneri hem camı gerektirir.
    prism(s, o) {
      if (o.mode === 'choose') {
        const goal = pick(s, ['nolamp', 'noglass', 'dark']), colour = pick(s, BASIC);
        const lamps = goal === 'nolamp' ? LAMPS.filter((l) => l !== colour) : goal === 'dark' ? [colour] : LAMPS.slice();
        const options = ['yok', ...BASIC.filter((g) => goal !== 'noglass' || g !== colour)];
        return { mode: 'choose', goal, colour, lamps, lamp: goal === 'dark' ? colour : null, filters: [], options, want: goal === 'dark' ? [] : [colour], choice: null, key: goal + '-' + colour };
      }
      const glass = pick(s, BASIC), others = BASIC.filter((c) => c !== glass);
      const cas = o.cas || pick(s, CASES), lamp = cas === 'white' ? 'beyaz' : cas === 'same' ? glass : pick(s, others);
      const gap = cas === 'glass' ? lamp : cas === 'lamp' ? pick(s, BASIC.filter((c) => c !== lamp)) : pick(s, others);
      return { mode: 'planks', cas, lamp, filters: [glass], gap, why: null, none: false, coach: !!o.coach, on: [], key: lamp + '-' + glass + '-' + gap };
    },
    // reverse: taş iki fenerde nasıl göründüğüyle anlatılır; taş tek renkli ya da beyazdır.
    rays(s, o) {
      if (!o.reverse) { const target = o.target || pick(s, STONES); return { target, reverse: false, conds: null, rays: [null, null, null], key: target }; }
      const e = evidence(s), conds = e.two.map((l) => [l, seen(e.answer, l) ? 'gorunur' : 'siyah']);
      return { target: e.answer, reverse: true, conds, rays: [null, null, null], key: e.answer + conds.map((c) => c.join('')).join('') };
    },
    // Ters soru: iki taşın karanlıkta nasıl göründüğü verilir, fener bulunur.
    clue(s) {
      const rows = twoRows(s, (e) => ({ type: e.type, clues: e.two.map((c) => [c, nameOf(look(c, e.answer))]), stones: shuffle(s, [...e.two, 'beyaz']), options: LAMPS.slice() }));
      return { rows, picks: [null, null], key: rows.map((r) => r.clues.map((c) => c.join('.')).join('+')).join('-') };
    },
    // Aynı üç buz, aynı ışık, üç ayrı örtü: en çok ışık soğuran örtü en çok ısınır.
    ice(s, o) {
      if (!o.colored) { const ask = pick(s, ['most', 'least', 'mid']), options = shuffle(s, ['siyah', 'beyaz', pick(s, BASIC)]); return { lamp: 'beyaz', ask, options, choice: null, key: ask + options.join('') }; }
      const lamp = pick(s, BASIC), other = pick(s, BASIC.filter((c) => c !== lamp));
      return { lamp, ask: 'most', options: shuffle(s, [lamp, 'beyaz', other]), choice: null, key: lamp + '-' + other };
    },
    // Her tabelada istenen farklı: oklar kapkara okunsun, biri kaybolsun ya da ikisi kendi renginde görünsün.
    sign(s, o) {
      const rows = twoRows(s, (e) => {
        const arrows = e.type === 'A' ? e.two : e.type === 'B' ? e.two : shuffle(s, BASIC).slice(0, 2);
        return { type: e.type, arrows, want: arrows.map((a) => signSeen(a, e.answer)), options: LAMPS.slice() };
      });
      return { coach: !!o.coach, rows, picks: [null, null], key: rows.map((r) => r.arrows.map((c, i) => c[0] + r.want[i][0]).join('')).join('-') };
    },
  };
  // Beyaz tabeladaki ok: beyaz ışıkta kendi renginde; renkli ışıkta ya tabelayla aynı görünüp kaybolur ya da kapkara kalır.
  const signSeen = (arrow, lamp) => (lamp === 'beyaz' ? 'renkli' : seen(arrow, lamp) ? 'yok' : 'kara');
  // Renkli vitrin: fener taşı aydınlatır, taşın geri gönderdiği ışığın camdan yalnız kendi rengi geçer.
  const through = (stone, lamp, glass) => nameOf(look(stone, lamp).map((x, i) => x * (glass === 'yok' ? 1 : COLORS[glass][i])));
  // Vitrindeki resimler (5×5, soldan sağa, üstten alta): çocuğun bir bakışta tanıdığı biçimler.
  const SHAPES = Object.fromEntries(Object.entries({
    kalp: '01010 11111 11111 01110 00100', ok: '00100 01110 10101 00100 00100', balik: '00000 10110 11111 10110 00000', ev: '00100 01110 11111 11011 11011',
    agac: '00100 01110 11111 00100 00100', yelkenli: '00100 00110 00100 11111 01110', mantar: '01110 11111 11111 00100 01110', ay: '00111 01100 11000 01100 00111',
    yildiz: '00100 01110 11111 01110 01010', a: '01110 10001 11111 10001 10001', e: '11111 10000 11110 10000 11111', m: '10001 11011 10101 10001 10001',
  }).map(([k, v]) => [k, v.replaceAll(' ', '')]));
  // Bir kanat: resmin taşları hedef renk ya da beyaz (ikisi de en az bir kez), dışı başka renkler ya da siyah (en az iki renkli).
  // Böylece resmin taşlarını yalnız hedef renk yakar; hedef rengi taşlardan okumak gerekir, beyaz taşlar şaşırtır.
  function pane(s, colour, shape, glass) {
    const bits = [...SHAPES[shape]].map((b) => b === '1'), n = bits.filter(Boolean).length, white = Math.max(1, Math.floor(n / 3));
    const inside = shuffle(s, [...Array(white).fill('beyaz'), ...Array(n - white).fill(colour)]);
    const others = shuffle(s, BASIC.filter((c) => c !== colour)), outside = shuffle(s, [...others, ...others, ...Array.from({ length: bits.length - n - 4 }, () => pick(s, [...others, 'siyah']))]);
    return { stones: bits.map((b) => (b ? inside.pop() : outside.pop())), shape: bits, colour, name: shape, glass };
  }
  // one: tek kanat, beyaz fener, cam seçilir. two: iki kanat, iki cam. stuck: sağ cam sıkışık renkli, fener ve sol cam seçilir.
  // bare: sağ kanatta cam yok, fener ve sol cam seçilir (beyaz fener yetmez).
  // Bir turda aynı resim yinelenmez; hepsi görülünce baştan başlanır.
  // photo (ters soru): dün gece çekilen renkli görüntü verilir; hangi fener yandı, sol kanatta hangi cam vardı?
  // Sağ kanadın camı bellidir: iki kanadın görüntüsü birlikte okunur.
  // Renkli fenerde sağ kanat ancak fenerin renginde camla görünür; bazı geçitlerde öbür renktir ve karanlık kalır
  // (o karanlık ipucudur: beyaz fener yanmış olamaz). Sol kanat hiçbir zaman bütünüyle karanlık olmaz.
  function photo(s, dark) {
    const lamp = pick(s, dark ? BASIC : LAMPS), white = lamp === 'beyaz';
    const glasses = dark ? ['yok', pick(s, BASIC.filter((c) => c !== lamp))] : white ? [pick(s, ['yok', ...BASIC]), pick(s, BASIC)] : [pick(s, ['yok', lamp]), lamp];
    const panes = glasses.map((glass, i) => {
      const stones = shuffle(s, [...STONES, ...STONES, ...STONES, ...STONES, ...STONES, ...Array(5).fill('siyah')]);
      const seen = stones.map((c) => through(c, lamp, glass));
      return { stones, shape: seen.map((c) => c !== 'siyah'), photo: seen, name: 'foto', colour: null, glass: i ? glass : null };
    });
    return { mode: 'photo', lamp: null, panes, choice: {}, moves: 0, key: 'photo' + lamp + glasses.join('') + panes[0].stones.map((c) => c[0]).join('') };
  }
  make.window = (s, o) => {
    if (o.mode === 'photo') return photo(s, rand(s) < (o.rep ? .4 : .15));
    const names = Object.keys(SHAPES), seen = s.shapes || [], fresh = names.filter((k) => !seen.includes(k));
    const [a, b] = shuffle(s, BASIC), [x, y] = shuffle(s, fresh.length > 1 ? fresh : names);
    const panes = o.mode === 'one' ? [pane(s, a, x, null)] : o.mode === 'two' ? [pane(s, a, x, null), pane(s, b, y, null)] : o.mode === 'stuck' ? [pane(s, a, x, null), pane(s, b, y, b)] : [pane(s, a, x, null), pane(s, a, y, 'yok')];
    return { mode: o.mode, lamp: o.mode === 'one' || o.mode === 'two' ? 'beyaz' : null, panes, choice: {}, moves: 0, key: o.mode + panes.map((p) => p.colour[0] + p.name).join('') };
  };
  // Gece kampı: örtü ışığın hangi ana renklerini soğurursa o kadar ısınır. 0 serin · 1 ılık · 2 sıcak · 3 çok sıcak.
  // Ana renkler ile beyaz ve siyah örtü; her örtü bir kez kullanılır.
  const COVERS = ['beyaz', 'kirmizi', 'yesil', 'mavi', 'siyah'], THINGS = ['kazan', 'cadir', 'sepet'];
  const heat = (cover, lamp) => amount(cover, lamp);
  // Termometredeki cıvanın yüksekliği (sütun boyuna oranla); üç boyutlu ve düz görünüm aynı sayıyı kullanır.
  const mercury = (n) => .1 + .28 * n;
  // dress: fener verilir (renkli), üç örtü seçilir. noon: beyaz fener. lamp/third: fener seçilir; iki örtü takılıdır,
  // third'de ikisi de ılık istenir: fener, takılı örtülerin hiçbirinin rengi olmayan üçüncü renktir.
  // which (ters soru): sabah termometreler okunur; gece hangi fener yandı, üçüncü eşyada hangi örtü vardı?
  // Her okuma sorusu eleme ister; serin renkli örtü hiç verilmez (fenerin rengi ondan okunamaz). Üç durum, üç ayrı cevap:
  // 'two' iki renkli örtü ılık: fener üçüncü renk, saklı örtü siyah. 'white'/'black' bir renkli örtü ılık, yanında beyaz (serin)
  // ya da siyah (ılık) örtü: iki fener kalır, birini Baykuş'un hatırladığı eler; saklı örtü fenerin ya da o fenerin rengidir.
  function which(s) {
    const used = s.tasks.map((t) => t.case).filter(Boolean), kind = pick(s, ['two', 'white', 'black'].filter((c) => !used.includes(c)).concat(used.length > 2 ? ['two', 'white', 'black'] : []));
    const [lamp, x, y] = shuffle(s, BASIC), things = shuffle(s, THINGS);
    const [second, real, not] = kind === 'two' ? [y, 'siyah', null] : kind === 'white' ? ['beyaz', lamp, y] : ['siyah', y, y];
    const items = shuffle(s, [[x, x], [second, second], [null, real]]).map(([cover, c], i) => ({ thing: things[i], cover, want: heat(c, lamp) }));
    return { mode: 'which', case: kind, not, lamp: null, items, choice: {}, moves: 0, key: 'which' + items.map((v) => (v.cover || 'bos') + v.want).join('') + lamp + (not || '') };
  }
  make.camp = (s, o) => {
    if (o.mode === 'which') return which(s);
    const [a, b, c] = shuffle(s, BASIC), things = shuffle(s, THINGS);
    let lamp = null, list;
    if (o.mode === 'dress') { lamp = a; list = shuffle(s, [0, 0, 1]).map((want) => [null, want]); }
    else if (o.mode === 'noon' && o.rep) { lamp = 'beyaz'; list = shuffle(s, [0, 2, 3]).map((want) => [null, want]); }
    else if (o.mode === 'noon') list = [[a, 2], [null, 0], [null, 3]];
    else if (o.mode === 'lamp') list = [[a, 1], [b, 0], [null, pick(s, [0, 1])]];
    else list = [[a, 1], [b, 1], [null, pick(s, [0, 1])]];
    list = shuffle(s, list);
    const items = list.map(([cover, want], i) => ({ thing: things[i], cover, want }));
    return { mode: o.mode, lamp, items, choice: {}, moves: 0, key: o.mode + (lamp || '') + items.map((x) => (x.cover || 'bos') + x.want).join('') };
  };
  // Adil deney: A kazanı kurulu; B'yi çocuk kurar. Yalnız sorulan şey farklı olmalı; termometreler eşit çıkarsa o da bir sonuçtur.
  const DIST = ['yakin', 'uzak'], PARTS = { ortu: 'c', fener: 'l', uzaklik: 'd' };
  const warmth = (v) => heat(v.c, v.l) * (v.d === 'uzak' ? .5 : 1);
  make.test = (s, o) => {
    let a;
    do a = { c: pick(s, COVERS), l: pick(s, LAMPS), d: pick(s, DIST) };
    while ((o.ask === 'uzaklik' && !heat(a.c, a.l)) || (o.ask === 'fener' && a.c === 'beyaz'));
    return { ask: o.ask, a, thing: pick(s, THINGS), choice: {}, moves: 0, key: o.ask + a.c + a.l + a.d };
  };
  // Baykuş'un iddiası: iddiayı bozan taşla feneri bul ve ne göreceğini de önceden söyle.
  const CLAIMS = {
    her: (x, c, l) => c === x && !seen(x, l), // "{X} taş her fenerde görünür."
    yalniz: (x, c, l) => c === x && l === x, // "{X} taşı yalnız beyaz fener gösterir."
    beyaz: (x, c, l) => c === 'beyaz' && l === x, // "Beyaz taş {X} fenerde de beyaz görünür."
    kara: (x, c, l) => l === x && c !== 'siyah' && !seen(c, l), // "{X} fenerde kapkara görünen taş siyah boyalıdır."
  };
  make.claim = (s, o) => { const x = pick(s, BASIC); return { claim: o.claim, x, choice: {}, moves: 0, key: o.claim + x }; };
  // Çorba yarışı: her kazanın örtüsü ve feneri görünür; hangisi en çok ısınır, sırayla seçilir.
  // Beyaz fener hep en sıcağı vermez: beyaz örtü onun ışığını geri gönderir (0). 'echo' ve 'cool' geçitlerinde böyle bir
  // eşya vardır; 'cool' geçidinde sıra en serinden başlar.
  make.race = (s, o) => {
    const at = (n) => {
      if (n === 0) { const l = pick(s, BASIC); return (o.echo || o.cool ? rand(s) < .75 : rand(s) < .5) ? { cover: 'beyaz', lamp: o.echo || o.cool ? 'beyaz' : pick(s, LAMPS) } : { cover: l, lamp: l }; }
      if (n === 1) { const l = pick(s, BASIC); return { cover: pick(s, [...BASIC.filter((c) => c !== l), 'siyah', 'siyah']), lamp: l }; }
      return { cover: n === 2 ? pick(s, BASIC) : 'siyah', lamp: 'beyaz' };
    };
    const levels = o.echo || o.cool ? [0, 1, pick(s, [2, 3])] : shuffle(s, [0, 1, 2, 3]).slice(0, 3);
    const things = shuffle(s, THINGS), pots = shuffle(s, levels.map(at)).map((v, i) => ({ thing: things[i], ...v }));
    return { pots, cool: !!o.cool, order: [], key: (o.cool ? 'serin' : '') + pots.map((v) => v.cover + v.lamp).join('') };
  };
  const ranking = (t) => t.pots.map((_, i) => i).sort((a, b) => (t.cool ? -1 : 1) * (heat(t.pots[b].cover, t.pots[b].lamp) - heat(t.pots[a].cover, t.pots[a].lamp)));
  // Serbest parçalar: 'lamp' fener, 'g0'/'g1' kanat camı, 'c0'..'c2' örtü.
  const LABKEYS = { test: ['c', 'l', 'd'], claim: ['s', 'l', 'p'] };
  const freeKeys = (t) => LABKEYS[t.kind] || [...(t.lamp ? [] : ['lamp']), ...(t.kind === 'window' ? t.panes.flatMap((p, i) => (p.glass ? [] : ['g' + i])) : t.items.flatMap((x, i) => (x.cover ? [] : ['c' + i])))];
  const choices = (t, k) => (t.kind === 'test' ? { c: COVERS, l: LAMPS, d: DIST }[k] : t.kind === 'claim' ? { s: COVERS, l: LAMPS, p: COVERS }[k] : k === 'lamp' ? LAMPS : k[0] === 'g' ? ['yok', ...BASIC] : COVERS.filter((c) => !t.items.some((x) => x.cover === c)));
  const lampOf = (t, ch = t.choice) => t.lamp || ch.lamp || null;
  const glassOf = (t, i, ch = t.choice) => t.panes[i].glass || ch['g' + i] || 'yok';
  const coverOf = (t, i, ch = t.choice) => t.items[i].cover || ch['c' + i] || null;
  function fits(t, ch) {
    if (t.kind === 'claim') return !!(ch.s && ch.l && ch.p) && CLAIMS[t.claim](t.x, ch.s, ch.l) && ch.p === nameOf(look(ch.s, ch.l));
    if (t.kind === 'test') return !!(ch.c && ch.l && ch.d) && ['c', 'l', 'd'].every((k) => (ch[k] !== t.a[k]) === (k === PARTS[t.ask])); // fark çıkmaması da bir sonuçtur
    const lamp = lampOf(t, ch); if (!lamp || lamp === t.not) return false;
    if (t.kind === 'window') return t.panes.every((p, i) => p.stones.every((c, j) => { const out = through(c, lamp, glassOf(t, i, ch)); return p.photo ? out === p.photo[j] : (out !== 'siyah') === p.shape[j]; }));
    return t.items.every((x, i) => coverOf(t, i, ch) && heat(coverOf(t, i, ch), lamp) === x.want);
  }
  // Bütün doğru kurulumlar.
  function solutions(t) {
    let all = [{}]; for (const k of freeKeys(t)) all = all.flatMap((ch) => choices(t, k).map((v) => ({ ...ch, [k]: v })));
    return all.filter((ch) => (t.kind !== 'camp' || new Set(t.items.map((_, i) => coverOf(t, i, ch))).size === t.items.length) && fits(t, ch));
  }
  // Canlı vitrinde denenerek bulunmasın: parça sayısından fazla ayar (iki ve üstü parçada bir düzeltme hakkı var) temiz sayılmaz.
  // Gece görüntüsünde canlı önizleme ilk kendi cevabından sonra açılır: önce düşünülür, sonra denenir.
  const blind = (t) => t.mode === 'photo' && !t.tries;
  const moveLimit = (t) => { const n = freeKeys(t).length; return n + (n > 1 ? 1 : 0); };
  function build(s, kind, o, retest) {
    let t, guard = 0; const here = (x) => s.tasks.some((y) => y.kind === kind && y.key === x.key);
    do { t = make[kind](s, o); guard++; } while ((guard < 30 && s.usedKeys.includes(kind + t.key)) || (guard < 90 && here(t)));
    s.usedKeys.push(kind + t.key);
    if (kind === 'window') { const own = t.panes.map((p) => p.name).filter((n) => SHAPES[n]), names = [...(s.shapes || []), ...own]; s.shapes = names.length > Object.keys(SHAPES).length - 2 ? own : names; }
    return { kind, ...t, id: `${level(s).id}-${kind}-${t.key}${retest ? '-t' + s.usedKeys.length : ''}`, opt: o, intro: retest ? null : o.intro || null, retest: !!retest, rep: o.rep || 0, hinted: 0, tries: 0, slip: false, fail: null };
  }

  // ---- doğruluk: bütün cevaplar ışık modelinden hesaplanır.
  const lampOk = (t, l) => t.stones.every((x) => seen(x, l) === (x !== t.hide));
  function rowOk(kind, row, x) {
    if (kind === 'clue') return row.clues.every(([c, v]) => nameOf(look(c, x)) === v); // x: fener
    return row.arrows.every((a, i) => signSeen(a, x) === row.want[i]); // x: fener
  }
  function correctOption(t, x) {
    if (t.kind === 'lamp') return lampOk(t, x);
    if (t.kind === 'prism') return passes(t.lamp || 'siyah', x === 'yok' ? [] : [x]).join() === t.want.join(); // x: seçili fenerin önüne konan cam
    if (t.kind === 'ice') { const am = t.options.map((c) => amount(c, t.lamp)).sort((a, b) => a - b); return amount(x, t.lamp) === am[{ least: 0, mid: 1, most: 2 }[t.ask]]; }
    return false;
  }
  function ready(t) {
    if (t.kind === 'path') return false; // yolda her dokunuş bir zıplamadır
    if (PICK.includes(t.kind)) return freeKeys(t).every((k) => t.choice[k]);
    if (t.kind === 'race') return t.order.length === t.pots.length;
    if (ROWS.includes(t.kind)) return t.picks.every((x) => x !== null);
    if (t.kind === 'rays') return t.rays.every((x) => x !== null);
    if (t.kind === 'prism' && t.mode === 'planks') return (t.on.length > 0 || t.none) && (!t.gap || t.why !== null);
    if (t.kind === 'prism') return t.lamp !== null && t.choice !== null;
    return t.choice !== null;
  }
  // Işık yandı: sonuç yalnız fizikten okunur.
  function judge(t) {
    if (ROWS.includes(t.kind)) {
      const i = t.rows.findIndex((row, r) => !rowOk(t.kind, row, t.picks[r])); if (i < 0) return { ok: true, row: 0 };
      const row = t.rows[i], x = t.picks[i], out = { ok: false, row: i, choice: x, code: { clue: 'E_KEEPS_COLOR', sign: 'E_SAME_COLOR' }[t.kind] };
      if (t.kind === 'clue') { const [c, v] = row.clues.find(([c2, v2]) => nameOf(look(c2, x)) !== v2); return { ...out, lamp: x, surface: c, got: nameOf(look(c, x)), want: v }; }
      return { ...out, lamp: x, surface: row.arrows.find((a, j) => signSeen(a, x) !== row.want[j]), states: row.arrows.map((a) => signSeen(a, x)) };
    }
    if (t.kind === 'rays') { const got = nameOf(t.rays); return { ok: got === t.target, code: 'E_RAYS', got, target: t.target }; }
    if (t.kind === 'prism') {
      if (t.mode === 'choose') {
        const filters = t.choice === 'yok' ? [] : [t.choice], got = passes(t.lamp, filters), ok = got.join() === t.want.join();
        return { ok, lamp: t.lamp, filters, got, want: t.want, code: got.length === 3 ? 'E_WHITE' : 'E_FILTER' };
      }
      // Fazla dokunulan renk fenerde yoksa prizmadan ya da camdan renk beklenmiştir.
      const want = passes(t.lamp, t.filters), got = BASIC.filter((_, i) => t.on.includes(i)), extra = got.filter((c) => !want.includes(c));
      const seenOk = got.join() === want.join(), source = t.gap ? stopAt(t.lamp, t.gap) : null, ok = seenOk && (!source || t.why === source);
      const code = seenOk ? 'E_WHERE' : extra.some((c) => !passes(t.lamp, []).includes(c)) ? 'E_PRISM_ADDS' : t.filters.length ? 'E_FILTER' : 'E_WHITE';
      return { ok, lamp: t.lamp, filters: t.filters, got, want, code, seenOk, gap: t.gap || null, source };
    }
    if (t.kind === 'window') return { ok: fits(t, t.choice), mode: t.mode, lamp: lampOf(t), glasses: t.panes.map((_, i) => glassOf(t, i)), code: 'E_WINDOW' };
    if (t.kind === 'test') return { ok: fits(t, t.choice), ask: t.ask, lamp: 'beyaz', a: t.a, b: { ...t.choice }, code: 'E_FAIR' };
    if (t.kind === 'claim') { const c = t.choice; return { ok: fits(t, c), lamp: c.l, surface: c.s, got: nameOf(look(c.s, c.l)), guess: c.p, broke: CLAIMS[t.claim](t.x, c.s, c.l), code: 'E_CLAIM' }; }
    if (t.kind === 'race') return { ok: t.order.every((v, i) => v === ranking(t)[i]), lamp: 'beyaz', order: t.order.slice(), code: 'E_ORDER' };
    if (t.kind === 'camp') return { ok: fits(t, t.choice), mode: t.mode, lamp: lampOf(t), covers: t.items.map((_, i) => coverOf(t, i)), code: 'E_HEAT' };
    const ok = correctOption(t, t.choice), x = t.choice;
    if (t.kind === 'lamp') { const row = t.stones.findIndex((c) => seen(c, x) === (c === t.hide)); return { ok, lamp: x, row, surface: t.stones[row], code: 'E_ONE_LAMP' }; }
    return { ok, lamp: t.lamp, surface: x, code: 'E_ABSORB' };
  }
  const answerOf = (t) => (t.kind === 'race' ? t.order.join('') : PICK.includes(t.kind) ? freeKeys(t).map((k) => t.choice[k]).join('.') : t.kind === 'path' ? t.picks.filter((c) => c !== null).map((c, r) => t.rows[r][c]).join('.') : t.kind === 'rays' ? t.rays.join('') : t.mode === 'planks' ? BASIC.filter((_, i) => t.on.includes(i)).join('.') + (t.why ? '+' + t.why : '') : t.mode === 'choose' ? t.lamp + '.' + t.choice : t.picks ? t.picks.join('.') : t.choice);

  // Transfer turu: üç kalas geçidi üç ayrı durumdur. 'same' her turda vardır: "renkli fener → hiçbiri" kestirmesi
  // hiçbir turu geçemez. Öbür iki yeri white/glass/lamp paylaşır; açıkta kalan sonraki turda mutlaka gelir.
  function cases(s) {
    const rest = shuffle(s, CASES.filter((c) => c !== 'same'));
    if (s.spare && rest[2] === s.spare) [rest[0], rest[2]] = [rest[2], rest[0]];
    s.spare = rest[2]; return shuffle(s, ['same', rest[0], rest[1]]);
  }
  // Asıl geçitten hemen sonra onun tekrarları gelir: aynı iş, yeni renkler; giriş kartı ve koçluk yok.
  const addRound = (s) => {
    const deck = level(s).plan.some(([, o]) => o.mode === 'double') ? cases(s) : [];
    for (const [k, o] of level(s).plan) {
      const own = { ...o, rep: 0, ...(o.mode === 'double' ? { cas: deck.shift() } : null) };
      s.tasks.push(build(s, k, own, s.round > 1));
      for (let rep = 1; rep <= (o.rep || 0); rep++) s.tasks.push(build(s, k, { ...own, ...o.again, ...(o.mix ? { ask: o.mix[rep - 1] } : null), rep, intro: null, coach: false }, s.round > 1));
    }
  };
  function begin(s, li) {
    Object.assign(s, { li, ti: 0, tasks: [], done: false, round: 1, errs: [], report: null, result: null });
    addRound(s);
    s.intro = 0; enter(s); sit(s);
    ev(s, 'level_started', { phase: level(s).phase });
  }
  // Bir oturum: en çok on cevap. Yanlışlar ve ek geçitler de sayılır, sayaç bölümler arasında sürer.
  const SIT = 10;
  function sit(s) { if ((s.sat || 0) >= SIT && (s.step === 'gate' || s.step === 'intro')) s.step = 'rest'; }
  const enter = (s) => { s.step = task(s).intro && !task(s).tries ? 'intro' : 'gate'; };
  // Bir zıplama: taş isteneni sağlıyorsa taşır (son sırada geçit aşılır), sağlamıyorsa yumuşakça çöker.
  function hop(s, r, c) {
    const t = task(s), surface = t.rows[r][c], out = { row: r, col: c, surface, lamp: t.lamps[r], want: t.want[r] };
    if (!safe(t, r, surface)) return settle(s, { ...out, ok: false, code: t.sneak ? 'E_CLOAK' : surface === 'siyah' ? 'E_BLACK' : 'E_KEEPS_COLOR' });
    t.picks[r] = c;
    if (r + 1 < t.rows.length) { s.result = { ...out, ok: true, hop: true }; return; }
    settle(s, { ...out, ok: true });
  }
  function light(s) { settle(s, judge(task(s))); }
  function settle(s, r) {
    const t = task(s); t.tries += 1; s.sat = (s.sat || 0) + 1;
    ev(s, 'attempt', { taskId: t.id, stepId: t.kind, correct: r.ok, errorCode: r.ok ? null : r.code, hintLevel: t.hinted, response: answerOf(t) });
    if (r.ok) { if (t.kind === 'window' && t.moves > moveLimit(t) && !(t.mode === 'photo' && t.tries === 1)) t.over = true; t.fail = null; s.step = 'crossed'; s.result = r; s.lanterns += 1; return; }
    s.errs.push(r.code); s.step = 'missed'; s.result = r; t.fail = r; t.slip = true;
  }
  // Yanlıştan sonra karanlık sahne cevabı göstermiş olur: bağımsız bölümde aynı konudan yeni bir geçit gelir,
  // öbürlerinde seçimler silinir ve taşların yeri karışır.
  function back(s) {
    const t = task(s); s.step = 'gate'; s.result = null;
    // Kampta aynı bulmaca bir kez daha denenir; çözülse de yanılmış sayılır ve ardından benzeri gelir.
    if (t.kind === 'camp' && !t.second && (level(s).strict || t.rep)) { t.second = true; t.choice = {}; t.moves = 0; t.fail = null; t.id = `${t.id}~2`; }
    else if (level(s).strict || t.rep) { const miss = (t.miss || 0) + 1; s.tasks[s.ti] = { ...similar(s, t), miss, owe: !!level(s).streak || miss > 1 }; }
    else if (t.kind === 'path') { const r = t.picks.indexOf(null); t.rows[r] = shuffle(s, t.rows[r]); } // geçilen sıralar kalır
    else if (ROWS.includes(t.kind)) t.picks = t.picks.map(() => null);
    else if (t.kind === 'rays') t.rays = [null, null, null];
    else if (t.mode === 'planks') { t.on = []; t.none = false; t.why = null; }
    else { t.choice = null; if (t.stones) t.stones = shuffle(s, t.stones); if (t.kind !== 'prism') t.options = shuffle(s, t.options); }
    if (!(level(s).strict || t.rep)) { t.id = `${t.id.split('~')[0]}~${t.tries}`; t.fail = null; }
    sit(s);
  }
  // Bir geçidin doğru cevabı: yeniden gelen geçitte az önce gösterilen cevap yinelenmez.
  function answerKey(t) {
    if (t.kind === 'path') return t.rows.map((row, r) => t.lamps[r] + row.findIndex((c) => safe(t, r, c))).join();
    if (PICK.includes(t.kind)) return JSON.stringify(solutions(t));
    if (t.kind === 'race') return ranking(t).map((i) => t.pots[i].cover + t.pots[i].lamp).join();
    if (ROWS.includes(t.kind)) return t.rows.map((row) => row.options.find((x) => rowOk(t.kind, row, x))).join();
    if (t.kind === 'rays') return t.target;
    if (t.mode === 'planks') return passes(t.lamp, t.filters).join() + (t.gap ? stopAt(t.lamp, t.gap) : '');
    if (t.mode === 'choose') return (t.lamps || []).flatMap((l) => t.options.filter((g) => correctOption({ ...t, lamp: l }, g)).map((g) => l + g)).join();
    return t.options.filter((x) => correctOption(t, x)).join();
  }
  // Kaçırılan geçit aynı durumun başka cevaplı benzeriyle geri gelir; temiz geçitler biter.
  // Aynı yerde yeniden yanılana (vitrin ve kampta ilk yanılgıdan sonra) üst üste iki temiz çözüm gerekir.
  // Hiçbir kalasın yanmadığı iki durumun cevabı renk değişse de aynıdır ("hiçbiri + cam" ya da "+ fener"):
  // yenisi öbürüdür. 'white' ve 'same' durumunda cevap camın rengidir; durum kalır, renk değişir (öğrenilmeden kaçılmaz).
  function similar(s, t) { let next, n = 0; const opt = () => (t.cas === 'glass' || t.cas === 'lamp' ? { ...t.opt, cas: t.cas === 'glass' ? 'lamp' : 'glass' } : t.opt); do next = build(s, t.kind, opt(), true); while (++n < 200 && (next.key === t.key || answerKey(next) === answerKey(t))); return { ...next, again: true }; }
  function tally(s) {
    // Rapor bütün turları sayar (hata sonrası temiz tur ustalık vermez); geçiş şartı yalnız son tura bakar.
    const lv = level(s), list = s.tasks, round = lv.strict ? s.tasks.slice(-size(lv)) : s.tasks;
    const count = {}; for (const e of s.errs) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    const repair = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
    // Rapor notu ile "Tekrar çalış" düğmesi aynı bölümü göstersin.
    return { total: list.length, first: list.filter((t) => !t.slip && !t.hinted && !t.again).length, clean: round.filter((t) => !t.slip).length, of: round.length, need: lv.strict ? round.length : 0, repair, code: s.errs.find((e) => ERROR_TO_LEVEL[e] === repair) || null };
  }
  function finish(s) {
    const lv = level(s), r = tally(s);
    if (lv.strict && r.clean < r.of) { s.step = 'round'; s.result = null; s.report = r; return; }
    s.step = 'report'; s.result = null; s.report = r;
    if (lv.strict && r.first === r.total) s.mastered[lv.id] = true;
    s.completed[lv.id] = { first: r.first, total: r.total }; s.unlocked = Math.max(s.unlocked, Math.min(s.li + 1, LEVELS.length - 1));
    if (!lv.strict) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: r.total, tasksCorrect: r.total, tasksIndependentCorrect: lv.strict ? r.first : 0 });
    if (s.li === LEVELS.length - 1) s.done = true;
  }
  function init(seed) { const s = { v: 7, sat: 0, seed, rs: Math.imul(seed, 2654435761) >>> 0, events: [], usedKeys: [], shapes: [], unlocked: 0, mastered: {}, completed: {}, lanterns: 0 }; begin(s, 0); return s; }

  // Eski sürüm kaydı: açılan bölümler, ustalık ve fenerler korunur; yalnız yarım kalan iş baştan başlar.
  function upgrade(old, seed) {
    if (!old || !(old.v < 7) || !Number.isInteger(old.unlocked)) return null;
    const s = init(seed);
    s.unlocked = Math.max(0, Math.min(LEVELS.length - 1, old.unlocked)); s.mastered = { ...old.mastered }; s.completed = { ...old.completed }; s.lanterns = old.lanterns || 0;
    if (old.blooms) s.blooms = old.blooms.slice();
    if (LEVELS[old.li] && old.li > 0 && old.li <= s.unlocked) { s.events = []; begin(s, old.li); }
    if (old.done) s.unlocked = Math.max(s.unlocked, Math.min(LEVELS.length - 1, (old.li || 0) + 1));
    return s;
  }

  // Yeni bölümler eklenmeden biten kayıt: kazanılanlar kalır, oyun yeni bölümle sürer.
  function adopt(s) { if (s.done && s.li < LEVELS.length - 1) { s.done = false; s.unlocked = Math.max(s.unlocked, s.li + 1); } return s; }

  const INTRO = { window: 2, camp: 2, test: 2, claim: 2, race: 2, white: 2, red: 3, rays: 2, prism: 2, ice: 2, sign: 2, sneak: 2, four: 1 };
  // Baykuş yalnız adı geçen geçitlerde durur.
  const owl = (t) => !!t.sneak || t.kind === 'sign' || t.kind === 'claim' || (t.kind === 'lamp' && !!t.hide);
  // Bu tur tutacak mı: son geçitten sonraki düğme buna göre adlandırılır.
  const enough = (s) => !level(s).strict || s.tasks.slice(-size(level(s))).every((t) => !t.slip);
  // Masada nesne seçimi: prizmada 'glass', buzda 'cloth', taş yolunda 'lamp'.
  const optType = (t) => (t.kind === 'ice' ? 'cloth' : t.kind === 'prism' ? 'glass' : 'lamp');
  // Masa geçitlerinde seçim nesnenin üstünde yapılır: hangi nesne, hangi eylemler. Cevap kuralı burada değişmez.
  function objects(t) {
    if (ROWS.includes(t.kind)) return t.rows.map((row, r) => ({ key: `row-${r}`, row: r, value: t.picks[r],
      spots: (t.kind === 'clue' ? [0, 1, 2] : [0, 1, 't']).map((i) => `name-${r}-${i}`),
      picks: row.options.map((x) => ({ id: `pick-${r}-${x}`, value: x })) }));
    if (t.kind === 'rays') return t.rays.map((v, i) => ({ key: `ray-${i}`, ray: i, value: v, spots: ['name-stone'], next: `ray-${i}-${v === 1 ? 0 : 1}` }));
    return [];
  }
  function actions(s) {
    const ids = [], t = task(s);
    if (s.step === 'intro') ids.push('next');
    if (s.step === 'gate') {
      if (t.kind === 'path') { const r = t.picks.indexOf(null); t.rows[r].forEach((_, c) => ids.push(`stone-${r}-${c}`)); }
      else if (ROWS.includes(t.kind)) t.rows.forEach((row, r) => row.options.forEach((x) => ids.push(`pick-${r}-${x}`)));
      else if (t.kind === 'rays') [0, 1, 2].forEach((i) => ids.push(`ray-${i}-1`, `ray-${i}-0`));
      else if (t.kind === 'race') t.pots.forEach((_, i) => ids.push('pot-' + i));
      else if (PICK.includes(t.kind)) freeKeys(t).forEach((k) => choices(t, k).forEach((v) => ids.push(`${k}-${v}`)));
      else if (t.mode === 'planks') { BASIC.forEach((_, i) => ids.push('plank-' + i)); ids.push('plank-none'); if (t.gap) ids.push('gap-lamp', 'gap-glass', 'gap-prism'); }
      else { if (t.mode === 'choose' && t.lamps.length > 1) t.lamps.forEach((x) => ids.push('source-' + x)); t.options.forEach((x) => ids.push(`${optType(t)}-${x}`)); }
      if (ready(t)) ids.push('submit');
      if (t.hinted < level(s).hints && !(t.rep > 1)) ids.push('hint'); // tekrarlarda yardım azalır
    }
    if (s.step === 'missed') ids.push('retry');
    if (s.step === 'crossed') ids.push('run');
    if (s.step === 'stopped') ids.push('more');
    if (s.step === 'rest') ids.push('resume');
    if (s.step === 'round') { ids.push('more', 'stop'); if (s.report.repair && s.report.repair !== level(s).id) ids.push('repair'); }
    if (s.step === 'report') { if (s.li + 1 < LEVELS.length) ids.push('onward'); if (s.report.repair && s.report.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  const toggle = (a, x) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
  function apply(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s); s.events = [];
    if (k === 'listen') return;
    if (k === 'next') { s.intro += 1; if (s.intro >= INTRO[t.intro]) { s.step = 'gate'; s.intro = 0; } }
    else if (k === 'pot') t.order = toggle(t.order, +x);
    else if (PICK.includes(t.kind) && k !== 'level' && y === undefined && x !== undefined) {
      if (t.choice[k] !== x) { if (t.kind === 'camp' && k[0] === 'c') for (const o of Object.keys(t.choice)) if (o[0] === 'c' && t.choice[o] === x) delete t.choice[o]; t.choice[k] = x; t.moves += 1; }
    }
    else if (k === 'stone') { if (s.step === 'gate' && t.picks[+x] === null) hop(s, +x, +y); }
    else if (k === 'pick') t.picks[+x] = y;
    else if (k === 'ray') t.rays[+x] = +y;
    else if (k === 'plank') { if (x === 'none') { t.none = !t.none; t.on = []; } else { t.on = toggle(t.on, +x); t.none = false; } }
    else if (k === 'gap') t.why = x;
    else if (k === 'source') t.lamp = x;
    else if (k === 'lamp' || k === 'cloth' || k === 'glass') t.choice = x;
    else if (k === 'submit') light(s);
    else if (k === 'hint') { t.hinted += 1; ev(s, 'hint_used', { taskId: t.id, hintLevel: t.hinted }); }
    else if (k === 'retry') back(s);
    else if (k === 'run') {
      s.result = null;
      if (t.over || t.second || (t.owe && !t.slip)) {
        const miss = t.second ? (t.miss || 0) + 1 : t.miss;
        s.tasks[s.ti] = { ...similar(s, t), miss, owe: t.second ? !!level(s).streak || miss > 1 : !!(t.over && t.owe) }; s.step = 'gate'; sit(s);
      } else if (s.ti + 1 >= s.tasks.length) finish(s);
      else {
        s.ti += 1; s.intro = 0; enter(s); sit(s);
        // Uzun bölümde dengeli bir ara da vardır (en az beş cevaptan sonra).
        if ((s.sat || 0) >= SIT / 2 && sittings(size(level(s))).includes(s.ti % size(level(s)))) s.step = 'rest';
      }
    }
    else if (k === 'stop') s.step = 'stopped';
    else if (k === 'resume') { s.sat = 0; enter(s); }
    else if (k === 'more') { s.round += 1; s.report = null; addRound(s); s.ti += 1; s.step = 'gate'; sit(s); }
    else begin(s, k === 'onward' ? s.li + 1 : k === 'again' ? s.li : k === 'repair' ? LEVELS.findIndex((l) => l.id === s.report.repair) : +x);
  }
  function expected(s) {
    const t = task(s);
    if (s.step !== 'gate') return { intro: 'next', missed: 'retry', crossed: 'run', round: 'more', stopped: 'more', rest: 'resume', report: s.li + 1 < LEVELS.length ? 'onward' : 'again' }[s.step];
    if (t.kind === 'path') { const r = t.picks.indexOf(null); return `stone-${r}-${t.rows[r].findIndex((c) => safe(t, r, c))}`; }
    if (ROWS.includes(t.kind)) { const r = t.rows.findIndex((row, i) => t.picks[i] === null || !rowOk(t.kind, row, t.picks[i])); return r < 0 ? 'submit' : `pick-${r}-${t.rows[r].options.find((x) => rowOk(t.kind, t.rows[r], x))}`; }
    if (t.kind === 'rays') { const i = t.rays.findIndex((v, j) => v !== COLORS[t.target][j]); return i < 0 ? 'submit' : `ray-${i}-${COLORS[t.target][i]}`; }
    if (t.mode === 'planks') {
      const want = passes(t.lamp, t.filters), i = BASIC.findIndex((c, j) => want.includes(c) !== t.on.includes(j));
      if (i >= 0) return 'plank-' + i;
      if (!want.length && !t.none) return 'plank-none';
      return t.gap && t.why !== stopAt(t.lamp, t.gap) ? 'gap-' + stopAt(t.lamp, t.gap) : 'submit';
    }
    if (t.mode === 'choose') {
      if (t.lamp !== null && t.choice !== null && correctOption(t, t.choice)) return 'submit';
      const lamp = t.lamps.find((l) => t.options.some((g) => correctOption({ ...t, lamp: l }, g)));
      return t.lamp !== lamp ? 'source-' + lamp : 'glass-' + t.options.find((g) => correctOption(t, g));
    }
    if (t.kind === 'race') { const want = ranking(t), i = t.order.findIndex((v, j) => v !== want[j]); return i >= 0 ? 'pot-' + t.order[i] : t.order.length < want.length ? 'pot-' + want[t.order.length] : 'submit'; }
    if (PICK.includes(t.kind)) {
      const keys = freeKeys(t), all = solutions(t), goal = all.find((ch) => keys.every((k) => !t.choice[k] || t.choice[k] === ch[k])) || all[0], k = keys.find((x) => t.choice[x] !== goal[x]);
      return k ? `${k}-${goal[k]}` : 'submit';
    }
    if (t.choice !== null && correctOption(t, t.choice)) return 'submit';
    return `${optType(t)}-${t.options.find((x) => correctOption(t, x))}`;
  }
  function solve(state) { const s = JSON.parse(JSON.stringify(state)), route = []; while (!s.done && route.length < 900) { const id = expected(s); if (!actions(s).some((a) => a.id === id)) throw new Error(`${level(s).id}: ${id}`); route.push(id); apply(s, { id }); } return route; }
  function tags(s, a) {
    const [k, x, y] = a.id.split('-'), t = task(s), tag = (n, ok) => [`K${n}:${ok ? 'follow' : 'violate'}`];
    if (k === 'stone') return tag(1, safe(t, +x, t.rows[+x][+y]));
    if (k === 'pick') return tag({ clue: 1, sign: 5 }[t.kind], rowOk(t.kind, t.rows[+x], y));
    if (k === 'plank') return tag(3, x === 'none' ? !passes(t.lamp, t.filters).length : passes(t.lamp, t.filters).includes(BASIC[+x]) !== t.on.includes(+x));
    if (k === 'gap') return tag(3, x === stopAt(t.lamp, t.gap));
    if (k === 'source') return tag(3, t.options.some((g) => correctOption({ ...t, lamp: x }, g)));
    if (k === 'pot') return tag(4, ranking(t)[t.order.length] === +x);
    if (PICK.includes(t.kind)) return freeKeys(t).includes(k) ? tag(t.kind === 'window' || t.kind === 'claim' ? 3 : 4, solutions(t).some((ch) => ch[k] === x)) : [];
    if (k === 'glass') return tag(3, correctOption(t, x));
    if (k === 'lamp' || k === 'cloth') return tag({ lamp: 1, ice: 4 }[t.kind], correctOption(t, x));
    if (k === 'ray') return tag(2, +y === COLORS[t.target][+x]);
    return [];
  }
  window.GAME_RULES = {
    upgrade, adopt, size, through, CASES, SHAPES, COVERS, heat, mercury, sittings, freeKeys, choices, lampOf, glassOf, coverOf, fits, solutions, moveLimit, LABS, warmth, ranking, DIST, blind, SIT, answerKey, LEVELS, ERROR_TO_LEVEL, COLORS, BASIC, passes, stopAt, INTRO, ROWS, owl, enough, rowOk, safe, signSeen, objects, look, seen, nameOf, amount, init, actions, apply, level, task, judge, ready, expected, solve, tags, optType,
    step: (s) => ({ kind: s.step === 'gate' ? task(s).kind : s.step }),
    phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'report' ? 0.97 : s.ti / s.tasks.length)) / LEVELS.length)),
    structureWitness: () => ({ version: 1, fill: 1, routes: [1, 2, 3].map((seed) => ({ seed, actions: solve(init(seed)) })) }),
    goodActions: (s) => new Set([expected(s)]),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; begin(s, i); return true; },
  };
})();
