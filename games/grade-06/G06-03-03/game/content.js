// Salon düzeni ve sözlük (T.O.6.20). Görevler gorevler.js'ten gelir (design/uret.mjs). Özgün cümleler; MEB sorusu değildir.
// Ölçüt: sözcük CÜMLEDE yerine konur. Anlam aynı kalırsa eş, tersine dönerse zıt anlamlıdır.
(() => {
  'use strict';
  const BANK = window.KE_GOREV, ITEMS = BANK.items, TASKS = BANK.tasks;
  // Kısa anlamlar. Bir sözcüğün anlamı, sonradan sorulacak eş anlamlısını söylemez.
  const GLOSS = {
    kara: 'kömürün rengi', beyaz: 'karın, sütün rengi', gri: 'külün rengi', ihtiyar: 'yaşı çok ilerlemiş', 'genç': 'yaşı az, hayatının başında', yorgun: 'dinlenmeye ihtiyacı olan',
    'varlıklı': 'parası, malı çok olan', fakir: 'geçinecek parası az olan', 'cömert': 'elindekini paylaşan', 'süratli': 'kısa sürede çok yol alan', 'yavaş': 'kısa yolu uzun sürede alan', 'gürültülü': 'çok ses çıkaran',
    'yürekli': 'tehlikeden çekinmeyen', korkak: 'hemen ürken', 'güçlü': 'kuvveti çok olan', pis: 'lekeli, yıkanmamış', temiz: 'yıkanmış, lekesiz', eski: 'çok önce yapılmış',
    'güç': 'yapması çok çaba isteyen', kolay: 'az çabayla yapılan', uzun: 'boyu ya da süresi çok olan', 'yaş': 'suyu üstünde, kurumamış', kuru: 'suyu, nemi olmayan', 'soğuk': 'ısısı düşük',
    harp: 'orduların çarpışması', 'barış': 'ülkelerin çarpışmadan yaşaması', 'yarış': 'kimin önde olduğunu gösteren karşılaşma', 'yanıt': 'sorulana verilen karşılık', soru: 'öğrenmek için sorulan söz', haber: 'yeni bir olay bilgisi',
    'kazanç': 'işten elde kalan para', zarar: 'işte kaybedilen para', 'satış': 'bir malı para karşılığı verme', 'mükâfat': 'başarıya verilen armağan', ceza: 'suça karşı uygulanan yaptırım', puan: 'başarıyı gösteren sayı',
    'anımsadı': 'aklına yeniden getirdi', unuttu: 'aklında tutamadı', 'söyledi': 'sözle bildirdi', 'çoğaldı': 'sayısı eskisinden fazla oldu', 'azaldı': 'sayısı eskisinden az oldu', 'döndü': 'gittiği yerden geri geldi',
    'tamamladı': 'sonuna kadar yaptı', 'başlattı': 'ilk adımını attı', 'anlattı': 'olanı sözle aktardı', 'tamir etti': 'çalışır duruma getirdi', bozdu: 'çalışmaz duruma getirdi', 'boyadı': 'rengini değiştirdi',
    'hızlı': 'kısa sürede çok yol alan', 'küçük': 'boyutu az olan', hafif: 'tartısı ya da etkisi az olan', 'büyük': 'boyutu çok olan', 'kalın': 'iki yüzü arası geniş', yeni: 'az önce yapılmış',
    kaba: 'başkasını kıran, saygısız', nazik: 'başkasını kırmayan, saygılı', sessiz: 'ses çıkarmayan', koyu: 'rengi karaya yakın', 'kapalı': 'geçmeye izin vermeyen', parlak: 'ışık saçan', 'geniş': 'eni çok olan',
    'sevinçli': 'içi neşeyle dolu', 'üzgün': 'canı sıkkın, kederli', 'şanslı': 'işleri rastlantıyla iyi giden', yoksul: 'geçinecek parası az olan', zengin: 'parası, malı çok olan', 'yalnız': 'yanında kimse olmayan',
    konuk: 'bir yere ağırlanmak için gelen', 'ev sahibi': 'gelenleri kendi evinde ağırlayan', 'komşu': 'yakın evde oturan', 'gösterişsiz': 'dikkat çekmeyen', 'süslü': 'bezeklerle donatılmış', durgun: 'kıpırtısız', 'dalgalı': 'yüzeyi inip kalkan', mavi: 'açık gökyüzünün rengi',
    'şiddetli': 'etkisi çok güçlü', 'katı': 'bastırınca biçimi değişmeyen', gizli: 'görünmeyen, saklı',
    'ak': 'yeni yağan karın rengi', 'siyah': 'gecenin rengi', 'şen': 'yüzü gülen', 'çalışkan': 'işini hiç aksatmayan', 'basit': 'az uğraş isteyen', 'zor': 'çok çaba isteyen', 'kısa': 'boyu ya da süresi az olan', 'hür': 'kimseye bağlı olmayan', 'tutsak': 'bir yere kapatılmış', 'kocaman': 'boyutu çok olan', 'aydınlık': 'ışığı bol olan', 'faydalı': 'işe yarayan', 'zararlı': 'kötü etkisi olan', 'güzel': 'göze hoş gelen', 'deneyimsiz': 'işi daha yeni öğrenen', 'usta': 'işini çok iyi bilen', 'eli sıkı': 'para harcamaktan kaçınan', 'hakikat': 'olanın ta kendisi', 'yalan': 'doğru olmayan söz', 'sır': 'kimseye söylenmeyen şey', 'sebep': 'bir şeyi ortaya çıkaran durum', 'sonuç': 'işin en son vardığı yer', 'olay': 'olup biten şey', 'mazi': 'eskiden yaşanan zaman', 'gelecek': 'henüz yaşanmamış zaman', 'masal': 'hayal ürünü anlatı', 'arkadaş': 'birlikte vakit geçirilen kişi', 'düşman': 'kötülük isteyen kişi',
  };
  // Maddelerin kendi sözlüğü ve ipucu genel sözlüğün önüne geçer.
  const HINT = {};
  for (const [k, it] of Object.entries(ITEMS)) { Object.assign(GLOSS, it.gloss || {}); if (it.hint) HINT[k] = it.hint; }
  const id = (n) => 'G06-03-03-L' + String(n).padStart(2, '0');
  // Salonlar OYUN SIRASINDA. Sıra (dizin) ile kimlik ayrıdır: kayıt kimlikle tutulur.
  // n: bir gelişteki görev, words: koridordaki sözcük, blots: uyanık leke, help: cümlede deneme desteği (2 = her zaman, 1 = yalnız eş anlamda)
  const L = (no, phase, mech, group, o) => ({ id: id(no), key: 'L' + String(no).padStart(2, '0'), no, phase, mech, group, n: 3, words: 5, blots: 3, help: 0, intro: 1, map: 0, ...o });
  const LEVELS = [
    L(1, 'model', 'ye', 'es', { words: 4, blots: 0, help: 2, intro: 2, map: 0 }),
    L(2, 'guided', 'sirala', 'es', { n: 2, blots: 2, help: 2, intro: 2, map: 1 }),
    L(6, 'diagnostic', 'yama', 'es', { blots: 2, map: 3 }),
    L(7, 'independent', 'cift', 'es', { n: 4, blots: 3, map: 4 }),
    L(3, 'model', 'fener', 'zit', { help: 1, intro: 2, map: 2 }),
    L(8, 'guided', 'sahne', 'zit', { blots: 2, map: 5 }),
    L(9, 'diagnostic', 'kapi', 'zit', { blots: 2, map: 0 }),
    L(4, 'independent', 'karisik', 'zit', { n: 4, words: 6, blots: 4, map: 1 }),
    L(10, 'model', 'ikiz', 'iki', { n: 2, blots: 2, map: 3 }),
    L(5, 'guided', 'ayikla', 'iki', { words: 6, blots: 3, map: 2 }),
    L(11, 'diagnostic', 'baykus', 'iki', { blots: 2, map: 4 }),
    L(12, 'independent', 'hafiza', 'iki', { n: 3, words: 6, blots: 3, map: 5 }),
    L(13, 'model', 'sayfa', 'metin', { blots: 2, map: 0 }),
    L(14, 'guided', 'yazar', 'metin', { blots: 3, map: 1 }),
    L(15, 'diagnostic', 'duzeltme', 'metin', { blots: 2, map: 3 }),
    L(16, 'independent', 'mektup', 'metin', { n: 3, blots: 3, map: 4 }),
    L(17, 'independent', 'kur', 'son', { n: 3, words: 5, blots: 4, map: 2 }),
    L(18, 'diagnostic', 'zincir', 'son', { n: 3, blots: 2, map: 5 }),
    L(19, 'transfer', 'iz', 'sinav', { n: 4, blots: 2, map: 4 }),
    L(20, 'transfer', 'sinav', 'sinav', { n: 6, blots: 0 }),
    L(21, 'assessment', 'meb', 'sinav', { n: 5, blots: 0 }),
  ];
  // Sahne parçaları: [cümle, [0. durum, aynı anlamlısı], [1. durum, aynı anlamlısı]]
  const PROPS = {
    kapi: ['Kapı {}.', ['açık', 'açılmış'], ['kapalı', 'örtülü']], lamba: ['Lamba {}.', ['yanık', 'ışıklı'], ['sönük', 'sönmüş']],
    bardak: ['Bardak {}.', ['dolu', 'dopdolu'], ['boş', 'bomboş']], gok: ['Gökyüzü {}.', ['aydınlık', 'apaydınlık'], ['karanlık', 'kapkaranlık']],
    agac: ['Ağaç {}.', ['uzun', 'upuzun'], ['kısa', 'kısacık']], kutu: ['Kutu {}.', ['büyük', 'kocaman'], ['küçük', 'minik']],
    ip: ['İp {}.', ['gergin', 'gerili'], ['gevşek', 'sarkık']], pencere: ['Pencere {}.', ['açık', 'aralanmış'], ['kapalı', 'örtülü']],
  };
  const FINAL = id(17);
  const GROUPS = ['es', 'zit', 'iki', 'metin'];
  const ERROR_TO_LEVEL = { E_OPPOSITE: id(1), E_OTHER: id(1), E_NEAR: id(2), E_SAME: id(3), E_SENSE: id(5), E_PATCH: id(6) };
  const up = (w) => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1);
  // Cümlenin boşluğuna sözcüğü koyar; boşluk cümle başındaysa büyük harfle.
  const fill = (s, w) => s.replace('{}', s.startsWith('{}') ? up(w) : w);
  const put = (item, w) => fill(ITEMS[item].s, w);
  window.KE_CONTENT = { ITEMS, TASKS, GLOSS, HINT, LEVELS, FINAL, GROUPS, ERROR_TO_LEVEL, PROPS, put, fill, up };
})();
