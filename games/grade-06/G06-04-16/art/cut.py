# Magenta zeminli sayfaları parçalar: python -I art/cut.py  → game/art/*.webp
import os
from PIL import Image, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'drafts', 'imagegen-1231'); out = os.path.join(here, '..', 'game', 'art'); os.makedirs(out, exist_ok=True)
def key(im):
    im = im.convert('RGBA'); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            m = min(r, b) - g          # magentalık
            if m > 90: px[x, y] = (r, g, b, 0) if m > 150 else (int(r * .7), g, int(b * .6), int(255 * (150 - m) / 60))
            elif m > 30 and r > 120 and b > 120: px[x, y] = (g + (r - g) // 3, g, g + (b - g) // 3, a)  # kenar taşması
    return im
def cut(name, cols, rows, names, size, cells=None):
    im = key(Image.open(os.path.join(src, name))); W, H = im.size
    if name == 'people-sheet.png': im.paste((28, 26, 24, 255), (1266, 308, 1288, 314))  # fotoğraf makinesindeki marka benzeri yazı kapatılır
    for i, n in enumerate(names):
        cx, cy = i % cols, i // cols
        box = cells[i] if cells else (cx * W // cols, cy * H // rows, (cx + 1) * W // cols, (cy + 1) * H // rows)
        part = im.crop(box); part = part.crop(part.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
        part.thumbnail((size, size), Image.LANCZOS); part.save(os.path.join(out, n + '.webp'), quality=90)
        print(n, part.size)
cut('map-sprites.png', 4, 2, ['map_nest', 'map_oak', 'map_tree', 'map_bush', 'map_log', 'map_branch', 'map_shrooms', 'map_rose'], 320, [(20, 30, 440, 490), (448, 70, 800, 480), (870, 60, 1118, 480), (1125, 190, 1515, 480), (20, 695, 412, 860), (422, 685, 780, 845), (792, 648, 1128, 898), (1150, 560, 1530, 945)])
cut('people-sheet.png', 3, 1, ['hiker', 'angler', 'photographer'], 640)
