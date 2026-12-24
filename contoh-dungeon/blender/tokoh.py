import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye

def mugsy():
    m = Model('mugsy')
    m.bone('root', (0, 0, 0)); m.bone('hip', (0, 0, .34), 'root'); m.bone('mid', (0, 0, .78), 'hip'); m.bone('top', (0, 0, 1.12), 'mid')
    def bend(p):
        z = p.z; a = sm((z - .55) / .4); b = sm((z - .92) / .4)
        return {'hip': 1 - a, 'mid': a * (1 - b), 'top': a * b}
    cream, glaze = '#f3e3c3', '#8c4a34'
    def paint(p, n):
        a = math.atan2(p.y, p.x); drip = .16 * abs(math.sin(a * 2.5 + .6)) + .09 * math.sin(a * 5)
        c = mix('#dcc39b', cream, sm((p.z - .3) / .7))
        c = mix(c, glaze, sm((p.z - (1.27 - drip)) / .035))                          # glasir meleleh dari bibir mug
        crack = abs(math.sin(a * 1.0 + 2.1) * .5 + p.z - .92 + .05 * math.sin(a * 14))
        if a > .2 and a < 2.3: c = mix('#7a543c', c, sm(crack / .022))               # retak di punggung
        if .43 < p.z < .5: c = mix(c, '#7f9fa0', .85)
        if p.z > .505 and p.xy.length < .5: c = mix('#6b3d22', '#b98a5c', sm((p.z - .55) / .6))   # dalam mug, bernoda kopi
        return c
    m.lathe([(0, .3), (.3, .3), (.43, .33), (.5, .45), (.535, .8), (.56, 1.15), (.585, 1.36), (.575, 1.42), (.53, 1.42), (.505, 1.36), (.49, 1.2), (.475, .85), (.42, .58), (.3, .52), (0, .51)], paint, seg=120, weight=bend, sub=11, var=.035)
    m.bone('kopi', (0, 0, 1.24), 'top')
    m.lathe([(0, 1.25), (.25, 1.248), (.5, 1.24)], lambda p, n: mix('#c98a4e', '#3a1c10', sm((p.xy.length + .05 * math.sin(math.atan2(p.y, p.x) * 3) - .2) / .16)), seg=40, bones='kopi')
    # gagang, sisi kanan tokoh
    m.tube([(-.52, 0, 1.12), (-.78, 0, 1.12), (-.88, 0, .88), (-.76, 0, .64), (-.5, 0, .6)], [.07, .085, .085, .08, .07], lambda p, n: mix('#dcc39b', cream, sm((p.z - .5) / .5)), weight=lambda p: bend(Vector((0, 0, p.z))), seg=14)
    # wajah
    for s, n in ((1, 'L'), (-1, 'R')):
        eye(m, n, 'mid', (s * .19, -.475, .93), .125, '#7a4a26', '#e6cfa6', tilt=s * .3, open=-.72)
        m.ball((.085, .03, .05), '#ee9a7e', at=(s * .33, -.428, .76), rot=(0, 0, s * .65), bones='mid', var=.02)
        m.bone('brow' + n, (s * .2, -.53, 1.12), 'mid')
        m.tube([(s * .1, -.545, 1.115), (s * .2, -.55, 1.145), (s * .3, -.5, 1.115)], [.016, .026, .014], '#5b3222', bones='brow' + n, seg=8)
    m.bone('mouth', (0, -.52, .76), 'mid')
    m.tube([(-.075, -.522, .775), (-.03, -.533, .745), (.03, -.533, .745), (.075, -.522, .775)], [.012, .017, .017, .012], '#5b2a20', bones='mouth', seg=8)
    # tangan dan kaki
    for s, n in ((1, 'L'), (-1, 'R')):
        arm = [(s * .5, -.08, .8), (s * .68, -.12, .62), (s * .74, -.24, .46)]
        b = m.chain('arm' + n, arm, 'mid')
        m.tube(arm, [.055, .05, .055], '#e2c79b', bones=b, seg=12)
        m.ball((.1, .1, .1), '#f7ecd3', at=(s * .75, -.27, .43), bones=b[-1])
        m.ball((.045, .05, .065), '#f7ecd3', at=(s * .67, -.32, .47), rot=(.5, 0, -s * .5), bones=b[-1], seg=14, ring=10)
        leg = [(s * .22, 0, .38), (s * .23, -.02, .23), (s * .23, 0, .1)]
        b = m.chain('leg' + n, leg, 'root')
        m.tube(leg, [.1, .085, .085], '#6d5747', bones=b, seg=14)
        # sepatu bot yang menapak rata
        m.ball((.145, .215, .115), lambda p, nn: mix('#3f2a22', mix('#8d5434', '#a86a40', sm(p.z / .1)), sm((p.z + .06) / .02)), at=(s * .24, -.055, .098), power=.82, bones=b[-1])
        m.lathe([(.105, .13), (.125, .2), (.12, .25), (.1, .24)], '#7c4a30', at=(s * .235, .02, 0), seg=20, bones=b[-1])
    # sabuk hijau, dan sendok kayu yang diselipkan di antara sabuk dan badan mug
    wall = lambda z: .5 + (z - .45) * .1 if z < 1.15 else .57 + min(z - 1.15, .21) * .1          # jari-jari luar mug pada tinggi z
    def on(x, z, gap): r = wall(z) + gap; return (x, math.sqrt(r * r - x * x), z)
    stick = [on(-.13, .66, .03), on(-.05, .86, .034), on(.03, 1.06, .036), on(.09, 1.22, .038), on(.16, 1.4, .042), (.215, .625, 1.54), (.255, .625, 1.64)]
    m.bone('spH', (0, 0, .7), 'hip'); m.bone('spM', (0, 0, .85), 'mid'); m.bone('spT', (0, 0, .95), 'top')       # diperkecil ke dalam mug saat sendoknya dicabut
    m.bone('spoon', stick[4], 'spT'); SP = {'hip': 'spH', 'mid': 'spM', 'top': 'spT'}
    def hold(p):                                                                               # menempel ke badan; hanya bagian di atas bibir mug yang bergoyang
        k = sm((p.z - 1.4) / .16); w = {SP[b]: v * (1 - k) for b, v in bend(p).items()}; w['spoon'] = k; return w
    m.tube(stick, [.034, .036, .037, .037, .038, .04, .05], '#a9743f', weight=hold, seg=12)
    m.ball((.135, .05, .19), lambda p, n: mix('#8a5a30', '#c18a4e', sm(p.y / .05 + .5)), at=(.315, .625, 1.79), rot=(0, .36, 0), bones='spoon')
    A0 = math.atan2(stick[3][1], stick[3][0] - .015)
    def belt(a, extra=0): r = .572 + .078 * math.exp(-((a - A0) / .15) ** 2) + extra; return (math.cos(a) * r, math.sin(a) * r, .87 + .3 * math.sin(a) + .06 * math.cos(a))
    m.tube([belt(i * math.tau / 72) for i in range(73)], [.03] * 73, '#5f6f4a', weight=lambda p: bend(p), sub=2, seg=10, flat=1.6, cap=False)
    # sarung kulit kecil di bawah sabuk: menahan ujung gagang
    m.tube([on(-.15, .6, .028), on(-.13, .68, .034), on(-.08, .8, .036)], [.05, .062, .06], '#7c4a30', weight=lambda p: bend(p), seg=14, flat=1.0)
    m.finish(dist=.5, ground=True)

