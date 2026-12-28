# CHECKPOINT

- Aktif GOAL: GOAL.md (iki ajan)
- Çalışma alanı: MASAL-ACADEMY; oyun adına göre branch, entegrasyon main.
- Aktif görev: KA-M1..M6 Kuvvet Arenası ERA Academy yeniden geliştirme (branch `kuvvet-arenasi`; hedef docs/goals/KUVVET_ARENASI_ERA.md). Önceki v9 taslağı yedek: yerel/yedekler/2026-12-15-kuvvet-v9-uncommitted + git stash.
- Son başarılı testler (2026-12-15): vitest ortak + G06-01-07; Playwright 56/56 (2026-12-14); ga validate G06-01-07 7 PASS
- Son commit: bkz. `git log -1`
- Pizza (G06-01-07) Claude'a devredildi; önceki uygulama ve yeni 200 görev korunmalı.
- Yeniden başlatma: `git worktree list`; `bash scripts/fetch-upstream.sh`; `npm ci`; `npx playwright install chromium`; `npm run build`; `npx vitest run`; `npx playwright test`; `node scripts/verify-games.mjs`.

## 2026-12-24 akşam: üç oyun yayında
- Yayında (sürüm 7e8dd93e, 8 oyun): G06-04-12, G06-02-13, G06-02-01 düzeltmeleri; oyun listesi önce ağdan gelir. Birim testleri ve iki oyunun dokunmatik tarayıcı turu geçti; canlı dosyalar HEAD ile aynı.
- Yayın yolu: `node yerel/yedekler/yayin.mjs`, `npm run build -w @masal/academy`, `node scripts/deploy-cloudflare.mjs`, `git push origin main`.
- Sırada: Phaser oyunları (G06-03-03, G06-01-13 yarım, G06-01-09 başlamadı; `../MASAL-OYUNLAR`), Renk Laboratuvarı ajanı; aynı anda en çok iki ajan, çalışan üç iş akışı bitince.
- codex worktree kaldırıldı; farklı dosyalar `origin/codex/games` dalında (Pizza V9, ana daldaki 3B sürümle elle birleştirilecek).
- GAMES klasörü: `docs/research/GAMES_KLASORU_2026-12-24.md`.
- Denenmedi: gerçek SM-X810, sesin kulakla kontrolü, öğrenci ve öğretmen denemesi.
- G06-01-17 r5 kritikleri K1 ve K2 düzeltildi (9d3742a), yayında (sürüm b1899d02). Kalan r5 maddeleri 3-9 (final, tekrar eden hata, 001 tuzakları, etiketler, boş yazma, kule/atlas, 077/100 metinleri), sonra yeni bağımsız inceleme.
- G06-02-17 tur 2 incelemesi 77 (erken geçti, kritik yok); düzeltmelerle yayında (b9e2968, sürüm c9c1a701): onarım adımı, yöntem cümlesi, sınav çözümü, sesli oku, düz kâğıt ipuçları. Kalan: L04 ritmi, daha geniş yeniden ölçüm havuzu, Ada'nın yüzü; sonra yeni inceleme (hedef 80).
- G06-02-13 L08 metinleri artık doğru aynayı söylemiyor, yayında. Kalan: L06 5° adımı, tahmin edilebilir açıklama kartları, havuzlar, final kapısı, 30 fps sınırı, küçük açıda etiketler.
- G06-02-22 Elektrik Dedektifi YAYINDA (sürüm afb98ccb, 9 oyun; sahip onayladı): erken inceleme 73,5, iki kritik hata düzeltildi. Düzeltme sonrası yeni inceleme bekliyor.
- G06-05-10 Coğrafya Kâşifi (r2 70, erken geçti) ve G06-02-09 Yaşam Bahçesi (r2 73,5, erken geçti): kritik hata yok, uygulama içinde açılışı denendi, `yayin.mjs` listesinde; dağıtım sahip onayı bekliyor.
- Phaser oyunları (../MASAL-OYUNLAR, kendi dalları, yayında değil): G06-03-03 r2 73 (geçti; sonra yürüyüş sınırı, üçüncü kümeler, ışıklar eklendi); G06-01-13 r1 72,5 (geçti; sonra şekil ve sondaj sızıntısı kapandı); G06-01-09 r3 62,5 GEÇMEDİ (yer sızıntısı); düzeltildi (b86e883); r6 71 (erken geçti, kritik yok); bulgular 7e69c3b ile düzeltildi, main'de (fcef37c), yayın onayı yok. G06-03-03 ve G06-01-13 main'e alındı (b303822), uygulama içinde açılışları denendi; dağıtım sahip onayı bekliyor (`yayin.mjs` IDS'e eklenmedi).
- G06-02-14 Renk Laboratuvarı r1 68,5 (kritik yok, sınır 70): düzeltmeler main'de (8441386), r2 71 (erken geçti, kritik yok); r3 67 GEÇMEDİ (kritik: beyaz tüylü Pırıl siyah taşta gizlenmiyor); kara pelerinle düzeltildi (3ef1416); r4 68,5 GEÇMEDİ (kritik: gizlenirken baş ve kulaklar taşın dışında), düzeltiliyor; yayına ekleme.

- 2026-12-25: 01-13 r2 71, kritik (yanlış kazanım kimliği) düzeltildi (de7490a), kalan 7 bulgu e83e6b9 ile düzeltildi; r3 72,5 (erken geçti, kritik yok); öğrenci kaydı ilk yanlışı atlıyor, çarpma gereken görev toplamayla geçiliyor: ikisi de 56f1b7a ile düzeltildi ve ayrıca sınandı; yayına hazır, onay bekliyor. 03-03 eş/zıt anlam 5. sınıf odağı: ön bilgi tekrarı diye işaretlendi; gerçek/mecaz/terim bölümü eklenip eklenmeyeceği sahip/öğretmen kararı.
- 2026-12-25: 01-17 (canlı, 66) kalan G6 bulguları düzeltiliyor; düzelince yeniden inceleme gerekir.
- 2026-12-25: YAYINDA 14 oyun (sürüm 1d830a81; sahip onayladı): eklenenler G06-01-09, G06-01-13, G06-02-09, G06-03-03, G06-05-10. Canlı dosyalar depoyla aynı, beşi de canlı sayfadan hatasız açıldı. G06-01-17 canlıda 9d3742a sürümünde sabit (`yayin.mjs` içinde SABIT); düzeltmesi bitip incelenince sabit kaldırılacak.
- Sırada: G06-02-22 on bölüm (sahip isteği, plan `games/grade-06/G06-02-22/design/ON_BOLUM_PLANI.md`), ajan yeri boşalınca başlar. G06-02-14 r5 incelemesi ve G06-01-17 düzeltmesi sürüyor.
- G06-02-14 r5: 67,5 GEÇMEDİ (kritik yok, sınır 70). Sırada: beyaz ışık kazanımı (G6-FEN-21) için belirgin prizma, bağımsız ve transfer görevi; Pırıl'ı örten etiketler; tekrarlayan masa geçitleri. G06-02-22 on bölüm yapımı başladı.
- G06-01-17: kalan bulguların düzeltmesi bitti (8c2520c, 137 test, e2e 12/12; eski kayıt sınandı). Bağımsız inceleme sırada; o geçmeden ve sahip onaylamadan canlıdaki 9d3742a değişmez. G06-02-14 tur 6 düzeltmesi başladı.

## 2026-12-28 — Onaylı Codex üretim kapsamı
Güncel sahiplik `GAME_OWNERSHIP.json`: 140 Claude, 10 Codex; eski 75/75 tarihîdir. Codex yalnız `tasks-codex.md` sırasındaki oyunları geliştirir; Claude ortak platform ve kendi 140 oyununu yürütür. Codex'in her oyunu 150–180 gerçekten farklı özgün oynanabilir level/görev + ayrı 20 gerçek MEB sorusu hedefler. Eski 165+15 hedefi bu on oyun için geçersiz; soru kaynağı, uygunluk ve kullanım hakkı şart, eksik soru sayısı BLOCKED. `docs/CODEX_GAME_PRODUCTION.md`, `START_CODEX_PROMPT.md` ve `docs/ERA_GAME_GRAPHICS.md` bağlayıcıdır. Ortak grafik kit her iki ajan için; üç Futurepedia skill'i yalnız Codex oyunları için zorunludur.
