# LEVEL_PLAN — Termal Mühendis (G06-02-18)

Kazanım: **FB.6.5.1** "Isının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahminde bulunur." (curriculum/grade-06/outcomes/FEN.json, G6-FEN-24). Kapsam reports/curriculum-conflicts.md §3: PARTIAL, yalnız genleşme–büzülme. Isı yalıtımı, hâl değişimi, sayısal genleşme katsayısı yoktur.

Her seviye: sürüş parçası → sığınak (saat yok, kül bekler) → tahmin → gözlem → kurma → kurduğunun üstünden geçme. Yanlışın sonucu dünyada görülür, ardından tanecik açıklaması gelir: tanecikler büyümez, sayısı artmaz; aralarındaki uzaklık değişir. Yeniden kurarken koşul değişir. Sürüş becerisi ustalığı belirlemez: doğru kurulumla üç düşüşte ders sayılır.

**Seviye 1–8 oynanır** (8 farklı iş; hedef 20, kalan 12 plandır). Seviye içi yeni koşullu turlar tekrar sayılır, 20’ye eklenmez. 1–7’de üç tur: 1. tur deneme kaydı ve ipucuyla, 2. tur yalnız hatırlatmayla, 3. tur tek başına; ustalık ancak 3. tur yardımsız geçilince. Yanlış cevap yardımı geri getirir. Her turda bir “neden” sorusu vardır. 8. seviye baştan yardımsız ve gözlemsiz.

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
| 9 | Boş köy | Gece köprüsü levhası | Soğuyan kirişin açacağı yeri kapatacak levhayı iki uç arasında sürükleyip keser. | Öğlen tam değen kiriş gece 20 °C soğuyacak. | 2 cm’lik levha. | E_SOGUMA_YON, E_KAPAK_KISA | Levha yeri ve düşüş değişir. | partial |
| 10 | Boş köy | Uzun kiriş, kısa kiriş | Aynı ısınan iki boyda kirişi yan yana ısıtır; hangisine daha büyük aralık gerektiğini karşı kayaları sürükleyerek kurar. | Boyu iki katı olan kiriş. | Uzun kirişe daha çok yer. (zenginleştirme) | E_BOY_ETKISI | Boy oranı ve yerler değişir. | partial |
| 11 | Boş köy | Perçin ustası | Sıcak perçin mi soğuk perçin mi takacağını seçip çekiçler. | İki çelik levha gevşek kalmamalı. | Sıcak perçin; soğuyunca büzülüp sıkar. | E_PERCIN_SOGUK, E_SOGUMA_YON | Levha yerine tekerlek çemberi. | independent |
| 12 | Krater kenarı | Hangi çubuk açar | Çelik, alüminyum ve tahta çubuğu ısıtır, hareketi gözler; kapağı açacak çubuğu yuvasına koyar. | Kapak için 2 mm itme gerekir. | Gözlemde en az 2 mm uzayan çubuk. | E_MADDE_AYNI | Gereken itme ve sıra değişir. | independent |
| 13 | Krater kenarı | Dirsekli boru | Sıcak buhar borusunu düz ya da kıvrımlı parçalarla döşer. | İki duvar arasında uzayacak boru. | Uzamaya yer veren kıvrım. | E_DUZ_BORU | Duvar aralığı ve yön değişir. | independent |
| 14 | Ak orman | Termometreni yap | Sıvılı borunun ısıtılınca nerede duracağına işaret koyar, sonra ısıtır. | İki gözlem işareti verilmiş boru. | Sıvı yükselir; işaret gözleme uygun. | E_SIVI_INER, E_OLCEK | İnce ve kalın boru; soğutma. | independent |
| 15 | Ak orman | Tramvay derzi | Kışın döşenmiş rayın yaz günündeki hâlini sürükleyip çizer. | Soğukta 3 cm olan derz. | Boşluk daralır, ray uzar. | E_DERZ_ACILIR | Yazın döşeyip kışı çizmek. | independent |
| 16 | Ak orman | Yanlış onarım | Ustanın üç onarımından genleşmeye yer bırakmayanı bulup düzeltir. | Derzi taşla doldurulmuş köprü. | Taşı söküp boşluğu açmak. | E_HATAYI_BULAMADI | Gergin tel, dolu bidon; hata yeri değişir. | diagnostic |
| 17 | Deniz yarı | Mile sıkışan halka | Meşaleyi halkaya ya da mile sürükler; önce hangisinin açacağını söyler. | Mile sıkışmış halka kapıyı tutuyor. | Yalnız halkayı ısıtmak: delik büyür. | E_MILI_ISITTI, E_DELIK_KUCULUR | Halka yerine yuva; soğutma spreyiyle mil. | transfer |
| 18 | Deniz yarı | Gündüz ve gece | Hem öğleni hem geceyi karşılayan tek aralığı seçer; iki geçişte de sınanır. | +30 ve −10 °C arasında kiriş. | Öğlen kapanacak, gece açılacak pay. | E_TEK_DURUM | Sıcaklık uçları değişir. | advanced |
| 19 | Deniz yarı | Kanıtını seç | Kurduğu rampayı kaptana savunur: üç gözlem kaydından tahminini destekleyeni iliştirir. | Rampadaki boşluğun nedeni. | Aynı maddeden, ısınmayla uzama gözlemi. | E_ALAKASIZ_KANIT | Büzülme ve sıvı için kanıt. | transfer |
| 20 | Güverte | Son köprü | Yeni bir yapıda neyin uzayıp neyin kısalacağını tahmin edip kurar. | Akşam soğuyan iskele ve güneşte ısınan boru. | Her parçada doğru yön ve yer. | E_YON, E_SOGUMA_YON, E_SIVI_AYNI | Yapıların sırası ve koşulları değişir. | exam |

MEB soruları: seviye aralarındaki durakta (ortak köprü); bu konu için soru uydurulmadı, izinli kaynak doğrulanmadan eklenmez.

Ödül: her biten seviyeden sonra 10 dakika serbest iniş (bütün kurallar açık). Zorla seri, rastgele ödül, satın alma yok.

6, 8, 12 ve 18 gibi seviyelerin madde ve sıcaklık aralıkları yapımdan önce bir fen öğretmenince onaylanmalıdır.

## Ortak ekranlar (seviye 9–20 de bunları kullanır)

- Sonuç görünümü: doğru kurulumdan sonra nesne yakından, yaklaşık 2–3 sn, gerçekten değişirken gösterilir; sonra iniş. Geçiş ekranında da kartın yanında kalır. Yazılar yalnız ekranda görüleni söyler. Denetim: `qa/success-view.cjs` (her seviyede önce/sonra piksel farkı, nesne ekranda ve örtülmemiş).
- İkinci adım (seviye 2 ve 6): seçimden sonra ikinci cevap (2: sıkışan ek yerinde kaç cm eksik; 6: balon bacada ne olur). İki yanlıştan sonra küçük yönlendirmeli adım.
- Çok işli ekran (seviye 8): boşluk yeri ve levha baştan görünür; 1/3–3/3 satırları ayarlandı / ayarlanmadı yazar; üçü ayarlanmadan limana inilmez, erken dokununca eksik olan söylenir; yanlış denemeden sonra yanlış işlerin hepsi, seçilen ve gereken değerle, tanecik resmiyle gösterilir.
- Sürüş öğrenmeyi kesmez: alıştırmada üçüncü denemede koç geçirir; sığınaktan önce beşinci düşüşten sonra koç sığınağa götürür. Kül, yanma ve sert düşme aynen.

