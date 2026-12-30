# G06-05-10 Coğrafya Kâşifi: kalan leveller (plan, henüz yazılmadı)

Sahip kuralı 2026-12-31 (`docs/GOREV_HEDEFI.md`): oynanabilir farklı görev 20'yi geçtiği için yeni level yapılmaz; kalanlar burada bekler.
Level = birbirinden farklı, oynanabilir özgün görev.

## Sayım

| | Sayı |
|---|---|
| Yazılmış ve oynanabilir farklı görev | **110** (29 yer isteği + 81 iş görevi; 14 bölüm) |
| Aşağıda planlanan farklı görev | **55** (L16–L23) |
| Toplam özgün | **165** |
| MEB sorusu | 10 bağlı + 5 aday + 5 açık (ayrı sayılır; en az 15 ile 180) |
| Yazılmış tekrar görevi | 0 |

`LEVEL_PLAN.md` içindeki eski L15–L22 numaraları bir kayar: L15 kimliği bulut bölümüne verildi.

## Ortak kurallar (bütün planlanan leveller)

- Çıktı: SB.6.2.2. **a** = doğal ve beşerî özellikleri belirler; **b** = aralarındaki ilişkiyi belirler. İklim tipi adı öğretilmez.
- Cevap dünyada verilir: uçulan hat, inilen yer, çekilen fotoğraf, kurulan parça. “Kartı noktaya koy” yoktur.
- Yanlışta: önce neden gösterilir ve söylenir, doğru yer söylenmez; yedek görev ya da yeni numaralarla yeniden sorulur.
- Tekrar: aynı bölümde art arda, yeni yer / yön / durum; yardım azalır; atlama yok; 180'e farklı görevle ulaşıldığı için zorunlu dolgu değildir.
- Süre baskısı, can ve kayıp yok. Harita her görevde döner; numaralar karılır.
- Her görevin ölçütü `land.js` ölçüsünden hesaplanır ve birim testine girer; elle cevap yazılmaz.
- L19–L23 yeni bir arazide (w=2) oynanır: göl havzası, göl ovası, kuzey ve güney sıradağı, geçit, plato, çöküntü ovası.
- Yeni görsel gerekince codex-imagegen ve `masal-art-bible`; kaynak manifeste yazılır. Sesler `masal-sfx` tarifiyle.

## Hata kodları

Var olanlar: E_HEIGHT, E_SLOPE, E_WATER, E_FLOW, E_POP, E_EVIDENCE, E_ADAPT, E_IMPACT, E_CLIMATE.
Yeni önerilen: **E_WEATHER** (bir günün havasını yılların düzeni sanmak → L17), **E_FLOOD** (taşkında güvenli yeri yanlış seçmek → L21).

## L16 Sürünün yolu (7, bağımsız)

Çıktı: SB.6.2.2-b. Eylem: geçidi seç, Alaz'ı o hattan uçur; sürü arkandan yürür. Görsel/ses: sürü, kar yaması, kuru ot; çan, meleme.
MEB: bölüm sonunda SOS-3-18 (aday, doğrulanmadı).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| s1 | “Sürü yazın yaylaya çıkacak. Karlı geçitten geçemez.” | En yüksek noktası kar sınırının altındaki hat | Hat karlı sırttan geçti, sürü döndü (E_HEIGHT) | Kar sınırı ve geçit çifti |
| s2 | “Kuzular dik yerde yürüyemiyor.” | Boydan boya az eğimli hat | Dik parçada sürü durdu (E_SLOPE) | Dik parçanın yeri |
| s3 | “Yol uzun; sürü su içmeli.” | Akarsu boyunca giden hat | Kuru hatta sürü susuz kaldı (E_WATER) | Akarsu kolu |
| s4 | “Güz geldi; kışı ılık yerde geçirelim.” | Alçak ova (kışlak) | Yüksek düzlük kışın soğuk ve karlı (E_CLIMATE) | Kışlak yeri |
| s5 | “Yaz geldi; ovada ot kurudu.” | Yüksek düzlük (yayla) | Ova yazın kuru (E_CLIMATE) | Yayla yeri |
| s6 | “Bugün geçitte fırtına var, yarın açık olacak.” | Alt düzlükte bekle: inip konakla | Geçici hava olayında yol değiştirilmez, beklenir (E_WEATHER) | Olay: sis, sağanak, tipi |
| s7 | “Sürü pazara da uğrasın, tarlaya girmesin.” | Pazara varan, ekili ovanın kenarından geçen hat | Hat ekili alanı kesti (E_ADAPT) | Tarla ve pazar yeri |

## L17 Yıllar ne diyor (7, bağımsız)

