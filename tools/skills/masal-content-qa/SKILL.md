---
name: masal-content-qa
description: MASAL-ACADEMY içerik kalite denetimi (Türkçe ve sonraki dersler). Ortak denetim çekirdeği + oyunların validate.py'sini tek komutla çalıştırma, oyunlar arası konu/metin/soru tekrarı, kazanım defteri (OUTCOME_LEDGER) tutarlılığı ve MD tablo üretimi, sınav belirsizliği ve uzunluk-ipucu taraması, kör çözüm paketi, öğretmen kontrol listesi. Yeni part dosyası kabulünden önce, build.py'den önce, sınav seviyesi yazıldıktan sonra ve sahibe içerik raporu verilmeden önce kullan.
---

# masal-content-qa (v0.2 — ScrubBots v0.1'den, MASAL oturumunda kuruldu 2026-12-19)

Kod: `tools/content-qa/masal_content/` · testler: `tools/content-qa/tests/`.
Yalnız Python standart kütüphanesi. Ağ yok, ücretli servis yok, içerik dosyalarını DEĞİŞTİRMEZ; yalnız `qa-reports/` altına rapor yazar (`.gitignore`'da).
Çalıştırma (repo kökü, PowerShell): `$env:PYTHONPATH='tools/content-qa'; python -X utf8 -m masal_content <komut> --root content/v9/turkish --out qa-reports`. Çıkış kodu 1 = kabul engeli; uyarılar çıkışı bozmaz.
Testler: `$env:PYTHONPATH='tools/content-qa'; python -X utf8 -m unittest discover -s tools/content-qa/tests`.

**Pipeline kapısı:** `masal-game-pipeline` 1. adımın (içerik hattı) kapısı bu skill'dir: `validate-all` + `ledger` + `exam-scan` (uzunluk ipucu ≤ %45) + yeni parçalar için `check-new` = 0 engel; `teacher` listesi sahibe verilir.

## Komutlar
| Komut | Ne yapar | Ne zaman | Engel |
|---|---|---|---|
| validate-all | her oyunda validate.py part-*, tasks.json, --partial part-A + ortak çekirdek | her içerik değişikliğinden sonra | herhangi biri ≠ 0 |
| brief | USED_TOPICS.md: tüm oyunların metin kimliği · başlık · konu | part ajanı başlamadan önce; ajana VER | — |
| check-new oyun/part-X.json | yeni part'ı diğer tüm oyunlara karşı tekrar denetimi | part ajanı bitince, --partial ile | aynı ilk cümle (≥6 sözcük) / metin 5-gram J ≥ 0.35 |
| dupes | tüm oyunlarda başlık, ilk cümle, metin, yakın konu, soru tekrarı | yeni oyun bitince | aynı |
| ledger | defter iç tutarlılığı + kodlar defterde mi + görev oyunun sahiplik listesinde mi + birincil bileşen kapsaması + MD §5 hücre hücre kayma | build.py'den önce, defter düzenlemesinden sonra | hata veya MD kayması |
| ledger-render | §5 tablosunu JSON'dan üretir (*.generated.md) | defter JSON değişince; MD'yi EZME, diff al | — |
| exam-scan | exam/independent/transfer/case: uzunluk ipucu, kanıt cümlesinden alıntı yapan yanlış şık, hepsi/hiçbiri, eş şık, kaçamak gerekçe + oyun başına "doğru = en uzun" oranı | sınav seviyesi yazılınca | oran > %45 |
| blind-pack OYUN | anahtarsız sınav paketi + ayrı KEY | sınav hazır olunca | sızıntı ≠ yok |
| grade KEY CEVAP | kör çözücü cevaplarını anahtarla karşılaştırır | kör çözümden sonra | uyuşmazlık / AMBIGUOUS |
| teacher [OYUN] | TEACHER_REVIEW_<oyun>.md: gerçek-dünya iddiaları (önce "yazar denetimi"), gerçek kişiler, "kısmen doğru", sınav görevleri, SPEC §8, genel güvenlik | oyun "bitti" denmeden önce | — (insan imzalar) |

## Kör çözüm protokolü
1. blind-pack OYUN → qa-reports/blind_OYUN.json. KEY dosyasını ajana VERME.
2. Yeni, bağlamsız alt ajan yalnız paketi okur; her adım için seçenek kimlikleri ya da "AMBIGUOUS: a ve c, çünkü …" yazar → answers.json = {görevId: [[ids],[ids]]}.
3. grade qa-reports/blind_OYUN.KEY.json answers.json. Uyuşmazlık = soru belirsiz ya da anahtar yanlış → görevi düzelt; çözücüye doğrusunu söyleyip yeniden çözdürme.
4. Bu YAPAY ZEKÂ denetimidir; öğrenci öğrenmesi ya da öğretmen onayı DEĞİLDİR. Raporda ve sahibe giden her özette **`AGENT_BLIND_SOLVE`** etiketi zorunlu; "öğrenci çözdü" / "doğrulandı" denmez.

## Uzunluk ipucu kuralı
Tek doğrulu seçimde doğru şıkkın "tek başına en uzun" olma oranı oyun başına ≤ %45 (şans ≈ %30). Çeldiricileri doğru kadar ayrıntılı yaz, doğruyu kısalt, en az bir çeldirici doğrudan uzun olsun. Anlam ve error kodları değişmez. Her düzeltmeden sonra oyunun validate.py'si ve exam-scan yeniden çalışır. Part ajanı brief'ine bu kural ve `brief` çıktısı (USED_TOPICS.md) eklenir.

## Ortak çekirdek (core.py)
Kimlik tekrarı (metin/görev/seçenek), cümle 1..n, paragraf 1'den birer artış, boş cümle, olgu kalkanı (fiction/facts{claim,basis}, gerçek metinde facts zorunlu, 3+ haneli sayı bir claim'de geçmeli), tek seçimli adımda tek doğru, FRESH görev daha önce görülen metni kullanamaz, evreye göre help, MEB yuvası boş. Oyuna özgü sabitler (FRESH, HELP, MEB_LEVEL, MEB_IDS…) oyunun validate.py'sinden import edilir (main çalışmaz). Parçalar yazılırken (tasks.json yok) oyun kimliği build.py'deki `gameId`'den okunur.
Geçiş planı (ayrı iş): her validate.py'deki kopya yardımcıları (low, tokens, fingerprint, walk, _err, strip_why) masal_content.text/load'dan import et; ÖNCE/SONRA çıktısı birebir aynı olmalı, değilse geri al.

## Kurallar
- Öğrenci verisi, ad, ses kaydı bu araçlara girmez; yalnız repo içeriği okunur.
- "0 hata" öğretmen onayı değildir; TEACHER_REVIEW kutularını yalnız insan işaretler.
- Eşikler (0.35 metin, 0.30 konu, %45 uzunluk, ilk cümle ≥6 sözcük) sürümlüdür; değiştirirsen tarih + gerekçe yaz.
