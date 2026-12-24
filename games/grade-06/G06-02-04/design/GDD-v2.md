# Kuvvet Arenası v2 — GDD (gerçek 3D, baştan) · 2026-12-19

Sahip kararı (2026-12-19): "komple baştan 3D yap bu kuvvet oyununu" — eski sürüm (kilitli ön kamera, düz sprite robot/kız/araba,
resim arka plan, A/B şıkları, 5 can + jeton) **tamamen reddedildi**; bu belge onun yerine geçer. Eski `game/` sahip onaylı
geçişe kadar yayında kalır; yeni oyun `game-v2/` altında kurulur. Süreç: `tools/skills/masal-game-pipeline` v0.3 (önce oyun,
3D dilim + erken inceleme, sonra içerik). Yöntem referansı: G06-01-17 Şehir Mimarı (eğik yörünge kamera, CC0 glTF, dünya eylemi).

## 0. Kapsam (değişmedi — tasks.json `scope` + masal.json `curriculumNote`)
TYMM Fen 2026-2027 6. sınıf "Kuvvetin Etkisinde Hareket" (tymm.meb.gov.tr/fen-bilimleri-dersi/unite/410):
çekirdek **FB.6.2.1** (aynı doğrultudaki kuvvetler, bileşke; büyüklük/yön/doğrultu çizimi) = G6-FEN-5 ve **FB.6.2.2**
(dengelenmiş/dengelenmemiş kuvvet, dengeleyici kuvvet, harekete etkisi, deney) = G6-FEN-6. Görev 001–020 önkoşul tekrarı;
FB.6.2.3 kapsam dışı. **Sürtünme modellenmez** (tasks.json: "sürtünme ihmal edilir; dönme/tork yok") — bu yüzden dünya bir
**buz arenasıdır** ve rampa/yüzey-sürtünme mekaniği eklenmez (kapsam dışı; eklemek yanlış genelleme doğururdu). Tüm görevler
özgündür, MEB sorusu değildir; öğretmen onayı yok. Nitel model: net kuvvet 0 → hız değişmez; net ≠ 0 → net yönünde hızlanır.

## 1. Fantezi ve rol
"Sen **Kar Kupası Halat Arenası**'nın genç hakemisin; buz pistinde takımların halatlarını ayarlayıp sandığın, kızağın, vinç
yükünün nereye gideceğini **bırakmadan önce** okla tahmin ediyorsun, çünkü kupa yalnız hareketi doğru öngören hakeme verilir."
Rehber: **Ece** (Kenney Mini Characters kız, hakem yeleği rengi). Takımlar: Mavi Fokları (sağ), Turuncu Penguenler (sol) —
çocuk karakterler (Kenney Mini Characters). Mekân: karlı çam ormanında açık hava buz pisti; kenarda tahta bariyer, bayraklar,
bitiş kapısı, vinç kulesi.

## 2. Çekirdek döngü (≈30 sn)
**gözle** (halatlardaki dinamometreleri oku) → **kur** (kuvvet okunun tutamacını sürükle: ok boyu = büyüklük, 1 blok = 1 N)
→ **eşle** (rehberli: kısa zıt oku uzun okun üstüne sürükle; eşit bloklar çift çift patlar, kalan bloklar parlar = yöntem)
→ **tahmin et** (sandığın üstündeki mor bileşke okunu sürükle: yön + büyüklük; 0 da seçilebilir) → **BIRAK!** (düdük;
halatlar gerilir, sandık buzda **net kuvvet yönünde hızlanarak** kayar, buzda eşit zaman aralıklı iz noktaları
aralanarak hızlanmayı gösterir) → **sonuç**: tahmin hayaleti (yarı saydam sandık) öğrencinin okuna göre, gerçek sandık
gerçek bileşkeye göre gider; tutarsa iki sandık üst üste kayar, takım sevinir; tutmazsa ayrışırlar ve Ece nedenini söyler.

