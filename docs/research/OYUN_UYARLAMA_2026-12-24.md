# Hazır oyunları bizim oyunlara uyarlama — 2026-12-24

**Yöntem (sahibin isteği):** oynanış kalır; karakter, düşman, arka plan, ses, ad ve bölüm haritaları bizim olur. Üstüne tek kural eklenir: **bilgi, oyunun ana hareketini değiştirir.** Soru kutusu eklemek yerine zıplamak, kesmek, yemek ya da bağlamak bilgiyle yapılır.

Yalnız başlanmamış oyunlarımıza eşlendi. Konu kodları `docs/GAME_CURRICULUM_MAP_2026.md` dosyasından alındı; ders yapılırken öğretim programından yeniden doğrulanacak.

**Ne kadar bakıldı**
- Tarayıcıda açılıp ekranı görüldü: GameZone'dan 25, TomMalbran'dan 4 oyun. Çoğunda yalnız ilk ekran ya da birkaç saniyelik oynanış; baştan sona oynanmadı.
- Kodu okundu: Super Mario Run (ana sınıflar).
- İkinci turda açılıp görüldü: gokayfem'in Waldo, Aerie, Hanamori ve Gardens oyunları, REA'nın 10 örneği. Canyon City ekran görüntüsü vermedi, matematik haritası yükleme ekranında kaldı.
- OpenGame'in 6 örneği: afiş, açıklama ve oyunu üreten istek metni. Dosyaları toplam 676 MB olduğu için indirilmedi.
- OhMyGame'in 18 oyunu: kapak, açıklama ve lisans kaydı; derlenmedi. (Önceki raporda 9 yazıyordu, doğrusu 18.)
- Çevrimdışı oyun paketi: yalnız oyun listesi. Dosyalar indirilmedi, çünkü lisans yok.

---

## 1. Mario → Asal Gezegen (G06-01-04, MAT.6.1.3)

![Konsept](img/asal-gezegen-konsept.webp)

**Eldeki oyun:** GameZone `Super_mario_run`, 2.156 satır JavaScript, 5 bölüm ve içinde **bölüm editörü** var. Sağa koşma, zıplama, alttan kutuya vurma, para, büyüme, boru, üstüne basılan düşman ve bölüm sonu bayrağı çalışıyor.

| Mario'da | Bizde | Kalan / değişen |
|---|---|---|
| Mario | **Toslu**, boynuzlu dağ keçisi yavrusu | Koşma, zıplama, alttan vurma aynı; keçi zaten kafa atar |
| Tuğla ve soru kutusu | Üstünde sayı olan kehribar taş | Alttan vurunca **çarpanlarına ayrılır**: 12 → 3 ve 4; 4 → 2 ve 2 |
| Kırılmayan blok | Mavi kristal = **asal sayı** | Vurulunca kırılmaz, çınlar; üstüne basılıp yol olur |
| Para | Toplanan asal çarpanlar | Çantada 2 · 2 · 3 diye dizilir |
| Goomba | **Yumru**, sayılı yuvarlak taş yaratık | Üstüne basınca bileşikse ikiye ayrılır, asalsa sekip kaçar |
| Mantar | Kristal boynuz | Bir vuruşta iki kez ayırma |
| Boru | Dev ağaç kökü | Yan mağaraya iner |
| Bayrak direği | Taş kapı, boş yuvalar | Kapı "60" ister; yuvalara 2, 2, 3, 5 konunca açılır |
| Can ve ölüm | Yok | Düşünce son taşa döner; süre yok |

**Neden iyi:** asal sayının tanımı oyunun fiziği olur. Asal olan kırılmaz; öğrenci bunu ezberlemeden, vurarak bulur. "9 asal mı?" sorusunun cevabı 9'a vurunca 3 ve 3 çıkmasıdır.

**Bölümler:** (1) 2–20, kırılan ve kırılmayan taşlar; (2) 2 neden asal, 1 neden değil; (3) 9, 15, 21, 49 gibi asal sanılanlar; (4) çarpan ağacı: aynı sayıya iki farklı yoldan; (5) ipucusuz mağara; (6) yeni durum; (7) düz sınav. Editör "Kendi bölümünü kur" olur: öğrenci kapıya hedef sayı yazar, gereken taşları yerleştirir.

