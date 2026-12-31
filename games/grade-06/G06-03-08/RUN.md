# G06-03-08 Görev Planlayıcısı: çalıştırma ve paket

Kaynak oyun `hivebound/` (Nuxt + TresJS, MIT). Yirmi görev `hivebound/public/tasks.js`, kurallar `hivebound/public/rules.js`, çekirdek Game-Anything `ga-kernel.js`. Academy'nin yüklediği durağan paket `game/` klasörüdür.

## Paketi yeniden üretme (oyun klasöründen)

```sh
(cd hivebound && npm ci --ignore-scripts)   # ilk kez
node design/package-masal-v1.mjs            # masal.json ve ga.json
node qa/package.mjs                         # game/
```

## Denetimler (depo kökünden)

```sh
npx vitest run tests/unit/games/G06-03-08.test.ts tests/unit/games.test.ts -t "G06-03-08"
npm run precheck -- G06-03-08
node scripts/verify-games.mjs G06-03-08
node games/grade-06/G06-03-08/qa/orders.mjs        # her görevde bütün sıralar: kabul / ret nedeni
node games/grade-06/G06-03-08/qa/bridge.mjs        # köprü: öğrenme olayları ana sayfaya ulaşıyor mu
node games/grade-06/G06-03-08/qa/play5.mjs 1280x560   # ilk beş görev: yanlış plan, sonucu, onarım; kareler qa/shots/
```

## Sınırlar

- Planı yürüten görevler: ilk beş (rota, sıra, dur ve onar, aynı anda paylaşım, gerekmeyeni bırakma). Kalan görevlerde seçenekli sorular henüz duruyor.
- Duyuru, konuşma ve acil mesaj görevlerinde ses kaydı yok; metin gösterilir, dinleme kanıtı sayılmaz.
- Her görevin iki biçimi var; üçüncü yanlışta ilk biçim geri gelir.
- ERA grafik kiti uygulanmadı (N/A): mevcut TresJS dünyası ve ışığı korunuyor; kit çağrısı yok, önce/sonra performans karşılaştırması yapılmadı. Grafik çipi olmayan cihazda gölgesiz, düşük çözünürlüklü görüntüye geçilir.
- Gerçek tablet, öğrenci ve öğretmen denemesi yapılmadı.
- Kalan leveller: `design/KALAN_LEVELLER.md`. `design/` altındaki eski 180'lik soru dosyaları yalnız arşivdir; pakete girmez.