## 3. Orta döngü (5–15 dk)
Bir seviye = 6 görev (tasks.json seviyesi) + gerekirse farklı sayılı varyantlar. Akış model → rehberli → azalan yardım →
bağımsız. Seviye ustalığı = **bağımsız aşamada yardımsız, hatasız, farklı iki görev**. Bağımsızda yanlış → görev yanlış sayılır,
yeni sayılarla bir varyant eklenir (en çok 3). Ön test/ustalık ile atlama: seviye haritasından açılmış seviyeye geçiş
(Aşama 2'de ön test eklenir). Kısa oturum: her görev 1–2 dk.

## 4. Uzun döngü
Arena büyür: her ustalaşılan seviye arenaya kalıcı bir parça ekler (bayrak dizisi, tribün, vinç, kupa rafı) — ödül yalnız
öğrenmeyle; rastgele ödül, seri baskısı, jeton, can, satın alma **yok**. Kupa rafında hangi kazanımların ustalaşıldığı görünür.

## 5. Etkileşim türleri → 3D eylem (bütün 31 seviye için eşleme; dilim L11'i uygular)
| Görev türü (tasks.json) | 3D dünya eylemi | Doğruluk öğesi (kodla, ölçekli) |
|---|---|---|
| itme/çekme ayırt (L1) | karakter sandığa yürür, iter ya da halat çeker; öğrenci karakteri ve tutamacı seçer | temas noktası halkası |
| kuvvetin etkileri (L2) | buzda kayan diske/arabaya halat/itme; dur-hızlan-yavaşla-yön değiştir; yay/sünger şekil değiştirir | iz noktaları |
| dinamometre (L3) | dinamometreyi vinç kancasına as, yay uzar, ibre okunur; kapasite seçimi = farklı dinamometreyi kancaya takmak | bölmeli kadran |
| uygulama noktası (L4) | oku halatın bağlandığı halkaya sürükle; yanlış noktadan başlayan ok kırmızı titrer | temas halkası |
| büyüklük/yön/ölçek (L5–8) | ok tutamacını sürükle (blok = birim); ölçek değişince bloklar yeniden boyanır | blok ızgarası |
| aynı yönlü bileşke (L9–10) | iki çocuk aynı halata asılır; bloklar uç uca eklenir | mor bileşke oku |
| zıt yönlü bileşke (L11–12) | **dilim:** halat çekme; zıt bloklar çift çift patlar; bileşke oku + bırak | mor ok + iz |
| çoklu kuvvet, modelleme (L13–15) | 3–4 halat; takım ekle/çıkar; strateji: hedef kapıya ulaştıracak kurulum | tüm oklar |
| dengeleyici / bilinmeyen (L16–17) | üçüncü çocuğu halata ekle, tutamacını dengeleyene kadar sürükle; sandık kıpırdamaz | sıfır göstergesi |
| denge: duran/hareketli (L18–19) | dengede sandık durur; kayan sandık dengede sabit süratle sürer (iz noktaları eşit aralıklı) | iz noktaları |
| dengesizlik, hızlanma, fren (L20–22) | çocuk halatı bırakır → denge bozulur; ters halat frenler | iz + hız ibresi |
| hareket tahmini (L23) | bırakmadan önce bitiş noktasına tahmin bayrağı dik | hayalet sandık |
| deney tasarımı ve veri (L24–27) | laboratuvar köşesi: değişken düğmeleri (kuvvet, sandık sayısı), deney tekrar oynatılır, veri tablosu dünyada pano | pano/grafik |
| günlük hayat, yanılgı onarımı (L28–29) | arena dışı sahneler (kapı, alışveriş arabası, kızak) aynı ok aracı | — |
| bağımsız sınav (L30–31) | **düz sınav sayfası** (oyun alanı yok) | — |

Her eylemin ≥48 px DOM karşılığı (± düğmeleri, "Eşle", "Bırak!") vardır; 3D sürükleme ek yoldur.

## 6. Aşama eşlemesi (dilim)
| Görev | İçerik | Aşama (GAME_CONTRACT §4) | Öğrenci yapar | Yardım |
|---|---|---|---|---|
| 065 | sağa 7 N, sola 4 N | model | Ece yürür, halatı tutar, blokları çift çift patlatır; öğrenci bileşkeyi gösterilen kalan bloklara oturtur, bırakır | 3 |
| 066 | sağa 3 N, sola 7 N | guided | kurar, eşler, bileşke, bırak | 3 |
| 069 | halat takımları 11 N / 9 N | guided | kurar (takım), eşler, bileşke, bırak | 3 |
| 067 | yukarı 9 N, aşağı 4 N (vinç) | partial (azalan) | kurar, □ − □ = □ + yön kartları, bileşke, bırak | 3 |
| 068 | yukarı 6 N, aşağı 14 N | independent | dinamometreyi okur, bileşke, bırak | ≤1, çözüm yok |
| 070 | zıt 10 N ve 4 N, eşle + kalan | independent | kendisi eşler (yöntem), bileşke, bırak | ≤1 |
Varyant havuzu (özgün, belirsizlik denetimli): x 11/5, y 7/12, x 6/13, y 16/9.

## 7. Hata → dünya geri bildirimi
| Kod | Tetik (bileşke tahmini) | Dünyada | Açıklama | Onarım seviyesi |
|---|---|---|---|---|
| E_OPP_ADD | büyüklük = a+b | hayalet sandık çok hızlı aynı yöne fırlar, gerçek sandık yavaş gider; toplanan bloklar kırmızı | zıt yönlüde büyükten küçük çıkarılır | L11 |
| E_OPP_DIR | büyüklük doğru, yön ters | hayalet ters yöne kayar, sandık öbür yöne | bileşke büyük kuvvetin yönündedir | L06 (E_DIRLINE) |
| E_OPP_IGNORE | büyüklük = büyük kuvvet | hayalet fazla hızlanır; küçük ok yanıp söner | karşı halat da çekiyor; onu yok sayamazsın | L11 |
| E_UNBAL_START | 0 tahmini, kuvvetler eşit değil | hayalet yerinde kalır, gerçek sandık kayar | kuvvetler eşit değil → dengelenmemiş → hareket başlar | L20 |
| E_OPP_CALC | diğer | hayalet farklı hızda | blokları çift çift eşle, kalanı say | L11 |
Ceza yok: can/puan düşmez; rehberli aşamada sandık geri gelir ve eşleme yardımı parlar.

## 8. Sürpriz/keşif
Vinçte bileşke aşağıysa yük yumuşak minderin içine gömülür; halat çekmede kaybeden takım buzda kayarak sürüklenir;
kar yağışı; kamerayı döndürünce tribündeki penguen maskotu. Öğretimi bölmez (bırak sonrası ≤2,5 sn).

## 9. Juice (reduced-motion'da sade: anında son konum, parçacık yok)
Blok yerleşince "tık"; eşleşen blok çifti küçük kar patlaması + "pop"; Bırak'ta düdük, halat gerilmesi; kayışta buz
kıvılcımı ve iz noktaları; doğruda takım `emote-yes`, Ece alkış, kupa çanı; yanlışta Ece `emote-no` + yumuşak "hımm" sesi.

## 10. Ses ve sanat
3D nesneler **CC0 glTF** (Kenney Platformer Kit: sandık, çit, bayrak, karlı çam, kar blokları; Conveyor Kit: vinç kulesi;
Toy Car Kit: bitiş kapısı; Mini Characters: çocuklar + Ece). Kodla yalnız ölçekli öğretim çizimi: kuvvet blok-okları,
halat, dinamometre, buz zemini gölgelendiricisi, iz noktaları. Gökyüzü: degrade + sis. Ses: WebAudio sentez (dosya yok),
"Ses: Açık/Kapalı" düğmesi. ART_BRIEF Aşama 2'de codex-imagegen ile kapak + tribün pankartları.

## 11. Transfer ve sınav
Seviye sonu transfer: aynı yöntem yeni bağlamda (vinç ↔ yatay halat; dilimde 067/068 dikey transfer). L30–31 bağımsız sınav
**düz sayfa** (oyun alanı yok), farklı sorularla tekrar ölçüm; MEB yuvaları izinli kaynak gelene kadar boş ve gizli.

## 12. Yasaklar
Süre baskısı, kayıp durumu (`ux.loss: none`), can/kalp/jeton, sohbet, satın alma, reklam, kişisel veri yok; kayıt cihazda.

## Tur 2 değişiklikleri (erken inceleme 62/100 REVISE sonrası, 2026-12-19)
- Sonuç metni ve Devam/Tekrar düğmesi sandık koşusu bitince görünür ("İzle…"); önce izle, sonra oku.
- Daha uzun buz şeridi (±6,5 m, K=0,12, T=2,6 s) ve hatalı tahminde kamera geri çekilir: gerçek ve hayalet sandık birlikte görünür.
- Eşleme öğrencinin: ⇄ Eşle'ye her dokunuş bir zıt blok çiftini siler; 065'te Ece her çifti anlatır (model gerçekten gösterir). Kısmi/bağımsız görevlerde "geriye N blok" söylenmez, kalan bloklar parlatılmaz.
- G7 yöntem adımı: bağımsız görevde doğru tahminden sonra "Yöntemin hangisi?" (3 seçenek, sırası göreve göre döner). Yanlış yöntem görevi ustalığa saydırmaz, hatayı (E_OPP_ADD / E_OPP_IGNORE) kaydeder ve farklı varyant ekler.
- 069 vb. kurulum görevlerinde defterde takım-kuvvet satırı; değer öbür takıma girilirse açıklayıcı geri bildirim.
- Vinç: aşağı halat makaradan geçip turuncu takımdan bir çocuğa bağlanır (kar bloğuna değil). Çocuklar kuvvetle orantılı geriye yaslanır.
- Ustalık çiftleri farklı cevaplı (bağımsız + varyant cevapları: 8, 6, 7, 10, 5, 9).
- Bitiş kutlaması (karakterler sevinir, renkli konfeti, kalabalık sesi), "Görevi dinle" Türkçe sesli okuma (speechSynthesis, ses kapalıysa sessiz), çekirdeğin İngilizce geçmiş paneli gizli, boş HUD hapı gizli.
- Kapsam notu: vinç görevlerinde yükün ağırlığı 6. sınıf L11 kapsamında modellenmez (içerik iki halat kuvvetini verir); ağırlık L20+ düzeyine bırakıldı — açık konu.

## Tur 3 değişiklikleri (erken inceleme tur 2: 67/100 REVISE → orkestratör onaylı tur 3, 2026-12-19)
- **İçerik sayıları (SPEC değişikliği):** `content/v9/science/force-arena/tasks.json` yalnız 065/066/067/069 değişti, cevaplar artık farklı:
  065 sağa 7 / sola 4 → 3 N sağa; 066 sağa 3 / sola 7 → 4 N sola; 067 yukarı 9 / aşağı 4 → 5 N yukarı; 069 takımlar 9 ve 11 → 2 N büyük yönde.
  068 (8 N aşağı) ve 070 (6 N) değişmedi; varyantlar 7, 10, 9, 11 N — bağımsız/ustalık cevaplarının hepsi birbirinden ve rehberli cevaplardan farklı.
  Eski `game/` de aynı içerikle tutarlı kalsın diye `game/task-spec.js` dört tanımı ve `content-v9.js` (sync-content) güncellendi; eski birim testleri 34/34.
  Not: eski oyunun dikey cetveli en çok 5 kare olduğundan 067 = 5 N seçildi.
- **Vinç kesmesiz:** dikey sınır kaldırıldı; K_y = 0,038 ve dikey tahmin en çok 20 N (6+14) — en büyük tahmin bile T içinde tampona/zemine değmez, hayalet kendi tahmin noktasında biter. Doğru koşuda yük, görünür üst tampona (ya da zemine) dek hızlanır. Vinç 4 kat yükseldi, kamera kadrajı vinç yoluna sıkıştırıldı.
- **Büyük ödül:** doğru koşu bitiş kapısına/tampona dek sürer (aynı ½·K·F·t², daha uzun süre), hız çizgileri, kar püskürtmesi, kalabalık sesi; her temiz bağımsız görevde arenada kalıcı altın bayrak yükselir (puan/jeton yok).
- **Eşleme kararı:** öğrenci bir mavi blok çipini bir turuncu blok çipinin üstüne sürükler (ya da sırayla dokunur) → çift puf ile kaybolur. Aynı yön bloğuna bırakmak reddedilir: bloklar kırmızı titrer, Ece "hayır" der, gerekçe yazılır. İki çiftten sonra "Kalanları eşle". Çipler okların yanında, kısa oku örtmez.
- **Ece gösterimi (065):** "▶ Ece'yi izle" → Ece yürür, halatı tutar, her çift sırayla patlar, geri döner; bileşke düğmeleri gösterim bitince çıkar.
- **Kısmi görev (067):** hakem defterinde "□ − □ = □ N + yön" sürüklenebilir kartlarla kurulur (4, 5, 9, 13); yanlış kart E_OPP_ADD / E_OPP_CALC / E_OPP_DIR / E_OPP_IGNORE kaydeder; yeniden denemede eşleme kendiliğinden açılmaz.

## Aşama 2 — adım 1 (tur 3 açıkları + seviye kökleri, 2026-12-20)
- **Vinç avlusu:** Kenney merdiven kulesi yerine sarı-siyah çelik portal (iki direk, çapraz kuşaklar, üst kiriş), kırmızı makara tekerleği; avludaki çamlar temizlendi (|x|<11 m), yerine sandık/varil/kar yığını. Dikey kuvvet etiketleri halatın sandığa bağlandığı noktada; mavi ok makaranın altında biter.
- **Ağırlık:** yükün ağırlığı (gri, aşağı) ve kanca desteği (gri, yukarı) eşit ve zıt çizilir, etiket "ağırlık 4 N ⇅ destek 4 N" — dengede oldukları için bileşkeye katılmaz (L11 kapsamı korunur).
- **Blok başına sürükleme:** her renkte eşlenmemiş en çok 3 blok kendi tutamacıyla; herhangi biri karşı rengin herhangi bir bloğuna bırakılır. "Kalanları eşle" yalnız rehberli görevlerde; bağımsızda yok.
- **Dinamometre okuma:** kurulumlu görevlerde (066, 069) sayı metinde verilmez; her takımın halatında 0–20 N kadranlı dinamometre ibresi okunur, ok ibreye eşitlenir.
- **Kupa rafı:** dünyada ahşap raf; her temiz bağımsız görev rafa altın kupa koyar. Bitişte takım rafın yanında, kamera rafı ve takımı birlikte çerçeveler.
- **Hayalet ayrı kulvarda** (çeken çocuğa çarpmaz); koşu izi tüm koşu boyunca (24 iz).
- **G7 yöntem kurma (üretim):** "Bileşke = [büyük|küçük] kuvvet [+|−] [büyük|küçük] kuvvet · Yönü: [büyük|küçük] kuvvetin yönü" kutuları + Denetle; yanlış kurulum hata koduna (E_OPP_ADD/DIR/IGNORE/CALC) ayrılır. Yöntem adımı bitmeden "✓" yok.
- UI: bağımsızda ipucu düğmesi "ustalığa sayılmaz" der; "Tahminin 4 N sola" yön sözcüğüyle; açıklama satırında sarı = bileşke.
- **Seviye kökleri:** L11 öğrenme (065, 066, 069, 067) → L11-B bağımsız (tohuma göre 068/070, v2/v1 ya da v4/v3; yanlışta aynı köke farklı varyant) → L30 sınav (tasks.json seviye 30'dan 184, 185, 187, 188, 190; düz sayfa, rakam tuşları + yön, ipucu yok, anında doğru/yanlış yok; sonda soru bazında rapor ve hata → seviye yönlendirmesi; yanlışta aynı türden özgün sınav varyantı x1–x4).
- **İçerik dünya eylemleri:** `content/v9/science/force-arena/world.py` 180 öğrenme görevine act/obj/does ve aşama yazar; `validate.py` OBJ3D kuralı (kâğıt kart yasak, nesne–eylem uyumu, sınavda dünya eylemi yok, her seviyede bağımsız görev, destek aşamalı azalır) — 0 hata.
- Açık: 31 seviyenin oyun içi yapımı (L09–L17 bileşke çekirdeği önce; L24–L27 deney/hipotez mekaniği ayrı tasarım ister).

## Aşama 2 — adım 2 (çekirdek bileşke seviyeleri L09–L17 + L18–L29 dünya tasarımı, 2026-12-20)

### Göz kontrolü düzeltmeleri (4-crane-up.png)
- Vinçte ağırlık/destek artık sandığın ön sağında **ince gri oklar** (aşağı ağırlık, yukarı destek; ölçekli değil, eşit ve zıt olduklarını gösterir); gri bloklar kalktı.
- "ağırlık 4 N ⇅ destek 4 N" etiketi okların **yanında, kesik kılavuz çizgiyle**; sandığın üstüne binmez.
- Sonuç düğmesi (Devam / Tekrar dene) gökyüzünde yüzmez: **alt araç çubuğuna** yerleşti (hem buz pisti hem vinç).

### Ortak motor genişlemesi (tek oyun döngüsü, çok mekanik)
- **Uç uca oklar:** aynı yöndeki kuvvetler halat başına bir çocuk/robot; oklar sandık yüzünden uç uca dizilir, her kuvvet iki tonlu (koyu/açık) blok dizisi, kendi ok ucu ve kendi dinamometre etiketi. Aynı yönde 3 çeken için iskeletli kopya karakter (b3/o3).
- **Eşleme taraf bazlı:** zıt yön toplamları eşlenir (çoklu kuvvette de aynı "çift çift patlat" eylemi); kalan sarı blok = bileşke.
- **Bilinmeyen kuvvet modu (`find`):** dünyada lila **hedef çerçeve** (hedef bileşke). Öğrenci bilinmeyen halatın okunu sürükler (serbest yönlü görevde sağa/sola), rehberli görevde mor canlı bileşke çerçeveyi doldurur; az yardımlı/bağımsızda canlı bileşke gizli. BIRAK → gerçek sandık bileşkeyle, mor hayalet hedefle gider: yanlış **dünyada görünür** (sandık hedeften ayrılır / dengede kayar).
- **Tasarım:** aynı bileşke için farklı kombinasyonlar (aynısı E_DESIGN_SAME), robot bağla/çöz (E_PICK), yalnız bir kuvveti değiştir (E_ONLY_ONE), yön çevir (⇄).
- **Düzelt görevleri:** robotun yanlış çizdiği mor ok sahnede başlar (net0); öğrenci düzeltir.
- **İddia sınama (claim):** aktarım görevinde deneyden sonra iddia seçimi; rehberlide yanlış seçim açıklama + yeniden seçim, bağımsızda ustalıktan düşer.
- **G7 yöntem cümlesi türe göre:** zıt (büyük − küçük), aynı yön (toplam, aynı yön), çoklu (her yönü topla → farkı al → büyük toplamın yönü), bilinmeyen (hedef − bilinen), denge (eşit büyüklük, zıt yön).
- **Varyantlar:** bağımsız yanlışta aynı türden farklı sayılı özgün görev (metin oyunda sayılardan üretilir; MEB sorusu değil).

### Seviye → mekanik eşlemesi (L09–L17, tasks.json 053–106)
| Seviye | Dünya | Mekanik | Hata kodları |
|---|---|---|---|
| L09 Aynı yönlü iki kuvvet | buz + vinç | uç uca ok, toplam bileşke; □+□=□; iddia (058) | E_SAME_SUB, E_SAME_CALC, E_OPP_DIR |
| L10 Aynı yönde eksik kuvvet | buz + vinç | hedef çerçeve, eksik halat; iki kombinasyon; robot seç; yanlış oku düzelt; iddia (064) | E_FIND_SUM, E_UNKNOWN, E_DESIGN_SAME, E_PICK |
| L12 Zıt kuvvet değişince | buz | halatı yeni değere çek (from→to), eşle; 20 N yanlış oku düzelt; iddia (075); eksik sol kuvvet | E_OPP_ADD/IGNORE/CALC/DIR, E_BAL_ZERO |
| L13 Çoklu kuvvet | buz + vinç | 3–4 halat, taraf toplamları, çoklu eşleme, yön toplamlarıyla □−□=□ | E_MULTI_CALC, E_OPP_ADD, E_OPP_DIR |
| L14 Tek eşdeğer kuvvet | buz | mor ok = "tek robot"; sıfır bileşkeye çizilmiş 5 N'yi düzelt; 2 kombinasyon; iddia (088) | E_OPP_*, E_BAL_ZERO, E_DESIGN_SAME |
| L15 Bileşke tasarımı | buz | robot ekle, tek kuvvet değiştir, 5 robot, bileşkeyi bozmadan 2 robot ekle, 3 kombinasyon, yön çevir | E_ONLY_ONE, E_DESIGN_ZERO, E_DESIGN_SAME, E_BAL_MAG |
| L16 Dengeleyici | buz + vinç | serbest yönlü dengeleyici; yanlış yönlüyü düzelt; iki robotla dengele | E_BAL_SAME, E_BAL_MAG, E_DESIGN_ZERO |
| L17 Bilinmeyen kuvvet | buz | bileşkeden geri git (yön dahil) | E_FIND_SUM, E_UNKNOWN, E_OPP_DIR |

### L18–L29 dünya mekanik tasarımları (henüz kurulmadı; L01–L08'den sonra)
Ortak ilke: cevap yine dünyada eylem; hareket seviyelerinde **zaman şeridi** (0,3 sn iz noktaları) ve **başlangıç hızı** eklenir. Fizik aynı saf modelle genişler: x(t) = v₀·t + ½·K·F·t² (sürtünmesiz; durma anı v₀ + K·F·t = 0).
- **L18 Duranda denge (yanilgi değil, denge):** buz pistinde duran sandık; öğrenci dengelenmiş takımları kurar, BIRAK → sandık kıpırdamaz, iz noktası yok. Vinçte 20 N destek ⇅ 20 N ağırlık okları kurulur. İddia: "duran cisme kuvvet uygulanmaz" → kuvvet okları görünür ama bileşke 0.
- **L19 Hareketlide denge:** kızak arabası **önceden kayıyor** (v₀ ≠ 0, eşit aralıklı iz noktaları). Öğrenci eşit zıt kuvvetler kurar ya da kuvvetleri kaldırır → iz aralıkları **eşit kalır** (sabit hız). Tahmin bayrağı: "durur / sabit gider / hızlanır". Hata E_ZERO_STOP (net 0 → durur sanmak) → L19.
- **L20 Duranda dengesizlik:** duran sandık, dengeyi bozan ek robot; seçilen bileşke yönünde hareket başlar. Üç kombinasyon tasarımı (L15 motoru). E_UNBAL_START buraya.
- **L21 Hızlanma/yavaşlama:** hareketli araba + net kuvvet; öğrenci önce **tahmin bayrağını** (hızlanır/yavaşlar) dikip sonra BIRAK. İz aralıkları büyür (hızlanma) / küçülür (yavaşlama). 2 N ve 6 N iki kulvarda yan yana yarış (aynı kütle). E_DIR_MOTION (kuvvet yönü = hareket yönü yanılgısı).
- **L22 Frenleme ve yön değiştirme:** ters net kuvvet **zaman tutamacıyla** uygulanır: öğrenci "kuvveti kes" anını zaman şeridinde seçer; araba yavaşlar, durur, sürdürülürse geri döner. Hedefte durdurma görevi (135): hızlandır → kes → yavaşlat → durduğu an dengele.
- **L23 Hareket tahminleri:** aynı kuvvetler, farklı başlangıç hareketleri (sağa / sola / duran) üç kulvarda; öğrenci her kulvara tahmin bayrağı diker, sonra üçü birlikte koşar. Net kuvvet sola iken olası hareket yönleri (141) bayrak seçimiyle.
- **L24 Araştırma sorusu ve hipotez:** **hipotez panosu** — kelime kartlarından (değişken, yön, ölçülebilir sonuç) sınanabilir cümle kurulur; "daha güzel hareket eder" kartı ölçülemez diye reddedilir. Pano cümlesi L25 deneyinin girdisi olur.
- **L25 Değişkenler ve düzenek:** **deney düzeneği tezgahı** — araba, dinamometre, ip, pist parçaları sürüklenir; bağımsız/bağımlı/sabit değişken rozetleri parçalara takılır; farklı kütleli hatalı düzenek düzeltilir (E_CONTROL).
- **L26 Deney ve veri kaydı:** her BIRAK sonrası satır otomatik değil — öğrenci kuvvetleri ve gözlemi **tablo kartlarına** yazar; üç tekrar tutarlılığı (159); "13 N bileşke" yazan hatalı satır düzeltilir (160 → 5 N sağ).
- **L27 Çıkarım ve rapor:** iki deney raporu panoda; kanıt gücü (tekrar, sabit koşul) rozetleriyle karşılaştırılır; V diyagramı kartla tamamlanır. Hipotezle uyuşmayan sonuçta "veriyi değiştir" seçeneği E_DATA_FIX ile reddedilir.
- **L28 Günlük hayat ve mühendislik:** **mühendis tezgahı** — alışveriş arabası, bisiklet, asansör (6000 N ölçek değişimi: 1 blok = 1000 N), 100 N yükü kaldıracak motor seçimi (80/100/120 N), depo robot sistemi (başlat → yavaşlat → hedefte durdur; L22 zaman tutamacı).
- **L29 Kavram yanılgısı kapısı (onarım):** her kapı bir yanılgı iddiası taşır (net 0 → durur; kuvvet yönü = hareket yönü; zıt kuvvetler her zaman yok eder; sağ/sol farklı doğrultu; dengeleyici aynı yönde; kontrolsüz deney). Öğrenci karşı örneği **dünyada kurar**; kapı yalnız deney karşı örneği gösterince açılır. Yalnız ilgili hata kodu kaydı olan öğrenciye açılır (ERROR_TO_LEVEL), diğerleri atlar.

### Sıradaki adımlar
1. ✓ L01–L08 kuruldu (adım 2b, aşağıda).
2. Kapı: precheck + 2 profil Playwright + taze G6 incelemesi.
3. L18–L29 kurulumu (başlangıç hızlı fizik genişlemesi önce birim testiyle).

## Aşama 2 — adım 2b (temel seviyeler L01–L08, tasks.json 001–052, 2026-12-20)
Ayrı bir "temel adım motoru" (`basics.js` → `KA_BASICS`) çekirdek döngüyü korur: görev = 1–3 **dünya adımı**; her adımda
öğrenci dünyada bir şey kurar → BIRAK/Denetle → sonucu dünyada görür → yanlışsa hata kodu + neden; rehberli görevde
yeniden dene, bağımsız görevde görev yanlış sayılır ve aynı türden özgün varyant (`{id}a{k}`) kuyruğa eklenir. Model görevlerde
Ece adımı gösterir (`demo`), iddia görevlerinde dünya gözleminden sonra karar (claim), bağımsız görevlerde yöntem cümlesi (explain).

| Seviye | İstasyon | Dünya eylemi | Dünyada görünen hata |
|---|---|---|---|
| L01 itme/çekme (001–006) | Buz pisti, robot + halat | Robotu sandığın bir yanına koy, İT ya da ÇEK; sandık kayar | Sandık lila bölgeden uzaklaşır (E_PP_DIR); duvar yüzünden robot değemez (E_PP_REACH); aynı yan (E_PP_POS) |
| L02 etkiler (007–012) | Pist: top/araba + iz noktaları; tezgâh | Sağa/sola/yandan kuvvet seç, BIRAK; iz aralıkları açılır/sıklaşır/sapar. Sünger–hamur–yaya bas | Top hızlanır yerine yavaşlar vb. (E_EFF_*); hamur yassı kalır (E_SHAPE) |
| L03 dinamometre (013–020) | Vinç: yaylı dinamometre, ölçek | Araç/birim seç, bölme oku (bölme × değer), ölçüm sınırı seç, sıfır ayarla, 3/6/9 N as | Yay kırmızı sınıra dayanır (E_CAPACITY); ibre 0'da değil (E_ZERO); bölme ≠ N (E_READ_DIV) |
| L04 uygulama noktası (021–026) | Pist yakın plan kamera | Sandık yüzündeki noktaya dokun (kırmızı halka), ok yönünü seç | Ok yanlış yüzden başlar (E_POINT) / ters uç (E_DIR) |
| L05 büyüklük (027–032) | Pist + tahta | Kuvvet kur (dinamometre + ok boyu), sırala, ölçekli ok çiz, 4 N çubuk say | Sandık seçilen robotun tersine kayar (E_MAG_CMP); çubuk oku örtmez (E_SCALE) |
| L06 yön/doğrultu (033–040) | Kareli tahta | Ok ucunu sürükle; yön/doğrultu tanımla, sınıflandır; robot iddiası | Ok dik çizgide (E_DIR_LINE) / ters uç (E_DIR_WORD) |
| L07 ölçekli ok (041–046) | Kareli tahta, `1 kare = s N` | Kare sayısı = kuvvet ÷ ölçek; iki ok; oku oku | Kare = N sanılır (E_SCALE_LEN), boy yanlış (E_LEN) |
| L08 şema (047–052) | Tahta + pist | Yanlış oku düzelt → sandık düzeltilen şemaya göre koşar; eksik oku ekle; iki ölçek iddiası | Sandık yanlış şemaya göre yanlış yöne/hızda kayar (E_DIAG) |

Kararlar: ölçüm/okuma görevleri sayı yazdırır ama değer **dünyadaki ölçekten** okunur (dinamometre ölçeği DOM'da
ayrıca büyütülmüş, yalnız okuma aracı, cevap göstermez). Bağımsız görevde ipucu ustalığa sayılmaz; çözüm gösterilmez.
Kamera: `p` (uygulama noktası yakın plan), `c` (vinç dinamometresi), `b` (tahta). Görev metinleri tasks.json ile birebir
(`content-v2.js` senkron); dünya talimatı `intro.{id}`; alternatifler `vq.{id}a{k}` özgün metin.

## Aşama 2 — adım 2c (G6 tur 1 onarımları + L18–L29 kuruldu, 2026-12-20)
Tur 1 (68/100 REVISE) onarımları: hata yönlendirmesi yalnız kurulu seviyelere (birim testi: her `E_*` oynanabilir seviyeye); vinçte yalnız yüke etki eden ip kuvvetleri (ağırlık ayrı not, yanıltıcı serbest cisim resmi yok); lejant renkleri = ok renkleri; BIRAK alt çubukta; kupa rafı geride; 1280×560'ta vinç büyük; "robot" yerine çocuk adları (Ece, Arda; "Can" adı can/kalp sözcüğüyle karışmasın diye Arda oldu); L03'te kadran bölmeleri dünyada sürüklenen işaretle sayılır; L07'de ok ucu tahtada sürüklenir (düğmeler yedek).

### L18–L29 mekanikleri (motion.js, tasks.json 107–180)
| Seviye | Dünya eylemi | Ölçülen | Hata → onarım |
|---|---|---|---|
| L18 Duran cisimde denge | İki takım okunu SÜRÜKLE, tahmin bayrağını dik, BIRAK | dengeli kuvvet + "kıpırdamaz" | E_BAL_ZERO, E_BAL_MAG → L18 |
| L19 Hareketli cisimde denge | Kayan arabaya eşit kuvvet kur; bayrak "sabit hızla sürer" | eşit aralıklı iz | E_ZERO_STOP → L19 |
| L20 Duranda dengesizlik | Net kuvvet yönünü tahmin et | başlama yönü | E_UNBAL_START → L20 |
| L21 Hızlanma/yavaşlama | Hareket yönüne göre net kuvvet → aralıklar büyür/küçülür | iz aralığı | E_DIR_MOTION → L21 |
| L22 Fren ve yön değiştirme | Zaman şeridinde frenin kesileceği çentiğe DOKUN | durma bölgesi | E_REVERSE_NOW / E_BRAKE → L22 |
| L23 Hareket tahminleri | Karışık durumlar, bayrak + gerekçe | tahmin | ilgili kod |
| L24 Araştırma sorusu/hipotez | Tahtada tebeşir panosu: "…uygulanırsa araba ___ çünkü ___" | hipotez yapısı | E_HYP → L24 |
| L25 Değişkenler | Bağımsız/bağımlı/sabit rozetleri tahtada | kontrol | E_CONTROL → L25 |
| L26–L27 Veri kaydı/düzeltme | Koşu sonrası tabloya değer gir, hatalı kaydı bul | tablo | E_DATA / E_DATA_FIX |
| L28 Mühendislik | Hedefe durduran kuvvet tasarımı; aynı tasarımı tekrar = E_DESIGN_SAME | kombinasyon | — |
| L29 Yanılgı onarımı | Karşı örnek dünyada kurulur; iddia ancak deneyden sonra düzeltilir | iddia kapısı | ERR → ilgili seviye |

Fizik: v0=1,2; net kuvvet 0,16·F ivme; 0,3 sn işaretler (en çok 9); fren kesme hızı 3,0. Araba modelinin önü −z (yön formülleri düzeltildi).

### Harita, ön test, ses, ölçüm
- **Seviye haritası** (üst çubukta 🗺): ulaşılan seviyelere dön, rozetler (★ ustalık, ✓ onarımla, 🔒 kilitli).
- **Ön test** (DEEP_LEARNING ustalıkla atlama): seviye başında yalnız bağımsız görevler; hepsi ipucusuz doğruysa seviye ustalıkla geçilir, bir yanlışta seviyeye baştan öğretimle başlanır (yanlışın nedeni yine gösterilir). Zorlayıcı değil; isteğe bağlı.
- **Ses**: ana "Ses" düğmesi her şeyi keser; 🎵 müzik (WebAudio sentezli sakin pentatonik döngü, dosya/lisans yok) ve 🔔 efekt ayrı.
- **Ölçüm**: e2e performans testinde yazılım WebGL FPS (hareket/vinç) + JS bellek; gerçek SM-X810 ölçümü DEĞİL.

## Aşama 2 — adım 2d (G6 tur 2 onarımları, 2026-12-20)
- **Sınav üniteyi kapsar:** 3 sayısal madde (bileşke, dengeleyici 186) + konu başına bir iddia–kanıt cümlesi (denge 188/189, hareket 190/191, bilimsel süreç 195/196). 188 artık rakam değil, cümle kurma. Yanlış yuva kendi hata koduyla onarım seviyesine bağlanır; aynı konuda diğer maddeyle tekrar ölçülür. Sınavda harita kapalı.
- **Cevap sızıntısı:** bağımsız/ön test/transfer metinlerinde cevap kelimesi geçmez (005, 012, 025, 130, 179 düzeltildi); birim test tüm bu metinleri tarar.
- **L24–L27 dünya mekaniği:** L25 deney tezgâhı (pistte kart → rozet kutusu, sürükle ya da dokun); L24/L27 tahta kart tepsisi (kart boşluğa/sütuna sürüklenir; 1280×560'ta tahtanın yanında); L26 veri tablosu kartı (öğrenci bileşke hücresini −/+ ile yazar, gözlem sütunu). 159: 1. koşu sabit, 2. koşuda öğrenci düzeneği yeniden kurar, 3. koşuda koşul değişir; tablo 2,7 sn'deki yolu gösterir, öğrenci tutarlılık ve nedeni seçer.
- **Hareket görselleri:** fren/itme okları aracın dışında ve üstünde; kamera koşudaki aracı izler; koşu sonrası panel sonucu yazar ("Koşu bitti: bileşke 5 N hareketin tersine, araba yavaşladı"); L28 alışveriş arabası, bisiklet ve asansör kodla kurulan düşük poligon modeller (lisans gerekmez; yerel Kenney setinde karşılığı yok); "Ece'yi izle" pistin önünde.
- Bitiş metni üniteyi kapsar (ölçme, bileşke, denge, hareket, deney).

## Aşama 2 — adım 2e (G6 tur 3 düzeltmeleri, 2026-12-20)
- **K1 kapandı:** sınav iddia–kanıt seçenekleri ve bağımsız/transfer cümle seçenekleri uzunlukça dengelendi (doğru ↔ çeldirici ≤%45, iki yön); doğru seçenek sınav yuvalarının çoğunda en uzun değil. Birim testi bunu tarar.
- **Oyun anları:** L18–L21 ve L23 sonunda isteğe bağlı **meydan okuma** — pistte lila hedef + "bileşke cetveli" (her 2 N'de işaret). Sol kuvvet sabit, öğrenci sağ kuvveti hesaplar (bileşke = sağ − sol; hedef solda olabilir). Geçilebilir, ustalığa sayılmaz, süre yok. İlk denemede kendi başına başarı → haritada 🌟. Seviye başında "⚡ Biliyorum: ön test" kısayolu (alt çubuk) tekrar eden kurulumu atlatır.
- **Kartlar sahnede:** L24/L25/L27 (ve pistteki kart adımları) seçenekleri dünyada; yan panel yalnız kapalı erişilebilirlik yedeği ("Seçenekleri burada göster"). V diyagramı V biçiminde.
- **Metin doğruluğu:** geri bildirimde dünyadaki nesnenin adı (`{obj}`: sandık/araba/alışveriş arabası/bisiklet); ters kuvvet koşu içinde yönü çevirirse "yavaşladı, durdu, geri döndü" (`…Back`); "Koşu bitti" paneli koşu bitince; "Doğru tahmin!" yalnız tahminli görevde. 168/169: ileri kuvvet arkadan itme, geri kuvvet "direnç" oku (çocuk çekmiyor).
- **UI:** 1280×560 sınav iki sütun (Cevabı kaydet görünür); "Ece'yi izle" alt çubukta (sahnede kimseyi örtmez); asansör okları aynı noktadan ve tahtada.

## Aşama 2 — adım 2f (G6 tur 4 düzeltmeleri, 2026-12-24)
Kaynak: `reports/reviews/G06-02-04-v2-g6-full-r4-2026-12-24.md` (67/100, beş kritik).
- **K1:** kutlama kamerası her oyuna dönüşte kapanır (Baştan oyna, önerilen seviye, harita, kayıttan devam); fazla kupalar kalkar. E2E: bitiş → Baştan oyna sonrası pist noktaları temiz açılıştakiyle aynı ekran yerinde.
- **K2:** bitiş ustalığı sınav dışındaki BÜTÜN seviyelerden hesaplanır (`endRun`). Beş ayrı bitiş metni; önerilen seviyeye giden düğme, harita ve "Sınavı yeniden çöz" (farklı sorular).
- **K3:** "bileşke cetveli" kaldırıldı (adım 2e'deki meydan okuma tarifi geçersiz). Altı farklı meydan okuma: L18 kadro kur (sandık kıpırdamasın), L19 fener ritmi (hız sabit), L20 sandık yarışı (en küçük büyük bileşke), L21 iz dedektifi (izden kuvvet planı), L22 park et (gerçekten dur), L23 dön ve park et. "Dur" diyen her görevde son hız 0 ve bileşke 0'dır (birim testi). 134 metni kesme çentiğine göre ayrılır.
- **K4:** `{r}` dolduruldu; dengede "yerinden kıpırdamadı". Bütün akışı (doğru + rastgele yanlış) gezen yer tutucu testi var.
- **K5:** iddia, yöntem ve kart seçenekleri tohum + görev + yuva ile karışır (`R.order`); iddia uzunlukları dengelendi; sıra ve uzunluk için birim testi var.
- **Tekrar azaltma:** L23'te bayrak yerine iz kartı (tahmin izi pistte sarı, gerçek iz koyu); 171'de seçilen motor vinçte yükü gerçekten kaldırır ya da kaldıramaz; L24'te 144 ve 146 hipotezi kurulduktan sonra pistte sınanır; L25 parçaları ve rozetleri araçtaki yerine takılır.
- **Metin/UI:** iç kodlar (L22, soru numarası) yok; "sağa/sola doğru N"; 1280×560 sınav kartı tam görünür; kart rıhtımı izleri örtmez; vinçte tuşlar solda, etiketler açık; oyuncuların altında takım rengi halkası.

## Kontrol noktası (2026-12-24)
**Durum:** tur 4 bulguları işlendi; bağımsız tur 5 puanı YOK. Son kod 6eb6522 üzerinde:
- Birim 52/52. Tam e2e 16/16 (iki görünüm). `reports/evidence/e2e-G06-02-04-v2.json` bu koşudan DEĞİL, 20 Aralık'tan kalmadır (`--reporter=list` JSON'u ezdi).
- Precheck (v2 aynası): 9 PASS, 2 WARN (uygulanamayan denetim), 0 FAIL.
- `ga validate` (v2 aynası): launch, render, world PASS; **input FAIL (iki koşuda da, 1180×820 dokunma 8 sn zaman aşımı)**; restart zaman aşımı; readability çalışmadı; onboarding `design/` eksikken FAIL. GPU'lu tarayıcıda 1180×820 açılış düğmelerinin hepsi 0,7 sn altında yanıt verdi; neden yük olabilir, kanıtlanmadı. Boş makinede yeniden koşulmalı.
- `ga.json` hâlâ eski oyunu anlatıyor (`onboarding.firstAction: opt-0`); giriş değişiminde güncellenmeli.
- FPS bu yazılım çiziminde 1,4–2,1 (önceki kanıt 2,3–3,4); tablet için bir şey söylemez.
**Açık:** (1) bağımsız G6 tur 5; (2) SM-X810 gerçek cihaz; (3) gerçek öğrenci/öğretmen; (4) `game/` → `game-v2/` giriş değişimi sahip onayı; (5) ses kulakla değerlendirilmedi; (6) L27 rapor ve V diyagramı hâlâ tahtada kart yerleştirme.
**Devam etmek için:** `node games/grade-06/G06-02-04/tools/serve-v2.mjs <port>`; birim `npx vitest run tests/unit/games/G06-02-04-v2.test.ts`; e2e `npx playwright test -c games/grade-06/G06-02-04/qa/playwright-v2.config.ts --workers=1` (~1 saat); precheck ayna (scratchpad pcroot, `game-v2` → `game` kopyası). Sonra masal-fun-review ile tur 5; ≥80 ise cilalamayı bırak, kalanları buraya yaz.
