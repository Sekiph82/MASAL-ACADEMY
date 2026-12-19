"""Bölüm C — Meydan Mahallesi (L13–L19): iki yol, kaplama siparişi, yöntem atlası, genelleme kulesi, VAKA 3, onarım, sınav."""
from common import A, C, Lp, N, Pa, Pool, R, T, Tr, Up, W, tr, write

PE, AS, CA, ED, UN, IV = 'E_PERIMETER', 'E_ADD_SIDES', 'E_CALC', 'E_EXTRA_DATA', 'E_UNIT_NAME', 'E_INVERSE'
BC, BB, PO, OV, ES, HI, HA = 'E_BAD_CUT', 'E_BOUNDING_BOX', 'E_PIECE_ONLY', 'E_OVERLAP', 'E_ESTIMATE', 'E_HOLE_IGNORED', 'E_HOLE_ADDED'
UL, UD, UM, SL, NH, HP = 'E_UNIT_LENGTH', 'E_UNIT_DIRECTION', 'E_UNIT_MIX', 'E_SLANT_SIDE', 'E_NO_HALF', 'E_HEIGHT_PAIR'
OW, RD, SS, OE = 'E_ONE_WAY', 'E_ROUND_DOWN', 'E_STRATEGY_SCOPE', 'E_ONE_EXAMPLE'

# ============================ L13 İki Yol Masası: ekle mi, çıkar mı?
T('071', 13, 'model', '3cdefg', 'Kütüphane Avlusunda İki Yol', 'kütüphane avlusu',
  'L parselin alanını iki farklı yolla (parçala-topla, bütünden çıkar) bulup yolları karşılaştırma',
  {'p1': Lp(10, 8, 4, 5)}, [10, 8, 4, 5, 6, 3, 48, 12], 'iki_yol_masasi',
  ('order', "İki Yol Masası'nda parselin iki kopyası yan yana durur; Ayla soldakini keser (48 + 12), öğrenci sağdakine bütün parseli döşeyip eksik köşeyi geri kaldırır. İki sayaç aynı sayıda durunca masa zili çalar."),
  "Kütüphane avlusu L biçiminde: 10 m × 8 m'lik dikdörtgenin sağ üst köşesinden 4 m × 5 m eksik. Ayla birinci yolu gösterdi: soldan 6 m'de keser, 6 × 8 = 48 ve 4 × 3 = 12, toplam 60 m². İkinci yolu sen dene: bütünden eksik köşeyi çıkar. Sonra Ayla'yı iki yolu doğru karşılaştıran atölyenin kapısına yürüt.",
  ["Bütün dikdörtgenin alanını bul.", "Eksik köşeyi çıkar.", "İki yolu karşılaştır."],
  A(N('sayi', 'İkinci yol (m²)', 'order', expr='rect(10,8) - rect(4,5)', answer=60, traps=[tr(100, HA, 'rect(10,8) + rect(4,5)')]),
    N('secim', 'Karşılaştırma', 'walk', obj='atolye_kapisi', options=[
        W("Kesme yolu tek doğru yoldur; bütünden çıkarma yalnız ortasında havuz olan parklarda işe yarar.", OW, "rect(6,8) + rect(4,3) != rect(10,8) - rect(4,5)"),
        C("İki yol da 60 verdi; doğru iki yol aynı alanı verir ve birbirini doğrular.", "rect(6,8) + rect(4,3) == rect(10,8) - rect(4,5)"),
        W("Çıkarma yolunda eksik köşe eklenir: 80 + 20 = 100.", HA, "rect(10,8) + rect(4,5) == 60")])),
  "Parçala-topla: 48 + 12 = 60. Bütünden çıkar: 80 − 20 = 60. İki doğru yol aynı sonucu verir; biri ötekinin kontrolüdür.",
  ["İkinci yol: önce bütün dikdörtgen.", "Eksik köşe 4 × 5.", "80 − 20 = 60; iki yol aynı."])

T('072', 13, 'guided', '3cdefg', 'Belediye Önündeki U Meydan', 'belediye önü meydanı',
  'U parselde parçala-topla ve bütünden çıkar yollarını uygulayıp hangisinin daha kısa olduğunu değerlendirme',
  {'p1': Up(13, 7, 4, 5, 4)}, [13, 7, 4, 5, 3], 'iki_yol_masasi',
  ('cut', "Öğrenci soldaki kopyayı iki dikey çizgiden keser, sağdaki kopyaya girinti bloğunu oturtup kaldırır; masada iki yolun işlem sayıları taş taş dizilir."),
  "Belediye önündeki meydan U biçiminde: 13 m × 7 m'lik dikdörtgenin üst kenarında, soldan 4 m sonra başlayan 5 m genişliğinde, 4 m derinliğinde girinti var. Adım 1: kes. Adım 2: parçaları topla. Adım 3: bütünden girintiyi çıkar. Adım 4: hangi yolun daha kısa olduğunu seç.",
  ["Kes.", "Topla.", "Çıkar.", "Kısa yolu seç."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "İki dikey kesim (4 m ve 9 m)", 'correct': True, 'pieces': [[4, 7], [5, 3], [4, 7]]},
        {'text': "Tek dikey kesim (6 m)", 'pieces': None, 'error': BC},
        {'text': "Kollar 4 × 7, taban 13 × 3", 'pieces': [[4, 7], [13, 3], [4, 7]], 'error': OV}]),
    N('sayi', 'Parçala-topla (m²)', 'order', expr='rect(4,7) + rect(5,3) + rect(4,7)', answer=71, traps=[tr(95, OV, 'rect(4,7) + rect(13,3) + rect(4,7)')]),
    N('sayi', 'Bütünden çıkar (m²)', 'order', expr='rect(13,7) - rect(5,4)', answer=71, traps=[tr(91, HI, 'rect(13,7)')]),
    N('secim', 'Kısa yol', 'walk', obj='atolye_kapisi', options=[
        W("İki yol farklı sonuç verebilir; kısa olan değil, kesme yolu seçilir.", OW, "rect(4,7) + rect(5,3) + rect(4,7) != rect(13,7) - rect(5,4)"),
        C("Çıkarma kısa: iki çarpma bir çıkarma; kesmede üç çarpma iki toplama var.", "rect(13,7) - rect(5,4) == 71"),
        W("Kesme yolu kısadır; çünkü çıkarma yolunda girinti hem soldan hem sağdan, iki kez çıkarılmalı.", HI, "rect(13,7) - rect(5,4) - rect(5,4) == 71")])),
  "Kesme: 28 + 15 + 28 = 71. Çıkarma: 91 − 20 = 71. Sonuçlar aynı; çıkarma daha az işlem ister.",
  ["Girintinin kenarlarından kes.", "Bütün 13 × 7, girinti 5 × 4.", "71 = 71; çıkarma 3 işlem, kesme 5 işlem."])

T('073', 13, 'guided_faded', '3cdefg', 'Çeşmeli Meydan Parkı', 'çeşmeli park',
  'Havuzlu parkta çıkarma yolu ile halka biçiminde dört parçaya kesme yolunu karşılaştırma',
  {'p1': Pool(18, 10, 6, 4)}, [18, 10, 6, 4, 3], 'iki_yol_masasi',
  ('order', "Masada iki park kopyası durur: birinde çeşme bloğu bütünden kaldırılır, ötekinde çim dört şeride (üst, alt, sol, sağ) kesilir; iki sayaç aynı sayıda durur."),
  "Meydan parkı 18 m × 10 m; tam ortasında 6 m × 4 m çeşme havuzu var (havuzun üstünde ve altında 3'er m, sağında ve solunda 6'şar m çim kalıyor). Çim alanını iki yolla bul ve hangi yolu seçeceğini seç.",
  ["Bütünden çıkar.", "Dört şeride kesip topla.", "Yolunu seç."],
  A(N('sayi', 'Bütünden çıkar (m²)', 'order', expr='rect(18,10) - rect(6,4)', answer=156, traps=[tr(204, HA, 'rect(18,10) + rect(6,4)')]),
    N('sayi', 'Dört şerit (m²)', 'cut', expr='rect(18,3) + rect(18,3) + rect(6,4) + rect(6,4)', answer=156,
      traps=[tr(108, PO, 'rect(18,3) + rect(18,3)')]),
    N('secim', 'Yol seçimi', 'walk', obj='atolye_kapisi', options=[
        C("İkisi de 156; çıkarma tek adımlık, şerit yolu kontrol için iyi.", "rect(18,10) - rect(6,4) == 156"),
        W("Şerit yolunda yalnız üst ve alt şerit sayılır; 108 doğru, çıkarma yanlıştır.", PO, "rect(18,3) + rect(18,3) == 156"),
        W("Sonuçlar aynı çıktıysa ikisi de şans eseri doğrudur; yeni bir üçüncü yol gerekir.", OW, "rect(18,10) - rect(6,4) != 156")])),
  "180 − 24 = 156; 54 + 54 + 24 + 24 = 156. Çıkarma kısa, şerit yolu kontrol.",
  ["Çıkarma: bütün − çeşme.", "Şeritler: üst 18 × 3, alt 18 × 3, yanlar 6 × 4.", "İki yol 156."])

T('074', 13, 'diagnostic', '3cdefg', 'İki Yolun Çeliştiği Fiş', 'sahne arkası arsası',
  'İki yol farklı sonuç verince hatalı adımı bulup doğru sonucu seçme',
  {'p1': Lp(12, 9, 7, 4)}, [12, 9, 7, 4, 5, 80, 136, 108], 'denetim_masasi',
  ('inspect', "Masada iki sayaç farklı sayılarda durur ve kırmızı yanar; öğrenci hatalı fişe dokununca o kopyada eksik köşe geri kaldırılmak yerine üstüne bir blok daha eklenir."),
  "Sahne arkasındaki arsa L biçiminde: 12 m × 9 m'lik dikdörtgenin sağ üst köşesinden 7 m × 4 m eksik. Sarı Kask kesme yolunu, Mavi Kask çıkarma yolunu kullandı; sonuçlar farklı. Hatalı fişi bul, sonra ne yapılması gerektiğini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Ne yapılmalı?"],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Mavi Kask', error=HA, solutions=[
        {'by': 'Sarı Kask', 'value': 80, 'work': "Soldan 5 m'de kestim: 5 × 9 = 45 ve 7 × 5 = 35; 80 m²."},
        {'by': 'Mavi Kask', 'value': 136, 'work': "Bütün 12 × 9 = 108, köşe 7 × 4 = 28; 108 + 28 = 136 m²."}]),
    N('secim', 'Ne yapılmalı?', 'walk', obj='atolye_kapisi', options=[
        W("Kesme yolu her zaman güvenilir; öbür fişe bakmadan 80 kabul edilir.", OW, "A('p1') != 80"),
        C("İkisini kontrol et: 108 − 28 = 80; Mavi Kask çıkaracağı yerde eklemiş.", "rect(12,9) - rect(7,4) == 80"),
        W("İki fiş çelişince iki sonucun ortası alınır: (80 + 136) ÷ 2 = 108 m² yazılır.", OW, "A('p1') == 108")])),
  "Hatalı Mavi Kask: eksik köşeyi eklemiş. 108 − 28 = 80, kesme yoluyla aynı. Farklı sonuçta iki yol da kontrol edilir.",
  ["İki doğru yol aynı sonucu vermeli.", "Hangi fişte işlem işareti şüpheli?", "108 − 28 = 80 = 45 + 35."])

