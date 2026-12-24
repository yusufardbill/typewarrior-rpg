"""Level 4, Sarang Mesin. Nama model sesudah --: mesin skru penekan blendread"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ruangan import *
from tokoh_mata import eye
R = random.Random(41)
karat = lambda a, k=.2: (lambda p, n: mix(a, '#a4552f', sm((noise.noise(p * 1.9 + Vector((3, 1, 5))) - k) / .2) * .8))
besi = karat('#4d5a60'); kuning = karat('#d9a035', .28); kuningan = lambda p, n: mix('#8a5a24', '#f2c667', sm(n.z * .4 + .5 + noise.noise(p * 3) * .4)); baja = lambda p, n: mix('#59656c', '#c3ccc9', sm(n.z * .5 + .5 + noise.noise(p * 4) * .3))

def roda(m, r, t, c, at, rot, gigi, bones=None, **k):
    """Roda gigi: cakram berbibir, jari-jari, dan gigi kotak."""
    M = Euler(rot).to_matrix(); A = Vector(at)
    m.lathe([(r * .62, -t / 2), (r * .9, -t / 2), (r * .92, 0), (r * .9, t / 2), (r * .62, t / 2), (r * .6, 0), (r * .62, -t / 2)], c, at=at, rot=rot, seg=40, sub=1, bones=bones, **k)
    m.lathe([(0, t * .6), (r * .2, t * .55), (r * .23, 0), (r * .2, -t * .55), (0, -t * .6)], kuningan, at=at, rot=rot, seg=20, sub=1, bones=bones)
    for i in range(5): a = i * math.tau / 5; m.box((r * .5, r * .13, t * .6), c, at=A + M @ Vector((math.cos(a) * r * .41, math.sin(a) * r * .41, 0)), rot=(M @ Euler((0, 0, a)).to_matrix()).to_euler(), bevel=.03, cell=.6, bones=bones)
    for i in range(gigi): a = i * math.tau / gigi; m.box((r * .2, r * 1.9 / gigi * 1.5, t * .92), c, at=A + M @ Vector((math.cos(a) * r, math.sin(a) * r, 0)), rot=(M @ Euler((0, 0, a)).to_matrix()).to_euler(), bevel=.035, cell=.6, bones=bones)

def mesin():
    m = Ruangan('mesin', 31, lambda R: karat(R.choice(['#5d6a68', '#66726c', '#556160', '#6d7770']), .5), lambda R: (lambda b: (lambda p, n: mix(b, '#2f3a44', .5 * sm(noise.noise(p * .8) + .5))))(R.choice(['#6b5a4c', '#75604e', '#5f5349', '#7c6650'])), lambda R: karat(R.choice(['#3f6f6c', '#467a74', '#3a6563']), .26), kuningan, '#191c22')
    for g in G:
        for s in (-1, 1): m.box((.42, 1.2, 4.5), besi, at=(s * 2.12, g, 2.25), bevel=.06, cell=.7)
        m.box((4.9, 1.2, .5), kuning, at=(0, g, 4.65), bevel=.06, cell=.7)
        for i in range(8):
            for q in (-.62, .62): m.box((.28, .03, .34), '#2a2630', at=(-1.9 + i * .54, g + q, 4.65), rot=(0, .5, 0), bevel=.01, cell=.4) if i % 2 else None
    for s, y, z, r, k in ((-1, -7, 3.3, 1.9, 16), (-1, -3.4, 4.6, 1.15, 11), (1, -4.4, 3.5, 1.6, 14), (1, -9.5, 4.2, 1.5, 13), (-1, 6.8, 2.6, 2.4, 20), (1, 6.4, 3.2, 2.2, 18), (1, 9.9, 5.0, 1.2, 11), (-1, 17.4, 3.6, 1.7, 14), (1, 21, 3.4, 1.9, 16), (1, 33, 3.6, 2.2, 18), (-1, 31.6, 4.2, 1.6, 14), (-1, 35, 3.0, 1.9, 16)):
        roda(m, r, .34, R.choice([kuningan, besi, karat('#8a4a34')]), (s * 7.55, y, z), (0, math.pi / 2, R.uniform(0, .3)), k)
    m.box((W * 2, N - S, .2), lambda p, n: mix('#2b2d33', '#4b4640', .5 + .5 * math.sin(p.y * 4)), at=(0, (S + N) / 2, H + .1), cell=1.1)
    for y in (-10, -5, 4.2, 9.4, 17, 21.5, 30, 35): m.box((W * 2, .36, .5), besi, at=(0, y, H - .28), bevel=.05, cell=1)
    for x, r, c in ((-4.4, .24, '#7d4a34'), (-3.8, .15, '#467a74'), (4.2, .28, '#5b6a70'), (4.9, .14, '#b98a3a')):          # pipa langit-langit
        P = [(x + (.0 if j % 3 else R.uniform(-.1, .1)), S + .3 + j * 3.25, H - .85) for j in range(17)]; m.tube(P, [r] * 17, karat(c, .25), seg=12, sub=2)
        for j in range(1, 16, 2): m.lathe([(r * 1.0, -.12), (r * 1.35, -.1), (r * 1.35, .1), (r * 1.0, .12)], kuningan, at=P[j], rot=(math.pi / 2, 0, 0), seg=14, sub=1)
    def ketel(x, y, s, c):                                                                                                   # ketel uap dengan jarum tekanan
        m.lathe([(0, 0), (.85 * s, .02), (.92 * s, .25), (.95 * s, 1.2 * s), (.9 * s, 2.0 * s), (.55 * s, 2.5 * s), (.2 * s, 2.65 * s), (.2 * s, 3.2 * s), (.0, 3.2 * s)], karat(c), at=(x, y, 0), seg=30, sub=3, seed=m.sd()); m.solid(x, y, 1.95 * s, 1.95 * s); m.tube([(x, y, 3.0 * s), (x, y, 4.4), (x * .95, y + .3, H - .8)], [.18, .18, .18], karat(c), seg=10, sub=3)
        for z in (.5, 1.75): m.lathe([(.93 * s, -.05), (1.02 * s, -.04), (1.02 * s, .04), (.93 * s, .05)], kuningan, at=(x, y, z * s), seg=30, sub=1)
        d = -math.copysign(1, x); m.ball((.09, .3, .3), '#f6e8c4', at=(x + d * .95 * s, y, 1.3 * s), seg=18, ring=12); m.box((.03, .03, .24), '#b23a2a', at=(x + d * 1.05 * s, y, 1.38 * s), rot=(.6, 0, 0), bevel=.005)
    ketel(-6.3, -9.6, 1.05, '#8a4a34'); ketel(6.4, -1.9, .95, '#467a74'); ketel(-6.4, 19.9, 1.0, '#467a74'); ketel(6.3, 16.2, .95, '#8a4a34'); ketel(-6.2, 38, 1.05, '#8a4a34'); ketel(6.4, 28.3, .95, '#467a74')
    for x, y, r in ((5.0, -11.4, .5), (-4.6, 24.2, .5), (5.4, 23.6, .42), (5.1, 38.3, .5)):                                         # tong oli
        m.lathe([(0, 0), (r, .0), (r * 1.05, .1), (r, .2), (r, .55), (r * 1.06, .62), (r, .7), (r, 1.15), (r * .95, 1.2), (0, 1.18)], karat(R.choice(['#b5452e', '#3f6f9a', '#c98f3f'])), at=(x, y, 0), seg=26, sub=1, seed=m.sd()); m.solid(x, y, r * 2.2, r * 2.2)
        m.ball((r * 1.5, r * .9, .02), '#1c1820', at=(x - .3 * math.copysign(1, x), y - .4, .02), seg=24, ring=6, wob=.05)
    for s in (-1, 1):                                                                                                        # rel ban berjalan di atas lubang
        m.box((.4, PIT[1] - PIT[0] + .3, .55), kuning, at=(s * 2.05, sum(PIT) / 2, -.2), bevel=.06, cell=.8)
        for i in range(9): m.box((.42, .3, .2), '#2a2630', at=(s * 2.05, PIT[0] + .7 + i * 1.25, .0), rot=(0, 0, .5), bevel=.02, cell=.4)
        for i in range(3): m.box((.5, .5, 4.2), besi, at=(s * 2.05, 2.6 + i * 4.2, -2.5), bevel=.05, cell=1)
        for y in (3.2, 6.8, 10.4): m.box((.5, .8, H), besi, at=(s * 3.0, y, H / 2 - .4), bevel=.05, cell=.8); m.lathe([(0, -.1), (.3, -.1), (.34, 0), (.3, .1), (0, .1)], kuningan, at=(s * 2.72, y, 2.4), rot=(0, math.pi / 2, 0), seg=16, sub=1)
    for y in (3.2, 6.8, 10.4): m.box((6.4, .8, .6), kuning, at=(0, y, H - 1.0), bevel=.06, cell=.8)
    for i in range(3): roda(m, 1.7 + i * .3, .4, besi, (-5.2 + i * 5, 5 + i * 2.4, -4.2), (R.uniform(-.2, .2), R.uniform(-.2, .2), 0), 16)
    m.simpan(ao=.85, dist=1.1, tint='#1c2030')

def penekan():
    m = Model('penekan'); m.lathe([(.3, .7), (.3, 5.2), (0, 5.2)], baja, seg=18, sub=2); m.box((3.3, 1.1, .7), kuning, at=(0, 0, .5), bevel=.1, cell=.3)
    for i in range(9): m.box((.3, .06, .85), '#2a2630', at=(-1.5 + i * .375, -.56, .5), rot=(0, .6, 0), bevel=.02, cell=.3) if i % 2 else None
    for i in range(8): m.lathe([(.2, .18), (.0, -.12)], baja, at=(-1.4 + i * .4, 0, .0), seg=8, sub=1)
    m.finish(dist=.5)

def skru():
    m = Model('skru'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, .3), 'root'); m.bone('head', (0, 0, .95), 'body'); m.bone('helm', (0, 0, 1.38), 'head')
    m.lathe([(0, .0), (.05, .03), (.12, .16), (.1, .2), (.18, .26), (.15, .31), (.24, .37), (.2, .43), (.28, .49), (.24, .55), (.31, .61), (.27, .67), (.31, .73), (.26, .8), (.27, .9)], baja, bones='body', seg=26, sub=2)
    m.lathe([(.26, .86), (.3, .92), (.5, 1.0), (.56, 1.14), (.5, 1.28), (.3, 1.36), (0, 1.38)], lambda p, n: mix(baja(p, n), '#d98a4a', .55 * sm(noise.noise(p * 5) + .2)), bones='head', seg=32, sub=3)
    m.box((.6, .1, .05), '#2a2630', at=(0, 0, 1.375), bevel=.02, cell=.2, bones='head'); m.box((.1, .6, .05), '#2a2630', at=(0, 0, 1.375), bevel=.02, cell=.2, bones='head')
    eye(m, 'L', 'head', (.19, -.47, 1.14), .15, '#3a7a5a', '#aab4b2', tilt=.25, open=-.6); eye(m, 'R', 'head', (-.19, -.47, 1.14), .15, '#3a7a5a', '#aab4b2', tilt=-.25, open=-.6)
    m.tube([(-.12, -.5, .95), (0, -.52, .99), (.12, -.5, .95)], [.02, .026, .02], '#2a2630', bones='head', seg=6)
    for s, n in ((1, 'L'), (-1, 'R')):
        m.tube([(s * .08, -.62, 1.28), (s * .3, -.55, 1.39)], [.035, .045], '#4a3a34', bones='head', seg=7, sub=2)
        P = [(s * .26, 0, .7), (s * .48, -.05, .6), (s * .58, -.2, .55)]; b = m.chain('arm' + n, P, 'body'); m.tube(P, [.05, .045, .05], '#6d777a', bones=b, seg=8); m.ball(.1, kuningan, at=P[2], bones=b[-1], seg=14, ring=10)
    m.lathe([(.62, 1.18), (.66, 1.2), (.56, 1.26), (.55, 1.4), (.44, 1.58), (.2, 1.68), (0, 1.7)], lambda p, n: mix('#e8a62c', '#ffdf7a', sm(n.z * .5 + .3)), bones='helm', seg=32, sub=3)
    m.tube([(0, -.56, 1.36), (0, -.4, 1.64), (0, 0, 1.76), (0, .4, 1.64), (0, .56, 1.36)], [.05] * 5, '#c9772a', bones='helm', seg=8, sub=4); m.lathe([(0, -.03), (.12, -.02), (.12, .03), (.0, .06)], '#fff6c8', at=(0, -.58, 1.44), rot=(math.pi / 2, 0, 0), bones='helm', seg=14, sub=1)
    m.finish(dist=.35)

def blendread():
    m = Model('blendread'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, .5), 'root'); m.bone('top', (0, 0, 1.3), 'body'); m.bone('pisau', (0, 0, 2.7), 'top'); m.bone('tutup', (0, 0, 2.95), 'top')
    enamel = lambda p, n: mix(mix('#7a1f22', '#d8493a', sm(n.z * .3 + .55 + noise.noise(p * 2) * .3)), '#5a4038', sm((noise.noise(p * 3.3) - .32) / .1) * .7)
    m.lathe([(0, .3), (.85, .3), (.98, .42), (.95, .7), (.78, 1.05), (.6, 1.25), (0, 1.28)], enamel, bones='body', seg=40, sub=3, power=1) if False else m.lathe([(0, .3), (.85, .3), (.98, .42), (.95, .7), (.78, 1.05), (.6, 1.25), (0, 1.28)], enamel, bones='body', seg=40, sub=3)
    # mulut: kisi motor menyala
    m.ball((.52, .16, .2), lambda p, n: mix('#ff6a1e', '#ffe48a', sm(1 - abs(p.x) * 1.9)), at=(0, -.84, .7), bones='body', seg=26, ring=12, power=.8, var=.01)
    for i in range(7): x = -.42 + i * .14; m.tube([(x, -.96 + abs(x) * .28, .87), (x * .96, -1.02 + abs(x) * .28, .7), (x, -.96 + abs(x) * .28, .53)], [.045, .03, .045], '#2a2630', bones='body', seg=7, sub=3)
    for x in (-.62, .62): m.lathe([(0, .1), (.12, .08), (.13, 0)], kuningan, at=(x, -.72, .98), rot=(math.pi / 2 - .5, 0, 0), bones='body', seg=16, sub=2)
    # gelas berisi jus: warna berputar, dengan rusuk kaca
    jus = lambda p, n: mix(mix('#3f7a4a', '#a8cf5a', sm(.5 + .5 * math.sin(math.atan2(p.y, p.x) * 2 + p.z * 6 + noise.noise(p * 3) * 2))), '#eafcf0', .55 * sm((n.x * .6 - n.y * .5 + n.z * .3 - .45) / .2) + (.75 if p.z > 2.52 else 0))
    m.lathe([(.55, 1.25), (.62, 1.32), (.68, 1.6), (.82, 2.2), (.92, 2.75), (.96, 2.8), (.9, 2.84), (0, 2.7)], jus, bones='top', seg=44, sub=4)
    m.lathe([(.6, 1.22), (.72, 1.26), (.72, 1.38), (.62, 1.42)], baja, bones='top', seg=36, sub=1)
    for a in range(6): t = a * math.tau / 6 + .5; c, s = math.cos(t), math.sin(t); (m.tube([(c * .66, s * .66, 1.45), (c * .84, s * .84, 2.2), (c * .95, s * .95, 2.78)], [.035, .035, .04], '#dff2e4', bones='top', seg=6) if s > -.6 else None)
    m.tube([(0, .8, 2.65), (0, 1.35, 2.5), (0, 1.3, 1.9), (0, .72, 1.7)], [.1, .12, .11, .09], enamel, bones='top', seg=12)                 # gagang di punggung
    eye(m, 'L', 'top', (.33, -.78, 2.12), .27, '#b3261e', '#6d8f4a', tilt=.3, open=-.55); eye(m, 'R', 'top', (-.33, -.76, 2.08), .23, '#b3261e', '#6d8f4a', tilt=-.3, open=-.5)
    for s, h in ((1, .02), (-1, -.04)): m.tube([(s * .08, -1.02, 2.28 + h), (s * .36, -1.03, 2.44 + h), (s * .68, -.84, 2.56 + h)], [.07, .1, .06], '#2a2630', bones='top', seg=9)
    m.lathe([(0, 2.82), (.9, 2.8), (1.0, 2.86), (1.0, 3.0), (.85, 3.08), (.35, 3.1), (.3, 3.3), (0, 3.34)], lambda p, n: mix('#2a2630', '#5a5060', sm(n.z * .5 + .3)), bones='tutup', seg=40, sub=2)
    m.lathe([(0, 2.62), (.1, 2.62), (.1, 2.9), (0, 2.92)], baja, bones='pisau', seg=12, sub=1)
    for i in range(4): a = i * math.pi / 2; c, s = math.cos(a), math.sin(a); m.ball((.44, .1, .025), lambda p, n: mix('#8a969a', '#ffffff', sm(n.z + .2)), at=(c * .42, s * .42, 2.78 + (i % 2) * .06), rot=(0, .28 * (1 if i % 2 else -1), a), bones='pisau', seg=16, ring=8)
    for s, n in ((1, 'L'), (-1, 'R')):                                                                                         # lengan selang berujung corong
        P = [(s * .86, -.05, .95), (s * 1.35, -.1, 1.15), (s * 1.7, -.3, .85), (s * 1.75, -.55, .6)]; b = m.chain('arm' + n, P, 'body'); m.tube(P, [.13, .12, .12, .13], lambda p, q: mix('#2f3438', '#8a969a', sm((math.sin((p.x * 1.2 + p.z + p.y) * 26)) / .5)), bones=b, seg=12)
        m.lathe([(.13, 0), (.17, .1), (.3, .34), (.33, .4), (.26, .38), (0, .2)], kuningan, at=(s * 1.75, -.5, .62), rot=(math.pi / 2 + .15, 0, 0), bones=b[-1], seg=22, sub=2)
    for i, (x, y) in enumerate(((.58, -.5), (-.58, -.5), (.58, .5), (-.58, .5))): b = m.bone(f'kaki{i}', (x, y, .38), 'body'); m.lathe([(.16, .36), (.19, .25), (.24, .08), (.24, 0), (0, 0)], '#2a2630', at=(x, y, 0), bones=b, seg=18, sub=2)
    m.finish(ao=.8, dist=.5, tint='#2a1a30')
pick = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None
for f in (mesin, penekan, skru, blendread):
    if not pick or f.__name__ in pick: f()
