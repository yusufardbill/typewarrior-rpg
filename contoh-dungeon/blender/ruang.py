"""Gudang bawah dapur: 16 x 36, dua bagian dipisah gerbang lengkung. Utara = +Y Blender = -z three."""
import sys, os, json, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
R = random.Random(7)
m = Model('gudang'); col = []
W, S, N = 8.0, -13.0, 23.0           # setengah lebar, ujung selatan, ujung utara
GATE = 6.0
def solid(x, y, w, d, pad=0): col.append(dict(minX=round(x - w / 2 - pad, 2), maxX=round(x + w / 2 + pad, 2), minZ=round(-y - d / 2 - pad, 2), maxZ=round(-y + d / 2 + pad, 2)))
sd = lambda: R.uniform(0, 40)
wood = lambda a='#8a5a38', b='#b98352': (lambda p, n: mix(a, b, .5 + .5 * noise.noise(Vector((p.x * 1.1, p.y * 1.1, p.z * 5)))))

# --- lantai: papan lebar yang tidak seragam
x = -W
while x < W - .05:
    w = min(R.uniform(.85, 1.35), W - x)
    if W - x - w < .4: w = W - x
    y = S - R.uniform(0, 3)
    while y < N:
        L = R.uniform(3.2, 6); base = R.choice(['#a9774a', '#b58250', '#9c6b43', '#b98b5a', '#a27a52'])
        lo, hi = max(y, S), min(y + L, N)
        if hi - lo > .3:
            m.box((w - .045, hi - lo - .045, .16), (lambda b: lambda p, n: mix(b, '#7d5233', .35 * (abs(noise.noise(Vector((p.x * 6, p.y * .5, 3.3)))) * 2)))(base), at=(x + w / 2, (lo + hi) / 2, -.08 + R.uniform(-.012, .012)), bevel=.03, cell=.42, seed=sd(), var=.07)
        y += L
    x += w
m.box((W * 2 + 1, N - S + 1, .1), '#3a2620', at=(0, (S + N) / 2, -.24), cell=3)

# --- dinding: bata di bawah, plester di atas, tiang kayu
def plaster(p, n):
    c = mix('#d8bd8d', '#ecd9ae', sm(p.z / 5 + .4)); s = noise.noise(p * .55 + Vector((3, 1, 9)))
    return mix(c, '#b9a077', sm((s - .15) / .5) * .7)
def wall(cx, cy, length, rot, H=7.2):
    M = Euler((0, 0, rot)); f = lambda x, y, z: Vector((cx, cy, 0)) + M.to_matrix() @ Vector((x, y, z))
    m.box((length, .3, H), plaster, at=f(0, .2, H / 2), rot=(0, 0, rot), cell=.4, bevel=.04, wob=.05, seed=sd(), var=.05)
    row = 0; z = .19
    while z < 1.35:
        x = -length / 2 - (.45 if row % 2 else 0)
        while x < length / 2:
            L = R.uniform(.72, 1.0); a, b = max(x, -length / 2), min(x + L, length / 2)
            if b - a > .15: m.box((b - a - .05, .2, .33), R.choice(['#a55f45', '#b46d4e', '#94533f', '#bd8060', '#8f6a5a']), at=f((a + b) / 2, -.0 + R.uniform(-.03, .02), z), rot=(0, 0, rot + R.uniform(-.015, .015)), bevel=.05, cell=.5, seed=sd(), var=.08)
            x += L
        z += .37; row += 1
    m.box((length, .34, .2), wood(), at=f(0, -.03, 1.56), rot=(0, 0, rot), cell=.5, bevel=.05, seed=sd())
    m.box((length, .4, .42), wood('#6f452c', '#94643f'), at=f(0, 0, H - .1), rot=(0, 0, rot), cell=.6, bevel=.07, seed=sd())
    k = max(1, round(length / 4.5))
    for i in range(k + 1):
        m.box((.42, .42, H), wood('#6f452c', '#94643f'), at=f(-length / 2 + length * i / k, -.02, H / 2), rot=(0, 0, rot), cell=.45, bevel=.08, wob=.04, seed=sd())
wall(-W, (S + N) / 2, N - S, math.pi / 2); wall(W, (S + N) / 2, N - S, -math.pi / 2)
wall(0, N, W * 2, 0); wall(0, S, W * 2, math.pi)
for y in range(-9, 23, 5):       # balok langit-langit
    m.box((W * 2, .4, .45), wood('#6f452c', '#94643f'), at=(0, y, 7.25), cell=.6, bevel=.08, wob=.05, seed=sd())

