# Görev Planlayıcısı — 180 mevcut görevin özgün öğrenme ve değerlendirme tasarımı

- Ders/konu: 6. sınıf Türkçe — amaç-sonuç ilişkileri ve planlama.
- 180 kayıt mevcut Hivebound isteklerine ID ile bire bir bağlıdır; yeni, oyundan kopuk level değildir.
- Dağılım: T.O.6.26 = 60; T.D.6.24 = 60; T.Y.6.16 = 60; T.K.6.19 bu oyuna atanmadı.
- Okuma ve dinleme sorularında her görev için üç somut plan, tek doğru seçenek, görev koşullarından türetilen gerekçe ve iki ayrı yanlış-anlama geri bildirimi vardır.
- Dinleme metni `speechSynthesis` ile yeniden dinlenebilir. Ses motoru yoksa dinleme ölçülmedi olarak kalır.
- Yazma görevinde kısa yanıt cihazda tutulur ve öğrenciye öz değerlendirme ölçütleri gösterilir; bu işaretleme öğretmen puanı veya resmî ustalık değildir.
- Amaç bildiren dil ve planlama/zaman yönetimi içerik odaklarıdır; MEB sorusu ya da ayrı kodlu çıktı diye etiketlenmez.
- Tam görev verisi: [runtime learning-tasks.json](../hivebound/app/data/learning-tasks.json).

## Görevlerin tamamı

