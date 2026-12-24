"""Malzeme çizelgelerini keser: art/drafts/items-{a,b}.png -> game/assets/items/*.webp (512x300), title.png -> title.webp"""
from pathlib import Path
from PIL import Image, ImageChops
R = Path(__file__).parent; OUT = R.parent / 'game/assets/items'; OUT.mkdir(parents=True, exist_ok=True)
NAMES = {'a': ['bakir', 'kasik', 'kalem', 'cetvel', 'tahta', 'cam', 'kablo', 'silgi', 'anahtar'], 'b': ['tuzlu', 'saf', 'folyo', 'ip', 'seramik', 'cubukX', 'kasikX', 'kagit', None]}
FIX = {'tuzlu': (231, 195), 'saf': (766, 195)}
for s, names in NAMES.items():
    im = Image.open(R / f'drafts/items-{s}.png').convert('RGB'); w, h = im.width // 3, im.height // 3
    for i, n in enumerate(names):
        if not n: continue
        x, y = (i % 3) * w, (i // 3) * h; cell = im.crop((x, y, x + w, y + h))
        bg = Image.new('RGB', cell.size, cell.getpixel((6, 6))); d = ImageChops.difference(cell, bg).convert('L').point(lambda v: 255 if v > 60 else 0)
        b = d.getbbox(); c = FIX.get(n) or (x + (b[0] + b[2]) // 2, y + (b[1] + b[3]) // 2)
        l = min(max(c[0] - 256, 0), im.width - 512); t = min(max(c[1] - 150, 0), im.height - 300)
        im.crop((l, t, l + 512, t + 300)).save(OUT / f'{n}.webp', quality=84, method=6)
Image.open(R / 'drafts/title.png').convert('RGB').save(R.parent / 'game/assets/title.webp', quality=84, method=6)
