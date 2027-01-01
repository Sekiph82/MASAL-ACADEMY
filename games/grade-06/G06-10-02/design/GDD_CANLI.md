# Basketbol Koçu — canlı sürüm (G06-10-02, `game-v2/`)

Durum 2027-01-02: **adım 1**. Oynanabilir iki bölüm var (tablodaki L01 ve L07). Öteki on sekizi plandır. Yayındaki 10 bölümlük `game/` aynen durur; yeni sürüm ≥75 almadan yerine geçmez.

## Söz

"Sahada sen oynuyorsun." Karar, eylemin kendisidir: pas ya arkadaşına gider ya kapılır; top ya çemberde dönüp girer ya da seker. Skor oyundan çıkar, sabit bitiş skoru yoktur.

## Kumanda

Sol altta yön çubuğu, sağ altta en çok üç büyük düğme (o bölümde işe yarayanlar). Süre sayacı yok. Kayıptan sonra top 1,7 saniyede yeniden senindir; neden cümlesi sonraki denemede de ekranda kalır.

## Ortak kurallar

- Her bölüm: önce resimli örnek, sonra ilk denemeler, sonra yardımsız. Tekrarlar yalnız o bölümün içinde, art arda, her seferinde başka yer ve başka savunma duruşu.
- Ustalık art arda doğru denemeyle sayılır; bir yanlış seriyi sıfırlar. Rastgele basmak bölümü geçirmemeli (birim testi ve 200 tohumluk ölçüm).
- Atlama yok. Ekrandaki hiçbir renk, halka ya da sıra doğru düğmeyi göstermez.
- Ders çıktıları: 14 = BES.6.5.1 (risk ve önlem), 15 = BES.6.5.2 (kavramı harekete bağlama), 16 = BES.6.5.3 (beceriyi uygulama), 17 = BES.6.5.4 (taktik sorunu çözme). Hepsi adaydır, beden eğitimi öğretmeni onaylamadı. Ekrandaki oyun bedensel becerinin kanıtı değildir.
- Gerçek MEB sorusu yok (kaynak ve kullanım hakkı doğrulanmadı: BLOCKED).
- Bölüm aralarında 10 dakikalık serbest maç yok (sahip onu yalnız futbol ve yanardağ için istedi).

## 20 bölüm

Sütunlar: çıktı · el ne yapar · örnek · doğru oyun · yanlış oyun → sahada olan → tek cümle neden (hata kodu) · tekrar nasıl değişir.

### Antrenman (1–6)

| # | Bölüm (çıktı) | El ne yapar | Örnek | Doğru oyun | Yanlış oyun → olan → neden | Tekrarlar |
|---|---|---|---|---|---|---|
| L01 ✔ | Rakibin yanından pas (16, 17) | Okla yana adım; "Göğüs pası" / "Yerden sektir" | Rakibin elleri yukarıda, arkadaş 5 m ileride | Eller yukarıdaysa sektirme, aşağıdaysa göğüs pası; rakip kesik çizginin (pas yolunun) üstündeyse önce yana adım | Yanlış tür → top eline çarpar, alıp sürer → "Rakibin elleri yukarıdaydı: göğüs pası eline çarptı." (E_PAS_GOGUS / E_PAS_SEKTIR). Çizgi üstündeyken pas → gövdeye çarpar → "Rakip pas yolunun üstündeydi…" (E_PAS_ARADA) | 8 ayrı diziliş, eller karışık torbadan; art arda 6 |
| L02 | Topu uzak elde sür (16) | Çubukla sür; "El değiştir" | Savunmacı sağından basıyor, hedef çizgi 6 m ötede | Top her an rakibe uzak elde, gövde arada | Yakın elde sürmek → rakip eli uzanır, top seker → "Top rakibe yakın eldeydi: uzandı, aldı." (E_SUR_YAKIN). İki elle tutup yeniden sürmek → düdük → "Sürmeyi bitirip yeniden süremezsin." (E_CIFT_SURME) | Baskı yanı, hız ve yol değişir; en az 6 |
| L03 | Sabit ayak ve baş üstü pas (16) | Çubukla sabit ayak çevresinde dön; "Baş üstü pas" | Top durdu, savunmacı yapıştı, arkadaş arkada | Sabit ayak yerde, sırt savunmacıya, sonra baş üstünden pas | Sabit ayağı sürümek → düdük → "Sabit ayağın yerden kalktı: hatalı yürüme." (E_PIVOT_FOOT). Belden pas → kapılır → "Eller göğsündeydi: topu başının üstünden geçirmeliydin." (E_PAS_ALCAK) | Savunmacının yanı, arkadaşın yeri |
| L04 | Turnike (16) | Potaya sür; "Turnike" basılı tut, tepede bırak | Boş potaya sağ kanattan giriş | İki adım, sıçra, en tepede bırak | Erken → top öndeki demirden döner → "Erken bıraktın…" (E_TURNIKE_ERKEN). Geç → panodan sert döner (E_TURNIKE_GEC). Üç adım → düdük → "İki adımdan fazlası hatalı yürüme." (E_ADIM) | Sağ/sol kanat, giriş açısı; art arda 5 |
| L05 | Durarak şut ve serbest atış (16) | "Şut" basılı tut: diz, sonra bilek; tepede bırak | Serbest atış çizgisi, kimse engellemiyor | Dizler büküldükten sonra kol düzken bırak; atışta çizgiye basma | Erken → kısa, ön demir (E_SUT_ERKEN). Geç → uzun, arka demir (E_SUT_GEC). Öne adım → sayı iptal → "Atış girmeden çizgiyi geçtin." (E_CIZGI) | 5 yer, uzaklık artar; art arda 5 |
| L06 | Perde ve kat (15, 16) | Arkadaşa "Perde" yeri göster, koş, pas iste | 2'ye 2; savunmacın sana yapışık | Perde yapan durur, sen omuz omza yanından katarsın | Perde yürürken temas → faul düdüğü → "Perde yapan yerinde durmalı." (E_PERDE_HAREKET). Perdeden uzak geçmek → savunmacın yetişir → "Aranda boşluk bıraktın: savunmacın geçti." (E_PERDE_UZAK) | Perde yanı, katan oyuncu |

