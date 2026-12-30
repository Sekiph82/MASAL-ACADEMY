# Görev Planlayıcısı — mevcut görev envanteri ve oyun mekaniği incelemesi

**Tarih:** 2026-12-29  
**Kapsam:** Hivebound `requests.ts` içindeki mevcut 16 hikâye isteği ile `littleWish()` döngüsü; level üretimi yapılmadı.  
**Kanıt türü:** İstek tanımları ve oyun store/etkileşim kaynak kodu statik incelendi. Yalnız `sweet-start` temiz-origin tarayıcıda uçuş/toplama/teslim adımlarıyla oynandı. Diğer istekler için bu belge oynanış testi iddiası taşımaz.

## İnceleme durumu

- **1 — İlk bal damlaları:** kaynak incelemesi yapıldı ve güncel kısa/ayçiçeği rotaları izole browser emülasyonunda oynandı (`reports/evidence/G06-03-08.md`, C05).
- **2–16 —** her hikâye isteğinin metni, `Goal` koşulu, açığa çıkan POI/ödül ve gerçek oyun sistemi aşağıdaki matriste statik incelendi; **her biri runtime’da oynanmadı**.
- **∞ — Küçük dilekler:** deterministik üreteç ve miktar/ödül varyantları kaynakta incelendi; **runtime’da oynanmadı**.
- Bu belge çocuk/öğretmen gözlemi, cihaz kabulü veya eğlence kanıtı değildir. İstek metninin görünmesi ve kodda Goal bulunması erişilebilirlik/geri bildirim akışının tüm durumlarda doğru olduğunu tek başına kanıtlamaz.

## Görevlerin mevcut deneyim farkı

| # | İstek | Temel oyun eylemi | Eğlence/etkileşim değerlendirmesi | Öğrenme ve transfer |
|---:|---|---|---|---|
| 1 | İlk bal damlaları | Haritada uçuş, nektar toplama, iki çiçeklik arasında rota değişimi, kovana dönüş | Üç koşul da kaynak/rota durumu ile çalışıyor; güncel build’de oynanıp doğrulandı | T.O.6.24 amacı için en güçlü mevcut temel; gerekçe ölçütü ve transfer hâlâ yok |
| 2 | İlk bal kavanozlarımız | Bal Presi’ne girdi sağla, üretim bekle, bal teslim et | Üretim zinciri ve stok yönetimi var; ana başarı miktar teslimi | Akademik hedef görünmüyor; üretim adımlarında stratejik karar/sonuç geri bildirimi sınırlı |
| 3 | Kovana yeni bir dost | Haritada yuvayı bul, uç, arkadaşlık dansı mini mekaniğini tamamla | Keşif ve zamanlama etkileşimi farklı; birinci arkadaşlık görevi | Oyun becerisi var, öğretim hedefi/bağımsız akademik aktarım yok |
| 4 | Herkese arı ekmeği | Fırın kur, polen ve su topla, üret, iki ürün teslim et | Kaynak türleri ve inşa/üretim zinciri birleşiyor | Çoğunlukla reçete/ürün toplama; plan gerekçesi veya hata düzeltme hedefi yok |
| 5 | Duvarlara balmumu | Atölye kur, reçine ve bal üretim girdilerini yönet, balmumu getir | Üretimi duraklatma gibi anlamlı stok kararı var | Ekonomik sistem öğrenilir; dil/kazanım transferi ölçülmüyor |
| 6 | Büyümek için yer aç | Arı Yatakhanesi kur | Kapasite/yapı ilerlemesi gerçek oyun değişikliği | Tek inşa koşulu; seçenek, hata yolu ve aktarım hedefi yok |
| 7 | Kovanda şenlik var | Üç arı dost bul ve aynı dans etkileşimini yinele | Sosyal keşif sürüyor; mekanik ilk dost görevini tekrar ediyor | Sayı artışı tek başına yeni öğrenme görevi değil |
| 8 | Işıldayan altın polen | Uzak kaynağı keşfet, altın poleni taşı | Özel kaynak ve harita keşfi var | Temel döngünün varyantı; bağımsız akademik görev yok |
| 9 | Eski petek, eski hikâye | İşaretli Uzak POI’ye git | Keşif/rota hedefi | Ziyaret koşulu; çözüm üretme veya açıklama yok |
| 10 | Kovanda büyük şölen | Üç kaynaktan yüksek miktarı topla/teslim et | Kapsamlı ekonomi ve uzun süreli hazırlık; tekrar toplama riski yüksek | Çoklu kaynak miktarı, yeni bilişsel hedef veya mekanik olarak ayrışmıyor |
| 11 | Sisin ötesinde | İşaretli kulübeyi bul ve ziyaret et | Yeni bölge keşfi | Harita açılımı; akademik transfer yok |
| 12 | Morlar içinden bir dost | Lavanta arısını bul ve arkadaşlık dansı yap | Yeni tür/biom; temel arkadaşlık mini mekaniği aynı | Tür teması değişiyor, çözümleme/öğretim adımı değişmiyor |
| 13 | Kehribar korusunun reçinesi | Uzak korudan reçine topla ve kovana taşı | Uzak rota ve kaynak toplama | Tür/mesafe varyantı; akademik hedef yok |
| 14 | İçi vızıldayan koca meşe | Haritada işaretli meşeyi keşfet | Yeni POI | Ziyaret koşulu; önceki keşif isteklerinin tekrarı |
| 15 | Ay kuyusunun dileği | Ay kuyusunu ziyaret et, altın polen getir | İki farklı görev ailesini birleştiriyor | Toplama + ziyaret; açıklama/transfer yok |
| 16 | Kocaman bir arı ailesi | Sekiz yardımcı arı ve yüksek kaynak teslimi | Koloni/ekonomi sonu, uzun hazırlık ve tekrar toplama | Sayı/ölçek artışı; özgün öğrenme hedefi yok |
∞ | Küçük dilekler (`littleWish`) | Değişen miktarlarda stoktan kaynak teslimi; bazen ödül | Değişken miktar, fakat aynı teslim döngüsü | Sayı değişimi oyun/akademik görev çeşitliliği veya transfer kanıtı değildir |

