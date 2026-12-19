"""Bölüm A — Çınar Mahallesi (L1–L6): dikdörtgen, bileşenler, ters problem, L/U kesimi, havuzlu park, VAKA 1."""
from common import A, C, FB, Lp, N, Pool, R, T, Up, W, tr, write

PE, AS, CA, ED, UN, IV = 'E_PERIMETER', 'E_ADD_SIDES', 'E_CALC', 'E_EXTRA_DATA', 'E_UNIT_NAME', 'E_INVERSE'
BC, BB, PO, OV, ES, HI, HA = 'E_BAD_CUT', 'E_BOUNDING_BOX', 'E_PIECE_ONLY', 'E_OVERLAP', 'E_ESTIMATE', 'E_HOLE_IGNORED', 'E_HOLE_ADDED'

# ============================ L1 Çim Döşe (pilot L01 + L02)
T('001', 1, 'model', '2a 3ac', 'Sekize Beşlik İlk Park', 'çınar parkı çimi',
  'Dikdörtgen parseli sıra sıra döşeyerek alan = sıra sayısı × sıradaki kare bağıntısını gözden geçirme',
  {'p1': R(8, 5)}, [8, 5], 'doseme_arabasi',
  ('lay_rows', "Ayla ilk iki sırayı döşer; öğrenci kalan sıralara dokundukça 8 karelik çim şeridi zıplayarak iner, sayaç '3 sıra × 8 kare' diye artar; son sırada parsel tamamen yeşerir."),
  "Baş Mimar Ayla Çınar Parkı'nın 8 m × 5 m parselinde çim döşemeyi gösteriyor: \"Parsel 1 m × 1 m karelere bölünmüş. Bir sırada 8 kare var; ben iki sıra döşedim.\" Kalan sıraları sen döşe, sonra Ayla'nın kuralını seç.",
  ["Döşeme Arabası'yla kalan sıralara dokun.", "Sayaçtaki sıra ve kare sayısını oku.", "Ayla'nın alan kuralını seç."],
  A(N('doseme', 'Sıraları döşe', 'lay_rows', plot='p1', rows=5, perRow=8, answer=40),
    N('secim', "Ayla'nın kuralı", 'stamp', obj='gosteri_kalibi', options=[
        W("Alan dört kenarın toplamıdır: 8 + 5 + 8 + 5 = 26 m².", PE, 'per(8,5) == 40'),
        C("Alan = sıra sayısı × sıradaki kare: 5 × 8 = 40 m².", 'rect(8,5) == 40'),
        W("Alan bir uzun ve bir kısa kenarın toplamı: 8 + 5 = 13 m².", AS, '8 + 5 == 40')])),
  "5 sıra var, her sırada 8 kare: 5 × 8 = 40 birim kare, yani 40 m². 26, parselin çevresidir (çit); 13 yalnız bir sıra ve bir sütundur.",
  ["Parselin içini kaplayan kareleri sayıyoruz.", "Her sırada aynı sayıda kare var; sıra sayısıyla çarp.",
   "5 sıra × 8 kare = 40 kare = 40 m²."],
  {PE: "26, parselin kenarlarını dolaşan çit uzunluğudur (çevre). Alan, içi kaplayan 40 karedir."})

T('002', 1, 'guided', '2a 3ac', 'Dokuza Altılık Bostan', 'çınar bostanı',
  'Yeni dikdörtgen parselde sıra döşemesini başlatıp alanı sipariş defterine yazma',
  {'p1': R(9, 6)}, [9, 6], 'doseme_arabasi',
  ('lay_rows', "Öğrenci ilk sırayı döşeyince 9 kare yanar; Döşeme Arabası kalan sıraları gölge olarak gösterir. Doğru sipariş gelince gölgeler çime döner; çevre yazılırsa parsel kenarına çit dizilir."),
  "Mahalle bostanı 9 m × 6 m. Adım 1: ilk sırayı döşe ve bir sırada kaç kare olduğunu gör. Adım 2: kaç sıra olduğunu say. Adım 3: Sipariş Defteri'ne çim alanını yaz.",
  ["İlk sırayı döşe.", "Sıra sayısını bul.", "Alanı m² olarak sipariş et."],
  A(N('doseme', 'Sıra döşe', 'lay_rows', plot='p1', rows=6, perRow=9, answer=54),
    N('alan', 'Çim siparişi (m²)', 'order', plot='p1', answer=54,
      traps=[tr(30, PE, 'per(9,6)'), tr(15, AS, '9 + 6'), tr(45, CA)])),
  "Bir sırada 9 kare, 6 sıra: 6 × 9 = 54 m².",
  ["Bir sıradaki kare sayısı = uzun kenar = 9.", "Sıra sayısı kısa kenar kadardır: 6 sıra.", "6 × 9 = 54; sipariş 54 m²."],
  {CA: "45, 5 × 9 eder; parselde 6 sıra var. 6 × 9'u yeniden hesapla."})

T('003', 1, 'guided_faded', '2a 3ac', 'Döndürülen Oyun Parseli', 'çınar oyun parseli',
  'Dikdörtgen parsel döndürülünce alanın değişmediğini görme ve alanı hesaplama',
  {'p1': R(12, 7)}, [12, 7], 'doseme_arabasi',
  ('rotate', "Öğrenci parseli çeyrek tur döndürür; sıra şeritleri 12 sıra × 7 kareye dönüşür ama döşenmiş kareler aynı kalır ve sayaç değişmez."),
  "Oyun parseli 12 m × 7 m. Önce çim siparişini yaz. Sonra parseli döndür: artık 12 sıra ve her sırada 7 kare var. Döndürmenin alana etkisini seç.",
  ["Alanı sipariş et.", "Parseli döndür.", "Döndürmenin etkisini seç."],
  A(N('alan', 'Çim siparişi (m²)', 'order', plot='p1', answer=84, traps=[tr(38, PE, 'per(12,7)'), tr(19, AS, '12 + 7')]),
    N('secim', 'Döndürünce', 'rotate', obj='parsel', options=[
        W("Sıra sayısı 7'den 12'ye çıktığı için alan büyür; artık 12 × 12 = 144 m² olur.", CA, 'rect(12,12) == rect(12,7)'),
        C("Alan aynı kalır: 12 sıra × 7 kare = 7 sıra × 12 kare = 84 m².", 'rect(7,12) == rect(12,7)'),
        W("Döndürünce çit uzar, alan da çite göre 38 m²'ye iner.", PE, 'per(12,7) == rect(12,7)')])),
  "Alan 7 × 12 = 84 m². Döndürünce 12 × 7 olur; kareler aynı kareler olduğu için alan yine 84 m².",
  ["Döndürmek kare eklemez, kare silmez.", "Sıra ve sıradaki kare sayıları yer değiştirir.", "7 × 12 = 12 × 7 = 84."])

T('004', 1, 'diagnostic', '2a 3ac', 'İki Kaskın Otopark Hesabı', 'çınar otoparkı',
  'İki çözümden çevreyi alan sanan hatalı olanı bulma',
  {'p1': R(11, 4)}, [11, 4], 'denetim_masasi',
  ('inspect', "Sarı Kask ile Mavi Kask fişlerini Denetim Masası'na koyar; hatalı fiş seçilince otopark kenarına 30 m'lik çit dizilir, parsel içi boş kalır."),
  "Otopark 11 m × 4 m. Sarı Kask ile Mavi Kask asfalt siparişi için alan hesapladı; biri hatalı. Hatalı fişi bul, sonra nedenini seç.",
  ["İki fişi oku.", "Hatalı fişi seç.", "Hatanın nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr='rect(11,4)', wrong='Mavi Kask', error=PE, solutions=[
        {'by': 'Sarı Kask', 'value': 44, 'work': "4 sıra, her sırada 11 kare: 4 × 11 = 44 m²."},
        {'by': 'Mavi Kask', 'value': 30, 'work': "Kenarları dolaştım: 11 + 4 + 11 + 4 = 30 m²."}]),
    N('secim', 'Neden hatalı?', 'load', obj='kamyon', options=[
        W("Mavi Kask sadece iki kenarı toplamalıydı: 11 + 4 = 15 m².", AS, '11 + 4 == rect(11,4)'),
        C("Mavi Kask çevreyi buldu; alan parselin içini kaplayan 44 karedir.", 'per(11,4) != rect(11,4)'),
        W("Mavi Kask doğru; dört kenarı da saymak alanı eksiksiz verir, 30 m².", PE, 'per(11,4) == rect(11,4)')])),
  "Hatalı Mavi Kask: 30, otoparkın çevresidir. Alan 4 × 11 = 44 m².",
  ["Fişlerden hangisi parselin içini sayıyor?", "Kenarları dolaşmak çiti verir.", "4 sıra × 11 = 44; Mavi Kask'ınki çevre."])

