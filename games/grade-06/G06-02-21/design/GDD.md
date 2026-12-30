# Devre Mühendisi (G06-02-21): kısa oyun tasarımı

Çıktılar: **FB.6.6.2** (`G6-FEN-31`) ampul parlaklığını etkileyen değişkenler; **FB.6.6.3** (`G6-FEN-32`) ayarlanabilir direnç. Resmî program s.138-140, 2026-12-26'da okundu. Programın sınırı: matematiksel bağlantıya ve Ohm Yasası'na girilmez. Durum: akşam vardiyası ve ikinci sokağın üç bölümü oynanabilir. Öğretmen onayı ve öğrenci denemesi yok.

## Dünya ve rol
Mahallenin akşam atölyesinde nöbetçi devre mühendisisin. Her iş bir komşunun lambası: uyuyamayan bebek, gölge oyuncusu, fırıncı, balıkçı. Üstte lambanın aydınlattığı oda, altta tezgâh, sağda deney defteri. Atölyenin kedisi işi yorumlar.

## 30 saniyelik döngü
1. Sorun görünür: oda fazla aydınlık ya da karanlık, komşu yüzüyle anlatır.
2. Çocuk devreyi değiştirir: kıskacı tel boyunca sürükler, makara takar, üç tezgâha tel dizer, reostanın ucunu seçer, sürgüyü çeker. Pil, şalter, devredeki tel ve lamba tezgâhtan odaya uzanan tek halka olarak çizilir; akım yalnız devrede kalan telden geçer. İlk işte kıskaç çalışan devrede kaydırılır (ışık anında değişir, karar: hangi loşluk yeter); öteki işlerde devre değiştirilirken şalter açılır, sonuç şalter inince görülür. Gün doğumu/batımında reostanın ucu ile sürgünün başlayacağı delik birlikte seçilir.
3. Şalter iner. Oda o parlaklıkla aydınlanır, komşu tepki verir, altta nedeni yazar (boy, kalınlık, cins → direnç → parlaklık).
4. Yanlışsa devre düzeltilir. Yıldız yalnız ilk şalterde ve ipucusuz doğruya verilir. Ceza, can, süre yok.

## Usta sınavı ve reostanın iki sahnesi

Sekiz işten sonra üç yeni durum gelir: cins, kalınlık ve boy birlikte seçilir (üçüncüsünde biri sabit). Üçü de ilk seferde doğruysa ustalık; değilse yanlış özelliğin işine dönülür ve bir kez daha sınanır. Ay ışığı işinde kablo ikinci sahnede öteki uca geçer: örnek sayısını uca bakmadan koymak yetmez. Sürgü parmaktayken şalter açıktır.

## Açılış: Karanlık Şehir (Hatırlatma)

Sahip kararı: Karanlık Şehir (02-20) bu oyunun kısa giriş bölümüdür. Pil, ampul ve devre bilgisi 5. sınıfındır (program s.138); ekranda "Hatırlatma" yazar, 6. sınıf kazanımı ve ustalık sayımı dışındadır. Aynı sokak, sakin gece. Beş iş: kopuk tel ya da duyundan çıkmış lamba; açık şalter ya da boş pil yeri; ters pil (iki pilli yuva); lambanın iki teli aynı uçta ya da kopuk tel; pil ya da lamba sayısıyla parlaklığı değiştirme (dirence köprü). Çocuk onarılacak yere dokunur, "Dene" şalterini indirir; arıza yalnız doğru yer seçilince çizimde giderilir. Atlama yoktur (sahip kararı): her çocuk beşini de oynar. Çizim `game/dark.js`, kurallar `game/rules.js`.

## Sekiz iş ve turdan tura değişen başlangıç
- İş 1: sabit kıskaç 0, 2, 6 ya da 8. delikte; doğru delik bu yüzden değişir. Kıskaç kayarken bebek ve annesi anında tepki verir (ağlama/huysuzlanma/dalma; gözünü siperleme/huzur/el yordamı).
- İş 5: dört taşıma durumu (uzaklaşma ×2 ve ×4, yakınlaşma ÷2, iki türlü); doğru makara çok kalın, kalın, ince ya da çok ince.
- İş 3, 5, 6: şalterden önce tahmin sorulur; puanı etkilemez.
- İş 8 (yardımsız): boyu, kalınlığı ve cinsi farklı üç teli parlaklık sırasına koyma; ipucu ve defter kapalı.
- "Direnç" sözcüğü, çocuk yüklerin (sarı noktalar) uzun telde yavaşladığını gördükten sonra defterde tanımlanır.
- Her biten iş üst şeritteki sokakta bir pencere yakar; vardiya sonunda sekiz pencere sırayla yanan akşam sokağı görünür.

