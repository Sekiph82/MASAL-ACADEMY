# Upstream ormanını (Out on a limb, MIT) oyun paketine küçültür: dokular yarı boy, base64 JSON → tek ikili dosya.
# Kullanım: python -I art/pack.py <out-on-a-limb/page klasörü>
import base64, json, os, sys
from PIL import Image
src = sys.argv[1]
game = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
SIZE = {'bark': (1024, 2048), 'bark_n': (1024, 2048), 'litter': (1024, 1024), 'litter_n': (1024, 1024),
        'moss': (512, 512), 'moss_n': (512, 512), 'leaf': (2048, 640), 'fern': (1024, 512)}
for name, size in SIZE.items():
    im = Image.open(os.path.join(src, 'img', name + '.webp'))
    if im.size != size:
        im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(game, 'img', name + '.webp'), 'WEBP', quality=82 if not name.endswith('_n') else 80, method=6, exact=True)

def pack(name):
    rows, blobs, off = json.load(open(os.path.join(src, 'data', name + '.json'))), [], 0
    head = []
    for r in rows:
        r = dict(r)
        if 'b' in r:
            raw = base64.b64decode(r.pop('b'))
            pad = (-len(raw)) % 4
            r['at'], r['len'] = off, len(raw)
            blobs.append(raw + b'\0' * pad)
            off += len(raw) + pad
        head.append(r)
    h = json.dumps(head, separators=(',', ':')).encode()
    h += b' ' * ((-len(h)) % 4)
    with open(os.path.join(game, 'data', name + '.bin'), 'wb') as f:
        f.write(len(h).to_bytes(4, 'little') + h + b''.join(blobs))

pack('forest')
pack('steps')
for f in ('forest.bin', 'steps.bin'):
    print(f, os.path.getsize(os.path.join(game, 'data', f)))
