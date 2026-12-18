# Radyo Dedektifi (G06-03-19) — görev yazım şartnamesi

Bu şartname, `tasks.json` içindeki görevlerin nasıl yazılacağını bağlar. Görevler; Kuvvet Arenası (`content/v9/science/force-arena/tasks.json`) ve Pizza İmparatorluğu düzenindedir (seviye → görevler; her görevde soru, çözüm, beceri, mod, kaynak), ek olarak oyun içi etkileşim, kanıt, hata kodu ve onarım eşlemesi taşır.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (repodaki `curriculum/grade-06/source-manifest` ile aynı).
- Süreç bileşenleri: 9. Tablo, PDF s. 32–37 (Dinleme/İzleme), s. 45–51 (Konuşma). 6. sınıf tema tabloları: s. 89–125.
- Program metni alıntılanmaz; kazanım adları kısa referans olarak kullanılır. Bütün dinleme metinleri ve sorular **özgündür** (`"source": "original"`). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.

## 2. Kapsam — yalnız 6. sınıf
Kullanılabilecek kodlar ve süreç bileşenleri (harf = MEB'deki a/b/c/ç/d):

| Kod | Kısa ad | Bileşenler | 6. sınıf notu (MEB açıklaması) |
|---|---|---|---|
| T.D.6.1 | Materyal seçimi | a analiz/görüş, b materyal seçer | dinleme şekli (etkileşimli/etkileşimsiz), amaç, ilgi, ihtiyaç, süre |
| T.D.6.2 | Strateji/yöntem/teknik seçimi | a analiz, b strateji seçer | 6. sınıf stratejileri: **çıkarım yapma, soru sorma, metin yapılarının analizi ve bilgileri organize etme (tanıtıcı, karşılaştırma-zıtlık)**. Yöntemler: katılımlı, katılımsız, not alarak, empati kurarak, seçici, yaratıcı, eleştirel, grup hâlinde dinleme |
| T.D.6.3 | İçerik tahmini | a başlık/görsel/bölümden ipucu + ön bilgi, b mantıklı tahmin, c gerekçe | |
| T.D.6.4 | Bilinmeyen sözcüğün anlamını tahmin | a bağlamdan ipucu, b tahmin, c kaynaktan kontrol | gerekirse cümlenin öncesi/sonrası tekrar dinlenir |
| T.D.6.5 | Yüzey anlam | a ipuçları, b doğrudan verilen bilgi (kavram, düşünce, yönerge, mesaj, açık ana fikir) | |
| T.D.6.6 | Basit çıkarım | a sınırlı bölümden ipucu, b ön bilgi + ipucu → anlam | sınırlı bölüm (bir/birkaç cümle); yardımcı düşünce, neden, koşul, amaç, sonuç, ihtimal, kahramanın amacı/davranış sebebi/anlık duygusu; **kanıt gösterme** beklenir |
| T.D.6.7 | Üst düzey çıkarım | a bütünden ipucu, b anlam | doğrudan verilmeyen ana fikir/ana duygu, sonuç, karakter özellikleri; bütünden kanıt + gerekçe |
| T.D.6.8 | Karşılaştırma | a özellik, b benzerlik, c farklılık | metinler arası karşılaştırmada **dil (kelime seçimi, cümle uzunluğu)** açısından |
| T.D.6.9 | Sınıflandırma | a ölçüt, b inceleme, c gruplama, ç grubu adlandırma | ölçüt verilebilir veya öğrenci belirler |
| T.D.6.10 | Yorumlama | a inceleme, b bakış açısıyla dönüştürme, c kendine özgü yeniden ifade | |
| T.D.6.11 | Hikâye unsurları | a şahıs/varlık, mekân, zaman, olay örgüsü; b unsurlar arası ilişki | |
| T.D.6.12 | Bilgilendirici metin yapısı | a önemli bilgiler, b ilişki | **tanıtıcı, karşılaştırma-zıtlık** metin yapıları; kısa metin |
| T.D.6.13 | Anahtar kelimeler | a belirleme, b ilişki | metinde açıkça geçmeyen kelime de olabilir |
| T.D.6.14 | Bölümler | a giriş-gelişme-sonuç / serim-düğüm-çözüm, b bağlantı | |
| T.D.6.15 | Düşünceyi geliştirme yolları | a belirleme, b içerikle ilişki | **tanık gösterme, sayısal verilerden yararlanma, tanımlama, karşılaştırma, benzetme, örneklendirme** |
| T.D.6.16 | Söz sanatları | a belirleme, b anlatımla ilişki | **karşıtlık, abartma, kişileştirme, konuşturma, benzetme** |
| T.D.6.17 | Söz varlığı | a temayla ilgili unsurlar, b anlam ilişkileri | eş/yakın/zıt anlam, terim, gerçek/mecaz, eş sesli, deyim, atasözü, kalıp söz; yabancı kökenli yaygınlaşmamış kelimenin Türkçesi |
| T.D.6.18 | Çoklu ortam | a ögeleri belirleme, b anlam ilişkisi | eş anlam oluşturma / anlamı destekleme / tek başına anlam oluşturma |
| T.D.6.19 | Özetleme | a çözümleme, b önemli-önemsiz, c kendi cümleleriyle sıralı ifade | |
| T.D.6.20 | Değerlendirme | a ölçüt, b inceleme, c karşılaştırma, ç yargı | 6. sınıf: **içerik** (şahıs/varlık, davranış, karakter, olay; görüşler, ana/yardımcı düşünce, seçilen örnekler) |
| T.D.6.21 | Eleştirme | a sorgulama, b olumlu/olumsuz yargı, c gerekçe/alternatif | 6. sınıf: **başlık ve içerik** |
| T.D.6.22 | Probleme çözüm | a problem tanımı, b özet, c alternatif çözüm, ç en uygun çözüm, d süreç değerlendirme | 6. sınıf: **çözümüyle birlikte verilen bir probleme alternatif çözüm** üretir |
| T.D.6.23 | Dinleme sürecini değerlendirme | a güçlü/gelişmeye açık yön, b tedbir | |
| T.K.6.4 | Soru sorma | a bağlam, b bağlama uygun soru | 6. sınıf: **sözde soru** (cevap beklemeyen soru) |
| T.K.6.13 | Sözlü yorum | a, b, c | |
| T.K.6.14 | Sözlü özet | a, b, c | |
| T.K.6.15 | Sözlü değerlendirme | a, b, c, ç | |
| T.K.6.17 | Sözlü eleştiri | a, b, c | |
| T.K.6.24 | Konuşma sürecini değerlendirme | a, b | |

**Kapsam dışı (kullanma):** ikna teknikleri ve medya içeriğini sorgulama (6. sınıf sütunu "*", 7–8. sınıf); sebep-sonuç ve problem-çözüm metin yapısı (7. sınıf); dilin/organizasyonun değerlendirilmesi ve eleştirisi (7. sınıf). Sıralı-kronolojik ve öyküleyici yapı yalnız "önceki sınıf tekrarı" olarak kullanılabilir.

## 3. Oyun kurgusu
Öğrenci, ERA Radyo'nun genç dedektifidir. Şehirde küçük gizemler çıkar; ipuçları yalnız radyo yayınlarındadır (anons, haber bülteni, röportaj, radyo tiyatrosu, belgesel, telsiz, dinleyici hattı, podcast). Rehber karakter: **Frekans** (robot yapımcı). Gerçek kişi adı, marka, reklam, satın alma, süre baskısı, can kaybı yoktur. Kişiler kurmacadır; gerçek tarih/bilim bilgisi yalnız kesin ve yaygın bilinen olgulardan alınır.

Her temanın bir **vakası** vardır; tema sonundaki "VAKA" seviyesi o temanın bütün becerilerini bağımsız ve yeni yayınlarla ister.

### Oyun araçları (HTML, dokunmatik, Android tablet)
| Araç (`mechanic`) | Ne yapar |
|---|---|
| `radyo` | Oynat/durdur, 5 sn geri, bölüm tekrar, hız 0,85×/1×. Döküm (yazılı metin) görev bitene dek gizli; sonra "dökümü göster" ile gözden geçirilir. Tekrar dinleme serbest, puan düşürmez, sayısı kaydedilir. |
| `pin` | Dinlerken ipucunu duyduğu anda 📌 dokunur; işaret, yayının bölüm (segment) numarasına bağlanır. Kanıt gerektiren her görevde zorunludur. |
| `kartlar` | Kartları sürükleyip yuvaya koyma: sınıflama, sıralama, eşleştirme. |
| `ip_panosu` | Kanıt kartını (pin) sonuç kartına iple bağlama; çıkarım/değerlendirme için. |
| `sozluk` | Bağlamdan anlam tahmini → oyun içi sözlükte kontrol → tahmini onayla/düzelt (T.D.6.4.c). Sözlük tanımları özgündür. |
| `frekans` | Dinlemeden önce yalnız başlık/jingle/ilk cümle; tahmin kartı + gerekçe kartı; dinledikten sonra "tuttu / tutmadı, çünkü…". |
| `iki_kanal` | İki yayını yan yana dinleme; benzerlik/farklılık tablosu. |
| `ozet_makinesi` | Önemli/önemsiz ayırma → sıraya koyma → "kendi cümlenle" kartı seçme veya yazma (metindeki cümlenin aynısı kabul edilmez). |
| `juri_masasi` | Ölçüt seçme → kanıt pinleri → yargı + gerekçe/alternatif. |
| `cozum_ofisi` | Problem tanımı → özet → alternatif çözüm → en uygun çözüm ve gerekçe. |
| `muhabir_mikrofonu` | Konuşma görevleri: cihazda yerel ses kaydı (yüklenmez, silinebilir), dinleyip öz-değerlendirme rubriği; mikrofon yoksa kartlarla sözlü plan kurup sesli okuma. Otomatik puanlanmaz; rubrik + öğretmen onayı. |
| `ekran` | Çoklu ortam: yayına eşlik eden görsel/yazı/ses efekti kartı. |

### Rastgele denemeyle ustalık yok
- Seçmeli her görevde cevap **ve** kanıt (pin ya da kanıt kartı) birlikte doğru olmalı.
- Yanlışta seçenek tekrar seçtirilmez; önce hatanın nedeni gösterilir, sonra aynı beceriden **farklı** bir mini görev gelir.
- Seviye ustalığı: bağımsız görev + farklı yayındaki bir başka görev, yardımsız ve kanıtlı doğru.

### Aşama düzeni (MEB'in önerdiği Kademeli Sorumluluk Devri: ben yaparım → birlikte yaparız → sen yaparsın)
**Tam seviye (6 görev, sıra sabit):**
1. `model` — Frekans çözer, öğrenci izler ve bir kritik adımı kendisi yapar (ör. pini koyar).
2. `guided` — öğrenci yapar, her adımda ipucu açık.
3. `guided_faded` — öğrenci yapar, ipucu yalnız istenirse; adım listesi gizli.
4. `diagnostic` — "Çırak Dedektif" iki çözüm getirir (biri hatalı); öğrenci hatalı adımı bulur, düzeltir, nedenini seçer.
5. `independent` — **daha önce hiç kullanılmamış** yeni yayın, yardım yok; cevap ve gerekçe ayrı değerlendirilir.
6. `transfer` — başka türde yeni yayın (ör. anons → röportaj) ya da sözlü ürün (muhabir mikrofonu); yardım yok.

**Birleşik dinleme seviyesi (6–8 görev):** okuma karşılığı başka oyunda öğretilen kodları yalnız dinlemeye özgü yönüyle işler. Her kod için en az bir `model` (kısa, okuma oyununa atıflı: "Bunu okurken X oyununda yaptın; dinlerken farkı şu…") ve en az bir `independent` görev; birer `diagnostic` ve karma görev.

**VAKA seviyeleri:** 5 görev, hepsi `case`, hepsi yeni yayın, yardım yok, temanın farklı kodlarını karıştırır.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Resmî kodlarla (T.O = okuma, T.D = dinleme) eşleme: 6. sınıf Türkçe oyunlarının hiçbiri T.D kodu almaz; Radyo Dedektifi T.D.6.1–6.23'ün **tek** sahibidir, bu yüzden 23 kodun hepsi burada vardır. Okumadaki ikiz beceri başka oyunda öğretiliyorsa burada **birleşik ve dinlemeye özgü** işlenir; hiçbir oyunun almadığı beceriler **tam seviye** alır.

| T.D kodu | Okuma ikizi | İkizi öğreten oyun | Radyo Dedektifi'nde |
|---|---|---|---|
| 6.1 materyal seçimi | T.O.6.1 | — | tam seviye |
| 6.2 strateji/yöntem | T.O.6.3 | — | tam seviye |
| 6.3 tahmin | T.O.6.4 | — | tam seviye |
| 6.4 bağlamdan sözcük | T.O.6.5 | Kelime Dedektifi | birleşik: yalnız duyulan sözcük (eş sesli, vurgu, cümleyi geri sarıp dinleme) |
| 6.5 yüzey anlam | T.O.6.6 | Mesaj Dedektifi, Hikâye Dedektifi | birleşik: anons/yönerge, konuşmacı ayırma, not alma |
| 6.6 basit çıkarım | T.O.6.8 | İki Anlamlı Dünya, Mesaj Dedektifi, Olay Zinciri, Görev Planlayıcısı, Gizli Mesaj | birleşik: sesli ipucu (tonlama, duraklama, ses efekti, arka plan sesi) |
| 6.7 üst düzey çıkarım | T.O.6.9 | Hikâye Dedektifi (konu, ana fikir, ana duygu), Olay Zinciri (bütünden sonuç/amaç) | birleşik (6.6 ile) |
| 6.8 karşılaştırma (dil) | T.O.6.10 | — | tam seviye |
| 6.9 sınıflandırma | T.O.6.11 | Kim Kimdir? (kişiler) | birleşik: kişi değil bilgi/olay sınıflama |
| 6.10 yorum | T.O.6.12 | — | tam seviye |
| 6.11 hikâye unsurları | T.O.6.13 | Olay Zinciri | birleşik: radyo tiyatrosu, mekân/zaman yalnız sesle |
| 6.12 bilgilendirici yapı | T.O.6.14 | Kanıt Avcısı, Yazarlar Kulübü | birleşik: dinlerken bilgi haritası |
| 6.13 anahtar kelime | T.O.6.15 | — | tam seviye |
| 6.14 bölümler | T.O.6.16 | Gizli Mesaj | birleşik (radyo tiyatrosu: jingle/geçiş müziğiyle bölümler) |
| 6.15 düşünceyi geliştirme | T.O.6.18 | Kanıt Avcısı | birleşik: sözlü sayısal veri, tanık gösterme röportajı |
| 6.16 söz sanatları | T.O.6.19 | İki Anlamlı Dünya | birleşik: konuşturma/kişileştirme seslendirmesi |
| 6.17 söz varlığı | T.O.6.20 | Kelime Eşleştirme, Deyimler Ülkesi, Bilgelik Hazinesi, İki Anlamlı Dünya | birleşik ve en az: deyim/atasözü/eş-zıt **alıştırması yapılmaz**; yalnız yayında duyulan temayla ilgili sözcüğün anlam ilişkisi |
| 6.18 çoklu ortam | T.O.6.7 (görsel) | — | tam seviye |
| 6.19 özet | T.O.6.21 | — | tam seviye |
| 6.20 değerlendirme | T.O.6.22 | — | tam seviye |
| 6.21 eleştirme | T.O.6.23 | Kanıt Avcısı | tam seviye ama sözlü ürünle (T.K.6.17) ve başlık eleştirisiyle ayrışır |
| 6.22 probleme çözüm | T.O.6.24 | — | tam seviye |
| 6.23 süreç değerlendirme | T.O.6.25 | — | tam seviye |
| T.K.6.4, 6.13, 6.14, 6.15, 6.17, 6.24 | — | — (Karakter Tasarımcısı T.K.6.11/6.20, Hikâye Stüdyosu T.K.6.6/6.18 alır) | konuşma görevleri |

**Yasak (başka oyunların özgün döngüsü):** deyim/atasözü anlam eşleştirme, eş-zıt anlam eşleştirme, kişi/karakter karşılaştırma, neden-sonuç zinciri kurma, paragraf yapısı, yazım-noktalama, karakter betimleme, yaratıcı hikâye yazma.

**Dinlemeye özgülük:** her görevin `audioCue` alanı, cevabın neden okunarak değil **dinlenerek** bulunduğunu söyler (konuşmacı değişimi, tonlama, vurgu, duraklama, ses efekti, arka plan sesi, telsiz parazitinde tekrar isteme, geri sarma, hız ayarı, not alma). Görevlerin en az yarısında ses özelliği cevabın parçasıdır.

## 5. Seviye listesi (25 seviye, 158 görev: 143 özgün + 15 MEB yuvası)
| L | Seviye | Kodlar | Tür | Görev | Tema |
|---:|---|---|---|---:|---|
| 1 | Dinleme Planı: Strateji ve Yöntem | T.D.6.2 | tam | 6 | 1 Dilimizin Zenginliği |
| 2 | Frekans Tahmini | T.D.6.3 | tam | 6 | 1 |
| 3 | Not Defteri: Anahtar Kelimeler | T.D.6.13 | tam | 6 | 1 |
| 4 | Kulak Avı: Duyduğunu Yakala | T.D.6.4, 6.5, 6.17 | birleşik | 6 | 1 |
| 5 | VAKA 1 — Kayıp Kelimeler | 6.2–6.5, 6.13, 6.17 | vaka | 5 | 1 |
| 6 | Yayın Seçimi | T.D.6.1 | tam | 6 | 2 Bağımsızlık Yolu |
| 7 | Radyo Tiyatrosu | T.D.6.11, 6.14, 6.16 | birleşik | 6 | 2 |
| 8 | VAKA 2 — Kayıp Bayrak Yayını | 6.1, 6.4, 6.5, 6.11, 6.14, 6.16, 6.17 | vaka | 5 | 2 |
| 9 | Sesli İpuçları: Çıkarım | T.D.6.6, 6.7 | birleşik | 6 | 3 Farklı Dünyalar (6.7: 4–6. tema) |
| 10 | Görüntülü Yayın: Çoklu Ortam | T.D.6.18 | tam | 6 | 3 |
| 11 | Dinleyici Jürisi: Değerlendirme | T.D.6.20, T.K.6.15 | tam | 6 | 3 |
| 12 | Dedektif Günlüğü | T.D.6.23, T.K.6.24, T.K.6.4 | tam | 6 | 3 |
| 13 | VAKA 3 — Dünya Frekansı | 6.4–6.6, 6.17, 6.18, 6.20, 6.23 | vaka | 5 | 3 |
| 14 | Bakış Açısı Stüdyosu: Yorum | T.D.6.10, T.K.6.13 | tam | 6 | 4 İletişim ve Sosyal İlişkiler |
| 15 | Bilgi Dosyası: Sınıfla, Geliştir, Haritala | T.D.6.9, 6.15, 6.12 | birleşik | 8 | 4 (6.12: 6. tema, ön çalışma) |
| 16 | VAKA 4 — Mahalle Hattı | 6.1, 6.2, 6.6, 6.7, 6.9, 6.10, 6.15 | vaka | 5 | 4 |
| 17 | İki Kanal: Karşılaştırma | T.D.6.8 | tam | 6 | 5 Bilim ve Teknoloji |
| 18 | Dosya Özeti | T.D.6.19, T.K.6.14 | tam | 6 | 5 |
| 19 | Eleştirmen Masası | T.D.6.21, T.K.6.17, T.K.6.4 | tam | 6 | 5 |
| 20 | VAKA 5 — Bilim Bandı | 6.2, 6.7, 6.8, 6.19, 6.21, 6.23 | vaka | 5 | 5 |
| 21 | Çözüm Ofisi | T.D.6.22 | tam | 6 | 6 Lider Ruhlar |
| 22 | VAKA 6 — Liderlik Yayını | 6.1, 6.7, 6.12, 6.22, 6.23 | vaka | 5 | 6 |
| 23 | Onarım Laboratuvarı: Duyulan mı, Varsayılan mı? | 6.5, 6.6, 6.7 | onarım | 5 | tekrar |
| 24 | Bağımsız Akademik Sınav | karma | sınav | 10 | sınav |
| 25 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | yuva | 15 | değerlendirme |

Görev kimlikleri: Bölüm A (L1–8) 001–046; Bölüm B (L9–16) 047–094; Bölüm C (L17–24) 095–143; L25 → 144–158 (yazılmaz, yuva).
Yayın kimlikleri: Bölüm A B01–B29; Bölüm B B30–B59; Bölüm C B60–B89.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.) şu nesnedir:
```json
{ "broadcasts": [ ... ], "tasks": [ ... ] }
```

