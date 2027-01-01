"""Codex ImageGen taslaklarını oyun varlığına çevirir ve kaynak manifestini yazar. Kullanım: python art/cut.py"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
D, A = root / 'art/drafts', root / 'game/assets'
OUT = A / 'img'
OUT.mkdir(parents=True, exist_ok=True)
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assets = []


def add(name, src):
    assets.append({'path': f'img/{name}', 'kind': 'sprite', 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)',
                   'license': 'project-original', 'at': '2026-12-31', 'sha256': sha(OUT / name), 'draft': f'art/drafts/{src}', 'draftSha256': sha(D / src)}})


def keyed(im):
    """Macenta zemini saydam yapar, kenardaki macenta yansımasını siler."""
    a = np.asarray(im.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 215.0, 0, 1)
    alpha = np.clip((0.66 - mag) / 0.46, 0, 1)
    spill = np.clip(np.minimum(r, b) - g - 8, 0, None) * (mag > .08)
    return np.dstack([r - spill, g, b - spill, alpha * 255]).clip(0, 255).astype('uint8')


def clean(a, min_px=60):
    """Küçük kırıntıları ve ızgara çizgilerini atar."""
    lab, n = ndimage.label(a[..., 3] > 90)
    if not n:
        return a
    size = ndimage.sum(a[..., 3] > 90, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        line = (h <= 8 and w > 60) or (w <= 8 and h > 60)
        keep[i] = size[i - 1] >= min_px and not line
    a = a.copy()
    a[..., 3] *= ndimage.binary_dilation(keep[lab], iterations=2)
    return a


def bbox(a):
    ys, xs = np.where(a[..., 3] > 40)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def grid(src, cols, rows, inset):
    im = Image.open(D / src)
    W, H = im.size
    for r in range(rows):
        for c in range(cols):
            box = (round(c * W / cols) + inset, round(r * H / rows) + inset, round((c + 1) * W / cols) - inset, round((r + 1) * H / rows) - inset)
            yield r * cols + c, clean(keyed(im.crop(box)))


def save(im, name, src, q=86):
    im.save(OUT / name, 'WEBP', quality=q, method=5)
    add(name, src)
    print(name, im.size, (OUT / name).stat().st_size // 1024, 'KB')


# Çocuklar: 4×4 sayfa → 256 px hücreli atlas, ayak (128, 244), ayakta boy 200 px.
for kid in 'abcd':
    cells = dict(grid(f'kid_{kid}.png', 4, 4, 7))
    x0, y0, x1, y1 = bbox(cells[13])
    s = 200 / (y1 - y0)
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    for i, a in cells.items():
        r, g, b, al = (a[..., k].astype(float) for k in range(4))
        shirt = (al > 200) & (g > r * 1.6) & (b > r * 1.6) & (g > 70)
        bx0, by0, bx1, by1 = bbox(a)
        cx = np.where(shirt)[1].mean() if shirt.sum() > 100 else (bx0 + bx1) / 2
        part = Image.fromarray(a[by0:by1, bx0:bx1], 'RGBA')
        part = part.resize((max(1, round(part.width * s)), max(1, round(part.height * s))), Image.LANCZOS)
        cell = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
        cell.paste(part, (round(128 - (cx - bx0) * s), 246 - part.height))
        atlas.paste(cell, ((i % 4) * 256, (i // 4) * 256))
    save(atlas, f'kid_{kid}.webp', f'kid_{kid}.png', 90)

# Hareket sayfaları: 0–7 koşu, 8 top alma, 9 kafa, 10 vole, 11 pas, 12–13 rövaşata, 14 kayma, 15 sevinç.
for kid in 'abcd':
    if not (D / f'act_{kid}.png').exists():
        continue
    cells = dict(grid(f'act_{kid}.png', 4, 4, 5))
    heights = sorted(bbox(cells[i])[3] - bbox(cells[i])[1] for i in range(8))
    s = 190 / heights[4]  # koşarken boy, ayakta boydan (200) biraz kısadır
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    for i, a in cells.items():
        r_, g_, b_, al = (a[..., k].astype(float) for k in range(4))
        shirt = (al > 200) & (g_ > r_ * 1.6) & (b_ > r_ * 1.6) & (g_ > 70)
        bx0, by0, bx1, by1 = bbox(a)
        cx = np.where(shirt)[1].mean() if shirt.sum() > 100 else (bx0 + bx1) / 2
        part = Image.fromarray(a[by0:by1, bx0:bx1], 'RGBA')
        k = min(s, 250 / part.height, 250 / part.width)
        part = part.resize((max(1, round(part.width * k)), max(1, round(part.height * k))), Image.LANCZOS)
        left = min(max(round(128 - (cx - bx0) * k), 1), 255 - part.width)
        cell = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
        cell.paste(part, (left, max(1, 246 - part.height)))
        atlas.paste(cell, ((i % 4) * 256, (i // 4) * 256))
    save(atlas, f'act_{kid}.webp', f'act_{kid}.png', 90)

# Alçak uzak katman: boyalı gökyüzü ve bulutu silinir, arkasından oyunun kendi gökyüzü görünür.
if (D / 'far_low.png').exists():
    a = np.array(Image.open(D / 'far_low.png').convert('RGB')).astype(int)
    r, g_, b = a[..., 0], a[..., 1], a[..., 2]
    art = ~((r > 200) & (g_ < 80) & (b > 200))
    ys = np.where(art.mean(1) > 0.9)[0]
    a = a[ys[0] + 1:ys[-1]]
    r, g_, b = a[..., 0], a[..., 1], a[..., 2]
    hh, ww = r.shape
    blue = (b > 165) & (b > g_ + 4) & (b > r + 18)
    pale = (r > 170) & (g_ > 180) & (b > 165) & (np.arange(hh)[:, None] < hh * 0.36)
    pale[:, int(ww * 0.62):int(ww * 0.65)] = False  # minare beyazı gökyüzü sanılmasın
    lab, _ = ndimage.label(blue | pale)
    sky = np.isin(lab, np.unique(lab[0][lab[0] > 0]))
    alpha = np.where(ndimage.binary_dilation(sky, iterations=1), 0, 255).astype(np.uint8)
    out = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
    save(out.resize((2048, round(2048 * hh / ww)), Image.LANCZOS), 'far.webp', 'far_low.png', 90)

def parts(name, cols, rows):
    """Çizimler hücre sınırını aşabilir: ızgarayla değil, bağlı parçalarla kesilir (parça, ağırlık merkezinin hücresine yazılır)."""
    whole = clean(keyed(Image.open(D / f'{name}.png')), 200)
    H, W = whole.shape[:2]
    lab, n = ndimage.label(ndimage.binary_dilation(whole[..., 3] > 40, iterations=3))
    cells = {}
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        c = min(cols - 1, int(xs.mean() * cols / W)) + cols * min(rows - 1, int(ys.mean() * rows / H))
        part = cells.setdefault(c, np.zeros_like(whole))
        part[lab == i] = whole[lab == i]
    assert sorted(cells) == list(range(cols * rows)), (name, sorted(cells))
    return cells


# Boyalı saha eşyaları.
for sheet, cols, rows, names in (('hazards', 3, 1, ['cone', 'puddle', 'glass']), ('hazards2', 3, 2, ['stone', 'bottle', 'rake', 'bike', 'goal', 'sandbag']), ('hazards3', 2, 1, ['puddle', 'glass'])):  # son tur öncekinin üstüne yazar
    if not (D / f'{sheet}.png').exists():
        continue
    for i, a in parts(sheet, cols, rows).items():
        x0, y0, x1, y1 = bbox(a)
        im = Image.fromarray(a[y0:y1, x0:x1], 'RGBA')
        im.thumbnail((384, 384), Image.LANCZOS)
        save(im, f'{names[i]}.webp', f'{sheet}.png')

# Kaleci sayfaları: iki 4×2 sayfa (dalışlar, yerdeki duruşlar) → 1024×1024 atlas, 16 poz. Hepsi aynı ölçekte: ölçek hazır duruştan.
for kid in 'ac':
    if not (D / f'gkdive_{kid}.png').exists():
        continue
    cells = [c for name in ('gkdive', 'gkdown') for _, c in sorted(parts(f'{name}_{kid}', 4, 2).items())]
    bx = bbox(cells[0])
    s = 172 / (bx[3] - bx[1])  # diz bükük duruş, ayakta boydan (200) kısadır
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    for i, a in enumerate(cells):
        x0, y0, x1, y1 = bbox(a)
        part = Image.fromarray(a[y0:y1, x0:x1], 'RGBA')
        k = min(s, 252 / part.width, 250 / part.height)
        part = part.resize((max(1, round(part.width * k)), max(1, round(part.height * k))), Image.LANCZOS)
        cell = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
        cell.paste(part, (128 - part.width // 2, max(1, 246 - part.height)))
        atlas.paste(cell, ((i % 4) * 256, (i // 4) * 256))
    save(atlas, f'gk_{kid}.webp', f'gkdive_{kid}.png', 90)

if (D / 'far_v2.png').exists():
    for n, w in (('far', 2048), ('cafe', 1024)) if not (D / 'far_low.png').exists() else (('cafe', 1024),):
        a = clean(keyed(Image.open(D / ('far_v2.png' if n == 'far' else f'{n}.png'))), 200)
        x0, y0, x1, y1 = bbox(a)
        part = a[y0:y1, x0:x1].copy()
        if n == 'far':
            ramp = np.clip(np.minimum(np.arange(part.shape[1]), np.arange(part.shape[1])[::-1]) / 50.0, 0, 1)
            part[..., 3] = (part[..., 3] * ramp).astype('uint8')
        im = Image.fromarray(part, 'RGBA')
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        save(im, f'{n}.webp', 'far_v2.png' if n == 'far' else f'{n}.png', 84)
if (D / 'props2.png').exists():
    for i, a in grid('props2.png', 3, 3, 4):
        x0, y0, x1, y1 = bbox(a)
        im = Image.fromarray(a[y0:y1, x0:x1], 'RGBA')
        im.thumbnail((512, 512), Image.LANCZOS)
        save(im, ['tree-d', 'cypress', 'willow', 'pole', 'wall', 'fountain', 'tallgrass', 'fans', 'fig'][i] + '.webp', 'props2.png')

NAMES = ['tree-a', 'tree-b', 'tree-c', 'hedge', 'bench', 'rug', 'car', 'bags', 'branch']
if (D / 'props.png').exists():
    for i, a in grid('props.png', 3, 3, 4):
        x0, y0, x1, y1 = bbox(a)
        im = Image.fromarray(a[y0:y1, x0:x1], 'RGBA')
        im.thumbnail((512, 512), Image.LANCZOS)
        save(im, f'{NAMES[i]}.webp', 'props.png')

for n in ('street_l', 'street_r'):
    if (D / f'{n}.png').exists():
        a = clean(keyed(Image.open(D / ('far_v2.png' if n == 'far' else f'{n}.png'))), 200)
        x0, y0, x1, y1 = bbox(a)
        if n == 'street_l':  # alttaki asfalt atılır: iki şerit aynı kaldırımda biter
            y1 = round(a.shape[0] * 828 / 887)
        part = a[y0:y1, x0:x1].copy()
        ramp = np.clip(np.minimum(np.arange(part.shape[1]), np.arange(part.shape[1])[::-1]) / 40.0, 0, 1)
        part[..., 3] = (part[..., 3] * ramp).astype('uint8')
        im = Image.fromarray(part, 'RGBA')
        im = im.resize((1536, round(im.height * 1536 / im.width)), Image.LANCZOS)
        save(im, f'{n}.webp', 'far_v2.png' if n == 'far' else f'{n}.png', 84)

for n, w in (('sky', 1536), ('title', 1536)):
    if (D / f'{n}.png').exists():
        im = Image.open(D / f'{n}.png').convert('RGB')
        save(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS), f'{n}.webp', f'{n}.png', 82)

if (D / 'grass.png').exists():
    a = np.asarray(Image.open(D / 'grass.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float)
    # Kenarlar kendi üzerine yarım kaydırılmış kopyayla karıştırılır: döşeme izi kalmaz.
    b = np.roll(a, (512, 512), (0, 1))
    y, x = np.mgrid[0:1024, 0:1024]
    k = np.clip(np.minimum(np.minimum(x, 1023 - x), np.minimum(y, 1023 - y)) / 160.0, 0, 1)[..., None]
    save(Image.fromarray((a * k + b * (1 - k)).clip(0, 255).astype('uint8')), 'grass.webp', 'grass.png', 82)

for f in ('display.woff2', 'display-latin-ext.woff2'):
    assets.append({'path': 'font/' + f, 'kind': 'font', 'source': {'kind': 'reuse', 'url': 'https://fontsource.org/fonts/atkinson-hyperlegible-next/about',
                   'author': 'Braille Institute of America', 'license': 'OFL-1.1', 'licenseFile': 'font/OFL.txt', 'at': '2026-12-14', 'sha256': sha(A / 'font' / f)}})
# elle eklenen girdiler (yazı tipleri) korunur
old = json.loads((A / 'manifest.json').read_text(encoding='utf-8'))['assets']
assets += [x for x in old if x['path'].startswith('font/') and x['path'] not in {y['path'] for y in assets}]
(A / 'manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
