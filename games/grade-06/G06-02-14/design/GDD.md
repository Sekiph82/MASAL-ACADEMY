# Renk Laboratuvarı (G06-02-14) — kısa oyun tasarımı

Kaynak oyun: Pip & Pigment (Linus, MIT, commit e1e594f). Koşu, boya dünyası, hareket ve ses kalır. Kahraman, hikâye, ad ve ana karar bizimdir.

## Dünya ve kahraman
Renk Vadisi'nde gündüz her yer boya gibi parlar. Yol, güneş almayan **Karanlık Geçitler**le kesilir. **Pırıl**, beyaz tüylü, yeşil pelerinli genç bir cırboğadır; fener taşır. Vadinin öbür ucundaki ışık şenliğine gidiyor. Silah, düşman, can ve ceza yok.

## Ana hareket
Koş → geçitte dur → ışığı düşün → **zıpla** ya da kur → feneri yak → sonucu gör.

**Tek kural:** Bir yüzeyi, bize geri gönderdiği ışıkla görürüz. Gelen ışığı tümüyle soğuran yüzey siyah görünür.

**Yol geçidi (her bölümde en az bir tane):** Cevap tablo doldurmak değil, geçişin kendisidir. Öğrenci Pırıl'ı sıra sıra zıplatır. Her dokunuşta fener yanar: taş isteneni yapıyorsa tutar, yapmıyorsa yumuşakça çöker, Pırıl geri süzülür ve neden açıklanır. Düşme, can, süre yoktur. Zıplama arasında fener söner, sıradaki taşların karanlıktaki görünüşü önceden görülmez. Ekrandaki renk = yüzeyin yansıttığı × gelen ışık.

## Geçit türleri
| Tür | Öğrencinin yaptığı | Çıktı |
|---|---|---|
| Yol | Verilen fenerde her sırada ışığı geri gönderen taşa zıplar | FB.6.4.6 |
| Notlu yol (bağımsız) | Fener rengini gece notundan bulur, sonra zıplayarak geçer | FB.6.4.6 |
| Gizlen-görün yolu (transfer) | Fener her sırada değişir; kimi sırada Pırıl'ı gizleyen, kimi sırada gösteren taşa zıplar (Masalcı Baykuş bakar) | FB.6.4.6 |
| Fener seçimi | Bütün taşları gösteren ya da yalnız bir rengi karanlıkta bırakan feneri bulur | FB.6.4.6 |
| Taş ustası | Bir taşın hangi ışığı yansıtıp soğuracağını kurar; bağımsız bölümde iki fenerdeki görünüşünden çıkarır | FB.6.4.4, 6.4.6 |
| Prizma köprüsü ve kalaslar | Bütün kalasları ya da yalnız bir rengi yakan feneri bulur | FB.6.4.5 |
| Buz | Hangi örtünün altındaki buzun en çok, en az ya da orta derecede eriyeceğini bilir | FB.6.4.4 |
| Gece notu (ters) | İki taşın görünüşünden yanan feneri çıkarır | FB.6.4.6 |
| Adı silinmiş taş (ters) | İki fenerdeki görünüşünden taşın rengini çıkarır | FB.6.4.6 |
| Tabela (transfer) | Her ok için yazılan isteğe (kapkara, kaybolsun, kendi rengi) uyan feneri seçer | FB.6.4.6 |

**Ezber yol kalmasın:** ters sorularda kanıt üç kalıptan eşit olasılıkla gelir (ikisi de siyah, biri görünür biri siyah, ikisi de görünür). Böylece "adı geçmeyen rengi seç", "adı geçen rengi seç", "hep beyaz" ve sabit düğme yolları soru başına %35'i geçmez (dört seçenekte şans %25; test: 1000 tohum). Rehberli bölümün cevapları tohuma ve tekrar oynamaya göre değişir. Doğru cevaplar kodda ışık modelinden hesaplanır.

Baykuş korkutucu değildir: gördüğü herkese çok uzun masallar anlatır, Pırıl ise şenliğe geç kalmak istemez.

Gizlen-görün geçitlerinde Pırıl bütün renkleri soğuran **kara kukuletalı pelerin** giyer: ışığı soğuran taşta taştan ayırt edilemez, yansıtan taşta koyu bir şekil olarak görünür (beyaz tüy tek başına gizlenemez). Taşa konunca Pırıl pelerinin altında büzülür (kulaklar yatık), silueti taşın çizgisinin içinde kalır; ayrılırken doğrulur. Pelerinli geçitte yanlış taş çökmez; Pırıl üstünde kalır. Tabela ve gizlen-görün ilk kez 2. bölümde, azalan yardımla denenir.

