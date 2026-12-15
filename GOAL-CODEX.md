# Aktif çalışma • G06-01-07

Kaynak commit `37e0bad106362a9e45bb06ba57c88c78eb30af1c`. Değiştirilmemiş dosya oyun paketindeki design/tasks.json. İlerleme tasks-codex.md içinde takip edilir.

# PIZZA İMPARATORLUĞU V9 – AUTONOMOUS DEVELOPMENT GOAL

GitHub repository:
https://github.com/Sekiph82/MASAL-ACADEMY

Game ID: G06-01-07

Development branch: codex/games

Educational content branch:
https://github.com/Sekiph82/MASAL-ACADEMY/tree/pizza-imparatorlugu

Mandatory educational content:
https://github.com/Sekiph82/MASAL-ACADEMY/blob/pizza-imparatorlugu/content/v9/mathematics/pizza-empire/tasks.json

## 1. Ana hedef

Pizza İmparatorluğu oyununu, yukarıdaki JSON dosyasında tanımlanan 32 seviyenin ve 001–200 arasındaki 200 görevin tamamını kapsayacak şekilde geliştir.

Bu dosya Pizza İmparatorluğu için bağlayıcı V9 eğitim içeriğidir. Önceki V8 seviye planındaki çelişen eğitim içeriğinin yerine V9 içeriğini esas al.

Mevcut oyun kodlarını, görsel varlıkları ve çalışan mekanikleri incele. Uygun olanları koru, eksik olanları geliştir.

Hiçbir görevi atlama, birleştirme veya yalnızca sayısal hedefi tamamlamak amacıyla başka görevle değiştirme.

## 2. Oyun tasarımı

Pizza İmparatorluğu bir matematik test uygulaması değil, gerçek bir interaktif restoran yönetimi ve pizza hazırlama oyunu olmalıdır.

Öğrenci matematiksel kavramları aşağıdaki mekanikleri gerçekten kullanarak öğrenmelidir:

- Pizza hamuru hazırlama.
- Pizzayı eşit parçalara bölme.
- Malzemeleri sürükleyip yerleştirme.
- Müşteri siparişlerini hazırlama.
- Kesirleri görsel olarak modelleme.
- Dilimleri birleştirme ve yeniden bölme.
- Denk kesirleri oluşturma.
- İnteraktif sayı doğrusu kullanma.
- Alan modelleri oluşturma.
- Porsiyonları karşılaştırma.
- Dijital terazi kullanma.
- Restoran stoklarını yönetme.
- Sipariş fişleri ve ödeme hesaplama.
- Restoran kapasitesini ve kaynaklarını optimize etme.

Oyun mekanikleri öğretilen matematiksel kavrama özel olmalıdır.

Bütün görevleri aynı genel oyun şablonuna yerleştirme. Eğitim hedeflerine uygun farklı interaktif mekanikler geliştir.

Game-Anything altyapısından mümkün olan en yüksek seviyede faydalan.

## 3. Öğretim metodolojisi

001–168 arasındaki görevlerde öğrencinin ilgili konuyu daha önce hiç bilmediğini varsay.

Her yeni kavramı önce görsel ve interaktif olarak öğret.

Ardından aşağıdaki öğretim aşamalarını uygula:

1. Kavramın keşfedilmesi.
2. İnteraktif konu anlatımı.
3. Görsel örnek.
4. Adım adım rehberli çözüm.
5. Kısmi yardımla uygulama.
6. Hataların açıklanması.
7. Bağımsız çözüm.
8. Günlük hayat problemlerine uygulama.
9. Akademik sınav formatına bilgi transferi.

Öğrenciye yalnızca doğru cevabı gösterme. Doğru cevaba nasıl ve neden ulaşıldığını öğret.

## 4. Akademik değerlendirme

169–200 arasındaki görevler bağımsız akademik değerlendirme görevleridir.

Bu görevlerde restoran mekaniklerinin yardımı olmadan öğrencinin matematiksel problemi bağımsız çözebilmesini ölç.

Özellikle 181–200 arasındaki görevlerin JSON dosyasındaki aşağıdaki alanlarını eksiksiz kullan:

- question
- solution
- skill
- reviewLevels
- reviewTasks
- misconception
- repair

Her akademik soruda öğrencinin yalnızca sonucunu değil, çözüm basamaklarını ve matematiksel gerekçesini de değerlendir.

