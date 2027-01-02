# My Daily Adventure v2: okulda yaşanan bir gün

**Oyuncu:** kendi öğrenci karakteriyle gerçek bir 3B okulda yürür (oyun kolu ya da yere dokunma). Arkadaşları yanında yürür, oturur, okur, çizer ve İngilizce konuşur. İngilizce, işi yapmak için gereken bilgidir: anlamadan yapılan iş dünyada yanlış sonuç verir (kedi kaçar, arkadaş "o benim siparişim değil" der). Yan yana duran üç nesne ya da "doğru kutuya dokun" yoktur.

**Gün zinciri** (her halka ayrı oyun, biri ötekine yürüyerek bağlanır): sabah evi → okul yolu → **sınıfın kedisi** → kayıp eşya → **yemek tezgâhı** → beden eğitimi → koridor dedektifi → okul radyosu.

**Her oyunda:** örnek (arkadaş yapar, çocuk izler) → birlikte (anahtar sözün Türkçesi yazılı) → tek başına. Yanlışta doğal sonuç + Türkçe tek cümle neden + yeni durum (başka kişi, yer, eşya, cümle). "Öğrendi" = yardımsız art arda iki doğru (kayıtta bağımsız sayılır). Dinleme metni tek başına bölümlerde istenince açılır; cihazda İngilizce ses yoksa ya da ses kapalıysa metin doğrudan görünür. Süre baskısı yok: "Stop!" dışında her şey bekler.

**Çıktı kodları** (`curriculum/grade-06/outcomes/ING.json`): G6-ING-2 = ENG.6.1.L2, 3 = L3, 4 = L4, 7 = R2, 10 = V1, 11 = G1, 25 = ENG.6.2.L2, 26 = L3, 30 = R2, 34 = G1. Yiyecek ve oda adları destek sözcüğüdür; 1.–2. temanın hedef sözcüğü diye sunulmaz. İngilizce cümleler özgündür, öğretmen okumadı.

## 20 bölüm

"Yapıldı" = bu adımda oynanıyor. Tekrar sütunu: bir sonraki denemede neyin değiştiği.

