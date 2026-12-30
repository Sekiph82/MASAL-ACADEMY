# Claude entegrasyon isteği — oyun profilinde görünen ad

Durum: açık, ortak platform sahibi incelemeli. G06-04-01 henüz kabuğa bağlı değildir; bu oyun profil alanını okumuyor.

`apps/academy/src/session.ts` içindeki `displayName()` kullanıcının cihazda yazdığı görünen adı döndürür. `apps/academy/src/GamePlayer.tsx` ready/init akışı, seçilmiş nickname yoksa bu değeri `profile.nickname` olarak oyun iframe'ine yollar. `packages/game-sdk/src/protocol.ts` ise bu alanın yalnız takma ad olmasını ve gerçek ad gönderilmemesini şart koşar. Gerçek ad girilmişse aynı kökenli oyun iframe'ine aktarılabilir. Harici ağ aktarımı veya gerçekleşmiş ihlal tespit edildiği iddia edilmiyor.

Önerilen ortak platform incelemesi: init payload'ında yalnız açıkça takma ad olarak seçilmiş değer veya üretilmiş pseudonym kullan, görünen ad fallback'ini kaldır ya da profile alanını oyun mesajından çıkar. p.nickname için de gerçek ad içeremeyeceğini doğrula. İlk giriş, eski oturum, boş ad ve seçilmiş takma ad senaryolarında ayrı test ekle. Bu belge yalnız istek olarak oluşturulmuştur; Codex ortak platform dosyalarını değiştirmedi.
