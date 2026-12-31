# Kendi harflerimizden (game/yazi.js çizgileri) küçük bir TrueType yazı tipi üretir: game/assets/font/tm-el.ttf.
# Dış araç ya da hazır harf kullanılmaz. Çalıştır: python art/font.py
import json, math, random, struct, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
js = "global.window={};require(process.argv[1]);const Y=window.YAZI;const o={};for(const c of 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZÂ0123456789!?.,:-\\'/+>')o[c]=Y.glyph(c);process.stdout.write(JSON.stringify(o))"
G = json.loads(subprocess.run(['node', '-e', js, str(ROOT / 'game' / 'yazi.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
U, HALF, SLANT = 112, 62, 0.12
NARROW = set("Iİ!.:,'")

def circle(x, y, r):
    return [(x + r * math.cos(-i * math.pi / 4), y + r * math.sin(-i * math.pi / 4)) for i in range(8)]  # saat yönünde

def glyph(ch):
    rnd = random.Random(ord(ch))
    narrow = ch in NARROW
    contours = []
    for part in G[ch]:
        pts = []
        for q in part.split(' '):
            px, py = (float(v) for v in q.split(','))
            x = (px - (0.9 if narrow else 0) + rnd.uniform(-.09, .09)) * U + HALF + 20
            y = (6 - py + rnd.uniform(-.09, .09)) * U
            pts.append((x + y * SLANT, y))
        for p in pts:
            contours.append(circle(p[0], p[1], HALF))
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            d = math.hypot(x1 - x0, y1 - y0) or 1
            nx, ny = -(y1 - y0) / d * HALF, (x1 - x0) / d * HALF
            contours.append([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)])
    width = int((2.2 if narrow else 4) * U + 2 * HALF + 90)
    return contours, width

def encode(contours):
    if not contours:
        return b'', (0, 0, 0, 0)
    pts = [[(round(x), round(y)) for x, y in c] for c in contours]
    xs = [p[0] for c in pts for p in c]; ys = [p[1] for c in pts for p in c]
    box = (min(xs), min(ys), max(xs), max(ys))
    data = struct.pack('>hhhhh', len(pts), *box)
    end = -1
    for c in pts:
        end += len(c); data += struct.pack('>H', end)
    data += struct.pack('>H', 0)
    flat = [p for c in pts for p in c]
    data += b'\x01' * len(flat)
    for axis in (0, 1):
        prev = 0
        for p in flat:
            data += struct.pack('>h', p[axis] - prev); prev = p[axis]
    return data + b'\0' * (-len(data) % 4), box

chars = list(G)
glyphs = [([], 500), ([], 300)] + [glyph(c) for c in chars]  # .notdef, boşluk
cmap = {0x20: 1, 0xA0: 1}
for i, c in enumerate(chars):
    cmap[ord(c)] = i + 2
for c in chars:
    low = {'I': 'ı', 'İ': 'i'}.get(c, c.lower())
    if low != c:
        cmap[ord(low)] = cmap[ord(c)]

enc = [encode(g[0]) for g in glyphs]
glyf = b''; loca = []
for data, _ in enc:
    loca.append(len(glyf)); glyf += data
loca.append(len(glyf))
boxes = [b for d, b in enc if d]
xmin, ymin = min(b[0] for b in boxes), min(b[1] for b in boxes)
xmax, ymax = max(b[2] for b in boxes), max(b[3] for b in boxes)
n = len(glyphs)
head = struct.pack('>IIIIHHqqhhhhHHhhh', 0x00010000, 0x00010000, 0, 0x5F0F3CF5, 3, 1000, 0, 0, xmin, ymin, xmax, ymax, 0, 8, 2, 1, 0)
hhea = struct.pack('>IhhhHhhhhhhhhhhhH', 0x00010000, 920, -260, 0, max(g[1] for g in glyphs), 0, 0, xmax, 1, 0, 0, 0, 0, 0, 0, 0, n)
maxp = struct.pack('>IHHHHHHHHHHHHHH', 0x00010000, n, 256, 64, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)
hmtx = b''.join(struct.pack('>Hh', g[1], e[1][0]) for g, e in zip(glyphs, enc))
codes = sorted(cmap)
segs = [(c, c, (cmap[c] - c) & 0xFFFF) for c in codes] + [(0xFFFF, 0xFFFF, 1)]
sc = len(segs); es = int(math.log2(sc)); sr = 2 * 2 ** es
sub = struct.pack('>HHHHHHH', 4, 16 + 8 * sc, 0, 2 * sc, sr, es, 2 * sc - sr)
sub += b''.join(struct.pack('>H', s[1]) for s in segs) + b'\0\0' + b''.join(struct.pack('>H', s[0]) for s in segs)
sub += b''.join(struct.pack('>H', s[2]) for s in segs) + b'\0\0' * sc
cmap_t = struct.pack('>HHHHI', 0, 1, 3, 1, 12) + sub
names = {0: 'Takim Menajeri oyunu icin kendi cizimimiz', 1: 'TM El', 2: 'Regular', 3: 'TMEl-1', 4: 'TM El', 5: 'Version 1.0', 6: 'TMEl-Regular'}
recs = b''; store = b''
for k, v in names.items():
    b = v.encode('utf-16-be'); recs += struct.pack('>HHHHHH', 3, 1, 0x409, k, len(b), len(store)); store += b
name = struct.pack('>HHH', 0, len(names), 6 + len(recs)) + recs + store
os2 = struct.pack('>HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHIIhhHHH', 4, 600, 700, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0, b'\0' * 10, 3, 0, 0, 0, b'TMEL', 0x40, min(codes), max(codes), 920, -260, 0, 920, 260, 1, 0, 500, 672, 0, 32, 1)
post = struct.pack('>IIhhIIIII', 0x00030000, 0, -100, 50, 0, 0, 0, 0, 0)
tables = {b'OS/2': os2, b'cmap': cmap_t, b'glyf': glyf, b'head': head, b'hhea': hhea, b'hmtx': hmtx, b'loca': b''.join(struct.pack('>I', o) for o in loca), b'maxp': maxp, b'name': name, b'post': post}

def checksum(b):
    b += b'\0' * (-len(b) % 4)
    return sum(struct.unpack('>%dI' % (len(b) // 4), b)) & 0xFFFFFFFF

k = len(tables); es = int(math.log2(k)); sr = 16 * 2 ** es
font = struct.pack('>IHHHH', 0x00010000, k, sr, es, 16 * k - sr)
offset = 12 + 16 * k; body = b''
for tag in sorted(tables):
    t = tables[tag]
    font += struct.pack('>4sIII', tag, checksum(t), offset + len(body), len(t)); body += t + b'\0' * (-len(t) % 4)
font += body
at = font.index(struct.pack('>I', 0x5F0F3CF5)) - 4
font = font[:at] + struct.pack('>I', (0xB1B0AFBA - checksum(font)) & 0xFFFFFFFF) + font[at + 4:]
(ROOT / 'game' / 'assets' / 'font' / 'tm-el.ttf').write_bytes(font)
print(len(chars), 'harf', len(font), 'bayt')
