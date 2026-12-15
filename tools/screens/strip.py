"""Sahip görsellerinden değişken alanları (örnek ad, sayılar) siler; sayfa bu alanlara canlı veriyi yazar.
Neden: görsellerde örnek/gerçek görünen kişi adları ve sayılar var; kişisel veri depoya girmez.
Kullanım (repo kökünden): python tools/screens/strip.py EKRAN KAYNAK.png ÇIKTI.webp
Bölge: (x0, y0, x1, y1, kip) — True: bölgenin hepsi; False: açık renk yazı; 'dark': açık zemindeki koyu yazı;
(r, g, b): bölge düz renkle doldurulur (sayfa o alana kendi tablosunu çizer);
'glass': açık panel koyu cama çevrilir (sahip kuralı: yazılarda beyaz zemin yok) — nötr piksellerin parlaklığı
ters çevrilir (beyaz zemin → koyu lacivert, koyu yazı → açık), renkli simgeler korunur. Silme ve dolgudan sonra uygulanır."""
import sys
import cv2
import numpy as np
from PIL import Image

SCREENS = {
    'derslerim': [
        (512, 8, 790, 53, False),     # öğrenci adı
        (1012, 22, 1092, 76, False),  # yıldız
        (1236, 22, 1298, 76, False),  # elmas
        (1382, 30, 1418, 68, False),  # kalbin içindeki sayı
        (1444, 22, 1518, 76, False),  # "5/5"
    ],
    'matematik': [
        (512, 8, 790, 53, False), (1012, 22, 1092, 78, False), (1236, 22, 1298, 78, False),
        (1382, 30, 1418, 68, False), (1444, 22, 1518, 78, False),   # üst çubuk (ad, sayaçlar)
        (1104, 196, 1170, 234, False),  # ünite ilerlemesi "%60"
        (843, 204, 1097, 234, True),    # ünite çubuğu (CSS ile yeniden)
        (1264, 190, 1336, 226, False),  # kazanımlar "6 / 10"
        (546, 360, 600, 412, True),     # Faktör Fabrikası örnek tamamlandı işareti
        (1440, 292, 1620, 360, False),  # rütbe adı
        (1418, 364, 1634, 391, True),   # rütbe çubuğu
        (1476, 389, 1576, 414, False),  # "320 / 500"
        (1464, 480, 1536, 510, False),  # kazanımlarım "6 / 10"
        (1464, 583, 1532, 614, False),  # ünite ilerlemesi "%60"
        (1464, 686, 1620, 718, False),  # "8/31 Oyun %26"
        (638, 800, 674, 834, True),     # bugünkü görevler kırmızı rozet
        (450, 854, 552, 892, False),    # "3 Görev"
        (1116, 812, 1310, 864, False),  # devam kartı adı ve ünite
        (1120, 865, 1255, 889, True),   # devam kartı çubuğu
        (1254, 860, 1310, 892, False),  # "%40"
    ],
    'ogretmen-sinifim': [
        (380, 4, 612, 44, False), (380, 44, 762, 80, False),   # öğretmen adı ve branşı (örnek)
        (1300, 6, 1338, 40, True),                              # bildirim rozeti
        (376, 276, 504, 314, 'dark'), (596, 272, 644, 312, 'dark'), (810, 282, 858, 320, 'dark'),
        (1042, 272, 1150, 314, 'dark'), (1285, 272, 1380, 312, 'dark'), (1518, 272, 1652, 312, 'dark'),  # özet sayılar
        (540, 348, 680, 382, False),                            # "(22 Öğrenci)"
        (556, 398, 658, 426, 'dark'),                           # "İngilizce Başarı" (ders adı sayfada yazılır)
        (292, 431, 1237, 813, (248, 250, 253)),                 # örnek öğrenci tablosu (sayfa gerçek listeyi çizer)
        (293, 826, 548, 870, (241, 246, 253)),                  # sayfa numaraları
        (1050, 830, 1222, 864, 'dark'),                         # "Toplam 22 öğrenci"
        (1356, 660, 1596, 692, 'dark'), (1356, 730, 1596, 762, 'dark'), (1356, 800, 1596, 832, 'dark'),  # özet örnekleri
    ],
    'ogretmen-genel': [
        (380, 4, 612, 44, False), (380, 44, 762, 80, False), (1318, 6, 1356, 40, True),   # öğretmen adı, branş, rozet
        (425, 165, 760, 200, False),                                   # "Oyun Tabanlı İngilizce Öğrenme"
        (385, 272, 525, 312, 'dark'), (660, 238, 805, 282, 'dark'), (662, 282, 712, 318, 'dark'),
        (935, 270, 1042, 312, 'dark'), (1212, 270, 1312, 312, 'dark'), (1492, 268, 1642, 312, 'dark'),  # özet sayılar
        (302, 338, 346, 368, True), (355, 336, 672, 368, False),       # EN rozeti, panel başlığı
        (888, 336, 1195, 368, False), (1312, 336, 1602, 368, False),   # panel başlıkları
        (298, 376, 802, 552, (251, 252, 254)),                         # ingilizce başarı gövdesi
        (824, 376, 1219, 552, (252, 252, 255)),                        # trend grafiği gövdesi
        (1244, 372, 1656, 550, (254, 254, 255)),                       # haftanın etkinlikleri gövdesi
        (515, 620, 622, 646, 'dark'),                                  # "İngilizce Başarı"
        (293, 652, 1049, 866, (250, 251, 253)),                        # örnek öğrenci tablosu
        (1143, 572, 1452, 606, False),                                 # "Öne Çıkan İngilizce Oyunlar"
        (1072, 612, 1657, 748, (238, 244, 253)),                       # örnek oyun kartları
        (1078, 792, 1653, 884, (248, 236, 254)),                       # örnek öneriler
    ],
    'ogretmen-gelisim': [
        (385, 4, 612, 46, False), (385, 46, 780, 84, False), (1322, 6, 1360, 40, True),   # öğretmen adı, branş, rozet
        (548, 128, 1628, 232, (3, 63, 153)),                          # örnek öğrenci kartları (sayfa gerçek listeyi çizer)
        (533, 248, 865, 296, False), (533, 296, 815, 328, False),     # örnek öğrenci adı, sınıf/ders
        (832, 298, 1012, 338, True),                                 # "Aktif Öğrenci" rozeti (sayfa duruma göre çizer)
        (1203, 300, 1335, 332, False),                                # hafta aralığı
        (1480, 282, 1620, 348, True),                                 # rütbe adı
        (424, 412, 612, 478, True),                                    # tamamlanan oyun + çubuk
        (766, 412, 982, 480, True),                                    # tamamlanan görev + çubuk + yüzde
        (1133, 418, 1258, 464, True),                                 # yıldız sayısı
        (1443, 388, 1565, 414, 'dark'), (1453, 416, 1648, 462, True), # "Sınıf Katılımı" etiketi, değer
        (308, 500, 354, 534, True), (363, 500, 672, 534, False),      # EN rozeti, "İngilizce Öğrenme Başarısı"
        (292, 548, 776, 730, (244, 248, 253)),                        # başarı gövdesi
        (800, 548, 1193, 724, (240, 246, 254)),                       # ünite ilerlemesi gövdesi
        (1215, 542, 1656, 720, (248, 251, 254)),                      # son oyun etkinlikleri gövdesi
        (258, 790, 673, 918, (240, 245, 254)),                        # kazanımlar gövdesi
        (692, 792, 1126, 918, (241, 247, 253)),                       # rozetler gövdesi
        (1150, 778, 1651, 880, (240, 244, 253)),                      # örnek öğretmen notları
    ],
    'ogretmen-etkinlik': [
        (385, 4, 612, 44, False), (385, 44, 770, 84, False), (1288, 6, 1326, 40, True),   # öğretmen adı, branş, rozet
        (402, 153, 852, 192, False),                                  # "İngilizceyi Oyunla Öğret..."
        (408, 242, 465, 284, 'dark'), (666, 242, 716, 284, 'dark'), (926, 240, 1078, 284, 'dark'),
        (1198, 240, 1308, 284, 'dark'), (1498, 240, 1595, 284, 'dark'),  # özet sayılar
        (366, 320, 645, 354, True), (736, 320, 1004, 354, 'dark'),    # sekme sayıları (sayfa yazar)
        (286, 376, 1662, 734, (214, 225, 253)),                       # örnek İngilizce etkinlik kartları
        (158, 798, 1006, 906, (240, 242, 254)),                       # örnek yaklaşan etkinlikler
    ],
    'ogretmen-rapor': [
        (385, 4, 612, 44, False), (385, 44, 760, 84, False), (1322, 6, 1360, 40, True),   # öğretmen adı, branş, rozet
        (418, 163, 925, 200, False),                                  # İngilizce'ye özel alt başlık
        (1026, 162, 1140, 194, (250, 250, 251)), (1255, 162, 1368, 194, (250, 250, 251)), (1495, 162, 1606, 194, (250, 250, 251)),  # süzgeç değerleri
        (380, 262, 440, 300, 'dark'), (612, 262, 672, 300, 'dark'), (818, 262, 892, 300, 'dark'),
        (1080, 262, 1160, 300, 'dark'), (1288, 262, 1392, 300, 'dark'), (1495, 236, 1652, 302, True),  # özet sayılar
        (828, 334, 1040, 366, False), (1265, 334, 1530, 366, False),  # "Ünite Bazlı", "Beceri Bazlı" başlıkları
        (288, 372, 745, 556, (246, 249, 254)), (768, 372, 1186, 556, (250, 251, 254)), (1208, 372, 1655, 556, (246, 247, 252)),  # panel gövdeleri
        (356, 580, 925, 616, False),                                  # "İngilizce Dersi Kazanımları"
        (338, 628, 742, 658, (240, 247, 254)),                        # tablo başlığı (Kazanım…, Ünite)
        (1240, 748, 1442, 780, (246, 245, 253)),                      # "Ünite Bazlı Analiz Raporu"
        (288, 660, 1146, 870, (247, 249, 254)),                       # örnek kazanım satırları
    ],
    'ogretmen-gorev': [
        (385, 4, 612, 44, True), (385, 44, 760, 84, False), (1278, 6, 1314, 38, True),   # öğretmen adı, branş, rozet
        (425, 163, 892, 202, False),                                  # İngilizce'ye özel alt başlık
        (372, 270, 484, 308, 'dark'), (576, 270, 612, 308, 'dark'), (760, 270, 812, 308, 'dark'),
        (946, 270, 992, 308, 'dark'), (1148, 270, 1182, 308, 'dark'), # özet sayılar
        (1094, 339, 1654, 378, True),                                 # sekmeler (sayfa seçilebilir çizer)
        (288, 420, 1652, 658, (248, 250, 254)),                       # örnek görev satırları
        (298, 746, 724, 896, (250, 251, 254)), (744, 746, 1168, 896, (250, 251, 254)), (1188, 746, 1642, 896, (248, 249, 254)),  # örnek planlanan kartlar
    ],
    'ogretmen-rozet': [
        (385, 4, 612, 44, True), (385, 44, 760, 84, False), (1306, 8, 1342, 40, True),    # öğretmen adı, branş, rozet
        (408, 158, 852, 194, False),                                  # alt başlık
        (388, 248, 525, 288, 'dark'), (662, 248, 728, 288, 'dark'), (938, 216, 1056, 288, 'dark'),
        (1220, 248, 1332, 288, 'dark'), (1498, 246, 1645, 288, 'dark'),  # özet sayılar ve "Toplam Puan"
        (582, 312, 692, 346, False),                                  # "(Bu Hafta)"
        (328, 436, 928, 482, 'dark'), (1003, 436, 1628, 482, 'dark'), # İngilizce'ye özel rozet adları
        (432, 565, 622, 600, 'dark'), (438, 602, 610, 645, True),     # örnek öğrenci adı ve puanı
        (718, 566, 968, 594, 'dark'), (718, 598, 982, 624, True), (893, 624, 982, 652, 'dark'), (612, 648, 718, 672, True),  # sonraki ödül
        (1145, 510, 1448, 547, False),                                # "Liderlik Tablosu" (yarış tablosu kullanılmaz)
        (1066, 552, 1652, 676, (246, 249, 254)),                      # sıralama satırları
        (316, 734, 874, 918, (248, 250, 254)),                         # örnek dağılım halkası ve açıklama
        (1474, 826, 1638, 890, True),                                 # "Ödül Mağazası" (mağaza yok)
    ],
    'ogretmen-ayar': [
        (383, 4, 600, 44, True), (383, 44, 760, 84, False), (1322, 8, 1356, 40, True),    # öğretmen adı, branş, rozet
        (455, 285, 615, 325, 'dark'), (460, 325, 632, 377, 'dark'),   # profil adı ve branş satırları
        (966, 284, 1098, 316, (233, 242, 254)), (966, 330, 1098, 362, (233, 242, 254)), (966, 377, 1098, 410, (236, 243, 254)),  # sınıf/ders seçimleri
        (1504, 394, 1604, 424, (229, 239, 253)),                      # günlük süre
        (1548, 756, 1634, 790, 'dark'), (1026, 840, 1160, 878, True), # sürüm, son senkronizasyon
    ],
    'veli-genel': [
        (1446, 12, 1482, 44, True),                                   # bildirim rozeti
        (450, 136, 800, 190, False),                                  # örnek öğrenci adı
        (1032, 182, 1165, 214, False),                                # hafta aralığı
        (1396, 146, 1608, 212, False),                                # "Aktif Öğrenci / Son Giriş"
        (398, 308, 470, 354, 'dark'), (708, 306, 840, 354, 'dark'), (1064, 306, 1145, 354, 'dark'), (1394, 292, 1534, 360, 'dark'),  # özet
        (286, 462, 698, 898, (248, 251, 254)),                        # örnek ders başarıları
        (728, 452, 1212, 548, (250, 251, 253)),                       # örnek ünite ilerlemesi
        (792, 400, 975, 438, False),                                  # "Ünite İlerlemesi" başlığı (oyun ilerlemesi yazılır)
        (728, 630, 1212, 896, (250, 251, 253)),                       # örnek son etkinlikler
        (1244, 452, 1648, 652, (240, 244, 254)),                      # örnek genel ilerleme
        (1248, 742, 1644, 880, (238, 228, 253)),                      # örnek öneriler
    ],
    'veli-akademik': [
        (1444, 8, 1482, 42, True),                                    # bildirim rozeti
        (538, 122, 875, 174, False), (538, 170, 935, 204, False),     # örnek öğrenci adı, maskeli TC satırı
        (1090, 166, 1222, 198, False), (1402, 130, 1605, 200, False), # hafta, aktiflik
        (348, 404, 748, 850, (246, 247, 254)),                        # örnek ders ilerlemeleri
        (896, 348, 1098, 430, False), (1128, 348, 1500, 432, True), (1512, 356, 1618, 430, False),  # örnek ünite kartı
        (842, 472, 1140, 509, True), (796, 516, 1186, 712, (247, 254, 246)),   # tamamlanan kazanımlar
        (1276, 472, 1545, 509, True), (1226, 516, 1626, 712, (246, 251, 255)), # sıradaki kazanımlar
        (856, 756, 1095, 792, False), (1300, 758, 1618, 794, True), (796, 802, 1632, 848, (246, 249, 254)),  # ünite genel durumu
    ],
    'veli-etkinlik': [
        (1444, 12, 1482, 44, True),                                   # bildirim rozeti
        (452, 126, 785, 176, False), (1038, 168, 1168, 202, False), (1398, 136, 1604, 202, False),  # örnek ad, hafta, aktiflik
        (418, 332, 476, 374, 'dark'), (762, 290, 940, 368, 'dark'), (1118, 322, 1190, 368, 'dark'), (1446, 318, 1548, 366, True),   # özet
        (288, 444, 982, 772, (241, 245, 253)),                        # örnek oyun kütüphanesi kartları
        (1012, 440, 1646, 582, (246, 249, 254)),                      # örnek haftalık grafik
        (1012, 630, 1646, 776, (248, 250, 254)),                      # örnek son etkinlikler
        (286, 834, 806, 914, (246, 249, 254)),                        # örnek devam eden etkinlik
        (1026, 838, 1642, 906, (240, 228, 253)),                      # örnek öneriler
    ],
    'veli-kazanim': [
        (1460, 6, 1498, 40, True),                                    # bildirim rozeti
        (418, 110, 720, 156, False), (418, 182, 662, 214, True),      # örnek ad, açık T.C. No satırı (kişisel veri)
        (888, 160, 1015, 194, False),                                 # hafta
        (1012, 254, 1195, 292, False), (1360, 254, 1515, 292, False), # süzgeç değerleri
        (404, 346, 612, 394, 'dark'), (740, 346, 948, 394, 'dark'), (1074, 346, 1288, 394, 'dark'), (1452, 350, 1605, 392, 'dark'),  # özet
        (298, 438, 530, 477, False), (286, 484, 624, 880, (247, 249, 254)),     # üniteler
        (702, 438, 980, 477, False), (664, 474, 1212, 522, True), (658, 528, 900, 562, 'dark'), (656, 564, 1202, 864, (241, 248, 253)),  # ünite ayrıntısı
        (1250, 438, 1550, 477, False), (1240, 484, 1640, 660, (246, 248, 253)), # genel durum
        (1240, 734, 1640, 862, (246, 248, 253)),                      # son kazanımlar
    ],
    'veli-rapor': [
        (1444, 12, 1484, 46, True),                                   # bildirim rozeti
        (443, 134, 770, 184, False), (955, 180, 1170, 216, False), (1385, 150, 1528, 210, False),  # örnek ad, hafta, seçici
        (390, 284, 480, 330, 'dark'), (655, 256, 826, 330, 'dark'), (935, 284, 995, 328, 'dark'), (1229, 284, 1305, 328, 'dark'), (1487, 284, 1525, 328, 'dark'),  # özet
        (290, 430, 704, 868, (249, 250, 254)),                        # örnek ders performansı
        (737, 414, 1264, 586, (6, 42, 124)),                          # örnek haftalık grafik
        (1100, 612, 1264, 650, True), (737, 656, 1264, 868, (243, 245, 254)),   # örnek haftanın kazanımları
        (1292, 410, 1652, 540, (242, 244, 254)), (1294, 592, 1652, 702, (242, 240, 254)), (1294, 766, 1652, 868, (240, 234, 254)),  # genel başarı, öne çıkanlar, öneriler
    ],
    'veli-rozet': [
        (1444, 12, 1484, 46, True),                                   # bildirim rozeti
        (438, 128, 755, 182, False),                                  # örnek ad
        (418, 298, 484, 348, 'dark'), (722, 298, 845, 348, 'dark'), (1108, 298, 1190, 348, 'dark'),  # özet
        (1392, 286, 1605, 320, 'dark'), (1392, 318, 1642, 348, True), # rütbe ve çubuk
        (362, 392, 694, 432, False),                                  # "Kazanılan Rozetlerim (24)"
        (290, 444, 978, 734, (10, 46, 140)),                          # örnek rozet ızgarası
        (1012, 446, 1646, 724, (242, 243, 253)),                      # örnek öne çıkan başarılar
        (508, 818, 866, 914, False),                                  # örnek mesaj
        (912, 828, 1646, 908, (246, 249, 254)),                       # örnek gelişim özeti
    ],
    'veli-ayar': [
        (1444, 10, 1482, 44, True),                                   # bildirim rozeti
        (470, 140, 815, 192, False),                                  # örnek çocuk adı
        (985, 182, 1135, 222, False),                                 # maskeli T.C. (TC saklanmaz)
        (1262, 154, 1440, 220, False),                                # aktiflik
        (660, 326, 860, 460, (237, 240, 253)),                        # veli ad, e-posta, telefon, şifre (kişisel veri)
        (1088, 330, 1318, 364, 'dark'), (1092, 424, 1318, 452, True), # çocuk adı, T.C. satırı
    ],
}

