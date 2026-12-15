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
