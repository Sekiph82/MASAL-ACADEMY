# Cabsolutely ve Latent Legends: nasıl kullanırız? — 2026-12-24

Kaynaklar: [cabsolutely](https://github.com/ilkerzg/cabsolutely) (commit `c881e65`), [latent-legends](https://github.com/ilkerzg/latent-legends) (commit `734473a`).

## Kısa cevap

| | Latent Legends | Cabsolutely |
|---|---|---|
| Ne | Üç şeritli kart oyunu | San Francisco'da 3D taksi |
| Karar | **Uyarlayalım, ilk bu** | Şimdi değil; fikri ve küçük kod parçaları işe yarar |
| Bizdeki oyun | **Yeşil Dünya** (G06-02-23, biyoçeşitlilik) | Trafik Kontrolü (G06-02-07, sürat ve hız) |
| İş büyüklüğü | Orta | Büyük |
| İzin | Kod, çizim, animasyon ve ses MIT | Yalnız kod MIT; şehir, model, doku, ses, video ve logolar hariç |

Sahibin kararı: Latent Legends uyarlanacak. Yapımı bu incelemeden sonra başlıyor.

## Ne denedim

İkisini de bu bilgisayarda çalıştırdım (Intel Iris Xe ekran kartı). Aynı anda başka işler de çalışıyordu; hız sayıları bilgisayar sayısıdır ve düşük çıkmış olabilir. **Tablette ölçüm yapılmadı.**

| | Latent Legends | Cabsolutely |
|---|---|---|
| Kurulum | Gerekmiyor, düz JavaScript | Bağımlılıklar betikler kapalı kuruldu, derlendi, 22 testin 22'si geçti* |
| İndirme | Açılış 24–25 MB, bir maç sonunda 38–42 MB (tablet için küçültülmüş çizimlerle); depo 136 MB | **186,5 MB**, tek şehir modeli 92,6 MB |
| Açılış | Birkaç saniye | 74 ve 161 saniye |
| Hız | Maçta saniyede 8–61 kare | Saniyede 2–6 kare; en düşük kalitede de 4–6 |
| Bellek (yalnız JavaScript) | Düşük | Yaklaşık 1,2 GB |
| Dokunma | Düğmeler dokunuşla çalıştı. Kart **sürükleme** dokunuşla 13 denemenin 13'ünde başarısız oldu; dokun-dokun çalıştı | Sürüş için dokunmatik düğme yok, klavye şart |
| Ne oynadım | 1400×876'da bir maç sonuna kadar; kart süremediğim için kaybettim. 1280×560'ta dokun-dokun ile bir maç kazandım | İki boyutta yolcu aldım, haritayı açtım; hız düşük olduğu için yolcuyu varış yerine ulaştıramadım |

\* Önce iki hata çıktı. Nedeni Windows'un satır sonlarını değiştirmesiydi; düzeltince geçti.

Geliştirici de belgesinde klavye gerektiğini, yalnız dokunmayla oynamanın doğrulanmadığını yazıyor. Kendi ölçümünde bir karede ortalama 8,5 milyon üçgen çiziliyor; bu, tablet için çok ağır.

Latent Legends'ta sürüklemenin nedenini ölçtüm: tarayıcı dokunma hareketini kendine alıp sürüklemeyi iptal ediyor (`pointercancel`); sayfada `touch-action` ayarı yok. Önce karta, sonra yere **dokunma** yolu ise çalıştı: 10 denemenin 9'unda kart oynandı ve maçı kazandım.

---

## 1. Latent Legends → Yeşil Dünya

![Latent Legends oyun tahtası](img/latent-legends-oyun.webp)

*Kendi ekran görüntüm. Çizimler © 2026 Ilker Izgi, MIT lisansı.*

**Oyun nasıl işliyor:** üç şerit var. Her turda artan enerjiyle elindeki kartları ön ya da arka yuvaya koyuyorsun. Karakterler sırayla vuruyor; önü boşsa vuruş tapınağa gidiyor. İki tapınağı yıkan kazanıyor. Beş element birbirine üstün geliyor.

**Neden kolay ayrılıyor:** kurallar ekrandan tamamen ayrı, 563 satırlık tek bir dosyada. Aynı başlangıç sayısı aynı maçı veriyor. Üç zorlukta bilgisayar rakibi var. Testlerini çalıştırdım: 230 maç tekrarında sonuç aynı çıktı.

### Bizde ne olur

| Latent Legends | Yeşil Dünya |
|---|---|
| Üç şerit | Üç yaşam alanı: orman, göl, bozkır |
| Tapınak canı | Yaşam alanının sağlığı |
| Rakip karakterler | Tehditler: kirlilik, yaşam alanı kaybı, aşırı avlanma, istilacı tür, iklim değişikliği |
| Kendi karakterlerin | Anadolu canlıları ve koruma önlemleri |
| Ön ve arka yuva | Besin bağı: balık yoksa balıkçıl kalamaz |
| Element üstünlüğü | Önlem, ancak **nedene** uyarsa işe yarar |
| Enerji, el, sıra, yetenek | Aynen kalır |

**Tur içindeki öğrenme hareketi:** tehdit adıyla gelmez, iziyle gelir. Öğrenci saha verisine bakar, nedeni gösteren satırı işaretler ve önlem kartını oraya sürer.

**Örnek.** Gölde balık azalıyor:

| Veri | 1. yıl | 2. yıl | 3. yıl |
|---|---|---|---|
| Sazan sayısı | 900 | 520 | 240 |
| Göle atılan ağ | 12 | 30 | 55 |
| Sudaki gübre (mg/L) | 1 | 1 | 1 |

Sazan sayısı sonuçtur. Gübre değişmemiştir. Artan şey ağdır; neden aşırı avlanmadır. Doğru hamle "Av denetimi"dir. Başka bir maçta balık yine azalır, ama bu kez ağ aynı kalır, gübre artar. O zaman aynı kart işe yaramaz.

**Yanlış karar dünyada nasıl görünür:** öğrenci arıtma kartını oynarsa su zaten temizdir, ağlar gölde kalır, sazan azalmaya devam eder. Sazan bitince balıkçıl aç kalıp göç eder. Oyun bunun nedenini tek cümleyle söyler; kart ele döner.

**Çıkacaklar:** çevrim içi odalar, hesaplar, iki kişilik internet maçı, telefon engeli, fantastik karakterler, "yenildin" ekranı ve 136 MB'lık varlıklar. Sessizleşen yaşam alanı nedenini anlatır, yeniden oynanır. Para ve paralı kart paketi zaten yok.

**İş: orta.** Kural çekirdeği, rastgelelik ve tur düzeni hazır. Ekran, dokunma, çizimler ve öğretim baştan yapılacak.

**Ana risk:** "tehdide doğru kartı ver" eşleştirmesine, yani kılık değiştirmiş teste dönmesi. Çaresi: aynı belirtinin farklı nedenleri olması, bazı tehditlere birden çok yol bulunması, enerjinin yetmemesi ve besin bağının sırayı etkilemesi. İkinci risk bilimsel yanlış; her tehdit–önlem çifti kısa gerekçesiyle yazılmalı.

**Eski eşleme değişti:** `OYUN_UYARLAMA_2026-12-24.md` Yeşil Dünya'yı Wetland Birdwatching ile eşlemişti. O iş başlamadı. Kart oyunu neden–önlem ilişkisini oyunun ana hamlesi yaptığı için bu eşleme daha iyi. Kuş gözlemi, Wildlife Explorer (04-16) için yedekte kalabilir.

### Aynı motorla ikinci oyun: Robot Kodları (G06-01-12, cebirsel ifadeler)

Kartların gücü sayı değil, ifade olur: `3n` ya da `n + 5`. n, robotun pilidir ve her tur bir artar. Kapının dayanıklılığı 12 ise ve pil 4 ise: 3 × 4 = 12, kapı açılır; 4 + 5 = 9, kapıda 3 taş kalır. Oysa pil 2 iken `n + 5` daha güçlüdür (7 ve 6). Öğrenci hangi robotu ne zaman bırakacağını ifadeyi hesaplayarak seçer. Yeşil Dünya'nın motoru hazır olunca iş **küçük–orta** olur.

---

## 2. Cabsolutely → Trafik Kontrolü (G06-02-07)

Repo görsellerini buraya koymadım: lisans notu görselleri, modelleri ve logoları açıkça izin dışında bırakıyor. Oyunun içinde fal logoları ve reklam videoları da var.

**Aynı kalan:** yolcuyu al, şehirde sür, doğru yerde dur, sonraki yolcuya geç.

**Bizim olan:** hayalî küçük bir kasaba, elektrikli minibüs, kendi yolcularımız ve ücretsiz kullanılabilen (CC0) basit 3D modeller.

**Yolculuk başına öğrenme hareketi:** aynı yolcunun valizini bir drone kuş uçuşu taşır. Öğrenci minibüsün **süratini**, dronun da **hızını** (yön okuyla birlikte) ayarlar; ikisi durakta buluşmalıdır.

**Örnek.** Minibüs 100 m kuzeye, 300 m doğuya, 100 m güneye gider. Süre 50 saniyedir.

- Alınan yol 100 + 300 + 100 = 500 m. Sürat 500 ÷ 50 = **10 m/s**.
- Başlangıçtan varışa yer değiştirme 300 m doğudur. Hız 300 ÷ 50 = **6 m/s, doğuya**.

**Yanlış karar:** dronun hızına da 10 yazarsa drone durağı geçip gider; yönü yanlışsa valiz başka sokağa iner. Hareket başlamadan önce düşünmek için süre sınırı yoktur. Hızın sayıyla hesaplanmasının 6. sınıf kapsamında olup olmadığı yapımdan önce programdan doğrulanmalı; çıktı "sürat ile hızı karşılaştırır" diyor.

**Çıkacaklar:** trafik cezaları, günlük kazanç hedefi, geri sayım, bahşiş ve kombo, araç hasarı ve tamir parası, yayaya çarpma, reklam panoları ve logolar.

**İş: büyük.** Şehir, araçlar, sesler ve dokunmatik sürüş baştan yapılmalı. Koddan yalnız araç fiziği, trafik ışığı ve yol ağı parçaları örnek alınabilir. **Ana risk** tablette hız; ikinci risk, direksiyonla uğraşmanın düşünmenin önüne geçmesi.

**İkinci seçenek: City Explorer (G06-04-05).** Yolcu İngilizce tarif eder: "The museum is opposite the park, next to the bank." Haritada işaret yoktur. Yanlış yerde durunca yolcu bakar: "This is the bank. The museum is next to it." Öğretimi güzel, ama yapım yükü aynı.

---

## Önerilen sıra

1. **Yeşil Dünya** (Latent Legends): önce kısa bir dilim, sonra bağımsız inceleme.
2. **Robot Kodları**: aynı motor beğenilirse.
3. **Trafik Kontrolü**: Cabsolutely'yi taşıyarak değil, küçük bir kasabayla baştan. Bugün değmez.

## Lisans notu

- Latent Legends'ta `LICENSE` ve README aynı şeyi söylüyor: kod, çizim, animasyon ve ses MIT. Aldığımız her dosyada telif ve lisans metni kalmalı.
- Cabsolutely'de `LICENSE` MIT, ama README ve `THIRD_PARTY_NOTICES.md` bunu yalnız özgün kodla sınırlıyor. Harita verisinin bir bölümü OpenStreetMap'ten geliyor ve ayrı koşulları var.
- Bu, teknik lisans okumasıdır; hukuki görüş değildir. İki depodan da oyunlarımıza henüz dosya kopyalanmadı.
