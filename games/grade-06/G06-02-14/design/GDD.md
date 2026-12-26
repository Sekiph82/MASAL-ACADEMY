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
| Prizma düzeneği (fener → süzgeç camı → prizma → kalaslar) | Rehberli: beyaz fenerin önündeki camla hangi kalasın yanacağını dokunarak söyler, sonra yanmayan bir rengin ışığının nerede kaldığını nesneye (fener, cam, prizma) dokunarak gösterir. Bağımsız: istenen köprü için fener ve camı birlikte seçer; bir parça bozuktur. Transfer: fener beyaz ya da başka renktedir; kalasları ve kayıp ışığın yerini birlikte bulur | FB.6.4.5, 6.4.6 |
| Buz | Hangi örtünün altındaki buzun en çok, en az ya da orta derecede eriyeceğini bilir | FB.6.4.4 |
| Gece notu (ters) | İki taşın görünüşünden yanan feneri çıkarır | FB.6.4.6 |
| Tabela (rehberli) | Her ok için yazılan isteğe (kapkara, kaybolsun, kendi rengi) uyan feneri seçer | FB.6.4.6 |

**Ezber yol kalmasın:** ters sorularda kanıt üç kalıptan eşit olasılıkla gelir (ikisi de siyah, biri görünür biri siyah, ikisi de görünür). Böylece "adı geçmeyen rengi seç", "adı geçen rengi seç", "hep beyaz" ve sabit düğme yolları soru başına %35'i geçmez (dört seçenekte şans %25; test: 1000 tohum). Rehberli bölümün cevapları tohuma ve tekrar oynamaya göre değişir. Doğru cevaplar kodda ışık modelinden hesaplanır.

Baykuş korkutucu değildir: gördüğü herkese çok uzun masallar anlatır, Pırıl ise şenliğe geç kalmak istemez.

Gizlen-görün geçitlerinde Pırıl bütün renkleri soğuran **kara kukuletalı pelerin** giyer: ışığı soğuran taşta taştan ayırt edilemez, yansıtan taşta koyu bir şekil olarak görünür (beyaz tüy tek başına gizlenemez). Taşa konunca Pırıl pelerinin altında büzülür (kulaklar yatık), silueti taşın çizgisinin içinde kalır; ayrılırken doğrulur. Pelerinli geçitte yanlış taş çökmez; Pırıl üstünde kalır. Tabela ve gizlen-görün ilk kez 2. bölümde, azalan yardımla denenir.

## Akış (6 bölüm, 79 geçit, 101 karar; hiçbir şey atlanmaz)
1. **Işık geri dönerse görünür** (örnek): beyaz ışıkta yol, taş ustası, kırmızı ışıkta yol; adım adım anlatım.
2. **Fenerin sırları** (rehberli): fener, yol, prizma, buz, gizlen-görün yolu, tabela (6 geçit). Üç ipucu.
3. **Işık yanmadan bil** (bağımsız): notlu yol, gece notu, prizmaya cam seçme, ters taş ustası. Tek ipucu.
4. **Yeni durumlar** (transfer): camlı prizma, gizlen-görün yolu, camlı prizma, renkli ışıkta buz, camlı prizma.

5. **Renkli pencere** (bağımsız): taşa renkli camın arkasından bakılır. Önce taşın hangi ışığı geri gönderdiği, sonra camın hangisini geçirdiği düşünülür; kimi geçitte istenen görüntü için cam ya da fener seçilir. Yanmadan önce cam yukarıdadır (taş kendi rengiyle görünür), yanınca taşın arkasına iner ve taş camdan görünen renge döner.
6. **Şenlik kampı** (aktarma): serin çadır, sıcak çorba kazanı ve ılık hamur için örtü seçilir; gece kampında renkli fenerle yeniden düşünülür ya da örtü verilip fener seçilir. Isı çubuğu soğurulan ana renk sayısına göre yükselir.

**Tekrarlar:** her geçitten hemen sonra aynı işin tekrarları gelir (yeni renk ya da nesne, giriş kartı ve koçluk yok, ikinci tekrardan sonra ipucu yok, sahne süsü değişir). Tekrar geçidinden önce çiçek koşusu yinelenmez; Pırıl kısa bir yürüyüşle varır. Tekrarların hepsini her çocuk çözer. 3., 4., 5. ve 6. bölümde ve bütün tekrarlarda kaçırılan geçit benzeriyle tek başına geri gelir. Ceza, can ve süre yoktur.

