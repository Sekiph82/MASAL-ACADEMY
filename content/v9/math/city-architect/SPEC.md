# Şehir Mimarı (G06-01-17) — İçerik şartnamesi (SPEC)

Durum: plan yazıldı (2026-12-19), **sahip onayı bekliyor** (LEVEL_LISTESI.md). Öğretmen incelemesi ve öğrenci denemesi yapılmadı.
Oyun kodu bu görevde değişmedi. Bağlayıcı: `docs/DEEP_LEARNING.md`, `docs/ACADEMIC_TRANSFER.md`, "önce oyun, test değil" kuralı.
Dünya ve tasarım: `games/grade-06/G06-01-17/design/GDD.md` (§10 tam plan uzantısı).

## 1. Kaynak ve kapsam (yeniden doğrulandı)
Kaynak: TYMM 2026 Ortaokul Matematik (5–8) PDF, sha256 `75f52f93672c8991eabe102adb37ab4d16de63f35fe8488fc29cdedae9155734`
(MAT.json ile eşleşti; PDF depoya kopyalanmadı). Tema 4 "Geometrik Nicelikler", 33 ders saati (s. 95).

| Kod | Bileşenler (s. 96) | Bu oyunda | Sayfa kanıtı |
|---|---|---|---|
| MAT.6.4.1 alan ölçme birimleri | a gözlemler · b tespit eder · c birimler arası ilişkiye çıkarım | **birincil** (L7, L8, L14; vaka/sınav) | s. 96; s. 97 genelleme "100 kat", semboller km²…mm²; s. 99 etkinlik "1 m² karesini dm² karolarla kaplama"; dönüşüm **yalnız m²–km² ve m²–dm²–cm²–mm²** |
| MAT.6.4.2 alan bağıntıları | a dikdörtgen bağıntısını gözden geçirir · b paralelkenar/üçgen bağıntısına çıkarım · c farklı örneklerle değerlendirir | **tamamı** (a L1–L3; b L9–L11; c L10, L11, L16) | s. 96; s. 97 "paralelkenar = taban × yükseklik, üçgen = yarısı"; s. 99 parçalama/birleştirme, yükseklik, iki paralel doğru arasında eşit yükseklik |
| MAT.6.4.3 alan problemleri | a bileşenler · b ilişkiler · c temsil · ç kendi ifadesiyle · d tahmin/strateji · e uygular · f kontrol/strateji değiştirir · g alternatif yol · ğ stratejiyi genelleme · h genellemenin geçerliliği | **tamamı (10)** | s. 96; s. 100 dikdörtgen/üçgen/paralelkenar gerçek yaşam problemleri, tahmin, kontrol, alternatif yol, genelleme |

s. 98 Temel Kabuller: uzunluk birimleri ve dikdörtgen alanı bilinir → L1–L3 "gözden geçirme"dir, yeni konu değildir.
s. 98 Köprü Kurma (sınıf zemini/tahta alanı tahmini) → 006 (sınıf zemini), 078/081/095 tahmin bayrağı.
Pilot dilim yalnız 6.4.3 a, c, d, e, f listelemişti; 6.4.3 b, ç, g, ğ, h eksikti — bu planda eklendi.

**Sahiplik kararı (dürüst):** `docs/GAME_CURRICULUM_MAP_2026.md` 01-17 → MAT.6.4.1–6.4.3; 01-19 Köprü Mühendisi → MAT.6.1.8 + 6.4.1;
01-18 Bahçe Tasarımcısı → 6.4.4–6.4.6. 6.4.2 ve 6.4.3 burada tamdır. 6.4.1 burada **birincil**: s. 99 etkinliği (m² karesini dm² karolarla
kaplama) bu oyunun döşeme mekaniğiyle aynıdır; Köprü Mühendisi uzunluk dönüşümünü (6.1.8) taşır ve alan birimini yalnız tekrar edebilir (§8-1).

## 2. Kapsam dışı ve yasak mekanikler (çakışma tablosu)
| Konu | Sahibi | Bu oyunda |
|---|---|---|
| Çevre hesabı (sorulan cevap olarak) | G06-01-18 Bahçe Tasarımcısı | yasak; çevre yalnız `E_PERIMETER` çeldiricisi |
| Çember, daire, pi | G06-01-18 (6.4.4–6.4.6) | yasak (validator BANNED) |
| Uzunluk birimi dönüşümü, ondalık uzunluk | G06-01-19 Köprü Mühendisi (6.1.8) | yasak; uzunluk ilişkisi yalnız alan ilişkisinin gerekçesi (1 m = 10 dm → 10 × 10) |
| Şekilleri özelliklerine göre sınıflama | G06-01-16 Şekil Atölyesi | yasak; L15 atlası *strateji* sınıflar, şekil tanımı sormaz |
| Açı ölçme | G06-01-15 | yasak (derece, °, açıölçer) |
| Çarpan çifti listeleme, en kısa/en uzun çevre | G06-01-01 Faktör Fabrikası | yasak |
| Para, fiyat, bütçe | G06-01-24, G06-01-10 | yasak (TL, lira, fiyat, para) |
| Ondalık, kesir, yüzde gösterimi | G06-01-07…10 | yasak; "yarısı" sözle, ÷ 2 |
| Harfli cebir, denklem/terazi | G06-01-12, G06-01-14 | yasak; eksik kenar aritmetik ters işlemle |
| dam², hm², hektar, dekar | s. 99 sınırı | yasak |
| Süre baskısı, jeton, puan, satın alma | çocuk güvenliği | yasak |

