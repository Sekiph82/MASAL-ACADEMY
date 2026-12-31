# G06-03-08 — retired draft: written-reason review rubric

**Durum:** Kullanımdan kaldırılmış taslak. Hivebound reflection arayüzü artık serbest yazılı gerekçe istemiyor; mevcut seçenekli/eşleştirmeli yanıtları bu belgeyle puanlama. Öğrenci üzerinde denenmedi ve ortak müfredat sahibiyle onaylanmadı. İçerik yalnızca önceki arayüz kararının tarihçesi olarak tutuluyor; yeni seviye, yeni görev veya MEB sorusu değildir. Güncel ölçme kapsamı `../LEARNING_ASSESSMENT_MAP.md` içindedir.

## Kullanım sınırı

Bu bölüm önceki `sweet-start` serbest yazı prototipini tarif eder. Güncel oyun bu serbest yazı alanlarını ölçmüyor; bu rubrik current UI, learner report, G6 veya outcome decisions için geçerli değildir. Tarihsel metin korunur, uygulanmaz.

## Puanlama ilkesi

Her ölçütü 0–2 ver:

- **0 — yok / çelişkili:** ölçüt yanıtta yok, soruyla ilgisiz veya verilerle çelişiyor.
- **1 — kısmi:** doğru bir parçayı söylüyor fakat hedef, veri, kısıt veya karşılaştırma bağlantısını tamamlamıyor.
- **2 — açık ve tutarlı:** ilgili hedefi ve verilen bilgiyi doğru kullanıp kararını gerekçelendiriyor.

Dilbilgisi, yazım, uzunluk veya kullanılan eşdeğer Türkçe ifade tek başına puanı düşürmez. Bir doğru sonuç gerekçedeki matematiksel/kısıt hatasını telafi etmez. Boş metin “öğrenemedi” anlamına gelmez; yalnızca bu yazılı kanıtın sunulmadığını belirtir. Her yanıtta öğrenciye sunulan prompt sürümü, yardım durumu ve ölçüt puanları ayrı kaydedilir; ad, e-posta, okul veya başka kişisel veri eklenmez.

## A. Rota sonrası `sweet-start` planı

| Ölçüt | 0 | 1 | 2 |
|---|---|---|---|
| Hedef ve seçilen yol | Altı damla hedefi/yol yok veya çelişkili | Hedef ya da yol var, ikisi bağlanmıyor | Altı damla hedefi ve seçilen yakın/ayçiçeği yolu açık |
| Oyun içi kanıt | Sayaç/gözlem yok veya yanlış rota verisi | Genel toplamı söyler ama rota kanıtı belirsiz | Yakın rotada iki farklı yama veya ayçiçeği rotasında kendi sayaç verisini doğru belirtir |
| Kanıt-hedef bağı | Kanıtın hedefe katkısı açıklanmıyor | “Yardım etti” gibi bağ belirsiz | Seçilen yolun sayacının altı damla teslim hedefini nasıl desteklediğini söyler |
| Değerlendirme / alternatif | Sonuç veya sınırlama yok | Seçimini tekrarlar fakat sonucu değerlendirmez | Gözlemden sonra seçiminin işe yarayıp yaramadığını ve gerekirse başka yolu neden deneyeceğini belirtir |

Bu bölüm resmi `T.O.6.24`, `T.Y.6.17` veya `T.K.6.19` kabulü değildir. Kod-kazanım uyuşmazlığı ortak sahibi tarafından çözülmelidir.

## B. İlk yeni bağlam: 5 kart, yakın/uzak kutu

Veri: hedef 5 kart; her yakın kutu 2 kart; uzak kutu 5 kart.

