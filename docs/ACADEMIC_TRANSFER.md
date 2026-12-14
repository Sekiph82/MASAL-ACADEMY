# v6 — Akademik transfer ve oyun tasarımı (P0)
Her oyunun amacı, öğrenilen beceriyi oyun dışında, okul sınavında ve yeni yaşam bağlamında bağımsız uygulamaktır. Bu dosya önceki planları tamamlar; çelişkide bu bağlayıcı kural geçerlidir. 150 tasarım adayı önceki konuşmadaki katalogdan türetilmiştir, doğrulanmış MEB konu listesi değildir. M01 resmi çıktı/sürüm/izin doğrulaması yapılmadan üretim kapsamına alınmaz; eksik konular eklenir, müfredat dışı adaylar çıkarılır veya isteğe bağlı olarak işaretlenir.

## Her adayın zorunlu seviye sözleşmesi
1. Keşif: oyun dünyasında gerçek problem, somut etkileşim, ön bilgi yoklaması (cezasız).
2. Öğretim: kavram ve nedenini animasyonla göster; işlem/kanıt/ifade biçiminin tamamını gösteren çalışılmış örnek.
3. Rehberli: öğrencinin her kritik adımı kendisinin üretmesini sağla; hata türüne özel açıklama, yeniden deneme.
4. Kısmi yardım: yeni sayılar/metin/veriyle benzer görev, istenmedikçe çözüm gösterme.
5. Bağımsız: boş defter, araçlar ve özgün görev; cevap seçeneklerine mahkûm etme, otomatik adım doldurma yok.
6. İleri: iki veya daha fazla kavramı birleştiren, anlamlı yeni oyun durumu; müfredat dışına çıkma.
7. Transfer: oyun dekorundan bağımsız, görülmemiş bağlamda yazılı/çizimli/sözlü/uygulamalı görev; çözümü veya gerekçeyi üret.
8. Sınav: resmi soru biçimine uygun sade arayüz, ipucu yok; açık uçlu rubrik, birimler, işlem ve açıklama. S Pen/parmak/klavye alternatifleri. El yazısı otomatik tanıma zorunlu değildir; güvenilir değilse ebeveyn/öğretmen incelemesi veya yapılandırılmış yanıt.
9. MEB: güncel, izinli kaynak sorularını ayrı etiketle; eşdeğer ama görülmemiş yeniden test; özgün soruyu resmi diye sunma. İzin yoksa resmi bağlantı ve ayrı özgün ölçüm; resmi kapsama boşluğunu kaydet.
10. Tekrar: hata kodu → çıktı → öğretici seviye → yeni görev → yeni test. Tekrar başarısızsa anlatımı değiştir, ön koşula dön veya destek öner; sonsuz tekrar yok.

Her oyun için en az iki bağımsız görev varyantı ve ayrı transfer varyantı tasarla; sayılar ve görev adedi kaliteye göre artırılır. Yanıt ve çözüm doğrulayıcısı doğru eşdeğer cevapları kabul eder, yanlış gerekçeyle doğru sonuca ulaşıldığında ustalık vermez. Az veriyle kesin eksik tanısı koyma. Öğrencinin yardım aldığı performansı bağımsız başarı diye raporlama. Yaratıcı/uygulamalı derslerde tek doğruya zorlamayan rubrik ve uygun insan değerlendirmesi kullan. Oyun içi başarının akademik öğrenmeyi kanıtladığını varsayma.

## Oyun üretimi
Her adayın özgün dünyası, gerçek oyun döngüsü, animasyonlu geri bildirim, dokunmatik anlamlı etkileşim, ilerleyen görevler ve tekrar varyasyonu olmalı. Sınav ekranı oyun yerine geçmez. Game-Anything upstream bileşenlerini doğrula ve uygun olanları yeniden kullan; kapsamlı yeniden kullanım matrisi, gerekçe, commit ve lisans kayıtları zorunlu. SM-X810 gerçek dokunmatik, kayıt/offline ve performans testi zorunlu. Otomatik test, görsel inceleme ve öğrenci pilotu birbirinin yerine geçmez.

## v8 — Derin öğretim ve görev envanteri (P0)
`docs/level-plans/GAME_LEVELS.json` v7 seviyelerinin yerine geçer; v7 örnekleri JSON içinde korunmuştur. `docs/DEEP_LEARNING.md` bağlayıcıdır. Her aday oyun 150–200 gerçekten farklı görev hedefler; başlangıç bütçesi 180 (165 özgün + 15 izinli MEB). Bu sayı yazılmış içerik değil planlama hedefidir. Resmi öğrenme çıktısı, görev şablonu, somut örnek, doğrulanmış cevap/rubrik, hata kodu, tekrar eşlemesi ve Android dokunmatik kanıtı olmadan tamamlandı işaretleme. Aynı sorunun yalnız sayıları değiştirilerek çoğaltılması tek başına çeşitlilik değildir. MEB kapsamına aykırı içeriği ayrı zenginleştirme olarak işaretle; kapsam doğrulanınca seviyeleri ekle/birleştir ve gerekçeyi kaydet. Öğrenciye tüm görevleri zorunlu kılma; ustalık/ön test ile atlama ve kısa oturumlar sağla. Game-Anything maksimum doğrulanmış yeniden kullanım ve premium kalite korunur.
