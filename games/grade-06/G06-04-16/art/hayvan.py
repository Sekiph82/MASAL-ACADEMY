# Orman hayvanları, OpenVibeModel yöntemiyle: tek kaynaşmış hacim (blokaj) -> voksel yeniden örgü -> yumuşatma
# -> seyreltme -> köşe rengi. Yöntem: github.com/Somiona/OpenVibeModel (MIT), blokaj + topoloji adımları.
# Yalnız arka planda:  blender -b --factory-startup --python hayvan.py -- <çıkış bodies.js>
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix, noise

OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def lin(h):
    return tuple(((x / 255 / 12.92) if x / 255 <= 0.04045 else (((x / 255) + 0.055) / 1.055) ** 2.4) for x in (int(h[i:i + 2], 16) for i in (1, 3, 5)))  # köşe rengi doğrusal

def ico(bm, c, r, sub=3):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    M = Matrix.Translation(Vector(c)) @ Matrix.Diagonal(Vector((r[0], r[1], r[2], 1)))
    bmesh.ops.transform(bm, matrix=M, verts=ret['verts'])

def chain(bm, pts, radii, n=8):
    for k in range(len(pts) - 1):
        a, b = Vector(pts[k]), Vector(pts[k + 1])
        for i in range(n + 1):
            t = i / n
            r = radii[k] + (radii[k + 1] - radii[k]) * t
            ico(bm, a.lerp(b, t), (r, r, r), 2)

def obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    return ob

def modifier(ob, kind, **kw):
    for o in scene.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('m', kind)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)

def fuse(bm, voxel, tris, smooth=6):
    ob = obj('b', bm)
    modifier(ob, 'REMESH', mode='VOXEL', voxel_size=voxel)
    modifier(ob, 'SMOOTH', factor=.6, iterations=smooth)
    me = ob.data
    count = sum(len(p.vertices) - 2 for p in me.polygons)
    modifier(ob, 'DECIMATE', ratio=min(1.0, tris / count))
    return ob

class Mesh:
    def __init__(self): self.p, self.n, self.c, self.i = [], [], [], []
    def add(self, ob, color, bumps=0.0):
        me = ob.data
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update()
        base = len(self.p) // 3
        for v in bm.verts:
            co = v.co.copy()
            if bumps: co += v.normal * (noise.noise(co * 120) * bumps)  # tüy öbekleri: yüzey pürüzsüz top değil
            self.p += [round(x, 4) for x in co]
            self.n += [round(x, 3) for x in v.normal]
            self.c += [round(x, 3) for x in (color(v.co, v.normal) if callable(color) else lin(color))]
        for f in bm.faces: self.i += [base + v.index for v in f.verts]
        bm.free()
    def ball(self, c, r, color, sub=2):
        bm = bmesh.new(); ico(bm, c, r if isinstance(r, tuple) else (r, r, r), sub); self.add(obj('s', bm), color)

def mix(a, b, t):
    t = max(0.0, min(1.0, t)); A, B = lin(a), lin(b)
    return tuple(A[i] + (B[i] - A[i]) * t for i in range(3))