T('075', 13, 'independent', '3cdefg', 'Konser Alanının İki Hesabı', 'konser alanı',
  'L parseli iki yolla yardımsız hesaplayıp yolların tutarlılığını gerekçelendirme',
  {'p1': Lp(14, 11, 6, 5)}, [14, 11, 6, 5, 8], 'iki_yol_masasi',
  ('cut', "Öğrenci bir kopyayı keser, ötekinden eksik köşeyi kaldırır; iki sayaç aynı sayıda durursa konser sahnesi kurulur."),
  "Konser alanı L biçiminde: 14 m × 11 m'lik dikdörtgenin sağ üst köşesinden 6 m × 5 m eksik. Kesimi seç, iki yolla alanı bul ve gerekçeni seç.",
  ["Kes.", "Parçala-topla.", "Bütünden çıkar.", "Gerekçeni seç."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "14 × 6 ile 8 × 11 birlikte", 'pieces': [[14, 6], [8, 11]], 'error': OV},
        {'text': "Dikey kesim (soldan 8 m)", 'correct': True, 'pieces': [[8, 11], [6, 6]]},
        {'text': "Dikey kesim (soldan 6 m)", 'pieces': None, 'error': BC}]),
    N('sayi', 'Parçala-topla (m²)', 'order', role='sonuc', expr='rect(8,11) + rect(6,6)', answer=124, traps=[tr(88, PO, 'rect(8,11)')]),
    N('sayi', 'Bütünden çıkar (m²)', 'order', expr='rect(14,11) - rect(6,5)', answer=124, traps=[tr(184, HA, 'rect(14,11) + rect(6,5)')]),
    N('secim', 'Gerekçe', 'walk', role='gerekce', obj='atolye_kapisi', options=[
        W("İki yol farklı soruların cevabıdır, aynı çıkması tesadüftür.", OW, "rect(8,11) + rect(6,6) != rect(14,11) - rect(6,5)"),
        W("Kesme yolu 88 verir, çıkarma 124; büyük olan doğrudur.", PO, "rect(8,11) == 124"),
        C("88 + 36 = 154 − 30 = 124; aynı parseli iki yoldan ölçtüm.", "rect(8,11) + rect(6,6) == rect(14,11) - rect(6,5)")])),
  "Kesme: 88 + 36 = 124. Çıkarma: 154 − 30 = 124.", [])

T('076', 13, 'transfer', '3cdefg', 'Hastane Bahçesinin U Biçimi', 'hastane bahçesi',
  'Hastane bağlamında U biçimli bahçeyi iki yolla hesaplayıp yolları değerlendirme',
  {'p1': Up(16, 10, 5, 6, 7)}, [16, 10, 5, 6, 7, 3], 'iki_yol_masasi',
  ('cut', "Proje Masası'nda bahçe maketi iki kopya açılır; öğrenci birini yatay keser, ötekinden girinti bloğunu kaldırır."),
  "Bir hastane bahçesi U biçiminde: 16 m × 10 m'lik dikdörtgenin üst kenarında, soldan 5 m sonra başlayan 6 m genişliğinde, 7 m derinliğinde bir avlu var; avlu taş kalacak. Çim alanını iki yolla bul ve gerekçeni seç.",
  ["Kes.", "Topla.", "Bütünden çıkar.", "Gerekçeni seç."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Yatay kesim (alttan 3 m)", 'correct': True, 'pieces': [[16, 3], [5, 7], [5, 7]]},
        {'text': "Yatay kesim (alttan 7 m)", 'pieces': None, 'error': BC},
        {'text': "Kesmeden 16 × 10", 'pieces': [[16, 10]], 'error': BB}]),
    N('sayi', 'Parçala-topla (m²)', 'order', role='sonuc', expr='rect(16,3) + rect(5,7) + rect(5,7)', answer=118, traps=[tr(160, BB, 'rect(16,10)')]),
    N('sayi', 'Bütünden çıkar (m²)', 'order', expr='rect(16,10) - rect(6,7)', answer=118, traps=[tr(202, HA, 'rect(16,10) + rect(6,7)')]),
    N('secim', 'Gerekçe', 'walk', role='gerekce', obj='atolye_kapisi', options=[
        C("48 + 35 + 35 = 118 ve 160 − 42 = 118; iki yol tutuyor.", "rect(16,3) + rect(5,7) + rect(5,7) == rect(16,10) - rect(6,7)"),
        W("Yalnız kesme yolu yeterli; ikinci yolla uğraşmak yanlışı gizler.", OW, "rect(16,3) + rect(5,7) + rect(5,7) != 118"),
        W("Avlu da bahçedir; 160 m² çim alınır, iki yola gerek kalmaz.", BB, "rect(16,10) == 118")])),
  "Kesme: 48 + 35 + 35 = 118. Çıkarma: 160 − 42 = 118.", [], context='hastane')

# ============================ L14 Kaplama Siparişi: kaç kutu, kaç rulo?
T('077', 14, 'model', '3acdef', 'Festival Çiminde Rulo Hesabı', 'festival çimi',
  'Alanı rulo alanına bölüp kalan parça için yukarı yuvarlayarak rulo sayısını bulma',
  {'p1': R(6, 5)}, [6, 5, 4, 7, 8], 'kaplama_deposu',
  ('crate', "Ayla Kaplama Deposu'ndan 4 m²'lik çim rulolarını parsele açar; 7. rulodan sonra köşede 2 m² çıplak toprak kalır, 8. rulo açılınca parsel tamamen yeşerir."),
  "Festival alanı 6 m × 5 m. Çim 4 m²'lik rulolarla geliyor. Ayla: \"30 ÷ 4 = 7, kalan 2. Yedi rulo yetmez; köşe çıplak kalır. Sekiz rulo alırım.\" Alanı ve rulo sayısını yaz.",
  ["Alanı bul.", "Rulo sayısını bul."],
  A(N('alan', 'Alan (m²)', 'order', plot='p1', answer=30),
    N('sayi', 'Rulo sayısı', 'crate', expr="cdiv(A('p1'), 4)", answer=8, traps=[tr(7, RD, "A('p1') // 4")])),
  "30 m² ÷ 4 = 7 kalan 2 → 8 rulo; 7 rulo 2 m²'yi çıplak bırakır.",
  ["Önce alan.", "Alanı rulo alanına böl.", "Kalan varsa bir rulo daha: 8."],
  {RD: "7 rulo 28 m² örter; 30 m²'lik alanda 2 m² çıplak kalır. Kalan için bir rulo daha gerekir: 8."})

T('078', 14, 'guided', '3acdef', 'Kitap Fuarı Avlusunun Taşları', 'kitap fuarı avlusu',
  'Kutu sayısını önce tahmin edip sonra hesaplama ve aşağı yuvarlama hatasından kaçınma',
  {'p1': R(11, 7)}, [11, 7, 2, 30, 35, 40, 45, 38], 'kaplama_deposu',
  ('flag', "Öğrenci tahmin bayrağını kutu şeridine diker; kutular kamyondan inip avluya serilir, son kutuda bayrağın aralığı yeşil ya da kırmızı yanar."),
  "Kitap fuarı avlusu 11 m × 7 m. Taş kutularının her biri 2 m² kaplıyor. Adım 1: kutu sayısını tahmin et. Adım 2: alanı yaz. Adım 3: kutu sayısını yaz.",
  ["Tahmin et.", "Alanı yaz.", "Kutu sayısını yaz."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        W("30–35 kutu", ES, "30 <= cdiv(A('p1'), 2) <= 35"), C("35–40 kutu", "35 <= cdiv(A('p1'), 2) <= 40"),
        W("40–45 kutu", ES, "40 <= cdiv(A('p1'), 2) <= 45")]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=77),
    N('sayi', 'Kutu', 'crate', expr="cdiv(A('p1'), 2)", answer=39, traps=[tr(38, RD, "A('p1') // 2")])),
  "77 ÷ 2 = 38 kalan 1 → 39 kutu.",
  ["11 × 7 ≈ 80; 80 ÷ 2 = 40'a yakın.", "77 m² ÷ 2.", "38 kalan 1 → 39."])

T('079', 14, 'guided_faded', '1c 3acdef', 'Müze Avlusunun Desimetrekarelik Kutuları', 'müze avlusu',
  'm² ile verilen alanı kutunun birimi olan dm²ye çevirip kutu sayısını bulma',
  {'p1': R(12, 10)}, [12, 10, 50, 100, 240], 'kaplama_deposu',
  ('crate', "Öğrenci m² kartını Birim Merdiveni'nden dm²'ye indirir, sonra kutuları avluya taşır; birim çevrilmezse avluya yalnız birkaç kutu iner."),
  "Müze avlusu 12 m × 10 m. Mozaik kutularının her biri 50 dm² kaplıyor. Kaç kutu gerekir? Önce birimi seç, sonra kutu sayısını yaz.",
  ["Birimi seç.", "Kutu sayısını yaz."],
  A(N('secim', 'Birim', 'ladder', obj='birim_karosu', options=[
        C("Alanı dm²'ye çevir: 120 m² = 12000 dm².", "conv(A('p1'),'m2','dm2') == 12000"),
        W("Çevirmeden böl: 120 ÷ 50.", UM, "conv(A('p1'),'m2','dm2') == 120"),
        W("1 m² = 10 dm²: 120 m² = 1200 dm².", UL, "conv(A('p1'),'m2','dm2') == 1200")]),
    N('sayi', 'Kutu', 'crate', expr="cdiv(conv(A('p1'),'m2','dm2'), 50)", answer=240,
      traps=[tr(3, UM, "cdiv(A('p1'), 50)"), tr(24, UL, "cdiv(A('p1') * 10, 50)")])),
  "120 m² = 12000 dm²; 12000 ÷ 50 = 240 kutu.",
  ["Alan ile kutu aynı birimde olmalı.", "1 m² = 100 dm².", "12000 ÷ 50 = 240."])

T('080', 14, 'diagnostic', '3acdef', 'Sahne Zemininde Eksik Boya', 'sahne zemini',
  'Kutu sayısını aşağı yuvarlayan hatalı çözümü bulma',
  {'p1': Lp(10, 6, 4, 2)}, [10, 6, 4, 2, 5, 11, 10], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince 10 kutu boya sahneye sürülür; sahnenin bir köşesinde 2 m² boyasız kalır ve kırmızı yanıp söner."),
  "Sahne zemini L biçiminde: 10 m × 6 m'lik dikdörtgenin bir köşesinden 4 m × 2 m eksik. Bir kutu boya 5 m² boyuyor. Sarı Kask ile Mavi Kask kutu sayısını hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="cdiv(A('p1'), 5)", wrong='Sarı Kask', error=RD, solutions=[
        {'by': 'Sarı Kask', 'value': 10, 'work': "60 − 8 = 52 m²; 52 ÷ 5 = 10 kalan 2; 10 kutu."},
        {'by': 'Mavi Kask', 'value': 11, 'work': "52 m²; 52 ÷ 5 = 10 kalan 2; kalan için bir kutu daha, 11 kutu."}]),
    N('secim', 'Neden?', 'load', obj='kamyon', options=[
        W("Sarı Kask doğru; kalan 2 m² küçük olduğu için boyanmasa da olur.", RD, "cdiv(A('p1'), 5) == 10"),
        W("İkisi de yanlış; eksik köşe dahil 60 ÷ 5 = 12 kutu alınır.", BB, "cdiv(A('p1'), 5) == 12"),
        C("10 kutu 50 m² boyar; 2 m² kalır, 11. kutu gerekir.", "cdiv(A('p1'), 5) == 11")])),
  "Alan 60 − 8 = 52 m². 52 ÷ 5 = 10 kalan 2 → 11 kutu.",
  ["10 kutu kaç m² boyar?", "52 − 50 = 2 m² kalır.", "Kalan için 11. kutu."])

