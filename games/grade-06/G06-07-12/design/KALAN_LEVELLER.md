# Mini Oyun Stüdyosu — kalan leveller (plan; hiçbiri yapılmadı)

Durum: 11 bölüm, 23 farklı + 22 tekrar oynanabilir. 20 level kuralı gereği burada durulur (`docs/GOREV_HEDEFI.md`).
Plan: 71 yeni farklı + 64 yeni tekrar. Toplam 180 = 94 farklı + 86 tekrar. Bu sayılar plandır; yazılırken tekrar çıkan iş silinir ve gerçek sayı bildirilir.

## Ortak kurallar

- Tekrar aynı bölümde art arda gelir, bölüm öğrenilene kadar sürer; yeni nesne/sayı/sahne, doğru yanıt başka yerde, yardım azalır. Atlama yok. Bölüm yardımsız doğru çözümle öğrenilir.
- Yanlışta: oyun içinde davranış görünür, sonra neden söylenir. Çözüm söylenmez; iki yanlıştan sonra bakılacak yer gösterilir.
- Yargı bütün oynayışları kapsar (bütün dokunuş dizileri / bütün eşyalar) ve testte kaba kuvvetle sınanır.
- Sınır: adım adım hata izleme Bug Hunter’ın (07-11) işidir; burada yok. `SEVIYE_PLANI.md`’deki “Adım adım” bölümü yerine “Kendi bloğun III” planlandı.
- Çıktı kodları `curriculum/grade-06/outcomes/BTY.json`. BTY.6.6.3 programda var, bu dosyada kaydı yok: yapımdan önce doğrulanıp eklenmeli.
- MEB sorusu: bu ders için proje dizininde soru yok. Yeri: her bölümün sonundaki ara istasyon, hedef toplam 20. Kaynak ve kullanım hakkı doğrulanana dek BLOCKED; özgün soru MEB diye etiketlenmez.
- Gizlilik: kamera, mikrofon, ağ, gerçek yapay zekâ servisi yok; skor tablosu yalnız takma ad.

Satır biçimi: **kimlik** iş (örnek) → doğru yanıt/ölçüt · `HATA` neden.

## 1. Kontrol ve kazanma (onar) — BTY.6.6.1 · 7 farklı + 6 tekrar
Görsel: mevcut bloklar; kaygan zemin, anahtar, sandık, zil. Ses: anahtar, sandık, zil.
Tekrar: nesne ve olay değişir (anahtar/sandık, zil/kapı); bozuk blok başka sırada.
- **K1** Sandık anahtarsız açılıyor → “yalnız anahtar varsa” eklenir · `KOSUL_YOK` kontrol edilmeyen şey her zaman olur.
- **K2** Zil her karede çalıyor → olay “zile değince” · `OLAY_SUREKLI` olay yanlışsa eylem durmaz.
- **K3** İki yıldız da alınmadan bayrak bitiriyor → koşul “puan 2 ise” · `ERKEN_BITIS` kazanma kuralı eksik.
- **K4** Tekrarla 3, platform 5 tahta istiyor → sayı 5 · `DONGU_SAYI` eksik tur boşluk bırakır.
- **K5** Döngünün içindeki “kutla” her tahtada çalışıyor → döngü dışına · `DONGU_ICI` içerideki her turda yinelenir.
- **K6** “Değilse” kolu boş: anahtarsız dokunuşta hiçbir şey olmuyor → “değilse: ipucu sesi” · `DEGILSE_YOK` iki durumun ikisi de yazılmalı.
- **K7** Kazanma ve yeniden başlama aynı olayda → ayrı olaylar · `OLAY_KARISIK` biten oyun hemen sıfırlanır.

