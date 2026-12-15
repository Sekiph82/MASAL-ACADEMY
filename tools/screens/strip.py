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
        (282, 232, 1664, 324, 'glass'),   # özet kartları
        (286, 386, 1244, 880, 'glass'),   # liste paneli
        (1262, 386, 1662, 556, 'glass'),  # sınıf yönetimi
        (1262, 618, 1662, 878, 'glass'),  # sınıf özeti
        (852, 344, 1100, 386, 'glass'), (1106, 344, 1228, 386, 'glass'),  # arama kutusu, süzgeç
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
        roi = clean[y0:y1, x0:x1].astype(np.float32)
        h = cv2.cvtColor(clean[y0:y1, x0:x1], cv2.COLOR_BGR2HSV).astype(np.float32)
        sat, val = h[..., 1] / 255, h[..., 2] / 255
        t = np.clip((val - 0.60) / (0.88 - 0.60), 0, 1)[..., None] ** 1.6   # 1 = açık zemin, 0 = koyu yazı
        bg = np.array([92, 30, 26], np.float32) + (val[..., None] - 0.8) * np.array([60, 30, 20], np.float32)  # koyu cam (BGR)
        fg = np.array([255, 242, 236], np.float32)                               # açık yazı (BGR)
        inv = fg * (1 - t) + bg * t
        w = np.clip((0.42 - sat) / 0.22, 0, 1)                                  # nötr pikseller (renkli simge kalır)
        w = np.maximum(w, np.clip((0.80 - val) / 0.15, 0, 1) * (sat < 0.85))   # koyu lacivert yazı da yazıdır
        w = w[..., None]
        clean[y0:y1, x0:x1] = np.clip(roi * (1 - w) + inv * w, 0, 255).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).save(out, quality=92, method=6)
    print('ok', out)

if __name__ == '__main__':
    strip(SCREENS[sys.argv[1]], sys.argv[2], sys.argv[3])
