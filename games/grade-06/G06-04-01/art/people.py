# Kendi çizgi çocuklarımız (OpenVibeModel YÖNTEMİ: blokaj -> temiz örgü -> tek iskelet -> yüz -> hareketler -> GLB).
# Yöntem: github.com/Somiona/OpenVibeModel (MIT); examples/ modelleri kullanılmadı.
# Çalıştırma (yalnız arka planda):  blender -b --factory-startup --python people.py -- <çıkış-klasörü>
# Tek gövde, tek malzeme: her köşede "_part" (renk bölgesi) ve pişmiş gölge; giysi/ten/saç rengi oyunda verilir.
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix, Quaternion, Euler

OUT = sys.argv[sys.argv.index('--') + 1]

# renk bölgeleri
SKIN, TOP, BOTTOM, SHOE, SOLE, HAIR, EYE, WHITE, MOUTH, BROW, CHEEK, TRIM = range(12)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def link(name, verts, faces):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

def finish(ob, part, bones, shade=1.0, smooth=True):
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    a = me.attributes.new('_part', 'FLOAT', 'POINT'); a.data.foreach_set('value', [float(part)] * len(me.vertices))
    s = me.attributes.new('_shade', 'FLOAT', 'POINT'); s.data.foreach_set('value', [shade] * len(me.vertices))
    ob['bones'] = ','.join(bones)
    return ob

def loft(name, rings, seg, part, bones, cap=True, shade=1.0, axis='z'):
    """rings: (merkez, rx, ry) — eksen boyunca halkalar."""
    V, F = [], []
    for c, rx, ry in rings:
        c = Vector(c)
        for i in range(seg):
            a = i / seg * math.tau
            if axis == 'z': V.append(c + Vector((math.cos(a) * rx, math.sin(a) * ry, 0)))
            else: V.append(c + Vector((math.cos(a) * rx, 0, math.sin(a) * ry)))
    n = len(rings)
    for r in range(n - 1):
        for i in range(seg):
            a, b = r * seg + i, r * seg + (i + 1) % seg
            F.append((a, b, b + seg, a + seg))
    if cap:
        F.append(tuple(range(seg))[::-1]); F.append(tuple(range((n - 1) * seg, n * seg)))
    return finish(link(name, V, F), part, bones, shade)

def tube(name, pts, radii, seg, part, bones, shade=1.0, cap=True):
    """Eğri boyunca yuvarlak boru (kol, bacak, kuyruk)."""
    V, F = [], []
    pts = [Vector(p) for p in pts]
    for k, p in enumerate(pts):
        d = (pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]).normalized()
        x = d.orthogonal().normalized() if abs(d.y) > 0.95 else d.cross(Vector((0, 1, 0))).normalized()
        y = d.cross(x).normalized()
        r = radii[k]
        for i in range(seg):
            a = i / seg * math.tau
            V.append(p + x * math.cos(a) * r + y * math.sin(a) * r)
    n = len(pts)
    for r in range(n - 1):
        for i in range(seg):
            a, b = r * seg + i, r * seg + (i + 1) % seg
            F.append((a, b, b + seg, a + seg))
    if cap:
        F.append(tuple(range(seg))[::-1]); F.append(tuple(range((n - 1) * seg, n * seg)))
    return finish(link(name, V, F), part, bones, shade)

def ball(name, c, r, part, bones, sub=2, shade=1.0, rot=None, deform=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    M = Matrix.Translation(Vector(c)) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal(Vector((r[0], r[1], r[2], 1)))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    if deform:
        for v in bm.verts: v.co = deform(v.co)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return finish(ob, part, bones, shade)

def blob(name, balls, voxel, faces, part, bones, shade=1.0, smooth_it=6):
    """Birkaç küreyi tek yumuşak hacim yap (blokaj) ve sadeleştir."""
    bm = bmesh.new()
    for c, r in balls:
        ret = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        bmesh.ops.transform(bm, matrix=Matrix.Translation(Vector(c)) @ Matrix.Diagonal(Vector((r[0], r[1], r[2], 1))), verts=ret['verts'])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    for kind, kw in (('REMESH', dict(mode='VOXEL', voxel_size=voxel)), ('SMOOTH', dict(factor=0.7, iterations=smooth_it))):
        m = ob.modifiers.new('m', kind)
        for k, v in kw.items(): setattr(m, k, v)
        bpy.ops.object.modifier_apply(modifier=m.name)
    tris = len(ob.data.polygons) * 2
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1.0, faces / tris)
    bpy.ops.object.modifier_apply(modifier=m.name)
    return finish(ob, part, bones, shade)

