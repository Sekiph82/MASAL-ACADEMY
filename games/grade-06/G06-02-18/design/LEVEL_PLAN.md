# LEVEL_PLAN — Termal Mühendis (G06-02-18)

Kazanım: **FB.6.5.1** "Isının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahminde bulunur." (curriculum/grade-06/outcomes/FEN.json, G6-FEN-24). Kapsam reports/curriculum-conflicts.md §3: PARTIAL, yalnız genleşme–büzülme. Isı yalıtımı, hâl değişimi, sayısal genleşme katsayısı yoktur.

Her seviye: sürüş parçası → sığınak (saat yok, kül bekler) → tahmin → gözlem → kurma → kurduğunun üstünden geçme. Yanlışın sonucu dünyada görülür, ardından tanecik açıklaması gelir: tanecikler büyümez, sayısı artmaz; aralarındaki uzaklık değişir. Yeniden kurarken koşul değişir. Sürüş becerisi ustalığı belirlemez: doğru kurulumla üç düşüşte ders sayılır.

**Seviye 1–20 oynanır** (20 farklı iş). Seviye içi yeni koşullu turlar tekrar sayılır, 20’ye eklenmez. 1–7’de üç tur: 1. tur deneme kaydı ve ipucuyla, 2. tur yalnız hatırlatmayla, 3. tur tek başına; ustalık ancak 3. tur yardımsız geçilince. Yanlış cevap yardımı geri getirir. Seviye 10 ve 13 dışında her turda ikinci bir soru vardır: 2. seviyede sayılı, ötekilerde ders nesnesi olmayan yazılı yeni bir durum (köprü ek yeri, bahçe kapısı, yüzük, su şişesi, balon, elektrik teli, çit, menteşe, kavanoz kapağı, ince borulu termometre). 8. seviye baştan yardımsız ve gözlemsiz.

