"""Bölüm B — Rıhtım Mahallesi (L7–L12): alan birimleri (karo, merdiven), paralelkenar, üçgen, paralel yollar, VAKA 2."""
from common import A, C, N, Pa, R, T, Tr, W, tr, write

PE, AS = 'E_PERIMETER', 'E_ADD_SIDES'
UL, UD, UM, SL, NH, HP = 'E_UNIT_LENGTH', 'E_UNIT_DIRECTION', 'E_UNIT_MIX', 'E_SLANT_SIDE', 'E_NO_HALF', 'E_HEIGHT_PAIR'

# ============================ L7 Karo Atölyesi: 1 m² = 100 dm²
T('036', 7, 'model', '1ab', 'Bir Metrekarelik Karo Çerçevesi', 'iskele karo çerçevesi',
  '1 m × 1 m çerçeveyi 1 dm × 1 dm karolarla kaplayarak m² ile dm² arasındaki ilişkiyi gözlemleme',
  {}, [1, 10], 'karo_atolyesi',
  ('lay_tiles', "Ayla iskelede 1 m × 1 m'lik ahşap çerçeve kurar; öğrenci 1 dm'lik karo şeritlerini çerçeveye dizer, her şerit 10 karo taşır ve sayaç 10, 20, … 100 diye yükselir."),
  "Ayla Karo Atölyesi'nde: \"Bu çerçevenin bir kenarı 1 m, yani 10 dm. Karoların kenarı 1 dm. Bir kenara kaç karo sığar, çerçeveyi kaç karo doldurur?\" Karoları diz, sonra Ayla'nın vardığı ilişkiyi seç.",
  ["Bir kenara karoları diz.", "Çerçeveyi doldur.", "İlişkiyi seç."],
  A(N('karo', 'Çerçeveyi kapla', 'lay_tiles', big='m', small='dm', perSide=10, answer=100, traps=[tr(10, UL)]),
    N('secim', "Ayla'nın ilişkisi", 'lay_tiles', obj='birim_karosu', options=[
        W("1 m = 10 dm olduğu için 1 m² = 10 dm².", UL, "conv(1,'m2','dm2') == 10"),
        C("1 m² = 10 × 10 = 100 dm².", "conv(1,'m2','dm2') == 100"),
        W("1 m² = 1000 dm²; her yönde 10 kat, bir de derinlik var.", UL, "conv(1,'m2','dm2') == 1000")])),
  "Bir kenara 10 karo, 10 sıra: 10 × 10 = 100 karo. 1 m² = 100 dm².",
  ["Bir kenar 1 m = 10 dm.", "Her sırada 10 karo, 10 sıra var.", "10 × 10 = 100 → 1 m² = 100 dm²."],
  {UL: "10, yalnız bir sırayı doldurur. Çerçevede 10 sıra var: 10 × 10 = 100 karo."})

T('037', 7, 'guided', '1ab', 'Desimetrekarelik Mozaik Kare', 'tersane mozaiği',
  '1 dm²lik kareyi 1 cm²lik mozaiklerle kaplayarak dm² ile cm² ilişkisini tespit etme',
  {}, [1, 10], 'karo_atolyesi',
  ('lay_tiles', "Tersane duvarındaki 1 dm × 1 dm'lik kare büyüteçle yakınlaşır; öğrenci 1 cm'lik mozaik şeritlerini yerleştirir, sayaç onar onar artar."),
  "Tersane duvarına 1 dm × 1 dm'lik bir mozaik kare yapılacak; mozaik taşlarının kenarı 1 cm. Adım 1: bir kenara kaç taş sığar? Adım 2: kareyi doldur. Adım 3: ilişkiyi seç.",
  ["Bir kenardaki taş sayısını bul.", "Kareyi doldur.", "İlişkiyi seç."],
  A(N('karo', 'Mozaik', 'lay_tiles', big='dm', small='cm', perSide=10, answer=100, traps=[tr(10, UL)]),
    N('secim', 'İlişki', 'lay_tiles', obj='birim_karosu', options=[
        C("1 dm = 10 cm, ama 1 dm² = 100 cm².", "conv(1,'dm2','cm2') == 100"),
        W("1 dm = 10 cm olduğundan 1 dm² = 10 cm²; birimler hep 10'ar değişir.", UL, "conv(1,'dm2','cm2') == 10"),
        W("Alanda birimler 20 kat değişir: iki kenar 10 + 10.", UL, "conv(1,'dm2','cm2') == 20")])),
  "Bir kenara 10 taş, 10 sıra: 100 taş. 1 dm² = 100 cm².",
  ["Kenar 1 dm = 10 cm.", "10 sıra × 10 taş.", "1 dm² = 100 cm²."])

T('038', 7, 'guided_faded', '1ab', 'Üç Metrekarelik İskele Ucu', 'iskele ucu',
  'Birden fazla m²lik alanı dm² karolarla kaplarken karo sayısını ilişkiden çıkarma',
  {}, [3, 10], 'karo_atolyesi',
  ('lay_tiles', "İskelenin ucunda üç ayrı 1 m²'lik çerçeve yan yana durur; ilk çerçeve dolunca öğrenci diğer ikisine 'aynısını kopyala' der ve sayaç üç kez 100 artar."),
  "İskele ucunda üç tane 1 m × 1 m'lik bölüm var; hepsi 1 dm × 1 dm karolarla kaplanacak. Kaç karo gerekir? İstersen ipucu al.",
  ["Bir bölümdeki karo sayısını bul.", "Üç bölüm için toplamı bul."],
  A(N('sayi', 'Bir çerçeve (karo)', 'lay_tiles', expr='10 * 10', answer=100, traps=[tr(10, UL, '10')]),
    N('karo', 'Üç çerçeve', 'lay_tiles', big='m', small='dm', perSide=10, count=3, answer=300, traps=[tr(30, UL), tr(3000, UL)]),
    N('secim', 'Neden?', 'lay_tiles', obj='birim_karosu', options=[
        W("3 m = 30 dm olduğu için her bölüme 10, toplam 30 karo yeter.", UL, "conv(3,'m2','dm2') == 30"),
        W("Her m² 1000 dm²; 3 m² için 3000 karo.", UL, "conv(3,'m2','dm2') == 3000"),
        C("Her m² 100 dm²; 3 m² = 300 dm², yani 300 karo.", "conv(3,'m2','dm2') == 300")])),
  "1 m² = 100 dm² → 3 m² = 300 dm² = 300 karo.",
  ["Bir çerçeve 100 karo.", "Üç çerçeve var.", "3 × 100 = 300."])

T('039', 7, 'diagnostic', '1ab', 'Milimetrelik Saat Kadranı', 'liman saati',
  'cm² ile mm² ilişkisinde uzunluk ilişkisini kullanan hatalı çözümü bulma',
  {}, [1, 10], 'denetim_masasi',
  ('inspect', "Liman saatinin 1 cm²'lik camı büyütülür; hatalı fiş seçilince camın yalnız bir sırası mm taşlarla dolar, kalan dokuz sıra boş görünür."),
  "Liman saatinin 1 cm × 1 cm'lik camı 1 mm × 1 mm'lik süs taşlarıyla kaplanacak. Sarı Kask ile Mavi Kask kaç taş gerektiğini hesapladı; biri hatalı. Hatalı fişi bul, sonra camı taşlarla doldurup kontrol et.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Camı doldurup kontrol et."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="conv(1,'cm2','mm2')", wrong='Sarı Kask', error=UL, solutions=[
        {'by': 'Sarı Kask', 'value': 10, 'work': "1 cm = 10 mm, demek ki 1 cm² = 10 mm²; 10 taş."},
        {'by': 'Mavi Kask', 'value': 100, 'work': "Bir kenara 10 taş, 10 sıra: 10 × 10 = 100 taş."}]),
    N('karo', 'Camı doldur', 'lay_tiles', big='cm', small='mm', perSide=10, answer=100)),
  "Hatalı Sarı Kask: uzunluk ilişkisini (× 10) alana taşımış. Alan iki yönde ölçülür: 1 cm² = 100 mm².",
  ["Kenar 1 cm = 10 mm.", "Kaç sıra var?", "10 × 10 = 100; Sarı Kask yalnız bir sırayı saymış."])