## 3. Kurgu ve döngü (GDD'den)
Öğrenci kasabanın genç şehir mimarı. Baş Mimar **Ayla** model aşamasında gösterir; ekip **Sarı Kask** ve **Mavi Kask** tanılama
aşamasında iki fiş getirir (biri hatalı). Kasaba üç mahalleye büyür: **Çınar** (Bölüm A), **Rıhtım** (B), **Meydan** (C).
Döngü: parseli gör → yöntem kararı → **dünyada eylem** → sipariş (sayı) → doğruysa parsel döşenir/bina kurulur, yanlışsa dünya hatayı
gösterir → onarım. Transfer görevleri **Proje Masası** maketinde, kasaba dışı bağlamda (sınıf, tarla, sera, müze, stadyum…);
kasaba sözcükleri transfer/sınav metninde yasak (validator TOWN_WORDS). L19 sınavı sade ekran: dünya, eylem, nesne yok.

## 4. Dünya eylem tablosu
| Mekanik | Dünya eylemi (`act`) | Ne olur | Seviye |
|---|---|---|---|
| Döşeme Arabası | `lay_rows`, `rotate` | sıraya dokun → sıra iner; parseli döndür | L1 |
| Sipariş Defteri | `order`, `tag` | m² siparişi, birim etiketi | L1–L6, her yerde |
| Ters Parsel | `resize` | kenar kazığını sürükle, alan sabitlenince kilitlenir | L3, L15 |
| Kesme Bandı | `cut` | kesim çizgisine dokun; yalnız dikdörtgen parçalar kabul | L4, L13 |
| Havuz Vinci | `place` | havuz bloğunu oturt / kaldır | L5 |
| Karo Atölyesi | `lay_tiles` | 1 birimlik çerçeveye küçük birim karoları diz | L7 |
| Birim Merdiveni | `ladder` | kartı basamak basamak taşı (× 100 / ÷ 100) | L8, L14 |
| Kaydırma Kızağı | `shear` | paralelkenarın ucunu kesip kaydır | L9 |
| İkiz Üçgen Vinci | `twin` | üçgenin ikizini çevirip ekle | L10 |
| Paralel Yollar / kazık | `stake` | yükseklik kazığı: tabana dik mi, eğik mi | L9–L11 |
| İki Yol Masası | `order`, `sort` | iki kopya, iki sayaç; aynı durunca zil | L13 |
| Kaplama Deposu | `crate`, `flag` | kutu/rulo ser; tahmin bayrağı | L14 |
| Yöntem Atlası | `place`, `record` | parsel kartını strateji sayfasına koy; sesli/yazılı not | L15 |
| Genelleme Kulesi | `lamp` | kartı her zaman / bazen / hiçbir zaman rafına koy; örnek seç | L16 |
| Denetim Masası | `inspect` | iki fişi karşılaştır, hatalıyı seç | tanılama |
| Sınav Sayfası | — | sade ekran | L19 |

Seçim düğümleri sınav dışında bir dünya nesnesine bağlıdır (`kesim_cizgisi`, `yukseklik_kazigi`, `birim_karosu`, `plan_karti`,
`kule_lambasi`, `siparis_fisi`, `tahmin_bayragi`, `parsel`…).

