# Mini Oyun Stüdyosu (G06-07-12) — GDD (1 sayfa)

**Dünya:** Kıvılcım Stüdyosu, gece lambalı küçük bir oyun atölyesi. Müşteriler: oyun eleştirmeni Keçi Rıfkı, DJ Flamingo Nevin, Aksolotl Pıtır. Siparişlerin kahramanı pelerinli bir turp; düşmanı huysuz bir eski çorap.

**Rol:** Stüdyonun tek geliştiricisi sensin. Yarım ya da bozuk gelen mini oyunu müşterinin istediği gibi çalışır hâle getirir, önce kendin oynar, sonra teslim edersin.

**30 saniyelik döngü:** müşteri isteğini söyler → “Sen oyna”: hatayı kendi parmağınla yakala (raf o ana kadar kilitli) → blok / ses makası / film şeridiyle değiştir → onardığını parmağınla dene → teslim et → müşteri gerçek bir çocuk gibi oynar (yanlış anda, birkaç kez, gerekmeden de dokunur) ve bütün davranış istenenle karşılaştırılır. Teslim edilmiş siparişin tekrarında yakalama ve deneme adımları istenmez. İki başarısız teslimden sonra yardım açılır; o sipariş ustalık sayılmaz.

**Sahne:** oyun penceresi ekranın sol yanının tamamıdır; her müşterinin kendi manzarası vardır (Rıfkı: dağ köyü, Nevin: gün batımı lagünü, Pıtır: mağara bahçesi).

**Yanlış, kırmızı çarpı değil davranıştır:**

| Yanlış karar | Ekranda olan |
|---|---|
| Zıpla “her an”a takıldı | Turp yaylı top gibi durmadan zıplar |
| Zıpla “oyun başlayınca”ya | Bir kez zıplar, sonra kutuya toslar (PAT!) |
| Yıldız kaldırılmadı | Puan yıldıza değdiği sürece uçar |
| Çorap her an dönüyor | Olduğu yerde titrer |
| Köprü kısa / uzun | Muhallebiye ŞLOP! / yığılan tahtalara toslar |
| Ses kırpılmadı | Zıplamadan sonra gelen “boing”, ardından “ÖHÖ” |
| Kare sırası bozuk | Turp toprağa geri girer, arada keçi belirir |
| Yerde mi diye bakılmadı | Turp dokundukça uzaya çıkar |

**Öğretim sırası:** rehberli (olay, döngü ve koşulun her biri için bir yardımlı adım, çalışan oyunda görünür) → azaltılmış yardım (ses, görüntü) → tek başına (koşul; tek ipucu). Tek başına bölümünde hata olursa aynı bölüm farklı görevlerle yeniden gelir. Yanlış teslimden sonra değişiklik yapmadan yeniden teslim edilemez.

**Komşu oyunlarla sınır:**
- Robot Labirenti (07-08): yol için komut sırası onundur. Burada yol programlanmaz.
- Robot Fabrikası (07-09): döngü ve fonksiyon tasarımı onundur. Burada yalnız hazır “tekrarla” oyun parçası olarak kullanılır; fonksiyon öğretilmez.
- Karar Robotu (07-10): veri, karar modeli ve koşul mantığı onundur. Burada koşul bir oyun kuralıdır; yapay zekâ hazır bir parça olarak kullanılır.
- Bug Hunter (07-11): programı adım adım izleyip hatalı komutu bulma onundur. Burada adım izleme yok; iş müşteri isteğinden tasarım kararına gitmektir. BTY.6.6.2'nin “hata ayıklama” kısmı Bug Hunter'da kalır.

**Yapay zekâ (BTY6.6.3), çevrimiçi hizmetsiz:** ilerideki bölümlerde çocuk kendi parmak işaretlerini (yıldız, halka, çizgi) örnek olarak çizer; tablette çalışan küçük bir en yakın komşu tanıyıcı bunlardan öğrenir ve “eğer [halka] çizilirse” bloğunu besler. Örnekler cihazdan çıkmaz; kamera ve ses tanıma kullanılmaz. Bu dilimde yok.

**Ses ve görüntü:** bu dilimde hazır seslerin kesilmesi ve kare şeridi var. Mikrofonla kayıt, istenirse yalnız cihazda kalacak biçimde sonraki bölümlerde; ebeveyn onayı ve sahip kararı ister.

**Sınır:** süre baskısı, can, kaybetme, reklam, sohbet, ağ isteği yok.
