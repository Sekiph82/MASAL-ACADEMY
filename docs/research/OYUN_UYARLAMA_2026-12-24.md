# Hazır oyunları bizim oyunlara uyarlama — 2026-12-24

**Yöntem (sahibin isteği):** oynanış kalır; karakter, düşman, arka plan, ses, ad ve bölüm haritaları bizim olur. Üstüne tek kural eklenir: **bilgi, oyunun ana hareketini değiştirir.** Soru kutusu eklemek yerine zıplamak, kesmek, yemek ya da bağlamak bilgiyle yapılır.

Yalnız başlanmamış oyunlarımıza eşlendi. Konu kodları `docs/GAME_CURRICULUM_MAP_2026.md` dosyasından alındı; ders yapılırken öğretim programından yeniden doğrulanacak.

**Ne kadar bakıldı**
- Tarayıcıda açılıp ekranı görüldü: GameZone'dan 25, TomMalbran'dan 4 oyun. Çoğunda yalnız ilk ekran ya da birkaç saniyelik oynanış; baştan sona oynanmadı.
- Kodu okundu: Super Mario Run (ana sınıflar).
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

## 4. Almadıklarımız

- **12 yaşa uygun değil:** FNAF, Granny, Happy Wheels, Murder, Bank Robbery, Operation Ironhold ve benzeri korku, kan, silah oyunları.
- **Kumar:** Black Jack, Roulette, Slot, Poker.
- **Öğretecek hareketi zayıf:** tıklama oyunları, 2048, yılan, taş-kâğıt-makas, XOX, satranç (iyi oyun ama derslerimizle bağı zayıf).
- **Teknik olarak uymaz:** GTA, Zelda, Mario 64 yeniden derlemeleri; OpenTTD; terminal ya da sunucu isteyenler.

## 5. Çizim değiştirmek neyi çözer, neyi çözmez

- Oynanış fikri kullanılabilir. Karakter, düşman, arka plan yanında **ses, müzik, yazı tipi, oyun adı ve bölüm haritaları** da değişmelidir.
- Kod ayrı konudur: lisanssız oyunun kodu alınmaz, oyun sıfırdan yazılır. Cut the Rope, Fireboy ve çevrimdışı paketin tamamı böyledir.
- GameZone'un Apache-2.0 lisansı, içindeki Mario, Sonic, Pac-Man gibi başkasına ait çizimleri serbest yapmaz.
- Bu, teknik lisans okumasıdır; hukuki görüş değildir.

## 6. Önerilen sıra

1. **Asal Gezegen** (Mario): en tanıdık oynanış, en temiz öğretim.
2. **Karanlık Şehir** (Circuit Craftsman): kod ve çizim hazır, en az iş.
3. **Kelime Eşleştirme** (Pac-Man)
4. **Kelime Fabrikası** (Cut the Rope)
5. **Buz Krallığı** (Ateş ve Su)

Ardından reference-to-game'in dört oyunu. Her biri v0.3 hattından tek tek geçer: ilk dilim, erken inceleme (≥70), sonra içerik.
