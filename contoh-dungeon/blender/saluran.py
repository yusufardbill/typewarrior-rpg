"""Level 2, Saluran Air: tepian -> kanal 14 m -> tepian -> bilik katup. Utara = +Y Blender = -z three.
Pilih model dengan nama sesudah --: saluran rakit busa katup jeruji buzzo"""
import sys, os, json, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye
R = random.Random(11); sd = lambda: R.uniform(0, 40)
W, S, N = 8.0, -13.0, 28.0; K0, K1, GATE = -3.0, 11.0, 17.0     # kanal K0..K1, gerbang bilik
BATU = ['#a39c8a', '#8f8d84', '#b0a48c', '#83898a', '#b3a98f', '#978f80']
def lumut(base, kuat=.8):
    def f(p, n):
        s = noise.noise(p * .8 + Vector((2, 5, 1))); c = mix(base, '#5f7f4a', kuat * .8 * sm((s + .02 - p.z * .14) / .4)); return mix(c, '#c4c6a4', .35 * sm(n.z - .3) * sm(s + .3))
    return f
besi = lambda p, n: mix('#4a4f52', '#a5683f', sm((noise.noise(p * 2.3) - .05) / .3) * .8)

def saluran():
    m = Model('saluran'); col = []
    def solid(x, y, w, d): col.append(dict(minX=round(x - w / 2, 2), maxX=round(x + w / 2, 2), minZ=round(-y - d / 2, 2), maxZ=round(-y + d / 2, 2)))
    # lantai batu
    for y0, y1 in ((S, K0), (K1, N)):
        y = y0
        while y < y1 - .05:
            h = min(R.uniform(1.2, 1.7), y1 - y); h = y1 - y if y1 - y - h < .5 else h; x = -W - R.uniform(0, 1)
            while x < W:
                L = R.uniform(1.3, 2.4); a, b = max(x, -W), min(x + L, W)
                if b - a > .3: m.box((b - a - .06, h - .06, .3), lumut(R.choice(BATU), .55), at=((a + b) / 2, y + h / 2, -.15 + R.uniform(-.02, .012)), bevel=.07, cell=.5, seed=sd(), var=.07)
                x += L
            y += h
        m.box((W * 2, y1 - y0, .1), '#26302f', at=(0, (y0 + y1) / 2, -.32), cell=4)
    # bibir kanal
    for y in (K0, K1):
        for i in range(9): m.box((1.72, .55, .34), lumut(R.choice(BATU), .7), at=(-W + .9 + i * 1.78, y, .0), bevel=.1, cell=.4, seed=sd(), wob=.03)
        for r in range(4):
            for i in range(9): m.box((1.7, .3, .5), lumut('#5f6d68', 1), at=(-W + .9 + i * 1.78, y + (.1 if y == K0 else -.1), -.45 - r * .52), bevel=.07, cell=.6, seed=sd())
    m.box((W * 2, K1 - K0, .1), '#1d2f30', at=(0, (K0 + K1) / 2, -2.4), cell=2)
    # dinding batu besar
    def wall(cx, cy, length, rot, H, y0=0):
        Rm = Euler((0, 0, rot)).to_matrix(); f = lambda x, y, z: Vector((cx, cy, 0)) + Rm @ Vector((x, y, z)); z = y0
        m.box((length, .2, H - y0), '#2f3a38', at=f(0, .32, (H + y0) / 2), rot=(0, 0, rot), cell=2)
        while z < H - .05:
            h = min(R.uniform(.62, .85), H - z); x = -length / 2 - R.uniform(0, 1)
            while x < length / 2:
                L = R.uniform(1.0, 1.9); a, b = max(x, -length / 2), min(x + L, length / 2)
                if b - a > .25: m.box((b - a - .05, .4, h - .05), lumut(R.choice(BATU), .9), at=f((a + b) / 2, .1 + R.uniform(-.04, .03), z + h / 2), rot=(0, 0, rot), bevel=.09, cell=.55, seed=sd(), var=.07, wob=.02)
                x += L
            z += h
    H = 4.2
    wall(-W, (S + N) / 2, N - S, math.pi / 2, H, -1.6); wall(W, (S + N) / 2, N - S, -math.pi / 2, H, -1.6); wall(0, S, W * 2, math.pi, 7.2)
    for s in (-1, 1): wall(s * 5.1, N, 5.8, 0, 7.2)
    wall(0, N, 4.4, 0, 7.2, 4.0)
    # langit-langit lengkung + rusuk
    vs, fs, n, k = [], [], 40, 60
    for j in range(k + 1):
        for i in range(n + 1):
            a = math.pi * i / n; vs.append(Vector((math.cos(a) * W, S + (N - S) * j / k, H + math.sin(a) * 3.0)))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; fs.append((a, a + n + 1, a + n + 2, a + 1))
    atap = m.add(vs, fs, lambda p, q: mix('#4d5c58', '#7a8779', .5 + .5 * math.sin(p.y * 4.2) * math.sin(math.atan2(p.z - H, p.x) * 26)), var=.09, wob=.12)
    if sum(q.normal.z for q in atap.data.polygons) > 0: atap.data.flip_normals()          # dilihat dari dalam
    for y in (-8, -3, 3, 8, 13, 22):
        for i in range(17):
            a = math.pi * (i + .5) / 17
            m.box((.62, .7, 1.5), lumut(R.choice(BATU), .4), at=(math.cos(a) * 7.8, y, H + math.sin(a) * 2.85), rot=(0, -a, 0), bevel=.1, cell=.5, seed=sd(), var=.07)
        for s in (-1, 1): m.box((.7, .8, H + 1.6), lumut(R.choice(BATU), .8), at=(s * 7.7, y, H / 2 - .8), bevel=.1, cell=.6, seed=sd(), wob=.04)
    # sekat bilik dengan gerbang
    for s in (-1, 1):
        wall(s * 5.0, GATE - .32, 6.0, 0, 7.0); wall(s * 5.0, GATE + .32, 6.0, math.pi, 7.0); solid(s * 5.05, GATE, 6.1, 1.0)
        for i in range(6): m.box((.7, 1.15, .6), lumut(R.choice(BATU), .6), at=(s * 2.2, GATE, .3 + i * .62), bevel=.1, cell=.35, seed=sd(), wob=.03)
    for i in range(11):
        a = math.pi * (i + .5) / 11; m.box((.72, 1.15, .72), lumut(R.choice(BATU), .4), at=(math.cos(a) * 2.25, GATE, 3.75 + math.sin(a) * 1.5), rot=(0, math.pi / 2 - a, 0), bevel=.1, cell=.35, seed=sd())
    wall(0, GATE - .32, 5.0, 0, 7.0, 5.4); wall(0, GATE + .32, 5.0, math.pi, 7.0, 5.4)
    m.box((5.4, .2, 5), '#101a1c', at=(0, N + 2.2, 2.2), cell=3); m.box((4.6, 2.4, .2), lumut(BATU[0], .3), at=(0, N + 1.1, -.12), cell=.6)
    # pipa besar
    def pipa(pts, r, c=besi):
        m.tube(pts, [r] * len(pts), c, seg=20, sub=7, seed=sd())
        P = smooth(pts, 3)
        for i in range(0, len(P) - 1, 3):
            t = (Vector(P[i + 1]) - Vector(P[i])).normalized(); q = t.to_track_quat('Z', 'Y').to_euler()
            m.lathe([(r * .9, -.09), (r * 1.22, -.08), (r * 1.22, .08), (r * .9, .09)], besi, at=P[i], rot=tuple(q), seg=20, sub=2, seed=sd())
    pipa([(-7.2, -12.5, 3.3), (-7.2, -4, 3.3), (-7.2, 4, 3.3), (-7.2, 12, 3.3), (-7.2, 16.3, 3.3)], .3)
    pipa([(7.2, -12.5, 1.1), (7.2, -8, 1.1), (7.15, -6.6, 1.7), (7.15, -6.4, 3.4), (7.2, -5, 3.9), (7.2, 5, 3.9), (7.2, 16.3, 3.9)], .24)
    # mulut pipa pembuang di bilik + pipa katup + pipa uap
    for s in (-1, 1): m.lathe([(.5, 0), (.62, .05), (.74, .5), (.78, .9), (.7, .95), (.6, .85), (.52, .1)], besi, at=(s * 8.0, 23, 2.9), rot=(0, -s * math.pi / 2, 0), seg=30, sub=4)
    pipa([(3.0, 27.7, 4.0), (3.0, 27.2, 3.5), (3.0, 27.0, 2.4), (3.0, 27.0, 1.2), (3.0, 27.0, -.1)], .34); solid(3.0, 27.0, 1.0, 1.0)
    pipa([(-4.2, 27.8, 1.3), (-4.2, 26.6, 1.35), (-3.9, 25.9, 1.7), (-3.2, 25.6, 2.0)], .22); m.lathe([(.2, 0), (.36, .25), (.4, .4), (.3, .38), (.18, .1)], '#c4703a', at=(-3.3, 25.62, 1.97), rot=(0, 1.15, 0), seg=24, sub=3); solid(-4.1, 26.7, .8, 2.2)
    # saringan lubang pembuangan di lantai bilik
    m.lathe([(0, .03), (1.0, .03), (1.05, .0)], '#1b2426', at=(0, 23.2, 0), seg=40, sub=3)
    for i in range(7): m.box((.09, 2 * math.sqrt(max(.05, 1.02 - (-.9 + i * .3) ** 2)), .08), besi, at=(-.9 + i * .3, 23.2, .05), bevel=.02, cell=.4)
    m.lathe([(1.0, 0), (1.0, .09), (1.16, .1), (1.2, 0)], besi, at=(0, 23.2, 0), seg=40, sub=2)
    # jamur menyala, tanaman gantung, tong, peti
    def jamur(x, y, s, c='#58c9b4'):
        m.lathe([(0, 0), (.09 * s, 0), (.06 * s, .25 * s), (.08 * s, .5 * s)], '#d9ead0', at=(x, y, 0), seg=12, sub=3)
        m.ball((.32 * s, .32 * s, .24 * s), lambda p, n: mix(c, '#eafbe0', 1 if noise.noise(p * 8 / s) > .3 else sm(-n.z)), at=(x, y, .46 * s), cut=-.05, seg=24, ring=12, seed=sd())
    for x, y, s in ((-6.9, -6.2, 1.5), (-6.4, -5.6, .9), (-7.1, -5.3, .7), (6.8, -4.4, 1.3), (6.3, -4.0, .8), (-6.9, 12.2, 1.2), (-6.4, 12.7, .8), (6.9, 15.4, 1.4), (6.4, 15.0, .8), (-6.8, 18.6, 1.1), (6.9, 19.3, 1.2), (6.5, 18.7, .7)): jamur(x, y, s, R.choice(['#58c9b4', '#6fd0a0', '#e0a24a']))
    def akar(x, y, z, L):
        P = [(x, y, z), (x + R.uniform(-.1, .1), y + .1, z - L * .4), (x + R.uniform(-.2, .2), y - .1, z - L)]; m.tube(P, [.035, .03, .02], '#4f6b3a', seg=6, sub=4)
        for q in smooth(P, 6):
            for _ in range(2): m.ball((.13, .035, .18), R.choice(['#5d8a3f', '#7ba64c', '#94b85a', '#4b7440']), at=(q[0] + R.uniform(-.14, .14), q[1] + R.uniform(-.14, .14), q[2]), rot=(R.uniform(-.8, .8), R.uniform(-.8, .8), R.uniform(0, 6)), seg=8, ring=5, seed=sd())
    for x, y, z, L in ((-5.8, -3, 5.9, 2.0), (-4.9, -3, 6.3, 1.3), (5.4, 3, 6.1, 1.9), (6.2, 3, 5.6, 1.4), (-6.1, 8, 5.7, 2.2), (4.4, 13, 6.4, 1.2), (-1.7, 16.4, 5.3, 1.1), (1.5, 16.4, 5.4, .8), (-5.6, 22, 6.0, 1.6), (6.0, -8, 5.8, 1.7)): akar(x, y, z, L)
    def tong(x, y, r=.7, h=1.6):
        def c(p, n):
            if min(abs(p.z - h * .16), abs(p.z - h * .84)) < .07: return rgb('#4d5453')
            return mix('#5b4632', '#96774d', sm(abs(math.sin(math.atan2(p.y, p.x) * 9)) * 3))
        m.lathe([(0, 0), (r * .8, 0), (r * .82, .04), (r, h * .5), (r * .82, h - .04), (r * .78, h), (r * .7, h - .08), (0, h - .08)], c, at=(x, y, 0), seg=60, sub=5, seed=sd()); solid(x, y, r * 1.8, r * 1.8)
    tong(6.4, -10.8); tong(5.0, -11.4, .55, 1.3); tong(-6.5, -10.9, .65, 1.5); tong(-6.6, 15.6)
    m.finish(ao=.85, dist=1.2, tint='#1f3a42')
    json.dump(dict(south=-S, north=-N, colliders=col), open(os.path.join(PUBLIK, 'saluran.json'), 'w'))