T('005', 1, 'independent', '2a 3ac', 'Basketbol Sahası Zemini', 'çınar basketbol sahası',
  'Yeni dikdörtgen sahanın alanını yardımsız bulma ve yöntemi gerekçelendirme',
  {'p1': R(15, 8)}, [15, 8], 'siparis_defteri',
  ('order', "Doğru sipariş yazılınca sahaya 8 sıra kauçuk karo birden iner ve potalar dikilir; çevre yazılırsa sahanın kenarına çizgi boyanır ama içi boş kalır."),
  "Basketbol sahası 15 m × 8 m. Zemin 1 m² kauçuk karolarla kaplanacak. Kaç m² karo sipariş edersin? Sonra yönteminin gerekçesini seç.",
  ["Alanı sipariş et.", "Gerekçeni seç."],
  A(N('alan', 'Karo siparişi (m²)', 'order', role='sonuc', plot='p1', answer=120,
      traps=[tr(46, PE, 'per(15,8)'), tr(23, AS, '15 + 8'), tr(105, CA)]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Sahanın dört kenarı toplanır; çizgiler sahayı çevreler.", PE, 'per(15,8) == 120'),
        W("Uzun kenar ile kısa kenar toplanır: bir sıra ve bir sütun yeter, 23 m².", AS, '15 + 8 == 120'),
        C("8 sıra var, her sırada 15 karo: 8 × 15 = 120.", 'rect(15,8) == 120')])),
  "8 × 15 = 120 m². 46 çevre, 23 bir sıra ile bir sütundur.", [],
  {CA: "105, 7 × 15 eder; sahada 8 sıra var."})

T('006', 1, 'transfer', '2a 3ac', 'Sınıfın Halı Kareleri', 'sınıf zemini',
  'Okul bağlamında zemin karolarını sıra sıra yerleştirerek alanı bulma',
  {'p1': R(9, 8)}, [9, 8], 'doseme_arabasi',
  ('lay_rows', "Proje Masası'nda sınıf maketi belirir; öğrenci halı karo şeritlerini sıralara yerleştirir, maket kapı tarafından pencereye doğru dolar."),
  "Bir sınıfın zemini 9 m × 8 m ve 1 m × 1 m halı karolarla kaplanacak. Karoları sıra sıra yerleştir ve kaç karo gerektiğini bul. Sonra arkadaşının \"çevre kadar karo yeter\" önerisini değerlendir.",
  ["Sıraları yerleştir.", "Kaç karo gerektiğini bul.", "Öneriyi gerekçeyle değerlendir."],
  A(N('doseme', 'Karo sıraları', 'lay_rows', role='sonuc', plot='p1', rows=8, perRow=9, answer=72, traps=[tr(34, PE, 'per(9,8)')]),
    N('secim', 'Öneri', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Öneri doğru; 34 karo kenarlara dizilince zemin örtülür.", PE, 'per(9,8) == rect(9,8)'),
        C("Öneri yanlış: 34 karo yalnız kenarları dolaşır, zemin 8 × 9 = 72 karo ister.", 'rect(9,8) == 72'),
        W("Öneri eksik; bir kenara 9, diğerine 8 karo koyunca 17 karo yeter.", AS, '9 + 8 == rect(9,8)')])),
  "8 sıra × 9 karo = 72 karo (72 m²). Çevre 34 m'dir; kenara dizilen karolar içi örtmez.", [], context='sınıf')

# ============================ L2 Sipariş Defteri: Hangi Ölçü Gerekli?
T('007', 2, 'model', '2a 3abc', 'Fırın Bahçesinin Ölçü Etiketleri', 'fırın bahçesi',
  'Gerçek yaşam probleminde alanla ilgili bileşenleri (kenarlar, birim) gereksiz verilerden ayırma',
  {'p1': R(10, 6)}, [10, 6, 32, 4], 'siparis_defteri',
  ('tag', "Parselin üstünde dört ölçü etiketi asılıdır; Ayla gerekli etiketlere dokununca etiketler yeşil yanar, gereksizler (ağaç boyu, eski çit) soluklaşır."),
  "Fırın bahçesine çim serilecek. Ayla parselde dört etiket gösteriyor: uzun kenar 10 m, kısa kenar 6 m, eski çit 32 m, ağaç boyu 4 m. Ayla: \"Çim zemini kaplar; bana yalnız tabanı kaplayan ölçüler lazım.\" Gerekli etiketleri seç, sonra kamyona doğru yükü yükle.",
  ["Gerekli ölçü etiketlerine dokun.", "Kamyona doğru yükü yükle."],
  A(N('coklu_secim', 'Gerekli etiketler', 'tag', obj='olcu_etiketi', options=[
        C("Uzun kenar 10 m"), C("Kısa kenar 6 m"), W("Eski çit 32 m", ED), W("Ağaç boyu 4 m", ED)]),
    N('secim', 'Sipariş fişi', 'load', obj='kamyon', options=[
        W("Çim: 60 m", UN, 'False'), C("Çim: 60 m²", 'rect(10,6) == 60'), W("Çim: 32 m²", PE, 'per(10,6) == rect(10,6)')]),
    N('alan', 'Çimi parsele ser (m²)', 'order', plot='p1', answer=60)),
  "Alan için yalnız iki kenar gerekir: 10 × 6 = 60 m². Eski çit (32 m) çevre, ağaç boyu (4 m) yüksekliktir; ikisi de alanı değiştirmez. Alan kare birimle yazılır: 60 m².",
  ["Çim zemini kaplar: tabanın iki kenarı yeter.", "Çit çevreyi, ağaç boyu yüksekliği gösterir.", "10 × 6 = 60; birim m²."])

T('008', 2, 'guided', '2a 3abcç', 'Pazar Tezgâhları Zemini', 'çınar pazar yeri',
  'Verilenleri seçip pazar yeri zeminini hesaplama ve problemi kendi sözleriyle anlatma',
  {'p1': R(14, 5)}, [14, 5, 3, 20], 'siparis_defteri',
  ('tag', "Pazar yeri parselinde etiketler sallanır; öğrenci gerekli olanlara dokunur, Sipariş Defteri açılır ve sesli not düğmesi yanar."),
  "Pazar yerinin zemini taşla kaplanacak. Etiketler: zemin 14 m × 5 m, tente yüksekliği 3 m, tezgâh sayısı 20. Adım 1: gerekli etiketleri seç. Adım 2: alanı yaz. Adım 3: problemi kendi sözlerinle anlat: ne verildi, ne isteniyor, hangi ölçüleri neden kullandın? Yazın yalnız bu cihazda kalır.",
  ["Gerekli etiketleri seç.", "Alanı sipariş et.", "Problemi kendi sözlerinle anlat."],
  A(N('coklu_secim', 'Gerekli etiketler', 'tag', obj='olcu_etiketi', options=[
        C("Zemin uzunluğu 14 m"), W("Tente yüksekliği 3 m", ED), C("Zemin genişliği 5 m"), W("Tezgâh sayısı 20", ED)]),
    N('alan', 'Taş siparişi (m²)', 'order', plot='p1', answer=70, traps=[tr(210, ED, 'rect(14,5) * 3'), tr(38, PE, 'per(14,5)')]),
    N('yazma', 'Kendi sözlerinle', 'record', prompt="Problemde ne verildi, ne isteniyor, hangi ölçüleri neden kullandın?",
      example="Zeminin taş alanı isteniyor. Zemin 14 m'ye 5 m. Tente yüksekliği ve tezgâh sayısı zemini kaplamaz, onları kullanmadım. 5 sıra × 14 = 70 m².")),
  "Zemin 14 × 5 = 70 m². Tente yüksekliği ve tezgâh sayısı alanı etkilemez.",
  ["Taş zemini kaplar.", "Yalnız zeminin iki kenarını kullan.", "5 × 14 = 70 m²; tente ve tezgâh dışarıda kalır."],
  rubric=["İstenen alanı (taş zemini) belirtir.", "Kullanılan iki kenarı yazar.", "En az bir gereksiz veriyi ve nedenini söyler.",
          "Sonucu m² ile yazar."])

