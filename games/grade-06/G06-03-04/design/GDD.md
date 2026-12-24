# Deyimler Ülkesi (G06-03-04) — Oyun Tasarımı (GDD) v0.1 TASLAK

Durum: sahip onayı bekliyor (2026-12-19). Kaynak: `content/v9/turkish/idiom-land/SPEC.md` (onaylı), `tasks.json` (86 görev + 15 yuva). Skill: masal-fun-design v0.2.
**Sahip yönü (2026-12-19):** "Haritada gezen bir karakter, deyimleri canlı görsün… şık seçimi nerede?" → Bu GDD, SPEC'teki kazanım, hata kodu, onarım ve `circuit` alanını **değiştirmeden** cevap biçimini dünyadaki eyleme çevirir. Şık listesi yalnız L14 sınavında kalır.

## 0. Tek cümle
Harfi her sözü harfiyen anlayan bir robot; sen onunla Deyimler Ülkesi'nin haritasında gezerken her mahallede **sözler gerçekten canlanıyor** — "etekleri zil çalan" çocuğun eteğinde zil çalıyor, "rüzgâr gibi koşan" atletin ardından rüzgâr esiyor. Sen ya bu canlı sahnenin **asıl iletisini Harfi'ye açık söylüyorsun** ya da bir sahneye **doğru sözü takarak** onu ülkenin diline çeviriyorsun.

## 1. Fantezi ve rol
Sen **Söz Mühendisi** çırağısın; Ilgın Hanım (Fuar Hocası) seni Harfi'nin rehberi yaptı, çünkü fuara kadar Harfi'nin "anlam belleği" dolmazsa robot ülkede kaybolacak. Kıvılcım (her şeyi süsleyen, aceleci çırak) örtük sözleri yanlış yerde kullanır; sen onun bozduklarını da düzeltirsin.

## 2. Dünya ve harita (3D, Three.js r187, low-poly, yatay tablet)
Tek ekranlık, dokunarak gezilen ada-harita. Merkezde **Fuar Meydanı**; çevresinde 7 mahalle = 7 unsur modülü. Mahalleler SPEC açılış sırasıyla kilit açar (L1→L8). Her mahallenin rengi solgun başlar; seviye ustalığıyla **renklenir** (ilerleme görsel; puan tablosu, seri, rastgele ödül yok).

| Mahalle | Modül / seviye | Canlanma kuralı (Harfi Gözlüğü açıkken) |
|---|---|---|
| Harfi'nin Atölyesi | açık ↔ örtük, L1 | Örtük söz harfiyen nesneye dönüşür (ağzı kulaklarına varan yüz gerçekten uzar) |
| Benzetme Köprüsü | benzetme, L2 | Köprünün iki ayağı: benzetilen ↔ benzeyen; ortak yön köprü tahtası |
| Canlı Bahçe | kişileştirme + konuşturma, L3 | Saksı, saat, bisiklet insan gibi davranır; konuşturmada konuşma balonu çıkar |
| Dev Kule + Gece-Gündüz Sokağı | abartma, karşıtlık, L4 | Abartılan şey kule boyutuna büyür; karşıt kutuplar sokağın iki ucunda gece/gündüz |
| Deyim Çarşısı | deyim + mecaz, L5 | 40 Kese kartı tezgâhlarda; kart sahneye takılınca deyim canlanır |
| Kadran Kulesi | bağlam, L6 | Meydanın panosu kadrana göre değişir; yanlış kipte ziyaretçiler şaşırır |
| Buluş Evi / Fuar Standı | paragraf, sözlü, L8–L12 | Harfi'nin ekranında defter sayfası; stantta mikrofon ve ziyaretçiler |

Gezinme: haritada mahalleye **dokun** → avatar yürür (yol bulma basit; serbest joystick yok, okunabilirlik önce). Harfi peşinden gelir, gördüklerini harfiyen yorumlar (kısa, sesli balon; ses kapatılabilir).