# --- gerbang lengkung di tengah
stone = lambda: R.choice(['#b3a083', '#a39078', '#c0ad8c', '#97877a'])
for s in (-1, 1):
    m.box((5.0, .8, 7.0), plaster, at=(s * 5.45, GATE, 3.5), cell=.4, bevel=.06, wob=.05, seed=sd()); solid(s * 5.45, GATE, 5.0, .8, .1)
    for i in range(6): m.box((.75 + R.uniform(-.08, .1), 1.05, .55), stone(), at=(s * 3.0, GATE, .28 + i * .57), bevel=.1, cell=.3, seed=sd(), var=.08, wob=.03)
m.box((6.2, .7, 1.2), plaster, at=(0, GATE, 6.4), cell=.4, wob=.04, seed=sd())
for i in range(13):
    a = math.pi * (i + .5) / 13
    m.box((.68, 1.05, .74), stone(), at=(math.cos(a) * 3.05, GATE, 3.5 + math.sin(a) * 2.35), rot=(0, math.pi / 2 - a, 0), bevel=.1, cell=.3, seed=sd(), var=.08, wob=.03)
# isi antara lengkung dan dinding
for s in (-1, 1): m.box((1.2, .6, 2.0), plaster, at=(s * 2.95, GATE, 5.7), cell=.4, seed=sd())

# --- jendela barat (langit dilukis di three)
for y in (-2.0, 14.0):
    for dz in (-1.55, 0, 1.55): m.box((.5 if dz else .3, 3.3, .2 if dz else .1), wood('#7b4d30', '#a87147'), at=(-W + .16, y, 4.2 + dz), bevel=.04, cell=.5, seed=sd())
    for dy in (-1.6, -.53, .53, 1.6): m.box((.5 if abs(dy) > 1 else .3, .2 if abs(dy) > 1 else .1, 3.2), wood('#7b4d30', '#a87147'), at=(-W + .16, y + dy, 4.2), bevel=.04, cell=.5, seed=sd())
    m.box((.8, 3.7, .16), wood(), at=(-W + .35, y, 2.52), bevel=.05, seed=sd())
    for i in range(3):       # pot di ambang
        yy = y - 1 + i; c = R.choice(['#b5623f', '#6f8f8a', '#c98f4a'])
        m.lathe([(0, 0), (.13, 0), (.19, .26), (.2, .3), (.15, .28), (0, .25)], c, at=(-W + .45, yy, 2.6), seg=16, sub=3, seed=sd())
        for j in range(9):
            a = R.uniform(0, 6.28); r = R.uniform(.12, .32)
            m.ball((.13, .05, .2), R.choice(['#5d8a3f', '#7ba64c', '#94b85a', '#4b7440']), at=(-W + .48 + math.cos(a) * r * .8, yy + math.sin(a) * r, 2.98 + R.uniform(-.02, .4)), rot=(R.uniform(-.7, .7), R.uniform(-.7, .7), a), seg=8, ring=6, seed=sd())

# --- perabot gudang
def jar(x, y, z, r, c, lid='#caa45c'):
    m.lathe([(0, 0), (r * .85, 0), (r, r * .3), (r, r * 1.5), (r * .72, r * 1.95), (r * .72, r * 2.1)], lambda p, n: mix(c, '#efe0b8', sm((p.z - r * 1.45) / .06) * .6), at=(x, y, z), seg=18, sub=3, seed=sd())
    m.ball((r * .82, r * .82, r * .24), lid, at=(x, y, z + r * 2.12), seg=16, ring=8, seed=sd())
def shelf(x, y, rot, w=3.6):
    M = Euler((0, 0, rot)).to_matrix(); f = lambda a, b, z: Vector((x, y, 0)) + M @ Vector((a, b, z))
    for s in (-1, 1): m.box((.16, .95, 4.6), wood(), at=f(s * w / 2, 0, 2.3), rot=(0, 0, rot), cell=.5, seed=sd())
    for z in (.3, 1.7, 3.1, 4.5):
        m.box((w + .1, 1.0, .13), wood('#96633d', '#c08c58'), at=f(0, 0, z), rot=(0, 0, rot + 0), cell=.5, seed=sd(), wob=.02)
        if z > 4: continue
        a = -w / 2 + .4
        while a < w / 2 - .3:
            r = R.uniform(.19, .31); q = f(a + r * .5, R.uniform(-.12, .12), z + .065)
            jar(q.x, q.y, q.z, r, R.choice(['#b5482f', '#d79a3c', '#7d9a5a', '#5f8791', '#c9793f', '#8a5a6e', '#e3cfa0']))
            a += r * 2 + R.uniform(.06, .3)
    a = abs(math.cos(rot)) > .5; solid(x, y, w if a else 1.0, 1.0 if a else w, .05)