# ---------------------------------------------------------------- sincap: +x'e bakar, ayaklar z=0
def squirrel():
    M = Mesh()
    bm = bmesh.new()
    ico(bm, (-.035, 0, .072), (.062, .048, .056))                      # sağrı
    chain(bm, [(-.02, 0, .078), (.035, 0, .095), (.062, 0, .118)], [.047, .036, .028])  # sırt ve boyun
    ico(bm, (.083, 0, .140), (.036, .031, .031))                       # baş
    chain(bm, [(.100, 0, .136), (.128, 0, .128)], [.022, .010])        # burun
    for s in (-1, 1):
        ico(bm, (.095, s * .016, .127), (.017, .014, .014))            # yanak
        chain(bm, [(.070, s * .020, .163), (.062, s * .027, .193)], [.012, .004])  # kulak
        ico(bm, (-.03, s * .040, .052), (.038, .018, .036))            # but
        chain(bm, [(-.04, s * .042, .035), (-.005, s * .040, .012), (.030, s * .040, .008)], [.018, .010, .009])  # arka ayak
        chain(bm, [(.035, s * .028, .085), (.062, s * .030, .048), (.082, s * .027, .052)], [.016, .010, .008])  # ön kol
    body = fuse(bm, .0042, 3200, 5)
    def fur(co, nor):
        belly = max(0.0, min(1.0, (co.x - .0) * 22)) * max(0.0, min(1.0, (.118 - co.z) * 40)) * max(0.0, min(1.0, (.032 - abs(co.y)) * 90))
        c = mix('#8a4520', '#a95d2a', noise.noise(co * 55) * .9 + .45)
        if co.z > .172: return lin('#3f2110')
        d = lin('#efdcbb')
        eye = min((co - Vector((.100, s * .027, .146))).length for s in (-1, 1))
        if eye < .013: belly = max(belly, .75)
        return tuple(c[i] + (d[i] - c[i]) * belly for i in range(3))
    M.add(body, fur, .0016)
    # kabarık kuyruk: sırtın üstünde S çizer, ortası en kalın
    bm = bmesh.new()
    chain(bm, [(-.085, 0, .060), (-.135, 0, .092), (-.150, 0, .152), (-.118, 0, .205), (-.062, 0, .222), (-.040, 0, .205)], [.022, .040, .055, .052, .034, .014], 9)
    tail = fuse(bm, .006, 2600, 4)
    M.add(tail, lambda co, nor: mix('#7a3a1a', '#d99a5e', noise.noise(co * 90) * 1.3 + (.25 if abs(co.y) > .03 else 0) + .2), .007)
    for s in (-1, 1):
        M.ball((.103, s * .0275, .147), .0078, '#120b08'); M.ball((.1065, s * .0335, .150), .0022, '#ffffff', 1)
    M.ball((.1395, 0, .129), .0052, '#3a1c14')
    return M

# ---------------------------------------------------------------- atmaca: süzülür, +x'e bakar, gövde merkezi 0
def blade(M, side, color_of):
    """Kanat: açıklık boyunca u, kiriş boyunca v; uçta ayrık parmak telekler, kenarı tırtıklı."""
    NU, NV = 40, 8
    def lead(u): return .075 + .035 * math.sin(min(u, .55) / .55 * math.pi / 2) - .13 * max(0, u - .55) ** 1.4
    def trail(u): return -.075 - .030 * math.sin(u * math.pi) + .10 * max(0, u - .7)
    for top in (1, -1):
        bm = bmesh.new(); grid = []
        for i in range(NU + 1):
            u = i / NU
            col = []
            finger = max(0.0, (u - .72) / .28)
            notch = 1 - .85 * finger * (0.5 + 0.5 * math.cos(u * 2 * math.pi * 14))
            for j in range(NV + 1):
                v = j / NV
                x = lead(u) + (trail(u) - lead(u)) * v * (1 - .5 * finger * (1 - notch))
                x -= .012 * (1 - notch) * v + (.006 * abs(math.sin(u * 40)) if j == NV else 0)
                y = side * (.035 + .40 * u)
                z = .012 + .085 * u * u + .012 * math.sin(v * math.pi) * (1 - u) + top * .006 * (1 - u) * math.sin((v * .8 + .1) * math.pi)
                if finger > 0: x += finger * .045 * (0.5 - v) * notch; z += finger * .012 * math.sin(u * 2 * math.pi * 7)
                col.append(bm.verts.new((x, y, z + top * .0012)))
            grid.append(col)
        for i in range(NU):
            for j in range(NV):
                q = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]]
                if side * top < 0: q.reverse()
                bm.faces.new(q)
        M.add(obj('w', bm), lambda co, nor, t=top: color_of(co, t))

