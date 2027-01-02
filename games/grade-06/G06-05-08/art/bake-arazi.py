# Arazi pişirimi: sırt gürültüsü + akarsu aşındırması (stream power) + yamaç göçmesi + damla aşındırması.
# Çıktı: renk, normal, ışık (güneş gölgesi, ortam kapanması, koru) haritaları ve oyunun çarpışmada okuduğu yükselti.
# Yalnız kendi hesabımız; dışarıdan yükselti verisi yok. Kullanım: python art/bake-arazi.py [bogaz|dag]
import sys, json, base64, heapq, os
import numpy as np
from scipy import ndimage
from PIL import Image

PLACE = sys.argv[1] if len(sys.argv) > 1 else 'bogaz'
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, '..', 'game')
rng = np.random.default_rng({'bogaz': 20270102, 'dag': 5551}[PLACE])
cl = np.clip
def ss(a, b, x):
    t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# --- kıyı çizgisi: ucus.js ile aynı işlevler
def centre(z):
    if PLACE == 'dag': return 70 * np.sin(z / 310) + 30 * np.sin(z / 120 + 1)
    return 110 * np.sin(z / 520) + 50 * np.sin(z / 190 + 1)
def half(z):
    if PLACE == 'dag': return 15 + 6 * np.sin(z / 140) + 4 * np.sin(z / 47)
    return (125 + 35 * np.sin(z / 330 + 2) + 7 * np.sin(z / 61) * np.sin(z / 143 + 1) + 16 * np.maximum(0, np.sin(z / 97 + 2)) ** 4
            + 900 * ss(3900, 5200, z) + 700 * ss(-900, -2200, z))

X, K, ZC, ZH, KZ = 3600.0, 500.0, 1400.0, 4600.0, 900.0
def warp_x(u): return K * np.sinh((2 * u - 1) * np.arcsinh(X / K))
def warp_z(v): return ZC + KZ * np.sinh((2 * v - 1) * np.arcsinh(ZH / KZ))

def noise(nz, nx, cell_m, dx_m, seed):
    r = np.random.default_rng(seed)
    gy, gx = int(nz * dx_m / cell_m) + 4, int(nx * dx_m / cell_m) + 4
    g = r.random((gy, gx))
    yy, xx = np.meshgrid(np.arange(nz) * dx_m / cell_m + 1, np.arange(nx) * dx_m / cell_m + 1, indexing='ij')
    return ndimage.map_coordinates(g, [yy, xx], order=3, mode='reflect')

# ------------------------------------------------------------ 1. geniş alanda aşındırma (12 m)
DX = 12.0
xs = np.arange(-X, X + 1, DX); zs = np.arange(ZC - ZH, ZC + ZH + 1, DX)
NX, NZ = len(xs), len(zs)
XX, ZZ = np.meshgrid(xs, zs)
D = np.abs(XX - centre(ZZ)) - half(ZZ)
water = D <= 0
ridged = np.zeros_like(D)
for cell, amp, s in ((1100, 0.55, 1), (470, 0.3, 2), (190, 0.15, 3)):
    ridged += amp * (1 - np.abs(noise(NZ, NX, cell, DX, s + (7 if PLACE == 'dag' else 0)) * 2 - 1))
ridged = cl((ridged - 0.45) / 0.5, 0, 1)
env = ss(0, 420, D)
h = env * (10 + 190 * ridged ** 1.6) + rng.random(D.shape) * 2
h[water] = 0
uplift = env * (1.5 + 9 * ridged ** 2)
OFF = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
OFFS = np.array([dy * NX + dx for dy, dx in OFF]); DIST = np.array([np.hypot(dy, dx) for dy, dx in OFF]) * DX
wat = water.ravel()
def fill(hh):
    """Öncelikli taşırma: çukur kalmaz, her hücre suya iner."""
    z = hh.ravel().tolist(); done = bytearray(NX * NZ); q = []
    border = np.zeros((NZ, NX), bool); border[0, :] = border[-1, :] = border[:, 0] = border[:, -1] = True
    for i in np.flatnonzero(border.ravel() | wat).tolist(): done[i] = 1; q.append((z[i], i))
    heapq.heapify(q); order = []; rec = list(range(NX * NZ))
    while q:
        e, i = heapq.heappop(q); order.append(i)
        y, x = divmod(i, NX)
        for dy, dx in OFF:
            if 0 <= y + dy < NZ and 0 <= x + dx < NX:
                j = i + dy * NX + dx
                if not done[j]:
                    done[j] = 1; rec[j] = i
                    if z[j] <= e: z[j] = e + 0.01
                    heapq.heappush(q, (z[j], j))
    return np.array(z).reshape(NZ, NX), order, rec
