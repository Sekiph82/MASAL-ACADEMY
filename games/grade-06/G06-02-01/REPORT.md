# Uzay Kaptanı • G06-02-01 • Aşama 1 inceleme raporu

24 Aralık 2026 • kuvvet-arenasi • 6. sınıf Fen Bilimleri • Android Chrome yatay tablet

[Oyun girişi](game/index.html) · [Komutlar](RUN.md) · [GDD](design/GDD.md) · [İçerik](../../../content/v9/science/solar-captain/SPEC.md) · [Devir notu](NOTES-for-claude.md)

**Durum** — Dilim ilk bağımsız incelemeye hazırlandı. Puan henüz verilmedi. Öğretmen, öğrenci ve gerçek cihaz kabulü açık.

## Kapsam ve kaynak

Yerel TYMM 2026–2027 FEN.pdf ile curriculum/grade-06/outcomes/FEN.json karşılaştırıldı. PDF SHA-256 değeri a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. PDF depoya alınmadı. Aşağıdaki açıklamalar süreç özetidir.

| Sayfa | Çıktı | Oyundaki karşılığı |
|---|---|---|
|112|FB.6.1.1 • G6-FEN-1|a özellik belirleme, b ayırma, c gruplama, ç etiketleme. Sonda kaydıyla rota üyeliğini karşılaştırma ve ölçüte göre grubu kaydetme. Grup adını sistem verir.|
|112|FB.6.1.2 • G6-FEN-2|a bilimsel model önerme, b yeni bilgiyle modeli yenileme. Taramadan önce üç maketin sırasını belirleme, ilk izi görerek yer değiştirme ve iki uçtaki veriyi bağlama.|
|113|Öğretim uygulaması|Güneş'e yakınlık, göreli hacim, halka ve doğal uydu varlığı, karasal/gazsal sınıflama. Program uydu sayılarını dışarıda tuttuğu için yalnız varlık gösteriliyor. Asteroit kuşağı Mars ile Jüpiter arasında.|
|114|Zenginleştirme|Ölçekli hacim tasarımı ileri çalışma. Ekrandaki model sıralamayı gösterir. Ortak ölçekte çizim mümkün olsa da küçük gezegenlerin tablet ekranında seçilmesi güçleşir. Plüton bilgisi ek açıklamadır.|

FB.6.1.3 ve FB.6.1.4 kapsam dışında. G06-02-02 Gölge Avcısı ile G06-02-03 Ay Görevi için ayrılan hizalama, tutulma ve gölge mekanikleri kullanılmadı. Açık kalan içerik başlıkları ve yedi hata kodunun onarım eşlemesi SPEC içinde. Sınav soruları özgün. Resmî MEB değerlendirmesi için ayrı kaynak ve kullanım izni gerekiyor.

## 24 Aralık turu: bulunan zayıflıklar ve yapılanlar

| Bulgu | Durum |
|---|---|
| Kanıt olarak "yakınlık sırası 4", "hacim sırası 2" yazıyordu, yani yanıtın kendisi veriliyordu | Işık süresi (dk) ve çap (km) gösteriliyor, öğrenci karşılaştırıyor |
| Venüs, Jüpiter gibi kuşaklı çizilmişti. Dünya'nın kıtaları rastgeleydi | Sekiz gezegen ve Güneş için yeni yüzeyler. Venüs bulutlu, Dünya kıtalı, Uranüs yan yatık |
| İnce halkalar taramadan önce görünüyordu, halka görevinin yanıtı ekrandaydı | Halkalar yalnız tarayıcıyla açılıyor |
| Müzedeki maket boyları yanıtı önceden gösteriyordu | Maketler eşit başlıyor, ölçümden sonra gerçek boy oranına geçiyor |
| Finalde kayalar Jüpiter'in içinden geçiyordu, gezegen adı yoktu | Kuşak Mars ile Jüpiter arasına yerleşti, adlar eklendi |
| Ölçüt yan panelde oklarla dönen bir seçenek listesiydi | Dünyadaki raftan beş araç. Her aracın uzayda ayrı bir deneyi var |
| Sonuç hemen yazıyla geliyordu, merak anı yoktu | Gemi gezegenleri dolaşıyor, sonuçlar sırayla açılıyor |
| Hata iletileri geneldi | İleti çelişen gezegeni ve ölçülen değeri söylüyor. Yanlış araç önce bildiriliyor |
| Tekrar oynama nedeni zayıftı | Keşif günlüğü, haritada gezegene dokunma, gerçek uzaklık görünümü |
| Bir piksellik çizgiler, sönük müze | Işık boncuklu kablolar, halka işaretler, kaideler ve bulutsu arka plan |

## Oyuncu ne yapıyor?

Kıvılcım'ın dönüş haritası bozuldu. Ada, Mars için ilk iddiayı gösteriyor. Kaptan gemiyi uçurup sondayı deniyor. Sonraki uçuşlarda öğrenci raftan ölçüm aracını seçiyor, gezegenlere rota işareti koyuyor veya maketleri sürükleyip sıralıyor. Öğrenci haritayı değiştirince ilk tahmin kesik iz olarak görünüyor. Öğrenci ölçümle ters düşen bağlantıyı düzeltiyor ve iki kaydı kabloyla birleştirerek kararını gerekçelendiriyor. Onarılan röleler istasyonda birikiyor. Finalde sekiz gezegenli hareketli harita açılıyor.

