# Tarçın, OpenVibeModel yöntemiyle: tek kaynaşmış hacim (blokaj) -> dörtgen yeniden örgü (QuadriFlow)
# -> UV + boyanmış 1024 doku -> tek iskelet -> şekil anahtarları (kirp, gul) -> hareketler -> GLB.
# Yöntem: github.com/Somiona/OpenVibeModel (MIT), skills/ovm-blockout-sculpt, ovm-poly-topology, ovm-rig-perform.
# Sahip sınırı: yalnız arka planda:  blender -b --factory-startup --python samur_ovm.py -- <çıkış.glb> [kayıt.blend]
import bpy, bmesh, sys, math, time
import numpy as np
from mathutils import Vector, Matrix, Quaternion, Euler

ARGS = sys.argv[sys.argv.index('--') + 1:]
T0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def lin(c):
    return tuple(((x / 255 / 12.92) if x / 255 <= 0.04045 else (((x / 255) + 0.055) / 1.055) ** 2.4) for x in c)

# ------------------------------------------------------------------ 1. blokaj: tek hacim
def ico(bm, c, r, sub=3, rot=None):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    M = Matrix.Translation(Vector(c)) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal(Vector((r[0], r[1], r[2], 1)))
    bmesh.ops.transform(bm, matrix=M, verts=ret['verts'])

def chain(bm, a, b, ra, rb, n=12, sub=2):
    a, b = Vector(a), Vector(b)
    for i in range(n + 1):
        t = i / n
        r = ra + (rb - ra) * t
        ico(bm, a.lerp(b, t), (r, r, r), sub)

def mesh_from(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob

def active(ob):
    for o in scene.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob

def modifier(ob, kind, **kw):
    active(ob)
    m = ob.modifiers.new('m', kind)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)

bm = bmesh.new()
# gövde: uzun, yumuşak bir tüp; karın hafif dolgun (samur silueti)
ico(bm, (0, 0.035, 0.47), (0.235, 0.22, 0.19))
ico(bm, (0, -0.02, 0.62), (0.255, 0.235, 0.25))
ico(bm, (0, -0.005, 0.85), (0.225, 0.20, 0.26))
ico(bm, (0, 0.0, 1.04), (0.19, 0.17, 0.18))
chain(bm, (0, 0.0, 1.08), (0, -0.02, 1.27), 0.175, 0.175, 6, 3)   # boyun: kalın
# baş: yassı ve geniş
ico(bm, (0, -0.01, 1.445), (0.335, 0.27, 0.205))
ico(bm, (0, -0.02, 1.385), (0.365, 0.235, 0.155))
for s in (-1, 1):
    ico(bm, (s * 0.20, -0.11, 1.36), (0.18, 0.15, 0.12))            # yanak
    ico(bm, (s * 0.098, -0.262, 1.335), (0.145, 0.112, 0.098))      # geniş ağızlık yastığı
    ico(bm, (s * 0.14, -0.215, 1.525), (0.095, 0.07, 0.05))         # kaş tümseği
    ico(bm, (s * 0.345, 0.035, 1.53), (0.062, 0.042, 0.062))        # kulak: küçük, alçak, yanda
ico(bm, (0, -0.255, 1.40), (0.12, 0.11, 0.075))                     # burun sırtı
ico(bm, (0, -0.22, 1.255), (0.12, 0.09, 0.05))                      # çene
for dx, lean in ((-0.035, -0.04), (0.035, 0.05)):                   # küçük perçem
    chain(bm, (dx, -0.11, 1.625), (dx + lean, -0.17, 1.70), 0.04, 0.01, 8)
for s in (-1, 1):
    # kısa kol ve küçük perdeli el
    chain(bm, (s * 0.165, -0.01, 1.03), (s * 0.30, -0.04, 0.86), 0.092, 0.068)
    chain(bm, (s * 0.30, -0.04, 0.86), (s * 0.385, -0.12, 0.72), 0.068, 0.056)
    ico(bm, (s * 0.405, -0.135, 0.68), (0.072, 0.066, 0.068))
    for k in range(3):
        chain(bm, (s * (0.385 + k * 0.032), -0.155 - 0.004 * k, 0.655), (s * (0.39 + k * 0.046), -0.185, 0.60 + k * 0.007), 0.027, 0.022, 5)
    chain(bm, (s * 0.375, -0.16, 0.70), (s * 0.335, -0.20, 0.665), 0.027, 0.022, 5)
    # kısa bacak ve geniş perdeli ayak
    chain(bm, (s * 0.145, 0.03, 0.43), (s * 0.18, -0.02, 0.24), 0.135, 0.095)
    chain(bm, (s * 0.18, -0.02, 0.24), (s * 0.19, 0.015, 0.10), 0.09, 0.072)
    ico(bm, (s * 0.195, -0.055, 0.06), (0.105, 0.145, 0.058))
    for k in (-1, 0, 1):
        chain(bm, (s * 0.195 + k * 0.038, -0.09, 0.046), (s * 0.195 + k * 0.10, -0.24 + abs(k) * 0.035, 0.035), 0.043, 0.031, 6)
    ico(bm, (s * 0.195, -0.155, 0.034), (0.10, 0.078, 0.018))