def sack(x, y, r=.7, c='#c9ab78'):
    m.lathe([(0, 0), (r * .8, 0), (r, r * .35), (r * .92, r * .95), (r * .5, r * 1.35), (r * .28, r * 1.45), (r * .42, r * 1.72), (r * .2, r * 1.66)], c, at=(x, y, 0), rot=(R.uniform(-.06, .06), R.uniform(-.06, .06), 0), seg=26, sub=4, wob=.09, seed=sd(), var=.08)
    m.tube([(x + math.cos(a) * r * .31, y + math.sin(a) * r * .31, r * 1.44) for a in [i * math.tau / 8 for i in range(9)]], [.035] * 9, '#8a5f38', sub=2, seg=6, cap=False); solid(x, y, r * 1.6, r * 1.6)
def crate(x, y, s=1.1, z=0, rot=0, block=True):
    b = wood('#9c6a40', '#c4925c')
    m.box((s * .92, s * .92, s * .92), '#6d472d', at=(x, y, z + s / 2), rot=(0, 0, rot), seed=sd())
    M = Euler((0, 0, rot)).to_matrix()
    for i in range(4):
        zz = z + s * (.13 + i * .247)
        for k in range(4):
            q = M @ (Euler((0, 0, k * math.pi / 2)).to_matrix() @ Vector((0, -s * .47, 0)))
            m.box((s * 1.0, .07, s * .21), b, at=(x + q.x, y + q.y, zz), rot=(0, 0, rot + k * math.pi / 2), bevel=.02, cell=.4, seed=sd())
    if block: solid(x, y, s, s, .08)
def barrel(x, y, r=.75, h=1.8):
    def c(p, n):
        if min(abs(p.z - h * .16), abs(p.z - h * .84)) < .07: return rgb('#5c5a58')
        a = math.atan2(p.y, p.x) * 9 / math.pi
        return mix('#6b4229', '#a8713f', sm(abs(math.sin(a * math.pi / 1)) * 3))
    m.lathe([(0, 0), (r * .8, 0), (r * .82, .04), (r, h * .5), (r * .82, h - .04), (r * .78, h), (r * .7, h - .08), (0, h - .08)], c, at=(x, y, 0), seg=72, sub=5, seed=sd()); solid(x, y, r * 1.7, r * 1.7)
def mushroom(x, y, s, z=0):
    m.lathe([(0, 0), (.09 * s, 0), (.06 * s, .2 * s), (.075 * s, .4 * s)], '#efe2c2', at=(x, y, z), seg=12, sub=3)
    m.ball((.3 * s, .3 * s, .2 * s), lambda p, n: mix('#c8593a', '#fbeed2', 1 if noise.noise(p * 9 / s) > .32 else 0), at=(x, y, z + .36 * s), cut=-.05, seg=24, ring=12, seed=sd())
def vine(pts, dens=9):
    m.tube(pts, [.04] * len(pts), '#5b6b38', seg=6, sub=4)
    for P in smooth(pts, dens):
        for _ in range(2): m.ball((.15, .035, .2), R.choice(['#5d8a3f', '#7ba64c', '#94b85a', '#4b7440', '#a5bb58']), at=(P[0] + R.uniform(-.2, .2), P[1] + R.uniform(-.2, .2), P[2] + R.uniform(-.22, .12)), rot=(R.uniform(-.8, .8), R.uniform(-.8, .8), R.uniform(0, 6)), seg=8, ring=5, seed=sd())

