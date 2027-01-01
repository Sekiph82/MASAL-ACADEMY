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
    'surfaces.png': (4, 3, ['sf_metal', 'sf_water', 'sf_marble', 'sf_lacquer', 'sf_stoneP', 'sf_foilP', 'sf_brick', 'sf_paper', 'sf_foilC', 'sf_frost', 'sf_stoneR', 'sf_cloth'], 256),
    'suspects.png': (4, 2, ['sus_cirak', 'sus_camci', 'sus_saatci', 'sus_balikci', 'cirak_mirror', 'cirak_joy', 'reis_row', 'cat_push'], 320),
    'clues.png': (4, 3, [f'ic_{i}' for i in range(12)], 192),
    'clues2.png': (2, 1, ['ic_12', 'ic_13'], 192),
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

if (DRAFT / 'harbourmap.png').exists():
    Image.open(DRAFT / 'harbourmap.png').convert('RGB').save(OUT / 'harbourmap.jpg', quality=84)

for name in ['boathouse', 'tower', 'market', 'workshop', 'lane', 'bridge', 'clockyard', 'cellar', 'engine', 'roof', 'archive', 'glassworks', 'smokehouse', 'pond', 'gate', 'street', 'garden', 'library', 'attic']:
    if (DRAFT / f'{name}.png').exists():
        Image.open(DRAFT / f'{name}.png').convert('RGB').save(OUT / f'{name}.jpg', quality=84)
        print(name, 'jpg')
    else:
        print('yok', name)

# Uzun yüzeyler: 4 yatay şerit; en boy oranı korunur.
if (DRAFT / 'strips.png').exists():
    im = Image.open(DRAFT / 'strips.png')
    for i, name in enumerate(['st_foil', 'st_calm', 'st_wave', 'st_cork']):
        cell = key(im.crop((0, i * im.height // 4, im.width, (i + 1) * im.height // 4)))
        cell = cell.crop(cell.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
        if name == 'st_cork':  # tam boy: iz 15'te lekelerin düştüğü duvar
            cell.resize((1024, round(cell.height * 1024 / cell.width)), Image.LANCZOS).save(OUT / 'st_wall.png', optimize=True)
        if name == 'st_cork':  # kısa pano: iki uç yan yana (çerçeve korunur)
            end = int(cell.height * 1.2)
            board = Image.new('RGBA', (2 * end, cell.height), (0, 0, 0, 0))
            board.paste(cell.crop((0, 0, end, cell.height)), (0, 0))
            board.paste(cell.crop((cell.width - end, 0, cell.width, cell.height)), (end, 0))
            cell = board
        w = min(1024, cell.width)
        cell.resize((w, round(cell.height * w / cell.width)), Image.LANCZOS).save(OUT / f'{name}.png', optimize=True)
        print(name, cell.size)