## 5. Hata kodları → onarım seviyesi
| Kod | Hata | Dünyada | Onarım |
|---|---|---|---|
| E_PERIMETER* | alan yerine çevre | kenara çit dizilir | L1 |
| E_ADD_SIDES* | kenarları toplar | tek sıra + tek sütun yanar | L1 |
| E_CALC* | çarpım/sıra hatası | parsel sarı yanar | L1 |
| E_ROTATE | döndürünce kenarları toplar / alanı değişti sanır | parsel döner, ölçüler yerinde kalır | L1 |
| E_SETUP | işlem alanı vermiyor (belirli bir yanılgıya uymuyor) | parsel sarı yanar | L1 (üretimde aynı konunun öğren seviyesi) |
| E_EXTRA_DATA | gereksiz veriyi kullanır | fişte fazla satır kırmızı | L2 |
| E_UNIT_NAME | m² yerine m yazar | etiket yanlış | L2 |
| E_INVERSE | eksik kenarda çıkarır/ikiye böler | kazık yanlış yerde kilitlenir | L3 |
| E_BAD_CUT* | dikdörtgen bırakmayan kesim | parça L kalır | L4 |
| E_BOUNDING_BOX* | eksik köşeyi sayar | çim yola taşar | L4 |
| E_PIECE_ONLY* | tek parça | öbür parça boş | L4 |
| E_OVERLAP | örtüşen parçalar | iki kat çim | L4 |
| E_ESTIMATE | tahmin aralığı yanlış | bayrak kırmızı | L4 |
| E_HOLE_IGNORED* | havuzu çıkarmaz | çim havuzu örter | L5 |
| E_HOLE_ADDED* | havuzu ekler | çim dışarı taşar | L5 |
| E_UNIT_LENGTH | alan birimini × 10 sanır | karolar yalnız bir sıra | L7 |
| E_UNIT_DIRECTION | dönüşüm yönü ters | kart yanlış basamakta | L8 |
| E_UNIT_MIX | farklı birimleri toplar | birkaç karo yığılır | L8 |
| E_SLANT_SIDE | eğik kenarı yükseklik sanır | kazık eğik kenara yaslanır | L9 |
| E_NO_HALF | üçgende ÷ 2 unutur | ikiz hayaleti de yeşerir | L10 |
| E_HEIGHT_PAIR | taban–yükseklik yanlış eşleşir | kazık karşı yolu aşar | L11 |
| E_ONE_WAY | tek yola güvenir / çelişkiyi ortalar | iki sayaç farklı | L13 |
| E_ROUND_DOWN | kutu sayısını aşağı yuvarlar | son köşe çıplak | L14 |
| E_STRATEGY_SCOPE | stratejiyi koşulsuz taşır | atlas sayfası taşar | L15 |
| E_ONE_EXAMPLE | tek örnekten genelleme | kule lambası söner | L16 |

\* Pilot dilimin 8 kodu korundu; pilot E_CALC L02 → L1, kesim kodları L03 → L4, havuz kodları L04 → L5'e taşındı.
Her onarım hedefi bir öğretim seviyesidir (tam ya da onarım) — validator denetler.

## 6. Seviye tablosu
Tam seviye aşamaları: model → guided → guided_faded → diagnostic → independent → transfer (6 görev). Vaka 5 görev, onarım 6, sınav 12.

| L | Başlık | Tür | Görevler | Bileşenler (açılan) | Bölüm |
|---|---|---|---|---|---|
| 1 | Çim Döşe | tam | 001–006 | 2a 3a 3c (**2a 3a 3c**) | A Çınar |
| 2 | Sipariş Defteri | tam | 007–012 | 2a 3abcç (**3b 3ç**) | A |
| 3 | Ters Parsel | tam | 013–018 | 2a 3abce (**3e**) | A |
| 4 | Kesme Bandı (L/U) | tam | 019–024 | 3abcde (**3d**) | A |
| 5 | Havuzlu Park | tam | 025–030 | 3acdef (**3f**) | A |
| 6 | VAKA 1 — Çınar açılışı | vaka | 031–035 | 2a 3abcçdef | A |
| 7 | Karo Atölyesi | tam | 036–041 | 1ab (**1a 1b**) | B Rıhtım |
| 8 | Birim Merdiveni | tam | 042–047 | 1abc 3a (**1c**) | B |
| 9 | Eğik Parsel | tam | 048–053 | 2ab 3c (**2b**) | B |
| 10 | Üçgen Parsel | tam | 054–059 | 2bc 3ce (**2c**) | B |
| 11 | Paralel Yollar | tam | 060–065 | 2bc 3be | B |
| 12 | VAKA 2 — Rıhtım Günü | vaka | 066–070 | 1abc 2abc 3ace | B |
| 13 | İki Yol Masası | tam | 071–076 | 3cdefg (**3g**) | C Meydan |
| 14 | Kaplama Siparişi | tam | 077–082 | 1c 3acdef | C |
| 15 | Yöntem Atlası | tam | 083–088 | 3çegğ (**3ğ**) | C |
| 16 | Genelleme Kulesi | tam | 089–094 | 2c 3ğh (**3h**) | C |
| 17 | VAKA 3 — Festival | vaka | 095–099 | 1c 2b 3abcçdefgğh | C |
| 18 | Onarım Atölyesi | onarım | 100–105 | tümü (≥8 kod) | C |
| 19 | Bağımsız Akademik Sınav | sınav | 106–117 | tüm 16 bileşen, ≥2 yazma, ≥4 bileşim | C |
| 20 | MEB yuvaları | yuva | 118–132 | 15 boş yuva | — |

