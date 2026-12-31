# İyilik Şehri (G06-06-07)

Din Kültürü ve Ahlak Bilgisi, 2026-2027 programı. Sahip kararı (31 Aralık): “Boulder Cove” gibi oynanan 3B ada.

**Adım B (şimdiki sürüm):** yürünebilen ada, takip eden kamera (araya giren çatı ve ağaç seyrelir), meyve, deniz kabuğu, çiçek, olta, böcek filesi, dikip sulama, kayıp eşya, üç oda, yedi komşu, İmece sayacı (24) ve evin yükselişi; adada sırayla yirmi iş (1-13 DKAB.6.3.2, 14-20 DKAB.6.3.4). Aradaki oyunlar öğrenme kanıtı sayılmaz. Ada sesi (dalga, rüzgâr, ezgi, ayak) `game/ambience.js` ile üretilir ve ses düğmesiyle susar.

Kaynak: github.com/mintdotgg/mint-playground, `experiences/boulder-cove`, MIT, commit 6d6f979d908d71fec9ea270b8b3899b844bd458a. Lisans: `game/THIRD_PARTY/boulder-cove-LICENSE`. Kaynağın modeli, resmi, sesi, adı ya da metni kullanılmadı; bütün 3B biçimler ve dokular kodla yapıldı.

Kontrol: yürü (sol alttaki oklar, yere dokunma, WASD), bir etikete dokun (çocuk oraya yürür ve yapar), sağ alttaki düğme yakındakini yapar.

Doğrulama (depo kökünden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-06-07.test.ts`
- `npm run precheck -- G06-06-07`
- `node scripts/verify-games.mjs G06-06-07`
- `node games/grade-06/G06-06-07/qa/smoke.mjs 1400x876` ve `1280x560` (tarayıcı sırasıyla)