T('081', 14, 'independent', '3acdef', 'Çeşme Meydanının Taş Plakaları', 'çeşme meydanı',
  'Havuzlu meydanda kaplanacak alanı ve paket sayısını yardımsız bulma',
  {'p1': Pool(15, 12, 5, 4)}, [15, 12, 5, 4, 6, 20, 25, 30, 35], 'kaplama_deposu',
  ('crate', "Öğrenci tahmin bayrağını diker, paketleri meydana taşır; doğru sayıda paket açılınca meydan taşla dolar, çeşme fışkırır."),
  "Çeşme meydanı 15 m × 12 m; ortasında 5 m × 4 m çeşme havuzu var, havuzun üstü taş olmayacak. Taş plaka paketleri 6 m² kaplıyor. Tahmin et, alanı ve paket sayısını yaz, gerekçeni seç.",
  ["Tahmin et.", "Alanı yaz.", "Paket sayısını yaz.", "Gerekçeni seç."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        C("25–30 paket", "25 <= cdiv(A('p1'), 6) <= 30"), W("30–35 paket", HI, "30 < cdiv(A('p1'), 6) <= 35"),
        W("20–25 paket", ES, "20 <= cdiv(A('p1'), 6) < 25")]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=160, traps=[tr(180, HI, 'rect(15,12)')]),
    N('sayi', 'Paket', 'crate', role='sonuc', expr="cdiv(A('p1'), 6)", answer=27, traps=[tr(26, RD, "A('p1') // 6"), tr(30, HI, 'cdiv(rect(15,12), 6)')]),
    N('secim', 'Gerekçe', 'load', role='gerekce', obj='kamyon', options=[
        W("26 paket yeter; 160 ÷ 6 = 26 ve kalanı saymayız.", RD, "cdiv(A('p1'), 6) == 26"),
        C("26 paket 156 m² kaplar; kalan 4 m² için 27. paket gerekir.", "cdiv(A('p1'), 6) == 27"),
        W("Havuz da taşlanmalı; 180 ÷ 6 = 30 paket.", HI, "cdiv(A('p1'), 6) == 30")])),
  "180 − 20 = 160 m²; 160 ÷ 6 = 26 kalan 4 → 27 paket.", [])

T('082', 14, 'transfer', '3acdef', 'Stadyumun Çim Ruloları', 'stadyum çimi',
  'Stadyum bağlamında büyük bir alanın rulo sayısını hesaplayıp yukarı yuvarlamayı gerekçelendirme',
  {'p1': R(105, 68)}, [105, 68, 9, 793, 794], 'kaplama_deposu',
  ('crate', "Proje Masası'nda stadyum maketi açılır; öğrenci rulo sayısını yazınca rulolar sahaya serilir, eksik sayıda bir kale önü çıplak kalır."),
  "Bir stadyumun oyun alanı 105 m × 68 m. Çim 9 m²'lik rulolarla seriliyor. Alanı ve gereken rulo sayısını yaz, gerekçeni seç.",
  ["Alanı yaz.", "Rulo sayısını yaz.", "Gerekçeni seç."],
  A(N('alan', 'Alan (m²)', 'order', plot='p1', answer=7140, traps=[tr(346, PE, 'per(105,68)')]),
    N('sayi', 'Rulo', 'crate', role='sonuc', expr="cdiv(A('p1'), 9)", answer=794, traps=[tr(793, RD, "A('p1') // 9")]),
    N('secim', 'Gerekçe', 'load', role='gerekce', obj='kamyon', options=[
        W("793 yeter; 7140 ÷ 9 = 793 ve kalan 3 m² sayılmaz.", RD, "cdiv(A('p1'), 9) == 793"),
        W("346 rulo; sahanın çevresi kadar rulo serilir.", PE, "cdiv(A('p1'), 9) == 346"),
        C("793 rulo 7137 m² örter; 3 m² kalır, 794 rulo gerekir.", "cdiv(A('p1'), 9) == 794")])),
  "105 × 68 = 7140 m²; 7140 ÷ 9 = 793 kalan 3 → 794 rulo.", [], context='stadyum')

# ============================ L15 Yöntem Atlası: stratejiyi taşı
T('083', 15, 'model', '3egğ', 'Yöntem Atlasının İlk Sayfaları', 'yöntem atlası',
  'Öğrenilen stratejileri (parçala/çıkar, kaydır, ikiz) parsel türlerine göre sınıflayıp bir parsele uygulama',
  {'p1': Lp(9, 7, 3, 4)}, [9, 7, 3, 4], 'yontem_atlasi',
  ('place', "Ayla Yöntem Atlası'nın sayfalarını açar; öğrenci parsel kartlarını sürükleyip uygun sayfaya koyar, sayfa kartı kabul edince parsel kasabada parlar."),
  "Ayla stratejilerini Yöntem Atlası'na topluyor: \"Dikdörtgen parçalara ayrılan parseller → parçala ya da bütünden çıkar; paralelkenar → kaydır; üçgen → ikizini ekle, yarısını al.\" Parsel kartlarını sayfalara yerleştir, sonra 9 m × 7 m'lik dikdörtgenden 3 m × 4 m köşesi eksik L parselin alanını bütünden çıkararak yaz.",
  ["Kartları sayfalara yerleştir.", "L parseli bütünden çıkararak hesapla."],
  A(N('siniflama', 'Atlas sayfaları', 'place', bins=[{'id': 'dik', 'label': 'Parçala / bütünden çıkar'}, {'id': 'kay', 'label': 'Kaydır'},
                                                   {'id': 'ikiz', 'label': 'İkizini ekle, yarısını al'}],
      rule="'kay' if x == 'para' else 'ikiz' if x == 'tri' else 'dik'",
      items=[{'text': 'L biçimli parsel', 'value': 'L', 'bin': 'dik'}, {'text': 'Havuzlu park', 'value': 'pool', 'bin': 'dik'},
             {'text': 'Eğik kanal parseli', 'value': 'para', 'bin': 'kay'}, {'text': 'Üçgen bayrak parseli', 'value': 'tri', 'bin': 'ikiz'},
             {'text': 'U biçimli meydan', 'value': 'U', 'bin': 'dik'}]),
    N('sayi', 'L parsel (m²)', 'order', expr='rect(9,7) - rect(3,4)', answer=51, traps=[tr(75, HA, 'rect(9,7) + rect(3,4)')])),
  "L, U ve havuzlu parsel dikdörtgen parçalarla; paralelkenar kaydırarak; üçgen ikiziyle. L parsel: 63 − 12 = 51 m².",
  ["Parsel dikdörtgenlere bölünebiliyor mu?", "Eğikse kaydır, üçgense ikiz.", "63 − 12 = 51."])

T('084', 15, 'guided', '3egğ', 'Üçgende Ters Problem', 'üçgen çiçeklik',
  'Dikdörtgende öğrenilen eksik kenar stratejisini üçgene uyarlayarak yüksekliği bulma',
  {'p1': Tr(9, 8)}, [36, 9], 'yontem_atlasi',
  ('resize',
   "Öğrenci üçgenin tepe kazığını yukarı sürükler; ikiz üçgen hayaleti de onunla büyür ve sayaç 36'ya ulaşınca kazık kilitlenir."),
  "Üçgen çiçekliğin alanı 36 m², tabanı 9 m. Yüksekliği kaç m? Dikdörtgende \"alanı kenara böl\" stratejisini kullanmıştın. Adım 1: stratejinin üçgene nasıl taşınacağını seç. Adım 2: yüksekliği bul. Adım 3: alanı kontrol et.",
  ["Stratejiyi uyarla.", "Yüksekliği bul.", "Kontrol et."],
  A(N('secim', 'Uyarlama', 'walk', obj='atolye_kapisi', options=[
        W("Dikdörtgendeki gibi: 36 ÷ 9 = 4.", SS, "36 // 9 == 8"),
        C("Önce ikizle paralelkenar: 2 × 36 = 72, sonra 72 ÷ 9 = 8.", "2 * 36 // 9 == 8"),
        W("Alanın yarısını al: 36 ÷ 2 = 18 m.", IV, "36 // 2 == 8")]),
    N('sayi', 'Yükseklik (m)', 'resize', expr='2 * 36 // 9', answer=8, traps=[tr(4, SS, '36 // 9'), tr(18, IV, '36 // 2')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=36)),
  "Üçgen, ikiziyle 72 m²'lik paralelkenar olur: 72 ÷ 9 = 8 m. Kontrol: 9 × 8 ÷ 2 = 36.",
  ["Üçgen ile paralelkenarın ilişkisini hatırla.", "İkizli şekil 2 × 36 = 72 m².", "72 ÷ 9 = 8."])

T('085', 15, 'guided_faded', '3çegğ', 'Meydan Kahvesinin U Planı', 'meydan kahvesi',
  'Parçala-topla stratejisini yeni bir U parsele taşıyıp yolunu kendi sözleriyle anlatma',
  {'p1': Up(12, 8, 3, 5, 4)}, [12, 8, 3, 5, 4], 'yontem_atlasi',
  ('record', "Öğrenci atlastaki 'parçala-topla' sayfasını U parselin üstüne sürükler; kesim çizgileri belirir ve Mimar Defteri'nde sesli not düğmesi yanar."),
  "Meydan kahvesinin planı U biçiminde: 12 m × 8 m'lik dikdörtgenin üst kenarında, soldan 3 m sonra başlayan 5 m genişliğinde, 4 m derinliğinde bir girinti var. Alanı yaz ve L parselde öğrendiğin stratejiyi bu parsele nasıl taşıdığını anlat. Yazın yalnız bu cihazda kalır.",
  ["Alanı yaz.", "Stratejiyi nasıl taşıdığını anlat."],
  A(N('sayi', 'Alan (m²)', 'order', expr='rect(3,8) + rect(5,4) + rect(4,8)', answer=76,
      traps=[tr(96, BB, 'rect(12,8)'), tr(116, HA, 'rect(12,8) + rect(5,4)')]),
    N('yazma', 'Stratejiyi anlat', 'record', prompt="L parseldeki hangi stratejiyi kullandın, U parselde neyi değiştirdin?",
      example="L parselde bir kesim yapıp iki dikdörtgeni toplamıştım. U parselde iki kesim gerekti: 3 × 8, 5 × 4 ve 4 × 8. 24 + 20 + 32 = 76. Bütünden çıkararak kontrol ettim: 96 − 20 = 76.")),
  "3 × 8 + 5 × 4 + 4 × 8 = 24 + 20 + 32 = 76 m²; 96 − 20 = 76.",
  ["L'de bir kesim, U'da kaç kesim?", "Girintinin iki kenarından kes.", "24 + 20 + 32 = 76."],
  rubric=["Taşıdığı stratejiyi adlandırır.", "U parsel için yaptığı değişikliği (iki kesim) söyler.", "Alanı doğru hesaplar.",
          "Bir kontrol yolu verir."])

T('086', 15, 'diagnostic', '3egğ', 'Dikdörtgen Kuralını Taşıyan Fiş', 'meydan eğik otoparkı',
  'Dikdörtgen stratejisini koşulunu kontrol etmeden paralelkenara taşıyan hatalı çözümü bulma',
  {'p1': Pa(14, 9, 15)}, [14, 9, 15, 126, 210], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince atlastaki 'kenar × kenar' sayfası eğik otoparka yapıştırılır; sayfa parselin kenarından taşar ve kırmızı yanar."),
  "Eğik otopark paralelkenar: taban 14 m, eğik kenar 15 m, yükseklik 9 m. Sarı Kask ile Mavi Kask atlastan strateji taşıyıp alanı hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Sarı Kask', error=SS, solutions=[
        {'by': 'Sarı Kask', 'value': 210, 'work': "Dikdörtgende kenar × kenar yapıyorduk: 14 × 15 = 210 m²."},
        {'by': 'Mavi Kask', 'value': 126, 'work': "Kaydır sayfasını kullandım: 14 × 9 = 126 m²."}]),
    N('secim', 'Neden?', 'walk', obj='atolye_kapisi', options=[
        C("Kenar × kenar yalnız dikdörtgende; eğik kenarda kaydırıp yüksekliği kullan.", "A('p1') == rect(14,9)"),
        W("Sarı Kask doğru; dikdörtgende işleyen her strateji paralelkenarda da aynen işler.", SS, "A('p1') == 210"),
        W("İkisi de yanlış; paralelkenar üçgen gibi yarıya bölünür, 63 m².", SS, "A('p1') == 63")])),
  "Hatalı Sarı Kask: kenar × kenar kuralı dikdörtgenin koşuluna (dik köşe) bağlıdır. Paralelkenarda 14 × 9 = 126 m².",
  ["Kural hangi şekilde öğrenildi?", "Paralelkenarın köşesi dik mi?", "Kaydır: 14 × 9 = 126."])

