// Kuvvet Arenası v9 — 200 görevin etkileşim tanımı (görev kimliği = content/v9 tasks.json id).
// Görev metni ve çözüm açıklaması content-v9.js'ten birebir gelir; burada yalnız oyun içi etkileşim,
// doğru cevap, hata kodu ve sahne bilgisi vardır. Biçim: design/v9-engine.md.
// Kuvvet: [yön (+1 sağ/yukarı, −1 sol/aşağı), büyüklük N, eksen 'x'|'y', bayraklar].
// Bayraklar: adj (öğrenci ayarlar), off (başta yok), q (büyüklük gizli: "?").
(function (root) {
  const F = (dir, n, axis = 'x', flags = {}) => ({ dir, n, axis, ...flags });
  const R = (n, f) => F(1, n, 'x', f), L = (n, f) => F(-1, n, 'x', f);
  const UP = (n, f) => F(1, n, 'y', f), DN = (n, f) => F(-1, n, 'y', f);
  // adımlar
  const pick = (ask, opts, ans, x = {}) => ({ k: Array.isArray(ans) ? 'multi' : 'pick', ask, opts, ans, ...x });
  const num = (ask, ans, x = {}) => ({ k: 'num', ask, ans: String(ans), unit: 'N', ...x });
  const ruler = (ask, ansN, x = {}) => ({ k: 'ruler', ask, ansN, scale: 1, axis: 'x', ...x });
  const run = (ask = 'Deneyi başlat ve izle.', x = {}) => ({ k: 'run', ask, ...x });
  const set = (ask, goal, x = {}) => ({ k: 'set', ask, goal, ...x });
  const dirs = (ask, goal, x = {}) => ({ k: 'dirs', ask, goal, ...x });
  const combo = (ask, goal, count, x = {}) => ({ k: 'combo', ask, goal, count, ...x });
  const point = (ask, pts, ans, x = {}) => ({ k: 'point', ask, pts, ans, ...x });
  const sort = (ask, items, bins, ans, x = {}) => ({ k: 'sort', ask, items, bins, ans, ...x });
  const order = (ask, items, x = {}) => ({ k: 'order', ask, items, ...x });
  const build = (ask, slots, x = {}) => ({ k: 'build', ask, slots, ...x });
  const YN = ['Evet', 'Hayır'];
  const DIR3 = ['Sağa', 'Sola', 'Bileşke yok (0 N)'];
  const MOVE_START = ['Durmaya devam eder', 'Sağa doğru harekete başlar', 'Sola doğru harekete başlar'];
  const MOVE_RUN = ['Aynı süratle devam eder', 'Hızlanır', 'Başlangıçta yavaşlar', 'Hemen durur'];

  const T = {};
  const def = (id, spec) => { T[id] = spec; };

  // ---------------------------------------------------------------- Seviye 1 · İtme ve çekme
  def('001', { scene: 'push', forces: [R(3, { off: true })], target: 1, steps: [
    pick('Sandığı işaretli alana (sağdaki hedefe) götürmek için robota ne yaptıracaksın?', ['Sandığı sağa doğru it', 'Sandığı sola doğru çek', 'Sandığa dokunmadan bekle'], 0,
      { fx: [{ on: [0] }, { dirs: [-1], on: [0] }, {}], err: 'E_PUSHPULL' }),
    run('Robot itiyor. Deneyi başlat ve sandığın gittiği yönü izle.'),
  ] });
  def('002', { scene: 'tug', forces: [L(3, { off: true })], target: -1, steps: [
    pick('Sandık halatla soldaki robota bağlı. Sandığı soldaki güvenli bölgeye getirmek için robot ne yapmalı?', ['Halatı kendine doğru çekmeli', 'Sandığı kendinden uzağa itmeli', 'Halatı bırakmalı'], 0,
      { fx: [{ on: [0] }, { dirs: [1], on: [0] }, {}], err: 'E_PUSHPULL' }),
    run('Robot halatı çekiyor. Deneyi başlat.'),
  ] });
  def('003', { scene: 'lab', steps: [
    sort('Her birini çalıştır ve kuvveti doğru kutuya koy.', ['Alışveriş arabasını önüne sürmek', 'Kapıyı kendine doğru açmak', 'Çekmeceyi dışarı almak', 'Halatla kovayı yukarı almak'], ['İtme', 'Çekme'], [0, 1, 1, 1], { err: 'E_PUSHPULL' }),
  ] });
  def('004', { scene: 'door', steps: [
    pick('Kapıyı önce it: kapı hangi yöne gitti?', ['Senden uzağa', 'Sana doğru'], 0, { err: 'E_PUSHPULL' }),
    pick('Şimdi çek: kapı hangi yöne gitti?', ['Senden uzağa', 'Sana doğru'], 1, { err: 'E_PUSHPULL' }),
    pick('İki denemeyi karşılaştır.', ['Aynı kapıya farklı yönlerde kuvvet uygulanabilir', 'Kapı yalnız itilerek açılır', 'Çekme kuvvet sayılmaz'], 0, { err: 'E_PUSHPULL' }),
  ] });
  def('005', { scene: 'tug', forces: [L(3, { off: true, gap: 150, ropeFrom: 1 })], steps: [
    pick('Robot sandığa ulaşamıyor. Hangi aracı seçmeli?', ['Halat', 'Kısa sopa', 'Hiçbiri, beklemeli'], 0, { err: 'E_PUSHPULL' }),
    pick('Halatla sandığı robota doğru getirmek için hangi kuvvet uygulanır?', ['Çekme', 'İtme'], 0, { fx: [{ on: [0] }, { dirs: [1], on: [0] }], err: 'E_PUSHPULL' }),
    run(),
  ] });
  def('006', { scene: 'mixed', forces: [R(3, { off: true, role: 'push' }), R(2, { off: true, role: 'pull' })], target: 1, steps: [
    pick('Sol robot sandığın arkasında. Sandığı sağdaki hedefe götürmek için ne yapmalı?', ['Sağa doğru itmeli', 'Sola doğru çekmeli'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [-1, 1] }], err: 'E_PUSHPULL' }),
    pick('Sağ robot halatı tutuyor. Ne yapmalı?', ['Halatı sağa doğru çekmeli', 'Sandığı sola doğru itmeli'], 0, { fx: [{ on: [0, 1] }, { on: [0, 1], dirs: [1, -1] }], err: 'E_PUSHPULL' }),
    run('İkisi birlikte uyguluyor. Deneyi başlat.'),
    pick('Ne gözledin?', ['İtme ve çekme aynı yönde hareket oluşturabilir', 'İtme ve çekme her zaman birbirini yok eder'], 0, { err: 'E_PUSHPULL' }),
  ] });

  // ---------------------------------------------------------------- Seviye 2 · Kuvvetin etkileri
  def('007', { scene: 'cart', obj: 'car', forces: [R(3, { off: true, role: 'push' })], v0: 0, steps: [
    pick('Duran oyuncak araba. Hareket ettirmek için ne yaparsın?', ['Arabaya kuvvet uygula (it)', 'Hiçbir şey yapma'], 0, { fx: [{ on: [0] }, {}], err: 'E_EFFECT' }),
    run(), pick('Kuvvet duran arabaya ne yaptı?', ['Hareket ettirdi', 'Şeklini değiştirdi', 'Hiçbir etkisi olmadı'], 0, { err: 'E_EFFECT' }),
  ] });
  def('008', { scene: 'ball', forces: [L(3, { off: true, role: 'push' })], v0: 1, steps: [
    pick('Top sağa doğru yuvarlanıyor. Durdurmak için hangi yönde kuvvet uygularsın?', ['Hareketine ters yönde (sola)', 'Hareketiyle aynı yönde (sağa)'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [1] }], err: 'E_EFFECT' }),
    run('Kuvveti uygula ve izle.'), pick('Sonuç?', ['Kuvvet hareket eden topu durdurabilir', 'Hareket eden cisim durdurulamaz'], 0, { err: 'E_EFFECT' }),
  ] });
  def('009', { scene: 'cart', obj: 'car', forces: [R(4, { off: true, role: 'push' })], v0: 1, steps: [
    pick('Araba sağa ilerliyor. Hızlanması için net kuvveti hangi yönde uygularsın?', ['Hareket yönünde (sağa)', 'Harekete ters (sola)'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [-1] }], err: 'E_EFFECT' }),
    run(), pick('Araba ne yaptı?', ['Hızlandı', 'Yavaşladı', 'Aynı süratle gitti'], 0, { err: 'E_EFFECT' }),
  ] });
  def('010', { scene: 'cart', obj: 'car', forces: [L(4, { off: true, role: 'push' })], target: 1, v0: 1, steps: [
    pick('Araba hedefe hızla yaklaşıyor (sağa). Yavaşlatmak için net kuvvet hangi yönde olmalı?', ['Harekete ters (sola)', 'Hareket yönünde (sağa)'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [1] }], err: 'E_EFFECT' }),
    run(), pick('Başlangıçta ne oldu?', ['Araba yavaşladı', 'Araba hızlandı', 'Araba anında geri döndü'], 0, { err: 'E_EFFECT' }),
  ] });
  def('011', { scene: 'ball', forces: [L(6, { off: true, role: 'push' })], target: -1, v0: 1, stages: ['slower', 'stop', 'startL', 'faster'], steps: [
    pick('Top sağa gidiyor; hedef geride, solda. Topu hedefe döndürmek için hangi yönde kuvvet uygularsın?', ['Sola doğru (harekete ters)', 'Sağa doğru (hareketle aynı)', 'Kuvvet uygulamam'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [1] }, {}], err: 'E_EFFECT' }),
    run(), pick('Kuvvet topa ne yaptı?', ['Hareket yönünü değiştirdi', 'Yalnız şeklini değiştirdi', 'Hiçbir şey'], 0, { err: 'E_EFFECT' }),
  ] });
  def('012', { scene: 'deform', steps: [
    sort('Sünger, oyun hamuru ve yaya kuvvet uygula; kuvveti kaldırınca ne oldu?', ['Sünger', 'Oyun hamuru', 'Yay'], ['Eski şekline döndü (geçici)', 'Yeni şeklinde kaldı (kalıcı)'], [0, 1, 0], { err: 'E_EFFECT' }),
  ] });

  // ---------------------------------------------------------------- Seviye 3 · Dinamometre ve Newton
  def('013', { scene: 'lab', steps: [pick('Kuvvet ölçmek için hangi aracı seçersin?', ['Cetvel', 'Termometre', 'Terazi', 'Dinamometre'], 3, { err: 'E_GAUGE', icons: ['ruler', 'thermo', 'scale', 'dyn'] })] });
  def('014', { scene: 'gauge', gauge: { per: 1, divs: 10, unit: '?' }, steps: [pick('Dinamometrenin ölçeğine hangi birimi yerleştirirsin?', ['Newton (N)', 'Kilogram (kg)', 'Metre (m)', 'Santigrat (°C)'], 0, { err: 'E_GAUGE' })] });
  def('015', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 4 }, steps: [num('Her bölme 1 N. Gösterge dördüncü bölmede. Kaç N?', 4, { err: 'E_GAUGE' })] });
  def('016', { scene: 'gauge', gauge: { per: 2, divs: 10, mark: 5 }, steps: [num('Her bölme 2 N. Gösterge beşinci bölmede. Kaç N?', 10, { err: 'E_GAUGE', wrong: { 5: 'Bölme sayısını okudun; her bölme 2 N, 5 × 2 = ?' } })] });
  def('017', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 7, max: 10 }, steps: [num('0–10 N arası 10 eşit bölme. Gösterge yedinci bölmede. Kaç N?', 7, { err: 'E_GAUGE' })] });
  def('018', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 0 }, steps: [pick('18 N ölçmek istiyorsun. Hangi dinamometreyi seçersin?', ['5 N kapasiteli', '10 N kapasiteli', '30 N kapasiteli'], 2, { err: 'E_GAUGE', why: { 0: '18 N, 5 N sınırını aşar; yay bozulabilir.', 1: '18 N, 10 N sınırını aşar.' } })] });
  def('019', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 2, zero: true }, steps: [
    pick('Kuvvet yokken dinamometre 2 N gösteriyor. Ölçmeden önce ne yaparsın?', ['Sıfır ayarını yapıp göstergeyi 0\'a getiririm', 'Okuduğum değerden 2 N çıkarmayı unuturum', 'Hiçbir şey yapmam'], 0, { err: 'E_GAUGE', fx: [{ zero: true }, {}, {}] }),
  ] });
  def('020', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 3, spring: true }, steps: [
    order('Dinamometreye 3, 6 ve 9 N uygula. Yay uzamalarını kısadan uzuna sırala.', ['3 N', '6 N', '9 N'], { err: 'E_GAUGE' }),
    pick('Esneklik sınırı içinde ne söylenebilir?', ['Kuvvet arttıkça uzama artar', 'Kuvvet arttıkça uzama azalır', 'Uzama kuvvetten bağımsızdır'], 0, { err: 'E_GAUGE' }),
  ] });

  // ---------------------------------------------------------------- Seviye 4 · Uygulama noktası
  const PTS_CRATE = ['Sandığın sol yüzeyinin ortası', 'Sandığın üst köşesi', 'Sandığın uzağındaki zemin'];
  def('021', { scene: 'push', forces: [R(3)], steps: [point('Robotun sandığa temas ettiği noktayı işaretle.', ['left-mid', 'top', 'floor'], 0, { labels: PTS_CRATE, err: 'E_POINT' })] });
  def('022', { scene: 'push', forces: [], steps: [
    point('Kuvvet okunun başlayacağı yeri seç: sandığın sol yüzeyinin ortası.', ['left-mid', 'center', 'right-mid'], 0, { labels: ['Sol yüzeyin ortası', 'Sandığın içi', 'Sağ yüzeyin ortası'], err: 'E_POINT' }),
    pick('Ok hangi yöne bakmalı?', ['Sağa', 'Sola', 'Yukarı'], 0, { err: 'E_DIRLINE' }),
  ] });
  def('023', { scene: 'tug', forces: [L(3)], obj: 'cart', steps: [
    point('Halatın arabaya bağlandığı noktayı seç.', ['left-mid', 'top', 'right-mid'], 0, { labels: ['Arabanın sol ucundaki halka', 'Arabanın tavanı', 'Arabanın sağ ucu'], err: 'E_POINT' }),
    pick('Çekme yönü hangisi?', ['Sola (halat yönünde)', 'Sağa'], 0, { err: 'E_DIRLINE', hide: true }),
    pick('Nokta ve yön için doğru olan?', ['Uygulama noktası ve yön ayrı özelliklerdir', 'Uygulama noktası yönle aynı şeydir'], 0, { err: 'E_POINT' }),
  ] });
  def('024', { scene: 'push', forces: [R(4, { wrongStart: true })], claim: 'Bu çizimde ok sandığın uzağındaki boşluktan başlıyor.', steps: [
    point('Yanlış başlangıçlı oku düzelt: ok nereden başlamalı?', ['left-mid', 'floor', 'top'], 0, { labels: ['Robotun temas ettiği sol yüzey', 'Sandığın önündeki zemin', 'Sandığın üstü'], err: 'E_POINT' }),
  ] });
  def('025', { scene: 'mixed', forces: [R(3, { role: 'push' }), R(2, { role: 'pull' })], steps: [
    point('İtiyor robotun okunu başlat: temas noktası?', ['left-mid', 'right-mid', 'top'], 0, { labels: ['Sol yüzey (iten robot)', 'Sağ yüzey (halat halkası)', 'Üst yüzey'], err: 'E_POINT' }),
    point('Çeken robotun okunu başlat: temas noktası?', ['left-mid', 'right-mid', 'top'], 1, { labels: ['Sol yüzey (iten robot)', 'Sağ yüzey (halat halkası)', 'Üst yüzey'], err: 'E_POINT' }),
  ] });
  def('026', { scene: 'lab', steps: [
    pick('Robot sandığı soldan itiyor. Hangi şema doğru?', ['A: Ok sandığın sol yüzeyinden sağa başlıyor', 'B: Ok sandığın sağ yüzeyinden sağa başlıyor', 'C: Ok robotun kafasından yukarı başlıyor'], 0, { err: 'E_POINT', diagrams: ['A', 'B', 'C'] }),
    pick('Gerekçen?', ['Ok, kuvvetin uygulandığı temas noktasından başlar', 'Ok her zaman cismin ortasından başlar', 'Okun başladığı yer önemsizdir'], 0, { err: 'E_POINT' }),
  ] });

  // ---------------------------------------------------------------- Seviye 5 · Kuvvet büyüklüğü
  def('027', { scene: 'gauge', gauge: { per: 1, divs: 10, mark: 3, pull: true }, forces: [R(3, { adj: true })], steps: [
    set('Robotun kuvvetini 3 N\'dan 6 N\'a yükselt (+ ile).', { force: [0, 6] }, { err: 'E_SIZE' }),
    num('Dinamometre şimdi kaç N gösteriyor?', 6, { err: 'E_GAUGE' }),
  ] });
  def('028', { scene: 'push2', forces: [R(4), R(9)], steps: [pick('Hangi robot daha büyük kuvvet uyguluyor?', ['4 N uygulayan', '9 N uygulayan', 'İkisi eşit'], 1, { err: 'E_SIZE' })] });
  def('029', { scene: 'lab', steps: [order('2 N, 7 N ve 5 N kuvvetlerini küçükten büyüğe sırala.', ['2 N', '5 N', '7 N'], { err: 'E_SIZE' })] });
  def('030', { scene: 'grid', steps: [ruler('Her birim 2 N. 8 N oku oluştur (sağa).', 8, { scale: 2, err: 'E_SCALE' })] });
  def('031', { scene: 'grid', steps: [
    ruler('Sağa 6 N oluştur.', 6, { err: 'E_SCALE' }), ruler('Sola 6 N oluştur.', -6, { err: 'E_SCALE' }),
    pick('Büyüklükleri karşılaştır.', ['Eşit', 'Sağdaki büyük', 'Soldaki büyük'], 0, { err: 'E_SIZE' }),
  ] });
  def('032', { scene: 'lab', steps: [num('12 N kuvvet, 4 N kuvvetin kaç katıdır?', 3, { unit: 'kat', err: 'E_SIZE' })] });

  // ---------------------------------------------------------------- Seviye 6 · Yön ve doğrultu
  def('033', { scene: 'push', forces: [R(5, { off: true })], steps: [
    pick('Sandığa sağa 5 N uygula.', ['Sağdan sola it', 'Soldan sağa it'], 1, { fx: [{ on: [0], dirs: [-1] }, { on: [0] }], err: 'E_DIRLINE' }),
    pick('Kuvvetin yönü?', ['Sağ', 'Sol', 'Yukarı'], 0, { err: 'E_DIRLINE' }),
  ] });
  def('034', { scene: 'push', forces: [L(5)], steps: [pick('Sandığa sola 5 N uygulandı. Doğrultusu ve yönü?', ['Yatay doğrultu, sol yön', 'Düşey doğrultu, sol yön', 'Yatay doğrultu, sağ yön'], 0, { err: 'E_DIRLINE' })] });
  def('035', { scene: 'lift', forces: [UP(8, { off: true })], steps: [
    pick('Yük kaldırma robotuna yukarı 8 N uygulat.', ['Yükü yukarı çek', 'Yükü aşağı bastır'], 0, { fx: [{ on: [0] }, { on: [0], dirs: [-1] }], err: 'E_DIRLINE' }),
    pick('Doğrultu ve yön?', ['Düşey, yukarı', 'Yatay, yukarı', 'Düşey, aşağı'], 0, { err: 'E_DIRLINE' }),
  ] });
  def('036', { scene: 'lab', steps: [sort('Kuvvetleri doğrultu gruplarına koy.', ['Aşağı 4 N', 'Yukarı 6 N'], ['Düşey', 'Yatay'], [0, 0], { err: 'E_DIRLINE' })] });
  def('037', { scene: 'lab', steps: [sort('Kuvvetleri doğrultularına göre sınıflandır.', ['Sağa 3 N', 'Sola 5 N', 'Yukarı 2 N', 'Aşağı 7 N'], ['Yatay', 'Düşey'], [0, 0, 1, 1], { err: 'E_DIRLINE' })] });
  def('038', { scene: 'compass', steps: [
    pick('Doğu ve batı yönlü kuvvetlerin yönleri?', ['Zıt', 'Aynı'], 0, { err: 'E_DIRLINE' }),
    pick('Doğrultuları?', ['Aynı (doğu-batı doğrultusu)', 'Farklı'], 0, { err: 'E_DIRLINE' }),
  ] });
  def('039', { scene: 'push2', forces: [R(4), L(4)], claim: 'Sağ ve sol kuvvetler farklı doğrultudadır!', steps: [
    pick('Kıvılcım\'ın iddiasını düzelt.', ['Sağ ve sol aynı yatay doğrultuda, zıt yöndedir', 'Kıvılcım haklı: farklı doğrultudadırlar'], 0, { err: 'E_DIRLINE' }),
  ] });
  def('040', { scene: 'push', forces: [R(5)], steps: [
    point('1) Uygulama noktası?', ['left-mid', 'top', 'floor'], 0, { labels: PTS_CRATE, err: 'E_POINT' }),
    num('2) Büyüklük?', 5, { err: 'E_SIZE' }),
    pick('3) Yön?', ['Sağ', 'Sol'], 0, { err: 'E_DIRLINE' }),
    pick('4) Doğrultu?', ['Yatay', 'Düşey'], 0, { err: 'E_DIRLINE' }),
  ] });

  // ---------------------------------------------------------------- Seviye 7 · Ölçekli kuvvet okları
  def('041', { scene: 'grid', steps: [ruler('Her kare 1 N. Sağa 5 N ok çiz.', 5, { err: 'E_SCALE' })] });
  def('042', { scene: 'grid', steps: [ruler('Her kare 2 N. Sola 10 N ok çiz.', -10, { scale: 2, err: 'E_SCALE' })] });
  def('043', { scene: 'grid', steps: [ruler('Her kare 3 N. Yukarı 12 N ok çiz.', 12, { scale: 3, axis: 'y', err: 'E_SCALE' })] });
  def('044', { scene: 'grid', steps: [ruler('Her kare 2 N. 4 N oku çiz (sağa).', 4, { scale: 2, err: 'E_SCALE' }), ruler('Şimdi 8 N oku çiz (sağa).', 8, { scale: 2, err: 'E_SCALE' })] });
  def('045', { scene: 'grid', steps: [ruler('Sağa 3 N ok çiz.', 3, { err: 'E_SCALE' }), ruler('Eşit büyüklükte, zıt yönlü oku çiz.', -3, { err: 'E_SCALE' })] });
  def('046', { scene: 'grid', show: [{ dir: 1, sq: 6 }], scaleShow: 2, steps: [num('Her kare 2 N. Altı karelik okun büyüklüğü kaç N?', 12, { err: 'E_SCALE', wrong: { 6: 'Kare sayısını yazdın; her kare 2 N.' } })] });

  // ---------------------------------------------------------------- Seviye 8 · Şema okuma ve düzeltme
  def('047', { scene: 'grid', show: [{ dir: 1, sq: 3 }], scaleShow: 2, steps: [num('Her kare 2 N, ok 3 kare sağa. Büyüklük?', 6, { err: 'E_SCALE' }), pick('Yön?', ['Sağ', 'Sol'], 0, { err: 'E_DIRLINE' }), pick('Doğrultu?', ['Yatay', 'Düşey'], 0, { err: 'E_DIRLINE' })] });
  def('048', { scene: 'grid', show: [{ dir: 1, sq: 4, label: '4 N' }, { dir: 1, sq: 4, label: '8 N' }], claim: '4 N ve 8 N okları eşit uzunlukta çizilmiş.', steps: [
    ruler('8 N okunu doğru uzunlukta yeniden çiz (her kare 1 N).', 8, { err: 'E_DIAGRAM' }),
    pick('8 N oku 4 N okunun kaç katı uzun olmalı?', ['İki katı', 'Aynı', 'Yarısı'], 0, { err: 'E_DIAGRAM' }),
  ] });
  def('049', { scene: 'tug', forces: [L(3, { drawnWrong: true })], claim: 'Sandık sola çekilirken ok sağa çizilmiş.', steps: [ruler('Oku doğru yönde çiz (her kare 1 N).', -3, { err: 'E_DIAGRAM' })] });
  def('050', { scene: 'push', forces: [R(4, { hidden: true })], steps: [
    point('Eksik şemayı tamamla: uygulama noktası?', ['left-mid', 'top', 'floor'], 0, { labels: PTS_CRATE, err: 'E_POINT' }),
    pick('Ölçek seç (bu şema için).', ['1 kare = 1 N', 'Ölçek gerekmez'], 0, { err: 'E_DIAGRAM' }),
    ruler('Robot 4 N ile sağa itiyor. Oku çiz.', 4, { err: 'E_DIAGRAM' }),
  ] });
  def('051', { scene: 'grid', steps: [
    ruler('1 kare = 1 N ölçekte 8 N (sağa).', 8, { err: 'E_SCALE' }),
    ruler('1 kare = 2 N ölçekte 8 N (sağa).', 8, { scale: 2, err: 'E_SCALE' }),
    pick('İki ok farklı uzunlukta. Kuvvetler?', ['Eşit', '1 kare = 1 N olan daha büyük'], 0, { err: 'E_SCALE' }),
  ] });
  def('052', { scene: 'grid', show: [{ dir: 1, sq: 6 }], claim: 'Uzun ok, cismin daha uzun yol gideceği anlamına gelir!', steps: [
    pick('Kıvılcım\'ı düzelt: ok uzunluğu neyi gösterir?', ['Kuvvetin büyüklüğünü', 'Cismin gideceği yolu', 'Hareketin süresini'], 0, { err: 'E_DIAGRAM' }),
  ] });

  root.KA_SPEC_PARTS = [T];
  root.KA_SPEC_LIB = { F, R, L, UP, DN, pick, num, ruler, run, set, dirs, combo, point, sort, order, build, YN, DIR3, MOVE_START, MOVE_RUN, def };
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);

