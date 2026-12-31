# G06-01-24 Matematik Adası — tasarım

Kaynak: Wildblocks (a-better-life/wildblocks, commit 8bcd299, MIT © 2026 Brandon Turner). Oyun yeniden çizilmedi; kaynağın kodu taşındı.

## Kaynağı eğlenceli yapan şeyler
- Koş, zıpla, sandık kır: her an yapacak bir hareket var.
- Kalp, canavar vuruşu ve düşme gerçek; heyecan korunur. Kalp biterse yalnız bulunulan durağa dönülür.
- Açılışta Big Burpo renkleri yutar; her durak adaya renk geri getirir.
- Canavar beslemek, köprü kurmak, taşa zıplamak: cevap bir eylemdir, dünya hemen tepki verir.

## Döngü
Durağa koş → görevi gör (kartta tek kısa cümle) → dünyadaki parçaları taşı / kır / zıpla / kol çek → dünya tepki verir → yol açılır → serbest oyun → sıradaki durak.

## Cevap nasıl verilir (ekranda cevap düğmesi yoktur)
| Eylem | Kullanıldığı görevler | Yanlışta dünya |
|---|---|---|
| Taşı ve bırak (kalas, meyve, ağırlık, dilim, karo, küp), sonra kolu çek | çoğu görev | köprü kısa kalır ya da taşar, Obur püskürtür, terazi yatar, gülle erken/geç düşer |
| Sandık kır, sonra kolu çek | T07 | sandıklar yeniden kapanır |
| Taşa / levhaya zıpla | T03, T16, T18 | taş batar ya da çöker, çocuk kenara döner |
| Doğru anda yazan kolu çek | T06 | kart hangi fenerin sönük olduğunu söyler |

Başparmağın yanında tek büyük düğme (Al / Koy / Bırak / Geri al / Kır / Kolu çek) yakındaki nesneye göre çıkar. Konan parça geri alınabilir.

## Öğretim
Her görev bir duraktır ve iki bölümden oluşur: rehberli (ilk örnekte doğru parça parlar ve hesap dünyada toplanarak büyür; yardımlı sayılır, sonra bir tane de ipucuyla) ve tek başına (yardımsız doğru olana kadar yeni sayılarla art arda). Yanlışta neden, çocuğun kurduğu sayıdan tek cümleyle söylenir. Zaman sınırı ve hız ödülü yoktur.

## Kalpler ve kayıp
Canavar vuruşu ve düşme kalp götürür (kaynaktaki gibi). Kalp biterse kahraman o anki durakta dolu kalple kalkar. Öğrenilen ve kurulan hiçbir şey kaybolmaz, oyun bitmez, kayıp ekranı yoktur (`ux.loss: none` bu anlamdadır). Yanlış cevap kalp götürmez; vuruşlar ve düşmeler öğrenme hatası olarak kaydedilmez.

## Serbest oyun
Her görevden sonra durak alanında minik canavarlar, sandıklar, mücevherler ve Coş; en çok 10 dakika. "Sıradaki görev" düğmesiyle ya da sonraki durağa yürüyerek istenen an çıkılır.

## Adalar
- Güneşli Kuleler: T01–T10 (kat, bölen, bölünebilme, asal, birim).
- Şapır Koyu: T11–T20 (yüzde, kesir, bilinmeyen, birim).

Görev listesi: `LEVEL_PLAN.md`; sonraki 160 görev: `KALAN_LEVELLER.md`.

## Yükleme ekranı
Oyunun kendi adasından alınmış resim, ERA Academy logosu (değiştirilmeden), "Matematik Adası", gerçek ilerleme çubuğu ve ses düğmesi. Ada görününce resim canlı görüntüye geçer.

## Kapalı ya da alınmayanlar
AI öğretmen, aile kaydı, ağ çağrıları, okul/öğretmen ekranları, Higgsfield land_*.glb modelleri, kayıtlı ses/müzik, aile adları, hız ödülleri, uyarlamalı "Brain".

## ERA grafik kiti
Uygulanmadı (N/A): kaynağın kendi ışık, gölge, su, parlama ve kalite ayarı zinciri korunuyor; üstüne ikinci bir ardıl işlem aynı işi iki kez yapar.

## Canavar soruları (sahip kararı 31 Aralık 2026, kaynak: Wildblocks foes.js, stage.js)

Ada parçası 1: kapı kapanır, üç canavar sorusunu başının üstünde taşır (T02 iki sayı, T09 büyük sayı, T04 meyve paylaşımı). Yanına gidilen canavar seçilir. Doğru cevapta "BÜÜÜRP!", hayvanlar kurtulur, mücevher uçar; üç canavar bitince kapı açılır, "Bir güç seç!" gelir, sonra cetvelli köprü (T01).

- Rehberli dalga: kartta büyük cevap blokları (yanlış yöntemlerin sonuçları). Tek başına dalga: kartta düğme yok, adadaki küpler taşınır.
- T09: asal çarpanlar tek tek verilir; kart "4 şimdiye kadar" der.
- Tek blokla yanıtlanan soru tek başına bölümde art arda iki ayrı sayıyla yanlışsız çözülmeden sayılmaz (rastgele dokunuş %5 altı; birim testi).
- Köprü: kartta kalaslar gerçek boylarıyla orantılı genişlikte; cetvele düşer, tam boyda köprü açılır.
- Yanlış cevap can götürmez: canavar "PTÜÜ!" der, nedeni tek cümleyle yazar.

Şimdilik yalnız bu ada parçası bu düzende; kalan görevler sahibin onayından sonra dönüştürülecek.

## Birinci dünya yolu (sahip kararı 2026-12-31; yukarıdaki ada ve görev sayılarının yerine geçer)
İki ada parçası, 30 level: Canavar Meydanı → Futbol → TNT Duvarı → Batan Taşlar → (yeni parça) Kasa → Sandık Avı → sayı köprüsü → Sayı Kulesi → Big Burpo. Duraklar arasında geçişler: asılı taşlar, iki yollu geçit, zıplama platformu, bayraklı parkur, sonda mantarlar; art arda aynı geçiş yok, yalnız sayı köprüsünde matematik var. Cevap dünyada eylemdir; kasa tuş takımı, sayı kulesi ve köprü karttaki parça düğmeleriyle oynanır. Patron önce yer dalgasıyla saldırır, sonra sorar; çocuk düşünürken saldırmaz. Bitince “Birinci dünya tamam!” ekranı açılır: küçük oyunlar yeniden seçilebilir ya da dünyada gezilir.