def thermal(hh, talus, n, cell):
    for _ in range(n):
        for ax in (0, 1):
            d = np.diff(hh, axis=ax)
            m = np.sign(d) * np.maximum(0, np.abs(d) - talus * cell) * 0.2
            if ax == 0: hh[:-1, :] += m; hh[1:, :] -= m
            else: hh[:, :-1] += m; hh[:, 1:] -= m
    return hh
area = None
for it in range(26):
    h += uplift * (0.9 if it < 20 else 0.3)
    h[water] = 0
    h, order, rec = fill(h)
    recn = np.array(rec)
    # akış birikimi (yukarıdan aşağı) ve kapalı biçimli aşındırma (aşağıdan yukarı)
    A = [1.0] * (NX * NZ)
    for i in reversed(order):
        r = rec[i]
        if r != i: A[r] += A[i]
    area = np.array(A)
    dist = np.where(np.abs(recn - np.arange(NX * NZ)) % (NX) == 1, DX, DX)
    F = (0.085 * np.sqrt(area)).tolist()
    z = h.ravel().tolist()
    for i in order:
        r = rec[i]
        if r != i: z[i] = (z[i] + F[i] * z[r]) / (1 + F[i])
    h = np.array(z).reshape(NZ, NX)
    h = thermal(h, 0.85, 3, DX)
    h[water] = 0
    if it % 5 == 0: print('it', it, 'max', round(float(h.max())), flush=True)
E = cl(h / np.percentile(h[~water], 99.2), 0, 1.15)
flow = cl((np.log(area.reshape(NZ, NX)) - 2.0) / 5.0, 0, 1)

def bil(grid, x, z, x0, z0, dx, order=1):
    return ndimage.map_coordinates(grid, [(z - z0) / dx, (x - x0) / dx], order=order, mode='nearest')

# ------------------------------------------------------------ 2. yükselti: kıyı profili + aşınmış tepeler
def compose(x, z):
    off = x - centre(z); d = np.abs(off) - half(z)
    e = bil(E, x, z, xs[0], zs[0], DX, order=3)
    e = cl(e, 0, 1.2)
    if PLACE == 'dag':
        kaya = np.maximum(0, np.sin(z / 130 + np.where(off < 0, 3, 0)))
        H = 1.5 + 14 * ss(0, 70, d) + 40 * ss(60, 76, d) * kaya + ss(40, 460, d) * (35 + e * (430 + 180 * ss(600, 1800, d)))
    else:
        east = np.where(off < 0, 1.0, 0.85)
        kaya = np.maximum(0, np.sin(z / 203 + np.where(off < 0, 4, 1)))
        H = (2.6 + 22 * ss(26, 100, d) + kaya * (12 * ss(36, 43, d) + 9 * ss(54, 62, d))
             + ss(52, 340, d) * (34 + e * (270 + 150 * ss(700, 2200, d))) * east)
        mx, mz = centre(2300.0) - half(2300.0) - 260, 2300.0
        r = np.hypot(x - mx, z - mz)
        H = np.where(r < 300, H + (58 - H) * (1 - ss(150, 300, r)), H)
    return np.where(d <= 0, 0.0, H)

