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

FB.6.6.2 bölüşümü: pil ve lamba sayısıyla bütün deney kurma Karanlık Şehir'de kalır; bu oyun telin boyu, kalınlığı, cinsi ve reostayı işler.
