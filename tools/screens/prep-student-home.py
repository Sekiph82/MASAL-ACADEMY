"""Öğrenci Genel Bakış görselinden değişken alanları siler (ad, sayaçlar, ilerleme, rütbe).
Neden: görselde örnek bir öğrenci adı var; kişisel veri depoya girmez. Bu alanlar sayfada canlı veriyle yazılır.
Kullanım (repo kökünden): python tools/screens/prep-student-home.py KAYNAK.png apps/academy/public/giris/ogrenci-ana.webp"""
import sys
import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = cv2.cvtColor(np.array(Image.open(src).convert('RGB')), cv2.COLOR_RGB2BGR)
H, W = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
mask = np.zeros((H, W), np.uint8)
# (x0, y0, x1, y1, tümü?) — tümü=True ise bölgenin hepsi silinir, değilse yalnız açık renk yazı pikselleri
SPOTS = [
    (436, 10, 714, 57, False),     # öğrenci adı
    (1016, 24, 1104, 78, False),   # yıldız sayısı
    (1236, 24, 1310, 78, False),   # elmas sayısı
    (1446, 24, 1530, 78, False),   # kalp "5/5"
    (1386, 32, 1424, 68, False),   # kalbin içindeki sayı
    (1104, 526, 1266, 563, False), # "8 / 31 Seviye"
    (1062, 565, 1257, 599, True),  # ilerleme çubuğu (CSS ile yeniden çizilir)
    (1257, 563, 1318, 601, False), # "%26"
    (1470, 520, 1624, 598, False), # rütbe adı
]
for x0, y0, x1, y1, full in SPOTS:
    if full:
        mask[y0:y1, x0:x1] = 255; continue
    roi = hsv[y0:y1, x0:x1]
    m = ((roi[..., 1] < 90) & (roi[..., 2] > 165)).astype(np.uint8) * 255
    mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=2))
clean = cv2.inpaint(im, mask, 7, cv2.INPAINT_TELEA)
Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).save(out, quality=92, method=6)
print('ok', out)