# ------------------------------------------------------------ 3. uçuş bölgesinde ince ayrıntı (4 m, damla aşındırması)
FX = 4.0
fx = np.arange(-1500, 1501, FX); fz = np.arange(-700, 4001, FX)
FXX, FZZ = np.meshgrid(fx, fz)
Hn = compose(FXX, FZZ)
base = Hn.copy()
FW = (np.abs(FXX - centre(FZZ)) - half(FZZ)) <= 0
def droplets(hh, batches, n, steps):
    ny, nx = hh.shape
    for b in range(batches):
        p = np.stack([rng.uniform(1, ny - 2, n), rng.uniform(1, nx - 2, n)])
        v = np.zeros((2, n)); sed = np.zeros(n); spd = np.ones(n); wat_ = np.ones(n)
        for s in range(steps):
            iy, ix = p[0].astype(int), p[1].astype(int); fy, fx_ = p[0] - iy, p[1] - ix
            a, bb, c, d = hh[iy, ix], hh[iy, ix + 1], hh[iy + 1, ix], hh[iy + 1, ix + 1]
            gy = (c - a) * (1 - fx_) + (d - bb) * fx_; gx = (bb - a) * (1 - fy) + (d - c) * fy
            old = a * (1 - fx_) * (1 - fy) + bb * fx_ * (1 - fy) + c * (1 - fx_) * fy + d * fx_ * fy
            v = v * 0.15 - np.stack([gy, gx]) * 0.85
            ln = np.hypot(v[0], v[1]); step = v / np.maximum(ln, 1e-6)
            q = p + step
            alive = (q[0] > 0) & (q[0] < ny - 2) & (q[1] > 0) & (q[1] < nx - 2) & (ln > 1e-4) & (wat_ > 0.05)
            q = np.where(alive, q, p)
            jy, jx = q[0].astype(int), q[1].astype(int); gyf, gxf = q[0] - jy, q[1] - jx
            new = (hh[jy, jx] * (1 - gxf) * (1 - gyf) + hh[jy, jx + 1] * gxf * (1 - gyf) + hh[jy + 1, jx] * (1 - gxf) * gyf + hh[jy + 1, jx + 1] * gxf * gyf)
            dh = new - old
            cap = np.maximum(-dh, 0.05) * spd * wat_ * 3.0
            dep = np.where((sed > cap) | (dh > 0), np.where(dh > 0, np.minimum(dh, sed), (sed - cap) * 0.25), 0.0)
            ero = np.where(dep <= 0, np.minimum((cap - sed) * 0.3, np.maximum(-dh, 0)), 0.0)
            ero = np.minimum(ero, 0.6)
            delta = np.where(alive, dep - ero, 0.0)
            for oy, ox, w in ((0, 0, (1 - fx_) * (1 - fy)), (0, 1, fx_ * (1 - fy)), (1, 0, (1 - fx_) * fy), (1, 1, fx_ * fy)):
                np.add.at(hh, (iy + oy, ix + ox), delta * w)
            sed = np.where(alive, sed - delta, 0)
            spd = np.sqrt(np.maximum(spd * spd - dh * 0.4, 0.05)); wat_ *= 0.97; p = q
        if b % 8 == 7: hh[:] = thermal(hh, 1.1, 2, FX)
    return hh
Hd = droplets(base.copy(), 40, 12000, 44)
delta = ndimage.gaussian_filter(Hd - base, 0.7)
for cell, amp, s in ((38, 2.6, 11), (13, 0.8, 12)):
    delta += (noise(len(fz), len(fx), cell, FX, s) - 0.5) * amp * ss(30, 140, np.abs(FXX - centre(FZZ)) - half(FZZ))
r = np.hypot(FXX - (centre(2300.0) - half(2300.0) - 260), FZZ - 2300.0) if PLACE == 'bogaz' else np.full(FXX.shape, 1e9)
edge = ss(0, 120, np.minimum(1500 - np.abs(FXX), np.minimum(FZZ + 700, 4000 - FZZ))) * ss(8, 60, np.abs(FXX - centre(FZZ)) - half(FZZ)) * ss(140, 260, r)
Dn = delta * edge

def height(x, z):
    H = compose(x, z)
    add = bil(Dn, x, z, fx[0], fz[0], FX) * ((np.abs(x) < 1500) & (z > -700) & (z < 4000))
    return np.where(H > 0, np.maximum(H + add, 1.2), 0.0)