def antsy():
    m = Model('antsy')
    m.bone('root', (0, 0, 0)); m.bone('thorax', (0, 0, .42), 'root'); m.bone('abd', (0, .16, .44), 'thorax'); m.bone('head', (0, -.17, .5), 'thorax')
    red = lambda p, n: mix('#5a2018', '#b0492c', sm(n.z * .5 + .55))
    m.ball((.17, .2, .16), red, at=(0, 0, .43), bones='thorax')
    def ab(p, n):
        c = red(p, n); return mix(c, '#e5a052', .75 * sm((math.sin(p.y * 24) - .72) / .2) * sm(n.z + .5))
    m.ball((.27, .36, .25), ab, at=(0, .47, .54), rot=(.35, 0, 0), bones='abd', seg=32, ring=24)
    m.ball((.07, .08, .07), '#7c2f20', at=(0, .18, .45), bones='abd')
    m.ball((.29, .25, .27), red, at=(0, -.4, .62), bones='head', seg=30, ring=20)
    for s, n in ((1, 'L'), (-1, 'R')):
        eye(m, n, 'head', (s * .15, -.565, .66), .115, '#3e2a1c', '#a3452b', tilt=s * .3, open=-.9)
        a = [(s * .1, -.46, .85), (s * .16, -.56, 1.05), (s * .26, -.72, 1.12), (s * .32, -.86, 1.06)]
        m.tube(a, [.022, .018, .016, .034], '#6a2419', bones=m.chain('ant' + n, a, 'head'), seg=9)
        m.tube([(s * .1, -.6, .47), (s * .09, -.68, .43), (s * .03, -.7, .42)], [.03, .024, .012], '#3a1712', bones='head', seg=8)
        m.ball((.05, .02, .03), '#ef9468', at=(s * .22, -.585, .54), rot=(0, 0, s * .5), bones='head', var=0, seg=14, ring=8)
        for i, (y, dy) in enumerate(((-.1, -.2), (.02, .02), (.12, .26))):
            leg = [(s * .12, y, .42), (s * .36, y + dy * .6, .5), (s * .5, y + dy, .03)]
            m.tube(leg, [.038, .032, .034], '#6a2419', bones=m.chain(f'leg{n}{i}_', leg, 'root'), seg=9)
    # topi daun
    def leaf(p, n): return mix('#55803a', '#9dbb58', sm(.5 + p.x * 1.6 + .5 * n.z - 2.2 * abs(math.sin(p.y * 9)) * .12))
    m.bone('leaf', (0, -.36, .86), 'head')
    m.ball((.27, .33, .1), leaf, at=(0, -.36, .84), rot=(.12, .1, 0), cut=0.0, bones='leaf', seg=28, ring=12)
    m.tube([(0, -.1, .88), (.02, .02, .98), (.06, .06, 1.08)], [.02, .016, .012], '#6c8a3a', bones='leaf', seg=8)
    m.finish(dist=.35, ground=True)