## 2. Sayaç ustası (değişken) — BTY.6.6.1 · 6 farklı + 5 tekrar
Görsel: büyük sayaç tabelası, kalp yerine pil simgesi (kaybetme yok), hız oku. Ses: sayaç artışı, dolum.
Tekrar: başlangıç değeri, artış miktarı ve eşik değişir.
- **S1** Puan her oyunda eskisinden devam ediyor → “başlayınca puan 0” · `SIFIRLAMA_YOK` değişken eski değeri tutar.
- **S2** Büyük yıldız 1 puan veriyor, istek 3 → “puanı 3 artır” · `ARTIS_MIKTARI` sayaç söylenen kadar artar.
- **S3** “Puan 2 yap” her yıldızda → “1 artır” · `ATA_ARTIR` yapmak eskisini siler, artırmak ekler.
- **S4** Pil iki engelde bitiyor, istek üç → başlangıç 3 · `BASLANGIC` eşik başlangıçtan sayılır.
- **S5** Hız her dokunuşta artıp turp uçuyor → hız yalnız “pil alınca” artar · `OLAY_SUREKLI` değişken yanlış olayda büyür.
- **S6** İki ayrı sayaç gerekir (yıldız ve zil); tek sayaç karışıyor → ikinci değişken · `TEK_DEGISKEN` iki ayrı bilgi tek yerde tutulmaz.

## 3. Ses ve kare II — BTY.6.2.5, 6.2.8 · 4 farklı + 4 tekrar
Görsel: yeni kare şeritleri (dönme, el sallama). Ses: özgün üretilmiş “plop”, “vızz”, alkış.
Tekrar: kayıttaki fazlalık başta/sonda/ortada yer değiştirir; kare sayısı değişir.
- **V1** Kaydın ortasında öksürük → iki parça kesilip birleştirilir · `ORTA_KESIM` yalnız uç kırpmak yetmez.
- **V2** Alkış kazanmadan önce başlıyor → sesi ileri kaydır · `ZAMANLAMA` ses görüntüyle aynı anda başlamalı.
- **V3** Fon sesi konuşmayı bastırıyor → fonun sesi kısılır · `SES_DUZEYI` önemli ses duyulmalı.
- **V4** Dönme filminde bir kare iki kez → fazla kare çıkar · `KARE_FAZLA` yinelenen kare takılma yapar.

## 4. Kendi oyunun II (kur) — BTY.6.6.2 · 5 farklı + 5 tekrar
Görsel: hareketli platform, rüzgâr, ikinci kahraman kostümü. Ses: rüzgâr, platform.
Tekrar: yeni müşteri ve duygu; engel sayısı ve sınır değişir.
- **O1** “İki yoldan da bitsin” → üst ve alt yol kurulur; iki yol da kapıya varır · `TEK_YOL` istek bütün oynayışlarda aranır.
- **O2** “Hiç dokunmadan bitmesin” → en az bir engel zorunlu · `KENDI_BITIYOR` oyuncu karar vermiyor.
- **O3** “Yıldızı almak isteyene zor yol olsun” → yıldız ek zıplama ister · `SECIM_YOK` iki seçenek aynıysa karar yok.
- **O4** “Küçük kardeş için” → en çok iki zıplama, aralar geniş · `COK_ZOR` yaş isteğe ölçü koyar.
- **O5** “Önce kolay sonra zor” → engel aralığı gittikçe daralır · `SIRA_TERS` alışmadan zorlaşıyor.

## 5. Oyuncu testi II — BTY.6.6.2 · 4 farklı + 4 tekrar
Görsel: iki rapor kâğıdı, oyuncu izleri haritası. Ses: kâğıt.
Tekrar: takılma yeri ve nedeni (görememe, hız, kural) değişir.
- **T1** İki raporda farklı takılma → ikisinin ortak nedeni tek değişiklikle · `TEK_RAPOR` bir oyuncu herkes değil.
- **T2** Oyuncu yıldızı görmüyor → yıldız yola taşınır · `GORUNMUYOR` sorun hızda değil yerde.
- **T3** Oyuncu kapıyı bozuk sanıyor → kapalıyken “1 yıldız daha” yazısı · `GERIBILDIRIM_YOK` oyun nedenini söylemeli.
- **T4** Değişiklik sonrası yeniden test: eski sorun gitti, yenisi çıktı → geri al ya da düzelt · `TEKRAR_TEST` her değişiklik yeniden sınanır.

