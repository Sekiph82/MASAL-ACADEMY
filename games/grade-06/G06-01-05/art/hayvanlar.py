# Tarçın (su samuru) ve kaz: kendi modelimiz. Blender 5 arka planda çalışır:
#   blender --background --python hayvanlar.py -- <çıktı klasörü>
# Her parça ayrı nesne, kökü ekleminde: oyun parçaları kendisi oynatır.
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1]

def lin(c):
    return tuple(((x / 255 / 12.92) if x / 255 <= 0.04045 else (((x / 255) + 0.055) / 1.055) ** 2.4) for x in c)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rough=0.8):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    att = nt.nodes.new('ShaderNodeVertexColor')
    att.layer_name = 'Col'
    nt.links.new(att.outputs['Color'], bsdf.inputs['Base Color'])
    return m

def ico(bm, c, r, sub=3):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    M = Matrix.Translation(Vector(c)) @ Matrix.Diagonal(Vector((r[0], r[1], r[2], 1)))
    bmesh.ops.transform(bm, matrix=M, verts=ret['verts'])

def chain(bm, a, b, ra, rb, n=10):
    a, b = Vector(a), Vector(b)
    for i in range(n + 1):
        t = i / n
        r = ra + (rb - ra) * t
        ico(bm, a.lerp(b, t), (r, r, r), 2)

def strand(bm, a, b, ra, rb, segs=5):
    # bıyık: ince, dört kenarlı sivrilen tek boru (boncuk zinciri yerine)
    a, b = Vector(a), Vector(b)
    axis = (b - a).normalized()
    u = axis.orthogonal().normalized(); v = axis.cross(u)
    rings = []
    for i in range(segs + 1):
        t = i / segs; r = ra + (rb - ra) * t; c = a.lerp(b, t)
        rings.append([bm.verts.new(c + (u * math.cos(k * math.pi / 2) + v * math.sin(k * math.pi / 2)) * r) for k in range(4)])
    for r0, r1 in zip(rings, rings[1:]):
        for k in range(4):
            bm.faces.new((r0[k], r0[(k + 1) % 4], r1[(k + 1) % 4], r1[k]))

def finish(name, bm, pivot, color, voxel=0.022, tris=5000, smooth=6, rough=0.8, material='fur'):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    if voxel:
        m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
        bpy.ops.object.modifier_apply(modifier=m.name)
        s = ob.modifiers.new('s', 'SMOOTH'); s.factor = 0.6; s.iterations = smooth
        bpy.ops.object.modifier_apply(modifier=s.name)
        n = len(ob.data.polygons) * 2
        if n > tris:
            d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n
            bpy.ops.object.modifier_apply(modifier=d.name)
    me = ob.data
    for p in me.polygons: p.use_smooth = True
    me.update()
    normals = [v.normal.copy() for v in me.vertices]
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        c = color(v.co, normals[i])
        col.data[i].color = (*lin(c), 1.0)
    me.materials.append(mat(material, rough))
    me.transform(Matrix.Translation(-Vector(pivot)))
    ob.location = Vector(pivot)
    ob.select_set(False)
    return ob

def parent(child, par):
    bpy.context.view_layer.update()
    m = child.matrix_world.copy()
    child.parent = par
    child.matrix_world = m

def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=True, export_yup=True, export_apply=True)

def plain(c):
    return lambda co, n: c

def noise(co):
    return (math.sin(co.x * 37.1 + co.z * 21.7) * math.sin(co.y * 29.3 - co.z * 43.9) + math.sin(co.x * 71 + co.y * 67) * 0.5) / 1.5

# ---------------------------------------------------------------- samur
BROWN, DARK, CREAM = (148, 88, 48), (96, 56, 34), (244, 214, 168)

def fur_body(front_y, zlo, zhi, width):
    def f(co, n):
        c = mix(BROWN, DARK, (co.y - 0.05) * 3 + noise(co) * 0.25)
        inx = 1 - (abs(co.x) / width) ** 2
        inz = min((co.z - zlo) * 7, (zhi - co.z) * 7, 1)
        k = (front_y - co.y) * 9 * max(0, inx) * max(0, inz)
        return mix(c, CREAM, k + noise(co) * 0.12)
    return f

