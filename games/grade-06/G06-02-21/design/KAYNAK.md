# Kaynak oyun kaydı

| Alan | Değer |
|---|---|
| Ad | Resistance in a Wire (Bir Telin Direnci), PhET Interactive Simulations, Colorado Boulder Üniversitesi |
| Oynanan adres | https://phet.colorado.edu/sims/html/resistance-in-a-wire/latest/resistance-in-a-wire_tr.html |
| Sürüm | 1.7.2 (derleme zamanı 2026-12-09 15:24:54 UTC) |
| Sunulan dosyanın SHA-256 özeti | 812ad8568946a81ad445bce572ef16cc1f6e30e24ec9e0a0bed351cbcc6fc583 (2.536.017 bayt, sayfa içinde hesaplandı, dosya kaydedilmedi) |
| Lisans (oynanan sürüm) | CC BY-NC 4.0 (dosyanın içinde yazıyor). 29 Mart 2026'dan önceki sürümler CC BY 4.0 (phet.colorado.edu/en/licensing/html) |
| Kaynak deposu (yalnız kayıt) | github.com/phetsims/resistance-in-a-wire, okunan son commit 44ceeaa744292d314376ab9a30a96bce04461ce2; kod alınmadı |
| Oynama | 2026-12-26: açılış, üç kaydırıcının en alt ve en üst değerleri |

**Gördüklerimiz:** tek ekran; özdirenç, uzunluk, kesit alanı kaydırıcıları; R = ρL/A formülü (harfler değerle büyüyüp küçülür); boyu ve kalınlığı değişen silindir tel, içinde özdirençle sıklaşan noktalar; sayısal direnç değeri. Görev, lamba, hata ve amaç yok.

**Alınan:** değişkenin telin görünüşünde okunması fikri. **Alınmayan:** kod, çizim, ses, formül, logo, ad. Gömme kararı ve nedenleri `GDD.md` içindedir.

## Eski sürümden kod alma denetimi (2026-12-26)

29 Mart 2026'dan önce yayımlanan derlenmiş benzetimler CC BY 4.0'dır (phet.colorado.edu/en/licensing/html). Tel çiziminin kaynağına baktık: `WireNode.ts`, commit `21e4daec5ed2e0d7cec29b662ef258fd38bb72ec`.

**Sonuç: kod alınmadı.** Kaynak depo GPL-3.0'dır (alınan parça oyunun kodunu da GPL'e bağlar) ve PhET'in scenery/kite/axon çatısı olmadan çalışmaz; CC BY 4.0 olan derlenmiş dosya ise küçültülmüş tek pakettir, içinden tel çizimi ayrıca alınamaz. Teldeki silindir gölgesi bu oyunda CSS ile kendimizce yapıldı.

## Pil ve ampul sayısı hangi sınıfın konusu?

Resmî TYMM Fen Bilimleri Öğretim Programı (dosya SHA-256 `a56aab9c…1eeb97`), 2026-12-26'da okundu.

FB.6.6'nın "Temel Kabuller" bölümü, **s.138**: "Pil ve ampul sayısındaki değişikliğin devredeki ampul parlaklığını değiştirdiğini bildikleri kabul edilmektedir."

**Sonuç: 6. sınıf konusu değil, 5. sınıfın.** FB.5.6.3 (s.104 ve s.106) pil ve ampul sayısını bağımsız değişken olarak denetletir. 6. sınıfta FB.6.6.2 telin uzunluğu, dik kesit alanı ve cinsini (s.139; matematiksel bağlantıya girilmez), FB.6.6.3 reostayı (s.140) işler; pil ve ampul sayısı yalnız köprü kurmak için anılır (s.138).

**Sahip kararı (2026-12-26): birleştir.** Karanlık Şehir ayrı oyun olmaz; devre kurma ve arıza bulma fikri bu oyunun kısa giriş/hatırlatma bölümü olur (5. sınıf bilgisi, 6. sınıf kazanımı sayılmaz). Kararın dayanağı: Karanlık Şehir'in (02-20) aday seviye planı (devre elemanları, kapalı devre, anahtar) 6. sınıf çıktılarında karşılık bulmuyor; `outcome_ids` alanı boş. "Pil ve ampul sayısı onda kalsın" biçimindeki eski önerimiz yanlıştı. Seçenekler: Karanlık Şehir'i ayrı 6. sınıf oyunu olarak açmayıp devre kurma ve arıza bulma fikrini bu oyunun ön değerlendirme/giriş bölümü yapmak, ya da 5. sınıf tekrarı diye açıkça etiketlemek.
