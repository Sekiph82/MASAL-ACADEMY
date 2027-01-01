# 20 bölüm planı

Sayım: **20 farklı görev** (her satır başka bir iş). Tekrarlar (aynı bölümün yeni ipuçları) sayılmaz ve yalnız aynı bölüm içinde art arda gelir. Oynanabilir: **L01–L20** (2026-12-31). L21–L180 ayrıntısı: KALAN_LEVELLER.md. MEB soruları sayıya dahil değil; izinli soru doğrulanmadı (BLOCKED).

| # | Göz | Çıktı | Çocuk ne yapar | Örnek | Doğru ölçüt | Yanlış nedeni (kod) | Tekrarda değişen | Görsel/ses |
|---|---|---|---|---|---|---|---|---|
|01|sincap|140,145,148|Kütükte ipucundaki eşyayı alır|"Someone wants to watch birds."|binoculars|başka işe yarayan eşya (E_THING)|iş ve eşya; yerler karışır|4 eşya, ad sesi|
|02|sincap|141,146,148|Eşyayı söylenen yerden alır|"Take the torch that is on the long branch."|torch + dal|yanlış yer (E_PLACE), yanlış eşya (E_THING)|eşya × yer|dal, kök dibi|
|03|kuş|140,146|Cümledeki sorunu uçup bulur|"We are wasting water."|açık musluk|başka sorun (E_PROBLEM)|4 sorun|duman, damla, kütükler|
|04|insan|149,153|Aracı seçer, çözer, cümle kurar|"We must put out the campfire."|kova, su, cümle|araç (E_SOLUTION), kutu (E_BIN), cümle (E_SENTENCE)|çöp/ateş/fidan|alev söner, fidan büyür|
|05|sincap|141,146|Üç ipuçlu sırayı izler: first, then, finally|"First take the rope, then …"|sıra|sıra sözcüğü (E_ORDER)|eşya sırası|ip, matara, harita|
|06|sincap|141,146|**Atmaca avda:** İngilizce yer sözüne göre saklanır, sonra yerini söyler|"Hide under the big leaf!" → "I am under the big leaf."|yer + cümle|edat (E_PREP), cümle (E_SENTENCE)|under/behind/between/in, yer sırası|büyük yaprak, mantar, iki kaya, içi boş kütük, atmaca|
|07|sincap|145,148|**Baykuş avda (gece):** ihtiyaca uyan eşyayı kapar, nedenini söyler|"We need light." → "We need a torch because it is dark."|eşya + cümle|ihtiyaç (E_NEED), cümle|ışık/bağlamak/balık/yol|el feneri, ip, olta, harita, baykuş|
|08|sincap|146,142|**Güvenli yer:** yasakları eler, kalan yere saklanır, kuralı söyler|"You mustn’t go near the fire…" → "You mustn’t hide near the fire."|güvenli yer + kural|kural (E_RULE), cümle|üç farklı güvenli yer|ateş, su, fidanlar, kayalar|
|09|sincap|141,146|**Yavruyu kurtar:** civcivin yapabildiğine göre yer seçer, İngilizce tarif eder; civciv oraya yürür|"She can’t climb…" → "Hide in the log."|uygun yer + emir cümlesi|uygunsuz yer (E_RESCUE), cümle|kütük/yaprak/mantar|civciv|
|10|sincap|141,146|**İki adımlı kaçış:** first/then sırasıyla saklanır, eşyayı alır, yaptığını anlatır|"First hide behind the mushroom. Then take the rope." → "First I hid. Then I took the rope."|iki adım + cümle|yer (E_ESCAPE), eşya (E_NEED), cümle|yer ve eşya|atmaca, eşyalar|
|11|kuş|141,140|Sesli duyurudaki iki sorunu sırayla bildirir|kısa anons (yazı gizli, "göster" yardımı)|iki yer|ayrıntı kaçırma (E_DETAIL)|anons|tahta levha|
|12|insan|149|should / shouldn't levhasını doğru yere diker|"You shouldn't pick wild flowers."|çiçeklik|olumsuzluk (E_NEG)|levha cümlesi|levhalar|
|13|insan|149,152|must / mustn't ile iki davranışı ayırıp düzeltir|"We mustn't leave the tap running."|musluğu kapatır|kip (E_MODAL)|davranış|musluk çevrilir|
|14|insan|146,153|Kullanılan şeyi reuse / recycle / reduce eder|"Reuse this jar."|kavanozu fidana saksı yapar|3R (E_3R)|nesne|kavanoz, kâğıt|
|15|insan|149,153|Sorun + çözüm: "There is …, so we should …"|kendi gördüğü sorun|iki parçalı cümle|bağlaç (E_LINK)|sorun|iş + cümle|
|16|sincap|143,147|Parktaki levhayı okuyup izin verilen yoldan gider (Türkçe yardımsız)|"Keep off the young trees."|yol|levha anlamı (E_SIGN)|levha|patikalar|
|17|kuş|143,146|Bağımsız: kısa metni okuyup yerde üç bilgiyi doğrular|koruma notu|üç yer|metin ayrıntısı (E_DETAIL)|metin|pano|
|18|insan|153,155|Aktarım: yeni sorun (gürültü, ışık) için çözüm seçip cümle yazar|"The radio is too loud for the birds."|radyo kısılır|yöntemi taşıyamama (E_TRANSFER)|sorun|radyo, fener|
|19|insan|152,155|Poster kurar: başlık, sorun, iki öneri, ormana asar|kendi seçimi|ölçüt: sorun–öneri uyumlu|uyumsuz öneri (E_MATCH)|tema|poster|
|20|üçü|141,146,149,153|Bağımsız bitiriş: yeni anonsu dinle, bul, çöz, anlat (yardım yok)|yeni kamp|üç adım|adım koduna göre ilgili bölüme döner|yeni durum|tüm orman|