T('040', 7, 'independent', '1ab', 'Beş Metrekarelik Kayıkhane Zemini', 'kayıkhane zemini',
  'Birkaç m²lik alanın kaç dm² karo istediğini yardımsız bulma ve gerekçelendirme',
  {}, [5, 10], 'karo_atolyesi',
  ('lay_tiles', "Kayıkhanede beş tane 1 m²'lik zemin çerçevesi yanar; öğrenci karo sayısını yazınca karolar çerçevelere yağar, eksik ya da fazla sayıda karo kenarda yığılır."),
  "Kayıkhanenin zemininde beş tane 1 m × 1 m'lik bölüm var ve hepsi 1 dm × 1 dm karolarla kaplanacak. Kaç karo gerekir? Gerekçeni seç.",
  ["Karo sayısını bul.", "Gerekçeni seç."],
  A(N('karo', 'Karo sayısı', 'lay_tiles', role='sonuc', big='m', small='dm', perSide=10, count=5, answer=500, traps=[tr(50, UL)]),
    N('secim', 'Gerekçe', 'lay_tiles', role='gerekce', obj='birim_karosu', options=[
        W("5 m = 50 dm eder; o hâlde her kenara bir karo, toplam 50 karo gerekir.", UL, "conv(5,'m2','dm2') == 50"),
        C("1 m² 10 sıra × 10 karodur; 5 bölüm 5 × 100 = 500.", "conv(5,'m2','dm2') == 500"),
        W("Karo küçüldükçe sayı azalır; 5 karo yeter.", UL, "conv(5,'m2','dm2') == 5")])),
  "5 m² = 500 dm² → 500 karo.", [])

T('041', 7, 'transfer', '1ab', 'Sergi Panosundaki Fotoğraf Kareleri', 'fotoğraf sergisi panosu',
  'Sergi panosunda m² ile dm² ilişkisini kullanarak kare fotoğraf sayısını bulma',
  {}, [2, 10], 'karo_atolyesi',
  ('lay_tiles', "Proje Masası'nda iki tane 1 m × 1 m'lik pano maketi belirir; öğrenci 1 dm'lik fotoğraf kartlarını sıra sıra dizer."),
  "Bir okul sergisinde iki tane 1 m × 1 m'lik pano var. Panolar arada boşluk kalmayacak biçimde 1 dm × 1 dm'lik kare fotoğraflarla kaplanacak. Kaç fotoğraf gerekir? Gerekçeni seç.",
  ["Fotoğraf sayısını bul.", "Gerekçeni seç."],
  A(N('karo', 'Fotoğraflar', 'lay_tiles', role='sonuc', big='m', small='dm', perSide=10, count=2, answer=200, traps=[tr(20, UL)]),
    N('secim', 'Gerekçe', 'lay_tiles', role='gerekce', obj='birim_karosu', options=[
        W("İki pano, her biri 10 dm uzun; toplam 20 fotoğraf.", UL, "conv(2,'m2','dm2') == 20"),
        W("İki pano 2 m² eder; 2 m² = 2000 dm² olduğundan 2000 fotoğraf.", UL, "conv(2,'m2','dm2') == 2000"),
        C("Her pano 10 × 10 = 100 dm²; iki pano 200 dm², yani 200 fotoğraf.", "conv(2,'m2','dm2') == 200")])),
  "1 m² = 100 dm²; 2 m² = 200 dm² → 200 fotoğraf.", [], context='sergi')

# ============================ L8 Birim Merdiveni: 100 kat
T('042', 8, 'model', '1abc 3a', 'Merdivende İki Basamak İnmek', 'rıhtım tabelası',
  'm²den cm²ye geçerken her basamakta 100 ile çarpıldığını çıkarma',
  {}, [4, 10, 100], 'birim_merdiveni',
  ('ladder', "Birim Merdiveni'nde m², dm², cm², mm² basamakları vardır; Ayla 4 m²'lik tabela kartını bir basamak indirince kart 400 dm²'ye, bir daha indirince 40000 cm²'ye dönüşür."),
  "Rıhtım tabelası 4 m². Boyacı alanı cm² ile istiyor. Ayla kartı Birim Merdiveni'nde aşağı indiriyor: \"Her basamakta birim 10 kat küçülür ama kare birim iki yönde ölçüldüğü için sayı 100 kat büyür.\" Sonucu yaz ve Ayla'nın kuralını seç.",
  ["Kartı iki basamak indir.", "Sonucu yaz.", "Kuralı seç."],
  A(N('donusum', 'Tabela (cm²)', 'ladder', value=4, **{'from': 'm²'}, to='cm²', answer=40000,
      traps=[tr(400, UL, '4 * 10 * 10')]),
    N('secim', 'Kural', 'ladder', obj='birim_karosu', options=[
        W("Her basamakta × 10: 4 → 40 → 400 cm².", UL, "conv(4,'m2','cm2') == 400"),
        C("Her basamakta × 100: 4 → 400 → 40000 cm².", "conv(4,'m2','cm2') == 40000"),
        W("Küçük birime inerken bölünür: 4 m² küçük bir sayıya döner.", UD, "conv(4,'m2','cm2') < 4")])),
  "4 m² = 400 dm² = 40000 cm².",
  ["Basamaklar: m² → dm² → cm².", "Her basamak × 100.", "4 × 100 × 100 = 40000."],
  {UD: "Küçük birime geçince ölçen kareler küçülür, daha çok kare gerekir; sayı büyümeli."})

T('043', 8, 'guided', '1c 3a', 'Kilometrekarelik Liman Sahası', 'liman sahası',
  'Uzunlukta 1 km = 1000 m ilişkisinden 1 km² = 1000000 m² sonucuna analojiyle ulaşma',
  {}, [3, 1000], 'birim_merdiveni',
  ('ladder', "Merdivenin yanına km² basamağı eklenir; öğrenci 1 km'lik kenara 1000 tane 1 m'lik kazık çakar, sonra kazık sıralarını 1000 kez çoğaltır ve sayaç milyona ulaşır."),
  "Liman sahası 3 km². Adım 1: 1 km = 1000 m olduğunu kullanarak 1 km²'nin kaç m² olduğunu seç. Adım 2: 3 km²'yi m²'ye çevir.",
  ["1 km² kaç m²?", "3 km²'yi çevir."],
  A(N('secim', '1 km²', 'ladder', obj='birim_karosu', options=[
        W("1000 m²; çünkü 1 km = 1000 m.", UL, "conv(1,'km2','m2') == 1000"),
        C("1000 × 1000 = 1000000 m²; kenar iki yönde 1000 m.", "conv(1,'km2','m2') == 1000000"),
        W("100 m²; çünkü alan birimleri her basamakta hep 100 kat değişir.", UL, "conv(1,'km2','m2') == 100")]),
    N('donusum', 'Liman sahası (m²)', 'ladder', value=3, **{'from': 'km²'}, to='m²', answer=3000000,
      traps=[tr(3000, UL, '3 * 1000'), tr(300, UL, '3 * 100')])),
  "1 km² = 1000 m × 1000 m = 1000000 m²; 3 km² = 3000000 m².",
  ["1 km'lik kenara 1000 tane 1 m sığar.", "Kare iki yönde: 1000 sıra × 1000.", "3 × 1000000 = 3000000."])