T('087', 15, 'independent', '3egğ', 'Eksik Köşenin Derinliği', 'pastane köşe arsası',
  'Ters problem ve bütünden çıkar stratejilerini birleştirerek L parselde eksik ölçüyü bulma',
  {'p1': Lp(10, 9, 4, 5)}, [70, 10, 9, 4], 'yontem_atlasi',
  ('resize', "Öğrenci eksik köşenin kazığını aşağı sürükler; her adımda köşe 4 kare büyür, sayaç 70'e inince kazık kilitlenir."),
  "Pastanenin köşe arsası L biçiminde ve alanı 70 m². Arsayı çevreleyen dikdörtgen 10 m × 9 m; eksik köşenin genişliği 4 m. Eksik köşenin derinliği kaç m? Bul, alanı kontrol et ve hangi stratejileri birleştirdiğini seç.",
  ["Derinliği bul.", "Kontrol et.", "Gerekçeni seç."],
  A(N('sayi', 'Derinlik (m)', 'resize', role='sonuc', expr='(rect(10,9) - 70) // 4', answer=5, traps=[tr(7, SS, '70 // 10'), tr(17, IV, '70 // 4')]),
    N('alan', 'Kontrol (m²)', 'order', plot='p1', answer=70),
    N('secim', 'Gerekçe', 'walk', role='gerekce', obj='atolye_kapisi', options=[
        W("Dikdörtgen ters problemi: 70 ÷ 10 = 7 m; köşe parselin kenarıdır.", SS, "(rect(10,9) - 70) // 4 == 7"),
        C("Bütünden çıkar ile eksik köşe 90 − 70 = 20 m²; ters problemle 20 ÷ 4 = 5 m.", "(rect(10,9) - 70) // 4 == 5"),
        W("Alanı köşe genişliğine böldüm: 70 ÷ 4.", IV, "70 // 4 == 5")])),
  "Eksik köşe 90 − 70 = 20 m²; 20 ÷ 4 = 5 m. Kontrol: 90 − 4 × 5 = 70.", [])

T('088', 15, 'transfer', '3çegğ', 'Kamp Alanının Çadır Zemini', 'kamp çadır zemini',
  'Kamp bağlamında uygun stratejiyi seçip yeni bir L zemine uygulama ve gerekçesini yazma',
  {'p1': Lp(20, 15, 8, 6)}, [20, 15, 8, 6], 'yontem_atlasi',
  ('record', "Proje Masası'nda kamp alanı maketi açılır; öğrenci atlastan bir sayfa seçip maketin üstüne koyar, sonra sesli notunu kaydeder."),
  "Bir kamp alanının çadır zemini L biçiminde: 20 m × 15 m'lik dikdörtgenin bir köşesinden 8 m × 6 m'lik bölüm göl kıyısı olduğu için boş kalacak. Uygun stratejiyi seç, alanı yaz ve stratejinin bu zemine neden uyduğunu yaz. Yazın yalnız bu cihazda kalır.",
  ["Stratejiyi seç.", "Alanı yaz.", "Gerekçeni yaz."],
  A(N('secim', 'Strateji', 'walk', obj='atolye_kapisi', options=[
        W("İkizini ekleyip yarısını al: 20 × 15 ÷ 2.", SS, "rect(20,15) // 2 == A('p1')"),
        C("Bütünden eksik köşeyi çıkar: 20 × 15 − 8 × 6.", "rect(20,15) - rect(8,6) == A('p1')"),
        W("Kaydırıp dikdörtgen yap: 20 × 15.", SS, "rect(20,15) == A('p1')")]),
    N('sayi', 'Alan (m²)', 'order', role='sonuc', expr='rect(20,15) - rect(8,6)', answer=252, traps=[tr(150, SS, 'rect(20,15) // 2')]),
    N('yazma', 'Neden uyuyor?', 'record', role='gerekce', prompt="Seçtiğin strateji bu zemine neden uyuyor, öteki stratejiler neden uymuyor?",
      example="Zemin dikdörtgenden dikdörtgen bir köşe çıkınca oluşmuş; bu yüzden bütünden çıkarırım: 300 − 48 = 252. Zemin üçgen ya da eğik olmadığı için yarıya bölmek ve kaydırmak uymaz.")),
  "300 − 48 = 252 m².", [], context='kamp alanı',
  rubric=["Stratejiyi adlandırır.", "Zeminin hangi özelliğinin stratejiye uyduğunu söyler.", "En az bir uymayan stratejiyi nedeniyle eler.",
          "252 m² sonucunu yazar."])

# ============================ L16 Genelleme Kulesi
T('089', 16, 'model', '3ğh', 'Bir Kenarı İkiye Katlamak', 'kule ilk lambası',
  'Bir kenar iki katına çıkınca alanın iki katına çıktığı genellemesini örneklerle değerlendirme',
  {'p1': R(3, 5)}, [3, 5, 6, 15, 30], 'genelleme_kulesi',
  ('lamp', "Ayla parselin bir kenarını iki katına sürükler; yeni kareler eskilerin tam bir kopyası olarak yanına dizilir. Kule lambası 'her zaman' rafında yanar."),
  "Genelleme Kulesi'nde ilk kart: \"Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar.\" Ayla 3 m × 5 m'lik parselin 3 m'lik kenarını 6 m'ye sürüklüyor. Yeni alanı yaz, sonra kartı kulede doğru rafa koy.",
  ["Yeni alanı yaz.", "Kartı rafa koy."],
  A(N('sayi', 'Yeni alan (m²)', 'resize', expr='rect(6,5)', answer=30, traps=[tr(15, CA, 'rect(3,5)')]),
    N('genelleme', 'Kule rafı', 'lamp', claim='G_ONE_SIDE_DOUBLE', verdict='her_zaman')),
  "15 m² → 30 m². Bir kenar 2 kat olunca her sıradaki kare sayısı (ya da sıra sayısı) 2 kat olur; alan her zaman 2 kat.",
  ["Yeni parselde eski parselin kaç kopyası var?", "6 × 5 = 2 × (3 × 5).", "Her dikdörtgende aynı: her zaman."])

T('090', 16, 'guided', '3ğh', 'İki Kenarı Birden Katlamak', 'kule ikinci lambası',
  'İki kenar birden iki katına çıkınca alanın dört katına çıktığını görüp yanlış genellemeyi çürütme',
  {'p1': R(2, 3)}, [2, 3, 4, 6, 24], 'genelleme_kulesi',
  ('lamp', "Öğrenci iki kenarı birden iki katına sürükler; eski parselin dört kopyası belirir. Kart 'her zaman' rafına konursa lamba söner."),
  "Kulede ikinci kart: \"Dikdörtgenin iki kenarı da 2 katına çıkarsa alanı da 2 katına çıkar.\" Adım 1: 2 m × 3 m'lik parselin iki kenarını da iki katına çıkar ve yeni alanı yaz. Adım 2: kartı rafa koy. Adım 3: nedenini seç.",
  ["Yeni alanı yaz.", "Kartı rafa koy.", "Nedenini seç."],
  A(N('sayi', 'Yeni alan (m²)', 'resize', expr='rect(4,6)', answer=24, traps=[tr(12, OE, '2 * rect(2,3)')]),
    N('genelleme', 'Kule rafı', 'lamp', claim='G_BOTH_DOUBLE', verdict='hicbir_zaman'),
    N('secim', 'Neden?', 'lamp', obj='kule_lambasi', options=[
        C("İki kenar 2 kat olunca eski parselin 4 kopyası sığar; alan 4 katına çıkar.", "rect(4,6) == 4 * rect(2,3)"),
        W("İlk kartta 2 kat oluyordu; bu da kenar büyütme, o yüzden yine 2 kat.", OE, "rect(4,6) == 2 * rect(2,3)"),
        W("Bazen 2 kat, bazen 4 kat olur; hangisi olacağı parselin başlangıçtaki boyutuna bağlıdır.", OE, "rect(4,6) != 4 * rect(2,3)")])),
  "6 m² → 24 m² = 4 × 6. İki kenar 2 kat olunca alan her zaman 4 kat olur; kart 'hiçbir zaman' doğru değildir.",
  ["Yeni parsele eskisinden kaç tane sığar?", "4 × 6 = 24 = 4 × (2 × 3).", "Kart her dikdörtgende yanlış."])

T('091', 16, 'guided_faded', '3ğh', 'Bir Metre Uzatma Kartı', 'kule üçüncü lambası',
  'Bazen doğru olan bir genellemeyi karşı örnekler seçerek sınama',
  {}, [4, 1, 3, 6, 2, 5], 'genelleme_kulesi',
  ('lamp', "Öğrenci örnek parsellere dokunur; her birinde bir kenar 1 m uzar ve eklenen şerit yanar. Şerit 1 kareden uzunsa lamba kırmızı yanar."),
  "Kulede üçüncü kart: \"Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar.\" Örnek parseller (uzatılan kenar × öbür kenar): 4 × 1, 3 × 4, 6 × 1, 2 × 5. Kartı çürüten karşı örnekleri seç, kartı rafa koy ve gerekçeni seç.",
  ["Karşı örnekleri seç.", "Kartı rafa koy.", "Gerekçeni seç."],
  A(N('genelleme', 'Karşı örnekler ve raf', 'lamp', claim='G_ADD_ONE', verdict='bazen',
      pick={'from': [[4, 1], [3, 4], [6, 1], [2, 5]], 'answer': [[3, 4], [2, 5]], 'want': 'counter'}),
    N('secim', 'Gerekçe', 'lamp', obj='kule_lambasi', options=[
        W("4 × 1 ve 6 × 1'de doğru çıktı; demek ki her zaman doğru.", OE, "rect(4,4) - rect(3,4) == 1"),
        C("Eklenen şerit öbür kenar kadar kare taşır; öbür kenar 1 değilse artış 1 m² olmaz.", "rect(4,4) - rect(3,4) == 4"),
        W("Hiçbir zaman doğru değil; uzatınca alan hep 2 katına çıkar.", OE, "rect(5,1) - rect(4,1) != 1")])),
  "Artış öbür kenar kadardır: 4 × 1 ve 6 × 1'de 1 m², 3 × 4'te 4 m², 2 × 5'te 5 m². Kart bazen doğrudur.",
  ["Eklenen şeritte kaç kare var?", "Şerit, öbür kenar uzunluğundadır.", "3 × 4 → 4 × 4: 4 m² artar."])

