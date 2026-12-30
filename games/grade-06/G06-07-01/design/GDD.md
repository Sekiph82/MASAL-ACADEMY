# Bilgisayar Toplama: Buluş Atölyesi (G06-07-01) — GDD

## Program dayanağı
TYMM Bilişim Teknolojileri ve Yazılım Dersi Öğretim Programı (5 ve 6. sınıflar), 6. sınıf 1. tema "Bilişim Teknolojilerinin Hayatımızdaki Yeri", **s.69**. Resmî PDF: tymm.meb.gov.tr/assets/pdf/bilisim-teknolojileri-ve-yazilim-tegm.pdf, sha256 `432a22b3a5a34abf64057ee0ea460662de056dd29b66bce32f4761813a8231c7` (yerel kopya `yerel/MEB-kaynak/202591115327350-bilişim döp.pdf`, özet aynı).

> BTY.6.1.1. Yenilikçi bilişim teknolojilerini sınıflandırabilme
> a) Yenilikçi bilişim teknolojilerine ilişkin kavramları belirler.
> b) Yenilikçi teknolojileri, bilişim teknolojilerinin günlük hayatı kolaylaştırmadaki rolüyle ilişkilendirir.
> c) Yenilikçi bilişim teknolojilerini kullanım alanlarına göre gruplandırır.

Anahtar kavramlar (s.69): artırılmış gerçeklik, giyilebilir teknolojiler, yapay zekâ, yenilikçi bilişim teknolojileri. s.70 uygulamaları: artırılmış/sanal gerçeklik farkı, bulut depolama; sağlık, eğitim, sanayi, eğlence, iletişim alanları.

Program parça takmayı **istemez**. Bu yüzden takılan şey RAM ya da ekran kartı değil, bir teknolojinin işlevini belirleyen modüllerdir. `GAME_OWNERSHIP.json` eski konu "Donanım" ve `curriculumScope: OUT` diyor; bu tasarım çıktıya uyarlanmıştır, kaydın güncellenmesi platform sahibinin işidir. BTY.6.1.2 (gelecek) bu oyunun kapsamında değildir.

## Dünya ve rol
Onarım ve buluş atölyesi. Sen atölyenin mucidisin; Nermin Teyze, Rıza Dede'nin kızı Elif, Sevda Abla, Cemal Amca, Efe ve Hatice Nine gerçek dertlerle gelir. Hepsi özgün karakter.

## Çekirdek döngü
1. İhtiyacı ve "bilmen gerekenler"i oku (kim, nerede, ne uzakta, priz/güneş var mı, ne istenmiyor).
2. Tezgâhta 3D modülleri yuvalara tak (sürükle ya da dokun). Her modülün açıklaması kartında yazar.
3. "Dünyada dene": cihaz takıldığı gibi davranır; olay olay izlenir (pompa su verir, mesaj gider ya da yolda kalır, pil gece biter).
4. Yanlışsa sahne ve tek cümlelik neden gösterilir; parça değiştirilmeden yeniden denenemez.
5. Teslim: yeni buluşun resmini Buluş Fuarı'ndaki boyalı stantlardan birine götür (işe göre iki ya da üç stant; ulaşım yalnız doğru olabildiği işte), stant görevlisine nedenini söyle (b, c); buluş tezgâha konur, ziyaretçiler gelir, fuar büyür; yeni kavramın adı görünür (a). Tekrar işleri doğrudan teslim edilir.
6. Onarım (T9): hazır kurulmuş bir cihaz yanlış çalışır; belirti izlenir, yalnız bir parça değiştirilir.
7. Bölüm sonu (sınıflandırma): önce on bir örneği beş kullanım alanı standına diz (sağlık, eğitim, sanayi, eğlence, iletişim; BTY.6.1.1 c), sonra altısını teknoloji türüne göre (a, b). Her yanlış kart nedenini kendi üstünde taşıyarak tepsiye döner. Sonra ziyaretçilere, cihazın yaptığı işe bakarak uygun buluşu ver; kartlarda parça adı yok.

