"""Çalgıcı sayfasını keser (yeşil zemin saydamlaşır), meydanı küçültür, varlık manifestini yazar. python art/cut.py"""
import hashlib, json
from pathlib import Path
from PIL import Image

R = Path(__file__).parent
D, OUT = R / 'drafts', R.parent / 'game/assets'
NAMES = [['kos', 'nakkare', 'zurna', 'davul'], ['zil', 'trompet', 'tuba', 'trampet']]


def keyed(img):
    c = img.convert('RGBA')
    px = c.load()
    for y in range(c.height):
        for x in range(c.width):
            r, g, b, _ = px[x, y]
            key = g - max(r, b)  # yeşil baskınlığı
            if key > 90:
                px[x, y] = (0, 0, 0, 0)
            elif key > 20:
                px[x, y] = (r, max(r, b), b, int(255 * (90 - key) / 70))
    return c


sheet = keyed(Image.open(D / 'players.png'))
w = sheet.width // 4
# Satır sınırı: iki sıra arasındaki boş şerit (ortaya yakın en boş satır).
alpha = sheet.getchannel('A')
split = min(range(int(sheet.height * .44), int(sheet.height * .56)), key=lambda y: sum(alpha.crop((0, y, sheet.width, y + 1)).getdata()))
files = []
for row, (top, bottom) in enumerate([(0, split), (split, sheet.height)]):
    for col, name in enumerate(NAMES[row]):
        cell = sheet.crop((col * w, top, (col + 1) * w, bottom))
        cell = cell.crop(cell.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
        cell.thumbnail((360, 440))
        cell.save(OUT / f'player-{name}.webp', quality=88, method=6)
        files.append((f'player-{name}.webp', 'players'))
Image.open(D / 'square.png').convert('RGB').resize((1600, 900), Image.LANCZOS).save(OUT / 'square.webp', quality=82, method=6)
files.append(('square.webp', 'square'))

man = OUT / 'manifest.json'
old = json.loads(man.read_text(encoding='utf-8')) if man.exists() else json.loads((R.parent.parent / 'G06-02-21/game/assets/manifest.json').read_text(encoding='utf-8'))
assets = [a for a in old['assets'] if a['path'].startswith('style-flat-vector/')]
for path, draft in files:
    assets.append({'path': path, 'kind': 'image', 'source': {'kind': 'generated', 'tool': 'codex-imagegen (ChatGPT oturumlu Codex CLI)', 'draft': f'art/drafts/{draft}.png', 'license': 'LicenseRef-Codex-ImageGen', 'sha256': hashlib.sha256((OUT / path).read_bytes()).hexdigest(), 'at': '2026-12-31'}})
man.write_text(json.dumps({'version': old['version'], 'assets': assets}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(split, [(p, Image.open(OUT / p).size) for p, _ in files])
