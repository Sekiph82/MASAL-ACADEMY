# v6 durum
53 ana görev; 150 müfredat doğrulaması bekleyen tasarım adayı. Hiçbir oyun kodlanmış veya G7 geçmiş olarak kabul edilmedi. Upstream, resmi MEB kaynakları ve cihaz testleri bekliyor.

## 2026-12-15 — Claude oturumu: Kuvvet Arenası v9
- G06-02-04, `content/v9/science/force-arena/tasks.json` ile birebir yeniden kuruldu: 31 seviye, 200 görev, 13 etkileşim türü, model/rehberli/bağımsız sınav, hata→seviye, tekrar ölçüm varyantları.
- Görseller proje sahibinin master görseli ve sprite sheet'inden (GA assets import, owner-authorized). Kullanım şartları kaydı açık.
- Testler (yerel): vitest 87/87, typecheck temiz, build başarılı, Playwright 72/72 (8 tablet profili), ga validate PASS (determinism N/A).
- Ortak test yükleyicisi `tests/unit/helpers/game-rules.ts`: masal.json `rulesDeps` desteği (geriye dönük uyumlu; Codex oyunları etkilenmez, tüm testler geçti).
- Gerçek SM-X810, öğrenci testi ve öğretmen onayı yok; G6 öz puanı ≈80/100, eşik geçilmedi. Kanıt: reports/evidence/M04-T02-kuvvet-arenasi.md

## 2026-12-15 — Claude oturumu: Kuvvet Arenası ERA Academy yeniden yapımı (branch kuvvet-arenasi)
- Hedef: docs/goals/KUVVET_ARENASI_ERA.md. Kurallar/200 görev içeriği (rules.js, tasks.json birebir) korundu; görünüm baştan yazıldı.
- KA-M1 assetler: 5 kaynak görselden 177 şeffaf asset (31 grup); kadran/tüp/cetvel üzerindeki sabit değerler temizlendi, değerler kodla çiziliyor. HD arka plan üretimi (codex-imagegen) yerel izin hatasıyla engelli → 3× büyütülmüş sheet arka planları.
- KA-M2: 200 görevin yapılandırması (arka plan, karakterler, nesneler, araç sırası, başlangıç, beklenen sonuç, animasyon, doğrulama, telafi).
- KA-M3: physics.js — net 0 hareketi durdurmaz; zıt kuvvet önce yavaşlatır, anında ters çevirmez; fren durdurur. Veri paneli ve v–t grafiği aynı örneklerden.
- KA-M4/M5: ERA ana ekran + oyun ekranı + diyaloglar; robot/öğrenci pozları; ortak profil (takma ad + sınıf, isteğe bağlı, geriye uyumlu protokol alanı).
- Testler (yerel): vitest 100/100, typecheck temiz, build başarılı, Playwright 96/96 (8 tablet profili), ga validate: world dışında PASS; world FAIL onaylı panel düzeniyle çelişiyor (kayıtlı).
- Gerçek SM-X810, öğrenci ve öğretmen testi YAPILMADI. Sahibin görsel onayı bekleniyor (compare-master.png, compare-gameplay.png).
- 2026-12-15 sahip tablet denemesi (SM-X810, Chrome, LAN dev sunucusu; fotoğraflar sohbette): oyun ekranı sığmıyordu (iframe ≈1280×560). Düzeltme: kısa yatay ekran düzeni (≤760 px yükseklik), alt bar yüksekliği geri besleme hatası giderildi, şıklar iki sütun, sahne paneller arası boşluğa ortalanır, kabukta oyun açılınca tam ekran, Görevler ızgarası + mevcut seviye vurgusu. Yeni Playwright profili sm-x810-chrome-ui 1280×560. vitest 100/100, Playwright 108/108, ga validate world dışında PASS. Sahibin tablette yeniden denemesi bekleniyor.

