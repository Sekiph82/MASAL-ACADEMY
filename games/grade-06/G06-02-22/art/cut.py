"""Malzeme çizelgelerini keser: art/drafts/items-{a,b,c}.png -> game/assets/items/*.webp (512x300), title.png -> title.webp"""
import sys
from pathlib import Path
from PIL import Image, ImageChops
R = Path(__file__).parent; OUT = R.parent / 'game/assets/items'; OUT.mkdir(parents=True, exist_ok=True)
NAMES = {'a': ['bakir', 'kasik', 'kalem', 'cetvel', 'tahta', 'cam', 'kablo', 'silgi', 'anahtar'], 'b': ['tuzlu', 'saf', 'folyo', 'ip', 'seramik', 'cubukX', 'kasikX', 'kagit', None], 'c': ['seker', 'yag', 'bez', 'islakBez', 'fis', 'atas', 'kasikSap', 'lastik', 'civi']}
FIX = {'tuzlu': (231, 195), 'saf': (766, 195), 'seker': (240, 165), 'yag': (765, 180)}
for s, names in [x for x in NAMES.items() if x[0] in (sys.argv[1:] or 'abc')]:
    im = Image.open(R / f'drafts/items-{s}.png').convert('RGB'); w, h = im.width // 3, im.height // 3
    for i, n in enumerate(names):
        if not n: continue
        x, y = (i % 3) * w, (i // 3) * h; cell = im.crop((x, y, x + w, y + h))
        bg = Image.new('RGB', cell.size, cell.getpixel((6, 6))); d = ImageChops.difference(cell, bg).convert('L').point(lambda v: 255 if v > 60 else 0)
        b = d.getbbox(); c = FIX.get(n) or (x + (b[0] + b[2]) // 2, y + (b[1] + b[3]) // 2)
        l, t = c[0] - 256, c[1] - 150
        if s == 'c':  # kenar hücreleri: taşan kısım zemin rengiyle doldurulur, eşya ortada kalır
            out = Image.new('RGB', (512, 300), bg.getpixel((0, 0))); out.paste(im.crop((max(l, 0), max(t, 0), min(l + 512, im.width), min(t + 300, im.height))), (max(-l, 0), max(-t, 0)))
        else:
            l = min(max(l, 0), im.width - 512); t = min(max(t, 0), im.height - 300); out = im.crop((l, t, l + 512, t + 300))
        if n == 'fis':  # metal bölüm uzatılır: iki dokunma noktası beyaz yalıtkan halkanın aynı yanında kalır
            cuts, to = [0, .094, .498, .680, .945, 1], [0, .060, .365, .715, .960, 1]; long = Image.new('RGB', out.size)
            for k in range(5):
                long.paste(out.crop((round(cuts[k] * 512), 0, round(cuts[k + 1] * 512), 300)).resize((round(to[k + 1] * 512) - round(to[k] * 512), 300), Image.LANCZOS), (round(to[k] * 512), 0))
            out = long
        out.save(OUT / f'{n}.webp', quality=84, method=6)
if not sys.argv[1:]:
    Image.open(R / 'drafts/title.png').convert('RGB').save(R.parent / 'game/assets/title.webp', quality=84, method=6)