T('009', 2, 'guided_faded', '2a 3abc', 'Kreş Bahçesinin Sipariş Fişi', 'kreş bahçesi',
  'Bileşenler arasındaki ilişkiyi (alan = uzun kenar × kısa kenar) doğru kuran yükü kamyona yükleyerek seçip hesaplama',
  {'p1': R(13, 6)}, [13, 6, 2], 'siparis_defteri',
  ('order', "Depoda üç kamyon farklı yüklerle bekler; öğrenci birini parsele yollar, yük doğruysa kauçuk zemin parsele yayılır, yanlışsa duvarın yüzüne tırmanır."),
  "Kreş bahçesi 13 m × 6 m; bahçenin bir yanında 2 m yüksekliğinde duvar var. Zemin kauçukla kaplanacak. Önce ilişkiyi doğru kuran yükü kamyona yükle, sonra alanı yaz.",
  ["İlişkiyi doğru kuran yükü kamyona yükle.", "Alanı yaz."],
  A(N('secim', 'İlişki fişi', 'load', obj='kamyon', options=[
        W("Alan = uzun kenar × duvar yüksekliği", ED, 'rect(13,2) == rect(13,6)'),
        C("Alan = uzun kenar × kısa kenar", 'rect(13,6) == 78'),
        W("Alan = 2 × (uzun kenar + kısa kenar)", PE, 'per(13,6) == rect(13,6)')]),
    N('alan', 'Kauçuk siparişi (m²)', 'order', plot='p1', answer=78, traps=[tr(26, ED, 'rect(13,2)'), tr(38, PE, 'per(13,6)')])),
  "Alan = 13 × 6 = 78 m². Duvar yüksekliği zemini kaplamaz.",
  ["Zemin hangi iki ölçüyle kaplanır?", "Duvar dik durur, zeminde değildir.", "13 × 6 = 78 m²."])

T('010', 2, 'diagnostic', '2a 3abc', 'Çiçek Tarhında Yol Payı', 'çiçek tarhı',
  'Gereksiz veriyi çarpıma katan hatalı çözümü bulma ve birim yazımını denetleme',
  {'p1': R(16, 3)}, [16, 3, 2, 48, 96], 'denetim_masasi',
  ('inspect', "İki fiş masaya konur; hatalı fiş seçilince tarhın kenarındaki 2 m'lik yol da toprağa gömülür ve fazladan toprak yığını belirir."),
  "Çiçek tarhı 16 m × 3 m; yanından 2 m genişliğinde yol geçiyor, yol taş kalacak. Tarha toprak serilecek. Sarı Kask ile Mavi Kask hesap yaptı; biri hatalı. Hatalı fişi bul, sonra kamyona doğru yükü yükle.",
  ["İki fişi karşılaştır.", "Hatalı fişi seç.", "Kamyona doğru yükü yükle."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr='rect(16,3)', wrong='Mavi Kask', error=ED, solutions=[
        {'by': 'Sarı Kask', 'value': 48, 'work': "3 sıra × 16 kare = 48 m²."},
        {'by': 'Mavi Kask', 'value': 96, 'work': "16 × 3 = 48, yol 2 m olduğu için 48 × 2 = 96 m²."}]),
    N('secim', 'Sipariş satırı', 'load', obj='kamyon', options=[
        W("Toprak: 48 m", UN, 'False'), W("Toprak: 96 m²", ED, 'rect(16,3) * 2 == rect(16,3)'), C("Toprak: 48 m²", 'rect(16,3) == 48')])),
  "Hatalı Mavi Kask: yol tarhın parçası değildir, 2 ile çarpmak gereksiz veriyi kullanmaktır. Tarhın alanı 16 × 3 = 48 m²; birim m².",
  ["Toprak yalnız tarha serilir.", "Yol genişliği tarhın alanına girmez.", "16 × 3 = 48 m²; Mavi Kask fazladan 2 ile çarptı."])

T('011', 2, 'independent', '2a 3abc', 'Mahalle Oyun Bahçesinin Ölçüleri', 'mahalle oyun bahçesi',
  'Gereksiz ölçüler arasından gerekli bileşenleri seçip alanı yardımsız bulma',
  {'p1': R(17, 6)}, [17, 6, 46, 3], 'siparis_defteri',
  ('tag', "Oyun bahçesinde dört etiket vardır; seçilen etiketler Sipariş Defteri'ne uçar. Doğru siparişte bahçeye yumuşak zemin döşenir, kaydırak yerine oturur."),
  "Oyun bahçesine yumuşak zemin döşenecek. Etiketler: 17 m, 6 m, eski çit 46 m, kaydırak yüksekliği 3 m. Gerekli etiketleri seç, alanı yaz ve hangi etiketleri neden kullanmadığını gerekçesiyle seç.",
  ["Gerekli etiketleri seç.", "Alanı sipariş et.", "Gerekçeni seç."],
  A(N('coklu_secim', 'Gerekli etiketler', 'tag', obj='olcu_etiketi', options=[
        W("Eski çit 46 m", ED), C("17 m"), W("Kaydırak 3 m", ED), C("6 m")]),
    N('alan', 'Zemin siparişi (m²)', 'order', role='sonuc', plot='p1', answer=102,
      traps=[tr(46, PE, 'per(17,6)'), tr(306, ED, 'rect(17,6) * 3')]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        C("Çit kenarı dolaşır, kaydırak dik durur; zemini yalnız 17 m ile 6 m kaplar.", 'rect(17,6) == 102'),
        W("Çit gerekli: 46 m'lik çit zemini sardığı için alan 46 m² olur.", PE, 'per(17,6) == 102'),
        W("Kaydırak gerekli; zemin 3 kat yüksek düşünülüp 306 m² sipariş edilir.", ED, 'rect(17,6) * 3 == 102')])),
  "17 × 6 = 102 m². 46 m çevre, 3 m yüksekliktir; zemini kaplamazlar.", [])

T('012', 2, 'transfer', '2a 3abcç', 'Çalışma Odasının Parkesi', 'çalışma odası parkesi',
  'Ev bağlamında parke alanı için gerekli ölçüleri seçme ve problemi kendi sözleriyle açıklama',
  {'p1': R(5, 4)}, [5, 4, 3, 2], 'siparis_defteri',
  ('tag', "Proje Masası'nda oda maketi açılır; tavan, pencere ve zemin ölçü etiketleri ayrı renklerde yanar. Öğrenci zemine ait etiketlere dokunur."),
  "Bir çalışma odasının zemini 5 m × 4 m. Tavan yüksekliği 3 m, pencere genişliği 2 m. Zemin parkeyle kaplanacak. Gerekli ölçüleri seç, parke alanını yaz ve bir arkadaşına problemi nasıl çözdüğünü kendi sözlerinle anlat. Yazın yalnız bu cihazda kalır.",
  ["Gerekli ölçüleri seç.", "Parke alanını yaz.", "Çözümünü kendi sözlerinle anlat."],
  A(N('coklu_secim', 'Gerekli ölçüler', 'tag', obj='olcu_etiketi', options=[
        C("Zemin 5 m"), W("Tavan 3 m", ED), W("Pencere 2 m", ED), C("Zemin 4 m")]),
    N('alan', 'Parke (m²)', 'order', role='sonuc', plot='p1', answer=20, traps=[tr(60, ED, 'rect(5,4) * 3'), tr(18, PE, 'per(5,4)')]),
    N('yazma', 'Kendi sözlerinle', 'record', role='gerekce', prompt="Ne isteniyor, hangi ölçüleri kullandın, hangilerini neden kullanmadın?",
      example="Parke zemini kaplar; zemin 5 m'ye 4 m, 4 sıra × 5 = 20 m². Tavan yüksekliği ve pencere zeminde değil, kullanmadım.")),
  "5 × 4 = 20 m². Tavan ve pencere zemini kaplamaz.", [], context='ev',
  rubric=["İsteneni (zemin alanı) belirtir.", "İki zemin kenarını kullanır.", "Gereksiz verileri nedeniyle ayırır.", "20 m² sonucunu birimle yazar."])