# ------------------------------------------------------------------ iskelet
def armature(bones):
    data = bpy.data.armatures.new('iskelet'); rig = bpy.data.objects.new('iskelet', data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name, head, tail, parent in bones:
        b = data.edit_bones.new(name); b.head = head; b.tail = tail
        if parent: b.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig

def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
    return (p - a - ab * t).length

def skin(ob, rig):
    names = ob['bones'].split(',')
    groups = {n: ob.vertex_groups.new(name=n) for n in names}
    segs = {n: (rig.data.bones[n].head_local.copy(), rig.data.bones[n].tail_local.copy()) for n in names}
    for v in ob.data.vertices:
        if len(names) == 1: groups[names[0]].add([v.index], 1.0, 'REPLACE'); continue
        d = sorted((seg_dist(v.co, *segs[n]), n) for n in names)[:2]
        w = [1.0 / max(x[0], 0.004) ** 5 for x in d]
        for (dist, n), ww in zip(d, w):
            if ww / sum(w) > 0.01: groups[n].add([v.index], ww / sum(w), 'REPLACE')
    del ob['bones']

def join(objs, name, rig):
    for o in objs: skin(o, rig)
    for o in bpy.context.scene.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    ob = objs[0]; ob.name = name; ob.data.name = name
    ob.parent = rig
    m = ob.modifiers.new('a', 'ARMATURE'); m.object = rig
    return ob

def clips(rig, table, fps=30):
    rig.animation_data_create()
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
    rest = {b.name: b.matrix_local.to_quaternion() for b in rig.data.bones}
    root = rig.data.bones[0].name
    for name, fn, frames, step in table:
        act = bpy.data.actions.new(name)
        rig.animation_data.action = act
        for f in range(0, frames + 1, step):
            rot, lift = fn(f / frames)
            for pb in rig.pose.bones:
                q = Euler(rot.get(pb.name, (0, 0, 0)), 'XYZ').to_quaternion()
                pb.rotation_quaternion = rest[pb.name].inverted() @ q @ rest[pb.name]
                pb.keyframe_insert('rotation_quaternion', frame=f + 1)
            h = rig.pose.bones[root]
            h.location = rest[root].inverted() @ Vector(lift)
            h.keyframe_insert('location', frame=f + 1)
        rig.animation_data.action = None
        tr = rig.animation_data.nla_tracks.new(); tr.name = name
        st = tr.strips.new(name, 1, act); st.name = name
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.scene.render.fps = fps

def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animation_mode='NLA_TRACKS', export_force_sampling=True,
                              export_attributes=True, export_yup=True, export_skins=True, export_morph=True,
                              export_materials='NONE', export_texcoords=False)