| # | Oyun / mod | Çıktı | Eylem | Örnek cümle | Doğru | Yanlış nedeni → kod | Tekrar nasıl değişir |
|---|---|---|---|---|---|---|---|
| 1 | Sabah evi, örnek | G6-ING-2 | Mutfaktan gelen sese göre evde koş | "Your bag is under the stairs." | Merdiven altından çanta | altı/üstü karıştı → E_PREPOSITION | eşya, oda, edat |
| 2 | Sabah evi, birlikte | G6-ING-26 | Anne–baba iki eşya ister, çantaya koy | "Take the blue notebook, not the red one." | Mavi defter | "not" kaçtı → E_NEGATIVE | renk, olumsuzluk |
| 3 | Sabah evi, tek | G6-ING-26 | Sırayla üç hazırlık yap, otobüse yetiş | "Brush your teeth before you pack your bag." | Önce diş, sonra çanta | sıra ters → E_ORDER | before/after/then, iş |
| 4 | Okul yolu, birlikte | G6-ING-7 | Tabelaları ve tarifi izleyerek yürü | "Go past the bakery and turn left." | Fırını geçip sola | yön → E_DIRECTION | sokak, yön, nokta |
| 5 | Okul yolu, tek | G6-ING-7 | Arkadaşın mesajıyla buluşma yerini bul | "I'm waiting between the park and the shop." | Parkla dükkân arası | yer edatı → E_PREPOSITION | yer çifti, edat |
| 6 | **Kedi, örnek** (yapıldı) | G6-ING-25 | Ece yürür, eğilir, bulur; çocuk yavaşça yaklaşır | "Look! She is under the teacher's desk." | Masanın altı; Go'da yürü, Stop'ta dur | Stop'ta yürüdü → E_STOP | 2 yer |
| 7 | **Kedi, birlikte ×2** (yapıldı) | G6-ING-25 | Söylenen yere yürü, "Buraya bak" | "I think she is behind the red sofa." (behind = arkasında) | Koltuğun arkasına geç | edat → E_PREPOSITION; eşya → E_PLACE | yer, konuşan, cümle kalıbı |
| 8 | **Kedi, tek ×2** (yapıldı) | G6-ING-34 | Aynı, Türkçesiz, olumsuzlu/iki parçalı cümle, 18 yer | "She isn't in the red box now. She is behind it / in the blue box." | Yalnız ikinci yer | renk → E_COLOUR; edat; yer; E_STOP | 18 yer × 5 kalıp, art arda aynı yok |
| 9 | Kayıp eşya, örnek | G6-ING-34 | Konuşmaya kulak ver, eşyayı yürüyen sahibine götür | "Oh no, I've got my ruler but not my scarf." | Atkı onun | sahip → E_OWNER | eşya, kişi |
| 10 | Kayıp eşya, birlikte | G6-ING-34 | İki arkadaşı dinle, "his/her" ile ver | "Her gloves are blue." | Kıza mavi eldiven | his/her → E_PRONOUN | renk, zamir |
| 11 | Kayıp eşya, tek | G6-ING-4 | Sahibine sor, cevabına göre götür | "Is it yours?" – "No, it's Sam's. He is in the library." | Kütüphanede Sam | 's / yer → E_OWNER, E_PLACE | sahip, yer |
| 12 | **Tezgâh, örnek** (yapıldı) | G6-ING-34 | Gül Hanım tepsiyi dizer, masaya götürür | "The boy who is reading wants a banana and water." | Okuyan çocuk | — | kişi, iş, yiyecek |
| 13 | **Tezgâh, birlikte** (yapıldı) | G6-ING-34 | Yiyecekleri tepsiye koy, taşı, ver | "The girl who is drawing wants two apples and milk." | Resim yapan kız | kişi → E_PERSON; yiyecek → E_FOOD; sayı → E_NUMBER | kişiler yer/iş değiştirir |
| 14 | **Tezgâh, tek ×2** (yapıldı) | G6-ING-34 | Aynı, "usually … but today" ve "doesn't want" | "Today the girl who is waving doesn't want soup. Please take her two bananas and water." | Muz + su, el sallayan | her günkü istek → E_USUAL; diğerleri | 4 kişi × 4 iş × 8 yiyecek |
| 15 | Beden eğitimi, birlikte | G6-ING-3 | Öğretmenin komutunu bedenle yap | "Jump over the blue bench, then run around the cones." | Atla, sonra koş | sıra/eylem → E_ORDER, E_ACTION | araç, eylem, sıra |
| 16 | Beden eğitimi, tek | G6-ING-26 | Olumsuz ve koşullu komut | "Don't throw the ball. Give it to your partner." | Topu elden ver | olumsuz → E_NEGATIVE | eylem, eşya |
| 17 | Koridor dedektifi, birlikte | G6-ING-34 | Kim şu anda ne yapıyor: o kişiye eşya götür | "Nora is watering the plants." | Saksıların yanındaki | eylem → E_ACTION | kişiler dolaşır |
| 18 | Koridor dedektifi, tek | G6-ING-34 | Bugün alışılmadık iş yapanı bul | "Sam usually reads at lunch, but today he is painting." | Boya yapan Sam | usually/now → E_USUAL | kişi, alışkanlık |
| 19 | Okul radyosu, birlikte | G6-ING-4 | Telefonu dinle, mesajı parçalarla kur, okul uyar | "The art club is in the canteen today." | Herkes yemekhaneye | yer/zaman → E_MESSAGE | kulüp, yer, saat |
| 20 | Okul radyosu, tek | G6-ING-11 | Yeni haberi kendi sıranla kur ve yayınla | "Please bring your paints at two o'clock." | Doğru kişiler doğru saatte | sözdizimi/anlam → E_MESSAGE | istek, saat, grup |

Öğleden sonra kulübü, tarifle eve dönüş ve akşam telefonu 180 planına kalır. Akşamki "bugün ne yaptın" yalnız bir 1.–2. tema çıktısı izin verirse yazılır; geçmiş zaman şimdilik yok.

## Yapılan iki oyunun kuralları

**Sınıfın kedisi.** 18 saklanma yeri (masa altı/arkası, kırmızı ve mavi kutu içi/arkası, koltuk altı/arkası, kitaplık arkası, iki bank altı, saksı arkası, dolap içi, tezgâh arkası, meyve sandığı içi/arkası, yuvarlak masa altı, buzdolabı arkası). Kedi bakılana dek görünmez: yeri yalnız cümle söyler. "Arkasında" için gerçekten eşyanın arkasına yürünür. Yanlış yere bakınca Pamuk asıl yerinden fırlar, neden yazılır, yeni yer ve cümle gelir. Bulunca "Go!" derken basılı tutulur, "Stop!" derken bırakılır (0,9 sn pay). Örnek bölümde ceza yoktur.

**Yemek tezgâhı.** Sekiz yiyecek 3B durur; dokunarak ya da sürükleyerek tepsiye konur, tepsi elde taşınır. Oyun kolunu sonuna dek itmek ya da sert dönmek tepsiyi sallar; yiyecek düşerse tezgâha dönülür (öğrenme hatası sayılmaz). Kim olduğu yalnız "who is …ing" ile anlaşılır; her siparişte arkadaşların işi karışır.

**Rastgele oyun:** kedi için tek bakışın tutma olasılığı 1/18, art arda iki gerekir; tezgâhta doğru kişi 1/4 ve tepsi de tam tutmalı. Birim testi her tek başına/birlikte bölümü 20 rastgele oyuncuyla (6'şar deneme) dener: en çok 1 geçiş.
