"""Sprite çizelgelerini keser (eflatun zemin saydam olur), arka planları küçültür, varlık manifestini yazar. python art/cut.py"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

R = Path(__file__).parent
OUT = R.parent / 'game/assets'
D = R / 'drafts'
NAMES = {
    'cast1': ['basil', 'basil-dry', 'basil-wet', 'nermin', 'dede', 'dede-sit', 'dede-fall', 'elif', 'sevda', 'sevda-walk', 'cemal', 'efe'],
    'props1': ['prop-trough-empty', 'prop-trough-half', 'prop-trough-full', 'prop-post', 'prop-post-has', 'prop-hive'],
    'props2': ['prop-cradle', 'prop-washer', 'prop-door-shut', 'prop-door-open', 'prop-shelf', 'prop-shelter'],
    'props3': ['prop-glass', 'prop-pole', 'prop-pedestal'],
    'props4': ['prop-gate-shut', 'prop-gate-open', 'prop-coop', 'prop-puddle', 'prop-stairs', 'prop-radio', 'prop-tvset', 'prop-book', 'prop-line', 'prop-wind', 'prop-tank-full', 'prop-tank-low'],
    'props5': ['prop-crate-ok', 'prop-crate-bad', 'prop-leaves', 'prop-crow', 'prop-ambulance', 'prop-ourcar', 'prop-boar', 'prop-vase', 'prop-path'],
    'props6': ['prop-aquarium', 'prop-oven', 'prop-cupboard', 'prop-cupboard-open', 'prop-bicycle', 'prop-case', 'prop-window', 'prop-window-broken'],
    'stalls': ['stall-saglik', 'stall-egitim', 'stall-uretim', 'stall-ulasim', 'stall-iletisim', 'stall-eglence'],
    'emblems': ['em-saglik', 'em-egitim', 'em-uretim', 'em-eglence', 'em-iletisim', 'em-giyilebilir', 'em-artirilmis', 'em-sanal', 'em-yz', 'em-bulut'],
    'cast2': ['bin', 'bin-full', 'bus', 'truck', 'skeleton', 'dino', 'cow', 'hatice', 'vet', 'cat', 'guide', 'bench'],
}
entries, sizes = [], {}

def add(path, src, note=None):
    e = {'path': path, 'kind': 'image', 'source': {'kind': 'generated', 'tool': 'codex-imagegen (ChatGPT oturumlu Codex CLI)', 'draft': f'art/drafts/{src}.png', 'license': 'LicenseRef-Codex-ImageGen', 'sha256': hashlib.sha256((OUT / path).read_bytes()).hexdigest(), 'at': '2026-12-30' if src in ('props4', 'props5', 'props6') else '2026-12-27' if src.startswith('props') else '2026-12-26'}}
    entries.append(e)

for sheet, names in NAMES.items():
    a = np.array(Image.open(D / f'{sheet}.png').convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.minimum(r, b) - g  # eflatun baskınlığı
    alpha = np.clip((150 - key) * 255 / 110, 0, 255)
    alpha[key < 40] = 255
    spill = np.clip(key, 0, None) * (alpha < 255)
    rgba = np.dstack([np.clip(r - spill, 0, 255), g, np.clip(b - spill, 0, 255), alpha]).astype(np.uint8)
    lab, n = ndimage.label(alpha > 40, structure=np.ones((3, 3)))
    cols, rows = {'emblems': (5, 2), 'stalls': (3, 2), 'props1': (3, 2), 'props2': (3, 2), 'props3': (3, 1), 'props5': (3, 3), 'props6': (4, 2)}.get(sheet, (4, 3))
    H, W = alpha.shape
    cells = {}
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl is None or (lab[sl] == i).sum() < 40:
            continue
        cy, cx = ndimage.center_of_mass(lab[sl] == i)
        col, row = int((cx + sl[1].start) // (W / cols)), int((cy + sl[0].start) // (H / rows))
        cells.setdefault(row * cols + col, []).append((i, sl))
    for idx, name in enumerate(names):
        parts = cells[idx]
        y0, y1 = min(s[0].start for _, s in parts), max(s[0].stop for _, s in parts)
        x0, x1 = min(s[1].start for _, s in parts), max(s[1].stop for _, s in parts)
        keep = np.isin(lab[y0:y1, x0:x1], [i for i, _ in parts])
        keep = ndimage.binary_dilation(keep, iterations=2)
        cut = rgba[y0:y1, x0:x1].copy()
        cut[..., 3] = np.where(keep, cut[..., 3], 0)
        Image.fromarray(cut).save(OUT / f'{name}.webp', quality=90, method=6)
        sizes[name] = [x1 - x0, y1 - y0]
        add(f'{name}.webp', sheet)

# Boş depo: az sulu depodan; mavi su pikselleri, aynı sütunda suyun hemen üstündeki cam rengiyle değiştirilir.
low = np.array(Image.open(OUT / 'prop-tank-low.webp').convert('RGBA')).astype(int)
h0, w0 = low.shape[:2]
blue = (low[..., 2] - low[..., 0] > 70) & (low[..., 3] > 0)
blue[:h0 // 2] = False
for x in range(w0):
    ys = np.where(blue[:, x])[0]
    if len(ys):
        top = ys.min() - 5
        low[ys.min() - 2:ys.max() + 1, x, :3] = low[top, x, :3]
Image.fromarray(low.astype(np.uint8)).save(OUT / 'prop-tank-empty.webp', quality=90, method=6)
add('prop-tank-empty.webp', 'props4')

# Bitmiş buluş resimleri: 4x2 kare; beyaz aralıklar kesilir.
cards = Image.open(D / 'devcards.png').convert('RGB')
cw, ch = cards.width / 4, cards.height / 2
for i, name in enumerate(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']):
    x, y = (i % 4) * cw, (i // 4) * ch
    cards.crop((int(x + 12), int(y + 12), int(x + cw - 12), int(y + ch - 18))).resize((384, int(384 * (ch - 30) / (cw - 24)))).save(OUT / f'dev-{name}.webp', quality=84, method=6)
    add(f'dev-{name}.webp', 'devcards')

for src in sorted(D.glob('bg-*.png')):
    Image.open(src).convert('RGB').resize((1280, 853)).save(OUT / f'{src.stem}.webp', quality=82, method=6)
    add(f'{src.stem}.webp', src.stem)

keep_assets = []
mf = OUT / 'manifest.json'
old = json.loads(mf.read_text(encoding='utf-8'))['assets'] if mf.exists() else []
keep_assets = [a for a in old if a['path'].startswith(('style-flat-vector/', 'three/', 'audio/'))]
mf.write_text(json.dumps({'version': 1, 'assets': keep_assets + entries}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(sizes)
