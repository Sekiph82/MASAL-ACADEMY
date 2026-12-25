"""Macenta zeminli sayfaları ızgaraya göre keser, WebP yapar, kaynak manifestini yazar. Kullanım: python art/cut.py"""
from pathlib import Path
import hashlib, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; D = root / 'art/drafts'; out = root / 'game/assets/img'; out.mkdir(parents=True, exist_ok=True)
SHEETS = {'worm.png': (4, 2, 200, ['head-calm', 'head-bite', 'head-chew', 'head-dizzy', 'head-back', 'head-joy', 'seg', 'tail']),
          'blots.png': (4, 2, 170, ['damla', 'leke', 'kivrik', 'pitir', 'damla-kuru', 'leke-kuru', 'kivrik-kuru', 'pitir-kuru']),
          'props.png': (3, 2, 200, ['lantern', 'inkwell', 'desk', 'candle', 'star', 'fern']),
          'friend.png': (1, 1, 220, ['baykus']),
          'dostlar.png': (4, 2, 200, ['sayfa-1', 'isilti-1', 'turna-1', 'tuy-1', 'sayfa-2', 'isilti-2', 'turna-2', 'tuy-2'])}
FULL = {'hall.png': ('hall', 1600), 'floor.png': ('floor', 512), 'books.png': ('books', 1400), 'cover.png': ('cover', 1280)}
assets = []
sha = lambda p: hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n') if p.suffix == '.js' else p.read_bytes()).hexdigest()
def add(name, src, kind):
    assets.append({'path': f'img/{name}', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)', 'license': 'project-original', 'at': '2026-12-25' if src == 'dostlar.png' or name.endswith('-kuru.webp') else '2026-12-24', 'sha256': sha(out / name), 'draft': f'art/drafts/{src}', 'draftSha256': sha(D / src)}})
for sheet, (cols, rows, size, names) in SHEETS.items():
    if not (D / sheet).exists(): print('yok', sheet); continue
    if all((out / f'{n}.webp').exists() and (out / f'{n}.webp').stat().st_mtime > (D / sheet).stat().st_mtime for n in names if n) and '--hepsi' not in sys.argv: # zaten güncel
        for n in filter(None, names): add(f'{n}.webp', sheet, 'sprite')
        continue
    a = np.asarray(Image.open(D / sheet).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), 0)
    mag = np.clip((np.minimum(r, b) - g) / (min(key[0], key[2]) - key[1]), 0, 1); alpha = np.clip((0.72 - mag) / 0.5, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (alpha < 1); rgb = np.stack([r - spill, g, b - spill], -1)
    lab, n = ndimage.label(ndimage.binary_dilation(alpha > .4, iterations=4)); H, W = alpha.shape; com = ndimage.center_of_mass(alpha > .4, lab, range(1, n + 1)); size_ = ndimage.sum(alpha > .4, lab, range(1, n + 1))
    owner = np.zeros(n + 1, int)
    for i, ((y, x), s) in enumerate(zip(com, size_), 1): owner[i] = 0 if s < 40 else int(y * rows // H) * cols + int(x * cols // W) + 1
    who = owner[lab]
    for k, name in enumerate(names, 1):
        if not name: continue
        if name == 'star': who = np.where((who == k) & (lab != 1 + max((i for i in range(n) if owner[i + 1] == k), key=lambda i: size_[i])), 0, who) # yıldızın yanındaki parıltı kırpma kutusunu büyütmesin
        im = Image.fromarray(np.dstack([rgb, alpha * 255 * (who == k)]).clip(0, 255).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').getbbox())
        if name.endswith('-kuru'): # kuruyan leke: taş grisi
            l = np.asarray(im.convert('L')).astype(float); l = 40 + (l - l.min()) / max(1, np.ptp(l)) * 175; im = Image.fromarray(np.dstack([l * .98, l * .99, l * 1.03, np.asarray(im)[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA')
        
        if sheet == 'dostlar.png': im = im.resize((round(im.width * size / 370), round(im.height * size / 370)), Image.LANCZOS) # iki duruş aynı ölçekte kalsın
        else: im.thumbnail((64, 64) if name == 'star' else (size, size), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=4); add(f'{name}.webp', sheet, 'sprite'); print(name, im.size)
for src, (name, w) in FULL.items():
    if not (D / src).exists(): print('yok', src); continue
    im = Image.open(D / src).convert('RGB')
    if name == 'floor': # kenarı komşusuyla harmanla: döşenince dikiş görünmesin
        x = np.asarray(im.resize((640, 640), Image.LANCZOS)).astype(float); m = 128; t = np.linspace(0, 1, m)[:, None, None]
        x[:m] = x[:m] * t + x[-m:] * (1 - t); x = x[:-m]; t = t.transpose(1, 0, 2); x[:, :m] = x[:, :m] * t + x[:, -m:] * (1 - t); im = Image.fromarray(x[:, :-m].astype('uint8'))
    else:
        if name == 'books': im = im.crop((0, round(im.height * .045), im.width, round(im.height * .97)))
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out / f'{name}.webp', quality=82, method=4); add(f'{name}.webp', src, 'background'); print(name, im.size)
F = {'display.woff2': 'latin', 'display-latin-ext.woff2': 'latin-ext'}
for f, sub in F.items(): assets.append({'path': 'font/' + f, 'kind': 'font', 'source': {'kind': 'reuse', 'url': 'https://fontsource.org/fonts/atkinson-hyperlegible-next/about', 'author': 'Braille Institute of America', 'license': 'OFL-1.1', 'licenseFile': 'font/OFL.txt', 'at': '2026-12-14', 'sha256': sha(root / 'game/assets/font' / f)}})
E = root / 'game/assets/engine'
assets.append({'path': 'engine/phaser.min.js', 'kind': 'engine', 'source': {'kind': 'reuse', 'url': 'https://registry.npmjs.org/phaser/-/phaser-4.3.0.tgz', 'author': 'Richard Davey, Phaser Studio Inc.', 'license': 'MIT', 'licenseFile': 'engine/LICENSE.md', 'at': '2026-12-24', 'version': '4.3.0', 'npmIntegrity': 'sha512-3/VFxWdV8JAS2CFrvYkvnzVb893g4fKEhFaSpcYCJZ58vxDFYrdVi8/q8dVrI0+bvYON4emLxDf2s0uirufBgQ==', 'sha256': sha(E / 'phaser.min.js')}})
assets.append({'path': '../labirent.js', 'kind': 'code', 'source': {'kind': 'adapted', 'url': 'https://github.com/phaserjs/examples', 'commit': '2053b039d78d13e71168b3be589287e5631adfe7', 'author': 'Phaser Studio Inc.', 'license': 'MIT', 'licenseFile': 'engine/EXAMPLES-NOTICE.md', 'at': '2026-12-24', 'from': ['directions.js', 'Pacman.js', 'Ghost.js', 'Game.js', 'Maze.js'], 'note': 'Yalnız kod (yürüyüş ve karo merkezinde dönüş). Takipçi huyları bu oyuna özgü.  Örneğin görsel, ses, yazı tipi, atlas ve haritası alınmadı.', 'sha256': sha(root / 'game/labirent.js')}})
(root / 'game/assets/manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
print('toplam', sum(f.stat().st_size for f in (root / 'game').rglob('*') if f.is_file()) / 1e6, 'MB')
