// Kelime Fabrikası (G06-03-16) içerik: 5 vardiya, 20 ayrı iş. Kök/ek çözümlemeleri design/KAYNAK.md ile aynı.
(() => {
  const VOWELS = 'aeıioöuü';
  // ---------------------------------------------------------------- iş türleri
  // Kes-ayır: cuts = kaçıncı harften sonra kesileceği. cuts boşsa kelime bölünmez.
  const word = (w, root, pic, mean, extra = {}) => ({ kind: 'word', word: w, root, cuts: extra.cuts || (root === w ? [] : [[...root].length]), pic, mean, traps: {}, made: w, ...extra });
  // Kasa: s = üstündeki yazı; ok = doğru; err/say = yanlışsa kod ve neden; pic = yazı yerine resim.
  const no = (s, err, say, pic) => ({ s, ok: false, err, say, pic });
  const yes = (s, pic, n = 0) => ({ s, ok: true, pic, n });
  // crates: mode one (tek kasa) | set (seç, sonra “Gönder”) | seq (sırayla). row = yuvadaki sabit harfler.
  const crates = (mode, list, extra) => ({ kind: 'crates', mode, crates: list, row: '', pic: null, ...extra });
  // Onar: makine yanlış kurmuş; önce bozuk eki kopar, sonra doğrusunu indir.
  const repair = (wrong, root, order, say, list, extra) => ({ kind: 'repair', word: wrong, root, cuts: [[...root].length], order, say, crates: list, traps: {}, ...extra });
  // Ses olayı: change = değişen harfin sırası (-1: değişmez), to = yeni harf ('' = düşer).
  const letter = (root, suffix, change, to, extra) => ({ kind: 'letter', root, suffix, change, to, ...extra });

  // Dilek: kökün yanına uygun eki sallayıp takar. Tabela: yanlış parçayı söker, doğrusunu takar. Kapı: ses olayını kurar.
  const wish = (root, pic, order, list, made, mean, solvedPic) => ({ kind: 'wish', root, row: root, pic, order, crates: list, made, mean, solvedPic });
  const peel = (parts, pics, means, order) => ({ kind: 'peel', parts, word: parts.join(''), root: parts[0], pics, means, order, made: parts[0] });
  // Çift makine: a = yapım eki (yeni kelime), b = çekim eki (sayı/yer). Üçüncü kasa uyumsuz ektir.
  const twin = (root, a, b, junk, extra) => ({ kind: 'twin', root, row: root, a, b, crates: [{ s: a, ok: true, to: 'a' }, { s: b, ok: true, to: 'b' }, { s: junk, ok: false, to: null }], made: root + a + b, ...extra });
  const sign = (wrong, root, order, say, list, extra) => ({ ...repair(wrong, root, order, say, list, extra), sign: true });
  const gate = (root, suffix, change, to, order) => ({ kind: 'gate', root, suffix, change, to, order, made: change < 0 ? root + suffix : [...root].map((c, i) => (i === change ? to : c)).join('') + suffix });

  const family = (root, kin, strangers, order) => crates('set', [...kin.map((w) => yes(w)), ...Object.entries(strangers).map(([w, say]) => no(w, 'E_AKRABA', say))], { family: true, root, order, made: kin.join(' · '), mean: `Aynı kök ve anlam bağı: ${root} ailesi.` });
  const uyum = (ince) => (ince ? 'Kökün son ünlüsü ince; ekin ünlüsü de ince olmalı.' : 'Kökün son ünlüsü kalın; ekin ünlüsü de kalın olmalı.');

  const ITEMS = {
    // ---------- 1 kök ve ek
    gozluk: word('gözlük', 'göz', 'gozluk', 'gözlük: göze takılan araç. “-lük” yeni kelime yaptı.'),
    sutcu: word('sütçü', 'süt', 'sutcu', 'sütçü: süt satan kişi. “-çü” yeni kelime yaptı.'),
    disci: word('dişçi', 'diş', 'disci', 'dişçi: diş hekimi. “-çi” yeni kelime yaptı.'),
    tuzluk: word('tuzluk', 'tuz', 'tuzluk', 'tuzluk: içine tuz konan kap. “-luk” yeni kelime yaptı.'),
    kapiciw: word('kapıcı', 'kapı', null, 'kapıcı: apartman görevlisi. “-cı” yeni kelime yaptı.'),
    simitciw: word('simitçi', 'simit', 'simitci', 'simitçi: simit satan kişi. “-çi” yeni kelime yaptı.'),
    atciw: word('atçı', 'at', null, 'atçı: at yetiştiren kişi. “-çı” yeni kelime yaptı.'),
    // ---------- 2 dilekten kelime kur
    wtuzlu: wish('tuz', 'tuz', 'İstek: içinde tuz olan.', [yes('lu'), no('suz', 'E_ANLAM', '“tuzsuz”: tuzu olmayan.'), no('cu', 'E_ANLAM', '“tuzcu”: tuz satan kişi.')], 'tuzlu', 'tuzlu: içinde tuz olan.', 'tuz'),
    wevsiz: wish('ev', null, 'İstek: evi olmayan.', [yes('siz'), no('li', 'E_ANLAM', '“evli”: evlenmiş ya da evi olan.'), no('ci', 'E_ANLAM', '“evci”: tatilde evine giden yatılı öğrenci.')], 'evsiz', 'evsiz: evi olmayan.'),
    wsutcu: wish('süt', 'sut', 'İstek: süt satan kişi.', [yes('çü'), no('lü', 'E_ANLAM', '“sütlü”: içinde süt olan.'), no('süz', 'E_ANLAM', '“sütsüz”: sütü olmayan.')], 'sütçü', 'sütçü: süt satan kişi.', 'sutcu'),
    wgozluk: wish('göz', 'goz', 'İstek: göze takılan araç.', [yes('lük'), no('cü', 'E_ANLAM', '“gözcü”: gözetleyen kişi.'), no('süz', 'E_ANLAM', '“gözsüz”: gözü olmayan.')], 'gözlük', 'gözlük: göze takılan araç.', 'gozluk'),
    wkitaplik: wish('kitap', 'kitaplar', 'İstek: içine kitap dizilen mobilya.', [yes('lık'), no('çı', 'E_ANLAM', '“kitapçı”: kitap satan kişi.'), no('sız', 'E_ANLAM', '“kitapsız”: kitabı olmayan.')], 'kitaplık', 'kitaplık: kitap dizilen mobilya.', 'kitaplik'),
    wsusuz: wish('su', null, '“Bu çölde bir damla yok.” Çöl nasıl? Kelimesini yap.', [yes('suz'), no('lu', 'E_ANLAM', '“sulu”: içinde su olan.'), no('cu', 'E_ANLAM', '“sucu”: su satan kişi.')], 'susuz', 'susuz: suyu olmayan.'),
    wboyaci: wish('boya', 'boya', '“Ali duvarları renklendirerek para kazanıyor.” Ali kim?', [yes('cı'), no('lı', 'E_ANLAM', '“boyalı”: boyanmış olan.'), no('sız', 'E_ANLAM', '“boyasız”: boyanmamış olan.')], 'boyacı', 'boyacı: boyama işini meslek edinen.', 'boyaci'),
    wtuzsuz: wish('tuz', 'tuz', '“Aşçı bu çorbaya hiç serpmemiş.” Çorba nasıl?', [yes('suz'), no('lu', 'E_ANLAM', '“tuzlu”: tuzu olan.'), no('cu', 'E_ANLAM', '“tuzcu”: tuz satan kişi.')], 'tuzsuz', 'tuzsuz: tuzu olmayan.', 'corba'),
    // ---------- 4 kökü bulana kadar sök
    psimit: peel(['simit', 'çi'], ['simit', 'simitci'], ['simit: halka biçimli, susamlı yiyecek.', 'simitçi: simit satan kişi.'], 'Makine söküyor: “simitçi”.'),
    pgozlukcu: peel(['göz', 'lük', 'çü'], ['goz', 'gozluk', 'gozlukcu'], ['göz: görme organı.', 'gözlük: göze takılan araç.', 'gözlükçü: gözlük yapan veya satan.'], '“gözlükçü”: kök kalana kadar sondan sök.'),
    psutculer: peel(['süt', 'çü', 'ler'], ['sut', 'sutcu', 'sutcu'], ['süt: beyaz içecek.', 'sütçü: süt satan kişi.', 'sütçüler: birden çok sütçü.'], '“sütçüler”: kök kalana kadar sondan sök.'),
    pkitaplik: peel(['kitap', 'lık'], ['kitaplar', 'kitaplik'], ['kitap: okunan eser.', 'kitaplık: kitap dizilen mobilya.'], '“kitaplık”: kök kalana kadar sondan sök.'),
    ptuzluklar: peel(['tuz', 'luk', 'lar'], ['tuz', 'tuzluk', 'tuzluk'], ['tuz: yemeğe tat veren madde.', 'tuzluk: tuz konan kap.', 'tuzluklar: birden çok tuzluk.'], '“tuzluklar”: kök kalana kadar sondan sök.'),
    pmasal: peel(['masal'], ['masal'], ['masal: hayale dayanan hikâye.'], '“masal”: sökülecek ek var mı? Yoksa “Kök bu” de.'),
    pbalikcilar: peel(['balık', 'çı', 'lar'], ['balik', 'balikci', 'balikci'], ['balık: suda yaşayan hayvan.', 'balıkçı: balık tutan veya satan.', 'balıkçılar: birden çok balıkçı.'], '“Balıkçılar ağlarını topluyor.” İlk kelimeyi köküne kadar sök.'),
    pkazak: peel(['kazak'], ['kazak'], ['kazak: örme üst giysisi.'], '“Dedem kazak giydi.” “kazak” kelimesini köküne kadar sök.'),
    pyolcular: peel(['yol', 'cu', 'lar'], ['yol', 'yolcu', 'yolcu'], ['yol: gidip gelinen yer.', 'yolcu: yolculuğa çıkan kişi.', 'yolcular: birden çok yolcu.'], '“Yolcular otobüse bindi.” İlk kelimeyi köküne kadar sök.'),
    // ---------- 3 ek var mı yok mu
    balik: word('balık', 'balık', 'balik', 'balık: suda yaşayan hayvan. Ek almamış, kendisi kök.', { machine: 3, traps: { 3: { pic: 'bal', say: '“bal” tatlı bir yiyecektir; balıkla anlam bağı yok. “-ık” burada ek değil.' } } }),
    balikci: word('balıkçı', 'balık', 'balikci', 'balıkçı: balık tutan veya satan kişi.', { machine: 5, traps: { 3: { pic: 'bal', say: '“bal” balıkla ilgili değil. Balıkçı balıkla uğraşır.' } } }),
    pastaci: word('pastacı', 'pasta', 'pastaci', 'pastacı: pasta yapan veya satan kişi.', { machine: 3, traps: { 3: { pic: 'pas', say: '“pas” metaldeki lekedir; pastacıyla bağı yok.' } } }),
    kazak: word('kazak', 'kazak', 'kazak', 'kazak: örme üst giysisi. Ek almamış, kendisi kök.', { machine: 3, traps: { 3: { pic: 'kaz', say: '“kaz” bir kuştur; kazakla anlam bağı yok.' } } }),
    masal: word('masal', 'masal', 'masal', 'masal: hayale dayanan hikâye. Ek almamış, kendisi kök.', { machine: 4, traps: { 4: { pic: 'masa', say: '“masa” bir eşyadır; masalla anlam bağı yok.' } } }),
    pasta: word('pasta', 'pasta', 'pasta', 'pasta: tatlı bir yiyecek. Ek almamış, kendisi kök.', { machine: 3, traps: { 3: { pic: 'pas', say: '“pas” metaldeki lekedir; pastayla bağı yok.' } } }),
    // ---------- 5 yeni kelime yapanlar (seç ve gönder)
    ailegoz: crates('belt', [yes('gözlük'), yes('gözlükçü'), no('gözler', 'E_YAPIM_CEKIM', '“gözler” hâlâ göz; yalnız sayısı arttı.'), no('gözüm', 'E_YAPIM_CEKIM', '“gözüm” yine göz; kimin olduğunu söyler.')], { row: '', pic: 'goz', order: '“göz”den gelen kelimeleri ayır: yeni kelime mi, aynı şey mi?', made: 'gözlük, gözlükçü', mean: 'Yapım eki yeni kelime yapar; çekim eki kelimeyi cümleye uydurur.' }),
    aileyol: crates('belt', [yes('yolcu'), no('yollar', 'E_YAPIM_CEKIM', '“yollar” hâlâ yol; yalnız sayısı arttı.'), no('yoldan', 'E_YAPIM_CEKIM', '“yoldan” hâlâ yol; ayrıldığın yeri söyler.'), no('yolda', 'E_YAPIM_CEKIM', '“yolda” hâlâ yol; bulunduğun yeri söyler.')], { pic: 'yol', order: '“yol”dan gelen kelimeleri ayır: yeni kelime mi, aynı şey mi?', made: 'yolcu', mean: 'yolcu yeni bir kelime: yolculuğa çıkan kişi.' }),
    ailekitap: crates('belt', [yes('kitapçı'), yes('kitaplık'), yes('kitapçık'), no('kitaplar', 'E_YAPIM_CEKIM', '“kitaplar” hâlâ kitap; yalnız sayısı arttı.')], { pic: 'kitaplar', order: '“kitap”tan gelen kelimeleri ayır: yeni kelime mi, aynı şey mi?', made: 'kitapçı, kitaplık, kitapçık', mean: 'Üç yeni kelime çıktı: satıcı, mobilya, küçük kitap.' }),
    ailesut: crates('belt', [yes('sütçü'), yes('sütlü'), no('sütler', 'E_YAPIM_CEKIM', '“sütler” hâlâ süt; yalnız sayısı arttı.'), no('sütten', 'E_YAPIM_CEKIM', '“sütten” hâlâ süt; neyden olduğunu söyler.')], { pic: 'sut', order: '“süt”ten gelen kelimeleri ayır: yeni kelime mi, aynı şey mi?', made: 'sütçü, sütlü', mean: 'sütçü ve sütlü yeni kelimelerdir.' }),
    // ---------- 6 iki makine: yeni kelime mi, sayı/yer mi
    tsut: twin('süt', 'çü', 'ler', 'lar', { pic: 'sut', newPic: 'sutcu', b_: 'many', order: '“Köyden ___ geldi.” (süt) Makineleri besle.' }),
    tkitap: twin('kitap', 'çı', 'lar', 'ler', { pic: 'kitaplar', newPic: 'kitapci', b_: 'many', order: '“Çarşıda ___ yan yana.” (kitap) Makineleri besle.' }),
    tgoz: twin('göz', 'lük', 'ler', 'lar', { pic: 'goz', newPic: 'gozluk', b_: 'many', order: '“Rafa yeni ___ kondu.” (göz) Makineleri besle.' }),
    ttuz: twin('tuz', 'luk', 'ta', 'te', { pic: 'tuz', newPic: 'tuzluk', b_: 'in', order: '“Biraz tuz ___ kalmış.” (tuz) Makineleri besle.' }),
    tboya: twin('boya', 'cı', 'lar', 'ler', { pic: 'boya', newPic: 'boyaci', b_: 'many', order: '“Duvarı ___ boyadı.” (boya) Makineleri besle.' }),
    tkitaplik: twin('kitap', 'lık', 'ta', 'te', { pic: 'kitaplar', newPic: 'kitaplik', b_: 'in', order: '“Defterim ___ kaldı.” (kitap) Makineleri besle.' }),
    tsimit: twin('simit', 'çi', 'ler', 'lar', { pic: 'simit', newPic: 'simitci', b_: 'many', order: '“Sabah ___ erken çıkar.” (simit) Makineleri besle.' }),
    tbalik: twin('balık', 'çı', 'dan', 'den', { pic: 'balik', newPic: 'balikci', b_: 'from', order: '“Taze balığı ___ aldık.” (balık) Makineleri besle.' }),
    // ---------- 7 eklerin sırası
    srkitap: crates('seq', [yes('lık', null, 0), yes('lar', null, 1), no('ler', 'E_UYUM', uyum(false))], { row: 'kitap', pic: 'kitaplar', order: 'Birden çok kitap dolabı yap: ekleri sırayla indir.', made: 'kitaplıklar', solvedPic: 'kitaplik', mean: 'Önce yapım eki (-lık), sonra çekim eki (-lar).' }),
    srsimit: crates('seq', [yes('çi', null, 0), yes('ler', null, 1), no('lar', 'E_UYUM', uyum(true))], { row: 'simit', pic: 'simit', order: 'Birden çok simit satıcısı yap: ekleri sırayla indir.', made: 'simitçiler', solvedPic: 'simitci', mean: 'Önce yapım eki (-çi), sonra çekim eki (-ler).' }),
    srtuz: crates('seq', [yes('luk', null, 0), yes('lar', null, 1), no('lük', 'E_UYUM', uyum(false))], { row: 'tuz', pic: 'tuz', order: 'Birden çok tuz kabı yap: ekleri sırayla indir.', made: 'tuzluklar', solvedPic: 'tuzluk', mean: 'Önce yapım eki (-luk), sonra çekim eki (-lar).' }),
    srboya: crates('seq', [yes('cı', null, 0), yes('lar', null, 1), no('ler', 'E_UYUM', uyum(false))], { row: 'boya', pic: 'boya', order: 'Birden çok boya ustası yap: ekleri sırayla indir.', made: 'boyacılar', solvedPic: 'boyaci', mean: 'Önce yapım eki (-cı), sonra çekim eki (-lar).' }),
    // ---------- 8 çarşıdaki yanlış tabela
    onboya: sign('boyalı', 'boya', 'Boya ustasının dükkânı: tabela yanlış.', '“boyalı”: boyanmış olan.', [yes('cı'), no('sız', 'E_ANLAM', '“boyasız”: boyanmamış olan.'), no('ci', 'E_UYUM', '“boyaci” diye yazılmaz.')], { pic: 'boya', solvedPic: 'boyaci', made: 'boyacı', mean: 'boyacı: boyama işini meslek edinen.' }),
    onsut: sign('sütlü', 'süt', 'Süt satılan dükkân: tabela yanlış.', '“sütlü”: içinde süt olan.', [yes('çü'), no('süz', 'E_ANLAM', '“sütsüz”: sütü olmayan.'), no('lük', 'E_ANLAM', '“sütlük”: süt konan kap.')], { pic: 'sut', solvedPic: 'sutcu', made: 'sütçü', mean: 'sütçü: süt satan kişi.' }),
    onkitap: sign('kitaplık', 'kitap', 'Kitap satılan dükkân: tabela yanlış.', '“kitaplık”: kitap dizilen mobilya.', [yes('çı'), no('lı', 'E_ANLAM', '“kitaplı”: kitabı olan.'), no('sız', 'E_ANLAM', '“kitapsız”: kitabı olmayan.')], { pic: 'kitaplar', solvedPic: 'kitapci', made: 'kitapçı', mean: 'kitapçı: kitap satan kişi veya yer.' }),
    ontuz: sign('tuzlu', 'tuz', 'Tuz satılan dükkân: tabela yanlış.', '“tuzlu”: tuzu olan.', [yes('cu'), no('suz', 'E_ANLAM', '“tuzsuz”: tuzu olmayan.'), no('luk', 'E_ANLAM', '“tuzluk”: tuz konan kap.')], { pic: 'tuz', solvedPic: 'tuz', made: 'tuzcu', mean: 'tuzcu: tuz satan kişi.' }),
    ondemir: sign('demirli', 'demir', 'Demir ustasının dükkânı: tabela yanlış.', '“demirli”: içinde demir olan.', [yes('ci'), no('siz', 'E_ANLAM', '“demirsiz”: demiri olmayan.'), no('ler', 'E_ANLAM', '“demirler”: birden çok demir.')], { made: 'demirci', mean: 'demirci: demirden eşya yapan.' }),
    onbalik: sign('balıklı', 'balık', 'Tezgâhta balık satılıyor: tabela yanlış.', '“balıklı”: balığı olan.', [yes('çı'), no('sız', 'E_ANLAM', '“balıksız”: balığı olmayan.'), no('çi', 'E_UYUM', '“balıkçi” diye yazılmaz.')], { pic: 'balik', solvedPic: 'balikci', made: 'balıkçı', mean: 'balıkçı: balık tutan veya satan.' }),
    onbal: sign('ballı', 'bal', 'Bal satılan dükkân: tabela yanlış.', '“ballı”: içinde bal olan.', [yes('cı'), no('lar', 'E_ANLAM', '“ballar”: birden çok bal.'), no('ci', 'E_UYUM', '“balci” diye yazılmaz.')], { pic: 'bal', solvedPic: 'bal', made: 'balcı', mean: 'balcı: bal elde eden veya satan.' }),
    onayak: sign('ayakkabılık', 'ayakkabı', 'Taban diken ustanın dükkânı: tabela yanlış.', '“ayakkabılık”: ayakkabı konan dolap.', [yes('cı'), no('lar', 'E_ANLAM', '“ayakkabılar”: birden çok ayakkabı.'), no('da', 'E_ANLAM', '“ayakkabıda”: ayakkabının içinde.')], { made: 'ayakkabıcı', mean: 'ayakkabıcı: ayakkabı yapan veya satan.' }),
    // ---------- 9 cümlede ne anlatılıyor (resim indir)
    cmkitaplik: crates('one', [yes('kitaplık', 'kitaplik'), no('kitapçı', 'E_ANLAM', 'Cümlede “camı sildi” diyor: bir eşya. Kitapçı kitap satar.', 'kitapci'), no('kitaplar', 'E_ANLAM', '“kitaplık” kitapların kendisi değil, durdukları yerdir.', 'kitaplar')], { order: '“Dedem, ciltleri dizdiği mobilyanın camını sildi.” Hangisi?', made: 'kitaplık', mean: '“-lık” burada eşya adı yaptı.' }),
    cmtuzluk: crates('one', [yes('tuzluk', 'tuzluk'), no('tuz', 'E_ANLAM', 'Masaya istenen tuzun kendisi değil, kabı.', 'tuz'), no('çorba', 'E_ANLAM', 'Cümlede bir kap isteniyor, yemek değil.', 'kase')], { order: '“Serpmek için o küçük kabı uzatır mısın?” İstenen hangisi?', made: 'tuzluk', mean: '“-luk” burada kap adı yaptı.' }),
    cmgozluk: crates('one', [yes('gözlükçü', 'gozlukcu'), no('gözlük', 'E_ANLAM', 'Gözlük onaramaz; onaran bir kişi.', 'gozluk'), no('göz', 'E_ANLAM', 'Sapı onaran bir meslek sahibi.', 'goz')], { order: '“Camlı çerçevemin sapını ustası onardı.” Onaran hangisi?', made: 'gözlükçü', mean: '“-çü” meslek adı yaptı.' }),
    cmkulak: crates('one', [yes('kulaklık', 'kulaklik'), no('kulak', 'E_ANLAM', 'Çekmeceye kulağın konmaz; bir eşya.', 'kulak'), no('balıkçı', 'E_ANLAM', 'Cümlede bir eşyadan söz ediliyor.', 'balikci')], { order: '“Müzik dinlediğim aracı çekmeceye koydum.” Hangisi?', made: 'kulaklık', mean: '“-lık” araç adı yaptı.' }),
    // ---------- 10 eke uygun kök (ek bekliyor): her çeldirici de gerçek bir kelime kurar
    kkdemir: crates('one', [yes('demir'), no('peynir', 'E_ANLAM', '“peynirci”: peynir yapan veya satan.'), no('gemi', 'E_ANLAM', '“gemici”: gemide çalışan.')], { tail: 'ci', order: 'Metali kızdırıp döverek eşya yapan kişiyi kur: kökü seç.', made: 'demirci', mean: 'demirci: demir eşya yapan veya onaran.' }),
    kkodun: crates('one', [yes('odun'), no('oyun', 'E_ANLAM', '“oyuncu”: oyunda oynayan.'), no('yol', 'E_ANLAM', '“yolcu”: yolculuğa çıkan.')], { tail: 'cu', order: 'Ağaç kesip yakacak satan kişiyi kur: kökü seç.', made: 'oduncu', mean: 'oduncu: odun kesen veya satan.' }),
    kkbal: crates('one', [yes('bal'), no('kapı', 'E_ANLAM', '“kapıcı”: apartman görevlisi.'), no('yama', 'E_ANLAM', '“yamacı”: ayakkabı onaran.')], { tail: 'cı', order: 'Arı besleyip tatlı satan kişiyi kur: kökü seç.', made: 'balcı', mean: 'balcı: bal elde eden veya satan.' }),
    kkgemi: crates('one', [yes('gemi'), no('deri', 'E_ANLAM', '“derici”: deri işleyen veya satan.'), no('peynir', 'E_ANLAM', '“peynirci”: peynir satan.')], { tail: 'ci', order: 'Denizde yolculuk eden araçta çalışanı kur: kökü seç.', made: 'gemici', mean: 'gemici: gemide çalışan.' }),
    // ---------- 11 müşterinin isteği: kök ve ek birlikte
    mudisci: crates('seq', [yes('diş', null, 0), yes('çi', null, 1), no('göz', 'E_ANLAM', 'Ağrıyan yer göz değil.'), no('siz', 'E_ANLAM', '“dişsiz” dişi olmayan demektir.')], { pic: null, order: '“Ağzımda sızı var, beni iyileştirecek birini arıyorum.”', made: 'dişçi', solvedPic: 'disci', mean: 'diş + -çi: diş hekimi.' }),
    mutuzluk: crates('seq', [yes('tuz', null, 0), yes('luk', null, 1), no('süt', 'E_ANLAM', 'Sofrada serpilen şey istiyor.'), no('suz', 'E_ANLAM', '“tuzsuz” kap değildir.')], { order: '“Sofraya, yemeğe serpeceğim şeyi koyacak bir kap lazım.”', made: 'tuzluk', solvedPic: 'tuzluk', mean: 'tuz + -luk: tuz kabı.' }),
    mubalik: crates('seq', [yes('balık', null, 0), yes('çı', null, 1), no('bal', 'E_ANLAM', 'Ağla denizden bal tutulmaz.'), no('lı', 'E_ANLAM', '“balıklı” içinde balık olan demektir.')], { order: '“Ağını denize atıp akşam tezgâh açan birini arıyorum.”', made: 'balıkçı', solvedPic: 'balikci', mean: 'balık + -çı: balık tutan veya satan kişi.' }),
    muayak: crates('seq', [yes('ayakkabı', null, 0), yes('cı', null, 1), no('halı', 'E_ANLAM', 'Tabanı açılan şey halı değil.'), no('sız', 'E_ANLAM', '“-sız” yokluk bildirir; kişi yapmaz.')], { order: '“Pabucumun tabanı açıldı, onu dikecek bir usta arıyorum.”', made: 'ayakkabıcı', mean: 'ayakkabı + -cı: ayakkabı yapan veya satan kişi.' }),
    // ---------- 12 aileyi topla: kökle anlam bağı olanları ipiyle çek
    famkar: family('kar', ['karlı', 'kardan'], { kardeş: '“kardeş”: aynı anne babanın çocuğu.', karga: '“karga”: bir kuş.' }, 'Makine topluyor: “kar” ailesi.'),
    fambal: family('bal', ['ballı', 'balcı'], { balık: '“balık”: suda yaşayan hayvan.', balkon: '“balkon”: evin dışa çıkık bölümü.' }, '“bal” ailesini köke çek.'),
    famkaz: family('kaz', ['kazlar', 'kazdan'], { kazak: '“kazak”: örme üst giysisi.', kazan: '“kazan”: büyük kap.' }, 'Kuş olan “kaz”ın ailesini köke çek.'),
    famtuz: family('tuz', ['tuzsuz', 'tuzluk', 'tuzlu'], { tuzak: '“tuzak”: av yakalama düzeni.' }, '“tuz” ailesini köke çek.'),
    famsu: family('su', ['susuz', 'sulu', 'sucu'], { susam: '“susam”: küçük tohumlu bitki.', sucuk: '“sucuk”: baharatlı bir yiyecek.' }, '“su” ailesini köke çek.'),
    fampas: family('pas', ['paslı', 'paslar'], { pasta: '“pasta”: tatlı bir yiyecek.', paspas: '“paspas”: ayak silinen örtü.' }, '“Demiri pas sarmış.” “pas” ailesini köke çek.'),
    fammasa: family('masa', ['masada', 'masalar'], { masal: '“masal”: hayale dayanan hikâye.', masaj: '“masaj”: ovarak yapılan bakım.' }, '“Yemek masaya kondu.” “masa” ailesini topla.'),
    famat: family('at', ['atlı', 'atçı'], { atkı: '“atkı”: boyna sarılan örgü.', atlas: '“atlas”: harita kitabı.' }, '“Çiftlikte bir at gördük.” “at” ailesini topla.'),
  };

  // ---------- 13 ve 15: ses kasaları (seç ve gönder)
  const sesler = (key, order, good, bad, code, why, mean) => {
    ITEMS[key] = crates('set', [...good.map((s) => yes(s)), ...bad.map((s) => no(s, code, `“${s}” ${why}`))], { order: `${order} “Gönder”e bas.`, made: good.join(' · '), mean });
  };
  sesler('unkalin', 'Kalın ünlüleri indir.', ['a', 'o'], ['e', 'i', 'ü'], 'E_UNLU_NITELIK', 'ince ünlüdür.', 'Kalın ünlüler: a ı o u. İnce ünlüler: e i ö ü.');
  sesler('unince', 'İnce ünlüleri indir.', ['ö', 'i', 'e'], ['ı', 'u'], 'E_UNLU_NITELIK', 'kalın ünlüdür.', 'İnce ünlüler: e i ö ü.');
  sesler('unyuvarlak', 'Dudakları yuvarlayan ünlüleri indir.', ['u', 'ö'], ['a', 'i', 'e'], 'E_UNLU_NITELIK', 'düz ünlüdür.', 'Yuvarlak ünlüler: o ö u ü.');
  sesler('undar', 'Ağzı az açtıran (dar) ünlüleri indir.', ['ı', 'ü'], ['a', 'o', 'e'], 'E_UNLU_NITELIK', 'geniş ünlüdür.', 'Dar ünlüler: ı i u ü. Geniş ünlüler: a e o ö.');
  // ---------- 15 sert / yumuşak: kelimenin harflerine damga vur
  const stamp = (key, word, hard, mean) => { ITEMS[key] = { kind: 'stamp', word, hard, made: word, mean, order: `“${word}”: ${hard ? 'sert' : 'yumuşak'} ünsüzleri damgala.` }; };
  stamp('sert', 'kitapçı', true, 'kitapçı: k, t, p, ç sert ünsüzdür.');
  stamp('yumusak', 'gözlükçü', false, 'gözlükçü: g, z, l yumuşak ünsüzdür.');
  stamp('sert2', 'balıkçı', true, 'balıkçı: k ve ç sert ünsüzdür.');
  stamp('yumusak2', 'demirci', false, 'demirci: d, m, r, c yumuşak ünsüzdür.');

  // ---------- 14 uyumu bozan kasa
  const bozuk = (key, wrong, goods, fix) => {
    ITEMS[key] = crates('one', [yes(wrong), ...goods.map((s) => no(s, 'E_UYUM', `“${s}” uyumlu: son ünlü ile ekin ünlüsü aynı türden.`))], { order: 'Ünlü uyumu bozuk olan kasayı indir.', made: fix, mean: `Doğrusu “${fix}”: kalın ünlüden sonra kalın, inceden sonra ince.` });
  };
  bozuk('bzsokak', 'sokakler', ['evler', 'kapıda', 'gözden'], 'sokaklar');
  bozuk('bzev', 'evda', ['yolda', 'sütler', 'bardaklar'], 'evde');
  bozuk('bzdefter', 'defterlar', ['halılar', 'dişler', 'balıklar'], 'defterler');
  bozuk('bzdolap', 'dolapde', ['simitte', 'tuzdan', 'kitaplar'], 'dolapta');

  // ---------- 16 pekiştirme: ön parçaya harf
  const pek = (key, base, head, good, bad, result) => {
    ITEMS[key] = crates('one', [yes(good), ...bad.map((s) => no(s, 'E_PEKISTIRME', `“${head}${s}${base}” diye bir kelime yok; kulağa da dene.`))], { row: base, head, order: `“çok ${base}” demek için doğru harf kasasını indir.`, made: result, mean: `${result}: “${base}” anlamı güçlendi.` });
  };
  pek('pkmavi', 'mavi', 'ma', 's', ['m', 'p', 'r'], 'masmavi');
  pek('pkkirmizi', 'kırmızı', 'kı', 'p', ['m', 's', 'r'], 'kıpkırmızı');
  pek('pkbeyaz', 'beyaz', 'be', 'm', ['s', 'p', 'r'], 'bembeyaz');
  pek('pktemiz', 'temiz', 'te', 'r', ['m', 'p', 's'], 'tertemiz');
  pek('pkyesil', 'yeşil', 'ye', 'm', ['p', 's', 'r'], 'yemyeşil');

  // ---------- 17 kaynaştırma: araya giren ünsüz
  const kay = (key, row, tail, good, result, mean) => {
    ITEMS[key] = crates('one', [yes(good), ...['y', 'ş', 's', 'n'].filter((s) => s !== good).map((s) => no(s, 'E_KAYNASTIRMA', `“${row}${s}${tail}” bu cümleye uymuyor; araya başka harf girer.`))], { row, tail, order: `“${result.cue}”: araya giren harfi koy.`, made: result.word, mean });
  };
  kay('kyaraba', 'araba', 'a', 'y', { cue: 'Araba___ doğru yürü.', word: 'arabaya' }, 'arabaya: iki ünlü arasına “y” girdi.');
  kay('kyiki', 'iki', 'er', 'ş', { cue: 'Herkese iki___ elma ver.', word: 'ikişer' }, 'ikişer: iki ünlü arasına “ş” girdi.');
  kay('kyoda', 'oda', 'ı', 's', { cue: 'Kardeşimin oda___ düzenli.', word: 'odası' }, 'odası: iki ünlü arasına “s” girdi.');
  kay('kyhali', 'halı', 'ın', 'n', { cue: 'Halı___ rengi kırmızı.', word: 'halının' }, 'halının: iki ünlü arasına “n” girdi.');

  // ---------- 18 ses kapısı: çarkı ayarla, kelimeyi geçir
  const gt = (root, suffix, change, to, order) => gate(root, suffix, change, to, order || `“${root}” + “${suffix}”: kapıyı ayarla, geçir.`);
  ITEMS.gkitap = gt('kitap', 'ı', 4, 'b');
  ITEMS.gagac = gt('ağaç', 'ı', 3, 'c');
  ITEMS.gkanat = gt('kanat', 'ı', 4, 'd');
  ITEMS.gtop = gt('top', 'u', -1, '');
  ITEMS.gkopek = gt('köpek', 'i', 4, 'ğ');
  ITEMS.gcorap = gt('çorap', 'ı', 4, 'b', '“Yerdeki ___ yıka.” (çorap + ı) Kapıyı ayarla.');
  ITEMS.gsepet = gt('sepet', 'i', -1, '', '“Bu ___ taşı.” (sepet + i) Kapıyı ayarla.');
  ITEMS.gcocuk = gt('çocuk', 'u', 4, 'ğ', '“Küçük ___ çağır.” (çocuk + u) Kapıyı ayarla.');
  ITEMS.gsut = gt('süt', 'ü', -1, '', '“Bardaktaki ___ iç.” (süt + ü) Kapıyı ayarla.');
  // Makine ekranı: çözmeden önce kökün resmi, çözünce yapılan kelime bir cümlede.
  for (const [key, pic, say] of [['gkitap', 'kitap', 'Kitabı aç.'], ['gagac', 'agac', 'Ağacı sula.'], ['gkanat', 'kanat', 'Kuş kanadı açtı.'], ['gtop', 'top', 'Topu at.'], ['gkopek', 'kopek', 'Köpeği gezdir.'],
    ['gcorap', 'corap', 'Yerdeki çorabı yıka.'], ['gsepet', 'sepet', 'Bu sepeti taşı.'], ['gcocuk', 'cocuk', 'Küçük çocuğu çağır.'], ['gsut', 'sut', 'Bardaktaki sütü iç.']]) Object.assign(ITEMS[key], { pic, mean: `“${say}”` });
  for (const [key, pic] of [['famkar', 'kar'], ['fambal', 'bal'], ['famkaz', 'kaz'], ['famtuz', 'tuz'], ['famsu', 'su'], ['fampas', 'pas'], ['fammasa', 'masa'], ['famat', 'at']]) ITEMS[key].pic = pic;
  // ---------- 19 ünlü düşmesi: harfi bul
  const fall = (root, suffix, change, result) => letter(root, suffix, change, '', { order: `“${root}” + “${suffix}”: düşen harfi kopar.`, made: result, mean: change < 0 ? `${result}: bu kelimede harf düşmez.` : `${result}: “${root[change]}” düştü.`, code: 'E_UNLU_DUSMESI' });
  ITEMS.dsburun = fall('burun', 'u', 3, 'burnu');
  ITEMS.dsagiz = fall('ağız', 'ı', 2, 'ağzı');
  ITEMS.dsalin = fall('alın', 'ı', 2, 'alnı');
  ITEMS.dsboyun = fall('boyun', 'u', 3, 'boynu');
  ITEMS.dsoyun = fall('oyun', 'u', -1, 'oyunu');
  ITEMS.dskavun = fall('kavun', 'u', -1, 'kavunu');
  ITEMS.dssabun = fall('sabun', 'u', -1, 'sabunu');

  // ---------- 20 ünsüz benzeşmesi: doğru ek kasası
  const benz = (key, row, list, good, say, result, order) => {
    ITEMS[key] = crates('one', list.map((s) => (s === good ? yes(s) : no(s, say(s), s.startsWith(good[0]) ? uyum(!/[aıou]/.test(good)) : ('çfhkpsşt'.includes(row.at(-1)) ? `“${row}” sert ünsüzle bitiyor; ek de sert harfle başlamalı.` : `“${row}” sert ünsüzle bitmiyor; ek sert harfle başlamaz.`)))), { row, order, made: result, mean: `${result}: ek, kökün son sesine uydu.` });
  };
  const k = (good) => (s) => (s.startsWith(good[0]) ? 'E_UYUM' : 'E_BENZESME');
  benz('bndolap', 'dolap', ['ta', 'da', 'te', 'de'], 'ta', k('ta'), 'dolapta', '“Çoraplar ___ duruyor.” (dolap)');
  benz('bnsokak', 'sokak', ['tan', 'dan', 'ten', 'den'], 'tan', k('tan'), 'sokaktan', '“Kedi ___ geliyor.” (sokak)');
  benz('bnkitap', 'kitap', ['çık', 'cık', 'çik', 'cik'], 'çık', k('çık'), 'kitapçık', 'Küçük kitabı anlatan kelimeyi yap.');
  benz('bnev', 'ev', ['de', 'te', 'da', 'ta'], 'de', k('de'), 'evde', '“Kitabım ___ kaldı.” (ev)');
  benz('bnyol', 'yol', ['dan', 'tan', 'den', 'ten'], 'dan', k('dan'), 'yoldan', '“Araba ___ çıktı.” (yol)');
  benz('bnbahce', 'gül', ['cü', 'çü', 'cu', 'çu'], 'cü', k('cü'), 'gülcü', 'Gül yetiştirip satan kişiyi yap.');
  benz('bnsimit', 'simit', ['te', 'de', 'ta', 'da'], 'te', k('te'), 'simitte', '“Susam en çok ___ bulunur.” (simit)');

  // ---------------------------------------------------------------- 20 iş, 5 vardiya
  const T = (id, shift, title, first, pool, tip, clue, extra = {}) => ({ id, shift, title, first, pool, tip, clue, ...extra });
  const TASKS = [
    T('kes', 1, 'Kök ve ek', 'gozluk', ['sutcu', 'disci', 'tuzluk', 'kapiciw', 'simitciw', 'atciw'], 'Kök, anlamlı en küçük parçadır. Parlayan kök bitince bağı işaretle, sonra “Kes”.', 'Kelimenin içindeki, anlamca bağlı en küçük kelime hangisi?'),
    T('kur', 1, 'Dilekten kelime', 'wevsiz', ['wsutcu', 'wgozluk', 'wkitaplik', 'wsusuz', 'wboyaci', 'wtuzsuz'], 'Kasaya dokun: ek sallanır. Sonra kelimenin yanındaki yuvaya tak.', 'İstek kişi mi, eşya mı, “olmayan” mı anlatıyor?', { demo: 'wtuzlu', steps: [['wsutcu', 'wgozluk', 'wkitaplik'], ['wsusuz', 'wboyaci', 'wtuzsuz']] }),
    T('butun', 1, 'Ek var mı?', 'balik', ['balikci', 'pastaci', 'kazak', 'masal', 'pasta'], 'Makine bazen yanlış keser! Ayrılan parçanın kelimeyle anlam bağı yoksa o kesik yanlıştır: yapıştır.', 'Ayırdığın parçanın bu kelimeyle anlam bağı var mı?', { mix: true }),
    T('iki', 1, 'Kökü bulana kadar sök', 'pgozlukcu', ['psutculer', 'pkitaplik', 'ptuzluklar', 'pmasal', 'pbalikcilar', 'pkazak', 'pyolcular'], 'Sondan bir ek sök: bağı işaretle, “Kes”. Sökülecek ek kalmadıysa “Kök bu”.', 'Sondaki parça çıkınca geriye anlamlı bir kelime kalıyor mu?', { demo: 'psimit', steps: [['psutculer', 'pkitaplik', 'ptuzluklar', 'pmasal'], ['pbalikcilar', 'pkazak', 'pyolcular']] }),
    T('aile', 2, 'Yeni kelime mi?', 'ailegoz', ['aileyol', 'ailekitap', 'ailesut'], '“sucu” sudan başka bir şeydir: yeni kelime. “sular” yine sudur. Banttaki her kelime için düğmesini seç.', 'Bu kelime artık başka bir varlığı ya da kişiyi mi anlatıyor?'),
    T('cekim', 2, 'İki makine', 'tkitap', ['tgoz', 'ttuz', 'tboya', 'tkitaplik', 'tsimit', 'tbalik'], 'Yeni şey yapan ek soldaki makineye; sayı ya da yer bildiren ek sağdakine gider.', 'Bu ek gelince başka bir şey mi oluyor, yoksa aynı şeyin sayısı ya da yeri mi?', { demo: 'tsut', steps: [['tgoz', 'ttuz', 'tboya'], ['tkitaplik', 'tsimit', 'tbalik']] }),
    T('sira', 2, 'Eklerin sırası', 'srkitap', ['srsimit', 'srtuz', 'srboya'], 'Makine ekleri sırayla alır: önce yeni kelimeyi yapan, sonra çokluk. Kasaları o sırayla indir.', 'Önce ne oluştu, sonra kaç tane oldu?'),
    T('onar', 2, 'Yanlış tabela', 'onsut', ['onkitap', 'ontuz', 'ondemir', 'onbalik', 'onbal', 'onayak'], 'Tabeladaki yanlış parçayı bağından sök, sonra dükkâna uyan eki as.', 'Dükkânda kim çalışıyor, ne satılıyor?', { demo: 'onboya', steps: [['onkitap', 'ontuz', 'ondemir'], ['onbalik', 'onbal', 'onayak']] }),
    T('cumle', 3, 'Cümlede anlam', 'cmkitaplik', ['cmtuzluk', 'cmgozluk', 'cmkulak'], 'Aynı kökten gelen kelimeler başka şeyler anlatır. Cümleyi oku, sözü edilenin resmini indir.', 'Cümledeki iş kime ya da neye yapılabilir?'),
    T('kok', 3, 'Eke uygun kök', 'kkdemir', ['kkodun', 'kkbal', 'kkgemi'], 'Ek bekliyor! “-ci” gibi ekler kökle birleşip meslek adı yapar. İstenen mesleğin kökünü indir.', 'Bu kişi en çok neyle uğraşır?'),
    T('musteri', 3, 'Müşteri siparişi', 'mudisci', ['mutuzluk', 'mubalik', 'muayak'], 'Müşteri kelimeyi söylemez, anlatır. Önce kökü, sonra eki indir.', 'Müşteri neyle uğraşan birini ya da neye yarayan bir şeyi anlatıyor?'),
    T('yabanci', 3, 'Aileyi topla', 'fambal', ['famkaz', 'famtuz', 'famsu', 'fampas', 'fammasa', 'famat'], 'Kökle anlam bağı olanın ipini çek, sonra “Gönder”. Yalnız harfleri benzeyen aileden değildir.', 'Bu kelimenin anlamı kökle bağlı mı?', { demo: 'famkar', steps: [['famkaz', 'famtuz', 'famsu'], ['fampas', 'fammasa', 'famat']] }),
    T('unlu', 4, 'Ünlü nitelikleri', 'unkalin', ['unince', 'unyuvarlak', 'undar'], 'Ünlüler kalın (a ı o u) ya da ince (e i ö ü) olur. İstenenlerin ipini kes, sonra “Gönder”.', 'Sesi söyle: dil geride mi, dudaklar yuvarlak mı, ağız çok mu açık?'),
    T('bozuk', 4, 'Uyumu bozan', 'bzsokak', ['bzev', 'bzdefter', 'bzdolap'], 'Büyük ünlü uyumu: kalın ünlüden sonra kalın, ince ünlüden sonra ince gelir. Bozuk kasayı bul.', 'Her kelimede kökün son ünlüsüyle ekin ünlüsünü yan yana söyle.'),
    T('unsuz', 4, 'Sert ve yumuşak', 'sert', ['yumusak', 'sert2', 'yumusak2'], 'Sert ünsüzleri “FıSTıKÇı ŞaHaP” sözünden hatırla: f s t k ç ş h p. Kalanlar yumuşaktır. Harflere damga vur, sonra “Gönder”.', 'Ses, FıSTıKÇı ŞaHaP’ın içinde var mı?'),
    T('pekistir', 4, 'Pekiştirme', 'pkmavi', ['pkkirmizi', 'pkbeyaz', 'pktemiz', 'pkyesil'], 'Anlamı güçlendirmek için ilk heceye m, p, r ya da s eklenir: “kapkara” gibi. Doğru harfi indir.', 'Dört seçeneği sesli dene; dilde kullanılanı seç.'),
    T('kaynas', 5, 'Araya giren harf', 'kyaraba', ['kyiki', 'kyoda', 'kyhali'], 'Kökle ek birleşirken iki ünlü yan yana gelecekse araya y, ş, s ya da n girer: “kedi+e” → “kediye”.', 'Cümlede nasıl söylüyorsun? Ağzını dinle.'),
    T('yumusa', 5, 'Ses kapısı', 'gagac', ['gkanat', 'gtop', 'gkopek', 'gcorap', 'gsepet', 'gcocuk', 'gsut'], 'Çarkı çevir: hangi harf neye döner, ya da hiç değişmez? Sonra “Çalıştır”.', 'Kelimeyi ekle birlikte sesli söyle; son ses nasıl çıkıyor?', { demo: 'gkitap', steps: [['gkanat', 'gtop', 'gkopek'], ['gcorap', 'gsepet', 'gcocuk', 'gsut']] }),
    T('dusme', 5, 'Düşen ses', 'dsburun', ['dsagiz', 'dsalin', 'dsboyun', 'dsoyun', 'dskavun', 'dssabun'], 'Bazı kelimeler ek alınca bir ünlüsünü yitirir. Düşen harfe dokun; hiçbiri düşmüyorsa düğmeye bas.', 'Ekli hâlini sesli söyle; hangi ünlü duyulmuyor?', { mix: true }),
    T('benzes', 5, 'Sert ses kardeşliği', 'bndolap', ['bnsokak', 'bnkitap', 'bnsimit', 'bnev', 'bnyol', 'bnbahce'], 'Sert ünsüzle biten köke ek sert başlar (ta, çi), ötekilere yumuşak (de, cü). Uyuma da bak.', 'Kökün son sesi sert mi? Son ünlüsü kalın mı?'),
    // Tek seçimli ip işinde rastgele seçimle geçilmesin diye üç temiz teslim istenir (üç kasa: 1/27).
    T('ip1', 6, 'İp 1: Salla, kes', 'ip1goz', ['ip1kulak', 'ip1sut', 'ip1kitap', 'ip1balik', 'ip1odun'], 'Kasa sallanırken ipi doğru anda kes ki Yutak’ın ağzına uçsun. Her seferde tek kasa: yalnız doğru eki yedir.', 'Hangi ek, istenen anlamı verir?', { rope: true, streak: 3, steps: [['ip1kulak', 'ip1sut'], ['ip1kitap', 'ip1balik', 'ip1odun']] }),
    T('ip2', 6, 'İp 2: Sıra kimde?', 'ip2tuz', ['ip2simit', 'ip2yol', 'ip2boya'], 'Bu kasalar iki ipte: hangisini önce keseceğini düşün. Yutak’a önce kökü, sonra eki yedir.', 'Kelime nereden başlar?', { rope: true }),
    T('ip3', 6, 'İp 3: Baloncuk', 'ip3kitap', ['ip3sut', 'ip3balik', 'ip3yol'], 'Kasa baloncuğa girince yükselir; dokunup patlat. İki doğru eki sırayla yedir; kasanın biri fazla.', 'Önce ne oluşuyor, sonra kaç tane oluyor?', { rope: true }),
    T('ip4', 6, 'İp 4: Körük', 'ip4boya', ['ip4simit', 'ip4demir', 'ip4odun'], 'Körüğe dokun: hava kasayı iter. Sallandır, sonra doğru anda kes. İki eki sırayla yedir; kasanın biri fazla.', 'Ekin ünlüsü, kökün son ünlüsüne uyuyor mu? Hangisi önce gelir?', { rope: true }),
    T('ip5', 6, 'İp 5: Hepsi birden', 'ip5goz', ['ip5tuz', 'ip5odun', 'ip5kitap'], 'Yuvarlak çiviye yaklaşan kasaya kendiliğinden ip atılır. İp, baloncuk, körük: hepsini kullan.', 'Ekler hangi sırayla gelir?', { rope: true }),
  ];
  // ---------- 21-25 ip bölümleri: hangi kasa, hangi sırayla? Kasayı ipini keserek Yutak'a uçur.
  const ipli = (key, n, row, list, order, made, mean, pic) => { ITEMS[key] = crates('seq', list, { rope: n, row, order, made, mean, pic }); };
  const ek = (s, k = 0) => yes(s, null, k), yok = (s, say, err = 'E_ANLAM') => no(s, err, say);
  ipli('ip1goz', 1, 'göz', [ek('lük'), yok('cü', '“-cü” kişi adı yapar: “gözcü” gözetleyen kişidir, göze takılan araç değil.'), yok('süz', '“-süz” yokluk bildirir: “gözsüz”, gözü olmayan demektir.')], '“Göze takılan araç” olacak: hangi kasa?', 'gözlük', 'gözlük: göze takılan araç.', 'gozluk');
  ipli('ip1kulak', 1, 'kulak', [ek('lık'), yok('sız', '“-sız” yokluk bildirir: “kulaksız”, kulağı olmayan demektir.'), yok('lı', '“-lı” sahip olmayı bildirir: “kulaklı”, kulağı olan demektir.')], '“Kulağa takılıp müzik dinlenen araç” olacak: hangi kasa?', 'kulaklık', 'kulaklık: kulağa takılan araç.', 'kulaklik');
  ipli('ip1sut', 1, 'süt', [ek('çü'), yok('lü', '“-lü” içinde olanı bildirir: “sütlü”, içinde süt olan demektir.'), yok('süz', '“-süz” yokluk bildirir: “sütsüz”, içinde süt olmayan demektir.')], '“Süt satan kişi” olacak: hangi kasa?', 'sütçü', 'sütçü: süt satan kişi.', 'sutcu');
  ipli('ip1kitap', 1, 'kitap', [ek('çı'), yok('lık', '“-lık” burada eşya adı yapar: “kitaplık”, kitap dizilen mobilyadır.'), yok('sız', '“-sız” yokluk bildirir: “kitapsız”, kitabı olmayan demektir.')], '“Kitap satan kişi” olacak: hangi kasa?', 'kitapçı', 'kitapçı: kitap satan kişi.', 'kitapci');
  ipli('ip1balik', 1, 'balık', [ek('çı'), yok('lı', '“-lı” içinde olanı bildirir: “balıklı”, içinde balık olan demektir.'), yok('sız', '“-sız” yokluk bildirir: “balıksız”, balığı olmayan demektir.')], '“Balık tutan kişi” olacak: hangi kasa?', 'balıkçı', 'balıkçı: balık tutan kişi.', 'balikci');
  ipli('ip1odun', 1, 'odun', [ek('luk'), yok('cu', '“-cu” kişi adı yapar: “oduncu” odun kesip satan kişidir, yer değil.'), yok('suz', '“-suz” yokluk bildirir: “odunsuz”, odunu olmayan demektir.')], '“Odun konan yer” olacak: hangi kasa?', 'odunluk', 'odunluk: odun konan yer.', null);
  ipli('ip2tuz', 2, '', [ek('tuz', 0), ek('luk', 1), yok('süz', '“-süz” yokluk bildirir; bu kapta tuz olacak.')], '“Sofradaki tuz kabı” olacak: önce kök, sonra ek.', 'tuzluk', 'tuz + -luk: tuz kabı.', 'tuzluk');
  ipli('ip2simit', 2, '', [ek('simit', 0), ek('çi', 1), yok('siz', '“-siz” yokluk bildirir; satıcıda simit çoktur.')], '“Tepsiyle halka ekmek satan kişi” olacak: önce kök, sonra ek.', 'simitçi', 'simit + -çi: simit satan kişi.', 'simitci');
  ipli('ip2yol', 2, '', [ek('yol', 0), ek('cu', 1), yok('suz', '“-suz” yokluk bildirir; bu kişi yola çıkıyor.')], '“Bavulunu alıp seyahate çıkan kişi” olacak: önce kök, sonra ek.', 'yolcu', 'yol + -cu: yolculuğa çıkan kişi.', 'yolcu');
  ipli('ip2boya', 2, '', [ek('boya', 0), ek('cı', 1), yok('sız', '“-sız” yokluk bildirir; bu kişi boyuyor.')], '“Duvarları renklendiren usta” olacak: önce kök, sonra ek.', 'boyacı', 'boya + -cı: boyama işini yapan.', 'boyaci');
  ipli('ip3kitap', 3, 'kitap', [ek('çı', 0), ek('lar', 1), yok('lık', '“-lık” burada mobilya adı yapar (“kitaplık”); satan kişiyi anlatmaz.')], '“Kitap satan birden çok kişi” olacak: iki kasa, sırayla.', 'kitapçılar', 'Önce yeni kelime (-çı), sonra çokluk (-lar).', 'kitapci');
  ipli('ip3sut', 3, 'süt', [ek('çü', 0), ek('ler', 1), yok('lü', '“-lü” içinde olanı bildirir (“sütlü”); satan kişiyi anlatmaz.')], '“Süt satan birden çok kişi” olacak: iki kasa, sırayla.', 'sütçüler', 'Önce yeni kelime (-çü), sonra çokluk (-ler).', 'sutcu');
  ipli('ip3balik', 3, 'balık', [ek('çı', 0), ek('lar', 1), yok('lı', '“-lı” içinde olanı bildirir (“balıklı”); ağ atan kişiyi anlatmaz.')], '“Ağ atan birden çok kişi” olacak: iki kasa, sırayla.', 'balıkçılar', 'Önce yeni kelime (-çı), sonra çokluk (-lar).', 'balikci');
  ipli('ip3yol', 3, 'yol', [ek('cu', 0), ek('lar', 1), yok('luk', '“-luk” eşya adı yapar (“yolluk”); seyahate çıkan kişiyi anlatmaz.')], '“Seyahate çıkan birden çok kişi” olacak: iki kasa, sırayla.', 'yolcular', 'Önce yeni kelime (-cu), sonra çokluk (-lar).', 'yolcu');
  ipli('ip4boya', 4, 'boya', [ek('cı', 0), ek('lar', 1), yok('ci', '“boyaci” denmez: “a” kalın ünlü, ek de kalın olur.', 'E_UYUM')], '“Duvar boyayan birden çok usta” olacak: iki kasa, sırayla.', 'boyacılar', 'boya + -cı + -lar: kalın ünlüden sonra kalın.', 'boyaci');
  ipli('ip4simit', 4, 'simit', [ek('çi', 0), ek('ler', 1), yok('lar', '“-lar” kalın ünlülü ektir; “simit”in son ünlüsü “i” incedir.', 'E_UYUM')], '“Halka ekmek satan birden çok kişi” olacak: iki kasa, sırayla.', 'simitçiler', 'simit + -çi + -ler: ince ünlüden sonra ince.', 'simitci');
  ipli('ip4demir', 4, 'demir', [ek('ci', 0), ek('ler', 1), yok('cı', '“demircı” denmez: “i” ince ünlü, ek de ince olur.', 'E_UYUM')], '“Metal döven birden çok usta” olacak: iki kasa, sırayla.', 'demirciler', 'demir + -ci + -ler: ince ünlüden sonra ince.', null);
  ipli('ip4odun', 4, 'odun', [ek('cu', 0), ek('lar', 1), yok('ler', '“-ler” ince ünlülü ektir; “odun”un son ünlüsü “u” kalındır.', 'E_UYUM')], '“Odun kesip satan birden çok kişi” olacak: iki kasa, sırayla.', 'oduncular', 'odun + -cu + -lar: kalın ünlüden sonra kalın.', null);
  ipli('ip5goz', 5, 'göz', [ek('lük', 0), ek('çü', 1), yok('süz', '“-süz” yokluk bildirir; burada cam çerçeve yapan biri isteniyor.')], '“Camlı çerçeve yapan usta” olacak: iki kasa, sırayla.', 'gözlükçü', 'göz + -lük + -çü.', 'gozlukcu');
  ipli('ip5tuz', 5, 'tuz', [ek('luk', 0), ek('lar', 1), yok('lük', '“tuzlük” diye yazılmaz: son ünlü kalın.', 'E_UYUM')], '“Sofradaki birden çok tuz kabı” olacak: iki kasa, sırayla.', 'tuzluklar', 'tuz + -luk + -lar.', 'tuzluk');
  ipli('ip5odun', 5, 'odun', [ek('luk', 0), ek('lar', 1), yok('lik', '“odunlik” diye yazılmaz: son ünlü kalın.', 'E_UYUM')], '“Yakacak konan birden çok yer” olacak: iki kasa, sırayla.', 'odunluklar', 'odun + -luk + -lar.', null);
  ipli('ip5kitap', 5, 'kitap', [ek('lık', 0), ek('lar', 1), yok('lik', '“kitaplik” diye yazılmaz: son ünlü kalın.', 'E_UYUM')], '“Kitap dizilen birden çok mobilya” olacak: iki kasa, sırayla.', 'kitaplıklar', 'kitap + -lık + -lar.', 'kitaplik');

  // Aynı işte karışık sıra: düşen/düşmeyen, ekli/eksiz ikisi de tekrar olarak gelsin.
  const MIX = { kes: [['sutcu', 'disci', 'tuzluk', 'kapiciw'], ['simitciw', 'atciw']], benzes: [['bnsokak', 'bnkitap', 'bnsimit'], ['bnev', 'bnyol', 'bnbahce']], butun: [['balikci', 'pastaci'], ['kazak', 'masal', 'pasta']], dusme: [['dsagiz', 'dsalin', 'dsboyun'], ['dsoyun', 'dskavun', 'dssabun']] };
  for (const t of TASKS) t.planned = t.steps || MIX[t.id] || [t.pool];
  for (const [key, it] of Object.entries(ITEMS)) it.id = key;

  const SHIFTS = [
    { n: 1, bg: 'bg', name: 'Ana Atölye', say: 'Ben Çivi. Dikenlerim sivri ama makasım daha sivri!' },
    { n: 2, bg: 'bg-paint', name: 'Boya Atölyesi', say: 'Boya atölyesi! Dikenime mavi bulaştı, sakın gülme.' },
    { n: 3, bg: 'bg-store', name: 'Depo', say: 'Depodayız. Kasalar fısıldaşıyor: “Biz aynı aileden miyiz?”' },
    { n: 4, bg: 'bg-roof', name: 'Çatı', say: 'Çatıdayız. Güvercinler sesleri tekrar ediyor, sen de et!' },
    { n: 5, bg: 'bg-night', name: 'Gece Vardiyası', say: 'Gece vardiyası. Fener bende; harfler uyumasın!' },
    { n: 6, bg: 'bg-store', name: 'İp Atölyesi', say: 'İp atölyesi! Bu Yutak.' },
  ];

  const GATES = ['değişmez', 'p → b', 'ç → c', 't → d', 'k → ğ'];
  window.KF_CONTENT = { GATES, ITEMS, TASKS, SHIFTS, VOWELS };
})();