def strip(spots, src, out):
    im = cv2.cvtColor(np.array(Image.open(src).convert('RGB')), cv2.COLOR_RGB2BGR)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    mask = np.zeros(im.shape[:2], np.uint8)
    fills, glass = [], []
    for x0, y0, x1, y1, full in spots:
        if full == 'glass':
            glass.append((x0, y0, x1, y1))
            continue
        if isinstance(full, tuple):
            fills.append((x0, y0, x1, y1, full))
            continue
        if full == 'dark':
            roi = hsv[y0:y1, x0:x1]
            m = ((roi[..., 2] < 170) | ((roi[..., 1] > 110) & (roi[..., 2] < 235))).astype(np.uint8) * 255
            mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2))
            continue
        if full is True:
            mask[y0:y1, x0:x1] = 255
            continue
        roi = hsv[y0:y1, x0:x1]
        m = ((roi[..., 1] < 90) & (roi[..., 2] > 165)).astype(np.uint8) * 255
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=2))
    clean = cv2.inpaint(im, mask, 7, cv2.INPAINT_TELEA)
    for x0, y0, x1, y1, (r, g, b) in fills:
        clean[y0:y1, x0:x1] = (b, g, r)
    for x0, y0, x1, y1 in glass:
        # Koyu cam: nötr (beyaz/gri zemin) ve koyu (yazı) pikseller düz koyu cama boyanır; renkli simgeler kalır.
        # Yazılar görselden silinir; sayfa onları keskin HTML yazısı olarak yeniden yazar.
        h = cv2.cvtColor(clean[y0:y1, x0:x1], cv2.COLOR_BGR2HSV).astype(np.float32)
        sat, val = h[..., 1] / 255, h[..., 2] / 255
        w = np.clip((0.40 - sat) / 0.18, 0, 1)                                 # nötr
        w = np.maximum(w, np.clip((0.80 - val) / 0.15, 0, 1) * (sat < 0.85))   # koyu lacivert yazı
        w = cv2.GaussianBlur(cv2.dilate(w, np.ones((3, 3), np.uint8)), (3, 3), 0)[..., None]
        yy = np.linspace(0, 1, y1 - y0, dtype=np.float32)[:, None, None]
        bg = np.array([96, 34, 28], np.float32) * (1 - 0.18 * yy)              # koyu cam (BGR), aşağı doğru hafif koyulaşır
        roi = clean[y0:y1, x0:x1].astype(np.float32)
        clean[y0:y1, x0:x1] = np.clip(roi * (1 - w) + bg * w, 0, 255).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).save(out, quality=92, method=6)
    print('ok', out)

if __name__ == '__main__':
    strip(SCREENS[sys.argv[1]], sys.argv[2], sys.argv[3])