# ------------------------------------------------------------ 4. haritalar (bükülmüş ızgara: uçuş hattında ~2,5 m)
W, Hh = 1024, 2048
mx = warp_x((np.arange(W) + 0.5) / W); mz = warp_z((np.arange(Hh) + 0.5) / Hh)
MX, MZ = np.meshgrid(mx, mz)
HM = height(MX, MZ)
d = np.abs(MX - centre(MZ)) - half(MZ)
wn = lambda cell, s: bil(noise(NZ * 3, NX * 3, cell, DX / 3, s), MX, MZ, xs[0], zs[0], DX / 3)
n1, n2, n3, n4 = wn(340, 31), wn(110, 32), wn(36, 33), wn(11, 34)
fl = bil(flow, MX, MZ, xs[0], zs[0], DX)
woodf = wn(260, 41) * 0.62 + wn(90, 42) * 0.38
thr = 0.43 if PLACE == 'dag' else 0.45
woods = ss(thr - 0.03, thr + 0.05, woodf + fl * 0.16) * ss(12, 70, d)
if PLACE == 'dag': woods *= 1 - ss(260, 340, HM + (n2 - 0.5) * 90)
else:
    rr = np.hypot(MX - (centre(2300.0) - half(2300.0) - 260), MZ - 2300.0); woods *= ss(150, 220, rr)
# normaller: korularda ağaç tepesi kabarcıkları
canopy = (wn(9, 51) * 0.6 + wn(4.5, 52) * 0.4) * 7 * woods
dzx = np.gradient(HM + canopy, mx, axis=1); dzz = np.gradient(HM + canopy, mz, axis=0)
ny = 1 / np.sqrt(1 + dzx ** 2 + dzz ** 2); nx_, nz_ = -dzx * ny, -dzz * ny
g0x = np.gradient(HM, mx, axis=1); g0z = np.gradient(HM, mz, axis=0)
slope = np.hypot(g0x, g0z)
# güneş gölgesi (yumuşak) ve ortam kapanması
sx, sy, sz = 0.62, 0.42, 0.55
L = np.hypot(sx, sz); sx, sz, tan = sx / L, sz / L, 0.42
occ = np.zeros_like(HM)
def hs(x, z): return np.where((np.abs(x) < 1500) & (z > -700) & (z < 4000), bil(Hn, x, z, fx[0], fz[0], FX) + bil(Dn, x, z, fx[0], fz[0], FX), bil(Hfar, x, z, xs[0], zs[0], DX))
Hfar = compose(XX, ZZ)
for s in (7, 12, 19, 28, 40, 56, 78, 108, 150, 205, 280, 380, 520):
    occ = np.maximum(occ, cl((hs(MX + sx * s, MZ + sz * s) - HM - s * tan) / (2.5 + s * 0.07), 0, 1))
sun = 1 - occ
ao = np.zeros_like(HM)
for rad, wgt in ((9, 0.35), (32, 0.35), (100, 0.3)):
    m = sum(hs(MX + rad * np.cos(a), MZ + rad * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 8, endpoint=False)) / 8
    ao += wgt * cl((m - HM) / (rad * 0.55), -0.35, 1)
ao = cl(1 - ao * 0.9, 0.35, 1)
# renk (sRGB)
def mix(a, b, t): return a + (np.array(b, float) - a) * t[..., None]
dag = PLACE == 'dag'
col = np.zeros((Hh, W, 3)) + (np.array([74, 108, 52]) if not dag else np.array([96, 132, 68]))
col = mix(col, (104, 134, 56), ss(0.42, 0.62, n2))          # taze çayır
col = mix(col, (138, 130, 80), ss(0.58, 0.76, n1) * 0.7)  # kuru ot
col = mix(col, (54, 86, 46), ss(0.35, 0.75, fl) * 0.85)     # dere içi
col = mix(col, (160, 134, 100), ss(0.8, 0.9, n3) * ss(0.4, 0.65, slope) * 0.18)  # toprak
if not dag:  # düzlükte tarlalar
    flat = (ss(0.34, 0.18, slope) * ss(180, 320, d) * ss(0.56, 0.62, wn(280, 61)))
    band = np.floor((MX * 0.8 + MZ * 0.45) / 30 + n1 * 2).astype(int) % 4
    for k, c in enumerate([(160, 144, 86), (88, 122, 52), (134, 108, 74), (116, 142, 62)]):
        col = mix(col, c, flat * (band == k))
