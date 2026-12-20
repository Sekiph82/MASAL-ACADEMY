---
name: masal-fun-review
description: Bağımsız inceleme ajanıyla MASAL Academy oyununu G6 premium kalite kapısına (ve G7 akademik transfer ön kontrolüne) göre puanlar - eğlence, öğretim, etkileşim, sanat, ses/UI, teknik akıcılık. masal-playtest kanıtlarından sonra kullan. Taze, yapımcıdan bağımsız bir ajan çalıştırır; puanı kanıtla gerekçelendirir, eşiği geçmeyen oyunu düzeltme listesiyle geri gönderir.
---

# masal-fun-review (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bağlayıcı: `docs/GAME_QUALITY.md` (G6), `docs/ACADEMIC_TRANSFER.md` (G7), oyunun `design/GDD.md`, `FUN_CHECKLIST.md`, `content/v9/<ders>/<oyun>/SPEC.md`.

## Bağımsızlık
İnceleme yeni başlatılan bir ajanla yapılır (yapımcının gerekçesi verilmez; oyun, kanıtlar, kurallar verilir). Etiket: `CLAUDE_PEER_REVIEW`. G6'nın istediği bağımsız insan oynanış incelemesinin ve gerçek SM-X810 kabulünün yerine geçmez.

## Yöntem
1. Playwright ile tablet görünümünde oynar (önce cevap anahtarına bakmadan, 12 yaşında öğrenci gibi); takıldığı/sıkıldığı anları not eder.
2. masal-playtest kanıtlarını inceler.
3. G6 ölçütleri 0–5, her puana kanıt: Öğretim %25 · Akademik doğruluk ve transfer %15 · Eğlence %20 · Anlamlı etkileşim %15 · Sanat/animasyon %10 · Ses/UI/erişilebilirlik %10 · Teknik akıcılık %5. Ağırlıklı puan = Σ ağırlık × puan/5. Eşik: Toplam ≥80/100 ve her ölçüt ≥3/5 (sahip kararı 2026-12-20: "80-90 arası puan benim için OK"); hedef bant 80–90: 80 geçilince ek cilalama turu açılmaz, kalan maddeler kayda geçer; kritik hata doğrudan ret; G0–G5 ayrıca geçerli.
4. Doğrudan ret: kritik hata, yanlış bilgi, placeholder, ilerlemeyi engelleyen kusur, test dekoru.
5. G7 ön kontrolü: model → rehberli → azalan yardım → bağımsız → transfer → sınav gerçekten var mı; yöntem açıklaması isteniyor mu; hata→onarım seviyesi çalışıyor mu.
6. İçerik doğruluğu: SPEC ve LEVEL_LISTESI'ndeki "öğretmen kontrolü" maddeleri oyunda nasıl göründü; MEB yuvaları boş/gizli mi; özgün soru MEB diye etiketlenmemiş mi.
7. Eğlence sorusu: "12 yaşındaki biri bunu kendi isteğiyle ikinci kez açar mı? Neden?"

## Çıktı
`reports/reviews/<ID>-G6-<tarih>.md`: puan tablosu, kanıtlar, ret nedenleri, en fazla 10 öncelikli düzeltme (hangi ölçütü kaç puan yükseltir). `PASS` / `REVISE`. `REVISE` → masal-game-builder. 3 turda geçmezse sahibe tek satırlık soru.

## Yapmaz
Kanıtsız puan vermez, otomatik testi eğlence kanıtı saymaz, oyunu kendisi düzeltmez.