T('044', 8, 'guided_faded', '1abc 3a', 'Santimetrekareden Yukarı Çıkmak', 'balıkçı tabelası',
  'Küçük birimden büyük birime geçerken 100e bölme yönünü uygulama',
  {}, [2500, 100], 'birim_merdiveni',
  ('ladder', "Öğrenci 2500 cm²'lik kartı merdivende yukarı taşır; kart dm² basamağına çıkınca 100 küçük kare tek bir büyük kareye birleşir ve sayı küçülür."),
  "Balıkçı tabelası 2500 cm². Tabela dm² ile ölçülecek. Kartı doğru yöne taşı ve sonucu yaz.",
  ["Yönü seç.", "Sonucu yaz."],
  A(N('secim', 'Yön', 'ladder', obj='birim_karosu', options=[
        C("Yukarı: dm² büyük birim, sayı 100'e bölünür.", "conv(2500,'cm2','dm2') == 2500 // 100"),
        W("Aşağı: dm²'ye geçerken sayı 100 ile çarpılır.", UD, "conv(2500,'cm2','dm2') == 2500 * 100"),
        W("Yukarı: sayı 10'a bölünür.", UL, "conv(2500,'cm2','dm2') == 2500 // 10")]),
    N('donusum', 'Tabela (dm²)', 'ladder', value=2500, **{'from': 'cm²'}, to='dm²', answer=25,
      traps=[tr(250000, UD, '2500 * 100'), tr(250, UL, '2500 // 10')])),
  "2500 cm² ÷ 100 = 25 dm².",
  ["dm², cm²'den büyük birimdir.", "Büyük birime çıkınca sayı küçülür.", "2500 ÷ 100 = 25."])

T('045', 8, 'diagnostic', '1bc 3a', 'Karışık Birimli Teras Siparişi', 'rıhtım terası',
  'Farklı birimlerdeki alanları dönüştürmeden toplayan hatalı çözümü bulma',
  {}, [3, 50, 100], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince terasa yalnız 53 küçük karo yığılır; teras büyük ölçüde çıplak kalır."),
  "Rıhtım terası iki bölümden oluşuyor: 3 m² ve 50 dm². İkisi de dm² karolarla kaplanacak. Sarı Kask ile Mavi Kask toplam karo sayısını hesapladı; biri hatalı. Hatalı fişi bul, sonra 3 m²'yi merdivende çevirerek kontrol et.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "3 m²'yi dm²'ye çevir."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="conv(3,'m2','dm2') + 50", wrong='Sarı Kask', error=UM, solutions=[
        {'by': 'Sarı Kask', 'value': 53, 'work': "3 + 50 = 53 karo."},
        {'by': 'Mavi Kask', 'value': 350, 'work': "3 m² = 300 dm²; 300 + 50 = 350 karo."}]),
    N('donusum', '3 m² (dm²)', 'ladder', value=3, **{'from': 'm²'}, to='dm²', answer=300, traps=[tr(30, UL, '3 * 10')])),
  "Hatalı Sarı Kask: m² ile dm²'yi aynı birim saymış. 3 m² = 300 dm²; toplam 350 dm² = 350 karo.",
  ["İki sayının birimi aynı mı?", "Önce 3 m²'yi dm²'ye çevir.", "300 + 50 = 350."])

T('046', 8, 'independent', '1abc 3a', 'İki Yelken Bezini Karşılaştırma', 'yelkenli kulübü',
  'Farklı birimlerdeki iki alanı aynı birime çevirip karşılaştırma',
  {}, [70000, 6, 100, 600, 700], 'birim_merdiveni',
  ('ladder', "Öğrenci iki yelken kartını merdivende aynı basamağa taşır; aynı basamağa gelen kartlar yan yana tartılır ve büyük olan direğe çekilir."),
  "Yelkenli kulübünde iki yelken bezi var: biri 70000 mm², öteki 6 dm². Hangisi daha büyük? Önce 70000 mm²'yi cm²'ye çevir, sonra karşılaştır ve gerekçeni seç.",
  ["70000 mm²'yi cm²'ye çevir.", "Karşılaştır.", "Gerekçeni seç."],
  A(N('donusum', '70000 mm² (cm²)', 'ladder', role='sonuc', value=70000, **{'from': 'mm²'}, to='cm²', answer=700,
      traps=[tr(7000, UL, '70000 // 10'), tr(7000000, UD, '70000 * 100')]),
    N('secim', 'Gerekçe', 'ladder', role='gerekce', obj='birim_karosu', options=[
        C("70000 mm² = 700 cm², 6 dm² = 600 cm²; birinci bez büyük.", "conv(70000,'mm2','cm2') > conv(6,'dm2','cm2')"),
        W("6 dm² büyük; dm² büyük birim olduğu için her zaman kazanır.", UM, "conv(6,'dm2','cm2') > conv(70000,'mm2','cm2')"),
        W("70000, 6'dan büyük sayı olduğu için birinci bez çok daha büyüktür; birim önemsiz.", UM, "70000 > 6 and conv(6,'dm2','mm2') == 6")])),
  "70000 mm² = 700 cm²; 6 dm² = 600 cm². 700 > 600: birinci bez büyük (100 cm² fark).", [])

T('047', 8, 'transfer', '1bc 3a', 'İki Tarlanın Farkı', 'mısır ve buğday tarlaları',
  'km² ve m² ile verilen iki tarlayı aynı birimde karşılaştırıp farkı bulma',
  {}, [2, 1500000, 500000], 'birim_merdiveni',
  ('ladder', "Proje Masası'nda iki tarla maketi açılır; öğrenci km² kartını merdivende m² basamağına indirir ve iki kart yan yana dizilir."),
  "Bir çiftlikte mısır tarlası 2 km², buğday tarlası 1500000 m². Hangi tarla büyük, fark kaç m²? Farkı yaz ve gerekçeni seç.",
  ["2 km²'yi m²'ye çevir.", "Farkı bul.", "Gerekçeni seç."],
  A(N('sayi', 'Fark (m²)', 'ladder', role='sonuc', expr="conv(2,'km2','m2') - 1500000", answer=500000,
      traps=[tr(1499998, UM, '1500000 - 2')]),
    N('secim', 'Gerekçe', 'ladder', role='gerekce', obj='birim_karosu', options=[
        W("Buğday tarlası büyük; 1500000 sayısı 2'den çok büyük.", UM, "1500000 > conv(2,'km2','m2')"),
        C("2 km² = 2000000 m²; mısır tarlası 500000 m² büyük.", "conv(2,'km2','m2') - 1500000 == 500000"),
        W("2 km² = 2000 m²; buğday tarlası 1498000 m² büyük.", UL, "conv(2,'km2','m2') == 2000")])),
  "2 km² = 2000000 m². 2000000 − 1500000 = 500000 m²; mısır tarlası büyük.", [], context='çiftlik')

# ============================ L9 Eğik Parsel: paralelkenar
T('048', 9, 'model', '2ab 3c', 'Eğik Kanal Parseli', 'kanal kıyısı parseli',
  'Paralelkenarın bir ucunu kesip kaydırarak aynı taban ve yükseklikli dikdörtgen elde etme',
  {'p1': Pa(8, 4, 5)}, [8, 4, 5], 'kaydirma_kizagi',
  ('shear', "Ayla Kaydırma Kızağı'yla parselin sol ucundaki üçgeni keser, karşı uca kaydırır; parsel 8 × 4'lük dikdörtgene dönüşür ve kareler yeniden sıralanır."),
  "Kanal kıyısındaki parsel paralelkenar: tabanı 8 m, eğik kenarı 5 m, iki kenar arası dik uzaklık (yükseklik) 4 m. Ayla: \"Bir ucu kesip öbür uca kaydırırsam dikdörtgen olur; alan değişmez.\" Kaydırmayı tamamla, sonra alanı yaz.",
  ["Ucu kesip kaydır.", "Oluşan dikdörtgenin ölçülerini oku.", "Alanı yaz."],
  A(N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[8, 4]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=32, traps=[tr(40, SL, 'rect(8,5)')])),
  "Kaydırınca 8 × 4 dikdörtgen olur: alan 32 m². 40, eğik kenarı yükseklik sanmaktır.",
  ["Kesilen parça yalnız yer değiştirir.", "Dikdörtgenin kenarları taban ve yükseklik olur.", "8 × 4 = 32."],
  {SL: "5 m eğik kenardır; kaydırınca oluşan dikdörtgenin yüksekliği 4 m'dir. 8 × 5 alanı büyütür."})

