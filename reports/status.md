# v6 durum
53 ana görev; 150 müfredat doğrulaması bekleyen tasarım adayı. Hiçbir oyun kodlanmış veya G7 geçmiş olarak kabul edilmedi. Upstream, resmi MEB kaynakları ve cihaz testleri bekliyor.

## 2026-12-15 — Claude oturumu: Kuvvet Arenası v9
- G06-02-04, `content/v9/science/force-arena/tasks.json` ile birebir yeniden kuruldu: 31 seviye, 200 görev, 13 etkileşim türü, model/rehberli/bağımsız sınav, hata→seviye, tekrar ölçüm varyantları.
- Görseller proje sahibinin master görseli ve sprite sheet'inden (GA assets import, owner-authorized). Kullanım şartları kaydı açık.
- Testler (yerel): vitest 87/87, typecheck temiz, build başarılı, Playwright 72/72 (8 tablet profili), ga validate PASS (determinism N/A).
- Ortak test yükleyicisi `tests/unit/helpers/game-rules.ts`: masal.json `rulesDeps` desteği (geriye dönük uyumlu; Codex oyunları etkilenmez, tüm testler geçti).
- Gerçek SM-X810, öğrenci testi ve öğretmen onayı yok; G6 öz puanı ≈80/100, eşik geçilmedi. Kanıt: reports/evidence/M04-T02-kuvvet-arenasi.md

## 2026-12-15 — Claude oturumu: Kuvvet Arenası ERA Academy yeniden yapımı (branch kuvvet-arenasi)
- Hedef: docs/goals/KUVVET_ARENASI_ERA.md. Kurallar/200 görev içeriği (rules.js, tasks.json birebir) korundu; görünüm baştan yazıldı.
- KA-M1 assetler: 5 kaynak görselden 177 şeffaf asset (31 grup); kadran/tüp/cetvel üzerindeki sabit değerler temizlendi, değerler kodla çiziliyor. HD arka plan üretimi (codex-imagegen) yerel izin hatasıyla engelli → 3× büyütülmüş sheet arka planları.
- KA-M2: 200 görevin yapılandırması (arka plan, karakterler, nesneler, araç sırası, başlangıç, beklenen sonuç, animasyon, doğrulama, telafi).
- KA-M3: physics.js — net 0 hareketi durdurmaz; zıt kuvvet önce yavaşlatır, anında ters çevirmez; fren durdurur. Veri paneli ve v–t grafiği aynı örneklerden.
- KA-M4/M5: ERA ana ekran + oyun ekranı + diyaloglar; robot/öğrenci pozları; ortak profil (takma ad + sınıf, isteğe bağlı, geriye uyumlu protokol alanı).
- Testler (yerel): vitest 100/100, typecheck temiz, build başarılı, Playwright 96/96 (8 tablet profili), ga validate: world dışında PASS; world FAIL onaylı panel düzeniyle çelişiyor (kayıtlı).
- Gerçek SM-X810, öğrenci ve öğretmen testi YAPILMADI. Sahibin görsel onayı bekleniyor (compare-master.png, compare-gameplay.png).
- 2026-12-15 sahip tablet denemesi (SM-X810, Chrome, LAN dev sunucusu; fotoğraflar sohbette): oyun ekranı sığmıyordu (iframe ≈1280×560). Düzeltme: kısa yatay ekran düzeni (≤760 px yükseklik), alt bar yüksekliği geri besleme hatası giderildi, şıklar iki sütun, sahne paneller arası boşluğa ortalanır, kabukta oyun açılınca tam ekran, Görevler ızgarası + mevcut seviye vurgusu. Yeni Playwright profili sm-x810-chrome-ui 1280×560. vitest 100/100, Playwright 108/108, ga validate world dışında PASS. Sahibin tablette yeniden denemesi bekleniyor.
