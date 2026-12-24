"""Macenta zeminli çizim sayfalarını saydam oyun görsellerine keser. Kullanım: python art/cut.py (oyun klasöründe)."""
from pathlib import Path
import hashlib, json
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; out = root / 'game/assets/img'; out.mkdir(parents=True, exist_ok=True)
SHEETS = {'canlilar.png': ['mese', 'sincap', 'sazan', 'balikcil', 'gelengi', 'kartal'], 'canlilar2.png': ['yengec', 'marti', 'denizcayiri', 'kaplumbaga', 'papaz', 'orfoz'],
    'tehditler.png': ['t-atik', 't-kesim', 't-ag', 't-havuz', 't-kurak', 't-kokar'], 'tehditler2.png': ['t-isik', 't-demir', 't-aslan', 't-tuzak', None, 't-tarla'],
    'onlemler.png': ['aritma', 'koruma', 'denetim', 'topla', 'damla', 'enerji', 'fidan', 'buyutec'], 'perde.png': ['perde']}
assets = []
def add(name, src, kind):
    b = (out / name).read_bytes()
    assets.append({'path': f'img/{name}', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)', 'license': 'project-original',
        'at': '2026-12-24', 'sha256': hashlib.sha256(b).hexdigest(), 'draft': f'art/drafts/{src}', 'draftSha256': hashlib.sha256((root / 'art/drafts' / src).read_bytes()).hexdigest()}})
for sheet, names in SHEETS.items():
    if not (root / 'art/drafts' / sheet).exists(): print('TASLAK YOK', sheet); continue
    a = np.asarray(Image.open(root / 'art/drafts' / sheet).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 255, 0, 1)            # 1 = saf macenta
    alpha = np.clip((0.62 - mag) / 0.42, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * ndimage.binary_dilation(alpha < .98, iterations=5)  # kenardaki macenta sızıntısını al
    rgb = np.stack([r - spill, g, b - spill], -1)
    solid = ndimage.binary_dilation(alpha > .5, iterations=6)
    lab, n = ndimage.label(solid); size = ndimage.sum(solid, lab, range(1, n + 1))
    cols = {6: 3, 8: 4, 1: 1}[len(names)]
    c = dict(enumerate(ndimage.center_of_mass(solid, lab, range(1, n + 1)), 1))
    keep = sorted((np.argsort(size)[::-1][:len(names)] + 1), key=lambda i: c[i][0])
    keep = [i for r in range(0, len(names), cols) for i in sorted(keep[r:r + cols], key=lambda i: c[i][1])]
    # Kopuk küçük parçalar en yakın nesneye katılır.
    owner = np.zeros(n + 1, int)
    for i in range(1, n + 1): owner[i] = keep.index(i) + 1 if i in keep else int(np.argmin([(c[j][0] - c[i][0]) ** 2 + (c[j][1] - c[i][1]) ** 2 for j in keep])) + 1
    who = owner[lab] * (lab > 0)
    for k, name in enumerate(names, 1):
        if not name: continue
        im = Image.fromarray(np.dstack([rgb, alpha * 255 * (who == k)]).clip(0, 255).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').getbbox())
        im.thumbnail((400, 400), Image.LANCZOS); im.save(out / f'{name}.webp', quality=86, method=4); add(f'{name}.webp', sheet, 'sprite'); print(name, im.size)
import shutil
shutil.copyfile(out / 't-ag.webp', out / 't-orfozavi.webp'); add('t-orfozavi.webp', 'tehditler.png', 'sprite')
for bg in ('orman', 'gol', 'bozkir', 'kumsal', 'cayir', 'kayalik'):
    if not (root / f'art/drafts/{bg}.png').exists(): print('TASLAK YOK', bg); continue
    Image.open(root / f'art/drafts/{bg}.png').convert('RGB').resize((1000, 1000), Image.LANCZOS).save(out / f'{bg}.webp', quality=80, method=4); add(f'{bg}.webp', f'{bg}.png', 'background')
aud = json.loads((root / 'game/assets/audio/audio-manifest.json').read_text(encoding='utf-8'))
for s in aud['sounds'].values():
    for v in s['variants']:
        assets.append({'path': 'audio/' + v['ogg']['path'], 'kind': 'audio', 'source': {'kind': 'generated', 'tool': 'masal-sfx', 'license': 'project-original', 'at': '2026-12-24', 'recipe': 'audio/recipes.json', 'sha256': v['ogg']['sha256']}})
(root / 'game/assets/manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, ensure_ascii=False, indent=1), encoding='utf-8')