## 3. Çekirdek döngü (≈30 sn) — "Gör, Çöz, Tak, Canlandır"
1. **Gör:** Sahneye gir; bir karakter örtük bir söz söyler ya da bir durum yaşanır. **Harfi Gözlüğü** düğmesi: açınca söz harfiyen canlanır (komik, merak uyandıran), kapatınca gerçek durum görünür. (Açık-örtük farkını öğrenci her sahnede kendi gözüyle görür → öğretim mekanikte.)
2. **Karar:** Bağlam Kadranı'nı çevir (L6+) — kadranın ucu sahnedeki okuyucuya/dinleyiciye dokunur; gerekçe kartı kadranın göbeğine takılır.
3. **Eylem:** (a) **Çöz** — Harfi'nin ekranına açık cümleyi yaz/söyle; korunacak öğe ışıkları (kim/ne/nasıl) yandıkça harfiyen resim gerçeğe döner. (b) **Kur** — Devre Tezgâhı'nda modül yuvalarını doldur ya da çarşıdan Kese kartını sürükleyip sahnedeki karaktere ver.
4. **Görünür sonuç:** Doğruysa sahne çözülür (gerçek resim + karakter tepkisi + mahalleye bir parça renk). Yanlışsa dünya tepki verir (§7) ve neden açıklanır.
5. **Söz Defteri:** onaylanan ürün canlı bir çıkartma olarak albüme girer (dokununca sahne yeniden oynar).

## 4. Orta ve uzun döngü
- Oturum 5–15 dk = bir mahallede bir seviye (6 görev ≈ 6 sahne). Ön yoklama/ustalık ile mahalle atlanabilir; bütün görevler zorunlu değil.
- Ustalık: bağımsız + farklı metindeki transfer/vaka görevi yardımsız doğru → mahalle tam renk, Harfi'nin anlam belleğine bir "hafıza çipi".
- Uzun yay: 7 çip dolunca Harfi fuarda ilk kez bir deyimi doğru anlar (final sahnesi; ödül hikâyedir). Vaka 1 (L7) ve Vaka 2 (L12) fuarın iki büyük günü.

## 5. Etkileşim türleri → dünya eylemi (şık listesi yok)
| SPEC türü | Dünyadaki karşılığı | Rastgele dokunmaya karşı |
|---|---|---|
| `secim` (Bağlam) | Kadranı 3 konumdan birine çevir + gerekçe kartını göbeğe tak | Karar + gerekçe ikisi birden; yanlış gerekçe ayrı tepki |
| `secim` (Unsur) | Modül Rafı'ndan modülü al, tezgâha koy; kilitli modüller rafta görünür | Modül tek başına yetmez; yuvalar dolmadan lamba yanmaz |
| `secim` (Kese) | Çarşıdan kartı sahnedeki karaktere sürükle/dokun-ver | Kartın arkasındaki anlam her zaman okunabilir; yanlış kart harfiyen yanlış resmi canlandırır |
| `coklu_secim` / `isaret` | Sahnede örtük parçalara **Harfi Gözlüğü ile dokun** (işaretlenen nesne parlar) | Fazla işaretleme de hata; her nesnenin kendi açıklaması |
| `siniflama` | Sözleri iki tabelaya taşı: "Harfi'ye (açık)" / "Ziyaretçiye (örtük)" | Her kart için `why` |
| `eslestirme` | Köprü ayaklarını bağla (benzetilen ↔ benzeyen), karşıt kutupları sokak uçlarına koy | Yuva şekli parça türüne göre |
| `siralama` | Devre parçalarını tezgâhta sıraya diz (kalıp kilidi) | Kalıp bozulursa kilit oturmaz (E_FORM) |
| `yazma` | Harfi'nin ekranına açık/örtük cümle yaz (klavye/S Pen); öğe ışıkları canlı | Betik `keep` öğelerini ve örtük parça kalıntısını denetler; rubriği yetişkin onaylar |
| `kayit` | Fuar Standı mikrofonu; Harfi/ziyaretçi dinler (kayıt yalnız cihazda) | Rubrik + yetişkin onayı; otomatik puan yok |
| `adimli` | Sahnedeki adımlar sırayla açılır (Gör→Kadran→Modül→Tezgâh→Lamba) | Önceki adım bitmeden sonraki kilitli |