### Yayın
```json
{ "id": "B01", "kind": "anons|haber|röportaj|radyo tiyatrosu|belgesel|telsiz|dinleyici hattı|podcast|tanıtım",
  "title": "…", "theme": 1, "seconds": 45,
  "segments": [ { "n": 1, "speaker": "Spiker", "tone": "sakin|heyecanlı|endişeli|fısıltı|şaşkın|kararlı|alaycı…", "sfx": "yağmur sesi (isteğe bağlı)", "pause": false, "text": "…" } ],
  "screen": [ { "n": 2, "kind": "görsel|yazı|ses efekti", "desc": "…" } ] }
```
- 6. sınıfa uygun, doğal Türkçe; bir yayın 40–160 kelime, 3–8 bölüm. Yazım ve noktalama kusursuz.
- Konu temaya uygun; kurmaca kişi adları (Türkçe, çeşitli); şiddet, korku, marka, reklam, gerçek kişi alıntısı yok. Gerçek olgu kullanılırsa kesin ve yaygın bilinen olsun (ör. TBMM 23 Nisan 1920'de açıldı).
- `screen` yalnız çoklu ortam görevlerinde.
- `tone`, `sfx`, `pause` seslendirme yönergesidir (kayıt/TTS için) ve dinlemeye özgü ipucunu taşır; cevap bunlara dayanıyorsa `audioCue` bunu söyler ve `evidence.segments` o bölümü gösterir.
- Seslendirme: ücretsiz/yerel (cihaz TTS veya gönüllü kayıt); ücretli ses servisi yok.

### Görev
```json
{ "id": "001", "level": 1, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.D.6.2"], "components": ["T.D.6.2.a", "T.D.6.2.b"],
  "skill": "Dinleme stratejisi seçimi", "broadcast": "B01",
  "audioCue": "Cevabın neden dinleyerek bulunduğu (tonlama, konuşmacı, ses efekti, geri sarma…)",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "pin|kartlar|ip_panosu|sozluk|frekans|iki_kanal|ozet_makinesi|juri_masasi|cozum_ofisi|muhabir_mikrofonu|ekran",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "secim", "options": [ { "id": "a", "text": "…", "correct": true },
                                                { "id": "b", "text": "…", "error": "E_ASSUME", "why": "…" } ],
                   "pin": { "targets": [3] } },   // biçim: aşağıdaki "Etkileşim (kanonik biçim)"
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür)",
  "evidence": { "segments": [3], "quote": "yayından birebir kısa parça" },
  "rubric": ["yalnız açık uçlu/konuşma görevlerinde ölçütler"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_ASSUME": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_ASSUME": 23 },
  "help": "full|on_request|none",
  "source": "original" }
```
- `evidence.quote`, ilgili segment metninin **birebir** alt dizgesidir (doğrulama betiği kontrol eder).
- Her yanlış seçeneğin bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır.
- `independent`, `transfer`, `case` ve `exam` görevlerinde `help: "none"`, `hints` boş olabilir; `model`: `full`; `guided`: `full`; `guided_faded`: `on_request`; `diagnostic`: `on_request`.
- `diagnostic` görevlerinde öğrenciye gösterilen iki çözüm `interaction.shown` içindedir (`solutions` ya da `items`); "hatalı adım + neden" seçimi `options` ile verilir.
- Konuşma (T.K) görevleri `mechanic: "muhabir_mikrofonu"`, `interaction.type: "kayit"` ve 3–4 maddelik `rubric` taşır; `solution` örnek doğru cevaptır.
- Görevler gerçekten farklı olmalı: yalnız ad/sayı değiştirilmiş kopya yok; `independent`, `transfer`, `case` ve `exam` yayını daha önce hiçbir görevde kullanılmamıştır. Aynı seviyedeki görevler en az 3 farklı yayın kullanır (5–6 görev).

### Etkileşim (kanonik biçim)
`interaction` her görevde tek biçimdedir; `validate.py` bunu katı denetler. Cevap anahtarı yalnız burada tutulur; metinler, cevaplar, hata kodları ve açıklamalar değişmeden bu kalıba yerleşir.

**Ortak alanlar**
- `type` ∈ `secim | coklu_secim | pin | siniflama | eslestirme | siralama | tablo | yazma | kayit | adimli`.
- `pin` (isteğe bağlı, her türde): `{ "targets": [bölüm no], "traps": [ { "segment": n, "error", "why" } ], "prompts": ["…"] }`. Kanıt pini adımıdır; hedefler yayının bölüm numaralarıdır (ikinci yayın `broadcast2` bölümleri `100 + n`). `prompts` pin yuvalarının etiketleridir. Saf pin görevi: `{ "type": "pin", "pin": {…} }`.
- `shown` (isteğe bağlı): öğrenciye gösterilen malzeme; özgün anahtarlarıyla durur: `solutions` (Çırak çözümleri `[{by, steps}]`), `dictionary` (oyun içi sözlük satırları), `items` (tanı görevinde gösterilen çözüm/not metinleri).
- `label` (isteğe bağlı): adımın kısa adı (ör. "Yapı", "Ölçüt", "yöntem").
- Her `error` hata kodu tablosundandır ve görevin `feedback` ile `repair` alanında bulunur; her `error` yanında `why` (öğrenciye nedeni açıklayan cümle) vardır. Özgün `why` yoksa görevin `feedback[error]` cümlesi kullanılır.

**Türler**
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id:"a", text, correct:true} \| {id, text, error, why} ]` | `secim` tam 1, `coklu_secim` en az 2 doğru |
| `siniflama` / `eslestirme` | `items: [{id:"i1", text}]`, `slots: [{id:"s1", text}]`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar; `null` = hiçbir yuvaya girmeyen çeldirici kart |
| `siralama` | `items`, `key: {order: [ids], discard: [ids]}`, `traps` | `order + discard` her kartı tam bir kez içerir |
| `tablo` (✔/✘ ızgarası) | `rows: [{id:"r1", text}]`, `cols: [{id:"c1", text}]`, `key: {rowId: {colId: true\|false}}`, `traps: [{row, col, value, error, why}]` | her satır × sütun dolu; tuzak değeri doğru değerden farklı |
| `yazma` / `kayit` | `slots: ["istem"]` (isteğe bağlı), `answer` (kısa beklenen cevap, isteğe bağlı), `traps: [{pattern, error, why}]` | `pattern` öğretmen/öz-denetim için gözlenebilir hata örüntüsüdür; `rubric` görev düzeyinde kalır |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; adımlar yukarıdaki türlerden biridir (iç içe `adimli` yok). Bir görev seçim + eşleme gibi birden çok parça isterse kullanılır |

**Tuzak (`traps`) biçimleri**
- `siniflama`/`eslestirme`: `{item, slot, error, why, text?}` (kart yanlış yuvaya; `text` seçenekli eski yazımdaki özgün yanlış seçenek metnidir), `{slot, empty:true, error, why, text?}` (yuva boş bırakılır), `{text, error, why}` (kart→yuva ile ifade edilemeyen kavram yanılgısı).
- `siralama`: `{item, slot:"order"|"discard", error, why}` (atılacak kart özete alınır / gerekli kart atılır), `{order:[ids], error, why}` (yanlış sıra).

**Örnek (`adimli`)**
```json
{ "type": "adimli",
  "steps": [ { "type": "secim", "label": "Yapı", "options": [ {"id":"a","text":"karşılaştırma-zıtlık","correct":true},
                                                              {"id":"b","text":"tanıtıcı","error":"E_STRUCTURE","why":"…"} ] },
             { "type": "eslestirme", "items": [ {"id":"i1","text":"…"} ], "slots": [ {"id":"s1","text":"Hız"} ],
               "key": {"i1":"s1"}, "traps": [ {"slot":"s1","empty":true,"error":"E_COMPARE","why":"…"} ] } ],
  "pin": { "targets": [1, 5] } }