# ============================ L3 Ters Parsel: eksik kenar
T('013', 3, 'model', '2a 3bce', 'Kırk Sekiz Metrekarelik Bahçe', 'kitapçı arka bahçesi',
  'Alanı ve bir kenarı bilinen dikdörtgen parselin eksik kenarını bölmeyle bulma',
  {'p1': R(8, 6)}, [48, 8], 'ters_parsel',
  ('resize', "Ayla parselin köşe kazığını sürükler; her yeni sıra 8 kare ekler, sayaç 48'e ulaşınca kazık kilitlenir ve kenar etiketi 6 m'yi gösterir."),
  "Ayla ters bir siparişi gösteriyor: \"Kitapçının arka bahçesi 48 m² olacak, bir kenarı 8 m. Diğer kenar kaç metre? 8 × ? = 48 sorusunu bölmeyle çözerim.\" Köşe kazığını sürükleyerek eksik kenarı bul, sonra alanı kontrol et.",
  ["Kazığı sürükleyerek sıra ekle.", "Eksik kenarı yaz.", "Alanı kontrol et."],
  A(N('sayi', 'Eksik kenar (m)', 'resize', expr='48 // 8', answer=6, traps=[tr(40, IV, '48 - 8'), tr(24, IV, '48 // 2')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=48)),
  "8 × ? = 48 → 48 ÷ 8 = 6 m. Kontrol: 8 × 6 = 48 m².",
  ["Alan = kenar × kenar.", "Eksik kenarı bulmak için alanı bilinen kenara böl.", "48 ÷ 8 = 6; 8 × 6 = 48."],
  {IV: "Alandan kenarı çıkarmak ya da alanı yarıya bölmek kenarı vermez. 8 × ? = 48 sorusu bölmeyle çözülür: 48 ÷ 8."})

T('014', 3, 'guided', '2a 3bce', 'Bisiklet Parkının Eksik Kenarı', 'bisiklet parkı',
  'Eksik kenarı bölmeyle bulup neden bölme olduğunu seçme',
  {'p1': R(9, 7)}, [63, 9, 4], 'ters_parsel',
  ('resize', "Öğrenci kazığı sürükledikçe 9 karelik sıralar eklenir; sayaç 63'te durur. Yanlış kenar yazılırsa parsel ya kısa kalır ya yola taşar."),
  "Bisiklet parkı 63 m² olacak; bir kenarı 9 m. Adım 1: kazığı sürükleyerek eksik kenarı bul. Adım 2: neden bölme yaptığını seç. Adım 3: alanı kontrol et.",
  ["Eksik kenarı bul.", "Neden bölme?", "Alanı kontrol et."],
  A(N('sayi', 'Eksik kenar (m)', 'resize', expr='63 // 9', answer=7, traps=[tr(54, IV, '63 - 9')]),
    N('secim', 'Neden bölme?', 'stamp', obj='gosteri_kalibi', options=[
        W("Alandan bilinen kenar çıkarılır; geriye kalan diğer kenardır, 54 m.", IV, '63 - 9 == 7'),
        C("9 × ? = 63 sorusunu bölme çözer: 63 ÷ 9 = 7.", '63 // 9 == 7'),
        W("Parselin çevresi 63 olsun diye kenarlar 63'ü dörde bölerek bulunur.", PE, '63 // 4 == 7')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=63)),
  "9 × 7 = 63 olduğu için eksik kenar 63 ÷ 9 = 7 m.",
  ["Alan = 9 × eksik kenar.", "Çarpmanın tersi bölmedir.", "63 ÷ 9 = 7; 9 × 7 = 63."])

T('015', 3, 'guided_faded', '2a 3bce', 'Kare Biçimli Fidan Parseli', 'fidan parseli',
  'Alanı bilinen kare parselin kenarını, eşit kenarlı çarpımı deneyerek bulma',
  {'p1': R(8, 8)}, [64], 'ters_parsel',
  ('resize', "Kare parselin iki köşe kazığı birlikte hareket eder; öğrenci sürükledikçe kare büyür, 8 × 8'de sayaç 64'e ulaşır ve kazıklar kilitlenir."),
  "Fidan parseli kare biçiminde olacak ve alanı 64 m². Kazıkları birlikte sürükleyerek karenin kenarını bul. İpucu istersen Ayla yardım eder.",
  ["Kare olduğu için iki kenar eşit.", "Kenar × kenar = 64 olan sayıyı bul.", "Alanı kontrol et."],
  A(N('sayi', 'Kare kenarı (m)', 'resize', expr='64 // 8', answer=8,
      traps=[tr(32, IV, '64 // 2'), tr(16, PE)]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=64)),
  "Karede iki kenar eşit: 8 × 8 = 64, kenar 8 m. 32 (yarısı) ya da 16 (dörtte biri, çevre gibi düşünme) kenar değildir.",
  ["Karenin iki kenarı eşittir.", "Kendisiyle çarpınca 64 eden sayıyı ara: 6 × 6, 7 × 7, 8 × 8…", "8 × 8 = 64 → kenar 8 m."],
  {PE: "16, 64'ü dörde bölmektir; bu, çevresi 64 olan karenin kenarıdır. Burada 64 alandır."})

T('016', 3, 'diagnostic', '2a 3bce', 'Otopark Ekinin Genişliği', 'otopark ek alanı',
  'Eksik kenarı çıkarmayla bulan hatalı çözümü tanıma',
  {'p1': R(6, 12)}, [72, 6, 66], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince otopark eki o kenarla kurulur: 66 m'lik şerit yola taşar ve trafik konisi devrilir."),
  "Otoparka 72 m²'lik ek yapılacak; ekin bir kenarı 6 m. Sarı Kask ile Mavi Kask diğer kenarı hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri oku.", "Hatalı olanı seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr='72 // 6', wrong='Sarı Kask', error=IV, solutions=[
        {'by': 'Sarı Kask', 'value': 66, 'work': "Alan 72, kenar 6; 72 − 6 = 66 m."},
        {'by': 'Mavi Kask', 'value': 12, 'work': "6 × ? = 72; 72 ÷ 6 = 12 m."}]),
    N('secim', 'Neden?', 'load', obj='kamyon', options=[
        C("Sarı Kask çıkarma yaptı; 6 × 66 = 396 eder, 72 değil. Bölme gerekir.", 'rect(6,66) != 72'),
        W("Mavi Kask yanlış: 12 m çok kısa, ek 66 m olmalı.", IV, 'rect(6,66) == 72'),
        W("İkisi de yanlış; alan iki kenarın toplamı olduğundan 72 − 6 doğru yol olsa da 66 eksik.", AS, '72 - 6 == 12')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=72)),
  "Hatalı Sarı Kask: 6 × 66 = 396 ≠ 72. Doğrusu 72 ÷ 6 = 12 m; 6 × 12 = 72 m².",
  ["Bulduğun kenarı çarparak kontrol et.", "6 × 66 kaç eder?", "6 × 12 = 72 tutar; Sarı Kask çıkarma yapmış."])

T('017', 3, 'independent', '2a 3bce', 'Kapalı Pazarın Derinliği', 'kapalı pazar zemini',
  'Alanı ve bir kenarı verilen parselin eksik kenarını yardımsız bulup kontrol etme',
  {'p1': R(7, 13)}, [91, 7], 'ters_parsel',
  ('resize', "Öğrenci kazığı sürükler; parsel her sırada 7 kare büyür. Doğru kenarda kapalı pazarın çatısı parselin üstüne oturur."),
  "Kapalı pazarın zemini 91 m² olacak; ön cephesi 7 m. Pazarın derinliği kaç metre? Kazığı sürükleyerek bul, alanı kontrol et ve yönteminin gerekçesini seç.",
  ["Derinliği bul.", "Alanı kontrol et.", "Gerekçeni seç."],
  A(N('sayi', 'Derinlik (m)', 'resize', role='sonuc', expr='91 // 7', answer=13, traps=[tr(84, IV, '91 - 7')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=91),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("91'den cepheyi çıkarınca derinlik kalır: 84 m.", IV, '91 - 7 == 13'),
        C("7 × ? = 91 olduğundan 91 ÷ 7 = 13; kontrol: 7 × 13 = 91.", 'rect(7,13) == 91'),
        W("Derinlik cephenin yarısıdır çünkü pazarlar dar olur.", IV, '7 // 2 == 13')])),
  "91 ÷ 7 = 13 m; 7 × 13 = 91 m².", [])

