# Ağaç ve 3B model kaynakları (sahip kararı 2027-01-01)

İki depo bütün 3B oyunlarda ilk bakılacak yerdir; kodla kaba şekil çizmeden önce burada aranır.

## Ağaç, çalı, çiçek, kaya: ProcThreeTree (TreeGen)
- https://github.com/SamG-Coder/ProcThreeTree , incelenen commit 0a246aff3b4439c457edbe6ea6d10490749690b3, **MIT**.
- Ağaç geliştirme bilgisayarında üretilir, hafifletilip GLB olarak oyuna konur. Üretici kod tablete gönderilmez (Three.js r187 ister, üretim ana iş parçacığını durdurur).
- Uzak ve çok sayıda ağaç: `mobile` (0.028) hafifliği, örneklenmiş (instanced) çizim. Yakın tek ağaç: `game` (0.12).
- Oyunun `THIRD_PARTY` klasörüne MIT metni konur.

## Nesne, bina, kişi, araç: Polyfork
- https://github.com/lucas-martinic/polyfork-catalog , incelenen commit a82a676e06353e6532f14c70efb55db9cf80475f. Depo yalnız dizindir; modeller polyfork.dev'dedir.
- Alınabilen: **GLB** dosyaları, **CC BY 4.0**, model adı ve bağlantısıyla. Alınamayan: `.mjs` kaynakları, HD sürümler, küçük resimler (herkese açık depoda paylaşılamaz).
- `node scripts/model-al.mjs ara school bell` ve `node scripts/model-al.mjs al G06-XX-XX <kimlik>`; araç kaynağı `assets/polyfork/KAYNAK.md` dosyasına yazar. Modeller oyunla birlikte gelir, siteden canlı yüklenmez. Toplu indirme yapılmaz.

## Kurallar
- Bir oyunda tek görünüm: model boyu, rengi, ışığı sahneye uydurulur; farklı tarzlar yan yana bırakılmaz.
- Silah, kan, korku parçaları alınmaz. Peygamber ve kutsal kişi tasviri yapılmaz. Gerçek kişiye benzetilmez.
- Sahibin beğendiği görünüm değişecekse önce yan yana resim gösterilir.
- Her değişimde aynı sahnenin öncesi/sonrası, üçgen sayısı, dosya boyu ve kare süresi yazılır.
- Türkiye sahnesinde yabancı tabela, plaka, bayrak bulunan model kullanılmadan önce yakından bakılır.

## Karakter için incelenen iki depo (2027-01-01)
- **OpenVibeModel**, https://github.com/Somiona/OpenVibeModel , commit 7e3fd62d75eb87444bb7aafca5e378def4cdf1fb. Yöntem ve betikler MIT; `examples/` CC BY-NC-SA 4.0, modeli kullanılmaz. Blender'da özgün karakter kurma, iskelet, yüz ifadesi ve denetim yöntemi verir; hazır karakter vermez. 2027-01-02'de su samuru bu yöntemle yapıldı (commit 84f56548): 17.384 üçgen, eski samurdan hafif ve daha okunur. Çizgi görünümlü kendi karakterlerimiz için ana yol.
- **Humanoit**, https://github.com/azakhary/humanoit , commit 959065747c8c8a414a30b73dd648870ffa357086. Yazılım MIT, ama gövde, iskelet ve dokular Epic Games şartlarına bağlı. Gövdeler yetişkin (yaş ayarı 20–80). Çocuk karakteri için uygun değil; Epic şartları ayrıca okunmadan çıktısı herkese açık depoya konmaz.
- **Humanoit denemesi (Rafet Dede):** yaş ayarı beden biçimini değiştirir, kırışık vermez. Kıl kıl bıyık ayarı programı kilitledi. Açılması 77–153 saniye; ham çıktı 114 MB, küçültülünce 5,2 MB ve 96.254 üçgen. Başka ağır programla birlikte açılmaz.
- **Crayon Humans** (commit 981ae1af7c30320dabbd6199372987884667cacc): kod Apache-2.0, karakterler CC BY 4.0; oyunda görünür yerde "Made with Crayon Humans by Crayon" yazılır. Rafet Dede çıktısı LOD2: 5,7 MB, 45.155 üçgen, hazır iskelet. Görünüş gerçekçi; gözlük ve çocuk yaşı bulunamadı. Aynı anda başka ağır 3B program açıksa ekran kartı belleği yetmiyor.

## three.js ile karakter: tarama sonucu (2027-01-02)
Sahip kararı: Humanoit ve Crayon Humans kullanılmaz; ikisi de bilgisayardan kaldırıldı. Uygun yeni kaynak yoksa oyunlar şimdiki karakterlerle sürer.
- **Rocketbox (three.js sürümü)**, https://github.com/ch-bas/rocketbox-threejs , commit f0203b991d1ec3267fd05284efdf3f16c5f256f5, sürüm v0.3.1. Kod ve modeller MIT (Microsoft Rocketbox); lisans metni oyuna konur. 115 hazır, iskeletli insan: 4 çocuk, aşçı, itfaiye, sağlık, pilot, inşaat, polis, sporcu; 25 ortak hareket, yüz ifadeleri. `low` düzeyi kişi başına 0,16–0,96 MB. Görünüş gerçekçi. Gerçekçi dünyası olan yeni oyunlar için (ör. Career Town). Asker, polis zırhı ve mayolu modeller kullanılmaz.
- **three.js Procedural Animals**, https://github.com/majidmanzarpour/threejs-procedural-animals , commit c95ae49346aa8e140a924376cec6cf0073d99512, MIT. 24 hayvan kodla çizilir; tüy, yürüyüş ve eylemler hazır. Ölçüm (bu bilgisayar, gölgeyle): `medium` yaklaşık 1 milyon, `low` yaklaşık 250 bin üçgen; kurulum hayvan başına 0,7–4,9 saniye. Tablette `low` ya da `crowd`, önceden pişirilmiş dosyayla kullanılır. Samur ve sincap yok.
- **Hinagata** (saori-subaru/hinagata): insanı koddan kuran en iyi motor, ama anime görünüşlü ve lisansı henüz belirlenmemiş; kodu alınmaz.
- Elenenler: Mazat, Morphora, Character Studio (anime/VRM); parametric-human (yalnız yetişkin); npc-village (lisanssız, basit şekiller); OpenGame veritabanı (dosyaların yeniden dağıtımı yasak, depomuz herkese açık); animal-pack, cute3d, mochi-3d (tek tip maskot).
