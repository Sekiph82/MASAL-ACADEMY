"""Macenta zeminli sayfaları ızgaraya göre keser, WebP yapar, varlık manifestini yazar. Kullanım: python art/cut.py"""
from pathlib import Path
import hashlib, json
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; D = root / 'art/drafts'; A = root / 'game/assets'; out = A / 'img'; out.mkdir(parents=True, exist_ok=True)
SHEETS = {'fruits.png': (4, 2, 220, [f'fruit-{i}' for i in range(8)]),
          'people.png': (4, 2, 330, ['grocer-idle', 'grocer-happy', 'grocer-think', None, 'customer-0', 'customer-1', 'customer-2', 'customer-3'])}
FULL = {'market.png': ('market', 1600), 'cover.png': ('cover', 960)}
assets = []
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
def add(name, src, kind):
    assets.append({'path': f'img/{name}', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)', 'license': 'project-original', 'at': '2026-12-24', 'sha256': sha(out / name), 'draft': f'art/drafts/{src}', 'draftSha256': sha(D / src)}})
for sheet, (cols, rows, size, names) in SHEETS.items():
    a = np.asarray(Image.open(D / sheet).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:, :6].reshape(-1, 3)]), 0)
    mag = np.clip((np.minimum(r, b) - g) / (min(key[0], key[2]) - key[1]), 0, 1); alpha = np.clip((0.72 - mag) / 0.5, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (alpha < 1); rgb = np.stack([r - spill, g, b - spill], -1)
    lab, n = ndimage.label(alpha > .4); H, W = alpha.shape
    com = ndimage.center_of_mass(alpha > .4, lab, range(1, n + 1)); sizes = ndimage.sum(alpha > .4, lab, range(1, n + 1))
    owner = np.zeros(n + 1, int)
    for i, ((y, x), s) in enumerate(zip(com, sizes), 1): owner[i] = 0 if s < 60 else int(y * rows // H) * cols + int(x * cols // W) + 1
    who = ndimage.grey_dilation(owner[lab], size=3)
    for k, name in enumerate(names, 1):
        if not name: continue
        im = Image.fromarray(np.dstack([rgb, alpha * 255 * (who == k)]).clip(0, 255).astype('uint8'), 'RGBA')
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.thumbnail((size, size), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=5); add(f'{name}.webp', sheet, 'sprite'); print(name, im.size)
for src, (name, w) in FULL.items():
    if not (D / src).exists(): print('yok', src); continue
    im = Image.open(D / src).convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out / f'{name}.webp', quality=82, method=5); add(f'{name}.webp', src, 'background'); print(name, im.size)
for f in ['display.woff2', 'display-latin-ext.woff2']:
    assets.append({'path': 'font/' + f, 'kind': 'font', 'source': {'kind': 'reuse', 'url': 'https://fontsource.org/fonts/atkinson-hyperlegible-next/about', 'author': 'Braille Institute of America', 'license': 'OFL-1.1', 'licenseFile': 'font/OFL.txt', 'at': '2026-12-14', 'sha256': sha(A / 'font' / f)}})
assets.append({'path': 'engine/phaser.min.js', 'kind': 'engine', 'source': {'kind': 'reuse', 'url': 'https://registry.npmjs.org/phaser/-/phaser-4.3.0.tgz', 'author': 'Richard Davey, Phaser Studio Inc.', 'license': 'MIT', 'licenseFile': 'engine/LICENSE.md', 'at': '2026-12-24', 'version': '4.3.0', 'npmIntegrity': 'sha512-3/VFxWdV8JAS2CFrvYkvnzVb893g4fKEhFaSpcYCJZ58vxDFYrdVi8/q8dVrI0+bvYON4emLxDf2s0uirufBgQ==', 'sha256': sha(A / 'engine/phaser.min.js')}})
assets.append({'path': '../sahne.js', 'kind': 'code', 'source': {'kind': 'adapted', 'url': 'https://github.com/phaserjs/examples', 'commit': '2053b039d78d13e71168b3be589287e5631adfe7', 'author': 'Phaser Studio Inc.', 'license': 'MIT', 'licenseFile': 'engine/EXAMPLES-NOTICE.md', 'at': '2026-12-24', 'sha256': hashlib.sha256((root / 'game/sahne.js').read_bytes().replace(b'\r\n', b'\n')).hexdigest()}})
(A / 'manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
