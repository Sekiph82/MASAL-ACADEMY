# G06-01-24 Matematik Adası — tasarım (ilk dilim)

Kaynak: Wildblocks (a-better-life/wildblocks, commit 8bcd299, MIT © 2026 Brandon Turner). Oyun yeniden çizilmedi; kaynağın kodu taşındı.

## Kaynağı eğlenceli yapan şeyler (kaynak kodundan ve kare karşılaştırmasından)
- Koş, zıpla, sandık kır: her an yapacak bir hareket var; düşmek hiçbir şey kaybettirmez.
- Açılışta Koca Gurk renkleri yutar; her durak adaya renk geri getirir. Hedef ekranda görünür.
- Canavar beslemek, köprü kurmak, taşa zıplamak: cevap bir eylemdir, dünya hemen tepki verir.
- Mücevher, güç kartı, coşma modu, gökkuşağı kapısı: küçük ve sık ödüller.

## Döngü
Durağa koş → görevi gör → sayıyı dünyada kur (kalas, meyve, taş) → dene → dünya tepki verir (köprü kurulur / Obur doyar ya da püskürtür / taş taşır ya da batar) → yol açılır → ganimet → sıradaki durak.

## Öğretim
Her durak: örnek (Dot adımları parlatır ve nedenini yazar; yardımlı sayılır) → birlikte (ipucu) → tek başına (yardımsız doğru olana kadar yeni sayılarla aynı görev) → son durakta yeni durum. Zaman sınırı yok, hız ödülü yok. Yanlışta neden, çocuğun kurduğu sayıdan söylenir.

## Ada 1 — Güneşli Kuleler (oynanabilir)
| Durak | Kaynaktaki parça | Matematik |
|---|---|---|
| 1 | sayı köprüsü | farklı birimde kalaslarla tam boşluk |
| 2 | Chonk (meyveyle beslenen canavar) → "Obur" | en küçük ortak kat |
| 3 | sayı taşları | 6 ile bölünme |
| 4 | Obur, ikinci kez | en büyük ortak bölen, sepet içeriği |
| 5 | sayı köprüsü | yarım köprü: toplam ve duran parça farklı birimde |

## Sonraki dünyalar (henüz yok, haritada "Yakında")
Şapır Koyu (kesir, ondalık, yüzde), Işıltı Korusu (örüntü, cebir), Buzlu Tepeler (şekil, açı), Kor Ocağı (uzunluk, alan), Yıldız İstasyonu (veri, olasılık).

## Kapalı ya da alınmayanlar
AI öğretmen, aile kaydı, ağ çağrıları, okul/öğretmen ekranları, Higgsfield land_*.glb modelleri, kayıtlı ses/müzik, aile adları, hız ödülleri, uyarlamalı "Brain".

## ERA grafik kiti
Uygulanmadı (N/A): kaynağın kendi ışık, gölge, su, parlama ve kalite ayarı zinciri korunuyor; üstüne ikinci bir ardıl işlem eklemek aynı işi iki kez yapar. packages/game-sdk/game/era-graphics.js oyunda yüklenmez.