Tek macerada altı ana görev var. L01 örnek, L02 rehberli, L03 azalan destek, L04 tanı, L05 iki bağımsız görev. L06 müze ve gözlemevi uygulamalarını, L07 iki ayrı sınav problemini ekliyor. Böylece 10 ana kayıt ve 18 alternatif üçlü bulunuyor. 28 kayıt, 28 farklı mekanik anlamına gelmiyor. Her hatalı veya yardımlı ana görevden sonra farklı bir görevle yeniden ölçüm yapılıyor. S.mastery yalnız L05'te iki hatasız ve yardımsız çözümle yazılıyor.

Önceki erken incelemelerden hareketle iddia uçuş önüne taşındı. Ölçümler gezegenlerin yanında, gemi geçtikçe görülüyor. Uçuşlarda son ürün bir ağ veya maket düzeni. Gerekçe, sensör ölçütü ve iki örnekle yapılandırılıyor. Serbest anlatım, öğrencinin kendi grup adını yazması ve serbest ölçekli sekiz cisim tasarımı bu dilimde yok. Gözlem sırasında ilk dakikadaki ilgi ve yaklaşık 30 saniyelik karar hedefi ayrıca ölçülmeli.

## Sahne, lisans ve çalışma zamanı

- [Kaynak kaydı](art/source/PROVENANCE.md) ve [varlık manifesti](game/assets/manifest.json) kaynak, lisans ve dosya özetlerini içeriyor. 4 GLB toplam 242.584 bayt: Ada (Kenney Mini Characters 2.0, CC0), Kıvılcım, platform ve sonda (özgün, CC0). Güneş, gezegen, halka ve bulutsu yüzeyleri [tools/textures.py](tools/textures.py) ile üretilen özgün WebP dosyaları. Paket yaklaşık 2,0 MB.
- Academy önbelleğinde GLB uzantısı olmadığı için aynı baytlar assets/models.js içinde de var. WebP uzantısı önbellek listesinde.
- Perspektif eğimi görevlerde 38°, final haritasında 43–50°. Tek parmakla döndürme, iki parmakla yakınlaştırma, ortalama, window.__VIEW3D__.camera(), hareket azaltma, 2D yedek ve yerel kayıt var. Tam yörünge hareketi finalde görülüyor.
- Yerel masal-sfx üretimi, 6101 tohumu, sekiz tarif, 12 OGG, 143.871 bayt. Ses düğmesi #mute. Sesli okuma cihazdaki yerel Türkçe sese bağlı. İnsan dinleme testi ve Android ses motoru kontrolü yapılmadı.
- Yerel vendor/game-anything kopyasında https://github.com/HKUDS/Game-Anything kaydı, MIT, v0.1.3, 6f511d44e692e95e66f89361a54db726387dbc5b sabitlemesi incelendi. Ağ sınırı nedeniyle GitHub'a bağlanılmadı. Mevcut Node v24.22.3 ve harness/cli/ga.mjs kullanıldı. Tarayıcı, 3D, diorama, gerçek zamanlı sahne, Godot ve Unity seçeneklerinden yerel Three r187 ve GLTFLoader yolu seçildi. Trafik ve denge örneklerinin kuralları bu göreve uymuyor. Referans uygulamalardaki çekirdek, köprü, yerelleştirme ve arayüz kalıbı oyun içinde paketli. Başka oyuna çalışma zamanı bağımlılığı yok.

## Yerel doğrulama (24 Aralık 2026)

[Birim](qa/evidence/unit.txt) · [verify-games](qa/evidence/verify.txt) · [ön kontrol](qa/evidence/precheck.txt) · [dokunma senaryosu](qa/evidence/smoke.txt)

- Oyunun birim testleri 11/11 geçti. verify-games PASS. Ön kontrol 7 PASS, 4 WARN, 0 FAIL.
- Dokunma senaryosu 1280×560 ve 1400×876 görünümlerinde baştan sona oynadı. Yanlış tahmin, onarım, çevrimdışı yeniden yükleme, sürükleme, yakınlaştırma ve ses kapatma sınandı. WebGL kapalıyken 2D yedek sona ulaştı.
- En yüksek ölçüm 97 çizim çağrısı ve 93.560 üçgen. Yükleme yerel Chrome'da 0,9–1,0 sn. Gerçek SM-X810 ölçülmedi.
- **WARN 3 ve 4** Sayı girişi ve kesir olmadığı için uygulanamıyor. **WARN 9** Ön kontrol ses başlangıcını göremiyor, dokunma senaryosu altı ses kaynağı saydı. **WARN 10** Gezegenler, halkalar ve yörüngeler küre ve halka geometrisidir. Gök cisimleri için bu bilinçli bir seçim, gemi, sonda, platform ve Ada GLB modelidir.
- Önceki tam birim koşusunda bildirilen iki hata yeniden üretilemedi. 24 Aralık tam koşusunda bu oyuna ait hata çıkmadı.

## Açık kalanlar

- Bilimsel veriler ve günlük bilgileri öğretmen kontrolü bekliyor. İzinli MEB soruları, ön testle atlama ve gecikmeli ölçüm yok.
- Gerekçe cümlesini oyun kuruyor. Öğrenci aracı ve iki kanıtı seçiyor ama cümleyi kendisi yazmıyor, gruba kendi adını vermiyor.
- Uçuşların sırası aynı: tahmin, araç, uçuş, kanıt. Çeşitlilik beş deneyden ve müzeden geliyor.
- Gök taşı, meteor ve krater konuları bu dilimde yok.
- Sesler insan tarafından dinlenmedi. Öğrenci gözlemi yapılmadı.
- Görüntüler qa/shots klasöründe.
