# Uzay Kaptanı · G06-02-01 · Aşama 1

## 1. Kaynak ve sınır

Yerel FEN.pdf (SHA-256 a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97), TYMM 2026–2027, [kaynak kaydı](https://tymm.meb.gov.tr/assets/pdf/fen-bilimleri-dersi_20260902_111309_119.pdf). curriculum/grade-06/outcomes/FEN.json içindeki iki doğrulanmış kaydın özetiyle eşleşir. Aşağıdaki ifadeler süreçlerin özeti. Metin hakkı kayıtta unverified. PDF ve resmî soru dağıtılmaz.

| Sayfa | Kod / yerel kimlik | Bileşen ve dilim kanıtı |
|---|---|---|
|112|FB.6.1.1 / G6-FEN-1|a nitelik belirleme (sonda), b ayırma (rotaya alma/çıkarma), c gruplama (bağlı duraklar), ç etiketleme (ölçüt ve grup adıyla kayıt). Serbest grup adı üretimi sonraki aşamada.|
|112|FB.6.1.2 / G6-FEN-2|a model önerme (taramadan önce üç yerin sırası), b yeni kanıtla yenileme (hayalet, yeni sıralama, iki uçtan dayanak).|
|113|Her ikisinin öğretim uygulaması|Güneş'e yakınlık, uydu ve halka varlığı, göreli hacim, karasal/gazsal. **Uydu sayısı verilmez.** Mars ile Jüpiter arasında asteroit kuşağı. Modeller karşılaştırılıp düzeltilir. Gök taşı, meteor, meteorit, çukur, Biruni ve grup araştırması tam kapsam için açık.|
|114|Zenginleştirme|Ölçekli hacim tasarımı ayrıca ele alınır. Sıra modeli eşit aralık veya gerçek çap iddiası taşımaz. Aynı ölçek matematiksel olarak mümkün, tablet görünümünde küçük gezegenler seçilemeyecek kadar küçük kalır. Plüton bir cüce gezegen, sekiz gezegene eklenmez. Bu bilgi ölçülmez.|

Güneş yıldızdır, gezegenler Güneş çevresinde, doğal uydular bir gezegen çevresinde dolanır. İnce halkalar şematik vurgulanır. Uranüs ve Neptün buz devidir, programdaki iki sınıflı gösterimde gazsal dış gezegenlerle yer alır. Göreli hacim sırası küçükten büyüğe Merkür, Mars, Venüs, Dünya, Neptün, Uranüs, Satürn, Jüpiter. Hacim sırası ile uzaklık sırasının aynı olmadığı iki ters çiftle sınanır. Ekranda sıra numarası yerine yaklaşık ölçüm gösterilir: ışığın Güneş'ten ulaşma süresi 3, 6, 8, 13, 43, 80, 160, 250 dakika (ortalama uzaklık × 8,317 dk/AB, yuvarlanmış) ve çap 4.900, 12.100, 12.800, 6.800, 143.000, 120.500, 51.100, 49.500 km (ekvator çapı, yuvarlanmış). Sayılar ezber hedefi değildir, yalnız karşılaştırma kanıtıdır. Her gezegenin günlük bilgisi tasks.json içindeki fact alanındadır, ölçülmez ve öğretmen kontrolü bekler. Sonda bir veri simülasyonu. Sayfadaki program ölçütlerini kullanır, tek tek gezegen verilerinin ayrıca öğretmen ve bilimsel kaynak kontrolü açık.

## 2. Dilim ve onarım

Tek macera kökü L01. Sözleşme için fazların ayrı girişleri aşağıda. V8'in 23 aday seviyesinin yerine kesin seviye listesi ilan edilmez. Özgün görev aileleri için somut düzen, hedef, ölçüt ve varyant kaynağı tasks.json. Her ölçümde ilk model, son düzen, yöntem ve dayanaklar ayrı kaydedilir. Ara düzeltmeler serbest. Kesin denetimde grubun tüm üyeleri veya üçlü düzen, doğru özellik ve iki karşıt örnek (sıralamada iki uç) birlikte gerekir.

| Kök | İçerik → SDK | İş |
|---|---|---|
|L01|model|İniş için Mars'ı sınayan çalışılmış uçuş, Jüpiter ile karşılaştırma|
|L02|guided|Uydusu olmayan duraklara yayın ağı kur|
|L03|guided_faded → partial|İnce halkalar dahil ortak özelliği bul|
|L04|diagnostic|Hacme göre dizilmiş yanlış yörünge modelini onar|
|L05|independent|İki ayrı telsiz görevi, grup kur ve sırayı onar|
|L06|transfer|Müze sergisi için hacim düzeni ve gözlemevi ağı|
|L07|exam|Düz sayfada iki özgün veri problemi, ölçüt ve yapılandırılmış yanıt. MEB sorusu yok.|

| Hata | Dünya ve neden | Onarım |
|---|---|---|
|E_SURFACE|İniş izi kesilir. Gazsal devlerde ayak basılacak katı yüzey yok.|L01|
|E_MOON|Kesik iletişim yayı. Uydu gezegen çevresinde dolanır, halka ile aynı değildir.|L02|
|E_RING|Halka taraması açılır. İnce halkalar uzaktan zor görülür.|L03|
|E_DISTANCE|Işık daha yakına konan gezegene daha geç ulaşır. Çap uzaklık göstermez.|L04|
|E_SIZE|Maketler gerçek boy oranına geçer. Uzaklık arttıkça gezegen büyümez.|L04|
|E_METHOD|Yanlış araç kendi sonucunu gösterir. Sorulan özelliği ölçmeyen veri gerekçe olamaz.|L01|
|E_PAIR|Aynı gruba dönen bağlantı. Ayırıcı iki kayıt gerekir.|L02|

Hata anında yerinde onarım, ardından farklı üçlü ile tekrar ölçüm. Her hatalı veya yardımlı ana görev için farklı bir üçlüyle bir ek görev verilir. Onarım varyantı sonsuz tekrar üretmez. Hatalı veya yardımlı turda ustalık yok. Ustalık yalnız L05'te iki temiz görevle. İleri ölçümler ve gecikmeli tekrar öğretmen incelemesine açık.

## 3. Çakışma sınırı

| Katalog | Mekanik | Bu oyunda yasak |
|---|---|---|
|G06-02-02 Gölge Avcısı|Güneş tutulması, hizalama|Güneş–Ay–Dünya dizme, ışık kesme ve gölge, FB.6.1.3–4|
|G06-02-03 Ay Görevi|Ay tutulması, yörünge ve gölge değiştirme|Ay evresi, Dünya gölgesini değiştirme, tutulma karşılaştırma, FB.6.1.3–4|
|G06-02-01 Uzay Kaptanı|Yalnız gezegen maketlerini sıraya taşıma, nitelik ağı ve ölçüm|Gerçek yörüngeyi değiştirme, hız/çekim hesabı, gerçek ölçekten sonuç çıkarma|