def rakit():
    m = Model('rakit')
    for i in range(6):
        x = -1.15 + i * .46; L = 2 * math.sqrt(max(.3, 1.95 - x * x)) * .98
        m.box((.43, L, .2), lambda p, n: mix('#7b5a3a', '#b58c5a', .5 + .5 * noise.noise(Vector((p.x * 3, p.y * .9, 3)))), at=(x, 0, -.1 + R.uniform(-.015, .015)), bevel=.05, cell=.35, seed=sd())
    for y in (-.6, .6): m.box((2.5, .24, .1), '#6a4a2f', at=(0, y, .03), bevel=.03, cell=.4)
    m.finish(dist=.5)
def busa():
    m = Model('busa'); c = lambda p, n: mix('#a9d8d2', '#fbfff4', sm(n.z * .6 + .55))
    m.ball((.5, .5, .24), c, at=(0, 0, -.2), power=.85, seg=30, ring=14)
    for i in range(13): a = i * math.tau / 13 + R.uniform(-.1, .1); r = R.uniform(.13, .24); m.ball(r, c, at=(math.cos(a) * .5, math.sin(a) * .5, -.2 + R.uniform(-.05, .08)), seg=14, ring=9)
    m.finish(dist=.3, ao=.45, tint='#2f7078')
def katup():
    m = Model('katup'); red = lambda p, n: mix('#8f2f22', '#d9553a', sm(n.z * .3 + .5 + noise.noise(p * 4) * .5))
    ring = [(math.cos(a) * .82, 0, math.sin(a) * .82) for a in [i * math.tau / 24 for i in range(25)]]
    m.tube(ring, [.085] * 25, red, seg=12, sub=3, cap=False)
    for i in range(5): a = i * math.tau / 5 + .3; m.tube([(0, 0, 0), (math.cos(a) * .8, 0, math.sin(a) * .8)], [.07, .055], red, seg=10)
    m.ball((.2, .16, .2), '#d8a64a', at=(0, -.03, 0)); m.tube([(0, .02, 0), (0, .62, 0)], [.1, .1], besi, seg=12)
    m.finish(dist=.4)
