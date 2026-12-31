"""Magenta zeminli sayfaları keser → game/assets/art/*.png. Kullanım: python art/cut.py (oyun klasöründen)."""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
DRAFT, OUT = ROOT / 'art' / 'drafts', ROOT / 'game' / 'assets' / 'art'
SHEETS = {
    'props.png': (3, 2, ['base', 'lamp_off', 'lamp_on', 'wall', 'crates', 'catnap'], 256),
    'places.png': (4, 2, ['firin_dark', 'saat_dark', 'tekne_dark', 'kediler_dark', 'firin_lit', 'saat_lit', 'tekne_lit', 'kediler_lit'], 256),
    'figures.png': (4, 1, ['fig_lodos', 'fig_reis', 'fig_cat', 'fig_leap'], 384),
    'things.png': (4, 2, ['obj_sign', 'obj_watch', 'obj_granny', 'obj_walker', 'obj_shop', 'obj_boat', 'obj_torch', 'obj_basket'], 320),
    'cast.png': (4, 2, ['lodos_smile', 'lodos_think', 'lodos_joy', 'lodos_puzzled', 'reis_smile', 'reis_surprised', 'cat_smug', 'cat_startled'], 256),
}

def key(im):
    im = im.convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            m = min(r, b) - g  # magentalık
            if m > 150:
                px[x, y] = (0, 0, 0, 0)
            elif m > 40:
                alpha = int(255 * (150 - m) / 110)
                px[x, y] = (max(0, r - m), g, max(0, b - m), alpha)
    return im

for sheet, (cols, rows, names, size) in SHEETS.items():
    if not (DRAFT / sheet).exists():
        print('yok', sheet)
        continue
    im = Image.open(DRAFT / sheet)
    cw, ch = im.width // cols, im.height // rows
    for i, name in enumerate(names):
        cell = key(im.crop((i % cols * cw, i // cols * ch, (i % cols + 1) * cw, (i // cols + 1) * ch)))
        box = cell.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        cell = cell.crop(box)
        side = max(cell.size)
        sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        sq.paste(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
        sq.resize((size, size), Image.LANCZOS).save(OUT / f'{name}.png', optimize=True)
        print(name, box, (cw, ch))

for name in ['boathouse', 'tower', 'market', 'workshop', 'lane', 'bridge', 'clockyard', 'cellar', 'engine', 'roof', 'archive', 'glassworks', 'smokehouse', 'pond', 'gate', 'street', 'garden', 'library', 'attic']:
    if (DRAFT / f'{name}.png').exists():
        Image.open(DRAFT / f'{name}.png').convert('RGB').save(OUT / f'{name}.jpg', quality=84)
        print(name, 'jpg')
    else:
        print('yok', name)
