# Renk Laboratuvarı (G06-02-14) — kısa oyun tasarımı

Kaynak oyun: Pip & Pigment (Linus, MIT, commit e1e594f). Koşu, boya dünyası, hareket ve ses kalır. Kahraman, hikâye, ad ve ana karar bizimdir.

## Dünya ve kahraman
Renk Vadisi'nde gündüz her yer boya gibi parlar. Yol, güneş almayan **Karanlık Geçitler**le kesilir. **Pırıl**, beyaz tüylü, yeşil pelerinli genç bir cırboğadır; fener taşır. Vadinin öbür ucundaki ışık şenliğine gidiyor. Silah, düşman, can ve ceza yok.

## Ana hareket
Koş → geçitte dur → ışığı düşünerek yolu kur → feneri yak → sonucu gör.

**Tek kural:** Bir yüzeyi, bize geri gönderdiği ışıkla görürüz. Gelen ışığı tümüyle soğuran yüzey siyah görünür. Karanlıkta görünmeyen taşa Pırıl basmaz.

Taşlar önce gün ışığında görünür. Öğrenciye hangi ışığın kalacağı söylenir ve o ışıkta görünecek taşları önceden seçer. Fener yanınca bütün sahne aynı kuralla boyanır: ekrandaki renk = yüzeyin yansıttığı × gelen ışık.

## Geçit türleri
| Tür | Öğrencinin yaptığı | Çıktı |
|---|---|---|
| Taş yolu | Verilen ışıkta görünecek taşı her sıradan seçer | FB.6.4.6 |
| Fener seçimi | Yoldaki bütün taşları gösterecek ışığı bulur | FB.6.4.6 |
| Taş ustası | Bir taşın hangi ışığı yansıtıp hangisini soğuracağını kurar; bağımsız bölümde yalnız "hangi fenerde siyah" bilgisi verilir | FB.6.4.4, 6.4.6 |
| Prizma köprüsü ve kalaslar | Bütün kalasları yakan ışığı bulur; tek renkli fenerde hangisinin yanacağını bilir | FB.6.4.5 |
| Buz | Hangi örtünün altındaki buzun en çok eriyeceğini bilir | FB.6.4.4 |
| Kaybolacak taşlar (ters) | Fener belli; karanlıkta siyah görünecek bütün taşları işaretler | FB.6.4.6 |
| Gece notu (ters) | İki taşın nasıl göründüğünden yanan feneri çıkarır | FB.6.4.6 |
| Adı silinmiş taş (ters) | İki fenerde nasıl göründüğünden taşın gerçek rengini çıkarır | FB.6.4.6 |
| Tabela (transfer) | İki ok da kapkara okunsun diye her tabelaya fener seçer | FB.6.4.6 |
| Baykuş (transfer) | Pırıl'ı gizleyecek bütün pelerinleri işaretler | FB.6.4.6 |

Bağımsız ve transfer sorularında cevap, soruda adı geçen renk sözcüğünü seçerek bulunamaz. Doğru cevaplar kodda ışık modelinden (`look`) hesaplanır.

Baykuş korkutucu değildir: gördüğü herkese çok uzun masallar anlatır, Pırıl ise şenliğe geç kalmak istemez.

## Akış (yaklaşık 7–9 dakika, 15 geçit)
1. **Işık geri dönerse görünür** (örnek): beyaz ve kırmızı ışıkta taş yolu, adım adım anlatım.
2. **Fenerin sırları** (rehberli): yeşil ışık, taş ustası, fener, prizma, kalaslar, buz. Üç ipucu.
3. **Işık yanmadan bil** (bağımsız): kaybolacak taşlar, gece notu, adı silinmiş taş, ters taş ustası. Tek ipucu. Bir turda 4 geçidin en az 3'ü ilk denemede geçilmeli.
4. **Yeni durumlar** (transfer): tabelalar, baykuş, renkli ışıkta buz. Üçü de ilk denemede.

Tur tutmazsa açıklamadan sonra yeni verili geçitlerle yeni tur açılır ya da "Tekrar çalış" seçilir. Ceza, can ve süre yoktur.

## Amaç ve final
Her geçilen geçit bir **şenlik feneri** yakar (sol üstte sayılır). Oyunun sonunda bu fenerler yolun üstünde asılı görünür ve Pırıl şenlikte zıplar.

## Yanlış karar
Pırıl taşın önünde durur, düşmez. Işık yolu çizimle ve nedeniyle gösterilir: "Yeşil taş kırmızı ışığı soğurur, göze ışık dönmez." Örnek ve rehberli bölümlerde seçimler silinir, taşların yeri karışır. Bağımsız ve transfer bölümlerinde aynı konudan farklı verili yeni bir geçit gelir.

## Bilimsel sınırlar
- Taşların boyası tek rengi yansıtacak biçimde idealleştirildi. Oyun bunu söyler: gerçek boyalar biraz başka ışık da yansıtır.
- Boya karıştırmak ile ışık karıştırmak ayrı şeylerdir; oyunda boya karıştırılmaz.
- Sarı, camgöbeği ve eflatun yalnız taş ustasındaki yanlış sonucu göstermek için geçer, sorulmaz.
- Buz geçidinde örtüler aynı kumaş, aynı kalınlık ve aynı ışıktadır; yalnız renkleri farklıdır.

## Rahatlık
Süre yok. Koşu bölümünde toplanan ışık tohumları yalnız süstür, kaçırılınca bir şey olmaz. Renk adları yazılıdır; oyun yalnız renge bakarak oynanmak zorunda değildir. Ses kapatma, az hareket ve hafif görüntü seçeneği var. WebGL yoksa aynı kurallar sade iki boyutlu görünümde oynanır.