TAIL = [(0, 0.14, 0.50), (0, 0.41, 0.29), (0, 0.68, 0.18), (0, 0.93, 0.14), (0, 1.15, 0.18)]
for (a, ra, b, rb) in ((TAIL[0], 0.21, TAIL[1], 0.185), (TAIL[1], 0.185, TAIL[2], 0.148), (TAIL[2], 0.148, TAIL[3], 0.11), (TAIL[3], 0.11, TAIL[4], 0.048)):
    chain(bm, a, b, ra, rb, 22)
body = mesh_from('tarcin', bm)
modifier(body, 'REMESH', mode='VOXEL', voxel_size=0.0125)
modifier(body, 'SMOOTH', factor=0.65, iterations=7)
# kulak çanağı ve ağız yarığı: hacmi oy
def dent(center, radius, push):
    for v in body.data.vertices:
        d = (v.co - Vector(center)).length
        if d < radius: v.co += Vector(push) * (1 - (d / radius) ** 2)
for s in (-1, 1): dent((s * 0.345, -0.01, 1.53), 0.045, (0, 0.028, 0))
for k in range(-6, 7):
    x = k * 0.017
    dent((x, -0.31 + abs(x) * 0.35, 1.272 + (x / 0.11) ** 2 * 0.014), 0.019, (0, 0.012, 0))

# ------------------------------------------------------------------ 2. dörtgen yeniden örgü
# QuadriFlow tek parça ve tutarlı yüzey ister: kopuk kırıntılar atılır.
bm = bmesh.new(); bm.from_mesh(body.data)
seen, islands = set(), []
for v in bm.verts:
    if v in seen: continue
    stack, isl = [v], []; seen.add(v)
    while stack:
        a_ = stack.pop(); isl.append(a_)
        for e in a_.link_edges:
            o_ = e.other_vert(a_)
            if o_ not in seen: seen.add(o_); stack.append(o_)
    islands.append(isl)
islands.sort(key=len)
bmesh.ops.delete(bm, geom=[v for isl in islands[:-1] for v in isl], context='VERTS')
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(body.data); bm.free()
active(body)
bpy.ops.object.quadriflow_remesh(target_faces=8400, use_mesh_symmetry=True, use_preserve_sharp=False, use_preserve_boundary=False, smooth_normals=True, mode='FACES')
modifier(body, 'SMOOTH', factor=0.25, iterations=1)
for p in body.data.polygons: p.use_smooth = True

# ------------------------------------------------------------------ 3. atkı (dörtgen halka + sarkan uç)
def grid(name, rows, cols, fn, wrap=False):
    verts = [fn(i / rows, j / cols) for i in range(rows + (0 if wrap else 1)) for j in range(cols)]
    n = rows if wrap else rows + 1
    faces = []
    for i in range(rows):
        for j in range(cols):
            a, b = i * cols + j, i * cols + (j + 1) % cols
            c, d = ((i + 1) % n) * cols + (j + 1) % cols, ((i + 1) % n) * cols + j
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    return ob

def ring(u, v):
    a, t = u * math.tau, v * math.tau
    rx, ry = 0.192 + 0.01 * math.sin(a * 2), 0.178
    r = 0.048 + 0.005 * math.sin(a * 9 + t)
    return (math.cos(a) * (rx + r * math.cos(t)), -0.012 + math.sin(a) * (ry + r * math.cos(t)), 1.16 + math.sin(a) * 0.035 + r * math.sin(t) * 0.9)

def hang(u, v):
    t = v * math.tau
    x = 0.09 + 0.05 * u
    y = -0.195 - 0.075 * math.sin(u * 2.4) - 0.01 * u
    z = 1.145 - 0.17 * u
    return (x + math.cos(t) * (0.05 + 0.018 * u), y + math.sin(t) * 0.022, z + math.sin(t) * 0.004)