Çıktı: SB.6.2.2-b. Eylem: direklerdeki uzun yıllar kaydını oku, seçtiğin yere in ve dik; yıllar geçer. Görsel/ses: kayıt direği, fidan, büyüme ve kuruma; rüzgâr, yağmur.
MEB: bölüm sonunda kavrama-sos-22 s.6 (aday).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| y1 | “Bugün iki yerde de yağmur var. Çay gibi bol yağış isteyen fidan nereye?” | Kayıtta çoğu yıl bol yağışlı yer | Bugünkü yağmura bakıldı (E_WEATHER) | Kayıt tablosu, yer çifti |
| y2 | “Buğday kurak yazı sever.” | Yazları çoğunlukla kurak düzlük | Yağışlı yamaçta başak çürür (E_CLIMATE) | Ürün: buğday, arpa, mercimek |
| y3 | “Bugün güneşli; ev için kar az alan yer.” | Kayıtta karı az alçak yer | Güneşli güne aldanıldı (E_WEATHER) | Mevsim ve ölçüt |
| y4 | “Zeytin don olan yerde kurur.” | Don kaydı az, alçak yamaç | Yüksek yerde don sık (E_HEIGHT) | Don kaydı |
| y5 | “Yel değirmeni için sürekli rüzgâr.” | Kayıtta rüzgârı yıl boyu esen sırt | Tek fırtınalı güne bakıldı (E_WEATHER) | Yön ve sırt |
| y6 | “Güneş tarlası açık günü çok yer ister.” | Kayıtta bulutsuz günü çok düzlük | Yağışlı yamaç seçildi (E_CLIMATE) | Kayıt tablosu |
| y7 | “İki komşu tartışıyor: ‘Bu yaz kurak geçti, iklim değişti.’ Kayda bak, fidanı dik.” | Uzun kayıtta yağışlı görünen yer | Tek yıl iklim sayıldı (E_WEATHER) | Sıra dışı yılın yeri |

## L18 Kışa dayanan köy (7, bağımsız)

Çıktı: SB.6.2.2-b. Eylem: yeri ölç, evin parçalarını (çatı, temel, duvar, konum) o yerin koşuluna göre tak; mevsim geçer, sonuç görünür. Görsel/ses: modüler ev parçaları (yeni 3B), kar, su; gıcırtı, damla.
MEB: bölüm sonunda SOS-3-03 (aday).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| e1 | “Yüksek düzlükte ev: kışın kar çok.” | Dik çatı, kalın duvar | Düz çatıda kar birikti (E_ADAPT) | Yükselti ve kar |
| e2 | “Akarsu kıyısında ev: ilkbaharda su kabarır.” | Kazık temel ya da yüksek taban | Su eve girdi (E_WATER) | Kıyı yeri |
| e3 | “Yağışlı yamaçta ev.” | Eğik çatı, sağlam set üstünde temel | Yamaçtan su ve toprak indi (E_SLOPE) | Eğim derecesi |
| e4 | “Kuru ovada serin kalan ev.” | Kalın duvar, küçük pencere | İnce duvarlı ev ısındı (E_CLIMATE) | Malzeme seçenekleri |
| e5 | “Rüzgârlı sırtın yanında ev.” | Sırtın rüzgâr almayan yanı | Açık sırtta çatı uçtu (E_CLIMATE) | Rüzgâr yönü |
| e6 | “Karlı dağ eteğinde köy.” | Dik yamaç altından uzak düzlük | Kar kütlesi yolu kapattı (E_SLOPE) | Yamaç yeri |
| e7 | “Elimizde yakında taş ya da ağaç var; hangisiyle?” | Yerde bol bulunan malzeme (ormanda ahşap, kayalıkta taş) | Uzaktan malzeme taşınamadı (E_ADAPT) | Çevredeki kaynak |

## L19 Kanıt fotoğrafı (7, bağımsız, yeni arazi)

