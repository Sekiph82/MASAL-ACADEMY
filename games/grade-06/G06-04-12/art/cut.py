"""Macenta zeminli çizim sayfalarını saydam oyun görsellerine keser. Kullanım: python art/cut.py (oyun klasöründe)."""
from pathlib import Path
import hashlib, json
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; out = root / 'game/assets/img'; out.mkdir(parents=True, exist_ok=True)
SHEETS = {'plants.png': ['nar', 'lale', 'kabak'], 'plants2.png': ['cilek', 'karpuz'], 'camur.png': ['camur'], 'mudlings.png': ['mimi', 'bobo', 'lulu', 'gogo']}
assets = []
def add(name, src, kind):
    b = (out / name).read_bytes()
    assets.append({'path': f'img/{name}', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (ChatGPT oturumu)', 'license': 'project-original',
        'at': '2026-12-24', 'sha256': hashlib.sha256(b).hexdigest(), 'draft': f'art/drafts/{src}', 'draftSha256': hashlib.sha256((root / 'art/drafts' / src).read_bytes()).hexdigest()}})
for sheet, names in SHEETS.items():
    a = np.asarray(Image.open(root / 'art/drafts' / sheet).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 255, 0, 1)            # 1 = saf macenta
    alpha = np.clip((0.62 - mag) / 0.42, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * (alpha < 1)  # kenardaki macenta sızıntısını al
    rgb = np.stack([r - spill, g, b - spill], -1)
    solid = ndimage.binary_dilation(alpha > .5, iterations=6)
    lab, n = ndimage.label(solid); size = ndimage.sum(solid, lab, range(1, n + 1))
    keep = sorted((np.argsort(size)[::-1][:len(names)] + 1), key=lambda i: ndimage.center_of_mass(lab == i)[1])
    # Kopuk küçük parçalar (damla, çim) en yakın karaktere katılır.
    cx = [ndimage.center_of_mass(lab == i)[1] for i in keep]
    owner = np.zeros(n + 1, int)
    for i in range(1, n + 1): owner[i] = int(np.argmin([abs(ndimage.center_of_mass(lab == i)[1] - c) for c in cx])) + 1
    who = owner[lab] * (lab > 0)
    for k, name in enumerate(names, 1):
        im = Image.fromarray(np.dstack([rgb, alpha * 255 * (who == k)]).clip(0, 255).astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').getbbox())
        im.thumbnail((420, 420), Image.LANCZOS); im.save(out / f'{name}.webp', quality=88, method=6); add(f'{name}.webp', sheet, 'sprite'); print(name, im.size)
Image.open(root / 'art/drafts/garden.png').convert('RGB').save(out / 'garden.webp', quality=84, method=6); add('garden.webp', 'garden.png', 'background')
aud = json.loads((root / 'game/assets/audio/audio-manifest.json').read_text(encoding='utf-8'))
for s in aud['sounds'].values():
    for v in s['variants']:
        assets.append({'path': 'audio/' + v['ogg']['path'], 'kind': 'audio', 'source': {'kind': 'generated', 'tool': 'masal-sfx', 'license': 'project-original', 'at': '2026-12-20', 'sha256': v['ogg']['sha256']}})
(root / 'game/assets/manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, ensure_ascii=False, indent=1), encoding='utf-8')
