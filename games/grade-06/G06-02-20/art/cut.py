# art/source/people_*.png (4x2, magenta zemin) -> game/assets/<ad>-{ok,no}.webp (saydam portre).
from pathlib import Path
from PIL import Image
here = Path(__file__).parent
out = here.parent / 'game' / 'assets'
SHEETS = {'people_a.png': ['muhtar', 'fatma', 'elif', 'kemal'], 'people_b.png': ['selin', 'cem', 'hasan', 'cat']}

def key(im):
    im = im.convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            m = min(r, b) - g  # magenta baskınlığı
            if m > 110 and r > 160 and b > 160:
                px[x, y] = (r, g, b, 0)
            elif m > 40 and r > 120 and b > 120:
                alpha = int(255 * (110 - m) / 70)
                px[x, y] = (min(r, g + 40), g, min(b, g + 30), max(0, min(255, alpha)))
    return im

for sheet, names in (SHEETS.items() if __name__ == '__main__' else []):
    im = key(Image.open(here / 'source' / sheet))
    cw, ch = im.width / 4, im.height / 2
    for c, name in enumerate(names):
        for r, mood in enumerate(['ok', 'no']):
            cell = im.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
            cell = cell.crop(cell.getbbox())
            side = max(cell.size)
            sq = Image.new('RGBA', (side, side))
            sq.paste(cell, ((side - cell.width) // 2, side - cell.height))
            sq.resize((300, 300), Image.LANCZOS).save(out / f'{name}-{mood}.webp', quality=86)
if __name__ == '__main__':
    print('ok')