T('049', 9, 'guided', '2ab 3c', 'Balık Halinin Eğik Avlusu', 'balık hali avlusu',
  'Paralelkenarda tabana ait yüksekliği (dik kazık) seçip kaydırarak alanı bulma',
  {'p1': Pa(10, 6, 10)}, [10, 6], 'kaydirma_kizagi',
  ('stake', "Öğrenci yükseklik kazığını tabana dik çakar; kazık eğik kenara yaslanırsa sarı uyarı yanar. Sonra kızak ucu kaydırır."),
  "Balık halinin avlusu paralelkenar: taban 10 m, eğik kenar 10 m, tabana dik uzaklık 6 m. Adım 1: yükseklik kazığını seç. Adım 2: kaydır. Adım 3: alanı yaz.",
  ["Kazığı seç.", "Kaydır.", "Alanı yaz."],
  A(N('secim', 'Yükseklik kazığı', 'stake', obj='yukseklik_kazigi', options=[
        W("10 m'lik eğik kenar", SL, "para(10,10) == A('p1')"), C("Tabana dik 6 m'lik kazık", "para(10,6) == A('p1')"),
        W("Taban ile eğik kenarın toplamı 20 m", AS, "10 + 10 == A('p1')")]),
    N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[10, 6]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=60, traps=[tr(100, SL, 'rect(10,10)')])),
  "Yükseklik tabana dik 6 m; kaydırınca 10 × 6 = 60 m².",
  ["Yükseklik tabana dik ölçülür.", "Eğik kenar 10 m ama dik uzaklık 6 m.", "10 × 6 = 60."])

T('050', 9, 'guided_faded', '2ab 3c', 'Tersane Önündeki Eğik Şerit', 'tersane önü şeridi',
  'Kaydırmada alanın korunduğunu dikdörtgen alan bağıntısını gözden geçirerek gerekçelendirme',
  {'p1': Pa(12, 3, 5)}, [12, 3, 5], 'kaydirma_kizagi',
  ('shear', "Öğrenci şeridin ucunu keser ve kaydırır; kesilen üçgen karşı uçtaki boşluğa tam oturur, sayaçtaki kare sayısı değişmez."),
  "Tersane önündeki şerit paralelkenar: taban 12 m, eğik kenar 5 m, yükseklik 3 m. Kaydırıp alanı yaz, sonra kaydırmanın alana etkisini seç.",
  ["Kaydır.", "Alanı yaz.", "Etkisini seç."],
  A(N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[12, 3]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=36, traps=[tr(60, SL, 'rect(12,5)')]),
    N('secim', 'Kaydırmanın etkisi', 'shear', obj='parsel', options=[
        W("Kesilen üçgen atıldığı için alan biraz küçülür.", SL, "A('p1') < rect(12,3)"),
        W("Dikdörtgen olunca alan 12 × 5 = 60 m²'ye çıkar.", SL, "A('p1') == rect(12,5)"),
        C("Hiçbir parça eklenmez ya da atılmaz; alan 12 × 3 = 36 m² kalır.", "A('p1') == rect(12,3)")])),
  "Kaydırma alanı korur: 12 × 3 = 36 m².",
  ["Parçayı attık mı, ekledik mi?", "Dikdörtgen: taban × yükseklik.", "12 × 3 = 36."])

T('051', 9, 'diagnostic', '2ab 3c', 'Feneri Çevreleyen Eğik Arsa', 'deniz feneri arsası',
  'Eğik kenarı yükseklik sanan hatalı çözümü bulma',
  {'p1': Pa(9, 8, 10)}, [9, 8, 10, 72, 90], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince kızak parseli 9 × 10'luk dikdörtgene uzatır; dikdörtgen parselin üstünden taşar ve fazlası denize sarkar."),
  "Deniz feneri arsası paralelkenar: taban 9 m, eğik kenar 10 m, yükseklik 8 m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Sarı Kask', error=SL, solutions=[
        {'by': 'Sarı Kask', 'value': 90, 'work': "Taban 9, kenar 10: 9 × 10 = 90 m²."},
        {'by': 'Mavi Kask', 'value': 72, 'work': "Kaydırdım: 9 × 8 = 72 m²."}]),
    N('secim', 'Neden?', 'stake', obj='yukseklik_kazigi', options=[
        W("Sarı Kask doğru; paralelkenarda iki komşu kenar çarpılır.", SL, "A('p1') == 90"),
        C("Sarı Kask eğik kenarı kullandı; kaydırınca dikdörtgenin yüksekliği 8 m olur.", "A('p1') == 72"),
        W("İkisi de yanlış; taban ile iki kenarın toplamı 27 alınmalı.", AS, "9 + 8 + 10 == A('p1')")])),
  "Hatalı Sarı Kask: 10 m eğik kenardır. Alan 9 × 8 = 72 m².",
  ["Hangi uzunluk tabana dik?", "Kaydırınca hangi dikdörtgen oluşur?", "9 × 8 = 72."])

T('052', 9, 'independent', '2ab 3c', 'Gümrük Deposunun Eşkenar Avlusu', 'gümrük deposu avlusu',
  'Eşkenar biçimli eğik parselde yüksekliği ayırt edip alanı yardımsız bulma',
  {'p1': Pa(13, 12, 13)}, [13, 12], 'kaydirma_kizagi',
  ('shear', "Öğrenci kazığı çakar ve kızağı çalıştırır; doğru dikdörtgende depo binası avluya oturur, yanlışta bina parsel kenarından taşar."),
  "Gümrük deposunun avlusu paralelkenar: dört kenarı da 13 m, karşılıklı kenarlar arası dik uzaklık 12 m. Kaydırarak alanı bul ve gerekçeni seç.",
  ["Kaydır.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[13, 12]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=156, traps=[tr(169, SL, 'rect(13,13)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        C("Yükseklik dik uzaklık 12 m; kaydırınca 13 × 12 = 156.", "A('p1') == rect(13,12)"),
        W("Bütün kenarlar 13 olduğu için alan 13 × 13 = 169 olur; avlu bir karedir.", SL, "A('p1') == rect(13,13)"),
        W("Kenarlar eşitse alan kenarların toplamıdır: 52.", PE, "A('p1') == 13 + 13 + 13 + 13")])),
  "13 × 12 = 156 m². Kenarlar eşit olsa da yükseklik eğik kenar değildir.", [])

T('053', 9, 'transfer', '2ab 3c', 'Paralelkenar Biçimli Tarla', 'ayçiçeği tarlası',
  'Tarım bağlamında paralelkenar tarlanın alanını kaydırma fikriyle bulma',
  {'p1': Pa(15, 9, 15)}, [15, 9], 'kaydirma_kizagi',
  ('shear', "Proje Masası'nda tarla maketi açılır; öğrenci maketin ucundaki üçgeni kaydırır, ekin sıraları dikdörtgende yeniden hizalanır."),
  "Bir ayçiçeği tarlası paralelkenar biçiminde: taban 15 m, eğik kenar 15 m, yükseklik 9 m. Tohum ekim alanını bul ve gerekçeni seç.",
  ["Kaydır.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[15, 9]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=135, traps=[tr(225, SL, 'rect(15,15)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        W("Tarla eğik olduğu için alan 15 × 15'ten biraz fazladır.", SL, "A('p1') > rect(15,15)"),
        W("Eğik kenar da 15 m olduğundan 15 × 15 = 225 m² ekilir.", SL, "A('p1') == rect(15,15)"),
        C("Kaydırınca 15 × 9 dikdörtgen olur; 135 m².", "A('p1') == rect(15,9)")])),
  "15 × 9 = 135 m².", [], context='tarla')

