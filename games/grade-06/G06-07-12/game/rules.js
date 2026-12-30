// Mini Oyun Stüdyosu (G06-07-12) — saf kurallar ve küçük oyunun benzetimi. DOM yok, saat yok, rastgelelik yok.
// Çocuk bir mini oyunun kurallarını (olay + eylem + koşul + döngü), sesini ve sahne şeridini onarır.
// "Teslim et": müşteri oyunu gerçek bir çocuk gibi oynar (iyi ve kötü anlarda, birkaç kez, gerekmediğinde de dokunur).
// Her oynayışın bütün davranışı istenen oyunla adım adım karşılaştırılır; blokların metnine bakılmaz.
(() => {
  'use strict';
  const GROUND = 440, TILE = 60, SPEED = 5, VY = -17, G = 1.25, HW = 46, HH = 66, MAXSTEP = 420;
  const HATS = ['hat_fn', 'hat_flag', 'hat_start', 'hat_tap', 'hat_star', 'hat_wall', 'hat_stomp', 'hat_bump', 'hat_always'];
  const BOXES = ['repeat', 'if_ground', 'if_air', 'if_score3', 'if_score1', 'if_all'];
  const LEAVES = ['jump', 'turn', 'score', 'remove_star', 'open_door', 'plank', 'squash', 'push', 'sound_boing', 'sound_pling', 'call', 'ask_photo', 'ask_place', 'ask_contacts', 'save_nick'];
  const KINDS = [...LEAVES, ...BOXES];
  const MAX_BLOCKS = 8, TIMES = [2, 3, 4, 5, 6];
  const b = (k, body, n) => ({ k, ...(k === 'repeat' ? { n: n || 2 } : {}), ...(BOXES.includes(k) ? { body: body || [] } : {}) });

  // ------------------------------------------------------------ görevler
  // plans: müşterinin oynayışları. x: kahramanın konumuna göre dokunuş, after: ondan kaç adım sonra bir daha (havada),
  // n: adım numarasına göre, every: düzenli aralıkla, pass: yandan bir kez çarptıktan sonra. İlk plan "doğru oynayış"tır.
  // wish: istenen davranışı veren programlar (hepsinden biriyle birebir aynı davranan program kabul edilir).
  // deco: istenen olayın üstüne ses eklemek serbest; null ise ses görevin kendisidir.
  // skill: aynı beceriyi çalıştıran görevler (ilk görev + tekrarları). sol: doğru yol.
  const jumpPlans = (x) => [{ x }, {}, { x, after: [5, 11] }, { n: [2, 3, 20, 21, 50, 90] }, { every: 9 }];
  const idlePlans = (first) => [first, {}, { n: [1, 2, 3, 30, 31, 60] }, { every: 9 }];
  const foePlans = (xs) => [{ x: xs, pass: 1 }, { x: xs }, {}, { n: [2, 40, 41, 90, 150] }];
  const rep = (k, n) => [b('repeat', [b(k)], n)];
  const jump = () => [b('jump')];
  const collect = (...more) => [b('score'), b('remove_star'), ...more];
  const COINS = (xs) => xs.map((x) => [x, 412]);
  // ---- beceri kalıpları: her tekrar aynı kalıbı yeni müşteri, sahne ve sayıyla kurar
  const hop = (cust, crates, start, sol) => ({
    type: 'code', skill: 'zipla', cust, hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['jump', 'turn', 'sound_boing', 'sound_pling'],
    start, scene: { hero: 60, crates, door: 880, open: true }, plans: jumpPlans(crates.map((c) => c - 65)), show: 0, needsTap: true, deco: 'hat_tap', wish: [{ hat_tap: jump() }], sol,
  });
  const sockGuard = (cust, sock, start, sol) => ({
    type: 'code', skill: 'corap', cust, hats: ['hat_start', 'hat_wall', 'hat_always'], palette: ['turn', 'jump', 'sound_boing', 'sound_pling'],
    start, scene: { sock }, plans: idlePlans({ n: [40, 110] }), show: 0, deco: 'hat_wall',
    wish: [{ hat_wall: [b('turn')] }, { hat_start: [b('turn')], hat_wall: [b('turn')] }], sol,
  });
  const bridge = (cust, n, x, start, sol) => ({
    type: 'code', skill: 'kopru', cust, hats: ['hat_start', 'hat_tap', Object.keys(start).includes('hat_tap') ? 'hat_always' : 'hat_star'], palette: ['repeat', 'plank', 'jump', 'sound_boing'],
    start, scene: { hero: 60, gap: { x, w: n * TILE }, door: 880, open: true }, plans: idlePlans({ x: [200, 600] }), show: 0, deco: 'hat_start', wish: [{ hat_start: rep('plank', n) }], sol,
  });
  // koşullu kutlama: pling yalnız istenen yıldızda
  const cheerAt = (cust, at, xs) => ({
    type: 'code', skill: 'ilkyildiz', cust, hats: ['hat_start', 'hat_star', 'hat_always'], palette: ['if_score1', 'if_score3', 'sound_pling'], plingAt: at,
    start: { hat_star: collect(b('sound_pling')) }, scene: { hero: 60, stars: COINS(xs), door: 880, open: true, hud: true }, plans: idlePlans({ x: [180] }), show: 0, deco: null,
    wish: [{ hat_star: collect(b(`if_score${at}`, [b('sound_pling')])) }], sol: ['sel-hat_star.2', 'del', `add-if_score${at}`, 'add-sound_pling'],
  });
  const ground = (cust, crates, start, sol) => ({
    type: 'code', skill: 'uzay', cust, hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['if_ground', 'if_air', 'jump'],
    start, scene: { hero: 60, crates, door: 880, open: true }, plans: jumpPlans(crates.map((c) => c - 65)), show: 2, needsTap: true, deco: 'hat_tap',
    wish: [{ hat_tap: [b('if_ground', jump())] }], sol,
  });
  const gate = (cust, at, xs, start) => ({
    type: 'code', skill: 'kapi', cust, hats: ['hat_start', 'hat_star', 'hat_always'], palette: ['if_score3', 'if_score1', 'open_door'], doorAt: at,
    start: { hat_star: start }, scene: { hero: 60, stars: COINS(xs), door: 880, open: false, hud: true }, plans: idlePlans({ x: [200] }), show: 0, deco: 'hat_star',
    wish: [{ hat_star: collect(b(`if_score${at}`, [b('open_door')])) }, { hat_star: collect(), hat_always: [b(`if_score${at}`, [b('open_door')])] }],
    sol: ['sel-hat_star.2', 'del', `add-if_score${at}`, 'add-open_door'],
  });
  const trim = (cust, clip) => ({ type: 'trim', skill: 'ses', cust, clip, sol: [`bas-${clip.indexOf('boing')}`, `son-${clip.lastIndexOf('boing') + 1}`] });
  const movie = (cust, frames, order, sol) => ({ type: 'film', skill: 'film', cust, frames, order, sol });
  // düşman: üstüne basınca ezilir, yandan çarpınca geri iter
  const foe = (cust, enemies, start, sol) => ({
    type: 'code', skill: 'ezme', cust, hats: ['hat_stomp', 'hat_bump', 'hat_always'], palette: ['squash', 'push', 'jump', 'sound_boing'], needsTap: true,
    start, scene: { hero: 60, enemies, door: 900, open: true, tapJump: true }, plans: foePlans(enemies.map((e) => e - 118)), show: 0, deco: 'hat_stomp',
    wish: [{ hat_stomp: [b('squash')], hat_bump: [b('push')] }, { hat_stomp: [b('squash'), b('jump')], hat_bump: [b('push')] }], sol,
  });
  // kendi oyunun: kahraman, hedef ve sahne seçilir, kurallar yazılır; müşteri kurulan oyunu oynar
  const make = (cust, wants, sol) => ({ type: 'build', skill: 'kur', cust, hats: ['hat_tap', 'hat_star'], palette: ['jump', 'score', 'remove_star', ...(wants.pling ? ['sound_pling'] : []), ...(wants.goal === 'stars' ? ['open_door', 'if_all'] : [])], start: {}, wants, sol });
  // Duyguyla gelen sipariş: tasarımı çocuk yapar; yargı oyunun ölçülebilir özelliklerine bakar (en az kaç zıplamayla bitiyor, kaç yıldız var).
  const feel = (cust, feeling, want, sol) => ({ type: 'build', skill: 'hal', cust, hats: ['hat_tap', 'hat_star'], palette: ['jump', 'score', 'remove_star', 'open_door', 'if_all'], start: {}, wants: { free: true, feeling, ...want }, sol });
  // oyuncu testi: hazır bir bölüm, art arda hızlı basamayan oyuncular; tek bir eşyanın yeri değiştirilir
  const trial = (cust, items, testers, move) => ({ type: 'test', skill: 'oyuncu', cust, items, testers, hats: ['hat_tap'], prog: { hat_tap: [b('jump')] }, sol: [`yer-${move[0]}`, `yer-${move[1]}`] });
  // oyun kartı: kartta bir satır oyunu yanlış anlatır; yeni oyuncu karta uyunca takılır
  const card = (cust, [crates, stars, high, open, line, value]) => ({
    type: 'card', skill: 'kart', cust, hats: ['hat_tap', 'hat_star'],
    prog: { hat_tap: [b('jump')], hat_star: [b('score'), b('remove_star'), ...(open ? [] : [b('if_all', [b('open_door')])])] },
    scene: { hero: 60, crates, stars: stars.map((x) => [x, high ? 312 : 412]), door: 880, open, hud: true }, wrong: [line, value],
  });
  // [kutular, yıldızlar, havada mı, kapı açık mı, yanlış satır, yanlış değeri]
  const CARDS = [
    [[300], [580], true, false, 'yildiz', 'yer'], [[300, 580], [440], false, true, 'kutu', '1'], [[580], [300], true, false, 'kapi', 'acik'],
    [[440, 580], [300, 720], false, true, 'yildiz', 'hava'], [[300, 720], [580], true, false, 'kutu', '1'], [[720], [300, 440], true, false, 'yildiz', 'yer'],
    [[440, 720], [300], true, false, 'kapi', 'acik'], [[300, 440, 580], [720], false, true, 'kutu', '2'], [[440, 580], [300], false, true, 'yildiz', 'hava'],
  ];
  // ---- kendi bloğun: aynı dans birkaç olayda istenir; blok hakkı kopyalamaya yetmez, tek yerde tarif edilip çağrılır
  const DANCE_HATS = ['hat_fn', 'hat_start', 'hat_flag', 'hat_tap'];
  const EVENTS = ['hat_start', 'hat_flag', 'hat_tap'];
  const dance = (cust, cap, start, want, posts, sol) => ({
    type: 'code', events: true, skill: 'dans', cust, hats: DANCE_HATS, palette: ['jump', 'sound_pling', 'sound_boing', 'call'], cap,
    start: Object.fromEntries(Object.entries(start).map(([h, l]) => [h, l.map((k) => b(k))])), want, scene: { hero: 60, posts, door: 900, open: true },
    plans: [{ x: [200, 470, 740] }], show: 0, deco: null, sol,
  });
  /** Dansı bloğa yazıp istenen olaylarda çağıran yol. */
  const danceSol = (moves, events) => ['sel-hat_fn', ...moves.map((k) => `add-${k}`), ...events.flatMap((h) => [`sel-${h}`, 'add-call'])];
  // ---- Robi'nin önerisi: uydurma bir yardımcının (yapay zekâ servisi değildir) satırları denenir, damgalanır
  // satır yazımı: 'olay:iş[:koşul]' (koşul g yerdeyse, a havadaysa, s puan 3 ise)
  const SHORT = { start: 'hat_start', tap: 'hat_tap', star: 'hat_star', g: 'if_ground', a: 'if_air', s: 'if_score3' };
  const row = (x) => { const [hat, k, cond] = x.split(':'); return { hat: SHORT[hat], k, cond: cond ? SHORT[cond] : null }; };
  const CONDS = [null, 'if_ground', 'if_air', 'if_score3'], ROW_HATS = ['hat_start', 'hat_tap', 'hat_star'];
  /** Satırları istenen hale getiren dokunuşlar: olayı düzelt, fazlayı sil, koşulu ayarla, sıraya koy. */
  function reviewSol(lines, want) {
    const work = lines.map((l) => ({ ...l, to: null })), out = [];
    const used = new Set();
    for (const exact of [true, false]) want.forEach((w, wi) => {
      if (used.has(wi)) return;
      const l = work.find((x) => x.to === null && x.k === w.k && (!exact || x.hat === w.hat));
      if (l) { l.to = wi; used.add(wi); }
    });
    const press = (i, id) => out.push(`satir-${i}`, id);
    work.forEach((l, i) => {
      if (l.to === null) return;
      const w = want[l.to], h = (ROW_HATS.indexOf(w.hat) - ROW_HATS.indexOf(l.hat) + 3) % 3, c = (CONDS.indexOf(w.cond) - CONDS.indexOf(l.cond) + 4) % 4;
      if (h + c) out.push(`satir-${i}`, ...Array(h).fill('olay'), ...Array(c).fill('kosul'));
    });
    for (let i = work.length - 1; i >= 0; i--) if (work[i].to === null) { press(i, 'sil'); work.splice(i, 1); }
    for (let n = 0; n < work.length; n++) for (let i = 1; i < work.length; i++) if (work[i].to < work[i - 1].to) { press(i, 'yukari'); [work[i - 1], work[i]] = [work[i], work[i - 1]]; }
    // zaten seçili satıra yeniden dokunulmaz
    let sel = null;
    return out.filter((id) => {
      if (id.startsWith('satir-')) { const i = Number(id.slice(6)); if (i === sel) return false; sel = i; }
      else if (id === 'sil') sel = null; else if (id === 'yukari') sel--;
      return true;
    });
  }
  const review = (cust, lines, want) => {
    const door = want.some((x) => x.includes(':open_door'));
    const stars = door ? [[220, 412], [500, 412], [790, 412]] : [[240, 412], [780, 412]];
    const t = { type: 'review', skill: 'oneri', cust, hats: ROW_HATS, scene: { hero: 60, door: 880, open: !door, hud: true, stars, crates: [360, 630] }, show: 0, deco: null };
    t.lines = lines.map(row); t.want = want.map(row); t.sol = reviewSol(t.lines, t.want);
    return t;
  };
  const COLLECT = ['score', 'remove_star'], GROUNDED = ['if_ground', 'jump'];
  // ---- tanıyıcı: makine, albümdeki fotoğraflardan en çok benzediğine bakar (biçim, sap, renk)
  const ITEMS = {
    elmaK: ['yuvarlak', 'saplı', 'kırmızı'], elmaY: ['yuvarlak', 'saplı', 'yeşil'], elmaS: ['yuvarlak', 'saplı', 'sarı'], domates: ['yuvarlak', 'çanaklı', 'kırmızı'],
    topK: ['yuvarlak', 'sapsız', 'kırmızı'], armutY: ['armut', 'saplı', 'yeşil'], armutS: ['armut', 'saplı', 'sarı'], topY: ['yuvarlak', 'sapsız', 'yeşil'],
    // albüme konamayan, teslimde ilk kez görülen dört ürün
    domatesY: ['yuvarlak', 'çanaklı', 'yeşil'], domatesS: ['yuvarlak', 'çanaklı', 'sarı'], armutK: ['armut', 'saplı', 'kırmızı'], topS: ['yuvarlak', 'sapsız', 'sarı'],
  };
  const CHOICES = Object.keys(ITEMS).slice(0, 8);
  const TARGETS = {
    elma: ['elmaK', 'elmaY', 'elmaS'], armut: ['armutY', 'armutS', 'armutK'], meyve: ['elmaK', 'elmaY', 'elmaS', 'domates', 'armutY', 'armutS', 'domatesY', 'domatesS', 'armutK'],
    kirmizi: ['elmaK', 'domates', 'topK', 'armutK'], top: ['topK', 'topY', 'topS'],
  };
  const ALBUM = 4;
  function trainSol(start, to) {
    const out = [], press = (id, n) => { for (let i = 0; i < n; i++) out.push(`ornek-${id}`); };
    const at = (v) => ['', 'evet', 'hayir'].indexOf(v || '');
    // önce çıkarılacaklar ve değişecekler, sonra eklenecekler (albüm dört fotoğraf alır)
    for (const id of CHOICES) if (start[id] && to[id] !== start[id]) press(id, (at(to[id]) - at(start[id]) + 3) % 3);
    for (const id of CHOICES) if (!start[id] && to[id]) press(id, at(to[id]));
    return out;
  }
  const train = (cust, target, start, to) => ({ type: 'train', skill: 'tani', cust, target, start, to, sol: trainSol(start, to) });
  const RULES_SOL = ['sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star'];
  const BOTH = ['sel-hat_stomp', 'add-squash', 'sel-hat_bump', 'add-push'];
  const TASKS = {
    zipla: hop('rifki', [330, 640], {}, ['sel-hat_tap', 'add-jump']),
    zipla2: hop('nevin', [300, 500, 700], { hat_start: jump() }, ['sel-hat_start.0', 'del', 'sel-hat_tap', 'add-jump']),
    yildiz: {
      type: 'code', skill: 'yildiz', cust: 'nevin', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'jump', 'sound_pling'],
      start: { hat_tap: jump() }, scene: { hero: 60, stars: [[280, 412], [500, 330], [760, 412]], door: 880, open: true, hud: true }, plans: jumpPlans([420]), show: 0, deco: 'hat_star',
      wish: [{ hat_tap: jump(), hat_star: collect() }], sol: ['sel-hat_star', 'add-score', 'add-remove_star'],
    },
    koro: {
      type: 'code', skill: 'yildiz', cust: 'pitir', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'sound_pling', 'sound_boing'], every: true,
      start: { hat_star: collect(), hat_always: [b('sound_pling')] }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: true, hud: true }, plans: idlePlans({ x: [200, 620] }), show: 0, deco: null,
      wish: [{ hat_star: collect(b('sound_pling')) }], sol: ['sel-hat_always.0', 'del', 'sel-hat_star', 'add-sound_pling'],
    },
    corap: sockGuard('pitir', { x: 480, min: 250, max: 720 }, {}, ['sel-hat_wall', 'add-turn']),
    corap2: sockGuard('rifki', { x: 420, min: 300, max: 640 }, { hat_always: [b('turn')] }, ['sel-hat_always.0', 'del', 'sel-hat_wall', 'add-turn']),
    kopru: bridge('rifki', 4, 360, {}, ['sel-hat_start', 'add-repeat', 'times-4', 'add-plank']),
    gecKopru: bridge('pitir', 3, 420, { hat_tap: rep('plank', 2) }, ['sel-hat_tap.0', 'del', 'sel-hat_start', 'add-repeat', 'times-3', 'add-plank']),
    ilkyildiz: cheerAt('nevin', 1, [280, 500, 720]),
    ilkyildiz2: cheerAt('rifki', 3, [260, 460, 660]),
    ses: trim('pitir', ['sus', 'sus', 'sus', 'boing', 'boing', 'boing', 'sus', 'oksuruk', 'oksuruk', 'sus']),
    ses2: trim('nevin', ['oksuruk', 'sus', 'boing', 'boing', 'sus', 'sus', 'oksuruk', 'sus', 'sus', 'sus']),
    film: movie('nevin', ['f3', 'keci', 'f1', 'f4', 'f2'], ['f1', 'f2', 'f3', 'f4'], ['kare-1', 'kes', 'kare-1', 'sola', 'kare-3', 'sola', 'sola']),
    film2: movie('pitir', ['f2', 'f4', 'f1', 'nevin', 'f3'], ['f4', 'f3', 'f2', 'f1'], ['kare-3', 'kes', 'kare-1', 'sola', 'kare-3', 'sola', 'sola']),
    uzay: ground('pitir', [330, 640], { hat_tap: jump() }, ['sel-hat_tap.0', 'del', 'add-if_ground', 'add-jump']),
    uzay2: ground('rifki', [300, 520], { hat_tap: [b('if_air', jump())] }, ['sel-hat_tap.0', 'del', 'add-if_ground', 'add-jump']),
    kapi: gate('rifki', 3, [280, 500, 720], collect(b('open_door'))),
    kapi2: gate('nevin', 1, [320, 520, 700], collect(b('if_score3', [b('open_door')]))),
    kur: make('rifki', { hero: 'turp', goal: 'door', crates: 1, stars: 1 }, ['hero-turp', 'goal-door', 'tool-crate', 'slot-1', 'tool-star', 'slot-2', ...RULES_SOL]),
    kur2: make('nevin', { hero: 'sock', goal: 'stars', crates: 1, stars: 2, pling: true }, ['hero-sock', 'goal-stars', 'tool-star', 'slot-0', 'slot-3', 'tool-crate', 'slot-2', ...RULES_SOL, 'add-sound_pling', 'add-if_all', 'add-open_door']),
    kur3: feel('pitir', 'sikildim', { minJumps: 3 }, ['hero-turp', 'goal-door', 'tool-crate', 'slot-0', 'slot-1', 'slot-2', 'tool-star', 'slot-3', ...RULES_SOL]),
    kur4: feel('nevin', 'kardes', { maxJumps: 1, minStars: 3 }, ['hero-sock', 'goal-door', 'tool-star', 'slot-0', 'slot-1', 'slot-2', ...RULES_SOL]),
    test1: trial('rifki', ['crate', null, null, 'crate', 'crate', null], [40, 30], [4, 5]),
    test2: trial('nevin', [null, 'crate', 'crate', null, null, 'crate'], [44, 32], [1, 0]),
    test3: trial('pitir', [null, null, 'crate', 'crate', 'crate', null], [36, 28], [3, 0]),
    kart1: card('pitir', CARDS[0]),
    kart2: card('rifki', CARDS[1]),
    kart3: card('nevin', CARDS[2]),
    ezme: foe('pitir', [480], { hat_stomp: [b('push')], hat_bump: [b('squash')] }, ['sel-hat_stomp.0', 'del', 'sel-hat_bump.0', 'del', ...BOTH]),
    ezme2: foe('nevin', [360, 640], { hat_bump: [b('push')] }, ['sel-hat_stomp', 'add-squash']),
    ezme3: foe('rifki', [560], {}, BOTH),
    dans1: dance('paytak', 5, {}, { hat_start: ['jump', 'sound_pling'], hat_flag: ['jump', 'sound_pling'], hat_tap: ['jump', 'sound_pling'] }, [330, 620], danceSol(['jump', 'sound_pling'], EVENTS)),
    dans2: dance('paytak', 5, { hat_fn: ['jump', 'sound_boing'], hat_start: ['call'], hat_flag: ['call'], hat_tap: ['call'] },
      { hat_start: ['jump', 'sound_pling'], hat_flag: ['jump', 'sound_pling'], hat_tap: ['jump', 'sound_pling'] }, [300, 560], ['sel-hat_fn.1', 'del', 'add-sound_pling']),
    dans3: dance('paytak', 6, { hat_fn: ['sound_boing'] }, { hat_start: ['sound_boing'], hat_flag: ['jump', 'sound_boing', 'sound_pling'], hat_tap: ['jump', 'sound_boing', 'sound_pling'] }, [360, 640],
      ['sel-hat_fn.0', 'add-jump', 'add-sound_pling', 'sel-hat_start', 'add-sound_boing', 'sel-hat_flag', 'add-call', 'sel-hat_tap', 'add-call']),
    // planlı tekrarlar: yeni durum, doğru yanıtın yeri başka, yardım daha az
    dans4: dance('paytak', 6, {}, { hat_start: ['jump', 'sound_boing', 'sound_pling'], hat_flag: ['jump', 'sound_boing', 'sound_pling'], hat_tap: ['sound_pling'] }, [290, 500, 730],
      [...danceSol(['jump', 'sound_boing', 'sound_pling'], ['hat_start', 'hat_flag']), 'sel-hat_tap', 'add-sound_pling']),
    // karar çocukta: birinde kendi bloğu yer harcar, ötekinde yer açar (cümle bloktan söz etmez)
    dans5: dance('paytak', 5, {}, { hat_start: ['jump'], hat_flag: ['sound_pling', 'sound_boing'], hat_tap: ['jump', 'sound_pling'] }, [320, 640],
      ['sel-hat_start', 'add-jump', 'sel-hat_flag', 'add-sound_pling', 'add-sound_boing', 'sel-hat_tap', 'add-jump', 'add-sound_pling']),
    dans6: dance('paytak', 6, {}, { hat_start: ['jump'], hat_flag: ['jump', 'sound_pling', 'sound_boing'], hat_tap: ['jump', 'sound_pling', 'sound_boing'] }, [280, 540, 760],
      [...danceSol(['jump', 'sound_pling', 'sound_boing'], ['hat_flag', 'hat_tap']), 'sel-hat_start', 'add-jump']),
    oneri4: review('baykus', ['start:ask_place', 'star:remove_star', 'star:open_door:s', 'tap:jump:g', 'star:score'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:open_door:s']),
    oneri1: review('baykus', ['tap:jump:g', 'star:open_door:s', 'star:score', 'star:remove_star'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:open_door:s']),
    oneri2: review('baykus', ['start:sound_boing', 'tap:jump', 'star:score', 'tap:sound_pling', 'star:remove_star'], ['start:sound_boing', 'tap:jump:g', 'star:score', 'star:remove_star', 'star:sound_pling']),
    oneri3: review('baykus', ['start:ask_photo', 'tap:jump:g', 'star:score', 'tap:score', 'star:remove_star', 'star:save_nick'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:save_nick']),
    tani1: train('kirpi', 'armut', { elmaK: 'evet', armutY: 'hayir' }, { armutY: 'evet', topY: 'hayir' }),
    tani2: train('kirpi', 'meyve', { elmaK: 'evet', domates: 'hayir', topK: 'evet' }, { elmaK: 'evet', domates: 'evet', topK: 'hayir' }),
    tani3: train('kirpi', 'kirmizi', { elmaK: 'evet', elmaY: 'evet', armutS: 'hayir' }, { elmaK: 'evet', elmaY: 'hayir' }),
    tani4: train('kirpi', 'top', { elmaY: 'evet', topK: 'hayir' }, { domates: 'hayir', topK: 'evet' }),
  };
  // ---- yedek görevlerin yeni durumları
  const INTRUDERS = ['keci', 'sock', 'pitir', 'nevin'];
  function spareFilm(cust, n) {
    const back = n % 2 === 0, all = ['f1', 'f2', 'f3', 'f4'];
    // kısa (üç karelik) ve uzun hikâyeler; araya bir ya da iki yabancı kare
    const story = n % 4 < 2 ? all : n % 4 === 2 ? ['f1', 'f2', 'f3'] : ['f2', 'f3', 'f4'];
    const order = back ? [...story].reverse() : story;
    // karışık sıra: sıradaki yedek, aynı hikâyenin başka bir karışımını getirir
    const perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
    const mixes = perms(order).filter((x) => x.join() !== order.join());
    const extra = [INTRUDERS[(n - 1) % 4], ...(n % 3 === 0 ? [INTRUDERS[n % 4]] : [])];
    const build = (k) => { const f = [...mixes[k % mixes.length]]; extra.forEach((x, i) => f.splice((n + i * 2) % (f.length + 1), 0, x)); return f; };
    let k = 1 + Math.floor((n - 1) / 4) * 3 + n, frames = build(k);
    // planlı filmlerle aynı kareler gelmez
    while ([TASKS.film, TASKS.film2].some((x) => x.frames.join() === frames.join())) frames = build(++k);
    const out = movie(cust, frames, order, filmSol(frames, order));
    out.talk = 'filmY'; out.who = extra;
    out.story = back ? 'geri' : n % 4 < 2 ? 'ileri' : n % 4 === 2 ? 'cikis' : 'yildiz';
    return out;
  }
  /** Film için doğru yol: önce yabancıları kes, sonra kareleri sırasına taşı. */
  function filmSol(frames, order) {
    const f = [...frames], sol = [];
    for (let i = f.length - 1; i >= 0; i--) if (!order.includes(f[i])) { sol.push(`kare-${i}`, 'kes'); f.splice(i, 1); }
    for (let i = 0; i < order.length; i++) { let j = f.indexOf(order[i]); if (j === i) continue; sol.push(`kare-${j}`); for (; j > i; j--) { sol.push('sola'); [f[j - 1], f[j]] = [f[j], f[j - 1]]; } sol.push(`kare-${i}`); }
    return sol;
  }
  const KUR_VARS = [
    { hero: 'sock', goal: 'door', crates: 2, stars: 1 }, { hero: 'turp', goal: 'stars', crates: 1, stars: 3 }, { hero: 'sock', goal: 'stars', crates: 2, stars: 1 },
    { hero: 'turp', goal: 'door', crates: 1, stars: 2, pling: true }, { hero: 'sock', goal: 'door', crates: 1, stars: 0, high: 1 }, { hero: 'turp', goal: 'stars', crates: 1, stars: 1, pling: true },
    { hero: 'sock', goal: 'stars', crates: 0, stars: 2 }, { hero: 'turp', goal: 'door', crates: 3, stars: 1 },
  ];
  function buildSol(v) {
    const out = [`hero-${v.hero}`, `goal-${v.goal}`], free = [0, 1, 2, 3];
    const put = (tool, n) => { if (!n) return; out.push(`tool-${tool}`); for (let i = 0; i < n; i++) out.push(`slot-${free.shift()}`); };
    put('crate', v.crates); put('high', v.high || 0); put('star', v.stars);
    out.push('sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star');
    if (v.pling) out.push('add-sound_pling');
    if (v.goal === 'stars') out.push('add-if_all', 'add-open_door');
    return out;
  }
  const HAL_VARS = [
    ['anne', { maxJumps: 0, minStars: 3 }, ['hero-turp', 'goal-door', 'tool-star', 'slot-0', 'slot-1', 'slot-2', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
    ['usta', { minJumps: 3, minHigh: 1 }, ['hero-turp', 'goal-door', 'tool-crate', 'slot-0', 'slot-1', 'slot-2', 'tool-high', 'slot-3', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
    ['acele', { minJumps: 1, maxJumps: 1, minStars: 2 }, ['hero-sock', 'goal-door', 'tool-crate', 'slot-1', 'tool-star', 'slot-0', 'slot-3', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
    ['dede', { maxJumps: 2, minStars: 3 }, ['hero-turp', 'goal-door', 'tool-star', 'slot-0', 'slot-1', 'slot-2', 'tool-crate', 'slot-3', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
    ['kisa', { minJumps: 2, minStars: 2 }, ['hero-sock', 'goal-door', 'tool-crate', 'slot-0', 'slot-2', 'tool-star', 'slot-1', 'slot-3', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
    ['gok', { minHigh: 2, maxJumps: 2 }, ['hero-turp', 'goal-door', 'tool-high', 'slot-0', 'slot-3', 'sel-hat_tap', 'add-jump', 'sel-hat_star', 'add-score', 'add-remove_star']],
  ];
  // yedek oyuncu testi sahneleri (her biri: eşyalar, oyuncuların bekleme süreleri, bir doğru taşıma)
  const TEST_VARS = [
    [['crate', 'crate', null, null, 'crate', null], [36, 28], [1, 2]],
    [['crate', null, 'crate', 'crate', null, null], [40, 30], [2, 5]],
    [[null, null, 'crate', 'crate', null, 'crate'], [44, 32], [2, 0]],
    [['crate', 'crate', 'crate', null, null, null], [40, 30], [1, 5]],
    [['crate', null, null, null, 'crate', 'crate'], [36, 28], [4, 2]],
    [[null, null, 'crate', null, 'crate', 'crate'], [44, 32], [4, 0]],
  ];

  // [blok hakkı, dans, olaylar, tek başına kalan olayın hareketi, bayraklar]
  const DANCE_VARS = [
    [5, ['jump', 'sound_boing'], EVENTS, null, [280, 700]], [6, ['jump', 'sound_boing', 'sound_pling'], EVENTS, null, [420, 660]],
    [6, ['jump', 'sound_boing', 'sound_pling'], ['hat_start', 'hat_tap'], ['hat_flag', 'sound_pling'], [300, 500, 700]],
    [6, ['jump', 'sound_boing', 'sound_pling'], ['hat_start', 'hat_flag'], ['hat_tap', 'jump'], [260, 520]],
    [5, ['sound_boing', 'sound_pling'], EVENTS, null, [340, 560, 780]], [6, ['jump', 'sound_boing', 'sound_pling'], ['hat_flag', 'hat_tap'], ['hat_start', 'jump'], [380, 720]],
  ];
  function spareDance(cust, n) {
    const [cap, moves, events, solo, posts] = DANCE_VARS[(n - 1) % DANCE_VARS.length];
    const want = Object.fromEntries(events.map((h) => [h, moves]));
    if (solo) want[solo[0]] = [solo[1]];
    const sol = [...danceSol(moves, events), ...(solo ? [`sel-${solo[0]}`, `add-${solo[1]}`] : [])];
    return dance(cust, cap, {}, want, posts, sol);
  }
  const REVIEW_VARS = [
    [['tap:jump:a', 'star:score', 'star:remove_star', 'start:ask_contacts'], ['tap:jump:g', 'star:score', 'star:remove_star']],
    [['star:open_door', 'tap:jump:g', 'star:score', 'star:remove_star'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:open_door:s']],
    [['tap:jump:g', 'tap:sound_boing', 'star:score', 'star:remove_star', 'star:sound_pling'], ['start:sound_boing', 'tap:jump:g', 'star:score', 'star:remove_star', 'star:sound_pling']],
    [['tap:jump', 'star:open_door:s', 'star:score', 'star:remove_star'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:open_door:s']],
    [['tap:jump:g', 'star:remove_star', 'tap:score', 'start:ask_place'], ['tap:jump:g', 'star:remove_star', 'star:score']],
    [['start:ask_photo', 'tap:jump:g', 'star:open_door:s', 'star:sound_pling', 'star:score', 'star:remove_star'], ['tap:jump:g', 'star:score', 'star:remove_star', 'star:open_door:s', 'star:sound_pling']],
  ];
  const TRAIN_VARS = [
    ['armut', { armutY: 'hayir', elmaK: 'evet' }, { armutY: 'evet', topY: 'hayir' }], ['top', { topK: 'evet', elmaK: 'evet' }, { elmaK: 'hayir', topK: 'evet' }],
    ['meyve', { elmaY: 'evet', elmaS: 'evet', topY: 'evet' }, { elmaK: 'evet', elmaS: 'evet', domates: 'evet', topK: 'hayir' }],
    ['meyve', { elmaK: 'evet', topK: 'hayir' }, { elmaK: 'evet', domates: 'evet', topK: 'hayir' }],
    ['kirmizi', { domates: 'evet', armutY: 'evet' }, { topK: 'evet', topY: 'hayir' }], ['armut', { elmaS: 'evet', armutS: 'hayir' }, { elmaS: 'hayir', armutS: 'evet' }],
  ];

  // Yardımla teslim edilen beceri için yedek görev: aynı beceri, başka sayı ve müşteri.
  const spares = new Map();
  const NEXT = { rifki: 'nevin', nevin: 'pitir', pitir: 'rifki', paytak: 'paytak', baykus: 'baykus', kirpi: 'kirpi' };
  function spare(key) {
    if (spares.has(key)) return spares.get(key);
    const [skill, num] = key.split('+'), n = Number(num), d = [25, -10, 10, -15, 15, -5, 5, 35][(n - 1) % 8];
    const last = Object.values(TASKS).filter((x) => x.skill === skill).pop();
    let cust = last.cust; for (let i = 0; i < n; i++) cust = NEXT[cust];
    let out;
    if (skill === 'zipla') out = hop(cust, n % 2 ? [360 + d, 660 + d] : [290 + d, 520 + d], {}, ['sel-hat_tap', 'add-jump']);
    else if (skill === 'uzay') out = ground(cust, n % 2 ? [350 + d, 650 + d] : [280 + d, 560 + d], { hat_tap: jump() }, TASKS.uzay.sol);
    else if (skill === 'corap') out = sockGuard(cust, { x: 480, min: 280 + d, max: 690 + d }, {}, TASKS.corap.sol);
    else if (skill === 'kopru') { const w = [5, 3, 4][n % 3]; out = bridge(cust, w, 340 + d, {}, ['sel-hat_start', 'add-repeat', ...(w === 2 ? [] : [`times-${w}`]), 'add-plank']); }
    else if (skill === 'ilkyildiz') out = cheerAt(cust, n % 2 ? 1 : 3, [280 + d, 480 + d, 680 + d]);
    else if (skill === 'kapi') out = gate(cust, n % 2 ? 3 : 1, [290 + d, 490 + d, 690 + d], n % 2 ? collect(b('open_door')) : collect(b('if_score3', [b('open_door')])));
    else if (skill === 'yildiz') out = { ...TASKS.yildiz, cust, scene: { ...TASKS.yildiz.scene, stars: [[300 + d, 412], [500 + d, 330], [740 + d, 412]] }, plans: jumpPlans([420 + d]) };
    else if (skill === 'ezme') out = foe(cust, [430 + d + (n % 3) * 60], n % 2 ? { hat_stomp: [b('push')] } : { hat_bump: [b('squash')] }, n % 2 ? ['sel-hat_stomp.0', 'del', ...BOTH] : ['sel-hat_bump.0', 'del', ...BOTH]);
    else if (skill === 'ses') { const c = Array(10).fill('sus'), a = 1 + (n % 4), len = 2 + (Math.floor((n - 1) / 4) % 2); for (let i = 0; i < len; i++) c[a + i] = 'boing'; c[n % 2 ? 8 : 9] = 'oksuruk'; if (n % 3 === 0) c[0] = 'oksuruk'; out = trim(cust, c); }
    else if (skill === 'film') out = spareFilm(cust, n);
    else if (skill === 'kur') { const v = KUR_VARS[(n - 1) % KUR_VARS.length]; out = make(cust, v, buildSol(v)); out.talk = 'kurY'; }
    else if (skill === 'hal') { const [feeling, want, sol] = HAL_VARS[(n - 1) % HAL_VARS.length]; out = feel(cust, feeling, want, sol); out.talk = `hal.${feeling}`; }
    else if (skill === 'oyuncu') { const v = TEST_VARS[(n - 1) % TEST_VARS.length]; out = trial(cust, v[0], v[1], v[2]); out.talk = 'test'; }
    else if (skill === 'dans') { out = spareDance(cust, n); out.talk = `dansY.${(n - 1) % DANCE_VARS.length}`; }
    else if (skill === 'oneri') { const v = REVIEW_VARS[(n - 1) % REVIEW_VARS.length]; out = review(cust, v[0], v[1]); out.talk = 'oneriY'; }
    else if (skill === 'tani') { const v = TRAIN_VARS[(n - 1) % TRAIN_VARS.length]; out = train(cust, v[0], v[1], v[2]); out.talk = `tani.${v[0]}`; }
    else if (skill === 'kart') { out = card(cust, CARDS[3 + ((n - 1) % 6)]); out.talk = 'kart'; }
    // müşterinin cümlesi sayıyla uyuşmalı
    out.talk ||= skill === 'ilkyildiz' ? (n % 2 ? 'ilkyildiz' : 'ilkyildiz2') : skill === 'kapi' ? (n % 2 ? 'kapi' : 'kapi2') : skill;
    spares.set(key, out);
    return out;
  }
  const T = (key) => TASKS[key] || spare(key);

  const both = ['G6-BTY-23', 'G6-BTY-24'];
  const lvl = (no, phase, title, tasks, outcomes = both) => ({ id: `G06-07-12-L${no}`, phase, title: `level.${title}`, tasks, outcomes });
  // oynanış sırası: kimlikler eski kayıtlar için sabit; bir bölümde en çok altı iş, türler karışık
  const LEVELS = [
    lvl('01', 'guided', 1, ['zipla', 'zipla2', 'yildiz', 'koro', 'corap', 'corap2']),
    lvl('02', 'partial', 2, ['ses', 'ses2', 'film', 'film2'], ['G6-BTY-7', 'G6-BTY-10', 'G6-BTY-12']),
    lvl('06', 'guided', 6, ['kopru', 'gecKopru', 'ilkyildiz', 'ilkyildiz2']),
    lvl('08', 'partial', 8, ['kart1', 'kart2', 'kart3']),
    lvl('03', 'independent', 3, ['uzay', 'uzay2', 'kapi', 'kapi2']),
    lvl('04', 'guided', 4, ['kur', 'kur2', 'kur3', 'kur4']),
    lvl('07', 'partial', 7, ['test1', 'test2', 'test3']),
    lvl('05', 'partial', 5, ['ezme', 'ezme2', 'ezme3']),
    lvl('09', 'guided', 9, ['dans1', 'dans2', 'dans3', 'dans4', 'dans5', 'dans6'], ['G6-BTY-23']),
    lvl('10', 'partial', 10, ['oneri1', 'oneri2', 'oneri3', 'oneri4'], ['G6-BTY-24']),
    lvl('11', 'independent', 11, ['tani1', 'tani2', 'tani3', 'tani4'], ['G6-BTY-24']),
  ];
  const ERROR_TO_LEVEL = {};
  const L = (no) => `G06-07-12-L${no}`;
  for (const [no, codes] of [['01', ['E_BOS', 'E_OLAY', 'E_HEP', 'E_DONDU', 'E_TEPKISIZ', 'E_GURULTU', 'E_FAZLA', 'E_FARKLI', 'E_SAYAC', 'E_KAYBOLMADI', 'E_FAZLAPUAN', 'E_PUANSIZ', 'E_DONMUYOR', 'E_TITRE']],
    ['06', ['E_TAHTASIZ', 'E_KISA', 'E_YARIM', 'E_UZUN', 'E_SESSIZ', 'E_KORO', 'E_COKSES', 'E_YANLISYILDIZ', 'E_YANLISSES', 'E_EKSIKSES']],
    ['02', ['E_SES_GEC', 'E_SES_OKSURUK', 'E_SES_KESIK', 'E_SES_FAZLA', 'E_SES_KUYRUK', 'E_FILM_YABANCI', 'E_FILM_EKSIK', 'E_FILM_SIRA']],
    ['03', ['E_UZAY', 'E_ERKEN', 'E_GEC', 'E_KAPALI']],
    ['04', ['E_KUR_KAHRAMAN', 'E_KUR_HEDEF', 'E_KUR_ENGEL', 'E_KUR_YILDIZ', 'E_KUR_ZIPLA', 'E_KUR_HEP', 'E_KUR_ERKEN', 'E_KUR_KALDI', 'E_KUR_BOSPUAN', 'E_KUR_COKPUAN', 'E_KUR_KAPI', 'E_KUR_ULAS', 'E_KUR_PUAN', 'E_KUR_SES', 'E_KUR_KOLAY', 'E_KUR_ZOR', 'E_KUR_AZ']],
    ['07', ['E_TEST_DUSER']], ['08', ['E_KART_CARPTI', 'E_KART_KAPALI', 'E_KART_YILDIZ', 'E_KART_BOSA']],
    ['05', ['E_YANDAN_EZDI', 'E_USTTEN_ITTI', 'E_EZILMEDI', 'E_ICINDEN']],
    ['09', ['E_DANS_SESSIZ', 'E_DANS_EKSIK', 'E_DANS_FAZLA']], ['10', ['E_ONERI_BILGI', 'E_ONERI_EKSIK', 'E_ONERI_FAZLA']], ['11', ['E_TANI_ALDI', 'E_TANI_KACTI']]]) for (const c of codes) ERROR_TO_LEVEL[c] = L(no);

  // ------------------------------------------------------------ benzetim
  const SLOTS = [300, 440, 580, 720], SPOTS = [220, 320, 420, 520, 620, 720];
  /** Kendi oyununda sahne, çocuğun yerleştirdiklerinden kurulur. */
  function sceneOf(b0) {
    const at = (k) => SLOTS.filter((_, i) => b0.slots[i] === k);
    return { hero: 60, skin: b0.hero, crates: at('crate'), stars: [...at('star').map((x) => [x, 412]), ...at('high').map((x) => [x, 312])], door: 880, open: b0.goal !== 'stars', hud: true };
  }
  /** Oyuncu testinde sahne, eşyaların şimdiki yerlerinden kurulur. */
  function testScene(items) {
    const at = (k) => SPOTS.filter((_, i) => items[i] === k);
    return { hero: 60, crates: at('crate'), stars: at('star').map((x) => [x, 412]), door: 880, open: true };
  }
  function makeSim(key, prog, build) {
    const t = T(key), sc = t.type === 'build' ? sceneOf(build) : t.type === 'test' ? testScene(build?.items || t.items) : t.scene;
    return {
      key, prog, build, scene: sc, n: 0, end: null, events: [], acts: [], touched: [], bumps: 0, stomps: 0,
      enemies: (sc.enemies || []).map((x) => ({ x, dead: false, in: false })),
      hero: sc.hero === undefined ? null : { x: sc.hero, y: GROUND, vy: 0, dir: 1, ground: true },
      sock: sc.sock ? { x: sc.sock.x, y: GROUND, vy: 0, dir: 1, out: false } : null,
      stars: (sc.stars || []).map(([x, y]) => ({ x, y, gone: false })),
      posts: (sc.posts || []).map((x) => ({ x, in: false })),
      crates: sc.crates || [], gap: sc.gap || null, planks: 0,
      door: sc.door ? { x: sc.door, open: !!sc.open, openedAt: null } : null,
      score: 0, waiting: 0,
    };
  }
  function run(sim, hat, star) {
    const did = (ev) => sim.acts.push({ hat, ev });
    let inside = false;
    const exec = (list) => {
      for (const node of list || []) {
        const h = sim.hero;
        if (node.k === 'repeat') { for (let i = 0; i < node.n; i++) { sim.events.push(`loop:${i + 1}:${node.n}`); exec(node.body); } continue; }
        if (BOXES.includes(node.k)) {
          const yes = node.k === 'if_ground' ? !!(h && h.ground) : node.k === 'if_air' ? !!(h && !h.ground) : node.k === 'if_all' ? sim.stars.length > 0 && sim.stars.every((x) => x.gone) : sim.score === (node.k === 'if_score3' ? 3 : 1);
          sim.events.push(`check:${node.k}:${yes ? 1 : 0}`);
          if (yes) exec(node.body);
          continue;
        }
        if (node.k === 'jump') {
          const who = sim.sock && (hat === 'hat_wall' || !h) ? sim.sock : h;
          if (!who || (who === sim.sock && who.y < GROUND)) continue;
          who.vy = who === sim.sock ? VY * 0.8 : VY; who.ground = false; did('jump'); sim.events.push(who === sim.sock ? 'sockjump' : 'jump'); continue;
        }
        if (node.k === 'turn') {
          const who = sim.sock && (hat === 'hat_wall' || !h) ? sim.sock : h;
          if (who) { who.dir *= -1; did('turn'); sim.events.push('turn'); }
          continue;
        }
        if (node.k === 'squash') { if (star?.enemy && !star.enemy.dead) { star.enemy.dead = true; did('squash'); sim.events.push('squash'); } continue; }
        if (node.k === 'push') { if (h && star?.enemy) { h.x = Math.max(40, star.enemy.x - 170); h.y = GROUND; h.vy = 0; did('push'); sim.events.push('push'); } continue; }
        if (node.k === 'score') { sim.score++; did('score'); sim.events.push('score'); continue; }
        if (node.k === 'remove_star') { if (star && !star.enemy) { star.gone = true; did('take'); } continue; }
        if (node.k === 'open_door') { if (sim.door && !sim.door.open) { sim.door.open = true; sim.door.openedAt = sim.score; did('door'); sim.events.push('door'); } continue; }
        if (node.k === 'plank') { if (sim.gap && sim.planks < 12) { sim.planks++; did('plank'); sim.events.push('plank'); } continue; }
        // kendi bloğun: tarif tek yerde durur; blok kendi içinden çağrılmaz
        if (node.k === 'call') { if (!inside) { inside = true; sim.events.push('call'); exec(sim.prog.hat_fn); inside = false; } continue; }
        if (node.k.startsWith('ask_')) { did('ask'); sim.events.push(`ask:${node.k.slice(4)}`); continue; }
        if (node.k === 'save_nick') { did('save'); sim.events.push('save'); continue; }
        if (node.k.startsWith('sound_')) { did(node.k); sim.events.push(node.k); }
      }
    };
    exec(sim.prog[hat]);
  }
  const onGap = (sim, x) => sim.gap && x > sim.gap.x && x < sim.gap.x + sim.gap.w && x > sim.gap.x + sim.planks * TILE;
  // Fazla tahtalar köprünün ucunda yığılıp duvar olur.
  const pile = (sim) => (sim.gap ? Math.max(0, sim.planks - sim.gap.w / TILE) : 0);
  /** Bir adım ilerletir (1/30 sn). tap: bu adımda ekrana dokunuldu mu. */
  function stepSim(sim, tap) {
    sim.events = []; sim.acts = []; sim.tapped = false;
    if (sim.end) return sim;
    sim.stood = !!(sim.hero && sim.hero.ground);
    if (sim.n === 0) run(sim, 'hat_start');
    if (tap) {
      sim.tapped = true; sim.taps = (sim.taps || 0) + 1; run(sim, 'hat_tap');
      // bu oyunlarda zıplama hazır gelir (blok gerekmez)
      if (sim.scene.tapJump && sim.hero.ground) { sim.hero.vy = VY; sim.hero.ground = false; sim.acts.push({ hat: 'hat_tap', ev: 'jump' }); sim.events.push('jump'); }
    }
    run(sim, 'hat_always');
    const h = sim.hero;
    if (h) {
      const blocked = (sim.door && !sim.door.open && h.x >= sim.door.x - 52 && h.dir > 0) || (pile(sim) > 0 && h.x >= sim.gap.x + sim.gap.w - 30 && h.y > GROUND - 26 * pile(sim) && h.dir > 0);
      if (!blocked) h.x += SPEED * h.dir;
      h.vy += G; h.y += h.vy;
      const hole = onGap(sim, h.x);
      if (!hole && h.y >= GROUND && h.y - h.vy <= GROUND + 1) { h.y = GROUND; h.vy = 0; h.ground = true; } else h.ground = false;
      sim.stars.forEach((s, i) => { if (s.gone || Math.abs(s.x - h.x) >= 34 || Math.abs(s.y - (h.y - HH / 2)) >= 52) return; if (!sim.touched.includes(i)) sim.touched.push(i); sim.acts.push({ hat: 'hat_star', ev: 'touch', star: i }); run(sim, 'hat_star', s); });
      for (const post of sim.posts) {
        const near = Math.abs(post.x - h.x) < 30;
        if (near && !post.in) { sim.events.push('flag'); run(sim, 'hat_flag'); }
        post.in = near;
      }
      for (const e of sim.enemies) {
        const near = !e.dead && Math.abs(e.x - h.x) < 46 && h.y > GROUND - 56;
        if (near && !e.in) {
          // düşerken üstten değen basmış, yerden ya da yükselirken değen yandan çarpmış olur
          const over = h.vy > 0 && h.y < GROUND - 2, hat = over ? 'hat_stomp' : 'hat_bump';
          if (over) sim.stomps++; else sim.bumps++;
          sim.events.push(over ? 'stomp' : 'bump'); sim.acts.push({ hat, ev: 'touch' }); e.in = true;
          run(sim, hat, { enemy: e });
          if (Math.abs(e.x - h.x) >= 46) e.in = false;
        } else if (!near) e.in = false;
      }
      for (const c of sim.crates) if (Math.abs(c - h.x) < 34 && h.y > GROUND - 44) sim.end = 'crate';
      if (h.y > 620) sim.end = 'fell';
      if (h.x < -30) sim.end = 'left';
      if (sim.door && sim.door.open && h.x >= sim.door.x) sim.end = 'win';
      if (blocked && ++sim.waiting > 36) sim.end = 'blocked';
      if (!sim.door && h.x > 990) sim.end = 'left';
    }
    const k = sim.sock;
    if (k) {
      const { min, max } = sim.scene.sock;
      const inside = k.x >= min && k.x <= max;
      k.x += SPEED * 1.4 * k.dir;
      if (inside && (k.x > max || k.x < min)) run(sim, 'hat_wall');
      k.vy += G; k.y = Math.min(GROUND, k.y + k.vy); if (k.y >= GROUND) k.vy = 0;
      if (k.x < min - 40 || k.x > max + 40) k.out = true;
      if (k.x < -60 || k.x > 1020) sim.end = 'sockgone';
    }
    sim.n++;
    if (!sim.end && sim.n >= (k ? 300 : MAXSTEP)) sim.end = 'time';
    return sim;
  }
  /** Plana göre bu adımda dokunulacak mı. */
  function tapper(plan) {
    let xs = [...(plan.x || [])]; const later = [];
    return (sim) => {
      if (plan.pass && sim.bumps < plan.pass) return false;
      let tap = !!(plan.n && plan.n.includes(sim.n)) || !!(plan.every && sim.n && sim.n % plan.every === 0);
      if (sim.hero && xs.length && sim.hero.x >= xs[0]) { xs.shift(); tap = true; for (const d of plan.after || []) later.push(sim.n + d); }
      return later.includes(sim.n) || tap;
    };
  }
  /** Müşterinin oynayışı. Her adımda cb(sim) çağrılır; cb false dönerse durur. */
  function customerPlay(key, prog, cb, plan, build) {
    const t = T(key), sim = makeSim(key, prog, build);
    const tap = tapper(typeof plan === 'object' && plan ? plan : (t.plans || [{}])[plan ?? t.show ?? 0]);
    while (!sim.end) { stepSim(sim, tap(sim)); if (cb && cb(sim) === false) break; }
    return sim;
  }

  const count = (prog) => { let n = 0; const w = (l) => { for (const x of l || []) { n++; if (x.body) w(x.body); } }; for (const h of HATS) w(prog[h]); return n; };
  const full = (t, prog) => Object.fromEntries(t.hats.map((h) => [h, prog[h] || []]));

  // ------------------------------------------------------------ bütün dokunuş dizileri
  const fork = (s) => ({ ...s, hero: s.hero && { ...s.hero }, sock: null, stars: s.stars.map((x) => ({ ...x })), door: s.door && { ...s.door }, touched: [...s.touched], enemies: s.enemies.map((e) => ({ ...e })), acts: [], events: [] });
  /**
   * Oyuncunun yapabileceği bütün dokunuş dizilerini (aynı duruma düşenleri birleştirerek) gezer; az dokunuşlu yollar önce gelir.
   * cool: iki dokunuş arasında geçmesi gereken en az adım. visit(sim, dokunuş adımları) true dönerse durur.
   * Puan durum anahtarında yoktur: bu oyunlarda puana bakan koşul bloğu bulunmaz.
   */
  function explore(start, visit, cool = 0) {
    const seenAt = new Map(), buckets = [[{ sim: start, taps: [], since: cool }]];
    for (let j = 0; j < buckets.length; j++) {
      const stack = buckets[j] || [];
      while (stack.length) {
        const node = stack.pop(), at = node.sim.hero;
        // çok yukarıdayken dokunmak yalnız daha da yükseltir; denenmez
        for (const tap of node.since >= cool && at.y > 230 ? [false, true] : [false]) {
          const sim = fork(node.sim); stepSim(sim, tap);
          const taps = tap ? [...node.taps, node.sim.n] : node.taps, h = sim.hero;
          if (visit(sim, taps)) return true;
          if (sim.end) continue;
          const since = tap ? 0 : Math.min(node.since + 1, cool);
          // yakın yükseklik ve hızlar tek durum sayılır (arama küçük kalsın; yollar yine birebir benzetimdir)
          let mask = 0; for (let i = 0; i < sim.stars.length; i++) if (sim.stars[i].gone) mask |= 1 << i;
          const id = (((h.x * 64 + Math.round((h.y + 400) / 10)) * 64 + Math.round((h.vy + 40) / 3)) * 16 + mask) * 4 + (sim.door?.open ? 2 : 0) + (sim.waiting ? 1 : 0);
          const old = seenAt.get(id);
          if (old !== undefined && old >= since) continue;
          seenAt.set(id, since);
          if (tap) (buckets[j + 1] ||= []).push({ sim, taps, since }); else stack.push({ sim, taps, since });
        }
      }
    }
    return false;
  }
  /**
   * İstek, tek bir oynayışta değil BÜTÜN oynayışlarda aranır. Her adımda tutması gerekenler (bir satır bir özellik):
   *  HEP: kahraman yalnız dokununca zıplar.          ZIPLA: yerdeyken her dokunuş zıplatır (dokunuş görünür bir şey yapar).
   *  KALDI: değilen yıldız hemen kaybolur.           BOSPUAN: puan yıldıza değmeden artmaz.
   *  COKPUAN: bir yıldız bir puandan fazla vermez.   PUAN: alınan her yıldız puanı bir artırır.
   *  SES: pling isteniyorsa her yıldızda ve yalnız yıldızda çalar; istenmiyorsa yıldızsız pling olmaz.
   *  ERKEN: kapalı kapı yıldızlar bitmeden açılmaz.  KAPI: bütün yıldızlar alınınca kapı açılır.
   * Kurala uymayan ilk oynayışı ({err, taps}) ve bütün yıldızlarla bitiren bir oynayışı (win) döndürür.
   */
  function survey(key, prog, build, wants = {}) {
    const start = makeSim(key, prog, build), shut = !start.scene.open;
    let bad = null, win = null;
    explore(fork(start), (s, taps) => {
      const gone = s.stars.filter((x) => x.gone).length, touch = s.acts.filter((a) => a.ev === 'touch'), took = s.acts.some((a) => a.ev === 'take');
      const jumped = s.acts.some((a) => a.ev === 'jump'), pling = s.acts.some((a) => a.ev === 'sound_pling');
      const err = jumped && !s.tapped ? 'E_KUR_HEP'
        : s.tapped && s.stood && !jumped ? 'E_KUR_ZIPLA'
          : touch.some((a) => !s.stars[a.star].gone) ? 'E_KUR_KALDI'
            : s.score > gone ? (touch.length ? 'E_KUR_COKPUAN' : 'E_KUR_BOSPUAN')
              : s.score < gone ? 'E_KUR_PUAN'
                : (!wants.free && ((pling && !touch.length) || (wants.pling && took && !pling))) ? 'E_KUR_SES'
                  : shut && s.door.open && gone < s.stars.length ? 'E_KUR_ERKEN'
                    : shut && !s.door.open && s.stars.length && gone === s.stars.length ? 'E_KUR_KAPI' : null;
      if (err) { bad = { err, taps }; return true; }
      if (!win && s.end === 'win' && gone === s.stars.length) win = taps;
      return false;
    });
    return { bad, win };
  }
  /**
   * Kapıya varan, en çok max zıplamalı en az zıplamalı oynayışın dokunuş adımları (yoksa null). all: bütün yıldızlar da toplanmalı.
   * Kurallar survey'den geçtiği için (her dokunuş zıplatır, kendiliğinden zıplama yok, değilen yıldız alınır) sonuç yalnız
   * sahneye bağlıdır; adım adım bütün yükseklik ve hızlar yuvarlanmadan taranır.
   */
  function fewest(build, max, all) {
    // az zıplamadan çoğa: ilk bulunan en azdır ve arama küçük kalır
    for (let k = 0; k <= max; k++) { const found = within(build, k, all); if (found) return found; }
    return null;
  }
  function within(build, max, all) {
    const sc = sceneOf(build), every = (1 << sc.stars.length) - 1, shut = !sc.open;
    let states = new Map([[0, { y: GROUND, vy: 0, mask: 0, used: 0, taps: null }]]), best = null;
    for (let n = 0, x = sc.hero + SPEED; states.size && n < MAXSTEP; n++, x += SPEED) {
      const next = new Map();
      for (const st of states.values()) {
        for (let tap = 0; tap <= (st.used < max ? 1 : 0); tap++) {
          const used = st.used + tap, vy = (tap ? VY : st.vy) + G;
          let y = st.y + vy, v = vy, mask = st.mask;
          if (y >= GROUND && y - v <= GROUND + 1) { y = GROUND; v = 0; }
          if (best && used >= best.used) continue;
          for (let i = 0; i < sc.stars.length; i++) if (Math.abs(sc.stars[i][0] - x) < 34 && Math.abs(sc.stars[i][1] - (y - HH / 2)) < 52) mask |= 1 << i;
          if (sc.crates.some((c) => Math.abs(c - x) < 34 && y > GROUND - 44)) continue;
          const open = !shut || mask === every;
          if (!open && x >= sc.door - 52) continue;
          const taps = tap ? { n, prev: st.taps } : st.taps;
          if (open && x >= sc.door) { if (!all || mask === every) best = { used, taps }; continue; }
          const id = (((y * 4 + 8000) * 1024 + (v * 4 + 512)) * 16 + mask);
          const old = next.get(id);
          if (!old || old.used > used) next.set(id, { y, vy: v, mask, used, taps });
        }
      }
      states = next;
    }
    if (!best) return null;
    const out = [];
    for (let t = best.taps; t; t = t.prev) out.unshift(t.n);
    return out;
  }

  // ------------------------------------------------------------ yargı
  // Bir adımda oyuncunun görüp duyabildiği her şey.
  function seen(sim) {
    const t = T(sim.key), h = sim.hero, k = sim.sock;
    const sounds = sim.acts.filter((a) => a.ev.startsWith('sound_') && a.hat !== t.deco).map((a) => a.ev).join();
    return `${h ? `${Math.round(h.x)},${Math.round(h.y)},${h.dir}` : ''}|${k ? `${Math.round(k.x)},${Math.round(k.y)},${k.dir}` : ''}|${sim.stars.map((x) => +x.gone).join('')}|${sim.score}|${sim.door ? +sim.door.open : ''}|${sim.planks}|${sim.enemies.map((e) => +e.dead).join('')}|${sounds}|${sim.end || ''}`;
  }
  const wished = new Map();
  const traceOf = (key, prog, plan) => { const out = []; customerPlay(key, prog, (s) => { out.push(seen(s)); }, plan); return out; };
  function wish(key, w, plan) {
    const id = `${key}.${w}.${plan}`;
    if (!wished.has(id)) wished.set(id, traceOf(key, full(T(key), T(key).wish[w]), plan));
    return wished.get(id);
  }
  function same(key, prog, plan, want) {
    let i = 0, ok = true;
    const sim = customerPlay(key, prog, (s) => { ok = seen(s) === want[i++]; return ok; }, plan);
    return ok && i === want.length && !!sim.end;
  }
  const order = (t) => [t.show, ...t.plans.map((_, i) => i).filter((i) => i !== t.show)];
  /** Programın ayrıştığı ilk oynayış; hiç ayrışmıyorsa null. */
  function failingPlan(key, prog) {
    const t = T(key); let worst = null;
    for (let w = 0; w < t.wish.length; w++) {
      const bad = order(t).find((p) => !same(key, prog, p, wish(key, w, p)));
      if (bad === undefined) return null;
      worst ??= bad;
    }
    return worst;
  }
  // Hata metni, ekranda gösterilen o oynayışta gerçekten olandan seçilir. Sıra: önce en açıklayıcı olan.
  const RANK = ['E_DONDU', 'E_YANDAN_EZDI', 'E_USTTEN_ITTI', 'E_HEP', 'E_OLAY', 'E_UZAY', 'E_DONMUYOR', 'E_TITRE', 'E_KISA', 'E_UZUN', 'E_TAHTASIZ', 'E_EZILMEDI', 'E_ICINDEN', 'E_SAYAC', 'E_FAZLAPUAN', 'E_PUANSIZ', 'E_KAYBOLMADI', 'E_ERKEN', 'E_GEC', 'E_KAPALI', 'E_YANLISSES', 'E_KORO', 'E_SESSIZ', 'E_COKSES', 'E_YANLISYILDIZ', 'E_EKSIKSES', 'E_TEPKISIZ', 'E_YARIM', 'E_FAZLA', 'E_GURULTU', 'E_FARKLI'];
  /** Tek bir oynayışta olanlar. */
  function facts(key, prog, plan) {
    const t = T(key), f = { by: {}, noJump: 0, airJump: 0, turned: false, flips: 0, mid: 0, auto: 0, later: false, noise: false, boing: false, plingAt: [] };
    let dir = 1;
    const sim = customerPlay(key, prog, (s) => {
      let pushed = false;
      for (const a of s.acts) {
        if (a.ev === 'touch') continue;
        if (a.ev === 'push') pushed = true; else if (a.ev === 'jump' && pushed) f.hop = true;
        (f.by[a.ev] ||= new Set()).add(a.hat);
        if (a.ev === 'jump' && a.hat === 'hat_always' && !s.tapped) f.auto++;
        if (a.ev === 'plank' && a.hat === 'hat_always' && s.n > 1) f.later = true;
        if (a.ev.startsWith('sound_') && a.hat !== t.deco && t.deco) f.noise = true;
        if (a.ev === 'sound_boing' && !t.deco) f.boing = true;
        if (a.ev === 'sound_pling' && !t.deco) f.plingAt.push(s.acts.find((x) => x.ev === 'touch')?.star ?? -1);
      }
      const jumped = s.acts.some((a) => a.ev === 'jump' && a.hat === 'hat_tap');
      if (s.tapped && s.stood && !jumped) f.noJump++;
      if (s.tapped && !s.stood && jumped) f.airJump++;
      if (s.hero && s.hero.dir < 0) f.turned = true;
      if (s.sock && s.sock.dir !== dir) { dir = s.sock.dir; f.flips++; const w = T(key).scene.sock; if (s.n > 1 && s.sock.x > w.min + 15 && s.sock.x < w.max - 15) f.mid++; }
    }, plan);
    f.sim = sim;
    return f;
  }
  const from = (f, ev, hat) => !!f.by[ev]?.has(hat);
  const other = (f, ev, hat) => [...(f.by[ev] || [])].some((h) => h !== hat);
  /** Bu oynayışta görülen ilk hata. */
  function codeOf(key, f) {
    const t = T(key), sim = f.sim, noise = f.noise ? 'E_GURULTU' : 'E_FARKLI';
    if (sim.hero && f.turned) return 'E_DONDU';
    if (t.skill === 'ezme') {
      if (from(f, 'squash', 'hat_bump')) return 'E_YANDAN_EZDI';
      if (from(f, 'push', 'hat_stomp')) return 'E_USTTEN_ITTI';
      if (f.auto >= 2 || from(f, 'squash', 'hat_always') || from(f, 'push', 'hat_always')) return 'E_HEP';
      if (sim.stomps && !from(f, 'squash', 'hat_stomp')) return 'E_EZILMEDI';
      if (sim.bumps && !from(f, 'push', 'hat_bump')) return 'E_ICINDEN';
      if (f.hop) return 'E_FAZLA';
      return noise;
    }
    if (t.skill === 'zipla' || t.skill === 'uzay') {
      if (f.auto >= 2) return 'E_HEP';
      if (from(f, 'jump', 'hat_start')) return 'E_OLAY';
      if (t.skill === 'uzay' && f.airJump) return 'E_UZAY';
      if (f.noJump) return 'E_TEPKISIZ';
      return noise;
    }
    if (t.skill === 'corap') {
      if (sim.sock.out) return 'E_DONMUYOR';
      if (f.mid > 6) return 'E_TITRE';
      return f.by.jump ? 'E_FAZLA' : noise;
    }
    if (sim.gap) {
      const need = sim.gap.w / TILE;
      if (f.later) return 'E_HEP';
      if (from(f, 'plank', 'hat_tap')) return 'E_OLAY';
      if (!sim.planks) return 'E_TAHTASIZ';
      if (sim.planks < need) return sim.end === 'fell' ? 'E_KISA' : 'E_YARIM';
      if (sim.planks > need) return 'E_UZUN';
      return f.by.jump ? 'E_FAZLA' : noise;
    }
    if (other(f, 'score', 'hat_star')) return 'E_OLAY';
    const touched = sim.touched.length, stays = sim.touched.some((i) => !sim.stars[i].gone);
    if (sim.score > touched) return stays ? 'E_SAYAC' : 'E_FAZLAPUAN';
    if (sim.score < touched) return 'E_PUANSIZ';
    if (stays) return 'E_KAYBOLMADI';
    if (sim.door && !t.scene.open) {
      const at = sim.door.openedAt;
      if (at !== null && at < t.doorAt) return 'E_ERKEN';
      if (at !== null && at > t.doorAt) return 'E_GEC';
      if (!sim.door.open && sim.score >= t.doorAt) return 'E_KAPALI';
    }
    if (!t.deco) {
      if (f.boing) return 'E_YANLISSES';
      if (other(f, 'sound_pling', 'hat_star')) return 'E_KORO';
      const n = f.plingAt.length, want = t.every ? sim.touched.length : sim.touched.length >= t.plingAt ? 1 : 0;
      if (!n && want) return 'E_SESSIZ';
      if (t.every ? new Set(f.plingAt).size < n : n > 1) return 'E_COKSES';
      if (!t.every && n === 1 && f.plingAt[0] !== sim.touched[t.plingAt - 1]) return 'E_YANLISYILDIZ';
      if (n < want) return 'E_EKSIKSES';
    }
    if (t.start.hat_tap?.some((x) => x.k === 'jump') && f.noJump) return 'E_TEPKISIZ';
    if (other(f, 'jump', 'hat_tap')) return 'E_FAZLA';
    return noise;
  }
  /**
   * Bir olayın, verilen durumda (yerde mi) yaptıkları. Bu işlerdeki bloklar yalnız bu iki şeye bağlıdır,
   * o yüzden olay olay karşılaştırmak bütün dokunuş dizilerini karşılaştırmakla aynıdır (testte kaba kuvvetle sınanır).
   */
  function effects(prog, list, ground, inFn = false) {
    const out = [];
    for (const x of list || []) {
      if (x.k === 'call') { if (!inFn) out.push(...effects(prog, prog.hat_fn, ground, true)); } else if (x.k === 'if_ground' || x.k === 'if_air') { if ((x.k === 'if_ground') === ground) out.push(...effects(prog, x.body, ground, inFn)); } else out.push(x.k);
    }
    return out;
  }
  /** İstenenle ilk ayrışan olay: {hat, miss, extra}; yoksa null. */
  function differs(prog, want, hats) {
    let first = null;
    for (const hat of hats) for (const ground of [true, false]) {
      const have = effects(prog, prog[hat], ground), need = effects(want, want[hat], ground);
      const miss = [...need], extra = [];
      for (const k of have) { const i = miss.indexOf(k); if (i < 0) extra.push(k); else miss.splice(i, 1); }
      if (extra.some((k) => k.startsWith('ask_'))) return { hat, miss, extra };
      if (!first && (miss.length || extra.length)) first = { hat, miss, extra };
    }
    return first;
  }
  function judgeDance(key, prog) {
    const t = T(key), want = Object.fromEntries(EVENTS.map((h) => [h, (t.want[h] || []).map((k) => b(k))]));
    const d = differs(prog, { ...want, hat_fn: [] }, EVENTS);
    if (!d) return { err: null, plan: 0 };
    const have = effects(prog, prog[d.hat], true);
    const err = !have.length ? 'E_DANS_SESSIZ' : d.miss.length ? 'E_DANS_EKSIK' : 'E_DANS_FAZLA';
    return { err, plan: 0, n: d.hat };
  }
  /** Satırlardan kurulan oyun: aynı olaydaki satırlar yukarıdan aşağı sırayla yapılır. */
  function assemble(key, rows) {
    const prog = Object.fromEntries(ROW_HATS.map((h) => [h, []]));
    for (const l of rows) prog[l.hat].push(l.cond ? b(l.cond, [b(l.k)]) : b(l.k));
    return prog;
  }
  /** Bir olayın bir durumda (yerde mi, puan kaç) yaptıkları. */
  function happens(list, ground, score0) {
    let score = score0; const out = new Set();
    const walk = (l) => { for (const x of l) {
      if (x.body) { if (x.k === 'if_ground' ? ground : x.k === 'if_air' ? !ground : score === 3) walk(x.body); }
      else if (x.k === 'score') { score++; out.add(`score${score - score0}`); } else out.add(x.k);
    } };
    walk(list || []);
    return out;
  }
  const STATES = [true, false].flatMap((g) => [0, 1, 2, 3].map((n) => [g, n]));
  /** İstekten ilk ayrılan olay; bütün durumlarda aynıysa null. */
  function gap(prog, want) {
    for (const hat of ROW_HATS) {
      let miss = false, extra = false;
      for (const [g, n] of STATES) {
        const a = happens(prog[hat], g, n), w = happens(want[hat], g, n);
        if ([...w].some((x) => !a.has(x))) miss = true;
        if ([...a].some((x) => !w.has(x))) extra = true;
      }
      if (miss || extra) return { hat, miss, extra };
    }
    return null;
  }
  function judgeReview(key, rows) {
    const t = T(key), prog = assemble(key, rows), want = assemble(key, t.want), d = gap(prog, want);
    const xs = t.scene.crates.map((c) => c - 65);
    // bilgi isteyen satır, hangi olayda olursa olsun
    const ask = rows.some((l) => l.k.startsWith('ask_'));
    if (!d) return { err: null, plan: { x: xs }, prog };
    const hat = ask ? rows.find((l) => l.k.startsWith('ask_')).hat : d.hat;
    // havada ikinci dokunuşla görünen yanlış, koşarken görünmez
    const plan = hat === 'hat_tap' && rows.some((l) => l.hat === 'hat_tap' && l.k === 'jump' && l.cond !== 'if_ground') ? { x: [200], after: [6] } : { x: xs };
    return { err: ask ? 'E_ONERI_BILGI' : d.miss ? 'E_ONERI_EKSIK' : 'E_ONERI_FAZLA', plan, prog, n: hat };
  }
  /** Tanıyıcının kararı: albümde en çok benzeyen fotoğraflar. Eşitlikte biri bile "değil" ise almaz. */
  function classify(album, id) {
    const known = Object.keys(album).filter((k) => album[k]);
    const score = (k) => ITEMS[k].filter((v, i) => v === ITEMS[id][i]).length;
    const max = Math.max(0, ...known.map(score)), near = known.filter((k) => score(k) === max);
    return { yes: near.length > 0 && near.every((k) => album[k] === 'evet'), near };
  }
  function judgeTrain(key, album) {
    const t = T(key), want = TARGETS[t.target];
    const bad = Object.keys(ITEMS).find((id) => classify(album, id).yes !== want.includes(id));
    return bad ? { err: want.includes(bad) ? 'E_TANI_KACTI' : 'E_TANI_ALDI', plan: 0, n: bad } : { err: null, plan: 0 };
  }

  /** Övgü cümlesinin dayandığı olgular, gerçekten verilen albümden. */
  function praiseFacts(album) {
    const yes = CHOICES.filter((id) => album[id] === 'evet'), no = CHOICES.filter((id) => album[id] === 'hayir');
    return { yes, no, colours: new Set(yes.map((id) => ITEMS[id][2])).size };
  }

  /** plan: teslim ekranında gösterilecek oynayış; metin o oynayışın hatasıdır. */
  function judgeCode(key, prog) {
    if (T(key).events) return judgeDance(key, prog);
    const t = T(key), p = full(t, prog), first = failingPlan(key, p);
    if (first === null) return { err: null, plan: t.show };
    if (!count(p)) return { err: 'E_BOS', plan: first };
    let best = null;
    for (const plan of order(t)) {
      if (t.wish.some((_, w) => same(key, p, plan, wish(key, w, plan)))) continue;
      const err = codeOf(key, facts(key, p, plan));
      if (!best || RANK.indexOf(err) < RANK.indexOf(best.err)) best = { err, plan };
    }
    return best || { err: 'E_FARKLI', plan: first };
  }
  // ---- kendi oyunun: tek doğru çözüm yok; müşterinin isteği kurulan oyun oynanarak sınanır
  function buildPlans(build) {
    const sc = sceneOf(build);
    const spots = [...sc.crates.map((c) => c - 65), ...sc.stars.filter((s) => s[1] < 400).map((s) => s[0] - 68)].sort((a, c) => a - c);
    const out = [];
    for (let m = (1 << spots.length) - 1; m >= 0; m--) out.push({ x: spots.filter((_, i) => m & (1 << i)) });
    return out;
  }
  const judged = new Map();
  function judgeBuild(key, prog, build) {
    const id = JSON.stringify([key, prog, build.hero, build.goal, build.slots]);
    if (!judged.has(id)) { if (judged.size > 4000) judged.clear(); judged.set(id, weigh(key, prog, build)); }
    return judged.get(id);
  }
  function weigh(key, prog, build) {
    const t = T(key), w = t.wants, p = full(t, prog), n = (k) => build.slots.filter((x) => x === k).length;
    const stars = n('star') + n('high');
    const idle = { x: [] };
    if (!w.free) {
      if (build.hero !== w.hero) return { err: 'E_KUR_KAHRAMAN', plan: idle };
      if (build.goal !== w.goal) return { err: 'E_KUR_HEDEF', plan: idle };
      if (n('crate') < w.crates) return { err: 'E_KUR_ENGEL', plan: idle };
      if (stars < w.stars + (w.high || 0) || n('high') < (w.high || 0)) return { err: 'E_KUR_YILDIZ', plan: idle };
    } else if (stars < Math.max(w.minStars || 0, build.goal === 'stars' ? 1 : 0) || n('high') < (w.minHigh || 0)) return { err: 'E_KUR_AZ', plan: idle };
    const { bad, win } = survey(key, p, build, w);
    // gösterilen oynayış, kuralın bozulduğu yolun kendisidir
    if (bad) return { err: bad.err, plan: { n: bad.taps } };
    let best = win && { n: win };
    if (!best) best = buildPlans(build).find((plan) => { const s = customerPlay(key, p, null, plan, build); return s.end === 'win' && s.stars.every((x) => x.gone); }) || null;
    if (!best) return { err: 'E_KUR_ULAS', plan: idle };
    // zorluk: kapıya varmak için en az kaç zıplama gerektiği, bütün dokunuş dizileri aranarak bulunur
    if (w.minJumps !== undefined) {
      const short = fewest(build, w.minJumps - 1, false);
      if (short) return { err: 'E_KUR_KOLAY', plan: { n: short }, n: short.length };
    }
    if (w.maxJumps !== undefined) {
      const all = fewest(build, w.maxJumps, true);
      if (!all) return { err: 'E_KUR_ZOR', plan: best, n: w.maxJumps };
      best = { n: all };
    }
    return { err: null, plan: best };
  }
  // ---- oyuncu testi: her oyuncu kendi hızında basabildiği bütün dizileri dener
  function testRun(key, items) {
    const t = T(key), build = { items };
    return t.testers.map((cool) => {
      let win = null, far = { x: -1, taps: [] };
      explore(makeSim(key, t.prog, build), (s, taps) => {
        if (s.end === 'win' && s.stars.every((x) => x.gone)) { win = taps; return true; }
        if (s.end && s.hero.x > far.x) far = { x: s.hero.x, taps };
        return false;
      }, cool);
      // kaçıncı engelde takıldı
      const at = win ? 0 : SPOTS.filter((x, i) => items[i] === 'crate' && x <= far.x + 40).length;
      return { cool, ok: !!win, plan: { n: win || far.taps }, at };
    });
  }
  function judgeTest(key, items) {
    const runs = testRun(key, items), bad = runs.findIndex((r) => !r.ok);
    return bad < 0 ? { err: null, plan: runs[runs.length - 1].plan, runs } : { err: 'E_TEST_DUSER', plan: runs[bad].plan, who: bad, n: runs[bad].at, runs };
  }
  // ---- oyun kartı: yeni oyuncu kartta yazana uyarak oynar; yanıltan satır oynayışta görünür
  const LINES = ['yildiz', 'kutu', 'kapi'];
  const OPTIONS = { yildiz: ['yer', 'hava'], kutu: ['1', '2', '3'], kapi: ['acik', 'hepsi'] };
  function truthOf(key) {
    const sc = T(key).scene;
    return { yildiz: sc.stars.some((x) => x[1] < 400) ? 'hava' : 'yer', kutu: String(sc.crates.length), kapi: sc.open ? 'acik' : 'hepsi' };
  }
  function cardPlan(key, c) {
    const sc = T(key).scene, n = Number(c.kutu);
    const xs = sc.crates.slice(0, n).map((x) => x - 65);
    for (let i = sc.crates.length; i < n; i++) xs.push(sc.crates[sc.crates.length - 1] + 90 + 60 * (i - sc.crates.length));
    // havadaki yıldıza yalnız "hepsini topla" diyen kart zıplatır
    if (c.yildiz === 'hava') for (const [x, y] of sc.stars) if (y > 400 || c.kapi === 'hepsi') xs.push(x - 68);
    return { x: xs.sort((a, z) => a - z) };
  }
  /** Karta uyan oyuncunun başına gelen; yanlış satır adıyla söylenmez. */
  function outcome(key, c) {
    const s = customerPlay(key, T(key).prog, null, cardPlan(key, c));
    return s.end === 'crate' ? 'E_KART_CARPTI' : s.end !== 'win' ? 'E_KART_KAPALI' : s.stars.some((x) => !x.gone) ? 'E_KART_YILDIZ' : null;
  }
  function judgeCard(key, chosen) {
    const want = truthOf(key), right = LINES.every((l) => chosen[l] === want[l]);
    return { err: right ? null : outcome(key, chosen) || 'E_KART_BOSA', plan: cardPlan(key, chosen) };
  }
  /** Bu oyunda oyuncuyu takılmaya götürebilen yanlış satırlar; art arda gelen ikisi hep ayrı satırdır. */
  const plantCache = new Map();
  function plants(key) {
    if (!plantCache.has(key)) {
      const want = truthOf(key), out = [T(key).wrong];
      for (const l of LINES) {
        if (l === out[0][0]) continue;
        const v = OPTIONS[l].find((x) => x !== want[l] && outcome(key, { ...want, [l]: x }));
        if (v) out.push([l, v]);
      }
      plantCache.set(key, out);
    }
    return plantCache.get(key);
  }
  function judgeTrim(a, z, clip = TASKS.ses.clip) {
    const from0 = clip.indexOf('boing'), to = clip.lastIndexOf('boing') + 1;
    if (a < from0) return clip.slice(a, from0).includes('oksuruk') ? 'E_SES_OKSURUK' : 'E_SES_GEC';
    if (a > from0 || z < to) return 'E_SES_KESIK';
    if (clip.slice(to, z).includes('oksuruk')) return 'E_SES_FAZLA';
    return z > to + 1 ? 'E_SES_KUYRUK' : null;
  }
  function judgeFilm(f, order0 = TASKS.film.order) {
    if (f.some((x) => !order0.includes(x))) return 'E_FILM_YABANCI';
    if (f.length < order0.length) return 'E_FILM_EKSIK';
    return f.join() === order0.join() ? null : 'E_FILM_SIRA';
  }

  // ------------------------------------------------------------ durum
  const lv = (S) => LEVELS[S.li];
  const keyOf = (S) => S.queue[S.ti];
  const task = (S) => T(keyOf(S));
  const emptyBuild = () => ({ hero: null, goal: null, slots: [null, null, null, null], tool: null });
  const emit = (S, type, payload) => { (S.events ||= []).push({ type, payload }); };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function loadTask(S) {
    const t = task(S);
    S.prog = {}; S.sel = null; S.fb = null; S.stage = 'work'; S.hint = 0; S.tries = 0; S.stale = false; S.help = false;
    // önce hatayı kendi parmağıyla yakalar; daha önce teslim ettiği siparişte bu adım istenmez
    // kendi oyununda yakalanacak hata yok: sahne boştur
    S.found = t.type === 'build' || !!S.solved?.[keyOf(S)]; S.run = false; S.proven = false;
    if (t.type === 'build') S.build = emptyBuild();
    if (t.type === 'test') { S.items = [...t.items]; S.pick = null; S.moved = false; }
    if (t.type === 'card') { S.card = cardStart(keyOf(S), plantNo(S)); S.watched = false; }
    if (t.type === 'review') { S.edit = clone(t.lines); S.row = null; }
    if (t.type === 'train') S.album = { ...t.start };
    if (t.type === 'code' || t.type === 'build') { for (const h of t.hats) S.prog[h] = clone(t.start[h] || []); S.sel = t.hats.find((h) => !S.prog[h].length) || t.hats[0]; }
    if (t.type === 'trim') { S.trim = [0, t.clip.length]; S.tool = 'a'; }
    if (t.type === 'film') { S.film = [...t.frames]; S.sel = null; S.cut = []; }
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.done = false; S.queue = [...LEVELS[li].tasks]; S.spareN = 0; S.tally = { total: 0, correct: 0, independent: 0 };
    loadTask(S);
    emit(S, 'level_started', { levelId: lv(S).id, phase: lv(S).phase });
  }

  // yol: 'hat_tap' ya da 'hat_tap.0.1'
  function nodeAt(S, path) {
    const [hat, ...ix] = path.split('.'); let list = S.prog[hat], node = null, parent = null, i = -1;
    for (const n of ix) { parent = list; i = Number(n); node = list && list[i]; if (!node) return null; list = node.body; }
    return { hat, node, list: ix.length ? node.body : list, parent, i };
  }
  const paths = (S) => {
    const out = [];
    const w = (list, p) => list.forEach((n, i) => { out.push({ path: `${p}.${i}`, node: n }); if (n.body) w(n.body, `${p}.${i}`); });
    for (const h of task(S).hats) { out.push({ path: h, node: null }); w(S.prog[h] || [], h); }
    return out;
  };
  /** Seçili yere blok eklenir: seçim kap bloksa içine, yaprak bloksa arkasına, başlıksa sonuna. */
  function insert(S, k) {
    const at = nodeAt(S, S.sel); if (!at) return;
    const block = b(k);
    if (at.node && !at.node.body) at.parent.splice(at.i + 1, 0, block); else at.list.push(block);
    if (block.body) S.sel = paths(S).find((x) => x.node === block).path;
  }
  const capOf = (t) => t.cap || MAX_BLOCKS;
  const changed = (S) => { S.stale = false; S.fb = null; S.run = false; S.proven = false; };
  /** Blok düzenleyicisinden gelen programı uygular (sürükle-bırak). Geçersizse yok sayılır. */
  function setProgram(S, prog) {
    const t = task(S); if ((t.type !== 'code' && t.type !== 'build') || S.stage !== 'work' || S.done || !S.found) return false;
    let n = 0;
    const clean = (l, depth) => (Array.isArray(l) ? l : []).filter((x) => x && t.palette.includes(x.k) && n++ < capOf(t) && depth < 3)
      .map((x) => b(x.k, x.body ? clean(x.body, depth + 1) : [], TIMES.includes(x.n) ? x.n : 2));
    const next = {}; for (const h of t.hats) next[h] = clean(prog[h], 0);
    if (next.hat_fn) next.hat_fn = next.hat_fn.filter((x) => x.k !== 'call');
    if (JSON.stringify(next) === JSON.stringify(S.prog)) return false;
    S.prog = next; changed(S);
    if (!nodeAt(S, S.sel || '')) S.sel = t.hats[0];
    return true;
  }

  const startProg = (key) => { const t = T(key); const p = {}; for (const h of t.hats) p[h] = clone(t.start[h] || []); return JSON.stringify(p); };
  const cardStart = (key, n = 0) => { const p = plants(key), [l, v] = p[n % p.length]; return { ...truthOf(key), [l]: v }; };
  const plantNo = (S) => S.plants?.[keyOf(S)] || 0;
  /** Karttaki yanlış satırı doğrusuna getiren dokunuşlar. */
  function cardSol(key, n = 0) {
    const p = plants(key), [l, v] = p[n % p.length], o = OPTIONS[l], out = ['izle'];
    for (let i = o.indexOf(v); o[i] !== truthOf(key)[l]; i = (i + 1) % o.length) out.push(`kart-${l}`);
    return out;
  }
  function canDeliver(S) {
    const t = task(S);
    if (S.stage !== 'work' || S.stale) return false;
    // oyun kartında oyunu bir kez oynamak yeter
    if (t.type === 'card') return !!(S.found && S.watched) && LINES.some((l) => S.card[l] !== cardStart(keyOf(S), plantNo(S))[l]);
    if (!(S.proven || S.solved?.[keyOf(S)])) return false;
    if (t.type === 'test') return S.moved;
    if (t.type === 'review') return JSON.stringify(S.edit) !== JSON.stringify(t.lines);
    if (t.type === 'train') return CHOICES.some((id) => (S.album[id] || null) !== (t.start[id] || null));
    if (t.type === 'code') return JSON.stringify(S.prog) !== startProg(keyOf(S));
    if (t.type === 'build') return !!(S.build.hero && S.build.goal && count(S.prog));
    if (t.type === 'trim') return S.trim[0] !== 0 || S.trim[1] !== t.clip.length;
    return S.film.join() !== t.frames.join();
  }

  function init() {
    const S = { v: 7, unlocked: 0, mastered: {}, finished: {}, solved: {}, events: [], delivery: null };
    startLevel(S, 0);
    return S;
  }
  function actions(S) {
    const out = [];
    if (S.done) return out;
    out.push({ id: 'idle', label: 'bekle', idle: true });
    if (S.stage === 'solved') { out.push({ id: 'next', label: 'sıradaki' }); return out; }
    if (S.stage === 'end') {
      if (S.li + 1 < LEVELS.length) out.push({ id: 'next', label: 'sıradaki bölüm' });
      else out.push({ id: 'finish', label: 'stüdyoyu kapat' });
      return out;
    }
    const t = task(S);
    // kendi oyununda kahraman ve bitiş seçilmeden oynanacak bir şey yoktur
    if (S.run) out.push({ id: 'seen', label: 'oynayışı bitir' }); else if (t.type !== 'build' || (S.build.hero && S.build.goal)) out.push({ id: 'play', label: t.type === 'trim' ? 'dinle' : t.type === 'film' ? 'oynat' : 'sen oyna' });
    const hintable = S.hint < (lv(S).phase === 'independent' ? 1 : 2);
    if (!S.found) {
      for (const a of out) a.type = a.id.split('-')[0];
      return out;
    }
    if (t.type === 'build') {
      for (const h of ['turp', 'sock']) if (S.build.hero !== h) out.push({ id: `hero-${h}`, label: h });
      for (const g of ['door', 'stars']) if (S.build.goal !== g) out.push({ id: `goal-${g}`, label: g });
      for (const k of ['crate', 'star', 'high', 'none']) if (S.build.tool !== k) out.push({ id: `tool-${k}`, label: k });
      // eşya seçmeden bir yere dokunulursa o yer beklemeye alınır, seçilen eşya oraya konur
      S.build.slots.forEach((x, i) => { if (S.build.tool ? (x || 'none') !== S.build.tool : S.build.pick !== i) out.push({ id: `slot-${i}`, label: `yer ${i + 1}` }); });
    }
    if (t.type === 'test') {
      if (!S.moved) S.items.forEach((x, i) => { if (S.pick === null ? !!x : i !== S.pick && !x) out.push({ id: `yer-${i}`, label: `yer ${i + 1}` }); });
    } else if (t.type === 'card') {
      // önce yeni oyuncu karta göre oynarken izlenir; sonra satıra dokundukça cümlesi değişir
      if (!S.watched) out.push({ id: 'izle', label: 'karta göre oynat' });
      else for (const l of LINES) out.push({ id: `kart-${l}`, label: `${l} satırını değiştir` });
    } else if (t.type === 'code' || t.type === 'build') {
      if (count(S.prog) < capOf(t)) for (const k of t.palette) { if (!(k === 'call' && S.sel?.startsWith('hat_fn'))) out.push({ id: `add-${k}`, label: k }); }
      for (const p of paths(S)) if (p.path !== S.sel) out.push({ id: `sel-${p.path}`, label: p.path });
      const at = S.sel && nodeAt(S, S.sel);
      if (at && (at.node || at.list.length)) out.push({ id: 'del', label: 'sök' });
      if (at && at.node && at.node.k === 'repeat') for (const n of TIMES) if (n !== at.node.n) out.push({ id: `times-${n}`, label: String(n) });
    } else if (t.type === 'review') {
      S.edit.forEach((_, i) => { if (i !== S.row) out.push({ id: `satir-${i}`, label: `${i + 1}. satırı seç` }); });
      if (S.row !== null && S.edit[S.row]) {
        out.push({ id: 'sil', label: 'satırı sil' }, { id: 'kosul', label: 'koşulu değiştir' }, { id: 'olay', label: 'olayı değiştir' });
        if (S.row > 0) out.push({ id: 'yukari', label: 'yukarı al' });
        if (S.row < S.edit.length - 1) out.push({ id: 'asagi', label: 'aşağı al' });
      }
    } else if (t.type === 'train') {
      const n = Object.values(S.album).filter(Boolean).length;
      for (const id of CHOICES) if (S.album[id] || n < ALBUM) out.push({ id: `ornek-${id}`, label: id });
    } else if (t.type === 'trim') {
      for (let i = 0; i < t.clip.length; i++) if (i !== S.trim[0] && i < S.trim[1]) out.push({ id: `bas-${i}`, label: `baş ${i}` });
      for (let i = 1; i <= t.clip.length; i++) if (i !== S.trim[1] && i > S.trim[0]) out.push({ id: `son-${i}`, label: `son ${i}` });
    } else {
      for (let i = 0; i < S.film.length; i++) out.push({ id: `kare-${i}`, label: `kare ${i + 1}` });
      if (S.sel !== null) {
        if (S.sel > 0) out.push({ id: 'sola', label: 'sola al' });
        if (S.sel < S.film.length - 1) out.push({ id: 'saga', label: 'sağa al' });
        out.push({ id: 'kes', label: 'kes' });
      }
      if (S.cut.length) out.push({ id: 'geri', label: 'geri koy' });
    }
    if (hintable) out.push({ id: 'hint', label: 'ipucu' });
    if (snap(S) !== fresh(keyOf(S), S.plants)) out.push({ id: 'reset', label: 'baştan al' });
    if (canDeliver(S)) out.push({ id: 'teslim', label: 'müşteriye teslim et' });
    // tür = eylemin fiili (hedef değil): ekle, seç, dinle…
    for (const a of out) a.type = a.id.split('-')[0];
    return out;
  }
  const taskId = (S) => `${lv(S).id}-${keyOf(S)}`;
  const verdictOf = (S) => { const t = task(S); return t.type === 'code' ? judgeCode(keyOf(S), S.prog) : t.type === 'build' ? judgeBuild(keyOf(S), S.prog, S.build) : t.type === 'test' ? judgeTest(keyOf(S), S.items) : t.type === 'card' ? judgeCard(keyOf(S), S.card) : t.type === 'review' ? judgeReview(keyOf(S), S.edit) : t.type === 'train' ? judgeTrain(keyOf(S), S.album) : { err: t.type === 'trim' ? judgeTrim(S.trim[0], S.trim[1], t.clip) : judgeFilm(S.film, t.order), plan: 0 }; };

  function deliver(S) {
    const t = task(S), key = keyOf(S);
    const info = verdictOf(S), err = info.err;
    const response = t.type === 'code' ? JSON.stringify(S.prog) : t.type === 'build' ? JSON.stringify([S.build.hero, S.build.goal, S.build.slots, S.prog]) : t.type === 'trim' ? S.trim.join('-') : t.type === 'test' ? S.items.map((x) => x || '.').join() : t.type === 'card' ? LINES.map((l) => S.card[l]).join() : t.type === 'review' ? S.edit.map((l) => `${l.hat.slice(4)}:${l.k}:${(l.cond || '').slice(3)}`).join() : t.type === 'train' ? JSON.stringify(S.album) : S.film.join('-');
    emit(S, 'attempt', { levelId: lv(S).id, taskId: taskId(S), stepId: 'teslim', correct: !err, errorCode: err, hintLevel: S.hint, response: response.slice(0, 200) });
    S.delivery = { key, prog: t.type === 'test' || t.type === 'card' ? t.prog : t.type === 'review' ? info.prog : S.prog ? clone(S.prog) : null, album: t.type === 'train' ? { ...S.album } : null, build: t.type === 'build' ? clone(S.build) : t.type === 'test' ? { items: [...S.items] } : null, err, plan: info.plan, num: info.n, who: info.who, n: (S.delivery?.n || 0) + 1 };
    S.fb = { err, key };
    S.tries++;
    // iki başarısız teslimden sonra güçlü yardım açılır; bu sipariş artık ustalık sayılmaz (ilk seferde değil)
    if (err) {
      S.stale = true; S.run = false; S.help = S.tries >= 2;
      // kartta: yanlış değiştirince sıradaki oyuncu başka bir yanıltıcı satırla gelir
      if (t.type === 'card') { (S.plants ||= {})[key] = plantNo(S) + 1; S.watched = false; }
      return;
    }
    (S.solved ||= {})[key] = true;
    // yardımla çözülen beceri, hemen ardından gelen benzer bir işte tek başına çözülür (atlama yok)
    const next = S.queue[S.ti + 1];
    if ((S.hint > 0 || S.help) && !(next && T(next).skill === t.skill)) S.queue.splice(S.ti + 1, 0, `${t.skill}+${++S.spareN}`);
    S.stage = 'solved';
    S.tally.correct++;
    if (S.tries === 1 && S.hint === 0) S.tally.independent++;
  }

  function apply(S, a) {
    const id = a.id;
    if (id === 'idle') return;
    if (id === 'next') {
      if (S.stage === 'solved') {
        S.ti++; S.tally.total++;
        if (S.ti < S.queue.length) return loadTask(S);
        S.stage = 'end'; S.ti = S.queue.length - 1; S.fb = null;
        const t = S.tally;
        const clean = t.independent === t.total;
        S.finished[lv(S).id] = true;
        // bölüm, her becerisinin son işi yardımsız çözülmeden bitmez
        S.mastered[lv(S).id] = true;
        emit(S, 'level_completed', { levelId: lv(S).id, phase: lv(S).phase, tasksTotal: t.total, tasksCorrect: t.correct, tasksIndependentCorrect: t.independent });
        if (lv(S).phase === 'guided') emit(S, 'tutorial_completed', { levelId: lv(S).id });
        S.unlocked = Math.max(S.unlocked, Math.min(S.li + 1, LEVELS.length - 1));
        return;
      }
      return startLevel(S, S.li + 1);
    }
    if (id === 'finish') { S.done = true; return; }
    if (id === 'play') { S.run = true; return; }
    if (id === 'seen') { if (!S.run) return; S.run = false; if (!S.found) S.found = true; else S.proven = true; return; }
    if (id === 'teslim') return deliver(S);
    if (id === 'reset') { const { tries, hint, help, found } = S; loadTask(S); Object.assign(S, { tries, hint, help, found, fb: null }); return; }
    if (id === 'hint') { S.hint++; emit(S, 'hint_used', { levelId: lv(S).id, taskId: taskId(S), hintLevel: S.hint }); S.fb = { hint: S.hint, key: keyOf(S) }; return; }
    if (id.startsWith('hero-')) { S.build.hero = id.slice(5); return changed(S); }
    if (id.startsWith('goal-')) { S.build.goal = id.slice(5); return changed(S); }
    if (id.startsWith('tool-')) {
      S.build.tool = id.slice(5);
      if (S.build.pick != null) { S.build.slots[S.build.pick] = S.build.tool === 'none' ? null : S.build.tool; S.build.pick = null; return changed(S); }
      return;
    }
    if (id.startsWith('slot-')) { const i = Number(id.slice(5)); if (!S.build.tool) { S.build.pick = i; return; } S.build.slots[i] = S.build.tool === 'none' ? null : S.build.tool; return changed(S); }
    if (id.startsWith('yer-')) {
      const i = Number(id.slice(4));
      if (S.items[i]) { S.pick = S.pick === i ? null : i; return; }
      S.items[i] = S.items[S.pick]; S.items[S.pick] = null; S.pick = null; S.moved = true; return changed(S);
    }
    // yeni oyuncu her seferinde güncel (yanlış satırlı) kartla oynar
    if (id === 'izle') { S.watched = true; S.card = cardStart(keyOf(S), plantNo(S)); S.fb = null; S.stale = false; return; }
    if (id.startsWith('satir-')) { S.row = Number(id.slice(6)); return; }
    if (id === 'sil') { S.edit.splice(S.row, 1); S.row = null; return changed(S); }
    if (id === 'yukari' || id === 'asagi') { const j = S.row + (id === 'yukari' ? -1 : 1); [S.edit[S.row], S.edit[j]] = [S.edit[j], S.edit[S.row]]; S.row = j; return changed(S); }
    if (id === 'kosul') { const l = S.edit[S.row]; l.cond = CONDS[(CONDS.indexOf(l.cond) + 1) % CONDS.length]; return changed(S); }
    if (id === 'olay') { const l = S.edit[S.row]; l.hat = ROW_HATS[(ROW_HATS.indexOf(l.hat) + 1) % ROW_HATS.length]; return changed(S); }
    if (id.startsWith('ornek-')) { const k = id.slice(6), v = { '': 'evet', evet: 'hayir', hayir: null }[S.album[k] || '']; if (v) S.album[k] = v; else delete S.album[k]; return changed(S); }
    if (id.startsWith('kart-')) { const l = id.slice(5), o = OPTIONS[l]; S.card[l] = o[(o.indexOf(S.card[l]) + 1) % o.length]; return changed(S); }
    if (id.startsWith('add-')) { insert(S, id.slice(4)); return changed(S); }
    if (id.startsWith('sel-')) { S.sel = id.slice(4); return; }
    if (id === 'del') {
      const at = nodeAt(S, S.sel);
      if (at.node) { at.parent.splice(at.i, 1); S.sel = S.sel.split('.').slice(0, -1).join('.'); } else at.list.pop();
      return changed(S);
    }
    if (id.startsWith('times-')) { nodeAt(S, S.sel).node.n = Number(id.slice(6)); return changed(S); }
    if (id.startsWith('bas-')) { S.trim[0] = Number(id.slice(4)); S.tool = 'a'; return changed(S); }
    if (id.startsWith('son-')) { S.trim[1] = Number(id.slice(4)); S.tool = 'z'; return changed(S); }
    if (id.startsWith('kare-')) { const i = Number(id.slice(5)); S.sel = S.sel === i ? null : i; return; }
    if (id === 'sola' || id === 'saga') {
      const j = S.sel + (id === 'sola' ? -1 : 1);
      [S.film[S.sel], S.film[j]] = [S.film[j], S.film[S.sel]]; S.sel = j; return changed(S);
    }
    if (id === 'kes') { S.cut.push(S.film.splice(S.sel, 1)[0]); S.sel = null; return changed(S); }
    if (id === 'geri') { S.film.push(S.cut.pop()); return changed(S); }
  }

  // ------------------------------------------------------------ doğru yol (testler, ön kontrol, ga tanığı)
  const SOLUTION = Object.fromEntries(Object.entries(TASKS).map(([k, t]) => [k, t.sol]));
  /** Bulunulan durumdan bir sonraki doğru eylem (önek uyumluysa). */
  function nextGood(S) {
    if (S.done) return null;
    if (S.stage === 'solved') return 'next';
    if (S.stage === 'end') return S.li + 1 < LEVELS.length ? 'next' : 'finish';
    const key = keyOf(S), t = task(S), legal = new Set(actions(S).map((a) => a.id));
    if (!S.found) return S.run ? 'seen' : 'play';
    if (t.type === 'card' && S.found && !S.watched) return 'izle';
    const good = !verdictOf(S).err;
    if (good) return legal.has('teslim') ? 'teslim' : S.run ? 'seen' : 'play';
    // çözümü baştan oynatıp bulunulan duruma denk gelen adımı ara
    const probe = clone(S); probe.events = []; loadTask(probe); probe.found = true; const want = snap(S);
    for (const id of t.type === 'card' ? cardSol(key, plantNo(S)) : t.sol) { if (snap(probe) === want && legal.has(id)) return id; apply(probe, { id }); probe.events = []; }
    // yoldan sapıldıysa görev baştan alınır
    return 'reset';
  }
  const fresh = (key, plants) => { const S = { li: 0, ti: 0, queue: [key], solved: {}, events: [], plants }; loadTask(S); return snap(S); };
  const snap = (S) => JSON.stringify([S.prog, S.sel, task(S).type === 'trim' ? S.trim : null, task(S).type === 'film' ? S.film : null, task(S).type === 'build' ? S.build : null, task(S).type === 'test' ? [S.items, S.pick] : null, task(S).type === 'card' ? S.card : null, task(S).type === 'review' ? [S.edit, S.row] : null, task(S).type === 'train' ? CHOICES.map((id) => S.album[id] || null) : null]);

  /** Eski (v2) kayıt: aynı işte kalınır; bitirilmiş stüdyo yeni bölümle açılır. */
  const OLD = [['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz'], ['ses', 'film'], ['uzay', 'kapi']];
  const at = (id) => LEVELS.findIndex((l) => l.id === L(id));
  const home = (key) => LEVELS.findIndex((l) => l.tasks.some((k) => k === key));
  function migrate(S) {
    if (S.v === 7) return S;
    const old = S.v;
    if (old !== 5 && old !== 6) upgrade(S);
    S.v = 7;
    // stüdyoyu bitirmiş kayıt yeni bölümlerle açılır
    if (S.done) { startLevel(S, at('09')); S.delivery = null; return S; }
    // eski kayıttaki oyun kartının alanları başkaydı: iş baştan yüklenir
    if (old !== 5 && old !== 6 && task(S).type === 'card') loadTask(S);
    // Robi'nin önerisi artık damga değil satır düzeltme: iş baştan yüklenir
    delete S.stamps;
    const t = task(S);
    // bu iki işin yargısı ve görünümü değişti: eski teslimin yazısı ve oynayışı gösterilmez
    if (t.type === 'review' || t.type === 'train') { S.fb = null; S.delivery = null; }
    else if (S.delivery && T(S.delivery.key)?.type === 'review') S.delivery = null;
    if (t.type === 'review') {
      // teslim edilmiş iş teslim edilmiş kalır (sayaç iki kez artmaz); yarım kalan satırlardan baştan başlar, ipucu ve yardım korunur
      if (S.stage === 'work') { const { tries, hint, help, found } = S; loadTask(S); Object.assign(S, { tries, hint, help, found }); }
      else Object.assign(S, { edit: clone(t.want), row: null });
    }
    // bölüme sonradan eklenen işler sona gelir
    if (S.stage !== 'end') S.queue.push(...LEVELS[S.li].tasks.filter((k) => !S.queue.includes(k)));
    return S;
  }
  /** Kayıt gösterilebilir mi: bozuk kayıtta boş ekran yerine baştan başlanır. */
  function usable(S) {
    const int = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
    if (!int(S.li, LEVELS.length) || !Array.isArray(S.queue) || !int(S.ti, S.queue.length) || !['work', 'solved', 'end'].includes(S.stage) || !S.tally || !S.solved) return false;
    if (!S.queue.every((k) => typeof k === 'string' && (TASKS[k] || (/^[a-z]+\+\d+$/.test(k) && Object.values(TASKS).some((x) => x.skill === k.split('+')[0]))))) return false;
    const t = task(S);
    return (t.type !== 'build' || Array.isArray(S.build?.slots)) && (t.type !== 'test' || Array.isArray(S.items)) && (t.type !== 'card' || LINES.every((l) => OPTIONS[l].includes(S.card?.[l])))
      && (t.type !== 'review' || Array.isArray(S.edit)) && (t.type !== 'train' || !!S.album)
      && (t.type !== 'trim' || Array.isArray(S.trim)) && (t.type !== 'film' || Array.isArray(S.film)) && !!S.prog;
  }
  function upgrade(S) {
    if (S.queue) {
      if (S.v === 4) return S;
      // sürüm 3: bölüm sırası değişti; eldeki işin bölümü bulunur
      const planned = S.queue.filter((k) => TASKS[k]);
      const li = home(TASKS[S.queue[S.ti]] ? S.queue[S.ti] : planned[0]);
      S.v = 4;
      if (S.done) return S;
      if (li < 0) startLevel(S, 0); else { S.li = li; if (!TASKS[S.queue[S.ti]] && S.queue[S.ti]?.startsWith('kur')) loadTask(S); }
      return S;
    }
    const alt = (S.visit?.[2] || 0) % 2 === 1 && S.li === 2;
    const key = alt ? ['koro', 'gecKopru'][S.ti] : OLD[S.li]?.[S.ti] || 'zipla';
    const done = S.done, ended = S.stage === 'end';
    S.v = 4;
    if (done) return S;
    const li = home(key), queue = [...LEVELS[li].tasks];
    S.li = li; S.queue = queue; S.spareN = 0; S.ti = ended ? queue.length - 1 : queue.indexOf(key);
    if (!ended && (alt || S.li === at('03'))) loadTask(S);
    return S;
  }

  function structureWitness(S0) {
    const S = init(); const out = [];
    for (let i = 0; i < 600 && !S.done; i++) { const id = nextGood(S); out.push(id); apply(S, { id }); }
    return { version: 1, fill: S.done, routes: [{ seed: S0?.seed || 1, actions: out }] };
  }

  const api = {
    LEVELS, TASKS, ERROR_TO_LEVEL, TIMES, MAX_BLOCKS, BOXES, LEAVES, KINDS, HATS, SOLUTION, GROUND, TILE, SPEED,
    T, ITEMS, TARGETS, CHOICES, CONDS, ROW_HATS, ALBUM, capOf, classify, judgeTrain, judgeReview, assemble, praiseFacts, happens, gap, effects, judgeDance, EVENTS, SLOTS, SPOTS, sceneOf, testScene, explore, survey, fewest, testRun, judgeTest, truthOf, judgeCard, cardPlan, cardStart, cardSol, plants, usable, OPTIONS, LINES, judgeBuild, verdictOf, migrate, buildPlans, facts, init, actions, apply, makeSim, stepSim, tapper, customerPlay, failingPlan, judgeCode, judgeTrim, judgeFilm, setProgram, keyOf, task, level: lv, paths, nodeAt, count, canDeliver, nextGood, structureWitness, taskId,
    /** Bitmiş stüdyoyu baştan açar; teslim edilmiş siparişler ve ustalık kaydı durur. */
    restart: (S) => { S.done = false; S.delivery = null; S.solved = {}; startLevel(S, 0); return true; },
    jumpTo: (S, li) => { if (li < 0 || li >= LEVELS.length) return false; startLevel(S, li); return true; },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : (S.li + (S.ti + (S.stage === 'work' ? 0 : 1)) / S.queue.length) / LEVELS.length),
    phase: (S) => LEVELS[S.li].id.slice(-3),
    step: (S) => ({ kind: `${S.stage}:${S.done ? '' : keyOf(S)}` }),
    goodActions: (S) => { const id = nextGood(S); return new Set(id ? [id] : []); },
    tags: (S, a) => (['idle', 'play', 'seen', 'next', 'finish', 'hint', 'reset'].includes(a.id) ? [] : a.id === nextGood(S) ? ['K1:follow'] : ['K1:violate']),
  };
  if (typeof window !== 'undefined') window.GAME_RULES = api; else globalThis.GAME_RULES = api;
})();
