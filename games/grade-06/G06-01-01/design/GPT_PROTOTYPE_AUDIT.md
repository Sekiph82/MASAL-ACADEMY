# Faktör Fabrikası — GPT prototipi denetimi

- İncelenen: `origin/faktor-fabrikasi` @ `e909ed0` → `games/grade-06/G06-01-01/ERA_Academy_Faktor_Fabrikasi_V9_Fabrika_Dunyasi.html` (tek dosya, 583 155 bayt, 240 satır; 20 gömülü base64 görsel ≈ 426 kB; 200 görevlik `MISSIONS` dizisi).
- Yöntem: dosya `git show` ile okundu (dal checkout edilmedi), `MISSIONS` JSON'u betikle çözümlendi, `validate()`/`checkPlan()`/`renderControls()` mantığı okundu. Tarih: 2026-12-19. Denetleyen: Claude (yapımcı ajan; bağımsız inceleme değil).
- Karşılaştırma ölçütü: resmî program **MAT.6.1.1** (TYMM Ortaokul Matematik, PDF sha256 `75f52f93…734`, s. 67–69; bileşenler a–f PDF'ten okundu), `docs/GAME_CATALOG.json` (G06-01-01 = **Çarpanlar**; katlar G06-01-02, bölünebilme G06-01-03, asal G06-01-04, ortak bölen G06-01-05, ortak kat G06-01-06), GAME_CONTRACT v1, ACADEMIC_TRANSFER, DEEP_LEARNING, GAME_QUALITY.

**Sonuç:** Prototip sahip onaylı sayılmaz ve oyun olarak devralınmaz. Fabrika fikri ve birkaç etkileşim fikri yeniden kullanılır; içerik, kurallar, kod ve görseller yeniden yazılır.

## 1. Doğru olanlar
- 200 görevin aritmetiği tutarlı: `packing` görevlerinde `groups × per = total` her görevde sağlanıyor (betikle denetlendi, 0 uyumsuzluk). Strateji görevlerindeki maliyet/süre hesapları (ör. 72 ürün: 9'luk kutu 8×6 sn = 48 sn, 8'lik kutu 9×5 sn = 45 sn) kodla tutarlı.
- Dikdörtgen raf/ızgara düzeni (`grid`, `models`, `rotate`, `warehouse`) programın önerdiği **dikdörtgen (alan) modeli** ile örtüşüyor: satır × sütun = ürün sayısı, döndürme ile `a×b` ↔ `b×a`.
- `factors` görevinde (yalnız #183) çarpan denetimi doğru: `total % v === 0` olan bütün `v` seçilmeli.
- Kalan gösterimi ("3 ürün dışarıda kaldı") çarpan = kalansız bölen ilişkisini somutlaştırıyor.
- Ağ isteği yok (CDN, `fetch`, harici URL bulunmadı); kişisel veri istenmiyor (oyuncu etiketi sabit "SEN"); `prefers-reduced-motion` kuralı var; Türkçe arayüz.

## 2. Yanlış ya da kapsam dışı olanlar
- **Konu kayması:** 200 görevin ~190'ı "N ürünü k kutuya eşit dağıt" (3.–5. sınıf eşit paylaşma/bölme). MAT.6.1.1'in istediği **çarpanlar hakkında muhakeme** yok. "çarpan" sözcüğü görev metinlerinde 1 kez geçiyor; bir sayının **bütün** çarpanlarını bulma yalnız #183'te.
- Konuyla ilgisiz mekanikler: `routing` (bant kapısı aç/kapat sayısı), `code` (AL→DÖN→BIRAK komut sıralama — programlama, matematik değil), `rebalance` (bir ürünü taşıyıp eşitleme), `strategy` (jeton maliyeti, "saniye/çevrim" hız yarışı), `mix` (iki rengi eşit kutulama — aslında ortak bölen konusu, G06-01-05'in alanı).
- `repair` görevlerinde "arızalı modül" `mission.number % 3` ile belirleniyor: matematikle ilgisiz, ezberlenebilir; hata teşhisi değil.
- Kare raf ("kare" düzen) ve "eşit sayıda iki renk" görevleri başka oyunların alanına (ortak bölen) taşıyor; kapsam tablosu yok.
- `strategy` görevleri "jeton ödeme / en ucuz plan" çerçevesi kullanıyor: para/satın alma çağrışımı çocuk güvenliği kuralına (satın alma yok) ters; hız ("acil", "daha kısa sürede") süre baskısı çağrışımı.

## 3. Eksik olanlar
- **Resmî bileşenler:** a (varsayım), b (örneklerden genelleme), c (genellemeyi modellerle sınama), ç (sözel/sembolik önerme), d (önermenin pratik çözümdeki gerekçesi — program örneği: alanı bilinen dikdörtgen bahçenin en kısa/en uzun çevresi), e (kapsayıcı örnek), f (doğrulama yönteminin benzer önermelere uygulanabilirliği) — **hiçbiri** görev olarak yok. Çarpan listesinde **sistematik yöntem** (1'den başlayıp çift çift arama, ne zaman durulacağı) öğretilmiyor.
- **Öğretim aşamaları yok:** model (çalışılmış örnek), rehberli, azalan yardım, tanılama (hatalı çözümü bulma), bağımsız, transfer, sınav ayrımı yok. `assessment: true` yalnız usta repliğini değiştiriyor; yardım düzeyi (`hintLevel`) kavramı yok.
- **Hata → onarım yok:** hata kodu yok, hata türüne özel açıklama sınırlı ("Bazı çarpanlar eksik veya yanlış"), yanlıştan sonra öğretici seviyeye yönlendirme (`errorToLevel`) yok.
- **Rastgele denemeyle ilerleme mümkün:** +/− sayaçlarla sınırsız deneme; `trial` görevleri deneme-yanılmayı açıkça istiyor; "Yanlış denemeler de öğrenmenin bir parçası" mesajı; ustalık için bağımsız ikinci görev şartı yok.
- **Transfer ve yöntem açıklama yok:** oyun dışı bağlam, gerekçe yazma/seçme, açık uçlu ürün yok.
- **MEB yuvaları yok;** görevlerde resmî kod yok (yalnız `source_id`).

## 4. Sözleşme ihlalleri (GAME_CONTRACT v1, CLAUDE.md)
| Konu | Durum |
|---|---|
| Paket yapısı (`ga.json`, `masal.json`, `rules.js` saf, `design/*.json`) | yok — tek HTML |
| `window.__GA__`, `data-ga-action`, `structureWitness`, `tags()` | yok |
| `MasalBridge` olayları (`ready`, `attempt`, `level_completed`, `save`) | yok; ilerleme yalnız `localStorage` (`eraacademy_faktor_v9_world_1`) |
| Ses kapatma `#mute` (`aria-pressed`) | **yok**; her ses için yeni `AudioContext` açılıyor |
| Seri/ödül baskısı | **ihlal:** "Seri N" sayacı (`streak`), jeton/yıldız ekonomisi, jetonla "ödeme" |
| Süre baskısı | sayaç yok; ancak "acil", "daha kısa sürede" hız görevleri (ihlal çağrışımı) |
| Ağ / CDN / kişisel veri | temiz (ağ isteği yok, ad sorulmuyor) |
| Varlık manifesti (kaynak, lisans, sha256) | **yok**; 20 gömülü görselin üreticisi/lisansı belirsiz; "ERA Academy" logosu gömülü |
| Dokunma hedefleri ≥48 px, 3D görünüm | doğrulanmadı; 2D DOM, 3D yok |
| Testler (vitest, ga validate, Playwright) | yok |

## 5. Yeniden kullanılacaklar (fikir düzeyinde; kod/görsel kopyalanmaz)
- **Fabrika dünyası ve sipariş anlatısı** ("N ürünlük sipariş geldi") — çarpanlara doğal bağlam.
- **Palet/raf dikdörtgen düzeni** (satır × sütun, tam dolu, döndürme) → çekirdek araç *Palet Presi* (alan modeli = çarpan çifti).
- **Kalanın görünür olması** (artan ürün banttan düşer) → çarpan = kalansız bölen.
- **Arızalı makine** fikri → *Arıza Masası*: iki robotun çözümünden hatalıyı bulma (tanılama aşaması), arıza artık matematiksel hatadır.
- **Model kaydetme** (her farklı düzeni ayrı kaydet) → *Çarpan Defteri*: çift çift kayıt, durma kuralı.
- Kullanılmayacaklar: `routing`, `code`, `rebalance`, `strategy` (jeton/hız), `mix` (ortak bölen alanı), seri/jeton ekonomisi, gömülü görseller (kaynak/lisans belirsiz).

## 6. Karar
Yeni yapım `masal-game-pipeline` ile: içerik hattı `content/v9/math/factor-factory/` (SPEC + validate.py + build.py; cevaplar kodla hesaplanır), GDD/FUN_CHECKLIST, ART_BRIEF + codex-imagegen, GAME_CONTRACT v1 paketi (Three.js r187 3D ana görünüm, 2D yalnız teknik yedek), masal-playtest, taze CLAUDE_PEER_REVIEW. Bu denetim gerçek öğrenci/öğretmen incelemesi değildir.