def chroach():
    m = Model('chroachone')
    m.bone('root', (0, 0, 0)); m.bone('hip', (0, 0, .82), 'root'); m.bone('spine', (0, 0, 1.2), 'hip'); m.bone('chest', (0, 0, 1.6), 'spine')
    m.bone('head', (0, -.04, 2.02), 'chest')
    def bend(p):
        a = sm((p.z - .95) / .45); b = sm((p.z - 1.4) / .4)
        return {'hip': 1 - a, 'spine': a * (1 - b), 'chest': a * b}
    dark, brown, amber = '#4a2216', '#8a4526', '#c9783c'
    def body(p, n):
        c = mix(dark, brown, sm(p.z / 1.8))
        front = sm((-n.y - .25) / .3)
        belly = mix('#c98d55', '#f0c78a', sm((p.z - .6) / 1))
        belly = mix('#9a5c34', belly, sm((abs(math.sin(p.z * 14)) - .1) / .22))
        return mix(c, belly, front)
    m.lathe([(0, .5), (.2, .52), (.42, .68), (.55, .95), (.56, 1.25), (.5, 1.55), (.4, 1.8), (.26, 1.98), (.1, 2.06), (0, 2.07)], body, seg=44, sy=.86, weight=bend, sub=6)
    # sayap pelindung di punggung
    for s, n in ((1, 'L'), (-1, 'R')):
        m.bone('wing' + n, (s * .12, .3, 1.86), 'chest')
        m.ball((.36, .17, .82), lambda p, nn: mix(mix('#5c2a18', amber, sm(p.z / 1.4 + .45)), '#e9a65c', .8 * sm((math.sin(p.x * 26 + p.z * 3) - .8) / .15) * .5),
               at=(s * .235, .4, 1.2), rot=(.1, s * .1, s * .28), bones='wing' + n, seg=30, ring=26)
    # kepala
    hd = lambda p, n: mix(mix(dark, '#a2562e', sm(p.z / .5 + .45)), '#d99557', sm((-n.y - .55) / .35) * .75)
    m.ball((.5, .43, .42), hd, at=(0, -.12, 2.36), bones='head', seg=40, ring=28, power=.95)
    m.ball((.4, .2, .13), '#6b321d', at=(0, .1, 2.68), rot=(-.4, 0, 0), bones='head')
    for s, n in ((1, 'L'), (-1, 'R')):
        eye(m, n, 'head', (s * .235, -.44, 2.44), .185, '#a65a1c', '#9a5230', tilt=s * .25)
        m.bone('brow' + n, (s * .25, -.58, 2.68), 'head')
        m.tube([(s * .09, -.6, 2.66), (s * .24, -.61, 2.72), (s * .42, -.5, 2.68)], [.022, .04, .018], '#2c130d', bones='brow' + n, seg=9)
        a = [(s * .16, -.02, 2.7), (s * .28, -.06, 3.02), (s * .52, .02, 3.3), (s * .86, .12, 3.42), (s * 1.2, .16, 3.34), (s * 1.46, .1, 3.14)]
        m.tube(a, [.042, .034, .028, .024, .02, .016], lambda p, nn: mix('#4a2216', '#c9783c', sm((abs(p.x) - .3) / 1)), bones=m.chain('ant' + n, a, 'head'), seg=10)
        m.ball((.07, .025, .045), '#e8875c', at=(s * .4, -.42, 2.21), rot=(0, 0, s * .7), bones='head', var=0)
        # dua pasang lengan
        for j, (z, r, out, dn) in enumerate(((1.68, .072, .34, .34), (1.28, .06, .3, .26))):
            arm = [(s * (.4 + j * .1), -.12, z), (s * (.5 + j * .1 + out * .55), -.16, z - dn), (s * (.5 + j * .1 + out * .35), -.5, z - dn * 1.05)]
            b = m.chain(f'arm{n}{j}_', arm, 'chest' if j == 0 else 'spine')
            m.tube(arm, [r, r * .86, r * .9], lambda p, nn: mix(dark, '#7a3b22', sm(nn.z * .5 + .5)), bones=b, seg=12)
            m.ball((r * 1.7, r * 1.7, r * 1.55), '#d99557', at=(arm[2][0], arm[2][1] - .04, arm[2][2]), bones=b[-1], seg=18, ring=12)
            m.ball((r * .7, r * .8, r * 1.0), '#d99557', at=(arm[2][0] - s * r * 1.4, arm[2][1] - .07, arm[2][2] + r), rot=(.5, 0, 0), bones=b[-1], seg=12, ring=8)
        # kaki + sneakers
        leg = [(s * .25, 0, .82), (s * .34, -.1, .5), (s * .33, .04, .2)]
        b = m.chain('leg' + n, leg, 'root'); foot = m.bone('foot' + n, leg[2], b[-1])
        m.tube(leg, [.125, .09, .08], lambda p, nn: mix(dark, '#7a3b22', sm(p.z / .8)), bones=b, seg=14)
        x = s * .35
        def shoe(p, nn):
            c = mix('#a92d22', '#e0503a', sm(p.z / .2 + .3))
            if p.y < -.24: c = mix(c, '#fff3e2', sm((-p.y - .24) / .03))
            return c
        m.ball((.2, .36, .165), shoe, at=(x, -.12, .175), power=.8, bones=foot, seg=36, ring=24)
        m.ball((.225, .385, .062), lambda p, nn: mix('#fff6e6', '#e0503a', .9 if abs(p.z) < .012 else 0), at=(x, -.125, .062), power=.62, bones=foot, seg=36, ring=16)
        m.lathe([(.155, .24), (.165, .34), (.17, .44), (.15, .46), (.12, .42)], '#c43c2c', at=(x, .06, 0), seg=26, bones=foot)
        m.ball((.09, .04, .13), '#fff3e2', at=(x, -.115, .42), rot=(-.35, 0, 0), bones=foot, seg=14, ring=10)
        for k in range(3):
            y = -.1 - k * .075; z = .345 - k * .03
            m.tube([(x - .1, y, z - .02), (x, y - .015, z + .014), (x + .1, y, z - .02)], [.016] * 3, '#fffaf0', bones=foot, seg=8)
        m.ball((.012, .05, .05), '#fff3e2', at=(x + s * .19, .02, .22), bones=foot, seg=14, ring=10)
    m.bone('mouth', (0, -.53, 2.17), 'head')
    m.tube([(-.13, -.515, 2.17), (-.04, -.55, 2.13), (.07, -.55, 2.145), (.17, -.5, 2.21)], [.012, .02, .02, .012], '#2c130d', bones='mouth', seg=8)
    # syal
    sc = lambda p, n: mix('#c08a1e', '#f0bf4a', sm(n.z * .5 + .55))
    ring = [(math.cos(a) * .33, math.sin(a) * .3 - .02, 1.97 + .03 * math.sin(a * 3)) for a in [i * math.tau / 18 for i in range(19)]]
    m.tube(ring, [.095 + .012 * math.sin(i * 2.1) for i in range(19)], sc, bones='chest', sub=3, seg=12, cap=False)
    t = [(.2, .26, 1.95), (.34, .5, 1.8), (.42, .74, 1.6), (.44, .95, 1.36)]
    m.tube(t, [.07, .1, .12, .1], sc, bones=m.chain('scarf', t, 'chest'), seg=12, flat=.32)
    m.finish(dist=.7, ground=True)

