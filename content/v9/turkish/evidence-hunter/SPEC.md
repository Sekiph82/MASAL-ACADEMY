# Kanıt Avcısı (G06-03-11) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Görevler henüz yazılmadı. Biçim ve sıkılık, sahip onaylı örnek Radyo Dedektifi'ni (`../radio-detective/SPEC.md`) ve Mesaj Dedektifi, Olay Zinciri, Hikâye Dedektifi, İki Anlamlı Dünya, Kelime Dedektifi, Yazarlar Kulübü, Gizli Mesaj şartnamelerini (`../message-detective/`, `../event-chain/`, `../story-detective/`, `../two-meanings/`, `../word-detective/`, `../writers-club/`, `../hidden-message/`) izler; farklar bu belgede açıkça yazılıdır. Sahiplik `../OUTCOME_LEDGER.json` ile bağlıdır (defterle ayrıldığım noktalar §2.2 ve §8'de). Görev sayısı zorlanmadı (§5). Plan yazılmış içerik değildir, oynanabilir oyun değildir; gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (defter ve sekiz örnek SPEC ile aynı dosya; yeniden hesaplandı 2026-12-19). Sayfa numarası = PDF sırası = basılı numara.
- Kullanılan sayfalar: s. 5 (genel amaç: "eleştirel bir bakış açısıyla değerlendirmeleri"); **s. 8** (1.2.2.5 madde 3: DYS "ölçme ve değerlendirme süreçlerine dâhil edilmeyecektir"); s. 16 (1. Tablo, 6. sınıf tema konuları); 9. Tablo Okuma **s. 43** (T.O.6.22, T.O.6.23), Konuşma **s. 49** (T.K.6.16), Yazma **s. 54** (T.Y.6.11, T.Y.6.12, T.Y.6.13); temalar: 2. tema s. 96–101 (tablo s. 97, ölçme s. 98, not s. 99, DYS s. 100), 4. tema s. 108–113 (tablo s. 109, ölçme s. 110, not s. 111, DYS s. 112), 6. tema s. 120–125 (tablo s. 121, ölçme s. 122, temel kabul ve not s. 123); Ek 1 dil yapıları **s. 199**.
- Alıntılar yalnız kazanım adı, süreç bileşeni ve kısa açıklama parçalarıdır. Bütün metinler (hikâyeler, kulüp yazıları, durum dosyaları, pano yazışmaları, bilgi kartları) ve görevler **özgündür** (`"source": "original"`). Hiçbir edebî eser ya da bilinen halk metni kopyalanmaz; gerçek yazar adı metin kaynağı olarak kullanılmaz; kaynaklar, siteler, kulüpler, kişiler kurmacadır (gerçek web adresi, marka, uygulama, fenomen yok). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.
- Eski (2019) program kullanılmaz. Dil yapıları (DYS) ölçülmez (s. 8); 5. sınıf kalemleri (T.K.5.14, T.Y.5.11) kullanılmaz.

## 2. Kapsam — yalnız 6. sınıf

### 2.1 Birincil (ölçülen) kodlar
T.O.6.22 ve T.O.6.23'te 6. sınıf sütun notu **vardır** (s. 43; defterdeki `grade6Note` doğru). T.K.6.16, T.Y.6.11, T.Y.6.12, T.Y.6.13'te 6. sınıfa özgü sütun notu yoktur (`grade6Note: null` doğru); geçerli olan ortak açıklamadır. **T.Y.6.11'in ortak açıklaması da yoktur** (s. 54'te satırda yalnız kodlar; yanındaki "Tartışma sürecinde…" paragrafı T.Y.6.12'ye aittir).

| Kod | Resmî ad (s.) | Bileşenler (PDF birebir) | 6. sınıf notu / ortak açıklama (parça) | Tema · ölçme önerisi |
|---|---|---|---|---|
| T.O.6.22 | "Okuduğunu değerlendirebilme" (s. 43) | a "Değerlendirme ölçütüne karar verir." · b "Metni ölçüte göre inceler." · c "Metindeki unsurları belirlediği ölçütle karşılaştırır." · ç "Karşılaştırma sonucundan hareketle bir yargıya ulaşır." | 6. sınıf: "Metnin içeriğini (şahıs ve/veya varlıklar ile bunların davranışları, karakter özellikleri, olay vb.; ileri sürülen görüşler, ana düşünce ve yardımcı düşünceler, seçilen örnekler vb.) değerlendirir." Ortak: ölçüt örnekleri "(evrensel ahlak ilkeleri, inançlar, toplumsal kurallar; yasalar, bir uzmanlık alanındaki kabuller, kurallar vb.)"; "Bu unsuru öğrenci veya uygulayıcı seçebilir."; "her sınıf seviyesinde bir unsura odaklanılır" | yalnız **2** (s. 97 · not s. 99 · ölçme s. 98: "Okuduğunu değerlendirebilmesi için kontrol listesinden yararlanılabilir.") |
| T.Y.6.11 | "Değerlendirmesini yazılı olarak ifade edebilme" (s. 54) | a "Değerlendirme ölçütüne karar verir." · b "Olay, bilgi, durum vb.ni ölçüte göre inceler." · c "İnceleme sonuçlarını belirlediği ölçütle karşılaştırır." · ç "Karşılaştırma sonucunda ulaştığı yargıya yazısında yer verir." | ortak açıklama yok | yalnız **2** (s. 97 · not s. 99 · ölçme s. 98: "rapor yazma çalışması yapılabilir") |
| T.O.6.23 | "Metni eleştirebilme" (s. 43) | a "Metnin içeriğini sorgular." · b "Sorguladıklarıyla ilgili akıl yürüterek olumlu ve/veya olumsuz yargıya ulaşır." · c "Olumlu yargıya yönelik gerekçe ve/veya olumsuz yargıya yönelik alternatif sunar." | 6. sınıf: "Metnin **başlığını**, içeriğini (… ileri sürülen görüşler, ana düşünce ve yardımcı düşünceler, seçilen örnekler vb.) eleştirir." Ortak: "sorgulayacağı yönü belirler. Ön bilgilerini de kullanarak bununla ilgili soru sorar ve bilgi edinir." | yalnız **4** (s. 109 · not s. 111 · ölçme s. 110: "paragraf yazma, açık uçlu soru vb.") |
| T.Y.6.13 | "Eleştirisini yazılı olarak ifade edebilme" (s. 54) | a "Eleştireceği olay, bilgi, problem, durum vb.ni sorgular." · b "… akıl yürüterek olumlu ve/veya olumsuz yargıya ulaşır." · c "Ulaştığı yargıya yazısında yer verir." | ortak: "belirlediği ölçüt temelinde inceler … Olumsuz bir yargı söz konusuysa daha uygun bir alternatif önerir ve bu öneriyi neden tercih ettiğini açıklar." · "yalnızca eksiklikleri göstermek değil … yapıcı çözüm üretme" | yalnız **4** (s. 109 · not s. 111 · ölçme s. 110: "paragraf yazma, açık uçlu soru vb.") |
| T.Y.6.12 | "Yazılı üretiminde ve yazılı etkileşiminde tartışabilme" (s. 54) | a "Düşüncelerini savunurken önermelerine yönelik mantıklı temellendirme yapar." · b "Varsa içerikteki tutarsız, geçersiz görüş ve bilgiyi tespit eder." · c "Doğru görüş ve bilgiyi kabul eder; tutarsız, geçersiz görüş ve bilgiyi çürütür." | ortak: "tutarsız ya da temelsiz olanları eleştirir, geçerli olanları ise kabul eder" · "Başlangıç düzeyinde paragraf yazma ya da metin tamamlama gibi yapılandırılmış etkinliklerle desteklenmesi" | yalnız **6** (s. 121 · not s. 123 · temel kabul s. 123: 5. temadaki "metni yorumlayabilme" ön öğrenme) |
| T.K.6.16 | "Sözlü olarak tartışabilme" (s. 49) | a "Düşüncelerini savunurken önermelerine yönelik mantıklı temellendirme yapar." · b "Varsa söylenenlerdeki tutarsız, geçersiz görüş ve bilgiyi tespit eder." · c "Doğru görüş ve bilgiyi kabul eder; tutarsız, geçersiz görüş ve bilgiyi çürütür." | ortak: "Karşıt görüşlerle karşılaştığında ise bunları ön yargısız biçimde değerlendirerek tutarsız, temelsiz veya geçerli görüş ve bilgiyi belirler." · "Tartışmalar yüz yüze veya çevrim içi ortamlarda yapılabilir." (oyunda yalnız kurmaca, betikli karşı görüş; açık sohbet yok) | yalnız **6** (s. 121 · not s. 123 · ölçme s. 122: "Sözlü olarak tartışabilme becerisinin değerlendirilmesinde sayısal dereceleme ölçeği kullanılabilir.") |

**Ölçüt ve kanıt kartı (oyun içi kısa bilgi kartının tek kaynağı; kart özgün sözlerle yazılır, s. 43, 99, 111, 123):** değerlendirmede önce **neyi** (unsur) ve **neye göre** (ölçüt) değerlendirdiğini seçersin; ölçüt bir ahlak ilkesi, bir toplumsal kural, bir kural ya da bir uzmanlık alanının kabulü olabilir; "hoşuma gitti" ölçüt değildir. Metinden ölçüte uyan ve uymayan **bütün** kanıtları toplar, karşılaştırır, yargıya varırsın. Eleştiride önce sorgulayacağın yönü ve sorunu belirler, olumlu yargıya gerekçe, olumsuz yargıya daha uygun bir alternatif sunarsın; eleştiri kişiye değil içeriğe yöneliktir ve yapıcıdır. Tartışmada önermeni dayanak ve kanıtla savunur, karşı görüşteki tutarsız (kendisiyle ya da metinle çelişen) ve geçersiz (dayanağı olmayan ya da yanlış) bilgiyi bulur, doğruyu kabul edip yanlışı kanıtla çürütürsün.

**Bileşenlerin oyundaki karşılığı (betik denetler; sınav dışında hem kazı bloğu hem adlı adım zorunlu; açılış = bileşenin gerektirdiği özelliğin açıldığı seviye):**
| Bileşen | Kazıda zorunlu kanıt (`dig`) | Adım adı (sınavda da) | Ürün türü | Açılış |
|---|---|---|---|---:|
| T.O.6.22.a | `criterion` | "Ölçüt" | — (taze aşamada `yazma` ya da ≥4 seçenekli `secim`) | L1 |
| T.O.6.22.b | `finds` ≥2 (birebir) | "İnceleme" | — | L1 |
| T.O.6.22.c | her bulgunun `fit` değeri | "Kıyas" | — | L2 |
| T.O.6.22.ç | `verdict` (kıyastan hesaplanır) | "Yargı" | — | L2 |
| T.Y.6.11.a–c | `criterion`, `finds`, `fit` | "Ölçüt", "İnceleme", "Kıyas" | — | L4 |
| T.Y.6.11.ç | `verdict` | "Rapor" | `yazma` | L4 |
| T.O.6.23.a | `query` | "Sorgu" | — | L6 |
| T.O.6.23.b | `finds` + `fit` + `verdict` | "Yargı" | — | L6 |
| T.O.6.23.c | `reason` (olumlu/karma) ve/veya `alternative` (olumsuz/karma) | "Gerekçe" / "Alternatif" | taze aşamada `yazma` | L7 |
| T.Y.6.13.a–b | `query`; `finds` + `fit` + `verdict` | "Sorgu", "Yargı" | — | L9 |
| T.Y.6.13.c | `reason`/`alternative` | "Eleştiri" | `yazma` | L9 |
| T.Y.6.12.a | `debate.own` (önerme + dayanak + kanıt) | "Savunma" | `yazma` | L12 |
| T.Y.6.12.b | `debate.claims` (≥3; ≥1 doğru, ≥1 kusurlu) | "Tespit" | — | L13 |
| T.Y.6.12.c | `claims[].support` / `claims[].refute` | "Çürütme" | `yazma` | L13 |
| T.K.6.16.a | `debate.own` | "Savunma" | `kayit` | L14 |
| T.K.6.16.b | `debate.claims` | "Tespit" | — | L14 |
| T.K.6.16.c | `claims[].support` / `refute` | "Çürütme" | `kayit` | L14 |