## Amaç ve final
Her geçilen geçit bir **şenlik feneri** yakar (sol üstte sayılır). Koşuda yakılan çiçekler de kendi ışık renginde bu fenerlere katılır. Kırmızı, yeşil ve mavi fenerde birer çiçek yakılırsa şenlikte havai fişek açar; yakılmazsa hiçbir şey kaybedilmez. Oyunun sonunda fenerler yolun üstünde asılı görünür ve Pırıl şenlikte zıplar.

"Tekrar çalış" hatanın konusunun öğretildiği bölüme gider: taş ustası hataları 1., tabela ve pelerin hataları 2. bölüme.

## Yanlış karar
Yolda taş yumuşakça çöker, Pırıl son tuttuğu taşa süzülür. Öbür geçitlerde Pırıl geçidin önünde bekler. Neden, çizimle ve sözle yandaki kartta gösterilir; kart sahnedeki kanıtı örtmez. Örnek ve rehberli bölümlerde yalnız yanlış sıranın taşları karışır, geçilen sıralar korunur. Bağımsız ve transfer bölümlerinde aynı konudan farklı verili yeni bir geçit gelir.

## Süzgeç camı: doğruluk tablosu
Kural: renkli süzgeç camı **yalnız kendi rengindeki ışığı geçirir**, öbürlerini soğurur. Prizma renk eklemez. Bir renk kalasa ancak fenerde varsa ve yoldaki cam o renkteyse ulaşır. (K kırmızı, Y yeşil, M mavi; tabloda yanan kalaslar.)

| Fener \\ cam | Camsız | K cam | Y cam | M cam |
|---|---|---|---|---|
| Beyaz | K, Y, M | K | Y | M |
| Kırmızı | K | K | yok | yok |
| Yeşil | Y | yok | Y | yok |
| Mavi | M | yok | yok | M |

Art arda iki cam: aynı renktelerse tek cam gibi davranır; farklı renktelerse hiçbir ışık geçmez (oyunda iki camlı geçit yoktur). İstenebilecek köprüler yalnız üç kalas, tek kalas ya da hiçbiridir; iki kalaslı hedef yoktur.

Yanmayan bir rengin ışığı: fenerde yoksa **fenerde** kalmıştır (hiç çıkmadı), fenerde varsa **camda** kalmıştır (soğuruldu). Prizma ışık soğurmaz; "prizma" seçeneği her zaman yanlıştır.

Seçmeli geçit (bağımsız), 9 görev: istenen renk k için "k feneri bozuk" (cevap: beyaz fener + k cam), "k camı kırık" (cevap: k fener, camsız), "yalnız k feneri çalışıyor, köprü karanlık kalsın" (cevap: k dışındaki iki camdan biri).

Kalas sorusunun dört durumu vardır: **beyaz** fener (camın rengi yanar, sorulan ışık camda), **aynı** renkte fener ve cam (o renk yanar, sorulan ışık fenerden hiç çıkmadı), başka renk fener ve sorulan ışık **camda** (hiçbiri yanmaz), başka renk fener ve sorulan ışık **fenerde** (hiçbiri yanmaz). Rehberli bölümde dördü eşit gelir. Transfer turunda üç kalas geçidi üç ayrı durumdur; "aynı" her turda vardır, öbür ikisi kalan üçünden gelir, açıkta kalan sonraki turda mutlaka gelir. Böylece "renkli fener → hiçbiri yanmaz" kestirmesi hiçbir turu geçemez. Tek bir cevap çiftinin (kalaslar + yer) payı en çok yaklaşık dörtte birdir. Aynı geçit yenilenirse başka durum gelir.

## Bilimsel sınırlar
- Taşların boyası tek rengi yansıtacak biçimde idealleştirildi. Oyun bunu söyler: gerçek boyalar biraz başka ışık da yansıtır.
- Boya karıştırmak ile ışık karıştırmak ayrı şeylerdir; oyunda boya karıştırılmaz.
- Sarı, camgöbeği ve eflatun yalnız taş ustasındaki yanlış sonucu göstermek için geçer, sorulmaz. Ters taş ustasında sorunun metni taşın tek renkli ya da beyaz olduğunu söyler.
- Buz geçidinde örtüler aynı kumaş, aynı kalınlık ve aynı ışıktadır; yalnız renkleri farklıdır.