scarf = grid('atki', 36, 10, ring, wrap=True)
end = grid('atkiUcu', 9, 10, hang)
for o in (scarf, end):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.holes_fill(bm, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

# ------------------------------------------------------------------ 4. UV ve boyanmış doku
cloth = [scarf, end]
for o in [body] + cloth:
    o.data.attributes.new('part', 'INT', 'FACE')
    val = 0 if o is body else 1
    o.data.attributes['part'].data.foreach_set('value', [val] * len(o.data.polygons))
active(body)
for o in cloth: o.select_set(True)
bpy.ops.object.join()
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.006)
bpy.ops.object.mode_set(mode='OBJECT')

SIZE = 1024
me = body.data
me.calc_loop_triangles()
uvs = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uvs); uvs = uvs.reshape(-1, 2)
co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
nor = np.array([v.normal for v in me.vertices])
part = np.empty(len(me.polygons), dtype=int); me.attributes['part'].data.foreach_get('value', part)
pos_img = np.zeros((SIZE, SIZE, 3)); nor_img = np.zeros((SIZE, SIZE, 3)); part_img = np.full((SIZE, SIZE), -1)
for tri in me.loop_triangles:
    p = uvs[list(tri.loops)] * SIZE - 0.5
    lo = np.floor(p.min(0) - 1).astype(int).clip(0, SIZE - 1); hi = np.ceil(p.max(0) + 1).astype(int).clip(0, SIZE - 1)
    gx, gy = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
    d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
    if abs(d) < 1e-9: continue
    a = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d
    b = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d
    c = 1 - a - b
    m = (a >= -0.08) & (b >= -0.08) & (c >= -0.08)
    m &= (part_img[gy, gx] < 0) | ((a >= 0) & (b >= 0) & (c >= 0))
    w = np.stack([a[m], b[m], c[m]], 1)
    vi = list(tri.vertices)
    pos_img[gy[m], gx[m]] = w @ co[vi]
    nor_img[gy[m], gx[m]] = w @ nor[vi]
    part_img[gy[m], gx[m]] = part[tri.polygon_index]

def noise3(p, f):
    q = p * f
    i = np.floor(q); t = q - i; t = t * t * (3 - 2 * t)
    def h(off):
        k = i + off
        return np.mod(np.sin(k[..., 0] * 127.1 + k[..., 1] * 311.7 + k[..., 2] * 74.7) * 43758.5453, 1.0)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                wgt = (t[..., 0] if dx else 1 - t[..., 0]) * (t[..., 1] if dy else 1 - t[..., 1]) * (t[..., 2] if dz else 1 - t[..., 2])
                out = out + h(np.array([dx, dy, dz])) * wgt
    return out

