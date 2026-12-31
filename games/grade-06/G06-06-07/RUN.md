# İyilik Şehri (G06-06-07)

Din Kültürü ve Ahlak Bilgisi, 2026-2027 programı. Sahip kararı (31 Aralık): “Boulder Cove” gibi oynanan 3B ada.

**Adım A (şimdiki sürüm):** yürünebilen ada, takip eden kamera, meyve ağaçları ve deniz kabuğu toplama, cep, bir oda (Nermin Abla’nın dükkânı), dört komşu ve dilekleri, İmece sayacı (8), evin yükselişi, adanın içinde dört ihtiyaç (DKAB.6.3.2). Öbür 16 iş ve DKAB.6.3.4 henüz adaya taşınmadı (içerik: `game/content.js`, `design/icerik-20-level.js`, `design/KALAN_LEVELLER.md`). Balık, böcek, fide dikme, kayıp eşya henüz yok.

Kaynak: github.com/mintdotgg/mint-playground, `experiences/boulder-cove`, MIT, commit 6d6f979d908d71fec9ea270b8b3899b844bd458a. Lisans: `game/THIRD_PARTY/boulder-cove-LICENSE`. Kaynağın modeli, resmi, sesi, adı ya da metni kullanılmadı; bütün 3B biçimler ve dokular kodla yapıldı.

Kontrol: yürü (sol alttaki oklar, yere dokunma, WASD), bir etikete dokun (çocuk oraya yürür ve yapar), sağ alttaki düğme yakındakini yapar.

Doğrulama (depo kökünden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-06-07.test.ts`
- `npm run precheck -- G06-06-07`
- `node scripts/verify-games.mjs G06-06-07`
- `node games/grade-06/G06-06-07/qa/smoke.mjs 1400x876` ve `1280x560` (tarayıcı sırasıyla)
