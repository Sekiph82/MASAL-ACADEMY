# Dünya Müziği — Şenlik Meydanı (G06-09-07) · Tasarım

## Müfredat
TYMM Müzik Dersi Öğretim Programı, 6. sınıf, "Müzik Kültürü" (resmî PDF'ten 2026-12-31'de okundu).
- MÜZ.6.2.1 Türk müziği türlerini karşılaştırabilme (s.77). s.79 örnekleri: halk (kırık hava, uzun hava; bozlak, horon, teke, zeybek), sanat (şarkı, gazel; taksim, peşrev, saz semaisi, fasıl, oyun havası), tasavvuf (ilahi, sema, semah, kaside), askerî (mehter, bando).
- MÜZ.6.2.3 Türk müziği çalgı topluluklarını karşılaştırabilme (s.77). s.79 çalgı listeleri.
- MÜZ.6.2.5 Atatürk'ün Türk müziğine verdiği önemi özetleyebilme (s.77, s.79-80).
- Anahtar kavramlar (s.77): Türk halk müziği, Türk sanat müziği, tasavvuf, bando, uzun hava, kaside, kırık hava, şarkı, gazel, taksim, peşrev, saz semaisi, fasıl, oyun havası, ilahi, sema, semah, mehter.
- **Zenginleştirme** (program metninde geçmez): caz, rock, pop, Anadolu rock. Sahip isteğiyle oyunda yer alır, böyle işaretlenir; hiçbir tür ötekinden iyi ya da kötü gösterilmez.

## Üç fikir ve seçim
1. **Şenlik Meydanı (seçildi):** çocuk bir şenliğin düzenleyicisidir; çalgıcıları sahnelere ve ortak köprüye yerleştirip toplulukları kurar, topluluk gerçekten çalar. Cevap eylemin kendisi; benzerlik = köprü, farklılık = iki sahne. Sonraki bölümlerde aynı meydanda yeni kapılar (köy meydanı, fasıl salonu, dergâh avlusu), vuruş halkası ve arşiv odası açılır.
2. *Ses Postası:* gizemli kayıtları tür kutularına yollama. Elendi: dinle-seç sınavına dönüşüyor, ses kapalıyken oynanmıyor.
3. *Meydan Şefi:* vuruşu tutturarak yürüyüş yönetme. Elendi: zamanlama becerisi ölçüyor, süre baskısı yaratıyor, tür karşılaştırmıyor.

**Öteki oyunlardan farkı:** burada nesne "parça" değil çalan bir müzisyen; her yerleştirme müziğe bir katman ekliyor; ortak özellik mekânda bir köprü olarak duruyor. Radyo Dedektifi (metin ve kanıt), Devre Mühendisi (devre kurma), Mini Oyun Stüdyosu (blok kodlama) ile ortak döngüsü yok.

## Çekirdek döngü
Gözle/dinle → karar (hangi takım, ikisi de mi) → sürükle ya da dokun → meydan döngüsüne katman eklenir → "Geçidi başlat" → takımlar sırayla, sonra birlikte çalar ya da geçit durur ve neden açıklanır.

## İlk bölüm: Kale kapısı ve park (mehter–bando)
| Adım | Aşama | Çocuk ne yapar | Yardım |
|---|---|---|---|
| İki gösteri | model | "Mehteri izle", "Bandoyu izle": çalgıcılar birer birer katılır | — |
| Takımları kur | guided | 8 çalgıcıyı 2 sahne + köprüye koyar, geçidi başlatır | Gösteriyi yeniden izlemek yardım sayılır |
| Perde arkası | guided (yardımsız karar) | 4 prova: gölge ve vuruştan "Mehter kapısı / İki kapı da / Bando kapısı" | yok |

Tahmine karşı: kurulumda 3^8 seçenek ve geçit düğmesinden önce hiçbir doğru/yanlış işareti yok (döngü müziği her yerleşimde büyür). Perde arkasında yanlış sancak → aynı türden, başka çalgılarla bir perde daha (atlama yok).

## Hata → dünya → açıklama
| Kod | Dünyada | Açıklama |
|---|---|---|
| E_MEHTER_OZEL / E_BANDO_OZEL | Geçit durur, yanlış yerdeki çalgıcı sallanır | Çalgının hangi takıma ait olduğu |
| E_ORTAK | Aynı | Davul/zil iki takıma da gerekir |
| E_GOLGE_ORTAK | Perde açılır, adlar görünür | Ortak çalgı ayırt ettirmez |
| E_GOLGE_AYIRT | Aynı | Ayırt eden çalgı adıyla gösterilir |

Onarım seviyesi: G06-09-07-L01.

## Müzik
- Bütün sesler oyunda WebAudio ile üretilir; ezgiler bu oyun için yazıldı. Kayıt, örnek ses ve bilinen eser alıntısı yok.
- Kıvrak (dörtlük ≈ 136), dört ölçülük döngü, vurmalılar önde. İyi kurulum zenginleşen müzikle ödüllenir; geçidin sonunda iki takım birlikte çalar.
- Ses kapalıyken: çalan zıplar, altındaki noktalar vuruş düzenini, meydandaki dört lamba tartımı gösterir.
- Sonraki bölümlerde geleneksel ezgi ancak anonim olduğu kaynakla gösterilen ya da bestecisi 70 yıldan uzun süre önce ölmüş eserlerden, kendi düzenlememizle alınır; her biri `design/EZGI_KAYNAKLARI.md`ye yazılır. Bu seviyede kullanılmadı.
- **Öğretmen kontrolü gerekli:** çalgı tınıları yalnız kabaca benzer; makam aralıkları (koma sesleri) ve usuller uygulanmadı. Oyunda da "gerçek çalgıların sesi daha zengindir" yazar; "otantik" denmez.

## Görsel
Akşam meydanı (solda taş kale kapısı, ortada köprü, sağda park çardağı) ve sekiz yetişkin çalgıcı; hepsi aynı prova giysisinde (kıyafet takımı ele vermesin, kültür kalıbı kurulmasın). Arka plan ve çalgıcılar Codex ImageGen; yazı ve işaretler kodla. Çalgı biçimleri müzik öğretmenince kontrol edilmeli.

## Saygı kuralları
- Tasavvuf: kısa, sıcak, kendi karakterinde; peygamber tasviri yok, derviş ya da ibadet karikatürü yok; pop/rock/caza çevrilmez ve "aynı ezgi, başka kılık" bölümünde yer almaz; sözlü dinî metin yok.
- Atatürk: yalnız kaynağı yazılı olgular; uydurma söz, üretilmiş portre ve karikatür yok.

## ERA grafik standardı
DOM/2D oyun; Three.js ve canvas yok. Gölge, yansıma, bloom, LOD: N/A (düz boyalı sahne). Kare süresi `qa/shots.mjs` ile ölçülür. Azaltılmış harekette zıplama yerine parlama.

## Kaynak (Chrome Music Lab)
Yalnız fikir: Rhythm deneyindeki "vuruşu çalan karakterde görme". Hiçbir dosya kopyalanmadı (depo `googlecreativelab/chrome-music-lab`, son commit `e54bb414908da2b6286a6ad6431a5fcf8b68dc3f`, kök LICENSE Apache-2.0, arşiv). Dosya dosya lisans taraması yapılmadı ve deney oynanmadı; kod alınacak olursa önce ikisi yapılır.