T('092', 16, 'diagnostic', '2c 3ğh', 'Paralelkenarda Kenar Çarpımı Kartı', 'kule dördüncü lambası',
  'Dikdörtgen örneklerinden paralelkenara aşırı genelleme yapan hatalı çözümü bulma',
  {'p1': Pa(8, 6, 10)}, [8, 6, 10, 48, 80], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince kart 'her zaman' rafına konur; kule bir eğik parselin üstüne ışık tutar ve 80 karelik ışık parselden taşar."),
  "Kart: \"Bir paralelkenarın alanı, iki komşu kenarının çarpımıdır.\" Sarı Kask iki dikdörtgende denedi ve kartı doğru buldu; 8 m tabanlı, 10 m eğik kenarlı, 6 m yüksekliğindeki parselin alanını 8 × 10 = 80 yazdı. Mavi Kask 48 yazdı. Hatalı fişi bul, sonra kartı rafa koy.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Kartı rafa koy."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Sarı Kask', error=OE, solutions=[
        {'by': 'Sarı Kask', 'value': 80, 'work': "İki dikdörtgende kenar × kenar tuttu; bu parselde de 8 × 10 = 80 m²."},
        {'by': 'Mavi Kask', 'value': 48, 'work': "Kaydırdım; yükseklik 6: 8 × 6 = 48 m²."}]),
    N('genelleme', 'Kule rafı', 'lamp', claim='G_PARA_SIDES', verdict='bazen')),
  "Hatalı Sarı Kask: iki dikdörtgen örneği yetmez. Eğik paralelkenarda 8 × 6 = 48 ≠ 80. Kart yalnız dikdörtgen olan paralelkenarlarda doğrudur: bazen.",
  ["Sarı Kask kaç örnek denedi, hangi tür?", "Eğik parselde yükseklik eğik kenara eşit mi?", "48 ≠ 80 → kart bazen doğru."])

T('093', 16, 'independent', '2c 3ğh', 'Üçgende İki Kenar Kartı', 'kule beşinci lambası',
  'Bir genellemenin hangi örneklerde doğru olduğunu yardımsız seçip geçerliliğini değerlendirme',
  {}, [12, 5, 6, 4, 8, 3], 'genelleme_kulesi',
  ('lamp', "Öğrenci dört üçgen kartına dokunur; kule her üçgenin ikizini ekleyip yarısını alır ve kartın sonucuyla karşılaştırır, tutanlarda yeşil yanar."),
  "Kart: \"Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır.\" Örnek üçgenler (taban, yükseklik, öbür kenar): 12, 5, 5 · 6, 4, 5 · 8, 6, 6 · 8, 3, 5. Kartın tuttuğu örnekleri seç, kartı rafa koy ve gerekçeni seç.",
  ["Kartın tuttuğu örnekleri seç.", "Kartı rafa koy.", "Gerekçeni seç."],
  A(N('genelleme', 'Tutan örnekler ve raf', 'lamp', role='sonuc', claim='G_TRI_SIDES', verdict='bazen',
      pick={'from': [[12, 5, 5], [6, 4, 5], [8, 6, 6], [8, 3, 5]], 'answer': [[12, 5, 5], [8, 6, 6]], 'want': 'support'}),
    N('secim', 'Gerekçe', 'lamp', role='gerekce', obj='kule_lambasi', options=[
        W("İlk örnekte tuttuğu için kart her üçgende doğrudur.", OE, "tri(6,4) == 6 * 5 // 2"),
        C("Yalnız dik üçgenlerde öbür kenar yüksekliktir; 6, 4, 5'te 12 ≠ 15.", "tri(6,4) != 6 * 5 // 2"),
        W("Kart hiçbir üçgende tutmaz; üçgenin alanı hep taban × yüksekliktir.", NH, "tri(12,5) != 12 * 5 // 2")])),
  "12, 5, 5 ve 8, 6, 6 dik üçgenlerde öbür kenar yüksekliktir; kart tutar. 6, 4, 5'te 12 ≠ 15; 8, 3, 5'te 12 ≠ 20. Kart bazen doğru.", [])

T('094', 16, 'transfer', '3ğh', 'Alan Kenarlardan Büyük mü?', 'kareli kâğıt dikdörtgenleri',
  'Matematik bağlamında bir alan genellemesini kareli kâğıtta karşı örneklerle değerlendirme',
  {}, [1, 7, 3, 2, 5, 4], 'genelleme_kulesi',
  ('lamp', "Proje Masası'nda kareli kâğıt maketi açılır; öğrenci dikdörtgenleri çizer, alan ve kenar toplamı yan yana yazılır, büyük olanın lambası yanar."),
  "Bir arkadaşın şunu söylüyor: \"Bir dikdörtgenin alanının sayı değeri, iki kenar uzunluğunun toplamından her zaman büyüktür.\" Kareli kâğıtta şu dikdörtgenleri dene: 1 × 7, 3 × 3, 2 × 2, 5 × 4. Karşı örnekleri seç, söylenen genellemeyi değerlendir ve gerekçeni seç.",
  ["Karşı örnekleri seç.", "Genellemeyi değerlendir.", "Gerekçeni seç."],
  A(N('genelleme', 'Karşı örnekler', 'lamp', role='sonuc', claim='G_AREA_GT_SIDES', verdict='bazen',
      pick={'from': [[1, 7], [3, 3], [2, 2], [5, 4]], 'answer': [[1, 7], [2, 2]], 'want': 'counter'}),
    N('secim', 'Gerekçe', 'lamp', role='gerekce', obj='kule_lambasi', options=[
        W("5 × 4'te 20 > 9 çıktı; büyük bir örnek genellemeyi kanıtlar.", OE, "rect(1,7) > 1 + 7"),
        W("Hiçbir dikdörtgende doğru değil; alan hep kenar toplamından küçüktür.", OE, "rect(5,4) < 5 + 4"),
        C("1 × 7'de 7 < 8, 2 × 2'de 4 = 4; tek karşı örnek 'her zaman'ı çürütür.", "rect(1,7) < 1 + 7 and rect(2,2) == 2 + 2")])),
  "1 × 7: 7 < 8; 2 × 2: 4 = 4 → karşı örnek. 3 × 3: 9 > 6; 5 × 4: 20 > 9. Genelleme bazen doğru.", [], context='matematik')

# ============================ L17 VAKA 3 — Kasaba Festivali Meydanı
T('095', 17, 'case', '3cdefg', 'Festival Sahnesinin Zemini', 'festival sahnesi',
  'L sahneyi tahmin, kesim ve ikinci yolla kontrol ederek hesaplama',
  {'p1': Lp(16, 12, 6, 7)}, [16, 12, 6, 7, 10, 5, 140, 160, 180], 'iki_yol_masasi',
  ('cut', "Festival sabahı: öğrenci bayrağını diker, sahneyi keser, ikinci kopyadan köşeyi kaldırır; iki sayaç aynı sayıda durunca sahne ışıkları yanar."),
  "Festival günü, sabah: sahne L biçiminde; 16 m × 12 m'lik dikdörtgenin sağ üst köşesinden 6 m × 7 m eksik. Tahmin et, kes, iki yolla alanı bul ve gerekçeni seç.",
  ["Tahmin et.", "Kes.", "İki yolla hesapla.", "Gerekçeni seç."],
  A(N('secim', 'Tahmin', 'flag', obj='olcum_seridi', options=[
        W("160–180 m²", ES, "160 <= A('p1') <= 180"), C("140–160 m²", "140 <= A('p1') <= 160"), W("180–200 m²", BB, "180 <= A('p1') <= 200")]),
    N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Dikey kesim (soldan 10 m)", 'correct': True, 'pieces': [[10, 12], [6, 5]]},
        {'text': "16 × 5 ile 10 × 12 birlikte", 'pieces': [[16, 5], [10, 12]], 'error': OV},
        {'text': "Dikey kesim (soldan 6 m)", 'pieces': None, 'error': BC}]),
    N('sayi', 'Parçala-topla (m²)', 'order', role='sonuc', expr='rect(10,12) + rect(6,5)', answer=150, traps=[tr(120, PO, 'rect(10,12)')]),
    N('sayi', 'Bütünden çıkar (m²)', 'order', expr='rect(16,12) - rect(6,7)', answer=150, traps=[tr(234, HA, 'rect(16,12) + rect(6,7)')]),
    N('secim', 'Gerekçe', 'walk', role='gerekce', obj='atolye_kapisi', options=[
        C("120 + 30 = 150 = 192 − 42; tahmin aralığında.", "rect(10,12) + rect(6,5) == rect(16,12) - rect(6,7) == 150"),
        W("Kesme yolu yeterli; ikinci yolla aynı çıkması şanstır.", OW, "rect(10,12) + rect(6,5) != 150"),
        W("Sahne 192 m²; eksik köşe de sahneye dahildir.", BB, "rect(16,12) == 150")])),
  "10 × 12 + 6 × 5 = 150; 192 − 42 = 150.", [])

T('096', 17, 'case', '1c 3a', 'Festival Çayırının Rulo Siparişi', 'festival çayırı',
  'Havuzlu çayırın alanını rulonun birimine çevirip rulo sayısını bulma',
  {'p1': Pool(20, 14, 8, 6)}, [20, 14, 8, 6, 2500, 100], 'kaplama_deposu',
  ('crate', "Festival öğlesi: öğrenci alan kartını dm² basamağına indirir, ruloları çayıra taşır; eksik sayıda gölet kenarında toprak görünür."),
  "Festival günü, öğle: çayır 20 m × 14 m; ortasında 8 m × 6 m gölet var. Çim ruloları 2500 dm² kaplıyor. Kaç rulo gerekir? Gerekçeni seç.",
  ["Çim alanını bul.", "Rulo sayısını bul.", "Gerekçeni seç."],
  A(N('alan', 'Çim (m²)', 'order', plot='p1', answer=232, traps=[tr(280, HI, 'rect(20,14)')]),
    N('sayi', 'Rulo', 'crate', role='sonuc', expr="cdiv(conv(A('p1'),'m2','dm2'), 2500)", answer=10,
      traps=[tr(9, RD, "conv(A('p1'),'m2','dm2') // 2500"), tr(1, UM, "cdiv(A('p1'), 2500)")]),
    N('secim', 'Gerekçe', 'ladder', role='gerekce', obj='birim_karosu', options=[
        W("232 ÷ 2500 birden küçük; 1 rulo yeter.", UM, "cdiv(A('p1'), 2500) == 10"),
        C("232 m² = 23200 dm²; 23200 ÷ 2500 = 9 kalan 700, 10 rulo.", "cdiv(conv(A('p1'),'m2','dm2'), 2500) == 10"),
        W("23200 ÷ 2500 = 9; kalan küçük, 9 rulo.", RD, "conv(A('p1'),'m2','dm2') // 2500 == 10")])),
  "280 − 48 = 232 m² = 23200 dm²; 23200 ÷ 2500 = 9 kalan 700 → 10 rulo.", [])

