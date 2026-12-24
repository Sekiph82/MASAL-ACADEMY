# G06-01-03 — Korkuluk Takımı (GDD v0.1, taslak)

> **Rafta (2026-12-24):** savunma oyunu sahibin isteğiyle G06-04-12 Monster Challenge olarak yapıldı. Bu tasarım yalnız fikir olarak saklanıyor.

"Sayı Kasası" adayının yerine önerilir. Konu aynı: MAT.6.1.2 — 2, 3, 4, 5, 6, 9 ve 10 ile tam bölünebilme kriterlerine ilişkin çıkarım.
Görünüm: 2.5D. Durum: tasarım; içerik ve kod yok.

## 1. Fantezi ve rol
Sen dağ köyünde taraça tarlaların bekçisisin. Muzip kargalar, üstünde sayı yazan çuvallarla başak toplamaya geliyor. Her korkuluğun bir sayısı var ve **yalnız o sayıya kalansız bölünen çuvalı yakalayabiliyor**. Doğru korkuluğu doğru sıraya dikersen karga çuvalı bırakır.

Karakterler özgün: hasır şapkalı, yamalı korkuluklar (her sayının kendi aksesuarı) ve şaşkın kargalar. Bitki savaşçı ve zombi yok.

## 2. Ekran
- Sağ üst: 5 taraçalı tarla. Kargalar sağdan sıra sıra gelir, soldaki ambara yürür.
- Sol: görev kartı (sürünün hedefi, seçili çuvalın büyük basamakları, not alanı).
- Alt: korkuluk kartları (2, 3, 4, 5, 6, 9, 10), başak sayacı, ses, "Sürüyü başlat".
- 1280×560'ta görev kartı daralır; dokunma hedefi en az 48 px.

## 3. Çekirdek döngü (30 sn)
Çuvalları gör → basamakları incele → korkuluğu sıraya sürükle → "Sürüyü başlat" → sonucu izle → gerekçeyi gör.
- Sürü **öğrenci başlatana kadar bekler**; süre baskısı yok.
- Her sırada birden çok çuval, sınırlı korkuluk var. Bir sırada 12, 18 ve 30 varsa 6 hepsini tutar, 4 tutmaz. Karar budur; tek tek soru cevaplama değildir.
- Kaçan karga birkaç başak alıp ambarın çatısına konar. Can ve oyun kaybı yok; aynı sıra yeniden kurulabilir.

## 4. Kuralı keşfetme
- **Basamak tezgâhı:** çuval tezgâha bırakılır. 2, 5, 10 için son basamak; 4 için son iki basamak; 3 ve 9 için basamak değerleri onluk demet olarak açılır: her 10'luktan 9 ayrılınca 1 kalır, bu yüzden rakamlar toplanır.
- Önce çok örnek yakalanır, sonra öğrenci kuralı **korkuluğun boynuna asar** (kural parçalarını birleştirir). Yanlış kural sonraki sürüde görünür biçimde açık verir.
- 6 korkuluğu, 2 ve 3 aynı çuvalı birlikte tutunca ortaya çıkar.

## 5. Bölümler (taslak; seviye planı ayrıca yazılacak)
| Bölüm | Kural | Yeni durum |
|---|---|---|
| 1 Dere kıyısı | 2, 5, 10 | Tek sıra, model ve rehber |
| 2 Yamaç | 4 | Son iki basamak; 2'ye bölünüp 4'e bölünmeyen çuval |
| 3 Harman | 3, 9 | Basamak tezgâhı; 3'e bölünüp 9'a bölünmeyen çuval |
| 4 Değirmen | 6 | 2 ve 3 birlikte |
| 5 Fırtına | Hepsi | Rakamı silinmiş çuval; en az korkulukla savunma |
| 6 Son sürü | Karma | 5 sıra, bağımsız; ipucu yok |

## 6. Hata → dünyada sonuç → onarım
| Kod | Yanılgı | Dünyada | Onarım |
|---|---|---|---|
| E_LAST_DIGIT_3 | 3 için son basamağa bakmak | 13 çuvalı korkuluğun elinden kayar, 1 kalan yere düşer | Bölüm 3 tezgâhı |
| E_3_IS_9 | 3'e bölünen 9'a da bölünür | 9'luk demetlerden 3 ya da 6 kalan görünür | Bölüm 3 |
| E_2_IS_4 | Çift sayı 4'e bölünür | 4'lük demetten 2 kalan görünür | Bölüm 2 |
| E_6_ONE | 6 için yalnız 2'ye ya da 3'e bakmak | 6 korkuluğunun yalnız bir kolu tutar | Bölüm 4 |
| E_DIGITSUM_2 | 2/5/10 için rakam toplamak | Son basamak yanıp yanlış toplamı bozar | Bölüm 1 |

## 7. Aşamalar ve ustalık
Model → rehberli → eksik rehber → tanı → bağımsız → transfer → sınav. Yardım azalır; bağımsızda en çok bir ipucu, sınavda hiç yok. Ustalık yalnız ilk denemede ve gerekçesi doğru savunmalardan; rastgele dikim sayılmaz. Tekrar ölçüm farklı sayılarla.
Transfer: tarla dışı yeni durum (tören sıraları, koli paketleme) ve "Neden 2 ile 4'e bölünen her sayı 8'e bölünmez?" açıklaması.
Sınav düz ekrandır; oyun alanı görünmez. MEB sorusu yalnız kaynak ve kullanım hakkı doğrulanınca eklenir.

## 8. Eğlence
- "Son sürü geliyor!" anı: davul, toz bulutu, beş sıradan birden karga; yine öğrenci başlatır.
- Tek korkulukla bütün sırayı tutmak "Usta dikişi" yıldızı verir; isteğe bağlı.
- Yakalanan çuvallar köy ambarını büyütür. Rastgele ödül, seri ve satın alma yok.
- Şaşkın karga tepkileri, savrulan başaklar; azaltılmış harekette sade.

## 9. Varlık ihtiyacı
Codex ImageGen ile özgün: 7 korkuluk, 4 karga pozu, tarla arka planı, kartlar, çuval. Ses: masal-sfx. Dışarıdan PvZ görseli, sesi veya adı kullanılmaz.

## 10. İlk dilim
Bölüm 1'den iki, Bölüm 3'ten iki sürü; tezgâh, sürükleme, sonuç animasyonu. Kapı: erken inceleme en az 70, eğlence ve sanat en az 3.