T('018', 3, 'transfer', '2a 3bce', 'Okulun Spor Zemini', 'okul spor zemini',
  'Okul bağlamında alanı bilinen zeminin eksik kenarını bulma',
  {'p1': R(12, 8)}, [96, 12], 'ters_parsel',
  ('resize', "Proje Masası'nda okul avlusu maketi açılır; öğrenci zemin şeridinin kenar tutamacını sürükler, her adımda 12 karelik sıra eklenir."),
  "Bir okul 96 m²'lik dikdörtgen spor zemini yaptıracak; zeminin bir kenarı 12 m olacak. Diğer kenar kaç metre olmalı? Bul, kontrol et ve gerekçeni seç.",
  ["Eksik kenarı bul.", "Kontrol et.", "Gerekçeni seç."],
  A(N('sayi', 'Eksik kenar (m)', 'resize', role='sonuc', expr='96 // 12', answer=8, traps=[tr(84, IV, '96 - 12'), tr(48, IV, '96 // 2')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=96),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Zeminin alanı yarıya bölünür, çünkü iki kenar vardır: 48 m.", IV, '96 // 2 == 8'),
        W("Kenarlar 96'yı paylaşır: 96 − 12 = 84 m.", IV, '96 - 12 == 8'),
        C("12 × 8 = 96 olduğu için eksik kenar 96 ÷ 12 = 8 m.", 'rect(12,8) == 96')])),
  "96 ÷ 12 = 8 m; 12 × 8 = 96 m².", [], context='okul')

# ============================ L4 Kesme Bandı (pilot L03)
T('019', 4, 'model', '3acde', 'L Parselde İlk Kesim', 'eczane köşesi',
  'L biçimli parseli tek kesimle iki dikdörtgene ayırıp alanları toplama',
  {'p1': Lp(8, 6, 3, 2)}, [8, 6, 3, 2, 5, 4], 'kesme_bandi',
  ('cut', "Parselin üstünde kesik çizgiler parlar; Ayla dikey çizgiye dokununca Kesme Bandı parseli 5 × 6 ve 3 × 4 iki dikdörtgene ayırır, parçalar hafifçe aralanır."),
  "Eczane köşesindeki parsel L biçiminde: 8 m × 6 m'lik dikdörtgenin sağ üst köşesinden 3 m × 2 m'lik parça yol olmuş. Ayla: \"Parseli iki dikdörtgene ayıran kesimi seçerim, sonra parçaları toplarım.\" Kesimi seç, sonra toplam alanı yaz.",
  ["Kesim çizgisini seç.", "Parçaların alanlarını topla."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Dikey kesim (soldan 5 m)", 'correct': True, 'pieces': [[5, 6], [3, 4]]},
        {'text': "Çapraz kesim (köşeden köşeye)", 'pieces': None, 'error': BC},
        {'text': "Dikey kesim (soldan 2 m)", 'pieces': None, 'error': BC}]),
    N('sayi', 'Toplam alan (m²)', 'order', expr='rect(5,6) + rect(3,4)', answer=42,
      traps=[tr(48, BB, 'rect(8,6)'), tr(30, PO, 'rect(5,6)')])),
  "Dikey kesim: 5 × 6 = 30 ve 3 × 4 = 12; toplam 42 m². 48, yol köşesini de sayar.",
  ["Her parça dikdörtgen olmalı.", "Kesim, eksik köşenin kenarından geçmeli.", "30 + 12 = 42 m²."])

T('020', 4, 'guided', '3acde', 'Fırın Arkasındaki L Arsa', 'fırın arkası arsa',
  'L parselde doğru kesimi seçip örtüşen dikdörtgen hatasından kaçınarak alanı bulma',
  {'p1': Lp(10, 7, 4, 3)}, [10, 7, 4, 3, 6], 'kesme_bandi',
  ('cut', "Öğrenci bir çizgiye dokunur; geçerli kesimde iki parça ayrılır. Örtüşen iki dikdörtgen seçilirse ortak bölge iki kat çimle kabarır ve kırmızı yanar."),
  "Fırın arkasındaki arsa L biçiminde: 10 m × 7 m'lik dikdörtgenin sağ üst köşesinden 4 m × 3 m'lik parça eksik. Adım 1: iki dikdörtgene ayıran kesimi seç. Adım 2: parçaları topla.",
  ["Kesimi seç.", "Toplam alanı yaz."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "İki tam dikdörtgen: 10 × 4 ve 6 × 7", 'pieces': [[10, 4], [6, 7]], 'error': OV},
        {'text': "Dikey kesim (soldan 6 m)", 'correct': True, 'pieces': [[6, 7], [4, 4]]},
        {'text': "Yatay kesim (alttan 3 m)", 'pieces': None, 'error': BC}]),
    N('sayi', 'Toplam alan (m²)', 'order', expr='rect(6,7) + rect(4,4)', answer=58,
      traps=[tr(70, BB, 'rect(10,7)'), tr(42, PO, 'rect(6,7)'), tr(82, OV, 'rect(10,4) + rect(6,7)')])),
  "Soldan 6 m'de dikey kesim: 6 × 7 = 42 ve 4 × 4 = 16; toplam 58 m². 10 × 4 ile 6 × 7 örtüşür (6 × 4 bölge iki kez).",
  ["Parçalar örtüşmemeli, boşluk da kalmamalı.", "Eksik köşenin kenarı soldan 6 m'de.", "42 + 16 = 58 m²."])

T('021', 4, 'guided_faded', '3acde', 'Okul Önündeki U Meydan', 'okul önü meydanı',
  'U biçimli parselde önce tahmin yapıp sonra üç dikdörtgene kesme',
  {'p1': Up(12, 8, 4, 4, 5)}, [12, 8, 4, 5, 3, 60, 80, 100, 30], 'kesme_bandi',
  ('flag', "Öğrenci tahmin bayrağını sayı şeridine diker; kesimden sonra gerçek alan şeritte yanar ve bayrağın aralığa düşüp düşmediği görünür."),
  "Okul önündeki meydan U biçiminde: 12 m × 8 m'lik dikdörtgenin üst kenarının ortasından 4 m genişliğinde, 5 m derinliğinde bir parça bahçe olarak ayrılmış (soldan 4 m sonra başlıyor). Önce tahmin bayrağını dik, sonra kes ve alanı yaz.",
  ["Tahmin aralığını seç.", "Kesimi seç.", "Alanı yaz."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        C("60–80 m²", "60 <= A('p1') <= 80"), W("80–100 m²", ES, "80 <= A('p1') <= 100"), W("10–30 m²", ES, "10 <= A('p1') <= 30")]),
    N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "İki dikey kesim (4 m ve 8 m)", 'correct': True, 'pieces': [[4, 8], [4, 3], [4, 8]]},
        {'text': "Tek dikey kesim (6 m)", 'pieces': None, 'error': BC},
        {'text': "Kesmeden 12 × 8", 'pieces': [[12, 8]], 'error': BB}]),
    N('sayi', 'Alan (m²)', 'order', expr='rect(4,8) + rect(4,3) + rect(4,8)', answer=76,
      traps=[tr(96, BB, 'rect(12,8)'), tr(32, PO, 'rect(4,8)')])),
  "Tahmin: 12 × 8 = 96'dan biraz az → 60–80. Kesim: 4 × 8 + 4 × 3 + 4 × 8 = 32 + 12 + 32 = 76 m².",
  ["Tahmin için önce büyük dikdörtgeni düşün, sonra çentik kadar azalt.", "Çentiğin iki kenarından dikey kes.", "32 + 12 + 32 = 76 m²."])

T('022', 4, 'diagnostic', '3acde', 'Taksi Durağı Parseli', 'taksi durağı parseli',
  'Örtüşen dikdörtgenlerle fazla hesaplayan çözümü tahminle yakalama',
  {'p1': Lp(9, 8, 5, 3)}, [9, 8, 5, 3, 4, 72, 77], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince iki dikdörtgen parselin üstüne yerleşir; örtüşen 4 × 5'lik bölge koyu renkte yanıp söner."),
  "Taksi durağı parseli L biçiminde: 9 m × 8 m'lik dikdörtgenin sağ üst köşesinden 5 m × 3 m eksik. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul, sonra tahminle nasıl yakalayacağını seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Tahmin kontrolünü seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Mavi Kask', error=OV, solutions=[
        {'by': 'Sarı Kask', 'value': 57, 'work': "Yatay kesim: 9 × 5 = 45 ve 4 × 3 = 12; 45 + 12 = 57 m²."},
        {'by': 'Mavi Kask', 'value': 77, 'work': "Alttaki 9 × 5 = 45 ve soldaki 4 × 8 = 32; 45 + 32 = 77 m²."}]),
    N('secim', 'Tahmin kontrolü', 'flag', obj='olcum_seridi', options=[
        W("77 iyi bir sonuç; L parsel büyük olduğu için 9 × 8'den de büyük olabilir.", ES, "A('p1') > rect(9,8)"),
        C("Parsel 9 × 8 = 72'lik dikdörtgenin içinde; 77 ondan büyük olamaz.", "A('p1') < 72"),
        W("Tahmine gerek yok; iki fiş farklıysa büyük olan doğrudur.", ES, "A('p1') == 77")])),
  "Hatalı Mavi Kask: 9 × 5 ile 4 × 8 dikdörtgenleri 4 × 5'lik bölgede örtüşür. Parsel 9 × 8 = 72'den küçük olmalıdır; 77 bu tahmini aşar. Doğrusu 57 m².",
  ["Parseli çevreleyen dikdörtgenin alanı üst sınırdır.", "9 × 8 = 72; sonuç bundan küçük olmalı.", "77 > 72 → Mavi Kask iki kez saymış."])

