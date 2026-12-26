"""Sahne ve karakter çizelgelerini keser, yeşil zemini saydamlaştırır, varlık manifestini yazar. python art/cut.py"""
import hashlib, json
from pathlib import Path
from PIL import Image

R = Path(__file__).parent
OUT = R.parent / 'game/assets'
D = R / 'drafts'

s = Image.open(D / 'scenes.png').convert('RGB')
w, h = s.width // 2, s.height // 2
for i, n in enumerate(['bedroom', 'theatre', 'bakery', 'boat']):
    x, y = (i % 2) * w, (i // 2) * h
    s.crop((x + 2, y + 2, x + w - 2, y + h - 2)).save(OUT / f'{n}.webp', quality=84, method=6)
Image.open(D / 'bench.png').convert('RGB').resize((1280, 854)).save(OUT / 'bench.webp', quality=80, method=6)

c = Image.open(D / 'cast2.png').convert('RGBA')
px = c.load()
for y in range(c.height):
    for x in range(c.width):
        r, g, b, a = px[x, y]
        key = g - max(r, b)  # yeşil baskınlığı
        if key > 90:
            px[x, y] = (0, 0, 0, 0)
        elif key > 20:
            px[x, y] = (r, max(r, b), b, int(255 * (90 - key) / 70))
# Satırlar eşit hücrelere yeniden dizilir: alt satırın başı üstteki hücreye taşmasın.
sheet = Image.new('RGBA', (c.width, 3 * 384))
for row, (top, bottom) in enumerate([(0, 312), (312, 642), (642, c.height)]):
    sheet.alpha_composite(c.crop((0, top, c.width, bottom)), (0, (row + 1) * 384 - (bottom - top)))
sheet.save(OUT / 'cast.webp', quality=88, method=6)

manifest = json.loads((OUT / 'manifest.json').read_text(encoding='utf-8'))
manifest['assets'] = [a for a in manifest['assets'] if a['path'].startswith('style-flat-vector/')]
for n, src in [('bedroom', 'scenes'), ('theatre', 'scenes'), ('bakery', 'scenes'), ('boat', 'scenes'), ('bench', 'bench'), ('cast', 'cast2')]:
    manifest['assets'].append({'path': f'{n}.webp', 'kind': 'image', 'source': {'kind': 'generated', 'tool': 'codex-imagegen (ChatGPT oturumlu Codex CLI)', 'draft': f'art/drafts/{src}.png', 'license': 'LicenseRef-Codex-ImageGen', 'sha256': hashlib.sha256((OUT / f'{n}.webp').read_bytes()).hexdigest(), 'at': '2026-12-26'}})
(OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