Öğrenci sınav sırasında yanlış cevap verdiğinde ilgili kavram yanılgısını belirle.

Yanlış cevapları rastgele değerlendirme. Öğrencinin işlem basamaklarını inceleyerek mümkün olduğunca gerçek hata nedenini tespit et.

## 5. Adaptif öğrenme ve onarım

Öğrenci herhangi bir akademik değerlendirme görevinde başarısız olursa:

1. Eksik akademik beceriyi belirle.
2. JSON dosyasındaki reviewLevels ve reviewTasks alanlarını oku.
3. Öğrenciyi ilgili öğretici seviyelere ve görev numaralarına yönlendir.
4. repair alanında belirtilen öğretici mekanizmayı çalıştır.
5. Kavram yanılgısını interaktif olarak düzelt.
6. Aynı akademik beceriyi ölçen farklı bir soruyla öğrenciyi yeniden değerlendir.
7. Öğrenci yardım almadan başarılı olduğunda ilgili beceriyi öğrenilmiş olarak kaydet.
8. Öğrenciyi kaldığı akademik değerlendirmeye geri döndür.

Sadece aynı soruyu tekrar sorma. Öğrencinin cevabı ezberlemesini değil, konuyu öğrenmesini sağla.

## 6. Görsel ve teknik kalite

Premium mobil oyun kalitesinde grafikler, animasyonlar, karakterler, restoran ortamları, ses efektleri ve müzik kullan.

Hedef cihaz Samsung Galaxy Tab S9+ SM-X810.

Dokunmatik ekran ve tablet kullanımına uygun tasarım yap.

Çevrimdışı çalışma, otomatik ilerleme kaydı, kaldığı yerden devam etme ve öğrenci başarı takibini eksiksiz uygula.

Ücretli API veya ücretli servis kullanma.

GitHub Actions kullanma. Testleri lokal ortamda gerçekleştir.

Mevcut GAME_CONTRACT.md ve MULTI_AGENT_RULES.md kurallarını koru.

## 7. Zorunlu kabul kriterleri

- 32/32 seviye geliştirildi.
- 200/200 görev gerçekten oynanabilir.
- 200/200 görevin matematiksel cevapları doğrulandı.
- 200/200 görev için doğru ve yanlış cevap senaryoları test edildi.
- 32/32 akademik değerlendirme görevi çalışıyor.
- 181–200 arasındaki 20 görev için hata teşhisi ve öğrenme onarım mekanizmaları çalışıyor.
- Bütün seviyeler tablet ekranında test edildi.
- Mevcut proje kalite kapılarının tamamı geçildi.
- Genel oyun kalite puanı minimum 90/100.
- Her kalite kategorisi minimum 4/5.

Görevlerin JSON dosyasında bulunması, geliştirilmiş oldukları anlamına gelmez. Her görev gerçekten oyun içerisinde uygulanmış ve test edilmiş olmalıdır.

## 8. Otonom çalışma

Bu talimatı mevcut GOAL-CODEX.md dosyana ve tasks-codex.md görev listene ekle.

200 görevin her biri için ayrı geliştirme ve test durumu oluştur.

Mevcut çalışmalarını kaybetmeden eğitim içeriği branch'indeki gerekli dosyaları kendi geliştirme branch'ine aktar.

Claude'un branch'lerine, oyunlarına ve dosya sahipliği sınırlarına müdahale etme.

Ana tasks.md dosyasını değiştirme.

Aşağıdaki çalışma döngüsünü otonom şekilde sürdür:

READ TASK → DESIGN → IMPLEMENT → TEST → FIX → VALIDATE → UPDATE TASK STATUS → COMMIT → PUSH → NEXT TASK → REPEAT.

Her tamamlanan görevden sonra ilgili kayıtları güncelle ve otomatik olarak sıradaki açık görevi seç.

200 görevin tamamı geliştirilip doğrulanmadan Pizza İmparatorluğu oyununu done olarak işaretleme.

Gerçek teknik engeller veya çalışma ortamı limitleri dışında her görev, seviye veya commit sonrasında kullanıcı onayı bekleme.

Şimdi mevcut Pizza İmparatorluğu kodlarını inceleyerek V9 eğitim içeriklerinin uygulanmasına başla.
