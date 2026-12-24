// Monster Challenge içerik üreteci (saf; DOM yok). Bütün sorular özgündür, MEB sorusu değildir.
// Dil kapsamı: ENG.6.3 (TYMM 2026-2027 İngilizce s.601-609): comparative/superlative, have/has got, whose,
// body parts, appearance, clothes, personality. Açıklamalar Türkçe, soru dili İngilizcedir.
(() => {
  'use strict';
  const MONSTERS = {
    Mimi: { cm: 40, kg: 6 }, Bobo: { cm: 65, kg: 14 }, Gogo: { cm: 95, kg: 48 }, Lulu: { cm: 120, kg: 21 },
  };
  const NAMES = Object.keys(MONSTERS);
  // Kısa sıfatlar: [comparative, superlative, yanlış yazım, ölçü, büyük olan mı]
  const SHORT = {
    tall: ['taller', 'tallest', null, 'cm', 1], short: ['shorter', 'shortest', null, 'cm', 0],
    heavy: ['heavier', 'heaviest', 'heavyer', 'kg', 1], light: ['lighter', 'lightest', null, 'kg', 0],
    old: ['older', 'oldest', null, 'age', 1], young: ['younger', 'youngest', null, 'age', 0],
    fast: ['faster', 'fastest', null, 'kmh', 1], slow: ['slower', 'slowest', null, 'kmh', 0],
  };
  const SPELL = {
    big: ['bigger', 'biggest', 'biger', 'bigest', 'Kısa ünlü + tek ünsüzle biten “big” son harfini ikiler: bigger, biggest.'],
    heavy: ['heavier', 'heaviest', 'heavyer', 'heavyest', '“heavy” sonundaki y, i olur: heavier, heaviest.'],
    lazy: ['lazier', 'laziest', 'lazyer', 'lazyest', '“lazy” sonundaki y, i olur: lazier, laziest.'],
    tidy: ['tidier', 'tidiest', 'tidyer', 'tidyest', '“tidy” sonundaki y, i olur: tidier, tidiest.'],
    crazy: ['crazier', 'craziest', 'crazyer', 'crazyest', '“crazy” sonundaki y, i olur: crazier, craziest.'],
  };
  const LONG = ['patient', 'helpful', 'serious', 'independent', 'organised', 'attractive', 'focused'];
  const IRR = { good: ['better', 'best', 'gooder', 'goodest'], bad: ['worse', 'worst', 'badder', 'baddest'] };
  const SKILLS = ['singer', 'dancer', 'swimmer', 'cook', 'painter', 'goalkeeper'];
  const ITEMS = { Mimi: ['a green leaf'], Bobo: ['a cooking pot'], Lulu: ['a blue umbrella'], Gogo: ['a wooden bucket', 'a rubber boot'] };
  // Türkçe ekler ada göre: -in / -den.
  const GEN = { Mimi: 'Mimi’nin', Bobo: 'Bobo’nun', Gogo: 'Gogo’nun', Lulu: 'Lulu’nun' };
  const ABL = { Mimi: 'Mimi’den', Bobo: 'Bobo’dan', Gogo: 'Gogo’dan', Lulu: 'Lulu’dan' };
  const TR = { fast: 'daha hızlı', old: 'daha yaşlı', young: 'daha genç', tall: 'daha uzun', short: 'daha kısa', heavy: 'daha ağır', light: 'daha hafif', slow: 'daha yavaş' };
  const THINGS = ['wallet', 'purse', 'necklace', 'bracelet', 'swimsuit', 'umbrella', 'bucket', 'boot'];
  // [ipucu cümlesi, doğru, çeldirici, çeldirici, Türkçe açıklama]
  const VOCAB = [
    ['You wear it around your neck.', 'a necklace', 'a bracelet', 'a wallet', 'neck = boyun; boyuna takılan: necklace (kolye).'],
    ['You wear it around your wrist.', 'a bracelet', 'a necklace', 'a pocket', 'wrist = el bileği; bileğe takılan: bracelet (bilezik).'],
    ['You wear them on your feet when you run.', 'trainers', 'tights', 'jewellery', 'feet = ayaklar; koşarken giyilen: trainers (spor ayakkabı).'],
    ['You wear it when you go swimming.', 'a swimsuit', 'a chain', 'a purse', 'swimming = yüzme; swimsuit = mayo.'],
    ['It is between your leg and your foot.', 'an ankle', 'a stomach', 'a heart', 'Bacak ile ayak arası: ankle (ayak bileği).'],
    ['You bend it in the middle of your leg.', 'a knee', 'an ankle', 'a back', 'Bacağın ortasında bükülen yer: knee (diz).'],
    ['The food you eat goes here.', 'your stomach', 'your knee', 'your skin', 'Yediğimiz yemek mideye gider: stomach.'],
    ['It covers all of your body.', 'your skin', 'your heart', 'your ankle', 'Bütün vücudu kaplayan: skin (deri).'],
    ['It is a small place for things in your jeans.', 'a pocket', 'a purse', 'a kit', 'Pantolondaki küçük bölme: pocket (cep).'],
    ['Necklaces and bracelets are examples of this.', 'jewellery', 'trainers', 'tights', 'Kolye ve bilezik takıdır: jewellery.'],
    ['Bobo always says “please” and “thank you”.', 'polite', 'rude', 'lazy', '“Please” ve “thank you” demek kibarlıktır: polite.'],
    ['Lulu puts her things in the right place.', 'tidy', 'crazy', 'rude', 'Eşyalarını yerine koyan kişi: tidy (düzenli).'],
    ['Gogo doesn’t want to get up or work.', 'lazy', 'helpful', 'focused', 'Kalkmak ve çalışmak istemeyen: lazy (tembel).'],
    ['Mimi waits for her turn and never gets angry.', 'patient', 'crazy', 'weak', 'Sırasını sakince bekleyen: patient (sabırlı).'],
    ['Bobo carries the bags for his neighbours.', 'helpful', 'rude', 'serious', 'Komşularının çantalarını taşıyan: helpful (yardımsever).'],
    ['Lulu loves meeting and talking to new friends.', 'social', 'weak', 'lazy', 'Yeni arkadaşlarla konuşmayı seven: social (sosyal).'],
    ['Gogo can do his work without any help.', 'independent', 'lazy', 'patient', 'Yardımsız işini yapan: independent (bağımsız).'],
    ['Mimi thinks only about her work. She doesn’t look around.', 'focused', 'social', 'rude', 'Yalnız işine odaklanan: focused.'],
  ];

  function rng(a, b, c, d) {
    let s = 2166136261;
    for (const n of [a, b, c, d]) s = Math.imul(s ^ (n + 1), 16777619) >>> 0;
    const next = () => {
      s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = (l) => l[int(0, l.length - 1)];
    const shuffle = (l) => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const j = int(0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    return { int, pick, shuffle };
  }
  const UNIT = { cm: 'cm', kg: 'kg', age: 'years old', kmh: 'km/h' };
  function profiles(R, adj, n) {
    const unit = SHORT[adj][3], names = R.shuffle(NAMES).slice(0, n), used = new Set();
    return names.map((name) => {
      let v = MONSTERS[name][unit];
      while (v === undefined || (unit !== 'cm' && unit !== 'kg' && used.has(v))) v = unit === 'age' ? R.int(5, 60) : R.int(3, 29);
      used.add(v); return { name, v, unit: UNIT[unit] };
    });
  }
  const rank = (figs, up) => figs.slice().sort((a, b) => (up ? b.v - a.v : a.v - b.v));
  const o = (t, err) => ({ t, err: err || null });
  const order = (l) => l.map((x) => x.name + x.v).sort().join('');

  // Her şablon: { key, text, fig?, hint, why, opts:[doğru, yanlış, yanlış] }
  const T = {
    whoComp(R) {
      const adj = R.pick(Object.keys(SHORT)), fig = profiles(R, adj, 2), [a, b] = rank(fig, SHORT[adj][4]);
      return { key: adj + order(fig), fig, text: `Which sentence is true and correct?`, rule: 'comp',
        opts: [o(`${a.name} is ${SHORT[adj][0]} than ${b.name}.`), o(`${b.name} is ${SHORT[adj][0]} than ${a.name}.`, 'E_READ'), o(`${a.name} is ${SHORT[adj][0]} that ${b.name}.`, 'E_THAN')],
        hint: `“${SHORT[adj][0]} than”: önce gelen ad, o özelliği daha çok taşıyandır. Karttaki sayıları karşılaştır.`,
        why: `${a.name}: ${a.v} ${a.unit}, ${b.name}: ${b.v} ${b.unit}. Bu yüzden “${a.name} is ${SHORT[adj][0]} than ${b.name}.” Karşılaştırmada “than” kullanılır.` };
    },
    whoSup(R) {
      const adj = R.pick(Object.keys(SHORT)), fig = profiles(R, adj, 3), r = rank(fig, SHORT[adj][4]);
      return { key: adj + order(fig), fig, text: `Who is the ${SHORT[adj][1]}?`, rule: 'sup',
        opts: [o(r[0].name), o(r[1].name, 'E_READ'), o(r[2].name, 'E_READ')],
        hint: `“the ${SHORT[adj][1]}” üçü içinde “en …” olanı sorar. Üç sayıya da bak.`,
        why: `the ${SHORT[adj][1]} = en uçtaki. Sıralama: ${r.map((x) => `${x.name} ${x.v} ${x.unit}`).join(' → ')}.` };
    },
    gapComp(R) {
      const adj = R.pick(Object.keys(SHORT)), fig = profiles(R, adj, 2), [a, b] = rank(fig, SHORT[adj][4]);
      return { key: adj + a.name + b.name, fig, text: `${a.name} is ____ than ${b.name}. (${adj})`, rule: 'comp',
        opts: [o(SHORT[adj][0]), o(SHORT[adj][1], 'E_COMP_SUP'), o(`more ${adj}`, 'E_MORE')],
        hint: 'Boşluktan sonra “than” var: iki kişi karşılaştırılıyor. Kısa sıfata -er gelir.',
        why: `İki kişi ve “than” → kısa sıfat + -er: ${SHORT[adj][0]}. “more” yalnız uzun sıfatlarla, -est ise üç ya da daha çok kişiyle kullanılır.` };
    },
    gapSup(R) {
      const adj = R.pick(Object.keys(SHORT)), fig = profiles(R, adj, 3), a = rank(fig, SHORT[adj][4])[0];
      return { key: adj + order(fig), fig, text: `${a.name} is the ____ of the three. (${adj})`, rule: 'sup',
        opts: [o(SHORT[adj][1]), o(SHORT[adj][0], 'E_COMP_SUP'), o(`most ${adj}`, 'E_MORE')],
        hint: '“the … of the three”: üç kişi içinden en uçtaki. Kısa sıfata -est gelir.',
        why: `Üç kişi içinde “en” → the + kısa sıfat + -est: the ${SHORT[adj][1]}.` };
    },
    than(R) {
      const adj = R.pick(Object.keys(SHORT)), [x, y] = R.shuffle(NAMES), fig = profiles(R, adj, 2), [a, b] = rank(fig, SHORT[adj][4]);
      return { key: adj + a.name + b.name + x[0] + y[0], fig, text: `${a.name} is ${SHORT[adj][0]} ____ ${b.name}.`, rule: 'comp',
        opts: [o('than'), o('that', 'E_THAN'), o('from', 'E_THAN')],
        hint: 'Türkçedeki “-den / -dan” burada tek bir sözcükle söylenir.',
        why: `“${ABL[b.name]} daha …” demek için “from” değil “than” kullanılır: ${SHORT[adj][0]} than ${b.name}.` };
    },
    spell(R) {
      const adj = R.pick(Object.keys(SPELL)), w = SPELL[adj], sup = R.int(0, 1);
      let [a, b] = R.shuffle(NAMES);
      // big/heavy bahçede görülen gerçek ağırlıkla çelişmez.
      if (adj === 'big' || adj === 'heavy') { if (sup) a = 'Gogo'; else if (MONSTERS[a].kg < MONSTERS[b].kg) [a, b] = [b, a]; }
      return { key: adj + sup + a + b, text: sup ? `${a} is the ____ monster in the garden. (${adj})` : `${a} is ____ than ${b}. (${adj})`, rule: 'spell',
        opts: [o(w[sup]), o(w[2 + sup], 'E_SPELL'), o(w[1 - sup], 'E_COMP_SUP')],
        hint: 'Sıfatın son harfine bak: ek gelince yazım değişebilir. Sonra “than” mı “the” mı var, ona bak.', why: w[4] };
    },
    long(R) {
      const adj = R.pick(LONG), sup = R.int(0, 1), [a, b] = R.shuffle(NAMES);
      return { key: adj + sup + a + b, text: sup ? `${a} is the ____ monster of all. (${adj})` : `${a} is ____ than ${b}. (${adj})`, rule: 'long',
        opts: [o(`${sup ? 'most' : 'more'} ${adj}`), o(`${sup ? 'more' : 'most'} ${adj}`, 'E_COMP_SUP'), o(`${adj}${sup ? 'est' : 'er'}`, 'E_LONG_ER')],
        hint: 'Uzun sıfatın kendisi değişmez; önüne bir sözcük gelir. İki kişi mi, hepsi mi?',
        why: `“${adj}” uzun bir sıfat: iki kişide “more ${adj} than”, hepsi içinde “the most ${adj}”.` };
    },
    irregular(R) {
      const adj = R.pick(Object.keys(IRR)), w = IRR[adj], sup = R.int(0, 1), [a, b] = R.shuffle(NAMES), k = R.pick(SKILLS);
      return { key: adj + sup + a + b + k, text: sup ? `${a} is the ____ ${k} in the garden. (${adj})` : `${a} is a ____ ${k} than ${b}. (${adj})`, rule: 'irr',
        opts: [o(w[sup]), o(w[1 - sup], 'E_COMP_SUP'), o(w[2 + sup], 'E_IRREGULAR')],
        hint: `“${adj}” kurala uymaz; ek almaz, sözcük tamamen değişir.`, why: `${adj} → ${w[0]} than → the ${w[1]}. Bu üçlü ezberlenir.` };
    },
    hasGot(R) {
      const n = R.int(0, 2), [a, b] = R.shuffle(NAMES), item = R.pick(['a lovely necklace', 'a new wallet', 'two bracelets', 'a big purse', 'red trainers', 'a sports kit']);
      const subj = n === 0 ? a : n === 1 ? `${a} and ${b}` : R.pick(['I', 'We', 'They']), ok = n === 0 ? 'has got' : 'have got';
      return { key: subj + item, text: `${subj} ____ ${item}.`, rule: 'got',
        opts: [o(ok), o(ok === 'has got' ? 'have got' : 'has got', 'E_HAVE_HAS'), o(ok === 'has got' ? 'is got' : 'are got', 'E_HAVE_HAS')],
        hint: 'Özne tek kişi mi (he / she / it), yoksa I / we / they mi?',
        why: `Tek kişi (he, she, it) → has got. I, you, we, they ve birden çok kişi → have got. Özne burada “${subj}”.` };
    },
    whose(R) {
      const a = R.pick(NAMES), th = R.pick(THINGS);
      return { key: a + th, text: `A: ____ ${th} is this?   B: It’s ${a}’s.`, rule: 'whose',
        opts: [o('Whose'), o('Who', 'E_WHOSE'), o('Where', 'E_WHOSE')],
        hint: 'Cevap bir sahip söylüyor: “… ’s”. Soru “kimin?” demeli.', why: `“${a}’s” = ${GEN[a]}. Kimin olduğunu soran sözcük: Whose. “Who” yalnız “kim” demektir.` };
    },
    owns(R) {
      const a = R.pick(NAMES), item = R.pick(ITEMS[a]), others = R.shuffle(NAMES.filter((n) => n !== a)).slice(0, 2);
      if (R.int(0, 1)) return { key: 'who' + a + item, fig: R.shuffle([a, ...others]).map((name) => ({ name })), text: `Who has got ${item}?`, rule: 'vocab',
        opts: [o(a), ...others.map((n) => o(n, 'E_VOCAB'))], hint: 'Üç resme bak: bu eşya kimin üstünde?', why: `${a} has got ${item}. “Who has got …?” = “… kimde var?”` };
      return { key: a + item, fig: [{ name: a }], text: `What has ${a} got?`, rule: 'vocab',
        opts: [o(item), ...others.map((n) => o(R.pick(ITEMS[n]), 'E_VOCAB'))], hint: `Resme bak: ${a} üstünde ne taşıyor?`, why: `${a} has got ${item}. Sahip olduğu şeyi “has got” ile söyleriz.` };
    },
    vocab(R) {
      const v = R.pick(VOCAB), i = VOCAB.indexOf(v);
      return { key: 'v' + i, text: v[0], sub: i === 2 ? 'What are they?' : i < 10 ? 'What is it?' : 'Which word is right?', rule: 'vocab',
        opts: [o(v[1]), o(v[2], 'E_VOCAB'), o(v[3], 'E_VOCAB')], hint: 'Cümlede bildiğin sözcükleri bul; anlamı onlar taşıyor.', why: v[4] };
    },
    correct(R) {
      const adj = R.pick(LONG), s = R.pick(Object.keys(SHORT)), [a, b] = R.shuffle(NAMES);
      return { key: adj + s + a + b, text: 'Which sentence is correct?', rule: 'long',
        opts: [o(`${a} is more ${adj} than ${b}.`), o(`${a} is ${adj}er than ${b}.`, 'E_LONG_ER'), o(`${a} is more ${s} than ${b}.`, 'E_MORE')],
        hint: 'Kısa sıfat -er alır, uzun sıfatın önüne more gelir. Üç cümleyi buna göre tara.',
        why: `“${adj}” uzun: more ${adj}. “${s}” kısa: more değil, ${SHORT[s][0]}.` };
    },
    chain(R) {
      const adj = R.pick(['old', 'young', 'fast', 'slow']), [a, b, c] = R.shuffle(NAMES), w = SHORT[adj], ask = R.int(0, 1), flip = R.int(0, 1);
      const opp = { old: 'youngest', young: 'oldest', fast: 'slowest', slow: 'fastest' }[adj];
      const two = [`${a} is ${w[0]} than ${b}.`, `${b} is ${w[0]} than ${c}.`]; if (flip) two.reverse();
      const good = ask ? c : a;
      const pr = ask ? [b, c, a] : [a, b, c]; // B'yi eleyen, ipuçlarında yazan cümle
      return { key: adj + a + b + c + ask + flip, text: `${two.join(' ')} Who is the ${ask ? opp : w[1]}?`, rule: 'read',
        reason: proof(R, 'than', { a: pr[0], b: pr[1], z: pr[2], w, order: [a, b, c], about: b, sup: ask ? opp : w[1], ask: `Why isn’t it ${b}?`, sub: two.join(' '),
          hint: `İki ipucundan biri ${GEN[b]} “the ${ask ? opp : w[1]}” olmadığını gösterir. Onu kur.`,
          why: `“${pr[0]} is ${w[0]} than ${pr[1]}.” Bu yüzden ${b}, “the ${ask ? opp : w[1]}” olamaz.` }),
        opts: [o(good), o(b, 'E_READ'), o(ask ? a : c, 'E_READ')],
        hint: 'Üç adı bir çizgi üstünde sırala, sonra soruya dön.', why: `Sıra: ${a} → ${b} → ${c} (${w[0]} olandan başlayarak). Soru “the ${ask ? opp : w[1]}”: ${good}.` };
    },
    owner(R) {
      const adj = R.pick(['fast', 'old', 'young']), fig = profiles(R, adj, 3), [x, y, z] = rank(fig, SHORT[adj][4]), w = SHORT[adj], mid = R.int(0, 1);
      const th = R.pick(['wallet', 'purse', 'bracelet', 'swimsuit']), p = R.pick(['school', 'the bus stop', 'the sports hall', 'the beach']);
      const good = mid ? y : x, clue = mid ? `The owner is ${w[0]} than ${z.name}, but isn’t the ${w[1]}.` : `The owner is ${w[0]} than ${y.name}.`;
      const reason = mid
        ? proof(R, 'the', { a: x.name, w, fig, ask: `Why isn’t it ${x.name}’s?`, sub: clue, hint: `İpucu sahibin “the ${w[1]}” olmadığını söylüyor. Kim öyle?`, why: `${x.name} is the ${w[1]}. İpucu “isn’t the ${w[1]}” dediği için ${x.name} elenir.` })
        : proof(R, 'than', { a: x.name, b: y.name, z: z.name, w, fig, order: [x.name, y.name, z.name], ask: `Why is it ${x.name}’s?`, sub: clue, hint: 'Sorudaki ipucunda kimin adı geçiyor? Onunla karşılaştır.', why: `İpucu “${w[0]} than ${y.name}” diyor. Karta göre bunu yalnız ${x.name} sağlar: ${x.v} ve ${y.v} ${y.unit}.` });
      return { key: order(fig) + th + p + adj + mid, reason, fig, text: `There is a ${th} at ${p}. ${clue} Whose ${th} is it?`, rule: 'read',
        opts: [o(`${good.name}’s`), ...[x, y, z].filter((n) => n !== good).map((n) => o(`${n.name}’s`, 'E_READ'))],
        hint: `Önce “${w[0]} than …” cümlesindeki kişiyi kartta bul. Kim ona göre ${TR[adj]}?`,
        why: mid ? `${ABL[z.name]} ${TR[adj]} iki kişi var: ${x.name} ve ${y.name}. ${x.name} “the ${w[1]}” olduğu için elenir; ${good.name} kalır.` : `${ABL[y.name]} ${TR[adj]} olan tek kişi ${x.name}. ${z.name} öyle değil.` };
    },
    // Cevap bahçededir: öğrenci doğru canavara dokunur.
    tap(R, li) {
      const adj = R.pick(['tall', 'short', 'heavy', 'light']), sup = li ? R.int(0, 1) : 0, fig = profiles(R, adj, 3), [x, y, z] = rank(fig, SHORT[adj][4]), w = SHORT[adj]; // 1. bölümde -est henüz öğretilmedi
      return { key: adj + sup + order(fig), fig, tap: true, text: sup ? `Look at the three monsters. Tap the ${w[1]} one!` : `Which of the three is ${w[0]} than ${y.name}? Tap it!`, rule: sup ? 'sup' : 'comp',
        opts: [o(x.name), o(y.name, 'E_READ'), o(z.name, 'E_READ')],
        hint: sup ? `“the ${w[1]}”: üçünün içinde “en …” olan. Kartta sayılara bak, sonra bahçede ona dokun.` : `“${w[0]} than ${y.name}” = ${ABL[y.name]} ${TR[adj]}. Kartta bul, sonra bahçede dokun.`,
        why: `Sıralama: ${[x, y, z].map((m) => `${m.name} ${m.v} ${m.unit}`).join(' → ')}. ${sup ? `“the ${w[1]}”` : `“${w[0]} than ${y.name}”`}: ${x.name}.` };
    },
    // Şık yok: cümle kelime taşlarıyla kurulur; bir taş fazladır.
    build(R) {
      if (R.int(0, 2)) {
        const adj = R.pick(Object.keys(SHORT)), fig = profiles(R, adj, 2), [a, b] = rank(fig, SHORT[adj][4]), w = SHORT[adj], x = R.pick([['that', 'E_THAN'], ['more', 'E_MORE'], [w[1], 'E_COMP_SUP']]);
        return { key: adj + order(fig) + x[0], fig, text: 'Build the sentence!', sub: `(${adj})`, rule: 'comp', opts: [], answer: [a.name, 'is', w[0], 'than', b.name], tiles: R.shuffle([a.name, 'is', w[0], 'than', b.name, x[0]]), extra: x, swap: [0, 4],
          hint: `Sıra: kim + is + sıfat + than + kim. Kartta ${TR[adj]} olanla başla.`, why: `${a.name} is ${w[0]} than ${b.name}. ${a.name}: ${a.v} ${a.unit}, ${b.name}: ${b.v} ${b.unit}.` };
      }
      const adj = R.pick(LONG), votes = R.shuffle(NAMES).slice(0, 2).map((name) => ({ name, v: 0, unit: 'votes' })), lo = R.int(2, 9); votes[0].v = lo + R.int(3, 9); votes[1].v = lo;
      // Oy sayısı yönü belirler: ters cümle karttaki veriye aykırıdır.
      const a = votes[0].name, b = votes[1].name, fig = R.shuffle(votes), x = R.pick([['most', 'E_COMP_SUP'], [`${adj}er`, 'E_LONG_ER'], ['that', 'E_THAN']]);
      return { key: adj + a + b + x[0], fig, text: 'Build the sentence!', sub: `Votes for “${adj}”`, rule: 'long', opts: [], answer: [a, 'is', 'more', adj, 'than', b], tiles: R.shuffle([a, 'is', 'more', adj, 'than', b, x[0]]), extra: x, swap: [0, 5],
        hint: `Kartta “${adj}” için kim daha çok oy almış? Onunla başla. Uzun sıfatın önüne ne gelir?`, why: `${a} is more ${adj} than ${b}. ${a}: ${votes[0].v} votes, ${b}: ${votes[1].v} votes. Uzun sıfat değişmez, önüne more gelir.` };
    },
  };

  // “Neden?” adımı: doğru cevaptan sonra öğrenci kanıt cümlesini kurar. Fazla taş çoğu zaman doğru ama kanıt olmayan bir adı taşır.
  function proof(R, kind, d) {
    const { a, b, z, w } = d, the = kind === 'the';
    const answer = the ? [a, 'is', 'the', w[1]] : [a, 'is', w[0], 'than', b], x = the ? [w[0], 'E_COMP_SUP'] : [z, 'E_REASON'];
    return { rule: 'read', opts: [], fig: d.fig || null, text: d.ask, sub: d.sub, answer, tiles: R.shuffle([...answer, x[0]]), extra: x, swap: the ? [0, 0] : [0, 4], the, hint: d.hint, why: d.why, order: d.order || null, about: d.about || null, sup: d.sup || null };
  }
  // Kurallı dizilmiş yanlış kanıt cümlesi [ad, is, -er, than, ad]: bilgiye uyuyor mu? Uyuyorsa neden kanıt değil?
  function proofCase(q, w) {
    if (!q.order || w.length !== 5 || w[1] !== 'is' || w[2] !== q.answer[2] || w[3] !== 'than') return null;
    const i = q.order.indexOf(w[0]), j = q.order.indexOf(w[4]); if (i < 0 || j < 0) return null;
    return { yes: i < j, given: !!q.about && j === i + 1 };
  }
  // Hangi sıradan kimin geleceğini haber veren İngilizce tabela. Bölümde öğretilen dili kullanır.
  const CLUES = {
    Mimi: ['It is shorter than Bobo.', 'It is the shortest of the four.', 'It has got a green leaf.'],
    Bobo: ['It is heavier than Mimi, but lighter than Lulu.', 'It isn’t the shortest, but it is shorter than Gogo.', 'It has got a cooking pot.'],
    Lulu: ['It is taller than Gogo.', 'It is the tallest of the four.', 'It has got a blue umbrella.'],
    Gogo: ['It is heavier than Lulu.', 'It is the heaviest of the four.', 'It has got a rubber boot.'],
  };
  // Tabela, o an sorulan yapıyı ya da sözcüğü yazıyorsa cevap verilene kadar kapalı durur.
  const leaks = (q, text) => {
    if (q.tap) return true;
    const good = q.answer ? q.answer.join(' ') : q.opts.find((x) => !x.err).t, free = new Set([...NAMES.map((n) => n.toLowerCase()), 'is', 'the', 'a', 'an', 'your', 's']);
    const words = (t) => t.toLowerCase().split(/[^a-z]+/).filter((x) => x && !free.has(x)), seen = new Set(words(text));
    // Cevap yalnız bir adsa (“Who is the tallest?” → Lulu) sorunun sıfatı da tabelada geçmemeli.
    if (!words(good).length && words(q.text).some((x) => x.length > 4 && seen.has(x))) return true;
    return words(good).some((x) => seen.has(x)) || (/umbrella|bucket|boot/.test(q.text) && words(q.text).some((x) => seen.has(x) && x.length > 3));
  };
  const clue = (kind, li) => CLUES[kind][li === 0 ? 0 : li < 3 ? 1 : (li + kind.length + kind.charCodeAt(0)) % 3];

  // Cümle kurmada hataya özel açıklama.
  function buildNote(q, words, err) {
    const pc = proofCase(q, words);
    if (pc && !pc.yes) return q.about ? 'Bu cümle ipuçlarına uymuyor: tersini söylüyor.' : 'Bu cümle karttaki sayılara uymuyor: tersini söylüyor.';
    if (pc && q.about) return pc.given ? `Bu ipucu doğru, ama ${GEN[q.about]} neden “the ${q.sup}” olmadığını göstermiyor.` : `Bu doğru, ama cümlede ${q.about} yok. Soru ${q.about} hakkında.`;
    if (pc) return words[0] === q.answer[0] ? `Bu doğru, ama sorudaki ipucu ${words[4]} ile değil, ${q.answer[4]} ile karşılaştırıyor.` : `Bu doğru, ama sahibinin ${q.answer[0]} olduğunu göstermiyor.`;
    if (q.order && words[0] !== 'is') return words.filter((x) => NAMES.includes(x)).length > 2 ? 'Bu cümlede yalnız iki ad olur. Sıra: kim + is + sıfat + than + kim.' : 'Sözcük sırası karışmış. Sıra: kim + is + sıfat + than + kim.';
    if (q.order) return '“is” başa gelince soru olur. Düz cümle kur: önce kim?';
    if (q.the) return err === 'E_COMP_SUP' ? `“${q.extra[0]}” iki kişiyi karşılaştırır ve yanında “than” ister. “the” ile -est gelir.` : 'Sözcük sırası karışmış. Sıra: kim + is + the + en üstün sıfat.';
    const x = q.extra[0], long = q.rule === 'long';
    if (words.includes(x)) return x === 'that' ? '“that” burada olmaz; “-den / -dan” için “than” gerekir.' : x === 'more' ? 'Kısa sıfat -er aldıysa önüne “more” gelmez.' : x === 'most' ? '“most” hepsi içinde “en” demektir; iki kişide “more” kullanılır.' : long ? `“${x}” diye bir sözcük yok; uzun sıfat -er almaz.` : `“${x}” hepsi içinde “en” demektir; iki kişide -er kullanılır.`;
    if (err === 'E_READ') return 'Cümlenin yapısı doğru, ama karttaki bilginin tersini söylüyor.';
    if (words[0] === 'is') return '“is” başa gelince soru olur. Düz cümle kur: önce kim?';
    return `Sözcük sırası karışmış. Sıra: kim + is + ${long ? 'more + ' : ''}sıfat + than + kim.`;
  }

  const LEVELS = [
    { id: 'G06-04-12-L01', phase: 'model', n: 8, t: ['tap', 'gapComp', 'whoComp', 'than'], lesson: 'comp' },
    { id: 'G06-04-12-L02', phase: 'guided', n: 8, t: ['tap', 'gapSup', 'whoSup', 'spell'], lesson: 'sup' },
    { id: 'G06-04-12-L03', phase: 'guided', n: 8, t: ['long', 'irregular', 'correct'], lesson: 'long' },
    { id: 'G06-04-12-L04', phase: 'partial', n: 10, t: ['owns', 'hasGot', 'whose', 'vocab', 'vocab'], lesson: 'got' },
    { id: 'G06-04-12-L05', phase: 'independent', n: 10, t: ['tap', 'irregular', 'build', 'hasGot', 'spell', 'vocab', 'build', 'tap', 'whose', 'gapSup'] },
    { id: 'G06-04-12-L06', phase: 'transfer', n: 8, t: ['chain', 'build', 'owner', 'tap', 'correct', 'build', 'owner', 'chain'] },
    { id: 'G06-04-12-L07', phase: 'exam', n: 10, t: ['gapSup', 'chain', 'irregular', 'vocab', 'build', 'whose', 'long', 'owner', 'hasGot', 'spell'] },
  ];
  const ERROR_TO_LEVEL = { E_READ: 'G06-04-12-L01', E_ORDER: 'G06-04-12-L01', E_THAN: 'G06-04-12-L01', E_MORE: 'G06-04-12-L01', E_COMP_SUP: 'G06-04-12-L02', E_SPELL: 'G06-04-12-L02',
    E_LONG_ER: 'G06-04-12-L03', E_IRREGULAR: 'G06-04-12-L03', E_HAVE_HAS: 'G06-04-12-L04', E_WHOSE: 'G06-04-12-L04', E_VOCAB: 'G06-04-12-L04', E_REASON: 'G06-04-12-L06' };

  /** Bir soru: aynı (tohum, seviye, ziyaret, sıra) hep aynı soruyu verir; `avoid` içindeki kimlikler tekrar gelmez. */
  function make(seed, li, visit, i, avoid, tpl) {
    const lv = LEVELS[li], name = tpl || lv.t[i % lv.t.length]; let best = null, age = Infinity;
    for (let k = 0; k < 400; k++) {
      const R = rng(seed, li, visit, i * 401 + k), q = T[name](R, li), id = `${lv.id}-${name}-${q.key.replace(/[^A-Za-z0-9]+/g, '')}`;
      const old = avoid.lastIndexOf(id), out = { id, tpl: name, text: q.text, sub: q.sub || null, fig: q.fig || null, rule: q.rule, hint: q.hint, why: q.why, opts: R.shuffle(q.opts), tap: !!q.tap, answer: q.answer || null, tiles: q.tiles || null, extra: q.extra || null, swap: q.swap || null, reason: lv.phase === 'transfer' && q.reason ? { ...q.reason, id: id + '-why', tpl: name } : null };
      if (old < 0) return out;
      if (old < age) { best = out; age = old; }
    }
    return best; // havuz bittiyse en eski görülen soru yeniden gelir, oyun durmaz
  }
  window.MONSTER_CONTENT = { MONSTERS, NAMES, SHORT, SPELL, LONG, IRR, VOCAB, LEVELS, ERROR_TO_LEVEL, templates: Object.keys(T), make, rng, buildNote, proofCase, clue, leaks };
})();
