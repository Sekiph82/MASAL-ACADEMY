"""Rol seçim görselindeki yapay zekâ "e" logolarını sahibin verdiği ERA Academy kalkan logosuyla değiştirir.
Görselin geri kalanı piksel piksel korunur: yalnız logo bölgeleri maskelenir, cv2 ile temizlenir, gerçek logo yapıştırılır.
Kullanım: python tools/screens/fix-role-logos.py KAYNAK.png HEDEF.webp"""
import sys
import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
LOGO = 'games/grade-06/G06-02-04/art/cut/31-brand/logo-era.png'
im = cv2.cvtColor(np.array(Image.open(src).convert('RGB')), cv2.COLOR_RGB2BGR)
H, W = im.shape[:2]

# (x0, y0, x1, y1, logo merkez x, merkez y, logo yüksekliği)
SPOTS = [
    (690, 62, 1042, 200, 866, 131, 150),    # bina tabelası
    (240, 135, 362, 272, 300, 205, 120),    # sol flama
    (1500, 135, 1606, 282, 1552, 205, 104), # sağ flama
    (1085, 232, 1440, 372, 1262, 296, 128), # panel başlığı (defne dalları dahil)
    (796, 296, 874, 370, 835, 333, 78),     # cam giriş üstü
    (280, 610, 352, 690, 316, 650, 70),     # kız önlüğü
    (522, 540, 584, 610, 553, 575, 62),     # oğlan önlüğü
    (145, 640, 250, 730, 196, 684, 82),     # pano
    (795, 680, 882, 792, 838, 735, 96),     # robot göğsü
]

hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
mask = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1, *_ in SPOTS:
    roi = hsv[y0:y1, x0:x1]
    # logo pikselleri: sarı/altın, beyaz yazı, siyah yazı (önlük/robot), tabeladaki açık metin
    yellow = (roi[..., 0] >= 20) & (roi[..., 0] <= 40) & (roi[..., 1] > 90) & (roi[..., 2] > 120)
    white = (roi[..., 1] < 60) & (roi[..., 2] > 200)
    dark = roi[..., 2] < 80
    bg = cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY)
    lum = np.median(bg)
    m = yellow | (white if lum < 170 else dark)
    m = cv2.dilate(m.astype(np.uint8) * 255, np.ones((7, 7), np.uint8), iterations=2)
    mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], m)

clean = cv2.inpaint(im, mask, 9, cv2.INPAINT_TELEA)

# düz yüzeyler (tabela, panel başlığı): kenar çizgilerinden iki yönlü doğrusal geçişle doldur → yazı hayaleti kalmaz
def smooth_fill(img, x0, y0, x1, y1, mode='vh', feather=14):
    a = img.astype(np.float32)
    top, bot = a[y0, x0:x1], a[y1, x0:x1]
    lef, rig = a[y0:y1, x0], a[y0:y1, x1]
    ty = np.linspace(0, 1, y1 - y0)[:, None, None]; tx = np.linspace(0, 1, x1 - x0)[None, :, None]
    v = top[None] * (1 - ty) + bot[None] * ty
    h = lef[:, None] * (1 - tx) + rig[:, None] * tx
    f = v if mode == 'v' else (v + h) / 2
    # kenarlara doğru yumuşak geçiş: dikdörtgen sınırı görünmesin
    w = np.zeros((y1 - y0, x1 - x0), np.float32); w[feather:-feather, feather:-feather] = 1
    w = cv2.GaussianBlur(w, (0, 0), feather / 2)[..., None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - w) + f * w
    img[:] = a.clip(0, 255).astype(np.uint8)
smooth_fill(clean, 676, 74, 1056, 200, 'v')   # bina tabelası (silindir: sütun gölgesi korunur)
smooth_fill(clean, 1072, 222, 1456, 374, feather=8)     # panel başlığı

base = Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)).convert('RGBA')
logo = Image.open(LOGO).convert('RGBA')
for *_, cx, cy, h in SPOTS:
    w = round(logo.width * h / logo.height)
    L = logo.resize((w, h), Image.LANCZOS)
    base.alpha_composite(L, (cx - w // 2, cy - h // 2))
base.convert('RGB').save(out, quality=92, method=6)
print('ok', out)