Bileşen açılış sırası (validator COMP_OPEN): bir bileşen açıldığı seviyeden önce kullanılamaz.

## 7. Vakalar, onarım, sınav, MEB yuvaları
- **Vakalar** (L6, L12, L17): bir mahallenin açılış günü; sabah → akşam sıralı 5 görev, hepsi bağımsız (yardım yok), her biri sonuç + gerekçe.
- **Onarım** (L18): 6 görev, en az 8 hata kodunu yeniden öğretir; dünyada önizleme (çit/çim renkleri, merdiven ızgarası, kazık rengi).
- **Sınav** (L19): 12 görev, sade ekran, oyun dekoru ve kasaba sözcüğü yok; her görev sonuç + gerekçe; 2 yazma (112, 116), tüm 16 bileşen.
- **MEB yuvaları** (L20, 118–132): boş; resmî soru, kaynak ve kullanım hakkı ayrı doğrulanınca eklenir. Özgün soru MEB diye etiketlenmez.

## 8. Açık sorular (sahip) ve varsayılanlar
1. **MAT.6.4.1 sahipliği** — Varsayılan: birincil bu oyunda (s. 99 karo etkinliği); Köprü Mühendisi uzunluk (6.1.8) ve en çok alan birimi tekrarı.
2. **Görev sayısı 117 özgün** (DEEP_LEARNING bütçesi 165'in altında) — Gerekçe: 3 kazanım/16 bileşen, tema 33 saat çember oyunuyla paylaşılıyor,
   tekrar yerine çeşitlilik. Varsayılan: 117 + 15 yuva; öğrenci denemesinde zayıf bileşen çıkarsa seviye başına görev eklenir.
3. **Matematik OUTCOME_LEDGER yok** — Varsayılan: kazanım tutarlılığı validator içinde; defter ayrı talep (reports/requests/2026-12-19-claude-math-outcome-ledger.md).
4. **Bahçe Tasarımcısı katalog konusu "Çevre", harita çember diyor** — Varsayılan: bu oyun çevre sormaz; çevre yalnız çeldirici.
5. **Problem kurma (s. 100)** — Varsayılan: hafif (099, 112 yazma; kendi ifadesi); tam problem kurma görevi eklenmedi.
6. **dam²/hm²/ha** — Varsayılan: s. 99 gereği yok.
7. **Pilot eşlemesi** — dilim L01 → 001 (aynı), L02 → 002 (9×6), L03 → L4, L04 → L5 (025 aynı ölçü), L05 → L6 VAKA 1. Varsayılan: kod
   güncellemesi ayrı görevde yapılır (bu görevde oyun kodu değişmedi).

## 9. Bölümler
| Bölüm | Görevler | Seviyeler | Konu alanı |
|---|---|---|---|
| A | 001–035 | L1–L6 | Çınar Mahallesi: park, bostan, otopark, fırın, eczane, okul önü, havuzlu parklar |
| B | 036–070 | L7–L12 | Rıhtım Mahallesi: iskele, tersane, balık hali, fener, kanal, liman ofisi, yelkenli kulübü |
| C | 071–117 | L13–L19 | Meydan Mahallesi: kütüphane, belediye, sahne, festival, konser; onarım; sınav |

Bölümler arası konu/başlık tekrarı yasak (tam eşleşme ya da kök-Jaccard ≥ 0,6 → hata).

## 10. Rastgele denemeye karşı
- Sayı cevapları tuş takımıyla; tuzak değerleri hata koduna bağlı ve ifadesiyle yeniden hesaplanır.
- Seçeneklerde uzunluk ipucu: doğru seçenek tek başına en uzun ≤ %45 (gerçek %31) ve tek başına en kısa ≤ %45 (gerçek %19).
- Taze aşamalarda (bağımsız, transfer, vaka, sınav) sonuç + gerekçe zorunlu; tanılamada iki fiş + neden.
- Cevaplar parsel ölçülerinden yeniden hesaplanır; ifadedeki her tam sayı görevin ölçüsünden ya da sabit listeden gelir.
- Plot/etkileşim imzası, soru metni ve başlık tekrar edemez (zincir dışı). Genelleme iddiaları sınırlı uzayda otomatik doğrulanır.

## 11. Doğrulama
`python -X utf8 validate.py part-A.json part-B.json part-C.json` · `python -X utf8 build.py` · `python -X utf8 validate.py tasks.json`
· content-qa: `check-new` (A/B/C), `exam-scan`, `validate-all`. Üretici: `gen/part_A.py`, `gen/part_B.py`, `gen/part_C.py` (+ `gen/common.py`).