def otter():
    clear()
    bm = bmesh.new()
    ico(bm, (0, 0.02, 0.62), (0.29, 0.27, 0.25))
    ico(bm, (0, 0.0, 0.80), (0.30, 0.26, 0.32))
    ico(bm, (0, -0.02, 1.00), (0.24, 0.21, 0.23))
    chain(bm, (0, -0.02, 1.05), (0, -0.04, 1.24), 0.19, 0.17, 5)
    body = finish('body', bm, (0, 0, 0.6), fur_body(-0.07, 0.42, 1.25, 0.29), tris=6000)

    bm = bmesh.new()
    ico(bm, (0, -0.03, 1.45), (0.31, 0.27, 0.26))
    for s in (-1, 1):
        ico(bm, (s * 0.15, -0.14, 1.36), (0.17, 0.15, 0.14))
        ico(bm, (s * 0.255, 0.02, 1.64), (0.085, 0.05, 0.09))
        ico(bm, (s * 0.075, -0.275, 1.345), (0.105, 0.09, 0.085))
    ico(bm, (0, -0.24, 1.40), (0.12, 0.11, 0.09))
    ico(bm, (0, -0.22, 1.27), (0.10, 0.09, 0.05))
    def head_col(co, n):
        c = mix(BROWN, DARK, (co.z - 1.6) * 3 + noise(co) * 0.2)
        muzzle = 1 - ((co.x / 0.27) ** 2 + ((co.z - 1.31) / 0.125) ** 2)
        k = muzzle * 2.4 if co.y < -0.13 else 0
        c = mix(c, CREAM, k)
        for s in (-1, 1):
            if (co - Vector((s * 0.255, -0.03, 1.64))).length < 0.06 and co.y < 0.01:
                c = (214, 140, 110)
        return c
    head = finish('head', bm, (0, -0.02, 1.22), head_col, voxel=0.017, tris=9000, smooth=4)

    bits = []
    for s, side in ((-1, 'L'), (1, 'R')):
        bm = bmesh.new(); ico(bm, (s * 0.128, -0.258, 1.475), (0.074, 0.05, 0.084))
        eye = finish('eye' + side, bm, (s * 0.128, -0.258, 1.475), plain((16, 10, 8)), voxel=0, rough=0.08, material='gloss')
        bm = bmesh.new()
        ico(bm, (s * 0.128 - 0.022, -0.305, 1.506), (0.021, 0.012, 0.022), 2)
        ico(bm, (s * 0.128 + 0.018, -0.307, 1.453), (0.010, 0.008, 0.010), 2)
        glint = finish('glint' + side, bm, (s * 0.128, -0.258, 1.475), plain((255, 255, 255)), voxel=0, rough=0.2, material='gloss')
        parent(glint, eye)
        bm = bmesh.new(); chain(bm, (s * 0.075, -0.285, 1.578), (s * 0.185, -0.245, 1.588), 0.017, 0.012, 7)
        brow = finish('brow' + side, bm, (s * 0.128, -0.27, 1.58), plain(DARK), voxel=0.006, tris=240, smooth=2)
        bits += [eye, brow]
        bm = bmesh.new()
        for k, (dz, dy) in enumerate(((0.022, 0.0), (-0.008, 0.01), (-0.036, 0.02))):
            strand(bm, (s * 0.13, -0.345 + dy, 1.35 + dz), (s * 0.40, -0.27 + dy, 1.35 + dz * 2.2), 0.0044, 0.0022)
        bits.append(finish('whisk' + side, bm, (s * 0.13, -0.33, 1.35), plain((250, 240, 224)), voxel=0, material='gloss'))
    bm = bmesh.new(); ico(bm, (0, -0.368, 1.392), (0.062, 0.038, 0.044)); ico(bm, (0, -0.372, 1.368), (0.03, 0.022, 0.025))
    bits.append(finish('nose', bm, (0, -0.368, 1.39), plain((38, 24, 22)), voxel=0.008, tris=600, rough=0.25, material='gloss'))
    bm = bmesh.new(); ico(bm, (0, -0.302, 1.262), (0.058, 0.035, 0.028))
    bits.append(finish('mouth', bm, (0, -0.29, 1.275), plain((96, 38, 38)), voxel=0, material='gloss'))
    for b in bits: parent(b, head)

    arms, legs = [], []
    for s, side in ((-1, 'L'), (1, 'R')):
        bm = bmesh.new()
        chain(bm, (s * 0.21, -0.02, 1.03), (s * 0.37, -0.06, 0.88), 0.105, 0.078)
        chain(bm, (s * 0.37, -0.06, 0.88), (s * 0.40, -0.23, 0.80), 0.078, 0.062)
        ico(bm, (s * 0.40, -0.265, 0.79), (0.082, 0.085, 0.062))
        for k in (-1, 0, 1):
            ico(bm, (s * 0.40 + k * 0.045, -0.335, 0.778), (0.028, 0.035, 0.028), 2)
        arms.append(finish('arm' + side, bm, (s * 0.21, -0.02, 1.03), lambda co, n: mix(BROWN, DARK, (-co.y - 0.2) * 12), voxel=0.013, tris=2200, smooth=3))
        bm = bmesh.new()
        chain(bm, (s * 0.17, 0.02, 0.60), (s * 0.19, -0.03, 0.34), 0.165, 0.10)
        chain(bm, (s * 0.19, -0.03, 0.34), (s * 0.19, 0.02, 0.12), 0.095, 0.07)
        ico(bm, (s * 0.20, -0.07, 0.07), (0.12, 0.18, 0.065))
        for k in (-1, 0, 1):
            ico(bm, (s * 0.20 + k * 0.068, -0.235, 0.05), (0.038, 0.05, 0.036), 2)
        legs.append(finish('leg' + side, bm, (s * 0.17, 0.02, 0.58), lambda co, n: mix(BROWN, DARK, (0.22 - co.z) * 9), voxel=0.014, tris=2600, smooth=3))

    tail = []
    pts = [((0, 0.18, 0.58), 0.17), ((0, 0.45, 0.40), 0.135), ((0, 0.72, 0.27), 0.10), ((0, 0.97, 0.20), 0.066), ((0, 1.20, 0.22), 0.028)]
    for i in range(4):
        (a, ra), (b, rb) = pts[i], pts[i + 1]
        bm = bmesh.new(); chain(bm, a, b, ra, rb, 10)
        tail.append(finish('tail%d' % i, bm, a, lambda co, n: mix(BROWN, DARK, 0.4 + n.z * 0.4), voxel=0.016, tris=1400, smooth=2))
    for i in range(3, 0, -1): parent(tail[i], tail[i - 1])

    # Boyun atkısı: kırmızı, krem çizgili.
    bm = bmesh.new()
    n = 44
    for i in range(n):
        a = i / n * math.tau
        p = (math.cos(a) * 0.20, -0.035 + math.sin(a) * 0.188, 1.185 + math.sin(a) * 0.035)
        ico(bm, p, (0.052, 0.052, 0.047), 2)
    chain(bm, (0.09, -0.21, 1.16), (0.17, -0.27, 0.93), 0.05, 0.062, 12)
    def scarf_col(co, n):
        stripe = (co.z < 1.06 and int(co.z * 38) % 2 == 0) or (co.z >= 1.06 and int((math.atan2(co.y, co.x) + 4) * 4.5) % 4 == 0)
        return (248, 226, 180) if stripe else (214, 58, 46)
    scarf = finish('scarf', bm, (0, -0.03, 1.18), scarf_col, voxel=0.011, tris=2600, smooth=2, material='cloth')

    for o in (head, scarf, *arms): parent(o, body)
    export(OUT + '/samur.glb')

