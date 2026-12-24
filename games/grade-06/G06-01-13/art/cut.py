"""Taslak sayfaları oyun görsellerine keser ve kaynak manifestini yazar. Kullanım (oyun klasöründe): python art/cut.py [ses-yapı-klasörü]"""
from pathlib import Path
import hashlib, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; A = root / 'game/assets'; out = A / 'img'; D = root / 'art/drafts'
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
assets = []
def add(name, src, kind):
    assets.append({'path': f'img/{name}', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)', 'license': 'project-original', 'at': '2026-12-24', 'sha256': sha(out / name), 'draft': f'art/drafts/{src}', 'draftSha256': sha(D / src)}})
def cut(sheet, names, box):
    a = np.asarray(Image.open(D / sheet).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 255, 0, 1); alpha = np.clip((.6 - mag) / .4, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * ndimage.binary_dilation(alpha < .98, iterations=3); rgb = np.stack([r - spill, g, b - spill], -1)
    lab, n = ndimage.label(ndimage.binary_dilation(alpha > .5, iterations=5)); size = ndimage.sum(alpha > .5, lab, range(1, n + 1))
    keep = np.argsort(size)[::-1][:len(names)] + 1; com = {i: ndimage.center_of_mass(lab == i) for i in keep}; H = a.shape[0]
    rows = 2 if sheet == 'gems.png' else 1; keep = sorted(keep, key=lambda i: (int(com[i][0] / H * rows), com[i][1])); res = {}
    for i, name in zip(keep, names):
        m = lab == i; im = Image.fromarray(np.dstack([rgb, alpha * 255 * m]).clip(0, 255).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((box, box), Image.LANCZOS); res[name] = im
    return res
def put(im, name, src, kind='sprite', q=88): im.save(out / name, quality=q, method=6); add(name, src, kind); print(name, im.size, (out / name).stat().st_size)
for sheet, names, box in (('fener.png', ['idle', 'point', 'joy', 'think'], 620), ('props.png', ['cart', 'drill', 'lamp', 'plank'], 360), ('bat.png', ['bat1', 'bat2'], 320)):
    for n, im in cut(sheet, names, box).items():
        if n != 'lamp': put(im, n + '.webp', sheet)
# Gri kristaller renk rampasıyla boyanır: koyu gölge → doygun yüz → parlak kenar.
RAMP = [((92, 38, 0), (240, 140, 14), (255, 240, 170)), ((0, 56, 66), (18, 170, 158), (190, 255, 240)), ((88, 6, 28), (226, 52, 62), (255, 206, 190)), ((12, 28, 104), (46, 116, 232), (190, 230, 255)), ((18, 62, 10), (88, 168, 34), (228, 255, 170)), ((50, 14, 100), (146, 78, 222), (236, 206, 255)), ((96, 20, 0), (240, 98, 30), (255, 220, 170))]
for k, (n, im) in enumerate(cut('gems.png', [f'g{i}' for i in range(7)], 240).items()):
    a = np.asarray(im).astype(float); L = a[..., :3].mean(-1) / 255; lo, mid, hi = (np.array(c, float) for c in RAMP[k]); t = L[..., None]
    c = np.where(t < .62, lo + (mid - lo) * (t / .62) ** 1.25, mid + (hi - mid) * np.clip((t - .62) / .38, 0, 1) ** 1.1); c = np.where(t > .93, c + (255 - c) * (t - .93) / .07, c)
    put(Image.fromarray(np.dstack([c, a[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA'), n + '.webp', 'gems.png', q=90)
for n in ('cave', 'shaft', 'tunnel', 'cover'):
    if (D / f'{n}.png').exists(): put(Image.open(D / f'{n}.png').convert('RGB'), n + '.webp', n + '.png', 'cover' if n == 'cover' else 'background', 82)
aud = A / 'audio/audio-manifest.json'
if len(sys.argv) > 1:
    m = json.loads((Path(sys.argv[1]) / 'audio-manifest.json').read_text(encoding='utf-8'))
    for s in m['sounds'].values():
        for v in s['variants']: v.pop('master', None)
    aud.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
for s in json.loads(aud.read_text(encoding='utf-8'))['sounds'].values():
    for v in s['variants']: assets.append({'path': 'audio/' + v['ogg']['path'], 'kind': 'audio', 'source': {'kind': 'generated', 'tool': 'masal-sfx (audio/recipes.json)', 'license': 'project-original', 'at': '2026-12-24', 'sha256': sha(A / 'audio' / v['ogg']['path'])}})
E = 'engine/phaser.min.js'; assets.append({'path': E, 'kind': 'engine', 'source': {'kind': 'library', 'name': 'Phaser 4.3.0 (açık kaynak motor; Phaser AE değil)', 'url': 'https://github.com/phaserjs/phaser', 'license': 'MIT', 'licenseFile': 'engine/LICENSE.md', 'copyright': '© 2026 Richard Davey, Phaser Studio Inc.', 'at': '2026-12-24', 'sha256': sha(A / E)}})
for f in ('display.woff2', 'display-latin-ext.woff2'): assets.append({'path': f'style-flat-vector/{f}', 'kind': 'font', 'source': {'kind': 'library', 'name': 'Atkinson Hyperlegible Next', 'license': 'OFL-1.1', 'licenseFile': 'style-flat-vector/OFL.txt', 'at': '2026-12-24', 'sha256': sha(A / 'style-flat-vector' / f)}})
code = [{'name': 'Phaser "Match 3" örneği (kod uyarlaması)', 'url': 'https://github.com/phaserjs/examples', 'commit': '2053b039d78d13e71168b3be589287e5631adfe7', 'files': 'public/src/games/match 3/{Board,Gem,MatchFinder,Preloader}.js', 'usedIn': ['game/rules.js', 'game/view.js', 'game/main.js'], 'license': 'MIT', 'copyright': '© Phaser Studio Inc.', 'note': 'Yalnız kod. Örneğin görsel, ses, yazı tipi ve atlas dosyaları kullanılmadı.'}]
(A / 'manifest.json').write_text(json.dumps({'version': 1, 'assets': assets, 'code': code}, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
