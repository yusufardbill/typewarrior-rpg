"""Alat bantu: bentuk halus + warna lukis per titik + bobot tulang + ekspor glb.
Sumbu Blender: atas = +Z, depan tokoh = -Y (menjadi +Z di three.js)."""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix, Euler, noise

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(AKAR, 'models-mentah')         # glb mentah; `npm run kecilkan` membuat versi unduhnya di public/models
PUBLIK = os.path.join(AKAR, 'public', 'models')   # json tata ruang
sm = lambda t: (lambda x: x * x * (3 - 2 * x))(max(0.0, min(1.0, t)))
lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def rgb(h):
    h = h.lstrip('#')
    return Vector([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])

def mix(a, b, t):
    a = rgb(a) if isinstance(a, str) else a
    b = rgb(b) if isinstance(b, str) else b
    return a.lerp(b, max(0.0, min(1.0, t)))

class Model:
    def __init__(self, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.name, self.parts, self.bones = name, [], {}

    # ---------- tulang ----------
    def bone(self, name, at, parent=None):
        self.bones[name] = (Vector(at), parent)
        return name

    def chain(self, name, pts, parent):
        out = []
        for i, p in enumerate(pts[:-1]):
            out.append(self.bone(f'{name}{i}', p, out[-1] if out else parent))
        return out

    # ---------- bentuk ----------
    def add(self, verts, faces, color, bones=None, weight=None, seed=0.0, wob=0.0, var=0.05, matrix=None):
        """color(p, n) -> rgb/hex. bones: nama tulang tunggal, atau weight(p) -> {tulang: bobot}."""
        me = bpy.data.meshes.new('p')
        me.from_pydata([tuple(v) for v in verts], [], faces)
        ob = bpy.data.objects.new('p', me)
        bpy.context.scene.collection.objects.link(ob)
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        ob['seed'] = seed
        local = [v.co.copy() for v in me.vertices]
        w = [weight(p) if weight else ({bones: 1.0} if bones else {}) for p in local]
        if wob:
            for v in me.vertices:
                q = v.co * 1.7 + Vector((seed, seed * 2, 0))
                v.co += v.normal * noise.noise(q) * wob
        if matrix:
            me.transform(matrix)
        me.update()
        for poly in me.polygons: poly.use_smooth = True
        attr = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        normals = [v.normal.copy() for v in me.vertices]
        for i, v in enumerate(me.vertices):
            c = color(local[i], normals[i]) if callable(color) else color
            c = rgb(c) if isinstance(c, str) else c
            # goresan cat: terang-gelap dan hangat-dingin yang tidak rata
            n = noise.noise(v.co * 1.3 + Vector((seed * 3.1, 0, seed))) + 0.5 * noise.noise(v.co * 4.1 + Vector((0, seed, 0)))
            k = 1 + n * var * 1.6
            attr.data[i].color = (lin(min(1, c.x * k * (1 + n * var * .5))), lin(min(1, c.y * k)), lin(min(1, c.z * k * (1 - n * var * .5))), 1)
        for i, d in enumerate(w):
            tot = sum(d.values()) or 1
            for b, val in d.items():
                g = ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)
                g.add([i], val / tot, 'REPLACE')
        self.parts.append(ob)
        return ob

    def lathe(self, prof, color, seg=36, sx=1, sy=1, at=(0, 0, 0), rot=(0, 0, 0), **k):
        """prof: [(r, z)], dihaluskan dengan spline."""
        P = smooth(prof, k.pop('sub', 5)); vs, fs = [], []
        for r, z, _ in P:
            for j in range(seg):
                a = j * math.tau / seg
                vs.append(Vector((math.cos(a) * r * sx, math.sin(a) * r * sy, z)))
        for i in range(len(P) - 1):
            for j in range(seg):
                a, b = i * seg + j, i * seg + (j + 1) % seg
                fs.append((a, b, b + seg, a + seg))
        return self.add(vs, fs, color, matrix=Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(), **k)

    def ball(self, r, color, at=(0, 0, 0), rot=(0, 0, 0), seg=24, ring=16, power=1.0, cut=None, **k):
        """Elipsoid; power<1 membuatnya mengotak lembut. cut: hanya bagian z(lokal) > cut."""
        r = Vector((r, r, r)) if isinstance(r, (int, float)) else Vector(r)
        f = lambda v: math.copysign(abs(v) ** power, v)
        vs, fs = [], []
        top = math.pi if cut is None else math.acos(cut)
        for i in range(ring + 1):
            t = i * top / ring
            for j in range(seg):
                a = j * math.tau / seg
                vs.append(Vector((f(math.sin(t)) * f(math.cos(a)) * r.x, f(math.sin(t)) * f(math.sin(a)) * r.y, f(math.cos(t)) * r.z)))
        for i in range(ring):
            for j in range(seg):
                a, b = i * seg + j, i * seg + (j + 1) % seg
                fs.append((a, a + seg, b + seg, b))
        return self.add(vs, fs, color, matrix=Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(), **k)

    def tube(self, pts, radii, color, bones=None, seg=12, sub=6, flat=1.0, cap=True, **k):
        """Pipa melengkung melalui pts. bones: satu tulang per ruas, bobot dicampur di sendi."""
        P = [Vector(p) for p in pts]; n = len(P) - 1
        C = smooth([tuple(p) for p in P], sub); R = smooth([(r,) for r in radii], sub)
        U = [i / sub for i in range(len(C))]
        vs, fs, us = [], [], []
        up = Vector((0, 0, 1)); prev = None
        if cap:
            R = [(R[0][0] * .02,), (R[0][0] * .7,)] + R + [(R[-1][0] * .7,), (R[-1][0] * .02,)]
            d0 = (Vector(C[0]) - Vector(C[1])).normalized(); d1 = (Vector(C[-1]) - Vector(C[-2])).normalized()
            C = [tuple(Vector(C[0]) + d0 * radii[0]), tuple(Vector(C[0]) + d0 * radii[0] * .7)] + C + [tuple(Vector(C[-1]) + d1 * radii[-1] * .7), tuple(Vector(C[-1]) + d1 * radii[-1])]
            U = [0, 0] + U + [n, n]
        for i, c in enumerate(C):
            c = Vector(c)
            t = (Vector(C[min(i + 1, len(C) - 1)]) - Vector(C[max(i - 1, 0)])).normalized()
            x = (prev - t * prev.dot(t)).normalized() if prev else (t.cross(up) if abs(t.z) < .95 else t.cross(Vector((0, 1, 0)))).normalized()
            prev = x; y = t.cross(x)
            for j in range(seg):
                a = j * math.tau / seg
                vs.append(c + (x * math.cos(a) + y * math.sin(a) * flat) * R[i][0]); us.append(U[i])
        for i in range(len(C) - 1):
            for j in range(seg):
                a, b = i * seg + j, i * seg + (j + 1) % seg
                fs.append((a, b, b + seg, a + seg))
        if isinstance(bones, (list, tuple)):
            key = {tuple(round(q, 4) for q in v): u for v, u in zip(vs, us)}
            def weight(p):
                u = key.get(tuple(round(q, 4) for q in p))
                if u is None: u = min(((p - v).length, w) for v, w in zip(vs, us))[1]
                out = {}
                for i, b in enumerate(bones):
                    a = 1.0 if i == 0 else sm((u - i + .35) / .7)
                    z = 1.0 if i == len(bones) - 1 else 1 - sm((u - i - 1 + .35) / .7)
                    if a * z > .001: out[b] = a * z
                return out
            return self.add(vs, fs, color, weight=weight, **k)
        return self.add(vs, fs, color, bones=bones, **k)

    def box(self, size, color, at=(0, 0, 0), rot=(0, 0, 0), bevel=.06, cell=.5, **k):
        """Balok bersudut bulat dengan titik cukup rapat untuk dilukis."""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * .45), segments=2, profile=.6, affect='EDGES')
        for ax in range(3):
            n = int(size[ax] / cell)
            for i in range(1, n + 1):
                p = [0, 0, 0]; p[ax] = -size[ax] / 2 + size[ax] * i / (n + 1); no = [0, 0, 0]; no[ax] = 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=no)
        bm.verts.index_update()
        vs = [v.co.copy() for v in bm.verts]; fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        return self.add(vs, fs, color, matrix=Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(), **k)

    # ---------- akhir ----------
    def finish(self, ao=.75, dist=.6, tint='#4a2a3a', ground=False):
        """Memanggang bayangan celah (AO) ke warna, menyatukan mesh, memasang tulang, ekspor glb."""
        sc = bpy.context.scene
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
        world = bpy.data.worlds.new('w'); sc.world = world; world.light_settings.distance = dist
        extra = None
        if ground:
            bpy.ops.mesh.primitive_plane_add(size=20); extra = bpy.context.object
        bpy.ops.object.select_all(action='DESELECT')
        for o in self.parts:
            o.data.color_attributes.new('AO', 'FLOAT_COLOR', 'POINT')
            o.data.color_attributes.active_color = o.data.color_attributes['AO']
            o.select_set(True)
        bpy.context.view_layer.objects.active = self.parts[0]
        bpy.ops.object.join(); ob = bpy.context.object; ob.name = self.name; ob.data.name = self.name
        mat = bpy.data.materials.new('cat'); ob.data.materials.clear(); ob.data.materials.append(mat)
        ob.data.color_attributes.active_color = ob.data.color_attributes['AO']
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        me = ob.data; T = [lin(v) for v in rgb(tint)]
        for c, a in zip(me.color_attributes['Col'].data, me.color_attributes['AO'].data):
            k = (1 - min(1, a.color[0] * 1.15)) * ao
            c.color = [c.color[i] * (1 - k) + c.color[i] * T[i] * 2.0 * k for i in range(3)] + [1]
        me.color_attributes.remove(me.color_attributes['AO'])
        me.color_attributes.active_color = me.color_attributes['Col']
        if extra: bpy.data.objects.remove(extra)
        if self.bones:
            arm = bpy.data.objects.new('Rig', bpy.data.armatures.new('Rig')); sc.collection.objects.link(arm)
            bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
            for n, (h, _) in self.bones.items():
                b = arm.data.edit_bones.new(n); b.head = h; b.tail = h + Vector((0, 0, .1))
            for n, (_, p) in self.bones.items():
                if p: arm.data.edit_bones[n].parent = arm.data.edit_bones[p]
            bpy.ops.object.mode_set(mode='OBJECT')
            ob.parent = arm; ob.modifiers.new('a', 'ARMATURE').object = arm
        path = os.path.join(OUT, self.name + '.glb')
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=False, export_vertex_color='ACTIVE', export_all_influences=False, export_yup=True)
        print(f'GLB {self.name}: {len(me.vertices)} titik, {len(self.bones)} tulang, {os.path.getsize(path) // 1024} kB')

def smooth(P, sub):
    """Catmull-Rom melalui semua titik."""
    P = [Vector([*p, *([0] * (3 - len(p)))]) for p in P]; out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for s in range(sub):
            t = s / sub
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-1])
    return [(v.x, v.y, v.z) for v in out]