# ============================ L10 Üçgen Parsel: ikiz üçgen
T('054', 10, 'model', '2bc 3ce', 'İkiz Üçgenli Çay Bahçesi', 'rıhtım çay bahçesi',
  'Üçgenin ikizini döndürüp ekleyerek paralelkenar kurma ve üçgen alanını yarı olarak bulma',
  {'p1': Tr(8, 3, [5, 5])}, [8, 3, 5], 'ikiz_ucgen',
  ('twin', "Ayla İkiz Üçgen Vinci'yle parselin bir kopyasını çevirip yanına yapıştırır; iki üçgen 8 × 3'lük paralelkenar olur, sonra ikiz kaldırılır ve sayaç yarıya iner."),
  "Çay bahçesi üçgen biçiminde: taban 8 m, yükseklik 3 m, eğik kenarlar 5'er m. Ayla: \"İkizini çevirip eklersem paralelkenar olur; üçgen onun yarısıdır.\" İkizi ekle, sonra üçgenin alanını yaz.",
  ["İkiz üçgeni ekle.", "Paralelkenarın ölçülerini oku.", "Üçgenin alanını yaz."],
  A(N('ikiz', 'İkiz üçgen', 'twin', plot='p1', answer=[8, 3]),
    N('alan', 'Üçgen (m²)', 'order', plot='p1', answer=12, traps=[tr(24, NH, 'para(8,3)'), tr(20, SL, 'tri(8,5)')])),
  "İki üçgen 8 × 3 = 24 m²'lik paralelkenar yapar; üçgen yarısı: 12 m².",
  ["İki eş üçgen bir paralelkenar olur.", "Paralelkenar: taban × yükseklik.", "24 ÷ 2 = 12."],
  {NH: "24, iki üçgenden oluşan paralelkenarın alanıdır. Bahçe tek üçgen: 24 ÷ 2 = 12 m²."})

T('055', 10, 'guided', '2bc 3ce', 'Yelkenli Rıhtımındaki Üçgen', 'yelken rıhtımı üçgeni',
  'Üçgende tabana ait yüksekliği seçip ikiz yöntemiyle alanı bulma',
  {'p1': Tr(14, 12, [13, 15])}, [14, 12, 13, 15], 'ikiz_ucgen',
  ('stake', "Öğrenci tepeden tabana dik kazık indirir; eğik kenarlardan birine yaslanan kazık sarı yanar. Sonra vinç ikizi ekler."),
  "Rıhtımdaki üçgen parselin tabanı 14 m, kenarları 13 m ve 15 m, tepeden tabana dik uzaklık 12 m. Adım 1: yükseklik kazığını seç. Adım 2: ikizi ekle. Adım 3: alanı yaz.",
  ["Kazığı seç.", "İkizi ekle.", "Alanı yaz."],
  A(N('secim', 'Yükseklik', 'stake', obj='yukseklik_kazigi', options=[
        W("15 m'lik eğik kenar (sağda)", SL, "tri(14,15) == A('p1')"), W("13 m'lik kenar", SL, "tri(14,13) == A('p1')"),
        C("Tepeden tabana dik 12 m", "tri(14,12) == A('p1')")]),
    N('ikiz', 'İkiz', 'twin', plot='p1', answer=[14, 12]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=84, traps=[tr(168, NH, 'para(14,12)'), tr(105, SL, 'tri(14,15)')])),
  "Paralelkenar 14 × 12 = 168; üçgen 84 m².",
  ["Yükseklik tabana dik iner.", "İkizle paralelkenar: 14 × 12.", "168 ÷ 2 = 84."])

T('056', 10, 'guided_faded', '2bc 3ce', 'Dik Köşeli Balıkçı Barınağı', 'balıkçı barınağı',
  'Dik üçgende dik kenarın yükseklik olduğunu başka bir örnekle değerlendirme',
  {'p1': Tr(12, 5, [5, 13])}, [12, 5, 13], 'ikiz_ucgen',
  ('twin', "Öğrenci ikizi döndürünce iki dik üçgen 12 × 5'lik dikdörtgen olur; vinç dikdörtgenin köşelerini yeşil yakar."),
  "Barınak parseli dik üçgen: dik kenarlar 12 m ve 5 m, uzun kenar 13 m. İkizi ekle, alanı yaz ve yükseklik hakkında doğru çıkarımı seç.",
  ["İkizi ekle.", "Alanı yaz.", "Çıkarımı seç."],
  A(N('ikiz', 'İkiz', 'twin', plot='p1', answer=[12, 5]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=30, traps=[tr(60, NH, 'rect(12,5)'), tr(78, SL, 'tri(12,13)')]),
    N('secim', 'Çıkarım', 'stake', obj='yukseklik_kazigi', options=[
        C("Dik üçgende 12 m'lik tabana ait yükseklik 5 m'lik dik kenarın kendisidir.", "A('p1') == tri(12,5)"),
        W("Yükseklik her zaman en uzun kenardır; burada 13 m.", SL, "A('p1') == tri(12,13)"),
        W("Dik üçgen ikizle dikdörtgen olduğu için alan 12 × 5 = 60 m² kalır.", NH, "A('p1') == rect(12,5)")])),
  "İki üçgen 12 × 5 = 60 m²'lik dikdörtgen; üçgen 30 m². Dik kenar, öteki dik kenara ait yüksekliktir.",
  ["Dik kenar tabana zaten diktir.", "İkizle 12 × 5 dikdörtgen.", "60 ÷ 2 = 30."])

T('057', 10, 'diagnostic', '2bc 3ce', 'Yarıya Bölmeyi Unutan Fiş', 'kıyı yürüyüş üçgeni',
  'Üçgen alanında ikiye bölmeyi unutan hatalı çözümü bulma',
  {'p1': Tr(16, 6, [10, 10])}, [16, 6, 10, 48, 96], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince çim üçgenin dışına taşar ve ikiz üçgenin hayaleti de yeşerir; sayaç iki kat gösterir."),
  "Kıyı yürüyüş yolundaki üçgen çimlik: taban 16 m, yükseklik 6 m, eğik kenarlar 10'ar m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr="A('p1')", wrong='Sarı Kask', error=NH, solutions=[
        {'by': 'Sarı Kask', 'value': 96, 'work': "Taban × yükseklik: 16 × 6 = 96 m²."},
        {'by': 'Mavi Kask', 'value': 48, 'work': "İkizle paralelkenar 16 × 6 = 96; üçgen yarısı, 48 m²."}]),
    N('secim', 'Neden?', 'twin', obj='parsel', options=[
        W("Sarı Kask doğru; üçgenin alanı taban × yüksekliktir.", NH, "A('p1') == 96"),
        W("İkisi de yanlış; eğik kenar 10 ile 16 × 10 ÷ 2 = 80 alınmalı.", SL, "A('p1') == tri(16,10)"),
        C("Sarı Kask paralelkenarı buldu; üçgen onun yarısı, 48 m².", "A('p1') == 48")])),
  "Hatalı Sarı Kask: 96 ikiz üçgenle oluşan paralelkenarın alanıdır. Üçgen 48 m².",
  ["16 × 6 hangi şeklin alanı?", "Üçgen o şeklin kaçta kaçı?", "96 ÷ 2 = 48."])

