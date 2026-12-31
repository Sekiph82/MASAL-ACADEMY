# Ortak adaptif öğrenme: denetim ve kanıt

Sözleşme: `docs/ADAPTIVE_LEARNING.md`. Son güncelleme: 2026-12-31. Bu rapor yerel testleri anlatır; gerçek tablet, gerçek öğrenci ve öğretmen doğrulaması yapılmadı.

## ADAPT-01: karşılaştırma ve yeniden kullanım
Kaynak: [Wildblocks](https://github.com/a-better-life/wildblocks), `js/math.js` içindeki `Brain`, commit `8bcd299e837c2d159eff400db7b9050f72bddc51`, MIT, Copyright (c) 2026 Brandon Turner. Başlangıç testi (değişiklikten önce): 7 dosya, 62 test geçti.

| Wildblocks | Bizde önceden | Karar |
|---|---|---|
| `SKILLS[].pre` beceri haritası | yok (yalnız çıktı kodu) | `skills.ts`: ders ve sürüm adlı beceri, döngü ve kayıp kimlik denetimi |
| `record` tahmin oranları | yok | `learner.ts`: oranlar alındı; tahmin yalnız görev seçer |
| `SOLID = 0.8` tahminiyle ustalık | 3 bağımsız kanıt ve yeni ailelerde ≥ %80 | bizimki kaldı |
| `requeue`, üç görev sonra | yok | alındı; oturum kapansa da sürer, başka görev ailesiyle gelir |
| Takılınca önkoşula dönme, dinlenme | hata→seviye önerisi | ikisi birlikte |
| `placementPick`, 10–20 soru | yok | en çok 8 görev, orta noktadan arama; sonucu tahmindir, ustalık değildir |
| `FGAPS` 0,5/2/6/14/30 gün | 1/3/7/14/30 | ikisi de var: ilki yalnız mikro beceride; çakışınca tek görev |
| 4 günden uzun arada ısınma | yok | alındı, kapatılabilir |
| `supportFor` | yardım düzeyi 0–3 | alındı; bağımsız ve sınav aşamasında destek 0 |
| Hızlı cevap, `rushFact` | süre yalnız tanı | alınmadı |
| Rastgele görev çekilişi | yok | alınmadı: aynı kayıt hep aynı öneriyi verir |
| K-5 içeriği, yapay zekâ öğretmeni, aile kaydı, çizim, ses | yok | alınmadı |

## Denetimde bulunan sorunlar
1. **İki ustalık kuralı vardı.** Öğrenci, öğretmen ve veli ekranları 2 doğruyu yeterli sayıyordu. Düzeltildi: bütün ekranlar motorun kuralını kullanıyor (3 bağımsız kanıt, yeni ailelerde ≥ %80). Sahip kararı 2026-12-31: eski işaretler "eski kayıt" notuyla kalır, yeni kural bundan sonrasına uygulanır.
2. **"Yeni görev" işareti geçmişe bakmıyordu.** "Öğrenildi" artık geçmişten hesaplanan yeniliği kullanıyor; başka oturumda aynı görevi yeniden çözmek yeni sayılmıyor. Rozet sayısı ve veli raporundaki "yeni görev" sayıları hâlâ eski işareti kullanıyor.
3. **Bir görevin adımları ayrı kanıt sayılıyordu.** Yeni motor görev başına, beceri başına tek kanıt üretir.
4. **500'den çok bekleyen kayıt buluta hiç gitmiyordu** (sunucu sınırı). Düzeltildi: 400'lük parçalar. Test önce kırmızıydı (`too-many`).
5. **Yeni cihaza indirirken kayıt atlanabiliyordu** (2000'lik sayfa aynı saatli grubu bölünce). Düzeltildi; eski kodda test 4700 kaydın 200'ünü kaybediyordu.
6. Yayındaki oyunlar görev ailesi ve alt beceri bildirmiyor; bu yüzden kanıtları `legacy` güvenindedir. Yayındaki oyunlar arasında ortak çıktı yalnız `G6-BES-14` (Spor Hakemi, Basketbol Koçu). Çapraz oyun tekrarının işe yaraması için önce alt beceri haritası gerekir.

## ADAPT-02: motor
`packages/learning-engine/src/{skills,evidence,learner,adaptive}.ts`. Eski dosyaların davranışı değişmedi; `Attempt` yalnız isteğe bağlı alanlar kazandı. Durum saklanmaz, denemelerden yeniden hesaplanır; bu yüzden veritabanı sürümü değişmedi ve geçiş gerekmedi.

## ADAPT-03: başlayan kısım
Kabuk artık her denemeye oyun, seviye, adım ve oynanış kimliği yazıyor. SDK v1 ve oyun paketleri değişmedi.
**Tek ustalık kuralı:** `packages/learning-engine/src/outcomes.ts`; tarayıcı dosyası `giris/ogrenme-motoru.js`, `node scripts/build-learning-engine.mjs` ile üretilir (motor değişince yeniden çalıştırılır). Örnek öğrenciyle 14 ekran ve Excel raporu açıldı: konsol hatası yok; eski işaret notlu, yeni işaret notsuz, 2 doğru "öğrenildi" değil.

**Bilinen sonuç:** bağımsız seviyelerinin hepsi birden çok çıktı bildiren oyunlar yeni kuralla "öğrenildi" üretemez, çünkü hangi adımın hangi çıktıyı ölçtüğü belli değildir: 02-01, 02-04, 02-09, 02-17, 02-23, 04-12, 10-01; kısmen 01-07, 01-17, 01-22, 02-13, 02-14, 07-12, 10-02. 02-21 ve 09-07'de bağımsız seviye tanımlı değil. Çözüm (ADAPT-05): `masal.json` içinde adım → çıktı eşlemesi.

**Kalan:** adım → çıktı eşlemesi, oyunun görev ailesi ve alt beceri bildirmesi, motorun önerilerini gösteren ekranlar, izinli bağlamın oyuna verilmesi.

## Testler (yerel)
`npx vitest run packages apps/academy/src tests/unit/server-sync.test.ts`: sonuç aşağıda.
 Test Files  10 passed (10)
      Tests  90 passed (90)
