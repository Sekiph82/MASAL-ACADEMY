# İyilik Şehri — oyun tasarımı

## 1. Fantezi ve rol
Sen küçük bir şehirde mahalle gönüllüsü olarak komşuların derdini anlıyor ve bir şey yapıyorsun; çünkü yalnız üzülmek hiçbir şeyi değiştirmez, sormadan yapılan yardım da incitebilir.
Yol gösteren: manav Nermin Abla (özgün karakter). Oyuncu çocuğun cinsiyeti belirtilmez.

## 2. Çekirdek döngü (30-60 sn)
Bak (resimdeki yerleri incele) → Sor (komşuya ya da tanığa) → Al (arabadan bir şey) → Götür (dünyada bir yere) → Dayanağını göster (defterinden bir bilgi) → Sonucu gör (yüz, yer, nesne değişir).
Cevap bir seçenek metni değil, dünyada yapılan eylemdir. Aynı nesne bir durumda işe yarar, ötekinde incitir.

## 3. Orta ve uzun döngü
Bölüm = 4 level (her iş bir level): örnek (rehberli) → yardımlı → yardımsız → yeni bağlam. Gün sonunda "sokak albümü": yaptığın dört değişiklik. İleride şehir kalıcı olarak güzelleşir (çeşme akar, fidanlar büyür). Puan, para, ödül, süre yok.

## 4. Etkileşim
Dokunma: etiket (incele), soru düğmesi, araba nesnesi, hedef yeri, defter satırı. Sürükleme zorunlu değil; alınan nesne geri bırakılabilir, hedef seçimi "Vazgeç" ile geri alınır (parmak kayması hata sayılmaz).

## 5. Aşamalar ve yardım
| İş | Aşama | Yardım |
|---|---|---|
| 1 | guided | sıradaki doğru yer parlar; yanlışta aynı örnek yeniden |
| 2 | partial | istenirse ipucu (nereye bak; neyi oku) |
| 3 | independent | istenirse ipucu; yol gösteren yok |
| 4 | transfer | yeni bağlam (doğa) |
Ustalık: ipucusuz, doğru nesne + doğru yer + doğru dayanak. Sağlanmazsa aynı iş **yeni durumla** gelir (her işte üç durum; doğru nesne ve yer değişir). Atlama yok.

## 6. Hata → dünya
| Kod | Ne olur | Onarım |
|---|---|---|
| E_IHTIYAC | nesne işe yaramaz, sorun yerinde kalır | L01 |
| E_ONUR | komşu kızarır ya da kırılır | L01 |
| E_BEKLE | yalnız beklenince sorun sürer, büyür | L01 |
| E_KANIT | iş olur ama dayanak uymaz; yeni durum gelir | L01 |
Azarlama yok; kısa neden söylenir.

## 7. Güvenlik (din kültürü)
Peygamber, kutsal kişi, melek canlandırılmaz. Ayet, hadis, dua yalnız resmî kaynaktan aynen (bu dilimde yok). İbadet ve inanç puanlanmaz; "günah/sevap" puanı, korku, iyiliğe ödül yok. Siyaset, düşman, savaş sahnesi yok. Yaşlı, hasta, engelli kimse gülünç ya da yalnız çaresiz gösterilmez.

## 8. Görsel ve ses
Boyalı 2.5D yan görünüm; dört arka plan (sokak, okul bahçesi, yağmurlu köşe, meydan); özgün karakter pozları; nesne simgeleri (Codex ImageGen). ERA kiti: yalnız kare süresi özeti (DOM oyunu; 3B efektler N/A: WebGL sahnesi yok). Ses: yumuşak efektler, altyazılı; ses kapatılabilir; hiçbir iş sese bağlı değil.

## 9. Transfer ve sınav
4. iş yeni bağlamdır. Bağımsız sınav ve MEB soruları oyun dışı motorundur; bu dilimde MEB sorusu yoktur.
