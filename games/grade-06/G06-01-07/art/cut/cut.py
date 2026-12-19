"""Pizza İmparatorluğu 3D — codex-imagegen taslaklarını oyun dokularına keser (yalnız kırpma/ölçekleme/anahtarlama;
içerik üretmez). Kullanım: python -I art/cut/cut.py  (oyun klasöründen değil, games/grade-06/G06-01-07 içinden)
Çıktı: game/assets/pizza3d/*.webp + art/cut/cut-manifest.json"""
import hashlib, io, json, sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
import numpy as np

HERE = Path(__file__).resolve().parents[2]
SRC = HERE / 'art/drafts/imagegen-3d-20261219'
OUT = HERE / 'game/assets/pizza3d'
OUT.mkdir(parents=True, exist_ok=True)
log = []

def bbox_not_bg(im, tol=28):
    a = np.asarray(im.convert('RGB')).astype(int)
    bg = a[2:8, 2:8].reshape(-1, 3).mean(0)
    d = np.abs(a - bg).sum(2) > tol
    ys, xs = np.where(d)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def save(im, name, src, note):
    p = OUT / name
    im.save(p, 'WEBP', quality=86, method=6)
    log.append({'out': f'game/assets/pizza3d/{name}', 'src': f'art/drafts/imagegen-3d-20261219/{src}',
                'srcSha256': hashlib.sha256((SRC / src).read_bytes()).hexdigest(),
                'sha256': hashlib.sha256(p.read_bytes()).hexdigest(), 'size': list(im.size), 'op': note})

def have(n): return (SRC / n).is_file()

if have('pizza-round.png'):
    im = Image.open(SRC / 'pizza-round.png').convert('RGB')
    x0, y0, x1, y1 = bbox_not_bg(im)
    s = max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    im = im.crop((int(cx - s / 2), int(cy - s / 2), int(cx + s / 2), int(cy + s / 2))).resize((1024, 1024), Image.LANCZOS)
    # dairenin dışı: kenar kabuğu rengiyle doldurulur (UV dışı; sızıntı olmasın)
    m = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(m).ellipse((2, 2, 1021, 1021), fill=255)
    crust = Image.new('RGB', (1024, 1024), tuple(int(v) for v in np.asarray(im)[512, 8]))
    save(Image.composite(im, crust, m), 'pizza-round.webp', 'pizza-round.png', f'bbox {x0},{y0},{x1},{y1} → kare kırp → 1024²; daire dışı kabuk rengi')

if have('pizza-tray.png'):
    im = Image.open(SRC / 'pizza-tray.png').convert('RGB')
    x0, y0, x1, y1 = bbox_not_bg(im)
    rect = im.crop((x0, y0, x1, y1)).resize((1024, 731), Image.LANCZOS)  # 2.1:1.5 (UV ile birebir)
    edge = tuple(int(v) for v in np.asarray(rect)[365, 3])
    sq = Image.new('RGB', (1024, 1024), edge); sq.paste(rect, (0, 146))
    save(sq, 'pizza-tray.webp', 'pizza-tray.png', f'bbox {x0},{y0},{x1},{y1} (oran {(x1-x0)/(y1-y0):.3f}) → 1024×731 (1.4) → 1024² ortalı')

for n in ('tex-wood',):  # tex-tile: arka plan görseli duvarı zaten içerir → kullanılmaz (taslakta kalır)
    if have(n + '.png'):
        im = Image.open(SRC / (n + '.png')).convert('RGB')
        s = min(im.size); im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2)).resize((1024, 1024), Image.LANCZOS)
        save(im, n + '.webp', n + '.png', 'merkez kare kırp → 1024²')

if have('backdrop-kitchen.png'):
    im = Image.open(SRC / 'backdrop-kitchen.png').convert('RGB')
    w = 1536; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    save(im, 'backdrop-kitchen.webp', 'backdrop-kitchen.png', f'→ {im.size[0]}×{im.size[1]}')

if have('card-customers.png'):
    im = Image.open(SRC / 'card-customers.png').convert('RGB')
    a = np.asarray(im).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (g > 140) & (g > r + 50) & (g > b + 50)  # krom yeşil
    rgba = np.dstack([a, np.where(key, 0, 255)]).astype(np.uint8)
    # yeşil saçılma bastırma
    spill = (~key) & (g > np.maximum(r, b))
    rgba[..., 1] = np.where(spill, np.maximum(r, b), g).astype(np.uint8)
    out = Image.fromarray(rgba, 'RGBA')
    W = 1600; out = out.resize((W, round(out.height * W / out.width)), Image.LANCZOS)
    save(out, 'card-customers.webp', 'card-customers.png', f'krom anahtar + yeşil saçılma bastırma → {out.size[0]}×{out.size[1]} (4×2 hücre)')

(HERE / 'art/cut/cut-manifest.json').write_text(json.dumps(log, ensure_ascii=False, indent=2), encoding='utf-8')
print('\n'.join(f"{e['out']} {e['size']} {e['op']}" for e in log))