T('058', 10, 'independent', '2bc 3ce', 'Kanal Ağzındaki Çeşitkenar Üçgen', 'kanal ağzı üçgeni',
  'Kenarları farklı üçgende yüksekliği seçip alanı yardımsız bulma ve çıkarımı değerlendirme',
  {'p1': Tr(21, 12, [13, 20])}, [21, 12, 13, 20], 'ikiz_ucgen',
  ('twin', "Öğrenci kazığı tepeden indirir, ikizi ekler; doğru siparişte üçgene taş döşenir ve kanal ağzına küçük bir fener konur."),
  "Kanal ağzındaki üçgen parselin tabanı 21 m, kenarları 13 m ve 20 m, tepeden tabana dik uzaklık 12 m. İkizi ekle, alanı yaz ve gerekçeni seç.",
  ["İkizi ekle.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('ikiz', 'İkiz', 'twin', plot='p1', answer=[21, 12]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=126, traps=[tr(252, NH, 'para(21,12)'), tr(210, SL, 'tri(21,20)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        W("En uzun kenar 20 m yükseklik sayılır; 21 × 20 ÷ 2 = 210 m² eder.", SL, "A('p1') == tri(21,20)"),
        C("İkizle 21 × 12 = 252'lik paralelkenar; üçgen yarısı, 126.", "A('p1') == para(21,12) // 2"),
        W("İkizle oluşan paralelkenarın tamamı alınır: 252.", NH, "A('p1') == para(21,12)")])),
  "21 × 12 ÷ 2 = 126 m².", [])

T('059', 10, 'transfer', '2bc 3ce', 'Seranın Üçgen Cam Alnı', 'sera çatı alnı',
  'Sera bağlamında üçgen cam yüzeyin alanını ikiz yöntemiyle bulma',
  {'p1': Tr(10, 12, [13, 13])}, [10, 12, 13], 'ikiz_ucgen',
  ('twin', "Proje Masası'nda sera maketi belirir; öğrenci üçgen cam panelin ikizini çevirip yanına koyar, iki panel paralelkenar olur."),
  "Bir seranın ön yüzündeki üçgen cam panelin tabanı 10 m, eğik kenarları 13'er m, tepeden tabana yüksekliği 12 m. Kaç m² cam gerekir? Gerekçeni seç.",
  ["İkiz paneli ekle.", "Cam alanını yaz.", "Gerekçeni seç."],
  A(N('ikiz', 'İkiz panel', 'twin', plot='p1', answer=[10, 12]),
    N('alan', 'Cam (m²)', 'order', role='sonuc', plot='p1', answer=60, traps=[tr(120, NH, 'para(10,12)'), tr(65, SL, 'tri(10,13)')]),
    N('secim', 'Gerekçe', 'twin', role='gerekce', obj='parsel', options=[
        C("İki eş panel 10 × 12 = 120 m²'lik paralelkenar yapar; bir panel 60 m².", "A('p1') * 2 == para(10,12)"),
        W("Panelin eğik kenarı 13 m olduğu için 10 × 13 ÷ 2 = 65 m².", SL, "A('p1') == tri(10,13)"),
        W("Üçgen, paralelkenarın tamamıdır: 120 m².", NH, "A('p1') == para(10,12)")])),
  "10 × 12 ÷ 2 = 60 m² cam.", [], context='sera')

# ============================ L11 Paralel Yollar: aynı yükseklik
T('060', 11, 'model', '2bc 3be', 'İki Paralel Yol Arasındaki Üç Parsel', 'rıhtım caddesi parselleri',
  'İki paralel yol arasındaki dikdörtgen, paralelkenar ve üçgen parsellerin yüksekliklerinin eşit olduğunu görme',
  {'p1': R(6, 8), 'p2': Pa(6, 8, 10), 'p3': Tr(12, 8)}, [6, 8, 10, 12], 'paralel_yollar',
  ('stake', "Ayla Rıhtım Caddesi'nden Kanal Yolu'na tek bir dik kazık çakar; kazık üç parselin üstünden kayar ve her birinde 8 m'yi gösterir."),
  "Rıhtım Caddesi ile Kanal Yolu paralel; aralarındaki dik uzaklık 8 m. Aralarında üç parsel var: 6 m tabanlı dikdörtgen, 6 m tabanlı paralelkenar (eğik kenar 10 m) ve 12 m tabanlı üçgen. Ayla kazığı gösteriyor. Yükseklikleri seç, sonra üç parselin toplam alanını yaz.",
  ["Kazığı kaydır.", "Yükseklikleri seç.", "Toplam alanı yaz."],
  A(N('secim', 'Yükseklikler', 'stake', obj='yukseklik_kazigi', options=[
        C("Üçünün de yüksekliği 8 m: iki yol arasındaki dik uzaklık.", "A('p1') == rect(6,8) and A('p2') == para(6,8)"),
        W("Her parselin yüksekliği kendi en uzun kenarıdır: 8, 10, 12.", HP, "A('p3') == tri(12,12)"),
        W("Paralelkenarın yüksekliği 10, ötekiler 8 m.", SL, "A('p2') == para(6,10)")]),
    N('sayi', 'Toplam alan (m²)', 'order', expr="A('p1') + A('p2') + A('p3')", answer=144,
      traps=[tr(192, NH, 'rect(6,8) + para(6,8) + para(12,8)'), tr(168, SL, 'rect(6,8) + rect(6,10) + tri(12,10)')])),
  "Hepsinin yüksekliği 8 m: 6 × 8 = 48, 6 × 8 = 48, 12 × 8 ÷ 2 = 48; toplam 144 m².",
  ["Paralel yollar arası dik uzaklık her yerde aynı.", "Üçgende ÷ 2 unutulmaz.", "48 + 48 + 48 = 144."])

T('061', 11, 'guided', '2bc 3be', 'Kayık Parkının İki Yüksekliği', 'kayık parkı',
  'Paralelkenarda her tabanın kendi yüksekliğiyle eşleştiğini iki ayrı hesapla doğrulama',
  {'p1': Pa(15, 4, 5)}, [15, 4, 5, 12], 'paralel_yollar',
  ('stake', "Öğrenci iki kazık çakar: 15 m'lik tabana dik 4 m'lik kazık ve 5 m'lik kenara dik 12 m'lik kazık; yanlış eşleşmede kazık havada kalır."),
  "Kayık parkı paralelkenar: kenarları 15 m ve 5 m. 15 m'lik kenara ait yükseklik 4 m, 5 m'lik kenara ait yükseklik 12 m. Adım 1: 15 m'lik taban için kazığı seç. Adım 2: alanı yaz. Adım 3: 5 m'lik kenarı taban alıp yeniden hesapla.",
  ["Kazığı seç.", "Alanı yaz.", "Öbür tabanla kontrol et."],
  A(N('secim', '15 m için kazık', 'stake', obj='yukseklik_kazigi', options=[
        W("12 m'lik kazık", HP, "para(15,12) == A('p1')"), C("4 m'lik kazık", "para(15,4) == A('p1')"),
        W("5 m'lik eğik kenar", SL, "para(15,5) == A('p1')")]),
    N('alan', 'Alan (m²)', 'order', plot='p1', answer=60, traps=[tr(180, HP, 'para(15,12)'), tr(75, SL, 'para(15,5)')]),
    N('sayi', '5 m taban ile (m²)', 'stake', expr='para(5,12)', answer=60, traps=[tr(20, HP, 'para(5,4)')])),
  "15 × 4 = 60 ve 5 × 12 = 60: her taban kendi yüksekliğiyle aynı alanı verir.",
  ["Yükseklik hangi tabana dik?", "15 m'lik tabana dik olan 4 m.", "15 × 4 = 5 × 12 = 60."],
  {HP: "Yükseklik, seçtiğin tabana dik olmalı. 15 m'lik tabanın yüksekliği 4 m; 12 m ise 5 m'lik kenara aittir."})