## Akış (yaklaşık 7–9 dakika, 16 geçit; aynı türden iki geçit art arda gelmez)
1. **Işık geri dönerse görünür** (örnek): beyaz ışıkta yol, taş ustası, kırmızı ışıkta yol; adım adım anlatım.
2. **Fenerin sırları** (rehberli): fener, yol, prizma, buz, gizlen-görün yolu, tabela (6 geçit). Üç ipucu. Kalas geçidi akıştan çıkarıldı; tek renkli ışık ve beyaz ışığın bileşenleri prizma geçidinde sorulur.
3. **Işık yanmadan bil** (bağımsız): notlu yol, gece notu, adı silinmiş taş, ters taş ustası. Tek ipucu. Bir turda 4 geçidin en az 3'ü ilk denemede geçilmeli.
4. **Yeni durumlar** (transfer): tabelalar, gizlen-görün yolu, renkli ışıkta buz. Üçü de ilk denemede; bu kural bölümün açılış kartında söylenir.

Tur tutmazsa açıklamadan sonra yeni verili geçitlerle yeni tur açılır ya da "Tekrar çalış" seçilir. Ceza, can ve süre yoktur.

## Amaç ve final
Her geçilen geçit bir **şenlik feneri** yakar (sol üstte sayılır). Koşuda yakılan çiçekler de kendi ışık renginde bu fenerlere katılır. Kırmızı, yeşil ve mavi fenerde birer çiçek yakılırsa şenlikte havai fişek açar; yakılmazsa hiçbir şey kaybedilmez. Oyunun sonunda fenerler yolun üstünde asılı görünür ve Pırıl şenlikte zıplar.

"Tekrar çalış" hatanın konusunun öğretildiği bölüme gider: taş ustası hataları 1., tabela ve pelerin hataları 2. bölüme.

## Yanlış karar
Yolda taş yumuşakça çöker, Pırıl son tuttuğu taşa süzülür. Öbür geçitlerde Pırıl geçidin önünde bekler. Neden, çizimle ve sözle yandaki kartta gösterilir; kart sahnedeki kanıtı örtmez. Örnek ve rehberli bölümlerde yalnız yanlış sıranın taşları karışır, geçilen sıralar korunur. Bağımsız ve transfer bölümlerinde aynı konudan farklı verili yeni bir geçit gelir.

## Bilimsel sınırlar
- Taşların boyası tek rengi yansıtacak biçimde idealleştirildi. Oyun bunu söyler: gerçek boyalar biraz başka ışık da yansıtır.
- Boya karıştırmak ile ışık karıştırmak ayrı şeylerdir; oyunda boya karıştırılmaz.
- Sarı, camgöbeği ve eflatun yalnız taş ustasındaki yanlış sonucu göstermek için geçer, sorulmaz. Ters taş ustasında sorunun metni taşın tek renkli ya da beyaz olduğunu söyler.
- Buz geçidinde örtüler aynı kumaş, aynı kalınlık ve aynı ışıktadır; yalnız renkleri farklıdır.

## Rahatlık
Süre yok. Koşu bölümünde toplanan ışık tohumları yalnız süstür, kaçırılınca bir şey olmaz. Renk adları yazılıdır; oyun yalnız renge bakarak oynanmak zorunda değildir. Efekt ve müzik için ayrı düğme, sesli okuma için ayrı düğme, az hareket ve hafif görüntü seçeneği var. WebGL yoksa aynı kurallar sade iki boyutlu görünümde oynanır.

## Seçim nesnenin üstünde
Not, taş, tabela ve ışık geçitlerinde çocuk taşa, tabelaya ya da taşın altındaki ışığa dokunur; fener ya da renk o nesnenin yanında seçilir ve orada görünür. "Listeden seç" düğmesi aynı eylemleri erişilebilir düğme satırı olarak açar. Kurallar ve kaydedilen kanıt aynıdır.

## Koşu çiçekleri ve gece sonucu
Üç boyutlu koşuda yol kıyısındaki fener çiçeklerine dokunulabilir: yalnız o anki fenerin ışığını yansıtan çiçek o renkte yanar ve şenlik fenerine katılır; soğuran sönük kalır. Süre, engel, puan ve ustalık kaydı yoktur; sade görünümde koşu ve çiçek yoktur. Yol geçidinden sonra kamera yaklaşır, basılan taşlar adlanır, "Zıplamaları izle" isteğe bağlıdır.

## Geçit görüşü

Kamera ile taş, kalas, tabela, örtü, baykuş ya da Pırıl arasında kalan manzara parçaları geçit açıkken çizilmez (kenarı noktalı geçişle yumuşar). Yol geçidinde Pırıl küçülür.