T('097', 17, 'case', '2b 3e', 'Festival Bayraklarının Üçgen Alanı', 'festival bayrak alanı',
  'Üçgen bayrak alanını ikiz yöntemiyle bulma',
  {'p1': Tr(24, 5, [13, 13])}, [24, 5, 13], 'ikiz_ucgen',
  ('twin', "Festival ikindisi: öğrenci ikizi ekler; doğru siparişte üçgen alan renkli kumaşla kaplanır, bayraklar dalgalanır."),
  "Festival günü, ikindi: bayrak direklerinin önündeki üçgen alanın tabanı 24 m, eğik kenarları 13'er m, yüksekliği 5 m. İkizi ekle, alanı yaz ve gerekçeni seç.",
  ["İkizi ekle.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('ikiz', 'İkiz', 'twin', plot='p1', answer=[24, 5]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=60, traps=[tr(120, NH, 'para(24,5)'), tr(156, SL, 'tri(24,13)')]),
    N('secim', 'Gerekçe', 'twin', role='gerekce', obj='parsel', options=[
        W("Eğik kenar 13 ile 24 × 13 ÷ 2 = 156 m².", SL, "A('p1') == tri(24,13)"),
        C("İkizle 24 × 5 = 120; üçgen yarısı, 60 m².", "A('p1') == para(24,5) // 2"),
        W("İkizle oluşan şeklin tamamı alınır: 120 m².", NH, "A('p1') == para(24,5)")])),
  "24 × 5 ÷ 2 = 60 m².", [])

T('098', 17, 'case', '3ğh', 'Festival Kulesinde Yarım Yükseklik', 'festival kulesi',
  'Üçgen alanına ilişkin bir genellemeyi örnekle sınayıp geçerliliğini değerlendirme',
  {'p1': Tr(10, 8)}, [10, 8, 4, 40, 20], 'genelleme_kulesi',
  ('lamp', "Festival akşamı: öğrenci üçgen bayrağın tepesini yarıya indirir; ikiz hayaleti de yarıya iner, kule lambası rafta yanar."),
  "Festival günü, akşam: kulede kart: \"Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner.\" 10 m tabanlı, 8 m yüksekliğindeki bayrağın yüksekliğini 4 m'ye indir; yeni alanı yaz, kartı rafa koy ve gerekçeni seç.",
  ["Yeni alanı yaz.", "Kartı rafa koy.", "Gerekçeni seç."],
  A(N('sayi', 'Yeni alan (m²)', 'resize', role='sonuc', expr='tri(10,4)', answer=20, traps=[tr(40, OE, "A('p1')")]),
    N('genelleme', 'Kule rafı', 'lamp', claim='G_TRI_HALF_HEIGHT', verdict='her_zaman'),
    N('secim', 'Gerekçe', 'lamp', role='gerekce', obj='kule_lambasi', options=[
        W("Bu örnekte tuttu; başka üçgende tutmayabilir, kart bazen doğrudur.", OE, "tri(10,4) * 2 != tri(10,8)"),
        C("Taban × yükseklik ÷ 2'de yükseklik yarıya inince çarpım da yarıya iner; her üçgende.", "tri(10,4) * 2 == tri(10,8)"),
        W("Yükseklik yarıya inince taban da kısalır; alan dörtte birine iner.", OE, "tri(10,4) * 4 == tri(10,8)")])),
  "40 m² → 20 m². Taban aynıyken alan yükseklikle orantılı: kart her zaman doğru.", [])

T('099', 17, 'case', '3bç', 'Festival Otoparkının Planı', 'festival otoparkı',
  'Otopark problemini bileşenler arası ilişkiyle çözüp kendi sözleriyle anlatma',
  {'p1': R(25, 16)}, [25, 16, 2], 'siparis_defteri',
  ('record', "Gün sonu: öğrenci otopark planını sipariş defterine yazar, asfalt serilir; sesli notu Mimar Defteri'ne kaydedilir."),
  "Festival günü, gün sonu: otopark 25 m × 16 m; araç başına 2 m'lik kaldırım boşluğu bilgisi de fişte yazıyor. Asfalt alanını yaz ve problemi kendi sözlerinle anlat: hangi ölçüler arasında hangi ilişkiyi kurdun, hangi bilgiyi neden kullanmadın? Yazın yalnız bu cihazda kalır.",
  ["Asfalt alanını yaz.", "Problemi kendi sözlerinle anlat."],
  A(N('alan', 'Asfalt (m²)', 'order', role='sonuc', plot='p1', answer=400, traps=[tr(82, PE, 'per(25,16)'), tr(800, ED, 'rect(25,16) * 2')]),
    N('yazma', 'Kendi sözlerinle', 'record', role='gerekce', prompt="Hangi ölçüler arasında hangi ilişkiyi kurdun, hangi bilgiyi neden kullanmadın?",
      example="Asfalt otoparkın zeminini kaplar. Alan = uzun kenar × kısa kenar: 25 × 16 = 400 m². Kaldırım boşluğu zeminin ölçüsünü değiştirmediği için kullanmadım.")),
  "25 × 16 = 400 m².", [],
  rubric=["Alan ile iki kenar arasındaki ilişkiyi yazar.", "Gereksiz bilgiyi nedeniyle ayırır.", "400 m² sonucunu birimle yazar.",
          "Açıklaması bir arkadaşın anlayacağı açıklıktadır."])

# ============================ L18 Onarım Atölyesi
T('100', 18, 'repair', '2a 3ac', 'Onarım: Çevre mi Alan mı?', 'onarım çevre alan',
  'Alanı çevre ya da kenar toplamıyla karıştırma hatasını sıra döşeyerek onarma',
  {'p1': R(13, 5)}, [13, 5], 'doseme_arabasi',
  ('lay_rows', "Onarım Atölyesi'nde parsel yeniden açılır; öğrenci sıraları döşerken kenara dizilen çit ile içi dolduran çim iki ayrı renkte görünür."),
  "Onarım: 13 m × 5 m'lik parseli sırayla döşe. Sonra üç yanlış sipariş fişinden hangisinin neden yanlış olduğunu gör ve doğru alanı yaz.",
  ["Sıraları döşe.", "Doğru alanı yaz."],
  A(N('doseme', 'Sıraları döşe', 'lay_rows', plot='p1', rows=5, perRow=13, answer=65),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=65, traps=[tr(36, PE, 'per(13,5)'), tr(18, AS, '13 + 5'), tr(52, CA)])),
  "5 sıra × 13 = 65 m². 36 çevre, 18 kenar toplamı, 52 eksik sıra.",
  ["Kenara dizilen çit mi, içi dolduran çim mi?", "Sıra sayısı × sıradaki kare.", "5 × 13 = 65."],
  {CA: "52, 4 sıra × 13'tür; parselde 5 sıra var."})

T('101', 18, 'repair', '1abc 3a', 'Onarım: Birim Basamakları', 'onarım birim basamakları',
  'Alan birimi dönüşümünde 10 kat, ters yön ve karışık birim hatalarını onarma',
  {}, [8, 300, 100], 'birim_merdiveni',
  ('ladder', "Onarım merdiveninde kart her basamakta 10 × 10'luk karo ızgarasıyla gösterilir; yanlış yönde taşınan kart kırmızı yanar."),
  "Onarım: Bir duvar panosu 8 dm², yanına eklenecek parça 300 cm². Önce 8 dm²'yi cm²'ye çevir, sonra toplam alanı cm² olarak yaz.",
  ["8 dm²'yi cm²'ye çevir.", "Toplamı yaz."],
  A(N('donusum', '8 dm² (cm²)', 'ladder', value=8, **{'from': 'dm²'}, to='cm²', answer=800, traps=[tr(80, UL, '8 * 10')]),
    N('sayi', 'Toplam (cm²)', 'ladder', expr="conv(8,'dm2','cm2') + 300", answer=1100, traps=[tr(308, UM, '8 + 300'), tr(11, UD)])),
  "8 dm² = 800 cm²; 800 + 300 = 1100 cm².",
  ["1 dm² = 10 × 10 cm².", "dm² → cm²: × 100.", "800 + 300 = 1100."],
  {UD: "11, cm²'yi dm²'ye çevirmektir (1100 ÷ 100). Soru cm² istiyor."})

T('102', 18, 'repair', '3acde', 'Onarım: Doğru Kesim', 'onarım kesim',
  'Dikdörtgen bırakmayan kesim, bütün dikdörtgen ve tek parça hatalarını onarma',
  {'p1': Lp(13, 8, 5, 3)}, [13, 8, 5, 3], 'kesme_bandi',
  ('cut', "Onarım bandında her kesim çizgisine dokununca oluşacak parçalar önizlenir; L kalan parça titrer, dikdörtgenler sabit durur."),
  "Onarım: 13 m × 8 m'lik dikdörtgenin sağ üst köşesinden 5 m × 3 m eksik bir parsel. Kesimi seç ve alanı yaz.",
  ["Kesimi seç.", "Alanı yaz."],
  A(N('kesim', 'Kesim', 'cut', obj='kesim_cizgisi', plot='p1', options=[
        {'text': "Dikey kesim (soldan 5 m)", 'pieces': None, 'error': BC},
        {'text': "Kesmeden 13 × 8", 'pieces': [[13, 8]], 'error': BB},
        {'text': "Yatay kesim (alttan 5 m)", 'correct': True, 'pieces': [[13, 5], [8, 3]]}]),
    N('sayi', 'Alan (m²)', 'order', expr='rect(13,5) + rect(8,3)', answer=89, traps=[tr(104, BB, 'rect(13,8)'), tr(65, PO, 'rect(13,5)')])),
  "Alttan 5 m'de yatay kesim: 65 + 24 = 89 m².",
  ["Her parça dikdörtgen olmalı.", "Eksik köşenin alt kenarı alttan 5 m'de.", "65 + 24 = 89."])

T('103', 18, 'repair', '2bc 3ce', 'Onarım: Doğru Yükseklik', 'onarım yükseklik',
  'Eğik kenarı yükseklik sanma, yarıya bölmeyi unutma ve yanlış taban–yükseklik eşleştirme hatalarını onarma',
  {'p1': Tr(30, 8, [17, 17])}, [30, 8, 17], 'ikiz_ucgen',
  ('stake', "Onarım kazığı tepeden tabana iner; kazık eğik kenara yaslanınca sarı, tabana dik olunca yeşil yanar. İkiz ekleyince paralelkenar belirir."),
  "Onarım: üçgen parselin tabanı 30 m, eğik kenarları 17'şer m, tepeden tabana yüksekliği 8 m. Doğru kazığı seç, ikizi ekle ve alanı yaz.",
  ["Kazığı seç.", "İkizi ekle.", "Alanı yaz."],
  A(N('secim', 'Kazık', 'stake', obj='yukseklik_kazigi', options=[
        W("17 m'lik eğik kenar", SL, "tri(30,17) == A('p1')"), C("Tabana dik 8 m", "tri(30,8) == A('p1')"),
        W("Eğik kenara dik kazık, 30 m'lik tabanla", HP, "False")]),
    N('ikiz', 'İkiz', 'twin', plot='p1', answer=[30, 8]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=120, traps=[tr(240, NH, 'para(30,8)'), tr(255, SL, 'tri(30,17)')])),
  "30 × 8 ÷ 2 = 120 m².",
  ["Yükseklik tabana dik.", "İkizle paralelkenar 30 × 8.", "240 ÷ 2 = 120."])