T('062', 11, 'guided_faded', '2bc 3be', 'Aynı Tabanlı Üçgen Bayraklar', 'liman bayrak parselleri',
  'Aynı tabanlı ve aynı paralel yollar arasındaki üçgenlerin alanlarının eşit olduğunu genelleme kulesinde sınama',
  {'p1': Tr(10, 7)}, [10, 7], 'paralel_yollar',
  ('lamp', "Öğrenci üçgenin tepesini Kanal Yolu boyunca sürükler; şekil değişir ama sayaç 35'te sabit kalır ve kule lambası yanar."),
  "Liman yolunda iki paralel yol arası 7 m. Tabanı 10 m olan üçgen parselin tepesi karşı yol boyunca kayabiliyor. Alanı yaz ve kuledeki genellemeyi değerlendir.",
  ["Alanı yaz.", "Tepeyi kaydır.", "Genellemeyi değerlendir."],
  A(N('alan', 'Alan (m²)', 'order', plot='p1', answer=35, traps=[tr(70, NH, 'para(10,7)')]),
    N('genelleme', 'Kule lambası', 'lamp', claim='G_TRI_SAME_BH', verdict='her_zaman'),
    N('secim', 'Neden?', 'lamp', obj='kule_lambasi', options=[
        W("Tepe kayınca eğik kenarlar uzar, alan büyür.", HP, "A('p1') > tri(10,7)"),
        C("Taban 10 m ve yükseklik hep 7 m kalır; alan 10 × 7 ÷ 2 = 35.", "A('p1') == tri(10,7)"),
        W("Tepe ortadayken alan en büyüktür, kenara kayınca küçülür.", HP, "A('p1') < tri(10,7)")])),
  "Tepe nerede olursa olsun yükseklik yollar arası 7 m'dir; alan 35 m².",
  ["Yükseklik yollar arası dik uzaklık.", "Tepe kayınca yükseklik değişir mi?", "10 × 7 ÷ 2 = 35, her konumda."])

T('063', 11, 'diagnostic', '2bc 3be', 'Yanlış Kazıkla Yapılan Hesap', 'tekne çekek yeri',
  'Bir kenarı başka kenara ait yükseklikle çarpan hatalı çözümü bulma',
  {'p1': Pa(20, 3, 5)}, [20, 3, 5, 12, 60, 240], 'denetim_masasi',
  ('inspect', "Hatalı fiş seçilince 12 m'lik kazık 20 m'lik tabana çakılır; kazığın ucu karşı yolu aşıp denize iner."),
  "Tekne çekek yeri paralelkenar: kenarlar 20 m ve 5 m; 20 m'lik kenara ait yükseklik 3 m, 5 m'lik kenara ait yükseklik 12 m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul ve nedenini seç.",
  ["Fişleri karşılaştır.", "Hatalı fişi seç.", "Nedenini seç."],
  A(N('tanilama', 'Hatalı fiş', 'inspect', expr='para(20,3)', wrong='Sarı Kask', error=HP, solutions=[
        {'by': 'Sarı Kask', 'value': 240, 'work': "Uzun kenar ile uzun kazık: 20 × 12 = 240 m²."},
        {'by': 'Mavi Kask', 'value': 60, 'work': "5 m'lik kenarı taban aldım, ona ait kazık 12: 5 × 12 = 60 m²."}]),
    N('secim', 'Neden?', 'stake', obj='yukseklik_kazigi', options=[
        W("Sarı Kask doğru; en uzun kenar en uzun kazıkla çarpılır.", HP, "A('p1') == 240"),
        C("12 m'lik kazık 5 m'lik kenara aittir; 20 m'lik taban 3 m ile çarpılır.", "A('p1') == para(20,3) == para(5,12)"),
        W("İkisi de yanlış; 20 × 5 = 100, kenarlar çarpılır.", SL, "A('p1') == para(20,5)")])),
  "Hatalı Sarı Kask: 20 × 3 = 5 × 12 = 60 m². 20 ile 12 eşleşmez.",
  ["Her kazık hangi kenara dik?", "20 m'lik tabana dik olan 3 m.", "20 × 3 = 60 = 5 × 12."])