| # | Yer | Seviye | Çocuğun yaptığı | Örnek görev | Doğru ölçüt | Hata kodları | Tekrarda ne değişir | Aşama |
|---:|---|---|---|---|---|---|---|---|
| 1 | Kızıl ırmak | Köprü aralığı (oynanır) | İlk inişte yön, zıplama ve eğilmeyi tek tek yapar; sığınakta deneme kirişini ısıtır, serbest uçtaki aralığı santimetreyle ayarlar, köprüden geçer. | 10 ve 20 °C’de 1 ve 2 cm uzayan kiriş 30 °C ısınacak. | 3 cm; kiriş karşı kayaya tam değer. | E_YON, E_ARALIK_DAR, E_ARALIK_GENIS | Sıcaklık değişir. | guided |
| 2 | Krater rayı | Ray ek yerleri (oynanır) | Güneşe ve boşluğa bakıp üç ek yerinden hangisinin sıkışacağını dokunarak tahmin eder; raydan kayar. | Parçalar gölge / tam güneş / yarı gölgede, boşluklar eşit. | Uzaması boşluğunu aşan parça; yanlışta ray bükülür. | E_DERZ_EKSIK, E_DERZ_SICAKLIK, E_DERZ_BOSLUK | Bir turda güneş, bir turda boşluk, bir turda ikisi değişir. | partial |
| 3 | Lav tüpü (tünel) | Sıkışan kapak ve somun (oynanır) | İbriği ya da buzu parmağıyla parçaya taşır; fener yanar, tünele girer. Yanlışsa fener ve tünel lambaları yanmaz. | Alüminyum kapak–cam ağız ve somun–cıvata (denemede 1 m şeritler: 10 °C’de alüminyum ≈0,2 mm, cam ≈0,1 mm). | Dıştakini ısıtmak ya da içtekini soğutmak. | E_KAPAK_YON, E_ICI_ISITTI, E_DISI_SOGUTTU | Eldeki araç değişir: ikisi de / yalnız buz / yalnız sıcak su; doğru cevap değişir. | partial |
| 4 | Yarıklar | Top ve halka (oynanır) | İbriği ya da buzu topa/halkaya taşır; top düşerse kapı açılır. | Dört durum: hangi top geçmeli, hangisi halkada kalmalı. | Geçen için topu soğut/halkayı ısıt; kalan için tersi. | E_DELIK_YON, E_TOP_BUYUDU, E_HALKA_DARALDI | İstenen sonuç değişir. | independent |
| 5 | Çöken sırt | Yakıt bidonu (oynanır) | Benzin yüzeyini parmağıyla çeker; ısınınca güvenlik çizgisinde kalmalı (kapalı bidon ağzına kadar doldurulmaz). | 30 °C ısınacak (10 °C’de yaklaşık 2 L; denemeden okunur). | Isınınca 196 L olacak miktar (190 L). | E_SIVI_YON, E_SIVI_TASTI, E_SIVI_EKSIK | Sıcaklık artışı değişir. | independent |
| 6 | Yandan kül | Balon tıkaç (oynanır) | Taş sıcak, soğuk ya da aynı sıcaklıkta; bacaya konunca deliği tam kapatacak balonu (küçük / delik kadar / büyük) seçer. | Taş kızgın: balon ısınacak. | Kızgın taşta küçük, buz gibi taşta büyük, aynı sıcaklıkta delik kadar balon. | E_GAZ_YON, E_AZ_SIS, E_COK_SIS | Taşın sıcaklığı değişir; doğru cevap değişir. | independent |
| 7 | Gece vadisi | Tel seçimi (oynanır) | Dört maddenin şeridini soğutup gözler; gece vadisine gerilecek üç teli büzülme miktarına göre dokunarak sıralar. Madde farkı zenginleştirmedir. | Alüminyum, cam, bakır: en çok büzülenden en aza. | Gözlemdeki sıra; yanlışta tel direği söker. | E_SOGUMA_YON, E_TEL_SIRA_TERS, E_TEL_SIRA | Maddeler ve istenen sıra yönü değişir. | independent |
| 8 | Gece limanı | Yardımsız son sığınak (oynanır) | İskelede üç yere yürür: kiriş ucuna levha, bidona yakıt, şamandıraya balon; sonra gözlemsiz, yazılı yeni bir durumu cevaplar (termometre, elektrik teli, şişedeki balon). İpucu yalnız iki başarısız turdan sonra ve o tur sayılmaz. | Gece: üçü de soğur. | Üç ayar birlikte doğru ve yeni durum doğru. | E_LIMAN_KAPAK, E_LIMAN_SIVI, E_LIMAN_BALON | Üç sıcaklık ve yeni durum değişir. | exam |
| 9 | Boş köy | Gece levhası (oynanır) | Testereyi parmağıyla santimetre çizgisine götürüp levhayı keser; levha gece açılan boşluğa yatar. | Öğlen tam değen 80 m kiriş gece 20 °C soğuyacak. | 2 cm. Kısa levha delik bırakır, uzun levha kayaya biner. | E_GECE_YON, E_KAPAK_KISA, E_KAPAK_UZUN | Soğuma değişir; yazılı yeni durum: bahçe çiti. | partial |
| 10 | Köy boğazı | Uzun ve kısa kiriş (oynanır) | 40, 80 ve 160 m kirişleri tutup dört yuvadan boşluğu uzaması kadar olanlara koyar; bir yuva boş kalır. | Üçü de 20 °C ısınacak; yuvalar 4, 1, 3, 2 cm. | 1, 2, 4 cm’lik yuvalar (zenginleştirme: boy etkisi). | E_BOY_YON, E_BOY_ETKISI, E_BOY_ORAN | Isınma ve yuva boşlukları değişir. | partial |
| 11 | Atölye sırtı | Perçin ustası (oynanır) | İki parçayı ocağa, buz kovasına ya da örse götürür, üç kez çekiçler. | Perçin levhaları sıkacak; kalın pim dar deliğe girecek. | Saracak ve sıkacak parça ısıtılır, içeri girecek parça soğutulur, tam ölçülü olana dokunulmaz. | E_PERCIN_SOGUK, E_PARCA_YON, E_GEREKSIZ_ISI | Perçin, tekerlek çemberi, pim, takoz ikişer ikişer değişir; yazılı yeni durum. | independent |
| 12 | Krater kenarı | Krater mandalı (oynanır) | İki yuvaya birer çubuk koyar, ortak ocak sayısını seçer; iki sürgü de çentiğe gelmelidir. | Sol 2 mm, sağ 1 mm. | Alüminyum ve çelik, bir ocak (zenginleştirme: madde farkı). | E_MADDE_AYNI, E_ISI_AZ, E_ISI_COK | İki çentik değişir; yazılı yeni durum. | independent |
| 13 | Buhar mağarası | Dirsekli boru (oynanır) | İki boruda sekiz yuvaya dokunarak düz parça, küçük (1 cm) ya da büyük (3 cm) dirsek döşer. | Üst boru 40 °C, alt boru 10 °C ısınacak. | 4 cm ve 1 cm yer veren dirsekler (zenginleştirme: genleşmeye yer payı). | E_BORU_YON, E_DUZ_BORU, E_FAZLA_DIRSEK | İki boru sıcaklığı değişir. | independent |
| 14 | Ak orman | Termometreni yap (oynanır) | 0 ve 50 °C gözlem çizgilerine bakıp bayrağı sıvının duracağı çizgiye diker; suya koyup izler. | Kazan 30 °C olunca sıvı hangi çizgide? | 8. çizgi (0 °C 2. çizgide, her 10 °C iki çizgi). | E_SIVI_INER, E_OLCEK, E_OLCEK_KAYDI | Sıcaklık değişir; yazılı yeni durum: ince ve kalın boru. | independent |
| 15 | Ak orman | Tramvay derzi (oynanır) | İki ray ucunu parmağıyla yazın duracağı yere sürükleyip çizer. | Kışın derz 4 cm; iki 80 m ray 10 °C ısınacak. | Her uç 1 cm ilerler (zenginleştirme: boy etkisi). | E_DERZ_ACILIR, E_CIZIM_MIKTAR | Derz, ray boyları ve ısınma değişir. | independent |
| 16 | Ak orman | Yanlış onarım (oynanır) | Altı onarımdan genleşmeye yer bırakmayanları bulup söker, gevşetir, boşaltır. | Taş dolu derz, dümdüz gergin tel, ağzına kadar dolu bidon. | Yalnız kusurlu yerlerin hepsi. | E_HATAYI_BULAMADI, E_SAGLAMA_DOKUNDU | Kusurlu yerler ve sayısı değişir. | diagnostic |
| 17 | Deniz yarı | Sıkışanı kurtar (oynanır) | Meşaleyi ya da buz spreyini alır, halka/tapada saniye saniye basılı tutar. | Sıkışan halka 2 sn, tapa 1 sn yalnız sprey. | Dıştakini ısıtmak ya da içtekini soğutmak, gereken süre. | E_MILI_ISITTI, E_DELIK_KUCULUR, E_SURE | Halka/tapa, süre ve eldeki araç değişir. | transfer |
| 18 | Deniz yarı | Gece ve gündüz (oynanır) | İki kirişin kayasını sürer; güneş ve ay düğmesiyle iki durumu da dener. | 80 ve 160 m kiriş, öğlen +30 °C, gece −10 °C. | Öğlenki uzama kadar aralık (3 ve 6 cm); gece boşluk levhayı aşmaz. | E_TEK_DURUM, E_PAY_FAZLA | İki sıcaklık ucu değişir. | advanced |
| 19 | Deniz yarı | Kanıtını iliştir (oynanır) | Panodaki altı gözlem kâğıdından savunmayı destekleyen ikisini iliştirir. | “Rayın derzi yazın daralır.” | Aynı tür maddede aynı yöndeki iki gözlem. | E_ALAKASIZ_KANIT | Savunma (katı, sıvı, gaz) ve kâğıtlar değişir. | transfer |
| 20 | Güverte | Son köprü (oynanır) | Dört parçanın her birine uzar / kısalır / aynı (sıvıda yükselir, gazda büyür) der; yardım yok. | Soğuyan kiriş, buharla ısınan boru, ısınan yakıt, buz gibi sudaki balon. | Dört parçada doğru yön. | E_SON_ISINMA, E_SON_SOGUMA, E_SIVI_AYNI | Parçaların sıcaklık yönleri değişir. | exam |

