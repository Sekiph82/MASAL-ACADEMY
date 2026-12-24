"""Codex taslaklarını oyun görsellerine çevirir (saydam zemin, WebP) ve kaynak manifestini yazar.
Kullanım: python art/cut.py [ses klasörü]  (oyun klasöründe)"""
from pathlib import Path
import hashlib, json, shutil, sys, time
import numpy as np
from PIL import Image
from scipy import ndimage
root = Path(__file__).resolve().parents[1]; src = root / 'art/drafts'; out = root / 'game/assets/img'; out.mkdir(parents=True, exist_ok=True)
SHEETS = {  # dosya: (sütun, satır, adlar soldan sağa, en büyük kenar)
 'kisiler': (4, 2, [None, None, None, None, None, None, 'ilgin-anlat', 'ilgin-tamam'], 520),
 'harfi': (3, 2, ['harfi-selam', 'harfi-saskin', 'harfi-zipla', 'harfi-goster', 'harfi-dusun', 'harfi-gulus'], 520),
 'nesneler': (4, 3, [None, None, None, None, None, None, 'zil', 'pabuc', 'damla', 'eller', 'kelebek', 'goz'], 420),
 'sahnelik': (3, 2, ['un', 'kapi', 'iz', 'heykel', 'kulak', 'bulut'], 640),  # yanlış kartın sahneye düşen nesneleri
 'arayuz': (3, 2, ['mercek', 'kart', None, 'tas', None, 'rozet'], 640),
}
assets = []
fresh = lambda name, draft: (out / f'{name}.webp').exists() and (out / f'{name}.webp').stat().st_size and (out / f'{name}.webp').stat().st_mtime > (src / draft).stat().st_mtime  # değişmeyen resim yeniden kesilmez
def put(im, p):  # yarım dosya kalmasın: geçici dosyaya yaz, kilit varsa bekle
    tmp = p.with_suffix('.tmp'); im.save(tmp, 'WEBP', quality=88, method=6)
    for n in range(20):
        try: tmp.replace(p); return
        except OSError: time.sleep(1)
    raise OSError(f'{p.name} yazılamadı')
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
def add(name, draft, kind):
    assets.append({'path': f'img/{name}.webp', 'kind': kind, 'source': {'kind': 'generated', 'tool': 'Codex ImageGen (yerel, ChatGPT oturumu)', 'license': 'project-original',
        'at': '2026-12-24', 'sha256': sha(out / f'{name}.webp'), 'draft': f'art/drafts/{draft}', 'draftSha256': sha(src / draft), 'prompt': 'art/manifests.py'}})
def key(im, halo):
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.clip((np.minimum(r, b) - g) / 255, 0, 1); core = mag > .8
    zone = np.ones_like(core) if halo else ndimage.binary_dilation(core, iterations=4)  # yalnız kenar: pembe çiçekler delinmez
    alpha = np.where(zone, np.clip((.78 - mag) / .5, 0, 1), 1.0)
    spill = np.where(zone, np.clip(np.minimum(r, b) - g, 0, None), 0)
    return np.dstack([r - spill, g, b - spill, alpha * 255]).clip(0, 255).astype('uint8')
for sheet, (cols, rows, names, big) in SHEETS.items():
    p = src / f'{sheet}.png'
    if not p.exists(): print('yok', sheet); continue
    if all(fresh(n, p.name) for n in names if n):
        for n in names:
            if n: add(n, p.name, 'sprite')
        continue
    im = Image.open(p); rgba = key(im, False); glow = key(im, True); H, W = rgba.shape[:2]
    solid = ndimage.binary_dilation(rgba[..., 3] > 120, iterations=5); lab, n = ndimage.label(solid)
    cell = np.zeros(n + 1, int)  # her parça, merkezinin düştüğü hücreye aittir: komşudan taşan uçlar kesilmez
    for i, (y, x) in enumerate(ndimage.center_of_mass(solid, lab, range(1, n + 1)), 1): cell[i] = min(rows - 1, int(y * rows / H)) * cols + min(cols - 1, int(x * cols / W)) + 1
    for k, name in enumerate(names, 1):
        if not name: continue
        use = glow if name in ('iz', 'un') else rgba; px = use.copy()
        if name == 'bulut': y0 = int((((k - 1) // cols) + .52) * H / rows); px[y0:] = glow[y0:]  # sandalye altındaki magenta gölge
        px[..., 3] = px[..., 3] * (cell[lab] == k)
        o = Image.fromarray(px, 'RGBA'); o = o.crop(o.getchannel('A').getbbox()); o.thumbnail((big, big), Image.LANCZOS)
        put(o, out / f'{name}.webp'); add(name, f'{sheet}.png', 'sprite'); print(name, o.size)
if (out / 'kart.webp').exists():  # yatay deyim kartı
    Image.open(out / 'kart.webp').transpose(Image.ROTATE_90).save(out / 'kart-yan.webp', quality=88); add('kart-yan', 'arayuz.png', 'sprite')
for p in sorted([*src.glob('s0*.png'), src / 'harita.png']):
    if not p.exists(): continue
    if not fresh(p.stem, p.name): Image.open(p).convert('RGB').save(out / f'{p.stem}.webp', quality=76, method=4)
    add(p.stem, p.name, 'background')
if (src / 'tezgah.png').exists():  # tezgâhın kilim şeridi ve ahşabı ayrı ölçeklenir
    z = Image.open(src / 'tezgah.png').convert('RGB'); w, h = z.size
    for n, b in (('kilim', (0, 0, w, int(h * .165))), ('ahsap', (0, int(h * .29), w, h))): z.crop(b).save(out / f'{n}.webp', quality=80); add(n, 'tezgah.png', 'background')
# küçük parıltı (elde yazılmış şekil)
yy, xx = np.mgrid[-1:1:96j, -1:1:96j]; d = np.abs(xx) ** .55 + np.abs(yy) ** .55; al = np.clip((1 - d) * 6, 0, 1)
Image.fromarray(np.dstack([np.full_like(d, 255), np.full_like(d, 214), np.full_like(d, 120), al * 255]).astype('uint8'), 'RGBA').save(out / 'pirilti.webp')
assets.append({'path': 'img/pirilti.webp', 'kind': 'sprite', 'source': {'kind': 'original', 'tool': 'art/cut.py', 'license': 'project-original', 'sha256': sha(out / 'pirilti.webp'), 'at': '2026-12-24'}})
aud = root / 'game/assets/audio'
if len(sys.argv) > 1:
    aud.mkdir(exist_ok=True)
    for f in Path(sys.argv[1]).glob('*.ogg'): shutil.copyfile(f, aud / f.name)
    shutil.copyfile(Path(sys.argv[1]) / 'audio-manifest.json', aud / 'audio-manifest.json')
for s in json.loads((aud / 'audio-manifest.json').read_text(encoding='utf-8'))['sounds'].values():
    for v in s['variants']: assets.append({'path': 'audio/' + v['ogg']['path'], 'kind': 'audio', 'source': {'kind': 'generated', 'tool': 'masal-sfx', 'license': 'project-original', 'at': '2026-12-24', 'sha256': v['ogg']['sha256']}})
mp = root / 'game/assets/manifest.json'; old = json.loads(mp.read_text(encoding='utf-8'))
assets = [x for x in old['assets'] if x['path'].startswith('style-flat-vector/') and (root / 'game/assets' / x['path']).exists()] + assets
mp.write_text(json.dumps({'version': 1, 'assets': assets}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('toplam', round(sum(f.stat().st_size for f in out.glob('*.webp')) / 1e6, 1), 'MB')