## Modüller
Gövde (sabit kutu, bileklik, saydam gözlük, kapalı başlık, tasma) · Algılayıcı (nem, ısı, ışık, mesafe, sarsıntı, mikrofon, kamera, konum) · Beyin (basit kural, yapay zekâ) · Güç (küçük/büyük pil, güneş, priz) · Bağlantı (yok, kısa mesafe, internet) · Hafıza (yok, kart, bulut) · Çıktı (pompa, lamba, hoparlör, mesaj, ekran, artırılmış görüntü, sanal dünya).

Hiçbir "en güçlü" seçim her işte doğru değildir: yapay zekâ ve kamera pili bitirir, güneş gölgede dolmaz, kamera mahremiyeti çiğneyebilir, sanal gerçeklik gerçeği kapatır.

## Kural modeli (tek gerçek kaynağı `game/rules.js`)
`simulate(iş, kurulum)` her olay için: enerji (gün × tüketim ≤ kapasite) → gövde nerede (kapalı başlık, evde kalan kutu) → algılayıcı ne sezdi → beyin ayırdı mı → bağlantı var ve yetiyor mu → çıktı kişiye ulaştı mı. Sahne, olay satırları ve neden cümlesi yalnız bu sonuçtan üretilir; veterinerin istediği haftalık yol da bütün kurulumdan hesaplanır (tasma, konum, enerji, bulut, internet). Birim testi her iş, her parça birleşimi ve her olayda cümle, resim ve hükmü ayrı yazılmış bir modelle karşılaştırır. T2: depo yakındadır ve internet yoktur; kısa mesafe yeter ("en yeni" parça kazanmaz).

| Hata | Anlamı | Onarım |
|---|---|---|
| E_ALGI | algılayıcı istenen şeyi ölçmüyor | L02 |
| E_KARAR | basit kural benzer durumları ayıramıyor | L03 |
| E_PIL, E_PRIZ | enerji yetmiyor | L04 |
| E_BUTCE | parça puanı aşıldı | L02 |
| E_BAG, E_MENZIL | haber yola çıkamıyor ya da yetişmiyor | L05 (şimdi L02) |
| E_HAFIZA | kayıt yanlış yerde | L06 |
| E_YER | cihaz kişiyle gezmiyor | L07 |
| E_VR, E_MERCEK | artırılmış/sanal karışıyor | L08 |
| E_GIZLI, E_CIKTI | kişiye uygun değil (mahremiyet, duyu) | L09 |
| E_ALAN, E_KAVRAM | alan/kavram gruplaması | L10 |

Yazılan seviyelere göre şimdiki eşleme: E_ALGI, E_BUTCE, E_BAG, E_MENZIL → L02; E_KARAR → L03; öbürleri L01. Kalan seviyeler yazıldıkça eşleme taşınacak.

## Destek ve ustalık
İlk üç iş rehberli (ipucu açık); dört–altıncı bağımsız (ipucu ancak iki yanlıştan sonra); yedinci yeni durum (ipucu yok); sekizinci onarım; dokuzuncu fuar. Beceri tekrarları asıl işin hemen ardından gelir (bkz. SEVIYE_PLANI). Ustalık yalnız ilk denemede ve ipucusuz işten sayılır. Rastgele denemede her yanlış bir denemeyi harcar; parça değiştirmeden tekrar yok.

## Komşu oyunlar
Devre Mühendisi (02-21) direnç ve devreyi, Mini Oyun Stüdyosu (07-12) oyun yapımını işler. Burada devre kurulmaz, kod yazılmaz: ihtiyaçtan teknoloji seçilir.

## MEB soruları
Bu konu için yayımlanmış 6. sınıf MEB sorusu önceki aramada bulunamadı. **MEB yuvası boştur**; özgün görev MEB sorusu diye etiketlenmez.

## Kaynak
github.com/Wissemm697/pc-builder lisans dosyası web üzerinden okundu: MIT, "Copyright (c) 2026 Wissemm697". Three.js ile Fransızca bir masaüstü bilgisayar toplama rehberi (parça "anchor" noktaları). Kod, model, görsel, metin alınmadı; kod isteği yok.
