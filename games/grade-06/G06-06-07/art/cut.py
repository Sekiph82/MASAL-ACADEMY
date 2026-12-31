# Taslakları keser -> game/assets/*.webp (kullanım: python cut.py)
import os, numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'game', 'assets'); D = os.path.join(HERE, 'drafts')

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g
    alpha = np.clip((150 - m) / 90, 0, 1)
    spill = np.clip(m - 30, 0, None) * ((alpha < 0.999) | (b > r * 0.85))
    return np.dstack([r - spill, g, b - spill, alpha * 255]).clip(0, 255).astype(np.uint8)

def sheet(name, rows, size, same=True):
    """rows: her satırdaki adlar. En büyük parçalar adayları olur, küçükler en yakınına katılır."""
    arr = key(Image.open(os.path.join(D, name))); H, W = arr.shape[:2]
    lab, n = ndimage.label(ndimage.binary_dilation(arr[..., 3] > 40, iterations=3))
    objs = [(i, sl) for i, sl in enumerate(ndimage.find_objects(lab), 1) if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) > 60]
    cen = lambda sl: ((sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2)
    cells = {}
    for ri, names in enumerate(rows):
        row = [o for o in objs if min(len(rows) - 1, int(cen(o[1])[1] * len(rows) / H)) == ri]
        area = lambda o: int((lab[o[1]] == o[0]).sum())
        main = sorted(sorted(row, key=area, reverse=True)[:len(names)], key=lambda o: cen(o[1])[0])
        assert len(main) == len(names), (name, ri, len(main))
        for nm, o in zip(names, main): cells[nm] = [o[0]]
        ids = {o[0] for o in main}
        for i, sl in row:
            if i in ids: continue
            x = cen(sl)[0]
            j = min(range(len(main)), key=lambda k: max(main[k][1][1].start - x, x - main[k][1][1].stop, 0))
            cells[names[j]].append(i)
    crops = {}
    for nm, ids in cells.items():
        mask = np.isin(lab, ids); a = arr.copy(); a[..., 3] = np.where(mask, a[..., 3], 0)
        c = Image.fromarray(a, 'RGBA'); crops[nm] = c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    tall = max(c.height for c in crops.values())
    for nm, c in crops.items():
        if same:  # aynı boy tuvali, ayaklar altta: pozlar aynı ölçekte kalır
            canvas = Image.new('RGBA', (c.width, tall)); canvas.paste(c, (0, tall - c.height)); c = canvas; s = size / tall
        else:
            s = size / max(c.size)
        c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS).save(os.path.join(OUT, nm + '.webp'), quality=88, method=6)

def bg(name):
    Image.open(os.path.join(D, name + '.png')).convert('RGB').resize((1536, 1024), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), quality=80, method=6)

for n in ['bg-street', 'bg-yard', 'bg-rain', 'bg-square']: bg(n)
sheet('child.png', [['kid-dur', 'kid-yuru', 'kid-uzat', 'kid-mutlu']], 520)
sheet('elders.png', [['dede-bak', 'dede-kirgin', 'dede-mutlu', 'nermin-selam', 'nermin-bak']], 520)
sheet('deniz.png', [['deniz-uzgun', 'deniz-utanmis', 'deniz-mutlu', 'deniz-top']], 520)
sheet('animals.png', [['kedi-islak', 'kedi-kuru', 'anne-kedi'], ['fidan-kuru', 'fidan-yatik', 'fidan-iyi']], 460, same=False)
sheet('items.png', [['i-torba', 'i-araba', 'i-su', 'i-kutu', 'i-top'], ['i-simit', 'i-kova', 'i-kazik', 'i-cit', 'i-kase']], 240, same=False)
if os.path.exists(os.path.join(D, 'props.png')): sheet('props.png', [['i-elma', 'i-kap', 'i-ip', 'i-iz']], 300, same=False)
print(sorted(os.listdir(OUT)))
