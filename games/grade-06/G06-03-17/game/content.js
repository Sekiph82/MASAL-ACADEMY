// Baş Editör (G06-03-17) — 20 işin içeriği. Kural kaynağı: TDK Yazım Kılavuzu (design/KAYNAK.md).
// Yazım: "{*doğru|yanlış}" bir dizgi yeridir; "_" boşluktur, "*" doğru seçeneği gösterir. "@KOD" o yerin hata kodudur.
(() => {
  const L = [];
  const parse = (src, code) => {
    const line = [], slots = [];
    for (const part of src.split(/(\{[^}]*\}(?:@[A-Z_]+)?)/)) {
      if (!part) continue;
      const m = /^\{([^}]*)\}(?:@([A-Z_]+))?$/.exec(part);
      if (!m) { line.push(part.replace(/_/g, ' ')); continue; }
      const raw = m[1].split('|');
      line.push(slots.length);
      slots.push({ o: raw.map((s) => s.replace('*', '').replace(/_/g, ' ')), a: raw.findIndex((s) => s.startsWith('*')), c: m[2] || code });
    }
    return { line, slots };
  };
  // Harfler (boşluksuz) ve boşluk yerleri: k = “k. harften sonra boşluk var”.
  const split = (s) => {
    const letters = [], spaces = [];
    for (const c of Array.from(s)) if (c === ' ') spaces.push(letters.length); else letters.push(c);
    return { letters, spaces };
  };

  /** Bir baskıda birkaç satır: kör dokunuş tutmasın diye satırlar tek işte birleşir. */
  const bundle = (items, specs, ok, note) => specs.map((keys, g) => {
    const slots = [], line = [], parts = [];
    keys.forEach((k, n) => {
      const it = items.find((x) => x.k === k), at = slots.length;
      const own = it.line.map((p) => (typeof p === 'number' ? p + at : p));
      const idx = it.slots.map((_, i) => i + at);
      if (n) line.push('\n');
      line.push(...own); slots.push(...it.slots);
      parts.push({ ...it, line: own, idx });
    });
    return { k: keys.join('+'), g, note: note || parts[0].note, parts, line, slots, ok };
  });
  /** level(no, görünüm, başlık, talimat, kod, soru, maddeler). Madde g: planlı tekrarda hangi kümeden seçileceği. */
  function level(n, view, page, title, order, code, ask, items, more = {}) {
    const id = `G06-03-17-L${String(n).padStart(2, '0')}`;
    let list = items.map((it) => ({ ...(it.src ? parse(it.src, code) : {}), ...it }));
    if (more.lines) list = bundle(list, more.lines, more.ok, more.note);
    L.push({ id, n, view, page, title, order, code, ask, start: 'mixed', need: 2, ...more, items: list });
  }

  // ---------------------------------------------------------------- 1. Fotoğraf altyazısı (dizgi kalıbı)
  const cap = (k, g, good, photo, other, note, ok, means) => {
    const { letters, spaces } = split(good);
    const bag = / (da|de) /.test(good);
    const daAt = bag ? good.indexOf(' ') : split(good.replace(/(da|de) /, ' $1 ')).spaces[0];
    const slots = letters.slice(1).map((_, i) => ({ o: ['', ' '], a: spaces.includes(i + 1) ? 1 : 0, c: i + 1 === daAt ? (bag ? 'E_DA_BITISIK' : 'E_DA_AYRI') : 'E_SINIR' }));
    const line = [letters[0]];
    letters.slice(1).forEach((c, i) => line.push(i, c));
    return { k, g, slots, line, daAt, photo, other, note, ok, means };
  };
  level(1, 'tray', 'Fotoğraf haberi', 'Fotoğraf altyazısı', 'Fotoğrafa uyan altyazıyı diz.', 'E_SINIR', '“Nerede?” mi diyorsun, “o da” mı?', [
    cap('araba-ek', 0, 'Arabada uyudu.', 'p-araba-ek', 'p-araba-bag', 'Muhabir: Dede koltukta horluyor.', 'Dede nerede uyudu? Yer bildiren ek kelimeye bitişik yazılır.', 'biri arabanın içinde uyudu'),
    cap('araba-bag2', 1, 'Araba da uyudu.', 'p3-araba-yalniz', 'p3-dede-papagan', 'Önceki haber: Dede evde uyudu.', 'Dede uyudu, o da uyudu. “Da” bağlaçtır, ayrı yazılır.', 'araba da uyudu'),
    cap('balon-bag2', 1, 'Balon da uçtu.', 'p3-balon-yalniz', 'p3-kiz-kopek', 'Önceki haber: Uçurtma uçtu.', 'Uçurtma uçtu, o da uçtu. Bağlaç olan “da” ayrı yazılır.', 'balon da uçtu'),
    cap('araba-ek2', 2, 'Arabada uyudu.', 'p3-dede-papagan', 'p3-araba-yalniz', 'Muhabir: Papağan nöbette, gözünü kırpmadı.', 'Uyuyan yalnız dede, yeri arabanın içi. Yer eki bitişik yazılır.', 'biri arabanın içinde uyudu'),
    cap('balon-ek2', 2, 'Balonda uçtu.', 'p3-kiz-kopek', 'p3-balon-yalniz', 'Muhabir: Kız, köpeğiyle gökyüzüne çıktı.', 'Kız nerede uçtu? Sepetin içinde. Yer eki bitişik yazılır.', 'biri balonun içinde uçtu'),
    cap('araba-bag', 3, 'Araba da uyudu.', 'p-araba-bag', 'p-araba-ek', 'Muhabir: Bu akşam herkes uykucu.', 'Dede uyudu, araba da uyudu. “Da” bağlaçtır, ayrı yazılır.', 'araba da uyudu'),
    cap('kedi-ek', 3, 'Kedide uyudu.', 'p-kedi-ek', 'p-kedi-bag', 'Muhabir: Fare kendine yumuşak bir yatak buldu.', 'Fare nerede uyudu? Kedinin üstünde. Yer eki bitişik yazılır.', 'biri kedinin üstünde uyudu'),
    cap('kedi-bag', 3, 'Kedi de uyudu.', 'p-kedi-bag', 'p-kedi-ek', 'Muhabir: Önce köpek uyuyakaldı.', 'Köpek uyudu, kedi de uyudu. “De” bağlaçtır, ayrı yazılır.', 'kedi de uyudu'),
    cap('balon-ek', 3, 'Balonda uçtu.', 'p-balon-ek', 'p-balon-bag', 'Muhabir: Küçük yolcu ilk kez gökyüzünde.', 'Kız nerede uçtu? Balonun sepetinde. Yer eki bitişik yazılır.', 'biri balonun içinde uçtu'),
    cap('balon-bag', 3, 'Balon da uçtu.', 'p-balon-bag', 'p-balon-ek', 'Muhabir: Önce uçurtma havalandı.', 'Uçurtma uçtu, balon da uçtu. Bağlaç ayrı yazılır.', 'balon da uçtu'),
    cap('vapur-ek', 3, 'Vapurda dans etti.', 'p-vapur-ek', 'p-vapur-bag', 'Muhabir: Nine yolculukta oyun havası açtı.', 'Nine nerede dans etti? Yer eki bitişik yazılır.', 'biri vapurun üstünde dans etti'),
    cap('vapur-bag', 3, 'Vapur da dans etti.', 'p-vapur-bag', 'p-vapur-ek', 'Muhabir: Müzik başlayınca kimse duramadı.', 'Nine dans etti, vapur da. Bağlaç ayrı yazılır.', 'vapur da dans etti'),
  ], { guided: true });

  // ---------------------------------------------------------------- 2. Harf çarkı: da/de mi, ta/te mi
  level(2, 'wheel', 'Fotoğraf haberi', 'Harf çarkı', 'İki çarkta harfi seç, aralığı ayarla.', 'E_DA_BITISIK', 'Bu parça “o da” mı demek, yoksa yer mi söylüyor?', [
    { k: 'kitap-bag', g: 0, note: 'Önce kalem almıştı.', src: 'Kitap{|*_}@E_DA_BITISIK{*d|t}@E_DA_TAa aldı.', ok: 'Kalem de aldı, kitap da. Ayrı yazılan bağlaç hiç “ta” olmaz.' },
    { k: 'kitap-ek', g: 1, note: 'Soru: Bu bilgi nerede yazıyor?', src: 'Kitap{*|_}@E_DA_AYRI{d|*t}@E_DA_TAa yazıyor.', ok: 'Yer eki bitişiktir ve sert ünsüzden sonra “ta” olur.' },
    { k: 'dolap-ek', g: 1, note: 'Soru: Mont nerede kaldı?', src: 'Mont dolap{*|_}@E_DA_AYRI{d|*t}@E_DA_TAa kaldı.', ok: 'Nerede kaldı? Yer eki bitişik: “p” sert, ek “ta”.' },
    { k: 'agac-bag', g: 2, note: 'Önce güller açmıştı.', src: 'Ağaç{|*_}@E_DA_BITISIK{*d|t}@E_DA_TAa çiçek açtı.', ok: 'Güller açtı, ağaç da. Bağlaç ayrıdır ve “ta” olmaz.' },
    { k: 'simit-bag', g: 2, note: 'Önce ayran almıştık.', src: 'Simit{|*_}@E_DA_BITISIK{*d|t}@E_DA_TAe aldık.', ok: 'Ayran aldık, simit de. Bağlaç “te” biçiminde yazılmaz.' },
    { k: 'sokak-ek', g: 3, note: 'Soru: Çocuk nerede oynuyor?', src: 'Çocuk sokak{*|_}@E_DA_AYRI{d|*t}@E_DA_TAa oynuyor.', ok: 'Yer eki bitişik yazılır; “k” sert olduğu için “ta”.' },
  ], { start: 'unset', lines: [['kitap-bag', 'kitap-ek'], ['dolap-ek', 'agac-bag'], ['simit-bag', 'sokak-ek'], ['agac-bag', 'simit-bag']], ok: 'Bağlaç ayrı ve “da/de”; yer eki bitişik, sert ünsüzden sonra “ta/te”.', note: 'İki haberin harfleri döküldü.' });

  // ---------------------------------------------------------------- 3. Prova: kırmızı kalemle iki işaret
  level(3, 'proof', 'Fotoğraf haberi', 'Kırmızı kalem', 'İşaretlere dokun: orada bitişik mi, ayrı mı yazılır?', 'E_DA_CIFT', 'Hangisi “nerede?”ye cevap, hangisi “o da” diyor?', [
    { k: 'ev', g: 0, note: 'Okulda ders çalıştı, sonra eve geldi.', src: 'Ev{*|_}de{|*_}de ders çalıştı.', ok: 'İlki yer eki, bitişik. İkincisi bağlaç, ayrı.' },
    { k: 'okul', g: 1, note: 'Parkta top oynamıştık.', src: 'Okul{*|_}da{|*_}da top oynadık.', ok: 'Okulda: yer. Ondan sonraki “da”: bağlaç.' },
    { k: 'sen', g: 2, note: 'Kardeşin bahçede bekliyor.', src: 'Sen{|*_}de bahçe{*|_}de bekle.', ok: '“Sen de” bağlaç; “bahçede” yer eki.' },
    { k: 'park', g: 3, note: 'Meydanda müzik vardı.', src: 'Park{*|_}ta{|*_}da müzik vardı.', ok: 'Parkta: yer eki. Sonraki “da”: bağlaç.' },
    { k: 'dayim', g: 2, note: 'Teyzem köyde kaldı.', src: 'Dayım{|*_}da köy{*|_}de kaldı.', ok: '“Dayım da” bağlaç; “köyde” yer eki.' },
  ], { lines: [['ev', 'okul'], ['sen', 'park'], ['dayim', 'ev'], ['okul', 'sen']], ok: 'Yer bildiren ek bitişik; “o da” diyen bağlaç ayrı yazılır.', note: 'Provada iki satır var.' });

  // ---------------------------------------------------------------- 4. Kaynak rayı: ki
  level(4, 'weld', 'Fotoğraf haberi', 'Kaynak rayı', 'Her “ki”: bitişikse Kaynat, ayrıysa Ayır.', 'E_KI_BAGLAC', 'Bu söz kalıplaşıp tek kelime mi oldu?', [
    { k: 'bilmem', g: 0, note: 'Köşe yazısı', src: 'Bilmem{|*_}@E_KI_BAGLACki ne yazsam?', ok: 'Buradaki “ki” bağlaçtır, ayrı yazılır.' },
    { k: 'sanki', g: 1, note: 'Hava haberi', src: 'San{*|_}@E_KI_KALIPki kış geldi.', ok: '“Sanki” kalıplaşmıştır, bitişik yazılır.' },
    { k: 'duydum', g: 2, note: 'Okul haberi', src: 'Duydum{|*_}@E_KI_BAGLACki şenlik varmış.', ok: '“Duydum ki”: bağlaç ayrı yazılır.' },
    { k: 'cunku', g: 1, note: 'Spor haberi', src: 'Maç ertelendi çün{*|_}@E_KI_KALIPkü yağmur yağdı.', ok: '“Çünkü” kalıplaşmıştır, bitişik yazılır.' },
    { k: 'belki', g: 3, note: 'Duyuru', src: 'Bel{*|_}@E_KI_KALIPki yarın gelir.', ok: '“Belki” bitişik yazılan kalıplardandır.' },
    { k: 'demek', g: 2, note: 'Muhabir notu', src: 'Demek{|*_}@E_KI_BAGLACki haber doğru.', ok: '“Demek ki”: bağlaç ayrı yazılır.' },
    { k: 'oysa', g: 3, note: 'Gezi yazısı', src: 'Oysa{*|_}@E_KI_KALIPki hava güneşliydi.', ok: '“Oysaki” kalıplaşmıştır, bitişik yazılır.' },
  ], { start: 'unset', lines: [['bilmem', 'sanki', 'cunku'], ['duydum', 'demek', 'belki'], ['oysa', 'bilmem', 'duydum'], ['sanki', 'belki', 'demek']], ok: 'Bağlaç “ki” ayrı; kalıplaşmış sanki, çünkü, belki, oysaki bitişik.', note: 'Üç haber satırı rayda bekliyor.' });

  // ---------------------------------------------------------------- 5. İki muhabir: -ki eki mi, ki bağlacı mı
  const R5 = ['Ek', 'Bağlaç'];
  const duel = (k, g, pre, a, b, post, ek, ok) => ({ k, g, note: 'İki muhabir iki ayrı yazım getirdi.', line: [pre, 0, post], slots: [{ o: [a, b], a: 0, c: 'E_KI_EK' }, { o: R5, a: ek ? 0 : 1, c: 'E_KI_GEREKCE' }], ok });
  level(5, 'duel', 'Röportaj', 'İki muhabir', 'İki satırda haklı muhabiri ve gerekçeyi seç.', 'E_KI_EK', 'Bu parça bir ek mi, iki cümleyi bağlayan söz mü?', [
    duel('aksam', 0, '', 'Akşamki', 'Akşam ki', ' maçı kazandık.', true, '“-ki” burada “hangi maç?”ı söyleyen ektir, bitişik.'),
    duel('yoruldu', 1, 'Öyle ', 'yoruldu ki', 'yorulduki', ' hemen uyudu.', false, 'İki cümleyi bağlayan “ki” ayrı yazılır.'),
    duel('yarin', 2, '', 'Yarınki', 'Yarın ki', ' tören bahçede.', true, 'Aitlik eki “-ki” bitişik yazılır.'),
    duel('gordum', 1, '', 'Gördüm ki', 'Gördümki', ' herkes gelmiş.', false, 'Bağlaç olan “ki” ayrı yazılır.'),
    duel('dunku', 2, '', 'Dünkü', 'Dün kü', ' yarışı izledik.', true, 'Ek “-kü” biçiminde de kelimeye bitişir.'),
    duel('yoldaki', 3, '', 'Yoldaki', 'Yolda ki', ' tabelayı okuduk.', true, '“Hangi tabela?” diyen ek bitişik yazılır.'),
  ], { start: 'unset', lines: [['aksam', 'yoruldu'], ['yarin', 'gordum'], ['dunku', 'yoldaki'], ['yoruldu', 'gordum']], ok: 'Ek olan “-ki” bitişik; iki cümleyi bağlayan “ki” ayrı.', note: 'Muhabirler iki satırda anlaşamadı.' });

  // ---------------------------------------------------------------- 6. Çevirmeli telefon: soru eki
  const mi = (k, g, note, pre, a) => ({ k, g, note, src: `${pre}{|*_}@E_MI_BITISIK{${['mı', 'mi', 'mu', 'mü'].map((x) => (x === a ? `*${x}` : x)).join('|')}}@E_MI_UYUM?`, ok: `Soru eki ayrı yazılır, önceki ünlüye uyar: “${a}”.` });
  level(6, 'phone', 'Röportaj', 'Telefon röportajı', 'Soru ekini kadranda çevir, yerine oturt.', 'E_MI_UYUM', 'Ekten önceki kelimenin son ünlüsü hangisi?', [
    mi('mac', 0, 'Hattın ucunda takım kaptanı var.', 'Maçı gördün', 'mü'),
    mi('kitap', 1, 'Hattın ucunda kütüphaneci var.', 'Kitabı okudun', 'mu'),
    mi('odev', 2, 'Hattın ucunda sınıf başkanı var.', 'Ödevin bitti', 'mi'),
    mi('takim', 3, 'Hattın ucunda antrenör var.', 'Takım kazandı', 'mı'),
    mi('hava', 1, 'Hattın ucunda bahçıvan var.', 'Hava soğuk', 'mu'),
    mi('sut', 2, 'Hattın ucunda veteriner var.', 'Kedi süt içti', 'mi'),
    mi('yol', 3, 'Hattın ucunda servis şoförü var.', 'Yol açık', 'mı'),
  ], { start: 'unset' });

  // ---------------------------------------------------------------- 7. Daktilo: soru ekinden sonraki ekler
  const type = (k, g, note, parts, ans) => ({ k, g, note, seq: { keys: [...parts, ' '], ans }, ok: 'Soru eki ayrı başlar; sonraki ekler ona bitişir.' });
  level(7, 'type', 'Röportaj', 'Daktilo', 'Parça tuşlarıyla soruyu yaz.', 'E_MI_EK', 'Soru eki hangi parça? Ondan sonrakiler nereye yapışır?', [
    type('hazir', 0, 'Sunucu takıma seslendi: hazırlık soruluyor.', ['sınız', 'Hazır', 'mı'], 'Hazır mısınız'),
    type('gelecek', 1, 'Muhabir arkadaşına soruyor.', ['sin', 'mi', 'Gelecek'], 'Gelecek misin'),
    type('okuyor', 2, 'Sınıf okuma saatini soruyor.', ['yuz', 'Okuyor', 'mu'], 'Okuyor muyuz'),
    type('miydi', 3, 'Muhabir dünkü planı soruyor.', ['ydi', 'Gelecek', 'mi'], 'Gelecek miydi'),
    type('yorgun', 1, 'Muhabir koşucuya soruyor.', ['sun', 'Yorgun', 'mu'], 'Yorgun musun'),
    type('uzgun', 2, 'Muhabir kaleciye soruyor.', ['sün', 'mü', 'Üzgün'], 'Üzgün müsün'),
  ]);

  // ---------------------------------------------------------------- 8. Çırağın kural kartı: “mi” ayrı mı, kelimenin parçası mı
  const card = (pre, mid, post, apart) => ({ pre, mid, post, apart });
  const rule = (k, g, cards) => ({
    k, g, note: 'Çırak Pamuk bu parçaları hangi sütuna asacağını bilmiyor.', cards,
    line: cards.flatMap((c, i) => [i ? '  •  ' : '', c.pre, i, c.mid + c.post]),
    slots: cards.map((c) => ({ o: ['', ' '], a: c.apart ? 1 : 0, c: c.apart ? 'E_MI_ANLAM' : 'E_MI_KELIME' })),
    ok: 'Görevi soru olmasa da “mi” eki ayrı; kelimenin parçasıysa bitişik.',
  });
  level(8, 'cork', 'Röportaj', 'Çırağın kartı', 'Her kartı doğru sütuna as.', 'E_MI_ANLAM', '“mi” çıkınca geriye anlamlı bir söz kalıyor mu?', [
    rule('k1', 0, [card('Güzel', 'mi', ' güzel!', true), card('Ge', 'mi', ' geldi.', false), card('Yağdı', 'mı', ' çıkamayız.', true)]),
    rule('k2', 1, [card('Kuş ye', 'mi', ' aldık.', false), card('Sen de', 'mi', ' geldin?', true), card('Hızlı', 'mı', ' hızlı!', true)]),
    rule('k3', 2, [card('Kale', 'mi', ' kayboldu.', false), card('Tatlı', 'mı', ' tatlı!', true), card('Ha', 'mu', 'r yoğurdu.', false)]),
    rule('k4', 3, [card('Zil çaldı', 'mı', ' koşarız.', true), card('Ke', 'mi', 'k buldu.', false), card('Uzun', 'mu', ' uzun bir yol.', true)]),
  ], { start: 'unset' });

  // ---------------------------------------------------------------- 9. Tabela boyama: yer adı ve tür sözü
  const up = (w) => { const f = w[0], U = f.toLocaleUpperCase('tr'), l = f.toLocaleLowerCase('tr'); return { U: U + w.slice(1), l: l + w.slice(1), big: f === U }; };
  // Her sözün baş harfi bir yer: doğru biçim yazıldığı gibidir.
  const caps = (text, codes) => {
    const line = [], slots = [];
    text.split(' ').forEach((w, i) => {
      if (i) line.push(' ');
      const u = up(w), c = Array.isArray(codes) ? codes[i] : codes;
      if (!c) { line.push(w); return; }
      line.push(slots.length, w.slice(1));
      slots.push({ o: [u.l[0], u.U[0]], a: u.big ? 1 : 0, c });
    });
    return { line, slots };
  };
  const sign = (k, g, pic, text, codes, ok) => ({ k, g, pic, note: 'Tabela ustası boyayı sana bıraktı.', ...caps(text, codes), ok });
  level(9, 'sign', 'Gezi köşesi', 'Tabela boyama', 'Baş harflere dokunup iki tabelayı boya.', 'E_BUYUK_YER', 'Bu söz yerin adından mı, yoksa sonradan mı eklenmiş?', [
    sign('van', 0, 'x-lake', 'Van Gölü', 'E_BUYUK_YER', 'Göl sözü adın parçasıdır: ikisi de büyük.'),
    sign('konya', 1, 'x-city', 'Konya ili', ['E_BUYUK_YER', 'E_BUYUK_IL'], '“İl” sözü özel ada dâhil değil: küçük.'),
    sign('erciyes', 2, 'x-mountain', 'Erciyes Dağı', 'E_BUYUK_YER', '“Dağı” adın parçasıdır: büyük başlar.'),
    sign('etimesgut', 1, 'x-city', 'Etimesgut ilçesi', ['E_BUYUK_YER', 'E_BUYUK_IL'], '“İlçe” sözü küçük, yer adı büyük başlar.'),
    sign('tuna', 2, 'x-river', 'Tuna Nehri', 'E_BUYUK_YER', '“Nehri” tür sözü adla birlikte büyük yazılır.'),
    sign('taflan', 3, 'x-town', 'Taflan köyü', ['E_BUYUK_YER', 'E_BUYUK_IL'], '“Köy” sözü küçük yazılır.'),
    sign('ege', 3, 'x-lake', 'Ege Denizi', 'E_BUYUK_YER', '“Denizi” adın parçasıdır: büyük.'),
  ], { lines: [['van', 'konya'], ['erciyes', 'etimesgut'], ['tuna', 'taflan'], ['ege', 'konya']], ok: 'Adın parçası olan tür sözü büyük; il, ilçe, köy sözü küçük.' });

  // ---------------------------------------------------------------- 10. Kasaba haritası: yanlış tabelayı bul
  const hunt = (k, g, note, pairs) => ({
    k, g, note, line: pairs.flatMap((p, i) => [i ? '  •  ' : '', i]),
    slots: pairs.map(([right, wrong, c]) => ({ o: [right, wrong], a: 0, c: c || 'E_BUYUK_ADRES' })),
    ok: 'Cadde, sokak, yapı sözleri adla büyük; il, köy küçük.',
  });
  level(10, 'map', 'Gezi köşesi', 'Kasaba turu', 'Haritada yanlış iki tabelayı bul, düzelt.', 'E_BUYUK_ADRES', 'Her tabeladaki son söz adın parçası mı?', [
    hunt('h1', 0, 'Haritada iki tabela yanlış.', [['Gül Sokağı', 'Gül sokağı'], ['Galata Köprüsü', 'Galata köprüsü'], ['Taflan köyü', 'Taflan Köyü', 'E_BUYUK_IL'], ['Zafer Meydanı', 'Zafer meydanı']]),
    hunt('h2', 1, 'Belediye iki tabelayı yanlış asmış.', [['Nene Hatun Caddesi', 'Nene Hatun caddesi'], ['Beyazıt Kulesi', 'Beyazıt kulesi'], ['Konya ili', 'Konya İli', 'E_BUYUK_IL'], ['Yunus Emre Mahallesi', 'Yunus Emre mahallesi']]),
    hunt('h3', 2, 'Turistler iki tabelaya gülüyor.', [['Ankara Kalesi', 'Ankara kalesi'], ['Ziya Gökalp Bulvarı', 'Ziya Gökalp bulvarı'], ['Horozlu Han', 'Horozlu han'], ['Etimesgut ilçesi', 'Etimesgut İlçesi', 'E_BUYUK_IL']]),
    hunt('h4', 3, 'Postacı iki adreste takıldı.', [['İnkılap Sokağı', 'İnkılap sokağı'], ['Karaköy Meydanı', 'Karaköy meydanı'], ['Uzungöl beldesi', 'Uzungöl Beldesi', 'E_BUYUK_IL'], ['Mostar Köprüsü', 'Mostar köprüsü']]),
  ], { start: 'two' });

  // ---------------------------------------------------------------- 11. Pazar oluğu: yer adlı ürünler
  const crate = (k, g, pic, text, codes) => ({ k, g, pic, note: 'Pazarcının etiketi dağıldı.', ...caps(text, codes), ok: 'Yalnız yer adı büyük başlar; ürünün adı küçük kalır.' });
  level(11, 'chute', 'Gezi köşesi', 'Pazar etiketi', 'Etiketteki her söz için BÜYÜK ya da küçük seç.', 'E_BUYUK_BILESIK', 'Hangi söz tek başına bir yerin ya da milletin adı?', [
    crate('antep', 0, 'x-fistik', 'Antep fıstığı', 'E_BUYUK_BILESIK'),
    crate('bruksel', 1, 'x-lahana', 'Brüksel lahanası', 'E_BUYUK_BILESIK'),
    crate('van', 2, 'x-kedi', 'Van kedisi', 'E_BUYUK_BILESIK'),
    crate('hindistan', 3, 'x-ceviz', 'Hindistan cevizi', 'E_BUYUK_BILESIK'),
  ], { start: 'unset', lines: [['antep', 'bruksel'], ['van', 'hindistan'], ['antep', 'hindistan'], ['bruksel', 'van']], ok: 'Yalnız yer ya da millet adı büyük başlar; ürün adı küçük.' });

  // ---------------------------------------------------------------- 12. Kapı plakası: kurum adı ve kesme
  const plate = (k, g, pic, pre, suffix, note) => {
    const c = caps(pre, 'E_BUYUK_KURUM');
    return { k, g, pic, note, line: [...c.line, c.slots.length, suffix], slots: [...c.slots, { o: ['', '’'], a: 0, c: 'E_KURUM_KESME' }], ok: 'Kurum adının her sözü büyük; gelen ek kesmeyle ayrılmaz.' };
  };
  level(12, 'engrave', 'Kültür sayfası', 'Kapı plakası', 'Baş harflere dokunup düzelt; kesme işaretine karar ver.', 'E_KURUM_KESME', 'Bu bir kurumun adı mı? Kuruma gelen ek nasıl yazılır?', [
    plate('tdk', 0, 'x-parliament', 'Türk Dil Kurumu', 'ndan', 'Haber: Sözlük bu kurumdan geldi.'),
    plate('tbmm', 1, 'x-parliament', 'Büyük Millet Meclisi', 'ne', 'Haber: Öğrenciler mektup yazdı.'),
    plate('kutuphane', 2, 'x-mansion', 'Millî Kütüphane', 'ye', 'Haber: Eski dergiler bağışlandı.'),
    plate('yesilay', 3, 'x-mansion', 'Yeşilay Derneği', 'ne', 'Haber: Sınıfımız başvurdu.'),
    plate('lise', 2, 'x-mansion', 'Çankaya Lisesi', 'nde', 'Haber: Sergi açıldı.'),
  ]);

  // ---------------------------------------------------------------- 13. İp bağlama: asıl mı kastediliyor
  const tie = (k, g, note, pre, small, big, post, specific, pics) => ({
    k, g, note, pics, line: [pre, 0, post], slots: [{ o: [small, big], a: specific ? 1 : 0, c: 'E_BUYUK_ASIL' }],
    ok: specific ? 'Adı belli olan kastediliyor: söz büyük başlar.' : 'Herhangi biri anlatılıyor: söz küçük kalır.',
  });
  level(13, 'string', 'Kültür sayfası', 'İp bağlama', 'Üç sözü anlattıkları resimlere bağla.', 'E_BUYUK_ASIL', 'Cümlede adı belli bir kurum mu var, herhangi biri mi?', [
    tie('meclis', 0, 'Önceki cümle: Türkiye Büyük Millet Meclisi toplandı.', 'Bu yıl ', 'meclis', 'Meclis', ' erken açıldı.', true, ['x-parliament', 'x-villagers']),
    tie('sinifmeclis', 1, 'Haber: Sınıfta bir toplantı grubu var.', 'Sınıfça bir ', 'meclis', 'Meclis', ' kurduk.', false, ['x-parliament', 'x-villagers']),
    tie('kosk', 2, 'Önceki cümle: Heyet Çankaya Köşkü’ne gitti.', 'Konuklar ', 'köşk', 'Köşk', '’ten ayrıldı.', true, ['x-mansion', 'x-gazebo']),
    tie('bahcekosk', 3, 'Haber: Dedem bahçede çalışıyor.', 'Dedem bahçeye küçük bir ', 'köşk', 'Köşk', ' yaptı.', false, ['x-mansion', 'x-gazebo']),
    tie('koymeclis', 3, 'Haber: Akşam köy odasında sohbet vardı.', 'Komşular ayrı bir ', 'meclis', 'Meclis', ' kurdu.', false, ['x-parliament', 'x-villagers']),
  ], { start: 'unset', lines: [['meclis', 'sinifmeclis', 'bahcekosk'], ['kosk', 'koymeclis', 'meclis'], ['sinifmeclis', 'kosk', 'bahcekosk'], ['meclis', 'kosk', 'koymeclis']], ok: 'Adı belli olan kastedilirse büyük; herhangi biriyse küçük.', note: 'Üç haberde de aynı tür sözler var.' });

  // ---------------------------------------------------------------- 14. Kitap sırtı: eser adı dizme
  const book = (k, g, note, keys, ans) => ({ k, g, note, seq: { keys, ans, words: true }, ok: 'Eser adında ve, ile, ki, da küçük; “gazetesi” de küçük.' });
  level(14, 'spine', 'Kültür sayfası', 'Kitap rafı', 'Sözleri sırayla kitap sırtına diz.', 'E_BUYUK_ESER', 'Hangi söz adın parçası, hangisi bağlayan küçük söz?', [
    book('suc', 0, 'Rafta roman: suç ve ceza', ['Ceza', 'ceza', 've', 'Ve', 'Suç'], 'Suç ve Ceza'),
    book('leyla', 1, 'Rafta eski hikâye: leyla ile mecnun', ['Mecnun', 'İle', 'Leyla', 'ile', 'mecnun'], 'Leyla ile Mecnun'),
    book('milliyet', 2, 'Cümle: Dedem her sabah milliyet gazetesi okur.', ['gazetesi', 'Milliyet', 'Gazetesi', 'milliyet'], 'Milliyet gazetesi'),
    book('mai', 1, 'Rafta roman: mai ve siyah', ['siyah', 'Mai', 'Ve', 'Siyah', 've'], 'Mai ve Siyah'),
    book('ben', 3, 'Rafta deneme kitabı: ben de yazdım', ['de', 'Yazdım', 'Ben', 'De', 'yazdım'], 'Ben de Yazdım'),
    book('dergi', 2, 'Cümle: Kütüphanede türk dili dergisi var.', ['Dili', 'dergisi', 'Türk', 'Dergisi', 'dili'], 'Türk Dili dergisi'),
  ]);

  // ---------------------------------------------------------------- 15. Takvim silindirleri
  const drum = (k, g, pre, text, codes, post) => {
    const c = caps(text, codes);
    return { k, g, note: 'Takvim yaprağının harf silindirleri döndü.', line: [pre, ...c.line, post], slots: c.slots, ok: 'Bayram, gün, olay adı büyük; sonrasındaki sıradan söz küçük.' };
  };
  const O = 'E_BUYUK_OLAY';
  level(15, 'drum', 'Kültür sayfası', 'Takvim silindiri', 'Silindirleri çevirip takvim cümlesini kur.', O, 'Hangi sözler o günün ya da olayın adı?', [
    drum('cumhuriyet', 0, 'Okulda ', 'Cumhuriyet Bayramı töreni', O, ' var.'),
    drum('anneler', 1, 'Çocuklar ', 'Anneler Günü hediyesi', O, ' hazırladı.'),
    drum('kurtulus', 2, 'Müzede ', 'Kurtuluş Savaşı sergisi', O, ' açıldı.'),
    drum('ilkcag', 3, 'Duvarda ', 'İlk Çağ haritası', O, ' asılı.'),
    drum('lale', 1, 'Parka ', 'Lale Devri bahçesi', O, ' kurdular.'),
    drum('kurban', 2, 'Dedem ', 'Kurban Bayramı sabahı', O, ' erken kalktı.'),
  ]);

  // ---------------------------------------------------------------- 16. Harf kalıbını yuvaya sürükleme
  const hole = (k, g, note, pre, word, post, ok) => {
    const u = up(word);
    return { k, g, note, line: [pre, 0, word.slice(1) + post], slots: [{ o: [u.l[0], u.U[0]], a: u.big ? 1 : 0, c: 'E_BUYUK_TUREMIS' }], ok };
  };
  level(16, 'hole', 'Kültür sayfası', 'Boş yuva', 'Üç boş yuvaya büyük ya da küçük harfi koy.', 'E_BUYUK_TUREMIS', 'Söz hâlâ o yeri, kişiyi mi anlatıyor; yeni anlam mı kazanmış?', [
    hole('konyali', 0, 'Yeni öğrenci tanıtılıyor.', '', 'Konyalı', ' arkadaşımız geldi.', 'Özel addan türeyen söz büyük başlar.'),
    hole('hicaz', 1, 'Müzik köşesi', 'Korodan ', 'hicaz', ' bir şarkı dinledik.', 'Burada müzik makamının adı: küçük yazılır.'),
    hole('turkce', 2, 'Ders programı', 'Yarın ', 'Türkçe', ' dersi var.', 'Dil adı büyük başlar.'),
    hole('amper', 1, 'Bilim köşesi', 'Beş ', 'amperlik', ' sigorta taktık.', 'Birim adı yeni anlam kazanmış: küçük.'),
    hole('avrupali', 2, 'Konuk haberi', '', 'Avrupalı', ' konuklar okulu gezdi.', 'Özel addan türeyen söz büyük başlar.'),
    hole('lira', 3, 'Kantin haberi', 'Simit on ', 'lira', ' oldu.', 'Para birimleri küçük harfle yazılır.'),
    hole('nihavent', 3, 'Müzik köşesi', 'Sonra ', 'nihavent', ' bir beste çaldı.', 'Makam adı küçük yazılır.'),
  ], { start: 'unset', lines: [['konyali', 'hicaz', 'turkce'], ['amper', 'avrupali', 'lira'], ['nihavent', 'turkce', 'konyali'], ['lira', 'hicaz', 'amper']], ok: 'Addan türeyen ve dil adı büyük; yeni anlam, para, makam küçük.', note: 'Üç satırda birer yuva boş.' });

  // ---------------------------------------------------------------- 17. Kısaltma zımbası
  const punch = (k, g, long, ans, keys) => ({ k, g, note: 'Manşete sığmıyor; kısaltman gerek.', long, seq: { keys, ans }, ok: ans === ans.toLocaleUpperCase('tr') ? 'Büyük harfli kısaltmada nokta kullanılmaz.' : 'Ölçü birimi kısaltması küçük ve noktasızdır.' });
  level(17, 'punch', 'Son baskı', 'Kısaltma zımbası', 'Uzun adı harf harf kısaltmaya zımbala.', 'E_KISA_YAZIM', 'Bu bir kurum, ülke adı mı, ölçü birimi mi?', [
    punch('tdk', 0, 'Türk Dil Kurumu', 'TDK', ['D', 'k', '.', 'T', 't', 'K', 'd']),
    punch('kg', 1, 'kilogram', 'kg', ['G', 'k', '.', 'K', 'g']),
    punch('tbmm', 2, 'Türkiye Büyük Millet Meclisi', 'TBMM', ['M', 'b', 'T', '.', 'B', 'm']),
    punch('cm', 1, 'santimetre', 'cm', ['M', 's', 'c', '.', 'S', 'm']),
    punch('abd', 2, 'Amerika Birleşik Devletleri', 'ABD', ['B', '.', 'a', 'D', 'A', 'd']),
    punch('km', 3, 'kilometre', 'km', ['.', 'M', 'k', 'm', 'K']),
  ]);

  // ---------------------------------------------------------------- 18. Sütun sürgüsü: kısaltmaya gelen ek
  const slide = (k, g, note, abbr, ends, good, post, why, apo = 1) => ({
    k, g, note, line: [abbr, 0, 1, post], slots: [{ o: ['', '’'], a: apo, c: 'E_KISA_KESME' }, { o: ends, a: ends.indexOf(good), c: 'E_KISA_EK' }], ok: why,
  });
  level(18, 'slider', 'Son baskı', 'Sütun sürgüsü', 'Sürgüden eki seç, kesmeye karar ver.', 'E_KISA_EK', 'Kısaltmayı yüksek sesle nasıl okuyorsun?', [
    slide('tdk', 0, 'Duyuru', 'TDK', ['dan', 'den', 'tan', 'ten'], 'den', ' yeni sözlük geldi.', '“Te-de-ke” diye okunur: ek son harfe uyar.'),
    slide('nato', 1, 'Dünya haberi', 'NATO', ['den', 'dan', 'ten', 'tan'], 'dan', ' açıklama geldi.', 'Kelime gibi okunur: ek okunuşa uyar.'),
    slide('cm', 3, 'Bilim köşesi', 'cm', ['yı', 'yi', 'i', 'ı'], 'yi', ' metreye çevirdik.', '“Santimetre” diye okunur: “-yi”.'),
    slide('unesco', 1, 'Gezi haberi', 'UNESCO', ['ye', 'ya', 'e', 'a'], 'ya', ' başvuru yapıldı.', 'Kelime gibi okunur: “-ya”.'),
    slide('kg', 3, 'Kantin haberi', 'kg', ['den', 'dan', 'tan', 'ten'], 'dan', ' az un kaldı.', '“Kilogram” diye okunur: “-dan”.'),
    slide('trt', 3, 'Televizyon haberi', 'TRT', ['dan', 'den', 'tan', 'ten'], 'den', ' ekip geldi.', 'Son harf “te” okunur: “-den”.'),
    slide('vb', 2, 'Kırtasiye haberi', 'Silgi vb.', ['ları', 'leri', 'lar', 'ler'], 'leri', ' dağıtıldı.', 'Noktalı kısaltmada ek kesmeyle ayrılmaz.', 0),
    slide('m2', 2, 'Bahçe haberi', 'Alanı m²', ['ya', 'ye', 'a', 'e'], 'ye', ' çevirdik.', 'Üslü kısaltmada ek kesmeyle ayrılmaz.', 0),
  ], { start: 'unset' });

  // ---------------------------------------------------------------- 19. Geri dönen prova: düzelt ve gerekçe damgala
  const REASONS = ['Sonu noktalı', 'Üs işaretli', 'Harf ya da birim'];
  const back = (k, g, pre, right, wrong, post, reason, why) => ({
    k, g, note: 'Başmürettip bu satırı kırmızıyla geri yolladı.', reasons: REASONS,
    line: [pre, 0, post], slots: [{ o: [right, wrong], a: 0, c: 'E_KISA_NOKTA' }, { o: REASONS, a: reason, c: 'E_KISA_GEREKCE' }], ok: why,
  });
  level(19, 'returned', 'Son baskı', 'Geri dönen prova', 'Doğru yazımı seç, gerekçe damgasını bas.', 'E_KISA_NOKTA', 'Kısaltma nasıl bitiyor: nokta mı, üs mü, harf mi?', [
    back('vb', 0, 'Kalem, silgi ', 'vb.leri', 'vb.’leri', ' dağıtıldı.', 0, 'Noktalı kısaltmaya gelen ek kesmeyle ayrılmaz.'),
    back('m2', 1, 'Alanı ', 'm²ye', 'm²’ye', ' çevirdik.', 1, 'Üslü kısaltmaya gelen ek kesmeyle ayrılmaz.'),
    back('cm', 2, 'Sonucu ', 'cm’yi', 'cmyi', ' kullanarak bulduk.', 2, 'Birim kısaltmasında ek kesmeyle ayrılır.'),
    back('alm', 3, 'Bu söz ', 'Alm.dan', 'Alm.’dan', ' geçmiş.', 0, 'Noktadan sonra ek doğrudan yazılır.'),
    back('tdk', 2, 'Haber ', 'TDK’den', 'TDKden', ' alındı.', 2, 'Büyük harfli kısaltmada ek kesmeyle ayrılır.'),
    back('cm3', 1, 'Hacmi ', 'cm³e', 'cm³’e', ' çevirdik.', 1, 'Üs işaretinden sonra kesme konmaz.'),
  ], { start: 'unset' });

  // ---------------------------------------------------------------- 20. Son sayfa denetimi: kaç yanlış bilinmiyor
  const front = (k, g, pairs) => ({
    k, g, note: 'Baskıdan önce son okuma. Yanlış sayısı belli değil, hiç olmayabilir.', line: pairs.flatMap((p, i) => [i ? '\n' : '', i]),
    slots: pairs.map(([right, wrong, rule, why]) => ({ o: [right, wrong], a: 0, c: 'E_SON', rule, why })), ok: 'Sayfa temiz. Her satır kuralına uygun.',
  });
  level(20, 'front', 'Son baskı', 'Son okuma', 'Yanlış satır varsa dokun, düzelt; sonra bas.', 'E_SON', 'Satırı sesli oku: ekler, bağlaçlar, büyük harfler yerinde mi?', [
    front('f1', 0, [['Okulda da şenlik var.', 'Okul da da şenlik var.', 'da/de', 'Biri yer bildiren ek, biri “o da” diyen bağlaç; ikisini ayrı düşün.'], ['Gösteri bahçede.', 'Gösteri bahçe de.', 'da/de', '“Nerede?” sorusuna cevap veren parça ek mi, bağlaç mı?'], ['Gelecek misin?', 'Gelecekmisin?', 'soru eki', 'Soru eki nereden başlar, sonraki ekler neye yapışır?'], ['Van Gölü gezisi planlandı.', 'Van gölü gezisi planlandı.', 'büyük harf', '“Göl” sözü burada adın bir parçası mı?'], ['TDK’den sözlük geldi.', 'TDKden sözlük geldi.', 'kısaltma', 'Büyük harfli bir kısaltmaya ek gelince hangi işaret kullanılır?']]),
    front('f2', 1, [['Akşamki maç ertelendi.', 'Akşam ki maç ertelendi.', 'ki', 'Bu “ki” hangi maç olduğunu söyleyen ek mi, yoksa iki sözü mü bağlıyor?'], ['Duydum ki sergi açılmış.', 'Duydumki sergi açılmış.', 'ki', 'Bu “ki” iki sözü birbirine bağlıyor mu?'], ['Konya ili gezildi.', 'Konya İli gezildi.', 'büyük harf', '“İl” sözü yer adının bir parçası mı?'], ['Sen de gel.', 'Sende gel.', 'da/de', 'Cümle “sen dahi” mi diyor, yoksa “kimde?” sorusunu mu cevaplıyor?'], ['Kitapta harita var.', 'Kitap ta harita var.', 'da/de', '“Nerede?” diye sor: bu ek mi, bağlaç mı?']]),
    front('f3', 2, [['Güzel mi güzel bir gün.', 'Güzelmi güzel bir gün.', 'soru eki', 'Anlamı güçlendiren bu “mi” de soru eki gibi mi yazılır?'], ['Antep fıstığı aldık.', 'Antep Fıstığı aldık.', 'büyük harf', 'Ürün adında hangi söz yer adıdır?'], ['Gül Sokağı kapalı.', 'Gül sokağı kapalı.', 'büyük harf', '“Sokak” sözü sokağın adıyla birlikte nasıl yazılır?'], ['Yarınki tören bahçede.', 'Yarın ki tören bahçede.', 'ki', 'Bu “ki” hangi tören olduğunu söyleyen ek mi, yoksa iki sözü mü bağlıyor?'], ['Sanki bahar geldi.', 'San ki bahar geldi.', 'ki', 'Bu iki parça zamanla birleşip tek kelime olmuş mu?']]),
    front('f4', 3, [['Türk Dil Kurumundan yanıt geldi.', 'Türk Dil Kurumu’ndan yanıt geldi.', 'kurum adı', 'Kurum adına gelen ek kesme işaretiyle ayrılır mı?'], ['Simit de aldık.', 'Simit te aldık.', 'da/de', 'Bu parça “o da” demek. Böyle bir bağlaç sert harfle yazılır mı?'], ['Anneler Günü kutlandı.', 'Anneler günü kutlandı.', 'büyük harf', '“Gün” sözü bu özel günün adının bir parçası mı?'], ['Hazır mısınız?', 'Hazır mı sınız?', 'soru eki', 'Soru eki nereden başlar, sonraki ekler neye yapışır?'], ['Ağaç da çiçek açtı.', 'Ağaçda çiçek açtı.', 'da/de', 'Cümlede “nerede?” sorusunun cevabı mı var, yoksa “o da” anlamı mı?']]),
  ], { start: 'mixed' });

  // ---------------------------------------------------------------- Kesme işleri: şeritler havaya atılır, parmak keser.
  /** [anahtar, uçan yazı, doğrusu (kesilmeyecekse null), kesilirse hata kodu, açıklama] */
  function slice(at, n, title, ask, phase, art, rows) {
    const items = rows.map(([k, t, a, c, why]) => ({ k, t, a, c, why, what: a ? splitOf(a, c) : null, kes: true, line: [a || t], slots: [], ok: why, means: why }));
    L.splice(at, 0, { id: `G06-03-17-L${n}`, n, view: 'slice', page: 'Kâğıt avlusu', title, order: CUT, code: rows.find((r) => r[3])[3], ask, phase, art, need: 2, items });
  }
  /** Yanlış yerden kesince söylenen “ayrılacak olan …”: her yazıda o sözün kendi görevi. */
  function splitOf(a, c) {
    if (/\bya da\b/i.test(a)) return '“ya da” sözündeki “da” (“veya” demek)';
    if (/\bhem de\b/i.test(a)) return '“hem de” sözündeki “de” (“üstelik” demek)';
    if (c === 'E_KI_BAGLAC') return 'iki sözü bağlayan “ki”';
    if (c === 'E_MI_BITISIK') return /\bmi güzel\b/i.test(a) ? 'anlamı güçlendiren “mi” eki' : '“mi” soru eki';
    return '“o da” anlamındaki bağlaç';
  }
  const CUT = 'Yanlış bitişik yazıyı kes. Doğru yazıya dokunma.';
  const YER = (x) => `Kesme! “${x}” bir yer bildiriyor: ek kelimeye bitişik kalır.`;
  slice(1, 21, 'Uçan kâğıtlar: da, de', '“da/de” bir yer mi söylüyor, yoksa “o da” mı diyor?', 'guided', 'n-3-sen', [
    ['sende', 'Sende gel.', 'Sen de gel.', 'E_DA_BITISIK', 'Sen de: “sen dahi” demek. Bağlaç ayrı.'],
    ['hemde', 'Hemde güldü.', 'Hem de güldü.', 'E_DA_BITISIK', '“Hem de” her zaman ayrı yazılır.'],
    ['yada', 'Çay yada süt iç.', 'Çay ya da süt iç.', 'E_DA_BITISIK', '“Ya da” her zaman ayrı yazılır.'],
    ['bendede', 'Bendede kalem var.', 'Bende de kalem var.', 'E_DA_BITISIK', 'İlk “de” ek, ikinci “de” bağlaç: Bende de.'],
    ['evdede', 'Evdede kedi var.', 'Evde de kedi var.', 'E_DA_BITISIK', 'Evde: yer eki. Sonraki “de”: bağlaç.'],
    ['kitapda', 'Kitapda aldım.', 'Kitap da aldım.', 'E_DA_BITISIK', 'Kitap da: “kitap dahi”. Bağlaç ayrı.'],
    ['simitde', 'Simitde aldık.', 'Simit de aldık.', 'E_DA_BITISIK', 'Simit de: “simit dahi”. Bağlaç ayrı.'],
    ['okulda2', 'Okuldada oynadık.', 'Okulda da oynadık.', 'E_DA_BITISIK', 'Okulda: yer. Sonraki “da”: bağlaç.'],
    ['evde', 'Evde kaldım.', null, 'E_DA_AYRI', YER('Evde')],
    ['okulda', 'Okulda buluştuk.', null, 'E_DA_AYRI', YER('Okulda')],
    ['agacta', 'Ağaçta kuş var.', null, 'E_DA_AYRI', YER('Ağaçta')],
    ['cantamda', 'Denizde yüzdük.', null, 'E_DA_AYRI', YER('Denizde')],
    ['sinifta', 'Sınıfta ders var.', null, 'E_DA_AYRI', YER('Sınıfta')],
    ['parkta', 'Parkta oynadık.', null, 'E_DA_AYRI', YER('Parkta')],
    ['masada', 'Odada uyudum.', null, 'E_DA_AYRI', YER('Odada')],
    ['bahcede', 'Bahçede koştuk.', null, 'E_DA_AYRI', YER('Bahçede')],
  ]);

  const KI = (x) => `“${x}”: bu “ki” iki sözü bağlıyor, ayrı yazılır.`;
  const EKI = (x) => `Kesme! “${x}” içindeki “-ki” ektir: bitişik kalır.`;
  const KALIP = (x) => `Kesme! “${x}” kalıplaşmış tek kelimedir.`;
  const MI = 'Soru eki “mı/mi” ayrı yazılır; sonraki ekler ona bitişir.';
  const KELIME = (x) => `Kesme! “${x}” kelimesinin sonu soru eki değil.`;
  slice(5, 22, 'Uçan kâğıtlar: ki', 'Bu “ki” bir ek mi, iki sözü bağlayan ayrı bir söz mü?', 'partial', 'n-4-duydum', [
    ['duydumki', 'Duydumki gelmişsin.', 'Duydum ki gelmişsin.', 'E_KI_BAGLAC', KI('Duydum ki')],
    ['bilmemki', 'Bilmemki kim gelir?', 'Bilmem ki kim gelir?', 'E_KI_BAGLAC', KI('Bilmem ki')],
    ['gordumki', 'Gördümki yaz bitmiş.', 'Gördüm ki yaz bitmiş.', 'E_KI_BAGLAC', KI('Gördüm ki')],
    ['demekki', 'Demekki iş tamam.', 'Demek ki iş tamam.', 'E_KI_BAGLAC', KI('Demek ki')],
    ['baktimki', 'Baktımki kapı açık.', 'Baktım ki kapı açık.', 'E_KI_BAGLAC', KI('Baktım ki')],
    ['oyleki', 'Öyleki herkes güldü.', 'Öyle ki herkes güldü.', 'E_KI_BAGLAC', KI('Öyle ki')],
    ['evdeki', 'Evdeki kedi uyudu.', null, 'E_KI_EK', EKI('Evdeki')],
    ['aksamki', 'Akşamki film güzel.', null, 'E_KI_EK', EKI('Akşamki')],
    ['benimki', 'Benimki mavi renkli.', null, 'E_KI_EK', EKI('Benimki')],
    ['yarinki', 'Yarınki tören erken.', null, 'E_KI_EK', EKI('Yarınki')],
    ['sanki', 'Sanki kış geldi.', null, 'E_KI_KALIP', KALIP('Sanki')],
    ['belki', 'Belki yarın gelir.', null, 'E_KI_KALIP', KALIP('Belki')],
    ['oysaki', 'Oysaki hava güzeldi.', null, 'E_KI_KALIP', KALIP('Oysaki')],
  ]);
  slice(10, 23, 'Uçan kâğıtlar: mi', '“mi” soru eki mi, yoksa kelimenin kendi parçası mı?', 'partial', 'n-7-hazir', [
    ['geldinmi', 'Eve geldinmi?', 'Eve geldin mi?', 'E_MI_BITISIK', MI],
    ['okudunmu', 'Bunu okudunmu?', 'Bunu okudun mu?', 'E_MI_BITISIK', MI],
    ['hazirmi', 'Hazırmısınız?', 'Hazır mısınız?', 'E_MI_BITISIK', MI],
    ['gelecekmi', 'Gelecekmisin?', 'Gelecek misin?', 'E_MI_BITISIK', MI],
    ['senmi', 'Senmi aradın?', 'Sen mi aradın?', 'E_MI_BITISIK', MI],
    ['bittimi', 'Ödevin bittimi?', 'Ödevin bitti mi?', 'E_MI_BITISIK', MI],
    ['guzelmi', 'Güzelmi güzel bir ev.', 'Güzel mi güzel bir ev.', 'E_MI_BITISIK', 'Pekiştirirken de “mi” ayrı yazılır: güzel mi güzel.'],
    ['gemi', 'Gemi limana geldi.', null, 'E_MI_KELIME', KELIME('Gemi')],
    ['cami', 'Cami çok kalabalık.', null, 'E_MI_KELIME', KELIME('Cami')],
    ['kalemi', 'Kalemi masaya koy.', null, 'E_MI_KELIME', KELIME('Kalemi')],
    ['elimi', 'Elimi yıkadım.', null, 'E_MI_KELIME', KELIME('Elimi')],
    ['komsumu', 'Komşumu gördüm.', null, 'E_MI_KELIME', KELIME('Komşumu')],
    ['mumu', 'Mumu annem yaktı.', null, 'E_MI_KELIME', KELIME('Mumu')],
    ['resmi', 'Resmi duvara astık.', null, 'E_MI_KELIME', KELIME('Resmi')],
  ]);
  slice(19, 24, 'Uçan kâğıtlar: aynı söz', 'Cümleyi sonuna kadar oku: “nerede, kimde?” mi, “o da” mı?', 'partial', 'n-3-dayim', [
    ['oyunbende', 'Oyunda bende varım.', 'Oyunda ben de varım.', 'E_DA_BITISIK', 'Ben de: “ben dahi”. Bağlaç ayrı.'],
    ['yarinsende', 'Yarın sende gel.', 'Yarın sen de gel.', 'E_DA_BITISIK', 'Sen de: “sen dahi”. Bağlaç ayrı.'],
    ['dunbizde', 'Parka bizde gideriz.', 'Parka biz de gideriz.', 'E_DA_BITISIK', 'Biz de: “biz dahi”. Bağlaç ayrı.'],
    ['kardesimde', 'Maça babamda geldi.', 'Maça babam da geldi.', 'E_DA_BITISIK', 'Babam da: “o da geldi”. Ayrı yazılır.'],
    ['odabildi', 'Soruyu oda bildi.', 'Soruyu o da bildi.', 'E_DA_BITISIK', 'O da: bağlaç. “Oda” ise içinde oturulan yerdir.'],
    ['anahtar', 'Anahtar bende kaldı.', null, 'E_DA_AYRI', 'Kesme! Anahtar kimde? Bende: ek bitişik.'],
    ['kitabin', 'Kitabın sende kalsın.', null, 'E_DA_AYRI', 'Kesme! Kitap kimde kalsın? Sende: ek bitişik.'],
    ['yemek', 'Akşam yemeği bizde.', null, 'E_DA_AYRI', 'Kesme! Yemek kimde? Bizde: ek bitişik.'],
    ['top', 'Top dedemde kaldı.', null, 'E_DA_AYRI', 'Kesme! Top kimde? Dedemde: ek bitişik.'],
    ['odasicak', 'Odanın kapısı açık.', null, 'E_SINIR', 'Kesme! “Odanın” tek bir kelimedir.'],
  ]);
  slice(23, 25, 'Uçan kâğıtlar: karışık', 'Önce ne olduğuna karar ver: da/de, ki, mi; yoksa kelimenin parçası mı?', 'independent', 'n-3-okul', [
    ['anladimki', 'Anladımki sorun yok.', 'Anladım ki sorun yok.', 'E_KI_BAGLAC', KI('Anladım ki')],
    ['acikmi', 'Kapı açıkmı?', 'Kapı açık mı?', 'E_MI_BITISIK', MI],
    ['yadaarmut', 'Elma yada armut al.', 'Elma ya da armut al.', 'E_DA_BITISIK', '“Ya da” her zaman ayrı yazılır.'],
    ['uyudunmu', 'Erken uyudunmu?', 'Erken uyudun mu?', 'E_MI_BITISIK', MI],
    ['atda', 'Atda bizimle koştu.', 'At da bizimle koştu.', 'E_DA_BITISIK', 'At da: “at dahi”. Bağlaç ayrı.'],
    ['hissettimki', 'Sezdimki yaz gelmiş.', 'Sezdim ki yaz gelmiş.', 'E_KI_BAGLAC', KI('Sezdim ki')],
    ['sinema', 'Sinemada uyudum.', null, 'E_DA_AYRI', YER('Sinemada')],
    ['dolap', 'Dolapta süt kaldı.', null, 'E_DA_AYRI', YER('Dolapta')],
    ['sinav', 'Yarınki sınav kolay.', null, 'E_KI_EK', EKI('Yarınki')],
    ['belki2', 'Belki biraz uyur.', null, 'E_KI_KALIP', KALIP('Belki')],
    ['kedimi', 'Kedimi çok severim.', null, 'E_MI_KELIME', KELIME('Kedimi')],
    ['gemi2', 'Gemi erken yanaştı.', null, 'E_MI_KELIME', KELIME('Gemi')],
  ]);

  window.BE_CONTENT = { LEVELS: L, split };
})();
