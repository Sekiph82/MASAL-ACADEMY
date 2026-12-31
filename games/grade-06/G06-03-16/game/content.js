// Kelime Fabrikası (G06-03-16) içerik: vardiya 1. Kök/ek çözümlemesi content/v9/turkish/word-factory/WORDS.md ile aynı.
(() => {
  // Kes-ayır işi: cuts = kök/ek sınırları (kaçıncı harften sonra). cuts boşsa kelime bölünmez.
  const word = (id, w, root, pic, mean, traps = {}) => ({ id, kind: 'word', word: w, root, cuts: root === w ? [] : [root.length], pic, mean, traps });
  const build = (id, root, rootPic, order, answer, options, pic, mean, clue) => ({ id, kind: 'build', root, rootPic, order, answer, options, pic, mean, clue, word: root + answer });
  const opt = (s, err, say) => ({ s, err: err || null, say: say || null });

  const ITEMS = {
    gozluk: word('gozluk', 'gözlük', 'göz', 'gozluk', 'göz: görme organı. gözlük: göze takılan araç. “-lük” yeni bir kelime yaptı.'),
    sutcu: word('sutcu', 'sütçü', 'süt', 'sutcu', 'sütçü: süt satan kişi. “-çü” sütten bir meslek adı yaptı.'),
    disci: word('disci', 'dişçi', 'diş', 'disci', 'dişçi: diş hekimi. “-çi” dişten bir meslek adı yaptı.'),
    tuzluk: word('tuzluk', 'tuzluk', 'tuz', 'tuzluk', 'tuzluk: içine tuz konan kap. “-luk” tuzdan bir kap adı yaptı.'),

    simitci: build('simitci', 'simit', 'simit', 'Simit satan kişiyi yap.', 'çi',
      [opt('çi'), opt('çı', 'E_UYUM', 'Kökün son ünlüsü ince (i). Ekin ünlüsü de ince olmalı.'), opt('lik', 'E_ANLAM', '“simitlik” satan kişiyi anlatmaz. Kişi ve iş bildiren eki ara.')],
      'simitci', 'simitçi: simit yapan veya satan kişi. “-çi” simitten bir meslek adı yaptı.', 'Siparişte kişi isteniyor. Son ünlüye de bak: simit.'),
    kulaklik: build('kulaklik', 'kulak', 'kulak', 'Kulağa takılan aracı yap.', 'lık',
      [opt('lık'), opt('lik', 'E_UYUM', 'Kökün son ünlüsü kalın (a). Ekin ünlüsü de kalın olmalı.'), opt('çı', 'E_ANLAM', '“kulakçı” bir araç adı vermez. Kulağa takılan şeyi anlatan eki ara.')],
      'kulaklik', 'kulaklık: kulağa takılan araç. “-lık” kulaktan bir araç adı yaptı.', 'Siparişte bir araç isteniyor. Son ünlüye de bak: kulak.'),
    boyaci: build('boyaci', 'boya', 'boya', 'Boyama işini meslek edinen kişiyi yap.', 'cı',
      [opt('cı'), opt('lı', 'E_ANLAM', '“boyalı” boyanmış demektir, bir kişiyi anlatmaz.'), opt('ci', 'E_UYUM', 'Kökün son ünlüsü kalın (a). Ekin ünlüsü de kalın olmalı.')],
      'boyaci', 'boyacı: boyama işini yapan kişi. “-cı” boyadan bir meslek adı yaptı.', 'Siparişte kişi isteniyor. Son ünlüye de bak: boya.'),
    tuzsuz: build('tuzsuz', 'tuz', 'tuz', 'Tuzu olmayan yemeği anlatan kelimeyi yap.', 'suz',
      [opt('suz'), opt('lu', 'E_ANLAM', '“tuzlu” tuzu olan demektir. Sipariş tuzu olmayanı istiyor.'), opt('cu', 'E_ANLAM', '“tuzcu” tuz satan kişidir, yemeği anlatmaz.')],
      'corba', 'tuzsuz: tuzu olmayan. “-suz” kelimeye “yok” anlamı kattı.', 'Siparişte “olmayan” anlamı isteniyor.'),

    balik: word('balik', 'balık', 'balık', 'balik', 'balık: suda yaşayan hayvan. Kelime kökün kendisidir, ek almamıştır.', { 3: { pic: 'bal', say: '“bal” arıların yaptığı tatlıdır. Balıkla anlam bağı yok; o hâlde “-ık” ek değildir.' } }),
    balikci: word('balikci', 'balıkçı', 'balık', 'balikci', 'balık + “-çı”: balık tutan veya satan kişi.', { 3: { pic: 'bal', say: '“bal” arıların yaptığı tatlıdır; balıkçı balla değil balıkla uğraşır.' } }),
    pastaci: word('pastaci', 'pastacı', 'pasta', 'pastaci', 'pasta + “-cı”: pasta yapan veya satan kişi.', { 3: { pic: 'pas', say: '“pas” demirin üstündeki kahverengi lekedir. Pastacıyla bağı yok.' } }),
    kazak: word('kazak', 'kazak', 'kazak', 'kazak', 'kazak: kalın üst giysisi. Kelime kökün kendisidir.', { 3: { pic: 'kaz', say: '“kaz” bir kuştur. Kazak giysisiyle anlam bağı yok; o hâlde “-ak” ek değildir.' } }),
    masal: word('masal', 'masal', 'masal', 'masal', 'masal: olağanüstü olaylar anlatan hikâye. Kelime kökün kendisidir.', { 4: { pic: 'masa', say: '“masa” bir eşyadır. Masalla anlam bağı yok; o hâlde “-l” ek değildir.' } }),
    pasta: word('pasta', 'pasta', 'pasta', 'pasta', 'pasta: kremalı tatlı. Kelime kökün kendisidir.', { 3: { pic: 'pas', say: '“pas” demirin üstündeki lekedir. Pastayla anlam bağı yok; o hâlde “-ta” ek değildir.' } }),

    kitaplar: word('kitaplar', 'kitaplar', 'kitap', 'kitaplar', 'kitap + “-lar”: birden çok kitap. Bu ek sayısını bildirdi, yeni bir şey yapmadı.'),
    evde: word('evde', 'evde', 'ev', 'ev', 'ev + “-de”: evin içinde. Bu ek yerini bildirdi.'),
    yoldan: word('yoldan', 'yoldan', 'yol', 'yol', 'yol + “-dan”: yoldan geldi, yoldan çıktı. Bu ek ayrılmayı bildirdi.'),
    kapilar: word('kapilar', 'kapılar', 'kapı', 'kapilar', 'kapı + “-lar”: birden çok kapı. Bu ek sayısını bildirdi.'),
  };

  // Her beceri: ilk iş rehberli; "planned" kadar iş herkes çözer; son iş yardımsız ve hatasız değilse aynı becerinin yeni kelimesi eklenir.
  const SKILLS = [
    { id: 'ayir', first: 'gozluk', planned: [['sutcu', 'disci', 'tuzluk']], pool: ['sutcu', 'disci', 'tuzluk'], tip: 'Kök, kelimenin anlamlı en küçük parçasıdır. Bu kelimede “göz”ü görüyor musun? Kökle ekin arasındaki bağı kes.', clue: 'Kelimenin içinde anlamca bağlı olduğu en küçük kelime hangisi?' },
    { id: 'kur', first: 'simitci', planned: [['kulaklik', 'boyaci', 'tuzsuz']], pool: ['kulaklik', 'boyaci', 'tuzsuz'], tip: 'Ek kasaları yan iplerinden tutuluyor. İstenen anlamı veren kasanın ipini kes; kasa köke kenetlensin.', clue: '' },
    { id: 'butun', first: 'balik', planned: [['balikci', 'pastaci'], ['kazak', 'masal', 'pasta']], shuffle: true, pool: ['balikci', 'pastaci', 'kazak', 'masal', 'pasta'], tip: 'Her kelime bölünmez! “bal” ile balığın anlam bağı yok. Kelimeyi bütün indirmek için iki ipi de kes.', clue: 'Ayırdığın parçanın bu kelimeyle anlam bağı var mı? Yoksa bütün indir.' },
    { id: 'cekim', first: 'kitaplar', planned: [['evde', 'yoldan', 'kapilar']], pool: ['evde', 'yoldan', 'kapilar'], tip: 'Yeni kelime yapmayan ekler de ektir. “kitaplar”da önce kökü bul: kitap.', clue: 'Ek almadan önceki hâli nasıl söylenir?' },
  ];

  window.KF_CONTENT = { ITEMS, SKILLS };
})();
