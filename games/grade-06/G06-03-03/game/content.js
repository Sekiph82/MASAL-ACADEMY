// Kelime Eşleştirme içeriği (T.O.6.20). Özgün cümleler; MEB sorusu değildir.
// Ölçüt: sözcük CÜMLEDE yerine konur. Anlam aynı kalırsa eş, tersine dönerse zıt anlamlıdır.
// not = bu cümlede de savunulabileceği için koridora hiç düşmeyen sözcükler.
  // Her maddede: s = cümle ({} hedefin yeri), t = hedef, syn/ant = eş/zıt, near = ilgili ama eş olmayan sözcük, sense = başka cümledeki anlamın sözcüğü.
(() => {
  'use strict';
  const ITEMS = {
    siyah: { s: '{} kedi damda uyuyor.', t: 'siyah', syn: 'kara', ant: 'beyaz', near: 'gri' },
    yasli: { s: '{} adam banka oturdu.', t: 'yaşlı', syn: 'ihtiyar', ant: 'genç', near: 'yorgun' },
    zengin: { s: '{} tüccar köye okul yaptırdı.', t: 'zengin', syn: 'varlıklı', ant: 'fakir', near: 'cömert' },
    hizli: { s: '{} tren köprüden geçti.', t: 'hızlı', syn: 'süratli', ant: 'yavaş', near: 'gürültülü' },
    cesur: { s: '{} çocuk mağaraya girdi.', t: 'cesur', syn: 'yürekli', ant: 'korkak', near: 'güçlü' },
    kirli: { s: '{} gömleği sepete attı.', t: 'kirli', syn: 'pis', ant: 'temiz', near: 'eski' },
    zor: { s: '{} soruyu sona bıraktı.', t: 'zor', syn: 'güç', ant: 'kolay', near: 'uzun' },
    islak: { s: '{} havluyu ipe astı.', t: 'ıslak', syn: 'yaş', ant: 'kuru', near: 'soğuk' },
    savas: { s: '{} yıllarca sürdü.', t: 'savaş', syn: 'harp', ant: 'barış', near: 'yarış' },
    cevap: { s: '{} bir mektupla geldi.', t: 'cevap', syn: 'yanıt', ant: 'soru', near: 'haber' },
    kar: { s: 'Bu yılki {} deftere yazıldı.', t: 'kâr', syn: 'kazanç', ant: 'zarar', near: 'satış' },
    odul: { s: '{} törende duyuruldu.', t: 'ödül', syn: 'mükâfat', ant: 'ceza', near: 'puan' },
    hatirladi: { s: 'Arkadaşının adını {}.', t: 'hatırladı', syn: 'anımsadı', ant: 'unuttu', near: 'söyledi' },
    artti: { s: 'Göldeki kuşlar bu yıl {}.', t: 'arttı', syn: 'çoğaldı', ant: 'azaldı', near: 'döndü' },
    bitirdi: { s: 'Toplantıyı öğleyin {}.', t: 'bitirdi', syn: 'tamamladı', ant: 'başlattı', near: 'anlattı' },
    onardi: { s: 'Dedem eski radyoyu {}.', t: 'onardı', syn: 'tamir etti', ant: 'bozdu', near: 'boyadı' },
    mutlu: { s: '{} çocuk bahçede koşuyor.', t: 'mutlu', syn: 'sevinçli', ant: 'üzgün', near: 'şanslı' },
    fakir: { s: '{} aile yeni evine taşındı.', t: 'fakir', syn: 'yoksul', ant: 'zengin', near: 'yalnız' },
    misafir: { s: 'Akşam eve {} geldi.', t: 'misafir', syn: 'konuk', ant: 'ev sahibi', near: 'komşu' },
    sade: { s: '{} bir elbise giydi.', t: 'sade', syn: 'gösterişsiz', ant: 'süslü', near: 'yeni' },
    sakin: { s: '{} deniz güneşte parlıyor.', t: 'sakin', syn: 'durgun', ant: 'dalgalı', near: 'mavi' },
    beyaz: { s: '{} at çayırda koşuyor.', t: 'beyaz', syn: 'ak', ant: 'siyah', near: 'gri' },
    neseli: { s: '{} kız şarkı söylüyor.', t: 'neşeli', syn: 'şen', ant: 'üzgün', near: 'çalışkan' },
    kolay: { s: '{} işi ilk gün bitirdi.', t: 'kolay', syn: 'basit', ant: 'zor', near: 'kısa' },
    ozgur: { s: '{} kuş göğe yükseldi.', t: 'özgür', syn: 'hür', ant: 'tutsak', near: 'küçük' },
    buyuk: { s: '{} salonda toplandılar.', t: 'büyük', syn: 'kocaman', ant: 'küçük', near: 'aydınlık' },
    yararli: { s: '{} otları topladı.', t: 'yararlı', syn: 'faydalı', ant: 'zararlı', near: 'güzel' },
    acemi: { s: '{} sürücü yavaşça durdu.', t: 'acemi', syn: 'deneyimsiz', ant: 'usta', near: 'genç' },
    cimri: { s: '{} adam kimseye borç vermedi.', t: 'cimri', syn: 'eli sıkı', ant: 'cömert', near: 'yoksul' },
    gercek: { s: '{} sonunda ortaya çıktı.', t: 'gerçek', syn: 'hakikat', ant: 'yalan', near: 'sır' },
    neden: { s: '{} uzun uzun anlatıldı.', t: 'neden', syn: 'sebep', ant: 'sonuç', near: 'olay' },
    gecmis: { s: '{} bize çok şey öğretir.', t: 'geçmiş', syn: 'mazi', ant: 'gelecek', near: 'masal' },
    dost: { s: 'Kapıyı eski bir {} çaldı.', t: 'dost', syn: 'arkadaş', ant: 'düşman', near: 'komşu' },
    // Aktarım: aynı sözcük, başka cümle, başka anlam.
    agirAdim: { s: 'Kaplumbağa {} adımlarla ilerledi.', t: 'ağır', syn: 'yavaş', ant: 'hızlı', near: 'küçük', sense: 'hafif', why: 'Bu cümlede “ağır”, yavaşlığı anlatıyor. “Hafif” ise “ağır sandık” sözündeki “ağır”ın zıddıdır.' },
    agirSandik: { s: '{} sandığı iki kişi kaldırdı.', t: 'ağır', ant: 'hafif', near: 'büyük', sense: 'hızlı', why: 'Bu cümlede “ağır” tartıyı anlatıyor. “Hızlı” ise “ağır adım” sözündeki “ağır”ın zıddıdır.' },
    inceKitap: { s: '{} kitabı bir günde okudu.', t: 'ince', ant: 'kalın', near: 'yeni', sense: 'kaba', why: 'Bu cümlede “ince” kitabın az yer tuttuğunu anlatıyor. “Kaba” ise “ince davranış” sözündeki “ince”nin zıddıdır.' },
    inceDavranis: { s: '{} bir davranışla yerini verdi.', t: 'ince', syn: 'nazik', ant: 'kaba', near: 'sessiz', sense: 'kalın', why: 'Bu cümlede “ince” davranışı anlatıyor. “Kalın” ise “ince kitap” sözündeki “ince”nin zıddıdır.' },
    acikRenk: { s: 'Duvarı {} maviye boyadılar.', t: 'açık', ant: 'koyu', near: 'parlak', sense: 'gizli', not: ['kapalı'], why: 'Bu cümlede “açık” rengi anlatıyor. “Gizli” ise “açık bir gerçek” sözündeki “açık”ın zıddıdır.' },
    acikPencere: { s: '{} pencereden serçe girdi.', t: 'açık', ant: 'kapalı', near: 'geniş', sense: 'koyu', why: 'Bu cümlede “açık” pencerenin durumunu anlatıyor. “Koyu” ise “açık mavi” sözündeki “açık”ın zıddıdır.' },
    sertRuzgar: { s: '{} rüzgâr şapkasını uçurdu.', t: 'sert', syn: 'şiddetli', ant: 'hafif', near: 'soğuk', sense: 'katı', not: ['hızlı', 'yavaş', 'yumuşak'], why: 'Bu cümlede “sert” rüzgârın kuvvetini anlatıyor. “Katı” ise bastırınca biçimi değişmeyen şeyler için söylenir.' },
  };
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
  // Hedefin ipucu: anlamı eş anlamlısını söylemeden açıklar.
  const HINT = {
    siyah: 'Gecenin, kömürün rengini düşün.', yasli: 'Yaşı çok ilerlemiş biri.', zengin: 'Parası, malı çok olan biri.', hizli: 'Kısa sürede çok yol alan.', cesur: 'Tehlikeden çekinmeyen biri.',
    kirli: 'Üstünde leke olan, yıkanması gereken.', zor: 'Yapmak için çok çaba isteyen.', islak: 'Üstünde su olan.', savas: 'Orduların birbiriyle çarpışması.', cevap: 'Birinin sorduğuna verilen karşılık.',
    kar: 'Alıp satınca elde kalan para.', odul: 'Başarılı olana verilen armağan.', hatirladi: 'Aklına yeniden geldi.', artti: 'Sayısı eskisinden fazla oldu.', bitirdi: 'Sonuna kadar yaptı.', onardi: 'Bozuk olanı çalışır duruma getirdi.',
    mutlu: 'Keyfi yerinde olan biri.', fakir: 'Geçinecek parası az olan.', misafir: 'Ağırlanmak için eve gelen kişi.', sade: 'Üstünde süs püs olmayan.', sakin: 'Üstünde dalga, kıpırtı olmayan deniz.',
    beyaz: 'Karın, sütün rengini düşün.', neseli: 'Yüzü gülen, keyfi yerinde olan biri.', kolay: 'Az çabayla yapılan.', ozgur: 'Kafeste olmayan, istediği yere uçan.', buyuk: 'Çok kişinin sığabildiği bir salon.', yararli: 'İşe yarayan, iyi gelen.', acemi: 'İşi yeni öğrenen biri.', cimri: 'Parasını harcamak istemeyen biri.', gercek: 'Uydurma olmayan, olduğu gibi olan.', neden: '“Niçin oldu?” sorusunun karşılığı.', gecmis: 'Çoktan yaşanıp bitmiş zaman.', dost: 'Sevilen, güvenilen kişi.',
    agirAdim: 'Kaplumbağa nasıl yürür?', agirSandik: 'Sandığı kaldırmak neden iki kişi istemiş?', inceKitap: 'Kitap neden bir günde bitmiş?', inceDavranis: 'Yerini veren biri nasıl davranmış olur?',
    acikRenk: 'Duvarın rengi nasıl bir mavi?', acikPencere: 'Serçe içeri nasıl girebildi?', sertRuzgar: 'Şapkayı uçuran rüzgâr nasıl eser?',
  };
  const id = (n) => 'G06-03-03-L0' + n;
  // n: görev, words: koridordaki sözcük, blots: uyanık leke, help: cümlede deneme desteği (2 = her zaman, 1 = yalnız eş anlamda, 0 = yok)
  const LEVELS = [
    { id: id(1), phase: 'model', n: 2, words: 4, blots: 0, help: 2, intro: 2, map: 0, sets: [{ items: ['siyah', 'yasli'], tasks: ['siyah:syn', 'yasli:syn'] }, { items: ['mutlu', 'fakir'], tasks: ['mutlu:syn', 'fakir:syn'] }, { items: ['beyaz', 'neseli'], tasks: ['beyaz:syn', 'neseli:syn'] }] },
    { id: id(2), phase: 'guided', n: 3, words: 5, blots: 2, help: 2, intro: 2, map: 1, sets: [{ items: ['zengin', 'hizli', 'cesur'], shuffle: true, tasks: ['zengin:syn', 'hizli:syn', 'cesur:syn'] }, { items: ['misafir', 'sade', 'sakin'], shuffle: true, tasks: ['misafir:syn', 'sade:syn', 'sakin:syn'] }, { items: ['kolay', 'ozgur', 'buyuk'], shuffle: true, tasks: ['kolay:syn', 'ozgur:syn', 'buyuk:syn'] }] },
    { id: id(3), phase: 'partial', n: 3, words: 5, blots: 3, help: 1, intro: 2, map: 2, sets: [{ items: ['kirli', 'zor', 'islak'], tasks: ['kirli:syn', 'kirli:ant', 'zor:ant'] }, { items: ['sade', 'sakin', 'mutlu'], tasks: ['sade:syn', 'sade:ant', 'sakin:ant'] }, { items: ['yararli', 'acemi', 'cimri'], tasks: ['yararli:syn', 'yararli:ant', 'acemi:ant'] }] },
    { id: id(4), phase: 'independent', n: 4, words: 6, blots: 4, help: 0, intro: 1, map: 1, sets: [
      { items: ['savas', 'cevap', 'kar', 'odul'], mix: true }, { items: ['hatirladi', 'artti', 'bitirdi', 'onardi'], mix: true },
      { items: ['gercek', 'neden', 'gecmis', 'dost'], mix: true }] },
    { id: id(5), phase: 'transfer', n: 4, words: 6, blots: 4, help: 0, intro: 1, map: 2, sets: [
      { items: ['agirAdim', 'agirSandik', 'inceKitap', 'inceDavranis', 'sertRuzgar'], shuffle: true, tasks: ['agirAdim:syn', 'agirSandik:ant', 'inceDavranis:syn', 'inceKitap:ant'], spare: ['sertRuzgar:syn', 'inceDavranis:ant'] },
      { items: ['acikRenk', 'acikPencere', 'agirAdim', 'agirSandik', 'inceDavranis'], shuffle: true, tasks: ['acikRenk:ant', 'acikPencere:ant', 'agirAdim:syn', 'agirSandik:ant'], spare: ['inceDavranis:syn', 'inceDavranis:ant'] },
      { items: ['inceKitap', 'inceDavranis', 'acikRenk', 'acikPencere', 'sertRuzgar'], shuffle: true, tasks: ['inceDavranis:syn', 'inceKitap:ant', 'acikRenk:ant', 'acikPencere:ant'], spare: ['sertRuzgar:syn', 'inceDavranis:ant'] }] },
  ];
  const ERROR_TO_LEVEL = { E_OPPOSITE: id(1), E_OTHER: id(1), E_NEAR: id(2), E_SAME: id(3), E_SENSE: id(5) };
  const up = (w) => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1);
  const put = (item, w) => (ITEMS[item].s.startsWith('{}') ? up(w) : '') + (ITEMS[item].s.startsWith('{}') ? ITEMS[item].s.slice(2) : ITEMS[item].s.replace('{}', w));
  window.KE_CONTENT = { ITEMS, GLOSS, HINT, LEVELS, ERROR_TO_LEVEL, put, up };
})();