| Ölçüt | 0 | 1 | 2 |
|---|---|---|---|
| Hedefi yorumlama | 5 kart hedefini atlar | 5’i söyler fakat iki seçeneğe bağlamaz | İki planın da aynı 5 kart hedefine ulaştığını belirtir |
| Kapasite hesabı | Hesap yok/yanlış | Bir kutu türünü doğru hesaplar | Yakın için `ceil(5/2)=3`, uzak için `5/5=1` ziyaret sonucunu doğru kurar |
| Plan karşılaştırması | Alternatif karşılaştırmıyor | İki sayıyı veriyor ama farkı yorumlamıyor | 3 ziyaret ile 1 ziyareti karşılaştırıp daha az olanı seçiyor |
| Gerekçe | Seçime neden vermiyor/yanlış neden | Kapasiteden söz ediyor fakat sonucu bağlamıyor | Uzak kutunun 5 kartı tek seferde taşımasının bir ziyareti ve seçimi nasıl açıkladığını belirtiyor |

## C. İkinci yeni bağlam: iki pano ve tek kullanımlı büyük kutu

Veri: iki pano, her biri 4 kart; küçük kutu 2; büyük kutu 5 ve yalnız bir panoda bir kez kullanılabilir.

| Ölçüt | 0 | 1 | 2 |
|---|---|---|---|
| İki hedefi kurma | Bir pano/hedef eksik veya yanlış | İki 4 kart hedefini söyler fakat ayrı ele almaz | Her panonun 4 kart istediğini açıkça ayrı hedefler olarak kullanır |
| Yalnız küçük kutu planı | Hesap yok/yanlış | Bir panonun hesabı doğru | Her pano için 2 ziyaret, toplam 4 ziyareti doğru hesaplar |
| Büyük kutu kısıtı | Bir kez kullanım/tek pano şartını yok sayar | Kısıtı söyler fakat diğer panoya bağlamaz | Büyük kutuyla bir panonun 4 kartını tek ziyarette, diğer panoyu iki küçük ziyarette tamamlar |
| Karşılaştırma ve gerekçe | Sonuç yok/çelişkili | 3/4 sayısını söyler ama kıyas eksik | 3 toplam ziyareti 4 ile karşılaştırıp karma planı kapasite ve tek kullanım kısıtına dayandırır |

## Hata sınıfları ve öğretmen notu

- **Hedef atlama:** problemde kaç ürün/hedef bulunduğunu yeniden ifade etmesini iste; hesabı hazır verme.
- **Kapasite/ziyaret karışıklığı:** her bir kutunun taşıdığı miktarı ve hedefi ayrı yazmasını iste; öğrenci yeni sayımı kendisi yapsın.
- **Kısıtı unutma:** tek kullanımlı büyük kutunun hangi hedefe gittiğini açıklamasını iste; çözümü söyleme.
- **Karşılaştırma eksik:** her planın toplam ziyaretini yan yana yazmasını iste; kararı öğrenci versin.
- **Gerekçe sonuçtan kopuk:** “hangi veri bu seçimi destekliyor?” diye sor; yeni görevde yardımı azalt.

Bu notlar araştırma görüşmesi önerisidir, oyunda uygulanmış onarım basamakları değildir. Öğretmen puanı, öğrenci yanıtı, puanlayıcılar arası tutarlılık ve tekrar/transfer performansı toplanana kadar rubriğin güvenilir olduğu söylenemez. Öz-denetim kutularını rubric puanı yerine kullanma.

## Kalibrasyon örnekleri (sentetik; öğrenci yanıtı değildir)

Bu örnekler yalnız mevcut üç promptun ölçütlerini aynı biçimde uygulamaya yardımcı olur. Gerçek öğrenci verisi, doğrulama örneklemi veya puanlayıcı uyumu kanıtı sayılmaz. Her satırdaki puan, yukarıdaki ölçüt sırasını izler.

### A. Rota planı