Uygulamada plandan farklar: L06–L10 2027-01-02’de «atmaca avda» bloğu olarak yeniden kuruldu (yukarıdaki satırlar güncel); L04 dört alet ve dört kutu (el feneri ve metal kutusu eklendi); L12 dört levhadan birini eline alır, dört yerden birine diker; L13 ve L15 dört sorundan birini bulur, dört aletten birini alır, işi kendisi yapar (musluk/ateş/çöp/kesik ağaç) ve cümleyi kurar; L14 dört atıktan birini dört kutudan/saksıdan birine götürür; L16 dört levha (sessizlik, yol, yuva, besleme) ve her ipucunun tek doğru levhası vardır; L18 dört şeyden rahatsız edeni kendisi durdurur; L19 dört başlık ve altı öneriden poster diker; L17 bilgi tablosu yerine ipucu kartındaki not okunur; L19 posteri ormana dikili levhalardan kurar, yazma yoktur; L18 yazmak yerine parçalarla cümle kurar.
Zayıf yan: sözcük listesi ve İngilizce cümleler öğretmenle doğrulanmalı. 154–161 (konuşma/yazma üretimi) kısmen: makine konuşma puanlamaz.

## 2027-01-01 — L1–L5 ikinci inceleme sonrası (oyundaki hâl; yukarıdaki tabloyla ayrıştığı yerde bu geçerli)

- **Sonuç görüntüsü (ortak):** iş bitince kamera işin başında kalır, sonuç ~2 sn yalnız izlenir, sonra pano gelir; doğru/yanlış kartında da görünür (`game/show.js`, `resultView`).
- **L1:** bul ve al. Türkçe yardım yalnız istenince, iki kademe: önce yer sözü, sonra eşya sözü.
- **L2:** iz sürme **süzülerek**: ağaca dön, «Süzül», rüzgâra karşı parmağı ters sürükle; dengelemezse düşer. Yanlıştan sonra yalnız kaçan adım, yeni ipucuyla; bir yardımlı + bir yardımsız doğru.
- **L4:** üç sorun yeri birlikte durur, yeri cümle belirler; yanlış yere iş yapılırsa ayrı kart. Cümle yanlışında aynı cümle + yeni bir yasak cümlesi. Her yanlış türünün ayrı nedeni (must/mustn’t, fiil biçimi, a/an, yer sözü, içerik, sıra). Bölümden önce should/must/mustn’t örneği.
- **L5:** notu **rüzgârda** taşır (uyarı gelince dur; yürürsen not uçar), kampçıyla İngilizce konuşur; karar yalnız must/mustn’t değil, fiil ve içerik çeldiricili.

## 2027-01-02 — L06–L10 «atmaca avda» bloğu

- Blok eylemi: avcı gökte döner, yalnız sincap açıkta yürürken yaklaşır (yaklaşık 12 sn yürüme); durup okurken bekler. Yakalarsa sincap başlangıca döner, cevaplar silinmez.
- Her bölüm: dünyada seçim (4 seçenek) + İngilizce cümle kurma (çeldiricili); yanlışta seri sıfırlanır, iki temiz tur gerekir.
- Kayıt sürümü 4: L06 ve sonrasındaki eski kayıtlar o bölümün başından açılır; L01–L05 kayıtları aynen sürer.
- L11–L20 hâlâ eski görevler; sonraki adımda her dörtlü/beşli blok kendi yeni eylemiyle yeniden kurulacak (ör. rüzgârla süzülme, gece sesleri, dere geçişi).

## 2027-01-02 — ikinci tur: tahmin kapatma, L11–L20 hareket ve baskı

- **L1, L3:** altı aday (L1 ip ve matara; L3 yüksek radyo ve balonlar eklendi); art arda üç ayrı ipucu. Çok yanlış yapanda dört–altı.
- **L2:** her ağaçta iki şey (ağızdaki kovuk/kuş evi/yuva ve daldaki tüy); üç adımlık iz yanlışsız yürünür, yanlışta yeni ipucuyla baştan.
- **L11–L20:** iş düğmeyle bitmez; elle, kanatla ya da pençeyle yapılır ve her bölümde bir şey sıkıştırır:

| # | Hareket | Sıkıştıran |
|---|---|---|
|11|kanat çırp (sağ–sol)|gece baykuşu (uçarken yaklaşır)|
|12|levhayı üç vuruşla çak|çiçeklere yürüyen gezgin|
|13|musluğu çevir / basılı tutup su dök / çek|büyüyen alev ve gürültü|
|14|atığı çekip bırak|rüzgâr (süre)|
|15|13 gibi, sisli ormanda|büyüyen sorun|
|16|pençeyle levhaya vur|atmaca (yürürken)|
|17|kanatları gerip basılı tut|gün batımı (süre)|
|18|düğmeyi çevir / kordonu çek|uyanan hayvanlar|
|19|levhayı çak|gelen ziyaretçiler|
|20|pençe çekişi, kanat çırpışı, cümle|atmaca ve süre; yanlışta çalışıldığı görev söylenir|

Yakalanınca yalnız başlangıç yerine dönülür; doğrular silinmez.
