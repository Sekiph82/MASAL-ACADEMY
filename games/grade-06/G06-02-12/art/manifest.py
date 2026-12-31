"""game/assets/manifest.json: yazı tipleri (iskeleden) + üretilen görseller (sha256). Oyun klasöründen çalıştır."""
import hashlib, json
from pathlib import Path
root = Path(__file__).resolve().parent.parent
assets = root / 'game' / 'assets'
m = json.loads((assets / 'manifest.json').read_text(encoding='utf8')) if (assets / 'manifest.json').exists() else {'version': 1, 'assets': []}
keep = [a for a in m['assets'] if a['path'].startswith('style-flat-vector/') and (assets / a['path']).exists()]
for f in sorted([*(assets / 'art').iterdir(), *(assets / 'era').iterdir()]):
    keep.append({'path': f'{f.parent.name}/{f.name}', 'kind': 'background' if f.suffix == '.jpg' else 'sprite',
                 'source': {'kind': 'generated', 'author': 'MASAL Academy (Codex ImageGen, art/imagegen-*.json)',
                            'license': 'project-original', 'sha256': hashlib.sha256(f.read_bytes()).hexdigest(), 'at': '2026-12-31'}})
(assets / 'manifest.json').write_text(json.dumps({'version': 1, 'assets': keep}, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print(len(keep), 'varlık')