def jeruji():
    m = Model('jeruji')
    for i in range(7): m.tube([(-1.62 + i * .54, 0, -.05), (-1.62 + i * .54, 0, 4.7)], [.075, .075], besi, seg=10, sub=8, seed=sd())
    for z in (.5, 1.9, 3.3): m.box((3.8, .2, .2), besi, at=(0, 0, z), bevel=.04, cell=.4, seed=sd())
    m.finish(dist=.4)
def buzzo():
    m = Model('buzzo'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, 0), 'root'); m.bone('ekor', (0, .2, -.05), 'body'); m.bone('head', (0, -.22, .1), 'body')
    fur = lambda p, n: mix('#3f3a5c', '#8a7fb0', sm(n.z * .5 + .55))
    m.ball((.32, .3, .3), fur, bones='body', seg=30, ring=20)
    m.ball((.26, .42, .25), lambda p, n: mix(fur(p, n), '#e8c65a', .9 * sm((math.sin(p.y * 17) - .35) / .2)), at=(0, .46, -.14), rot=(.45, 0, 0), bones='ekor', seg=32, ring=26)
    m.ball((.34, .29, .3), fur, at=(0, -.42, .16), bones='head', seg=30, ring=20)
    for s, n in ((1, 'L'), (-1, 'R')):
        eye(m, n, 'head', (s * .17, -.62, .24), .145, '#8f2c3a', '#5d5486', tilt=s * .3, open=-.75)
        m.ball((.05, .02, .03), '#ef8fa0', at=(s * .27, -.62, .07), rot=(0, 0, s * .5), bones='head', var=0, seg=14, ring=8)
        m.bone('wing' + n, (s * .14, .02, .26), 'body')
        m.ball((.62, .3, .025), lambda p, n: mix('#cfe9ea', '#ffffff', sm(math.sin(p.x * 11) * .5 + .4)), at=(s * .72, .12, .42), rot=(0, -s * .3, s * .28), bones='wing' + n, seg=28, ring=10, var=.02)
        a = [(s * .1, -.5, .42), (s * .2, -.62, .62), (s * .3, -.78, .64)]; m.tube(a, [.02, .016, .034], '#37314f', bones=m.chain('ant' + n, a, 'head'), seg=8)
        for i, y in enumerate((-.12, .04, .2)): l = [(s * .16, y, -.2), (s * .32, y, -.38), (s * .26, y + .03, -.58)]; m.tube(l, [.03, .025, .03], '#37314f', bones='body', seg=8)
    m.bone('nose', (0, -.68, .1), 'head'); m.tube([(0, -.66, .1), (0, -.86, .03), (0, -1.12, -.1)], [.06, .038, .012], '#d9a05a', bones='nose', seg=10)
    m.finish(dist=.35)

pick = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None
for f in (saluran, rakit, busa, katup, jeruji, buzzo):
    if not pick or f.__name__ in pick: f()