## Rahatlık
Süre yok. Koşu çiçekleri isteğe bağlıdır, kaçırılınca bir şey olmaz. Renk adları yazılıdır; oyun yalnız renge bakarak oynanmak zorunda değildir. Efekt ve müzik için ayrı düğme, sesli okuma için ayrı düğme, az hareket ve hafif görüntü seçeneği var. WebGL yoksa aynı kurallar sade iki boyutlu görünümde oynanır.

## Seçim nesnenin üstünde
Not, tabela ve ışık geçitlerinde çocuk taşa, tabelaya ya da taşın altındaki ışığa dokunur; seçilen fener ya da renk o nesnenin yanında görünür. Işık (taş ustası) geçidinde "Listeden seç" düğmesi aynı eylemleri erişilebilir düğme satırı olarak açar. Kurallar ve kaydedilen kanıt aynıdır.
Gece notu ve tabela geçitlerinde tablo yoktur: gece hatırası taşın üstünde, okun istenen hâli tabelanın üstünde yazar. Çocuk Pırıl’ın askısından bir fener alır (kırmızı, yeşil, mavi, beyaz), bir gecenin taşlarına tutar ya da tabela direğine asar (dokunarak ya da sürükleyerek); onaydan önce hiçbir şey değişmez. “Fenerleri yak” deyince her sıra ve her tabela kendi fenerinde görünür, kartlara ✓ / ✗ düşer. İki fener aynı anda gösterildiği için sahnenin ışığı renksiz alacakaranlıktır; her gece sırasının taşları ve her tabela kendi fenerindeki rengine boyanır, sıranın yanında fenerin adı yazar. Doğru da yanlış da olsa sonuçta iki satır birden doğru görünür. Yol taşında ışık cümlesi ve oklar `draw.js` içindeki `verdict(yüzey, fener)` işlevinden çıkar; fener seçilen taşın üstüne uçar, ışığı başka taşın üstünden geçmez.

## Koşu çiçekleri ve gece sonucu
Üç boyutlu koşu karanlık geçittir: yalnız Pırıl'ın adı yazılan renkteki feneri (kırmızı, yeşil, mavi ya da beyaz) yanar; yol ve Pırıl seçilsin diye gecede küçük, nötr bir dolgu ışığı kalır. Her koşuda üç şeritte en az iki, en çok üç sıra çiçek durur; rengini etiketi söyler. Çiçekler seçimden önce karanlıktır. Pırıl sıranın önünde bekler (süre yok); çocuk bir çiçeğin adına dokununca sıranın üçü birden açılır (parlayan ya da kara), seçilenin nedeni tek cümleyle söylenir ve yalnız seçilen toplanır. Sürükleme seçim sayılmaz. Toplanan çiçek şenlik fenerine katılır (beyaz fenerde toplananlar havai fişek renklerine sayılmaz). Engel, ceza, puan ve ustalık kaydı yoktur; az hareket ayarında ve sade görünümde koşu yoktur, yani bu kararlar orada oynanmaz. Gizlen-görün yolundan sonra her zıplama kendi fenerinde yeniden gösterilir: etiket yalnız o an gösterilen taşın yanında durur, bütün sıralar sonuç kartında yazar; "Zıplamaları izle" yeniden oynatır.

## Geçit görüşü

Kamera ile taş, kalas, tabela, örtü, baykuş ya da Pırıl arasında kalan manzara parçaları geçit açıkken çizilmez (kenarı noktalı geçişle yumuşar). Yol geçidinde Pırıl küçülür.

## Kaçırılan geçit
Üçüncü bölümden sonra temiz geçilen geçitler biter. Kaçırılan geçit, aynı durumun yeni renklerle benzeri olarak tek başına geri gelir. Aynı yerde ikinci kez yanılana üst üste iki temiz çözüm gerekir. Ustalık yine yalnız bütün geçitleri ilk denemede geçene yazılır.

## Sayım (bugün)
101 karar: 37 farklı + 64 tekrar (hedef 65 + 115 = 180; bkz. BUYUTME_PLANI.md). Kamp bölümünde güneş altındaki üç örtü sorusu 2. bölümdeki buz sorusuna yakındır; yeni olan renkli fenerle ısınma ve fener seçmedir.