## 6. Oyun kartı II — BTY.6.6.2 · 3 farklı + 3 tekrar
Görsel: resimli kart, oyuncu balonu. Ses: mevcut.
Tekrar: yanıltan bilgi amaç/kontrol/kazanma arasında döner.
- **C1** Kartta kazanma koşulu yok → satır eklenir · `AMAC_YOK` oyuncu ne zaman biteceğini bilmiyor.
- **C2** Kart iki şeyi tek cümlede karıştırıyor → iki satıra ayrılır, sıraya konur · `SIRA_KARISIK` oyuncu yanlış sırayla yapar.
- **C3** Resimli simge yanlış hareketi gösteriyor → doğru simge · `SIMGE_YANLIS` resim de talimattır.

## 7. Düşman atölyesi II — BTY.6.6.1 · 3 farklı + 3 tekrar
Görsel: zıplayan makara, uyuyan düğme düşmanı. Ses: makara, horultu.
Tekrar: düşman davranışı ve temas yönü değişir.
- **D1** Düşman uçuruma yürüyor → “kenara gelince dön” · `KENAR` koşul kenarı da kapsamalı.
- **D2** Uyuyan düşman dokunulmadan uyanmasın → “yanında zıplanırsa uyan” · `OLAY_YANLIS` uyandıran olay seçilmeli.
- **D3** Basılan düşman hâlâ çarpıyor → “üstüne basınca kaldır” · `KALDIR_YOK` görünmeyen etki sürüyor.

## 8. Kendi bloğun II (tarifte değişen parça) — BTY.6.6.1 · 2 farklı + 2 tekrar
Görsel: blokta boş yuva. Ses: mevcut.
Tekrar: değişen parça (ses/sayı) ve çağıran olay sayısı farklı.
- **F1** İki dans yalnız seste ayrılıyor → blok + olayda ayrı ses · `TARIFE_COK` değişen parça tarife konmaz.
- **F2** Tarif içine döngü: “zıpla” 3 kez, iki olayda → blok içinde tekrarla · `BLOK_HAKKI` yinelenen kısım bir kez yazılır.

## 9. Kendi bloğun III (parametre) — BTY.6.6.1 · 5 farklı + 4 tekrar
Görsel: sayı/ses yuvalı blok. Ses: mevcut.
Tekrar: parametre türü ve çağrı sayısı değişir.
- **P1** “Köprü kur (sayı)”: 3 ve 5 tahtalık iki boşluk → tek blok, iki sayı · `SABIT_SAYI` tarif içindeki sabit her yerde aynı.
- **P2** Yanlış parametreyle çağrı → köprü taşıyor; çağrıdaki sayı düzeltilir · `PARAMETRE` tarif doğru, çağrı yanlış.
- **P3** “Selamla (ses)” bloğunu üç müşteride çağır → yalnız ses değişir · `KOPYA` üç ayrı blok gereksiz.
- **P4** Blok adı yanıltıyor (“zıpla” yazıyor, dönüyor) → ada uyan içerik · `AD_ICERIK` ad ne yaptığını söylemeli.
- **P5** İki blok birbirini gerektiriyor: önce köprü sonra kutla → çağrı sırası · `CAGRI_SIRASI` bloklar da sırayla çalışır.

