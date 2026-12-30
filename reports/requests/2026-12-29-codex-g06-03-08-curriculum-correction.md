# Ortak müfredat isteği — G06-03-08 Görev Planlayıcısı

- İsteyen: Codex, mevcut `gorev-planlayicisi` işi.
- Sorumlu dosyalar: ortak müfredat/katalog ve `content/v9/turkish/OUTCOME_LEDGER.*`; oyun sahibi bu ortak dosyaları doğrudan değiştirmedi.
- İstenen: resmi 2026–2027 6. sınıf Türkçe çıktıları ve mevcut owner-ledger eşlemesini uzlaştırın; hatalı kod/açıklama çiftlerini düzeltin; G06-03-08’in kapsamını ve aday çıktılarını buna göre yeniden karara bağlayın. Bu istek yeni oyun seviyesi yazdırmaz.

## Bulgu

MEB TYMM’nin 2026–2027 temel eğitim planı 6. sınıfta Türkiye Yüzyılı Maarif Modeli programlarının uygulanacağını söylüyor. Resmî 6. sınıf Türkçe “Lider Ruhlar” sayfasında:

- `T.O.6.24` — Okuduğunu değerlendirebilme.
- `T.O.6.25` — Metni eleştirebilme.
- `T.O.6.26` — Metindeki probleme çözüm üretebilme.
- `T.K.6.19` — Problem çözümüne yönelik konuşma yapabilme.
- `T.Y.6.16` — Problem çözümüne yönelik yazabilme.

Resmî program açıklamasında `T.O.6.26`, metinde çözümüyle birlikte verilen problemi öğrencinin kendi bakış açısıyla yeniden yapılandırmasını ve çözüm üretmesini ister. Süreç; problemi tanımlama/özetleme, alternatif çözümler oluşturma, akıl yürüterek uygun çözümü belirleme ve çözümü değerlendirmeyi kapsar. `T.Y.6.16` için de problem tanımı/özeti, gözlem-mevcut bilgi-veriye dayalı alternatifler, en uygun çözümü gerekçeyle seçme ve çözüm sonrası değerlendirmeleri yazılı ifade etme açıklanır.

## Yerel eşleme uyuşmazlıkları

- `curriculum/grade-06/outcomes/TR.json`: `G6-TR-71` kaydı `official_code: T.O.6.24.` iken açıklaması “Metindeki probleme çözüm önerir.” diyor. Problem çözme kodu resmî listede `T.O.6.26`.
- `G6-TR-42` kaydı `T.K.6.19.` ile “Düşünceyi geliştirme yollarıyla konuşmasını düzenler.” açıklamasını eşliyor; resmî program bu açıklamayı başka bir konuşma çıktısıyla, problem çözmeyi ise `T.K.6.19` ile listeliyor.
- `G6-TR-88` kaydı `T.Y.6.16.` ile “Yazısında açık ve örtük ifadeleri kullanır.” açıklamasını eşliyor; resmî program problem çözmeye yönelik yazmayı `T.Y.6.16` olarak listeliyor.
- `docs/level-plans/GAME_LEVELS.json` oyun satırı hâlâ “Amaç-sonuç”, `candidate_unverified`, `outcome_ids: []`; `content/v9/turkish/OUTCOME_LEDGER.md` ise G06-03-08’i T.O.6.24 ile ilişkilendiriyor. Oyun GDD’sinde 2026-12-18 kararı alternatif çözüm/plan olarak aktarılmıştı; kod ve resmi çıktı eşlemesi henüz uzlaştırılmadı.

## Oyun açısından karar gerekenler

Mevcut `sweet-start` metni balın azalması problemini ve ilk fikri verir; oyun eylemi bir çiçeklik boşalınca başka çiçeklikten devam ettirir. Bu, çözümün bir bölümünü eylemle deneyimletir. Ancak şu anda öğrenci alternatifleri kendisi üretip karşılaştırmıyor; plan ve gerekçe alanları 8 karakterden sonra kabul ediliyor ve doğrulukları denetlenmiyor. Dolayısıyla yalnız bu kod ve metinle `T.O.6.26` veya `T.Y.6.16` kazanımının tam öğretildiği/ölçüldüğü iddia edilmemeli. Sözlü `T.K.6.19` için de konuşma/etkileşim kanıtı yok.

## Kaynaklar

