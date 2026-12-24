"""Level 3, Ruang Listrik: gardu tua -> papan sekering -> lorong -> bilik Voltangle. Utara = +Y Blender = -z three.
Pilih model dengan nama sesudah --: listrik flikka voltangle"""
import sys, os, json, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye
R = random.Random(23); sd = lambda: R.uniform(0, 40)
W, S, N = 8.0, -13.0, 28.0; G0, G1 = 4.0, 16.0
BATA = ['#8a5a4a', '#7c5148', '#94654f', '#835b52', '#6f4a45']; UBIN = ['#6d6a72', '#77727a', '#625f6a', '#7d7678', '#6a6670']
kusam = lambda base, k=.35: (lambda p, n: mix(mix(base, '#3d3848', k * sm(noise.noise(p * .7) + .5)), '#b9a58c', .22 * sm(noise.noise(p * 1.9 + Vector((4, 1, 2))) * 2)))
besi = lambda p, n: mix('#46505c', '#a0623c', sm((noise.noise(p * 2.1) - .1) / .3) * .7)
cat = lambda a: (lambda p, n: mix(a, '#8a5a3c', sm((noise.noise(p * 2.7 + Vector((1, 7, 3))) - .22) / .15) * .85))
tembaga = lambda p, n: mix('#8d4a2c', '#eba066', sm(n.z * .4 + .5 + noise.noise(p * 3) * .4))
porselen = lambda p, n: mix('#c9b9a4', '#fff6e2', sm(n.z * .4 + .6))

