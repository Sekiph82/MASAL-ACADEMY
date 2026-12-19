"""Faktör Fabrikası: codex-imagegen taslakları → game/assets/ff3d/*.webp (yalnız kırpma, ölçekleme, alfa temizliği).
Kullanım: python games/grade-06/G06-01-01/art/cut/cut.py  (kayıt: art/cut/cut-manifest.json)."""
import hashlib, json, pathlib
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent / 'drafts' / 'imagegen-20261219'
OUT = HERE.parents[1] / 'game' / 'assets' / 'ff3d'
OUT.mkdir(parents=True, exist_ok=True)
sha = lambda p: hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def backdrop(im):
    w, h = im.size; th = w // 2
    im = im.crop((0, (h - th) // 2, w, (h - th) // 2 + th)) if h > th else im
    return im.convert('RGB').resize((2048, 1024), Image.LANCZOS), 'merkez 2:1 kırp → 2048×1024'
def tile(im):
    return im.convert('RGB').resize((512, 512), Image.LANCZOS), '→ 512² (döşenebilir doku)'
def card(im):
    im = im.convert('RGBA')
    a = im.getchannel('A').point(lambda v: 0 if v < 140 else v)  # yarı saydam parıltı halesini kaldır
    im.putalpha(a)
    bb = a.getbbox(); im = im.crop(bb)
    h = 512; w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS), f'alfa<140→0 (hale), bbox {bb} kırp → yükseklik 512'

JOBS = [('backdrop-factory', backdrop, 'webp-q82'), ('floor-factory', tile, 'webp-q85'), ('crate-wood', tile, 'webp-q85'),
        ('card-usta-nehir', card, 'webp-q88'), ('card-piril', card, 'webp-q88'), ('card-tork', card, 'webp-q88')]
log = []
for name, fn, fmt in JOBS:
    src = SRC / f'{name}.png'
    if not src.exists():
        log.append({'name': name, 'status': 'missing-draft'}); continue
    im, how = fn(Image.open(src))
    dst = OUT / f'{name}.webp'
    im.save(dst, 'WEBP', quality=int(fmt.split('q')[1]), method=6)
    log.append({'name': name, 'draft': str(src.relative_to(HERE.parents[1])).replace('\\', '/'), 'draftSha256': sha(src), 'out': f'game/assets/ff3d/{name}.webp',
                'sha256': sha(dst), 'size': list(im.size), 'derivation': how})
(HERE / 'cut-manifest.json').write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding='utf-8')
for e in log: print(e['name'], e.get('status') or e['size'], e.get('derivation', ''))