### Maç anları (7–14)

| # | Bölüm (çıktı) | El ne yapar | Örnek | Doğru oyun | Yanlış oyun → olan → neden | Tekrarlar |
|---|---|---|---|---|---|---|
| L07 ✔ | İkiye bir: turnike (17) | Topu sür; pas; "Turnike" | İki hücumcu, tek savunmacı | Savunmacı sana gelirse pas, arkadaşında kalırsa kendin gir; tepede bırak | Gelen savunmacıya sürmek → kapar → "…arkadaşın boştaydı." (E_IKI_ZORLA). Tutulan arkadaşa pas → kapar → "…Boş olan sendin." (E_IKI_TUTULAN). Önü kapalıyken atış → blok (E_IKI_BLOK). Erken/geç bırakma (E_TURNIKE_*) | Başlama kanadı, savunmacının kararı (ikisi de mutlaka görülür) ve elleri; art arda 3 |
| L08 | Ver-kaç (15, 17) | Pas ver, hemen potaya koş, geri iste | 2'ye 2 kanat | Pasından sonra savunmacın topa bakınca arkasından kat | Durup beklemek → savunmacı yardıma gider, top kapılır → "Pas verip durdun: yol açmadın." (E_VERKAC_DUR). Erken geri pas isteme → kapılır (E_VERKAC_ERKEN) | Kanat, savunmacının bakışı |
| L09 | Perdeli ikili oyun (15, 17) | Perdeyi kullan; sür ya da perdeciye pas | 2'ye 2 tepe | İki savunmacı sana gelirse perdeciye, biri onda kalırsa kendin | Yanlış seçim → çift savunma topu alır → "İki kişi sana geldi: perdeci boştaydı." (E_IKILI_BOS) | Savunmanın seçimi |
| L10 | Sıkıştırmadan çık (17) | Sabit ayakla dön, "Baş üstü pas" | Köşede 1'e 2 | Sürmeden boş arkadaşa çıkar | Aradan sürmek → iki el topu alır → "İki savunmacının arasından sürülmez." (E_SIKISMA_SUR) | Köşe, boş arkadaş |
| L11 | Ribaund ve çıkış (16) | Rakiple pota arasına gir, sırtını daya, sıçra | Rakip şut attı | Önce adamını arkana al, sonra topa zıpla, kanada çıkar | Yalnız topa bakmak → rakip önüne geçer → "Adamını arkana almadın." (E_RIBAUND_ADAM) | Topun sekme yönü |
| L12 | Adam adama savunma (15, 16) | Çubukla adamınla pota arasında kal | 2'ye 2 savunma | Arada ve bir kol mesafede dur; yardım edip dön | Arkada kalmak → kolay turnike → "Adamın seninle pota arasındaydı." (E_DEF_BETWEEN). İtmek → faul (E_FAUL) | Hücum oyuncusunun yolu |
| L13 | Hızlı hücum 3'e 2 (17) | Orta koridorda sür, doğru anda kanada ver | 3'e 2 tam saha | Savunmacı sana bağlanınca boş kanada | Üçü aynı koridorda → savunma ikisini birden tutar (E_FB_SAME_LANE). Erken/geç pas (E_FB_PASS_EARLY/LATE) | Bağlanan savunmacı |
| L14 | Alan savunması 3'e 3 (17) | Topu çabuk dolaştır, aralığa koş | Bölge savunması topla kayıyor | Savunma kayınca ters tarafa pas, boşalan aralıktan şut/turnike | Kalabalığa sürmek → kapılır → "Alan savunmasında kalabalığa sürülmez: topu dolaştır." (E_ZONE_KICK) | Savunma dizilişi |