rock = cl(ss(0.62, 1.05, slope + (n3 - 0.5) * 0.7) + (ss(300, 420, HM) * ss(0.5, 0.75, n2) if dag else 0), 0, 1)
strata = 0.9 + 0.2 * bil(ndimage.gaussian_filter1d(rng.random((4000, 1)), 2, axis=0) * np.ones((1, 2)), np.zeros_like(HM), HM * 2.2 + n2 * 40, 0, 0, 1)
rc = mix(np.zeros((Hh, W, 3)) + (146, 138, 124), (104, 106, 110), ss(0.4, 0.65, n1))
rc = mix(rc, (160, 132, 100), ss(0.55, 0.75, n2) * 0.7)
rc = rc * cl(strata, 0.8, 1.15)[..., None]
col = col + (rc - col) * rock[..., None]
col = mix(col, (112, 132, 70), ss(0.6, 0.72, n3) * rock * ss(1.5, 1.0, slope))  # basamak otları
col = mix(col, (176, 170, 150), ss(0.5, 0.8, fl) * rock * 0.6)                  # çakıl yelpazesi
# korular: iki yeşil, güz ve bahar öbekleri; tek tek tepeler
crown = wn(9, 51)
wc = mix(np.zeros((Hh, W, 3)) + (28, 58, 38), (50, 82, 38), ss(0.4, 0.62, wn(70, 43)))
wc = mix(wc, (106, 94, 40), ss(0.84, 0.88, wn(34, 44)))
wc = mix(wc, (170, 140, 140), ss(0.88, 0.9, wn(22, 45)) * 0)
wc = wc * (0.4 + 1.2 * crown)[..., None]
col = col + (wc - col) * woods[..., None]
col = mix(col, (202, 190, 160), ss(9, 2, d))      # kıyı taşı ve kum
col = mix(col, (112, 118, 100), ss(2.2, 0.4, d))  # ıslak şerit
if dag:
    snow = ss(330, 410, HM + (n2 - 0.5) * 120 + (fl - 0.4) * 80) * ss(1.7, 0.9, slope)
    col = mix(col, (236, 240, 246), snow)
col = col * (0.9 + 0.2 * n4)[..., None]
out = os.path.join(GAME, 'assets', 'arazi'); os.makedirs(out, exist_ok=True)
u8 = lambda a: cl(a + 0.5, 0, 255).astype(np.uint8)
Image.fromarray(u8(col)).save(f'{out}/{PLACE}-renk.webp', quality=86, method=5)
Image.fromarray(u8(np.stack([nx_ * 127.5 + 127.5, ny * 255, nz_ * 127.5 + 127.5], -1))).save(f'{out}/{PLACE}-normal.webp', quality=90, method=5)
Image.fromarray(u8(np.stack([sun * 255, ao * 255, woods * 255], -1))).save(f'{out}/{PLACE}-isik.webp', quality=88, method=5)
# oyunun okuduğu yükselti ve koru (aynı bükülmüş ızgara, köşe noktalı)
GW, GH = 384, 768
GX, GZ = np.meshgrid(warp_x(np.linspace(0, 1, GW)), warp_z(np.linspace(0, 1, GH)))
G = height(GX, GZ)
wsmall = ndimage.map_coordinates(woods, [np.linspace(0, Hh - 1, 384)[:, None] * np.ones((1, 192)), np.ones((384, 1)) * np.linspace(0, W - 1, 192)[None, :]], order=1)
data = {'w': GW, 'h': GH, 'step': 0.05, 'y': base64.b64encode(cl(G / 0.05, -32000, 32000).astype('<i2').tobytes()).decode(),
        'kw': 192, 'kh': 384, 'koru': base64.b64encode(u8(wsmall * 255).tobytes()).decode()}
if dag:
    json.dump(data, open(f'{out}/dag.json', 'w'))
else:
    open(os.path.join(GAME, 'arazi-veri.js'), 'w', newline='\n', encoding='utf-8').write("// art/bake-arazi.py çıktısı: Boğaz yükseltisi (oyun çarpışmayı buradan okur). Elle değiştirilmez.\nwindow.ARAZI = " + json.dumps(data) + ";\n")
print('max', round(float(G.max())), {f: os.path.getsize(f'{out}/{f}') // 1024 for f in os.listdir(out)})
# bakış için kabartı önizlemesi
shade = cl((nx_ * 0.62 + ny * 0.42 + nz_ * 0.55) / 0.93, 0, 1) * (0.4 + 0.6 * sun)
prev = cl(col * (0.35 + 0.85 * shade)[..., None] * (0.6 + 0.4 * ao)[..., None], 0, 255)
Image.fromarray(u8(prev[::-1, ::-1])).resize((512, 1024)).save(os.path.join(HERE, 'drafts', f'{PLACE}-onizleme.jpg'))
