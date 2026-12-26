# L05 varlıkları: koç ve defter (coach.png; top arabası kullanılmadı) ve oturan sakat oyuncular (rest.png). cut.py'den sonra çalışır.
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
src, out = here / 'drafts', here.parent / 'game' / 'assets' / 'art'

def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g                              # macentalık
    alpha = np.clip((150 - m) / 110, 0, 1)
    spill = np.clip(m - 8, 0, None) * (m > 8)             # her pikselden mor saçağı al (konularda mor yok)
    r, b = r - spill, b - spill
    img = Image.fromarray(np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    # kenarı bir piksel içeri çek: anahtardan kalan koyu-mor hale gider
    from PIL import ImageFilter
    img.putalpha(img.getchannel('A').filter(ImageFilter.MinFilter(3)))
    return img

def cell(img, c, cols):
    w = img.width // cols
    part = img.crop((c * w, 0, (c + 1) * w, img.height))
    return part.crop(part.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())

def save(img, name, height):
    img = img.resize((round(img.width * height / img.height), height), Image.LANCZOS)
    img.save(out / f'{name}.webp', quality=90, method=6)
    return img

meta = json.loads((out / 'art.js').read_text(encoding='utf-8').split('=', 1)[1].rstrip().rstrip(';'))
props = key(src / 'coach.png')
save(cell(props, 0, 3), 'coach', 240)
save(cell(props, 1, 3), 'notebook', 120)
faces = key(src / 'coach-faces.png')
for col, name in enumerate(['coach-happy', 'coach-oops']):
    save(cell(faces, col, 2), name, 240)
rest = key(src / 'rest.png')
for col, pid in enumerate(['diken', 'sirik', 'komur', 'zipir']):
    ready = meta[pid]['ready']['h']
    part = save(cell(rest, col, 4), f'{pid}-rest', round(ready * 0.8 * 0.86))  # oturduğu için biraz alçak
    meta[pid]['rest'] = {'w': round(part.width / 0.8), 'h': round(part.height / 0.8), 'cx': round(part.width / 0.8 / 2, 1)}
(out / 'art.js').write_text('window.TM_ART = ' + json.dumps(meta) + ';\n', encoding='utf-8', newline='\n')

man = here.parent / 'game' / 'assets' / 'manifest.json'
m = json.loads(man.read_text(encoding='utf-8'))
new = {f'assets/art/{n}.webp': job for n, job in [('coach', 3), ('coach-happy', 5), ('coach-oops', 5), ('notebook', 3), *[(f'{p}-rest', 4) for p in ['diken', 'sirik', 'komur', 'zipir']]]}
m['assets'] = [a for a in m['assets'] if a['path'] not in new and a['path'] != 'assets/art/cart.webp']
for path, job in new.items():
    m['assets'].append({'path': path, 'source': f'codex-imagegen (art/imagegen-{job}.json, art/cut_l05.py ile kesildi)', 'license': 'özgün üretim, sahip izniyle',
                        'sha256': hashlib.sha256((here.parent / 'game' / path).read_bytes()).hexdigest()})
for a in m['assets']:
    if a['path'] == 'assets/art/art.js':
        a['source'] = 'art/cut.py ve art/cut_l05.py (ölçü verisi)'
        a['sha256'] = hashlib.sha256((out / 'art.js').read_bytes()).hexdigest()
m['assets'].sort(key=lambda a: a['path'])
man.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
print('ok')