## 10. Robi II (koşullu öneriler) — BTY.6.6.3 · 3 farklı + 4 tekrar
Görsel: mevcut Robi; koşul rozeti. Ses: mevcut.
Tekrar: hata türü (ters koşul, fazla bilgi, eksik satır) döner.
- **R1** Robi ters koşul yazıyor (“havadaysa zıpla”) → koşul değiştirilir · `TERS_KOSUL` satır doğru görünür, oyunda tersi olur.
- **R2** Robi istenen bir şeyi hiç yazmamış → hazır satırlardan biri eklenir · `EKSIK_SATIR` olmayan da hatadır.
- **R3** İki öneri listesi; biri isteğe uyuyor ama doğum tarihi istiyor → uyanı seçip satırı silmek · `GEREKSIZ_BILGI` çalışması güvenli olduğu anlamına gelmez.

## 11. Tanıyıcı II (işaret örneği) — BTY.6.6.3 · 5 farklı + 5 tekrar
Görsel: parmakla çizilen yıldız/halka/çizgi kartları; en benzeyen örnek gösterilir. Ses: tanıdı/tanımadı. Örnekler cihazdan çıkmaz. (`SEVIYE_PLANI`’ndaki “ses komutu” yerine; mikrofon yok.)
Tekrar: sınıflar ve test çizimleri değişir.
- **N1** İki işarete ikişer örnek çiz → yeni çizimlerin hepsi doğru sınıfta · `AZ_ORNEK` tek biçim her çizimi kapsamaz.
- **N2** Halka hep büyük çizilmiş, küçük halka tanınmıyor → küçük örnek ekle · `CESIT_YOK` örnekler farklılığı göstermeli.
- **N3** Bir örnek yanlış sınıfta → bulunup taşınır · `ETIKET` yanlış öğretilen yanlış tanır.
- **N4** Bir sınıfta çok, diğerinde bir örnek → dengelenir · `DENGESIZ` az örnekli sınıf kaçırılır.
- **N5** Tanınan işaret oyunda bloğa bağlanır (“halka çizilirse kalkan”); emin değilse sorsun → “değilse: yeniden çiz” · `EMIN_DEGIL` tanıyıcı yanılabilir, oyun bunu karşılamalı.

## 12. A mı B mi — BTY.6.6.2 · 5 farklı + 3 tekrar
Görsel: iki küçük oyun penceresi, oyuncu yüzleri. Ses: mevcut.
Tekrar: ölçüt (bitiren, anlayan, eğlenen) değişir.
- **A1** İki engel dizilişi aynı üç oyuncuya → daha çoğunun bitirdiği seçilir · `OLCUTSUZ` kendi beğenin ölçüt değil.
- **A2** A kolay ama sıkıcı, B zor; istek “heyecan” → B · `ISTEK_UNUTULDU` ölçüt müşterinin isteği.
- **A3** A ile B iki şeyde birden farklı → tek farklı yeni B kurulur · `IKI_DEGISIKLIK` hangisi etkiledi bilinemez.
- **A4** İki kart yazısı yarışır → oyuncuların takılmadığı · `TAHMIN` izlemeden seçilmez.
- **A5** Sonuçlar eşit → daha çok oyuncuyla yinelenir · `AZ_DENEME` eşitlik karar vermez.

## 13. Ne gerek, hangi araç — BTY.6.6.3 · 5 farklı + 4 tekrar
Görsel: müşteri sipariş kartı, araç rafı (blok, ses, film, tanıyıcı, Robi). Ses: raf.
Tekrar: ürün isteği ve gereksiz araç değişir.
- **G1** “Çizdiğim şekli tanısın” → tanıyıcı + koşul; ürün eksikse çizim tepkisiz · `ARAC_YANLIS` blok tek başına tanımaz.
- **G2** “Her seferinde aynı kural” → blok yeter, tanıyıcı gereksiz · `FAZLA_ARAC` kural belliyse örnekle öğretme yok.
- **G3** Siparişten gereken üç parçayı seç, eksikle dene → eksik görünür · `GEREKSINIM_EKSIK` istek parçalarına ayrılmalı.
- **G4** İstekte olmayan süsü eleyip önce çalışan çekirdeği kur · `ONCELIK` süs oyunu çalıştırmaz.
- **G5** Robi’den yardım istenecek cümleyi kartlardan kur (ne, ne zaman, ne olmasın) → Robi’nin ürettiği satırlar isteğe uyar · `ISTEK_BELIRSIZ` belirsiz istek yanlış öneri getirir.

