# LEVEL_PLAN — Termal Mühendis (G06-02-18)

Kazanım: **FB.6.5.1** "Isının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahminde bulunur." (curriculum/grade-06/outcomes/FEN.json, G6-FEN-24). Kapsam reports/curriculum-conflicts.md §3: PARTIAL, yalnız genleşme–büzülme. Isı yalıtımı, hâl değişimi, sayısal genleşme katsayısı yoktur.

Her seviye: sürüş parçası → sığınak (saat yok, kül bekler) → tahmin → gözlem → kurma → kurduğunun üstünden geçme. Yanlışın sonucu dünyada görülür, ardından tanecik açıklaması gelir: tanecikler büyümez, sayısı artmaz; aralarındaki uzaklık değişir. Yeniden kurarken koşul değişir. Sürüş becerisi ustalığı belirlemez: doğru kurulumla üç düşüşte ders sayılır.

**Seviye 1–8 oynanır** (8 farklı iş; hedef 20, kalan 12 plandır). Seviye içi yeni koşullu turlar tekrar sayılır, 20’ye eklenmez. 1–7’de ilk tur yardımlı, sonra yardımsız tur; 8. seviye baştan yardımsız ve gözlemsiz.

| # | Yer | Seviye | Çocuğun yaptığı | Örnek görev | Doğru ölçüt | Hata kodları | Tekrarda ne değişir | Aşama |
|---:|---|---|---|---|---|---|---|---|
| 1 | Kızıl ırmak | Köprü aralığı | Isınan çelik kirişin ne kadar uzayacağını deneme kirişinden gözler; serbest uçtaki aralığı santimetreyle ayarlar; köprüden geçer. | 10 ve 20 °C’de 1 ve 2 cm uzayan kiriş 30 °C ısınacak. | 3 cm bırakmak; kiriş karşı kayaya tam değer. | E_YON, E_ARALIK_DAR, E_ARALIK_GENIS | Tahmin yanlışsa deney gösterilir; aralık yanlışsa bükülme ya da takılma, sonra yeni sıcaklık. | guided |
| 2 | Krater rayı | Ray ek yerleri (oynanır) | Üç ray parçasının ucundaki boşluğu, o parçanın ısınma miktarına göre dokunarak ayarlar; raydan kayar. | Parçalar +20, +40, +10 °C ısınacak. | Boşluklar 2, 4, 1 cm; dar ek yerinde ray bükülür, geniş ek yerinde tahta takılır. | E_RAY_YON, E_DERZ_DAR, E_DERZ_GENIS | Parçaların dereceleri değişir. | partial |
| 3 | Lav tüpü (tünel) | Sıkışan kapak ve somun (oynanır) | Kavanozun metal kapağına ve cıvatanın somununa sıcak su ya da buz uygular; fener yanar, tünele girer. | Dışta metal kapak, içte cam ağız. | Dıştakini ısıtmak ya da içtekini soğutmak. | E_KAPAK_YON, E_ICI_ISITTI, E_DISI_SOGUTTU | Elindeki araçlar değişir. | partial |
| 4 | Yarıklar | Top ve halka (oynanır) | Takılan sıcak topu geçirir, öbür topu halkada tutar; ağırlık düşünce kapı açılır. | Sol top geçmeli, sağ top kalmalı. | Geçmek için topu soğutmak/halkayı ısıtmak; kalmak için tersi. | E_DELIK_YON, E_TOP_BUYUDU, E_HALKA_DARALDI | Elindeki araçlar değişir. | independent |
| 5 | Çöken sırt | Yakıt bidonu (oynanır) | Güneşte ısınacak bidonu sıvı yüzeyini çekerek doldurur. | 30 °C ısınacak; 10 °C’de 1 çizgi. | 9. çizgi; fazlası taşar, azı yetmez. | E_SIVI_YON, E_SIVI_TASTI, E_SIVI_EKSIK | Sıcaklık artışı değişir. | independent |
| 6 | Yandan kül | Balon tıkaç (oynanır) | Kül bacasına koyacağı balonu kenarından çekerek şişirir; balon sıcak taşta genişler. | Delik 20 cm, 30 °C ısınacak. | 17 cm; küçük balon sızdırır, büyüğü patlar. | E_GAZ_YON, E_AZ_SIS, E_COK_SIS | Delik ve sıcaklık değişir. | independent |
| 7 | Gece vadisi | Kışlık tel (oynanır) | Telin payını ortasından çekerek bırakır; gece telin üstünden geçer. Boy–uzama ilişkisi zenginleştirmedir. | 20 °C soğuyacak, tel kısa telin 2 katı. | 4 cm pay; azsa kopar, çoksa sarkık kalır. | E_SOGUMA_YON, E_TEL_GERGIN, E_TEL_SARKIK | Sıcaklık ve boy katı değişir. | independent |
| 8 | Gece limanı | Yardımsız son sığınak (oynanır) | Kapak levhası (soğuyan kiriş), yakıt bidonu (ısınan sıvı), şamandıra balonu (soğuyan gaz) üçünü birden kurar. | İskele 30 °C soğur, bidon 20 °C ısınır, balon 40 °C soğur. | 3 cm, 10. çizgi, 24 cm. | E_LIMAN_KAPAK, E_LIMAN_SIVI, E_LIMAN_BALON | Üç sıcaklık birden değişir. | exam |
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
