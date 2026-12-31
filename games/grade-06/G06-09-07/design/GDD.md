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

## Yirmi görev
Liste, eylem ve kazanım: `LEVEL_PLAN.md`; kalan 160 görev `KALAN_LEVELLER.md`. İlk görev mehter–bando kurulumudur (köprü = ortak çalgı); sonraki görevlerin her biri ayrı bir eylemdir (gölge, halka, değiştirme, tarif, perde, vuruş dizme, çizme, sehpa, sıralama, susturma, ayar, ip, kanıt, yol, kart, yayın, kılık, doğaçlama, yankı).

Her görev: örneği izle → oyna → sonuç. Yanlışta neden yazılır ve düzeltilir; yardımsız ilk denemede olmayan görev hemen başka bir örnekle yinelenir. Atlama ve "biliyorum" düğmesi yok.

## Hata → dünya → açıklama
Yanlış olan çalgıcı ya da parça sahnede işaretlenir, nedeni tek cümleyle yazılır (`game/i18n/tr.json` `no.*`). Kod → görev eşlemesi `masal.json` `errorToLevel` alanındadır.

## Müzik
- Bütün sesler oyunda WebAudio ile üretilir; ezgiler bu oyun için yazıldı. Kayıt, örnek ses ve bilinen eser alıntısı yok.
- Kıvrak (dörtlük ≈ 136), dört ölçülük döngü, vurmalılar önde. İyi kurulum zenginleşen müzikle ödüllenir; geçidin sonunda iki takım birlikte çalar.
- Ses kapalıyken: çalan zıplar, altındaki noktalar vuruş düzenini, meydandaki dört lamba tartımı gösterir.
- Geleneksel ezgi kullanılmadı: doğrulanabilir nota bulunamadı (ayrıntı `KAYNAKLAR.md`).
- **Öğretmen kontrolü gerekli:** çalgı tınıları yalnız kabaca benzer; makam aralıkları (koma sesleri) ve usuller uygulanmadı. Oyunda da "gerçek çalgıların sesi daha zengindir" yazar; "otantik" denmez.

## Görsel
Altı sahne (akşam meydanı, köy meydanı, avlu, fasıl salonu, arşiv, sahne) ve yetişkin çalgıcılar. Yerleştirmeden önce herkes nötr prova giysisinde; mehter ya da bando kıyafeti yalnız takıma konunca giyilir (cevabı ele vermez). Arka planlar ve çalgıcılar Codex ImageGen; yazı ve işaretler kodla. Çalgı biçimleri müzik öğretmenince kontrol edilmeli.

## Saygı kuralları
- Tasavvuf: kısa, sıcak, kendi karakterinde; peygamber tasviri yok, derviş ya da ibadet karikatürü yok; pop/rock/caza çevrilmez ve "aynı ezgi, başka kılık" bölümünde yer almaz; sözlü dinî metin yok.
- Atatürk: yalnız kaynağı yazılı olgular; uydurma söz, üretilmiş portre ve karikatür yok.

## ERA grafik standardı
DOM/2D oyun; Three.js ve canvas yok. Gölge, yansıma, bloom, LOD: N/A (düz boyalı sahne). Kare süresi `qa/shots.mjs` ile ölçülür. Azaltılmış harekette zıplama yerine parlama.

## Kaynak (Chrome Music Lab)
Yalnız fikir: Rhythm deneyindeki "vuruşu çalan karakterde görme". Hiçbir dosya kopyalanmadı (depo `googlecreativelab/chrome-music-lab`, son commit `e54bb414908da2b6286a6ad6431a5fcf8b68dc3f`, kök LICENSE Apache-2.0, arşiv). Dosya dosya lisans taraması yapılmadı ve deney oynanmadı; kod alınacak olursa önce ikisi yapılır.
