# 20 bölüm planı

Sayım: **20 farklı görev** (her satır başka bir iş). Tekrarlar (aynı bölümün yeni ipuçları) sayılmaz ve yalnız aynı bölüm içinde art arda gelir. Oynanabilir: **L01–L20** (2026-12-31). L21–L180 ayrıntısı: KALAN_LEVELLER.md. MEB soruları sayıya dahil değil; izinli soru doğrulanmadı (BLOCKED).

| # | Göz | Çıktı | Çocuk ne yapar | Örnek | Doğru ölçüt | Yanlış nedeni (kod) | Tekrarda değişen | Görsel/ses |
|---|---|---|---|---|---|---|---|---|
|01|sincap|140,145,148|Kütükte ipucundaki eşyayı alır|"Someone wants to watch birds."|binoculars|başka işe yarayan eşya (E_THING)|iş ve eşya; yerler karışır|4 eşya, ad sesi|
|02|sincap|141,146,148|Eşyayı söylenen yerden alır|"Take the torch that is on the long branch."|torch + dal|yanlış yer (E_PLACE), yanlış eşya (E_THING)|eşya × yer|dal, kök dibi|
|03|kuş|140,146|Cümledeki sorunu uçup bulur|"We are wasting water."|açık musluk|başka sorun (E_PROBLEM)|4 sorun|duman, damla, kütükler|
|04|insan|149,153|Aracı seçer, çözer, cümle kurar|"We must put out the campfire."|kova, su, cümle|araç (E_SOLUTION), kutu (E_BIN), cümle (E_SENTENCE)|çöp/ateş/fidan|alev söner, fidan büyür|
|05|sincap|141,146|Üç ipuçlu sırayı izler: first, then, finally|"First take the rope, then …"|sıra|sıra sözcüğü (E_ORDER)|eşya sırası|ip, matara, harita|
|06|sincap|145,148|Etkinliğe göre çantaya iki eşya taşır|"We are going camping at night."|tent + torch|etkinliğe uymayan (E_THING)|etkinlik|açık sırt çantası|
|07|sincap|146|under / behind / between ile saklı şeyi bulur|"It is behind the mushroom."|yer|edat (E_PREP)|edat ve nesne|mantar, kök, taş|
|08|kuş|146,142|İki kamp yerinden kurala uyanı seçer|"You mustn't light a fire near dry leaves."|güvenli yer|kural (E_RULE)|kural cümlesi|iki açıklık|
|09|kuş|141,148|Sincabın doğa etkinliğini yapan kişiyi bulur|"She is hiking with a map."|yürüyüşçü|etkinlik sözcüğü (E_ACTIVITY)|etkinlik|üç kişi, ayrı eşya|
|10|kuş|146|Nedenden sonuca: sorunu seçer|"…so the fish are dying."|kirli dere|neden–sonuç (E_CAUSE)|sonuç cümlesi|dere|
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

Uygulamada plandan farklar: L06 iki eşyayı sırayla değil istediği sırada alır (çanta çizimi yok, eşya kaybolur); L08 dört kamp yeri (yaprak, su, genç ağaç, taş); L04 dört alet ve dört kutu (el feneri ve metal kutusu eklendi); L12 dört levhadan birini eline alır, dört yerden birine diker; L13 ve L15 dört sorundan birini bulur, dört aletten birini alır, işi kendisi yapar (musluk/ateş/çöp/kesik ağaç) ve cümleyi kurar; L14 dört atıktan birini dört kutudan/saksıdan birine götürür; L16 dört levha (sessizlik, yol, yuva, besleme) ve her ipucunun tek doğru levhası vardır; L18 dört şeyden rahatsız edeni kendisi durdurur; L19 dört başlık ve altı öneriden poster diker; L17 bilgi tablosu yerine ipucu kartındaki not okunur; L19 posteri ormana dikili levhalardan kurar, yazma yoktur; L18 yazmak yerine parçalarla cümle kurar.
Zayıf yan: sözcük listesi ve İngilizce cümleler öğretmenle doğrulanmalı. 154–161 (konuşma/yazma üretimi) kısmen: makine konuşma puanlamaz.

## 2027-01-01 — L1–L5 ikinci inceleme sonrası (oyundaki hâl; yukarıdaki tabloyla ayrıştığı yerde bu geçerli)

- **Sonuç görüntüsü (ortak):** iş bitince kamera işin başında kalır, sonuç ~2 sn yalnız izlenir, sonra pano gelir; doğru/yanlış kartında da görünür (`game/show.js`, `resultView`).
- **L1:** bul ve al. Türkçe yardım yalnız istenince, iki kademe: önce yer sözü, sonra eşya sözü.
- **L2:** iz sürme **süzülerek**: ağaca dön, «Süzül», rüzgâra karşı parmağı ters sürükle; dengelemezse düşer. Yanlıştan sonra yalnız kaçan adım, yeni ipucuyla; bir yardımlı + bir yardımsız doğru.
- **L4:** üç sorun yeri birlikte durur, yeri cümle belirler; yanlış yere iş yapılırsa ayrı kart. Cümle yanlışında aynı cümle + yeni bir yasak cümlesi. Her yanlış türünün ayrı nedeni (must/mustn’t, fiil biçimi, a/an, yer sözü, içerik, sıra). Bölümden önce should/must/mustn’t örneği.
- **L5:** notu **rüzgârda** taşır (uyarı gelince dur; yürürsen not uçar), kampçıyla İngilizce konuşur; karar yalnız must/mustn’t değil, fiil ve içerik çeldiricili.