def listrik():
    m = Model('listrik'); col = []
    def solid(x, y, w, d): col.append(dict(minX=round(x - w / 2, 2), maxX=round(x + w / 2, 2), minZ=round(-y - d / 2, 2), maxZ=round(-y + d / 2, 2)))
    y = S
    while y < N - .05:
        h = min(2.0, N - y); x = -W
        while x < W - .05:
            m.box((1.95, h - .05, .3), kusam(R.choice(UBIN)), at=(x + 1, y + h / 2, -.15 + R.uniform(-.014, .01)), rot=(R.uniform(-.006, .006), R.uniform(-.006, .006), 0), bevel=.05, cell=.65, seed=sd(), var=.08); x += 2
        y += h
    m.box((W * 2, N - S, .1), '#1d1b26', at=(0, (S + N) / 2, -.34), cell=4)
    for x in (-5.2, 5.4):                                                                # kabel lantai
        P = [(x + R.uniform(-.35, .35), S + 1 + i * 2.6, .07) for i in range(16)]; P = [p for p in P if abs(p[1] - G0) > 1 and abs(p[1] - G1) > 1 or True]
        m.tube(P, [.075] * len(P), '#2b2531', seg=8, sub=4); m.tube([(a + .19, b, c) for a, b, c in P], [.055] * len(P), '#a8432f', seg=8, sub=4)
    def wall(cx, cy, length, rot, H, y0=0):
        Rm = Euler((0, 0, rot)).to_matrix(); f = lambda x, y, z: Vector((cx, cy, 0)) + Rm @ Vector((x, y, z))
        m.box((length, .2, H - y0), '#2b2430', at=f(0, .3, (H + y0) / 2), rot=(0, 0, rot), cell=2); z = y0
        if y0 < 1:                                                                       # plester hijau di bawah, sebagian rontok
            n = max(1, round(length / 1.6)); L = length / n
            for i in range(n):
                t = 1.55 + R.uniform(-.12, .12); m.box((L - .02, .34, t), lambda p, q: mix('#4f7a72', '#7fa796', .5 + noise.noise(p * .9) + p.z * .15), at=f(-length / 2 + L * (i + .5), .06, t / 2), rot=(0, 0, rot), bevel=.05, cell=.5, seed=sd(), var=.07, wob=.02)
            m.box((length, .1, .12), '#c98f3f', at=f(0, -.14, 1.66), rot=(0, 0, rot), bevel=.03, cell=.8, var=.12); z = 1.75
        while z < H - .05:
            h = min(.62, H - z); x = -length / 2 - R.uniform(0, .8)
            while x < length / 2:
                L = R.uniform(1.15, 1.6); a, b = max(x, -length / 2), min(x + L, length / 2)
                if b - a > .2: m.box((b - a - .05, .36, h - .05), kusam(R.choice(BATA), .5), at=f((a + b) / 2, .1 + R.uniform(-.03, .03), z + h / 2), rot=(0, 0, rot), bevel=.05, cell=.8, seed=sd(), var=.08)
                x += L
            z += h
    H = 6.6
    wall(-W, (S + N) / 2, N - S, math.pi / 2, H); wall(W, (S + N) / 2, N - S, -math.pi / 2, H); wall(0, S, W * 2, math.pi, H)
    for s in (-1, 1): wall(s * 5.1, N, 5.8, 0, H)
    wall(0, N, 4.4, 0, H, 4.3); m.box((5.4, .2, 5), '#100e18', at=(0, N + 2.2, 2.2), cell=3); m.box((4.6, 2.4, .2), UBIN[0], at=(0, N + 1.1, -.12), cell=.8)
    for g in (G0, G1):                                                                   # dua sekat dengan bingkai baja
        for s in (-1, 1):
            wall(s * 5.0, g - .3, 6.0, 0, H); wall(s * 5.0, g + .3, 6.0, math.pi, H); solid(s * 5.05, g, 6.1, 1.0)
            m.box((.42, 1.2, 4.5), besi, at=(s * 2.12, g, 2.25), bevel=.06, cell=.5, seed=sd())
            for i in range(6): m.ball(.075, '#c9b08a', at=(s * 2.12, g - .62, .4 + i * .75), seg=8, ring=6); m.ball(.075, '#c9b08a', at=(s * 2.12, g + .62, .4 + i * .75), seg=8, ring=6)
        m.box((4.9, 1.2, .5), besi, at=(0, g, 4.65), bevel=.06, cell=.5); wall(0, g - .3, 4.4, 0, H, 4.9); wall(0, g + .3, 4.4, math.pi, H, 4.9)
        for i in range(8):                                                               # garis bahaya
            for q in (-.62, .62): m.box((.3, .03, .3), '#e2a93c' if i % 2 else '#2a2430', at=(-1.75 + i * .5, g + q, 4.65), rot=(0, .5, 0), bevel=.01, cell=.4)
    # langit-langit: papan, balok baja, rak kabel
    m.box((W * 2, N - S, .2), lambda p, n: mix('#3a3442', '#554a52', .5 + .5 * math.sin(p.y * 5)), at=(0, (S + N) / 2, H + .1), cell=.8)
    for y in (-10, -5, 0, 8.5, 12.5, 20.5, 25):
        m.box((W * 2, .34, .5), besi, at=(0, y, H - .28), bevel=.05, cell=.8, seed=sd())
    for x in (-3.6, 3.6):
        for i, c in enumerate(('#2b2531', '#a8432f', '#33506b', '#c98f3f')):
            P = [(x + i * .17 - .25, S + .4 + j * 2.05, H - .72 - (.28 + .05 * i) * (j % 2)) for j in range(21)]; m.tube(P, [.06] * len(P), c, seg=7, sub=3)
        for y in range(-12, 28, 4): m.box((.9, .08, .08), besi, at=(x, y + .3, H - .72), bevel=.02, cell=.6)
    # trafo dengan sirip dan isolator
    def isolator(x, y, z, s=1): m.lathe([(.1 * s, 0), (.22 * s, .05 * s), (.1 * s, .13 * s), (.2 * s, .2 * s), (.09 * s, .28 * s), (.17 * s, .35 * s), (.07 * s, .44 * s), (.05 * s, .55 * s), (.0, .58 * s)], porselen, at=(x, y, z), seg=16, sub=3, seed=sd())
    def trafo(x, y, s, c):
        m.box((1.7 * s, 1.3 * s, 1.9 * s), cat(c), at=(x, y, 1.05 * s), bevel=.1, cell=.3, seed=sd()); solid(x, y, 2.2 * s, 1.7 * s); m.box((1.9 * s, 1.5 * s, .14), besi, at=(x, y, .09), cell=.5)
        for i in range(5):
            for q in (-1, 1): m.box((.1 * s, .24 * s, 1.4 * s), cat(c), at=(x - .6 * s + i * .3 * s, y + q * .73 * s, 1.0 * s), bevel=.03, cell=.4, seed=sd())
        for i in (-1, 0, 1): isolator(x + i * .52 * s, y, 1.98 * s, s); m.tube([(x + i * .52 * s, y, 2.5 * s), (x + i * .6 * s, y + .1, 3.6), (x + i * .3, y + .2, H - .4)], [.035, .035, .035], '#2b2531', seg=6, sub=5)
    trafo(-6.4, -4.6, 1.15, '#6d8a86'); trafo(6.5, -8.4, 1.0, '#8a7f5c'); trafo(-6.5, 9.4, 1.05, '#8a7f5c'); trafo(6.6, 24.4, .95, '#6d8a86')
    # lemari kendali: jarum, tuas, lampu
    def lemari(x, y, sisi, c):
        r = -sisi * math.pi / 2; Rm = Euler((0, 0, r)).to_matrix(); f = lambda a, b, z: Vector((x, y, 0)) + Rm @ Vector((a, b, z))
        m.box((1.8, .7, 2.5), cat(c), at=f(0, 0, 1.25), rot=(0, 0, r), bevel=.07, cell=.35, seed=sd()); solid(x, y, .9, 2.0)
        for i in (-1, 1):
            m.lathe([(0, .0), (.27, .0), (.31, .03), (.31, .09), (.26, .1)], besi, at=f(i * .42, -.36, 1.95), rot=(math.pi / 2, 0, r), seg=20, sub=2); m.lathe([(0, .02), (.26, .02)], '#f3e2b8', at=f(i * .42, -.37, 1.95), rot=(math.pi / 2, 0, r), seg=20, sub=1)
            m.box((.03, .02, .2), '#b23a2a', at=f(i * .42 + .05, -.41, 2.02), rot=(0, .5 * i, r), bevel=.005)
        for i in range(4): m.box((.13, .1, .3), '#2a2430', at=f(-.6 + i * .4, -.38, 1.3), rot=(0, 0, r), bevel=.03); m.tube([f(-.6 + i * .4, -.4, 1.3), f(-.6 + i * .4, -.62, 1.3 + (.18 if i % 2 else -.14))], [.035, .05], '#c4513a', seg=8, sub=2)
        for i in range(5): m.ball(.05, ['#e2a93c', '#c4513a', '#6fb48a'][i % 3], at=f(-.6 + i * .3, -.37, .85), seg=10, ring=7, var=.01)
    lemari(-7.35, 1.4, -1, '#7d8f7a'); lemari(7.35, 9.2, 1, '#6d8a86'); lemari(-7.35, 13.2, -1, '#8a7f5c'); lemari(7.35, -1.0, 1, '#7d8f7a'); lemari(-7.35, 25, -1, '#6d8a86')
    # gulungan tembaga
    def gulung(x, y, h, r=.42):
        m.lathe([(r * 1.5, 0), (r * 1.6, .1), (r * 1.5, .2), (0, .22)], besi, at=(x, y, 0), seg=24, sub=2); m.lathe([(r * .7, .2), (r * .7, h)], '#3a2f3a', at=(x, y, 0), seg=18, sub=3); solid(x, y, r * 3, r * 3)
        n = int(h * 7); P = [(x + math.cos(i * math.pi / 4) * r, y + math.sin(i * math.pi / 4) * r, .3 + (h - .4) * i / (n * 8)) for i in range(n * 8 + 1)]; m.tube(P, [.05] * len(P), tembaga, seg=6, sub=1)
        m.ball(r * 1.05, tembaga, at=(x, y, h + r * .7), seg=22, ring=14)
    gulung(-6.3, 18.9 - 1.0, 2.3); gulung(6.2, 18.6, 2.7); gulung(6.4, 12.6, 1.9); gulung(-6.2, -9.6, 2.1)
    # dua papan sekering: kotak terbuka dengan tiga dudukan (sekeringnya dibuat di game)
    for x, y in ((4.3, G0 - .56), (4.6, N - .24)):
        m.box((2.9, .3, 1.9), cat('#8a7f5c'), at=(x, y, 2.05), bevel=.08, cell=.35, seed=sd()); m.box((2.6, .1, 1.6), '#241f2c', at=(x, y - .14, 2.05), bevel=.03, cell=.4)
        m.box((2.9, .5, .12), besi, at=(x, y - .12, 3.05), bevel=.03, cell=.4)
        for i in (-1, 0, 1):
            for z in (1.62, 2.48): m.box((.42, .2, .16), tembaga, at=(x + i * .82, y - .24, z), bevel=.04, cell=.2)
        for i in (-1, 1): m.tube([(x + i * 1.0, y, 3.0), (x + i * 1.1, y + .05, 4.2), (x + i * .8, y + .1, H - .3)], [.07, .07, .07], '#2b2531', seg=8, sub=5)
    for x, y, r in ((-4.6, -10.9, .7), (3.9, 13.9, .55), (-4.9, 6.2, .55)):               # gulungan kabel kayu
        for z in (.06, r * 1.35): m.lathe([(0, 0), (r, 0), (r, .1), (0, .1)], lambda p, n: mix('#6d4a30', '#b3834f', .5 + .5 * math.sin(p.x * 14)), at=(x, y, z), seg=28, sub=2, seed=sd())
        m.lathe([(r * .75, .15), (r * .8, r * .7), (r * .75, r * 1.35)], lambda p, n: mix('#241f2c', '#5b4a5c', .5 + .5 * math.sin(p.z * 60)), at=(x, y, 0), seg=26, sub=8); solid(x, y, r * 1.9, r * 1.9)
    m.finish(ao=.85, dist=1.1, tint='#2a2040')
    json.dump(dict(south=-S, north=-N, colliders=col), open(os.path.join(PUBLIK, 'listrik.json'), 'w'))