**Koddan ne alınır:** bölüm haritası mantığı, editör fikri ve çarpışma düzeni örnek alınır; motor bizim çekirdekle yeniden yazılır. Eldeki hareket ekran yenileme hızına bağlı; dokunma bölgeleri var ama görünmez ve 1280 piksele sabit, tablette görünür düğme gerekir. Çizimler, sesler, yazı tipi ve bölüm haritaları kullanılmaz: depo Apache-2.0 olsa da Nintendo'ya ait çizimleri kapsamaz.

**Aynı motorla ikinci oyun:** Sentence Builder (G06-04-20). Kelime taşına vur, cümleyi doğru sırayla köprü yap.

---

## 2. En güçlü 11 uyarlama

| Kaynak oyun | Bizdeki oyun | Aynı kalan | Yeni dünya | Bilgi hareketi nasıl değiştirir | Kod |
|---|---|---|---|---|---|
| **Pac-Man** | Kelime Eşleştirme (03-03, eş/zıt anlam) | Labirent, yem, dört kovalayan, güç yemi | Kütüphanede gezen kitap kurdu; mürekkep lekeleri | Hedef "yaşlı" ise yalnız **eş anlamlılar** yenir. Güç yemi kuralı ters çevirir: şimdi **zıt anlamlılar** | TomMalbran, MIT; yeniden çizilir |
| **Cut the Rope** | Kelime Fabrikası (03-16, kök ve ekler) | İp kesme, sallanma, hedefe düşürme | Kelime vagonları, aç bir makine | "göz-lük-çü-ler" iplerle asılı. Doğru ek yerinden kesilirse kök düşer; yanlış yerden kesilirse parça geri yapışır | Yalnız fikir; kod ve çizim ticari oyuna ait |
| **Ateş ve Su çocukları** (Fireboy & Watergirl) | Buz Krallığı (02-16, hâl değişimi) | İki karakter, kapı, düğme, iş birliği | Köz ve Kırağı kardeşler | Köz ısıtır: buz eriyip su yolu olur. Kırağı soğutur: su donup köprü olur. Donma ve kaynama noktasına göre yol açılır | Yalnız fikir; lisans yok |
| **Circuit Craftsman** | Karanlık Şehir (02-20, ampul parlaklığı) | 40 devre bulmacası, döndür ve bağla | Evleri kararmış kasaba | Tel uzunluğu, kesiti ve cinsi ampulün parlaklığını değiştirir; ev yeterince aydınlanınca açılır | **Apache-2.0; çizimleri de kullanılabilir** |
| **Doodle Jump** | Sayı Gezgini (01-11, ondalık karşılaştırma) | Durmadan yukarı zıplama | Bulutlara tırmanan tırtıl | Basamaklar sayı doğrusunda: yalnız **daha büyük** sayı seni taşır. 0,5 mi 0,35 mi? Küçük olan çöker | Yeniden yazılır (5 KB'lık basit kod) |
| **Evolution of Trust** | Toplum Mimarı (05-01, roller ve toplumsal sorun) | İş birliği yap / yapma, karakter tipleri, tekrar | Bir mahallenin ortak bahçesi | Her tur karar mahalleyi değiştirir; öğrenci kuralı değiştirip sonucu karşılaştırır | **CC0: kod ve çizim serbest** |
| **Bubble Shooter** (Bubbo Bubbo) | İndirim Avcısı (01-10, yüzde) | Nişan al, sektir, patlat | Pazar yeri balonları | Aynı renk değil **aynı değer** patlar: %50, 1/2 ve 0,5 birleşir | MIT; görsellerin ayrı kontrolü gerekir |
| **Night Run / yarış** | Yarış Mühendisi (02-06, sürat) | Pist, viraj, araba | Bozkırda rüzgâr arabaları | Yarıştan önce yol ve süreden sürati hesaplayıp aracı ayarlarsın; tur gerçek veriyi verir | MIT; tablet hızı ölçülmedi |
| **Toy Lanes** | Find Your Way (04-06, yol tarifi) | Yol çizme, araçları ulaştırma | Küçük kasaba | İngilizce tarif gelir: "Go past the bakery, turn left." Yol ona göre çizilir | **Apache-2.0; çizimler de** |
| **Storm Chasers** | İklim Dedektifi (05-09, iklim ve yaşam) | Araçla dört mevsim keşif | Türkiye'nin iklim bölgeleri | Ölçüm al, iklimi bul, o iklime uygun evi ve ürünü seç | MIT; çok ağır 3D, sadeleştirilmeli |
| **Wetland Birdwatching** | Yeşil Dünya (02-23, biyoçeşitlilik) | Dürbün, fotoğraf, günlük | Anadolu sulak alanı | Fotoğraflar besin ve yaşam alanı bağıyla dizilir; bir tür kaybolunca hangileri etkilenir, tahmin edilir | Apache-2.0; bazı sesler CC BY (ad verilir) |

## 3. İkinci sıra

| Kaynak oyun | Bizdeki oyun | Ana hareket nasıl öğretir |
|---|---|---|
| Sonic | Time Traveller (04-02) | Halkalar günlük rutin saatleridir; first, second, then sırasıyla toplanır |
| Lunar Lander | Roket Mühendisi (02-05) | İtme ve ağırlık okları; bileşke sıfırsa sabit süratle iner. Kuvvet Arenası'na konu olarak yakın |
| Bloxorz | Robot Labirenti (07-08) | Bloğu elle değil, önceden yazılan komut dizisi yuvarlar |
| Tidal Workshop | Ticaret Kasabası (05-13) | Üret, taşı, sat; kıyı kasabasında üretim ve tüketim |
| Cloud Step Farm | Yaşam Bahçesi (02-09) | Tozlaşma, tohum ve çimlenme koşulları doğruysa bitki büyür |
| Match-3 (Puzzling Potions) | Kristal Madeni (01-13) | Üç aynı değil, **örüntünün sıradaki terimi** birleşir |
| Papa's / Cooking Challenge | Restaurant Manager (04-04) | Sipariş İngilizce söylenir, tabak ona göre hazırlanır |
| Wally türü kalabalık (waldo-stripes) | Kim Kimdir? (03-15) | Metindeki betimlemeden kişiyi bul |
| Cable Maze | Ağ Mühendisi (07-04) | Kısıtlı kabloyla ağı kur, mesajın yolunu izle |
| Caesar Cipher | Şifre Kalesi (07-07) | Zayıf şifreyi kır, güçlüsünü kur |
| Geometry Dash | Ritim Ustası (09-02) | Engeller nota değerleridir; dörtlük ve sekizlikte zıplanır |
| Musical Memory | Melodi Fabrikası (09-06) | Duyulan ezgi nota değerleriyle yeniden kurulur |
| Motherload | Kaynak Yöneticisi (05-11) | Kaz, bul, ekonomik faaliyetle eşleştir |
| Bob the Robber türü gizlilik | Secret Agent (04-18) | Kulaklıktan gelen İngilizce yönergeyle ilerle; hırsız yerine doğa bekçisi |
| Save The Forest | Save the Planet (04-14) | Yangını söndürürken doğru çevre eylemi seçilir |
| City Builder | Şehir Meclisi (05-14) | Bütçe, mutluluk ve kirlilik; her karar mecliste oylanır |
| Bow and Arrow | Olimpiyat Adası (10-05) | Hedef oyununda strateji: açı, uzaklık, sıra |
| Duck Life | Hareket Hazırlığı (10-06) | Doğru ısınma karakterin gücünü belirler |

reference-to-game'in 4 oyunu da listededir: Jellyworks → Renk Sihirbazı (08-01), Petal Pals → Wildlife Explorer (04-16), Jungle Jetboat → Harita Kaptanı (05-08), Sunshine Train → Siber Dedektif (07-05, silahsız).

## 4. Depo depo kalan oyunlar

### gokayfem (6 depo)

| Oyun | Ne gördüm | Bizde | Bilgi hareketi nasıl değiştirir | İzin |
|---|---|---|---|---|
| **Aerie** | Kuş sırtında 7 bölgede uçuş, dokunmatik düğmeli, çok güzel | **Coğrafya Kâşifi** (05-10, yeryüzü şekilleri) | "Rüzgârı arkana al, vadiyi izle, platonun kenarına kon." Doğru şekli tanımadan rota bulunmaz | Lisans yok: izin alınmalı ya da sıfırdan |
| **Hanamori** | Kahraman + kule savunma, dokunmatik, 6 bölüm | **Elektrik Dedektifi** (02-22, iletken/yalıtkan) | Fener kuleleri yalnız iletken yolla beslenir; yalıtkan kahramanı korur. Savaş yerine karanlığı dağıtma | Lisans yok |
| **Free Will Gardens** | 70 küçük insan; her biri neden öyle davrandığını söylüyor | **Olay Zinciri** (03-07, neden-sonuç) | Birini izle, davranışının nedenini bul, bir nedeni değiştirip sonucu tahmin et | Lisans yok, yalnız derlenmiş hâli var |
| **Waldo Stripes** | 10.700 kişilik sahil kasabası | **Kim Kimdir?** (03-15) | Aranan kişi resimle değil, metindeki betimlemeyle verilir | **MIT**; kişi sayısı azaltılmalı, karakter değişmeli |
| Chained Canyon City | Sonsuz şehir görüntüsü, oyun değil | 3D Sokak (08-03) için derinlik fikri | — | Lisans yok |
| OpenAI Math Explained | Üniversite düzeyi matematik haritası | Yok | Yalnız "15 saniyelik anlatım" biçimi işe yarar | Lisans yok |

Aerie, Hanamori ve Gardens görsel olarak listedeki en iyiler. Sahibi aynı kişi; tek bir izin mesajı üçünü de açabilir.

### REA Games (10 örnek, MIT, tek HTML dosyası, "own art")

| Oyun | Bizde | Bilgi hareketi nasıl değiştirir |
|---|---|---|
| **2048** | **Hazine Paylaşımı** (01-05, ortak bölenler) | Aynı sayılar değil, **ortak böleni olanlar** birleşir: 12 ile 18 → 6 |
| **Snake** | **Sözcük Şehri** (03-13, isim çekim ekleri) | Baş bir isim; yalnız cümleye uyan eki yerse uzar |
| **Bricks** | **Işık Dedektifi** (02-12, yansıma) | Top ışın, raket düz ayna: gelme açısı = yansıma açısı |
| **Blocks** | **Şekil Atölyesi** (01-16, dörtgenler) | Boşluğun açısı ve köşegen bilgisine uyan parça oturur |
| **Mines / Cruel Mines** | **Şans Laboratuvarı** (01-23, deneysel olasılık) | Kaz, kaydet, sıklığa bakıp nereyi kazacağını seç |
| Canvas Bird | Ses Laboratuvarı (09-05, nefes) | Uzun ve kısa nefesle yükselip alçalma; mikrofon kullanılmaz |
| Dino, Rocks, Paddles | Zayıf | Refleks oyunu; öğretecek hareket yok |

### OpenGame (6 örnek)

| Örnek | Bizde | Not |
|---|---|---|
| Harry Potter: Arithmancy Academy | **Bilgi Hazinesi** (06-10, genel tekrar) | Doğru cevap kartı oynatıyor; senin ekran görüntündeki fikre en yakın örnek. Dünya ve ad değişir |
| K.O.F. Celestial Showdown | **Matematik Adası** (01-24, genel tekrar) | Bilgi düellosu; hız yarışı çıkar, sırayla oynanır |
| Hajimi Defense | — | Kule savunmayı Monster Challenge zaten karşılıyor |
| Marvel, Star Wars, Squid Game | — | Dövüş ve silah ağırlıklı |

Asıl değer: Apache-2.0 platform, üstten bakış, ızgara bulmaca ve kule savunma **şablonları**. Asal Gezegen'in platform motoru için denenebilir; henüz çalıştırılmadı.

### OhMyGame (18 oyunun yukarıda geçmeyenleri)

| Oyun | Bizde | Not |
|---|---|---|
| BrowserQuest | Bozkır Macerası (05-05) | Keşif ve görev yapısı uygun; MPL kodda değişiklikler açık kalmalı |
| Life Restart | Zaman Makinesi (05-04) | Seçim ve dönem yapısı; metinler baştan |
| Last Bus | Karar Yolculuğu (06-08) | Dallanan hikâye; yetişkin teması çıkar |
| Chess 3D | — | Ders bağı zayıf |
| Ember Route, Kuzushi, Operation Ironhold, Voxel Vanguard | — | Savaş ağırlıklı |

### TomMalbran (7 oyun, MIT)

Pac-Man → Kelime Eşleştirme; Puzzle (yapboz) → **Sanat Müzesi** (08-07, eseri birleştir, müze türüne yerleştir). Snake ve Tetris REA satırlarıyla aynı. Defender, Bounce ve Spider için gerek görmedim.

### GameZone (737 kayıt) ve çevrimdışı paket (352 oyun)

Tek tek oynanmadı; adları oynanış ailelerine ayrıldı. GameZone'dan 25 oyun açıldı ve çoğu basit öğrenci projesi çıktı. Fikirleri değerli, kod ve çizimleri genelde değil.

| Aile | Örnekler | Bizde |
|---|---|---|
| Koşu ve platform | Mario, Sonic, Vex, OvO, Fancy Pants, Dadish | Asal Gezegen, Time Traveller |
| Yukarı tırmanma | Doodle Jump, Icy Tower | Sayı Gezgini |
| İki kahraman | Fireboy & Watergirl 1–4 | Buz Krallığı |
| İp ve fizik | Cut the Rope, Snail Bob, Red Ball | Kelime Fabrikası |
| Yemek hazırlama | Papa's serisi, Cooking Challenge | Restaurant Manager |
| Araç geliştirme | Learn to Fly, Hill Climb, Earn to Die | Roket Mühendisi, Yarış Mühendisi |
| Birleştirme | Little Alchemy 2, Candy Crush | Atom Atölyesi (02-15): tanecikleri ısıtıp aralığını değiştir; Kristal Madeni |
| Blok yuvarlama | Bloxorz | Robot Labirenti |
| Kazı | Motherload, Noob Miner | Kaynak Yöneticisi |
| Hayvan eğitme | Duck Life 1–5 | Hareket Hazırlığı |
| Ritim | Geometry Dash, Friday Night Funkin' | Ritim Ustası |
| Kelime | Wordle, Hangman, Word Search | Word Factory (04-17): harf değil, ipucundan sözcük |
| Kaçış odası | Escape Room, Riddle School | Mesaj Dedektifi (03-06): her kilit bir örtük anlam |
| Kule savunma | Bloons TD, Plants vs. Zombies | Monster Challenge (yapıldı) |

### Realtime Multiplayer in HTML5 (MIT, 2020)

Bir oyun değil, iki karenin sunucu üzerinden birlikte hareket ettiği ders örneği. Çalıştırmadım, kodunu ve açıklamasını okudum. Sürekli sunucu ve çocuklar arası bağlantı ister; şimdi almıyoruz. Aynı heyecan **tek tablette iki çocuk** ile kurulabilir: Matematik Adası düellosu ve Buz Krallığı'nın iki kahramanı.

### Awesome REA Games

İçinde oyun yok, yalnız bağlantı listesi (Zelda, Pokémon, GTA vb.). Oyun dosyaları telifli. Fikir olarak: Pokémon Snap → Wildlife Explorer; Animal Crossing → İyilik Şehri (06-07); Theme Hospital → Vücut Kontrolü (02-11).

## 5. Almadıklarımız

- **12 yaşa uygun değil:** FNAF, Granny, Happy Wheels, Murder, Bank Robbery, Operation Ironhold ve benzeri korku, kan, silah oyunları.
- **Kumar:** Black Jack, Roulette, Slot, Poker.
- **Öğretecek hareketi zayıf:** tıklama oyunları, taş-kâğıt-makas, XOX, satranç (iyi oyun ama derslerimizle bağı zayıf).
- **Teknik olarak uymaz:** GTA, Zelda, Mario 64 yeniden derlemeleri; OpenTTD; terminal ya da sunucu isteyenler.

## 6. Çizim değiştirmek neyi çözer, neyi çözmez

- Oynanış fikri kullanılabilir. Karakter, düşman, arka plan yanında **ses, müzik, yazı tipi, oyun adı ve bölüm haritaları** da değişmelidir.
- Kod ayrı konudur: lisanssız oyunun kodu alınmaz, oyun sıfırdan yazılır. Cut the Rope, Fireboy ve çevrimdışı paketin tamamı böyledir.
- GameZone'un Apache-2.0 lisansı, içindeki Mario, Sonic, Pac-Man gibi başkasına ait çizimleri serbest yapmaz.
- Bu, teknik lisans okumasıdır; hukuki görüş değildir.

## 7. Önerilen sıra

1. **Asal Gezegen** (Mario): en tanıdık oynanış, en temiz öğretim.
2. **Karanlık Şehir** (Circuit Craftsman): kod ve çizim hazır, en az iş.
3. **Kelime Eşleştirme** (Pac-Man)
4. **Kelime Fabrikası** (Cut the Rope)
5. **Buz Krallığı** (Ateş ve Su)

Ardından reference-to-game'in dört oyunu. Her biri v0.3 hattından tek tek geçer: ilk dilim, erken inceleme (≥70), sonra içerik.

## 8. Kendi çizim denemem

`games/grade-06/G06-01-11/art`: Sayı Gezgini için 15 çizim ve 3 arka plan, Codex olmadan, elle yazılmış SVG. Toplam 95 KB, her boyutta net. Oyun henüz yok. Yapraklar değerlerinin gerçek yüksekliğinde durur; bağımsız bölümlerde saptaki sayılar gizlenmelidir, yoksa yükseklik cevabı ele verir.
