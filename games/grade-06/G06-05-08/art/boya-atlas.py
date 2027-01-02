# Ev atlasını açar: sıva ve taş neredeyse beyaz, kiremit nötr (renk oyunda köşelerden verilir). Girdi: art/drafts/ev-atlas.png
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
a = np.asarray(Image.open(os.path.join(HERE, 'drafts', 'ev-atlas.png')).convert('RGB').resize((1024, 1024), Image.LANCZOS), float) / 255
lum = (a @ [0.2126, 0.7152, 0.0722])[..., None]
def quad(y, x): return (slice(y, y + 512), slice(x, x + 512))
for (y, x), desat, gain, lift, thr in (((0, 0), 0.8, 1.05, 0.22, 0.42), ((512, 512), 0.45, 1.15, 0.16, 0.34), ((0, 512), 0.25, 1.15, 0.08, 0.3)):
    q = quad(y, x); L = lum[q]; c = a[q]
    wall = np.clip((L - thr) / 0.15, 0, 1)
    a[q] = c + ((c + (L - c) * desat) * gain + lift - c) * wall
q = quad(512, 0); a[q] = (lum[q] * 1.15 + 0.12) * np.ones(3)
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(HERE, '..', 'game', 'assets', 'img', 'evler.webp'), quality=86)
