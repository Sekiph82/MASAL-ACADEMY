"""Codex ImageGen taslaklarını oyun varlığına çevirir ve kaynak manifestini yazar. Kullanım: python art/cut.py"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
D, OUT = root / 'art/drafts', root / 'assets/img'
OUT.mkdir(parents=True, exist_ok=True)
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assets = []


def note(name, src):
    assets.append({'path': f'img/{name}', 'kind': 'sprite', 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)',
                   'license': 'project-original', 'at': '2027-01-02', 'sha256': sha(OUT / name), 'draft': f'art/drafts/{src}', 'draftSha256': sha(D / src)}})


def keyed(im):
    a = np.asarray(im.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 215.0, 0, 1)
    alpha = np.clip((0.66 - mag) / 0.46, 0, 1)
    spill = np.clip(np.minimum(r, b) - g - 8, 0, None) * (mag > .08)
    return np.dstack([r - spill, g, b - spill, alpha * 255]).clip(0, 255).astype('uint8')


def bbox(a):
    ys, xs = np.where(a[..., 3] > 40)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def figures(src):
    """16 figür: ızgara yerine bağlı parçalarla kesilir (el ve ayaklar hücre sınırını aşabilir)."""
    whole = keyed(Image.open(D / src))
    H, W = whole.shape[:2]
    for i in range(5):  # bazı sayfalarda hücre çizgisi çizilmiş: çizgi kuşakları silinir
        x, y = round(i * (W - 1) / 4), round(i * (H - 1) / 4)
        for band in (whole[:, max(0, x - 5):x + 6], whole[max(0, y - 5):y + 6]):
            dark = (band[..., :3].max(axis=2) < 70) & (band[..., 3] > 60)
            if dark.mean() > 0.25:
                band[..., 3] = 0
    solid = whole[..., 3] > 40  # çizilmiş hücre çizgileri: uzun, ince ve koyu
    dark = solid & (whole[..., :3].max(axis=2) < 150)
    for long_, thin in (((1, 60), (9, 1)), ((60, 1), (1, 9))):
        line = ndimage.binary_opening(dark, np.ones(long_)) & ~ndimage.binary_opening(solid, np.ones(thin))
        whole[..., 3][ndimage.binary_dilation(line, np.ones(thin))] = 0
    lab, n = ndimage.label(ndimage.binary_dilation(whole[..., 3] > 90, iterations=2))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    cells = {}
    for i in range(1, n + 1):
        if size[i - 1] < 300:
            continue
        ys, xs = np.where(lab == i)
        c = min(3, int(xs.mean() * 4 / W)) + 4 * min(3, int(ys.mean() * 4 / H))
        part = cells.setdefault(c, np.zeros_like(whole))
        part[lab == i] = whole[lab == i]
    assert sorted(cells) == list(range(16)), (src, sorted(cells))
    return cells


def shirt(a):
    r, g, b, al = (a[..., k].astype(float) for k in range(4))
    return (al > 200) & (g > r * 1.5) & (b > r * 1.5) & (g > 60) & (np.abs(g - b) < 0.35 * g)


# 4×4 sayfa → 256 px hücreli atlas: ayak (128, 250), ayakta boy 190 px. Temel sayfanın ölçeği önden duruş karesinden;
# ek sayfalar (move, act) temel sayfayla aynı baş büyüklüğüne (saç+yüz genişliği yerine forma alanının karekökü) getirilir.
SHEETS = {'a': ('kid_a3.png', 'move_a2.png', 'act_a.png'), 'b': ('kid_b4.png', 'move_b.png', 'act_b.png'), 'c': ('kid_c2.png', 'move_c.png', 'act_c.png')}


def jersey(cells):
    return float(np.sqrt(np.median([shirt(cells[i]).sum() for i in range(16)])))


def atlas_of(cells, s, red, name, src):
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    for i in range(16):
        a = cells[i]
        x0, y0, x1, y1 = bbox(a)
        m = shirt(a)
        cx = np.where(m)[1].mean() if m.sum() > 100 else (x0 + x1) / 2
        part = a[y0:y1, x0:x1].copy()
        if red:  # rakip takım: turkuaz forma kırmızıya çevrilir
            m = shirt(part)
            m = ndimage.binary_dilation(m, iterations=1) & (part[..., 1] > part[..., 0] * 1.15) & (part[..., 2] > part[..., 0] * 1.15)
            v = part[..., 1:3].max(axis=2).astype(float)
            for k, f in enumerate((1.5, 0.35, 0.22)):
                part[..., k] = np.where(m, np.clip(v * f, 0, 255), part[..., k])
        img = Image.fromarray(part, 'RGBA')
        k = min(s, 252 / img.height, 252 / img.width)
        img = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
        left = min(max(round(128 - (cx - x0) * k), 1), 255 - img.width)
        cell = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
        cell.paste(img, (left, max(1, 250 - img.height)))
        atlas.paste(cell, ((i % 4) * 256, (i // 4) * 256))
    atlas.save(OUT / name, 'WEBP', quality=90, method=5)
    note(name, src)


for kid, (base, move, act_) in SHEETS.items():
    cells = figures(base)
    y0, y1 = bbox(cells[14])[1::2]
    s = 190 / (y1 - y0)
    atlas_of(cells, s, kid == 'c', f'kid_{kid}.webp', base)
    unit = jersey(cells) * s
    for tag, src in (('move', move), ('act', act_)):
        more = figures(src)
        atlas_of(more, unit / jersey(more), kid == 'c', f'{tag}_{kid}.webp', src)

im = Image.open(D / 'hall2.png').convert('RGB')
im.resize((2048, round(2048 * im.height / im.width)), Image.LANCZOS).save(OUT / 'hall.webp', 'WEBP', quality=82, method=5)
note('hall.webp', 'hall2.png')
for f in ('display.woff2', 'display-latin-ext.woff2', 'zero.woff2'):
    assets.append({'path': 'font/' + f, 'kind': 'font', 'source': {'kind': 'reuse', 'url': 'https://fontsource.org/fonts/atkinson-hyperlegible-next/about',
                   'author': 'Braille Institute of America', 'license': 'OFL-1.1', 'licenseFile': 'font/OFL.txt', 'at': '2026-12-14', 'sha256': sha(root / 'assets/font' / f)}})
(root / 'assets/manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print('tamam', len(assets))
