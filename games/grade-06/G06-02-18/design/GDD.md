# GDD — Termal Mühendis (G06-02-18)

## Tek cümle
Yanardağdan tahtayla in, külden kaç; sığınaklarda ısınan ve soğuyan yapıları doğru kur, sonra kurduğunun üstünden geç.

## Kahraman ve dünya
Kaya: turuncu ısı giysili, beyaz kasklı, ayna gözlüklü, maskeli kızak sporcusu; sırtında ip kangalı. Tahta: çizik kontrplak, çelik taban.
Ada: gün batımında yanardağ, deniz, uzak adalar. Yerler: krater kenarı (kızgın ray), siyah yamaç, kızıl ırmak (çelik köprü), ak orman, lav tüpü (halka kapı), boş köy (teller, tramvay derzi), deniz yarı (gemi kablosu).

## Döngü
Sür (30–60 sn) → sığınak (saat yok, kül bekler) → tahmin et → dene/gözle → kur → üstünden geç → sonuç fiziksel (taşır ya da büker/takar) → yanlışsa tanecik açıklaması, yeni koşulla yeniden kur.

## Sürüş
Sol parmak: yön (dokun ya da sürükle). Sağ: Zıpla, Eğil, Tut, Hızlan. Havada yön = dönüş, eğil = takla. Ray ve lav sıyırmak ısı biriktirir; halka dolunca Hızlan.
Tehlikeler: kül (içinde 2 sn = biter), lav (kabuk ısıtır, parlak orta tutuşturur; 3 sn = yanar), bomba, kaya, sert iniş, yarım dönüş, ray dengesi, gemiyi kaçırma. Her düşüşte tek satır neden ve ipucu. Kan, yaralanma, çığlık yok. Yumuşatma yok (sahip kararı).

## Öğretim
FB.6.5.1: gözleme dayalı tahmin. Gözlem (deneme kirişi) → tahmin → kurma → dünyada sonuç → tanecik açıklaması. Doğru cevap ekranda yazılı değildir; rastgele deneme ustalık vermez (yanlışta sıcaklık değişir, seviye son turda yardımsız doğru ister).

## Ödül
Seviye sonrası bütün yamaç 10 dakika serbest (bu dilimde 1,8 km; lav, yarık, tünel, alçak kiriş; gemiye atlayışla biter).

## Görsel ve ses
Three.js (MIT, r187), ERA grafik kiti. Modeller, kaplamalar, gölgelendiriciler ve sesler bu oyun için kodla üretildi; dış görsel/model/ses yok. Kül bulutu: ışıklandırılmış kaynayan küme (düz duman resmi yok). Işık: yukarıdan soğuk mavi, arkadan/aşağıdan turuncu; yolcu kenar ışığıyla seçilir.

## Fizik
Kendi küçük benzetimimiz (saf JS, 60 Hz sabit adım, çizim ve çarpışma aynı yükseklik işlevi). Ayrı fizik kütüphanesi yok: kızak sürüşü tek gövde ve elle ayarlanan sayılar istiyor; Jolt’un WebAssembly yükü ve ayar maliyeti gerekmiyor. Düşüşte gövde kendi nokta-çubuk modelimizle savrulur.

## Kaynak ve anma
Yapım notları: "Prompt and build notes by wood (@woodxbt)" (oyun içinde de yazar). Başvuru sitesinin kodu, dosyası, adı ve karakter adı kullanılmadı.
