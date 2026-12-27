# Salon eşyaları: sıra, top rafı, tahterevalli tahtası ve desteği (props-l08.png, art/imagegen-6.json). cut_l05.py'den sonra çalışır.
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

here = Path(__file__).parent
out = here.parent / 'game' / 'assets' / 'art'
a = np.asarray(Image.open(here / 'drafts' / 'props-l08.png').convert('RGB')).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = np.minimum(r, b) - g
alpha = np.clip((150 - m) / 110, 0, 1)
spill = np.clip(m - 8, 0, None) * (m > 8)
sheet = Image.fromarray(np.dstack([r - spill, g, b - spill, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
sheet.putalpha(sheet.getchannel('A').filter(ImageFilter.MinFilter(3)))
w, h = sheet.width // 2, sheet.height // 2
man = here.parent / 'game' / 'assets' / 'manifest.json'
data = json.loads(man.read_text(encoding='utf-8'))
for name, (cx, cy, width) in {'bench': (0, 0, 640), 'rack': (1, 0, 400), 'plank': (0, 1, 700), 'wedge': (1, 1, 200)}.items():
    part = sheet.crop((cx * w, cy * h, (cx + 1) * w, (cy + 1) * h))
    part = part.crop(part.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    part.resize((width, round(part.height * width / part.width)), Image.LANCZOS).save(out / f'{name}.webp', quality=90, method=6)
    path = f'assets/art/{name}.webp'
    data['assets'] = [x for x in data['assets'] if x['path'] != path]
    data['assets'].append({'path': path, 'source': 'codex-imagegen (art/imagegen-6.json, art/cut_props.py ile kesildi)', 'license': 'özgün üretim, sahip izniyle',
                           'sha256': hashlib.sha256((out / f'{name}.webp').read_bytes()).hexdigest()})
data['assets'].sort(key=lambda x: x['path'])
man.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
print('ok')
