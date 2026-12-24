# Hazır oyun depoları araştırması — 2026-12-24

Yöntem: GitHub API ile lisans, içerik ve README; `reference-to-game` klonlandı, 4 örnek geçici klasörde derlendi ve 1400×876'da açıldı (sayfa hatası 0; yalnız açılış ekranları görüldü, baştan sona oynanmadı). Diğer depolar çalıştırılmadı, yalnız kayıtları okundu. Hiçbir dış kod veya görsel bu repoya alınmadı.

"Lisans yok" = depoda lisans bulunmadı; açık izin olmadan kopyalanamaz ve yayımlanamaz. Sahibinden yazılı izin gelirse yeniden değerlendirilir.

## 1. Karar tablosu

| Depo | Lisans | Ne | Karar |
|---|---|---|---|
| gokayfem/reference-to-game | Kod MIT; **görsel, model ve ses MIT dışında** (CREDITS.md) | 4 Three.js oyunu + iş akışı | **AL (kod)**; varlıklar yeniden üretilir |
| WhiteTowerAI/ohmygame-examples | Apache-2.0; varlık lisansı her oyunun CREDITS.md dosyasında | 9 web oyunu | **AL (seçerek)**: circuit-craftsman, toy-lanes; yedek: cloud-step-farm, wetland-birdwatching |
| gokayfem/waldo-stripes-soft | MIT; bütün görseller koddan | 3D kalabalıkta kişi bulma | **UYARLANABİLİR**; Wally benzeri karakter değişmeli, ~10.700 kişi tablet için azaltılmalı |
| erkamyaman/rea-games | MIT; `originals/` kendi lisanslarıyla | 2048, yılan, mayın vb. yeniden yapımlar | FİKİR/KÜÇÜK MOTOR; öğretim değeri düşük |
| TomMalbran/games | MIT | 7 klasik; `defender` kule savunma | FİKİR (yol ve dalga mantığı) |
| kunjgit/GameZone | Apache-2.0 | 737 kayıt, çok değişken kalite; Pokémon, Mario, Disney gibi markalı içerik var | TOPLU ALMA YOK; yalnız tek tek incelenerek |
| ruby0x1/realtime-multiplayer-in-html5 | MIT (2020) | Çok oyunculu örnek | ALMA: sunucu gerekir, ihtiyacımız yok |
| Zhuagenborn/Tetris | MIT | Linux terminal, C++ | ALMA: web/tablet değil |
| leigest519/OpenGame | Apache-2.0 | Oyun değil, oyun üreten ajan aracı | ALMA: kendi hattımız var |
| Zhuagenborn/PvZ Online Battle | Kod MIT | Orijinal PvZ'ye DLL ile müdahale, C++/Windows | ALMA |
| Windy-Field/Simplified-PvZ | Kod CC BY-NC 4.0; görseller hak sahibinin, yeniden dağıtım yasak | Java masaüstü | ALMA |
| CoolDude2349/Offline-HTML-Games-Pack | Lisans yok | 352 oyun; Angry Birds, Among Us, Candy Crush, Cut the Rope vb. | ALMA: üçüncü taraf ticari oyunlar; bir kısmı 12 yaşa uygun değil |
| gokayfem/hanamori | Lisans yok | Kule savunma + aksiyon | İZİN GEREKİR |
| gokayfem/aerie-flight | Lisans yok | 7 bölgede uçuş | İZİN GEREKİR (izin alınırsa coğrafya için en ilginç aday) |
| gokayfem/chained-canyon-city | Lisans yok | Shader gösterisi, oyun değil | ALMA |
| gokayfem/free-will-gardens | Lisans yok; yalnız derlenmiş çıktı | İzleme simülasyonu | ALMA |
| gokayfem/openai-math-explained | Lisans yok | İleri matematik video haritası | ALMA: 6. sınıf değil |
| HaozheH3/awesome-rea-games | Lisans yok | Bağlantı listesi | OYUN İÇERMİYOR |