```

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım |
|---|---|---|
| E_STRATEGY | amaca uymayan strateji/yöntem | 1 |
| E_PREDICT | ipucuna dayanmayan tahmin / gerekçesiz tahmin | 2 |
| E_VOCAB | bağlamı kullanmadan anlam tahmini | 4 |
| E_DETAIL | ayrıntıyı kaçırma/karıştırma (kim, ne, nerede, ne zaman) | 4 |
| E_MAIN | ayrıntıyı ana fikir/mesaj sanma | 4 |
| E_KEYWORD | içeriği yansıtmayan anahtar kelime | 3 |
| E_LEXICAL | anlam ilişkisi (eş/zıt/mecaz/deyim) karışıklığı | 4 |
| E_MATERIAL | amaca/ihtiyaca uymayan materyal | 6 |
| E_STORY | hikâye unsuru karışıklığı | 7 |
| E_SECTION | bölüm karışıklığı | 7 |
| E_FIGURE | söz sanatı karışıklığı | 7 |
| E_LITERAL | çıkarım yerine yüzeyde kalma | 9 |
| E_MEDIA | çoklu ortam ilişkisi karışıklığı | 10 |
| E_CRITERION | ölçütsüz/ölçüt dışı değerlendirme | 11 |
| E_REFLECT | süreç değerlendirmesinde somut tedbir yok | 12 |
| E_PARTIAL | bütün yerine tek bölüme dayanan çıkarım | 9 |
| E_CLASSIFY | ölçüte uymayan gruplama | 15 |
| E_PERSPECTIVE | bakış açısını koruyamama | 14 |
| E_DEVELOP | düşünceyi geliştirme yolu karışıklığı | 15 |
| E_COMPARE | yalnız benzerlik ya da yalnız farklılık / ölçüt dışı karşılaştırma | 17 |
| E_SUMMARY | önemsiz bilgiyi alma, sırayı bozma ya da kopyalama | 18 |
| E_CRITIQUE | gerekçesiz yargı / alternatifsiz olumsuz yargı | 19 |
| E_STRUCTURE | metin yapısını yanlış tanıma | 15 |
| E_SOLUTION | probleme uymayan / uygulanamaz çözüm | 21 |
| E_ASSUME | duyulmayanı duyulmuş sanma (varsayım) | 23 |
| E_OVERREACH | kanıtsız, aşırı çıkarım | 23 |
| E_EVIDENCE | doğru cevap ama yanlış/eksik kanıt | 23 |