## Sonuç ve yapılabilir sonraki düzenlemeler

- Kaynak kodunda 16 hikâye isteği ve sonrasında tekrar eden, deterministik miktar değişkenli küçük dilekler bulunuyor. Bunlar 150–180 özgün öğrenme seviyesi olarak sayılmaz; 20 MEB değerlendirme sorusu tanımlardan ayrıdır ve bu oyunda kaynak/hak doğrulaması yapılmış soru yoktur.
- Gerçek oyun döngüsü aileleri mevcut: keşif, uçuş rotası, kaynak toplama, üretim/inşa, koloni kapasitesi, sosyal dans, ziyaret. Ancak isteklerin büyük kısmı bu sistemlere sayısal teslim veya ziyaret koşulu bağlar; konuya özgü öğretim, kademeli destek, hata→onarım ve yeni bağlama transfer yoktur.
- İsteklere ortak kod yolu: `QueenTracker.vue` her `Goal` türünü hedef/sayaç olarak gösterir; `queen.ready()` tüm satırların tamamlanmasını ister; `queen.talk()` eksikleri Türkçe söyler ve doğru sayıda kaynak kalana kadar görevi teslim etmez. Bu, eksik teslim için ortak geri bildirim/geri alınabilir ilerlemedir; farklı hata türüne göre öğretim onarımı değildir.
- Dokunma/klavye açısından ortak kontrol kaynakta vardır (hex yön düğmeleri, QWEASD, F/H/J); rota seçimi gerçek `button` ve `aria-pressed` kullanır. Bu kaynak incelemesi hiçbir isteğin her tablet ölçüsünde, ekran okuyucuda veya hata durumunda runtime erişilebilir olduğunu kanıtlamaz.
- Oyun eğlencesi açısından her satırın eylem ayrışması yukarıdaki tabloda belirtilmiştir: keşif/ziyaret, ürün toplama/teslim, inşa/üretim, dans/koloni. 7 ile 3 ve 12 ile 3 aynı dansı, 9 ile 14 ile 11 aynı ziyaret ailesini, 10/16/∞ çoğunlukla daha büyük miktar teslimini tekrar eder. Bunlar oyun içi çeşitlilik yaratır ancak yeni akademik hedef/transfer sayılmaz.
- `littleWish()` seeded `hash2` ile başlık/istek/ürün koşulu ve ödül seçer; küçük amount range’leri değişse de oyun eylemi teslimdir. Farklı ad/numara tek başına yeni görev çeşidi değildir.
- Öncelik, yeni istek eklemek değil: ilk istekte gerekçeli planı değerlendirmek ve yardımın zamanla azalmasını sağlamak; mevcut `first-honey` ya da `first-friend` görevlerinden birini farklı bağlamlı, oynanabilir aktarım olarak uyarlamak; tekrar eden yüksek miktar isteklerinin oyun değeri/tekrar oranını yeniden incelemek. MEB çıktı eşlemesini ortak katalog sahibiyle doğrulamadan değiştirmemek.
- Bütün isteklerin gerçek cihazda tam oynanışı, SM-X810 kabulü, öğrenci/öğretmen eğlence değerlendirmesi ve G6 ≥75/category ≥3 kapısı açık kalıyor.

## 2026-12-30 — post-expansion source inventory (180 requests)

The current `app/utils/requests.ts` was parsed with the installed TypeScript compiler API; this is a source inventory, not a gameplay playthrough. The chapter arrays contain 10 + 6 + 44 + 30 + 30 + 30 + 30 = **180** requests. The initial 60 are concrete request definitions. `askForPlan: true` exists only on `sweet-start`; requests 2–60 have ordinary goal arrays but no separate outcome-check hook. Chapters four through seven call `supplyStory()` 30 times each; `supplyStory()` always returns one `bring` goal. Their resource mixes and amounts vary, but their goal/assessment interaction remains bring resources home.

| Scope | Source structure | Learning/assessment implication |
|---|---|---|
| Request 1 | `bring` + route choice and `askForPlan` reflection | Sole candidate `T.O.6.26` practice path; current choice evidence is not independent mastery. |
| Requests 2–60 | Existing `bring`, `deliver`, `build`, `friends`, `species`, `visit` goals, sometimes combined | Goal completion and game progression; no per-request official outcome mapping, rubric, independent response, error-to-learning repair, or MEB map. |
| Requests 61–180 | 120 generated `supplyStory()` definitions, each with one `bring` goal | Resource quantity/type variation only. The four 30-request batches do not become distinct academic assessments by changing narrative context or amount. |

This closes the structural inventory for all 180 current story requests and supports keeping the outcome map limited to the one candidate. It does not prove runtime visibility/completion for all 180, learning quality, official mapping approval, or a full-game G6 pass. No content or gameplay code changed.