### Koç görevli maç parçaları (15–20)

| # | Bölüm (çıktı) | El ne yapar | Örnek ve koç görevi | Doğru oyun | Yanlış oyun → olan → neden | Tekrarlar |
|---|---|---|---|---|---|---|
| L15 | Üç savunma hücumu (15, 16) | Adamını tut, değiştir, ribaund al | "Rakip üç hücumda sayı atmasın" | Herkes adamında, yardım sonrası geri dön | Topa üşüşmek → boş adam sayı atar → "Adamını bıraktın." (E_ADAM_BIRAK) | Rakibin seti |
| L16 | Alan savunmasına karşı parça (17) | Pas, koş, şut | "İki sayı yap; her sayıdan önce topu iki yana geçir" | Ters taraf + aralık | Tek yanda ısrar → savunma kapatır, top kaybı (E_ZONE_GAP) | Savunmanın kayışı |
| L17 | Serbest atış dizilişi ve atış (14, 16) | Arkadaşları şeride götür, atışı at | "Faul yaptılar: atışı sen kur" | FIBA 2026 Diyagram 7 yerleri; atış | Yanlış yer → hakem atışı başlatmaz → "Potaya en yakın iki yer rakibindir." (E_FT_PLACE) | Atan takım ve oyuncu |
| L18 | Düdüksüz oyna (14, 16) | Bütün hareketler serbest | "İki sayı yap; faul, çift sürme, yürüme olmasın" | Kurala uygun oyun | İhlal → top rakibe, hareket ağır çekimde gösterilir → ihlale özgü cümle (E_ADIM, E_CIFT_SURME, E_FAUL) | Rakibin baskısı |
| L19 | Güvenli ve adil maç (14) | Dur, haber ver, yardım et, değişiklik iste | "Maçı güvenle bitir": ıslak zemin, düşen rakip, yorulan arkadaş | Oyunu durdurup yetişkine söyle; masadan değişiklik iste | Oynamayı sürdürmek → arkadaş kayar, maç durur → "Riski görünce oyun durur, yetişkine söylenir." (E_SAFETY_ACTION_MISMATCH) | Riskin türü ve yeri |
| L20 | Kısa maç, yardımsız (15–17) | Her şey | 3'e 3, ilk 7 sayıya; ipucu yok | Duruma göre karar | Her hata kendi doğal sonucuyla; maç sonunda en çok yapılan hata o antrenman bölümünü önerir | Rakip ve diziliş tohumdan |

Hentbol aktarım bölümü kuralları doğru çizilene kadar yoktur.

Not: L18 ve L20 sayılan seriyle değil görevin yerine getirilmesiyle biter; rastgele oyun ölçümü her bölüm yazılırken yapılır.

## Adım 1'in teknik yapısı

- `game-v2/saha.js`: belirlenimci benzetim (DOM yok), `tests/unit/games/G06-10-02-canli.test.ts`.
- `game-v2/main.js`: 2D tuvalde perspektif saha, dört karelik sürme ve eylem pozları olan çizim kartları.
- Futboldan (G06-10-04) alınan: sabit adımlı döngü, yön çubuğu + düğmeler, basılı tut/bırak zamanlaması, derinlik sıralı çizim, üretilmiş ses yaklaşımı.
- Adım 1'de **yoktur**: kayıt ve eski kayıt kimliklerinin açılması, `window.__GA__` / GAKernel, MEB durağı, müzik, precheck ve verify-games (bunlar `game/` klasörünü okur). Yayından önce hepsi gerekir.

## ERA grafik (30 teknik)

Kullanılan: 22 kamera yumuşatma, 25 kısa donma (top kapılınca; hareket azaltmada kapalı). ERA kitinden: `profile`, `configureCanvas2D`, `summarizeFrameTimes`. Yumuşak yer gölgesi ve file salınımı oyuna özgüdür. Öteki teknikler (3D ışık, malzeme, gölge haritası, yansıma, sis, hareket bulanıklığı, bloom, ACES, DOF, LOD, instancing, dalga, HDRI, SSS, kostik, GPU parçacık, renk düzeltme, GI, rim, esneme, coyote, decal, rüzgâr, ikincil hareket, prosedürel gürültü, normal/roughness haritası, clearcoat, AO): N/A — oyun 2D tuvalde boyalı kartlarla çizilir; 3D'ye zorlanmadı ve topun, ellerin okunurluğunu örtecek etki konmadı.
