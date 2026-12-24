"""Level 5, Kebun Lumut. Nama model sesudah --: kebun payung shroomi siputra"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ruangan import *
from tokoh_mata import eye
R = random.Random(57)
def lumut(a, k=0.0, hijau='#5f9a4c'): return lambda p, n: mix(mix(a, '#39465a', .35 * sm(noise.noise(p * .8) + .4)), mix(hijau, '#a9c95e', sm(noise.noise(p * 2.6) + .4)), sm((n.z * .55 + noise.noise(p * 1.1 + Vector((2, 7, 1))) + k) / .35))
tangkai = lambda p, n: mix('#c9b48e', '#fdf3d6', sm(n.z * .3 + .5 + noise.noise(p * 5) * .4))
def topi(c, d, bintik='#fff6dc', s=1):
    def f(p, n):
        t = noise.voronoi(p * 2.6 / s)[0][0]; return mix(mix(c, d, sm(n.z * .6 + .3)), bintik, sm((.2 - t) / .05) if n.z > .05 else 0)
    return f

def jamur(m, x, y, h, r, c, d, bones=None, miring=0, z=0, ins='#ffe9c0'):
    k = Vector((x + miring * h * .5, y, z + h)); m.tube([(x, y, z), (x + miring * h * .15, y, z + h * .5), tuple(k)], [r * .26, r * .17, r * .16], tangkai, bones=bones, seg=12, sub=4)
    m.lathe([(0, .0), (r * .9, -.05 * r), (r, .0), (r * .96, .18 * r), (r * .7, .5 * r), (r * .3, .68 * r), (0, .72 * r)], topi(c, d, s=max(.5, r)), at=k, rot=(0, miring * .5, 0), bones=bones, seg=30, sub=4, seed=R.uniform(0, 30), wob=.03 * r)
    m.lathe([(r * .15, -.03 * r), (r * .9, -.07 * r)], lambda p, n: mix(ins, '#e2a88a', .5 + .5 * math.sin(math.atan2(p.y - k.y, p.x - k.x) * 34)), at=k, rot=(0, miring * .5, 0), bones=bones, seg=60, sub=2)

def kebun():
    m = Ruangan('kebun', 77, lambda R: lumut(R.choice(['#7c8474', '#747d74', '#868a76']), -.42), lambda R: lumut(R.choice(['#5c6a68', '#667068', '#54625f', '#6d7466']), .02), lambda R: lumut(R.choice(['#5f6d62', '#6a7466']), .2), None, '#16232a', liar=1)
    for g in G:
        for s in (-1, 1): m.tube([(s * 2.3, g, -.1), (s * 2.1, g + .1, 1.6), (s * 2.25, g - .1, 3.2), (s * 1.6, g, 4.5), (0, g, 5.0)], [.42, .34, .32, .3, .26], lumut('#7a5a40', -.1), seg=12, sub=5, wob=.05)
    warna = (('#c9553f', '#f29a5c'), ('#3f8f8a', '#8fe0c4'), ('#7a5a9a', '#c9a0e0'), ('#d98a3a', '#ffd27a'))
    for x, y, h, r, w in ((-6.4, -10.2, 3.2, 1.5, 0), (6.3, -7.6, 2.5, 1.25, 1), (-6.6, -3.4, 2.1, 1.0, 2), (6.5, -2.2, 3.4, 1.4, 3), (-6.5, 15.6, 2.9, 1.35, 1), (6.4, 17.4, 3.3, 1.5, 0), (-6.6, 21.6, 2.2, 1.05, 3), (6.6, 22.8, 2.0, .95, 2), (-6.4, 28.6, 3.2, 1.45, 2), (6.4, 29.6, 2.6, 1.2, 1), (6.3, 37.6, 3.4, 1.5, 3), (-6.3, 37.8, 2.5, 1.15, 0)):
        jamur(m, x, y, h, r, *warna[w], miring=-math.copysign(R.uniform(.05, .2), x)); m.solid(x, y, .9, .9)
        for _ in range(3): a = R.uniform(0, 6.28); q = R.uniform(.7, 1.1); jamur(m, max(-7.3, min(7.3, x + math.cos(a) * q)), y + math.sin(a) * q, R.uniform(.25, .6), R.uniform(.16, .32), *R.choice(warna), miring=R.uniform(-.2, .2))
    for _ in range(46):                                                                                                      # rumpun daun
        s = R.choice((-1, 1)); x = s * R.uniform(5.7, 7.4); y = R.choice((R.uniform(S + .5, .2), R.uniform(13.8, 39.4)))
        for i in range(5): a = i * 1.26 + R.uniform(0, 1); L = R.uniform(.4, .8); m.tube([(x, y, 0), (x + math.cos(a) * L * .4, y + math.sin(a) * L * .4, L * .8), (x + math.cos(a) * L, y + math.sin(a) * L, L * .75)], [.05, .07, .01], lambda p, n: mix('#2f6a48', '#a4d468', sm(p.z * 1.4)), seg=5, sub=3, flat=.35)
    for _ in range(30):                                                                                                      # bebatuan berlumut di kaki dinding
        s = R.choice((-1, 1)); r = R.uniform(.2, .55); m.ball((r, r * 1.2, r * .7), lumut('#7a7f76', .1), at=(s * R.uniform(7.0, 7.6), R.choice((R.uniform(S + .5, .5), R.uniform(13.4, 39))), r * .3), seg=12, ring=8, wob=.1, seed=m.sd())
    m.box((W * 2, N - S, .3), lumut('#3c4a50', -.2), at=(0, (S + N) / 2, H + .15), cell=1.3, wob=.12)
    for _ in range(34):                                                                                                      # akar dan sulur menggantung
        x, y = R.uniform(-7, 7), R.uniform(S + 1, N - 1); L = R.uniform(.6, 2.2) if abs(x) > 3 else R.uniform(.4, 1.1); P = [(x, y, H + .1), (x + R.uniform(-.15, .15), y, H - L * .5), (x + R.uniform(-.25, .25), y + .1, H - L)]; m.tube(P, [.07, .05, .02], '#4a6a44', seg=6, sub=4)
        for j in range(3): q = Vector(P[1]).lerp(Vector(P[2]), j / 2); m.ball((.13, .05, .09), '#8fc05a', at=q + Vector((R.uniform(-.1, .1), 0, 0)), rot=(0, R.uniform(-.6, .6), 0), seg=8, ring=6)
    for s in (-1, 1):
        for i in range(7): r = R.uniform(.5, .95); jamur(m, s * R.uniform(5.2, 7.2), 2 + i * 1.6, R.uniform(1.6, 3.8), r, *R.choice(warna), z=-4.6, miring=R.uniform(-.15, .15))
    m.simpan(ao=.8, dist=1.1, tint='#16283a')

def payung():
    m = Model('payung'); jamur(m, 0, 0, 3.9, .78, '#e8785a', '#ffc08a', z=-4.2); m.finish(dist=.5, tint='#3a2a4a')

def shroomi():
    m = Model('shroomi'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, .2), 'root'); m.bone('head', (0, 0, .62), 'body')
    m.lathe([(0, .08), (.24, .1), (.33, .24), (.31, .45), (.25, .66), (.24, .74)], tangkai, bones='body', seg=26, sub=4)
    m.lathe([(.12, .7), (.56, .62), (.66, .68), (.64, .84), (.46, 1.12), (.2, 1.25), (0, 1.27)], topi('#c8472f', '#ff9a5e', s=.42), bones='head', seg=36, sub=5, wob=.02)
    eye(m, 'L', 'body', (.12, -.27, .48), .09, '#3a5a3a', '#e8d6b0', open=-.5); eye(m, 'R', 'body', (-.12, -.27, .48), .09, '#3a5a3a', '#e8d6b0', open=-.5); m.ball((.05, .02, .025), '#5a2a24', at=(0, -.325, .34), bones='body', seg=12, ring=8, var=0)
    for s, n in ((1, 'L'), (-1, 'R')):
        m.ball((.06, .02, .035), '#f0967a', at=(s * .21, -.27, .37), bones='body', seg=12, ring=8); P = [(s * .29, 0, .42), (s * .42, -.06, .32), (s * .48, -.12, .24)]; m.tube(P, [.055, .05, .055], tangkai, bones=m.chain('arm' + n, P, 'body'), seg=9); b = m.bone('kaki' + n, (s * .13, 0, .14), 'root'); m.ball((.12, .16, .09), '#a8784a', at=(s * .14, -.04, .08), bones=b, seg=14, ring=9)
    m.finish(dist=.35, tint='#3a2a4a')

def siputra():
    m = Model('siputra'); m.bone('root', (0, 0, 0)); m.bone('body', (0, .2, .3), 'root'); m.bone('leher', (0, -.7, .5), 'body'); m.bone('head', (0, -1.05, 1.15), 'leher'); m.bone('rumah', (0, .35, .75), 'body'); m.bone('tutup', (0, .5, 2.75), 'rumah')
    kulit = lambda p, n: mix(mix('#8f7a4a', '#d9cf8a', sm(n.z * .5 + .45 + noise.noise(p * 4) * .5)), '#6d8f5a', .5 * sm(noise.noise(p * 2.2) * 2))
    w = lambda p: (lambda t: {'body': 1 - t, 'leher': t} if t > .001 else {'body': 1.0})(sm((-p.y - .3) / .7))
    m.ball((.72, 1.65, .3), kulit, at=(0, .35, .24), weight=w, seg=34, ring=16, wob=.03); m.tube([(0, 1.6, .22), (0, 2.1, .16), (0, 2.5, .08)], [.4, .24, .04], kulit, bones='body', seg=14, flat=.6)
    for i in range(16): a = i * math.tau / 16; m.ball((.16, .16, .1), '#c4bd7a', at=(math.cos(a) * .7, .35 + math.sin(a) * 1.55, .08), weight=w, seg=10, ring=7)
    P = [(0, -.65, .4), (0, -1.05, .75), (0, -1.15, 1.2), (0, -1.22, 1.55)]; m.tube(P, [.5, .44, .42, .46], kulit, weight=lambda p: (lambda t: {'leher': 1 - t, 'head': t} if t > .001 else {'leher': 1.0})(sm((p.z - .85) / .4)), seg=22)
    m.ball((.52, .46, .42), kulit, at=(0, -1.3, 1.5), bones='head', seg=26, ring=16)
    m.tube([(-.24, -1.7, 1.36), (0, -1.76, 1.3), (.24, -1.7, 1.36)], [.025, .035, .025], '#5a3a2a', bones='head', seg=7)
    for s, n in ((1, 'L'), (-1, 'R')):                                                                                         # tangkai mata, alis dan kumis putih
        b = m.bone('tangkai' + n, (s * .24, -1.25, 1.8), 'head'); m.tube([(s * .22, -1.25, 1.75), (s * .32, -1.28, 2.05), (s * .4, -1.32, 2.3)], [.11, .08, .1], kulit, bones=b, seg=10); eye(m, n, b, (s * .42, -1.36, 2.42), .23, '#7a5a2a', '#c4b878', tilt=s * .1, open=-.45)
        m.tube([(s * .24, -1.6, 2.62), (s * .44, -1.6, 2.74), (s * .7, -1.42, 2.6)], [.05, .08, .03], '#fbf6e8', bones=b, seg=8)
        P = [(s * .05, -1.76, 1.45), (s * .36, -1.78, 1.36), (s * .62, -1.66, 1.12), (s * .66, -1.6, .85)]; m.tube(P, [.09, .11, .08, .02], lambda p, q: mix('#d9d2c0', '#ffffff', .5 + .5 * math.sin(p.x * 60)), bones=m.chain('kumis' + n, P, 'head'), seg=9)
    m.tube([(0, -1.66, 1.2), (0, -1.68, .95), (0, -1.6, .62)], [.16, .13, .02], '#fbf6e8', bones='head', seg=10)
    # rumah: teko keramik tua, retak dan berlumut
    def teko(p, n):
        g = abs(math.sin(math.atan2(p.x, -(p.y - .5)) * 3 + p.z * 2)); c = mix('#2f6a78', '#7cc4bc', sm(n.z * .4 + .5 + noise.noise(p * 2) * .3)); c = mix(c, '#fdf0cf', sm((.14 - abs(p.z - 1.75) ) / .03)); c = mix(c, '#c9553f', .9 * sm((g - .93) / .04) if abs(p.z - 1.75) < .1 else 0); return mix(c, '#7da85a', sm((noise.noise(p * 1.7) + n.z * .3 - .38) / .12))
    m.lathe([(0, .5), (.6, .52), (1.0, .85), (1.22, 1.4), (1.2, 1.9), (.95, 2.4), (.62, 2.66), (.6, 2.72), (0, 2.7)], teko, at=(0, .1, 0), rot=(-.12, 0, 0), bones='rumah', seg=46, sub=5)
    m.lathe([(0, 0), (.62, 0), (.68, .06), (.55, .2), (.2, .32), (.1, .36), (.17, .48), (.12, .58), (0, .6)], teko, at=(0, .44, 2.62), rot=(-.12, 0, 0), bones='tutup', seg=34, sub=3)
    m.tube([(1.05, .35, 1.2), (1.6, .3, 1.35), (1.8, .2, 1.95), (2.1, .15, 2.3)], [.3, .2, .14, .15], teko, bones='rumah', seg=16); m.tube([(-1.0, .4, 2.15), (-1.7, .4, 2.2), (-1.85, .4, 1.5), (-1.12, .4, 1.1)], [.13, .14, .14, .11], teko, bones='rumah', seg=12)
    for x, y, z, r in ((-.45, .9, 2.3, .26), (.6, .75, 2.2, .2), (-.8, .2, 2.1, .16)): jamur(m, x, y, .3, r, '#d98a3a', '#ffd27a', bones='rumah', z=z)
    m.finish(ao=.8, dist=.5, tint='#26304a')
pick = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None
for f in (kebun, payung, shroomi, siputra):
    if not pick or f.__name__ in pick: f()
