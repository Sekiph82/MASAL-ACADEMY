# Ekran görüntülerindeki oyunlar: hangisi hangi oyunumuza kaynak olur?

Tarih: 31 Aralık 2026. Amaç: Wildblocks gibi renkli, içinde gezilen ve oynaması zevkli oyunlar için kaynak bulmak.

**Nasıl bakıldı:** Bağlantılar ekran görüntülerinden okundu. Oyunlar laptopta 1400×876 ekranda, otomatik tuş ve dokunuşlarla kısa süre denendi; hiçbiri baştan sona oynanmadı. Hız değerleri, aynı anda başka işler çalışırken ölçüldü; tablet ölçümü değildir. Eşleştirmeler öneridir: her oyunun kazanım kontrolü yapımına başlarken yapılır.

## 1. Kısa sonuç

1. **Kodu kullanılabilen en iyi kaynak:** [thom-reilly/opus-demos](https://github.com/thom-reilly/opus-demos) (MIT lisanslı). Sincap oyunu da burada. Aynı depodaki roket, ev ve trafik oyunları doğrudan fen konularımıza uyuyor.
2. **En güzel fikirler:** Fall Up, Sunwind, Bicycle Kicks, Slop Heaven. Bunların açık kodu yok; oynanışı kendi kodumuz ve görsellerimizle yaparız.
3. **Uygun olmayanlar:** Silahlı, korku ya da yalnız dövüş olan altı oyun.

## 2. Önerilen eşleştirmeler (hepsi henüz yapımına başlanmamış oyunlar)

| Sıra | Bizim oyun | Kaynak | Alınacak şey | Kod |
|---|---|---|---|---|
| 1 | Roket Mühendisi (02-05), bileşke kuvvet — **sahip kararı: bağlandı** | [Land the rocket](https://tomreilly.dev/land-the-rocket/) | Düşen roketi motor kuvvetiyle gemiye indirme. Yer çekimi, itme ve rüzgâr oklarla görünür. Süre baskısı kaldırılır, ağır çekim eklenir | MIT |
| 2 | Ekolojik Ev (02-19), ısınma yakıtları ve güneş enerjisi — **sahip kararı: bağlandı** | [What's inside your walls](https://tomreilly.dev/walls/) | Kesiti görünen ev, kazan, hava kanalları ve ısı kamerası. Çocuk evi farklı yakıtlarla ve güneş enerjisiyle ısıtır; bacadan çıkanın havaya, insana ve doğaya etkisini karşılaştırır. Isı yalıtımı 2026-2027 6. sınıf programında yok; yalnız zenginleştirme olabilir | MIT |
| 3 | Yarış Mühendisi (02-06), sürat ve hız | Sunwind / Sunward | Ayçiçeği vadisinde bisiklet; hız göstergesi, km sayacı ve harita zaten oyunun parçası. Yol ve zamandan sürat bulunur | Lisans yok; Sunwind'in kodu sayfasında okunuyor, yöntem öğrenilir, kopyalanmaz. Ayrıntılı plan: [YARIS_MUHENDISI_PLANI.md](../game-plans/YARIS_MUHENDISI_PLANI.md) |
| 4 | Time Machine (04-11), gelecekte yaşam ve gezegenler | Fall Up | Rampadan gökteki ters dünyaya düşme. İngilizce ipucuna uyan dünyanın rampası seçilir | Yalnız fikir |
| 5 | Takım Menajeri – futbol (10-04) — **sahip kararı: birebir yapılacak** | Bicycle Kicks | Dokuz antrenman ilk dokuz level; her level sonunda 10 dakika tam maç | Kod yayımlanmamış; kendimiz yazarız |
| 6 | Trafik Kontrolü (02-07) | [Cause a traffic jam](https://tomreilly.dev/traffic-jam/) | Bir frenin arkada yaptığı sıkışıklık; araçların yön ve süratini karşılaştırma | MIT |
| 7 | Wildlife Explorer (04-16), doğada yaşam — **sahip kararı: bağlandı** | [Out on a limb](https://tomreilly.dev/out-on-a-limb/) | Sincap, kuş ve insan gözünden orman; İngilizce yönergeyle hayvan ve bitki bulma | MIT, ama çok ağır |
| 8 | Tren İstasyonu (01-02), katlar | [Headway](https://github.com/0xnairb/headway) (gerçekçi Subway Surfers'ın benzeri) | Katı olan vagonların üstünden koşma. Yakalanma ve süre baskısı olmaz | Lisans yok, fikir |
| 9 | City Explorer (04-05), şehir ve ulaşım | Nocturne | Tramvayla şehri gezip altı damga toplama. Gündüz ve neşeli bir şehir; polis ve silah olmaz | Yalnız fikir |
| 10 | Dünya Elçisi (05-16), Türk dünyası | Slop Heaven, Above the Forgotten Kingdom | Planörle ülkeden ülkeye süzülme | Yalnız fikir |
| 11 | Desen Fabrikası (08-06), kültürel motifler | What the water gives back | Çini ve porselen dünyasında kayıkla gezip eksik motifi tamamlama | Yalnız fikir |
| 12 | Asal Gezegen (01-04), asal sayılar | The Floor Is Lava | Yalnız asal sayılı eşyalara basarak lavı geçme. Daha önceki platform tasarımıyla birleşir | Yalnız fikir |
| 13 | Atom Atölyesi (02-15), tanecikler | [Zoom into your own hand](https://tomreilly.dev/zoom-hand/) | Elden atoma doğru yakınlaşma. Yalnız giriş sahnesi olarak; 6. sınıfı aşan basamaklar çıkarılır | MIT |

opus-demos denemeleri: ev 60, roket 61 (yalnız açılış ekranı; iniş oynanmadı), trafik 51, el 53 kare/sn.

## 3. Ekran görüntülerindeki her oyun

| Oyun | Bağlantı | Denemede ne oldu? | Dokunmatik | Karar |
|---|---|---|---|---|
| Fall Up | [oyun](https://kerem-turhan.github.io/fall-up/), [depo](https://github.com/kerem-turhan/fall-up) | Oynandı, 38 kare/sn. Depoda yalnız derlenmiş dosyalar var. GitHub'daki MIT etiketi three.js'in lisans dosyasından geliyor, oyunun değil | Var | Fikir |
| Out on a limb | [oyun](https://tomreilly.dev/out-on-a-limb/) | Sitede yüklenmedi (verileri engelli `pages.dev` adresinde); açık kodundan çalıştırıldı, 31–37 kare/sn. Sahne başına yaklaşık 5 milyon üçgen | Var | Kod (MIT), hafifletilerek |
| Brawlcasters | [oyun](https://claude.ai/artifact/XLtBLBCyHSdmCzhXz79W3m) | claude.ai robot denetimi yüzünden oynanmadı | Kodunda var | Dövüş, almıyoruz |
| Bang Jago | [oyun](https://workhorselab.itch.io/bang-jago-ghost-catcher) | Açıldı | Var | Korku; uygun değil |
| What the water gives back | [oyun](https://water-boat-ride.vercel.app) | Yalnız açılış görüldü, 17 kare/sn; oyun yaklaşık 50 saniyede başlamadı | Denenmedi | Fikir |
| OpenZ | [depo](https://github.com/playopenz/OpenZ) | Unity masaüstü oyunu; indirilmedi. Kod GPL-3.0 | Yok | Savaş; uygun değil |
| Down the Wall | [oyun](https://anstap-ride.pages.dev) | Bu bağlantıdan açılmıyor (`pages.dev` engelli görünüyor) | Bilinmiyor | Görülemedi |
| ASHLINE | [oyun](https://woodxbt.xyz/volcano) | Sayfa bir kez açıldı, görüntü alınamadı; ikinci denemede açılmadı | Bilinmiyor | Şimdilik yok |
| The Floor Is Lava | [oyun](https://flxrnc.github.io/the-floor-is-lava/) | Oynandı, 60 kare/sn; lisans yok | Klavye | Fikir |
| Gerçekçi Subway Surfers (Leo Elory) | [bekleme listesi](https://elory.ai) | Henüz oynanamıyor | – | Benzeri Headway: 42 kare/sn, dokunmatik |
| Blackout District | [oyun](https://claude.ai/artifact/BTZFEzbxvXG497n3DkDDu2) | Robot denetimi yüzünden oynanmadı | Klavye | Silahlı; uygun değil |
| Slop Heaven | [oyun](https://slop-studios.itch.io/slop-heaven-ascension) | Oyun ekranı açılmadı. Adıyla kod arandı, yayımlanmış kod bulunamadı | Klavye | Fikir |
| @alexfredo87'nin oyunu (büyük olasılıkla Rupture) | [oyun](https://rupture.al3d.chatgpt.site) | Oynanmadı | Yapımcı "var" diyor | Dövüş; uygun değil |
| Nocturne | [oyun](https://patch.gg/games/blendi/nocturne) | Sayfası açıldı, oyunun içi denenmedi. Kod okunabiliyor, ama lisansı Patch dışına taşımayı yasaklıyor | Tablet uyarlaması var | Fikir |
| Sunward | [oyun](https://opengame.io/g/kmya55wykd) | Sunwind ile aynı oyunun başka sürümü. Dokunmatik ekranda başlamıyor, klavye istiyor. GitHub'daki MIT lisanslı "Sunward" başka bir oyun (Unity araba yarışı) | Yok | Fikir |
| Sunwind | [oyun](https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site) | Oynandı, görüntüsü çok güzel, ama 8 kare/sn. Yayımlanmış deposu ve lisansı yok; kodu sayfada okunabiliyor | Var | Fikir; bizimki çok daha hafif olmalı |
| Above the Forgotten Kingdom | [depo](https://github.com/pradeepxkapoor/above-the-forgotten-kingdom) | Yalnız Windows dosyası var; indirilmedi. Kod ve lisans yok | Yok | Fikir |
| Skybreak | [oyun](https://millzach.github.io/skybreak/) | Oynandı, 37 kare/sn | Klavye | Dövüş; uygun değil |
| Bicycle Kicks | [oyun](https://bicycle-kicks-e179jl.uat.rive.to) | Dokuz antrenman ve bir maç denendi, 44 kare/sn; test sitesi. Kaynak kodu yayımlanmamış | Ayar ekranında var; denememizde sayfa çöktü | **Birebir yapılacak** (Takım Menajeri) |

## 4. GPT'nin Wildblocks notu

Kodla karşılaştırıldı, temel bilgileri doğru: MIT lisansı, altı dünya, üç boyutlu gezme, sayı köprüleri, atlama parkurları, dokunmatik kontrol.

- Soruları anaokulu–5. sınıf düzeyinde ve öğretmen denetiminden geçmemiş. 6. sınıf sorularını biz yazıyoruz.
- Yedi ada modelinin (`land_*.glb`) kullanım hakkı açık değil; yerine kendi modellerimiz konur.
- GPT'nin verdiği puanlar tahmindir, ölçüm değildir.

Wildblocks'un tamamı **Matematik Adası**'nda kullanılıyor; yapımı başladı.

## 5. Wildblocks'a benzer oyunlar için kural

- Yeni oyunda önce "bu konu, içinde gezilen renkli bir 3D dünyada oynanır mı?" diye sorulur.
- Yürüme, kamera, dokunmatik kontrol ve ışık ortak kullanılabilir.
- Her oyunun kendi dünyası, karakteri ve ana hareketi olur: birinde roket indirilir, birinde bisiklet sürülür, birinde ev onarılır.
- Uzun metin okunan oyunlar 2D kalabilir.

## 6. Lisans sınırı

MIT lisanslı kod, lisans metniyle birlikte kullanılır. Lisansı olmayan ya da taşımayı yasaklayan oyunlardan kod, görsel ve ses alınmaz; yalnız oynanış fikri alınır.

## 7. Bicycle Kicks: asıl oyun ve kopyaları

| | [Rive'daki asıl oyun](https://rive.app/realm/?post=bicycle-kicks-d6xg4v) | [leomarston](https://github.com/leomarston/bicycle-kicks) | [aya3690](https://github.com/aya3690/bicycle-kicks) |
|---|---|---|---|
| Ne? | Guido Rosso'nun yayımladığı oyun | Yayımlanmış oyun dosyasının kopyası ve ondan makineyle geri çıkarılmış parçalar | Aynı oyunun Çince uyarlaması; ayrıca oyuncu çizme sayfası |
| Yazarın kaynak kodu | Yok | Yok | Yok |
| Lisans | Yazmıyor | Yok; deposu da "genel lisans verilmiyor" diyor | Yok |
| Oyun bu dosyalardan yeniden kurulabilir mi? | – | Hayır. Kendi notu, eksik asıl kod yüzünden derlenmediğini söylüyor | Hayır; hazır oyun dosyasını açıyor |
| Bizim laptopta | Çalıştı, 44–50 kare/sn | Menü açıldı, sonrası boş ekran (üç deneme) | Boş ekran (üç deneme) |

- Rive kaydında oyun "uyarlanabilir" diye işaretli, ama düğmesi yalnız Rive'ın ana sayfasını açıyor; kaynak dosya sunmuyor.
- Geri çıkarılan kodda anlamlı adlar yok (yaklaşık 2,2 MB, `a.b`, `f_gg` gibi). Yalnız kuralları anlamaya yarar.
- Kopyaların boş kalmasının nedeni kesin değil: leomarston'da grafik hatası, aya3690'da engellenen dosya isteği görüldü. Başka bilgisayarda çalışabilirler.
- Karar: kodu, çizimleri ve sesleri kendimiz yapıyoruz.