// ================================================================== Seviye 9–17
(function (root) {
  const { R, L, UP, DN, pick, num, ruler, run, set, dirs, combo, YN, DIR3, def } = root.KA_SPEC_LIB;
  // Seviye 9 · Aynı yönlü iki kuvvet
  def('053', { scene: 'push', forces: [R(3), R(4)], steps: [
    pick('Sandığı sağa 3 N ve 4 N ile itiyorlar. Toplam etki tahminin?', ['7 N sağa', '1 N sağa', '4 N sağa'], 0, { err: 'E_SAME_SUB', errs: { 1: 'E_SAME_SUB', 2: 'E_GROUP' } }),
    run('Tahminini sına: deneyi başlat.'),
    ruler('Bileşkeyi cetvelde çiz.', 7, { err: 'E_SAME_SUB' }),
  ] });
  def('054', { scene: 'tug', obj: 'cart', forces: [L(5), L(6)], steps: [ruler('Araba sola 5 N ve 6 N ile çekiliyor. Bileşkeyi oluştur.', -11, { err: 'E_SAME_SUB' })] });
  def('055', { scene: 'lift', forces: [UP(8), UP(7)], steps: [ruler('Yukarı 8 N ve 7 N kuvvetleri birleştir (her kare 3 N).', 15, { scale: 3, axis: 'y', err: 'E_SAME_SUB' })] });
  def('056', { scene: 'grid', show: [{ dir: 1, sq: 2, label: '2 N' }, { dir: 1, sq: 9, label: '9 N', after: 0 }], steps: [ruler('2 N ve 9 N oklarını uç uca yerleştirdin. Bileşke oku nereye kadar?', 11, { err: 'E_SAME_SUB' })] });
  def('057', { scene: 'push', forces: [R(6), R(6), R(0, { adj: true, solo: true })], steps: [
    set('İki robot sağa 6 N ve 6 N itiyor. Aynı etkiyi tek robotla yap: üçüncü robotun kuvvetini ayarla.', { force: [2, 12] }, { err: 'E_SAME_SUB', max: 15 }),
  ] });
  def('058', { scene: 'push', forces: [R(2, { adj: true }), R(5, { adj: true })], steps: [
    run('Deney: iki aynı yönlü kuvvet uygula ve bileşkeyi izle.'),
    pick('Aynı yönlü iki pozitif kuvvetin bileşkesi herhangi birinden küçük olabilir mi?', ['Hayır; her birinden büyüktür', 'Evet, olabilir'], 0, { err: 'E_SAME_SUB' }),
  ] });
  // Seviye 10 · Aynı yönlü problem çözme
  def('059', { scene: 'push', forces: [R(9), R(0, { adj: true })], steps: [set('Sağa toplam 15 N gerekiyor. İlk robot 9 N; ikinciyi ayarla.', { force: [1, 6] }, { err: 'E_SAME_SOLVE' })] });
  def('060', { scene: 'lift', forces: [UP(10), UP(0, { adj: true })], steps: [set('Kaldırma robotlarının toplamı 24 N olmalı. İlki 10 N; ikinciyi ayarla.', { force: [1, 14] }, { err: 'E_SAME_SOLVE', max: 20 })] });
  def('061', { scene: 'push', forces: [R(0, { adj: true }), R(0, { adj: true })], steps: [combo('18 N sağ bileşke için iki farklı kombinasyon tasarla.', { net: 18 }, 2, { err: 'E_SAME_SOLVE', max: 18 })] });
  def('062', { scene: 'push', forces: [R(4, { off: true, tog: true }), R(7, { off: true, tog: true }), R(5, { off: true, tog: true })], steps: [set('Üç robot arasından seçerek 11 N sağ bileşke oluştur.', { net: 11, on: [0, 1] }, { err: 'E_SAME_SOLVE' })] });
  def('063', { scene: 'push', forces: [R(8), R(3)], claim: 'Aynı yönlü 8 N ve 3 N\'un bileşkesi 5 N!', steps: [
    pick('Kıvılcım\'ı düzelt.', ['11 N; aynı yönlü kuvvetler toplanır', 'Kıvılcım haklı, 5 N'], 0, { err: 'E_SAME_SUB' }), ruler('Doğru bileşkeyi çiz.', 11, { err: 'E_SAME_SUB' }),
  ] });
  def('064', { scene: 'push', forces: [R(12), R(5, { tog: true })], steps: [
    num('Önce bileşke kaç N?', 17, { err: 'E_SAME_SUB' }),
    set('İkinci robotu (5 N) kaldır.', { on: [0], net: 12 }, { err: 'E_SAME_SOLVE' }),
    pick('Bileşke ne oldu?', ['17 N\'dan 12 N\'a düştü, yön değişmedi', 'Yönü değişti', 'Sıfır oldu'], 0, { err: 'E_SAME_SOLVE' }),
  ] });
  // Seviye 11 · Zıt yönlü kuvvet farkı
  def('065', { scene: 'tug', forces: [R(8), L(3)], steps: [num('Sağa 8 N, sola 3 N. Bileşkenin büyüklüğü?', 5, { err: 'E_OPP_ADD' }), pick('Yönü?', DIR3, 0, { err: 'E_OPP_INFER' })] });
  def('066', { scene: 'tug', forces: [R(4), L(9)], steps: [ruler('Sağa 4 N, sola 9 N. Bileşkeyi çiz.', -5, { err: 'E_OPP_ADD' })] });
  def('067', { scene: 'lift', forces: [UP(15), DN(10)], steps: [ruler('Yukarı 15 N, aşağı 10 N. Bileşke (her kare 1 N)?', 5, { axis: 'y', err: 'E_OPP_ADD' })] });
  def('068', { scene: 'lift', forces: [UP(6), DN(14)], steps: [num('Yukarı 6 N, aşağı 14 N. Bileşke kaç N?', 8, { err: 'E_OPP_ADD' }), pick('Yönü?', ['Yukarı', 'Aşağı', 'Yok'], 1, { err: 'E_OPP_INFER' })] });
  def('069', { scene: 'tug', forces: [L(12), R(7)], steps: [ruler('Halat takımları 12 N (sol) ve 7 N (sağ). Bileşkeyi göster.', -5, { err: 'E_OPP_ADD' })] });
  def('070', { scene: 'grid', show: [{ dir: 1, sq: 10, label: '10 N' }, { dir: -1, sq: 4, label: '4 N' }], steps: [
    pick('Zıt okların eşit parçalarını eşleştir: kaç N birbirini götürür?', ['4 N', '10 N', '6 N'], 0, { err: 'E_OPP_ADD' }),
    ruler('Kalan kısmı (bileşkeyi) göster.', 6, { err: 'E_OPP_ADD' }),
  ] });
  // Seviye 12 · Zıt yönlü çıkarımlar
  def('071', { scene: 'tug', forces: [R(12), L(5, { adj: true })], steps: [set('Sağa 12 N, sola 5 N. Sol kuvveti 3 N artır.', { force: [1, 8] }, { err: 'E_OPP_INFER' }), ruler('Yeni bileşke?', 4, { err: 'E_OPP_INFER' })] });
  def('072', { scene: 'tug', forces: [R(6, { adj: true }), L(10)], steps: [
    ruler('Sağa 6 N, sola 10 N. Önce bileşke?', -4, { err: 'E_OPP_ADD' }),
    set('Sağ kuvveti 13 N\'a çıkar.', { force: [0, 13] }, { err: 'E_OPP_INFER', max: 15 }),
    ruler('Şimdi bileşke?', 3, { err: 'E_OPP_INFER' }),
  ] });
  def('073', { scene: 'tug', forces: [R(9), L(9)], steps: [ruler('Sağa 9 N, sola 9 N. Bileşke?', 0, { zero: true, err: 'E_OPP_INFER' })] });
  def('074', { scene: 'tug', forces: [R(14), L(6)], claim: 'Zıt 14 N ve 6 N\'un bileşkesi 20 N!', steps: [pick('Kıvılcım\'ı düzelt.', ['8 N, büyük kuvvet yönünde', '20 N doğru', '6 N'], 0, { err: 'E_OPP_ADD' }), ruler('Doğru bileşkeyi çiz.', 8, { err: 'E_OPP_ADD' })] });
  def('075', { scene: 'tug', forces: [R(6), L(6, { adj: true })], claim: 'Zıt kuvvetler her zaman birbirini yok eder!', steps: [
    run('1. deney: sağa 6 N, sola 6 N.'),
    set('2. deney: sol kuvveti 4 N yap.', { force: [1, 4] }, { err: 'E_OPP_INFER' }),
    run('2. deneyi başlat.'),
    pick('Sonuç?', ['İddia yanlış: 6–6 dengeler, 6–4 dengelemez', 'İddia doğru'], 0, { err: 'E_OPP_INFER' }),
  ] });
  def('076', { scene: 'tug', forces: [R(7), L(0, { adj: true, q: true })], steps: [set('Bileşke 4 N sola, sağ kuvvet 7 N. Sol kuvveti bul ve ayarla.', { force: [1, 11] }, { err: 'E_OPP_INFER', max: 15 })] });
  // Seviye 13 · Çoklu kuvvetler
  def('077', { scene: 'push', forces: [R(2), R(4), R(6)], steps: [ruler('Sağa 2, 4 ve 6 N. Bileşke?', 12, { err: 'E_GROUP' })] });
  def('078', { scene: 'tug', forces: [R(5), R(7), L(4)], steps: [ruler('Sağa 5 ve 7 N, sola 4 N. Bileşke?', 8, { err: 'E_GROUP' })] });
  def('079', { scene: 'tug', forces: [R(10), L(3), L(9)], steps: [ruler('Sağa 10 N, sola 3 ve 9 N. Bileşke?', -2, { err: 'E_GROUP' })] });
  def('080', { scene: 'tug', forces: [R(4), R(6), L(2), L(5)], steps: [num('Önce yönlere ayır: sağdakilerin toplamı?', 10, { err: 'E_GROUP' }), num('Soldakilerin toplamı?', 7, { err: 'E_GROUP' }), ruler('Bileşke?', 3, { err: 'E_GROUP' })] });
  def('081', { scene: 'lift', forces: [UP(8), UP(6), DN(5), DN(4)], steps: [ruler('Yukarı 8 ve 6 N, aşağı 5 ve 4 N. Bileşke?', 5, { axis: 'y', err: 'E_GROUP' })] });
  def('082', { scene: 'tug', forces: [R(3), R(7), L(4), L(6)], steps: [ruler('Sağa 3 ve 7 N, sola 4 ve 6 N. Bileşke?', 0, { zero: true, err: 'E_GROUP' })] });
  // Seviye 14 · Bileşke modelleme
  def('083', { scene: 'push', forces: [R(4), R(5), R(6), R(0, { adj: true, solo: true })], steps: [set('Üç robotun yerine aynı etkiyi yapacak tek robotu ayarla.', { force: [3, 15] }, { err: 'E_NET_MODEL', max: 15 }), pick('Bu tek kuvvete ne denir?', ['Bileşke kuvvet', 'Dengeleyici kuvvet', 'Sürtünme'], 0, { err: 'E_NET_MODEL' })] });
  def('084', { scene: 'tug', forces: [R(8), R(3), L(5)], steps: [ruler('Sağa 8 ve 3 N, sola 5 N. Ölçekli bileşke çiz.', 6, { err: 'E_NET_MODEL' })] });
  def('085', { scene: 'tug', forces: [R(4), L(5), L(7)], steps: [ruler('Sağa 4 N, sola 5 ve 7 N. Bileşke?', -8, { err: 'E_NET_MODEL' })] });
  def('086', { scene: 'tug', forces: [R(5), L(5)], claim: 'Bileşke 5 N sağa çizilmiş.', steps: [ruler('Bileşkeyi düzelt.', 0, { zero: true, err: 'E_NET_MODEL' }), pick('0 N bileşkenin yönü?', ['Belirli bir yönü yoktur', 'Sağa', 'Sola'], 0, { err: 'E_NET_MODEL' })] });
  def('087', { scene: 'tug', forces: [R(0, { adj: true }), R(0, { adj: true }), L(0, { adj: true })], steps: [combo('İki farklı kombinasyonla 8 N sağ bileşke üret.', { net: 8 }, 2, { err: 'E_NET_MODEL', max: 12 })] });
  def('088', { scene: 'twin', forces: [R(5)], forces2: [L(5)], steps: [
    run('İki özdeş sandık: birine 5 N sağ, diğerine 5 N sol bileşke. Başlat.'),
    pick('Karşılaştır.', ['Büyüklükler eşit, yönleri farklı; sandıklar zıt yönlere gider', 'Aynı etkiyi yaparlar'], 0, { err: 'E_NET_MODEL' }),
  ] });
  // Seviye 15 · Stratejik bileşke
  def('089', { scene: 'tug', forces: [R(6), L(2), R(0, { adj: true })], steps: [set('Robot ekleyerek 10 N sağ net kuvvet oluştur.', { force: [2, 6] }, { err: 'E_STRATEGY' })] });
  def('090', { scene: 'tug', forces: [R(18, { adj: true }), L(12, { adj: true })], steps: [combo('Yalnız bir kuvveti değiştirerek 9 N sağ bileşke yap (iki yol bul).', { net: 9, oneChange: true }, 2, { err: 'E_STRATEGY', max: 24 })] });
  def('091', { scene: 'tug', forces: [R(3), R(5), R(7), L(4), L(6)], steps: [num('Sağdakilerin toplamı?', 15, { err: 'E_GROUP' }), num('Soldakilerin toplamı?', 10, { err: 'E_GROUP' }), ruler('Beş robotun bileşkesi?', 5, { err: 'E_STRATEGY' })] });
  def('092', { scene: 'tug', forces: [R(5), L(2), R(0, { adj: true }), L(0, { adj: true })], steps: [combo('Bileşkeyi (3 N sağ) değiştirmeden iki robot ekle.', { net: 3, nonzero: [2, 3] }, 1, { err: 'E_STRATEGY' })] });
  def('093', { scene: 'tug', forces: [R(0, { adj: true }), R(0, { adj: true }), L(0, { adj: true })], steps: [combo('12 N sağ bileşke için üç farklı kombinasyon oluştur.', { net: 12 }, 3, { err: 'E_STRATEGY', max: 15 })] });
  def('094', { scene: 'tug', forces: [R(4, { flip: true }), R(6, { flip: true }), R(10, { flip: true })], steps: [dirs('4, 6 ve 10 N robotlarının yönlerini seçerek bileşkeyi sıfır yap.', { net: 0 }, { err: 'E_STRATEGY' })] });
  // Seviye 16 · Dengeleyici kuvvet
  def('095', { scene: 'push', forces: [R(8)], balancer: true, steps: [ruler('8 N sağ bileşkeyi dengele.', -8, { bal: true, err: 'E_BALANCER' }), run('Dengeleyiciyi uygula, izle.')] });
  def('096', { scene: 'push', forces: [L(13)], balancer: true, steps: [num('13 N sol bileşkeyi dengelemek için kaç N gerekir?', 13, { err: 'E_BALANCER' }), pick('Dengeleyicinin yönü?', ['Sağa', 'Sola'], 0, { err: 'E_BALANCER', fx: [{ balance: 13 }, {}] }), run()] });
  def('097', { scene: 'lift', forces: [UP(9)], balancer: true, steps: [ruler('9 N yukarı bileşkeyi dengele (her kare 3 N).', -9, { scale: 3, axis: 'y', bal: true, err: 'E_BALANCER' }), run()] });
  def('098', { scene: 'tug', forces: [R(12), L(5), L(0, { adj: true })], steps: [set('12 N sağ, 5 N sol sisteme üçüncü robotla denge kur.', { force: [2, 7] }, { err: 'E_BALANCER' }), run()] });
  def('099', { scene: 'push', forces: [R(6)], balancer: true, claim: 'Dengeleyiciyi bileşkeyle aynı yönde uygularım: 6 N sağa!', steps: [pick('Kıvılcım\'ı düzelt.', ['Eşit büyüklükte, zıt yönde (6 N sola)', 'Aynı yönde, iki katı'], 0, { err: 'E_BALANCER' }), ruler('Doğru dengeleyiciyi çiz.', -6, { bal: true, err: 'E_BALANCER' }), run()] });
  def('100', { scene: 'tug', forces: [R(5), L(0, { adj: true }), L(0, { adj: true })], steps: [combo('5 N sağ bileşkeyi iki robotla dengele.', { net: 0, nonzero: [1, 2] }, 1, { err: 'E_BALANCER' }), run()] });
  // Seviye 17 · Bilinmeyen kuvvet
  def('101', { scene: 'push', forces: [R(8), R(0, { adj: true, q: true })], steps: [set('İki sağ kuvvetin bileşkesi 20 N; biri 8 N. Diğerini bul.', { force: [1, 12] }, { err: 'E_UNKNOWN', max: 20 })] });
  def('102', { scene: 'tug', forces: [R(15), L(0, { adj: true, q: true })], steps: [set('15 N sağ ve bilinmeyen sol; bileşke 6 N sağ. Sol kuvveti bul.', { force: [1, 9] }, { err: 'E_UNKNOWN', max: 20 })] });
  def('103', { scene: 'tug', forces: [L(14), R(0, { adj: true, q: true })], steps: [set('14 N sol ve bilinmeyen sağ; bileşke 4 N sol. Sağ kuvveti bul.', { force: [1, 10] }, { err: 'E_UNKNOWN', max: 20 })] });
  def('104', { scene: 'tug', forces: [R(7), R(5), L(0, { adj: true, q: true })], steps: [set('7 ve 5 N sağ, bilinmeyen sol; sistem dengede. Sol kuvveti bul.', { force: [2, 12] }, { err: 'E_UNKNOWN', max: 20 })] });
  def('105', { scene: 'tug', forces: [R(10), L(3), L(0, { adj: true, q: true })], steps: [set('10 N sağ, 3 N sol ve üçüncü kuvvetin bileşkesi 2 N sol. Üçüncüyü bul.', { force: [2, 9] }, { err: 'E_UNKNOWN', max: 20 })] });
  def('106', { scene: 'tug', forces: [R(6), L(0, { adj: true, q: true })], steps: [set('6 N sağ bileşkeyi 4 N sola dönüştürmek için sola ek kuvveti bul.', { force: [1, 10] }, { err: 'E_UNKNOWN', max: 20 })] });
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);

// ================================================================== Seviye 18–29
(function (root) {
  const { R, L, UP, DN, pick, num, ruler, run, set, dirs, combo, sort, order, build, MOVE_START, MOVE_RUN, def } = root.KA_SPEC_LIB;
  // Seviye 18 · Duran cisimlerin dengesi
  def('107', { scene: 'push2', forces: [R(5), L(5)], v0: 0, steps: [ruler('Duran sandığa sağa ve sola 5 N. Bileşke?', 0, { zero: true, err: 'E_BAL_STILL' }), pick('Tahmin?', MOVE_START, 0, { err: 'E_BAL_STILL' }), run()] });
  def('108', { scene: 'tug', forces: [R(10, { adj: true }), L(12)], v0: 0, steps: [set('Halat çekmede iki takımı 12 N ve 12 N ayarla.', { force: [0, 12] }, { err: 'E_BAL_STILL' }), run(), pick('Ne oldu?', ['Denge oluştu; halat kıpırdamadı', 'Sağ takım kazandı'], 0, { err: 'E_BAL_STILL' })] });
  def('109', { scene: 'tug', forces: [R(4), R(6), L(10)], v0: 0, steps: [ruler('Duran sandığa sağa 4 ve 6 N, sola 10 N. Bileşke?', 0, { zero: true, err: 'E_BAL_STILL' }), run(), pick('Sonuç?', ['Çoklu kuvvetler de dengelenebilir; sandık durur', 'Üç kuvvet asla dengelenmez'], 0, { err: 'E_BAL_STILL' })] });
  def('110', { scene: 'lift', forces: [UP(20, { label: 'destek' }), DN(20, { label: 'ağırlık' })], v0: 0, steps: [ruler('Yükte yukarı 20 N destek, aşağı 20 N ağırlık. Düşey bileşke? (her kare 4 N)', 0, { scale: 4, axis: 'y', zero: true, err: 'E_BAL_STILL' })] });
  def('111', { scene: 'twin', forces: [], forces2: [R(6), L(6)], v0: 0, steps: [
    num('A sandığında yatay kuvvet yok. Yatay bileşke kaç N?', 0, { err: 'E_BAL_STILL' }), num('B sandığında 6 N sağ, 6 N sol. Yatay bileşke kaç N?', 0, { err: 'E_BAL_STILL' }),
    pick('İkisinin ortak noktası?', ['Her ikisinde yatay bileşke 0 N; ikisi de durur', 'B hareket eder'], 0, { err: 'E_BAL_STILL' }),
  ] });
  def('112', { scene: 'lift', obj: 'crate', forces: [UP(30, { label: 'masa desteği' }), DN(30, { label: 'ağırlık' })], claim: 'Duran cisme hiçbir kuvvet uygulanmaz!', steps: [run('Masadaki sandığın kuvvet sensörlerini aç.'), pick('Kıvılcım\'ı düzelt.', ['Duran cisme dengelenmiş kuvvetler uygulanabilir', 'Kıvılcım haklı'], 0, { err: 'E_BAL_STILL' })] });
  // Seviye 19 · Hareketli cisimlerin dengesi
  def('113', { scene: 'cart', forces: [R(4), L(4)], v0: 1, steps: [ruler('Sağa ilerleyen arabaya 4 N sağ, 4 N sol. Bileşke?', 0, { zero: true, err: 'E_BAL_MOVING' }), pick('Tahmin?', MOVE_RUN, 0, { err: 'E_BAL_MOVING', errs: { 3: 'E_BAL_MOVING' } }), run()] });
  def('114', { scene: 'cart', forces: [R(3, { tog: true }), L(3, { tog: true })], v0: 1, steps: [set('Hareketli arabanın yatay kuvvetlerini kaldır.', { on: [] }, { err: 'E_BAL_MOVING' }), pick('Tahmin?', MOVE_RUN, 0, { err: 'E_BAL_MOVING' }), run()] });
  def('115', { scene: 'cart', forces: [R(7), L(7)], v0: -1, steps: [pick('Sola ilerleyen arabaya sağa ve sola 7 N. Ne olur?', ['Aynı hız ve yönde (sola) ilerler', 'Durur', 'Sağa döner'], 0, { err: 'E_BAL_MOVING' }), run()] });
  def('116', { scene: 'cart', obj: 'car', forces: [R(8, { label: 'çekiş' }), L(8, { label: 'direnç' })], v0: 1, steps: [ruler('Sabit hızlı araçta çekiş 8 N, direnç 8 N. Bileşke?', 0, { zero: true, err: 'E_BAL_MOVING' })] });
  def('117', { scene: 'twin', forces: [R(5), L(5)], forces2: [R(5), L(5)], v0: 0, v02: 1, steps: [run('Net kuvvet sıfır: üstteki duruyor, alttaki sağa gidiyor. Başlat.'), pick('Karşılaştır.', ['Duran durur, hareketli sabit hızla gider', 'İkisi de durur', 'İkisi de hızlanır'], 0, { err: 'E_BAL_MOVING' })] });
  def('118', { scene: 'cart', forces: [R(6), L(6)], v0: 1, claim: 'Net kuvvet sıfırsa tüm cisimler durur!', steps: [run('Hareketli arabaya dengelenmiş kuvvet uygula.'), pick('Kıvılcım\'ı çürüt.', ['Mevcut hareket durumu korunur: araba sabit hızla gider', 'Araba durdu, Kıvılcım haklı'], 0, { err: 'E_BAL_MOVING' })] });
  // Seviye 20 · Duran cisimde dengesizlik
  def('119', { scene: 'tug', forces: [R(5), L(2)], v0: 0, steps: [ruler('Duran sandığa 5 N sağ, 2 N sol. Bileşke?', 3, { err: 'E_UNBAL_START' }), pick('Tahmin?', MOVE_START, 1, { err: 'E_UNBAL_START' }), run()] });
  def('120', { scene: 'tug', obj: 'cart', forces: [R(4), L(9)], v0: 0, steps: [ruler('Duran arabaya 4 N sağ, 9 N sol. Bileşke?', -5, { err: 'E_UNBAL_START' }), pick('Tahmin?', MOVE_START, 2, { err: 'E_UNBAL_START' }), run()] });
  def('121', { scene: 'tug', forces: [R(4), L(4), R(3, { off: true, tog: true })], v0: 0, steps: [set('Dengede duran sandığa ek 3 N sağ kuvvet uygula.', { on: [0, 1, 2] }, { err: 'E_UNBAL_START' }), pick('Tahmin?', ['Denge bozulur; sağa hareket başlar', 'Denge sürer'], 0, { err: 'E_UNBAL_START' }), run()] });
  def('122', { scene: 'tug', forces: [R(10), L(10, { tog: true })], v0: 0, steps: [set('10 N sağ ve 10 N sol sistemden sol robotu kaldır.', { on: [0] }, { err: 'E_UNBAL_START' }), ruler('Yeni bileşke?', 10, { err: 'E_UNBAL_START' }), run()] });
  def('123', { scene: 'tug', obj: 'cart', forces: [R(0, { adj: true }), L(0, { adj: true }), L(0, { adj: true })], v0: 0, steps: [combo('Duran arabayı sola başlatacak üç kombinasyon oluştur.', { netSign: -1 }, 3, { err: 'E_UNBAL_START', max: 10 })] });
  def('124', { scene: 'tug', forces: [R(3), R(2), L(1)], v0: 0, claim: 'Hareket başlatmak için mutlaka tek kuvvet gerekir!', steps: [run('Üç kuvvetle dene.'), pick('Kıvılcım\'ı düzelt.', ['Birden çok kuvvetin sıfırdan farklı bileşkesi de hareket başlatır', 'Kıvılcım haklı'], 0, { err: 'E_UNBAL_START' })] });
  // Seviye 21 · Hızlanma ve yavaşlama
  def('125', { scene: 'cart', forces: [R(5)], v0: 1, steps: [pick('Sağa ilerleyen arabaya 5 N sağ net kuvvet. Tahmin?', MOVE_RUN, 1, { err: 'E_ACCEL' }), run()] });
  def('126', { scene: 'cart', forces: [L(5)], v0: 1, steps: [pick('Sağa ilerleyen arabaya 5 N sol net kuvvet. İlk değişim?', MOVE_RUN, 2, { err: 'E_ACCEL', errs: { 3: 'E_BRAKE' } }), run()] });
  def('127', { scene: 'cart', forces: [L(6)], v0: -1, steps: [pick('Sola ilerleyen arabaya 6 N sol net kuvvet. Tahmin?', MOVE_RUN, 1, { err: 'E_ACCEL' }), run()] });
  def('128', { scene: 'cart', forces: [R(6)], v0: -1, steps: [pick('Sola ilerleyen arabaya 6 N sağ net kuvvet. İlk değişim?', MOVE_RUN, 2, { err: 'E_ACCEL', errs: { 3: 'E_BRAKE' } }), run()] });
  def('129', { scene: 'twin', forces: [R(2)], forces2: [R(6)], v0: 1, v02: 1, steps: [pick('Eşit kütleli iki araba, aynı başlangıç. 2 N ve 6 N ileri net kuvvet eşit süre. Hangisinin hareketi daha çok değişir?', ['6 N uygulanan', '2 N uygulanan', 'İkisi eşit'], 0, { err: 'E_ACCEL' }), run()] });
  def('130', { scene: 'cart', forces: [L(4, { label: 'arkadan çekme' })], v0: 1, claim: 'Yavaşlamak için mutlaka önden itilmesi gerekir!', steps: [run('Arkadan (sola) çekerek dene.'), pick('Kıvılcım\'ı düzelt.', ['Önemli olan net kuvvetin hareket yönüne zıt olması', 'Kıvılcım haklı'], 0, { err: 'E_ACCEL' })] });
  // Seviye 22 · Frenleme ve yön değiştirme
  def('131', { scene: 'cart', forces: [L(4)], v0: 1, stages: ['slower', 'stop'], steps: [run('Sağa ilerleyen arabaya sola net kuvvet uygula, izle.'), pick('Ne oldu?', ['Yavaşladı ve yeterli süre sonra durdu', 'Anında durdu'], 0, { err: 'E_BRAKE' })] });
  def('132', { scene: 'cart', forces: [L(4)], v0: 1, stages: ['slower', 'stop', 'startL'], steps: [run('Sola net kuvveti sürdür, izle.'), order('Aşamaları sırala.', ['Yavaşlama', 'Durma', 'Sola hareket'], { err: 'E_BRAKE' })] });
  def('133', { scene: 'cart', forces: [R(4, { tog: true }), L(4, { off: true, tog: true })], v0: -1, stages: ['slower', 'stop'], steps: [run('Sola ilerleyen araba sağ net kuvvetle duruyor. İzle.'), set('Durduğu anda dengele: sola 4 N ekle.', { on: [0, 1] }, { err: 'E_BRAKE' }), pick('Sonra ne olur?', MOVE_START, 0, { err: 'E_BAL_STILL' })] });
  def('134', { scene: 'cart', forces: [L(4)], v0: 1, steps: [pick('Sağa giden arabayı geri dönmeden yavaşlatmak için ters net kuvveti ne zaman kaldırırsın?', ['Araba durmadan önce', 'Araba durduktan çok sonra', 'Hiç kaldırmam'], 0, { err: 'E_BRAKE', fx: [{ stages: ['slower', 'steady'] }, { stages: ['slower', 'stop', 'startL'] }, { stages: ['slower', 'stop', 'startL'] }] }), run()] });
  def('135', { scene: 'cart', forces: [R(4)], target: 1, v0: 0, steps: [
    pick('1. aşama: hızlandırmak için net kuvvet?', ['Sağa', 'Sola', 'Sıfır'], 0, { err: 'E_BRAKE', fx: [{ stages: ['startR'] }, { stages: ['startL'] }, { stages: ['still'] }] }),
    pick('2. aşama: yavaşlatmak için?', ['Sola', 'Sağa', 'Sıfır'], 0, { err: 'E_BRAKE', fx: [{ stages: ['startR', 'slower'] }, { stages: ['startR', 'faster'] }, { stages: ['startR', 'steady'] }] }),
    pick('3. aşama: hedefte durunca?', ['Net kuvveti sıfırla', 'Sola net kuvveti sürdür'], 0, { err: 'E_BRAKE', fx: [{ stages: ['startR', 'slower', 'stop'] }, { stages: ['startR', 'slower', 'stop', 'startL'] }] }),
  ] });
  def('136', { scene: 'cart', forces: [L(5)], v0: 1, stages: ['slower', 'stop', 'startL'], claim: 'Ters net kuvvet arabayı anında geri döndürür!', steps: [run('Deneyle sına.'), pick('Sonuç?', ['Önce yavaşlar; sürdürülürse yön değiştirebilir', 'Anında geri döner'], 0, { err: 'E_BRAKE' })] });
  // Seviye 23 · Hareket tahminleri
  def('137', { scene: 'cart', forces: [R(9), L(4)], v0: 1, steps: [ruler('Sağa hareketli arabaya 9 N sağ, 4 N sol. Bileşke?', 5, { err: 'E_PREDICT' }), pick('Tahmin?', MOVE_RUN, 1, { err: 'E_PREDICT' }), run()] });
  def('138', { scene: 'cart', forces: [R(4), L(9)], v0: 1, steps: [ruler('Sağa hareketli arabaya 4 N sağ, 9 N sol. Bileşke?', -5, { err: 'E_PREDICT' }), pick('Tahmin?', MOVE_RUN, 2, { err: 'E_PREDICT' }), run()] });
  def('139', { scene: 'cart', forces: [R(8), L(3)], v0: -1, steps: [ruler('Sola hareketli arabaya 8 N sağ, 3 N sol. Bileşke?', 5, { err: 'E_PREDICT' }), pick('Tahmin?', MOVE_RUN, 2, { err: 'E_PREDICT' }), run()] });
  def('140', { scene: 'cart', forces: [R(6), L(6)], v0: 1, steps: [ruler('Sağa hareketli arabaya 6 N sağ, 6 N sol. Bileşke?', 0, { zero: true, err: 'E_PREDICT' }), pick('Tahmin?', MOVE_RUN, 0, { err: 'E_PREDICT' }), run()] });
  def('141', { scene: 'lab', steps: [pick('Net kuvveti sola olan araba hangi durumlarda olabilir? (hepsini seç)', ['Sağa gidiyor olabilir', 'Sola gidiyor olabilir', 'O anda duruyor olabilir'], [0, 1, 2], { err: 'E_PREDICT' })] });
  def('142', { scene: 'twin', forces: [R(3)], forces2: [R(3)], v0: 1, v02: -1, steps: [run('Aynı kuvvet (3 N sağ), farklı başlangıç: üstteki sağa, alttaki sola gidiyor.'), pick('Neden farklı değiştiler?', ['Net kuvvet ile başlangıç hareketinin ilişkisi belirleyicidir', 'Kuvvetler farklıydı'], 0, { err: 'E_PREDICT' })] });
  // Seviye 24 · Araştırma sorusu ve hipotez
  const Q_OPEN = ['Net kuvvet sıfırken', 'Araba renkliyken', 'Pist güzelken'];
  def('143', { scene: 'lab', steps: [build('Araştırma sorusunu kur.', [[Q_OPEN, 0], [['hareketli arabanın hareket durumu', 'arabanın rengi'], 0], [['değişir mi?', 'güzel midir?'], 0]], { err: 'E_HYPO' })] });
  def('144', { scene: 'lab', steps: [build('Sınanabilir hipotezi kur.', [[['Sağa hareketli arabaya sola net kuvvet uygulanırsa', 'Araba mavi olursa'], 0], [['araba başlangıçta yavaşlar.', 'araba mutlu olur.', 'her şey değişir.'], 0]], { err: 'E_HYPO' })] });
  def('145', { scene: 'lab', claim: 'Hipotezim: Bu araba daha güzel hareket eder.', steps: [pick('Sınanabilir hâle getir.', ['Bu arabaya 6 N net kuvvet uygulanırsa 2 N uygulanandan daha fazla hızlanır', 'Bu araba en güzel arabadır', 'Araba iyi gider'], 0, { err: 'E_HYPO', why: { 1: '"Güzel" ölçülemez; gözlenebilir bir değişim yaz.', 2: '"İyi" ölçülemez.' } })] });
  def('146', { scene: 'lab', steps: [build('Eşit kütleli arabalar için hipotez kur.', [[['Diğer koşullar eşitse', 'Kütleleri farklıysa'], 0], [['daha büyük net kuvvet', 'daha küçük net kuvvet'], 0], [['daha fazla hareket değişimi oluşturur.', 'hiç değişim oluşturmaz.'], 0]], { err: 'E_HYPO' })] });
  def('147', { scene: 'lab', steps: [
    build('1. hipotez (bileşke sıfır).', [[['Bileşke sıfırsa', 'Bileşke büyükse'], 0], [['cismin hareket durumu değişmez.', 'cisim kesin durur.'], 0]], { err: 'E_HYPO' }),
    build('2. hipotez (bileşke sıfır değil).', [[['Bileşke sıfırdan farklıysa', 'Bileşke sıfırsa'], 0], [['cismin hareket durumu değişir.', 'hiçbir şey olmaz.'], 0]], { err: 'E_HYPO' }),
  ] });
  def('148', { scene: 'lab', steps: [sort('İfadeleri sınıflandır.', ['Net kuvvet sıfırken hareketli araba ne yapar?', 'Bileşke sıfırsa araba sabit hızla gider.', 'Araba 3 s boyunca aynı süratle gitti.', 'Dengelenmiş kuvvetler hareketi korur.'], ['Araştırma sorusu', 'Hipotez', 'Gözlem', 'Sonuç'], [0, 1, 2, 3], { err: 'E_HYPO' })] });
  // Seviye 25 · Deney değişkenleri ve düzenek
  const VARS = ['Net kuvvetin büyüklüğü', 'Arabanın hareketindeki değişim', 'Arabanın kütlesi'];
  def('149', { scene: 'lab', steps: [pick('Net kuvvet büyüklüğünün hareket değişimine etkisi deneyinde bağımsız değişken?', VARS, 0, { err: 'E_VARS' })] });
  def('150', { scene: 'lab', steps: [pick('Aynı deneyde bağımlı değişken?', VARS, 1, { err: 'E_VARS' })] });
  def('151', { scene: 'lab', steps: [pick('Sabit tutulacak koşulları seç (hepsini).', ['Kütle', 'Başlangıç hareketi', 'Yüzey', 'Uygulama süresi', 'Kuvvetin yönü', 'Net kuvvet büyüklüğü'], [0, 1, 2, 3, 4], { err: 'E_VARS' })] });
  def('152', { scene: 'twin', forces: [R(4)], forces2: [R(8)], heavy2: true, claim: 'Farklı kütleli arabalara farklı kuvvet uyguladım.', steps: [pick('Deneyi düzelt.', ['Eşit kütleli arabalar kullan', 'Daha çok kuvvet uygula', 'Deney doğru'], 0, { err: 'E_VARS' })] });
  def('153', { scene: 'lab', steps: [order('Kuvvet yönünün etkisi deneyi için düzeneği sırayla kur.', ['Özdeş arabaları aynı başlangıç durumuna getir', 'İpleri dinamometreye bağla', 'Eşit büyüklükte, farklı yönlü net kuvvet uygula', 'Hareket değişimlerini gözle ve kaydet'], { err: 'E_VARS' })] });
  def('154', { scene: 'lab', steps: [pick('Dengelenmiş ve dengelenmemiş kuvvetleri karşılaştıran kontrollü deneyde ne değişmeli?', ['Yalnız net kuvvet durumu (0 N / 0 N değil)', 'Kütle ve yüzey de değişmeli', 'Her şey değişebilir'], 0, { err: 'E_VARS' })] });
  // Seviye 26 · Deney ve veri kaydı
  def('155', { scene: 'cart', obj: 'car', forces: [R(5), L(5)], v0: 0, table: true, steps: [run(), num('Tablo: bileşke kaç N?', 0, { err: 'E_DATA' }), pick('Tablo: gözlem?', MOVE_START, 0, { err: 'E_DATA' })] });
  def('156', { scene: 'cart', obj: 'car', forces: [R(8), L(3)], v0: 0, table: true, steps: [pick('Tablo: tahminin?', MOVE_START, 1, { err: 'E_PREDICT' }), run(), num('Tablo: bileşke kaç N?', 5, { err: 'E_DATA' }), pick('Tablo: gözlem?', MOVE_START, 1, { err: 'E_DATA' })] });
  def('157', { scene: 'cart', forces: [R(4), L(4)], v0: 1, table: true, steps: [run(), num('Tablo: bileşke kaç N?', 0, { err: 'E_DATA' }), pick('Tablo: gözlem?', MOVE_RUN, 0, { err: 'E_DATA' })] });
  def('158', { scene: 'cart', forces: [R(3), L(7)], v0: 1, table: true, steps: [run(), num('Tablo: bileşke kaç N?', 4, { err: 'E_DATA' }), pick('Yönü?', ['Sola', 'Sağa'], 0, { err: 'E_DATA' }), pick('Tablo: gözlem?', MOVE_RUN, 2, { err: 'E_DATA' })] });
  def('159', { scene: 'cart', forces: [R(5), L(2)], v0: 0, table: true, steps: [run('1. deneme'), run('2. deneme'), run('3. deneme'), pick('Üç denemenin sonuçları aynı. Ne söylersin?', ['Tekrarlı gözlemler güvenilirliği destekler', 'Tek deneme yeterdi', 'Sonuçlar şans eseri'], 0, { err: 'E_DATA' })] });
  def('160', { scene: 'cart', forces: [R(9), L(4)], v0: 0, table: true, claim: 'Tabloda: 9 N sağ, 4 N sol, bileşke 13 N.', steps: [ruler('Tabloyu düzelt: doğru bileşke?', 5, { err: 'E_DATA' })] });
  // Seviye 27 · Bilimsel çıkarım ve rapor
  def('161', { scene: 'twin', forces: [R(4), L(4)], forces2: [R(4), L(4)], v0: 0, v02: 1, steps: [run(), pick('Sonuçları karşılaştır.', ['Başlangıç hareket durumu korunur', 'İkisi de durur'], 0, { err: 'E_INFER' })] });
  def('162', { scene: 'twin', forces: [R(5)], forces2: [L(5)], v0: 1, v02: 1, steps: [run(), pick('Yorumla.', ['Hareket yönündeki hızlandırır; ters yönlü başlangıçta yavaşlatır', 'İkisi de aynı etkiyi yapar'], 0, { err: 'E_INFER' })] });
  def('163', { scene: 'lab', steps: [pick('Sonuç hipotezle uyuşmazsa ne yapılmalı?', ['Verileri değiştirmeden hipotezi ve koşulları yeniden değerlendir', 'Verileri hipoteze uydur', 'Deneyi gizle'], 0, { err: 'E_INFER' })] });
  def('164', { scene: 'lab', steps: [order('Rapor bölümlerini doğru sıraya koy.', ['Araştırma sorusu', 'Hipotez', 'Malzemeler', 'Değişkenler', 'İşlem', 'Gözlem', 'Sonuç'], { err: 'E_INFER' })] });
  def('165', { scene: 'lab', steps: [sort('V diyagramını tamamla.', ['Bileşke kuvvet, dengelenmiş kuvvet', 'Net kuvvet sıfırken hareket değişir mi?', 'Araba sabit süratle gitti', 'Dengelenmiş kuvvetler hareketi korur'], ['Kavram', 'Soru', 'Gözlem', 'Sonuç'], [0, 1, 2, 3], { err: 'E_INFER' })] });
  def('166', { scene: 'lab', steps: [pick('Hangi rapor daha güçlü kanıt sunuyor?', ['A: Üç tekrarlı ölçüm ve tablo ile iddiasını destekliyor', 'B: "Bence böyle" diyor, ölçüm yok'], 0, { err: 'E_INFER' }), pick('Gerekçe?', ['İddia gözlem ve güvenilir veriyle desteklenmeli', 'Uzun yazılan rapor güçlüdür'], 0, { err: 'E_INFER' })] });
  // Seviye 28 · Günlük hayat ve mühendislik
  def('167', { scene: 'tug', forces: [L(35), R(28)], big: true, steps: [num('Halat çekmede sola 35 N, sağa 28 N. Bileşke kaç N?', 7, { err: 'E_APPLY' }), pick('Yönü?', ['Sola', 'Sağa'], 0, { err: 'E_APPLY' })] });
  def('168', { scene: 'cart', obj: 'cart', forces: [R(18, { label: 'itme' }), L(6, { label: 'direnç' })], big: true, v0: 1, steps: [num('Alışveriş arabasında ileri 18 N itme, geri 6 N direnç. Bileşke?', 12, { err: 'E_APPLY' }), pick('Yönü?', ['İleri', 'Geri'], 0, { err: 'E_APPLY' })] });
  def('169', { scene: 'cart', obj: 'car', forces: [R(15, { label: 'ileri' }), L(0, { label: 'direnç', q: true })], big: true, v0: 1, steps: [num('Sabit hızlı bisiklette ileri 15 N. Geri direnç kaç N?', 15, { err: 'E_APPLY' })] });
  def('170', { scene: 'lift', obj: 'lift', forces: [UP(6000), DN(6000)], big: true, v0: 1, steps: [num('Sabit hızla yukarı çıkan asansör: yukarı 6000 N, aşağı 6000 N. Bileşke?', 0, { err: 'E_APPLY' }), pick('Hareket?', ['Sabit hızla sürer', 'Durur', 'Hızlanır'], 0, { err: 'E_BAL_MOVING' })] });
  def('171', { scene: 'lift', forces: [DN(100, { label: 'ağırlık' }), UP(0, { label: 'çekme', q: true })], big: true, v0: 0, steps: [pick('Duran 100 N yükü yukarı hareket ettirmek için hangi çekme?', ['80 N', '100 N', '120 N'], 2, { err: 'E_APPLY', why: { 0: '80 − 100 = 20 N aşağı; yük kalkmaz.', 1: '100 − 100 = 0 N; yük durmaya devam eder.' } }), num('Net kuvvet kaç N (yukarı)?', 20, { err: 'E_APPLY' })] });
  def('172', { scene: 'cart', obj: 'car', forces: [R(40, { label: 'ileri' }), L(55, { label: 'direnç' })], big: true, v0: 1, steps: [num('İleri 40 N, geri direnç 55 N. Bileşke kaç N?', 15, { err: 'E_APPLY' }), pick('Yön ve ilk değişim?', ['Geri; araç başlangıçta yavaşlar', 'İleri; hızlanır'], 0, { err: 'E_APPLY' })] });
  def('173', { scene: 'cart', obj: 'crate', forces: [R(4)], target: 1, v0: 0, steps: [
    pick('Depo robotu: sandığı başlat. Net kuvvet?', ['Sağa', 'Sola', 'Sıfır'], 0, { err: 'E_APPLY', fx: [{ stages: ['startR'] }, { stages: ['startL'] }, { stages: ['still'] }] }),
    pick('Hedefe yaklaşırken yavaşlat.', ['Sola net kuvvet', 'Sağa net kuvvet'], 0, { err: 'E_APPLY', fx: [{ stages: ['startR', 'slower'] }, { stages: ['startR', 'faster'] }] }),
    pick('Hedefte durunca?', ['Net kuvveti sıfırla', 'Sola net kuvvet sürsün'], 0, { err: 'E_APPLY', fx: [{ stages: ['startR', 'slower', 'stop'] }, { stages: ['startR', 'slower', 'stop', 'startL'] }] }),
  ] });
  def('174', { scene: 'lab', steps: [sort('Poster: örnekleri sınıflandır.', ['Masada duran kitap', 'Sabit hızla giden asansör', 'Eşit güçte halat çekme', 'Kalkış yapan otobüs', 'Fren yapan bisiklet', 'Tekmelenen top'], ['Dengelenmiş', 'Dengelenmemiş'], [0, 0, 0, 1, 1, 1], { err: 'E_APPLY' })] });
  // Seviye 29 · Kavram yanılgısı onarımı
  def('175', { scene: 'cart', forces: [R(5), L(5)], v0: 1, claim: 'Bileşke sıfırsa cisim kesinlikle durur!', steps: [run('Hareketli arabaya dengelenmiş kuvvet uygula.'), pick('Kıvılcım\'ı çürüt.', ['Araba sabit hızla gitti; mevcut hareket korunur', 'Araba durdu'], 0, { err: 'E_BAL_MOVING' })] });
  def('176', { scene: 'cart', forces: [L(4)], v0: 1, claim: 'Kuvvet yönü her zaman hareket yönüdür!', steps: [run('Frenlemeyi dene: sağa hareketli arabaya sola net kuvvet.'), pick('Kıvılcım\'ı düzelt.', ['Sağa hareketli cisim sola net kuvvetle yavaşlayabilir', 'Kıvılcım haklı'], 0, { err: 'E_PREDICT' })] });
  def('177', { scene: 'tug', forces: [R(9, { adj: true }), L(4, { adj: true })], claim: 'Zıt kuvvetler her zaman birbirini yok eder!', steps: [combo('Karşı örnek kur: zıt iki kuvvet, bileşke sıfır değil.', { netNot: 0 }, 1, { err: 'E_OPP_INFER', max: 12 }), run()] });
  def('178', { scene: 'grid', show: [{ dir: 1, sq: 3 }, { dir: -1, sq: 3 }], claim: 'Sağ ve sol farklı doğrultudur!', steps: [pick('Oklara bak ve düzelt.', ['Aynı yatay doğrultu, zıt yön', 'Farklı doğrultu'], 0, { err: 'E_DIRLINE' })] });
  def('179', { scene: 'push', forces: [R(7)], balancer: true, claim: 'Dengeleyici bileşkeyle aynı yöndedir!', steps: [ruler('Dengeleyiciyi çiz ve dene.', -7, { bal: true, err: 'E_BALANCER' }), run(), pick('Sonuç?', ['Dengeleyici eşit büyüklükte ve zıt yöndedir', 'Kıvılcım haklı'], 0, { err: 'E_BALANCER' })] });
  def('180', { scene: 'lab', claim: 'Deneyimde kütle, kuvvet ve pist aynı anda farklıydı.', steps: [pick('Yalnız kuvvet büyüklüğünü araştırmak için ne yapmalı?', ['Kütleyi ve pisti sabit tut, yalnız kuvveti değiştir', 'Hepsini değiştirmeye devam et', 'Yalnız pisti değiştir'], 0, { err: 'E_VARS' })] });
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);

// ================================================================== Seviye 30–31 · Bağımsız değerlendirme
// Her madde: özgün görev (content-v9 metni) + tekrar ölçüm varyantı (aynı yapı, farklı sayılar; özgün, MEB sorusu değil).
(function (root) {
  const { R, L, UP, DN, pick, num, ruler, def, MOVE_RUN, MOVE_START } = root.KA_SPEC_LIB;
  const X = (spec, variant) => ({ ...spec, exam: true, variant });
  def('181', X({ scene: 'compass', forces: [R(12)], steps: [num('Büyüklük?', 12), pick('Yön?', ['Doğu', 'Batı', 'Kuzey']), pick('Doğrultu?', ['Doğu-batı doğrultusu', 'Kuzey-güney doğrultusu'], 0)].map((s, i) => (i === 1 ? { ...s, ans: 0 } : s)) },
    { question: 'Bir cisme batı yönünde 9 N kuvvet uygulanıyor. Büyüklük, yön ve doğrultuyu yaz.', forces: [L(9)], steps: [num('Büyüklük?', 9), pick('Yön?', ['Doğu', 'Batı', 'Kuzey'], 1), pick('Doğrultu?', ['Doğu-batı doğrultusu', 'Kuzey-güney doğrultusu'], 0)] }));
  def('182', X({ scene: 'grid', show: [{ dir: -1, sq: 7 }], scaleShow: 2, steps: [num('Büyüklük?', 14), pick('Yön?', ['Sola', 'Sağa'], 0)] },
    { question: 'Her kare 3 N, sağa dört kare uzunlukta ok var. Büyüklük ve yön?', show: [{ dir: 1, sq: 4 }], scaleShow: 3, steps: [num('Büyüklük?', 12), pick('Yön?', ['Sola', 'Sağa'], 1)] }));
  def('183', X({ scene: 'push', forces: [R(8), R(12), R(5)], steps: [num('Bileşke büyüklüğü?', 25)] },
    { question: 'Aynı yönde 6, 9 ve 7 N kuvvet uygulanıyor. Bileşke büyüklüğü?', forces: [R(6), R(9), R(7)], steps: [num('Bileşke büyüklüğü?', 22)] }));
  def('184', X({ scene: 'tug', forces: [R(18), L(11)], big: true, steps: [num('Bileşke büyüklüğü?', 7), pick('Yönü?', ['Doğu', 'Batı'], 0)] },
    { question: 'Sandığa doğu 9 N ve batı 16 N kuvvet uygulanıyor. Bileşke büyüklüğü ve yönü?', forces: [R(9), L(16)], steps: [num('Bileşke büyüklüğü?', 7), pick('Yönü?', ['Doğu', 'Batı'], 1)] }));
  def('185', X({ scene: 'tug', forces: [R(7), R(9), L(4), L(6)], steps: [num('Bileşke kaç N?', 6), pick('Yönü?', ['Sağ', 'Sol', 'Yok'], 0)] },
    { question: 'Sağa 5 ve 3 N, sola 6 ve 8 N uygulanıyor. Bileşke?', forces: [R(5), R(3), L(6), L(8)], steps: [num('Bileşke kaç N?', 6), pick('Yönü?', ['Sağ', 'Sol', 'Yok'], 1)] }));
  def('186', X({ scene: 'push', forces: [L(15)], big: true, steps: [num('Dengeleyicinin büyüklüğü?', 15), pick('Yönü?', ['Sağ', 'Sol'], 0), pick('Doğrultusu?', ['Yatay', 'Düşey'], 0)] },
    { question: 'Bileşke 11 N sağa. Dengeleyicinin büyüklüğü, yönü ve doğrultusu?', forces: [R(11)], steps: [num('Dengeleyicinin büyüklüğü?', 11), pick('Yönü?', ['Sağ', 'Sol'], 1), pick('Doğrultusu?', ['Yatay', 'Düşey'], 0)] }));
  def('187', X({ scene: 'tug', forces: [R(14), L(0, { q: true })], big: true, steps: [num('Bilinmeyen kaç N?', 19), pick('Yönü?', ['Sola', 'Sağa'], 0)] },
    { question: '9 N sol ve bilinmeyen sağ kuvvetin bileşkesi 4 N sağa. Bilinmeyen kaç N?', forces: [L(9), R(0, { q: true })], steps: [num('Bilinmeyen kaç N?', 13), pick('Yönü?', ['Sola', 'Sağa'], 1)] }));
  def('188', X({ scene: 'push2', forces: [R(10), L(10)], v0: 0, steps: [num('Bileşke kaç N?', 0), pick('Hareket?', MOVE_START, 0), pick('Gerekçe?', ['Kuvvetler dengelenmiş; duran cisim durmaya devam eder', 'İki kuvvet varsa cisim hareket eder'], 0)] },
    { question: 'Duran cisme 7 N sağ ve 7 N sol uygulanıyor. Hareketi gerekçelendir.', forces: [R(7), L(7)], steps: [num('Bileşke kaç N?', 0), pick('Hareket?', MOVE_START, 0), pick('Gerekçe?', ['Kuvvetler dengelenmiş; duran cisim durmaya devam eder', 'İki kuvvet varsa cisim hareket eder'], 0)] }));
  def('189', X({ scene: 'cart', forces: [R(8), L(8)], v0: 1, steps: [num('Bileşke kaç N?', 0), pick('Hareket?', MOVE_RUN, 0)] },
    { question: 'Sürtünmesiz pistte sola hareketli arabaya 5 N sağ ve 5 N sol uygulanıyor. Hareketi açıkla.', forces: [R(5), L(5)], v0: -1, steps: [num('Bileşke kaç N?', 0), pick('Hareket?', MOVE_RUN, 0)] }));
  def('190', X({ scene: 'cart', forces: [R(6), L(14)], big: true, v0: 1, steps: [num('Bileşke kaç N?', 8), pick('Yönü?', ['Sol', 'Sağ'], 0), pick('İlk hareket değişimi?', MOVE_RUN, 2)] },
    { question: 'Sola hareketli arabaya 13 N sağ, 4 N sol uygulanıyor. Bileşke ve ilk hareket değişimi?', forces: [R(13), L(4)], v0: -1, steps: [num('Bileşke kaç N?', 9), pick('Yönü?', ['Sol', 'Sağ'], 1), pick('İlk hareket değişimi?', MOVE_RUN, 2)] }));
  def('191', X({ scene: 'cart', forces: [R(4)], v0: -1, steps: [{ k: 'order', ask: 'Değişimleri sırala.', items: ['Yavaşlar', 'Durur', 'Sağa hareket eder'] }] },
    { question: 'Sağa hareketli arabaya sol net kuvvet uygulanıp sürdürülüyor. Değişimleri sırala.', forces: [L(4)], v0: 1, steps: [{ k: 'order', ask: 'Değişimleri sırala.', items: ['Yavaşlar', 'Durur', 'Sola hareket eder'] }] }));
  def('192', X({ scene: 'lab', steps: [pick('Karşı örnek seç.', ['Masadaki kitap: ağırlık ve masanın desteği dengelenmiştir', 'Uçan kuş', 'Yuvarlanan top'], 0)] },
    { question: 'Duran cisme kuvvet uygulanmaz iddiasına günlük yaşamdan başka bir karşı örnek ver.', steps: [pick('Karşı örnek seç.', ['Tavana asılı lamba: ağırlık ve ipin çekmesi dengelenmiştir', 'Kayan kızak', 'Koşan çocuk'], 0)] }));
  def('193', X({ scene: 'trio', trio: [[R(10), L(10)], [R(14), L(6)], [R(5), L(12)]], v0: 1, steps: [
    num('A bileşkesi kaç N?', 0), pick('A değişimi?', MOVE_RUN, 0), num('B bileşkesi kaç N?', 8), pick('B değişimi?', MOVE_RUN, 1), num('C bileşkesi kaç N?', 7), pick('C değişimi?', MOVE_RUN, 2)] },
    { question: 'Özdeş üç araba başlangıçta sağa hareket ediyor. A: 6 N sağ, 6 N sol; B: 4 N sağ, 11 N sol; C: 12 N sağ, 3 N sol. Bileşkeleri ve başlangıç hareket değişimlerini açıkla.', trio: [[R(6), L(6)], [R(4), L(11)], [R(12), L(3)]],
      steps: [num('A bileşkesi kaç N?', 0), pick('A değişimi?', MOVE_RUN, 0), num('B bileşkesi kaç N?', 7), pick('B değişimi?', MOVE_RUN, 2), num('C bileşkesi kaç N?', 9), pick('C değişimi?', MOVE_RUN, 1)] }));
  def('194', X({ scene: 'tug', forces: [L(12), L(8), L(10), R(14), R(9)], big: true, steps: [num('A takımı (sol) toplamı?', 30), num('B takımı (sağ) toplamı?', 23), num('Bileşke kaç N?', 7), pick('Bileşke yönü?', ['Sol', 'Sağ'], 0), num('B\'nin denge için ek kuvveti kaç N?', 7)] },
    { question: 'Halat yarışında A takımı sola 9, 7 ve 6 N; B takımı sağa 13 ve 5 N uygular. Bileşke ve B\'nin denge için ek kuvveti?', forces: [L(9), L(7), L(6), R(13), R(5)],
      steps: [num('A takımı (sol) toplamı?', 22), num('B takımı (sağ) toplamı?', 18), num('Bileşke kaç N?', 4), pick('Bileşke yönü?', ['Sol', 'Sağ'], 0), num('B\'nin denge için ek kuvveti kaç N?', 4)] }));
  const VAR3 = ['Net kuvvet büyüklüğü', 'Hareket değişimi', 'Kütle, yüzey, başlangıç, süre, yön'];
  def('195', X({ scene: 'lab', steps: [pick('Hangisinin hareketi daha çok değişir?', ['8 N', '5 N', '2 N'], 0), { k: 'sort', ask: 'Değişkenleri yerleştir.', items: VAR3, bins: ['Bağımsız', 'Bağımlı', 'Kontrol'], ans: [0, 1, 2] }] },
    { question: 'Özdeş duran arabalara eşit süre aynı yönde 3, 9 ve 6 N net kuvvet uygulanıyor. Hangisinin hareketi daha fazla değişir? Bağımsız, bağımlı ve kontrol değişkenlerini yaz.', steps: [pick('Hangisinin hareketi daha çok değişir?', ['3 N', '9 N', '6 N'], 1), { k: 'sort', ask: 'Değişkenleri yerleştir.', items: VAR3, bins: ['Bağımsız', 'Bağımlı', 'Kontrol'], ans: [0, 1, 2] }] }));
  def('196', X({ scene: 'lab', steps: [pick('B\'nin daha fazla değişimini yalnız kuvvetle açıklamak doğru mu?', ['Hayır; kütle ve yüzey de değişmiş', 'Evet'], 0), pick('Deneyi düzelt.', ['Kütle, yüzey, başlangıç ve süre eşit; yalnız kuvvet büyüklüğü değişsin', 'B\'ye daha da çok kuvvet uygula'], 0)] },
    { question: 'A deneyinde ağır arabaya pürüzlü pistte 3 N, B deneyinde hafif arabaya pürüzsüz pistte 9 N uygulanıyor. B\'nin daha fazla hareket değişimini yalnız kuvvetle açıklamak doğru mu? Deneyi düzelt.', steps: [pick('Yalnız kuvvetle açıklamak doğru mu?', ['Hayır; kütle ve yüzey de değişmiş', 'Evet'], 0), pick('Deneyi düzelt.', ['Kütle, yüzey, başlangıç ve süre eşit; yalnız kuvvet büyüklüğü değişsin', 'A\'ya daha çok kuvvet uygula'], 0)] }));
  def('197', X({ scene: 'cart', forces: [R(30), L(30)], big: true, v0: 1, steps: [num('1. aşama bileşke?', 0), pick('1. aşama hareket?', MOVE_RUN, 0), num('2. aşama (sağ 45 N) bileşke?', 15, { fs: [R(45), L(30)] }), pick('2. aşama hareket?', MOVE_RUN, 1), num('3. aşama (sağ 20 N) bileşke?', 10, { fs: [R(20), L(30)] }), pick('3. aşama: araç hâlâ sağa gidiyorsa?', MOVE_RUN, 2)] },
    { question: 'Sağa sabit hızlı araçta sağ ve sol 25 N. Sonra sağ 37 N, sonra sağ 16 N oluyor. Her aşamanın net kuvvetini ve hareket değişimini açıkla.', forces: [R(25), L(25)],
      steps: [num('1. aşama bileşke?', 0), pick('1. aşama hareket?', MOVE_RUN, 0), num('2. aşama (sağ 37 N) bileşke?', 12, { fs: [R(37), L(25)] }), pick('2. aşama hareket?', MOVE_RUN, 1), num('3. aşama (sağ 16 N) bileşke?', 9, { fs: [R(16), L(25)] }), pick('3. aşama: araç hâlâ sağa gidiyorsa?', MOVE_RUN, 2)] }));
  def('198', X({ scene: 'lift', forces: [DN(120, { label: 'ağırlık' }), UP(80), UP(40)], big: true, v0: 0, steps: [num('Önceki bileşke?', 0), pick('Önce ne olur?', ['Durur', 'Yukarı hareket başlar'], 0), num('İlk çekme 100 N olunca bileşke?', 20, { fs: [DN(120, { label: 'ağırlık' }), UP(100), UP(40)] }), pick('Sonra ne olur?', ['Yukarı hareket başlar', 'Durur'], 0)] },
    { question: 'Duran yükte ağırlık 90 N aşağı; çekmeler 60 ve 30 N yukarı. İlk çekme 75 N olursa ne olur? Önceki ve yeni bileşkeleri bul.', forces: [DN(90), UP(60), UP(30)],
      steps: [num('Önceki bileşke?', 0), pick('Önce ne olur?', ['Durur', 'Yukarı hareket başlar'], 0), num('İlk çekme 75 N olunca bileşke?', 15, { fs: [DN(90, { label: 'ağırlık' }), UP(75), UP(30)] }), pick('Sonra ne olur?', ['Yukarı hareket başlar', 'Durur'], 0)] }));
  def('199', X({ scene: 'lab', steps: [{ k: 'build', ask: 'Bilimsel sonucu kur.', slots: [[['Dengelenmiş kuvvetler', 'Dengelenmemiş kuvvetler'], 0], [['mevcut hareketi korur;', 'cismi her zaman durdurur;'], 0], [['dengelenmemiş kuvvetler hareketi değiştirir.', 'hiçbir kuvvet hareketi değiştirmez.'], 0]] }] },
    { question: 'Deney 1: hareketli araba, net 0 N, sabit hızla gidiyor. Deney 2: duran araba, net 0 N, duruyor. Deney 3: sola hareketli araba, net 4 N sağ, yavaşlıyor. Bilimsel sonuç yaz.', steps: [{ k: 'build', ask: 'Bilimsel sonucu kur.', slots: [[['Dengelenmiş kuvvetler', 'Dengelenmemiş kuvvetler'], 0], [['mevcut hareketi korur;', 'cismi her zaman durdurur;'], 0], [['dengelenmemiş kuvvetler hareketi değiştirir.', 'hiçbir kuvvet hareketi değiştirmez.'], 0]] }] }));
  def('200', X({ scene: 'tug', forces: [R(18), L(6)], big: true, v0: 0, steps: [num('1. aşama bileşke?', 12), pick('1. aşama?', MOVE_START, 1), num('2. aşama (12–12) bileşke?', 0, { fs: [R(12), L(12)] }), pick('2. aşama?', ['Sabit hızla devam eder', 'Durur'], 0), num('3. aşama (5 sağ, 15 sol) bileşke?', 10, { fs: [R(5), L(15)] }), pick('3. aşama?', ['Yavaşlar ve durur', 'Hızlanır'], 0), num('Durduktan sonra net 0 N için sağa ek kuvvet kaç N?', 10)] },
    { question: 'Duran sandığa ilk aşamada 14 N sağ, 4 N sol; ikinci aşamada 9 N sağ, 9 N sol; üçüncüde 3 N sağ, 11 N sol uygulanıyor. Üçüncü aşama sonunda duruyor. Bileşkeleri, hareket değişimlerini ve durmaya devam etmek için ek kuvveti bul.', forces: [R(14), L(4)],
      steps: [num('1. aşama bileşke?', 10), pick('1. aşama?', MOVE_START, 1), num('2. aşama bileşke?', 0, { fs: [R(9), L(9)] }), pick('2. aşama?', ['Sabit hızla devam eder', 'Durur'], 0), num('3. aşama bileşke?', 8, { fs: [R(3), L(11)] }), pick('3. aşama?', ['Yavaşlar ve durur', 'Hızlanır'], 0), num('Durduktan sonra net 0 N için sağa ek kuvvet kaç N?', 8)] }));
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);