MEB soruları: seviye aralarındaki durakta (ortak köprü); bu konu için soru uydurulmadı, izinli kaynak doğrulanmadan eklenmez.

Ödül: her biten seviyeden sonra 10 dakika serbest iniş (bütün kurallar açık). Zorla seri, rastgele ödül, satın alma yok.

6, 8, 12 ve 18 gibi seviyelerin madde ve sıcaklık aralıkları yapımdan önce bir fen öğretmenince onaylanmalıdır.

## Plandan sapmalar (seviye 9–14) ve nedeni

- 10: “karşı kayaları sürükle” yerine kirişleri yuvalara koyma. Kaya sürüklemek 1. ve 9. seviyeyle aynı iş (bir aralık ayarlamak) olurdu.
- 11: yalnız “sıcak mı soğuk mu perçin” iki seçenekli kalırdı; iki parça ve üç yer (ocak, buz, örs) tahmini %11’e indirir, ikinci soruyla %4’e.
- 12: üç çubuktan birini seçmek yerine iki yuva + ocak sayısı (üç seçenekten biri istenmedi; tahmin 1/27).
- 13: tek boru yerine iki boru (tahmin tur başına %2’nin altında).
- 10, 12, 13 zenginleştirmedir: `masal.json`’da `enrichment: true`, `masteryCounted: false`. Genleşme katsayısı sayısı yoktur.