T('023', 4, 'independent', '3acde', 'Sağlık Ocağının L Bahçesi', 'sağlık ocağı bahçesi',
  'L parselde tahmin, kesim ve toplamı yardımsız yapma',
  {'p1': Lp(11, 9, 6, 4)}, [11, 9, 6, 4, 5, 60, 80, 100, 40], 'kesme_bandi',
  ('cut', "Öğrenci tahmin bayrağını diker, kesim çizgisine dokunur; doğru kesimde iki parçaya sırayla çim yayılır ve bahçeye bank konur."),
  "Sağlık ocağının bahçesi L biçiminde: 11 m × 9 m'lik dikdörtgenin sağ üst köşesinden 6 m × 4 m eksik. Tahmin aralığını seç, kesimi seç, alanı yaz ve sonucunun neden makul olduğunu seç.",
  ["Tahmin et.", "Kes.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        W("40–60 m²", ES, "40 <= A('p1') <= 60"), C("60–80 m²", "60 <= A('p1') <= 80"), W("80–100 m²", ES, "80 <= A('p1') <= 100")]),
    N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Yatay kesim (alttan 5 m)", 'correct': True, 'pieces': [[11, 5], [5, 4]]},
        {'text': "Dikey kesim (soldan 6 m)", 'pieces': None, 'error': BC},
        {'text': "11 × 5 ile 5 × 9 birlikte", 'pieces': [[11, 5], [5, 9]], 'error': OV}]),
    N('sayi', 'Alan (m²)', 'order', role='sonuc', expr='rect(11,5) + rect(5,4)', answer=75,
      traps=[tr(99, BB, 'rect(11,9)'), tr(55, PO, 'rect(11,5)'), tr(100, OV, 'rect(11,5) + rect(5,9)')]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        C("75, 11 × 9 = 99'dan eksik köşe (24) kadar küçük ve tahmin aralığında.", 'rect(11,9) - rect(6,4) == 75'),
        W("75 makul çünkü iki parçadan büyüğü 55'tir ve sonuç ona yakın olmalı.", PO, 'rect(11,5) == 75'),
        W("Sonuç 100 olmalı; parçalar ne kadar çoksa alan o kadar büyük olur.", OV, 'rect(11,5) + rect(5,9) == 75')])),
  "Alttan 5 m'de yatay kesim: 11 × 5 = 55 ve 5 × 4 = 20; toplam 75 m². Kontrol: 99 − 24 = 75.", [])

T('024', 4, 'transfer', '3acde', 'Salonun L Biçimli Zemini', 'oturma salonu zemini',
  'Ev bağlamında L biçimli zeminin halı alanını kesip toplayarak bulma',
  {'p1': Lp(7, 6, 3, 2)}, [7, 6, 3, 2, 4], 'kesme_bandi',
  ('cut', "Proje Masası'nda salon maketi açılır; öğrenci maketin üstündeki kesik çizgiye dokunur, halı iki dikdörtgen parçaya ayrılır."),
  "Bir evin oturma salonu L biçiminde: 7 m × 6 m'lik dikdörtgenin bir köşesinden 3 m × 2 m'lik bölüm mutfağa ayrılmış. Salona halı serilecek. Kesimi seç, halı alanını yaz ve gerekçeni seç.",
  ["Kesimi seç.", "Halı alanını yaz.", "Gerekçeni seç."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Ortadan dikey kesim", 'pieces': None, 'error': BC},
        {'text': "Dikey kesim (soldan 4 m)", 'correct': True, 'pieces': [[4, 6], [3, 4]]},
        {'text': "Kesmeden 7 × 6", 'pieces': [[7, 6]], 'error': BB}]),
    N('sayi', 'Halı (m²)', 'order', role='sonuc', expr='rect(4,6) + rect(3,4)', answer=36,
      traps=[tr(42, BB, 'rect(7,6)'), tr(24, PO, 'rect(4,6)')]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Mutfak bölümü de salonun içinde sayılır; 7 × 6 = 42 m² halı alınır.", BB, 'rect(7,6) == 36'),
        C("İki parça 24 + 12 = 36; mutfak payı 6 m² dışarıda kalır.", 'rect(7,6) - rect(3,2) == 36'),
        W("Büyük parça yeter; küçük parçaya halı gerekmez, 24 m² alınır.", PO, 'rect(4,6) == 36')])),
  "Soldan 4 m'de kes: 4 × 6 = 24 ve 3 × 4 = 12; toplam 36 m². Kontrol: 42 − 6 = 36.", [], context='ev')

# ============================ L5 Havuzlu Park (pilot L04)
T('025', 5, 'model', '3acdef', 'Havuzlu Park Açılıyor', 'havuzlu çınar parkı',
  'İçinde havuz olan parkta çim alanını bütün − havuz ile bulma ve sonucu kontrol etme',
  {'p1': Pool(12, 9, 4, 3)}, [12, 9, 4, 3], 'havuz_vinci',
  ('fly', "Ayla Havuz Vinci'yle 4 × 3'lük havuzu parkın ortasına indirir; havuzun altındaki 12 kare çimden silinir ve sayaç 108'den 96'ya düşer. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar."),
  "Ayla 12 m × 9 m'lik parkın ortasına 4 m × 3 m'lik havuz koyuyor: \"Havuzun üstü çim olmaz. Önce bütün parkı, sonra havuzu hesaplar, çıkarırım.\" Çim siparişini yaz, sonra Ayla'nın kontrolünü seç.",
  ["Çim alanını yaz.", "Kontrolü seç."],
  A(N('alan', 'Çim (m²)', 'order', plot='p1', answer=96,
      traps=[tr(108, HI, 'rect(12,9)'), tr(120, HA, 'rect(12,9) + rect(4,3)')]),
    N('secim', 'Kontrol', 'fly', obj='kontrol_dronu', options=[
        W("Çim ile havuzun farkı bütün parkı verir: 96 − 12 = 84.", HA, 'rect(12,9) - rect(4,3) - rect(4,3) == rect(12,9)'),
        C("Çim + havuz = bütün park: 96 + 12 = 108 = 12 × 9.", 'rect(12,9) - rect(4,3) + rect(4,3) == rect(12,9)'),
        W("Kontrol gerekmez; havuz küçük olduğu için 108 m² sipariş edilir.", HI, 'rect(12,9) == 96')])),
  "Bütün park 12 × 9 = 108, havuz 4 × 3 = 12; çim 108 − 12 = 96 m². Kontrol: 96 + 12 = 108.",
  ["Havuzun altı çim olmaz.", "Bütün − havuz.", "108 − 12 = 96; 96 + 12 = 108."])

T('026', 5, 'guided', '3acdef', 'Süs Havuzlu Meydan Parkı', 'süs havuzlu park',
  'Bütün ve havuz alanını ayrı ayrı bulup çim alanını hesaplama',
  {'p1': Pool(14, 10, 6, 4)}, [14, 10, 6, 4], 'havuz_vinci',
  ('place', "Öğrenci havuzu vinçle parka indirir; adım adım önce bütün park sarı, sonra havuz mavi, en sonda çim yeşil yanar."),
  "Park 14 m × 10 m; ortasına 6 m × 4 m'lik süs havuzu yapılacak. Adım 1: bütün parkın alanı. Adım 2: havuzun alanı. Adım 3: çim alanı.",
  ["Bütün parkı hesapla.", "Havuzu hesapla.", "Çimi hesapla."],
  A(N('sayi', 'Bütün park (m²)', 'order', expr='rect(14,10)', answer=140, traps=[tr(48, PE, 'per(14,10)')]),
    N('sayi', 'Havuz (m²)', 'place', expr='rect(6,4)', answer=24, traps=[tr(20, PE, 'per(6,4)')]),
    N('alan', 'Çim (m²)', 'order', plot='p1', answer=116, traps=[tr(164, HA, 'rect(14,10) + rect(6,4)')])),
  "140 − 24 = 116 m² çim.",
  ["Önce bütün dikdörtgen.", "Havuz da dikdörtgen: 6 × 4.", "140 − 24 = 116."])

