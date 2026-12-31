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

  const uyum = (ince) => (ince ? 'Kökün son ünlüsü ince; ekin ünlüsü de ince olmalı.' : 'Kökün son ünlüsü kalın; ekin ünlüsü de kalın olmalı.');

  const ITEMS = {
    // ---------- 1 kök ve ek
    gozluk: word('gözlük', 'göz', 'gozluk', 'gözlük: göze takılan araç. “-lük” yeni kelime yaptı.'),
    sutcu: word('sütçü', 'süt', 'sutcu', 'sütçü: süt satan kişi. “-çü” yeni kelime yaptı.'),
    disci: word('dişçi', 'diş', 'disci', 'dişçi: diş hekimi. “-çi” yeni kelime yaptı.'),
    tuzluk: word('tuzluk', 'tuz', 'tuzluk', 'tuzluk: içine tuz konan kap. “-luk” yeni kelime yaptı.'),
    // ---------- 2 anlamı veren kasa
    simitci: crates('one', [yes('çi'), no('çı', 'E_UYUM', uyum(true)), no('lik', 'E_ANLAM', '“simitlik” satan kişiyi anlatmaz.')], { row: 'simit', pic: 'simit', order: 'Simit satan kişiyi yap.', made: 'simitçi', solvedPic: 'simitci', mean: 'simitçi: simit yapan veya satan kişi.' }),
    kulaklik: crates('one', [yes('lık'), no('lik', 'E_UYUM', uyum(false)), no('çı', 'E_ANLAM', '“kulakçı” bir eşya adı vermez.')], { row: 'kulak', pic: 'kulak', order: 'Kulağa takılan eşyayı yap.', made: 'kulaklık', solvedPic: 'kulaklik', mean: 'kulaklık: kulağa takılan araç.' }),
    boyaci: crates('one', [yes('cı'), no('lı', 'E_ANLAM', '“boyalı” boyanmış demektir; kişi değildir.'), no('ci', 'E_UYUM', uyum(false))], { row: 'boya', pic: 'boya', order: 'Boya işini meslek edinen kişiyi yap.', made: 'boyacı', solvedPic: 'boyaci', mean: 'boyacı: boyama işini meslek edinen kişi.' }),
    tuzsuz: crates('one', [yes('suz'), no('lu', 'E_ANLAM', '“tuzlu” tuzu olan demektir.'), no('cu', 'E_ANLAM', '“tuzcu” tuz satan kişidir.')], { row: 'tuz', pic: 'tuz', order: 'Tuzu olmayan yemeği anlatan kelimeyi yap.', made: 'tuzsuz', solvedPic: 'corba', mean: 'tuzsuz: tuzu olmayan. “-suz” yokluk anlamı kattı.' }),
    // ---------- 3 ek var mı yok mu
    balik: word('balık', 'balık', 'balik', 'balık: suda yaşayan hayvan. Ek almamış, kendisi kök.', { traps: { 3: { pic: 'bal', say: '“bal” tatlı bir yiyecektir; balıkla anlam bağı yok. “-ık” burada ek değil.' } } }),
    balikci: word('balıkçı', 'balık', 'balikci', 'balıkçı: balık tutan veya satan kişi.', { traps: { 3: { pic: 'bal', say: '“bal” balıkla ilgili değil. Balıkçı balıkla uğraşır.' } } }),
    pastaci: word('pastacı', 'pasta', 'pastaci', 'pastacı: pasta yapan veya satan kişi.', { traps: { 3: { pic: 'pas', say: '“pas” metaldeki lekedir; pastacıyla bağı yok.' } } }),
    kazak: word('kazak', 'kazak', 'kazak', 'kazak: örme üst giysisi. Ek almamış, kendisi kök.', { traps: { 3: { pic: 'kaz', say: '“kaz” bir kuştur; kazakla anlam bağı yok.' } } }),
    masal: word('masal', 'masal', 'masal', 'masal: hayale dayanan hikâye. Ek almamış, kendisi kök.', { traps: { 4: { pic: 'masa', say: '“masa” bir eşyadır; masalla anlam bağı yok.' } } }),
    pasta: word('pasta', 'pasta', 'pasta', 'pasta: tatlı bir yiyecek. Ek almamış, kendisi kök.', { traps: { 3: { pic: 'pas', say: '“pas” metaldeki lekedir; pastayla bağı yok.' } } }),
    // ---------- 4 iki ek: iki yerden kes
    gozlukcu: word('gözlükçü', 'göz', 'gozlukcu', 'göz → gözlük → gözlükçü: iki ek, iki yeni kelime.', { cuts: [3, 6] }),
    kitaplikcilar: word('kitapçılar', 'kitap', 'kitapci', 'kitap → kitapçı → kitapçılar: önce satan kişi, sonra çokluk.', { cuts: [5, 7] }),
    sutculer: word('sütçüler', 'süt', 'sutcu', 'süt → sütçü → sütçüler: önce satan kişi, sonra çokluk.', { cuts: [3, 5] }),
    tuzluklar: word('tuzluklar', 'tuz', 'tuzluk', 'tuz → tuzluk → tuzluklar: önce kap, sonra çokluk.', { cuts: [3, 6] }),
    // ---------- 5 yeni kelime yapanlar (seç ve gönder)
    ailegoz: crates('set', [yes('gözlük'), yes('gözlükçü'), no('gözler', 'E_YAPIM_CEKIM', '“gözler” hâlâ göz; yalnız sayısı arttı.'), no('gözüm', 'E_YAPIM_CEKIM', '“gözüm” yine göz; kimin olduğunu söyler.')], { row: '', pic: 'goz', order: '“göz”den yeni kelime olanları indir, “Gönder”e bas.', made: 'gözlük, gözlükçü', mean: 'Yapım eki yeni kelime yapar; çekim eki kelimeyi cümleye uydurur.' }),
    aileyol: crates('set', [yes('yolcu'), no('yollar', 'E_YAPIM_CEKIM', '“yollar” hâlâ yol; yalnız sayısı arttı.'), no('yoldan', 'E_YAPIM_CEKIM', '“yoldan” hâlâ yol; ayrıldığın yeri söyler.'), no('yolda', 'E_YAPIM_CEKIM', '“yolda” hâlâ yol; bulunduğun yeri söyler.')], { pic: 'yol', order: '“yol”dan yeni kelime olanları indir, “Gönder”e bas.', made: 'yolcu', mean: 'yolcu yeni bir kelime: yolculuğa çıkan kişi.' }),
    ailekitap: crates('set', [yes('kitapçı'), yes('kitaplık'), yes('kitapçık'), no('kitaplar', 'E_YAPIM_CEKIM', '“kitaplar” hâlâ kitap; yalnız sayısı arttı.')], { pic: 'kitaplar', order: '“kitap”tan yeni kelime olanları indir, “Gönder”e bas.', made: 'kitapçı, kitaplık, kitapçık', mean: 'Üç yeni kelime çıktı: satıcı, mobilya, küçük kitap.' }),
    ailesut: crates('set', [yes('sütçü'), yes('sütlü'), no('sütler', 'E_YAPIM_CEKIM', '“sütler” hâlâ süt; yalnız sayısı arttı.'), no('sütten', 'E_YAPIM_CEKIM', '“sütten” hâlâ süt; neyden olduğunu söyler.')], { pic: 'sut', order: '“süt”ten yeni kelime olanları indir, “Gönder”e bas.', made: 'sütçü, sütlü', mean: 'sütçü ve sütlü yeni kelimelerdir.' }),
    // ---------- 6 yalnız çekim ekini kopar
    kitapliklar: word('kitaplıklar', 'kitap', 'kitaplik', '“-lar” koptu: “kitaplık” yine aynı eşya.', { cuts: [8], order: 'Yalnız çekim ekini kopar: “kitaplıklar”.', wrong: 'E_YAPIM_CEKIM' }),
    gozlukculer: word('gözlükçüler', 'göz', 'gozlukcu', '“-ler” koptu: “gözlükçü” yine aynı meslek.', { cuts: [8], order: 'Yalnız çekim ekini kopar: “gözlükçüler”.', wrong: 'E_YAPIM_CEKIM' }),
    tuzlukta: word('tuzlukta', 'tuz', 'tuzluk', '“-ta” koptu: “tuzluk” yine aynı kap.', { cuts: [6], order: 'Yalnız çekim ekini kopar: “tuzlukta”.', wrong: 'E_YAPIM_CEKIM' }),
    oduncular: word('oduncular', 'odun', null, '“-lar” koptu: “oduncu” yine aynı meslek.', { cuts: [6], order: 'Yalnız çekim ekini kopar: “oduncular”.', wrong: 'E_YAPIM_CEKIM' }),
    // ---------- 7 eklerin sırası
    srkitap: crates('seq', [yes('lık', null, 0), yes('lar', null, 1), no('ler', 'E_UYUM', uyum(false))], { row: 'kitap', pic: 'kitaplar', order: 'Birden çok kitap dolabı yap: ekleri sırayla indir.', made: 'kitaplıklar', solvedPic: 'kitaplik', mean: 'Önce yapım eki (-lık), sonra çekim eki (-lar).' }),
    srsimit: crates('seq', [yes('çi', null, 0), yes('ler', null, 1), no('lar', 'E_UYUM', uyum(true))], { row: 'simit', pic: 'simit', order: 'Birden çok simit satıcısı yap: ekleri sırayla indir.', made: 'simitçiler', solvedPic: 'simitci', mean: 'Önce yapım eki (-çi), sonra çekim eki (-ler).' }),
    srtuz: crates('seq', [yes('luk', null, 0), yes('lar', null, 1), no('lük', 'E_UYUM', uyum(false))], { row: 'tuz', pic: 'tuz', order: 'Birden çok tuz kabı yap: ekleri sırayla indir.', made: 'tuzluklar', solvedPic: 'tuzluk', mean: 'Önce yapım eki (-luk), sonra çekim eki (-lar).' }),
    srboya: crates('seq', [yes('cı', null, 0), yes('lar', null, 1), no('ler', 'E_UYUM', uyum(false))], { row: 'boya', pic: 'boya', order: 'Birden çok boya ustası yap: ekleri sırayla indir.', made: 'boyacılar', solvedPic: 'boyaci', mean: 'Önce yapım eki (-cı), sonra çekim eki (-lar).' }),
    // ---------- 8 bozuk siparişi onar
    onsut: repair('sütlü', 'süt', 'Süt satan kişi istendi, makine “sütlü” yaptı. Onar.', '“sütlü” içinde süt olan demektir.', [yes('çü'), no('cü', 'E_BENZESME', '“süt” sert ünsüzle bitiyor: ek “ç” ile gelir.'), no('süz', 'E_ANLAM', '“sütsüz” süt olmayan demektir.')], { pic: 'sut', solvedPic: 'sutcu', made: 'sütçü', mean: 'sütçü: süt satan kişi.' }),
    ontuz: repair('tuzlu', 'tuz', 'Tuzu olmayan çorba istendi, makine “tuzlu” yaptı. Onar.', '“tuzlu” tuzu olan demektir.', [yes('suz'), no('cu', 'E_ANLAM', '“tuzcu” tuz satan kişidir.'), no('süz', 'E_UYUM', uyum(false))], { pic: 'tuz', solvedPic: 'corba', made: 'tuzsuz', mean: 'tuzsuz: tuzu olmayan.' }),
    onboya: repair('boyalı', 'boya', 'Boya ustası istendi, makine “boyalı” yaptı. Onar.', '“boyalı” boyanmış demektir.', [yes('cı'), no('sız', 'E_ANLAM', '“boyasız” boyanmamış demektir.'), no('ci', 'E_UYUM', uyum(false))], { pic: 'boya', solvedPic: 'boyaci', made: 'boyacı', mean: 'boyacı: boyama işini meslek edinen kişi.' }),
    onkitap: repair('kitaplık', 'kitap', 'Kitap satan kişi istendi, makine “kitaplık” yaptı. Onar.', '“kitaplık” kitapların durduğu mobilyadır.', [yes('çı'), no('cı', 'E_BENZESME', '“kitap” sert ünsüzle bitiyor: ek “ç” ile gelir.'), no('çi', 'E_UYUM', uyum(false))], { pic: 'kitaplar', solvedPic: 'kitapci', made: 'kitapçı', mean: 'kitapçı: kitap satan kişi veya yer.' }),
    // ---------- 9 cümlede ne anlatılıyor (resim indir)
    cmkitaplik: crates('one', [yes('kitaplık', 'kitaplik'), no('kitapçı', 'E_ANLAM', 'Cümlede “camı sildi” diyor: bir eşya. Kitapçı kitap satar.', 'kitapci'), no('kitaplar', 'E_ANLAM', '“kitaplık” kitapların kendisi değil, durdukları yerdir.', 'kitaplar')], { order: '“Dedem kitaplığın camını sildi.” Camı silinen hangisi?', made: 'kitaplık', mean: '“-lık” burada eşya adı yaptı.' }),
    cmtuzluk: crates('one', [yes('tuzluk', 'tuzluk'), no('tuz', 'E_ANLAM', 'Masaya istenen tuzun kendisi değil, kabı.', 'tuz'), no('çorba', 'E_ANLAM', 'Cümlede bir kap isteniyor, yemek değil.', 'corba')], { order: '“Tuzluğu bana uzatır mısın?” İstenen hangisi?', made: 'tuzluk', mean: '“-luk” burada kap adı yaptı.' }),
    cmgozluk: crates('one', [yes('gözlükçü', 'gozlukcu'), no('gözlük', 'E_ANLAM', 'Gözlük onaramaz; onaran bir kişi.', 'gozluk'), no('göz', 'E_ANLAM', 'Sapı onaran bir meslek sahibi.', 'goz')], { order: '“Sapı kopunca gözlükçü onardı.” Onaran hangisi?', made: 'gözlükçü', mean: '“-çü” meslek adı yaptı.' }),
    cmkulak: crates('one', [yes('kulaklık', 'kulaklik'), no('kulak', 'E_ANLAM', 'Çekmeceye kulağın konmaz; bir eşya.', 'kulak'), no('balıkçı', 'E_ANLAM', 'Cümlede bir eşyadan söz ediliyor.', 'balikci')], { order: '“Kulaklığımı çekmeceye koydum.” Çekmecedeki hangisi?', made: 'kulaklık', mean: '“-lık” araç adı yaptı.' }),
    // ---------- 10 eke uygun kök (ek bekliyor)
    kkdemir: crates('one', [yes('demir'), no('elma', 'E_ANLAM', '“elmacı” elma satar.'), no('yol', 'E_ANLAM', '“yolcu” yolculuk yapan kişidir.')], { tail: 'ci', order: 'Demirden eşya yapan kişiyi kur: kökü seç.', made: 'demirci', mean: 'demirci: demir eşya yapan veya onaran kişi.' }),
    kkodun: crates('one', [yes('odun'), no('ot', 'E_ANLAM', '“otçu” ağaç kesmez.'), no('oda', 'E_ANLAM', '“odacı” odun satan kişi değildir.')], { tail: 'cu', order: 'Ağaç kesip yakacak satan kişiyi kur: kökü seç.', made: 'oduncu', mean: 'oduncu: odun kesen veya satan kişi.' }),
    kkbal: crates('one', [yes('bal'), no('balık', 'E_ANLAM', '“balıkçı” arı beslemez.'), no('süt', 'E_ANLAM', '“sütçü” süt satar.')], { tail: 'cı', order: 'Arı besleyen kişiyi kur: kökü seç.', made: 'balcı', mean: 'balcı: bal elde eden veya satan kişi.' }),
    kksaat: crates('one', [yes('saat'), no('sıra', 'E_ANLAM', 'Zamanı gösteren bir şey arıyoruz.'), no('masa', 'E_ANLAM', 'Zamanı gösteren bir şey arıyoruz.')], { tail: 'çi', order: 'Bozulan zaman göstergesini onaran kişiyi kur.', made: 'saatçi', mean: 'saatçi: saat onaran veya satan kişi.' }),
    // ---------- 11 müşterinin isteği: kök ve ek birlikte
    mudisci: crates('seq', [yes('diş', null, 0), yes('çi', null, 1), no('göz', 'E_ANLAM', 'Ağrıyan yer göz değil.'), no('siz', 'E_ANLAM', '“dişsiz” dişi olmayan demektir.')], { pic: null, order: '“Ağzımda sızı var, beni iyileştirecek birini arıyorum.”', made: 'dişçi', solvedPic: 'disci', mean: 'diş + -çi: diş hekimi.' }),
    mutuzluk: crates('seq', [yes('tuz', null, 0), yes('luk', null, 1), no('süt', 'E_ANLAM', 'Sofrada serpilen şey istiyor.'), no('suz', 'E_ANLAM', '“tuzsuz” kap değildir.')], { order: '“Sofraya, yemeğe serpeceğim şeyi koyacak bir kap lazım.”', made: 'tuzluk', solvedPic: 'tuzluk', mean: 'tuz + -luk: tuz kabı.' }),
    mubalik: crates('seq', [yes('balık', null, 0), yes('çı', null, 1), no('bal', 'E_ANLAM', 'Ağla denizden bal tutulmaz.'), no('lı', 'E_ANLAM', '“balıklı” içinde balık olan demektir.')], { order: '“Ağını denize atıp akşam tezgâh açan birini arıyorum.”', made: 'balıkçı', solvedPic: 'balikci', mean: 'balık + -çı: balık tutan veya satan kişi.' }),
    muayak: crates('seq', [yes('ayakkabı', null, 0), yes('cı', null, 1), no('halı', 'E_ANLAM', 'Tabanı açılan şey halı değil.'), no('sız', 'E_ANLAM', '“-sız” yokluk bildirir; kişi yapmaz.')], { order: '“Tabanım açıldı, onu dikecek bir usta arıyorum.”', made: 'ayakkabıcı', mean: 'ayakkabı + -cı: ayakkabı yapan veya satan kişi.' }),
    // ---------- 12 aileye yabancı
    yabbal: crates('one', [yes('balık'), no('ballı', 'E_AKRABA', '“ballı” içinde bal olan demektir; aileden.'), no('balcı', 'E_AKRABA', '“balcı” bal satan kişidir; aileden.')], { pic: 'bal', order: '“bal” ailesine katılmayan kasayı indir.', made: 'balık', mean: 'balık, baldan türemez: anlam bağı yok.' }),
    yabpas: crates('one', [yes('pasta'), no('paslı', 'E_AKRABA', '“paslı” pas tutmuş demektir; aileden.'), no('paslar', 'E_AKRABA', '“paslar” birden çok pas; aileden.')], { pic: 'pas', order: '“pas” ailesine katılmayan kasayı indir.', made: 'pasta', mean: 'pasta, pastan türemez: anlam bağı yok.' }),
    yabmasa: crates('one', [yes('masal'), no('masalar', 'E_AKRABA', '“masalar” birden çok masa; aileden.'), no('masada', 'E_AKRABA', '“masada” masanın üstünde; aileden.')], { pic: 'masa', order: '“masa” ailesine katılmayan kasayı indir.', made: 'masal', mean: 'masal, masadan türemez: anlam bağı yok.' }),
    yabkaz: crates('one', [yes('kazak'), no('kazlar', 'E_AKRABA', '“kazlar” birden çok kaz; aileden.'), no('kazdan', 'E_AKRABA', '“kazdan” yine o kuşu anlatır; aileden.')], { pic: 'kaz', order: '“kaz” ailesine katılmayan kasayı indir.', made: 'kazak', mean: 'kazak, kazdan türemez: anlam bağı yok.' }),
  };

  // ---------- 13 ve 15: ses kasaları (seç ve gönder)
  const sesler = (key, order, good, bad, code, why, mean) => {
    ITEMS[key] = crates('set', [...good.map((s) => yes(s)), ...bad.map((s) => no(s, code, `“${s}” ${why}`))], { order: `${order} “Gönder”e bas.`, made: good.join(' · '), mean });
  };
  sesler('unkalin', 'Kalın ünlüleri indir.', ['a', 'o'], ['e', 'i', 'ü'], 'E_UNLU_NITELIK', 'ince ünlüdür.', 'Kalın ünlüler: a ı o u. İnce ünlüler: e i ö ü.');
  sesler('unince', 'İnce ünlüleri indir.', ['ö', 'i', 'e'], ['ı', 'u'], 'E_UNLU_NITELIK', 'kalın ünlüdür.', 'İnce ünlüler: e i ö ü.');
  sesler('unyuvarlak', 'Dudakları yuvarlayan ünlüleri indir.', ['u', 'ö'], ['a', 'i', 'e'], 'E_UNLU_NITELIK', 'düz ünlüdür.', 'Yuvarlak ünlüler: o ö u ü.');
  sesler('undar', 'Ağzı az açtıran (dar) ünlüleri indir.', ['ı', 'ü'], ['a', 'o', 'e'], 'E_UNLU_NITELIK', 'geniş ünlüdür.', 'Dar ünlüler: ı i u ü. Geniş ünlüler: a e o ö.');
  sesler('sert', 'Sert ünsüzleri indir.', ['k', 't', 'ş'], ['b', 'm'], 'E_UNSUZ_NITELIK', 'yumuşak ünsüzdür.', 'Sert ünsüzler: ç f h k p s ş t.');
  sesler('yumusak', 'Yumuşak ünsüzleri indir.', ['b', 'z'], ['ç', 'f', 'p'], 'E_UNSUZ_NITELIK', 'sert ünsüzdür.', 'Yumuşak ünsüzler: sert olmayan ünsüzlerin hepsi.');
  sesler('sert2', 'Sert ünsüzleri indir.', ['p', 'h'], ['d', 'g', 'l'], 'E_UNSUZ_NITELIK', 'yumuşak ünsüzdür.', 'Sert ünsüzler: ç f h k p s ş t.');
  sesler('yumusak2', 'Yumuşak ünsüzleri indir.', ['d', 'n', 'r'], ['s', 'h'], 'E_UNSUZ_NITELIK', 'sert ünsüzdür.', 'Yumuşak ünsüzler: sert olmayan ünsüzlerin hepsi.');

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
    ITEMS[key] = crates('one', [yes(good), ...['y', 'ş', 's', 'n'].filter((s) => s !== good).map((s) => no(s, 'E_KAYNASTIRMA', `“${row}${s}${tail}” bu cümleye uymuyor; araya başka harf girer.`))], { row, tail, order: `“${result.cue}”: iki ünlünün arasına harf koy.`, made: result.word, mean });
  };
  kay('kyaraba', 'araba', 'a', 'y', { cue: 'Arabaya doğru yürü', word: 'arabaya' }, 'arabaya: iki ünlü arasına “y” girdi.');
  kay('kyiki', 'iki', 'er', 'ş', { cue: 'Herkese iki tane', word: 'ikişer' }, 'ikişer: iki ünlü arasına “ş” girdi.');
  kay('kyoda', 'oda', 'ı', 's', { cue: 'Kardeşimin odası', word: 'odası' }, 'odası: iki ünlü arasına “s” girdi.');
  kay('kyhali', 'halı', 'ın', 'n', { cue: 'Halının rengi', word: 'halının' }, 'halının: iki ünlü arasına “n” girdi.');

  // ---------- 18 yumuşama ve 19 ünlü düşmesi: harfi bul
  const soft = (root, suffix, change, to, result, extra = {}) => letter(root, suffix, change, to, { order: `“${root}” + “${suffix}”: hangi harf değişir?`, made: result, mean: change < 0 ? `${result}: bu kelimede harf değişmedi.` : `${result}: “${root[change]}” yumuşayıp “${to}” oldu.`, code: 'E_YUMUSAMA', crates: ['b', 'c', 'd', 'ğ'], ...extra });
  ITEMS.ymkitap = soft('kitap', 'ı', 4, 'b', 'kitabı');
  ITEMS.ymagac = soft('ağaç', 'ı', 3, 'c', 'ağacı');
  ITEMS.ymkanat = soft('kanat', 'ı', 4, 'd', 'kanadı');
  ITEMS.ymcorap = soft('çorap', 'ı', 4, 'b', 'çorabı');
  ITEMS.ymtop = soft('top', 'u', -1, '', 'topu');
  const fall = (root, suffix, change, result) => letter(root, suffix, change, '', { order: `“${root}” + “${suffix}”: düşen harfi kopar.`, made: result, mean: change < 0 ? `${result}: bu kelimede harf düşmez.` : `${result}: “${root[change]}” düştü.`, code: 'E_UNLU_DUSMESI' });
  ITEMS.dsburun = fall('burun', 'u', 3, 'burnu');
  ITEMS.dsagiz = fall('ağız', 'ı', 2, 'ağzı');
  ITEMS.dsalin = fall('alın', 'ı', 2, 'alnı');
  ITEMS.dsboyun = fall('boyun', 'u', 3, 'boynu');
  ITEMS.dsoyun = fall('oyun', 'u', -1, 'oyunu');

  // ---------- 20 ünsüz benzeşmesi: doğru ek kasası
  const benz = (key, row, list, good, say, result, order) => {
    ITEMS[key] = crates('one', list.map((s) => (s === good ? yes(s) : no(s, say(s), s.startsWith(good[0]) ? uyum(!'aıou'.includes(good[1])) : ('çfhkpsşt'.includes(row.at(-1)) ? `“${row}” sert ünsüzle bitiyor; ek de sert harfle başlamalı.` : `“${row}” sert ünsüzle bitmiyor; ek sert harfle başlamaz.`)))), { row, order, made: result, mean: `${result}: ek, kökün son sesine uydu.` });
  };
  const k = (good) => (s) => (s.startsWith(good[0]) ? 'E_UYUM' : 'E_BENZESME');
  benz('bndolap', 'dolap', ['ta', 'da', 'te', 'de'], 'ta', k('ta'), 'dolapta', '“Çoraplar ___ duruyor.” (dolap)');
  benz('bnsokak', 'sokak', ['tan', 'dan', 'ten', 'den'], 'tan', k('tan'), 'sokaktan', '“Kedi ___ geliyor.” (sokak)');
  benz('bnkitap', 'kitap', ['çık', 'cık', 'çik', 'cik'], 'çık', k('çık'), 'kitapçık', 'Küçük kitabı anlatan kelimeyi yap.');
  benz('bnsimit', 'simit', ['te', 'de', 'ta', 'da'], 'te', k('te'), 'simitte', '“Susam en çok ___ bulunur.” (simit)');

  // ---------------------------------------------------------------- 20 iş, 5 vardiya
  const T = (id, shift, title, first, pool, tip, clue, extra = {}) => ({ id, shift, title, first, pool, tip, clue, ...extra });
  const TASKS = [
    T('kes', 1, 'Kök ve ek', 'gozluk', ['sutcu', 'disci', 'tuzluk'], 'Kök, anlamlı en küçük parçadır: “sucu”da kök “su”dur. Parlayan köke bak; kökle ekin arasındaki bağı kes.', 'Kelimenin içinde anlamca bağlı olduğu en küçük kelime hangisi?'),
    T('kur', 1, 'Anlamı veren ek', 'simitci', ['kulaklik', 'boyaci', 'tuzsuz'], 'Ek, kelimeye yeni bir iş katar. Siparişin anlamını veren kasanın yan ipini kes; kasa köke kenetlensin.', 'Siparişte kişi mi, eşya mı, “olmayan” mı isteniyor? Son ünlüye de bak.'),
    T('butun', 1, 'Ek var mı?', 'balik', ['balikci', 'pastaci', 'kazak', 'masal', 'pasta'], 'Her kelime bölünmez! Ayrılan parçanın kelimeyle anlam bağı yoksa ek yoktur: iki ipi de kes, kelime bütün insin.', 'Ayırdığın parçanın bu kelimeyle anlam bağı var mı?', { mix: true }),
    T('iki', 1, 'İki ek', 'gozlukcu', ['kitaplikcilar', 'sutculer', 'tuzluklar'], 'Kelime birden çok ek alabilir; her ek bir halka. “sucular” = su + cu + lar. Bağların hepsini doğru yerden kes.', 'Önce kökü bul, sonra ona sırayla neler eklendiğini söyle.'),
    T('aile', 2, 'Yeni kelime mi?', 'ailegoz', ['aileyol', 'ailekitap', 'ailesut'], '“sucu” sudan başka bir şeydir: yeni kelime. “sular” yine sudur. Yeni kelime olanların ipini kes, sonra “Gönder”.', 'Bu kelime artık başka bir varlığı ya da kişiyi mi anlatıyor?'),
    T('cekim', 2, 'Yalnız çekim eki', 'kitapliklar', ['gozlukculer', 'tuzlukta', 'oduncular'], 'Çekim eki kopunca anlatılan şey aynı kalır; yapım eki koparsa değişir. Yalnız çekim ekini kopar.', 'Hangi ek kopunca yine aynı eşya ya da aynı meslek kalır?'),
    T('sira', 2, 'Eklerin sırası', 'srkitap', ['srsimit', 'srtuz', 'srboya'], 'Makine ekleri sırayla alır: önce yeni kelimeyi yapan, sonra çokluk. Kasaları o sırayla indir.', 'Önce ne oluştu, sonra kaç tane oldu?'),
    T('onar', 2, 'Bozuk sipariş', 'onsut', ['ontuz', 'onboya', 'onkitap'], 'Makine yanlış ek takmış. Önce bozuk eki kopar, sonra istenen anlamı veren kasayı indir.', 'Müşterinin istediği kişi mi, eşya mı, yokluk mu?'),
    T('cumle', 3, 'Cümlede anlam', 'cmkitaplik', ['cmtuzluk', 'cmgozluk', 'cmkulak'], 'Aynı kökten gelen kelimeler başka şeyler anlatır. Cümleyi oku, sözü edilenin resmini indir.', 'Cümledeki iş kime ya da neye yapılabilir?'),
    T('kok', 3, 'Eke uygun kök', 'kkdemir', ['kkodun', 'kkbal', 'kksaat'], 'Ek bekliyor! “-ci” gibi ekler kökle birleşip meslek adı yapar. İstenen mesleğin kökünü indir.', 'Bu kişi en çok neyle uğraşır?'),
    T('musteri', 3, 'Müşteri siparişi', 'mudisci', ['mutuzluk', 'mubalik', 'muayak'], 'Müşteri kelimeyi söylemez, anlatır. Önce kökü, sonra eki indir.', 'Müşteri neyle uğraşan birini ya da neye yarayan bir şeyi anlatıyor?'),
    T('yabanci', 3, 'Aileye yabancı', 'yabbal', ['yabpas', 'yabmasa', 'yabkaz'], 'Aile, aynı kökten gelen ve anlamca bağlı kelimelerdir. Yalnız harfleri benzeyen, aileden sayılmaz.', 'Bu kelimenin anlamı kökün anlamıyla bağlı mı?'),
    T('unlu', 4, 'Ünlü nitelikleri', 'unkalin', ['unince', 'unyuvarlak', 'undar'], 'Ünlüler kalın (a ı o u) ya da ince (e i ö ü) olur. İstenenlerin ipini kes, sonra “Gönder”.', 'Sesi söyle: dil geride mi, dudaklar yuvarlak mı, ağız çok mu açık?'),
    T('bozuk', 4, 'Uyumu bozan', 'bzsokak', ['bzev', 'bzdefter', 'bzdolap'], 'Büyük ünlü uyumu: kalın ünlüden sonra kalın, ince ünlüden sonra ince gelir. Bozuk kasayı bul.', 'Her kelimede kökün son ünlüsüyle ekin ünlüsünü yan yana söyle.'),
    T('unsuz', 4, 'Sert ve yumuşak', 'sert', ['yumusak', 'sert2', 'yumusak2'], 'Sert ünsüzleri “FıSTıKÇı ŞaHaP” sözünden hatırla: f s t k ç ş h p. Kalanlar yumuşaktır.', 'Ses, FıSTıKÇı ŞaHaP’ın içinde var mı?'),
    T('pekistir', 4, 'Pekiştirme', 'pkmavi', ['pkkirmizi', 'pkbeyaz', 'pktemiz', 'pkyesil'], 'Anlamı güçlendirmek için ilk heceye m, p, r ya da s eklenir: “kapkara” gibi. Doğru harfi indir.', 'Dört seçeneği sesli dene; dilde kullanılanı seç.'),
    T('kaynas', 5, 'Araya giren harf', 'kyaraba', ['kyiki', 'kyoda', 'kyhali'], 'İki ünlü yan yana gelmez; araya y, ş, s ya da n girer. “kedi + e” → “kediye”.', 'Cümlede nasıl söylüyorsun? Ağzını dinle.'),
    T('yumusa', 5, 'Yumuşayan harf', 'ymkitap', ['ymagac', 'ymkanat', 'ymcorap', 'ymtop'], 'Sert ünsüz, ünlüyle başlayan ek gelince bazen yumuşar. Önce değişen harfe dokun, sonra yeni harfi indir. Değişmiyorsa düğmeye bas.', 'Kelimeyi ekle birlikte sesli söyle; hangi ses başka çıkıyor?', { mix: true }),
    T('dusme', 5, 'Düşen ses', 'dsburun', ['dsagiz', 'dsalin', 'dsboyun', 'dsoyun'], 'Bazı kelimeler ek alınca bir ünlüsünü yitirir. Düşen harfe dokun; hiçbiri düşmüyorsa düğmeye bas.', 'Ekli hâlini sesli söyle; hangi ünlü duyulmuyor?', { mix: true }),
    T('benzes', 5, 'Sert ses kardeşliği', 'bndolap', ['bnsokak', 'bnkitap', 'bnsimit'], 'Sert ünsüzle biten köke ek sert başlar (ta, çi); ünlü uyumunu da unutma.', 'Kökün son sesi sert mi? Son ünlüsü kalın mı?'),
  ];
  // Aynı işte karışık sıra: düşen/düşmeyen, ekli/eksiz ikisi de tekrar olarak gelsin.
  const MIX = { butun: [['balikci', 'pastaci'], ['kazak', 'masal', 'pasta']], yumusa: [['ymagac', 'ymkanat', 'ymcorap'], ['ymtop']], dusme: [['dsagiz', 'dsalin', 'dsboyun'], ['dsoyun']] };
  for (const t of TASKS) t.planned = MIX[t.id] || [t.pool];
  for (const [key, it] of Object.entries(ITEMS)) it.id = key;

  const SHIFTS = [
    { n: 1, bg: 'bg', name: 'Ana Atölye', say: 'Ben Çivi. Dikenlerim sivri ama makasım daha sivri!' },
    { n: 2, bg: 'bg-paint', name: 'Boya Atölyesi', say: 'Boya atölyesi! Dikenime mavi bulaştı, sakın gülme.' },
    { n: 3, bg: 'bg-store', name: 'Depo', say: 'Depodayız. Kasalar fısıldaşıyor: “Biz aynı aileden miyiz?”' },
    { n: 4, bg: 'bg-roof', name: 'Çatı', say: 'Çatıdayız. Güvercinler sesleri tekrar ediyor, sen de et!' },
    { n: 5, bg: 'bg-night', name: 'Gece Vardiyası', say: 'Gece vardiyası. Fener bende; harfler uyumasın!' },
  ];

  window.KF_CONTENT = { ITEMS, TASKS, SHIFTS, VOWELS };
})();
