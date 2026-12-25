# Oyun → MEB sorusu eşlemesi

Yalnız kimlikler; soru metni ve görseli depoda yoktur. Sınıf soruları: ÖDSGM 6. Sınıf Beceri Temelli Sorular (2022-2023). Seçilen her soru görseliyle okunup çözüldü ve anahtarla karşılaştırıldı; öğretmen denetimi yapılmadı.

| Oyun | Sınıf sorusu | Bağlantı (resmî anahtar) | Bağlantı (çözülen anahtar) | Toplam | 20'ye eksik | Kapsanmayan konular | Müfredat/uygunluk nedeniyle alınmayan |
|---|---|---|---|---|---|---|---|
| G06-01-01 | 4 | 8 | 8 | 20 | 0 | her zaman/bazen doğru, karşı örnek, çevre görevleri için az soru | MAT-1-02..05 (üslü ifade: programda yok); MAT-1-18 ve asal çarpan, ortak kat/bölen soruları (oyunda yok); kavrama-mat-05 S1 (iki cevap savunulabilir) |
| G06-01-07 | 7 | 2 | 9 | 18 | 2 | kesirle toplama ve ortak payda dışındaki işlemler oyunda yok | MAT-2-01/02/03/17 (tam sayılar: programda yok); MAT-2-13 (oyun dışı beceri) |
| G06-01-09 | 6 | 5 | 4 | 15 | 5 | terazi ve sepet toplamı için az soru | MAT-3-01/05/06 ve bağlantılı yuvarlama, devirli ondalık soruları (programda yok) |
| G06-01-13 | 1 | 0 | 0 | 1 | 19 | sözel/işlemsel örüntü kuralı: resmî kaynaklarda uygun soru bulunamadı | cebirsel ifade soruları (oyun harfli kuralı işlemez) |
| G06-01-17 | 16 | 5 | 0 | 21 | 0 | paralelkenar yüksekliği akıl yürütmesinin bir kısmı | — |
| G06-02-01 | 12 | 10 | 0 | 22 | 0 | gezegen görevlerinin bağımsız ölçüm türleri | FEN-1-04 (meteor), FEN-1-14..20 ve tutulma soruları (oyunun konusu değil) |
| G06-02-04 | 12 | 12 | 0 | 24 | 0 | itme-çekme, dinamometre, kuvvetin uygulama noktası | FEN-3-01 (etki–tepki), FEN-3-07 (kütle–ivme), sürat soruları (oyunda yok) |
| G06-02-09 | 0 | 2 | 0 | 2 | 18 | tozlaşma ve kontrollü deney: kaynaklarda yalnız iki uygun soru var | eşeyli/eşeysiz üreme ve hayat döngüsü soruları (oyunun dilimi dışında) |
| G06-02-13 | 0 | 5 | 0 | 5 | 15 | ayna soruları az; 2022-23 kaynaklarında 6. sınıfta ışık ünitesi yok | — |
| G06-02-14 | 0 | 2 | 0 | 2 | 18 | ışık ve renk soruları yalnız 2026 bursluluk sınavında | — |
| G06-02-17 | 7 | 11 | 2 | 20 | 0 | model görevi | FEN-4-08 (verilen hacimler tutarsız) |
| G06-02-22 | 8 | 1 | 6 | 15 | 5 | yalnız iletken/yalıtkan (FB.6.6.1) | direnç/parlaklık soruları (başka oyunun kazanımı); kavrama-fen-32 S9 (cevap tartışmalı) |
| G06-02-23 | 0 | 0 | 0 | 0 | 20 | biyoçeşitlilik: hiçbir resmî kaynakta soru bulunamadı | — |
| G06-03-03 | 8 | 0 | 20 | 28 | 0 | eş anlamlı için az soru | — |
| G06-03-04 | 6 | 3 | 10 | 19 | 1 | 15 deyimin kendisi; sorular bağlamdan deyim anlamı | atasözü, özdeyiş ve ikileme soruları (deyim değil) |
| G06-04-12 | 12 | 0 | 0 | 12 | 8 | has got / whose, vücut ve kıyafet sözcükleri; bursluluk, ortak ve kavrama kaynaklarında İngilizce yok | ING-6-21 (seçeneklerde kusur) |
| G06-05-10 | 2 | 6 | 2 | 10 | 10 | yer şekli–ulaşım ilişkisi | iklim ve konum soruları (G06-05-09 konusu) |

Anahtar uyuşmazlığı: **FEN-3-03** (çözümümüz anahtardaki seçeneği doğrulamıyor; alınmadı).

Bağlantılı sorular (`meb-baglanti.json`) da artık sayfanın içinde görsel olarak açılır (sahibin kararı, 2026-12-25); dış bağlantı yok. Görseller `yerel/yedekler/meb-kes.py` ile yerel PDF'lerden kesilir, `yerel/MEB-kaynak/sorular/EK/` altında durur (depoda değil) ve yalnız sınıf girişiyle görünür. "Çözülen anahtar": resmî anahtar yok, sorular çözülerek yazıldı; öğretmen denetimi bekliyor. Girişsiz ziyaretçi sınıf sorularını da aynı biçimde MEB bağlantısıyla çözer.

Sayfa durumu (2026-12-25): G06-02-14 ve G06-03-04 yayın kataloğunda olmadığı için soruları henüz görünmez. G06-02-22'nin katalog sürümünde L06–L10 yok; katalog güncellenene kadar o sorularda seviye bağlantısı çıkmaz.

## Oyun içi MEB durağı

Bölüm bitince, yeni bölüm başlamadan önce `giris/meb-oyun.js` o bölümün konusundaki soruları (en çok 3, son bölümden sonra 5) oyunun içinde açar. `packages/game-sdk/game/masal-bridge.js` `level_completed` → `level_started` olaylarıyla çağırır; oyun kodu değişmez. Önce biten bölümün, sonra önceki bölümlerin çözülmemiş soruları gelir; ilerideki konu sorulmaz. Sonuç, değerlendirme sayfasıyla ortak kayıttadır (`giris/meb-veri.js`). Sınıf oturumu yoksa, çevrimdışıysa ya da soru kalmadıysa durak açılmaz. Yeni oyun eklenince `meb-oyun.js` içindeki temaya bir satır yazılır (test zorunlu tutar).