def hawk():
    M = Mesh()
    bm = bmesh.new()
    ico(bm, (-.01, 0, 0), (.125, .058, .055))
    ico(bm, (.045, 0, -.006), (.08, .062, .058))
    chain(bm, [(.085, 0, .008), (.135, 0, .022)], [.043, .036])
    ico(bm, (.148, 0, .026), (.042, .038, .033))
    for s in (-1, 1): chain(bm, [(.140, s * .020, .048), (.176, s * .019, .040)], [.012, .008], 5)  # çatık kaş
    body = fuse(bm, .006, 2200, 4)
    def plume(co, nor):
        if co.z < -.005 and co.x < .12:
            return mix('#d8c3a0', '#6d4a2c', 1.0 if math.sin(co.x * 260 + noise.noise(co * 40) * 2) > .35 else 0.0)
        return mix('#3a2416', '#5e3d24', noise.noise(co * 45) + .4)
    M.add(body, plume, .0012)
    bars = lambda co, top: mix('#c9ae86', '#3a2416', (.92 if top > 0 else (1.0 if math.sin(abs(co.y) * 95 + co.x * 60) > .2 else 0.05)) if abs(co.y) < .33 else .9) if top < 0 else mix('#4a2f1c', '#241509', (1.0 if math.sin(co.x * 150) > .55 else .15) if abs(co.y) < .3 else 1.0)
    for s in (-1, 1): blade(M, s, bars)
    # yelpaze kuyruk
    for k in range(-3, 4):
        bm = bmesh.new(); a = k * .11
        tip = Vector((-.11 - .17 * math.cos(a), .17 * math.sin(a), .004 - abs(k) * .001))
        ico(bm, ((-.09 + tip.x) / 2, tip.y / 2, .002 - abs(k) * .0012), (.002, .002, .002), 1)
        bm.clear()
        root = Vector((-.09, k * .008, .004)); side = Vector((-math.sin(a), -math.cos(a), 0)) * .016
        v = [bm.verts.new(root + side * .6), bm.verts.new(root - side * .6), bm.verts.new(tip - side), bm.verts.new(tip + Vector((-.014, 0, 0))), bm.verts.new(tip + side)]
        bm.faces.new(v); bm.faces.new([bm.verts.new(x.co - Vector((0, 0, .002))) for x in reversed(v)])
        M.add(obj('t', bm), lambda co, nor: lin('#2a190d') if co.x < -.225 or -.2 < co.x < -.175 else lin('#7a5636'))
    # gaga: kancalı
    bm = bmesh.new(); chain(bm, [(.183, 0, .024), (.207, 0, .018), (.214, 0, .001)], [.0135, .0085, .0022], 6)
    M.add(fuse(bm, .0028, 300, 2), lambda co, nor: lin('#2b241e') if co.x > .203 else lin('#e8ad2a'))
    for s in (-1, 1):
        M.ball((.170, s * .0285, .034), .0105, '#ffb300'); M.ball((.1755, s * .0358, .0345), .0048, '#0d0704', 1)
        for k in (-1, 0, 1):  # pençeler
            bm = bmesh.new(); chain(bm, [(-.01, s * .03, -.045), (.012 + .004 * k, s * .03 + k * .012, -.075), (.026 + .004 * k, s * .03 + k * .016, -.083)], [.008, .005, .0015], 4)
            M.add(fuse(bm, .0025, 90, 1), lambda co, nor: lin('#1a120c') if co.z < -.079 else lin('#d99a1e'))
    return M

with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// art/hayvan.py üretir (Blender; OpenVibeModel yöntemi). Elle düzenlenmez.\n')
    for name, m in (('SQUIRREL', squirrel()), ('HAWK', hawk())):
        f.write('export const %s = { p: %s, n: %s, c: %s, i: %s };\n' % (name, m.p, m.n, m.c, m.i))
        print(name, 'verts', len(m.p) // 3, 'tris', len(m.i) // 3)
