"""Çalgıcı sayfalarını keser (yeşil zemin saydamlaşır), sahneleri küçültür, varlık manifestini yazar. python art/cut.py"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).parent
D, OUT = R / 'drafts', R.parent / 'game/assets'
BASE = ['kos', 'nakkare', 'zurna', 'davul', 'zil', 'trompet', 'tuba', 'trampet']
SHEETS = {
    'players': BASE,
    'mehter': ['mehter-' + n for n in BASE],
    'bando': ['bando-' + n for n in BASE],
    'halk': ['baglama', 'cura', 'kaval', 'kemence', 'kabak', 'def', 'darbuka', 'ud'],
    'sanat': ['kanun', 'keman', 'tambur', 'klarnet', 'ney', 'rebap', 'bendir', 'kudum'],
    'singers': ['soyleyici-tasavvuf', 'soyleyici-tasavvuf2', 'soyleyici-halk', 'soyleyici-halk2', 'soyleyici-sanat', 'soyleyici-sanat2', 'soyleyici-tasavvuf3', 'soyleyici-tasavvuf4'],
    'modern': ['soyleyici', 'gitar', 'bateri', 'kontrbas', 'saksofon', 'klavye', 'dans1', 'dans2'],
}
SCENES = ['square', 'koy', 'avlu', 'fasil', 'arsiv', 'sahne']


def keyed(img):
    a = np.array(img.convert('RGBA')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.maximum(r, b)
    key = g - m  # yeşil baskınlığı
    edge = key > 20
    a[..., 1] = np.where(edge, m, g)
    a[..., 3] = np.where(edge, np.clip((90 - key) * 255 // 70, 0, 255), 255)
    a[key > 90] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def emptiest(alpha, lo, hi, vertical=False):
    """lo..hi arasında en boş satır (ya da sütun)."""
    weight = np.asarray(alpha, dtype=np.int64).sum(axis=0 if vertical else 1)
    return lo + int(weight[lo:hi].argmin())


files = []
for sheet_name, names in SHEETS.items():
    sheet = keyed(Image.open(D / f'{sheet_name}.png'))
    alpha = sheet.getchannel('A')
    split = emptiest(alpha, int(sheet.height * .42), int(sheet.height * .58))
    w = sheet.width // 4
    for row, (top, bottom) in enumerate([(0, split), (split, sheet.height)]):
        half = alpha.crop((0, top, sheet.width, bottom))
        # Sütun sınırı: beklenen yerin çevresindeki en boş sütun (geniş çalgılar kesilmesin).
        cuts = [0] + [emptiest(half, k * w - w // 4, k * w + w // 4, True) for k in (1, 2, 3)] + [sheet.width]
        for col in range(4):
            name = names[row * 4 + col]
            cell = sheet.crop((cuts[col], top, cuts[col + 1], bottom))
            cell = cell.crop(cell.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
            cell.thumbnail((360, 440))
            cell.save(OUT / f'player-{name}.webp', quality=86, method=4)
            files.append((f'player-{name}.webp', sheet_name))
for name in SCENES:
    Image.open(D / f'{name}.png').convert('RGB').resize((1600, 900), Image.LANCZOS).save(OUT / f'{name}.webp', quality=80, method=4)
    files.append((f'{name}.webp', name))

man = OUT / 'manifest.json'
old = json.loads(man.read_text(encoding='utf-8'))
assets = [a for a in old['assets'] if a['path'].startswith('style-flat-vector/')]
for path, draft in files:
    assets.append({'path': path, 'kind': 'image', 'source': {'kind': 'generated', 'tool': 'codex-imagegen (ChatGPT oturumlu Codex CLI)', 'draft': f'art/drafts/{draft}.png', 'license': 'LicenseRef-Codex-ImageGen', 'sha256': hashlib.sha256((OUT / path).read_bytes()).hexdigest(), 'at': '2026-12-31'}})
man.write_text(json.dumps({'version': old['version'], 'assets': assets}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(len(files))
