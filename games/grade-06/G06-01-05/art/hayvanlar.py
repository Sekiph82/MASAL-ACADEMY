# Kaz: kendi modelimiz (samur için samur_ovm.py). Blender 5 arka planda çalışır:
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

goose()
print('TAMAM')
