# Level planı standardı (bütün oyunlar)

Onaylı örnek: **Radyo Dedektifi** (`content/v9/turkish/radio-detective/`), sahip onayı 2026-12-18. Bu belge o örneği her ders ve oyun için genelleştirir. Ayrıntılı alan tanımları ve kanonik cevap anahtarı biçimi: örneğin `SPEC.md` §6.

`docs/level-plans/GAME_LEVELS.json` içindeki şablon seviyeler yalnız adaydır; bir oyunun planı bu standartla yazılınca o oyunun bağlayıcı planı `content/v9/<ders>/<oyun>/tasks.json` olur.

## 1. Sıra
1. **Ders kazanım defteri** (ders başına bir kez): resmî TYMM programından 6. sınıf öğrenme çıktıları, süreç bileşenleri (yalnız 6. sınıf harfleri), sayfa, sahip oyun. Her bileşenin **tek** birincil sahibi olur; diğer oyunlar yalnız birleşik/sınırlı kullanır. Örnek: `content/v9/turkish/OUTCOME_LEDGER.json`.
2. **Oyun şartnamesi** (`SPEC.md`): kaynak + hash, kapsam tablosu, kapsam dışı liste, oyun kurgusu, araçlar (HTML, dokunmatik), aşama düzeni, çakışma tablosu ve yasak mekanikler, seviye listesi, id aralıkları, biçim, hata kodu → onarım seviyesi.
3. **Görevler**: parçalar hâlinde (`part-*.json`) yazılır; her parça `validate.py` ile 0 hata.
4. **Birleştirme** (`build.py`): `tasks.json` + `LEVELS.md` (tam) + `LEVEL_LISTESI.md` (sahibin okuyacağı kısa liste) + boş MEB yuvaları.
5. **Kendi kontrol**: en az 10 görev elle okunur (doğruluk, kanıt, yanlış seçeneklerin nedeni).
6. **Commit + push**, sahibe kısa liste ve şüpheler listesi gönderilir.

## 2. Her görevde zorunlu
- Resmî kod(lar) + 6. sınıf süreç bileşen harfleri; kapsam dışı terim yok.
- `phase`, `mechanic` (oyunun kendi araçlarından), soru, kanonik `interaction` (cevap anahtarı), `solution`, kanıt (`evidence`, materyalden birebir alıntı), hata kodları, her hata kodu için `feedback` + `repair` (onarım seviyesi), aşamaya göre yardım.
- Açık uçlu/sözlü ürünlerde 3–4 ölçütlü rubrik; otomatik puan iddiası yok.
- Oyunun kendi duyusal/etkileşim özelliği cevabın parçası olmalı (Radyo Dedektifi'nde ses: `audioCue`). Kâğıt testine çevrilebilen görev oyun görevi sayılmaz.

## 3. Aşama düzeni (Kademeli Sorumluluk Devri)
- **Tam seviye (6 görev):** model → guided → guided_faded → diagnostic (iki çözüm, biri hatalı) → independent (yeni materyal, yardımsız) → transfer (yeni bağlam/tür).
- **Birleşik seviye (6–8 görev):** başka oyunun birincil sahibi olduğu beceriyi yalnız bu oyuna özgü yönüyle işler; her kod için ≥1 model/guided ve ≥1 independent.
- **Vaka/tema sonu seviyesi (5 görev):** hepsi yeni materyal, yardımsız, temanın farklı kodlarını karıştırır.
- Ünite/tema başına ≥3 farklı materyal; independent/transfer/vaka görevleri daha önce kullanılmamış materyalle.

## 4. Rastgele denemeyle ustalık yok
- Seçim + kanıt birlikte doğru olmalı.
- Yanlışta aynı seçenek tekrar seçtirilmez: hatanın nedeni → aynı beceriden farklı mini görev.
- Ustalık: bağımsız görev + farklı materyalde ikinci görev, yardımsız ve kanıtlı.

## 5. Çakışma
- Ders defterindeki birincil sahiplik bağlayıcıdır.
- Şartname, diğer oyunların özgün döngülerini **yasak mekanik** olarak listeler.
- Aynı soru kalıbının yalnız sayı/isim değiştirilmiş kopyası çeşitlilik sayılmaz.

## 6. MEB soruları
Planda boş yuva olarak durur (`phase: meb_slot`, `source: meb_pending`). Kaynak ve kullanım hakkı doğrulanmadan doldurulmaz; özgün görev MEB sorusu diye etiketlenmez.

## 7. Durum dili
Plan = yazılmış içerik, **oynanabilir oyun değil**. Seslendirme/görsel, oyun kodu, SM-X810 dokunmatik testi, öğretmen incelemesi ve öğrenci denemesi ayrı kanıt ister; yapılmadan "tamamlandı" denmez.