## 2. Planımızla eşleşme

Oyunlar olduğu gibi konmaz: bizde cevap dünyadaki eylemdir. Aşağıdaki "öğrenme eylemi" eklenmeden oyun yalnız eğlence olur.

| Hazır oyun | Bizdeki yer | Öğrenme eylemi | Uyarlama yükü |
|---|---|---|---|
| Jellyworks | G06-01-08 Pastane Ustası (MAT.6.1.5–6.1.7) | Bant ayırıcısı şekeri kesirlere böler, birleştirici toplar; sipariş "3/4 kg" ister | **En düşük.** Zaten düzenle→çalıştır→gör; dokunmatik olay var |
| Petal Pals | G06-04-16 Wildlife Explorer (ENG.6.7) | Çayırda gözle, İngilizce ipucuyla doğru hayvanı bul, fotoğrafla, günlüğe yaz | Orta: 3 karakter ve bütün çizimler yeniden |
| Jungle Jetboat Jump | G06-02-06 Yarış Mühendisi (FB.6.2.3) | Yol ve süreden sürati hesapla, tekneyi ayarla; tur kendi verini üretir | Orta: dokunmatik kontrol yok, yazılacak |
| Sunshine Train Battle | G06-01-02 Tren İstasyonu (MAT.6.1.1) | Vagon numaralarında katları bul, vagondan vagona atla, kaplini bağla | **En yüksek.** Silah ve robot savaşı çıkar; dokunmatik ve kontrol baştan |
| circuit-craftsman | G06-02-20 Karanlık Şehir (FB.6.6.2) | Devreyi kur, ampul parlaklığını etkileyen değişkeni sına | Orta: şu an yalnız boru döndürme; elektrik modeli eklenecek |
| toy-lanes | G06-02-07 Trafik Kontrolü (FB.6.2.3) | Yol çiz, araçların yön ve süratini karşılaştır | Orta; zaman baskısı çıkar |

## 3. Teknik ölçüm (4 örnek, commit 6a00e491f578bbfcbdba45f0c7bddf4693016e61)

| Oyun | Derleme | Çıktı | TS satırı | Dokunmatik olay |
|---|---|---|---|---|
| Jellyworks | geçti | 13 MB | 3196 | var |
| Petal Pals | geçti | 8 MB | 2934 | var |
| Jetboat | geçti | 9 MB | 2935 | yok (klavye) |
| Train Battle | geçti | 11 MB | 2988 | yok (klavye + fare) |

- three sürümleri 0.170/0.181; bizde r187 — yükseltme gerekir.
- Çıktı boyutları oyun başına ≤3 MB model bütçemizi aşıyor; varlıklar yeniden üretilirken çözülür.
- SM-X810 performansı ölçülmedi.
- ohmygame-examples incelenen commit: 8d5cb482c1a9b5e952f212704ff3489a2f114917.

## 4. Ekran görüntüsündeki oyun

Görüntü bir Plants vs. Zombies hayran oyunu: ad, bitkiler, zombiler ve kart görünümü başkasına ait; çoktan seçmeli soru da oyundan ayrı duruyor. Bu yüzden aynısı yapılmaz. Korunan: solda görev kartı, sağda sıralı bahçe, altta kart çubuğu, dalga heyecanı. Değişen: dünya, karakterler ve cevabın savunmanın kendisi olması. Tasarım: `games/grade-06/G06-01-03/design/GDD.md`.

## 5. Önerilen sıra

1. G06-01-03 Korkuluk Takımı (özgün savunma oyunu)
2. Jellyworks → Pastane Ustası
3. Petal Pals → Wildlife Explorer
4. Jetboat → Yarış Mühendisi
5. Train Battle → Tren İstasyonu

Her biri v0.3 hattından tek tek geçer. MIT/Apache bildirimi, kaynak commit ve değişiklikler oyunun kaynak manifestine yazılır.
