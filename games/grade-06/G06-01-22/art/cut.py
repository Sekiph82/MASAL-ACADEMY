# codex-imagegen taslaklarını oyun varlığına çevirir: macenta anahtarlama, hücre kesme, yüz kesimi, WebP.
import json, os
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
src, out = here / 'drafts', here.parent / 'game' / 'assets' / 'art'
out.mkdir(parents=True, exist_ok=True)

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g                       # macentalık
    alpha = np.clip((150 - m) / 110, 0, 1)
    spill = np.clip(m - 12, 0, None) * (alpha < 1)  # kenar saçağını gri yap
    r, b = r - spill, b - spill
    rgba = np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def cell(img, c, r, cols, split=None):
    # split: iki satır arasındaki boşluğun y'si (sayfalar tam yarıdan bölünmüyor)
    w = img.width // cols
    y0, y1 = (0, img.height) if split is None else ((0, split) if r == 0 else (split, img.height))
    part = img.crop((c * w, y0, (c + 1) * w, y1))
    box = part.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    return part.crop(box), (c * w + box[0], y0 + box[1])

def feet_cx(img):
    a = np.asarray(img.getchannel('A'))
    xs = np.where(a[int(img.height * 0.93):] > 128)[1]
    return float((xs.min() + xs.max()) / 2)

def save(img, name, scale=1.0):
    if scale != 1:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    img.save(out / f'{name}.webp', quality=90, method=6)
    return img

# El noktası (hazır duruş, kaynak sayfa koordinatı) ve yüz karesi (mutlu duruş) — görsele bakılarak seçildi.
PLAYERS = {
    'diken': ('players-a', 0, (357, 108), (1196, 62, 1340, 206)),
    'sirik': ('players-a', 1, (352, 580), (1186, 535, 1306, 655)),
    'komur': ('players-b', 0, (385, 112), (1116, 60, 1260, 204)),
    'zipir': ('players-b', 1, (366, 660), (1146, 622, 1274, 750)),
}
meta = {}
for pid, (sheet, row, hand, face) in PLAYERS.items():
    img = key(Image.open(src / f'{sheet}.png'))
    meta[pid] = {}
    for col, pose in enumerate(['ready', 'shoot', 'happy']):
        part, (ox, oy) = cell(img, col, row, 3, {'players-a': 500, 'players-b': 570}[sheet])
        entry = {'w': part.width, 'h': part.height, 'cx': round(feet_cx(part), 1)}
        if pose == 'ready':
            entry['hx'] = hand[0] - ox
            entry['hy'] = oy + part.height - hand[1]  # ayaktan ele yükseklik
        meta[pid][pose] = entry
        save(part, f'{pid}-{pose}', 0.8)
    save(img.crop(face), f'{pid}-face', 128 / (face[2] - face[0]))

sp = key(Image.open(src / 'spiker.png'))
for col, name in enumerate(['shout', 'think']):
    part, _ = cell(sp, col, 0, 2)
    save(part, f'spiker-{name}', 400 / part.height)

# rakip takım (üst satır) ve seyirci grupları (alt satır)
crowd = key(Image.open(src / 'crowd.png'))
meta['extra'] = {}
for col in range(3):
    for row, (name, height) in enumerate([('rival', 420), ('crowd', 260)]):
        part, _ = cell(crowd, col, row, 3, 590)
        save(part, f'{name}-{col + 1}', height / part.height)
        meta['extra'][f'{name}-{col + 1}'] = 1

hall = Image.open(src / 'hall.png').convert('RGB')
hall.save(out / 'hall.webp', quality=86, method=6)
(out / 'art.js').write_text('window.TM_ART = ' + json.dumps(meta) + ';\n', encoding='utf-8', newline='\n')
print('ok', len(list(out.glob('*.webp'))))