T('027', 5, 'guided_faded', '3acdef', 'Havuzlu ve Büfeli Park', 'büfeli park',
  'Çim olmayan iki bölümü (havuz ve büfe) bütün alandan çıkarma',
  {'p1': Pool(15, 8, 5, 2)}, [15, 8, 5, 2, 3, 101, 19], 'havuz_vinci',
  ('fly', "Öğrenci havuzu ve 3 × 3'lük büfeyi parka yerleştirir; ikisinin altındaki çim kareleri tek tek silinir. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar."),
  "Park 15 m × 8 m. İçinde 5 m × 2 m havuz ve 3 m × 3 m büfe olacak; ikisinin altı çim olmaz. Çim alanını bul ve kontrolünü seç.",
  ["Çim alanını hesapla.", "Kontrolü seç."],
  A(N('sayi', 'Çim (m²)', 'order', expr='rect(15,8) - rect(5,2) - rect(3,3)', answer=101,
      traps=[tr(110, HI, 'rect(15,8) - rect(5,2)'), tr(139, HA, 'rect(15,8) + rect(5,2) + rect(3,3)')]),
    N('secim', 'Kontrol', 'fly', obj='kontrol_dronu', options=[
        C("101 + 10 + 9 = 120 = 15 × 8; çim, havuz ve büfe bütünü verir.", '101 + rect(5,2) + rect(3,3) == rect(15,8)'),
        W("101 + 10 = 111 = bütün; büfe zaten çimin üstünde durur.", HI, '101 + rect(5,2) == rect(15,8)'),
        W("101 − 19 = 82 bütünü verir; çıkarma ile kontrol edilir.", HA, '101 - 19 == rect(15,8)')])),
  "120 − 10 − 9 = 101 m². Kontrol: 101 + 10 + 9 = 120.",
  ["Çim olmayan her bölüm çıkar.", "Havuz 10, büfe 9 m².", "120 − 19 = 101."])

T('028', 5, 'diagnostic', '3acdef', 'Gölet Kenarındaki Çimenlik', 'gölet çimenliği',
  'Havuz alanını ekleyen hatalı çözümü bulup kontrol yöntemini seçme',
  {'p1': Pool(13, 11, 7, 5)}, [13, 11, 7, 5], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince çim parkın dışına, kaldırıma taşar; sayaç parkın kendi alanını aşınca kırmızı yanar."),
  "Park 13 m × 11 m; ortasında 7 m × 5 m gölet var. Sarı Kask ile Mavi Kask çim alanını hesapladı; biri hatalı. Hatalı fişi bul, sonra hatayı nasıl yakalayacağını seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Kontrol yolunu seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Sarı Kask', error=HA, solutions=[
        {'by': 'Sarı Kask', 'value': 178, 'work': "13 × 11 = 143, gölet 7 × 5 = 35; 143 + 35 = 178 m²."},
        {'by': 'Mavi Kask', 'value': 108, 'work': "13 × 11 = 143, gölet 35; 143 − 35 = 108 m²."}]),
    N('secim', 'Kontrol yolu', 'fly', obj='kontrol_dronu', options=[
        W("Göletin çevresine çim döşenir, o yüzden göleti eklemek doğrudur.", HA, "A('p1') > rect(13,11)"),
        W("İki fiş de aynı yolu izlediği için ikisi de kabul edilir.", HI, "A('p1') == rect(13,11)"),
        C("Çim, parkın bir parçasıdır; 178, parkın 143'lük alanını aşamaz.", "A('p1') < rect(13,11)")])),
  "Hatalı Sarı Kask: göleti eklemiş. Çim, bütünden küçük olmalı: 143 − 35 = 108 m².",
  ["Çim parkın içinde kalır.", "Parça bütünden büyük olabilir mi?", "178 > 143 → hatalı; doğrusu 108."])

T('029', 5, 'independent', '3acdef', 'Yüzme Havuzlu Spor Parkı', 'spor parkı',
  'Havuzlu parkta tahmin, hesap ve kontrolü yardımsız yapma',
  {'p1': Pool(16, 12, 8, 6)}, [16, 12, 8, 6, 120, 160, 200, 240, 144], 'havuz_vinci',
  ('fly', "Öğrenci havuzu parkın ortasına indirir; doğru siparişte çim havuzun çevresine yayılır, havuza su dolar. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar."),
  "Spor parkı 16 m × 12 m; ortasında 8 m × 6 m yüzme havuzu var. Tahmin aralığını seç, çim alanını yaz ve sonucunu nasıl kontrol ettiğini seç.",
  ["Tahmin et.", "Çim alanını yaz.", "Kontrolünü seç."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        W("160–200 m²", ES, "160 <= A('p1') <= 200"), C("120–160 m²", "120 <= A('p1') <= 160"), W("200–240 m²", HA, "200 <= A('p1') <= 240")]),
    N('alan', 'Çim (m²)', 'order', role='sonuc', plot='p1', answer=144,
      traps=[tr(192, HI, 'rect(16,12)'), tr(240, HA, 'rect(16,12) + rect(8,6)')]),
    N('secim', 'Kontrol', 'fly', role='gerekce', obj='kontrol_dronu', options=[
        W("144 + 192 = 336; çim ile park toplanınca kontrol edilir.", HA, '144 + rect(16,12) == rect(16,12)'),
        C("144 + 48 = 192 = 16 × 12; çim ile havuz bütün parkı verir.", '144 + rect(8,6) == rect(16,12)'),
        W("144, 192'den küçük olduğu için kesin doğrudur, başka kontrol gerekmez.", HI, '144 < rect(16,12) and 144 == 100')])),
  "192 − 48 = 144 m². Kontrol: 144 + 48 = 192.", [])

T('030', 5, 'transfer', '3acdef', 'Spor Salonunun Minder Alanı', 'spor salonu parkesi',
  'Spor salonu bağlamında ortadaki minder alanını çıkararak parke alanını bulma',
  {'p1': Pool(20, 12, 6, 4)}, [20, 12, 6, 4, 216], 'havuz_vinci',
  ('fly', "Proje Masası'nda salon maketi açılır; öğrenci minder parçasını maketin ortasına koyar, altındaki parke çıtaları kalkar. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar."),
  "Bir spor salonunun zemini 20 m × 12 m. Ortadaki 6 m × 4 m'lik bölüm minderle kaplı kalacak, geri kalanına parke döşenecek. Parke alanını bul ve kontrolünü seç.",
  ["Parke alanını yaz.", "Kontrolünü seç."],
  A(N('alan', 'Parke (m²)', 'order', role='sonuc', plot='p1', answer=216,
      traps=[tr(240, HI, 'rect(20,12)'), tr(264, HA, 'rect(20,12) + rect(6,4)')]),
    N('secim', 'Kontrol', 'fly', role='gerekce', obj='kontrol_dronu', options=[
        C("216 + 24 = 240 = 20 × 12; parke ile minder bütün zemini verir.", '216 + rect(6,4) == rect(20,12)'),
        W("216 + 240 = 456; iki alan toplanarak kontrol edilir.", HA, '216 + rect(20,12) == rect(20,12)'),
        W("Minder de zemindir; 240 m² parke alınırsa kontrol gerekmez.", HI, 'rect(20,12) == 216')])),
  "240 − 24 = 216 m². Kontrol: 216 + 24 = 240.", [], context='spor salonu')