- MEB TYMM, 2026–2027 Temel Eğitim Taslak Çerçeve Planları: https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim
- MEB TYMM, Ortaokul Türkçe Dersi 6. Sınıf, 6. Tema “Lider Ruhlar” (öğrenme çıktıları): https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/282
- MEB Ortaokul Türkçe Dersi Öğretim Programı PDF, problem çözme ve yazma/konuşma süreç bileşenleri: https://mus.meb.gov.tr/meb_iys_dosyalar/2024_06/23141641_ortaokulturkcedersiturkcebransogretmenlerinceincelenecek.pdf (T.O.6.26 açıklaması s.74; T.K.6.19 s.79; T.Y.6.16 s.84). Bu PDF’nin adında öğretmen incelemesi ibaresi bulunduğundan; 2026–2027 için nihai program referansı olarak güncel resmî TYMM çıktılarıyla birlikte değerlendirilmelidir.

## 2026-12-29 doğrulama güncellemesi

Resmî TYMM sayfaları tekrar açılıp canlı içerikleri kontrol edildi. 2026–2027 Temel Eğitim sayfası 6. sınıfta TYMM programlarının uygulanacağını belirtiyor. Güncel 6. Sınıf Türkçe 6. Tema sayfasında `T.O.6.24` “Okuduğunu değerlendirebilme”, `T.O.6.26` “Metindeki probleme çözüm üretebilme”, `T.K.6.19` problem çözümüne yönelik konuşma ve `T.Y.6.16` problem çözümüne yönelik yazma olarak listeleniyor. Ölçme açıklaması metindeki problem için eşleştirme görevi; konuşma/yazma için performans görevi ve ölçütlü rubrik/kontrol listesi ile geri bildirim öngörüyor. Bu sayfa kontrolü yerel ortak ledger satırlarını değiştirme yetkisi vermez; owner uzlaştırması hâlâ bekliyor ve oyun eşlemesi kabul edilmiş sayılmıyor.

- Kontrol edilen sayfa: https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim (2026–2027, 6. sınıf TYMM uygulaması).
- Kontrol edilen sayfa: https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/282 (öğrenme çıktıları ve “Öğrenme Kanıtları” bölümleri).
- Sonuç: C09 resmî kaynak doğrulamasının bu kısmı tamam; owner-ledger uzlaştırması, oyun için çıktı seçimi ve MEB soru bazlı hak doğrulaması açık/engelli.

## Öğretmen/müfredat sahibi incelemesi için taslak ölçme eki (onaysız)

Bu ek, mevcut `sweet-start` rota seçiminden bağımsız gerekçeli aktarımı değerlendirmek için hazırlanmış bir **inceleme taslağıdır**. Henüz öğretmen tarafından onaylanmadı; oyuna eklenmedi, öğrenciye uygulanmadı ve resmî/MEB sorusu değildir. Ortak kazanım kodu veya açıklaması olarak kullanılamaz.

### A. Yazılı gerekçe için önerilen ölçütler

Her ölçüt 0–2 puan; toplam 0–8. Öneri, puanları yalnız görev sonrasında öğrenci tarafından yazılan açıklamaya vermektir. Sonuç/rota seçimi tek başına gerekçe puanı kazandırmaz.

| Ölçüt | 0 | 1 | 2 |
|---|---|---|---|
| Hedefi ve kısıtı tanıma | Hedef miktar veya zorunlu koşul yok/yanlış | Hedefi ya da koşulun bir bölümünü söyler | İstenen miktarı ve planı sınırlayan koşulu açıkça belirtir |
| Kanıtı kullanma | Kaynak miktarı/mesafesiyle ilgili kanıt yok veya yanlış | Bir geçerli kanıt kullanır | Seçenekleri karşılaştırmak için gereken miktar ve yol kanıtlarını kullanır |
| Planı uygulanabilir kılma | Seçilen yol hedefi karşılamaz | Yol kısmen açıklanır; bir eksik adım vardır | Kaynakların toplamının hedefe yettiğini ve izlenecek adımları doğru açıklar |
| Seçimi gerekçelendirme/değerlendirme | Neden yok veya kanıtla çelişir | Bir neden söyler, fakat alternatifle karşılaştırma eksiktir | Seçilen yolu alternatifle kanıta dayalı karşılaştırır ve seçim sonucunu değerlendirir |

Bu ölçek için önerilen raporlama: **0–3** “henüz kanıt yetersiz”, **4–6** “kısmi kanıt”, **7–8** “bu görevde tutarlı kanıt”. Tek görevdeki puan ustalık, kalıcı öğrenme veya bağımsızlık iddiasına yetmez; yazım/ifade biçimi, farklı doğru stratejiler ve sözlü/çizimli yanıt eşdeğerliği öğretmen tarafından gözden geçirilmelidir.

### B. Onaysız, görülmemiş bağlamlı transfer adayı