def flikka():
    m = Model('flikka'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, 0), 'root'); m.bone('bohlam', (0, .1, -.14), 'body'); m.bone('head', (0, -.14, .2), 'body')
    bulu = lambda p, n: mix('#8a5f3d', '#f0d3a0', sm(n.z * .5 + .55 + noise.noise(p * 9) * .5))
    m.ball((.24, .22, .27), bulu, at=(0, 0, .05), bones='body', seg=22, ring=14, wob=.03)
    m.lathe([(.12, 0), (.14, -.05), (.12, -.08), (.14, -.12), (.11, -.16)], '#b6a48c', at=(0, .06, -.14), bones='bohlam', seg=18, sub=3)
    m.lathe([(.1, 0), (.16, -.09), (.27, -.26), (.26, -.42), (.15, -.54), (0, -.58)], lambda p, n: mix('#ffb52e', '#fff8d0', sm(.5 + n.y * -.4 + p.z * .8)), at=(0, .06, -.28), bones='bohlam', seg=24, sub=4, var=.01)
    m.ball((.27, .24, .24), bulu, at=(0, -.2, .36), bones='head', seg=22, ring=14, wob=.02)
    for s, n in ((1, 'L'), (-1, 'R')):
        eye(m, n, 'head', (s * .14, -.38, .4), .125, '#5a3a7a', '#a87a50', tilt=s * .2, open=-.7)
        P = [(s * .09, -.28, .54), (s * .2, -.36, .78), (s * .36, -.42, .86)]; m.tube(P, [.02, .016, .012], '#5a3d2c', bones=m.chain('ant' + n, P, 'head'), seg=6)
        for j in range(5): q = Vector(P[1]).lerp(Vector(P[2]), j / 4); m.ball((.012, .012, .05), '#d9b27c', at=q, bones=f'ant{n}1', seg=6, ring=4)
        w = m.bone('wing' + n, (s * .14, .05, .16), 'body'); C = Vector((s * .56, .1, .3))
        warna = lambda p, q: mix(mix('#a86f42', '#f7e3b6', sm(.75 - abs(p.x) * 1.1 + noise.noise(p * 5) * .5)), '#3b2433', 1.0 * sm((.13 - (Vector((abs(p.x) - .2, p.z * .9)) ).length) / .04))
        m.ball((.5, .035, .4), warna, at=C, rot=(.15, 0, s * .1), bones=w, seg=30, ring=18, var=.03); m.ball((.32, .03, .28), warna, at=(s * .44, .12, -.12), rot=(.2, s * .5, s * .1), bones=w, seg=24, ring=14, var=.03)
        for y in (-.08, .06): m.tube([(s * .14, y, -.1), (s * .22, y - .04, -.24), (s * .17, y - .06, -.36)], [.022, .018, .024], '#5a3d2c', bones='body', seg=6)
    m.finish(dist=.35)

