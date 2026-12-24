# Varlık kaydını yeniden yazar: python -I games/grade-06/G06-02-09/engine/manifest.py
# --temizle: derlemeye girmeyen kaynak dosyalarını siler (yalnız engine/src altında).
import hashlib, json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); game = os.path.join(here, '..', 'game'); assets = os.path.join(game, 'assets')
ZIP = 'sha256:661cb245cfc531643ff21b2869bbebfc70191359ed74743e869cd9c74943733e'
AT = '2026-12-24T00:00:00.000Z'
used = json.load(open(os.path.join(here, 'kullanilan.json'), encoding='utf8'))
if '--temizle' in sys.argv:
    src = os.path.join(here, 'src')
    for d, _, fs in os.walk(src):
        for f in fs:
            p = os.path.join(d, f); r = os.path.relpath(p, here).replace(os.sep, '/')
            if r not in used and not f.endswith('.d.ts'): print('silindi', r); os.remove(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
m = json.load(open(os.path.join(assets, 'manifest.json'), encoding='utf8'))
keep = [a for a in m['assets'] if a['path'].startswith('style-flat-vector/')]
taken = [x for x in used if x.startswith('src/') and not x.startswith('src/yasam/')]
own = [x for x in used if x.startswith('src/yasam/')]
def lb(path, note): return dict(path=path, kind='code', source=dict(kind='reuse', url='author-supplied archive liquid-bloom-main.zip', author='Linus (LinusKon); MASAL uyarlaması', license='MIT', licenseFile='../LinusKon-MIT.txt', archiveSha256=ZIP[7:], sha256=sha(os.path.join(assets, path)), note=note, at=AT))
def three(path): return dict(path=path, kind='code' if path.endswith('.js') else 'reference', source=dict(kind='reuse', url='https://github.com/mrdoob/three.js/tree/r187', author='Three.js Authors', license='MIT', sha256=sha(os.path.join(assets, path)), at=AT))
m['assets'] = keep + [lb('motor/yasam.js', 'Kaynaktan derlenen dosyalar: ' + ', '.join(taken) + '. MASAL dosyaları: ' + ', '.join(own)), lb('motor/bank-worker.js', 'src/bank-worker.ts ve bağımlılıkları')] + [three('three/' + f) for f in sorted(os.listdir(os.path.join(assets, 'three')))]
json.dump(m, open(os.path.join(assets, 'manifest.json'), 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=2)
print(len(taken), 'kaynak,', len(own), 'özgün dosya')
