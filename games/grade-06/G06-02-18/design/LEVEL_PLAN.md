# LEVEL_PLAN — Termal Mühendis (G06-02-18)

Kazanım: **FB.6.5.1** "Isının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahminde bulunur." (curriculum/grade-06/outcomes/FEN.json, G6-FEN-24). Kapsam reports/curriculum-conflicts.md §3: PARTIAL, yalnız genleşme–büzülme. Isı yalıtımı, hâl değişimi, sayısal genleşme katsayısı yoktur.

Her seviye: sürüş parçası → sığınak (saat yok, kül bekler) → tahmin → gözlem → kurma → kurduğunun üstünden geçme. Yanlışın sonucu dünyada görülür, ardından tanecik açıklaması gelir: tanecikler büyümez, sayısı artmaz; aralarındaki uzaklık değişir. Yeniden kurarken koşul değişir. Sürüş becerisi ustalığı belirlemez: doğru kurulumla üç düşüşte ders sayılır.

Bu adımda yalnız **Seviye 1** oynanır. Ötekiler plandır. Farklı görev: 20; tekrar görevi (seviye içi, yeni koşul) ayrıca sayılır.

| # | Yer | Seviye | Çocuğun yaptığı | Örnek görev | Doğru ölçüt | Hata kodları | Tekrarda ne değişir | Aşama |
|---:|---|---|---|---|---|---|---|---|
| 1 | Kızıl ırmak | Köprü aralığı | Isınan çelik kirişin ne kadar uzayacağını deneme kirişinden gözler; serbest uçtaki aralığı santimetreyle ayarlar; köprüden geçer. | 10 ve 20 °C’de 1 ve 2 cm uzayan kiriş 30 °C ısınacak. | 3 cm bırakmak; kiriş karşı kayaya tam değer. | E_YON, E_ARALIK_DAR, E_ARALIK_GENIS | Tahmin yanlışsa deney gösterilir; aralık yanlışsa bükülme ya da takılma, sonra yeni sıcaklık. | guided |
| 2 | Kızıl ırmak | Gece köprüsü | Kiriş soğuyacak; kapağı hangi uzunlukta keseceğini iki uç arasında sürükleyerek seçer (büzülünce aralık açılır). | Öğlen tam değen kiriş gece 20 °C soğuyacak. | Aralığın büyüyeceğini söyleyip 2 cm’lik örtü levhası koymak. | E_SOGUMA_YON, E_KAPAK_KISA | Sıcaklık düşüşü 10, 30, 40 °C; levha yerine taşınır. | partial |
| 3 | Kızıl ırmak | Uzun kiriş, kısa kiriş | Aynı ısınan iki boyda kirişi yan yana ısıtır; hangisine daha büyük aralık gerektiğini karşı kayaları sürükleyerek kurar. | Boyu iki katı olan kiriş. | Uzun kirişe daha çok yer bırakmak. | E_BOY_ETKISI | Boy oranı 1,5 ve 3; yerler değişir. | partial |
| 4 | Krater kenarı | Kızgın ray derzleri | Kızağın kayacağı rayı parça parça döşer; hangi ek yerlerinde boşluk bırakacağını parmağıyla işaretler. | Kraterin ısıttığı 4 parçalı ray. | Her ek yerinde küçük boşluk; bitişik döşememek. | E_BITISIK, E_TEK_YERDE | Parça sayısı ve ısınan bölüm değişir. | partial |
| 5 | Krater kenarı | Perçin ustası | Sıcak perçini mi soğuk perçini mi takacağını seçip çekiçler; soğuyunca ne olacağını önceden söyler. | İki çelik levha gevşek kalmamalı. | Sıcak perçin; soğuyunca büzülüp levhaları sıkar. | E_PERCIN_SOGUK, E_SOGUMA_YON | Levha yerine tekerlek çemberi. | independent |
| 6 | Krater kenarı | Hangi çubuk açar | Aynı boyda çelik, alüminyum ve tahta çubuğu ısıtır, hareketi gözler; kapağı açacak kadar uzayan çubuğu yuvasına koyar. | Kapak için 2 mm itme gerekir. | Gözlemde en az 2 mm uzayan çubuk. | E_MADDE_AYNI | Gereken itme ve çubuk sırası değişir. | independent |
| 7 | Lav tüpü | Sıkışan halka kapı | Meşaleyi halkaya ya da mile sürükler; önce hangisinin açacağını söyler. | Mile sıkışmış halka kapıyı tutuyor. | Yalnız halkayı ısıtmak: delik büyür. | E_MILI_ISITTI, E_DELIK_KUCULUR | Halka yerine yuva; soğutma spreyiyle mil. | guided |
| 8 | Lav tüpü | Geçmeyen taş top | Metal topu halkadan geçirmek için topu soğutmak ya da halkayı ısıtmak arasında seçer ve uygular. | Oda sıcaklığında geçen top ısınınca geçmiyor. | Topu soğutmak (ya da halkayı ısıtmak). | E_TERS_ISLEM | İki parçadan biri kilitli; yalnız öteki değiştirilebilir. | partial |
| 9 | Lav tüpü | Dirsekli boru | Sıcak buhar borusunu düz mü kıvrımlı mı döşeyeceğini parça sürükleyerek kurar. | İki duvar arasında uzayacak boru. | Uzamaya yer veren kıvrımlı döşeme. | E_DUZ_BORU | Duvar aralığı ve boru yönü değişir. | independent |
| 10 | Ak orman | Gaz balonu | Sıcak zemine konacak balonu ne kadar şişireceğini pompayla ayarlar; tünelden sığarak geçmeli. | Gölgede tünel kadar olan balon güneşe çıkacak. | Payı bırakacak kadar az şişirmek. | E_GAZ_AYNI, E_COK_SIS | Soğuk yöne: balon küçülür, ağırlık taşımalı. | guided |
| 11 | Ak orman | Ağzına kadar dolu şişe | Su bidonunun doldurma çizgisini parmağıyla çeker; güneşte taşmamalı. | Serin suyla doldurulan bidon ısınacak. | Üstte boşluk bırakmak. | E_SIVI_AYNI, E_AGZINA_KADAR | Yakıt tankı, yağ kabı; dolum sıcaklığı değişir. | partial |
| 12 | Ak orman | Termometreni yap | Sıvılı borunun ısıtılınca nerede duracağını işaret koyarak tahmin eder, sonra ısıtır. | İki gözlem işareti verilmiş boru. | Sıvı yükselir; işaret gözleme uygun yerde. | E_SIVI_INER, E_OLCEK | İnce ve kalın boru; soğutma. | independent |
| 13 | Boş köy | Sarkan teller | Yazın çekilen elektrik telinin sarkıklığını direkler arasında sürükler; kışın kopmamalı. | Sıcak günde gergin çekilmek istenen tel. | Biraz sarkık bırakmak. | E_GERGIN, E_SOGUMA_YON | Kışın takılan tel: yazın yola değmemeli. | partial |
| 14 | Boş köy | Tramvay derzi | Kışın döşenmiş rayın yaz günündeki hâlini sürükleyip çizer (boşluk ne olur). | Soğukta 3 cm olan derz. | Boşluk daralır, ray uzar. | E_DERZ_ACILIR | Yazın döşeyip kışı çizmek. | independent |
| 15 | Boş köy | Sıkı kavanoz | Sıcak suyu kapağa mı cama mı dökeceğini seçip kapağı çevirir. | Sığınağın erzak kavanozu açılmıyor. | Metal kapağa sıcak su. | E_CAMI_ISITTI | Sıkışan iki iç içe kova: içe soğuk, dışa sıcak. | transfer |
| 16 | Boş köy | Yanlış onarım | Ustanın yaptığı üç onarımı dolaşır, genleşmeye yer bırakmayanı bulup düzeltir. | Derzi taşla doldurulmuş köprü. | Taşı söküp boşluğu açmak. | E_HATAYI_BULAMADI | Gergin tel, dolu bidon; hata yeri değişir. | diagnostic |
| 17 | Deniz yarı | Gemi kablosu | Gemiye inilecek kablonun boşluğunu vinçle ayarlar; soğuk deniz havası büzecek. | Öğlen gerilen kablo gece soğuyacak. | Boşluk bırakmak. | E_KABLO_GERGIN, E_SOGUMA_YON | Sıcak güverteden kalkan vinç: fazla sarkmasın. | independent |
| 18 | Deniz yarı | Gündüz ve gece | Aynı köprü için hem öğleni hem geceyi karşılayan tek aralığı seçer; iki geçişte de sınanır. | +30 ve −10 °C arasında kiriş. | Öğlen kapanacak, gece açılacak payı bırakmak. | E_TEK_DURUM | Sıcaklık uçları değişir. | advanced |
| 19 | Deniz yarı | Kanıtını seç | Kurduğu rampayı gemi kaptanına savunur: üç gözlem kaydından tahminini destekleyeni rampaya iliştirir. | Rampada bırakılan boşluğun nedeni. | Aynı maddeden, ısınmayla uzama gözlemi. | E_ALAKASIZ_KANIT | Büzülme ve sıvı için kanıt seçimi. | transfer |
| 20 | Güverte | Son köprü: yardım yok | Yeni bir yapıda (iskele, boru, tel) neyin uzayıp neyin kısalacağını tahmin edip kurar; hepsinden tek seferde geçer. | Akşam soğuyan iskele ve güneşte ısınan boru. | Her parçada doğru yön ve yer. | E_YON, E_SOGUMA_YON, E_SIVI_AYNI | Üç yapının sırası ve koşulları değişir. | exam |

MEB soruları: seviye aralarındaki durakta (ortak köprü); bu konu için soru uydurulmadı, izinli kaynak doğrulanmadan eklenmez.

Ödül: her biten seviyeden sonra 10 dakika serbest iniş (bütün kurallar açık). Zorla seri, rastgele ödül, satın alma yok.

6, 8, 12 ve 18 gibi seviyelerin madde ve sıcaklık aralıkları yapımdan önce bir fen öğretmenince onaylanmalıdır.
