# Basketbol Koçu — canlı sürüm (G06-10-02, `game-v2/`)

Durum 2027-01-02: **L01–L08 yapıldı** (✔, `game-v2/`). L09–L20 plandır. Yayındaki 10 bölümlük `game/` aynen durur; yeni sürüm ≥75 almadan yerine geçmez.

## Söz

"Sahada sen oynuyorsun." Karar, eylemin kendisidir: pas ya arkadaşına gider ya kapılır; top ya çemberde dönüp girer ya da seker. Skor oyundan çıkar, sabit bitiş skoru yoktur.

## Kumanda

Sol altta yön çubuğu, sağ altta en çok dört büyük düğme (o bölümde işe yarayanlar). Süre sayacı yok. Kayıptan sonra top 1,7 saniyede yeniden senindir; neden cümlesi sonraki denemede de ekranda kalır.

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
| L01 ✔ | Rakibin yanından pas (16, 17) | Çubukla yana adım; "Göğüs pası" / "Yerden sektir" | Rakibin elleri yukarıda, arkadaş 5 m ileride | Eller yukarıdaysa sektirme, aşağıdaysa göğüs pası; rakip pas yolundaysa önce yana adım | Yanlış tür → top eline çarpar (E_PAS_GOGUS / E_PAS_SEKTIR). Çizgi üstündeyken pas → gövdeye çarpar (E_PAS_ARADA) | Diziliş ve eller karışık; art arda 6 |
| L02 ✔ | Topu uzak elde sür (16) | Çubukla sür; "El değiştir"; "Topu tut" | Savunmacı önündeki yanda, hedef yeşil alan | Top uzak elde, yeşil alanda tut | Yakın elde sürmek → uzanıp alır (E_SUR_YAKIN). Uzanırken el değiştirmek (E_SUR_CAPRAZ). Tuttuktan sonra yürümek → düdük (E_CIFT_SURME). Erken tutmak (E_SUR_ERKEN_TUT), çizgiyi geçmek (E_SUR_CIZGI) | Savunmacının yanı ve hamlesi; art arda 4 |
| L03 ✔ | Sabit ayak ve baş üstü pas (16) | Yukarı/aşağı ile topu öbür yana çevir; "Baş üstü pas" / "Göğüs pası" | Savunmacı yapışık, top onun yanında | Sırtı dön, o alçağa uzanırken başın üstünden pas | Koşmak → düdük (E_PIVOT_FOOT). Top onun yanında kalırsa alır (E_PIVOT_YAN). Göğüs pası eline gelir (E_PIVOT_ALCAK). O sıçrarken pas (E_PIVOT_BLOK) | Savunmacı uzanır, sıçrar, yan değiştirir; art arda 5 |
| L04 ✔ | Turnike (16) | Potaya sür; "Turnike" basılı tut, tepede bırak | Boş potaya kanattan giriş | İki adım, sıçra, en tepede bırak | Erken → güçsüz (E_ATIS_ERKEN). Geç → panodan sert döner (E_ATIS_GEC). Çemberin altından → demire çarpar (E_TURNIKE_ALTI). Adımlar otomatik çizilir: yürüme ihlali bu bölümde yok | Giriş noktası; art arda 5 |
| L05 ✔ | Durarak şut ve serbest atış (16) | Sarı işarete gel; "Şut" basılı tut, tepede bırak | İlk işaret serbest atış yeri | Diz bük, kol yukarıdayken bırak, çizgiyi geçme | Erken/geç (E_ATIS_ERKEN / E_ATIS_GEC). Top girmeden öne yürümek (E_SUT_CIZGI) | 8 yer; art arda 5 |
| L06 ✔ | Perde ve geçiş (15, 16) | "Perde iste"; arkadaş durunca omzunun dibinden sür | Savunmacı önünde, arkadaş kanatta | Perde durunca dış yandan yakın geç | Yürüyen perde (E_PERDE_HAREKET). Öbür yandan geçmek (E_PERDE_TERS). Uzaktan geçmek (E_PERDE_UZAK). Perdesiz üstüne sürmek (E_PERDE_YOK) | Perde yanı ve başlama yeri; art arda 4 |

### Maç anları (7–14)

| # | Bölüm (çıktı) | El ne yapar | Örnek | Doğru oyun | Yanlış oyun → olan → neden | Tekrarlar |
|---|---|---|---|---|---|---|
| L07 ✔ | İkiye bir (17) | Topu sür; pas; "Turnike" | İki hücumcu, tek savunmacı (aldatır, kayar, geri döner) | Sana gelirse pas, arkadaşında kalırsa kendin gir | Karar vermeden pas (E_IKI_ERKEN_PAS). Gelen savunmacıya sürmek (E_IKI_ZORLA). Tutulan arkadaşa pas (E_IKI_TUTULAN). Üstüne sürmek (E_IKI_USTUNE). Yetişip bloklar (E_IKI_BLOK). Atış hataları (E_ATIS_*, E_TURNIKE_ALTI) | Kanat, karar, aldatma, eller; art arda 4 |
| L08 ✔ | Ver-kaç (15, 17) | Pas ver; savunmacı topa bakınca arkasından koş; "Pası iste"; turnike | 2'ye 1: savunmacın sende | Doğru anda kaç, geçince iste | Hâlâ sana bakarken koşmak (E_VK_ONDE). Geçmeden istemek (E_VK_ERKEN). Beklemek (E_VK_DUR). Yetişip keser (E_VK_BLOK) | Kanat, savunmacının bakışı; art arda 4 |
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

## L01–L08 teknik yapısı

- `game-v2/saha.js`: belirlenimci benzetim ve doğru oyuncu (`bot`). `rules.js` + `ga-kernel.js`: ekranlar, kilitler, olaylar, kayıt, `window.__GA__`, yapı tanığı. `main.js` + `pozlar.js`: görünüm, girdi, örnek oyun.
- Birim testi: `tests/unit/games/G06-10-02-canli.test.ts`.
- Her bölümün akışı: iki resimli durum → "Örneği izle" (doğru oyuncu bir kez oynar) → ilk iki doğruda yol gösteren cümle ve halka → yardımsız art arda doğru. İki yanlıştan sonra yardım geri gelir.
- Eski `game/` kayıtları açılır (sesin kapalı oluşu korunur, eski bölüm listesi saklanır); yeni bölümler bitmiş sayılmaz çünkü eski görevler başka bir oyundu.
- Yoktur: MEB durağı, müzik, 9–20. precheck ve verify-games `game/` klasörünü okuduğu için bu klasörde koşmaz.

## ERA grafik (30 teknik)

Kullanılan: 22 kamera yumuşatma, 25 kısa donma (top kapılınca; hareket azaltmada kapalı). ERA kitinden: `profile`, `configureCanvas2D`, `summarizeFrameTimes`. Yumuşak yer gölgesi, top izi ve file salınımı oyuna özgüdür. Öteki teknikler (3D ışık, malzeme, gölge haritası, yansıma, sis, hareket bulanıklığı, bloom, ACES, DOF, LOD, instancing, dalga, HDRI, SSS, kostik, GPU parçacık, renk düzeltme, GI, rim, esneme, coyote, decal, rüzgâr, ikincil hareket, prosedürel gürültü, normal/roughness haritası, clearcoat, AO): N/A — oyun 2D tuvalde boyalı kartlarla çizilir; 3D'ye zorlanmadı ve topun, ellerin okunurluğunu örtecek etki konmadı.