T('104', 18, 'repair', '3acdef', 'Onarım: Havuz ve Son Kutu', 'onarım havuz kutu',
  'Havuzu yok sayma/ekleme ve kutu sayısını aşağı yuvarlama hatalarını onarma',
  {'p1': Pool(14, 9, 4, 5)}, [14, 9, 4, 5, 26, 27], 'kaplama_deposu',
  ('crate', "Onarım deposunda havuz bloğu parka iner, çim altında kalan kareler silinir; kutular serilirken son kutu çıplak köşeyi kapatır."),
  "Onarım: park 14 m × 9 m; ortasında 4 m × 5 m havuz var. Çim kutuları 4 m² kaplıyor. Çim alanını ve kutu sayısını yaz.",
  ["Çim alanını yaz.", "Kutu sayısını yaz."],
  A(N('alan', 'Çim (m²)', 'order', plot='p1', answer=106, traps=[tr(126, HI, 'rect(14,9)'), tr(146, HA, 'rect(14,9) + rect(4,5)')]),
    N('sayi', 'Kutu', 'crate', expr="cdiv(rect(14,9) - rect(4,5), 4)", answer=27, traps=[tr(26, RD, "(rect(14,9) - rect(4,5)) // 4")])),
  "126 − 20 = 106 m²; 106 ÷ 4 = 26 kalan 2 → 27 kutu.",
  ["Havuzun altı çim olmaz.", "106 ÷ 4 kaç, kalan kaç?", "26 kalan 2 → 27 kutu."])

T('105', 18, 'repair', '2a 3abceğh', 'Onarım: Ters Problem ve Strateji', 'onarım ters strateji',
  'Eksik kenar, gereksiz veri, birim yazımı, strateji kapsamı, tek örnekten genelleme ve tek yol hatalarını onarma',
  {'p1': R(11, 9)}, [99, 11, 3], 'ters_parsel',
  ('resize', "Onarım kazığı sürüklenir; her sırada 11 kare eklenir, 99'da kilitlenir. Mimar notları panoda tek tek yanar."),
  "Onarım: 99 m²'lik dikdörtgen bahçenin bir kenarı 11 m; fişte bahçe duvarının yüksekliği (3 m) de yazıyor. Eksik kenarı bul, kamyona doğru yükü yükle ve bir arkadaşının notunu değerlendir: \"9 × 11 = 99 tuttu, demek ki her parselde eksik kenar alan ÷ kenardır; üçgende de.\"",
  ["Eksik kenarı bul.", "Kamyona doğru yükü yükle.", "Notu değerlendir."],
  A(N('sayi', 'Eksik kenar (m)', 'resize', expr='99 // 11', answer=9, traps=[tr(88, IV, '99 - 11'), tr(33, ED, '99 // 3')]),
    N('secim', 'Sipariş satırı', 'load', obj='kamyon', options=[
        W("Çim: 99 m", UN, "False"), C("Çim: 99 m²", "rect(11,9) == 99"), W("Çim: 297 m²", ED, "rect(11,9) * 3 == 99")]),
    N('secim', 'Notu değerlendir', 'lamp', obj='kule_lambasi', options=[
        W("Not doğru; bir örnekte tutan kural her şekilde tutar.", OE, "99 // 11 != 9"),
        C("Dikdörtgende doğru; üçgende önce alanı 2 ile çarpmak gerekir, kural taşınırken uyarlanır.", "rect(11,9) == 99"),
        W("Not doğru ama kontrol için başka yol denemek gereksiz; tek yol yeter.", OW, "rect(11,9) != 99"),
        W("Üçgende de aynen alan ÷ taban yapılır; yarım alma gerekmez.", SS, "rect(11,9) == 100")])),
  "99 ÷ 11 = 9 m; sipariş 99 m². Kural dikdörtgende işler; üçgende 2 × alan ÷ taban olur.",
  ["Eksik kenar = alan ÷ bilinen kenar.", "Duvar yüksekliği zemini değiştirmez.", "Üçgende ikizle önce 2 × alan."])

# ============================ L19 Bağımsız Akademik Sınav (sade ekran, oyun dekoru yok)
E = dict(context='okul')
T('106', 19, 'exam', '2a 3a', 'Sınav: Okul Bahçesinin Çimi', 'sınav okul bahçesi',
  'Dikdörtgen alanı ile çevreyi ayırarak alanı hesaplama',
  {'p1': R(14, 9)}, [14, 9, 46], 'sinav_sayfasi', None,
  "Bir okul bahçesi 14 m × 9 m boyutlarında dikdörtgendir. Bahçenin çevresi 46 m'dir. Bahçenin tamamına çim ekilecektir. Kaç m² çim gerekir? Sonra çözümünü açıklayan ifadeyi seç.",
  ["Alanı hesapla.", "Açıklamayı seç."],
  A(N('alan', 'Çim (m²)', role='sonuc', plot='p1', answer=126, traps=[tr(46, PE, 'per(14,9)'), tr(23, AS, '14 + 9')]),
    N('secim', 'Açıklama', role='gerekce', options=[
        W("Çim bahçenin kenarına ekildiği için çevre kullanılır.", PE, "per(14,9) == 126"),
        C("Çim yüzeyi kaplar; alan 9 × 14 = 126 m².", "rect(14,9) == 126"),
        W("Alan bulmak için uzun ve kısa kenar toplanır.", AS, "14 + 9 == 126")])),
  "14 × 9 = 126 m². 46 m çevredir, çim alanı için kullanılmaz.", [], **E)

T('107', 19, 'exam', '1ab', 'Sınav: Metrekareden Santimetrekareye', 'sınav pano kumaşı',
  'm² ile cm² arasındaki ilişkiyi uzunluk ilişkisinden çıkararak dönüştürme',
  {}, [5, 100], 'sinav_sayfasi', None,
  "Bir sınıf panosu 5 m²'dir. Pano kumaşı cm² ile satılmaktadır. Pano kaç cm²'dir? Sonra 1 m²'nin neden 10000 cm² olduğunu açıklayan ifadeyi seç.",
  ["Dönüştür.", "Açıklamayı seç."],
  A(N('donusum', 'Pano (cm²)', role='sonuc', value=5, **{'from': 'm²'}, to='cm²', answer=50000, traps=[tr(500, UL, '5 * 100'), tr(5000, UL, '5 * 1000')]),
    N('secim', 'Açıklama', role='gerekce', options=[
        W("1 m = 100 cm olduğundan 1 m² = 100 cm².", UL, "conv(1,'m2','cm2') == 100"),
        W("1 m² = 1000 cm²; çünkü metre ile santimetre arasında üç basamak vardır.", UL, "conv(1,'m2','cm2') == 1000"),
        C("1 m² kenarı 100 cm olan karedir: 100 × 100 = 10000 cm².", "conv(1,'m2','cm2') == 10000")])),
  "1 m² = 100 cm × 100 cm = 10000 cm²; 5 m² = 50000 cm².", [], **E)

T('108', 19, 'exam', '1c', 'Sınav: İki Arazinin Toplamı', 'sınav köy arazisi',
  'km² ve m² ile verilen alanları aynı birime çevirip toplama',
  {}, [4, 250000], 'sinav_sayfasi', None,
  "Bir köyün ormanlık alanı 4 km², meyve bahçeleri ise 250000 m²'dir. İkisinin toplam alanı kaç m²'dir? Sonra yaptığın işlemi açıklayan ifadeyi seç.",
  ["Toplamı bul.", "Açıklamayı seç."],
  A(N('sayi', 'Toplam (m²)', role='sonuc', expr="conv(4,'km2','m2') + 250000", answer=4250000,
      traps=[tr(250004, UM, '4 + 250000'), tr(254000, UL, '4 * 1000 + 250000')]),
    N('secim', 'Açıklama', role='gerekce', options=[
        C("4 km² = 4000000 m²; sonra 250000 m² eklenir.", "conv(4,'km2','m2') == 4000000"),
        W("4 km² = 4000 m²; çünkü 1 km = 1000 m.", UL, "conv(4,'km2','m2') == 4000"),
        W("Sayılar doğrudan toplanır, birim sonra yazılır.", UM, "conv(4,'km2','m2') == 4")])),
  "4 km² = 4000000 m²; 4000000 + 250000 = 4250000 m².", [], context='harita')

T('109', 19, 'exam', '2ab', 'Sınav: Paralelkenarın Alanı', 'sınav paralelkenar arsa',
  'Paralelkenarın alanını dikdörtgen alan bağıntısından çıkarıp hesaplama',
  {'p1': Pa(18, 8, 10)}, [18, 8, 10], 'sinav_sayfasi', None,
  "Paralelkenar biçimindeki bir arsanın tabanı 18 m, eğik kenarı 10 m ve tabana ait yüksekliği 8 m'dir. Arsanın alanı kaç m²'dir? Sonra paralelkenarın alanının neden böyle hesaplandığını açıklayan ifadeyi seç.",
  ["Alanı hesapla.", "Açıklamayı seç."],
  A(N('alan', 'Alan (m²)', role='sonuc', plot='p1', answer=144, traps=[tr(180, SL, 'rect(18,10)'), tr(72, NH, 'tri(18,8)')]),
    N('secim', 'Açıklama', role='gerekce', options=[
        W("Paralelkenar iki komşu kenarın çarpımıdır.", SL, "A('p1') == rect(18,10)"),
        C("Bir ucu kesilip öbür uca taşınınca 18 × 8 dikdörtgen olur.", "A('p1') == rect(18,8)"),
        W("Paralelkenar, aynı taban ve yükseklikli dikdörtgenin yarısıdır.", NH, "A('p1') == tri(18,8)")])),
  "18 × 8 = 144 m².", [], context='tarla')

T('110', 19, 'exam', '2bc', 'Sınav: Üçgenin Alanı ve Yeni Örnek', 'sınav üçgen pano',
  'Üçgenin alanını bulma ve üçgen–paralelkenar ilişkisini başka örnekte değerlendirme',
  {'p1': Tr(16, 15, [17, 17])}, [16, 15, 17, 10, 6, 30, 60, 8, 40], 'sinav_sayfasi', None,
  "Bir sergi salonundaki üçgen duvar panosunun tabanı 16 m, eş kenarları 17'şer m, tabana ait yüksekliği 15 m'dir. Panonun alanı kaç m²'dir? Sonra \"Üçgenin alanı, aynı taban ve yükseklikli paralelkenarın alanının yarısıdır.\" çıkarımını başka bir örnek için değerlendiren ifadeyi seç.",
  ["Alanı hesapla.", "Çıkarımı değerlendir."],
  A(N('alan', 'Alan (m²)', role='sonuc', plot='p1', answer=120, traps=[tr(240, NH, 'para(16,15)'), tr(136, SL, 'tri(16,17)')]),
    N('secim', 'Değerlendirme', role='gerekce', options=[
        C("10 m tabanlı, 6 m yükseklikli üçgen 30 m²; paralelkenar 60 m². Çıkarım tutar.", "tri(10,6) * 2 == para(10,6)"),
        W("Çıkarım yalnız eşkenar üçgenlerde tutar; 10 ile 6'lık üçgende üçgen 60 m² olur.", NH, "tri(10,6) == para(10,6)"),
        W("Çıkarım yanlış; üçgenin alanı eğik kenarla bulunur, 10 × 8 ÷ 2 = 40 m² olur.", SL, "tri(10,6) == 40")])),
  "16 × 15 ÷ 2 = 120 m². 10 × 6 ÷ 2 = 30 = 60 ÷ 2: çıkarım tutar.", [], context='sergi')