## İkinci sokak: üç bölüm (2026-12-27)
- **Kapalı kutu (antikacı):** kutudaki telin bir özelliği saklı (cins, kalınlık ya da boy). Çocuk raftan makara takar, iki lambayı karşılaştırır, cevabı seçip kutuyu açar. Doğru cevap ancak adil bir deneyle kanıtlanmışsa sayılır. Kutu açılınca antikacının vitrini yanar.
- **Loş cadde (direkler):** dört parçalı tek hat; dört tel de farklı, yalnız biri akımı belirgin biçimde çok zorluyor (kalın ama nikel-krom ya da kısa ama çok ince gibi teller görünüşe aldanmayı önler). Deney lambası yalnız iki tele bağlanabilir. Teller boyu sayılabilen dilimlerden, kalınlık çizgiden, cins renkten okunur. Parça ve yedek tel seçilir. Onarılınca üç direk yanar.
- **Ölçüm defteri:** devre kurulmaz, ölçülmüş kayıtlar okunur: adil iki kaydı seçme, ölçülmemiş telin ışığını kestirme, sıraya uymayan yanlış kaydı bulma. Yanlışta hangi özelliklerin karıştığı söylenir.
- **Müzik büfesi:** reostanın üç bağlantısından ikisi ve sargı teli seçilir; sürgü kayarken radyonun sesi ya da lambanın ışığı değişir. Büfe aydınlanır.
- Bölüm içi tekrar: ilk iş gösterimli, ikincisi hatırlatmalı, sonrakiler yardımsız; yardımsız bir iş ilk denemede çözülene kadar yeni durum gelir. Atlama yok. Sayılar `BOLUM_PLANI.md`.
- Çizim `game/lab.js`, sokak görseli `street2-night/lit`.

## Yanlışlar ve dünyanın cevabı
| Kod | Yanlış | Görünen |
|---|---|---|
| E_BRIGHT / E_DARK | İlk işte istenen loşluk aşılmadı ya da geçildi | Bebek uyumaz ya da annesi beşiği seçemez |
| E_MUCH | Kalınlık doğru yönde ama fazla | Işık örneği geçer |
| E_START | Sürgünün başlayacağı yer yanlış | Gün istenen ışıkta başlamaz |
| E_LEN | Tel ters yönde değişti | Oda daha da parlar ya da kararır |
| E_UNCHANGED | Aynı devre | Hiçbir şey değişmez |
| E_THICK | Kalınlık ters seçildi | Lamba ters yöne gider |
| E_SAMEKIND / E_FAIR | Deney adil değil | Lambalar yanar ama neyin fark yaptığı anlaşılmaz |
| E_KIND | Yanlış cins | Oda istenenden parlak ya da loş |
| E_COMP | Telafi tutmadı | Eski lamba ile yenisi yan yana farklı yanar |
| E_END | Reostanın ters ucu | Gün batacakken güneş doğar |
| E_RHEO | Sürgü yanlış yerde | Ay ışığı örneğinden farklı |
| E_KANIT / E_GIZLI | Kutu cevabı kanıtsız ya da yanlış | Kutu açılmaz; hangi ışığın beklendiği söylenir |
| E_YER / E_PARCA | Yanlış parça ya da dirençli yedek | Direk loş kalır |
| E_SLIDE / E_TERS / E_ARALIK | İki uç, ters uç ya da yanlış sargı | Sürgü işe yaramaz, ters ya da az/çok değiştirir |
| E_ORDER | Sıralama tutmadı | Direkler yanar; sırası bozuk iki tel arasındaki fark söylenir |

## Fizik ve model
Direnç boyla artar, dik kesit alanıyla azalır, cinse bağlıdır (bakır < demir < nikel-krom); direnç artınca lamba sönükleşir. Parlaklık = (R₀/(R₀+R))². Cinslerin oranı 1:3:9'a **sıkıştırılmıştır** (gerçekte fark daha büyüktür), yoksa bazı farklar ekranda görünmez. Öğrenciye sayı hesabı ya da formül sorulmaz; direncin birimi (ohm, Ω) reostada adıyla verilir (program s.140). Güvenlik notu: deneyler pille yapılır, prizle asla.

## Komşu oyunlarla sınır
- **Elektrik Dedektifi (02-22, yayında):** iletken/yalıtkan (FB.6.6.1). Devre Mühendisi'nde yalıtkan yoktur.
- **Karanlık Şehir (02-20, başlanmadı):** aday planı 5. sınıf konularına (FB.5.6) dayanıyor; ayrıntı ve seçenekler `KAYNAK.md`. Sahip kararı gerekir.

## Kaynak oyun kararı
Kaynak: PhET "Resistance in a Wire" (Bir Telin Direnci). **Dosyası gömülmedi.** Nedenler: kaydırıcı benzetimidir, iş/karar/yanlış tepkisi yoktur ve formülü (R = ρL/A) merkeze koyar; program bunu istemiyor; İngilizce harf sembolleri ve Ω·cm değerleri çocuğa yük; güncel sürüm CC BY-NC. **Alınan:** üç değişkenin aynı telin görünüşünde okunması (boy uzar, tel kalınlaşır, cins görünür). Kod, çizim, ses alınmadı. Kaynak yazısı defterin altında. Sürüm ve özet: `design/KAYNAK.md`.
