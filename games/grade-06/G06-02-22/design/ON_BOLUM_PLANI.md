# Elektrik Dedektifi: 4 bölümden 10 bölüme

Sahip isteği (2026-12-25): "Görsel olarak mükemmel olmuş. Daha uzun süre oynanabilir olmalı, 4 değil 10 bölüm mesela."
Durum: plan. Kazanım yalnız **FB.6.6.1** (`G6-FEN-30`): "Maddelerin elektriği iletip iletmediğini deneyle gösterir."
Kapsam dışı: ampul parlaklığı, direnç, devre sembolü (G06-02-20 ve G06-02-21'in işi).

## İlke
- Bölüm sayısı aynı işi tekrarlayarak artmaz. Her bölümde yeni bir dedektiflik işi **ve** dövüşte yeni bir durum vardır.
- Görünüm, kahraman, dövüş duygusu ve ölçme aracı korunur.
- Her bölüm tek başına kısa bir oturumdur. Bölüm sonunda kayıt alınır, süre baskısı yoktur.

## Bölümler
| Sıra | Kimlik | Bölüm | Aşama | Yeni iş | Somut örnek ve doğru cevap | Dövüşte yeni olan |
|---|---|---|---|---|---|---|
| 1 | L01 | Sönen fener | Öğretilir | İki yere dokun, lambaya bak | Bakır tel yakar, plastik cetvel yakmaz | Sönük vuruş, sonra ışıklı vuruş |
| 2 | L02 | Kabuklu gölgeler | Yardımlı | Bir eşyada iki madde | Kablonun teli iletir, kılıfı iletmez | Kabuk yalnız kule ışığında açılır |
| 3 | L05 | Kararan sokak | Yardımlı | Arıza bul: takılı üç parçadan bozanı ölçerek ayır | Bakır, seramik, folyo takılı; seramik çıkar, anahtar girer | Lambalar sırayla yanar, her lamba bir sokağı temizler |
| 4 | L03 | Kaçak yol | Bağımsız | Bir yer kapanır, bir yer açık kalır | Folyo yola, cam ayırıcıya | Hızlı gölgeler |
| 5 | L06 | Yağmurlu değirmen | Yardımlı | Sıvılar ve ıslanan eşya | Tuzlu su yakar; saf suyla yapılmış şekerli su ve yağ yakmaz; kuru bez yakmaz, tuzlu suyla ıslanan bez yakar | Yağmur; ilk reis |
| 6 | L07 | Güvenli asa | Bağımsız | Alet yap: iç yol iletken, tutulan yer yalıtkan | İçte bakır, sapta kauçuk; tersinde Işıl asayı tutamaz, neden söylenir | Yapılan asa bu bölümün vuruşunu belirler |
| 7 | L08 | Karasis'in defteri | Bağımsız | Yanlış genellemeyi çürüten eşyayı bul | "Yalnız metaller iletir" sözünü grafit çürütür; "Parlak olan iletir" sözünü cam çürütür | Her çürütülen söz bir gölge kalkanını kırar |
| 8 | L09 | Kapalı kutu | Bağımsız | İçi görünmeyen kutunun hangi iki ucu bağlı, ölçerek bul | 4 uç, 6 çift; yalnız ölçülen kanıtla kablo bağlanır | İki kule nöbetleşe yanar |
| 9 | L10 | Gölge pazarı | Transfer | Yeni eşyalar: önce hangi ölçümün gerektiğini seç, sonra tahmin, sonra ölçüm | Kurşun kalemde uçtan uca ölç; kablolu kulaklık fişinde metal halka ile plastik halkayı ayır | Yolu ortada kesen gölge |
| 10 | L04 | Büyük Karasis | Transfer | Görünüşü aynı ikizler ve üç yol; ipucu yok | İki kaşık, iki siyah çubuk, iki su | Son reis, önceki bölümlerin gölgeleri birlikte |

## Defterdeki sözler (7. bölüm)
Çürütülebilenler: "Yalnız metaller iletir", "Parlak olan her şey iletir", "Siyah olan hiçbir şey iletmez", "Sert olan her şey iletir", "Bütün sıvılar iletir".
Bir söz çürütülemez: "Bütün metaller iletir." Doğru hareket, birkaç metali ölçüp "çürütemedim" demektir. Oyun bunun kanıtı güçlendirdiğini, her metali denemeden kesin ispat olmadığını kısa bir cümleyle söyler.

## Yanlış → geri dönüş
| Kod | Yanlış | Döndüğü bölüm |
|---|---|---|
| E_NOTEST, E_READ, E_OPEN | ölçmeden karar, lambayı ters okuma, boşluğa yalıtkan | L01 |
| E_PART | yanlış parçayı ölçmek | L02 |
| E_FAULT | sağlam parçayı bozuk saymak | L05 |
| E_LEAK | ayırıcıya iletken | L03 |
| E_WET | kuru ile ıslağı aynı saymak | L06 |
| E_GRIP | tutulan yere iletken | L07 |
| E_CLAIM | sözü çürütmeyen eşyayı kanıt saymak | L08 |
| E_PAIR | ölçmeden kutu ucu bağlamak | L09 |

## Bilim ve güvenlik
- Araç, pilli ve hassas bir test lambasıdır. Musluk suyu ve ıslak odun gibi sonucu belirsiz eşyalar kullanılmaz.
- Yağmurlu bölümde ıslak elle prize ve elektrikli alete dokunulmayacağı söylenir. Hiçbir sahnede şebeke elektriğiyle deney yoktur.
- Yol bir yerde açıksa devrenin hiçbir yerinde akım gösterilmez. "Açık" ve "kapalı" sözcükleri ters kullanılmaz.
- Şekerli su, limon suyu ve ıslak bez sonuçları için öğretmen onayı istenir; onaya kadar limon suyu kullanılmaz.

## Kayıt uyumu (oyun canlıda)
- Eski kimlikler L01, L02, L03 ve L04 aynı işi göstermeye devam eder; sıra değişir, kimlik değişmez.
- Eski kayıt açılır: bitirilen bölümler bitmiş kalır. Eski oyunu bitirenin bütün bölümleri açık olur. Kilit, sıra numarasıyla değil kimlikle taşınır.

## Kabul
- 10 bölümün her biri 1400x876 ve 1280x560'ta gerçek dokunmayla oynanır; yanlış yollar denenir; her ekrana bakılır.
- Rastgele dokunan ve ölçmeden seçen oyuncu bağımsız bölümlerde ustalık alamaz.
- Eski kayıtla açılış testi, her yeni hata kodu için test, bölüm başına süre ölçümü.
- Yeni eşya görselleri mevcut stille (codex-imagegen) üretilir ve manifeste yazılır.
- Bağımsız inceleme: en az 80, her alan en az 3, kritik hata yok. Sonra sahip onayıyla yayın.