# ============================ L6 VAKA 1 — Çınar Mahallesi Açılıyor (pilot L05 şantiye)
T('031', 6, 'case', '2a 3abc', 'Belediye Bahçesi Siparişi', 'belediye bahçesi',
  'Gerekli bileşenleri seçip dikdörtgen bahçenin alanını bulma',
  {'p1': R(18, 7)}, [18, 7, 50, 2], 'siparis_defteri',
  ('tag', "Belediye bahçesinin etiketleri sallanır; seçilenler deftere uçar. Doğru siparişte çim yayılır ve sokağa yeni bir Kenney evi oturur."),
  "Açılış günü, sabah: belediye bahçesine çim serilecek. Etiketler: 18 m, 7 m, eski çit 50 m, fıskiye boyu 2 m. Gerekli etiketleri seç, çim alanını yaz ve gerekçeni seç.",
  ["Etiketleri seç.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('coklu_secim', 'Gerekli etiketler', 'tag', obj='olcu_etiketi', options=[
        C("18 m"), W("Fıskiye 2 m", ED), C("7 m"), W("Eski çit 50 m", ED)]),
    N('alan', 'Çim (m²)', 'order', role='sonuc', plot='p1', answer=126, traps=[tr(50, PE, 'per(18,7)'), tr(25, AS, '18 + 7')]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Çit bahçeyi sardığı için alan çit kadardır: 50 m².", PE, 'per(18,7) == 126'),
        C("Çim zemini kaplar: 7 sıra × 18 = 126; çit ve fıskiye zemin değil.", 'rect(18,7) == 126'),
        W("Bir kenara 18, ötekine 7 kare dizilir; 25 m² yeter.", AS, '18 + 7 == 126')])),
  "18 × 7 = 126 m².", [])

T('032', 6, 'case', '3bce', 'Fidanlığın Eksik Kenarı', 'mahalle fidanlığı',
  'Alanı bilinen fidanlığın eksik kenarını bulup kontrol etme',
  {'p1': R(14, 6)}, [84, 14], 'ters_parsel',
  ('resize', "Fidanlık kazığı sürüklenir; her sırada 14 fidan çukuru açılır, 84'te kazık kilitlenir ve fidanlar dikilir."),
  "Açılış günü, öğle: 84 m²'lik dikdörtgen fidanlığın bir kenarı 14 m. Diğer kenarı bul, alanı kontrol et ve gerekçeni seç.",
  ["Eksik kenarı bul.", "Kontrol et.", "Gerekçeni seç."],
  A(N('sayi', 'Eksik kenar (m)', 'resize', role='sonuc', expr='84 // 14', answer=6, traps=[tr(70, IV, '84 - 14'), tr(42, IV, '84 // 2')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=84),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("Alan yarıya bölünür; iki kenar alanı paylaşır, 42 m.", IV, '84 // 2 == 6'),
        C("14 × 6 = 84 olduğu için eksik kenar 84 ÷ 14 = 6.", 'rect(14,6) == 84'),
        W("84 − 14 = 70; kalan sayı diğer kenardır.", IV, '84 - 14 == 6')])),
  "84 ÷ 14 = 6 m; 14 × 6 = 84 m².", [])

T('033', 6, 'case', '3acde', 'Pazar Arkasındaki L Arsa', 'pazar arkası arsa',
  'L parselde tahmin, kesim ve toplam',
  {'p1': Lp(12, 10, 5, 6)}, [12, 10, 5, 6, 7, 4, 80, 100, 120, 130], 'kesme_bandi',
  ('cut', "Açılış günü arsa kesilir: doğru kesimde iki parsel ayrı renklerle yanar, üzerine iki küçük dükkân oturur."),
  "Açılış günü, ikindi: pazar arkasındaki arsa L biçiminde; 12 m × 10 m'lik dikdörtgenin sağ üst köşesinden 5 m × 6 m eksik. Tahmin et, kes, alanı yaz ve gerekçeni seç.",
  ["Tahmin et.", "Kes.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        C("80–100 m²", "80 <= A('p1') <= 100"), W("100–120 m²", ES, "100 <= A('p1') <= 120"), W("120–130 m²", BB, "120 <= A('p1') <= 130")]),
    N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Dikey kesim (soldan 7 m)", 'correct': True, 'pieces': [[7, 10], [5, 4]]},
        {'text': "Dikey kesim (soldan 5 m)", 'pieces': None, 'error': BC},
        {'text': "12 × 4 ile 7 × 10 birlikte", 'pieces': [[12, 4], [7, 10]], 'error': OV}]),
    N('sayi', 'Alan (m²)', 'order', role='sonuc', expr='rect(7,10) + rect(5,4)', answer=90,
      traps=[tr(120, BB, 'rect(12,10)'), tr(70, PO, 'rect(7,10)')]),
    N('secim', 'Gerekçe', 'stamp', role='gerekce', obj='gosteri_kalibi', options=[
        W("90, en büyük parça 70'e eşit olmalı; 20 fazla yazılmış.", PO, 'rect(7,10) == 90'),
        W("Sonuç 120 olmalı; eksik köşe yine arsanın sahibine aittir.", BB, 'rect(12,10) == 90'),
        C("90 = 120 − 30; bütünden eksik köşeyi çıkarınca da aynı sonuç.", 'rect(12,10) - rect(5,6) == 90')])),
  "7 × 10 = 70 ve 5 × 4 = 20; toplam 90 m². Kontrol: 120 − 30 = 90.", [])

T('034', 6, 'case', '3acdef', 'Kuğulu Gölet Parkı', 'kuğulu park',
  'Havuzlu parkta çim alanını bulup kontrol etme',
  {'p1': Pool(17, 9, 5, 3)}, [17, 9, 5, 3, 138], 'havuz_vinci',
  ('fly', "Akşam üstü gölet parka indirilir; doğru siparişte kuğu maketleri göletin üstünde süzülür, çim kenara kadar yayılır. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar."),
  "Açılış günü, akşam: kuğulu park 17 m × 9 m; ortasında 5 m × 3 m gölet var. Çim alanını yaz ve kontrolünü seç.",
  ["Çim alanını yaz.", "Kontrolünü seç."],
  A(N('alan', 'Çim (m²)', 'order', role='sonuc', plot='p1', answer=138,
      traps=[tr(153, HI, 'rect(17,9)'), tr(168, HA, 'rect(17,9) + rect(5,3)')]),
    N('secim', 'Kontrol', 'fly', role='gerekce', obj='kontrol_dronu', options=[
        W("138 − 15 = 123 parkı verir; kontrol için gölet çıkarılır.", HA, '138 - rect(5,3) == rect(17,9)'),
        W("138, 153'ten küçük olduğundan kontrol tamamdır.", HI, '138 == rect(17,9)'),
        C("138 + 15 = 153 = 17 × 9; çim ve gölet parkın tamamı.", '138 + rect(5,3) == rect(17,9)')])),
  "153 − 15 = 138 m²; 138 + 15 = 153.", [])

T('035', 6, 'case', '3acçde', 'U Biçimli Çocuk Bahçesi', 'u biçimli çocuk bahçesi',
  'U parseli kesip alanını bulma ve yolu kendi sözleriyle anlatma',
  {'p1': Up(14, 9, 5, 4, 4)}, [14, 9, 5, 4], 'kesme_bandi',
  ('cut', "Gün sonunda U bahçe kesilir; üç parça ayrı ayrı yanar, öğrencinin sesli notu Mimar Defteri'ne kaydedilir."),
  "Açılış günü, gün sonu: çocuk bahçesi U biçiminde; 14 m × 9 m'lik dikdörtgenin üst kenarında, soldan 5 m sonra başlayan 4 m genişliğinde ve 4 m derinliğinde bir girinti var. Kesimi seç, alanı yaz ve çözüm yolunu kendi sözlerinle anlat. Yazın yalnız bu cihazda kalır.",
  ["Kesimi seç.", "Alanı yaz.", "Yolunu anlat."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Tek yatay kesim (alttan 4 m)", 'pieces': None, 'error': BC},
        {'text': "Yatay kesim (alttan 5 m)", 'correct': True, 'pieces': [[14, 5], [5, 4], [5, 4]]},
        {'text': "Kesmeden 14 × 9", 'pieces': [[14, 9]], 'error': BB}]),
    N('sayi', 'Alan (m²)', 'order', role='sonuc', expr='rect(14,5) + rect(5,4) + rect(5,4)', answer=110,
      traps=[tr(126, BB, 'rect(14,9)'), tr(70, PO, 'rect(14,5)')]),
    N('yazma', 'Yolunu anlat', 'record', role='gerekce', prompt="Parseli nasıl böldün, hangi alanları topladın, sonucu nasıl kontrol ettin?",
      example="Alttan 5 m'den yatay kestim: 14 × 5 = 70 ve iki kol 5 × 4 = 20'şer. 70 + 20 + 20 = 110. Kontrol: 14 × 9 = 126, girinti 16, 126 − 16 = 110.")),
  "Alttan 5 m'de yatay kesim: 70 + 20 + 20 = 110 m². Kontrol: 126 − 16 = 110.", [],
  rubric=["Kesim yerini ve parçaları söyler.", "Parça alanlarını doğru hesaplar.", "Toplamı m² ile yazar.", "Bir kontrol yolu verir."])

write('part-A.json')