def anglo():
    """Kompor kecil: titik checkpoint. Tutup ceret punya tulang sendiri supaya bisa bergetar."""
    m = Model('kompor')
    m.bone('root', (0, 0, 0)); m.bone('ceret', (0, 0, .8), 'root'); m.bone('tutup', (0, 0, 1.2), 'ceret')
    clay = lambda p, n: mix('#4b2a22', mix('#a9543a', '#cf8059', sm(p.z / .8)), sm(((p.x ** 2 * 1.3 + (p.z - .3) ** 2) ** .5 - (.17 if p.y < 0 else -9)) / .03))
    m.lathe([(0, 0), (.36, 0), (.42, .05), (.36, .14), (.4, .3), (.52, .55), (.6, .72), (.58, .78), (.48, .76), (.4, .6), (0, .55)], clay, seg=110, bones='root', wob=.02, sub=9)
    for i in range(3):
        a = i * math.tau / 3 + .5
        m.ball((.08, .06, .09), '#8c4630', at=(math.cos(a) * .52, math.sin(a) * .52, .8), rot=(0, 0, a), bones='root', seg=14, ring=10)
    iron = lambda p, n: mix('#33424a', '#7fa0a0', sm(n.z * .5 + .45))
    m.lathe([(0, .84), (.3, .84), (.42, .92), (.44, 1.05), (.34, 1.2), (.2, 1.25)], iron, seg=40, bones='ceret')
    m.tube([(.36, -.12, 1.0), (.55, -.2, 1.06), (.66, -.24, 1.24)], [.08, .055, .045], iron, bones='ceret', seg=12)
    m.tube([(-.3, 0, 1.18), (-.26, 0, 1.44), (0, 0, 1.56), (.26, 0, 1.44), (.3, 0, 1.18)], [.024, .03, .036, .03, .024], '#8a5a34', bones='ceret', seg=10)
    m.lathe([(.23, 1.235), (.2, 1.275), (.06, 1.3), (.04, 1.32), (.055, 1.36), (0, 1.38)], iron, seg=26, bones='tutup')
    m.finish(dist=.5, ground=True)