## 2026-12-15 — Claude oturumu: ERA Academy giriş/panel ekranları (sahibin 20 görseli, branch kuvvet-arenasi)
- Öğrenci: rol seçimi, TC + TC son 6 hane girişi (TC algoritma doğrulaması, sınıf listesi kontrolü; TC saklanmaz, tuzlu SHA-256 kimlik), öğrenci başına IndexedDB, Genel Bakış, Derslerim, Matematik.
- Öğretmen (PIN kapılı, cihazda): Genel Bakış, Sınıfım (Öğrenci Ekle + veli kodu), Öğrenci Gelişimi, Oyun Etkinlikleri, Kazanımlar ve Raporlar (CSV yalnız cihaza), Oyun Görevleri, Rozet ve Ödüller, Ayarlar.
- Veli (öğrenciden ayrı yetki): öğretmenin verdiği tek kullanımlık veli kodu → veli PIN'i; 5 hatada 5 dk kilit; sekme oturumu. Genel Bakış, Ders İlerlemesi, Oyun Etkinlikleri, Kazanımlar, Haftalık Rapor, Rozetler, Ayarlar (salt okunur).
- Görsellerdeki örnek kişisel veriler (ad, TC, e-posta, telefon) tools/screens/strip.py ile silindi; ekranlar yalnız gerçek kayıttan çizer. Kazanım dizini kazanimlar.json: yalnız resmî kod + konu etiketi (açıklama metni hak doğrulaması bekler).
- Çocuk güvenliği: sınıf yarış tablosu → "Desteğe İhtiyacı Olanlar"; ödül mağazası → satın almasız "Ödül Fikirleri"; rozetler yalnız kendi ilerlemesinden.
- Dürüst sınırlar: sunucu yok (senkronizasyon/2FA kapalı, veri cihazdan çıkmaz); oyun süresi ölçülmez (çözülen adım gösterilir); öğretmen ayarları (ipucu, süre sınırı, ses seviyesi, yazı boyutu) kaydedilir ama oyunlara henüz bağlı değil; koyu tema yok; TC'nin gerçek kişiye aitliği çevrimdışı doğrulanamaz (NVİ KPS yetkisi gerekir); öğrenci şifresi TC son 6 hane olduğu için zayıftır.
- Testler (yerel): vitest 114/114, build başarılı, Playwright 107/108 tam takımda (G06-02-04 hedef boyut testi yük altında zaman aşımı; tek başına 5/5 geçti), tarayıcı bölmesinde 1280×800 elle kontrol + 21 sayfa konsol hatasız.
- Gerçek SM-X810, öğrenci, öğretmen ve veli testi YAPILMADI.

## 2026-12-16 — Claude oturumu: eksik ekranlar (sahibin 20 görselinden türetildi, branch kuvvet-arenasi)
- Öğrenci (Matematik görseli üst çubuğu + karakterleri, ortada aynı mavi cam panel): Oyunlar / Tüm Oyunlar, Deneyler (Kuvvet Arenası 18–27), Ödüllerim, Rütbem, İlerlemem (profil), Bugünkü Görevler (öğretmen görevleri, duyurular, hata→seviye tekrar önerisi), Kazanımlarım, Ayarlar (ses, yazı boyutu, hazır listeden takma ad, çıkış), diğer 9 dersin ekranı (ders.html; Fen'de Kuvvet Arenası kartı; oyunu olmayan derste boş durum + aday konular).
- Oyun sonrası değerlendirme (degerlendirme.html): soru bazında sonuç, kazanım analizi, hata kodu→oyunun errorToLevel seviyesine "Seviyeye git", tekrar ölçüm durumu (oyunun farklı sayılarla yeniden ölçümü). Kabuk: ?seviye= → startLevelId; öğrenci ekranından açılan oyundan çıkınca değerlendirmeye gider. İzinli MEB sorusu yok: kaynak/hak doğrulaması bekliyor, sorular özgün olarak etiketli.
- Giriş (Öğrenci Girişi görseli): Öğretmen Girişi (PIN, 5 hatada 5 dk kilit), İlk Kurulum (kolay PIN reddi + bir kez gösterilen kurtarma kodu), PIN Kurtarma, öğrenci Şifremi Unuttum (yalnız TC biçim denetimi, kayıt yok), Veli Girişi + Veli Onayı (açık rıza; yeni veli kodu onayı sıfırlar; Sınıfım'da onay durumu).
- Zil/zarf panelleri: öğretmen bildirimleri sınıf kaydından (desteğe ihtiyaç, süresi geçen görev, hiç başlamayan, kullanılmayan veli kodu); zarf = tek yönlü duyuru (sohbet yok; TC/e-posta/telefon reddi). Veli bildirimleri Ayarlar tercihlerine göre süzülür.
- Çevrimdışı/kayıt hatası bandı (durum.js) tüm ekranlarda; boş sınıf uyarısı öğretmen sayfalarında; boş durumlar öğrenci ekranlarında.
- Ustalık kuralı sıkılaştırıldı (ustalik.js, P0 "rastgele deneme ustalık vermez"): bağımsız görevde en az 2 ipucusuz doğru + son deneme doğru. Öğrenci, veli ve öğretmen ekranları ortak kuralı kullanır.
- Testler (yerel): typecheck temiz, build başarılı, vitest 121/121, Playwright 107/108 tam takımda (aynı G06-02-04 hedef boyut testi yük altında zaman aşımı; tek başına 5/5 geçti).
- Gerçek SM-X810, öğrenci, öğretmen ve veli testi YAPILMADI; tarayıcı bölmesinde 1280×800 elle kontrol + 35 sayfa hata taraması.
