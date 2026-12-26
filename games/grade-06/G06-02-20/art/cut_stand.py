# art/source/stand_*.png (magenta zemin; sütunlar: bekliyor, sevinçli, üzgün) -> game/assets/stand-<kim>-<poz>.webp (320x480, ayaklar alt kenarda).
from pathlib import Path
from PIL import Image
from cut import key

here = Path(__file__).parent
out = here.parent / 'game' / 'assets'
SHEETS = {'stand_a.png': ['muhtar', 'fatma'], 'stand_b.png': ['elif', 'kemal'], 'stand_c.png': ['selin', 'cem'], 'stand_d.png': ['hasan']}
W, H = 320, 480

for sheet, names in SHEETS.items():
    src = here / 'source' / sheet
    if not src.exists():
        print('yok', sheet)
        continue
    im = key(Image.open(src))
    cw, ch = im.width / 3, im.height / len(names)
    for r, name in enumerate(names):
        cells = []
        for c in range(3):
            cell = im.crop((int(c * cw), int(r * ch), int((c + 1) * cw), int((r + 1) * ch)))
            cells.append(cell.crop(cell.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()))
        scale = min((H - 4) / max(c.height for c in cells), (W - 4) / max(c.width for c in cells))
        for cell, pose in zip(cells, ['wait', 'ok', 'no']):
            fig = cell.resize((round(cell.width * scale), round(cell.height * scale)), Image.LANCZOS)
            frame = Image.new('RGBA', (W, H))
            frame.paste(fig, ((W - fig.width) // 2, H - fig.height))
            frame.save(out / f'stand-{name}-{pose}.webp', quality=88)
    print('tamam', sheet)