**Okuma ile yazma/konuşma nasıl ayrılır:** T.O.6.22/6.23 **okunan metnin** içeriğini değerlendirir/eleştirir; kanıt kazı bloğudur, gerekçe kısa bir adımdır. T.Y.6.11 **yazılı üründür** ("rapor", s. 98): kaynak çok kartlı bir **durum dosyası** (olay, bilgi, durum; s. 54) ya da bir okuma metni olur; rapor ölçütü, kanıtları ve yargıyı başka bir okura anlatan 3–6 cümlelik yazıdır. T.Y.6.13 **eleştiri paragrafıdır** (s. 110 "paragraf yazma") ve olumsuz yargıda alternatifi neden tercih ettiğini açıklar (s. 54). T.Y.6.12 yazılı üretim (paragraf ya da metin tamamlama, s. 54) **ve yazılı etkileşimdir** (kurmaca Kamp Panosu'na yanıt; gerçek mesajlaşma yok). T.K.6.16 aynı tartışmanın **sözlü** hâlidir: karşı görüşler konuşma balonu + seslendirme + altyazıyla gelir, öğrencinin savunması ve çürütmesi yerel ses kaydıdır (yalnız cihazda; mikrofon yoksa "sesli söyle, yetişkin dinlesin"); değerlendirme sayısal dereceleme ölçeğiyle (s. 122) yetişkin onaylı.

### 2.2 İkincil (sınırlı) kodlar
| Kod | Birincil sahip | Bu oyunda karar |
|---|---|---|
| T.O.6.8 basit çıkarım (s. 39; tema 4–5) | G06-03-07 Olay Zinciri | **Kullanılmaz.** Defter `outOfScope` kendisi "Yardımcı fikri bulma (tek başına) → G06-03-07" der; bu oyunda değerlendirilen unsur (davranış, görüş, ana/yardımcı düşünce, örnek, başlık) **işaretli verilir** (s. 43 "Bu unsuru öğrenci veya uygulayıcı seçebilir"), metinde söylenmeyeni çıkarmak gerekmez. Ana/yardımcı düşünceyi **bulduran** soru yasaktır (betik reddeder). Sahibe defterden çıkarılması önerilir (Hikâye'nin T.O.6.23, İki Anlamlı Dünya'nın T.O.6.8, Gizli Mesaj'ın T.Y.6.3 kararıyla aynı gerekçe). |
| T.O.6.18 düşünceyi geliştirme yolları (s. 41; yalnız tema 3, s. 103) | G06-03-12 Yazarlar Kulübü | **Kullanılmaz.** Bu oyunun hiçbir seviyesi 3. temada değildir; yolu belirleme ve içerikle ilişkisi (a, b) 12'nin döngüsüdür ve defter bu oyuna "düşünceyi geliştirme yolu söküp kurma (G06-03-12)" mekaniğini yasaklar. Seçilen örneğin/kanıtın **değerlendirilmesi** zaten T.O.6.22'nin 6. sınıf notudur ("seçilen örnekler"); yol adı (tanık gösterme, sayısal veri, tanımlama…) sorulmaz. Sahibe defterden çıkarılması önerilir. |

İşlev temelli dil yapıları (DYS.DO.6.10, DYS.KY.6.6, DYS.KY.6.7; defterde birincil, s. 199): **ölçülmez** (s. 8). Görevde yalnız `dys` etiketinde durur, `outcomes`'a girmez, sınavda yoktur; ifadeler (DYS.KY.6.7: "-DIr, -Abilir, -DIğI için; çok, oldukça, kısmen, yeterince…"; DYS.DO.6.10/KY.6.6: "-A göre, -Abilmek; bakımından, açısından, her ne kadar … ise de …, olmakla birlikte, yeterli, yetersiz, güvenilir, geçersiz, bence, tutarlı, tutarsız vb.", s. 112, 199) yalnız yardım alan aşamalarda cümle başlangıcı (`starters`) olarak görünür. KY.6.7 2. tema seviyelerinde, DO.6.10/KY.6.6 4. tema seviyelerinde etiketlenir.

### 2.3 Kapsam dışı (kullanma)
| Kalem | Neden | Kaynak | Eylem |
|---|---|---|---|
| Ana/yardımcı düşünceyi, konuyu **bulma** (v7 L1 "destek cümlelerini işaretle", L4 "iki yardımcı fikri kendi sözlerinle yaz"; katalog "Ana görüşü destekleyen ipuçlarını seç") | T.O.6.8 → 07, T.O.6.6 → 06, T.O.6.9 → 10; defter `outOfScope` | s. 39 | yok; unsur işaretli verilir, yalnız **değerlendirilir** |
| Metnin dilini (kelime seçimi, cümle uzunluğu) ve organizasyonunu (serim-düğüm-çözüm, giriş-gelişme-sonuç akışı) değerlendirme/eleştirme | 7. sınıf (T.O.7.22/7.24); defter `outOfScope` | s. 43 | yok; 6. sınıfta **içerik** (+ eleştiride **başlık**) |
| Yazarın bakış açısını/tutumunu değerlendirme | 8. sınıf (T.O.8.22/8.24) | s. 43 | yok; "yazarı yargılama" `E_ELEMENT` tuzağıdır |
| Basılı/dijital medya metnini sorgulama, ikna tekniklerini belirleme | T.O.7.23, T.O.7.19 (7. sınıf); defter `outOfScope` | s. 42–43 | yok; reklam/ikna teknikleri adı geçmez |
| Ölçüt olarak inançlar | s. 43 listede var; çocuk güvenliği ve tarafsızlık | s. 43 | varsayılan yok (§8.3); ahlak ilkesi, toplumsal kural, kural, uzmanlık kabulü |
| Dinlediğini/izlediğini değerlendirme ve eleştirme; değerlendirmesini/eleştirisini sözlü ifade etme | T.D.6.20/6.21, T.K.6.15/6.17 → 19; defter yasak mekaniği "dinleyici jürisi/eleştirmen masası ses döngüsü" | s. 36–37, 48–49 | yok; sözlü ürün yalnız **tartışma** (T.K.6.16); ses yalnız karşı görüş seslendirmesi |
| Düşünceyi geliştirme yollarını adlandırma (tanık gösterme, sayısal veri…), metin yapısı, paragraf türü, tartışma paragrafı | T.O.6.18, T.O.6.14, T.Y.6.3 → 12; tartışma/ikna paragrafı 7. sınıf (T.Y.7.3) | s. 19, 41, 52 | yok; dayanak "dayanak" ve "kanıt" diye adlandırılır |
| Probleme alternatif çözüm üretme, plan | T.O.6.24 → 08 | s. 44 | "alternatif" yalnız eleştirilen **unsura** daha uygun bir öneridir (s. 43, 54); problem tanımlama, çözüm seçenekleri arasında seçim yok |
| Sınıflandırma ölçütü, öznel-nesnel ayırma, gruplama | T.O.6.11 → 15 | s. 40 | "ölçüt" yalnız değerlendirme ölçütüdür; gruplama ve öznel/nesnel etiketi yok |
| Karakterleri karşılaştırma, metni yorumlama/bakış açısıyla yeniden yazma | T.O.6.10, T.O.6.12, T.Y.6.9 → 14 | s. 40, 53 | karakter özelliği yalnız **bir ölçüte göre** değerlendirilir; T.O.6.12 T.Y.6.12'nin ön öğrenmesidir (s. 123), kodlanmaz |
| Söz sanatı, mecaz, deyim, atasözü; sanatın katkısı | 02, 04, 05 | s. 42, 50, 55 | yok |
| Bağlantı ifadeleri öğretimi | T.K.6.22/T.Y.6.17, T.O.6.6 → 06 | s. 51, 55 | yok; DYS ifadeleri yalnız başlangıç |
| Özet, anahtar kelime, bölümler, geçiş uygunluğu | 09 | s. 41–42 | yok |
| Hazırlıklı konuşma planı, sunum, beden dili; konuşma süreci kalıpları | T.K.6.18 → 20, T.K.6.9 → 08, T.K.6.1 → 05 | s. 45–49 | tartışma kısa, betikli turdur; plan/sunum puanlanmaz |
| Yazma süreci (plan-taslak-gözden geçirme) | T.Y.6.1/6.2/6.19 → 20 | s. 52, 56 | ürün tek dizgidir |
| Yazım, noktalama, ses, tonlama, akıcılık | 17, 18 | s. 38, 47, 56 | rubrikte yok |
| Gerçek kişi, ulusal sembol, tarihî olay hakkında olumsuz yargı | çocuk güvenliği, olgu kalkanı | — | yasak (betik denetler) |
| Gerçek ağ araması, açık sohbet, dosya yükleme, kişisel bilgi | çocuk güvenliği (CLAUDE.md kural 5) | — | yok; ürünler cihazda kalır |

## 3. Oyun kurgusu
**Kanıt Vadisi Kazı Kampı.** Vadinin kumlu tepelerinde bir okul kampı kurulmuştur; kampın genç **kanıt avcıları** her gün bir **kazı isteği** alır: Kamp Gazetesi bir hikâyedeki kahramanın davranışının adil olup olmadığını, okul panosu bir kulüp yazısının örneklerinin görüşü taşıyıp taşımadığını, kamp kurulu iki ekibin tartışmasında kimin haklı olduğunu sorar. Her metin bir **kazı alanıdır**: cümleler kumla örtülü karelerdir, alanın girişinde **başlık tabelası** durur. Öğrenci kampın genç kanıt avcısıdır. Rehber: kıdemli kazıcı **Toprak** (model görevlerinde sesli düşünür). **Kamp Hocası** yetişkin danışmandır (öğretmen/ebeveyn rolü; raporları, eleştirileri ve kayıtları o onaylar — gerçekte ebeveyn paneli). Çıraklar: köstebek **Kestirme** (kazmadan yargıya atlar, "hoşuma gitti" der, metinde olmayan buluntu uydurur, olumlu yargıya gerekçe koymaz, kişiye yönelir: `E_TASTE`, `E_INVENT`, `E_LEAP`, `E_NOREASON`, `E_HARSH`) ve saksağan **Parıltı** (parlayan ama ölçütle ilgisiz buluntuyu toplar, işine gelmeyen buluntuyu görmezden gelir, kendinden emin konuşanı kabul eder, alternatifsiz kusur bulur, doğruyu da reddeder: `E_IRRELEVANT`, `E_ONESIDED`, `E_MISSFLAW`, `E_ALT`, `E_FALSEFLAW`). Tanı görevlerinde ikisi iki kazı tepsisi getirir, biri hatalıdır; ikisi de kendini düzelten, sevimli karakterlerdir. Kurmaca kişi adları Türkçe ve çeşitlidir; gerçek kişi alıntısı, marka, reklam, satın alma, süre baskısı, zorlayıcı seri, sıralama tablosu, açık sohbet yoktur. Ürünler yalnız cihazda kalır, yüklenmez, harici AI servisine gönderilmez, istenince silinir; takma ad kullanılır.

Döngü (bir kazı 5–12 dk):
1. **Kazı isteği gelir** — metin kazı alanı olarak açılır (cümle kareleri ≥48 px; metin her zaman okunabilir, kaydırılabilir); istek kartı **unsuru** (neyin değerlendirileceğini) işaretler.
2. **Ölçüt Cetveli** (T.O.6.22.a) — 3–5 ölçüt cetvelinden unsura uyanı seçilir (sonra yazılır); cetvel alanın kenarına yatırılır. Beğeni cetveli ("Bana ilginç gelmeli") ve unsura uymayan cetvel tuzaktır.
3. **Kazı Fırçası** (b) — kareler fırçalanır; ölçütle ilgili cümle parçası **birebir** buluntu olarak çıkar. Uydurulmuş buluntu "plastik" çıkar (vitrine girmez); ilgisiz buluntu cetvelin ölçeğine oturmaz.
4. **Kıyas Tepsisi** (c) — her buluntu tepsinin "uyar" ya da "uymaz" gözüne konur; cetvel ışığı gözün doğru olup olmadığını **yalnız öğrenci karar verdikten sonra** gösterir. Uymayan buluntuyu dışarıda bırakan tepsi yan yatar.
5. **Sonuç Levhası** (ç; eleştiride b) — olumlu, olumsuz ya da "hem olumlu hem olumsuz" levhası dikilir; levha tepsiyle çelişirse devrilir.
6. **Sorgu Defteri** (T.O.6.23.a, T.Y.6.13.a; 4. temadan) — kazıdan önce sorgulanacak yön seçilir ve bir soru sorulur; cevap metinden ya da **Kamp Kitaplığı** kartından (kurmaca, doğrulanmış bilgi) bulunur.
7. **Restorasyon Masası** (T.O.6.23.c) — olumlu yargıya gerekçe yazılır; olumsuz yargıda kırık parça yerine **daha uygun bir alternatif** (davranış, örnek, görüş, başlık) yapılır ve neden tercih edildiği açıklanır.
8. **Başlık Tabelası** (T.O.6.23, 6. sınıf notu "başlığını") — tabela içerikle karşılaştırılır; uymuyorsa yeni tabela önerilir.
9. **Savunma Kartı, Sahte Buluntu, Kamp Panosu, Akşam Meydanı** (6. temadan; T.Y.6.12, T.K.6.16) — kampçılar bir karar üzerine tartışır; öğrenci önermesini dayanak ve kanıtla savunur, karşı sözlerdeki tutarsız/geçersiz "sahte buluntuyu" bulur, doğruyu kabul eder, yanlışı metinden kanıtla çürütür.
10. **Kamp Müzesi** — rapor/eleştiri/savunma rubrikle işaretlenir, Kamp Hocası onaylar; buluntu vitrine girer (yalnız görsel ödül; puan tablosu yok).

**Neden sekiz bitmiş oyunun kopyası değil:** Radyo'da ipucu **ses**le gelir, kanıt **pin**dir; Mesaj'da bağlantı ifadesi **çipi değiştirilip** anlam farkı gözlenir; Olay Zinciri'nde cevap **vagonlar arası** nedensel bağdır; Hikâye'de cevap **fenerle konak odaları arasında rota** ve anahtar dökümüdür; İki Anlamlı Dünya'da sözcük **yaka/adaya** gönderilir, **kuklalar** sanatı oynar, katkı **terazide** betimlenir; Kelime Dedektifi'nde cevap bilinmeyen sözcüğün **tanık ifadeleriyle çizilen eşkâli**dir; Yazarlar Kulübü'nde cevap **metnin kalıbıdır** (söküm, dizgi, katkı mührü); Gizli Mesaj'da cevap **şişedir** (bayrak, şamandıra, elek). Burada cevabın parçası **kazıdır**: hangi ölçüt cetvelinin seçildiği, hangi buluntuların birebir çıkarıldığı (uyan **ve** uymayan), kıyas tepsisinde hangi göze konduğu, sonuç levhasının tepsiden nasıl çıktığı, restorasyonda hangi alternatifin yapıldığı, tartışmada hangi sözün sahte buluntu olduğu ve neyle çürütüldüğü. Öğrenci yapı/yol adı seçmez, ana fikir bulmaz, neden-sonuç bağı kurmaz, sözcük anlamı aramaz, özet çıkarmaz, ses dinleyerek karar vermez. `radyo`, `pin`, `frekans`, `çip`, `mercek`, `vagon`, `kanca`, `fener`, `konak`, `kukla`, `yaka`, `terazi`, `eşkâl`, `söküm`, `dizgi`, `mühür`, `şişe`, `şamandıra`, `elek`, `jüri` araçları burada yoktur.

### Oyun araçları (HTML, dokunmatik, Android tablet SM-X810)
Bütün hedefler ≥48 CSS px; her sürüklemeye dokun-seç alternatifi (önce buluntuya, sonra tepsi gözüne dokun); yatay öncelik (2800×1752 doğal çözünürlük; 120 Hz zorunlu değil); kazı alanı solda (her zaman görünür), cetvel/tepsi/levha sağda; fırçalama tek parmakla ya da S Pen ile, ama "dokun ve göster" alternatifi her zaman var (motor güçlüğü fırçalamayı engellemez); ses ve müzik ayrı kapatılır, altyazı her zaman açık; animasyonlar atlanabilir (≤4 sn), hareket azaltma tercihine uyar; yazma ekran klavyesi ya da S Pen ile (el yazısı tanıma zorunlu değil); ses kaydı yalnız cihazda, isteğe bağlı; süre sayacı yok; çevrimdışı.

| Araç (`mechanic`) | Ne yapar | Ana bileşen |
|---|---|---|
| `olcut_cetveli` | **Ölçüt Cetveli.** Unsura uyan ölçütü seç/yaz (ahlak ilkesi, toplumsal kural, kural, uzmanlık kabulü). Cevap `dig.criterion` + "Ölçüt" adımı. | O22.a, Y11.a |
| `kazi_fircasi` | **Kazı Fırçası.** Ölçütle ilgili buluntuları birebir çıkar; uyan ve uymayan hepsi. Cevap `dig.finds`. | O22.b, Y11.b |
| `kiyas_tepsisi` | **Kıyas Tepsisi.** Her buluntuyu "uyar/uymaz" gözüne koy. Cevap `finds[].fit` + "Kıyas". | O22.c, Y11.c |
| `sonuc_levhasi` | **Sonuç Levhası.** Tepsiden yargı: olumlu / olumsuz / hem olumlu hem olumsuz. Cevap `dig.verdict` + "Yargı". | O22.ç, O23.b, Y13.b |
| `sorgu_defteri` | **Sorgu Defteri.** Sorgulanacak yönü ve soruyu seç/yaz; cevabı metinden ya da Kamp Kitaplığı kartından bul. Cevap `dig.query`. | O23.a, Y13.a |
| `restorasyon_masasi` | **Restorasyon Masası.** Olumluya gerekçe, olumsuza daha uygun alternatif + tercih nedeni. Cevap `dig.reason`/`dig.alternative`. | O23.c, Y13.c |
| `baslik_tabelasi` | **Başlık Tabelası.** Başlığı içerikle karşılaştır; gerekirse yeni tabela öner. Unsur `baslik`. | O23.a–c |
| `kazi_raporu` | **Kazı Raporu.** Ölçüt + kanıtlar + yargı içeren yazılı rapor (s. 98); rubrik + yetişkin onayı. | Y11 |
| `kamp_gazetesi` | **Kamp Gazetesi Eleştiri Köşesi.** Sorgu + yargı + gerekçe/alternatif içeren yapıcı eleştiri paragrafı (s. 110). | Y13 |
| `savunma_karti` | **Savunma Kartı.** Önerme + dayanak(lar) + metinden kanıt. Cevap `dig.debate.own`. | Y12.a, K16.a |
| `sahte_buluntu` | **Sahte Buluntu.** Karşı sözleri incele: doğru / tutarsız / geçersiz; tutarsızın neyle çeliştiğini göster. Cevap `dig.debate.claims`. | Y12.b, K16.b |
| `kamp_panosu` | **Kamp Panosu.** Kurmaca kampçıların yazılı iletilerine yanıt: doğruyu kabul, yanlışı kanıtla çürüt (yazılı etkileşim; gerçek mesajlaşma yok). | Y12 |
| `aksam_meydani` | **Akşam Meydanı.** Betikli sözlü tartışma turu: karşı görüş balon + seslendirme + altyazı; öğrencinin savunması/çürütmesi yerel kayıt; sayısal dereceleme ölçeği. | K16 |
| `sinav_sayfasi` | **Sınav sayfası** (yalnız L20): oyun dekoru, kazı, çırak yok. | hepsi |

### Etkileşim özelliği: kazı (`digCue` + `interaction.dig`)
Radyo'daki `audioCue`, Mesaj'daki `swapCue`, Olay Zinciri'ndeki `chainCue`, Hikâye'deki `routeCue`, İki Anlamlı Dünya'daki `stageCue`, Kelime Dedektifi'ndeki `sketchCue`, Yazarlar Kulübü'ndeki `frameCue`, Gizli Mesaj'daki `bottleCue` karşılığı:
- Her görevde `digCue` (dolu metin) zorunludur: cevabın neden kâğıt testinde değil **kazıda** bulunduğunu söyler (hangi cetvel alana oturur, hangi kare fırçalanınca hangi buluntu çıkar, tepsi neden yan yatar, levha neden devrilir, restorasyonda hangi parça değişir, hangi söz sahte buluntu çıkar; yanlışta ne olur: plastik buluntu vitrine girmez, ilgisiz buluntu cetvele oturmaz, tek yanlı tepsi devrilir, levha yıkılır).
- **Sınav dışındaki her görevde** etkileşim bir `dig` bloğu taşır ve bu blok **cevabın parçasıdır** (`validate.py` zorunlu tutar; görevde tek blok). Sınav (L20) sade ekrandır: `dig` yasaktır.
- Kazıdaki her özellik bir kodu ölçer: `criterion`/`finds`/`fit`/`verdict` T.O.6.22, T.Y.6.11, T.O.6.23, T.Y.6.13 görevlerinde; `query`, `reason`, `alternative` yalnız T.O.6.23/T.Y.6.13; `debate` yalnız T.Y.6.12/T.K.6.16 görevlerinde.

### Rastgele denemeyle ustalık yok
- Cevap = **seçim + kazı + gerekçe**; hepsi doğru olmadan görev "tamam" sayılmaz. Doğru ölçüt + uydurulmuş buluntu (`E_INVENT`), doğru buluntular + eksik uymayan buluntu (`E_ONESIDED`), doğru yargı + gerekçesiz (`E_NOREASON`) ustalık vermez.
- **Yargı kıyastan hesaplanır, tahmin edilemez:** bütün buluntular "uyar" → olumlu; hepsi "uymaz" → olumsuz; ikisi birden → hem olumlu hem olumsuz (`karma`, L3'ten). Betik `verdict` değerini `fit` değerlerinden yeniden hesaplar. Yargı adımı ancak tepsi doğruysa sayılır.
- **Her zaman olumsuz deme stratejisi işe yaramaz:** yargı açık olan her tam/birleşik seviyede en az bir olumlu ve en az bir olumsuz yargılı görev bulunur (betik denetler); L3'ten itibaren "hem olumlu hem olumsuz" (karma) yargı da açılır.
- **Buluntu birebirdir ve eksiksizdir:** her buluntu bir cümlenin (0 = başlık, 100+ = ikinci metin/kart) birebir alt dizgesidir; anahtar, ölçütle ilgili **bütün** buluntuları içerir (≥2; aynı cümle iki kez yok). Unsurun cümlesi ve bütün buluntu cümleleri `evidence.sentences` içindedir.
- **Unsur işaretlidir:** değerlendirilen unsur (`element`) görev kartında gösterilir; öğrenci ana/yardımcı düşünceyi bulmaz. Aynı metinde iki görev aynı unsuru aynı ölçütle soramaz.
- **Tartışmada sahte buluntu kanıtla gösterilir:** her tartışmada ≥3 söz, ≥1 doğru ve ≥1 kusurlu; doğru söz metinden **destek** (`support`) ile kabul edilir; tutarsız söz **neyle çeliştiği** (`clash`: aynı konuşmacının başka sözü ya da metindeki cümle) ve **çürütme** (`refute`: ≥6 sözcük + metinden kanıt) ile; geçersiz söz çürütme + kanıtla gösterilir. "Yanlış!" demek, kişiye yönelmek (`E_REFUTE`, `E_HARSH`) ustalık vermez.
- Seçim adımlarında en az 3 seçenek ("Ölçüt", "Tespit"); taze aşamalarda "Ölçüt" adımı `yazma` ya da ≥4 seçenekli `secim`tir. Her yanlış seçenek **belirli bir ölçüte, buluntuya, göze, levhaya ya da söze** uymaz (`why` onu adlandırır).
- Bağımsız, transfer ve vakada en az bir adım **açık uçludur** (`yazma` ya da `kayit`): gerekçe, alternatif, rapor, eleştiri, savunma ya da çürütme.
- Yardım azalır: cümle başlangıçları (`starters`) yalnız `model`, `guided`, `guided_faded`, `diagnostic`, `repair` görevlerinde; Kamp Kitaplığı kartı bilgi kaynağıdır (yardım değildir), her aşamada açılabilir.
- **Tekrar yok:** bağımsız, transfer, vaka ve sınav görevlerinin metni, ikinci metni ve metin **konusu** (`topic`) başka hiçbir görevde (önce ya da sonra) kullanılmaz. **Bölümler arası** (A/B/C) metin ve konu tekrarı **her aşamada** reddedilir; yalnız aynı bölüm içinde öğretim aşamaları (`model`, `guided`, `guided_faded`, `diagnostic`, `repair`) bilerek aynı metni/konuyu paylaşabilir. Aynı metin başka kimlikle kopyalanamaz (parmak izi, ilk cümle); aynı soru metni iki görevde olamaz.
- Yanlışta aynı seçenek tekrar seçtirilmez; önce hatanın nedeni (`feedback`) gösterilir, sonra aynı beceriden **farklı metinle** mini görev gelir. Ön test/ustalık ile seviye atlanabilir; bütün görevler zorunlu değildir; oturum 5–15 dk.
- Seviye ustalığı: bağımsız görev + farklı metindeki ikinci görev (transfer ya da vaka), yardımsız ve kanıtlı doğru.
- **Ürünler otomatik puanlanmaz:** öğrenci rubriği işaretler, **yetişkin (öğretmen/ebeveyn) onaylar**; eşdeğer doğru cevaplar kabul edilir; `answer`, `reason`, `alternative`, `refute` örnek doğru cevaptır. Sözlü üründe (`kayit`) her rubrik maddesi 1–3 sayısal derecelidir (s. 122).

### Olgu kalkanı ve yanlış bilgi kuralı
- `fiction: false` metinde `facts` boş olamaz; 3+ basamaklı her sayı/yıl bir `facts.claim` içinde doğrulanır; gerçek olgu ancak kesin ve yaygın biliniyorsa yazılır (ör. "Cumhuriyet 29 Ekim 1923'te ilan edildi."). Gerçek kişiye tırnaklı söz yakıştırılamaz; ünlü gerçek kişi adı uyarı verir (öğretmen kontrolü).
- **Kanıt olarak kullanılan her gerçek iddia doğrudur:** doğru (`dogru`) tartışma sözü metinden desteklenir; uzmanlık/kural ölçütü `basis` taşır (gerçek kabulse kaynağı; kurmaca kamp kuralıysa "kurmaca").
- **Yanlış bilgi örnekleri** (`misinfo` cümleleri, `tutarsiz`/`gecersiz` sözler) yalnız `fiction: true` metinlerde ve kurmaca kamp dünyasında, **zararsız** konulardadır (çadır sırası, pano süsü, kulüp oylaması, hayalî "mavi taşlar"…); **sağlık, beslenme, ilaç, güvenlik, trafik, doğa tehlikesi, dijital güvenlik** gibi çocuğun uygulayabileceği hiçbir konuda yanlış bilgi yazılmaz (betik anahtar sözcükle reddeder). Her yanlış bilgi, aynı metindeki ya da verilen Kamp Kitaplığı kartındaki bir cümleyle çürütülebilir olmalıdır (`refutedBy`).
- **Olumsuz ya da karma yargı ve kusurlu söz** hiçbir zaman gerçek bir kişiyi, ulusal sembolü (bayrak, İstiklâl Marşı), Atatürk'ü, Millî Mücadele'yi ya da tarihî bir olayı hedef almaz; 2. ve 6. temada değerlendirilen unsur kurmaca kişilerin davranışları ve kurmaca yazarların görüş/örnekleridir (betik denetler).

### Okumaya/yazmaya özgülük (Radyo Dedektifi'nin dinleme ikizlerinden fark)
| Kod | Radyo'daki ikiz (G06-03-19) | Burada okumaya/yazmaya/tartışmaya özgü olan |
|---|---|---|
| T.O.6.22, T.Y.6.11 | T.D.6.20 tam seviye; T.K.6.15 sözlü değerlendirme | metin görünür; buluntu **birebir** yazılı kanıt; yazılı rapor; sözlü değerlendirme yok |
| T.O.6.23, T.Y.6.13 | T.D.6.21 tam seviye; T.K.6.17 sözlü eleştiri | **başlık** eleştirisi burada (6. sınıf notu); sorgu cevabı metinden/karttan; yazılı eleştiri paragrafı; sözlü eleştiri yok |
| T.K.6.16, T.Y.6.12 | — (19 tartışma kodu taşımaz) | karşı görüş betiklidir, metne bağlıdır; öğrencinin sözlü ürünü yalnız tartışma; ses kanıtı (tonlama, duraklama) hiç kullanılmaz |
`validate.py`, öğrenciye görünen metinde dinleme araçlarını (dinle-, radyo, yayın, frekans, spiker, anons, pin, geri sar, podcast) reddeder ("dinleyici" serbest: 4. tema "etkin bir dinleyici olmak", s. 16); "ses kaydı/kaydet/mikrofon" yalnız T.K.6.16 görevlerinde serbesttir.

### Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Toprak kazar, sesli düşünür; öğrenci bir kritik adımı yapar: cetveli seçer, bir buluntuyu tepsiye koyar ya da bir sahte buluntuyu gösterir) → `guided` (adımlar adlı, başlangıçlar açık) → `guided_faded` (ipucu yalnız istenirse) → `diagnostic` (Kestirme ve Parıltı iki tepsi getirir, biri hatalı; öğrenci hatalı cetveli/buluntuyu/gözü/levhayı/çürütmeyi ve nedenini bulur, düzeltir) → `independent` (daha önce kullanılmamış metin ve konu, yardım yok; seçim ve gerekçe ayrı değerlendirilir) → `transfer` (başka bağlam ve tür: hikâye → kulüp yazısı, okuma metni → durum dosyası, yazılı tartışma → pano yazışması; yardım yok). Tam seviye, kodunun **açılmış** bütün bileşenlerini kapsar; seviyenin **odağı** farklıdır (§5).

**Birleşik seviye (L10, L16; 6 görev):** bu oyunun kendi kodlarını birleştirir (başka oyunun kodu yok); her kod için ≥1 `model`/`guided` ve ≥1 `independent`/`transfer`.

**Oyunlar arası atıf (yalnız defterde o becerinin sahibi olan oyuna, genel cümleyle; seviyenin ilk görevinde):** L3 → Olay Zinciri ("Metinde yardımcı düşünceleri kendin seçip çıkarmayı Olay Zinciri'nde çalışırsın; burada işaretli düşünceyi bir ölçüte göre değerlendirirsin."); L8 → Hikâye Dedektifi ("Bir metnin söylemeden anlattığını bulmayı Hikâye Dedektifi'nde çalışırsın; burada başlığın içeriğe uyup uymadığını eleştirirsin."); L12 → Yazarlar Kulübü ("Yazını tanık ve sayıyla kurmayı Yazarlar Kulübü'nde çalışırsın; burada önermeni dayanak ve kanıtla savunursun."). Başka oyun adı öğrenci metninde geçemez (betik reddeder).

**VAKA seviyeleri (5 görev):** hepsi `case`, hepsi yeni metin ve yeni konu, yardım yok; seviyenin vaka kodlarını karıştırır (her kod ≥1 görev); ≥1 açık uçlu ürün (L5, L11 `yazma`; L17 `yazma` ve `kayit`; L18 `yazma`).

**Onarım (L19, 6 görev, `repair`):** en sık hatalara hedefli (beğeniyle yargı, uydurma ve ilgisiz buluntu, tek yanlı tepsi, tepsiyle çelişen levha, gerekçesiz olumlu, alternatifsiz olumsuz, kırıcı eleştiri, sahte buluntuyu kaçırma, doğruyu reddetme, kanıtsız çürütme); altı kodun hepsi; yardım yalnız istenirse.

**Sınav (L20, 12 görev, `exam`):** oyun dekorundan arınmış sade ekran (kazı, kamp, çırak yok; metin numaralı cümlelerle); yardım yok; biçimler: kontrol listesi (tablo, s. 98), rapor yazma (s. 98), paragraf yazma ve açık uçlu soru (s. 110), metin tamamlama (s. 54), sayısal dereceleme ölçekli sözlü tartışma (s. 122), çoktan seçmeli; altı birincil kodun 20 bileşeni; ≥1 rapor, ≥1 eleştiri paragrafı, ≥1 yazılı savunma/çürütme, ≥1 sözlü kayıt; ≥4 farklı etkileşim türü.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Defterdeki birincil sahiplik bağlayıcıdır. Kanıt Avcısı T.O.6.22, T.O.6.23, T.K.6.16, T.Y.6.11, T.Y.6.12, T.Y.6.13'ün **tek** birincil sahibidir (19 dinleme/konuşma ikizleri T.D.6.20/6.21, T.K.6.15/6.17'yi kendi kodu olarak kullanır; 10 T.O.6.23'ü defterde ikincil tutar ama kendi SPEC §2.2'sinde kullanmaz).

| Oyun | Onun birincil alanı | Bu oyunla temas | Karar |
|---|---|---|---|
| 01 Kelime Dedektifi | T.O.6.5 bağlamdan sözcük; sözcüğü kaynaktan doğrulama | "kaynak güvenilir mi?" | Kelime Dedektifi kaynağın güvenilirliğini yalnız `E_SOURCE` kuralıyla kullanır (01 §4); burada güvenilirlik bir **görüşün/bilginin** ölçütüdür, sözcük anlamı değil. Kamp Kitaplığı kartı sözlük değildir; anlam tahmini, eşkâl, tanık turu yok. |
| 02 İki Anlamlı Dünya | T.O.6.19, T.O.6.20 | katkı ↔ değerlendirme | 02 sanatın katkısını **betimler**, iyi/kötü bulmaz (02 §4); burada yalnız **içerik** değerlendirilir; söz sanatı, mecaz, dil hiçbir zaman unsur değildir (dil 7. sınıf, s. 43). Terazi yok. |
| 03 Kelime Eşleştirme | T.Y.6.15 | yazılı ürün | Rubrikte söz varlığı/kelime seçimi yok. |
| 04 Deyimler Ülkesi | T.K.6.21/T.Y.6.16 | eleştiri dili | Örtük ifade, deyim yok; eleştiri açık ve yapıcıdır. |
| 05 Bilgelik Hazinesi | T.K.6.1/6.7/6.20 | sözlü tartışma | Söz sırası, açılış-kapanış kalıpları (T.K.6.1) puanlanmaz; atasözü kartı, doğaçlama yok. Tartışma turu betiklidir. |
| 06 Mesaj Dedektifi | T.O.6.6, T.K.6.22, T.Y.6.17, DYS.KY.6.3/6.4/6.8 | "-Abilir, oldukça, kısmen" | 06 §4: "-Abilir/oldukça/kısmen çip değil" — burada da çip değildir; DYS.KY.6.7 ifadeleri yalnız başlangıç, ölçülmez. Yüzey anlam sorusu, bağlantı ifadesi değiştir-gör, cümleyi aynı anlamla yeniden kurma yok. |
| 07 Olay Zinciri | T.O.6.8, T.O.6.13 | yardımcı düşünce, kanıt, "çünkü" | 07 §4: "Yardımcı düşünceyi **bulma** burada (07); değerlendirme/eleştiri, olumlu-olumsuz yargı yok." — simetrik: burada unsur işaretli, yalnız değerlendirilir; T.O.6.8 kullanılmaz (§2.2). Gerekçe bir **yargının dayanağıdır**, olaylar arası neden-sonuç bağı değildir; "neden-sonuç" adı geçmez. Vagon/kanca yok. L3'ün ilk görevi Olay Zinciri'ne atıf yapar. |
| 08 Görev Planlayıcısı | T.O.6.24, T.K.6.2/6.3/6.5/6.9/6.23 | "alternatif" | 08'de çözümüyle verilen probleme alternatif **çözümler** üretilip en uygunu seçilir; burada eleştirilen **unsura** tek, gerekçeli, daha uygun bir **öneri** yapılır (s. 43, 54); problem tanımı, plan, sunum yok. "alternatif çözüm" ifadesi kullanılmaz (betik reddeder). |
| 09 Gizli Mesaj | T.O.6.15/6.16/6.21, T.Y.6.10 | geçişin "uygun" olması | 09 §4: "Uygun/kopuk" 09'un akış ölçütüdür; burada metnin organizasyonu (bölümler, akış) değerlendirilmez (7. sınıf, s. 43). Özet, anahtar kelime, bölüm yok. |
| 10 Hikâye Dedektifi | T.O.6.1/6.3/6.4/6.9/6.25, T.K.6.10, T.Y.6.6 | başlık, kanıt | 10 §4: "Başlık eleştirisi … yok; T.O.6.23 kullanılmaz; 'başlık ≠ ana fikir' yalnız `E_TITLE`." — başlık **eleştirisi** burada (L8). Burada başlık içerikle karşılaştırılır; konu/ana fikir çıkarma, tahmin, strateji seçimi (eleştirel okuma yöntemi dahil) yok. L8'in ilk görevi Hikâye Dedektifi'ne atıf yapar. |
| 12 Yazarlar Kulübü | T.O.6.14/6.17/6.18, T.K.6.19, T.Y.6.3/6.14 | dayanak, örnek, tanık, sayı | 12 §4: "11 desteği **değerlendirir** (olumlu/olumsuz yargı, tartışma); burada yol **belirlenir**." — simetrik: burada desteğin/örneğin **geçerliliği ve ölçüte uyumu** değerlendirilir, yolun adı sorulmaz, kendi yazısında yol kullanma ölçülmez; T.O.6.18 kullanılmaz (§2.2). Defter yasak mekaniği: düşünceyi geliştirme yolu söküp kurma. L12'nin ilk görevi Yazarlar Kulübü'ne atıf yapar. |
| 13 Sözcük Şehri | T.O.6.7, T.Y.6.4 | görsel | Görsel/simge değerlendirilmez; kroki yok. |
| 14 Karakter Tasarımcısı | T.O.6.10/6.12, T.K.6.11, T.Y.6.7/6.9 | karakter özelliği; T.O.6.12 ön öğrenme | Karakter özelliği **bir ölçüte göre** değerlendirilir; iki karakteri karşılaştırma, yorum, bakış açısıyla yeniden yazma yok. |
| 15 Kim Kimdir? | T.O.6.11, T.K.6.12, T.Y.6.8 | "ölçüt" sözcüğü | Değerlendirme ölçütü ≠ sınıflandırma ölçütü; gruplama, grup adı, öznel/nesnel etiketi yok (betik reddeder). |
| 16 Kelime Fabrikası | DYS kök-ek | "-A göre, -Abilir" | Ek çözümlemesi yok; DYS ifadeleri yalnız başlangıç. |
| 17 Editör Masal | T.Y.6.18 yazım | yazılı ürün | Rubrik yazım ölçmez. |
| 18 Noktalama Polisi | T.Y.6.18 noktalama, T.O.6.2, T.K.6.8 | sözlü ürün | Rubrik noktalama, ses, tonlama, akıcılık ölçmez. |
| 19 Radyo Dedektifi | bütün T.D, T.K.6.4/6.13/6.14/6.15/6.17/6.24 | değerlendirme/eleştiri ikizleri | Ses kanıtı, pin, frekans, jüri masası yok (defter yasak mekaniği: dinleyici jürisi/eleştirmen masası ses döngüsü); sözlü değerlendirme/eleştiri ürünü yok, sözlü ürün yalnız tartışma; §3 "Okumaya/yazmaya özgülük". |
| 20 Hikâye Stüdyosu | T.Y.6.1/6.2/6.5/6.19, T.K.6.6/6.18 | yazma, 6. tema hazırlıklı konuşma | Taslak-gözden geçirme süreci, kurgu yazma, hazırlıklı konuşma planı yok; ürün tek dizgidir. |

**Yasak mekanikler (bu oyunda kullanılmaz):** düşünceyi geliştirme yolu söküp kurma, kalıp/söküm/dizgi/katkı mührü (12, defter); dinleyici jürisi/eleştirmen masası ses döngüsü, radyo/pin/frekans/ses kanıtı (19, defter); bağlantı ifadesi çipi değiştir-gör (06); vagon/kanca nedensellik zinciri, yardımcı düşünceyi bulma (07); görev planı, alternatif çözüm seçimi, sunum (08); şişe/bayrak/şamandıra/elek, özet, bölüm (09); fener rotası, konak, tahmin kapısı, strateji seçimi, konu/ana fikir çıkarımı (10); yaka/ada gönderme, kukla, sahne, etki terazisi (02); eşkâl, tanık turu, sözlük arşivi (01); yazıda sözcük seç-değiştir (03); örtük↔açık dönüştürme (04); atasözü kartı, doğaçlama (05); harita/kroki/simge okuma (13); karakter karşılaştırma tablosu, bakış açısıyla yeniden yazma (14); ölçüte göre gruplama ve adlandırma (15); kök-ek bandı (16); yazım/noktalama düzeltme, akıcılık ölçümü (17, 18); yazma süreci stüdyosu, hazırlıklı konuşma planı (20); metin türü sınıflandırma (defter `outOfScope`, s. 23).

## 5. Seviye listesi (21 seviye, 137 görev: 122 özgün + 15 MEB yuvası)
Tema sırası programın 6. sınıf tema sırasıdır (s. 90–125); her kod yalnız tablosunda bulunduğu temada **açılır ve ölçülür** (T.O.6.22 ve T.Y.6.11 → 2, T.O.6.23 ve T.Y.6.13 → 4, T.K.6.16 ve T.Y.6.12 → 6); 1., 3. ve 5. temalarda bu oyunun kodu yoktur, bu yüzden o temalara seviye konmadı. Birleşik seviyeler (L10, L16) ve büyük vaka (L18) açılmış kodları birleştirir. Açılışlar (betik denetler; özellikler, bileşenler, hata kodları ve tuzaklar dahil): unsur (öyküleyici: davranış, karakter, olay), ölçüt, buluntu L1; kıyas (`fit`) ve yargı L2; düşünce unsurları (görüş, ana düşünce, yardımcı düşünce, seçilen örnek) ve karma yargı L3; durum dosyası ve rapor L4; sorgu L6; gerekçe ve alternatif L7; başlık unsuru L8; eleştiri paragrafı L9; savunma (`own`) L12; tartışma sözleri (`claims`) ve pano yazışması L13; sözlü kayıt L14. **Bileşen kapsama kuralı:** bir tam seviye, kodunun yalnız o seviyede ya da önce **açılmış** bileşenlerini kapsamak zorundadır (ör. L1 T.O.6.22'nin a ve b'sini; c ve ç L2'de açılır; L12 T.Y.6.12'nin yalnız a'sını; b ve c L13'te açılır).

| L | Seviye | Kodlar (bileşen; odak) | Tür | Görev | Tema |
|---:|---|---|---|---:|---|
| 1 | Ölçüt Cetveli: Neye Göre Değerlendireceğim? | T.O.6.22 (a, b; öyküleyici unsurlar) | tam | 6 | 2 Bağımsızlık Yolu |
| 2 | Kıyas Tepsisi: Uyar mı, Uymaz mı? | T.O.6.22 (c, ç ağırlıklı) | tam | 6 | 2 |
| 3 | Görüş ve Örnek Kazısı | T.O.6.22 (a–ç; görüş, ana/yardımcı düşünce, seçilen örnek; karma yargı) | tam | 6 | 2 |
| 4 | Kazı Raporu: Değerlendirmeni Yaz | T.Y.6.11 (a–ç; durum dosyası, rapor) | tam | 6 | 2 |
| 5 | VAKA 1 — Bayram Hazırlığı Kazısı | T.O.6.22, T.Y.6.11 | vaka | 5 | 2 |
| 6 | Sorgu Defteri: Hangi Yönü Soracağım? | T.O.6.23 (a, b) | tam | 6 | 4 İletişim ve Sosyal İlişkiler |
| 7 | Restorasyon Masası: Gerekçe ya da Alternatif | T.O.6.23 (b, c ağırlıklı) | tam | 6 | 4 |
| 8 | Başlık Tabelası: Başlığı Eleştir | T.O.6.23 (a–c; başlık) | tam | 6 | 4 |
| 9 | Kamp Gazetesi: Eleştirini Yaz | T.Y.6.13 (a–c) | tam | 6 | 4 |
| 10 | Ölçütten Eleştiriye | T.O.6.22, T.O.6.23, T.Y.6.13 | birleşik | 6 | 4 (+2) |
| 11 | VAKA 2 — İletişim Haftası Kazısı | T.O.6.23, T.Y.6.13 | vaka | 5 | 4 |
| 12 | Savunma Kartı: Önerme, Dayanak, Kanıt | T.Y.6.12 (a) | tam | 6 | 6 Lider Ruhlar |
| 13 | Sahte Buluntu: Tutarsız ve Geçersiz | T.Y.6.12 (b, c ağırlıklı; pano yazışması) | tam | 6 | 6 |
| 14 | Akşam Meydanı: Sözlü Savunma | T.K.6.16 (a ağırlıklı; kayıt) | tam | 6 | 6 |
| 15 | Kabul Et, Çürüt | T.K.6.16 (b, c ağırlıklı) | tam | 6 | 6 |
| 16 | Ölçütlü Tartışma | T.K.6.16, T.Y.6.12, T.O.6.22 | birleşik | 6 | 6 (+2) |
| 17 | VAKA 3 — Kamp Pazarı Tartışması | T.K.6.16, T.Y.6.12 | vaka | 5 | 6 |
| 18 | VAKA 4 — Büyük Kazı Sergisi | altı kod | vaka | 5 | tekrar (2, 4, 6) |
| 19 | Onarım Kampı: Kestirme ile Parıltı'nın Buluntuları | altı kod | onarım | 6 | tekrar |
| 20 | Bağımsız Akademik Sınav | altı kod (20 bileşen) | sınav | 12 | sınav |
| 21 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | yuva | 15 | değerlendirme |

Notlar:
- 2. tema (s. 97; konular s. 16: Atatürk, Millî Mücadele, fedakârlık, kahramanlık, gazilik, şehitlik, millî egemenlik, millî kimlik, Cumhuriyet, İstiklâl Marşı, 29 Ekim, bayrak; değerler s. 96: adalet, özgürlük, vatanseverlik). Metinler bu değerleri **günümüzde yaşatan kurmaca kişilerin** hikâyeleri (törene hazırlanan sınıf, ekip için fedakârlık yapan çocuk, kurmaca bir gazi dedenin anlattıkları) ve kurmaca kulüp yazılarıdır; gerçek tarihî olgular yalnız `fiction: false` bilgi parçalarında, doğrulanmış olarak geçer ve hiçbir zaman olumsuz/karma yargının unsuru olmaz. Ölçütler: ahlak ilkesi (adalet, dürüstlük, fedakârlık), toplumsal kural (tören kuralları, saygı), kural (okul/kamp kuralı), uzmanlık kabulü. L1 öyküleyici unsurlar (≥4 görevde `E_TASTE`/`E_CRITERION` tuzağı); L2 kıyas (≥4 "Kıyas" adımı, ≥3 görevde `E_COMPARE`/`E_ONESIDED`); L3 düşünce unsurları (≥4 görev, ≥1 karma); L4 rapor (≥4 "Rapor" yazması, ≥2 durum dosyası). Ölçme s. 98: kontrol listesi (tablo) ve rapor.
- 4. tema (s. 109; iletişim, olumlu dil, saygı ve nezaket, etkin dinleyici, akran nezaketi, akran zorbalığı, iletişim araçları ve değişimi, çevrim içi iletişim; değerler s. 112: doğru ve güvenilir olmak, insan ilişkilerinde yapıcı olmak, nezaketli olmak; eğilim: eleştirel bakma). L6 sorgu (≥4 görev, ≥2 `E_QUERY`); L7 gerekçe ve alternatif (≥2 olumlu-gerekçe, ≥2 olumsuz-alternatif); L8 başlık (≥4 görevde unsur `baslik`); L9 eleştiri paragrafı (≥4 "Eleştiri" yazması, ≥2 `E_HARSH`). Akran zorbalığı konusu yalnız yumuşak, olumlu çözümlü metinlerle; çevrim içi iletişim metinleri gerçek uygulama/marka adı içermez. Ölçme s. 110: paragraf yazma, açık uçlu soru.
- 6. tema (s. 121; başarılı Türk sporcuları, bilim insanları, edebiyatçılar, sanatçılar, girişimciler; girişimcilik, meslekler, yaratıcılık; s. 16). Tartışmalar **kurmaca** kampçıların kararları üzerinedir (kamp pazarı tezgâhı, kulüp başkanı seçimi, buluş fuarı, birikim kumbarası); gerçek kişi tartışma sözünün ya da olumsuz yargının konusu olmaz; satın alma yok. L12 yazılı savunma (≥4 "Savunma" yazması); L13 sahte buluntu (≥4 tartışma görevi; seviyede ≥1 tutarsız ve ≥1 geçersiz söz; ≥1 pano yazışması); L14 sözlü savunma (≥4 "Savunma" kaydı); L15 kabul ve çürütme (≥4 görevde tartışma + "Çürütme" kaydı). Ölçme s. 122: sayısal dereceleme ölçeği; s. 54: paragraf yazma, metin tamamlama.
- Metin türleri (yalnız etiket): hikâye, masal, fabl, anı, günlük, mektup, okur mektubu, bilgi metni, makale, haber, blog yazısı, röportaj, duyuru, tanıtım yazısı, durum dosyası, pano yazışması, bilgi kartı (hepsi özgün).
- Toplam **122 özgün görev**; 150'ye zorlanmadı. Altı birincil kod üç temaya dağılır; üretim görevleri (rapor, eleştiri, savunma, kayıt) uzun ve yetişkin onaylıdır. Daha ince sürüm: §8.6.

**Görev kimlikleri** (bölümler paralel yazılır):
| Bölüm | Seviyeler | Görev | Metin (materyal) kimlikleri |
|---|---|---|---|
| A | L1–L7 | 001–041 (41) | K001–K099 |
| B | L8–L14 | 042–082 (41) | K100–K199 |
| C | L15–L20 | 083–122 (40) | K200–K299 |
| — | L21 | 123–137 (yazılmaz, yuva) | — |

Seviye → görev aralığı (betik denetler): L1 001–006 · L2 007–012 · L3 013–018 · L4 019–024 · L5 025–029 · L6 030–035 · L7 036–041 · L8 042–047 · L9 048–053 · L10 054–059 · L11 060–064 · L12 065–070 · L13 071–076 · L14 077–082 · L15 083–088 · L16 089–094 · L17 095–099 · L18 100–104 · L19 105–110 · L20 111–122.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.):
```json
{ "materials": [ ... ], "tasks": [ ... ] }
```

### Metin (materyal)
```json
{ "id": "K001", "kind": "hikâye|masal|fabl|anı|günlük|mektup|okur mektubu|bilgi metni|makale|haber|blog yazısı|röportaj|duyuru|tanıtım yazısı|durum dosyası|pano yazışması|bilgi kartı",
  "mode": "bilgilendirici|öyküleyici", "title": "başlık (cümle 0)", "theme": 2, "author": "kurmaca yazar/kaynak adı",
  "topic": "tören provası", "fiction": true,
  "facts": [ { "claim": "Cumhuriyet 29 Ekim 1923'te ilan edildi.", "basis": "6. sınıf düzeyinde yaygın bilgi; yazar denetimi" } ],
  "sentences": [ { "n": 1, "p": 1, "text": "…" } ],
  "misinfo": [ { "sentence": 4, "refutedBy": 2 } ] }
```
- 3–16 cümle, 25–240 kelime (hedef 40–200); **bilgi kartı** 2–6 cümle, 12–90 kelime ve yalnız ikinci metin (`material2`) olarak kullanılır. `p` paragraf (1'den, artan).
- `mode`: öyküleyici unsurlar (davranış, karakter) yalnız öyküleyici metinde ya da durum dosyasında; düşünce unsurları (görüş, ana/yardımcı düşünce, seçilen örnek) yalnız bilgilendirici metinde; olay ve başlık her ikisinde.
- **Durum dosyası** (T.Y.6.11 "olay, bilgi, durum") bir olaya/duruma ait 3–5 kısa karttır; **pano yazışması** 3–6 kurmaca iletidir; ikisinde de her kart/ileti bir paragraftır ve ilk cümlesi kaynağını söyler ("Kamp kurulu notu:", "Defne:").
- `topic` (metnin konusu, küçük harf) zorunlu; taze görevlerde konu başka hiçbir görevde yoktur; konu iki bölümde birden geçemez.
- `misinfo` (isteğe bağlı): metne bilerek konmuş yanlış/tutarsız bilgi cümleleri; yalnız `fiction: true`; her biri aynı metnin bir cümlesiyle (`refutedBy: n`) ya da bir bilgi kartıyla (`refutedBy: {"material": "K105", "sentence": 2}`) çürütülebilir; sağlık/güvenlik konusu, gerçek kişi, ulusal sembol içeremez.
- **Olgu kalkanı:** §3. Gerçek uygulama, marka, URL yok; bilinen edebî/halk metni dizesi reddedilir.
- 6. sınıfa uygun doğal Türkçe; yazım ve noktalama kusursuz; kurmaca Türkçe adlar; korku, şiddet yok.

### Görev
```json
{ "id": "007", "level": 2, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.O.6.22"], "components": ["T.O.6.22.c", "T.O.6.22.ç"],
  "skill": "Bir kahramanın davranışını seçilen ölçüte uyan ve uymayan kanıtlarla karşılaştırıp yargıya varma",
  "material": "K007", "material2": [],
  "digCue": "Cetvel 'adil olmak' ölçüsüyle alana yatar; üç kare fırçalanınca iki buluntu uyar gözüne, biri uymaz gözüne düşer; tepsi dengede durursa levha 'hem olumlu hem olumsuz' yazar…",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "olcut_cetveli|kazi_fircasi|kiyas_tepsisi|sonuc_levhasi|sorgu_defteri|restorasyon_masasi|baslik_tabelasi|kazi_raporu|kamp_gazetesi|savunma_karti|sahte_buluntu|kamp_panosu|aksam_meydani|sinav_sayfasi",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ … ], "dig": { … } },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür; üründe örnek doğru cevap)",
  "evidence": { "sentences": [2, 5], "quote": "metinden birebir kısa parça" },
  "rubric": ["yalnız yazma/kayıt görevlerinde 3–5 ölçüt"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_ONESIDED": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_ONESIDED": 2 },
  "help": "full|on_request|none",
  "dys": ["DYS.KY.6.7"],
  "source": "original" }
```
- `components`: yalnız görevin `outcomes` kodlarının harfleri; bileşen, açılış seviyesinden (§2.1) önce kullanılamaz.
- **Bileşen → zorunlu kanıt ve ürün türü**: §2.1 tablosu (betik denetler; sınav dışında kazı kanıtı + adlı adım, sınavda adlı adım + ürün türü).
- **Rubrik:** `yazma`/`kayit` içeren her görevde 3–5 madde. "Rapor" rubriği "ölçüt", "kanıt", "yargı"; "Eleştiri" rubriği "sorgu", "yargı", "gerekçe" ya da "alternatif" ve "yapıcı"; "Savunma" rubriği "önerme", "dayanak", "kanıt"; "Çürütme" rubriği "kabul", "çürütme", "kanıt"; "Ölçüt", "Gerekçe", "Alternatif" yazması rubriği "metinden" ölçütünü adıyla içerir. `kayit` görevinde her madde "(1–3)" sayısal derecelidir (s. 122). Hiçbir rubrik yazım, noktalama, bağlantı ifadesi, dil yapısı, söz varlığı, ses/tonlama, beden dili, yaratıcılık ölçmez. Otomatik puan iddiası yok; **yetişkin onayı** (ebeveyn paneli) zorunludur.
- **Gizlilik:** `yazma`/`kayit` görevinin `question` metni ürünün "cihazda" kaldığını söyler ("Yazın/kaydın yalnız bu cihazda kalır; istersen silebilirsin."). Kişisel bilgi (ad, okul, adres, kendi anısı) istenmez; tartışma konuları kişisel veri gerektirmez.
- `evidence` her görevde zorunlu: `sentences` (0 = başlık; `material2` listesinin ilk metni için `100 + n`), `quote` ilgili cümlenin/başlığın **birebir** alt dizgesi. Sınav dışında unsurun cümlesi ve bütün buluntu cümleleri `evidence.sentences` içindedir.
- Her yanlış seçeneğin/tuzağın bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır.
- **Onarım hiçbir zaman ileri seviyeyi göstermez:** `repair[e]` ≤ görevin seviyesi ve hedef bir **öğretim seviyesidir** (tam, birleşik ya da onarım; vaka/sınav/yuva değil). Hata kodu, varsayılan onarım seviyesinden (§6 tablo) önce kullanılamaz; bu yüzden varsayılan onarım her zaman görevin seviyesinde ya da öncesindedir. Varsayılandan farklı onarım seviyesi uyarı verir.
- Yardım: `model`, `guided` → `full`; `guided_faded`, `diagnostic`, `repair` → `on_request`; `independent`, `transfer`, `case`, `exam` → `none`.
- `diagnostic`: Kestirme ve Parıltı'nın iki tepsisi `interaction.shown.solutions` (`[{by, steps}]`) içinde; "hatalı cetvel/buluntu/göz/levha/çürütme + neden" seçimi `options` ile.
- `dys` (isteğe bağlı): yalnız DYS.KY.6.7 (2. tema seviyeleri: L1–L5, L10, L16, L19) ve DYS.DO.6.10/DYS.KY.6.6 (4. tema seviyeleri: L6–L11, L19); sınavda yok; `outcomes`'a girmez.
- Tam/birleşik seviyede en az 3 farklı metin. Yalnız ad/sayı/konu değiştirilmiş kopya görev yok; aynı metindeki görevler farklı unsuru ya da farklı ölçütü sorar.
- Başka oyunların alanları (`audioCue`, `broadcast`, `swapCue`, `functions`, `chainCue`, `relations`, `routeCue`, `meanings`, `strategies`, `ownLog`, `stageCue`, `senses`, `figures`, `sketchCue`, `clueKinds`, `frameCue`, `patterns`, `bottleCue`) ve blokları (`pin`, `mark`, `swap`, `hook`, `link`, `route`, `stage`, `sketch`, `frame`, `bottle`) reddedilir.

### Etkileşim (kanonik biçim)
Radyo Dedektifi §6 kanonik biçiminin aynısıdır; ortak blok farklıdır: Radyo'nun `pin`'i, Mesaj'ın `mark`/`swap`'ı, Olay Zinciri'nin `hook`/`link`'i, Hikâye'nin `route`'u, İki Anlamlı Dünya'nın `stage`'i, Kelime Dedektifi'nin `sketch`'i, Yazarlar Kulübü'nün `frame`'i, Gizli Mesaj'ın `bottle`'ı yerine **`dig`** (kazı — cevabın parçası). Saf kazı türü **`kazi`**. Sözlü ürün **`kayit`** (yerel; yalnız T.K.6.16, L14'ten).

**Ortak alanlar (her türde, iç içe adımlarda da)**
- `type` ∈ `secim | coklu_secim | kazi | siniflama | eslestirme | siralama | tablo | yazma | kayit | adimli`.
- `dig` (sınav dışında zorunlu, sınavda yasak; görevde tek kez — üst düzeyde ya da bir adımda):
  ```json
  { "element": { "kind": "davranis", "sentence": 3, "text": "Ece, provaya gelmeyen arkadaşının yerine de bayrağı taşıdı" },
    "criterion": { "source": "ahlak", "text": "Ekip için kendi rahatından vazgeçmek fedakârlıktır.", "basis": "evrensel ahlak ilkesi; s. 43 ölçüt örnekleri" },
    "finds": [ { "sentence": 3, "text": "yerine de bayrağı taşıdı", "fit": "uyar" },
               { "sentence": 5, "text": "kendi molasını provaya ayırdı", "fit": "uyar" },
               { "sentence": 7, "text": "herkese kendisini övmesini söyledi", "fit": "uymaz" } ],
    "verdict": "karma",
    "reason": "Ece arkadaşının yükünü üstlenip molasından vazgeçtiği için davranışı büyük ölçüde fedakârcadır.",
    "alternative": "Ece yaptığı iyiliği duyurmak yerine sessizce yardım etseydi davranışı tümüyle ölçüte uyardı.",
    "query": { "aspect": "görüş", "question": "Yazar 'herkes' derken kaç kişiden söz ediyor?", "answer": { "sentence": 4, "text": "üç arkadaşına sordu" } },
    "debate": { "claims": [ { "id": "c1", "by": "Kestirme", "text": "…", "status": "dogru", "support": { "sentence": 2, "text": "…" } },
                            { "id": "c2", "by": "Kestirme", "text": "…", "status": "tutarsiz", "clash": { "claim": "c1" },
                              "refute": { "text": "…", "evidence": { "sentence": 2, "text": "…" } } },
                            { "id": "c3", "by": "Parıltı", "text": "…", "status": "gecersiz", "refute": { "text": "…", "evidence": { "sentence": 5, "text": "…" } } } ],
                "own": { "claim": "Tezgâhta el yapımı ayraç satmalıyız.", "grounds": ["Ayraçların malzemesi kampta zaten var."], "evidence": [ { "sentence": 3, "text": "…" } ] } },
    "starters": ["… bakımından …", "Bu davranış oldukça …"],
    "play": "Cetvel alana yatar; iki buluntu yeşil göze, biri kırmızı göze düşer; levha iki renkli dikilir.",
    "traps": [ { "drop": 7, "error": "E_ONESIDED", "why": "7. cümledeki övünme ölçüte uymuyor; onu dışarıda bırakan tepsi yan yatar." } ] }
  ```
  - `element` `{kind, sentence, text}`: `kind` ∈ `davranis | karakter | olay | gorus | ana_dusunce | yardimci_dusunce | ornek | baslik`; `text` cümlenin birebir alt dizgesi (`baslik` → cümle 0, yalnız T.O.6.23/T.Y.6.13, L8'den). T.O.6.22, T.Y.6.11, T.O.6.23, T.Y.6.13 görevinde zorunlu.
  - `criterion` `{source, text, basis}`: `source` ∈ `ahlak | toplumsal | kural | uzmanlik`; `text` ≥5 sözcük; `basis` boş olamaz (kurmaca kuralsa "kurmaca" ile başlar). T.O.6.22/T.Y.6.11 görevinde ve yargı (`verdict`) taşıyan her görevde zorunlu.
  - `finds[]` `{sentence, text, fit?}`: ≥2, cümleler farklı, `text` birebir; `fit` ∈ `uyar | uymaz` (L2'den; `verdict` varsa her bulguda zorunlu).
  - `verdict` ∈ `olumlu | olumsuz | karma` (L2'den; `karma` L3'ten): `fit` değerlerinden hesaplanan değere eşittir.
  - `reason` (≥5 sözcük; olumlu/karma), `alternative` (≥5 sözcük, başlıkta 2–8 sözcüklük yeni başlık; olumsuz/karma): L7'den; T.O.6.23.c/T.Y.6.13.c görevinde yargıya göre zorunlu; kırıcı ifade içeremez; alternatif unsurun metniyle aynı olamaz.
  - `query` `{aspect, question, answer}`: L6'dan; yalnız T.O.6.23/T.Y.6.13; `question` "?" ile biter; `answer` `{sentence, text}` metnin ya da ilk ikinci metnin (bilgi kartı, 100+) birebir parçası.
  - `debate`: yalnız T.Y.6.12/T.K.6.16. `own` `{claim (≥4 sözcük), grounds (≥1, her biri ≥4 sözcük), evidence (≥1 birebir {sentence, text})}` L12'den. `claims[]` L13'ten: ≥3, `id` tekil, `by` kurmaca konuşmacı, `status` ∈ `dogru | tutarsiz | gecersiz`, ≥1 doğru ve ≥1 kusurlu; `dogru` → `support` birebir; `tutarsiz` → `clash` (`{claim: id}` başka söz ya da birebir `{sentence, text}`) + `refute`; `gecersiz` → `refute`; `refute` `{text (≥6 sözcük, kırıcı değil), evidence (birebir)}`. Kusurlu söz sağlık/güvenlik konusu, gerçek kişi ya da ulusal sembol içeremez.
  - `starters`: yalnız yardım alan aşamalarda (model, guided, guided_faded, diagnostic, repair).
  - Tuzak: tek bir alanı doğru cevaptan **farklı** bir alternatifle verir — `criterion` `{source, text}`, `element` `{kind, sentence}`, `find` `{sentence, text}` (anahtarda olmayan cümle; `E_INVENT` tuzağının metni o cümlede birebir **geçmez**), `drop` (anahtardaki bir buluntu cümlesi: dışarıda bırakılır), `fit` `{sentence, value}`, `verdict`, `query` (soru metni), `reason`, `alternative`, `status` `{claim, value}`, `refute` `{claim, text}`, `ground` (metin) — + `error`, `why`. `model` dışındaki aşamalarda en az bir kazı tuzağı.
- `shown` (isteğe bağlı): `solutions` (`[{by, steps}]`), `items`, `cards` (istek kartı, Kamp Kitaplığı kartı, karşı görüş balonu…).
- `label` (isteğe bağlı): adımın kısa adı (zorunlu adlar §2.1).
- Her `error` aşağıdaki tablodandır, görevin `feedback` ve `repair` alanında bulunur ve yanında `why` vardır.

**Türler** (Radyo/Mesaj/Olay Zinciri/Hikâye/İki Anlamlı Dünya/Kelime Dedektifi/Yazarlar Kulübü/Gizli Mesaj ile aynı kurallar)
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id, text, correct:true} \| {id, text, error, why} ]` | `secim` tam 1, `coklu_secim` en az 2 doğru; "Ölçüt", "Tespit" adımında ≥3 seçenek (taze aşamada "Ölçüt" ≥4) |
| `kazi` | `dig` | saf kazı görevi |
| `siniflama` / `eslestirme` | `items`, `slots`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar (kıyas tepsisi, söz → doğru/tutarsız/geçersiz) |
| `siralama` | `items`, `key: {order, discard}`, `traps` | yalnız rapor/savunma parçalarını (ölçüt → kanıt → yargı; önerme → dayanak → kanıt) dizme |
| `tablo` | `rows`, `cols`, `key: {row: {col: bool}}`, `traps: [{row, col, value, error, why}]` | her hücre dolu (kontrol listesi, s. 98) |
| `yazma` / `kayit` | `slots`, `answer`, `traps: [{pattern, error, why}]` | görevde `rubric` 3–5; `kayit` yerel, yalnız T.K.6.16, L14'ten |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; iç içe `adimli` yok; "Ölçüt" → "İnceleme" → "Kıyas" → "Yargı" → "Gerekçe"/"Alternatif"; "Sorgu" "Yargı"dan, "Tespit" "Çürütme"den önce |

**Örnek (`adimli` + `dig`, L2 rehberli, T.O.6.22)**
```json
{ "type": "adimli",
  "steps": [ { "type": "secim", "label": "Ölçüt",
               "options": [ {"id":"o1","text":"Ekip için kendi rahatından vazgeçmek fedakârlıktır.","correct":true},
                            {"id":"o2","text":"Hikâyenin kahramanı bana sevimli gelmeli.","error":"E_TASTE","why":"Beğenmek bir ölçüt değildir; başkası aynı davranışı beğenmeyebilir."},
                            {"id":"o3","text":"Tören 10.00'da başlamalıdır.","error":"E_CRITERION","why":"Saat kuralı Ece'nin davranışını değil, törenin düzenini ölçer."} ] },
             { "type": "siniflama", "label": "Kıyas",
               "items": [ {"id":"b3","text":"yerine de bayrağı taşıdı"}, {"id":"b5","text":"kendi molasını provaya ayırdı"}, {"id":"b7","text":"herkese kendisini övmesini söyledi"} ],
               "slots": [ {"id":"uyar","text":"ölçüte uyar"}, {"id":"uymaz","text":"ölçüte uymaz"} ],
               "key": {"b3":"uyar","b5":"uyar","b7":"uymaz"},
               "traps": [ {"item":"b7","slot":"uyar","error":"E_COMPARE","why":"Övülmek istemek, kendi rahatından vazgeçmek değildir."} ] },
             { "type": "secim", "label": "Yargı",
               "options": [ {"id":"v1","text":"hem olumlu hem olumsuz","correct":true},
                            {"id":"v2","text":"olumlu","error":"E_LEAP","why":"Tepside bir buluntu 'uymaz' gözünde; tümüyle olumlu levha devrilir."} ] } ],
  "dig": { "element": {"kind":"davranis","sentence":3,"text":"Ece, provaya gelmeyen arkadaşının yerine de bayrağı taşıdı"},
           "criterion": {"source":"ahlak","text":"Ekip için kendi rahatından vazgeçmek fedakârlıktır.","basis":"evrensel ahlak ilkesi; s. 43 ölçüt örnekleri"},
           "finds": [ {"sentence":3,"text":"yerine de bayrağı taşıdı","fit":"uyar"},
                      {"sentence":5,"text":"kendi molasını provaya ayırdı","fit":"uyar"},
                      {"sentence":7,"text":"herkese kendisini övmesini söyledi","fit":"uymaz"} ],
           "verdict": "karma",
           "starters": ["Fedakârlık bakımından …"],
           "play": "Cetvel alana yatar; iki buluntu yeşil göze, biri kırmızı göze düşer; levha iki renkli dikilir.",
           "traps": [ {"drop": 7, "error": "E_ONESIDED", "why": "Övünme cümlesini tepsiye koymayan, yargıyı yalnız işine gelen buluntuyla verir."} ] } }
```
(Örnekte `karma` L3'te açıldığı için gerçek L2 görevinde iki değerli yargı kullanılır; örnek biçimi gösterir.)

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım (= açılış) |
|---|---|---|
| E_CRITERION | unsura uymayan ölçüt seçme ya da ölçütsüz değerlendirme | 1 |
| E_TASTE | "hoşuma gitti/ilginç" gibi beğeniyi ölçüt sanma (Kestirme) | 1 |
| E_ELEMENT | istenen içerik unsuru yerine başka şeyi (yazarı, dili, başka kişiyi) değerlendirme | 1 |
| E_INVENT | metinde olmayan ya da çarpıtılmış buluntu (Kestirme) | 1 |
| E_IRRELEVANT | ölçütle ilgisiz buluntu toplama (Parıltı) | 1 |
| E_COMPARE | buluntuyu yanlış göze koyma (uyar ↔ uymaz) | 2 |
| E_ONESIDED | yalnız işine gelen buluntuyu toplayıp uymayanı görmezden gelme (Parıltı) | 2 |
| E_LEAP | tepsiyle çelişen ya da tek buluntudan genelleyen yargı (Kestirme) | 2 |
| E_REPORT | raporda ölçüt, kanıt ya da yargıdan birini yazmama | 4 |
| E_QUERY | sorgu sorusunun seçilen yönle ilgisiz, cevapsız ya da yüzeysel olması | 6 |
| E_HARSH | eleştiride/çürütmede kişiyi hedef alan, kırıcı ifade (Kestirme) | 6 |
| E_NOREASON | olumlu yargıya gerekçe vermeme ya da buluntuya dayanmayan gerekçe (Kestirme) | 7 |
| E_ALT | olumsuz yargıda alternatif önermeme ya da sorunu gidermeyen alternatif (Parıltı) | 7 |
| E_TITLE | başlığı içerikle karşılaştırmadan (ilginçlik, uzunluk) yargılama; içeriği yansıtmayan yeni başlık | 8 |
| E_GROUND | önermeyi dayanaksız, ilgisiz dayanakla ya da döngüsel ("doğru çünkü doğru") savunma | 12 |
| E_MISSFLAW | tutarsız/geçersiz sözü kabul etme (Parıltı) | 13 |
| E_FALSEFLAW | doğru sözü reddetme (Parıltı) | 13 |
| E_FLAWTYPE | sözün kusurunu yanlış yerde arama (çelişkiyi ya da eksik dayanağı yanlış gösterme) | 13 |
| E_REFUTE | çürütmeyi kanıtsız ("Yanlış!") ya da yalnız yargıyla yapma | 13 |

### Doğrulama ve birleştirme
- `python validate.py part-A.json [part-B.json …]` → 0 hata olmadan bölüm kabul edilmez; bölümler arası tekrar denetimi için bütün bölümler birlikte de çalıştırılır. Yazım sırasında `--partial` seviye toplam denetimlerini (görev sayısı, aşama sırası, bileşen kapsamı, açılış seviyesinde tanıtım, seviye odak kuralları, yargı dengesi, birleşik, vaka, onarım ve sınav kapsamı) atlar; kabul `--partial` olmadan yapılır.
- Betiğin ek kuralları: `digCue` her görevde; `dig` sınav dışı her görevde zorunlu (tek), sınavda yasak; kazı geçerliliği (unsur türü-metin türü uyumu ve birebirlik, ölçüt kaynağı ve dayanağı, buluntuların birebirliği ve tekilliği, yargının kıyastan hesaplanması, gerekçe/alternatif zorunluluğu ve kırıcı ifade yasağı, sorgu cevabının birebirliği, tartışma sözlerinin durumu, desteği, çelişkisi ve çürütmesi, savunmanın önerme-dayanak-kanıtı; tuzak farklılığı, `E_INVENT` tuzağının gerçekten metinde olmaması, `drop` tuzağının anahtardaki bir buluntu olması); özellik → kod; açılış sırası (özellikler, unsur türleri, bileşenler, hata kodları, tuzaklar); bileşen → zorunlu kanıt, adlı adım ve ürün türü; T.O.6.8, T.O.6.18 ve başka her kod reddedilir; `dys` yalnız izinli kod ve temada; yazma/kayıt/rubrik/gizlilik kuralları; `kayit` yalnız T.K.6.16 ve L14'ten; `starters` yalnız yardım alan aşamalarda; onarım seviyesi ≤ görev seviyesi ve öğretim seviyesi (varsayılandan farkı uyarı); görev kimliği seviye aralığında, metin kimliği bölüm aralığında; öğrenci metninde dinleme aracı, başka oyunun aracı, izinsiz oyun adı, ana/yardımcı düşünceyi bulduran soru, bağlantı ifadesi öğretimi, yazma süreci, gerçek ağ/sohbet, kişisel bilgi reddedilir; görev metninde kapsam dışı terim (7–8. sınıf dil/organizasyon/yazar değerlendirmesi, medya, ikna teknikleri, düşünceyi geliştirme yolları, metin yapısı ve paragraf türü, söz sanatı, deyim/atasözü, hikâye unsuru/olay örgüsü, neden-sonuç, özet/anahtar kelime/bölüm, metin türü sorusu, ölçüte göre gruplama, öznel/nesnel, strateji, sözlük, jüri, alternatif çözüm, inanç ölçütü) reddedilir; olgu kalkanı, yanlış bilgi kuralı (yalnız kurmaca, zararsız, çürütülebilir) ve olumsuz yargıda gerçek kişi/ulusal sembol yasağı; taze aşamalarda metin, ikinci metin ve konu tekeli; bölümler arası metin ve konu tekrarı her aşamada reddedilir; aynı metnin başka kimlikle kopyası, aynı soru metni ve aynı metinde aynı unsur + ölçüt tekrarı reddedilir; birleşik, vaka, onarım ve sınav kapsamı.
- `python build.py` → `tasks.json` + `LEVELS.md` + `LEVEL_LISTESI.md` + 15 `meb_slot` (L21, 123–137; `source: meb_pending`). Deneme için `--allow-missing`.

## 7. Durum
Plan = şartname. Görev metinleri, oyun kodu, görsel/ses (karşı görüş seslendirmesi dahil), SM-X810 dokunmatik ve mikrofon testi, öğretmen incelemesi ve öğrenci denemesi ayrı kanıt ister; yapılmadan "tamamlandı" denmez. Gerçek öğrenci doğrulaması yoktur. `validate.py` ve `build.py` yalnız depo dışında 2 görevlik örnekle sınandı.

## 8. Açık sorular (sahip kararı bekliyor; varsayılan uygulanır)
1. **Defterdeki T.O.6.8 ikincil kaydı** (s. 39). Varsayılan: kullanılmaz, betik reddeder; unsur işaretli verilir. Alternatif: yalnız b, yalnız L10'da "işaretli olmayan yardımcı düşünceyi kendin göster" (07'nin döngüsüne kayar, önerilmez).
2. **Defterdeki T.O.6.18 ikincil kaydı** (s. 41, yalnız tema 3, s. 103). Varsayılan: kullanılmaz; bu oyunun 3. temada seviyesi yok ve yol adlandırma 12'nin yasak mekaniği. Alternatif: 3. temaya tek bir birleşik seviye (desteğin içerikle ilişkisini değerlendirme, b) — 12 ile sınır bulanıklaşır.
3. **Ölçüt olarak "inançlar"** (s. 43 ortak açıklama). Varsayılan: oyunda kullanılmaz (çocuk güvenliği, aile değerlerine saygı, tarafsızlık); ahlak ilkesi, toplumsal kural, kural, uzmanlık kabulü yeterli. Alternatif: öğretmen sınıf içinde kendisi yürütür.
4. **Sözlü tartışma kaydı** (T.K.6.16). Varsayılan: yerel kayıt isteğe bağlı, yalnız cihazda, yetişkin dinleyip 1–3 dereceli rubriği onaylar (s. 122); mikrofon izni yoksa "sesli söyle, yetişkin dinlesin". Karşı görüşler betikli, kurmaca; açık sohbet ya da çevrim içi tartışma yok (s. 49 "çevrim içi ortamlarda" ifadesi uygulanmaz).
5. **Gerçek kişiler ve ulusal konular** (2. ve 6. tema). Varsayılan: gerçek kişi ve tarihî olgu yalnız `fiction: false` bilgi parçasında, doğrulanmış; olumsuz/karma yargının ve kusurlu tartışma sözünün konusu hiçbir zaman gerçek kişi, Atatürk, Millî Mücadele, bayrak, İstiklâl Marşı değildir (betik reddeder).
6. **Görev sayısı** 122 özgün (+15 yuva). Varsayılan: kabul. Daha ince sürüm: L6 ile L7 birleştirilip (sorgu + gerekçe/alternatif tek seviye) ve L17 vakası L18'e katılıp 111'e inilebilir.
7. **Karma yargı** ("olumlu ve/veya olumsuz", s. 43). Varsayılan: L3'ten "hem olumlu hem olumsuz" yargı; gerekçe ve alternatif birlikte (L7'den).
8. **Taze aşamada ölçüt.** Varsayılan: bağımsız/transfer/vaka/sınavda ölçüt yazılır ya da ≥4 karttan seçilir; yazılan eşdeğer ölçütü yetişkin kabul eder.
9. **Yazılı etkileşim** (T.Y.6.12). Varsayılan: kurmaca Kamp Panosu iletilerine yanıt; yanıt yalnız cihazda, kimseye gönderilmez.
10. **DYS etiketleri** (s. 8, 199). Varsayılan: yalnız `dys` etiketi ve başlangıç ifadeleri; ölçülmez, rubrikte yok.