def voltangle():
    m = Model('voltangle'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, .7), 'root'); m.bone('top', (0, 0, 1.9), 'body'); C = Vector((0, 0, 1.45)); K = ['#2e2836', '#3d3448', '#b0452f', '#33586f', '#d29a3c', '#2e2836', '#463a4e']
    w = lambda p: (lambda t: {'body': 1 - t, 'top': t} if t > .001 else {'body': 1.0})(sm((p.z - 1.45) / .8))
    m.ball((.86, .78, .86), '#1c1824', at=C, bones='body', seg=26, ring=16)
    for i in range(30):                                                                  # lilitan: lingkaran besar yang bergelombang, dimiringkan acak
        E_ = Euler((R.uniform(0, 3.14), R.uniform(0, 3.14), R.uniform(0, 3.14))).to_matrix(); r = R.uniform(.88, 1.03); f = R.randint(2, 4); a0 = R.uniform(0, 6); off = R.uniform(-.45, .45); P = []
        for j in range(19): a = a0 + j * math.tau / 18; q = E_ @ Vector((math.cos(a) * math.sqrt(1 - off * off), math.sin(a) * math.sqrt(1 - off * off), off + .1 * math.sin(a * f))); q = Vector((q.x * 1.1, q.y, q.z * 1.05)) * r; P.append(tuple(C + q))
        t = R.uniform(.075, .125); c = R.choice(K); g = R.random() < .3
        m.tube(P, [t] * len(P), (lambda p, n, c=c, g=g: mix(mix(c, '#fff0d8', .16 * sm(n.z)), '#e2a93c', .9 if g and noise.noise(p * 5) > .25 else 0)), weight=None, bones='body', seg=8, sub=2, cap=False, seed=sd())
    # muka: dua lampu indikator besar sebagai mata, mulut stopkontak
    m.ball((.8, .3, .52), '#1c1824', at=(0, -.82, 1.62), bones='body', seg=28, ring=14, power=.85)
    eye(m, 'L', 'body', (.34, -1.02, 1.72), .29, '#c98a1e', '#51455c', tilt=.2, open=-.7); eye(m, 'R', 'body', (-.36, -1.02, 1.68), .23, '#c98a1e', '#51455c', tilt=-.25, open=-.6)
    m.bone('jaw', (0, -.9, 1.2), 'body'); m.ball((.5, .1, .17), lambda p, n: mix('#ff8a2a', '#fff0a0', sm(1 - abs(p.x) * 2.2)), at=(0, -.98, 1.17), bones='body', seg=28, ring=12, var=.01)
    for i in range(7):                                                                   # gigi tembaga bergerigi, atas dan bawah
        x = -.39 + i * .13; z = .035 * (1 - (x / .45) ** 2)
        m.tube([(x, -1.06, 1.34 - z * .5), (x, -1.1, 1.19)], [.062, .008], tembaga, bones='body', seg=6, sub=2)
        if i < 6: m.tube([(x + .065, -1.05, 1.0 + z), (x + .065, -1.1, 1.14)], [.058, .008], tembaga, bones='jaw', seg=6, sub=2)
    m.tube([(-.5, -.92, 1.12), (-.25, -1.04, .99), (.05, -1.07, .97), (.3, -1.03, 1.0), (.5, -.92, 1.13)], [.07, .09, .095, .09, .07], '#b0452f', bones='jaw', seg=9)
    for s, h in ((1, 0), (-1, -.05)):                                                    # alis dari kabel tebal, menukik ke tengah
        m.tube([(s * .1, -1.27, 1.86 + h), (s * .36, -1.27, 2.02 + h), (s * .68, -1.05, 2.16 + h)], [.075, .1, .07], '#d29a3c', bones='body', seg=9)
    for i, (x, y, r) in enumerate(((-.3, .1, 1.1), (.28, .25, .9), (.05, -.25, 1.2))):       # rambut kabel putus
        P = [(x, y, 2.3), (x * 1.5, y * 1.3, 2.3 + .3 * r), (x * 2.6 + .1, y * 1.6, 2.3 + .52 * r)]; b = m.chain(f'putus{i}', P, 'top'); m.tube(P, [.09, .08, .07], K[i + 2], bones=b, seg=9)
        for j in range(4): a = j * 1.57 + .4; e = Vector(P[2]); m.tube([tuple(e), (e.x + math.cos(a) * .1, e.y + math.sin(a) * .1, e.z + .2)], [.018, .012], tembaga, bones=b[-1], seg=5, sub=2)
    for s, n in ((1, 'L'), (-1, 'R')):                                                   # lengan kabel berujung steker
        P = [(s * .92, -.1, 1.5), (s * 1.42, -.1, 1.25), (s * 1.75, -.25, .85), (s * 1.8, -.5, .6)]; b = m.chain('arm' + n, P, 'body'); m.tube(P, [.15, .13, .12, .12], lambda p, q: mix('#2e2836', '#b0452f', sm((math.sin((p.x + p.z) * 11) - .5) / .2)), bones=b, seg=12)
        m.box((.42, .5, .36), '#e8dcc2', at=(s * 1.8, -.72, .55), bevel=.09, cell=.14, bones=b[-1])
        for q in (-.09, .09): m.box((.05, .3, .1), tembaga, at=(s * 1.8 + q, -1.08, .55), bevel=.015, bones=b[-1])
    for i, (x, y) in enumerate(((.55, -.4), (-.55, -.4), (.6, .4), (-.6, .4))):              # kaki kabel melingkar di lantai
        P = [(x * .8, y * .8, .8), (x * 1.3, y * 1.3, .35), (x * 1.7, y * 1.7, .1), (x * 1.5, y * 2.3, .09)]; b = m.chain(f'kaki{i}', P, 'root'); m.tube(P, [.15, .14, .13, .1], K[i % 5], bones=b, seg=10)
    m.finish(ao=.8, dist=.5, tint='#2a1a40')
pick = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None
for f in (listrik, flikka, voltangle):
    if not pick or f.__name__ in pick: f()