def sepatu():
    m = Model('sepatu')
    def shoe(p, n):
        c = mix('#a92d22', '#e0503a', sm(p.z / .2 + .3))
        return mix(c, '#fff3e2', sm((-p.y - .24) / .03)) if p.y < -.24 else c
    m.ball((.2, .36, .165), shoe, at=(0, -.12, 0), power=.8, seg=30, ring=20)
    m.ball((.225, .385, .062), '#fff6e6', at=(0, -.125, -.113), power=.62, seg=30, ring=12)
    m.lathe([(.12, .1), (.165, .165), (.17, .26), (.15, .28), (.1, .2), (0, .15)], '#c43c2c', at=(0, .06, 0), seg=22)
    m.finish(dist=.4)

def sendok():
    # sendok yang digenggam: pangkal genggaman di titik nol, daun sendok ke atas
    m = Model('sendok')
    m.tube([(0, 0, -.28), (0, 0, -.1), (0, 0, .3), (0, 0, .8), (0, -.02, 1.08)], [.05, .042, .04, .046, .07], '#a9743f', seg=14)
    m.tube([(0, 0, -.2), (0, 0, -.05), (0, 0, .1)], [.056, .055, .053], '#5f6f4a', seg=14)
    m.ball((.21, .07, .3), lambda p, n: mix('#c18a4e', '#8a5a30', sm(p.y / .06 + .5)), at=(0, -.02, 1.32), seg=30, ring=20)
    m.finish(dist=.4)

pick = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None
for f in (mugsy, antsy, chroach, anglo, sepatu, sendok):
    if not pick or f.__name__ in pick: f()