T('111', 19, 'exam', '3be', 'Sınav: Eksik Kenar', 'sınav ters problem',
  'Alanı ve bir kenarı verilen dikdörtgenin öbür kenarını bulup ilişkiyi açıklama',
  {'p1': R(12, 9)}, [108, 12], 'sinav_sayfasi', None,
  "Alanı 108 m² olan dikdörtgen bir spor alanının bir kenarı 12 m'dir. Öbür kenarı kaç metredir? Sonra kullandığın ilişkiyi seç.",
  ["Öbür kenarı bul.", "İlişkiyi seç."],
  A(N('sayi', 'Kenar (m)', role='sonuc', expr='108 // 12', answer=9, traps=[tr(96, IV, '108 - 12'), tr(54, IV, '108 // 2')]),
    N('secim', 'İlişki', role='gerekce', options=[
        W("Alan − bilinen kenar = öbür kenar.", IV, "108 - 12 == 9"),
        W("Alan ÷ 2 = öbür kenar, çünkü dikdörtgenin iki kenarı vardır.", IV, "108 // 2 == 9"),
        C("12 × ? = 108 olduğundan öbür kenar = 108 ÷ 12.", "rect(12,9) == 108")])),
  "108 ÷ 12 = 9 m.", [], **E)

T('112', 19, 'exam', '3cçd', 'Sınav: L Biçimli Salonun Planı', 'sınav l salon',
  'L biçimli zemini temsile dönüştürüp strateji seçme ve çözümü kendi ifadeleriyle açıklama',
  {'p1': Lp(15, 10, 6, 4)}, [15, 10, 6, 4], 'sinav_sayfasi', None,
  "Bir otel salonunun zemini L biçimindedir: 15 m × 10 m'lik dikdörtgenin bir köşesinden 6 m × 4 m'lik bölüm çıkarılmıştır. Zeminin alanını bul. Sonra çözüm yolunu, hangi stratejiyi neden seçtiğini ve sonucunu nasıl tahmin ettiğini kendi ifadelerinle yaz. Yazın yalnız bu cihazda kalır.",
  ["Alanı bul.", "Çözüm yolunu yaz."],
  A(N('sayi', 'Alan (m²)', role='sonuc', expr='rect(15,10) - rect(6,4)', answer=126, traps=[tr(150, BB, 'rect(15,10)'), tr(174, HA, 'rect(15,10) + rect(6,4)')]),
    N('yazma', 'Çözüm yolu', role='gerekce', prompt="Hangi stratejiyi neden seçtin, sonucu önceden nasıl tahmin ettin, nasıl hesapladın?",
      example="Zemin 15 × 10 = 150 m²'lik dikdörtgenden biraz küçük olmalı, tahminim 120–140. Bütünden eksik köşeyi çıkardım: 150 − 24 = 126 m². Kesme yoluyla da 15 × 6 + 9 × 4 = 90 + 36 = 126.")),
  "150 − 24 = 126 m² (kontrol: 90 + 36 = 126).", [], context='otel',
  rubric=["Zemini dikdörtgen parçalarla temsil eder.", "Stratejiyi ve seçme nedenini söyler.", "Bir tahmin verir ve sonuçla karşılaştırır.",
          "126 m² sonucunu birimle yazar."])

T('113', 19, 'exam', '3ef', 'Sınav: Havuzlu Bahçe ve Kontrol', 'sınav havuzlu bahçe',
  'Havuzlu bahçede çim alanını bulup çözümü kontrol etme',
  {'p1': Pool(22, 12, 7, 4)}, [22, 12, 7, 4, 236], 'sinav_sayfasi', None,
  "Bir otelin bahçesi 22 m × 12 m'dir; bahçenin ortasında 7 m × 4 m'lik bir havuz vardır. Havuz dışındaki bölüme çim ekilecektir. Kaç m² çim gerekir? Sonra sonucunu kontrol eden ifadeyi seç.",
  ["Çim alanını bul.", "Kontrolü seç."],
  A(N('alan', 'Çim (m²)', role='sonuc', plot='p1', answer=236, traps=[tr(264, HI, 'rect(22,12)'), tr(292, HA, 'rect(22,12) + rect(7,4)')]),
    N('secim', 'Kontrol', role='gerekce', options=[
        W("236 − 28 = 208 bahçenin alanıdır.", HA, "236 - rect(7,4) == rect(22,12)"),
        C("236 + 28 = 264 = 22 × 12; çim ve havuz bütün bahçeyi verir.", "236 + rect(7,4) == rect(22,12)"),
        W("236, 264'ten küçük olduğu için kesin doğrudur.", HI, "236 == rect(22,12)")])),
  "264 − 28 = 236 m²; 236 + 28 = 264.", [], context='otel')

T('114', 19, 'exam', '3g', 'Sınav: İki Çözüm Yolu', 'sınav u avlu',
  'U biçimli alan için iki çözüm yolunu değerlendirme',
  {'p1': Up(18, 10, 6, 6, 5)}, [18, 10, 6, 5], 'sinav_sayfasi', None,
  "Bir okul avlusu U biçimindedir: 18 m × 10 m'lik dikdörtgenin üst kenarının ortasından 6 m genişliğinde, 5 m derinliğinde bir bölüm çıkarılmıştır. Avlunun alanını bul. Sonra iki öğrencinin çözüm yolu için doğru değerlendirmeyi seç: Ece: 18 × 10 − 6 × 5. Can: 6 × 10 + 6 × 5 + 6 × 10.",
  ["Alanı bul.", "Değerlendirmeyi seç."],
  A(N('sayi', 'Alan (m²)', role='sonuc', expr='rect(18,10) - rect(6,5)', answer=150, traps=[tr(180, BB, 'rect(18,10)'), tr(120, PO, 'rect(6,10) + rect(6,10)')]),
    N('secim', 'Değerlendirme', role='gerekce', options=[
        W("Yalnız Ece'nin yolu doğrudur; parçalara ayırmak bu şekilde işe yaramaz.", OW, "rect(6,10) + rect(6,5) + rect(6,10) != 150"),
        C("İki yol da 150 verir; Ece bütünden çıkarmış, Can üç dikdörtgene ayırmış.", "rect(18,10) - rect(6,5) == rect(6,10) + rect(6,5) + rect(6,10)"),
        W("Can'ın yolu doğrudur; Ece çıkardığı bölümü eklemeliydi, 210 m².", HA, "rect(18,10) + rect(6,5) == 150")])),
  "180 − 30 = 150; 60 + 30 + 60 = 150. İki yol da doğru.", [], **E)

T('115', 19, 'exam', '3ğ', 'Sınav: Stratejiyi Doğru Probleme Taşı', 'sınav strateji eşleme',
  'Alan stratejilerini farklı problem türlerine genelleme',
  {}, [1], 'sinav_sayfasi', None,
  "Aşağıdaki alan problemlerini, çözümlerinde kullanılabilecek stratejiyle eşleştir: (1) kenarları dik olmayan dörtgen arsa, (2) bir köşesi eksik dikdörtgen bahçe, (3) üç köşeli bayrak. Sonra eşleştirmeni açıklayan ifadeyi seç.",
  ["Problemleri sınıfla.", "Açıklamayı seç."],
  A(N('siniflama', 'Strateji', bins=[{'id': 'kay', 'label': 'Kes, kaydır, dikdörtgen yap'}, {'id': 'dik', 'label': 'Dikdörtgenlere ayır ya da bütünden çıkar'},
                                    {'id': 'ikiz', 'label': 'Eşini ekle, yarısını al'}],
      rule="'kay' if x == 'para' else 'ikiz' if x == 'tri' else 'dik'",
      items=[{'text': 'Kenarları dik olmayan dörtgen arsa (karşılıklı kenarlar paralel)', 'value': 'para', 'bin': 'kay'},
             {'text': 'Bir köşesi eksik dikdörtgen bahçe', 'value': 'L', 'bin': 'dik'},
             {'text': 'Üç köşeli bayrak', 'value': 'tri', 'bin': 'ikiz'},
             {'text': 'Ortasında dikdörtgen havuz olan dikdörtgen park', 'value': 'pool', 'bin': 'dik'}]),
    N('secim', 'Açıklama', role='gerekce', options=[
        W("Her probleme aynı strateji uygulanır: iki kenarı çarp.", SS, "False"),
        C("Strateji, şeklin özelliğine göre seçilir: dik köşeli parçalar, paralel kenarlar ya da eş üçgen.", "True"),
        W("Üç köşeli bayrakta da kaydırma yeter; yarıya bölmek gerekmez.", NH, "False")])),
  "Paralelkenar → kaydır; köşesi eksik ve havuzlu → dikdörtgenlere ayır/bütünden çıkar; üçgen → eşini ekle, yarısını al.", [], context='matematik')

T('116', 19, 'exam', '1b 3h', 'Sınav: Birimlerde 10 Kat mı?', 'sınav birim genellemesi',
  'Alan birimleri hakkındaki bir genellemenin geçerliliğini örneklerle değerlendirme',
  {}, [10, 100], 'sinav_sayfasi', None,
  "Bir öğrenci şöyle diyor: \"Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır.\" Bu genellemeyi değerlendir; sonra en az iki örnekle neden doğru ya da yanlış olduğunu yaz. Yazın yalnız bu cihazda kalır.",
  ["Genellemeyi değerlendir.", "Örneklerle açıkla."],
  A(N('genelleme', 'Değerlendirme', role='sonuc', claim='G_UNIT_10', verdict='hicbir_zaman'),
    N('yazma', 'Örneklerle açıkla', role='gerekce', prompt="Genelleme neden doğru ya da yanlış? En az iki birim örneği ver.",
      example="Yanlış. 1 m² kenarı 10 dm olan karedir: 10 × 10 = 100 dm². 1 cm² de 10 × 10 = 100 mm². Alanda her basamak 100 kattır, 10 değil."),
    N('secim', 'Çürüten örnek', options=[
        W("1 m = 10 dm", UL, "conv(1,'m2','dm2') == 10"), C("1 dm² = 100 cm²", "conv(1,'dm2','cm2') == 100"),
        W("1 cm² = 10 mm²", UL, "conv(1,'cm2','mm2') == 10")])),
  "Genelleme hiçbir alan birimi çiftinde doğru değildir: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm².", [], **E,
  rubric=["Genellemenin yanlış olduğunu söyler.", "En az iki doğru birim örneği verir.", "100 katın nedenini (iki yönde 10) açıklar."])

T('117', 19, 'exam', '3ade', 'Sınav: Kaç Kutu Seramik?', 'sınav seramik kutusu',
  'Alanı bulup kutu sayısını hesaplama ve yukarı yuvarlamayı gerekçelendirme',
  {'p1': R(16, 7)}, [16, 7, 3, 37, 38], 'sinav_sayfasi', None,
  "16 m × 7 m'lik bir mutfak ve kiler zemini seramikle kaplanacaktır. Bir kutu seramik 3 m² kaplar. Kaç kutu seramik gerekir? Sonra cevabını açıklayan ifadeyi seç.",
  ["Kutu sayısını bul.", "Açıklamayı seç."],
  A(N('sayi', 'Kutu', role='sonuc', expr="cdiv(A('p1'), 3)", answer=38, traps=[tr(37, RD, "A('p1') // 3"), tr(46, PE, 'per(16,7)')]),
    N('secim', 'Açıklama', role='gerekce', options=[
        C("112 ÷ 3 = 37 kalan 1; kalan 1 m² için 38. kutu gerekir.", "cdiv(rect(16,7), 3) == 38"),
        W("112 ÷ 3 = 37; kalan çok küçük olduğu için 37 kutu yeter.", RD, "cdiv(rect(16,7), 3) == 37"),
        W("Zeminin çevresi 46 m; her metreye bir kutu, 46 kutu.", PE, "cdiv(rect(16,7), 3) == 46")])),
  "16 × 7 = 112 m²; 112 ÷ 3 = 37 kalan 1 → 38 kutu.", [], context='ev')

write('part-C.json')
