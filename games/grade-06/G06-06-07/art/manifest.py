# game/assets/manifest.json üretir (kaynak, lisans, sha256).
import hashlib, json, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'assets')
OLD = set(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'old-assets.txt'), encoding='utf-8').read().split())
rows = []
for root, _, files in os.walk(A):
    for f in sorted(files):
        if f == 'manifest.json' and root == A: continue
        p = os.path.join(root, f); rel = os.path.relpath(p, A).replace('\\', '/')
        h = hashlib.sha256(open(p, 'rb').read()).hexdigest()
        if rel.startswith('fonts/'): kind, src = 'font', {'kind': 'library', 'tool': 'Game-Anything style-pack flat-vector', 'license': 'OFL-1.1'}
        elif rel.startswith('audio/'): kind, src = 'audio', {'kind': 'generated', 'tool': 'masal-sfx', 'manifest': 'art/recipes.json', 'license': 'proje-ozgun'}
        else: kind, src = 'image', {'kind': 'generated', 'tool': 'codex-imagegen', 'manifest': 'art/imagegen-2.json' if f[:-5] in ('i-elma', 'i-kap', 'i-ip', 'i-iz') else 'art/imagegen-1.json' if f in OLD else 'art/imagegen-3.json', 'license': 'codex-imagegen-owner'}
        src['sha256'] = h
        rows.append({'path': rel, 'kind': kind, 'source': src})
rows.sort(key=lambda r: r['path'])
json.dump({'version': 1, 'assets': rows}, open(os.path.join(A, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(rows))