T('064', 11, 'independent', '2bc 3be', 'Köprü Başındaki İki Parsel', 'köprü başı parselleri',
  'Aynı paralel yollar arasında farklı şekilli iki parselin alanlarını karşılaştırma',
  {'p1': Pa(10, 9, 15), 'p2': Tr(20, 9)}, [10, 9, 15, 20], 'paralel_yollar',
  ('stake', "Öğrenci tek kazığı iki parselin üstünden kaydırır; doğru siparişlerde iki parsele aynı sayıda bank yerleşir."),
  "Köprü başındaki iki paralel yol arası 9 m. Aralarında 10 m tabanlı paralelkenar (eğik kenar 15 m) ve 20 m tabanlı üçgen parsel var. İki parselin alanını yaz, karşılaştır ve gerekçeni seç.",
  ["Paralelkenarın alanını yaz.", "Üçgenin alanını yaz.", "Gerekçeni seç."],
  A(N('alan', 'Paralelkenar (m²)', 'order', role='sonuc', plot='p1', answer=90, traps=[tr(150, SL, 'para(10,15)')]),
    N('alan', 'Üçgen (m²)', 'order', role='sonuc', plot='p2', answer=90, traps=[tr(180, NH, 'para(20,9)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        W("Üçgenin tabanı iki kat olduğu için alanı da iki kat, 180 m².", NH, "A('p2') == 2 * A('p1')"),
        C("Yükseklikler aynı 9 m; üçgenin tabanı 2 kat ama yarısı alındığı için alanlar eşit.", "A('p1') == A('p2')"),
        W("Paralelkenar büyük; eğik kenarı 15 m olduğu için 150 m².", SL, "A('p1') == para(10,15)")])),
  "10 × 9 = 90; 20 × 9 ÷ 2 = 90. Alanlar eşit.", [])

T('065', 11, 'transfer', '2bc 3be', 'Müze Duvarındaki Panolar', 'müze duvar panoları',
  'Müze bağlamında iki paralel şerit arasındaki üçgen ve paralelkenar panoların alanını karşılaştırma',
  {'p1': Tr(12, 5), 'p2': Pa(6, 5, 13)}, [12, 5, 6, 13], 'paralel_yollar',
  ('stake', "Proje Masası'nda müze duvarı maketi açılır; öğrenci iki paralel şerit arasına dik kazık yerleştirir ve kazık iki panonun yanından kayar."),
  "Bir müze duvarında iki paralel şerit arası 5 m. Aralarına 12 m tabanlı bir üçgen pano ve 6 m tabanlı bir paralelkenar pano (eğik kenarı 13 m) asılacak. Panoların alanlarını yaz ve gerekçeni seç.",
  ["Üçgen panonun alanını yaz.", "Paralelkenar panonun alanını yaz.", "Gerekçeni seç."],
  A(N('alan', 'Üçgen pano (m²)', 'order', role='sonuc', plot='p1', answer=30, traps=[tr(60, NH, 'para(12,5)')]),
    N('alan', 'Paralelkenar pano (m²)', 'order', role='sonuc', plot='p2', answer=30, traps=[tr(78, SL, 'para(6,13)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        C("İkisinin de yüksekliği 5 m; 12 × 5 ÷ 2 = 6 × 5 = 30.", "A('p1') == A('p2') == 30"),
        W("Paralelkenar pano büyük; eğik kenarı 13 m olduğu için 78 m².", SL, "A('p2') == para(6,13)"),
        W("Üçgen pano büyük; tabanı daha uzun olduğu için 60 m².", NH, "A('p1') == para(12,5)")])),
  "Üçgen 12 × 5 ÷ 2 = 30, paralelkenar 6 × 5 = 30; eşit.", [], context='müze')

# ============================ L12 VAKA 2 — Rıhtım Mahallesi
T('066', 12, 'case', '1ab', 'İskele Kahvesinin Karo Zemini', 'iskele kahvesi',
  'm² ile dm² ilişkisini kullanarak karo sayısını bulma',
  {}, [4, 10], 'karo_atolyesi',
  ('lay_tiles', "Vaka sabahı: iskele kahvesinin dört çerçevesi yanar; öğrenci karo sayısını yazınca karolar dökülür ve masalar dizilir."),
  "Rıhtım günü, sabah: iskele kahvesinin zemini dört tane 1 m × 1 m'lik bölüm. Hepsi 1 dm × 1 dm karolarla kaplanacak. Kaç karo gerekir? Gerekçeni seç.",
  ["Karo sayısını bul.", "Gerekçeni seç."],
  A(N('karo', 'Karo sayısı', 'lay_tiles', role='sonuc', big='m', small='dm', perSide=10, count=4, answer=400, traps=[tr(40, UL)]),
    N('secim', 'Gerekçe', 'lay_tiles', role='gerekce', obj='birim_karosu', options=[
        W("4 m = 40 dm; 40 karo.", UL, "conv(4,'m2','dm2') == 40"),
        W("Her m² 1000 dm² olduğundan 4000 karo gerekir.", UL, "conv(4,'m2','dm2') == 4000"),
        C("Her m² 100 dm²; 4 m² = 400 dm².", "conv(4,'m2','dm2') == 400")])),
  "4 m² = 400 dm² → 400 karo.", [])

T('067', 12, 'case', '1c 3a', 'Balıkçı Teknesinin Güverte Boyası', 'tekne güvertesi',
  'Farklı birimlerdeki iki yüzeyi cm²ye çevirip toplama',
  {}, [3, 2500, 100], 'birim_merdiveni',
  ('ladder', "Vaka öğlesi: güverte kartı merdivende cm² basamağına iner, iki kart aynı basamakta birleşir ve boya kutusu dolar."),
  "Rıhtım günü, öğle: teknenin güvertesi 3 m², dümen kabininin tavanı 2500 cm². İkisi aynı boya ile boyanacak; boya cm² ile hesaplanıyor. Toplam alanı yaz ve gerekçeni seç.",
  ["3 m²'yi cm²'ye çevir.", "Topla.", "Gerekçeni seç."],
  A(N('sayi', 'Toplam (cm²)', 'ladder', role='sonuc', expr="conv(3,'m2','cm2') + 2500", answer=32500,
      traps=[tr(2503, UM, '3 + 2500'), tr(2800, UL, '3 * 100 + 2500')]),
    N('secim', 'Gerekçe', 'ladder', role='gerekce', obj='birim_karosu', options=[
        W("3 m² = 300 cm²; toplam 2800 cm².", UL, "conv(3,'m2','cm2') == 300"),
        C("3 m² = 30000 cm²; 30000 + 2500 = 32500 cm².", "conv(3,'m2','cm2') == 30000"),
        W("Birimler farklı ama sayılar toplanabilir: 2503.", UM, "conv(3,'m2','cm2') == 3")])),
  "3 m² = 300 dm² = 30000 cm²; 30000 + 2500 = 32500 cm².", [])

T('068', 12, 'case', '2ab 3c', 'Liman Ofisinin Eğik Bahçesi', 'liman ofisi bahçesi',
  'Paralelkenar bahçeyi kaydırıp alanı bulma',
  {'p1': Pa(16, 5, 13)}, [16, 5, 13], 'kaydirma_kizagi',
  ('shear', "Vaka ikindisi: öğrenci bahçenin ucunu kaydırır; doğru siparişte liman ofisinin önüne çim serilir."),
  "Rıhtım günü, ikindi: liman ofisinin bahçesi paralelkenar; taban 16 m, eğik kenar 13 m, yükseklik 5 m. Kaydır, alanı yaz ve gerekçeni seç.",
  ["Kaydır.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('kaydir', 'Kaydır', 'shear', plot='p1', answer=[16, 5]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=80, traps=[tr(208, SL, 'para(16,13)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        W("13 m'lik eğik kenar yüksekliktir; 16 × 13 = 208.", SL, "A('p1') == para(16,13)"),
        C("Kaydırınca 16 × 5 dikdörtgen: 80 m².", "A('p1') == rect(16,5)"),
        W("Kaydırınca parça atılır; alan 80'den az olur.", SL, "A('p1') < rect(16,5)")])),
  "16 × 5 = 80 m².", [])

T('069', 12, 'case', '2b 3e', 'Fener Önündeki İkizkenar Üçgen', 'fener önü üçgeni',
  'Üçgen parselin alanını ikiz yöntemiyle bulma',
  {'p1': Tr(18, 12, [15, 15])}, [18, 12, 15], 'ikiz_ucgen',
  ('twin', "Vaka akşamı: öğrenci ikizi ekler; doğru siparişte üçgen parsele çiçek dikilir ve fenerin ışığı yanar."),
  "Rıhtım günü, akşam: fener önündeki üçgen parselin tabanı 18 m, eğik kenarları 15'er m, yüksekliği 12 m. İkizi ekle, alanı yaz ve gerekçeni seç.",
  ["İkizi ekle.", "Alanı yaz.", "Gerekçeni seç."],
  A(N('ikiz', 'İkiz', 'twin', plot='p1', answer=[18, 12]),
    N('alan', 'Alan (m²)', 'order', role='sonuc', plot='p1', answer=108, traps=[tr(216, NH, 'para(18,12)'), tr(135, SL, 'tri(18,15)')]),
    N('secim', 'Gerekçe', 'twin', role='gerekce', obj='parsel', options=[
        W("İkizle oluşan paralelkenarın tamamı 216 m² eder; bahçe parseli odur.", NH, "A('p1') == para(18,12)"),
        W("Eğik kenar 15 ile 18 × 15 ÷ 2 = 135.", SL, "A('p1') == tri(18,15)"),
        C("İki eş üçgen 18 × 12 = 216 yapar; parsel yarısı, 108 m².", "A('p1') == para(18,12) // 2")])),
  "18 × 12 ÷ 2 = 108 m².", [])

T('070', 12, 'case', '2c 3e', 'Kanal Yolundaki Eş Alanlı Parseller', 'kanal yolu parselleri',
  'Aynı paralel yollar arasında yarı tabanlı paralelkenar ile üçgenin alanlarının eşitliğini değerlendirme',
  {'p1': Pa(10, 4, 5), 'p2': Tr(20, 4)}, [10, 4, 5, 20], 'paralel_yollar',
  ('stake', "Gün sonu: öğrenci tek kazığı iki parselin üstünden kaydırır; iki parsele aynı sayıda fener dikilir."),
  "Rıhtım günü, gün sonu: kanal yolundaki iki paralel yol arası 4 m. Aralarında 10 m tabanlı paralelkenar (eğik kenar 5 m) ve 20 m tabanlı üçgen var. Toplam alanı yaz ve iki parseli karşılaştıran gerekçeni seç.",
  ["Toplam alanı yaz.", "Gerekçeni seç."],
  A(N('sayi', 'Toplam (m²)', 'order', role='sonuc', expr="A('p1') + A('p2')", answer=80,
      traps=[tr(120, NH, 'para(10,4) + para(20,4)'), tr(90, SL, 'para(10,5) + tri(20,4)')]),
    N('secim', 'Gerekçe', 'stake', role='gerekce', obj='yukseklik_kazigi', options=[
        C("İkisi de 40 m²: yükseklik ortak 4 m, üçgenin tabanı iki kat ama alanı yarıya bölünür.", "A('p1') == A('p2') == 40"),
        W("Üçgen büyük; tabanı iki kat olduğu için 80 m², toplam 120 m².", NH, "A('p2') == para(20,4)"),
        W("Paralelkenar büyük; eğik kenar 5 olduğu için 50 m².", SL, "A('p1') == para(10,5)")])),
  "10 × 4 = 40 ve 20 × 4 ÷ 2 = 40; toplam 80 m².", [])

write('part-B.json')
