# Codex'ten devralınan üç oyunun kod incelemesi — 2026-12-31

İnceleyen: Claude (kod okuma, paketi tarayıcıda çalıştırma, birim testleri). Gerçek tablet, öğrenci, öğretmen ve kulakla dinleme testi yapılmadı. Bu bir puanlama değildir.

## Karar 1: Türkçe kazanım numaraları
MEB'in iki resmî kaynağı aynı kazanıma farklı numara veriyor.

| Kazanım | Program PDF'i ("2026") ve DÖP dosyası | TYMM web tema sayfası (09.09.2026) |
|---|---|---|
| Metindeki probleme çözüm üretebilme | T.O.6.24 (s. 44) | T.O.6.26 |
| Dinlediğindeki probleme çözüm üretebilme | T.D.6.22 (s. 37) | T.D.6.24 |
| Problem çözümüne yönelik yazabilme | 6. sınıfta yok, T.Y.7.14 ile başlar (s. 54) | T.Y.6.16 |
| Yazısında açık ve örtük ifadeleri kullanabilme | T.Y.6.16 (s. 55) | başka numara |

Karar: program PDF'i esas alınır. `curriculum/grade-06/outcomes/TR.json` onunla aynı; `G6-TR-71` hatalı değildir. 6. sınıf sınırı: metin problemi çözümüyle verir, öğrenci başka bir çözüm üretir.

## Karar 2: Basketbol Koçu 11. bölüm
11. bölüm hiç yapılmamıştı; ortak plandaki satır kazanımsız ve 2-3. bölümlerin tekrarıydı. Yeni 11. bölüm: "Hızlı hücum: 3'e 2" (BES.6.5.4, G6-BES-17). 12. bölüm: "Alan savunmasını çöz". MEB'in tema metni iki taktik problemi de adıyla sayar.

## Görev Planlayıcısı (G06-03-08, yayında değil)
- **Kritik, çalıştırılarak kanıtlandı:** ilk görevde doğru cevap kabul edilmiyor (`queen.ts`, `submitLearningChoice`: `levelIndex > done`), teslim ise o cevabı istiyor. Oyun ilk görevde kilitlenir.
- `game/index.html` doğrudan açılınca oyunun kendi 404 sayfası çıkıyor.
- 60 dinleme görevi cihazda Türkçe ses yoksa açılmıyor.
- 60 yazma görevi 15 harf ve üç işaretle geçiliyor; metin denetlenmiyor.
- 180 görevin soru kalıbı tek; 122'si "şu kadar şunu getir". Öğretim oyunun üstüne eklenmiş test.
- Manifestte kazanım yok, i18n anahtarları eksik, hata-bölüm eşlemesi kurallarla aynı değil, birim testi yok.
- İyi taraf: dünya güzel, akıcı (ölçülen kare 17-18 ms), dışarıya istek yok, MIT lisansı yerinde.

## Basketbol Koçu (G06-10-02, yayında)
- **Kritik, oynatılarak kanıtlandı:** 9. bölümden sonra ilerleme düğmesi gizli; hazır 10. bölüme ulaşılamıyor.
- 9. bölümün bitiş yazısı top sürme bölümüne ait. 10. bölüm hep sıfır doğru bildiriyor; gerekçesi 12 harfle geçiyor.
- Gerekçeler iki şıklı, sıra sabit, yanlış şık belli. Tekrar oynayınca dizilim aynı.
- Ekranda geliştirici yazıları var. İki adlı çocuğun yalnız ilk adı görünüyor.
- İyi taraf: birim testleri 20/20, sayfa hatası yok, pas ve baskı hesabı konumdan yapılıyor, sahte MEB sorusu yok.

## My Daily Adventure (G06-04-01, yayında olan daldan eski)
- 86 bölüm var (180 planlı); numara 61'den 139'a atlıyor. Kendi testi kalıyor: manifestteki bölümler kurallardakiyle aynı değil.
- Manifestin üst kazanım listesinde 9, bölümlerde 28 kazanım var.
- Birçok soru iki şıklı ve yanlış şık belli. İki dinleme görevi cihazın İngilizce sesine bağlı.
- Duyuru seslerini kimse dinlememiş. 175. bölümde boş olmayan her yazı geçiyor.
- Bölümlerin çoğu aynı konu: tören, yardımcı, duyuru.
- İyi taraf: kod dışarıya istek göndermiyor, mikrofon kullanmıyor, lisans kayıtları var.
- Baştan sona oynanmadı; yapımcının ilk işi bu.