> Okul kütüphanesine bugün 8 kitap taşınmalı. Yakındaki iki raf sırasından birinde 5, diğerinde 4 kitap var; bu iki sıra kısa koridorda, sırasıyla 2 ve 3 koridor adımı uzakta. Uzak depoda 9 kitap var ve depo 7 koridor adımı uzakta. Bir seferde yalnız bir kaynağa gidip dönüyorsun. Kitapları güvenli biçimde taşımak için bir plan yap. Hangi kaynağa/kaynaklara hangi sırayla gidersin? Hedefin karşılandığını nasıl biliyorsun? Seçimini diğer uygulanabilir planla karşılaştır ve nedenini yaz veya çiz.

Bu görev mevcut arı/çiçeklik anlatımını kullanmaz ve rota + miktar karşılaştırma yapısını yeni bağlama taşımayı yoklar. Beklenen güçlü yanıt: iki kısa-yol kaynağının 5+4=9 kitap sağladığını, 8 hedefinin yeterli olduğunu, mesafelerin toplamının 2+3=5 koridor adımı olduğunu; uzak deponun tek durakta yeterli 9 kitap sağladığını ama 7 adım uzakta olduğunu belirtmek. İki seçeneğin de uygulanabilir olduğunu fark edip neden seçtiğini kanıtla açıklaması beklenir. Tek bir tercih zorunlu tutulmamalıdır.

### C. Önerilen uygulama/karar kapısı

1. Öğretmen ve resmî çıktı sahibi; ölçütleri, puan kesme aralığını, kabul edilen alternatif açıklamaları ve görevin hedeflediği çıktı kapsamını yazılı olarak onaylar veya düzeltir.
2. Görev, oyun öğretimi/ipuçları olmadan ayrı aktarım koşulu olarak uygulanır; görevi gören/yardım alan öğrenci yanıtı bağımsız kanıt sayılmaz.
3. Öğrenci yanıtları onaylı ölçütlerle puanlanır; yalnız toplam değil, ölçüt bazlı yanılgılar kaydedilir. Onarım sonrası farklı, önceden görülmemiş ikinci bir görevle tekrar ölçülür.
4. Gerçek öğrenci/öğretmen incelemesi ve bağlam uygunluğu kayda geçmeden bu ek G7 veya G6 kabul kanıtı yapılmaz. Gerçek MEB sorusu veya MEB maddesi yuvası olarak sayılmaz.

**Bekleyen karar:** ortak müfredat sahibi, mevcut G06-03-08 kapsamını hangi resmî çıktıya bağlayacağını ve ölçme/puanlama taslağının uygunluğunu onaylamalıdır. O karara kadar içerik yerel, taslak ve onaysız kalır.



## 2026-12-30 theme-content fit clarification

A fresh read of the live official Theme 6 page adds a content-fit question to the outcome-code mismatch. The page lists notable Turkish scientists, state artists, sportspeople, entrepreneurs, and financial literacy as the content frame. Hivebound’s current `sweet-start` text is a fictional bee/nectar-shortage route problem. Its problem-solving/matching form resembles one suggested assessment method, but that alone does not show the story context is eligible for this theme. Please decide whether `T.O.6.26` can be mapped to this game context, or identify a more appropriate current 2026–2027 outcome/content frame. Until resolved, the game keeps this as a form-level candidate and reports the official outcome as not measured. No shared curriculum data was edited. Source: https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/282 .

## 2026-12-30 additional Science outcome candidate

The live TYMM Grade 6 Science Unit 7 page (`Sürdürülebilir Yaşam ve Etkileşim`) was compared with Hivebound's actual terrain/species mechanics. `FB.6.7.1` (question/investigate the importance of biodiversity for natural life) is a closer content candidate than the Turkish Theme 6 reading outcome because the game already depicts multiple habitats and fictional bee variants. Its required process includes questioning, gathering/checking information, and inference; suggested evidence includes a report/checklist. Hivebound does not currently perform these steps, so **no official Science mapping or measurement is claimed**. `FB.6.7.2` needs research-data-based prediction of threats and `FB.6.7.4` needs an actual environmental problem/solution process; current play does not assess either.

The existing `three-habitats` request previously counted 12 friends while its title/ask described three habitats. It now requires Bombus from meadow, Çiy Arısı from water, and Marangoz Arısı from forest, plus its existing resource delivery. This connects the existing mission to the game's own species/habitat table but is not by itself `FB.6.7.1` evidence. Please review whether the game may use this context as a candidate for a biodiversity observation/inference activity, and identify any source-backed factual requirements. Any such activity must remain original game content, separate from real MEB questions. Current MEB rights-verified count stays 0/20.

Source: https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/415 (official page; last updated 2026-08-21, checked 2026-12-30).
