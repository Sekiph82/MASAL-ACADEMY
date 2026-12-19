"""Seçeneklere düğüm içinde tekil kimlik (a, b, c, ...) ekler; var olanı korur. Üreticilerden sonra çalıştırılır."""
import json, sys
from pathlib import Path
LET = 'abcçdefgh'
def fix(x):
    if isinstance(x, dict):
        opts = x.get('options')
        if isinstance(opts, list):
            used = {o.get('id') for o in opts if isinstance(o, dict) and o.get('id')}
            free = (l for l in LET if l not in used)
            for o in opts:
                if isinstance(o, dict) and not o.get('id'):
                    o['id'] = next(free)
        for v in x.values():
            fix(v)
    elif isinstance(x, list):
        for v in x:
            fix(v)
for p in sys.argv[1:]:
    d = json.loads(Path(p).read_text(encoding='utf-8'))
    fix(d)
    Path(p).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('ok', p)
