# Checkpoint 2026-12-20 — paused by owner ("şu anki işler bitsin, sonra pause")

| Oyun | Durum | Sonraki adım |
|---|---|---|
| G06-02-04 Kuvvet Arenası v2 (`game-v2/`) | G6 r3 73/100; son tur (K1 sınav uzunluk ipucu + L24–27 + adlar) ajan bitiriyor | G6 r4; ≥80 ise canlı girişi değiştirmek için sahip onayı |
| G06-01-17 Şehir Mimarı | r4 60/100, duraklatıldı | r5: kalan kart seçimleri → sürükleme, transfer görevleri kasaba dışına |
| G06-02-17 Batıyor mu? | erken 62,5; Codex r2 yarıda (çalışma ağacında commitsiz) | `codex exec resume 01a29273-9e21-7163-a9fe-f3cc7d376a3a "Kaldığın yerden devam et"` (stdin </dev/null), sonra doğrula + erken inceleme |
| G06-02-13 Aynalar Sarayı | erken 68 REVISE; r2 brief hazır (scratchpad codex/G06-02-13-r2.md) | `codex exec resume 01a2903c-212a-74e2-9573-ce81bc67e959 "<r2 brief>"` |
| G06-02-01 Uzay Kaptanı | dilim commitli (vitest 9/9, precheck 0 FAIL) | ekran görüntüsü kontrolü + bağımsız erken inceleme |
| G06-03-04 Deyimler Ülkesi | içerik dünya eylemine çevrildi; görünüm 2.5D | 2.5D dilim + erken inceleme |

Kurallar: G6 geçer ≥80 (her ölçüt ≥3, kritik hata yok), hedef bant 80–90; erken dilim ≥70. Codex tek seferde bir iş, `< /dev/null` ile. Gerçek SM-X810/öğretmen/öğrenci testi hiçbir oyunda yok.