### 1. İlk bal damlaları — `sweet-start`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kovanın balı azaldı; altı damla nektara ihtiyacımız var. Yakında nektarı az olan birkaç çiçeklik, biraz ötede ise tek başına altı damladan fazlası olan ayçiçeği var. Seç: kısa uçuşlarla iki çiçeklikten topla ya da daha uzağa gidip ayçiçeğinden topla. Seçtiğin yolu dene, nektarı kovana getir; sonra Arı Günlüğü’ndeki seçeneklerde oyun kanıtını ve karar gerekçeni işaretle.
- Soru: “İlk bal damlaları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 nektar istiyor.
- B (doğru): 6 nektar topla ve kovana getir — Doğru plan: 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 2. İlk bal kavanozlarımız — `first-honey`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Bal Presi nektarı bala çeviriyor. Üretimin sürmesi için presi besle ve bana üç kavanoz bal getir.
- Soru: “İlk bal kavanozlarımız” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Özlem Hoca’ya başka bir ürünü teslim et — Hedef ürünü kontrol et: yalnız metinde istenen ürünler koşulu tamamlar.
- B: İstenen ürünleri üret, Özlem Hoca’ya teslim etme — Metindeki amaç teslim etmeyi de içeriyor; ürünü yalnız üretmek yetmez.
- C (doğru): 3 bal ürününü Özlem Hoca’ya teslim et — Doğru plan: 3 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 3 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 3. Kovana yeni bir dost — `first-friend`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kovanda birden fazla arıya yer var. Dışarıda çekingen yabani arılar dolaşıyor. Haritada Komşu Arıların Biraz Dağınık Yuvası’nı işaretledim; biriyle arkadaşlık dansı yapıp onu eve getir.
- Soru: “Kovana yeni bir dost” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Arıları bul ama arkadaşlık kurup kovana katma — Bulmak tek başına yetmez; metin arkadaşlık kurup kovana katmanı istiyor.
- B (doğru): 1 yeni arıyla arkadaş ol ve kovana getir — Doğru plan: 1 yeni arıyla arkadaş ol ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: İstenen sayıdan bir eksik arıyı kovana kat — Sayı koşulunu yeniden say; bütün istenen arılar kovana katılmalı.
- Doğru yanıt gerekçesi: Doğru plan: 1 yeni arıyla arkadaş ol ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 4. Herkese arı ekmeği — `bee-bread`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bir Arı Ekmeği Fırını kurup bana iki somun pişir. Polen çiçekliklerde, su göletlerde.
- Soru: “Herkese arı ekmeği” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: Arı Ekmeği Fırını kur; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu planı, herkese arı ekmeği hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 5. Duvarlara balmumu — `wax-walls`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Balmumu Atölyesi ağaç reçinesiyle balı balmumuna dönüştürür. Bir atölye kurup bana dört balmumu getir. Balını saklamak istediğinde atölyeyi kendi panelinden duraklatabilirsin.
- Soru: “Duvarlara balmumu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Balmumu Atölyesi kur — Eksik plan: “4 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 4 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “Balmumu Atölyesi kur” koşulunu da yapmalısın.
- C (doğru): Balmumu Atölyesi kur; 4 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: Balmumu Atölyesi kur; 4 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Balmumu Atölyesi kur; 4 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 6. Büyümek için yer aç — `room-to-grow`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Dostlarımızın uyuyacak bir yere ihtiyacı var. Dört rahat yataklı bir Arı Yatakhanesi kur.
- Soru: “Büyümek için yer aç” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): Arı Yatakhanesi kur — Doğru plan: Arı Yatakhanesi kur. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: Malzemeleri topla ama yapıyı kurma — Metin yapının kurulmasını istiyor; malzeme toplamak tek başına yetmez.
- C: Başka bir yapı kur — İstenen yapının adını metinden bul ve onu kur.
- Doğru yanıt gerekçesi: Doğru plan: Arı Yatakhanesi kur. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 7. Kovanda şenlik var — `more-friends`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Üç yeni dostla kovan tam bir yuvaya dönüşür. Karahindiba tepelerinde, göletlerde ve ormanda başka arılar var.
- Soru: “Kovanda şenlik var” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: İstenen sayıdan bir eksik arıyı kovana kat — Sayı koşulunu yeniden say; bütün istenen arılar kovana katılmalı.
- B (doğru): 3 yeni arıyla arkadaş ol ve kovana getir — Doğru plan: 3 yeni arıyla arkadaş ol ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Arıları bul ama arkadaşlık kurup kovana katma — Bulmak tek başına yetmez; metin arkadaşlık kurup kovana katmanı istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 3 yeni arıyla arkadaş ol ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 8. Işıldayan altın polen — `golden`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Uzaklardaki bazı çiçeklerde altın polen ışıldıyor; onu yalnızca sen taşıyabilirsin. Haritada bir tanesini işaretledim. Bana bir tanecik getir.
- Soru: “Işıldayan altın polen” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen ürününü Özlem Hoca’ya teslim et. Bu planı, ışıldayan altın polen hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 9. Eski petek, eski hikâye — `old-stories`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Büyükannem ormanın ötesindeki kocaman, eski bir petekten söz ederdi. Nerede olabileceğini haritada işaretledim. Gidip bakar mısın?
- Soru: “Eski petek, eski hikâye” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Hedefi haritada gör ama oraya gitme — Haritada görmek ziyaret etmek değildir; hedef bölgeye gitmelisin.
- B (doğru): Eski Petek noktasına git — Doğru plan: Eski Petek noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Başka bir bölgeye git — Hedef bölgeyi metindeki yer adıyla karşılaştır.
- Doğru yanıt gerekçesi: Doğru plan: Eski Petek noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 10. Kovanda büyük şölen — `feast`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Yaptığın her şeyi kutlayalım! Kovan şöleni için on iki bal, dört arı ekmeği ve üç altın polen getir.
- Soru: “Kovanda büyük şölen” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 12 bal + 4 arı ekmeği + 3 altın polen ürününü Özlem Hoca’ya teslim et — Doğru plan: 12 bal + 4 arı ekmeği + 3 altın polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: Özlem Hoca’ya başka bir ürünü teslim et — Hedef ürünü kontrol et: yalnız metinde istenen ürünler koşulu tamamlar.
- C: İstenen ürünleri üret, Özlem Hoca’ya teslim etme — Metindeki amaç teslim etmeyi de içeriyor; ürünü yalnız üretmek yetmez.
- Doğru yanıt gerekçesi: Doğru plan: 12 bal + 4 arı ekmeği + 3 altın polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 11. Sisin ötesinde — `past-the-mist`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Sis aradan uçabileceğimiz kadar inceldi! Eski hikâyelerde öte taraftaki lavantaların içinde minik bir evden söz ediliyor. Nerede olabileceğini işaretledim.
- Soru: “Sisin ötesinde” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Hedefi haritada gör ama oraya gitme — Haritada görmek ziyaret etmek değildir; hedef bölgeye gitmelisin.
- B: Başka bir bölgeye git — Hedef bölgeyi metindeki yer adıyla karşılaştır.
- C (doğru): Mor Çatılı Ev noktasına git — Doğru plan: Mor Çatılı Ev noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Mor Çatılı Ev noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 12. Morlar içinden bir dost — `lavender-friend`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Ötedeki mor tepelerde Lavanta Arıları vızıldıyor. Biriyle dans edip onu eve getirir misin?
- Soru: “Morlar içinden bir dost” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 Lavanta Arısı bulup kovana kat. Bu planı, morlar içinden bir dost hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 13. Kehribar korusunun reçinesi — `amber-resin`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kehribar Korusu’nda en güzel reçine ağaçlardan damlıyor. On birim reçineyi kovana taşı; Balmumu Atölyesi üretime koyulsun.
- Soru: “Kehribar korusunun reçinesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 9 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 10 reçine istiyor.
- B (doğru): 10 reçine topla ve kovana getir — Doğru plan: 10 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 10 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 10 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 14. İçi vızıldayan koca meşe — `hollow-oak`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kehribar Korusu’nun derinliklerinde, içine koca bir kovanın sığacağı kadar büyük bir ağaç var. Haritada işaretledim. Gidip bakar mısın?
- Soru: “İçi vızıldayan koca meşe” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Başka bir bölgeye git — Hedef bölgeyi metindeki yer adıyla karşılaştır.
- B: Hedefi haritada gör ama oraya gitme — Haritada görmek ziyaret etmek değildir; hedef bölgeye gitmelisin.
- C (doğru): Koca Meşe noktasına git — Doğru plan: Koca Meşe noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Koca Meşe noktasına git. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 15. Ay kuyusunun dileği — `moonwell`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’nda aydan bir parça saklı derler. Orayı ziyaret et; bir dilek tutmam için üç altın polen getir.
- Soru: “Ay kuyusunun dileği” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Ay Kuyusu noktasına git — Eksik plan: “3 altın polen ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B (doğru): Ay Kuyusu noktasına git; 3 altın polen ürününü Özlem Hoca’ya teslim et — Doğru plan: Ay Kuyusu noktasına git; 3 altın polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 3 altın polen ürününü Özlem Hoca’ya teslim et — Eksik plan: “Ay Kuyusu noktasına git” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Ay Kuyusu noktasına git; 3 altın polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 16. Kocaman bir arı ailesi — `big-family`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bizim kovan, yabani arılar, meşedeki eski kovan… Herkesi bir araya getirelim: sekiz yardımcı arı, yirmi bal ve on balmumuyla bir şölen!
- Soru: “Kocaman bir arı ailesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 yeni arıyla arkadaş ol ve kovana getir; 20 bal + 10 balmumu ürününü Özlem Hoca’ya teslim et. Bu planı, kocaman bir arı ailesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 17. Üç okun gösterdiği yer — `three-arrows`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Sağa Sola Şaşıran Direk yine kafaları karıştırmış. Önce direğin yanına uğra, sonra kovanın kahvaltısı için altı damla nektar getir.
- Soru: “Üç okun gösterdiği yer” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Yön Direği noktasına git — Eksik plan: “6 nektar topla ve kovana getir” koşulunu da yapmalısın.
- B: 6 nektar topla ve kovana getir — Eksik plan: “Yön Direği noktasına git” koşulunu da yapmalısın.
- C (doğru): Yön Direği noktasına git; 6 nektar topla ve kovana getir — Doğru plan: Yön Direği noktasına git; 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Yön Direği noktasına git; 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 18. Nilüfer göletinde konser — `pond-symphony`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kurbağa Korosu prova yapacakmış; nilüferlerin arasında su kalmamış. Gölete uğra ve sekiz birim temiz suyu kovana taşı.
- Soru: “Nilüfer göletinde konser” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): Nilüfer Göleti noktasına git; 8 su topla ve kovana getir — Doğru plan: Nilüfer Göleti noktasına git; 8 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 su topla ve kovana getir — Eksik plan: “Nilüfer Göleti noktasına git” koşulunu da yapmalısın.
- C: Nilüfer Göleti noktasına git — Eksik plan: “8 su topla ve kovana getir” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Nilüfer Göleti noktasına git; 8 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 19. Paraşütlü tohumların dönüşü — `parachute-seeds`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Tohum Tepesi’nden uçuşan paraşütler çiçeklere ulaşsın diye yol açmamız gerek. Tepeyi ziyaret et ve altı birim polen getir.
- Soru: “Paraşütlü tohumların dönüşü” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Tohum Tepesi noktasına git — Eksik plan: “6 polen topla ve kovana getir” koşulunu da yapmalısın.
- B: 6 polen topla ve kovana getir — Eksik plan: “Tohum Tepesi noktasına git” koşulunu da yapmalısın.
- C (doğru): Tohum Tepesi noktasına git; 6 polen topla ve kovana getir — Doğru plan: Tohum Tepesi noktasına git; 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Tohum Tepesi noktasına git; 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 20. Mırıldayan kütüğe sıcak yuva — `humming-stump`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: İçinde minik biri yaşayan kütüğün kapısı gıcırdıyor. Kütüğü bul, sonra onarım için altı birim reçineyi kovana getir.
- Soru: “Mırıldayan kütüğe sıcak yuva” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: İçi Minik Kütük noktasına git; 6 reçine topla ve kovana getir. Bu planı, mırıldayan kütüğe sıcak yuva hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 21. Kiler peteğinde yer aç — `pantry-petals`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kuruttuğumuz çiçeklerin poleni için yeni bir göz lazım. Bir Kiler Peteği kur ve altı birim poleni depoya teslim et.
- Soru: “Kiler peteğinde yer aç” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 polen ürününü Özlem Hoca’ya teslim et — Eksik plan: “Kiler Peteği kur” koşulunu da yapmalısın.
- B (doğru): Kiler Peteği kur; 6 polen ürününü Özlem Hoca’ya teslim et — Doğru plan: Kiler Peteği kur; 6 polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Kiler Peteği kur — Eksik plan: “6 polen ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Kiler Peteği kur; 6 polen ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 22. Gece uçuşuna ışık — `night-lanterns`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Arısı yalnızca gece uçar ve yolu yıldızlardan bulur. Bir Ay Arısı dost edin; gece uçuşu için altı damla nektar da hazırla.
- Soru: “Gece uçuşuna ışık” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 nektar topla ve kovana getir — Eksik plan: “1 Ay Arısı bulup kovana kat” koşulunu da yapmalısın.
- B: 1 Ay Arısı bulup kovana kat — Eksik plan: “6 nektar topla ve kovana getir” koşulunu da yapmalısın.
- C (doğru): 1 Ay Arısı bulup kovana kat; 6 nektar topla ve kovana getir — Doğru plan: 1 Ay Arısı bulup kovana kat; 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 1 Ay Arısı bulup kovana kat; 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 23. Duvarcı Arı’nın polen taşları — `mason-polish`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Duvarcı Arı poleni yuvarlayıp küçük yapı taşları yapıyor. Bir Duvarcı Arı’yı koloniye kat ve altı birim poleni kovana getir.
- Soru: “Duvarcı Arı’nın polen taşları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 1 Duvarcı Arı bulup kovana kat — Eksik plan: “6 polen topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 1 Duvarcı Arı bulup kovana kat; 6 polen topla ve kovana getir — Doğru plan: 1 Duvarcı Arı bulup kovana kat; 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 polen topla ve kovana getir — Eksik plan: “1 Duvarcı Arı bulup kovana kat” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 1 Duvarcı Arı bulup kovana kat; 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 24. Çiy damlalarının bekçisi — `dew-keepers`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Çiy Arısı göletlerin suyunu tanır. Bir Çiy Arısı dost edin ve fırın için altı birim su taşı.
- Soru: “Çiy damlalarının bekçisi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 Çiy Arısı bulup kovana kat; 6 su topla ve kovana getir. Bu planı, çiy damlalarının bekçisi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 25. Marangoz Arı’nın reçine çantası — `carpenter-resin`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Marangoz Arı ormanın dallarını tanıyor. Bir Marangoz Arı dost edin, atölyenin kullanması için sekiz birim reçineyi eve getir.
- Soru: “Marangoz Arı’nın reçine çantası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 1 Marangoz Arı bulup kovana kat — Eksik plan: “8 reçine topla ve kovana getir” koşulunu da yapmalısın.
- B: 8 reçine topla ve kovana getir — Eksik plan: “1 Marangoz Arı bulup kovana kat” koşulunu da yapmalısın.
- C (doğru): 1 Marangoz Arı bulup kovana kat; 8 reçine topla ve kovana getir — Doğru plan: 1 Marangoz Arı bulup kovana kat; 8 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 1 Marangoz Arı bulup kovana kat; 8 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 26. Göletten fırına su yolu — `fresh-water-line`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Fırınla gölet arasındaki su sırası uzadı. Sekiz birim suyu bizzat kovana taşı ve iki somun arı ekmeği teslim et.
- Soru: “Göletten fırına su yolu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 8 su topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: 8 su topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 su topla ve kovana getir — Eksik plan: “2 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- C: 2 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “8 su topla ve kovana getir” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 8 su topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 27. Çiçeklik panosu — `flower-board`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kovanın girişine çiçeklikleri gösteren bir pano hazırlıyoruz. Yedi poleni kovana getir ve panoyu cilalamak için üç balmumu teslim et.
- Soru: “Çiçeklik panosu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 3 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “7 polen topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 7 polen topla ve kovana getir; 3 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: 7 polen topla ve kovana getir; 3 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 polen topla ve kovana getir — Eksik plan: “3 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 7 polen topla ve kovana getir; 3 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 28. Koca meşede yağmur molası — `hollowoak-shelter`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koca meşenin içi yağmurdan kaçan arılara sığınak olmuş. Meşeye uğra, on reçineyi eve getir ve üç bal kavanozu teslim et.
- Soru: “Koca meşede yağmur molası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: Koca Meşe noktasına git; 10 reçine topla ve kovana getir; 3 bal ürününü Özlem Hoca’ya teslim et. Bu planı, koca meşede yağmur molası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 29. Ay kuyusunun serin suyu — `moonwell-refill`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’nun çevresindeki küçük kaplar boşalmış. Kuyuya uğra ve on iki birim suyu kovana taşı.
- Soru: “Ay kuyusunun serin suyu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Ay Kuyusu noktasına git — Eksik plan: “12 su topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): Ay Kuyusu noktasına git; 12 su topla ve kovana getir — Doğru plan: Ay Kuyusu noktasına git; 12 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 12 su topla ve kovana getir — Eksik plan: “Ay Kuyusu noktasına git” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Ay Kuyusu noktasına git; 12 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 30. Yardım sırası — `helping-hands`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Dostlarımız aynı anda iki işi yetiştiremiyor. On yardımcı arıyı koloniye kat ve herkese yetecek dört somun arı ekmeği teslim et.
- Soru: “Yardım sırası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 10 yeni arıyla arkadaş ol ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: 10 yeni arıyla arkadaş ol ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “10 yeni arıyla arkadaş ol ve kovana getir” koşulunu da yapmalısın.
- C: 10 yeni arıyla arkadaş ol ve kovana getir — Eksik plan: “4 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 10 yeni arıyla arkadaş ol ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 31. Tohumların bıraktığı iz — `seed-trail`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Tohum Tepesi’nden esen rüzgâr, çayıra sarı bir iz çizmiş. Tepeye tekrar uğra; poleni ve suyu kovana taşıyıp fırına teslim et.
- Soru: “Tohumların bıraktığı iz” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Tohum Tepesi noktasına git; 5 polen + 4 su topla ve kovana getir — Eksik plan: “3 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 5 polen + 4 su topla ve kovana getir; 3 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “Tohum Tepesi noktasına git” koşulunu da yapmalısın.
- C (doğru): Tohum Tepesi noktasına git; 5 polen + 4 su topla ve kovana getir; 3 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: Tohum Tepesi noktasına git; 5 polen + 4 su topla ve kovana getir; 3 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Tohum Tepesi noktasına git; 5 polen + 4 su topla ve kovana getir; 3 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 32. Balmumu penceresi — `wax-window`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yatakhanede karanlık bir köşe var. Biraz reçineyi eve taşı ve pencerenin çerçevesi için yedi balmumu teslim et.
- Soru: “Balmumu penceresi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 reçine topla ve kovana getir; 7 balmumu ürününü Özlem Hoca’ya teslim et. Bu planı, balmumu penceresi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 33. Gölet kıyısında piknik — `pond-picnic`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Gölet kıyısında çalışan arılar için piknik hazırlayalım. Sekiz suyu eve getir ve sofraya beş bal ile üç somun arı ekmeği teslim et.
- Soru: “Gölet kıyısında piknik” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 bal + 3 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “8 su topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 8 su topla ve kovana getir; 5 bal + 3 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: 8 su topla ve kovana getir; 5 bal + 3 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 8 su topla ve kovana getir — Eksik plan: “5 bal + 3 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 8 su topla ve kovana getir; 5 bal + 3 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 34. Kovanın hikâye rafı — `hive-library`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Büyükannemin hikâyeleri için petek parçalarından bir raf yapıyoruz. Eski peteğe uğra, sekiz balmumu ve dört bal teslim et.
- Soru: “Kovanın hikâye rafı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 balmumu + 4 bal ürününü Özlem Hoca’ya teslim et — Eksik plan: “Eski Petek noktasına git” koşulunu da yapmalısın.
- B: Eski Petek noktasına git — Eksik plan: “8 balmumu + 4 bal ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- C (doğru): Eski Petek noktasına git; 8 balmumu + 4 bal ürününü Özlem Hoca’ya teslim et — Doğru plan: Eski Petek noktasına git; 8 balmumu + 4 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Eski Petek noktasına git; 8 balmumu + 4 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 35. Sis ötesinden gelen mektup — `mist-message`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Mor çatılı evden teşekkür mektubu geldi. Eve bir arı ekmeği sepeti yolla; bunun için dört somun teslim et ve nektarı da kovanına taşı.
- Soru: “Sis ötesinden gelen mektup” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “7 nektar topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 4 arı ekmeği ürününü Özlem Hoca’ya teslim et; 7 nektar topla ve kovana getir — Doğru plan: 4 arı ekmeği ürününü Özlem Hoca’ya teslim et; 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 nektar topla ve kovana getir — Eksik plan: “4 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 4 arı ekmeği ürününü Özlem Hoca’ya teslim et; 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 36. Kıvılcım Arısı’nın ışığı — `ember-candle`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Kıvılcım Arısı korudaki karanlık yolu aydınlatabilir. Bir Kıvılcım Arısı dost edin ve fener gövdesi için altı balmumu teslim et.
- Soru: “Kıvılcım Arısı’nın ışığı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 ember bulup kovana kat; 6 balmumu ürününü Özlem Hoca’ya teslim et. Bu planı, kıvılcım arısı’nın ışığı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 37. Lavanta çatısının onarımı — `lavender-roof`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Minik kovan evinin çatısından birkaç çiçek düşmüş. Eve bir uğra, çatıyı onarmak için dokuz balmumu ve beş bal teslim et.
- Soru: “Lavanta çatısının onarımı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Mor Çatılı Ev noktasına git — Eksik plan: “9 balmumu + 5 bal ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 9 balmumu + 5 bal ürününü Özlem Hoca’ya teslim et — Eksik plan: “Mor Çatılı Ev noktasına git” koşulunu da yapmalısın.
- C (doğru): Mor Çatılı Ev noktasına git; 9 balmumu + 5 bal ürününü Özlem Hoca’ya teslim et — Doğru plan: Mor Çatılı Ev noktasına git; 9 balmumu + 5 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Mor Çatılı Ev noktasına git; 9 balmumu + 5 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 38. Orman atölyesine malzeme — `woodland-workshop`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Orman atölyesi reçineyi balmumuna çevirecek. Sekiz reçineyi eve taşı ve üretimden çıkan balmumundan altı birim teslim et.
- Soru: “Orman atölyesine malzeme” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 8 reçine topla ve kovana getir; 6 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: 8 reçine topla ve kovana getir; 6 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 reçine topla ve kovana getir — Eksik plan: “6 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- C: 6 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “8 reçine topla ve kovana getir” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine topla ve kovana getir; 6 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 39. Kütüğün küçük sırrı — `stump-secrets`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kütüğün içindeki misafir, eski petek gözlerini merak ediyor. Önce kütüğe uğra, sonra eski petek parçalarına bak ve dört balmumu teslim et.
- Soru: “Kütüğün küçük sırrı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Eski Petek noktasına git; 4 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “İçi Minik Kütük noktasına git” koşulunu da yapmalısın.
- B (doğru): İçi Minik Kütük noktasına git; Eski Petek noktasına git; 4 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: İçi Minik Kütük noktasına git; Eski Petek noktasına git; 4 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: İçi Minik Kütük noktasına git; Eski Petek noktasına git — Eksik plan: “4 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: İçi Minik Kütük noktasına git; Eski Petek noktasına git; 4 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 40. Ay ışığında petek taşı — `moon-and-mason`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Duvarcı Arı ay ışığında çalışmak istiyor. Bir Duvarcı Arı dost edin ve Ay Kuyusu’na uğrayıp altı suyu kovana getir.
- Soru: “Ay ışığında petek taşı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 2 Duvarcı Arı bulup kovana kat; Ay Kuyusu noktasına git; 6 su topla ve kovana getir. Bu planı, ay ışığında petek taşı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 41. Üç yaşam alanına selam — `three-habitats`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Önce Arı Günlüğü’nde araştırma sorusu seç. Sonra çayır, gölet ve ormanda Bombus, Çiy Arısı ve Marangoz Arısı’nı bulup nerede karşılaştığını gözlemle ve üçünü kovana davet et. Ardından altı bal ile dört arı ekmeği teslim et.
- Soru: “Üç yaşam alanına selam” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 1 Bombus bulup kovana kat; 1 Çiy Arısı bulup kovana kat; 1 Marangoz Arı bulup kovana kat — Eksik plan: “6 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B (doğru): 1 Bombus bulup kovana kat; 1 Çiy Arısı bulup kovana kat; 1 Marangoz Arı bulup kovana kat; 6 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: 1 Bombus bulup kovana kat; 1 Çiy Arısı bulup kovana kat; 1 Marangoz Arı bulup kovana kat; 6 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 1 Çiy Arısı bulup kovana kat; 1 Marangoz Arı bulup kovana kat; 6 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “1 Bombus bulup kovana kat” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 1 Bombus bulup kovana kat; 1 Çiy Arısı bulup kovana kat; 1 Marangoz Arı bulup kovana kat; 6 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 42. Kehribar korusu ve çayır — `amber-and-nectar`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Atölye reçine bekliyor, pres de nektar. Sekiz reçineyi ve altı nektarı eve taşı; üretim için dört bal teslim et.
- Soru: “Kehribar korusu ve çayır” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 8 reçine + 6 nektar topla ve kovana getir; 4 bal ürününü Özlem Hoca’ya teslim et — Doğru plan: 8 reçine + 6 nektar topla ve kovana getir; 4 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 4 bal ürününü Özlem Hoca’ya teslim et — Eksik plan: “8 reçine + 6 nektar topla ve kovana getir” koşulunu da yapmalısın.
- C: 8 reçine + 6 nektar topla ve kovana getir — Eksik plan: “4 bal ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine + 6 nektar topla ve kovana getir; 4 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 43. Göletten mor eve hediye — `pond-to-cottage`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Mor çatılı evde su kabı ve çiçek sepeti boş. Eve uğra; altı su ve altı nektarı kovana taşı, sonra iki somun arı ekmeği teslim et.
- Soru: “Göletten mor eve hediye” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Mor Çatılı Ev noktasına git; 6 su + 6 nektar topla ve kovana getir — Eksik plan: “2 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 6 su + 6 nektar topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “Mor Çatılı Ev noktasına git” koşulunu da yapmalısın.
- C (doğru): Mor Çatılı Ev noktasına git; 6 su + 6 nektar topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: Mor Çatılı Ev noktasına git; 6 su + 6 nektar topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Mor Çatılı Ev noktasına git; 6 su + 6 nektar topla ve kovana getir; 2 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 44. Polen için ikinci raf — `larder-for-pollen`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Çiçek mevsimi uzadı; polen kavanozları çoğaldı. Bir Kiler Peteği kur ve sekiz poleni kovana getir.
- Soru: “Polen için ikinci raf” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: Kiler Peteği kur; 8 polen topla ve kovana getir. Bu planı, polen için ikinci raf hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 45. Atölyeye serin mola — `water-for-wax`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Balmumu Atölyesi uzun süredir çalışıyor. Ustalar için yedi su ve üç arı ekmeği getir; iş bitince sekiz balmumu teslim et.
- Soru: “Atölyeye serin mola” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 3 arı ekmeği + 8 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “7 su topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 7 su topla ve kovana getir; 3 arı ekmeği + 8 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: 7 su topla ve kovana getir; 3 arı ekmeği + 8 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 su topla ve kovana getir — Eksik plan: “3 arı ekmeği + 8 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 7 su topla ve kovana getir; 3 arı ekmeği + 8 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 46. Ay Arısı’nın uzun rotası — `moon-bee-journey`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Arısı uzak çiçeklerden nektar getirecek. İkinci bir Ay Arısı dost edin; dönüşte sekiz nektarı eve taşı.
- Soru: “Ay Arısı’nın uzun rotası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 nektar topla ve kovana getir — Eksik plan: “2 Ay Arısı bulup kovana kat” koşulunu da yapmalısın.
- B: 2 Ay Arısı bulup kovana kat — Eksik plan: “8 nektar topla ve kovana getir” koşulunu da yapmalısın.
- C (doğru): 2 Ay Arısı bulup kovana kat; 8 nektar topla ve kovana getir — Doğru plan: 2 Ay Arısı bulup kovana kat; 8 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 2 Ay Arısı bulup kovana kat; 8 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 47. Eski peteğin yanındaki bahçe — `honeycomb-garden`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Eski petek parçalarının çevresinde küçük bir bahçe büyümüş. Oraya uğra, altı polen ve altı nektarı kovana getir.
- Soru: “Eski peteğin yanındaki bahçe” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Eski Petek noktasına git — Eksik plan: “6 polen + 6 nektar topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): Eski Petek noktasına git; 6 polen + 6 nektar topla ve kovana getir — Doğru plan: Eski Petek noktasına git; 6 polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 polen + 6 nektar topla ve kovana getir — Eksik plan: “Eski Petek noktasına git” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Eski Petek noktasına git; 6 polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 48. İki reçine ustası — `carpenter-and-ember`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Marangoz Arı ile Kıvılcım Arısı reçineyi birlikte işleyecek. Bir Kıvılcım Arısı dost edin, dokuz reçineyi eve taşı ve altı balmumu teslim et.
- Soru: “İki reçine ustası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 2 ember bulup kovana kat; 9 reçine topla ve kovana getir; 6 balmumu ürününü Özlem Hoca’ya teslim et. Bu planı, iki reçine ustası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 49. Üç kaynaktan tek sefer — `three-sources`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Fırın ve atölye aynı gün malzeme istedi. Sekiz polen, altı su ve altı reçineyi kovana taşı; çıkan ürünlerden dört arı ekmeği teslim et.
- Soru: “Üç kaynaktan tek sefer” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 polen + 6 su + 6 reçine topla ve kovana getir — Eksik plan: “4 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “8 polen + 6 su + 6 reçine topla ve kovana getir” koşulunu da yapmalısın.
- C (doğru): 8 polen + 6 su + 6 reçine topla ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: 8 polen + 6 su + 6 reçine topla ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 polen + 6 su + 6 reçine topla ve kovana getir; 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 50. Gölette yıldız sayımı — `stargazer-pond`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’ndaki yıldız yansımalarını gölet kurbağaları da görmek istiyor. İki yeri ziyaret et ve sekiz suyu kovana getir.
- Soru: “Gölette yıldız sayımı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): Ay Kuyusu noktasına git; Nilüfer Göleti noktasına git; 8 su topla ve kovana getir — Doğru plan: Ay Kuyusu noktasına git; Nilüfer Göleti noktasına git; 8 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: Ay Kuyusu noktasına git; Nilüfer Göleti noktasına git — Eksik plan: “8 su topla ve kovana getir” koşulunu da yapmalısın.
- C: Nilüfer Göleti noktasına git; 8 su topla ve kovana getir — Eksik plan: “Ay Kuyusu noktasına git” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Ay Kuyusu noktasına git; Nilüfer Göleti noktasına git; 8 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 51. Eski kovanı onarma günü — `old-hive-repair`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Koca meşedeki eski kovanın bir köşesi dökülmüş. Meşeye uğra, yedi reçineyi eve getir ve dokuz balmumu teslim et.
- Soru: “Eski kovanı onarma günü” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine topla ve kovana getir; 9 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “Koca Meşe noktasına git” koşulunu da yapmalısın.
- B (doğru): Koca Meşe noktasına git; 7 reçine topla ve kovana getir; 9 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: Koca Meşe noktasına git; 7 reçine topla ve kovana getir; 9 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Koca Meşe noktasına git; 7 reçine topla ve kovana getir — Eksik plan: “9 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Koca Meşe noktasına git; 7 reçine topla ve kovana getir; 9 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 52. Mor tepelerde sabah çiyi — `lavender-and-dew`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Lavanta Arısı sabah çiçeklerini sulamak istiyor. İkinci bir Çiy Arısı dost edin ve altı suyu kovana taşı.
- Soru: “Mor tepelerde sabah çiyi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 2 Çiy Arısı bulup kovana kat; 6 su topla ve kovana getir. Bu planı, mor tepelerde sabah çiyi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 53. Reçine yolları haritası — `resin-map`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kovanın haritasında reçine kaynaklarını işaretleyeceğiz. Kütüğe ve meşeye uğra, on reçineyi kovana getir.
- Soru: “Reçine yolları haritası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: İçi Minik Kütük noktasına git; Koca Meşe noktasına git — Eksik plan: “10 reçine topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): İçi Minik Kütük noktasına git; Koca Meşe noktasına git; 10 reçine topla ve kovana getir — Doğru plan: İçi Minik Kütük noktasına git; Koca Meşe noktasına git; 10 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Koca Meşe noktasına git; 10 reçine topla ve kovana getir — Eksik plan: “İçi Minik Kütük noktasına git” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: İçi Minik Kütük noktasına git; Koca Meşe noktasına git; 10 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 54. Ay Kuyusu feneri — `moonwell-lantern`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’na giden patikaya bir fener koyacağız. Kuyuyu ziyaret et, sekiz suyu kovana taşı ve yedi balmumu teslim et.
- Soru: “Ay Kuyusu feneri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): Ay Kuyusu noktasına git; 8 su topla ve kovana getir; 7 balmumu ürününü Özlem Hoca’ya teslim et — Doğru plan: Ay Kuyusu noktasına git; 8 su topla ve kovana getir; 7 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 su topla ve kovana getir; 7 balmumu ürününü Özlem Hoca’ya teslim et — Eksik plan: “Ay Kuyusu noktasına git” koşulunu da yapmalısın.
- C: Ay Kuyusu noktasına git; 8 su topla ve kovana getir — Eksik plan: “7 balmumu ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Ay Kuyusu noktasına git; 8 su topla ve kovana getir; 7 balmumu ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 55. Eski petekte hikâye akşamı — `old-stories-evening`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Eski petek parçalarının yanında hikâye akşamı yapacağız. Petek alanına uğra ve konuklara yetecek altı bal ile altı arı ekmeği teslim et.
- Soru: “Eski petekte hikâye akşamı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: Eski Petek noktasına git — Eksik plan: “6 bal + 6 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- B: 6 bal + 6 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “Eski Petek noktasına git” koşulunu da yapmalısın.
- C (doğru): Eski Petek noktasına git; 6 bal + 6 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: Eski Petek noktasına git; 6 bal + 6 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: Eski Petek noktasına git; 6 bal + 6 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 56. Koloninin ortak atölyesi — `colony-workshop`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Fırın, pres ve atölye aynı anda çalışıyor. On sekiz yardımcı arıya ulaş; atölye için on reçine ve sekiz balmumu teslim et.
- Soru: “Koloninin ortak atölyesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 18 yeni arıyla arkadaş ol ve kovana getir; 10 reçine topla ve kovana getir; 8 balmumu ürününü Özlem Hoca’ya teslim et. Bu planı, koloninin ortak atölyesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 57. Komşuya giden iyilik rotası — `kindness-route`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Mor çatılı evdeki komşulara yiyecek götürelim. Eve uğra, on nektarı kovana taşı ve beş bal ile dört somun arı ekmeğini teslim et.
- Soru: “Komşuya giden iyilik rotası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 10 nektar topla ve kovana getir; 5 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Eksik plan: “Mor Çatılı Ev noktasına git” koşulunu da yapmalısın.
- B (doğru): Mor Çatılı Ev noktasına git; 10 nektar topla ve kovana getir; 5 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et — Doğru plan: Mor Çatılı Ev noktasına git; 10 nektar topla ve kovana getir; 5 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: Mor Çatılı Ev noktasına git; 10 nektar topla ve kovana getir — Eksik plan: “5 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: Mor Çatılı Ev noktasına git; 10 nektar topla ve kovana getir; 5 bal + 4 arı ekmeği ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 58. Aydınlık ve sıcak kovan — `bright-hive`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kış akşamlarında kovan hem aydınlık hem sıcak olsun. Yedi suyu eve taşı; dokuz balmumu ve altı bal teslim et.
- Soru: “Aydınlık ve sıcak kovan” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 9 balmumu + 6 bal ürününü Özlem Hoca’ya teslim et — Eksik plan: “7 su topla ve kovana getir” koşulunu da yapmalısın.
- B: 7 su topla ve kovana getir — Eksik plan: “9 balmumu + 6 bal ürününü Özlem Hoca’ya teslim et” koşulunu da yapmalısın.
- C (doğru): 7 su topla ve kovana getir; 9 balmumu + 6 bal ürününü Özlem Hoca’ya teslim et — Doğru plan: 7 su topla ve kovana getir; 9 balmumu + 6 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 su topla ve kovana getir; 9 balmumu + 6 bal ürününü Özlem Hoca’ya teslim et. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 59. Son büyük erzak uçuşu — `last-supply-run`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Bütün komşular ortak bir kiler kuruyor. Yirmi yardımcı arıya ulaş; on nektar, on polen, sekiz su ve sekiz reçineyi kovana taşı.
- Soru: “Son büyük erzak uçuşu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 20 yeni arıyla arkadaş ol ve kovana getir — Eksik plan: “10 nektar + 10 polen + 8 su + 8 reçine topla ve kovana getir” koşulunu da yapmalısın.
- B (doğru): 20 yeni arıyla arkadaş ol ve kovana getir; 10 nektar + 10 polen + 8 su + 8 reçine topla ve kovana getir — Doğru plan: 20 yeni arıyla arkadaş ol ve kovana getir; 10 nektar + 10 polen + 8 su + 8 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 10 nektar + 10 polen + 8 su + 8 reçine topla ve kovana getir — Eksik plan: “20 yeni arıyla arkadaş ol ve kovana getir” koşulunu da yapmalısın.
- Doğru yanıt gerekçesi: Doğru plan: 20 yeni arıyla arkadaş ol ve kovana getir; 10 nektar + 10 polen + 8 su + 8 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 60. Altmış isteğin şenliği — `sixty-wishes-festival`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Birlikte tamamladığımız bütün hikâyeleri kutlayalım. Yirmi bir yardımcı arıyı bir araya getir ve ortak sofraya on bal, sekiz arı ekmeği, sekiz balmumu ile üç altın polen teslim et.
- Soru: “Altmış isteğin şenliği” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 21 yeni arıyla arkadaş ol ve kovana getir; 10 bal + 8 arı ekmeği + 8 balmumu + 3 altın polen ürününü Özlem Hoca’ya teslim et. Bu planı, altmış isteğin şenliği hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 61. Yağmur çatısı — `rain-roof`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Gece yağmuru mor çatılı evin girişine damlamış. Saçağı onarmak için yedi reçineyi kovana taşı.
- Soru: “Yağmur çatısı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 6 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine istiyor.
- C (doğru): 7 reçine topla ve kovana getir — Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 62. Göletin renkleri — `pond-colors`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Nilüfer yaprakları soluk görünmesin diye kıyıdaki arılar çiçekleri besleyecek. Altı poleni eve getir.
- Soru: “Göletin renkleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 polen topla ve kovana getir — Doğru plan: 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 5 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 polen istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 63. Ayçiçeği gölgesindeki serinlik — `sunflower-shade`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Uzak ayçiçeğinin dibinde çalışan dostlar sıcaktan yoruldu. Onlara serin içecek hazırlamak için yedi suyu kovana taşı.
- Soru: “Ayçiçeği gölgesindeki serinlik” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 su istiyor.
- B (doğru): 7 su topla ve kovana getir — Doğru plan: 7 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 7 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 64. Kütük kapısının çıngırağı — `stump-doorbell`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Kütükte yaşayan minik komşu, ziyaretçileri duymak için reçineden bir çıngırak istiyor. Beş reçineyi getir.
- Soru: “Kütük kapısının çıngırağı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 reçine topla ve kovana getir. Bu planı, kütük kapısının çıngırağı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 65. Tohum yelkenleri — `dandelion-sails`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Karahindiba tohumları rüzgârı yakalayınca çayırın öte yanına ulaşacak. Tohumların yanına serpmek için beş nektarı eve taşı.
- Soru: “Tohum yelkenleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 nektar istiyor.
- B (doğru): 5 nektar topla ve kovana getir — Doğru plan: 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 66. Yuvaya yumuşak yatak — `nest-bedding`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Dağınık komşu yuvadaki yavruların yatağı sertleşmiş. Yeni polen yastıkları için sekiz poleni getir.
- Soru: “Yuvaya yumuşak yatak” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 polen istiyor.
- B: 8 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 8 polen topla ve kovana getir — Doğru plan: 8 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 67. Eski peteğe pencere — `old-comb-window`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Eski petek parçalarının yanındaki arşiv odası karanlık kalıyor. Işığı yansıtacak ince bir düzenek için altı reçine ve dört su getir.
- Soru: “Eski peteğe pencere” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 reçine ve 4 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 6 reçine + 4 su topla ve kovana getir — Doğru plan: 6 reçine + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 reçine ve 4 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 4 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 68. Sise seslenen çan — `mist-bell`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Sisli yolun girişinde çan sesi duyulmaz olmuş. Direğe asılacak yeni çan için beş reçine ile altı poleni eve getir.
- Soru: “Sise seslenen çan” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 reçine + 6 polen topla ve kovana getir. Bu planı, sise seslenen çan hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 69. Meşedeki yağmur izi — `hollowoak-rain`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Koca meşenin kabuğunda su birikiyor ve eski kovana sızıyor. Drenaj yolunu hazırlamak için sekiz su ve beş reçine getir.
- Soru: “Meşedeki yağmur izi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 su ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 7 su ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 su ve 5 reçine istiyor.
- C (doğru): 8 su + 5 reçine topla ve kovana getir — Doğru plan: 8 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 70. Ay kuyusunun yansıması — `moonwell-reflection`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’ndaki yansıma bulanmış. Taşların çevresini durulamak için dokuz suyu kovana taşı.
- Soru: “Ay kuyusunun yansıması” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 9 su topla ve kovana getir — Doğru plan: 9 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 9 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 8 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 9 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 71. Mor evde akşam yemeği — `cottage-supper`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Mor çatılı evin komşuları uzun bir gün geçirdi. Ortak çorba ve masa örtüsü için altı nektar ile dört polen getir.
- Soru: “Mor evde akşam yemeği” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 nektar ve 4 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 nektar ve 4 polen istiyor.
- B (doğru): 6 nektar + 4 polen topla ve kovana getir — Doğru plan: 6 nektar + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 nektar ve 4 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 nektar + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 72. Yön direğine yeni renk — `signpost-paint`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Üç ok aynı renkte olduğu için yolcular karıştırıyor. İşaret boyasına katmak üzere beş nektar ve beş reçine getir.
- Soru: “Yön direğine yeni renk” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 nektar + 5 reçine topla ve kovana getir. Bu planı, yön direğine yeni renk hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 73. İlk kırağı nöbeti — `first-frost`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Sabah kırağısı çiçekliklerin üstüne çökmüş. Nöbetçiler çiçekleri yıkayıp fırına hazırlayacak; sekiz su ve altı polen getir.
- Soru: “İlk kırağı nöbeti” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 su ve 6 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 8 su + 6 polen topla ve kovana getir — Doğru plan: 8 su + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 su ve 6 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 su ve 6 polen istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 su + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 74. Arı banyosu — `bee-bath`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Uzun uçuşlardan dönen arıların kanatlarında toz birikmiş. Küçük yıkama köşesi için on suyu kovana taşı.
- Soru: “Arı banyosu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 10 su topla ve kovana getir — Doğru plan: 10 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 9 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 10 su istiyor.
- C: 10 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 10 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 75. Kehribar deresi üstündeki geçit — `amber-footbridge`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Reçine toplayanlar dereyi geçemeyince vardiyalar uzuyor. Kaygan taşları sabitlemek için yedi reçine getir.
- Soru: “Kehribar deresi üstündeki geçit” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 6 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine istiyor.
- C (doğru): 7 reçine topla ve kovana getir — Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 76. Çiçeklerin kokulu haritası — `flower-map`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yeni arılar hangi çiçeklerin ne zaman açtığını öğrenmek istiyor. Haritadaki örnekleri işaretlemek için yedi nektar ve beş polen getir.
- Soru: “Çiçeklerin kokulu haritası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 nektar + 5 polen topla ve kovana getir. Bu planı, çiçeklerin kokulu haritası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 77. Gölet kıyısındaki çamur — `pond-mud`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Yağmur kıyı yolunu çamura çevirdi. Arıların patikayı yeniden düzeltmesi için altı su ve altı reçine getir.
- Soru: “Gölet kıyısındaki çamur” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 su ve 6 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 6 reçine istiyor.
- B (doğru): 6 su + 6 reçine topla ve kovana getir — Doğru plan: 6 su + 6 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 su ve 6 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 6 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 78. Ay fenerinin saydamlığı — `moon-lantern-glass`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Arısı’nın feneri reçine tozuyla matlaşmış. Camı silmek ve menteşeyi onarmak için dört su ile yedi reçine getir.
- Soru: “Ay fenerinin saydamlığı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 3 su ve 7 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 4 su ve 7 reçine istiyor.
- B: 4 su ve 7 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 4 su + 7 reçine topla ve kovana getir — Doğru plan: 4 su + 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 4 su + 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 79. Lavanta tohumu sandığı — `lavender-seed-bank`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Mor tepelerdeki tohumlar gelecek mevsime saklanacak. Sandığın içini kurutmak için altı polen ve beş su getir.
- Soru: “Lavanta tohumu sandığı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 polen ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 6 polen + 5 su topla ve kovana getir — Doğru plan: 6 polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 polen ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 polen ve 5 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 80. Marangoz Arı’nın alet bohçası — `carpenter-tool-wrap`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Marangoz Arı’nın aletleri uçuşta dağılıyor. Bohçayı bağlayıp yağmurdan korumak için sekiz reçine ve üç su getir.
- Soru: “Marangoz Arı’nın alet bohçası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 reçine + 3 su topla ve kovana getir. Bu planı, marangoz arı’nın alet bohçası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 81. Sabah çiyinin yolu — `morning-dew-route`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Çiy Arısı sabah damlalarını fırına ulaştırmak istiyor. İlk sepet için beş su ve yedi nektar getir.
- Soru: “Sabah çiyinin yolu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 su ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 4 su ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 7 nektar istiyor.
- C (doğru): 5 su + 7 nektar topla ve kovana getir — Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 82. Kovan şarkısının notası — `hive-song-sheet`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Koloni korosu yeni bir şarkı yazıyor ama kâğıtları çiçek kokmuyor. Notaları sabitlemek için altı nektar ve dört reçine getir.
- Soru: “Kovan şarkısının notası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 nektar + 4 reçine topla ve kovana getir — Doğru plan: 6 nektar + 4 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 nektar ve 4 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 5 nektar ve 4 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 nektar ve 4 reçine istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 nektar + 4 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 83. Altın şafak işareti — `golden-dawn`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Uzak çayırda altın polen parlayınca kâşifler sabahın başladığını anlıyor. İşaret için bir altın polen ve altı nektar getir.
- Soru: “Altın şafak işareti” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 2 altın polen ve 6 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 1 altın polen ve 6 nektar istiyor.
- B (doğru): 1 altın polen + 6 nektar topla ve kovana getir — Doğru plan: 1 altın polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 1 altın polen ve 6 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 1 altın polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 84. Komşu yuvanın su kapları — `nest-water-jars`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Dağınık yuvanın küçük kapları çatlamış. Yenilerini yapmak için sekiz su ve dört reçine getir.
- Soru: “Komşu yuvanın su kapları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 su + 4 reçine topla ve kovana getir. Bu planı, komşu yuvanın su kapları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 85. Karahindiba boyası — `dandelion-dye`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Karahindiba tohumları için hazırlanan bez torbalar birbirine benziyor. Doğal boya için yedi polen ve beş nektar getir.
- Soru: “Karahindiba boyası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 polen ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 7 polen + 5 nektar topla ve kovana getir — Doğru plan: 7 polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 polen ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 polen ve 5 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 86. Eski peteğin etiketleri — `honeycomb-labels`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Eski petekte bulunan parçaları karıştırmamak için etiketleyeceğiz. Yapışkan karışım için altı reçine ve dört nektar getir.
- Soru: “Eski peteğin etiketleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 reçine + 4 nektar topla ve kovana getir — Doğru plan: 6 reçine + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 5 reçine ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 4 nektar istiyor.
- C: 6 reçine ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 87. Sis yolunun taşları — `mist-path-markers`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Sis yeniden alçaldığında dönüş yolu kaybolmasın. Taşların üzerindeki işaretleri tazelemek için beş su, beş reçine getir.
- Soru: “Sis yolunun taşları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 su ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 4 su ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 5 reçine istiyor.
- C (doğru): 5 su + 5 reçine topla ve kovana getir — Doğru plan: 5 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 88. Meşe yanındaki fidan — `hollowoak-sapling`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koca meşenin gölgesinde yeni bir fidan büyümeye çalışıyor. Kök çevresini sulayıp toprağını beslemek için yedi su ve altı polen getir.
- Soru: “Meşe yanındaki fidan” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 su + 6 polen topla ve kovana getir. Bu planı, meşe yanındaki fidan hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 89. Ay kuyusunun yıldız rehberi — `moonwell-starguide`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu’na ilk kez gelenler yıldızları tanımak istiyor. Rehber panosuna örnek olacak bir altın polen ve beş su getir.
- Soru: “Ay kuyusunun yıldız rehberi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 2 altın polen ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 1 altın polen ve 5 su istiyor.
- B (doğru): 1 altın polen + 5 su topla ve kovana getir — Doğru plan: 1 altın polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 1 altın polen ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 1 altın polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 90. Mor eve hoş geldin sepeti — `cottage-welcome-basket`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Yeni komşular kapıya gelen her misafire küçük bir sepet veriyor. İçine koymak için beş nektar, beş polen ve dört su getir.
- Soru: “Mor eve hoş geldin sepeti” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 4 nektar ve 5 polen ve 4 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 nektar ve 5 polen ve 4 su istiyor.
- B: 5 nektar ve 5 polen ve 4 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 5 nektar + 5 polen + 4 su topla ve kovana getir — Doğru plan: 5 nektar + 5 polen + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 nektar + 5 polen + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 91. Bombus’un ağır yük rotası — `bumble-trail-markers`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Bombus arıları ağır sepetlerle uçarken dönüş yolunu karıştırmasın. Yol işaretleri için altı reçine ve beş nektar getir.
- Soru: “Bombus’un ağır yük rotası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 reçine ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 6 reçine + 5 nektar topla ve kovana getir — Doğru plan: 6 reçine + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 reçine ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 5 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 92. Duvarcı Arı’nın harcı — `mason-pollen-mortar`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Duvarcı Arı küçük duvar taşlarını birleştirecek. Harcı karıştırmak için yedi polen ve dört su getir.
- Soru: “Duvarcı Arı’nın harcı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 polen + 4 su topla ve kovana getir. Bu planı, duvarcı arı’nın harcı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 93. Çiy Arısı’nın şafak kapları — `dew-sunrise-cups`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Çiy Arısı gün doğmadan su kaplarını dolduracak. Kapları durulamak için sekiz su ve dört nektar getir.
- Soru: “Çiy Arısı’nın şafak kapları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 su ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 7 su ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 su ve 4 nektar istiyor.
- C (doğru): 8 su + 4 nektar topla ve kovana getir — Doğru plan: 8 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 94. Marangoz Arı’nın dal köprüsü — `carpenter-branch-bridge`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Marangoz Arı iki çalı arasına hafif bir geçit kuracak. Bağlantı yerleri için dokuz reçine getir.
- Soru: “Marangoz Arı’nın dal köprüsü” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 9 reçine topla ve kovana getir — Doğru plan: 9 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 9 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 8 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 reçine istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 9 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 95. Ay Arısı’na gece çayı — `moon-bee-night-tea`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Arısı gece haritasını çizerken serin çay içmek istiyor. Beş su ve yedi nektarı eve taşı.
- Soru: “Ay Arısı’na gece çayı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 4 su ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 7 nektar istiyor.
- B (doğru): 5 su + 7 nektar topla ve kovana getir — Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 su ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 96. Lavanta kokulu patika — `lavender-perfume-path`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Lavanta Arıları yeni yavrulara çiçek kokusunu tanıtacak. Patikadaki koku taşları için sekiz polen ve beş reçine getir.
- Soru: “Lavanta kokulu patika” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 polen + 5 reçine topla ve kovana getir. Bu planı, lavanta kokulu patika hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 97. Kıvılcım Arısı’nın ılık taşları — `ember-warm-stones`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Serin akşamda yavru odasının taşları soğumuş. Kıvılcım Arısı çevreyi hazırlarken altı su ve altı nektar getir.
- Soru: “Kıvılcım Arısı’nın ılık taşları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 su ve 6 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 6 su + 6 nektar topla ve kovana getir — Doğru plan: 6 su + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 su ve 6 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 6 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 98. Ortak uçuş flamaları — `shared-flight-banners`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Farklı türden arılar ilk kez aynı keşif ekibinde uçacak. Flamaları renklendirmek için yedi polen, beş nektar getir.
- Soru: “Ortak uçuş flamaları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 7 polen + 5 nektar topla ve kovana getir — Doğru plan: 7 polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 polen ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 polen ve 5 nektar istiyor.
- C: 7 polen ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 7 polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 99. Orman ekibi için reçine merhemi — `forest-sap-salve`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Orman dallarına takılan kanatlar tahriş olmuş. Bakım merhemi için sekiz reçine ve üç su getir.
- Soru: “Orman ekibi için reçine merhemi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 reçine ve 3 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 7 reçine ve 3 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 reçine ve 3 su istiyor.
- C (doğru): 8 reçine + 3 su topla ve kovana getir — Doğru plan: 8 reçine + 3 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine + 3 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 100. Tohum sayım masası — `seed-counting-table`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Karahindiba tohumları rüzgâra çıkmadan önce sayılacak. Masayı silip sepetleri doldurmak için altı su ve altı polen getir.
- Soru: “Tohum sayım masası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 su + 6 polen topla ve kovana getir. Bu planı, tohum sayım masası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 101. Gölet kurtarma ipi — `pond-rescue-rope`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Bir yaprak kıyıdan uzaklaşınca kurbağalar yavruları için endişeleniyor. İpi sağlamlaştırmak için yedi reçine ve beş su getir.
- Soru: “Gölet kurtarma ipi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 reçine ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine ve 5 su istiyor.
- B (doğru): 7 reçine + 5 su topla ve kovana getir — Doğru plan: 7 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 reçine ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 102. Kovan orkestrası — `hive-orchestra`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Koro, petek yüzeyini davul gibi kullanarak yeni bir ritim deneyecek. Tokmakları hazırlamak için altı reçine, altı polen getir.
- Soru: “Kovan orkestrası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 reçine ve 6 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 6 polen istiyor.
- B: 6 reçine ve 6 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 6 reçine + 6 polen topla ve kovana getir — Doğru plan: 6 reçine + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 103. Mor evin pencere bahçesi — `cottage-window-box`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Komşular pencere önünde küçük çiçekler yetiştirmek istiyor. Saksıları nemlendirmek için yedi su ve beş nektar getir.
- Soru: “Mor evin pencere bahçesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 su ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 7 su + 5 nektar topla ve kovana getir — Doğru plan: 7 su + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 su ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 su ve 5 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 su + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 104. Meşe kütüğündeki hikâye mandalları — `hollowoak-story-pegs`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koca meşedeki eski çizimler rüzgârda uçuşuyor. Sayfaları tutturmak için beş reçine ve yedi polen getir.
- Soru: “Meşe kütüğündeki hikâye mandalları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 reçine + 7 polen topla ve kovana getir. Bu planı, meşe kütüğündeki hikâye mandalları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 105. Ay Kuyusu’nun gece suyu — `moonwell-night-water`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Gece gökyüzünü izleyen arılar kuyudan küçük yudumlar alacak. Temiz kapları doldurmak için on bir su getir.
- Soru: “Ay Kuyusu’nun gece suyu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 11 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 10 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 11 su istiyor.
- C (doğru): 11 su topla ve kovana getir — Doğru plan: 11 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 11 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 106. Rüzgâr yakalayan tohum ağı — `dandelion-wind-catcher`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Tohumlar çok hızlı uçunca sayım ekibi onları izleyemiyor. Hafif ağ için altı reçine ve dört nektar getir.
- Soru: “Rüzgâr yakalayan tohum ağı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 reçine + 4 nektar topla ve kovana getir — Doğru plan: 6 reçine + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 reçine ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 5 reçine ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 4 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 107. Yön direğinin dinlenme noktası — `signpost-rest-stop`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Uzun rotadan dönen kâşifler direğin yanında kısa mola verecek. İçme suyu ve atıştırmalık için beş su, beş polen getir.
- Soru: “Yön direğinin dinlenme noktası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 4 su ve 5 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 5 polen istiyor.
- B (doğru): 5 su + 5 polen topla ve kovana getir — Doğru plan: 5 su + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 5 su ve 5 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 108. Sis kâşiflerinin sinyali — `mist-scout-signal`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Sis içindeki ekip, geri dönerken uzaktan görülecek bir işaret istiyor. Bir altın polen ve altı reçine getir.
- Soru: “Sis kâşiflerinin sinyali” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen + 6 reçine topla ve kovana getir. Bu planı, sis kâşiflerinin sinyali hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 109. Ayçiçeği sepetinin bağı — `sunflower-pollen-rope`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Ayçiçeği poleni ağırlaştıkça sepetin bağı gevşiyor. Yeni bağ için yedi reçine ve beş polen getir.
- Soru: “Ayçiçeği sepetinin bağı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine ve 5 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 7 reçine + 5 polen topla ve kovana getir — Doğru plan: 7 reçine + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 reçine ve 5 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine ve 5 polen istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 110. Yeni yuvaya ilk su — `nest-welcome-water`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Komşu yuvaya taşınan arılar ilk gün kaplarını dolduramamış. Onlara ulaştırılacak sekiz su ve dört nektar getir.
- Soru: “Yeni yuvaya ilk su” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 su ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 su ve 4 nektar istiyor.
- B: 8 su ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 8 su + 4 nektar topla ve kovana getir — Doğru plan: 8 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 111. Petek parçalarının sargısı — `honeycomb-fragment-wrap`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Eski petekten çıkan kırılgan parçalar taşınırken çatlıyor. Koruyucu tabaka için beş reçine ve altı su getir.
- Soru: “Petek parçalarının sargısı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 reçine ve 6 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 5 reçine + 6 su topla ve kovana getir — Doğru plan: 5 reçine + 6 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 4 reçine ve 6 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 reçine ve 6 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 reçine + 6 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 112. Lavanta yağmur bahçesi — `lavender-rain-garden`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yağmur suyu mor tepeden akıp gidiyor. Çiçek köklerine yönlendirmek için dokuz su ve beş polen getir.
- Soru: “Lavanta yağmur bahçesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 9 su + 5 polen topla ve kovana getir. Bu planı, lavanta yağmur bahçesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 113. Marangoz Arı’nın yuva astarı — `carpenter-nest-lining`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Ahşap yuvanın iç yüzeyi pürüzlü kalmış. Astarı düzeltmek için sekiz reçine ve dört polen getir.
- Soru: “Marangoz Arı’nın yuva astarı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 reçine ve 4 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 7 reçine ve 4 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 reçine ve 4 polen istiyor.
- C (doğru): 8 reçine + 4 polen topla ve kovana getir — Doğru plan: 8 reçine + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 114. Bulut biçimli su kapları — `dew-bee-cloud-cups`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Çiy Arısı yavrular için bulut biçimli kaplar hazırlıyor. Kalıpları durulamak için yedi su ve üç nektar getir.
- Soru: “Bulut biçimli su kapları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 7 su + 3 nektar topla ve kovana getir — Doğru plan: 7 su + 3 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 7 su ve 3 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 6 su ve 3 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 su ve 3 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 su + 3 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 115. Kıvılcım Arısı’nın parıltı tozu — `ember-bee-glow-dust`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Akşam şenliğinde karanlık köşeleri göstermek için parıltılı iz bırakacağız. Bir altın polen ve beş nektar getir.
- Soru: “Kıvılcım Arısı’nın parıltı tozu” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 2 altın polen ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 1 altın polen ve 5 nektar istiyor.
- B (doğru): 1 altın polen + 5 nektar topla ve kovana getir — Doğru plan: 1 altın polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 1 altın polen ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 1 altın polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 116. Ay Arısı’nın gök notları — `moon-bee-sky-notes`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Ay Arısı bulutların yıldızları nasıl örttüğünü kaydediyor. Kâğıtları ve mürekkebi hazırlamak için altı su, beş reçine getir.
- Soru: “Ay Arısı’nın gök notları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 su + 5 reçine topla ve kovana getir. Bu planı, ay arısı’nın gök notları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 117. Bombus için polen minderi — `bumble-pollen-cushion`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Bombus ağır sepeti bırakınca sert taşta oturuyor. Dinlenme minderi için dokuz polen ve dört nektar getir.
- Soru: “Bombus için polen minderi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 9 polen ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 9 polen + 4 nektar topla ve kovana getir — Doğru plan: 9 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 8 polen ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 polen ve 4 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 9 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 118. Gölet kıyısının basamakları — `mason-pond-steps`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Duvarcı Arı yavruların suya yaklaşması için alçak basamaklar çizecek. Karışımı hazırlamak için altı polen ve yedi su getir.
- Soru: “Gölet kıyısının basamakları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 polen + 7 su topla ve kovana getir — Doğru plan: 6 polen + 7 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 5 polen ve 7 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 polen ve 7 su istiyor.
- C: 6 polen ve 7 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 polen + 7 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 119. Orman pusulasını parlatma — `forest-compass-polish`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Marangoz Arı’nın pusulası reçine lekesiyle yön göstermiyor. Temizlik için beş su ve altı nektar getir.
- Soru: “Orman pusulasını parlatma” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 su ve 6 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 4 su ve 6 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 6 nektar istiyor.
- C (doğru): 5 su + 6 nektar topla ve kovana getir — Doğru plan: 5 su + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 120. Komşu pikniğinin örtüsü — `neighbourhood-picnic-cloth`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Çayır, gölet ve orman ekipleri ilk ortak pikniği yapacak. Örtüyü sabitlemek ve sepetleri doldurmak için beş polen, dört su ve dört nektar getir.
- Soru: “Komşu pikniğinin örtüsü” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 polen + 4 su + 4 nektar topla ve kovana getir. Bu planı, komşu pikniğinin örtüsü hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 121. Gece şenliğine davet — `night-festival-invitation`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kovan, gölet ve orman komşularını gece şenliğine çağırıyor. Davet sepetleri için altı nektar ile beş polen getir.
- Soru: “Gece şenliğine davet” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 nektar ve 5 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 nektar ve 5 polen istiyor.
- B (doğru): 6 nektar + 5 polen topla ve kovana getir — Doğru plan: 6 nektar + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 nektar ve 5 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 nektar + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 122. Şenlikte su sırası — `night-festival-waterline`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Dans alanındaki su kapları çabucak boşalıyor. Gece boyunca yetecek on bir suyu kovana taşı.
- Soru: “Şenlikte su sırası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 10 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 11 su istiyor.
- B: 11 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 11 su topla ve kovana getir — Doğru plan: 11 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 11 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 123. Fener çerçevesi — `night-festival-lantern-frame`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Ay Arısı şenlik yoluna bir fener asacak. Çerçevesini bağlamak için sekiz reçine getir.
- Soru: “Fener çerçevesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 reçine topla ve kovana getir. Bu planı, fener çerçevesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 124. Yıldız tozu süsü — `night-festival-star-dust`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Gölet kıyısındaki sahne yıldız gibi parlasın. Bir altın polen ve altı nektar getir.
- Soru: “Yıldız tozu süsü” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen + 6 nektar topla ve kovana getir. Bu planı, yıldız tozu süsü hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 125. Petek davulunun yüzeyi — `night-festival-drum-skin`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Koro için hazırlanan petek davulunun yüzeyi gevşemiş. Onu germeye yarayacak altı reçine ve beş su getir.
- Soru: “Petek davulunun yüzeyi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 reçine ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 5 reçine ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 5 su istiyor.
- C (doğru): 6 reçine + 5 su topla ve kovana getir — Doğru plan: 6 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 126. Sahneye çiçek karı — `night-festival-petal-snow`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Bombus ekibi sahneye hafif çiçek parçaları serpecek. Yedi polen ve dört nektar getir.
- Soru: “Sahneye çiçek karı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 7 polen + 4 nektar topla ve kovana getir — Doğru plan: 7 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 7 polen ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 6 polen ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 polen ve 4 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 127. Konukların ilk yudumu — `night-festival-welcome-cups`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Mor evden gelen konuklar yolu uzun uçmuş. Karşılama köşesine dokuz su ve üç nektar getir.
- Soru: “Konukların ilk yudumu” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 9 su + 3 nektar topla ve kovana getir. Bu planı, konukların ilk yudumu hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 128. Sahne bağları — `night-festival-stage-ties`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Orman sahnesinin dalları gece rüzgârında gevşiyor. Dalları sabitlemek için yedi reçine ve altı polen getir.
- Soru: “Sahne bağları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 reçine + 6 polen topla ve kovana getir. Bu planı, sahne bağları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 129. Ay ışığı uçuş haritası — `night-festival-moon-map`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Gece ekibi şenlikten sonra evine dönecek. Haritayı ışıkta okuyabilmeleri için bir altın polen ve beş su getir.
- Soru: “Ay ışığı uçuş haritası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 1 altın polen ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 1 altın polen + 5 su topla ve kovana getir — Doğru plan: 1 altın polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 2 altın polen ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 1 altın polen ve 5 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 1 altın polen + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 130. Dansçıların polen kaseleri — `night-festival-pollen-bowls`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Dans araları için küçük polen kaseleri hazırlıyoruz. Kaseleri durulamak üzere altı su ve sekiz polen getir.
- Soru: “Dansçıların polen kaseleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 su + 8 polen topla ve kovana getir — Doğru plan: 6 su + 8 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 5 su ve 8 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 8 polen istiyor.
- C: 6 su ve 8 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 8 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 131. Lavanta esintisi — `night-festival-lavender-breeze`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Şenlikteki yoğun vızıltıdan sonra hava ağırlaştı. Lavanta köşesini sulamak için yedi su, kokulu çiçekleri beslemek için beş nektar getir.
- Soru: “Lavanta esintisi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 su + 5 nektar topla ve kovana getir. Bu planı, lavanta esintisi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 132. Gölge oyunu perdesi — `night-festival-shadow-screen`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Kütük komşuları çocuklara gölge oyunu gösterecek. Perdeyi gergin tutmak için altı reçine ve altı su getir.
- Soru: “Gölge oyunu perdesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 reçine + 6 su topla ve kovana getir. Bu planı, gölge oyunu perdesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 133. Tohumların renkli kurdeleleri — `night-festival-seed-ribbons`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Karahindiba tohumları şenlik sonunda komşu bahçelere dağıtılacak. Torbaları ayırmak için altı polen ve beş reçine getir.
- Soru: “Tohumların renkli kurdeleleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 polen ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 polen ve 5 reçine istiyor.
- B (doğru): 6 polen + 5 reçine topla ve kovana getir — Doğru plan: 6 polen + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 polen ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 6 polen + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 134. Gölet sahnesine geçit — `night-festival-pond-bridge`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kurbağa korosu sahneye güvenle çıkmak istiyor. Tahta geçidin birleşimlerini güçlendirmek için sekiz reçine ve dört su getir.
- Soru: “Gölet sahnesine geçit” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine ve 4 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 reçine ve 4 su istiyor.
- B: 8 reçine ve 4 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 8 reçine + 4 su topla ve kovana getir — Doğru plan: 8 reçine + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 135. Tatlı şarkının başlangıcı — `night-festival-sweet-song`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koro yeni şarkısına sessiz bir başlangıç yapacak. Sesleri yumuşatacak çiçek sepetleri için yedi nektar ve altı polen getir.
- Soru: “Tatlı şarkının başlangıcı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 nektar + 6 polen topla ve kovana getir. Bu planı, tatlı şarkının başlangıcı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 136. Bulut gibi oturma minderleri — `night-festival-cloud-cushions`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yaşlı arılar uzun gösteriyi ayakta izleyemiyor. Minderleri doldurmak için dokuz polen ve dört nektar getir.
- Soru: “Bulut gibi oturma minderleri” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 9 polen + 4 nektar topla ve kovana getir. Bu planı, bulut gibi oturma minderleri hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 137. Sisteki şenlik işareti — `night-festival-mist-beacon`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Sis kıyıya yaklaşınca uzaktaki konuklar ışığı seçemiyor. İşaret lambası için iki altın polen ve beş reçine getir.
- Soru: “Sisteki şenlik işareti” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 2 altın polen ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 1 altın polen ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 2 altın polen ve 5 reçine istiyor.
- C (doğru): 2 altın polen + 5 reçine topla ve kovana getir — Doğru plan: 2 altın polen + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 2 altın polen + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 138. Sıcak dinlenme köşesi — `night-festival-warm-corner`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Gece serinleyince yavrular üşümesin diye dinlenme köşesini hazırlıyoruz. Sekiz su ve beş reçine getir.
- Soru: “Sıcak dinlenme köşesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 8 su + 5 reçine topla ve kovana getir — Doğru plan: 8 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 su ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 7 su ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 su ve 5 reçine istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 139. Çiçek ışıklı yol — `night-festival-flower-path`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Şenlikten eve giden patikada karanlık noktalar var. Çiçek fenerleri için altı nektar, altı polen getir.
- Soru: “Çiçek ışıklı yol” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 nektar + 6 polen topla ve kovana getir. Bu planı, çiçek ışıklı yol hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 140. Su damlası dansı — `night-festival-water-dance`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Çiy Arısı sahnede damlaların ışık oyununu gösterecek. Temiz su ve parıltı için on su ile bir altın polen getir.
- Soru: “Su damlası dansı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 10 su + 1 altın polen topla ve kovana getir. Bu planı, su damlası dansı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 141. Orman maskeleri — `night-festival-resin-masks`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Kütük tiyatrosu oyuncularına hafif maskeler hazırlıyor. Kalıpları sabitlemek için dokuz reçine ve beş polen getir.
- Soru: “Orman maskeleri” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 9 reçine ve 5 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 9 reçine + 5 polen topla ve kovana getir — Doğru plan: 9 reçine + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 8 reçine ve 5 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 reçine ve 5 polen istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 9 reçine + 5 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 142. Sessiz dinleme alanı — `night-festival-quiet-zone`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Gürültüden yorulan arılar için sakin bir köşe açacağız. Tozu bastırmak için beş su ve yedi nektar getir.
- Soru: “Sessiz dinleme alanı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 5 su + 7 nektar topla ve kovana getir — Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 4 su ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 7 nektar istiyor.
- C: 5 su ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 143. Son kadeh — `night-festival-final-toast`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Şenlik sona ererken birlikte son bir yudum içeceğiz. Herkesin bardağına yetecek dokuz su ve beş nektar getir.
- Soru: “Son kadeh” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 9 su + 5 nektar topla ve kovana getir. Bu planı, son kadeh hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 144. Yankı kabukları — `night-festival-echo-shells`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Gölet kıyısındaki ses oyunu için içi boş kabuklar hazırlanıyor. Yankıyı yumuşatacak beş polen ve altı reçine getir.
- Soru: “Yankı kabukları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 polen + 6 reçine topla ve kovana getir. Bu planı, yankı kabukları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 145. Kayıp fener düğmesi — `night-festival-lost-button`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Bir fenerin düğmesi kaybolunca ışık sönmüş. Yeniden tutturmak için dört reçine ve yedi nektar getir.
- Soru: “Kayıp fener düğmesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 3 reçine ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 4 reçine ve 7 nektar istiyor.
- B (doğru): 4 reçine + 7 nektar topla ve kovana getir — Doğru plan: 4 reçine + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 4 reçine ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 4 reçine + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 146. Yıldız seyri sırası — `night-festival-star-queue`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Ay Kuyusu başında herkes aynı anda göğe bakmak istiyor. Bekleme sırası için içme suyu ve işaret tozu hazırla: altı su, bir altın polen getir.
- Soru: “Yıldız seyri sırası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 su ve 1 altın polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 1 altın polen istiyor.
- B: 6 su ve 1 altın polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 6 su + 1 altın polen topla ve kovana getir — Doğru plan: 6 su + 1 altın polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 1 altın polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 147. Şenlik örtüsü — `night-festival-rain-cover`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bulutlar yağmur getirebilir; sahnedeki yiyecekleri koruyalım. Örtüyü bağlamak için yedi reçine ve altı su getir.
- Soru: “Şenlik örtüsü” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 reçine + 6 su topla ve kovana getir. Bu planı, şenlik örtüsü hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 148. Şafak temizliği — `night-festival-dawn-cleanup`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Şenlikten sonra çiçek parçaları ve su kapları kaldı. Alanı temizleyip bahçeyi beslemek için yedi su, beş polen getir.
- Soru: “Şafak temizliği” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 su + 5 polen topla ve kovana getir. Bu planı, şafak temizliği hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 149. Konuklara veda tohumları — `night-festival-farewell-seeds`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Her komşu evine dönerken bahçesine bir tohum götürecek. Son sepetleri hazırlamak için sekiz polen ve dört nektar getir.
- Soru: “Konuklara veda tohumları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 polen ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 7 polen ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 polen ve 4 nektar istiyor.
- C (doğru): 8 polen + 4 nektar topla ve kovana getir — Doğru plan: 8 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 polen + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 150. Son feneri söndürme — `night-festival-last-lantern`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Gecenin sonunda son fener dikkatlice indirilecek. Fitili ve askıyı güvenli biçimde kapatmak için beş su, beş reçine getir.
- Soru: “Son feneri söndürme” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 5 su + 5 reçine topla ve kovana getir — Doğru plan: 5 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 5 su ve 5 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 4 su ve 5 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 5 su ve 5 reçine istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 5 su + 5 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 151. Bahar haritası masası — `spring-map-table`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yeni mevsimde hangi çiçeklerin önce açacağını birlikte işaretleyeceğiz. Masayı silmek ve örnekleri koymak için altı su ile altı polen getir.
- Soru: “Bahar haritası masası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 su + 6 polen topla ve kovana getir. Bu planı, bahar haritası masası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 152. Tohumlardan gelen mektuplar — `spring-seed-letters`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Komşu bahçeler yeni tohumların filizlendiğini haber verdi. Mektup sepetlerine eşlik edecek yedi nektar ve beş polen getir.
- Soru: “Tohumlardan gelen mektuplar” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 nektar + 5 polen topla ve kovana getir. Bu planı, tohumlardan gelen mektuplar hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 153. Bahar deresini geçmek — `spring-brook-crossing`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Erime suyu küçük derenin akışını hızlandırdı. Geçiş taşlarını sabitlemek için sekiz reçine ve beş su getir.
- Soru: “Bahar deresini geçmek” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 8 reçine ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 8 reçine + 5 su topla ve kovana getir — Doğru plan: 8 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 reçine ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 8 reçine ve 5 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 8 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 154. İlk çiçeğin kutlaması — `spring-first-bloom`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kıştan sonra açan ilk çiçeği herkes görmek istiyor. Kutlama sepeti için dokuz nektar ve dört polen getir.
- Soru: “İlk çiçeğin kutlaması” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 9 nektar + 4 polen topla ve kovana getir — Doğru plan: 9 nektar + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 nektar ve 4 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 nektar ve 4 polen istiyor.
- C: 9 nektar ve 4 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 9 nektar + 4 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 155. Meşedeki damla sesi — `spring-hollowoak-drip`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koca meşenin içinden damlayan su, eski kovanda yankı yapıyor. Sızıntı yolunu bulmak için yedi su ve altı reçine getir.
- Soru: “Meşedeki damla sesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 7 su + 6 reçine topla ve kovana getir. Bu planı, meşedeki damla sesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 156. Polen postası — `spring-pollen-post`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Karahindiba tepesinden mor eve polen örnekleri yollayacağız. Posta kutularını hazırlamak için sekiz polen ve dört reçine getir.
- Soru: “Polen postası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 polen + 4 reçine topla ve kovana getir. Bu planı, polen postası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 157. Gölet aynası — `spring-pond-mirror`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Gölet yüzeyine yapraklar düşmüş; yıldızları göremiyoruz. Kıyıyı durulayıp suyu yenilemek için on iki su getir.
- Soru: “Gölet aynası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 12 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 11 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 12 su istiyor.
- C (doğru): 12 su topla ve kovana getir — Doğru plan: 12 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 12 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 158. Yabani çiçek kapları — `spring-wildflower-cups`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Yeni açan çiçeklerin yanında küçük su kapları bırakacağız. Çiçekleri beslemek için altı su, yedi nektar getir.
- Soru: “Yabani çiçek kapları” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 su + 7 nektar topla ve kovana getir — Doğru plan: 6 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 su ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 5 su ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 7 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 159. Ay kuyusunun mevsim çizelgesi — `spring-moonwell-calendar`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Ay Arısı gecelerin kısalıp uzamasını çizelgeye işleyecek. Mürekkebi hazırlamak için bir altın polen ve altı su getir.
- Soru: “Ay kuyusunun mevsim çizelgesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen + 6 su topla ve kovana getir. Bu planı, ay kuyusunun mevsim çizelgesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 160. Ağaç halkalarının hikâyesi — `spring-tree-ring-story`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Meşe halkaları geçen mevsimlerin izini taşıyor. Çizimleri sabitlemek için beş reçine ve altı nektar getir.
- Soru: “Ağaç halkalarının hikâyesi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 5 reçine + 6 nektar topla ve kovana getir. Bu planı, ağaç halkalarının hikâyesi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 161. Taç yaprağı ayırma günü — `spring-petal-sorting`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Farklı çiçeklerden düşen yapraklar birbirine karışmış. Renkleri ayırıp korumak için dokuz polen ve dört su getir.
- Soru: “Taç yaprağı ayırma günü” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 9 polen ve 4 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 9 polen + 4 su topla ve kovana getir — Doğru plan: 9 polen + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 8 polen ve 4 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 polen ve 4 su istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 9 polen + 4 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 162. Kütük evin ön basamağı — `spring-stump-porch`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kütükteki komşular bahar misafirleri için küçük bir basamak istiyor. Zemini tutturmak için yedi reçine getir.
- Soru: “Kütük evin ön basamağı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 7 reçine topla ve kovana getir — Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine istiyor.
- C: 7 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 163. Komşu yuvanın fidanlığı — `spring-nest-nursery`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yuvaya yeni taşınan arılar küçük bir fidan köşesi kuracak. Toprağı ıslatmak ve beslemek için sekiz su, beş polen getir.
- Soru: “Komşu yuvanın fidanlığı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 su + 5 polen topla ve kovana getir. Bu planı, komşu yuvanın fidanlığı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 164. Lavanta tepesine rüzgâr siperi — `spring-lavender-windbreak`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bahar rüzgârı lavanta saplarını yatırıyor. Hafif bir siper kurmak için altı reçine ve yedi nektar getir.
- Soru: “Lavanta tepesine rüzgâr siperi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 reçine + 7 nektar topla ve kovana getir. Bu planı, lavanta tepesine rüzgâr siperi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 165. Ayçiçeği pusulası — `spring-sunflower-compass`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Genç kâşifler güneşin yönünü ayçiçeğine bakarak öğrenecek. İşaretleri parlatmak için bir altın polen ve beş nektar getir.
- Soru: “Ayçiçeği pusulası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 2 altın polen ve 5 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 1 altın polen ve 5 nektar istiyor.
- B (doğru): 1 altın polen + 5 nektar topla ve kovana getir — Doğru plan: 1 altın polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 1 altın polen ve 5 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 1 altın polen + 5 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 166. Bulut bahçesi — `spring-cloud-garden`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Gölgeli çayırda bulut biçimli çiçek adaları yapacağız. Yataklarını nemlendirmek için yedi su ve altı polen getir.
- Soru: “Bulut bahçesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 su ve 6 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 su ve 6 polen istiyor.
- B: 7 su ve 6 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 7 su + 6 polen topla ve kovana getir — Doğru plan: 7 su + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 su + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 167. Kovanın yön pusulası — `spring-hive-compass`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Koloni her yeni uçuşta kovanın yerini aynı açıdan bulsun. Pusula yuvasını hazırlamak için sekiz reçine ve bir altın polen getir.
- Soru: “Kovanın yön pusulası” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 reçine + 1 altın polen topla ve kovana getir. Bu planı, kovanın yön pusulası hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 168. Nilüfer yaprağı minderi — `spring-pond-lily-cushion`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Kurbağa korosunun dinlenme yaprakları incelmiş. Yeni yaprak yatakları için altı su ve sekiz polen getir.
- Soru: “Nilüfer yaprağı minderi” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 su + 8 polen topla ve kovana getir. Bu planı, nilüfer yaprağı minderi hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 169. Haritanın dört köşesi — `spring-map-corners`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Yeni ada haritasının köşeleri kıvrılıp kapanıyor. Sabitlemek için yedi reçine, beş su ve dört nektar getir.
- Soru: “Haritanın dört köşesi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 reçine ve 5 su ve 4 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B: 6 reçine ve 5 su ve 4 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 reçine ve 5 su ve 4 nektar istiyor.
- C (doğru): 7 reçine + 5 su + 4 nektar topla ve kovana getir — Doğru plan: 7 reçine + 5 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 reçine + 5 su + 4 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 170. Polen penceresi — `spring-pollen-window`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Kilerde saklanan polenlerin mevsim değişimini görmek istiyoruz. Pencereyi temizlemek için altı su ve altı reçine getir.
- Soru: “Polen penceresi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 6 su + 6 reçine topla ve kovana getir — Doğru plan: 6 su + 6 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 6 su ve 6 reçine topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C: 5 su ve 6 reçine topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 su ve 6 reçine istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 su + 6 reçine topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 171. Nektar uçurtması — `spring-nectar-kite`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Yavrular rüzgârı gözlemek için çiçek biçimli uçurtma hazırlıyor. Kuyruğu hafif tutmak için sekiz nektar ve beş polen getir.
- Soru: “Nektar uçurtması” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 nektar + 5 polen topla ve kovana getir. Bu planı, nektar uçurtması hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 172. İlk yağmur yakalayıcıları — `spring-rain-catcher`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bahar yağmuru kısa sürüyor; her damlayı saklamak istiyoruz. Kapları sabitlemek için altı reçine, yağmur sonrası durulamak için sekiz su getir.
- Soru: “İlk yağmur yakalayıcıları” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 reçine + 8 su topla ve kovana getir. Bu planı, ilk yağmur yakalayıcıları hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 173. Koloni portresi — `spring-bee-portrait`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Her arı kendi kanat izini ortak portreye bırakacak. Renk karışımı için yedi polen ve altı nektar getir.
- Soru: “Koloni portresi” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 7 polen ve 6 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- B (doğru): 7 polen + 6 nektar topla ve kovana getir — Doğru plan: 7 polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 6 polen ve 6 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 polen ve 6 nektar istiyor.
- Doğru yanıt gerekçesi: Doğru plan: 7 polen + 6 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 174. Bahar fırtınası sığınağı — `spring-storm-shelter`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Uzakta yağmur bulutları birikiyor. Çiçeklikte çalışanları koruyacak sığınağın bağlantıları için dokuz reçine, su kapları için beş su getir.
- Soru: “Bahar fırtınası sığınağı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A (doğru): 9 reçine + 5 su topla ve kovana getir — Doğru plan: 9 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- B: 8 reçine ve 5 su topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 9 reçine ve 5 su istiyor.
- C: 9 reçine ve 5 su topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 9 reçine + 5 su topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 175. Altın polenli tohum — `spring-golden-seed`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bir altın polen tanesi özel bir tohumun yanına konacak. Tohum yatağını hazırlamak için altı su ve beş polen getir.
- Soru: “Altın polenli tohum” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen + 6 su + 5 polen topla ve kovana getir. Bu planı, altın polenli tohum hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 176. Kovan kitaplığının yeni rafı — `spring-hive-library`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Uçuş haritaları ve eski hikâyeler için bir raf daha gerekiyor. Rafı cilalamak için sekiz reçine ve dört nektar getir.
- Soru: “Kovan kitaplığının yeni rafı” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 8 reçine + 4 nektar topla ve kovana getir. Bu planı, kovan kitaplığının yeni rafı hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 177. Mor evin çiçekli verandası — `spring-cottage-porch`
- Kazanım: T.O.6.26 · yanıt: Metin + çoktan seçmeli
- Mevcut hikâye: Mor evin verandasında misafirler için çiçekli bir köşe yapılacak. Saksıları sulamak için yedi su ve yedi nektar getir.
- Soru: “Mor evin çiçekli verandası” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 6 su ve 7 nektar topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 7 su ve 7 nektar istiyor.
- B (doğru): 7 su + 7 nektar topla ve kovana getir — Doğru plan: 7 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- C: 7 su ve 7 nektar topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- Doğru yanıt gerekçesi: Doğru plan: 7 su + 7 nektar topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 178. Son kırağı çanı — `spring-last-frost-bell`
- Kazanım: T.D.6.24 · yanıt: Sesli metin + çoktan seçmeli
- Mevcut hikâye: Son kırağı gecesi yaklaşırsa çiçekleri erkenden örteceğiz. Uyarı çanını asmak için altı reçine, işaret boyası için altı polen getir.
- Soru: “Son kırağı çanı” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?
- A: 5 reçine ve 6 polen topla ve kovana getir — Miktar hedefle uyuşmuyor: metin 6 reçine ve 6 polen istiyor.
- B: 6 reçine ve 6 polen topla, kovana dönme — Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.
- C (doğru): 6 reçine + 6 polen topla ve kovana getir — Doğru plan: 6 reçine + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.
- Doğru yanıt gerekçesi: Doğru plan: 6 reçine + 6 polen topla ve kovana getir. Bu plan metindeki amacı ve tüm koşulları karşılıyor.

### 179. Bahar rotalarının sepetleri — `spring-route-baskets`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Dört yaşam alanına gidecek ekipler farklı erzak alacak. Ortak başlangıç stoğu için altı nektar, beş polen ve beş su getir.
- Soru: “Bahar rotalarının sepetleri” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 6 nektar + 5 polen + 5 su topla ve kovana getir. Bu planı, bahar rotalarının sepetleri hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

### 180. Çayıra teşekkür işareti — `spring-meadow-thanks`
- Kazanım: T.Y.6.16 · yanıt: 1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği
- Mevcut hikâye: Bahar çiçekleri bütün kovanı besledi. Çayırın ortasına teşekkür işareti koymak için bir altın polen, altı nektar ve dört reçine getir.
- Soru: “Çayıra teşekkür işareti” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.
- Yazılı yanıt örneği: 1 altın polen + 6 nektar + 4 reçine topla ve kovana getir. Bu planı, çayıra teşekkür işareti hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.
- Öz değerlendirme ölçütleri: Çözüm hedefi ve doğru eylemi içeriyor. / Metindeki bütün koşullar korunuyor. / “... için / amacıyla” yapısıyla amacını açıklıyor.

