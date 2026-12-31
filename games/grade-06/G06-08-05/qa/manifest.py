# Varlık manifesti: her dosyanın kaynağı, lisansı, sha256'sı. python qa/manifest.py (oyun klasöründe)
import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'game' / 'assets'
kinds = {'img': ('image', {'kind': 'generated', 'tool': 'Codex ImageGen', 'request': 'art/drafts/imagegen-20261231.json', 'license': 'generated'}),
         'audio': ('audio', {'kind': 'generated', 'tool': 'masal-sfx sfxgen.py', 'recipe': 'audio/recipes.json', 'license': 'generated'}),
         'fonts': ('font', {'kind': 'library', 'name': 'Atkinson Hyperlegible (diğer oyunlarımızdaki kopya)', 'license': 'OFL-1.1'}),
         'three': ('code', {'kind': 'library', 'name': 'three.js', 'url': 'https://github.com/mrdoob/three.js', 'license': 'MIT'})}
assets = []
for f in sorted(root.rglob('*')):
    d = f.relative_to(root).parts[0]
    if f.is_file() and d in kinds:
        kind, src = kinds[d]
        assets.append({'path': f.relative_to(root).as_posix(), 'kind': kind, 'source': {**src, 'at': '2026-12-31', 'sha256': hashlib.sha256(f.read_bytes()).hexdigest()}})
(root / 'manifest.json').write_text(json.dumps({'version': 1, 'assets': assets}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(len(assets))