## 14. Planlama tahtası — BTY.6.6.2 · 4 farklı + 4 tekrar
Görsel: iş kartları, tahta, eksik açılan sahne. Ses: kart yapıştırma.
Tekrar: proje ve bağımlılık sayısı değişir.
- **L1** Sahne, kural, test, teslim sıraya konur → her iş ön koşulundan sonra · `SIRA` kurulmayan sınanmaz.
- **L2** Bir kart büyük (“oyunu yap”) → küçük işlere bölünür · `IS_BUYUK` büyük iş izlenemez.
- **L3** Test sonrası düzeltme kartı eklenir, teslim sona kayar · `DONGU_YOK` sınama plana geri döner.
- **L4** İki iş birbirini beklemiyor, biri bekliyor → bekleyen doğru yere · `BAGIMLILIK` eksik iş yüzünden oyun eksik açılır.

## 15. Ses kurgusu — BTY.6.2.6, 6.2.7 · 5 farklı + 4 tekrar
Görsel: üç raylı zaman çizgisi, kaynak etiketi kartı. Ses: özgün üretilmiş fon, efekt, hazır okuma sesi; kayıt yok.
Tekrar: süre sınırı, parça sayısı ve olay değişir.
- **E1** Açılış cıngılı planı: fon → efekt → kapanış sırası · `PLAN_SIRA` kurgu plana uymalı.
- **E2** Plan 8 saniye, parçalar 12 → kırpılıp sığdırılır · `SURE` sınır planın parçası.
- **E3** İzinli ve izni belirsiz iki ses → izinli olan, kaynağı yazılır · `KAYNAK_IZNI` beğenmek kullanma hakkı vermez.
- **E4** Kazanma sesi ile çarpma sesi karışıyor → amaca uygun ses seçilir · `ANLAM` ses olayı anlatmalı.
- **E5** Dinleyici raporu “sonu birden kesiliyor” → sona yavaş kısılma · `GELISTIRME` üretilen dosya dinlenip düzeltilir.

## 16. Film planı — BTY.6.2.9, 6.2.10 · 5 farklı + 4 tekrar
Görsel: plan kartları (yakın, uzak, yazı), kare şeritleri. Ses: mevcut efektler.
Tekrar: hikâye (tanıtım, nasıl oynanır, kutlama) değişir.
- **M1** Tanıtım filmi planı: başlangıç, engel, bitiş kartları sıraya · `HIKAYE_SIRA` izleyen amacı anlamalı.
- **M2** Film plana uymuyor (kart atlanmış) → eksik sahne eklenir · `PLANA_UYMUYOR` plan ölçüttür.
- **M3** Yazı çok kısa görünüyor → süresi uzatılır · `OKUNMUYOR` yazı okunacak kadar kalmalı.
- **M4** Ses sahneden önce başlıyor → ses rayında hizalanır · `ESLEME` ses ve görüntü birlikte.
- **M5** İzleyici “nasıl oynanır anlamadım” → yakın plan dokunma sahnesi eklenir · `GELISTIRME` izleyiciye göre düzeltilir.

## 17. Son proje: yardımcılı oyun — BTY.6.6.1–6.6.3 · 0 yeni tür
Ayrı level sayılmaz; 1–16 öğrenildikten sonra gereksinim → yapım → sınama akışıyla istenirse eklenir.

## Toplam
Yeni farklı: 7+6+4+5+4+3+3+2+5+3+5+5+5+4+5+5 = 71. Yeni tekrar: 6+5+4+5+4+3+3+2+4+4+5+3+4+4+4+4 = 64.
