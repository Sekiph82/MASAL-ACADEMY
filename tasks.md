# tasks.md

Durumlar: todo (=pending) | in_progress | testing | done | blocked | owner approval. Kalıcı hedef: GOAL.md; iki ajan: MULTI_AGENT_RULES.md, GAME_CONTRACT.md, GAME_OWNERSHIP.json, tasks-claude.md (oyun görevleri GM-<ID>, kapsam kararları RS-<ID>; tasks.md'yi yalnız Claude yazar); checkpoint: CHECKPOINT.md; ilerleme: PROGRESS.md. Başlangıçta hiçbir iş tamamlanmış değildir. Her satır için kanıt yolu ve commit ekle. Milestone sırası bağımlılık rehberidir; bağımsız işleri sürdür. M05 alt görevlerini M01 matrisiyle üret; oyun sayısı uydurma.

## M00 — İki ajan koordinasyonu

- [ ] **MA-T01** | in_progress | İki ajan geçişi ve oyun isimli dallar | Kabul: 150 oyun dalı, tek sahip, eski dalların güvenli temizliği ve yerel test. | Kanıt: GAME_OWNERSHIP.json; dal envanteri.
- [ ] **MA-T02** | todo | Oyun teslimatlarını test et ve main'e entegre et (sürekli). | Kanıt: —
- [x] **MA-T03** | done | Ortak oyun iskelesi scripts/new-game.mjs + templates/masal-plain | Kabul: iskele ortak testleri ve ga validate launch/render geçer. | Kanıt: tests/unit/scaffold.test.ts 3/3 (sahiplik koruması, yer tutucu yok, örnek oyun doğru yolla biter, üzerine yazmaz); G06-02-04 ham iskelesi ga validate 7/7 PASS (determinism N/A), Playwright sm-x810-landscape/portrait 4/4 PASS; GAME_CONTRACT v1.1 §1

## M01 — Kaynak ve keşif

### M01-S01 — Uygulama

- [x] **M01-T01** | done | Git ve mevcut dizin denetimi | Kabul: Repo durumu ve yetki raporu. | Kanıt: reports/evidence/M01-T02-upstream.md §M01-T01; commit 2c299cc (push origin/main)

- [x] **M01-T02** | done | Game-Anything upstream incelemesi | Kabul: Commit, lisans, gerçek özellikler ve smoke test. | Kanıt: vendor/game-anything.lock.json (6f511d4, MIT); `ga validate games/circuits` 8/8 PASS; plain starter init+validate 8/8 PASS; reports/upstream-reuse.md; reports/evidence/M01-T02-upstream.md

- [ ] **M01-T03** | blocked | Resmi ders çizelgesi ve programlar | Kabul: 2026-2027 kaynak manifesti ve çelişkiler. | Kanıt: curriculum/grade-06/source-manifest.json + reports/curriculum-conflicts.md (10 ders programı, commit 3d1377e). Engel: 2026-2027 haftalık ders çizelgesi TTKB uç noktası "Erişim yetkiniz yok" döndürüyor; erişim engeli aşılmaz, sahip/yetkili kaynak gerekli

- [ ] **M01-T04** | in_progress | Tüm derslerin çıktı matrisi | Kabul: Doğrulanmış payda ve konu listesi. | Kanıt: curriculum/grade-06/outcomes/*.json (454 çıktı, partially_verified, text_rights unverified); kalan: insan/öğretmen doğrulaması ve haftalık çizelge (M01-T03 engeli)

- [ ] **M01-T05** | todo | Soru kaynakları ve haklar | Kabul: İzin/erişim matrisi. | Kanıt: —

- [ ] **M01-T06** | todo | Oyun kataloğu üret | Kabul: Her konu için mekanik ve çıktı eşlemesi. | Kanıt: —

- [ ] **M01-T07** | todo | Upstream yeniden kullanım matrisi ve gerçek araç smoke testleri | Kabul: docs/TABLET_FIRST.md ve docs/GAME_ANYTHING.md ilgili kriterleri, gerçek test ve rapor. | Kanıt: —

- [ ] **M01-T08** | todo | Her konu için premium oyun tasarım kataloğu | Kabul: Doğrulanmış çıktı, özgün mekanik, G6 tasarım planı. | Kanıt: —

- [ ] **M01-T09** | todo | 150 adayın resmi çıktılarla tek tek mutabakatı ve G7 seviye tasarımları | Kabul: ACADEMIC_TRANSFER.md ve G7 kanıt raporu. | Kanıt: —

## M02 — Platform

### M02-S01 — Uygulama

- [x] **M02-T01** | done | PWA ve monorepo kur | Kabul: Yerel build. | Kanıt: reports/evidence/M02-T01-platform.md (typecheck 0 hata, vitest 14/14, build OK, Playwright 32/32 tablet)

- [x] **M02-T02** | done | Game SDK ve katalog | Kabul: Manifest ve olay sözleşmesi testleri. | Kanıt: packages/game-sdk birim testleri 14/14; tests/e2e/games/G06-01-07.spec.ts (eski adı pizza.spec.ts) gerçek GA oyunu ↔ kabuk iframe, 8 tablet profilinde PASS (48/48); reports/evidence/M04-T01-pizza-slice.md

- [ ] **M02-T03** | todo | Öğrenci arayüzü | Kabul: Ders/konu/oyun akışı. | Kanıt: —

- [x] **M02-T04** | done | Offline ve kayıt | Kabul: Uçak modu ve yeniden açma testleri. | Kanıt: storage.test.ts 5/5; attempts.test.ts 2/2; tests/e2e/games/G06-01-07.spec.ts "oyun içi kayıt → çevrimdışı yeniden açılış → kaldığı yerden devam" 8 profilde PASS (Chromium çevrimdışı emülasyonu). Gerçek cihaz uçak modu M02-T06'da ayrıca doğrulanacak

- [ ] **M02-T05** | todo | Erişilebilirlik ve ses | Kabul: Dokunmatik/klavye/metin alternatifleri. | Kanıt: —

- [ ] **M02-T06** | todo | Android tablet ortak kontrol, ekran ölçekleme ve offline adaptörü | Kabul: docs/TABLET_FIRST.md ve docs/GAME_ANYTHING.md ilgili kriterleri, gerçek test ve rapor. | Kanıt: —

- [ ] **M02-T07** | todo | Ortak premium görsel/ses ve etkileşim sistemi | Kabul: Upstream reuse, tablet dokunmatik ve erişilebilirlik testleri. | Kanıt: —

## M03 — Ölçme motoru

### M03-S01 — Uygulama

- [ ] **M03-T01** | todo | Soru bankası ve import | Kabul: Şema, kaynak, hak ve cevap doğrulama. | Kanıt: —

- [ ] **M03-T02** | in_progress | Test motoru | Kabul: Soru türleri ve puan testleri. | Kanıt: reports/evidence/M03-engine.md (puanlama testleri PASS); kalan: test birleştirme (soru bankası M03-T01 sonrası)

- [x] **M03-T03** | done | Kazanım analizi | Kabul: Düşük veri ve yanlış çıktı senaryoları. | Kanıt: reports/evidence/M03-engine.md; packages/learning-engine/test/engine.test.ts (31/31 PASS)

- [x] **M03-T04** | done | Öneri ve tekrar motoru | Kabul: Seviye yönlendirme ve farklı soru. | Kanıt: reports/evidence/M03-engine.md (replay_level hata→seviye, pickRetestQuestions yeni aile, 1-3-7-14-30 tekrar)

- [ ] **M03-T05** | todo | Ebeveyn yerel raporu | Kabul: Kanıt ve ilerleme görünümü. | Kanıt: —

- [ ] **M03-T06** | testing | Akademik işlem adımı, rubrik ve yardım düzeyi veri modeli | Kabul: ACADEMIC_TRANSFER.md ve G7 kanıt raporu. | Kanıt: packages/learning-engine/src/model.ts; kalan: pilot oyunda G7 kanıtı

### M03-S02 — Ortak adaptif öğrenme (sahip kararı 2026-12-31, docs/ADAPTIVE_LEARNING.md; oyun üretim sırası değişmez)

- [x] **ADAPT-01** | done | Wildblocks ve mevcut motor denetimi, tek motor tasarımı (M03-T03, M03-T04 genişler) | Kabul: kaynak commit, MIT, karşılaştırma, başlangıç testi. | Kanıt: reports/evidence/ADAPTIVE-LEARNING.md
- [ ] **ADAPT-02** | testing | Beceri haritası, geçmişten yenilik, keşif, onarım, ısınma, iki tekrar takvimi (M03-T06, M06-T02) | Kabul: saf TS motor ve deterministik testler. | Kanıt: packages/learning-engine/test/adaptive.test.ts; reports/evidence/ADAPTIVE-LEARNING.md; kalan: bağımsız kod incelemesi
- [ ] **ADAPT-03** | in_progress | SDK/kabuk uyarlaması, kayıt, ekranlar, eşitleme (M03-T05, M06-T02, M06-T03) | Bağımlılık: ADAPT-02 | Kabul: çapraz oyun kayıt, v1 regresyon, senkron testleri. | Kanıt: reports/evidence/ADAPTIVE-LEARNING.md; tek ustalık kuralı ekranlarda; kalan: adım → çıktı eşlemesi, oyun uyarlaması, öneri ekranları
- [ ] **ADAPT-04** | todo | Pilotlar: Matematik Adası, Işık Dedektifi, Pizza ile çapraz beceri | Bağımlılık: ADAPT-03 ve oyunların hazır olması | Kabul: bağımsız transfer; gerçek SM-X810 ayrı. | Kanıt: —
- [ ] **ADAPT-05** | todo | 150 oyun için beceri envanteri ve aşamalı bağlama (M05) | Bağımlılık: ADAPT-04 | Kabul: her oyun için durum ve kanıt. | Kanıt: —
- [ ] **ADAPT-06** | todo | Çapraz oyun uçtan uca, çevrimdışı, regresyon, bağımsız inceleme, gerçek cihaz ve öğrenci | Bağımlılık: ADAPT-02…05 | Kabul: docs/ADAPTIVE_LEARNING.md §5. | Kanıt: —

## M04 — Pilot

### M04-S01 — Uygulama

- [ ] **M04-T01** | in_progress | Matematik pilot tasarımı ve kodu (G06-01-07, sahibi Claude: GM-G06-01-07) | Kabul: G0–G4 ve G6 raporu. | Kanıt: games/grade-06/G06-01-07 birim 1–4 (L01–L16) oynanabilir; reports/evidence/M04-T01-pizza-slice.md; kalan: birim 5–13, transfer/sınav seviyeleri, G6 premium inceleme, G7, gerçek cihaz/öğrenci

- [ ] **M04-T01-3D** | in_progress | Pizza İmparatorluğu 3D görünüm pilotu (Three.js r187, upstream starters/3d) — sahip isteği 2026-12-19 ("pizza imparatorlugu oyununu da 3d hale getirelim") | Mevcut 2D görünüm sahip onaylı sayılmaz; 3D, WebGL çalışınca ana görünüm; 2D yalnız teknik yedek (WebGL yok/bağlam kaybı/`?view=2d`) ve oyunu bitirebilir. Plan: `game/view3d.js` (dinamik import) + upstream `starters/3d` r187 `three.module.js`/`three.core.js` oyun paketine kopya (CDN yok, manifest lisans+sha256); low-poly kodla çizilmiş pizzacı dioraması (fırın, raf, tezgâh, tahta, müşteri); pizza dilimleri 3D kama geometrisi, açılar 2D ile aynı `sliceAngle`; ORTOGRAFİK eğik kamera (paralel izdüşüm afin → dilim alan oranları ekranda birebir korunur, birim testle); kesir etiketleri (sipariş balonu, seçilen/toplam sayacı) 2D DOM bindirme, kameradan bağımsız; DOM `data-ga-action` dokunma noktaları 3D izdüşümle konumlanır; 3D dilim/müşteri dokunuşu = aynı DOM eylem düğmesi; kalite kademeleri (DPR ≤2/1.5/1, FPS düşüşü), reduced-motion, görünürlükte duraklat. rules.js/görev içeriği/hata kodları/aşamalar/köprü/__GA__ değişmez | Kabul: vitest yeşil (+ kamera alan-oranı testi); verify-games G06-01-07; build + Playwright G06-01-07 9 tablet profili (1280×560 dahil) + yeni: 3D aktif, 3D dokunma = aynı eylem, WebGL kapalı → 2D ile biter, çevrimdışı/kayıt; ekran görüntüsü+yakınlaştırma reports/evidence/shots/G06-01-07-3d/; reports/evidence/G06-01-07-3d.md; CLAUDE_PEER_REVIEW; gerçek SM-X810 FPS ayrı (blocked) | Kanıt: reports/evidence/G06-01-07-3d.md (vitest 146/146, verify-games: world FAIL 53% önceden, diğerleri PASS; Playwright SM-X810 iki profil seri geçti; CLAUDE_PEER_REVIEW 51/100 REVISE → reports/reviews/G06-01-07-3d-G6-2026-12-19.md). 3D görünüm hazır; G6/G7 geçmedi (kalan bulgular kural/içerik, ayrı görev); gerçek SM-X810 FPS blocked

- [ ] **M04-T02** | in_progress | Fen pilot tasarımı ve kodu (G06-02-04 Kuvvet Arenası, sahibi Claude) | Kabul: G0–G4 ve G6 raporu. | Ayrıntı: tasks-claude.md KA-M1..KA-M6 (ERA Academy yeniden geliştirme). | Kanıt: ara rapor reports/evidence/M04-T02-kuvvet-arenasi.md (v9 taslak)

- [ ] **M04-CODEX-G06-04-01** | in_progress | My Daily Adventure, sıranın 1.si | 180 planlı aday; 82 uygulanmış / 0 kabul edilmiş. L166 schedule-repair and L165 study-desk reset are implemented; L167 is held for redesign because its heard-cue/role-action loop duplicates implemented L009; L168 is held for redesign because its permission phrase-tile/reply loop duplicates implemented L146 despite a distinct curriculum mapping; L171 plan revised to make notice repair a physical evidence-fetch/field-completion loop; still planned, not implemented or counted; L165 mouse/touch emulation and direct SDK start passed with zero browser errors (clean mouse transfer 3 independent checks; repaired touch transfer 0). Physical SM-X810, teacher/student acceptance, rights, composite host-phase persistence, and G6/G7 remain open. L029–L042 progression updates include L031 two-desk count, L032 3D guide clue, L033 four-poster count + sentence tiles, L034 3D welcome-note/audience/purpose, and L035 3D classroom-helper duty/detail cards, plus L036 independent assembly-plan board and decision cards, L037 model-message board analysis, and L038 guided quiet-entry board tasks, plus L039 independent assembly-card board transfer and L040 source-card outline planning, plus L041 guided visitor-map route planning, L042 independent Republic Day source-card transfer, L043 model notice composition and L044 classroom-duty, L045 class-leader transfer, and L046 source-reorganization and L047–L053 existing-level world-board revisions, including L053 audience/purpose/visual support and assembled helper plan; L054 independent celebration-helper plan with 3D source, opening/detail/closing targets and assembled board; L053 QA (14 world actions, repaired/clean 3/0 mistakes, 0 independent credit, 0 JS errors), L054 QA (14 actions, 3/0 mistakes, independent credit 0/3), L052 regression and source smoke PASS. L031–L034 focused Chromium touch-emulation routes and source smoke pass on the final bundle. Full plan validation is structurally_complete_review_required at 166/166 official process components. L013 models P1.a; L014 supports P1.a/b/c with prompted repeats; L015 includes new-context recognition and unrecorded partner communication for P1.d/e. The app acknowledgement is not speech evidence and awards zero independent oral mastery; teacher/partner review remains required. The separate 135-row auto matrix remains 164/166 (ENG.6.2.S6.a/b absent from that checkpoint); official-process-register union with reviewed candidates is 46/46 and 166/166. No levels are accepted. The teacher-provided permission question is supplemental; details in reports/status.md. L010→L015 Chromium mouse/touch-emulation route previously PASS; L013/L014 follow-up build + focused emulation tests PASS (0 browser errors; simulated audio-ended events). Screenshot inspected; not physical SM-X810/student evidence. G6 50/100 REVISE; 0/20 MEB question rights verified; G7, device, teacher/student and independent visual acceptance remain open. Latest `node scripts/verify-games.mjs G06-04-01` PASS: launch/render, live touch, restart, readability, onboarding and world; 63% sampled world share with world actions; determinism authored NOT_APPLICABLE. G6 and academic/device review gates remain open. Details: `reports/status.md` and `reports/G06-04-01-GA-VALIDATION-HANDOFF.md`. | Evidence: `reports/status.md`, `qa/learning-l011-l012.mjs`, `qa/visual-consistency-review.json`, `design/level-outcome-matrix.json`. No deployment.

- [ ] **M04-T02-3D** | in_progress | Kuvvet Arenası 3D görünüm pilotu (Three.js r187, upstream starters/3d + balance-3d) — sahip onayı 2026-12-19 (owner approval kaydı: ana oturum) | Sahip düzeltmesi 2026-12-19: mevcut 2D görünüm sahip onaylı DEĞİL (2D eski görünüm, yalnız teknik yedek). Plan: 3D ana görünüm, WebGL çalışınca varsayılan (`game/view3d.js`, dinamik import; `?view=2d`/ayar ile 2D); upstream `renderer-min` r187 oyun paketine kopya (CDN yok) + manifest lisans/sha256; yatay sahnelerde (tug/push/cart/mixed/ball/door ≈123 görev) 3D diorama: onaylı arka plan uzak fon, 3D zemin/pist/sahne aksesuarı, low-poly sandık/top; z=0 düzlemi 2D dünya koordinatıyla birebir (perspektif kamera, kaydırma = kamera ötelemesi) → robot kartları, halat, oklar, değerler, göstergeler 2D bindirmede (ikileme yok); diğer sahnelerde 3D set + 2D sahne içeriği; 3D dokunma vekilleri (sandık→Deneyi Başlat, A/B/C noktaları→pt-i; yön pedleri kaldırıldı — flip yalnız 3 durumda yasal) aynı DOM `data-ga-action` düğmesine tıklar; kalite kademeleri (DPR ≤2, FPS ile düşüş), reduced-motion, WebGL yok/hata/bağlam kaybı/düşük kademe → otomatik 2D teknik yedek (oyun bitirilebilir; 2D cilalanmaz) | Kabul: rules/içerik/köprü/__GA__ değişmez; vitest yeşil; verify-games (world kapısı önceden FAIL, kayıtlı); build + Playwright G06-02-04 tüm tablet profilleri (1280×560 dahil) + yeni: 3D dokunma = aynı eylem, WebGL kapalı → 2D ile biter, çevrimdışı; ekran görüntüsü+yakınlaştırma reports/evidence/shots/G06-02-04-3d/; reports/evidence/M04-T02-kuvvet-arenasi-3d.md; CLAUDE_PEER_REVIEW; gerçek SM-X810 FPS ayrı (blocked) | Kanıt: reports/evidence/M04-T02-kuvvet-arenasi-3d.md — vitest 146/146; build OK; Playwright G06-02-04+3D 9 profil 103/108 + 5 zaman aşımı tekrar koşuda 5/5; verify-games world FAIL (önceden), diğerleri PASS; 3 fon codex-imagegen ile üretildi, 6 doku izin hatasıyla üretilemedi; CLAUDE_PEER_REVIEW 58/100 REVISE (reports/reviews/G06-02-04-G6-2026-12-19.md) → düzeltmeler ayrı iş; SM-X810 FPS blocked
- [ ] **M04-T02-V2** | in_progress | Kuvvet Arenası baştan 3D yeniden yapım (`games/grade-06/G06-02-04/game-v2/`, eski `game/` canlı kalır; giriş değişimi sahip onayı ister) | Aşama 1 dilim (L11) erken inceleme tur 3: 71/100 PASS (reports/reviews/G06-02-04-v2-early-r3-2026-12-19.md). Aşama 2 adım 1 (2026-12-20): vinç portalı/avlu, ağırlık oku, blok başına sürükleme, dinamometre okuma, kupa rafı, G7 yöntem kurma; seviye kökleri L11 / L11-B bağımsız / L30 sınav; force-arena içerik dünya eylemleri + validate.py OBJ3D (0 hata).  Aşama 2 adım 2a (2026-12-20): çekirdek bileşke seviyeleri L09, L10, L12–L17 oyunda (tasks.json 053–106; uç uca oklar, taraf bazlı eşleme, hedef çerçeveli bilinmeyen kuvvet, tasarım/seç/tek-değiştir/yön-çevir, düzelt, iddia sınama, türe göre G7 yöntem cümlesi, bağımsız yanlışta özgün varyant); vinç göz kontrolü düzeltmeleri; L18–L29 dünya tasarımları GDD-v2'de. vitest 128/128 (v2 24), precheck (ayna) PASS 9 · WARN 2 · FAIL 0. Aşama 2 adım 2b (2026-12-20): temel seviyeler L01–L08 oyunda (tasks.json 001–052; `basics.js` dünya adım motoru: robot it/çek + halat, top/araba iz noktalarıyla kuvvet etkileri, sünger/hamur/yay tezgâhı, vinç dinamometresi okuma/ölçüm sınırı/sıfır ayarı/uzama iddiası, yakın plan uygulama noktası, kareli tahtada ölçekli ok çizme/okuma/düzeltme → sandık düzeltilen şemaya göre koşar); her adımın dünyada görünen hata kodu + onarım seviyesi; bağımsız yanlışta özgün varyant. v2 birim 31/31, precheck (ayna) PASS 9 · WARN 2 · FAIL 0, e2e 12/12 (2 profil); tam G6 tur 1: 68/100 REVISE (reports/reviews/G06-02-04-v2-g6-full-r1-2026-12-20.md).  Aşama 2 adım 2c (2026-12-20): G6 tur 1 onarımları (hata yönlendirme yalnız kurulu seviyelere + test, vinçte yalnız yüke etki eden ip kuvvetleri, lejant=ok renkleri, örtüşmeler, 1280×560 vinç, çocuk adları Ece/Arda, L03 kadran işareti ve L07 ok ucu dünyada sürüklenir); L18–L29 kuruldu (motion.js, görev 107–180: tahmin bayrağı + gerçek fizik koşusu, fren zaman şeridi, tebeşir hipotez panosu, değişken/veri/mühendislik/yanılgı kapıları); seviye haritası + ön testle atlama; müzik + ayrı 🎵/🔔 + ana ses; e2e'de swiftshader FPS (2–4, cihaz değil) + bellek 12,8 MB; hareket yanlış tahmin metinleri dünyada olanı söyler (birim testi). Kanıt: birim 40/40; precheck (ayna) PASS 9 · WARN 2 · FAIL 0; e2e 2 profil 1 işçi: tam koşu 12/12 + hareket testi 2/2 (commit 539bbbf); commitler 72cd760…539bbbf+. Tam G6 tur 2: 59/100 REVISE (reports/reviews/G06-02-04-v2-g6-full-r2-2026-12-20.md; L18–L29 ilk kez puanlandı; P0 ret 1–3 bu turda düzeltildi, yeniden puanlanmadı). | Kabul: 31 seviye oyun içinde, precheck 0 FAIL, 2 profil Playwright, tam G6 ≥90 (her ölçüt ≥4). | Açık: sınavı üniteyi kapsayacak şekilde genişlet (denge/hareket/bilimsel süreç); L24–L27 dünya mekaniği (tezgâh, rozet, tablo kartı), L26 tekrar koşular; ön test/bağımsız kartlarda cevap sızıntısı; hareket görselleri (fren oku, araba kadrajı, durum etiketi, ayrı nesne modelleri, örtüşmeler); G6 tur 3; SM-X810 cihaz kabulü; gerçek öğrenci/öğretmen doğrulaması yok. Adım 2d (2026-12-20, G6 tur 2 onarımları): sınav üniteyi kapsar (3 sayısal + denge/hareket/bilimsel süreç iddia–kanıt cümleleri, yuva→onarım seviyesi, aynı konuda tekrar ölçüm), cevap sızıntısı kaldırıldı + tarama testi, L24–L27 dünya mekaniği (tezgâh, tahta kart tepsisi, veri tablosu kartı, 159 anlamlı tekrar), hareket görselleri (görünür fren oku, kamera takibi, koşu sonrası panel, L28 araba/bisiklet/asansör modelleri). Kanıt: birim 42/42; precheck PASS 9 · WARN 2 · FAIL 0 (reports/evidence/precheck-G06-02-04-v2.json); TAM e2e iki profil 14/14 (50,6 dk, reports/evidence/e2e-G06-02-04-v2.json); swiftshader FPS 2–4 (cihaz ölçümü değil). Açık: SM-X810 gerçek cihaz FPS, gerçek öğrenci doğrulaması, giriş değişimi sahip onayı. G6 tur 3 (2026-12-20, eşik ≥80 ve her ölçüt ≥3): 73/100 REVISE (reports/reviews/G06-02-04-v2-g6-full-r3-2026-12-20.md) — kritik K1: iddia–kanıt sınav maddelerinde doğru seçenek en uzun (uzunluk ipucu); sıradaki: K1 + eğlence (kartlar 3D nesnelerde), {obj} adı, L21 dönüş metni/koşu paneli zamanlaması, 1280×560 sınav kaydet düğmesi. Adım 2e (2026-12-20): tur 3 düzeltmeleri 1–6 (K1 uzunluk ipucu kapandı + iki yönlü test, seviye sonu meydan okuma + ön test kısayolu, kartlar sahnede, {obj} adı, ters kuvvet dönüş metni, 1280×560 sınav, Ece'yi izle alt çubukta, asansör okları, V diyagramı). Kanıt: birim 44/44, precheck 9/2/0, tam e2e iki profil 14/14 (58,6 dk). DURAKLATILDI (sahip, 2026-12-20): G6 tur 4 yapılmadı; devam notu GDD-v2 'Kontrol noktası'.

- [ ] **M04-T03** | todo | İki pilot uçtan uca döngü | Kabul: Oyun-test-tekrar E2E. | Kanıt: —

- [ ] **M04-T04** | todo | Gerçek cihaz ve öğrenci pilotu | Kabul: G5 raporu; kullanıcı katılımı gerekir. | Kanıt: —

- [ ] **M04-T05** | todo | Üretim standardı revizyonu | Kabul: Pilot bulguları ve ölçülen hız. | Kanıt: —

- [ ] **M04-T06** | todo | İki pilotta upstream üretim/export ve Android tablet performans kanıtı | Kabul: docs/TABLET_FIRST.md ve docs/GAME_ANYTHING.md ilgili kriterleri, gerçek test ve rapor. | Kanıt: —

- [ ] **M04-T07** | todo | İki pilot premium kalite incelemesi ve revizyon | Kabul: G6 insan incelemesi, gerçek cihaz, kanıtlı puan ve revizyon. | Kanıt: —

- [ ] **M04-T08** | todo | Pizza ve fen pilotunda G7 bağımsız transfer ve hata yönlendirme testleri | Kabul: ACADEMIC_TRANSFER.md ve G7 kanıt raporu. | Kanıt: —

## M05 — Ders üretimi

### M05-S01 — Uygulama

- [ ] **M05-T01** | todo | Matematik oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T01-G01** | in_progress | Faktör Fabrikası (G06-01-01, MAT.6.1.1 çarpan yönü) yeniden yapım — sahip isteği 2026-12-19 ("faktor-fabrikasi gpt yapmisti. onu da duzelt lutfen bu yeni skillslerle") | GPT tek dosyalık prototipi (origin/faktor-fabrikasi e909ed0) onaylı sayılmaz; önce denetim `games/grade-06/G06-01-01/design/GPT_PROTOTYPE_AUDIT.md`. Plan (masal-game-pipeline): (1) içerik hattı `content/v9/math/factor-factory/` SPEC + validate.py + build.py → tasks.json, LEVELS.md, LEVEL_LISTESI.md, 15 boş MEB yuvası; cevaplar kodla hesaplanır → sahip LEVEL_LISTESI'ni görür; (2) GDD + FUN_CHECKLIST (masal-fun-design); (3) ART_BRIEF + codex-imagegen (masal-art-bible); (4) `scripts/new-game.mjs G06-01-01 --owner claude`, rules.js + 3D görünüm (Three.js r187 upstream starters/3d; 2D yalnız teknik yedek); (5) masal-playtest; (6) taze CLAUDE_PEER_REVIEW | Kabul: resmî MAT.6.1.1 a–f bileşenleri PDF'ten doğrulanmış (sha256 75f52f93…); validate 0 hata/0 uyarı; vitest + verify-games G06-01-07 düzeninde G06-01-01 + Playwright tablet profilleri (1280×560 dahil) yeşil; ekran görüntüsü+yakınlaştırma; ağ isteği/kişisel veri/süre baskısı yok; status en fazla `testing`; gerçek SM-X810 ve öğrenci/öğretmen incelemesi ayrı (blocked) | Kanıt: 89630f3 + a9172a6; vitest 33/33; verify-games PASS; ajan G6 incelemesi reports/reviews/G06-01-01-G6-2026-12-19.md = REVISE 54/100 (testing değil, in_progress kalır)

- [ ] **M05-T02** | todo | Fen oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T03** | todo | Türkçe oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T04** | todo | İngilizce oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T05** | todo | Sosyal bilgiler oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T06** | todo | Din kültürü oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T07** | todo | Bilişim oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T08** | todo | Görsel sanatlar oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T09** | todo | Müzik oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T10** | todo | Beden eğitimi oyunları | Kabul: Resmi çıktı matrisinden türetilmiş alt görevler ve her oyun G0–G4 ve G6. | Kanıt: —

- [ ] **M05-T11** | todo | Her oyun için G7 kanıtı ve müfredat kapsam kontrolü | Kabul: ACADEMIC_TRANSFER.md ve G7 kanıt raporu. | Kanıt: —

## M06 — Entegrasyon

### M06-S01 — Uygulama

- [ ] **M06-T01** | todo | Ünite ve yazılı hazırlık testleri | Kabul: Resmi kaynak ve kapsam testi. | Kanıt: —

- [ ] **M06-T02** | todo | Aralıklı tekrar ve raporlar | Kabul: Takvim ve gecikmeli ölçüm. | Kanıt: —

- [ ] **M06-T03** | todo | Yetkilendirme ve senkronizasyon | Kabul: Güvenlik ve idempotency testleri. | Kanıt: —

- [ ] **M06-T04** | todo | Bulut dağıtımı | Kabul: Hesap ve dağıtım onayı; ücretsiz kota kontrolü. | Kanıt: —

- [ ] **M06-T05** | todo | Seçmeli ders kapsamı | Kabul: Okul ders listesi onayı; bağımsız görevler sürer. | Kanıt: —

## M07 — Yayın

### M07-S01 — Uygulama

- [ ] **M07-T01** | todo | Tam müfredat denetimi | Kabul: Eksik çıktı ve soru kaynak raporu. | Kanıt: —

- [ ] **M07-T02** | todo | Tüm oyunların regresyonu | Kabul: G0–G4 ve G6 kanıtları. | Kanıt: —

- [ ] **M07-T03** | todo | Gerçek cihaz ve kullanıcı kabulü | Kabul: G5 ve açık kusurlar. | Kanıt: —

- [ ] **M07-T04** | todo | Yedekleme ve veri silme | Kabul: Restore ve silme testleri. | Kanıt: —

- [ ] **M07-T05** | todo | v1 teslim | Kabul: Sürüm, kurulum ve kullanım dokümanı. | Kanıt: —

- [ ] **M07-T06** | todo | Tüm oyunlarda Android tablet regresyonu ve upstream kullanım denetimi | Kabul: docs/TABLET_FIRST.md ve docs/GAME_ANYTHING.md ilgili kriterleri, gerçek test ve rapor. | Kanıt: —

- [ ] **M07-T07** | todo | Her oyunda premium kalite ve içerik denetimi | Kabul: G6 raporu, gerçek cihaz, bağımsız oynanış incelemesi; başarısız oyun yayınlanmaz. | Kanıt: —

## Android kapsam notu
Tüm cihaz, dağıtım ve regresyon görevleri yalnızca Android tablet öğrenci oyunlarını hedefler. M02-T06: Chrome/PWA kurulum, dokunmatik ve offline; M04-T06: gerçek Android pilot performansı; M07-T03 ve M07-T06: gerçek Android kabulü. Windows geliştirme ortamı ve tarayıcı ebeveyn paneli korunur. APK isteğe bağlıdır, ayrı zorunlu görev değildir.

## Zorunlu hedef cihaz profili
Samsung Galaxy Tab S9+ (SM-X810): `docs/DEVICE_PROFILE.md` bağlayıcıdır. Mevcut Android sürümü ve gerçek cihaz performansı doğrulanmadan cihaz kabulü tamamlanmış sayılmaz.

## v5 — Premium oyun kalitesi (P0)
`docs/GAME_QUALITY.md` ve `docs/GAME_CONTENT_PLAN.md` bağlayıcıdır. Her oyun öğretici, eğlenceli, anlamlı etkileşimli ve görsel/işitsel olarak tamamlanmış olmalı. G6 kapısı her oyun için zorunlu; iki pilot G6 doğrulanmadan seri yayına geçme. Game-Anything maksimum doğrulanmış yeniden kullanım, MEB test ve eksik kazanım döngüsü, Android SM-X810 hedefi korunur. Kaliteyi üretim hızına veya oyun sayısına feda etme.


## v7 Ayrıntılı seviye sözleşmesi
`docs/level-plans/GAME_LEVELS.json` ve ders dosyaları 150 aday oyunun ayrı seviye envanteridir. Her doğrulanmış seviyeyi ayrı alt göreve dönüştür; konuya özgü mekanik, öğretim, bağımsız çözüm, hata eşlemesi, özgün varyantlar ve kaynaklı değerlendirme kanıtı olmadan done yapma. Müfredat dışı aday seviyeleri zorunlu kapsamdan ayır. Önceki premium kalite, SM-X810 ve upstream tekrar kullanım şartları aynen geçerlidir.

## v8 — Derin öğretim ve görev envanteri (P0)
`docs/level-plans/GAME_LEVELS.json` v7 seviyelerinin yerine geçer; v7 örnekleri JSON içinde korunmuştur. `docs/DEEP_LEARNING.md` bağlayıcıdır. Her aday oyun 150–200 gerçekten farklı görev hedefler; başlangıç bütçesi 180 (165 özgün + 15 izinli MEB). Bu sayı yazılmış içerik değil planlama hedefidir. Resmi öğrenme çıktısı, görev şablonu, somut örnek, doğrulanmış cevap/rubrik, hata kodu, tekrar eşlemesi ve Android dokunmatik kanıtı olmadan tamamlandı işaretleme. Aynı sorunun yalnız sayıları değiştirilerek çoğaltılması tek başına çeşitlilik değildir. MEB kapsamına aykırı içeriği ayrı zenginleştirme olarak işaretle; kapsam doğrulanınca seviyeleri ekle/birleştir ve gerekçeyi kaydet. Öğrenciye tüm görevleri zorunlu kılma; ustalık/ön test ile atlama ve kısa oturumlar sağla. Game-Anything maksimum doğrulanmış yeniden kullanım ve premium kalite korunur.

### M05-S02 — Derin öğretim ve görev üretimi
- [ ] **M05-T12** | todo | 150 aday oyun için müfredat doğrulaması ve v8 seviye incelemesi | Kabul: her seviyenin konuya özgü somut görevleri, önkoşulları, kapsamı ve hata eşlemesi doğrulanmış.
- [ ] **M05-T13** | todo | Her oyun için 150–200 farklı görev üretimi | Kabul: görev envanteri, cevap/rubrik ve çeşitlilik denetimi; 180 başlangıç hedefi; MEB kaynak izinleri ayrı.
- [ ] **M05-T14** | todo | Öğrenme derinliği ve transfer kapısı | Kabul: rehberli uygulama, bağımsız çözüm, hata onarımı, gecikmeli ölçüm ve gerçek öğrenci kanıtı; pilotlar seri üretimden önce.

### M04-SFX — Ortak ses seti oyunlara (todo)
- Kaynak: `tools/skills/masal-sfx` (core.json 22 ses / 51 varyant, ~372 KB .ogg; yerel build 2026-12-19 OK).
- İş: oyunlardaki `tone()/noise()` bip'lerini `masal-audio.js` + core set ile değiştir (önce 3D pilotlar G06-02-04, G06-01-07), altyazı + `#mute` + `set_muted` testleri.
- Kapı: sahip önizlemeyi dinleyip onaylar (insan dinleme incelemesi); onaysız oyuna alınmaz.

### M05-QA — Türkçe uzunluk ipucu düzeltme turu (done — içerik; öğretmen incelemesi ayrı)
- Kaynak: `masal-content-qa` `exam-scan` (2026-12-19). Tek doğrulu seçimde "doğru = tek başına en uzun şık" oranı; eşik ≤ %45 (şans ≈ %30).
- Ölçüm: event-chain %66 (n=119) · evidence-hunter %80 (137) · hidden-message %60 (73) · message-detective %74 (107) · radio-detective %90 (94) · story-detective %92 (238) · two-meanings %78 (129) · word-detective %75 (118) · writers-club %56 (145). 189 şüpheli görev (LENGTH_CUE 203, WRONG_QUOTES_EVIDENCE 13, ALL_NONE 9, HEDGED_WHY 1).
- İş: önce exam, sonra case/transfer/independent; çeldiricileri doğru kadar ayrıntılı yaz, anlam ve error kodları değişmez. Her düzeltmeden sonra oyunun validate.py + `exam-scan`; build.py yeniden.
- Ayrıca: oyunlar arası aynı başlıklar (Kamptan Mektup, Güneş Fırını, Meddah, Ninemin Anlattıkları, Arıların Dansı) — birini yeniden adlandır.
- Kapı: oyun başına ≤ %45, validate 0/0. Öğretmen incelemesi ayrı.
- Kanıt 2026-12-19 (sahip onayı "Evet, düzelt"): sonra event-chain %30 · evidence-hunter %34 · hidden-message %30 · message-detective %32 · radio-detective %37 · story-detective %30 · two-meanings %26 · word-detective %33 · writers-club %32; validate-all 10/10 ok; commitler 676a6b5, 36857f1, 4293d3f, 1f35802, 8c23648, 6d0d20a, b85ac35, 5491efa, 87be252. Doğru şık/kimlik/hata kodu/metin değişmedi. Öğretmen bakacak maddeler: `reports/reviews/M05-QA-ogretmen-maddeleri.md`.
- Açık: oyunlar arası aynı başlıklar (yeniden adlandırma) ve idiom-land %14 (şansın altında; dengelenebilir).

### M08 — Oyun üretim süreci v0.3 (sahip onayı 2026-12-19: "çözüm önerilerinin hepsini okeyliyorum… gerçekten güzel oyunlar çıksın")
- M08-T01 (todo, Şehir Mimarı bitince): ortak 3D şablon `templates/masal-3d-game` — eğik kamera, glTF yükleyici + yedek, karakter, dokunmatik eylem kiti, ustalık/onarım/tekrar ölçüm motoru, sınav sayfası, tablet düzeni; G06-01-17 şablona taşınır.
- M08-T02 (in_progress): `scripts/precheck-game.mjs` — inceleme öncesi otomatik ön kontrol (masal-game-pipeline v0.3 listesi).
- M08-T03 (done): masal-game-pipeline v0.3 akışı — GDD → 3D dilim → erken inceleme ≥70 → dünya eylemli içerik → tam yapım → 2 profil test → son inceleme ≥90.
- M08-T04 (kural): tek seferde bir oyun; sonraki bütün oyunlar gerçek 3D; Kuvvet Arenası olduğu gibi kalır.

### M09 — Hazır oyunlardan yararlanma (araştırma: docs/research/READY_GAMES_2026-12-24.md)
- M09-T01 (done): 18 depo lisans/uygunluk araştırması; reference-to-game'in 4 örneği derlendi ve açıldı (commit 6a00e49).
- M09-T02 (in_progress): Ekran görüntüsündeki savunma oyunu → G06-04-12 Monster Challenge. İlk erken inceleme 55 (REVISE); hatalar düzeltildi, kalpler sahibin isteğiyle kalktı, bahçede dokunma ve cümle kurma eklendi. İkinci inceleme 66 (REVISE); 6 bulgu düzeltildi. Üçüncü inceleme 71: erken kapı geçti; G6 (≥80) açık: bitki seçimi anlamlı olmalı, bölüm 6 “neden?” görevi, gerçek cihaz ve ses. Soru kartı düzeni (ga validate world) istenen düzen gereği FAIL.
- M09-T03 (todo): Jellyworks (MIT kod) → G06-08-01 Renk Sihirbazı; varlıklar yeniden.
- M09-T04 (todo): Petal Pals (MIT kod) → G06-04-16 Wildlife Explorer; varlıklar yeniden.
- M09-T05 (todo): Jungle Jetboat Jump (MIT kod) → G06-05-08 Harita Kaptanı; dokunmatik kontrol + varlıklar.
- M09-T06 (todo): Sunshine Train Battle (MIT kod) → G06-07-05 Siber Dedektif; silahsız, dokunmatik + varlıklar.
- M09-T07 (done): Mario ve diğer depo oyunlarının uyarlama incelemesi: docs/research/OYUN_UYARLAMA_2026-12-24.md.
- M09-T09 (done): Sayı Gezgini (G06-01-11) görsel denemesi: Codex'siz, elle yazılmış 18 SVG; oyun değil.
- M09-T08 (owner approval): Mario → G06-01-04 Asal Gezegen ilk dilimi; ardından Karanlık Şehir, Kelime Eşleştirme, Kelime Fabrikası, Buz Krallığı.

## 2026-12-28 — Ortak ERA grafik standardı (P0)
Her yeni veya yenilenen oyunda `docs/ERA_GAME_GRAPHICS.md` ve kanonik `packages/game-sdk/game/era-graphics.js` zorunludur (Claude ve Codex). Lisanslı kaynak oyunu ve mevcut render motorunu mümkün olan en geniş ölçüde koru; uygun teknikleri kit üzerinden uygula, 2D/DOM oyunlarını 3D'ye zorlamadan profil/ölçüm adaptasyonunu kullan. Gerçekçi olmayan veya öğretimi bozan efektleri kapat ve N/A gerekçesini kaydet. Aynı sahnenin önce/sonra kanıtı, cihaz performansı ve regresyon testi zorunlu. Oyun ataması `GAME_OWNERSHIP.json` ile yönetilir. Futurepedia skill'leri yalnız görev yönergesinde istenmişse kullanılır; sahiplik devri eski Codex-only skill şartını otomatik olarak Claude'a taşımaz.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json, Claude 150 / Codex 0; ortak platform ve main entegrasyonu Claude. Önceki Codex görevleri tasks-codex.md içinde arşivlenmiştir; geçerli görev kaynağı tasks.md ve tasks-claude.md dosyalarıdır. Her oyun kendi isimli dalında geliştirilir; biten ve denetlenen iş main'e normal merge ile alınır. Devir kanıtı reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md içindedir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.


- [ ] **OWNERSHIP-2026-12-31** (in_progress): 10 Codex oyununu Claude görev kaynağına devret; sahiplik ve branch kayıtlarını uzlaştır; reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md
Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.

- 2026-12-29 L047: guided quiet-entry welcome-note model moved to 3D source/choice cards with visible four-part plan. Build + L047 repaired/clean routes + L046 regression PASS; emulated input only, no independent credit or human/device acceptance; global G6 remains 50/100 REVISE.

- 2026-12-29 L048: added 3D source/choice board interactions to the existing assembly-message transfer and removed a duplicate source-board overlay found in visual review. Build and focused corrected/clean routes PASS; emulation only, no free-writing or human/device acceptance; G6 remains 50/100 REVISE.

- 2026-12-29 L049: converted the existing evidence-based draft revision model to a 3D board task. Focused clean/repaired routes, L047 regression and local build/smoke pass; visual capture reviewed. Still guided, zero independent writing credit; no physical-device/student acceptance; global G6 remains 50/100 REVISE.

- L050: connected existing guided visitor-route revision to map, visitor badge, checklist and pencil in the visitor hall. Mixed-input repaired/clean world route and build passed; visual capture checked; browser emulation only, zero independent credit, G6 remains 50/100 REVISE.

- L051: moved existing independent Republic Day peer-feedback revision to the 3D classroom board. Clean mixed mouse/touch-emulated route earns the existing 3 points; corrected route earns 0; visible result and 0 page errors. No human/device proof; global G6 remains 50/100 REVISE.

- L052: existing Republic Day speaking-intention model moved to 3D board interactions for audience, purpose and detail. Clean/repaired mixed-input QA and build pass, zero recorded speech and zero independent credit; no human/device acceptance; G6 remains 50/100 REVISE.

- 2026-12-30 MDA L014 ENG.6.1.P1.b practice: added three model-listen / prompted oral-repeat / learner self-report turns before the existing falling-contour and classroom-meaning choices. App does not capture or grade speech; acknowledgements are not oral evidence. Updated L014 plan and reran `node games/grade-06/G06-04-01/design/validate-full-level-plan.mjs`: 164/166 official process components planned; P1.d/e remain missing, P1 scaffold still structurally incomplete, status remains invalid_draft_structure. Build PASS; `qa/learning-l014-repeat.mjs` PASS on Windows Chrome Android-touch emulation (three repeat gates, snapshot restore at each heard stage, zero page errors; audio-ended events simulated, not physical Android). 61 implemented / 0 accepted; no learner or teacher validation, no SM-X810 evidence, no commit/push/deploy.
- Follow-up regression PASS: `node games/grade-06/G06-04-01/qa/learning-l011-l012.mjs` now covers the three L014 repeat turns, classroom contour/meaning interactions, and L015 entry; 0 browser errors. Audio-end events remain simulated; Chromium touch emulation is not physical Android.

- 2026-12-30 MDA L149: 3D arrival-route prediction/revision and a new visitor-map transfer implemented. Focused QA, L148 regression, npm test and plan validation PASS; 180 planned / 72 implemented / 0 accepted. See reports/status.md. Human, physical-device, MEB-rights/scope and G6/G7 gates remain open; no commit/push/deploy.

- 2026-12-30 MDA L150/L157–L160: L150 team-dispatch, L157 habit-vs-now sorting, L158 weekly frequency planning, L159 lost-property matching and L160 sentence-rail adverb placement are implemented with new-context transfers. Fresh L160 QA, L159 regression and `npm test` passed; L158/L157 QA also passed. 180 planned / 77 implemented / 0 accepted; see reports/status.md. Human, physical-device, MEB-rights/scope and G6/G7 gates remain open.