**Kural:** Oyun içinde düz şık listesi (A/B/C/D metin düğmeleri) yasak; her seçim dünyadaki bir nesneyle yapılır. İstisna: L14 sınav sayfası (MEB biçimi, dekor yok). Hedef: sınav dışı adımlarda "metin düğmesi" oranı %0; seçim mantığı olan adımlar dünyada nesne olarak.

## 6. Aşama eşlemesi (SPEC → GAME_CONTRACT §4)
| İçerik | PHASES | hintLevel | Dünyada |
|---|---|---|---|
| model | model | 3 | Ilgın Hanım sahneyi kendisi çözer; Harfi Gözlüğü otomatik açılıp kapanır, düşünce sesli |
| guided | guided | 2 | Öğe ışıkları ve yuva şekilleri ipucu verir; `starters` cümle başlangıcı ekranda |
| guided_faded | partial | 1 | Işıklar yalnız karar sonrası; starter tek kelime |
| diagnostic | diagnostic | 1 | Kıvılcım'ın bozduğu sahne: neyi yanlış yaptı? Hata kodu → onarım yönlendirmesi |
| independent | independent | ≤1 | Gözlük açık ama ışık/şekil ipucu yok; çözüm gösterilmez |
| transfer | transfer | ≤1 | Yeni mahalle dışı bağlam (gazete, afiş, sınıf panosu) |
| case | advanced | ≤1 | Fuar günü: birden çok sahne zinciri, açık-gerekli ve örtük-uygun karışık |
| repair | guided | 2 | Onarım Atölyesi: Harfi ile Kıvılcım'ın bozuk devreleri, farklı metin |
| exam | exam | 0 | Düz sınav sayfası, harita/karakter yok |
| meb_slot | assessment | 0 | Kaynak/hak doğrulanınca |

## 7. Hata → dünya tepkisi → onarım
| Kod | Dünyada ne olur | Açıklama (Harfi/Ilgın) | Onarım |
|---|---|---|---|
| E_LITERAL | Harfi harfiyen resmi büyütür (gerçekten kulağa varan ağız) ve kafası karışır | "Bu sözü gerçek anlamıyla okudun; asıl ne anlatılıyor?" | L1 |
| E_KERNEL | Öğe ışıklarından biri sönük kalır; resim yarım döner | Eksik/değişen öğe adı söylenir | L1 |
| E_STILLFIG | Açık cümlende deyim kaldı → Harfi yine harfiyen resim gösterir | "Harfi'ye açık söylemelisin" | L1 |
| E_PARTS | Tezgâhta boş yuva; devre kıvılcım çıkarmaz | Boş yuvanın adı (ör. ortak yön) | L2 |
| E_DEVICE | Modül takılır ama sahnedeki iletiyle uyuşmaz; karakter tuhaf tepki | Modülün amacı ile ileti farkı | L2 |
| E_DRIFT | Canlanan sahne başka bir olayı gösterir (ileti kaydı) | Kayan öğe | L2 |
| E_FLAT | Ziyaretçiler afişe bakıp geçer, sahne renklenmez | "Burada örtük istendi; düz cümle yazdın" | L2 |
| E_HUMAN | Zaten insan olan karakter Canlı Bahçe'de değişmez | Kişileştirmenin tanımı | L3 |
| E_SPEAK | Nesne davranır ama balon boş | Konuşturmada söz gerekir | L3 |
| E_FACTBEND | Ölçüm panosu titreşir, kırmızı uyarı (bilim fuarında yanlış bilgi) | Ölçüm/güvenlik açık kalır | L4 |
| E_OPPOSE | Sokağın iki ucu aynı renk kalır | Karşıt olmayan kavram | L4 |
| E_MISUSE | Kese kartı yanlış resmi canlandırır, karakter itiraz eder | Kart anlamı ile ileti karşılaştırılır | L5 |
| E_FORM | Kalıp kilidi oturmaz, kelime taşı geri düşer | Deyim kalıbı korunur | L5 |
| E_CONTEXT | Kadran ısınır; yönerge panosunda ziyaretçiler yanlış yöne yürür | Kitle/amaç ile kip | L6 |
| E_OVERLOAD | Buluş Defteri'nde ölçüm satırı sise gömülür | Açık kalması gereken bilgi | L8 |