- **Örnek yanıt:** “Kısa yolu seçtim. İki ayrı yakın çiçeklikten topladığım damlalar kısa rota sayacını 2/2 yaptı; altı damlayı kovana götürüp teslim ettim. Bu yol hedefi karşıladı. Bir yama tükenirse başka yakın yama bulurum; bulamazsam ayçiçeği yolunu seçip onun sayacını takip ederim.”
- **Kalibrasyon:** `[2, 2, 2, 2]`. Yanıt kendi rota deneyimini ve teslim hedefini eşliyor, alternatif koşulunu da belirtiyor.
- **Sınır örneği:** “Altı damla topladım; kısa yol daha iyiydi.”
- **Kalibrasyon:** `[1, 1, 1, 0]`. Hedef ve yol adı geçiyor; ancak rota sayacı/iki farklı yama kanıtı, kapasite/teslim bağı ve gözleme dayalı değerlendirme yok. Oyun içinde gerçekten ayçiçeği seçilmişse yol ifadesiyle çelişme ayrıca not edilir.

### B. Beş kart, yakın ve uzak kutu

- **Örnek yanıt:** “Hedef beş kart. Yakın kutu ikişer taşıdığı için `ceil(5/2)=3` ziyaret gerekir; uzak kutu beşini bir defada taşır, yani bir ziyaret. Daha az ziyaret istediğim için uzak kutuyu seçiyorum; farkı kutu kapasitesi açıklıyor.”
- **Kalibrasyon:** `[2, 2, 2, 2]`.
- **Sınır örneği:** “Beş kart lazım; yakın kutu iki, uzak kutu beş kart taşıyor. Uzak kutu daha uzakta olduğu için onu seçiyorum.”
- **Kalibrasyon:** `[1, 0, 0, 0]`. Hedef ve kapasiteler anılmış, fakat ziyaret hesapları/karşılaştırması yapılmamış; mesafe gerekçesi kapasite planını açıklamıyor. Son seçim tek başına doğru hesap kanıtı değildir.

### C. İki pano ve tek kullanımlı büyük kutu

- **Örnek yanıt:** “İki panonun her biri dört kart ister. Yalnız iki kapasiteli küçük kutularla her panoya ikişer ziyaret gerekir; toplam dört. Beş kartlık büyük kutu yalnız bir kez kullanılabildiği için bir panonun dört kartını tek ziyarette taşırım; diğer pano iki küçük ziyaret ister. Toplam üç ziyaret, dört ziyaretten azdır.”
- **Kalibrasyon:** `[2, 2, 2, 2]`.
- **Sınır örneği:** “Büyük kutu beş kart taşır, o yüzden iki pano için iki ziyaret yeter.”
- **Kalibrasyon:** `[1, 0, 0, 0]`. İki pano olduğu görülüyor, fakat dört kartlık ayrı hedefler, küçük kutulu toplam, tek kullanım sınırı ve plan karşılaştırması doğru kurulmamış.

Bu sentetik örneklerdeki puan dağılımı rubriğin eşiğini, güvenilirliğini veya öğrenci başarısını belirlemez. Öğretmen/uzman mevcut ifadeleri ve alternatif eşdeğer yanıtları gözden geçirip ölçütleri düzeltmeden uygulama puanlamasına geçilmemelidir.

## G7 için henüz gerekli kanıt

1. Ortak müfredat sahibi güncel kazanım eşlemesini ve bu üç mevcut promptun kapsamını yazılı olarak onaylar.
2. Öğretmen/uzman, rubriği bu mevcut özgün promptlar üzerinde değerlendirir; eşdeğer yanıt örnekleri ve puanlayıcı tutarlılığı kaydedilir.
3. Oyuncu ilk hatadan sonra onarım alır; önceki cevap/feedback gizliyken gerçekten yeni, önceki oturumlarda gösterilmemiş ve yardım içermeyen görevi kendi yanıtıyla çözer.
4. Transfer yanıtı ve gerekçe metni ayrı kaydedilir; otomatik UI geçişi başarı/ustalık diye raporlanmaz.
5. Öğrenci/öğretmen, ekran okuyucu, Android Chrome ve gerçek SM-X810 kanıtları ayrı kanıt sınıflarında toplanır.

Bu şartlar yerine gelmeden G6/G7, öğrenci öğrenmesi veya resmi MEB ölçümü iddiası yoktur. Gerçek MEB maddeleri mevcut oyun görevlerine dahil edilmez; kaynak ve yeniden kullanım hakkı ayrı doğrulanmalıdır.