Çıktı: SB.6.2.2-a. Eylem: istenen kanıtı gösteren yöne ve yüksekliğe uç, fotoğraf çek. Ölçüt: hedef kadrajda ve ayırt edici belirti görünür. Görsel/ses: vizör çerçevesi, albüm; deklanşör.
MEB: bölüm sonunda kavrama-sos-21 s.11 (aday).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| f1 | “Buranın plato olduğunu gösteren fotoğraf.” | Yüksek düzlük ve yarılmış vadi aynı karede | Yalnız düzlük göründü; ovadan ayrılmaz (E_HEIGHT) | Plato yeri |
| f2 | “Delta ovası olduğunu kanıtla.” | Akarsu ağzı, deniz ya da göl ve birikinti düzlüğü | Akarsu ağzı kadrajda yok (E_WATER) | Kıyı |
| f3 | “Vadiyi göster.” | İki yanda yamaç, ortada akarsu; akış boyunca bakış | Yandan bakışta çukur görünmedi (E_EVIDENCE) | Vadi |
| f4 | “Dağın dik olduğunu göster.” | Yandan, yamaç çizgisi görünen kare | Tepeden bakışta eğim okunmaz (E_SLOPE) | Bakış yönü |
| f5 | “Göl kıyısında yerleşmenin neden orada olduğunu çek.” | Ev, su ve ekili düz alan birlikte | Yalnız evler: neden görünmüyor (E_EVIDENCE) | Köy yeri |
| f6 | “İnsanın doğayı değiştirdiği bir yer çek.” | Baraj, sedde ya da taraça karede | Doğal şekil çekildi (E_IMPACT) | Yapı türü |
| f7 | “Çöküntü ovasını göster.” | İki yanda yükselen dağ ve aradaki düz taban | Tek yan göründü (E_EVIDENCE) | Ova ucu |

## L20 Gece ışıkları (7, bağımsız, yeni arazi)

Çıktı: SB.6.2.2-b. Eylem: gece uç, ışığın az ya da çok olduğu yeri gör; nedeni gösteren yere in. Görsel/ses: gece gökyüzü, pencere ışıkları; gece sesleri.
MEB: bölüm sonunda bursluluk-2024 s.12 (bağlı; bu bölümde yeniden ölçüm).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| g1 | “Güneyde ışık yok denecek kadar az. Neden?” | Dik ve yüksek sıradağa in | Düz ovaya inildi; orada ışık çok (E_POP) | Seyrek bölge |
| g2 | “Göl ovası parıl parıl. Neden?” | Düz, alçak, sulanabilen ovaya in | Işığın az olduğu yere inildi (E_POP) | Yoğun bölge |
| g3 | “Kıyıda bir ışık kümesi var.” | Limana uygun girintiye in | Açık dik kıyı seçildi (E_WATER) | Kıyı yeri |
| g4 | “Yüksek düz yer var ama ışık az.” | Soğuk yüksek platoya in | Neden yalnız eğim sanıldı (E_HEIGHT) | Plato |
| g5 | “Geçitte tek sıra ışık uzanıyor.” | Geçidin yolu boyunca uç ve in | Ulaşımın etkisi görülmedi (E_POP) | Geçit |
| g6 | “Bir köyün ışıkları yıllar içinde azaldı; insanlar nereye gitti?” | İş ve ulaşımın olduğu ovaya uç | Göç dağa doğru sanıldı (E_POP) | Köy ve kent |
| g7 | “Maden açılınca dağda yeni ışıklar yandı.” | Maden yerine in: yer şekli zor ama iş var | Nüfus yalnız yer şekline bağlandı (E_POP) | Ekonomik neden |

## L21 Su yükselmeden (7, aktarma, yeni arazi)

Çıktı: SB.6.2.2-b. Eylem: akarsuyu yukarı uçup su altında kalacak köyü bul; güvenli yere kaçış hattını kendin çiz. Su yalnız denetimde yükselir. Görsel/ses: yükselen su, köprü; akarsu uğultusu.
MEB: bölüm sonunda kavrama-sos-23 s.5 (aday).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| t1 | “Yağmur yukarıda başladı. Hangi köy risk altında?” | Akarsu kıyısındaki en alçak köyden hat çizmeye başla | Yüksekteki köy seçildi (E_FLOW) | Köylerin yeri |
| t2 | “Köylüleri güvene çıkar.” | Köyden yüksek, az eğimli yere hat | Uç nokta hâlâ suya yakın alçakta (E_FLOOD) | Güvenli tepe |
| t3 | “Yaşlılar dik yokuş çıkamaz.” | Boydan boya az eğimli, yükselen hat | Hat dik yamaca çıktı (E_SLOPE) | Yamaç |
| t4 | “Köprü su altında kalacak.” | Köyün kendi kıyısında kalan hat | Hat akarsudan karşıya geçti (E_FLOOD) | Kıyı yönü |
| t5 | “Aşağıdaki köye de haber ver.” | Akış yönünde sıradaki köy | Akış ters okundu (E_FLOW) | Kol ve akış |
| t6 | “Yeni okul nereye yapılsın?” | Taşkın düzlüğü dışında, az eğimli yer | Kıyıdaki düzlük seçildi (E_FLOOD) | Aday yerler |
| t7 | “Seli azaltacak yapı?” | Köyün yukarısında sedde ya da ağaçlandırma yerine in | Yapı köyün aşağısına kondu (E_IMPACT) | Yapı ve yer |

## L22 Büyük sefer (7, aktarma, yeni arazi)