def smooth01(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def blend(c, col, k): return c + (np.array(col, float) - c) * np.clip(k, 0, 1)[..., None]

mask = part_img >= 0
P = pos_img[mask]; N = nor_img[mask]; K = part_img[mask]
x, y, z = P[:, 0], P[:, 1], P[:, 2]
ax = np.abs(x)
n1 = noise3(P, 22.0); n2 = noise3(P, 70.0)
streak = noise3(P * np.array([1.0, 1.0, 0.22]), 150.0)      # dikey kürk tutamları
wob = (n1 - 0.5) * 0.028 + (streak - 0.5) * 0.022
BROWN, DARK, LIGHT, CREAM = (156, 90, 46), (100, 56, 32), (190, 118, 62), (247, 222, 178)
C = np.tile(np.array(BROWN, float), (len(P), 1))
C = blend(C, DARK, smooth01((y - 0.04) * 4) * 0.8)                 # sırt koyu
C = blend(C, LIGHT, smooth01((-N[:, 2]) * 0.2 + (n1 - 0.55) * 1.6) * 0.55)
# boğaz, göğüs, karın: tek krem şerit
belly = 1 - np.sqrt((x / 0.19) ** 2 + ((z - 0.80) / 0.48) ** 2)
C = blend(C, CREAM, smooth01((belly + wob * 4) * 6) * smooth01((-y - 0.04) * 14))
def blob(cx, cz, rx, rz): return 1 - np.sqrt(((ax - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)
# geniş açık ağızlık, yanak ve çene; alın ve göz üstü kahverengi kalır
face = np.maximum.reduce([blob(0.07, 1.33, 0.22, 0.115), blob(0.22, 1.335, 0.19, 0.10), blob(0.0, 1.23, 0.24, 0.10), blob(0.0, 1.17, 0.2, 0.09)])
C = blend(C, CREAM, smooth01((face + wob * 5) * 5) * smooth01((-y - 0.08) * 16) * (z < 1.46))
# ağızlık yastıkları daha açık, bıyık noktaları
C = blend(C, (255, 240, 212), smooth01(blob(0.098, 1.33, 0.13, 0.08) * 1.6) * smooth01((-y - 0.28) * 20))
for fx, fz in ((0.085, 1.338), (0.125, 1.35), (0.108, 1.312), (0.155, 1.32), (0.15, 1.292)):
    C = blend(C, (150, 104, 74), smooth01(blob(fx, fz, 0.0095, 0.0095) * 2.5) * smooth01((-y - 0.22) * 14))
# burun sırtı koyu yaması ve göz çevresi açık halka
bridge = 1 - np.sqrt((x / 0.07) ** 2 + ((z - 1.455) / 0.075) ** 2)
C = blend(C, (142, 84, 48), smooth01(bridge * 2.2) * smooth01((-y - 0.22) * 16))
C = blend(C, (228, 178, 122), smooth01(blob(0.158, 1.478, 0.178, 0.158) * 2.4) * smooth01((-y - 0.14) * 14) * 0.92)
C = blend(C, (244, 150, 118), smooth01(blob(0.27, 1.37, 0.07, 0.045) * 1.6) * smooth01((-y - 0.08) * 14) * 0.4)
# kulak içi
C = blend(C, (176, 104, 82), smooth01(blob(0.345, 1.53, 0.038, 0.04) * 2) * (y < 0.06))
C = blend(C, LIGHT, smooth01((z - 1.66) * 22))
# eller ve ayaklar koyu, kuyruk ucu krem
C = blend(C, DARK, smooth01((0.74 - z) * 14) * smooth01((ax - 0.31) * 30))
C = blend(C, DARK, smooth01((0.16 - z) * 14) * (y < 0.14))
C = blend(C, (176, 122, 80), smooth01((y - 0.80 + wob * 3) * 2.0) * 0.4)   # kuyruk ucu: açık kahveye yumuşak geçiş
# dudak çizgisi
mz = 1.262 + (x / 0.11) ** 2 * 0.034                      # gülen ağız: uçlar yukarıda
C = blend(C, (104, 52, 40), smooth01(1 - np.abs(z - mz) / 0.011) * (ax < 0.135) * (y < -0.22))
# kürk dokusu
C = C * (0.86 + 0.20 * streak[:, None] + 0.10 * (n2[:, None] - 0.5))
# pişmiş yumuşak gölge: çene altı, koltuk altı, bacak arası
ao = 1 - 0.26 * smooth01(1 - np.abs(z - 1.20) / 0.09) * (y < 0.02) - 0.18 * smooth01(1 - np.abs(z - 0.40) / 0.11) * smooth01(1 - ax / 0.2) - 0.14 * smooth01(-N[:, 2])
C = C * ao[:, None]
# atkı: kırmızı-krem çizgili örgü
s = K == 1
band = ((np.floor((np.arctan2(y, x) + 7) * 5.0) % 4 == 0) & (z > 1.085)) | ((np.floor(z * 36) % 3 == 0) & (z <= 1.085))
cloth_col = np.where(band[:, None], np.array((250, 230, 188), float), np.array((213, 56, 44), float))
knit = 0.86 + 0.14 * np.sin(z * 330 + np.arctan2(y, x) * 40) * np.sin(x * 260 + y * 190) + 0.06 * (n2 - 0.5)
C[s] = (cloth_col * knit[:, None])[s]
img_np = np.zeros((SIZE, SIZE, 4)); img_np[..., 3] = 1
img_np[mask, :3] = np.clip(C / 255, 0, 1)
# kenar taşırma: dikiş çizgisi görünmesin
have = mask.copy()
for _ in range(8):
    for ax_, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
        src = np.roll(have, sh, ax_) & ~have
        img_np[src, :3] = np.roll(img_np[..., :3], sh, ax_)[src]
        have |= src
image = bpy.data.images.new('tarcin', SIZE, SIZE, alpha=True)
image.pixels.foreach_set(img_np.astype(np.float32).ravel())
image.pack()

def material(name, rough, tex=None, vcol=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    if tex:
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = tex
        nt.links.new(n.outputs['Color'], b.inputs['Base Color'])
    if vcol:
        n = nt.nodes.new('ShaderNodeVertexColor'); n.layer_name = vcol
        nt.links.new(n.outputs['Color'], b.inputs['Base Color'])
    return m

fur = material('kurk', 0.82, tex=image)
gloss = material('parlak', 0.08, vcol='Col')
me.materials.clear(); me.materials.append(fur)
me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', [1.0] * len(me.vertices) * 4)
me.attributes.remove(me.attributes['part'])

# ------------------------------------------------------------------ 5. parlak parçalar: göz, burun, bıyık, dil
def gloss_part(name, bm, color, bone, shape=None):
    ob = mesh_from(name, bm)
    ob.data.materials.append(gloss)
    for p in ob.data.polygons: p.use_smooth = True
    a = ob.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', [*lin(color), 1.0] * len(ob.data.vertices))
    uv = ob.data.uv_layers.new(name=me.uv_layers.active.name)
    ob.vertex_groups.new(name=bone).add(range(len(ob.data.vertices)), 1.0, 'REPLACE')
    if shape: ob.vertex_groups.new(name=shape).add(range(len(ob.data.vertices)), 1.0, 'REPLACE')
    return ob

def surface_y(x_, z_):
    hit, loc, n, i = body.ray_cast(Vector((x_, -2, z_)), Vector((0, 1, 0)))
    return loc.y if hit else -0.27

parts = []
EYES = {}
for s, side in ((-1, 'L'), (1, 'R')):
    ex, ez = s * 0.152, 1.472
    ey = surface_y(ex, ez) + 0.024
    EYES[side] = Vector((ex, ey, ez))
    bm = bmesh.new(); ico(bm, (ex, ey, ez), (0.083, 0.056, 0.086), 3)
    parts.append(gloss_part('goz' + side, bm, (20, 11, 9), 'head', 'eye' + side))
    bm = bmesh.new()
    ico(bm, (ex - 0.022, ey - 0.048, ez + 0.028), (0.027, 0.011, 0.029), 3)
    ico(bm, (ex + 0.022, ey - 0.052, ez - 0.024), (0.013, 0.008, 0.013), 2)
    parts.append(gloss_part('parilti' + side, bm, (255, 255, 255), 'head', 'eye' + side))
    bm = bmesh.new()
    brow = [(0.095, 1.592), (0.14, 1.606), (0.19, 1.592)]          # yukarı kavis: güler yüz
    for (bx0, bz0), (bx1, bz1) in zip(brow, brow[1:]):
        chain(bm, (s * bx0, surface_y(s * bx0, bz0) - 0.003, bz0), (s * bx1, surface_y(s * bx1, bz1) - 0.002, bz1), 0.0085, 0.0075, 6, 1)
    parts.append(gloss_part('kas' + side, bm, (88, 46, 26), 'head'))
    bm = bmesh.new()
    for k, (dz, lift) in enumerate(((0.032, 0.07), (0.004, 0.02), (-0.024, -0.035), (-0.046, -0.08))):
        a = Vector((s * 0.135, surface_y(s * 0.135, 1.33 + dz) + 0.004, 1.33 + dz))
        b = Vector((s * 0.52, a.y + 0.10, 1.33 + dz + lift))
        prev = a
        for j in range(1, 7):
            t = j / 6
            cur = a.lerp(b, t) + Vector((0, -0.03 * math.sin(t * math.pi), -0.03 * t * t))
            d = cur - prev
            r = 0.0058 * (1 - t * 0.65)
            ret = bmesh.ops.create_cone(bm, cap_ends=False, segments=3, radius1=r, radius2=r * 0.85, depth=d.length,
                                        matrix=Matrix.Translation((prev + cur) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
            prev = cur
    parts.append(gloss_part('biyik' + side, bm, (255, 248, 232), 'head'))
ny = surface_y(0, 1.392)
bm = bmesh.new()
ico(bm, (0, ny - 0.006, 1.398), (0.098, 0.048, 0.052), 3)      # iri koyu burun
ico(bm, (0, ny - 0.004, 1.366), (0.044, 0.034, 0.034), 2)
parts.append(gloss_part('burun', bm, (36, 22, 20), 'head'))
my = surface_y(0, 1.25)
bm = bmesh.new(); ico(bm, (0, my + 0.012, 1.25), (0.045, 0.020, 0.022), 2)
parts.append(gloss_part('dil', bm, (196, 82, 80), 'head', 'agiz'))

# ------------------------------------------------------------------ 6. tek iskelet
arm_data = bpy.data.armatures.new('iskelet'); rig = bpy.data.objects.new('iskelet', arm_data); scene.collection.objects.link(rig)
active(rig); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, head, tail, parent=None):
    b = arm_data.edit_bones.new(name); b.head = head; b.tail = tail
    if parent: b.parent = arm_data.edit_bones[parent]
    return b
bone('hips', (0, 0.02, 0.43), (0, 0.0, 0.66))
bone('spine', (0, 0.0, 0.66), (0, 0.0, 0.92), 'hips')
bone('chest', (0, 0.0, 0.92), (0, -0.01, 1.13), 'spine')
bone('head', (0, -0.01, 1.13), (0, -0.02, 1.64), 'chest')
for s, side in ((-1, 'L'), (1, 'R')):
    bone('arm' + side, (s * 0.165, -0.01, 1.03), (s * 0.30, -0.04, 0.86), 'chest')
    bone('fore' + side, (s * 0.30, -0.04, 0.86), (s * 0.385, -0.12, 0.72), 'arm' + side)
    bone('hand' + side, (s * 0.385, -0.12, 0.72), (s * 0.41, -0.17, 0.61), 'fore' + side)
    bone('thigh' + side, (s * 0.14, 0.03, 0.43), (s * 0.18, -0.02, 0.24), 'hips')
    bone('shin' + side, (s * 0.18, -0.02, 0.24), (s * 0.19, 0.015, 0.09), 'thigh' + side)
    bone('foot' + side, (s * 0.19, 0.015, 0.09), (s * 0.20, -0.20, 0.04), 'shin' + side)
for i in range(4):
    bone('tail%d' % i, TAIL[i], TAIL[i + 1], 'hips' if i == 0 else 'tail%d' % (i - 1))
bpy.ops.object.mode_set(mode='OBJECT')

# Ağırlıklar: her köşe, en yakın kemik parçalarına (en çok 3) uzaklığıyla.
segs = {b.name: (np.array(b.head_local), np.array(b.tail_local), ) for b in arm_data.bones}
radius = {'hips': 0.22, 'spine': 0.22, 'chest': 0.17, 'head': 0.27}
for s in 'LR':
    radius.update({'arm' + s: 0.08, 'fore' + s: 0.06, 'hand' + s: 0.07, 'thigh' + s: 0.11, 'shin' + s: 0.08, 'foot' + s: 0.08})
for i, r in enumerate((0.19, 0.16, 0.12, 0.08)): radius['tail%d' % i] = r
names = list(segs)
co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
D = np.zeros((len(co), len(names)))
for j, n in enumerate(names):
    a, b = segs[n]; ab = b - a
    t = np.clip(((co - a) @ ab) / (ab @ ab), 0, 1)
    D[:, j] = np.maximum(np.linalg.norm(co - (a + t[:, None] * ab), axis=1) - radius[n] * 0.8, 0.012)
# Baş tek parça döner; kollar öbür yanı çekmez.
for j, n in enumerate(names):
    D[(co[:, 2] > 1.24) & (n != 'head'), j] += (1 if n != 'head' else 0) * 1.0
    if n == 'head': D[co[:, 2] < 1.11, j] += 1.0
    if n[-1] in 'LR':
        D[co[:, 0] * (-1 if n[-1] == 'L' else 1) < 0.02, j] += 1.0
    if n.startswith(('arm', 'fore', 'hand')):
        D[np.abs(co[:, 0]) < 0.20, j] += 0.25
    if n.startswith('tail'):
        D[co[:, 1] < 0.2, j] += 0.6
    elif n in ('hips', 'spine', 'thighL', 'thighR'):
        D[co[:, 1] > 0.34, j] += 0.6
W = D ** -4.0
order = np.argsort(-W, axis=1)
keep = np.zeros_like(W)
rows = np.arange(len(co))
for k in range(3): keep[rows, order[:, k]] = W[rows, order[:, k]]
keep /= keep.sum(1, keepdims=True)
for j, n in enumerate(names):
    g = body.vertex_groups.new(name=n)
    for i in np.nonzero(keep[:, j] > 0.01)[0]: g.add([int(i)], float(keep[i, j]), 'REPLACE')
# ağırlık yumuşatma
active(body)
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=3)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')

active(body)
for p_ in parts: p_.select_set(True)
bpy.ops.object.join()
body.parent = rig
m = body.modifiers.new('iskelet', 'ARMATURE'); m.object = rig

# ------------------------------------------------------------------ 7. şekil anahtarları
body.shape_key_add(name='Basis', from_mix=False)
vg = {g.name: g.index for g in body.vertex_groups}
def members(name):
    gi = vg[name]
    return [v.index for v in me.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups)]
blink = body.shape_key_add(name='kirp', from_mix=False)
for side in 'LR':
    c = EYES[side]
    for i in members('eye' + side):
        p_ = me.vertices[i].co
        blink.data[i].co = Vector((p_.x, p_.y + 0.004, c.z - 0.012 + (p_.z - c.z) * 0.07 + 0.014 * (1 - ((p_.x - c.x) / 0.083) ** 2)))
smile = body.shape_key_add(name='gul', from_mix=False)
for v in me.vertices:
    p_ = v.co
    if p_.y > -0.14 or not (1.18 < p_.z < 1.44): continue
    k = max(0, 1 - math.hypot((abs(p_.x) - 0.13) / 0.13, (p_.z - 1.29) / 0.11))
    if k > 0: smile.data[v.index].co = p_ + Vector((math.copysign(0.022, p_.x) * k, -0.004 * k, 0.048 * k))
for i in members('agiz'):
    p_ = me.vertices[i].co
    smile.data[i].co = Vector((p_.x * 1.35, p_.y - 0.006, 1.25 + (p_.z - 1.25) * 1.6 - 0.006))

# ------------------------------------------------------------------ 8. hareketler
rig.animation_data_create()
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
rest = {b.name: b.matrix_local.to_quaternion() for b in arm_data.bones}
def pose(frame, rot, lift=(0, 0, 0)):
    for pb in rig.pose.bones:
        e = rot.get(pb.name, (0, 0, 0))
        q = Euler(e, 'XYZ').to_quaternion()
        pb.rotation_quaternion = rest[pb.name].inverted() @ q @ rest[pb.name]
        pb.keyframe_insert('rotation_quaternion', frame=frame)
    h = rig.pose.bones['hips']
    h.location = rest['hips'].inverted() @ Vector(lift)
    h.keyframe_insert('location', frame=frame)
def clip(name, frames):
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    for f, rot, lift in frames: pose(f, rot, lift)
    tr = rig.animation_data.nla_tracks.new(); tr.name = name
    st = tr.strips.new(name, 1, act); st.name = name
    rig.animation_data.action = None

# Eksenler: X sağ, Y geri, Z yukarı. Eksi X dönüşü kolu/bacağı öne götürür.
def pair(d, name, rx, ry=0, rz=0, mirror=True):
    d[name + 'R'] = (rx, ry, rz)
    if mirror: d[name + 'L'] = (rx, -ry, -rz)

def idle(t):
    s = math.sin(t * math.tau)
    d = {'spine': (0.015 * s, 0, 0), 'head': (-0.02 * s, 0, 0.06 * math.sin(t * math.tau * 0.5)),
         'tail1': (0, 0, 0.18 * s), 'tail2': (0, 0, 0.22 * math.sin(t * math.tau - 0.8)), 'tail3': (0, 0, 0.25 * math.sin(t * math.tau - 1.6))}
    pair(d, 'arm', 0.0, 0.04 * s)
    return d, (0, 0, 0.012 * s)
def run(t):
    a = t * math.tau; s = math.sin(a)
    d = {'hips': (0.12, 0, 0.08 * s), 'spine': (0.16, 0, -0.10 * s), 'chest': (0.05, 0, -0.08 * s), 'head': (-0.28, 0, 0.08 * s),
         'tail0': (0.15 * math.sin(a * 2), 0, 0.16 * s), 'tail1': (0.12 * math.sin(a * 2 - 0.9), 0, 0.22 * math.sin(a - 0.9)), 'tail2': (0.18, 0, 0.26 * math.sin(a - 1.7)), 'tail3': (0.2, 0, 0.3 * math.sin(a - 2.4))}
    for side, ph in (('L', 0.0), ('R', math.pi)):
        k = math.sin(a + ph); c = math.cos(a + ph)
        d['thigh' + side] = (-0.9 * k - 0.1, 0, 0)
        d['shin' + side] = (0.55 + 0.75 * max(0, c), 0, 0)
        d['foot' + side] = (0.35 * k, 0, 0)
        m = 1 if side == 'R' else -1
        d['arm' + side] = (0.95 * k, -0.28 * m, 0)
        d['fore' + side] = (-1.0 - 0.25 * k, 0, 0)
    return d, (0, 0, 0.07 * abs(math.cos(a)) - 0.03)
def slide(t):
    w = math.sin(t * math.tau)
    d = {'hips': (1.40, 0.04 * w, 0), 'spine': (0.06, 0, 0), 'chest': (-0.08, 0, 0), 'head': (-1.25, 0, 0.05 * w),
         'tail0': (-0.90, 0, 0.14 * w), 'tail1': (-0.25, 0, 0.2 * w), 'tail2': (0.06, 0, 0.24 * w), 'tail3': (0.12, 0, 0.28 * w)}
    pair(d, 'arm', -2.35, -0.25, 0); pair(d, 'fore', -0.35); pair(d, 'thigh', 0.15, -0.08); pair(d, 'shin', 0.25); pair(d, 'foot', 0.7)
    return d, (0, 0, -0.15)
def jump(t):
    u = math.sin(t * math.pi)
    d = {'spine': (0.1 * u, 0, 0), 'head': (-0.18 * u, 0, 0), 'tail0': (0.45 * u, 0, 0), 'tail1': (0.3 * u, 0, 0), 'tail2': (0.25 * u, 0, 0)}
    pair(d, 'arm', -1.2 * u, -0.5 * u); pair(d, 'fore', -0.5 * u)
    pair(d, 'thigh', -1.15 * u, -0.1 * u); pair(d, 'shin', 1.6 * u); pair(d, 'foot', 0.4 * u)
    return d, (0, 0, 0.04 * u)
def throw(t):
    back = max(0, min(1, t / 0.35)); go = max(0, min(1, (t - 0.35) / 0.25)); rel = max(0, min(1, (t - 0.65) / 0.35))
    arm = (-1.0 * back - 1.8 * go) * (1 - rel)
    d = {'spine': ((-0.22 * back + 0.5 * go) * (1 - rel), 0, 0), 'head': ((0.1 * back - 0.2 * go) * (1 - rel), 0, 0), 'tail0': (0.3 * go * (1 - rel), 0, 0)}
    pair(d, 'arm', arm, -0.2 * (1 - rel)); pair(d, 'fore', -1.5 * back * (1 - go))
    return d, (0, 0, -0.04 * back * (1 - go))
def happy(t):
    a = t * math.tau; hop = abs(math.sin(a))
    d = {'head': (-0.15, 0.12 * math.sin(a), 0), 'spine': (-0.08, 0, 0), 'tail1': (0, 0, 0.5 * math.sin(a * 2)), 'tail2': (0, 0, 0.5 * math.sin(a * 2 - 1))}
    pair(d, 'arm', -0.35, -2.0 - 0.25 * math.sin(a * 2)); pair(d, 'fore', -0.4, -0.3); pair(d, 'thigh', -0.55 * hop); pair(d, 'shin', 0.8 * hop)
    return d, (0, 0, 0.16 * hop)
def sad(t):
    s = math.sin(t * math.tau)
    d = {'spine': (0.22, 0, 0), 'chest': (0.14, 0, 0), 'head': (0.30, 0.03 * s, 0.05 * s), 'tail0': (-0.25, 0, 0), 'tail1': (-0.12, 0, 0.08 * s)}
    pair(d, 'arm', 0.1, 0.35); pair(d, 'fore', -0.15)
    return d, (0, 0, -0.035)

for name, fn, frames, step in (('bekle', idle, 48, 6), ('kos', run, 16, 2), ('kay', slide, 16, 4), ('zipla', jump, 20, 4), ('at', throw, 24, 3), ('sevin', happy, 24, 3), ('uzul', sad, 32, 8)):
    keys = [(1 + f, *fn(f / frames)) for f in range(0, frames + 1, step)]
    clip(name, keys)
for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
scene.render.fps = 30

tris = sum(len(p_.vertices) - 2 for p_ in me.polygons)
quads = sum(1 for p_ in me.polygons if len(p_.vertices) == 4)
bpy.ops.export_scene.gltf(filepath=ARGS[0], export_format='GLB', export_animation_mode='NLA_TRACKS', export_force_sampling=True,
                          export_vertex_color='ACTIVE', export_image_format='JPEG', export_image_quality=88, export_yup=True,
                          export_skins=True, export_morph=True)
if len(ARGS) > 1: bpy.ops.wm.save_as_mainfile(filepath=ARGS[1], compress=True)
if len(me.polygons) > 20000: raise SystemExit('dörtgen örgü başarısız: %d yüz' % len(me.polygons))
print('OZET ucgen=%d yuz=%d dortgen=%d kose=%d malzeme=%d sure=%.0fs' % (tris, len(me.polygons), quads, len(me.vertices), len(me.materials), time.time() - T0))
