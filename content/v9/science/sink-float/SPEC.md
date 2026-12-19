# Batıyor mu? • L01 deney şartnamesi

Aşama 1, 19.12.2026. Altı özgün görev, bir seviye. Tam içerik hattı ve öğretmen onayı bekliyor. Bulgu kaynağı [TYMM Fen Bilimleri programı](https://tymm.meb.gov.tr/assets/pdf/fen-bilimleri-dersi_20260902_111309_119.pdf). 2026–2027 eşlemesi curriculum/grade-06/outcomes/FEN.json içinde. Yerel PDF ile aynı SHA-256 değeri a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. Sayfalar basılı numaralardır. Soru veya metin kullanım izni sonucuna varılmadı. PDF kopyalanmadı.

## 1. Beşinci ünite · Maddenin Ayırt Edici Özellikleri

Ünite s.131, 32 ders saati. Aşağıdakiler s.132 bileşenlerinin özeti ve s.134–136 uygulama bağlantısıdır.

| Kod ve defter | Bileşenler | L01 sınırı |
|---|---|---|
| FB.6.5.3 · G6-FEN-26 | a veriden veya ön bilgiden önerme, b verili ve verisiz iddiaları kıyaslama, c hesap ve tahmin, ç tahmini denetleme | SF-01…06 hesap ve bayrak, SF-04 iddiayı sınama. s.134–135 eşit kollu terazi, g, dereceli silindir, cm³, taşırma veya son−ilk ve oran. Farklı miktarda aynı saf madde ve kapsamlı tablo analizi sonraki içerik. |
| FB.6.5.4 · G6-FEN-27 | a hipotez kurup sınama, b desteklenen hipotezle yeni durumu açıklama | s.135 suya bırakılan çözünmeyen katıların konumları. SF-02 eşit kütle, SF-03 askıda, SF-04 karşı örnek, SF-05/06 yeni tahmin. Açık uçlu gerekçeyi öğretmen ayrıca değerlendirir. |
| FB.6.5.5 · G6-FEN-28 | a katı ve sıvı suyu niteleme, b yoğunluk verisi toplama ve kayıt, c canlılara etkisini yorumlama | s.135–136 SF-06 kısa bağ. Buz ve suyun verisini karşılaştırıp yüzey buzunu görür. Öğrenci yorumu ve ayrıntılı deney bu dilimde puanlanmaz. |
| FB.6.5.6 · G6-FEN-29 | a model önerme, b kanıtla yenileme | s.136 yüzen taka önerisi. Hazır oyuncağı denemek model üretimi kanıtı sağlamaz. Manifestte yok. İleride gövdeyi tasarla, dene ve kanıtla yenile. |

Temel kabuller s.132 ve ön değerlendirme s.133, kütle ve hacim kavramlarını ve özellikle kütlenin nasıl ölçüldüğünü ön öğrenme sayar. Bunları belirli bir önceki sınıfa atfetmez. Hacim ölçüm tekniği için aynı varsayım yapılmaz. s.134 araçlar ve birimler yeniden tanıtılır. Dolayısıyla ilk görevde tam batırma ve taşan su ayrıca gösterilir. Kıskaç etkisinin sıfırlandığı, kabın çıkışa kadar dolu olduğu ve suyun tamamının toplandığı idealleştirilmiş düzenek kullanılır.

## 2. Çakışma ve yasak mekanikler

| Katalogda aday | 2026 program haritası | Bu oyunda sınır |
|---|---|---|
| G06-02-15 Atom Atölyesi | FB.6.5.1 ve 6, tanecik modeli | Tanecik düzenleme, ısıtıp aralığı değiştirme, genleşme ve büzülme yok. Gelecekte tekne tasarımı makroskobik olacak. |
| G06-02-16 Buz Krallığı | FB.6.5.2 ve 5 | Hâl değişimi grafiği, enerji yönü, erime/donma/kaynama noktası ölçümü yok. Yalnız gölün yüzeyindeki buzun konumu ve yaşam bağlantısı var. |
| G06-02-17 Batıyor mu? | FB.6.5.3–6 aday kapsam | Ölçüm, oran, suda yükseklik ve gözlemi kıyaslama ana mekaniktir. |

docs/GAME_CATALOG.json genel aday mekaniklerini verir. Ayrıntılı kodlar docs/GAME_CURRICULUM_MAP_2026.md içindeki tablodandır. Katalogdaki 60/20 ve 80/40 örnekleri zorunlu veri değildir. docs/level-plans/GAME_LEVELS.json içindeki 23 aday satır ve 180 görev bütçesi tamamlanma sayılmaz. L01 bu dilime özgü birleşik prototiptir.

s.135 kaldırma kuvveti özellikle dışarıda bırakılır. Kuvvet hesabı, basınç ve Arşimet bağıntısı oyuna alınmaz. Su ve zeytinyağı tabakası açıkça uygundur, bu tek seviyede uygulanmadı. Tuzlu su oranı bu bölümde doğrulanmadı, ayrı zenginleştirme olarak kapsam dışıdır.

## 3. Görev sözleşmesi

tasks.json içinde act eylem sırası, obj GLB adı ve does görevin ayırt edici işlevidir. Tüm görevlerde m gramla, v cm³ ile, d g/cm³ ile verilir. Kaynak özgün simülasyondur. Bir meyvenin bütün örneklerine genelleme yapılamaz. Her işlem için beklenen cevap, yardım, hata ve onarım GDD §5–7 ile birlikte okunur. Hatasız bağımsız iki kayıt yalnız oturum gözlemidir. Sınav, izinli MEB sorusu ve gecikmeli yeniden ölçüm yoktur.

| Kimlik | Koşul | Doğrulanacak ilişki |
|---|---|---|
| SF-01 | Taşan hacmi göster | 60/120 = 0,5 < 1 → yüzer |
| SF-02 | Kütleyi sabit tut | 60/30 = 2 > 1 → batar |
| SF-03 | Kapalı dengeli oyuncak | 80/80 = 1 → askıda |
| SF-04 | Ağır olan batar iddiası | 120/150 = 0,8 < 1 → yüzer |
| SF-05 | Sebze örneği | 88/80 = 1,1 > 1 → batar |
| SF-06 | Erime ihmal edilen göl buzu | 92/100 = 0,92 < 1 → yüzer |

Yerel olarak önce python -B validate.py, ardından python -B build.py çalışır. İkincisi doğrulanmış veriyi game/content-v9.js içine üretir. Varyant ve görev değişikliğinde oyun birim testi de yenilenir.