Çıktı: SB.6.2.2-a,b. Eylem: zincir görev; yol çiz, sürüyü götür, fotoğrafla kanıtla. Her adım ayrı denetlenir. Görsel/ses: kervan, albüm, sefer defteri.
MEB: bölüm sonunda bursluluk-2023 s.12 (bağlı; yeniden ölçüm).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| b1 | “Göl ovasından platoya yol aç ve plato olduğunu çek.” | Az eğimli hat + yüksek düzlük fotoğrafı | Hat dik ya da foto kanıtsız (E_SLOPE, E_EVIDENCE) | Uç yerler |
| b2 | “Tahılı yetiştiği yerden limana götür.” | Doğru ova + girintili kıyı + geçilebilir hat | Yanlış kaynak ya da liman (E_ADAPT) | Ürün |
| b3 | “Sürüyü yaylaya çıkar, yol boyunda suyu göster.” | Yüksek düzlük hattı + akarsu fotoğrafı | Susuz hat (E_WATER) | Yayla |
| b4 | “Yeni köy kur ve neden orası olduğunu çek.” | Düz, sulu, taşkın dışı yer + üç belirti karede | Tek belirti (E_EVIDENCE) | Köy isteği |
| b5 | “Dağın iki yanını bağla.” | Tünel yeri: sırtın en dar ve ağızları az eğimli noktası | Zirveye yol çizildi (E_ADAPT) | Sırt |
| b6 | “Baraj kurulacak; göl altında ne kalacak, göster.” | Baraj gerisindeki alçak tabanın fotoğrafı | Barajın önü çekildi (E_IMPACT) | Baraj yeri |
| b7 | “Kurak yanda tarla istiyorlar.” | Sudan kanal hattı, yokuş aşağı | Kanal yokuş yukarı çizildi (E_FLOW) | Kaynak ve tarla |

## L23 Kâşif sınavı (6, sınav, ipucu yok)

Çıktı: SB.6.2.2-a,b. Eylem: karışık uçuş ve kurma; sonunda gerekçe seçimi (aynı yer için üç gerekçe, biri ölçüme uyar). Yardım ve numara ipucu yok.
Görsel/ses: sefer defteri, mühür. MEB: sınav sonunda ayrı MEB istasyonu (bağlı sorulardan yanlış yapılan bölümlere yönlendirme).

| Görev | Örnek istek | Doğru cevap / ölçüt | Yanlış nedeni (kod) | Tekrarda değişen |
|---|---|---|---|---|
| x1 | “Pirinç ekilecek yeri bul ve gerekçeni seç.” | Akarsu ağzındaki düzlük + “su ve düz toprak” | Yalnız “düz” gerekçesi yetmez (E_EVIDENCE) | Kıyı |
| x2 | “Kayak evi kur ve gerekçeni seç.” | Yüksek, eğimli, karı uzun süren yer | Alçak yerde kar tutmaz (E_HEIGHT) | Dağ |
| x3 | “Demir yolu aç.” | Vadi ve ova boyunca az eğimli hat | Sırttan geçti (E_SLOPE) | Uçlar |
| x4 | “Burada neden az insan yaşıyor?” | Neden olan yere in + gerekçe | Neden ile sonuç karıştı (E_POP) | Bölge |
| x5 | “Bahçeye yağmur, harmana kuruluk.” | Rüzgâra bakan yamaç ve sırt ardı | Sırtın yanı karıştı (E_CLIMATE) | Rüzgâr yönü |
| x6 | “Bu yapının iyi ve kötü yanını göster.” | İki ayrı yerin fotoğrafı: yarar gören ve zarar gören | Yalnız yarar gösterildi (E_IMPACT) | Yapı |

## MEB sorularının yeri

- Durak yalnız bitmiş bölümlerin sorularını sorar; yanlışta ilgili bölüme yönlendirir ve sonra farklı soruyla yeniden ölçer.
- Bağlı 10 soru ve 5 adayın eşlemesi: `MEB_ESLEME_ONERI.md`. Adayların cevap anahtarı, sayfası, kapsamı ve kullanım hakkı **doğrulanmadı**.
- 15'ten 20'ye kalan 5 soru **açık**: kaynak ve hak doğrulanmadan eklenmez.
- Özgün görevler MEB sorusu diye etiketlenmez.

## Yapmadan önce gerekenler

- Üçüncü arazi (w=2) üretimi ve ölçü testleri; kar sınırı ve taşkın düzeyi kuralı `land.js` içinde tek yerde.
- Her level için öğretmen incelemesi ve öğrenci denemesi (bugüne kadar yapılmadı).
- Kalite kapısı aynı: 75 puan, her alan en az 3, önemli hata yok.