## Yeni iniş parçaları (seviye 9–20)

15 tramvay yolu (yarıklar üstünde yalnız ray) · 16 onarım yolu (devrilen ağaçlar) · 17 deniz yarı (dalgalar yolu süpürür) · 18 fener yolu (dalga, halat, yarık) · 19 kaptan yolu (sık dalga, yandan kül) · 20 güverte (lav salı, dalga, ray, yarık bir arada).

Boş köy (ev sıraları, çatı rayları, düşmüş kirişler) · köy boğazı (yol boşluğa açılır, yalnız ray ya da sıçrama) · atölye sırtı (soldan kül) · krater kenarı (lav gölü, yalnız kaya salları güvenli) · buhar mağarası (karanlık, alçak boru ve yarık) · ak orman (beyaz gövdeler, yola devrilen ağaçlar).

## Plandan sapmalar (seviye 15–20)

- 16: “üç onarımdan birini seç” istenmedi; altı yerin her biri ayrı karar (tahmin 1/63).
- 17: 3. seviyeden (araç taşıma) ayrılsın diye basılı tutma süresi eklendi.
- 18: tek kiriş 1/11 tahmin verirdi; iki kiriş (1/121) ve iki deneme düğmesi.
- 19: tek kayıt yerine iki kâğıt (1/15; ustalık üç turda %0,1 altı). Tur başına %5 hedefinin üstünde kalır.
- 20: kurma yerine yön belirtme (1/81): sınav ölçtüğü şey tahmindir.
- 15 ve 18 boy etkisi içerir: zenginleştirme.

## Ortak ekranlar (seviye 9–20 de bunları kullanır)

- Sonuç görünümü: doğru kurulumdan sonra nesne yakından, yaklaşık 2–3 sn, gerçekten değişirken gösterilir; sonra iniş. Geçiş ekranında da kartın yanında kalır. Yazılar yalnız ekranda görüleni söyler. Denetim: `qa/success-view.cjs` (her seviyede önce/sonra piksel farkı, nesne ekranda ve örtülmemiş).
- İkinci adım (seviye 2 ve 6): seçimden sonra ikinci cevap (2: sıkışan ek yerinde kaç cm eksik; 6: balon bacada ne olur). İki yanlıştan sonra küçük yönlendirmeli adım.
- Çok işli ekran (seviye 8): boşluk yeri ve levha baştan görünür; 1/3–3/3 satırları ayarlandı / ayarlanmadı yazar; üçü ayarlanmadan limana inilmez, erken dokununca eksik olan söylenir; yanlış denemeden sonra yanlış işlerin hepsi, seçilen ve gereken değerle, tanecik resmiyle gösterilir.
- Sürüş öğrenmeyi kesmez: alıştırmada üçüncü denemede koç geçirir; sığınaktan önce beşinci düşüşten sonra koç sığınağa götürür. Kül, yanma ve sert düşme aynen.