# ==================================================================  ÇOCUK  (boy ~1,45; yüz -Y yönünde)
def child():
    reset()
    rig = armature([
        ('hips', (0, 0, 0.62), (0, 0, 0.74), None),
        ('spine', (0, 0, 0.74), (0, 0, 0.90), 'hips'),
        ('chest', (0, 0, 0.90), (0, 0, 1.02), 'spine'),
        ('head', (0, 0, 1.03), (0, 0, 1.45), 'chest'),
    ] + [b for s, n in ((-1, 'R'), (1, 'L')) for b in (
        ('arm' + n, (s * 0.165, 0, 0.985), (s * 0.245, 0, 0.80), 'chest'),
        ('fore' + n, (s * 0.245, 0, 0.80), (s * 0.300, -0.01, 0.635), 'arm' + n),
        ('hand' + n, (s * 0.300, -0.01, 0.635), (s * 0.325, -0.015, 0.545), 'fore' + n),
        ('thigh' + n, (s * 0.083, 0, 0.62), (s * 0.090, 0, 0.35), 'hips'),
        ('shin' + n, (s * 0.090, 0, 0.35), (s * 0.095, 0.005, 0.09), 'thigh' + n),
        ('foot' + n, (s * 0.095, 0.005, 0.09), (s * 0.100, -0.13, 0.04), 'shin' + n),
    )])
    P = []
    # gövde (tişört) ve yaka
    P.append(loft('govde', [((0, 0.003, 0.665), 0.130, 0.098), ((0, 0.002, 0.70), 0.142, 0.106), ((0, 0, 0.78), 0.128, 0.096), ((0, 0, 0.88), 0.145, 0.108),
                            ((0, 0, 0.95), 0.168, 0.110), ((0, 0, 1.00), 0.160, 0.100), ((0, 0, 1.035), 0.105, 0.078), ((0, 0, 1.050), 0.060, 0.055)], 20, TOP, ['hips', 'spine', 'chest']))
    P.append(loft('yaka', [((0, -0.004, 1.035), 0.066, 0.062), ((0, -0.006, 1.052), 0.058, 0.055)], 18, TRIM, ['chest'], cap=False))
    P.append(tube('boyun', [(0, 0, 1.02), (0, 0, 1.12)], [0.050, 0.052], 12, SKIN, ['chest', 'head'], shade=0.86))
    # pantolon beli
    P.append(loft('bel', [((0, 0, 0.595), 0.112, 0.082), ((0, 0, 0.62), 0.138, 0.102), ((0, 0.002, 0.69), 0.136, 0.102)], 20, BOTTOM, ['hips']))
    for s, n in ((-1, 'R'), (1, 'L')):
        P.append(tube('bacak' + n, [(s * 0.075, 0, 0.64), (s * 0.084, 0, 0.52), (s * 0.090, 0, 0.40), (s * 0.090, 0, 0.35), (s * 0.092, 0, 0.30), (s * 0.095, 0.004, 0.18), (s * 0.095, 0.005, 0.095)],
                      [0.076, 0.068, 0.058, 0.056, 0.056, 0.050, 0.050], 14, BOTTOM, ['hips', 'thigh' + n, 'shin' + n]))
        P.append(tube('paca' + n, [(s * 0.095, 0.005, 0.125), (s * 0.095, 0.005, 0.092)], [0.056, 0.056], 14, TRIM, ['shin' + n]))
        P.append(blob('ayakkabi' + n, [((s * 0.097, -0.005, 0.068), (0.062, 0.070, 0.058)), ((s * 0.100, -0.070, 0.052), (0.064, 0.085, 0.046))], 0.008, 420, SHOE, ['foot' + n]))
        P.append(loft('taban' + n, [((s * 0.099, -0.040, 0.002), 0.062, 0.115), ((s * 0.099, -0.040, 0.030), 0.068, 0.122)], 16, SOLE, ['foot' + n]))
        # kol: kısa kollu tişört + ten
        P.append(tube('yen' + n, [(s * 0.128, 0, 0.995), (s * 0.178, 0, 0.955), (s * 0.214, 0, 0.872)], [0.056, 0.053, 0.044], 14, TOP, ['chest', 'arm' + n]))
        P.append(tube('kol' + n, [(s * 0.200, 0, 0.905), (s * 0.228, 0, 0.84), (s * 0.245, 0, 0.80), (s * 0.262, -0.002, 0.75), (s * 0.300, -0.01, 0.645)],
                      [0.038, 0.035, 0.033, 0.033, 0.026], 12, SKIN, ['arm' + n, 'fore' + n]))
        P.append(blob('el' + n, [((s * 0.308, -0.012, 0.603), (0.030, 0.027, 0.045)), ((s * 0.318, -0.015, 0.572), (0.028, 0.024, 0.032)), ((s * 0.284, -0.028, 0.607), (0.014, 0.014, 0.027))],
                      0.005, 380, SKIN, ['hand' + n]))
    # baş: büyük, yuvarlak, çene yumuşak
    def head_shape(v):
        z = v.z - 1.245
        if z < 0:  # çene daralır
            k = 1 - 0.20 * min(1, -z / 0.19) ** 2
            v.x *= k; v.y = (v.y) * (1 - 0.08 * min(1, -z / 0.19))
        return v
    P.append(ball('bas', (0, 0, 1.250), (0.188, 0.176, 0.192), SKIN, ['head'], sub=4, deform=head_shape))
    for s in (-1, 1):
        P.append(ball('kulak', (s * 0.186, 0.012, 1.235), (0.026, 0.020, 0.042), SKIN, ['head'], sub=2, shade=0.93))
    # yüz: göz akı, iris, parıltı, kaş, burun, ağız, yanak
    def front(x, z, lift=0.0):
        zz = (z - 1.250) / 0.192; xx = x / 0.188
        k = 1 - 0.20 * min(1, -(z - 1.245) / 0.19) ** 2 if z < 1.245 else 1
        return -0.176 * math.sqrt(max(0.05, 1 - zz * zz - (xx / k) ** 2)) - lift
    eyes = []
    for s in (-1, 1):
        ex, ez = s * 0.068, 1.252
        y = front(ex, ez)
        tilt = Matrix.Rotation(s * 0.34, 4, 'Z')
        P.append(ball('ak', (ex, y + 0.012, ez), (0.036, 0.020, 0.044), WHITE, ['head'], sub=3, rot=tilt))
        P.append(ball('iris', (ex - s * 0.004, y - 0.006, ez - 0.003), (0.0235, 0.009, 0.031), EYE, ['head'], sub=3, rot=tilt))
        P.append(ball('isik', (ex - s * 0.004 + 0.009, y - 0.016, ez + 0.011), (0.0075, 0.004, 0.0085), WHITE, ['head'], sub=2, shade=1.15))
        P.append(tube('kas', [(s * 0.036, front(s * 0.036, 1.316, 0.004), 1.314), (s * 0.068, front(s * 0.068, 1.328, 0.006), 1.327), (s * 0.104, front(s * 0.104, 1.316, 0.004), 1.314)],
                      [0.0065, 0.0085, 0.005], 8, BROW, ['head']))
        P.append(ball('yanak', (s * 0.112, front(s * 0.112, 1.190) + 0.006, 1.190), (0.030, 0.010, 0.019), CHEEK, ['head'], sub=2, rot=Matrix.Rotation(s * 0.62, 4, 'Z')))
    P.append(ball('burun', (0, front(0, 1.205) - 0.004, 1.206), (0.019, 0.019, 0.017), SKIN, ['head'], sub=2, shade=0.95))
    mouth = [(x, front(x, 1.153 + (x / 0.055) ** 2 * 0.022, 0.003), 1.153 + (x / 0.055) ** 2 * 0.022) for x in (-0.050, -0.030, -0.010, 0.010, 0.030, 0.050)]
    P.append(tube('agiz', mouth, [0.004, 0.0068, 0.008, 0.008, 0.0068, 0.004], 8, MOUTH, ['head']))
    body = join(P, 'govde', rig)

    # ---------------- saçlar (ayrı örgüler; oyunda biri görünür)
    def cap(extra=(), trim_z=1.305, back_z=1.16, voxel=0.009, faces=2300, side=1.0, open_x=0.17, open_y=0.06):
        balls = [((0, 0.012, 1.285), (0.200 * side, 0.190, 0.180))]
        balls += list(extra)
        ob = blob('sac', balls, voxel, faces * 2, HAIR, ['head'], smooth_it=4)
        bm = bmesh.new(); bm.from_mesh(ob.data)
        def hidden(v):  # yüz ve boyun açıklığı
            line = trim_z + 0.030 * math.sin(v.x * 22 + 1.2) + 0.9 * v.x * v.x - max(0.0, abs(v.x) - 0.125) * 1.5
            if v.y < -0.05 and v.z < line: return True
            if v.y < open_y and abs(v.x) < open_x and v.z < back_z + 0.06: return True
            return v.z < back_z
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if hidden(v.co)], context='VERTS')
        for _ in range(6):   # saç çizgisi pürüzsüz olsun
            new = {}
            for v in bm.verts:
                nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
                if len(nb) == 2: new[v] = v.co * 0.4 + (nb[0].co + nb[1].co) * 0.3
            for v, c in new.items(): v.co = c
        bm.to_mesh(ob.data); bm.free()
        return ob
    hairs = []
    # 0: kısa dağınık
    h = [cap([((0.04, -0.09, 1.405), (0.10, 0.085, 0.055)), ((-0.07, -0.08, 1.395), (0.085, 0.08, 0.05)), ((0.01, 0.0, 1.45), (0.09, 0.10, 0.045))], 1.340, 1.17)]
    hairs.append(join(h, 'sac0', rig))
    # 1: küt (bob)
    h = [cap([((-0.13, 0.02, 1.20), (0.085, 0.13, 0.12)), ((0.13, 0.02, 1.20), (0.085, 0.13, 0.12)), ((0, 0.09, 1.20), (0.17, 0.11, 0.12))], 1.325, 1.10, open_x=0.15, open_y=-0.03)]
    hairs.append(join(h, 'sac1', rig))
    # 2: at kuyruğu
    h = [cap((), 1.345, 1.17), blob('kuyruk', [((0, 0.205, 1.33), (0.062, 0.07, 0.062)), ((0, 0.255, 1.24), (0.065, 0.065, 0.10)), ((0, 0.235, 1.12), (0.040, 0.040, 0.08))], 0.01, 700, HAIR, ['head']),
         tube('toka', [(0, 0.165, 1.34), (0, 0.205, 1.34)], [0.046, 0.046], 14, TRIM, ['head'])]
    hairs.append(join(h, 'sac2', rig))
    # 3: kıvırcık
    curls = [((math.cos(a) * 0.16, 0.02 + math.sin(a) * 0.15, 1.34 + 0.03 * math.sin(a * 3)), (0.068, 0.068, 0.068)) for a in [i / 11 * math.tau for i in range(11)]]
    curls += [((math.cos(a) * 0.085, 0.01 + math.sin(a) * 0.085, 1.43), (0.07, 0.07, 0.062)) for a in [i / 6 * math.tau for i in range(6)]]
    h = [cap(curls, 1.340, 1.17, voxel=0.010, faces=2100, side=0.97)]
    hairs.append(join(h, 'sac3', rig))
    # 4: iki topuz
    h = [cap((), 1.335, 1.16), ball('topuz', (-0.135, 0.05, 1.455), (0.072, 0.072, 0.070), HAIR, ['head'], sub=3), ball('topuz', (0.135, 0.05, 1.455), (0.072, 0.072, 0.070), HAIR, ['head'], sub=3)]
    hairs.append(join(h, 'sac4', rig))
    # gözlük (öğretmen / bir arkadaş)
    g = []
    for s in (-1, 1):
        pts = [(s * 0.068 + math.cos(a) * 0.045, -0.192 + abs(math.cos(a) * 0.012), 1.252 + math.sin(a) * 0.043) for a in [i / 16 * math.tau for i in range(17)]]
        g.append(tube('cam', pts, [0.0045] * 17, 6, BROW, ['head'], cap=False))
        g.append(tube('sap', [(s * 0.112, -0.178, 1.262), (s * 0.188, -0.06, 1.262), (s * 0.193, 0.01, 1.245)], [0.0045] * 3, 6, BROW, ['head']))
    g.append(tube('kopru', [(-0.024, -0.196, 1.262), (0, -0.205, 1.272), (0.024, -0.196, 1.262)], [0.004] * 3, 6, BROW, ['head']))
    join(g, 'gozluk', rig)

    # ---------------- şekil anahtarları: kırp ve gül (geniş, açık ağız)
    me = body.data
    part = [int(a.value) for a in me.attributes['_part'].data]
    body.shape_key_add(name='Basis', from_mix=False)
    blink = body.shape_key_add(name='kirp', from_mix=False)
    talk = body.shape_key_add(name='konus', from_mix=False)
    for v in me.vertices:
        p, k = v.co, part[v.index]
        if k in (WHITE, EYE) and p.z > 1.18:
            blink.data[v.index].co = Vector((p.x, p.y + (0.012 if k == EYE else 0.0), 1.244 + (p.z - 1.252) * 0.10))
        if k == MOUTH:
            mz = 1.153 + (p.x / 0.055) ** 2 * 0.022
            up = 1 if p.z > mz else -2.6
            talk.data[v.index].co = Vector((p.x * 0.82, p.y - 0.002, p.z + up * 0.008 * max(0, 1 - (p.x / 0.055) ** 2)))

    # ---------------- hareketler (X: -ileri; Y: yana açma; Z: dönme)
    def pair(d, name, rx, ry=0.0, rz=0.0):
        d[name + 'L'] = (rx, -ry, -rz); d[name + 'R'] = (rx, ry, rz)
    def idle(t):
        s = math.sin(t * math.tau)
        d = {'spine': (0.012 * s, 0, 0), 'head': (-0.015 * s, 0.02 * math.sin(t * math.tau), 0.05 * math.sin(t * math.tau))}
        pair(d, 'arm', 0.02 * s, 0.03 * s)
        return d, (0, 0, 0.006 * s)
    def gait(t, amp, lean, bounce, armamp, elbow):
        a = t * math.tau; s = math.sin(a)
        d = {'hips': (lean * 0.3, 0, 0.09 * s), 'spine': (lean, 0, -0.10 * s), 'chest': (0, 0, -0.07 * s), 'head': (-lean * 0.9, 0, 0.07 * s)}
        for n, ph, m in (('L', 0.0, -1), ('R', math.pi, 1)):
            k = math.sin(a + ph); c = math.cos(a + ph)
            d['thigh' + n] = (-amp * k - lean * 0.3, 0, 0)
            d['shin' + n] = (0.15 + amp * 1.25 * max(0.0, c), 0, 0)
            d['foot' + n] = (amp * 0.35 * k, 0, 0)
            d['arm' + n] = (armamp * k, -0.06 * m, 0)
            d['fore' + n] = (-elbow - 0.25 * k, 0, 0)
        return d, (0, 0, bounce * abs(math.cos(a)) - bounce * 0.5)
    def walk(t): return gait(t, 0.55, 0.06, 0.045, 0.50, 0.30)
    def run(t): return gait(t, 0.95, 0.20, 0.09, 0.95, 1.20)
    def sit(t):
        s = math.sin(t * math.tau)
        d = {'spine': (0.03 + 0.015 * s, 0, 0), 'head': (0.01 * s, 0, 0.10 * s)}
        pair(d, 'thigh', -1.50, -0.05); pair(d, 'shin', 1.50); pair(d, 'arm', -0.45, 0.04); pair(d, 'fore', -0.85)
        return d, (0, 0, -0.17)
    def read(t):
        s = math.sin(t * math.tau)
        d, l = sit(0)
        d['head'] = (0.30, 0, 0.09 * s); d['spine'] = (0.10, 0, 0)
        pair(d, 'arm', -0.75, -0.10); pair(d, 'fore', -1.20, -0.18)
        return d, l
    def draw(t):
        s = math.sin(t * math.tau * 3)
        d, l = sit(0)
        d['head'] = (0.32, 0, 0); d['spine'] = (0.24, 0, 0)
        d['armR'] = (-0.90 + 0.06 * s, -0.05, 0.10 * s); d['foreR'] = (-0.95 + 0.12 * s, -0.25, 0)
        d['armL'] = (-0.70, 0.05, 0); d['foreL'] = (-0.90, 0.30, 0)
        return d, l
    def drink(t):
        s = (math.sin(t * math.tau) + 1) / 2
        d, l = sit(0)
        d['armR'] = (-0.55 - 0.75 * s, -0.10, 0); d['foreR'] = (-1.15 - 0.85 * s, -0.35 * s, 0); d['head'] = (-0.16 * s, 0, 0)
        return d, l
    def wave(t):
        s = math.sin(t * math.tau * 2)
        d = {'head': (0, 0.07, 0), 'spine': (0, -0.03, 0)}
        d['armR'] = (-0.25, 2.25, 0); d['foreR'] = (-0.10, 0.45 + 0.45 * s, 0)
        d['armL'] = (0.02, -0.06, 0)
        return d, (0, 0, 0.006 * s)
    def talk_(t):
        a = t * math.tau; s = math.sin(a)
        d = {'head': (0.05 * math.sin(a * 2), 0, 0.12 * s), 'spine': (0, 0, 0.04 * s)}
        d['armR'] = (-0.45 - 0.2 * s, 0.35, 0); d['foreR'] = (-1.15 - 0.3 * math.sin(a * 2), 0.2, 0)
        d['armL'] = (-0.15, -0.12, 0); d['foreL'] = (-0.5, 0, 0)
        return d, (0, 0, 0)
    def point(t):
        s = math.sin(t * math.tau)
        d = {'head': (0, 0, -0.15), 'spine': (0.04, 0, -0.08)}
        d['armR'] = (-1.45 - 0.05 * s, 0.30, -0.25); d['foreR'] = (-0.08, 0, 0); d['armL'] = (0.05, -0.08, 0)
        return d, (0, 0, 0)
    def cheer(t):
        a = t * math.tau; hop = abs(math.sin(a))
        d = {'head': (-0.18, 0, 0), 'spine': (-0.08, 0, 0)}
        pair(d, 'arm', -0.10, 2.20 + 0.15 * math.sin(a * 2)); pair(d, 'fore', -0.05, -0.15); pair(d, 'thigh', -0.40 * hop); pair(d, 'shin', 0.75 * hop)
        return d, (0, 0, 0.13 * hop)
    def sad(t):
        s = math.sin(t * math.tau)
        d = {'spine': (0.14, 0, 0), 'head': (0.28, 0, 0.14 * s)}
        pair(d, 'arm', 0.08, 0.02); pair(d, 'fore', -0.1)
        return d, (0, 0, -0.015)
    def crouch(t):   # eğilip bak
        s = math.sin(t * math.tau)
        d = {'hips': (0.30, 0, 0), 'spine': (0.50, 0, 0), 'chest': (0.22, 0, 0), 'head': (-0.62, 0.10 * s, 0.22 * s)}
        pair(d, 'thigh', -1.75, -0.14); pair(d, 'shin', 2.15); pair(d, 'foot', -0.55); pair(d, 'arm', -0.95, 0.10); pair(d, 'fore', -0.55)
        return d, (0, 0, -0.30)
    def sneak(t):    # parmak ucunda
        a = t * math.tau
        d, _ = gait(t, 0.50, 0.38, 0, 0, 0)
        d['head'] = (-0.40, 0, 0.10 * math.sin(a))
        pair(d, 'arm', -0.70, 0.55); pair(d, 'fore', -1.55)
        for n, ph in (('L', 0.0), ('R', math.pi)):
            r = d['thigh' + n]; d['thigh' + n] = (r[0] - 0.30, 0, 0); r = d['shin' + n]; d['shin' + n] = (r[0] + 0.45, 0, 0)
        return d, (0, 0, -0.08 + 0.03 * abs(math.cos(a)))
    def hold(d):     # iki elle önde taşıma (yüzü kapatmaz)
        pair(d, 'arm', -0.38, 0.03); pair(d, 'fore', -1.20, -0.22); pair(d, 'hand', 0.0, -0.1)
        return d
    def carry(t):
        d, l = idle(t); d['head'] = (-0.02, 0, 0.05 * math.sin(t * math.tau))
        return hold(d), l
    def carrywalk(t):
        d, l = gait(t, 0.45, 0.02, 0.025, 0, 0)
        d['spine'] = (0.02, 0, -0.03 * math.sin(t * math.tau)); d['chest'] = (0, 0, 0)
        return hold(d), l
    clips(rig, [('idle', idle, 60, 6), ('walk', walk, 24, 2), ('run', run, 18, 2), ('sit', sit, 60, 10), ('read', read, 60, 10), ('draw', draw, 60, 3),
                ('drink', drink, 60, 5), ('wave', wave, 36, 3), ('talk', talk_, 48, 4), ('point', point, 48, 8), ('cheer', cheer, 24, 3), ('sad', sad, 48, 8),
                ('crouch', crouch, 48, 6), ('sneak', sneak, 36, 3), ('carry', carry, 60, 10), ('carrywalk', carrywalk, 28, 2)])
    export(os.path.join(OUT, 'people.glb'))
    print('COCUK ucgen', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'})

# ==================================================================  SINIF KEDİSİ
def cat():
    reset()
    rig = armature([
        ('body', (0, 0.14, 0.22), (0, -0.08, 0.24), None),
        ('head', (0, -0.14, 0.27), (0, -0.20, 0.44), 'body'),
        ('tail0', (0, 0.17, 0.24), (0, 0.28, 0.32), 'body'), ('tail1', (0, 0.28, 0.32), (0, 0.32, 0.44), 'tail0'), ('tail2', (0, 0.32, 0.44), (0, 0.30, 0.54), 'tail1'),
    ] + [(n, (x, y, 0.19), (x, y, 0.02), 'body') for n, x, y in (('fl', 0.065, -0.10), ('fr', -0.065, -0.10), ('bl', 0.07, 0.14), ('br', -0.07, 0.14))])
    # renk bölgeleri: TOP=turuncu, TRIM=koyu çizgi, WHITE=krem, EYE, MOUTH=burun
    P = [blob('govde', [((0, -0.07, 0.235), (0.115, 0.12, 0.12)), ((0, 0.03, 0.22), (0.118, 0.14, 0.11)), ((0, 0.12, 0.23), (0.125, 0.11, 0.115))], 0.009, 1600, TOP, ['body'])]
    P.append(ball('gogus', (0, -0.135, 0.205), (0.072, 0.065, 0.085), WHITE, ['body']))
    P.append(blob('bas', [((0, -0.17, 0.345), (0.125, 0.108, 0.108)), ((0, -0.20, 0.315), (0.115, 0.08, 0.072))], 0.007, 1500, TOP, ['head']))
    for s in (-1, 1):
        P.append(tube('kulak', [(s * 0.075, -0.16, 0.42), (s * 0.092, -0.158, 0.46), (s * 0.108, -0.155, 0.505)], [0.048, 0.030, 0.004], 10, TOP, ['head']))
        P.append(tube('kulakic', [(s * 0.076, -0.185, 0.430), (s * 0.090, -0.182, 0.460), (s * 0.102, -0.176, 0.488)], [0.026, 0.017, 0.002], 8, CHEEK, ['head']))
        P.append(ball('goz', (s * 0.050, -0.268, 0.362), (0.027, 0.014, 0.032), SOLE, ['head'], sub=3))
        P.append(ball('bebek', (s * 0.050, -0.281, 0.361), (0.015, 0.006, 0.027), EYE, ['head'], sub=2))
        P.append(ball('isik', (s * 0.050 + 0.007, -0.287, 0.374), (0.006, 0.003, 0.006), WHITE, ['head'], sub=1, shade=1.2))
        P.append(ball('agizyani', (s * 0.028, -0.272, 0.305), (0.034, 0.022, 0.025), WHITE, ['head']))
        for k, dz in enumerate((0.016, 0.0, -0.016)):
            P.append(tube('biyik', [(s * 0.045, -0.285, 0.308 + dz * 0.4), (s * 0.17, -0.265, 0.312 + dz * 1.8)], [0.0022, 0.0008], 4, WHITE, ['head']))
    P.append(ball('burun', (0, -0.292, 0.325), (0.017, 0.010, 0.012), MOUTH, ['head']))
    P.append(tube('alin', [(0, -0.262, 0.405), (0, -0.225, 0.447), (0, -0.165, 0.457)], [0.006, 0.014, 0.010], 8, TRIM, ['head']))
    for y, z, r in ((-0.045, 0.338, 0.072), (0.045, 0.325, 0.080), (0.135, 0.338, 0.070)):
        pts = [(math.cos(a) * r * 1.16, y, z - r + math.sin(a) * r * 1.16) for a in [math.pi * (0.16 + 0.68 * i / 8) for i in range(9)]]
        P.append(tube('cizgi', pts, [0.004, 0.012, 0.016, 0.018, 0.019, 0.018, 0.016, 0.012, 0.004], 8, TRIM, ['body']))
    P.append(tube('kuyruk', [(0, 0.17, 0.25), (0, 0.25, 0.30), (0, 0.31, 0.38), (0, 0.325, 0.46), (0, 0.305, 0.54)], [0.045, 0.042, 0.038, 0.035, 0.030], 12, TOP, ['tail0', 'tail1', 'tail2']))
    P.append(ball('uc', (0, 0.303, 0.552), (0.031, 0.031, 0.038), WHITE, ['tail2']))
    for n, x, y in (('fl', 0.065, -0.11), ('fr', -0.065, -0.11), ('bl', 0.075, 0.14), ('br', -0.075, 0.14)):
        P.append(tube('bacak', [(x * 0.9, y, 0.20), (x, y, 0.09), (x, y - 0.005, 0.03)], [0.050, 0.035, 0.033], 10, TOP, [n]))
        P.append(ball('pati', (x, y - 0.022, 0.026), (0.040, 0.052, 0.027), WHITE, [n]))
    join(P, 'kedi', rig)
    def tail(d, t, a, b=0.0):
        for i in range(3): d['tail%d' % i] = (b, 0, a * math.sin(t * math.tau - i * 0.9))
    def idle(t):
        d = {'head': (0.04 * math.sin(t * math.tau), 0, 0.25 * math.sin(t * math.tau))}
        tail(d, t, 0.35)
        return d, (0, 0, 0.004 * math.sin(t * math.tau))
    def sit(t):
        d = {'body': (-0.55, 0, 0), 'head': (0.48, 0, 0.18 * math.sin(t * math.tau)), 'fl': (0.55, 0, 0), 'fr': (0.55, 0, 0), 'bl': (-0.75, 0.15, 0), 'br': (-0.75, -0.15, 0)}
        tail(d, t, 0.3, -0.7)
        return d, (0, 0.02, -0.045)
    def walk(t):
        a = t * math.tau; d = {'head': (0.05 * math.sin(a * 2), 0, 0)}
        for n, ph in (('fl', 0), ('br', 0.3), ('fr', math.pi), ('bl', math.pi + 0.3)): d[n] = (0.55 * math.sin(a + ph), 0, 0)
        tail(d, t, 0.2)
        return d, (0, 0, 0.012 * abs(math.sin(a * 2)))
    def run(t):
        a = t * math.tau; d = {'body': (0.16 * math.sin(a), 0, 0), 'head': (-0.14 * math.sin(a), 0, 0)}
        for n, ph in (('fl', 0), ('fr', 0.35), ('bl', math.pi), ('br', math.pi + 0.35)): d[n] = (1.05 * math.sin(a + ph), 0, 0)
        tail(d, t, 0.15, 0.5)
        return d, (0, 0, 0.09 * max(0, math.sin(a)))
    clips(rig, [('idle', idle, 60, 5), ('sit', sit, 60, 5), ('walk', walk, 24, 2), ('run', run, 14, 1)])
    export(os.path.join(OUT, 'cat.glb'))
    print('KEDI ucgen', sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons))

os.makedirs(OUT, exist_ok=True)
child()
cat()