shelf(6.95, -7.6, math.pi / 2); shelf(6.95, 1.2, math.pi / 2, 4.2); shelf(-7.0, 9.2, math.pi / 2, 3.2); shelf(6.95, 17.5, math.pi / 2, 4.2)
sack(-6.6, -7.6, .85); sack(-5.3, -8.4, .65, '#b99a6c'); sack(-6.7, -9.4, .7, '#d2b98a'); sack(6.5, 9.3, .85); sack(5.4, 8.2, .6, '#b99a6c')
crate(-6.7, 2.7, 1.3, rot=.12); crate(-6.6, 2.6, .95, z=1.3, rot=-.2, block=False); crate(-5.4, 3.6, .9, rot=.4); crate(6.6, -11.4, 1.3, rot=-.1); crate(5.2, -11.8, .9, rot=.3); crate(-6.8, 20.9, 1.4, rot=.1); crate(-5.2, 21.6, 1.0, rot=-.3)
barrel(6.6, -3.6); barrel(6.7, 5.0 - .3, .6, 1.4); barrel(-6.7, 18.4); barrel(6.6, 21.4)
for x, y, s in ((-7.2, -4.6, 1.2), (-6.8, -4.9, .8), (-7.3, -5.2, .7), (7.2, 12.4, 1.3), (6.9, 12.9, .8), (7.1, 13.3, .6), (-3.4, 5.4, .8), (-3.6, 5.1, .55), (3.5, 6.75, .8), (-7.2, 11.6, 1), (-6.9, 12, .6)): mushroom(x, y, s)
vine([(-3.6, 5.45, .2), (-3.45, 5.4, 2), (-3.1, 5.35, 3.9), (-2.1, 5.35, 5.4), (-.7, 5.35, 6.15), (.9, 5.4, 6.0), (1.9, 5.4, 5.4)], 8)
vine([(7.75, -12, 6.6), (7.5, -10, 6.1), (7.6, -8, 6.7), (7.5, -6, 6), (7.6, -4, 6.8)], 6)
vine([(-7.7, -5.5, 6.9), (-7.55, -4.3, 6.3), (-7.5, -3.9, 5.2), (-7.55, -3.8, 4.2)], 7)
vine([(-6, 22.6, 6.9), (-4, 22.4, 6.2), (-2.2, 22.5, 6.6), (0, 22.4, 6.0), (2.5, 22.5, 6.7)], 7)
# bumbu gantung + panci tembaga di balok
for i, (x, y) in enumerate(((3.2, -4), (4.1, -4), (5, -4), (-3.6, 1), (-4.5, 1), (4.2, 11), (5.1, 11), (-4.6, 16))):
    m.tube([(x, y, 7), (x, y, 6.1)], [.02, .02], '#6b4a30', seg=6, sub=2)
    if i % 2:
        m.lathe([(.0, 0), (.3, .02), (.42, .2), (.43, .42), (.38, .42), (.35, .2), (0, .1)], lambda p, n: mix('#9c4f2c', '#e39a5a', sm(n.x * .5 + .5)), at=(x, y + .1, 5.7), rot=(math.pi / 2 + .1, 0, 0), seg=24, sub=3)
        m.box((.08, .05, .9), '#6b3a24', at=(x, y, 5.95), bevel=.02)
    else:
        for k in range(9): m.ball((.12, .12, .13), R.choice(['#efe3cf', '#e6d2c0', '#d9b9b4']) if i % 4 else R.choice(['#c23b26', '#d9532f', '#a82e22']), at=(x + math.sin(k * 2.3) * .13, y + math.cos(k * 2.3) * .13, 6.1 - k * .12), seg=12, ring=8)
# karpet anyam di arena boss
def rug(p, n):
    r = Vector((p.x / 4.3, p.y / 5.2)).length; k = r * 9 + .035 * math.sin(math.atan2(p.y, p.x) * 20)
    c = ['#9a5a44', '#b98f5c', '#a86a4c', '#c2a274', '#8f5a48', '#b98f5c', '#7f8468', '#9a5a44', '#c2a274'][min(8, int(k))]
    return rgb(c)
m.lathe([(0, .035), (2, .035), (4.25, .03), (4.33, .0)], rug, sy=1.2, at=(0, 14.4, 0), seg=150, sub=26, var=.06)
# tangga turun di ujung utara: bukaan + anak tangga + pintu geser terpisah
m.box((3.4, .5, 4.4), '#1f1518', at=(0, N - .12, 2.2), cell=.8, bevel=.04)
for i in range(4): m.box((3.0, .4, .22), stone(), at=(0, N - .55 - i * .0, .1 + i * .26), bevel=.05, cell=.4, seed=sd()) if i == 0 else None
for s in (-1, 1): m.box((.45, .8, 4.7), wood('#6f452c', '#94643f'), at=(s * 1.85, N - .3, 2.35), bevel=.08, cell=.4, seed=sd(), wob=.03)
m.box((4.6, .85, .5), wood('#6f452c', '#94643f'), at=(0, N - .3, 4.85), bevel=.09, cell=.4, seed=sd(), wob=.03)
m.finish(ao=.85, dist=1.3)
json.dump(dict(w=W, south=-S, north=-N, gate=-GATE, colliders=col), open(os.path.join(PUBLIK, 'gudang.json'), 'w'))

m = Model('pintu')
for i in range(5): m.box((.62, .16, 4.3), wood(), at=(-1.26 + i * .63, 0, 2.15), bevel=.04, cell=.35, seed=sd())
for z in (.8, 3.4): m.box((3.1, .1, .3), '#55524f', at=(0, -.12, z), bevel=.03, cell=.4)
m.tube([(1.0, -.2, 1.9), (1.0, -.34, 2.1), (1.0, -.2, 2.3)], [.05] * 3, '#d5a04a', seg=8)
m.finish(ao=.7, dist=.5)