Ceza yok, can yok, süre yok. Aynı seçenek tekrar seçtirilmez; nedeni gösterildikten sonra aynı beceriden **farklı metinle** mini sahne gelir (SPEC kuralı).

## 8. Sürpriz ve keşif
- Harfi Gözlüğü'nün her deyimde özgün komik canlanması (40 Kese kartı = 40 kısa animasyon; Söz Defteri'nde koleksiyon).
- Mahalle renklenince yerel bir küçük olay (Canlı Bahçe'de saksılar şarkı mırıldanır — sözsüz melodi).
- Kıvılcım'ın gizli bozuk sözleri haritada saklı (keşif, isteğe bağlı; puan yok).

## 9. Juice
Doğru kritik adım: harfiyen resmin gerçeğe "çözülme" geçişi (0,6 sn), öğe ışığı yanınca tık sesi, devre kıvılcımı, mahalleye renk dalgası. Yanlış: yumuşak "bonk", Harfi baş kaşıma. `prefers-reduced-motion`: geçişler sade solma.

## 10. Ses ve sanat ihtiyacı (masal-art-bible ART_BRIEF + masal-sfx)
- Codex ImageGen: harita adası (üstten, low-poly stil referansı), 7 mahalle kart/arka planı, Harfi / Kıvılcım / Ilgın Hanım karakter kartları (2.5D), 40 deyim için "harfiyen" ve "gerçek" çift sahne illüstrasyonu (en büyük kalem; önce L1–L5'te kullanılanlar).
- 3D (kodla): ada, yollar, mahalle binaları, avatar ve Harfi low-poly, kadran, tezgâh, kalıp kilidi. Metin ağırlıklı adımlar 2D panelde (okunabilirlik).
- masal-sfx: core paketinden tık, doğru, yanlış, kıvılcım, renk dalgası, adım; Harfi için robot "bip" ünlemleri (söz yok). Müzik ve efekt ayrı kapatılır.

## 11. Transfer ve sınav
Transfer: harita dışı bağlamlar (okul gazetesi, sınıf panosu, aile mesajı) ama aynı eylem dili. L14 sınav: düz sayfa, 10 madde, yardım yok, oyun dekoru yok.

## 12. Yasaklar
Süre baskısı, kayıp durumu (`ux.loss: none`), açık sohbet, satın alma, reklam, kişisel veri yok; ses kaydı yalnız cihazda, isteğe bağlı. Başka oyunun aracı yok (SPEC §4: İki Anlamlı Dünya'nın kukla/terazi sahnesi, Radyo'nun pin'i, Gizli Mesaj'ın şişesi kullanılmaz).

## 13. İçerik etkisi
Mevcut 86 görevin metni, cevabı, hata kodu ve `circuit` alanı kullanılır. Değişen: her `secim` adımına dünya nesnesi bağlanır (`world.object`: kadran / modül / kese-kartı / tabela / köprü-ayağı / kalıp-taşı). Bu bir sunum alanıdır; `validate.py`'ye "sınav dışında `world.object` zorunlu" kuralı eklenir. Görevlerin yeniden yazımı gerekmez; yalnız 40 deyim için canlanma tarifi (`animate.literal`, `animate.real`) eklenir.

---

# Ek: İlk oynanabilir dilim (2026-12-24)

Durum: çalışan dilim, erken inceleme bekliyor. Öğrenci, öğretmen veya gerçek tablet denemesi yapılmadı. Yukarıdaki v0.1 bütün oyunun taslağıdır; aşağıdaki kararlar bu dilimde onun yerine geçer.

## Dilim
Deyim Çarşısı adası: 5 durak, 9 sahne, 15 deyim, bir gezinti yaklaşık 6–8 dakika (tahmin; ölçülmedi).

| Durak | Aşama | Sahne | Öğrencinin işi |
|---|---|---|---|
| Fesleğen Bahçesi | model | etekleri zil çalmak | Hayal resminde mercekle gerçeği arar; ilk iki taşı Ilgın Hanım koyar |
| Eski Eşya Tezgâhı | rehberli | pabucu dama atılmak | Kartı sahneye verir, pabucu dama sektirir, kalıbı dizer |
| Kapak Değirmeni | az yardım | ter dökmek | Aynı döngü, hazır taş yok |
| Buluş Bahçesi | bağımsız | el ele vermek, ağzı açık kalmak, kılı kırk yarmak (üçünden ikisi) | Yardımsız; sonunda anlamın kanıtını sahnede gösterir |
| Gözlem Tepesi | transfer | dört gözle beklemek + kafa yormak / eli kulağında olmak | Okuyana göre deyim (davetiye) ya da açık anlatım (rapor, Harfi) |

## Döngü
Harfi sözü harfiyen görür: gerçek resmin yerine alacakaranlıktaki **hayal ikizi** açılır. İki yön vardır.
- **Çöz:** pirinç mercek hayalin içinden gerçeği gösterir. Bulunan her iz bir söz taşı olur; taşlardan açık cümle kurulur.
- **Kur:** gerçek sahne okunur, iletiye uyan deyim kartı sahneye verilir. Yanlış kart kendi nesnesini sahneye düşürür ve sahnedekiler itiraz eder. Doğru kart canlanır, üç dokunuşta hayal açılır, deyim taşlarla kurulur.
Şık listesi yok. Kartların arkası dokununca okunur; karar, iletiyi sahnede görülenle karşılaştırmaktır.

## Neden 2D katmanlı resim?
Şakanın yeri yüzler, eller ve iki resim arasındaki farktır. Aynı kadrajın gerçek ve hayal resmi üst üste durunca mercek öğretimin kendisi olur. Eldeki CC0 3D modeller bu yüz ifadelerini ve deyim resimlerini gösteremez; 3D burada anlam eklemeden yük getirirdi. Resimler tablet için de hafiftir. 3D ada (v0.1 §2) bu yüzden bırakıldı.

## Taslaktan ve plandan ayrılan noktalar
- Serbest yazma yerine söz taşı kullanıldı: bu dilimde cevabı yalnız oyun denetliyor, yetişkin rubriği yok. Serbest yazma sonraki adımdır; taşla kurmak yazmayı ölçmez.
- 041, 067 ve 039 numaralı görevler planda “vaka” aşamasındadır. Burada yardımsız sahne olarak kullanıldılar; plan dosyası değiştirilmedi.
- “Kafa yormak” resminde Kese tarifinden küçük bir sapma var: kafalar koşu bandında yorulur.
- Hatadan sonra aynı beceri, görülmemiş başka bir sahneyle ölçülür. Ustalık iki yardımsız ve hatasız sahne ister.
- Kanıt etiketleri anlamın sözcüğünü tekrarlamaz (“hayran izleyenler” yerine “elleri yanağında izleyenler”); birim testi denetler.
- Açık sınır: Gözlem Tepesi’nde deyim mi, açık anlatım mı sorusu tam serbest değildir. Sahnenin kart içermesi yönü sezdirir; okuyana göre karar yalnız söz taşlarında verilir. Aynı iletiyi iki okura yazdıran bir sahne sonraki adımdır.
- Karşılığı olmayan bölümler: 6 mahalle, 25 deyim, Kıvılcım, sınav sayfası, MEB yuvaları.