# ---------------------------------------------------------------- kaz
def goose():
    clear()
    W, G, O = (250, 248, 242), (206, 206, 204), (246, 140, 34)
    bm = bmesh.new()
    ico(bm, (0, 0.02, 0.56), (0.25, 0.36, 0.24))
    ico(bm, (0, -0.16, 0.60), (0.22, 0.22, 0.23))
    chain(bm, (0, 0.22, 0.60), (0, 0.52, 0.76), 0.17, 0.03, 8)
    body = finish('body', bm, (0, 0, 0.55), lambda co, n: mix(W, G, -n.z + noise(co) * 0.2), tris=3600)
    bm = bmesh.new(); chain(bm, (0, -0.27, 0.65), (0, -0.40, 0.90), 0.105, 0.075, 12)
    neck0 = finish('neck0', bm, (0, -0.25, 0.63), plain(W), voxel=0.014, tris=1200)
    bm = bmesh.new(); chain(bm, (0, -0.40, 0.90), (0, -0.40, 1.16), 0.075, 0.07, 12)
    neck1 = finish('neck1', bm, (0, -0.40, 0.90), plain(W), voxel=0.014, tris=1000)
    bm = bmesh.new(); ico(bm, (0, -0.43, 1.20), (0.115, 0.14, 0.11))
    head = finish('head', bm, (0, -0.40, 1.16), plain(W), voxel=0.012, tris=1500)
    parts = []
    for name, z0, z1, drop in (('beakU', 1.205, 1.165, 0), ('beakL', 1.150, 1.135, 1)):
        bm = bmesh.new(); chain(bm, (0, -0.53, z0), (0, -0.74, z1), 0.055 - drop * 0.02, 0.022, 14)
        b = finish(name, bm, (0, -0.52, z0), lambda co, n: O if co.y > -0.71 else (255, 190, 90), voxel=0.008, tris=600)
        parts.append(b)
    for s, side in ((-1, 'L'), (1, 'R')):
        bm = bmesh.new(); ico(bm, (s * 0.092, -0.50, 1.235), (0.030, 0.034, 0.036), 3)
        e = finish('eye' + side, bm, (s * 0.092, -0.50, 1.235), plain((14, 10, 10)), voxel=0, rough=0.08, material='gloss')
        bm = bmesh.new(); ico(bm, (s * 0.118, -0.52, 1.250), (0.008, 0.008, 0.008), 2)
        g = finish('glint' + side, bm, (s * 0.118, -0.52, 1.25), plain((255, 255, 255)), voxel=0, material='gloss')
        bm = bmesh.new(); chain(bm, (s * 0.05, -0.54, 1.305), (s * 0.115, -0.46, 1.285), 0.012, 0.012, 8)
        br = finish('brow' + side, bm, (s * 0.08, -0.5, 1.29), plain((90, 70, 60)), voxel=0, material='cloth')
        parts += [e, g, br]
        bm = bmesh.new()
        ico(bm, (s * 0.25, -0.02, 0.62), (0.055, 0.25, 0.13))
        chain(bm, (s * 0.255, 0.05, 0.62), (s * 0.27, 0.45, 0.70), 0.07, 0.015, 8)
        w = finish('wing' + side, bm, (s * 0.22, -0.18, 0.68), lambda co, n: mix(W, G, (co.y - 0.05) * 4), voxel=0.012, tris=1200)
        parent(w, body)
        bm = bmesh.new()
        chain(bm, (s * 0.12, 0.02, 0.40), (s * 0.13, 0.0, 0.07), 0.04, 0.028, 10)
        for k in (-1, 0, 1):
            chain(bm, (s * 0.13, 0.01, 0.035), (s * 0.13 + k * 0.085, -0.15, 0.022), 0.03, 0.022, 8)
        finish('leg' + side, bm, (s * 0.12, 0.02, 0.40), plain(O), voxel=0.01, tris=700, smooth=2)
    for p in parts: parent(p, head)
    parent(head, neck1); parent(neck1, neck0); parent(neck0, body)
    export(OUT + '/kaz.glb')

otter()
goose()
print('TAMAM')
