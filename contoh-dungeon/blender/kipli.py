# Kipli: kipas angin tua. Kepala bersangkar kawat, tiga baling-baling, tiang kurus, kaki bundar, ekor kabel berujung colokan.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye
sin, cos, pi = math.sin, math.cos, math.pi
BIRU, TUA, KREM, LOGAM = '#8fc7c4', '#5a9698', '#f3e6c6', '#d8d2bd'
H = 1.5   # tinggi pusat kepala

m = Model('kipli')
m.bone('root', (0, 0, 0)); m.bone('hip', (0, 0, .3), 'root'); m.bone('mid', (0, 0, .62), 'hip'); m.bone('top', (0, 0, .95), 'mid'); m.bone('kepala', (0, .1, 1.24), 'top'); m.bone('baling', (0, -.02, H), 'kepala')
def tiang(p):
    a = sm((p.z - .42) / .4); b = sm((p.z - .8) / .3)
    return {'hip': 1 - a, 'mid': a * (1 - b), 'top': a * b}
# kaki bundar + panel tiga tombol
m.lathe([(0, .2), (.3, .2), (.4, .235), (.42, .28), (.39, .33), (.25, .375), (.13, .42), (.1, .5), (0, .5)], lambda p, n: mix(KREM, mix(TUA, BIRU, sm((p.z - .2) / .14)), sm(abs(p.z - .275) / .012 - .6)), seg=64, bones='hip', var=.04)
m.box((.3, .1, .13), KREM, at=(0, -.27, .4), rot=(-.55, 0, 0), bevel=.03, cell=.1, bones='hip', var=.03)
for i, c in enumerate(('#d9583f', '#e8b54a', '#7fae5a')): m.ball((.032, .026, .032), c, at=(-.09 + i * .09, -.325, .425), bones='hip', seg=14, ring=10, var=.02)
# tiang dan sabuk
m.lathe([(.062, .42), (.055, .5), (.05, .95), (.062, 1.0), (.07, 1.06), (.05, 1.12), (.05, 1.26)], lambda p, n: mix(LOGAM, KREM, .5 + .5 * sin(p.z * 9)), seg=24, weight=tiang, sub=6, var=.03)
m.lathe([(.075, .72), (.1, .74), (.1, .8), (.075, .82)], TUA, seg=24, bones='mid')
# rumah motor di belakang kepala
m.ball((.19, .24, .19), lambda p, n: mix(TUA, BIRU, sm((p.z - H + .15) / .25)), at=(0, .2, H), bones='kepala', seg=32, ring=20, power=.85, var=.04)
m.ball((.05, .04, .05), KREM, at=(0, .44, H), bones='kepala', seg=16, ring=10)
m.tube([(0, .1, 1.2), (0, .14, 1.3), (0, .18, 1.38)], [.075, .08, .085], TUA, bones='kepala', seg=14)
# sangkar: dua cincin dan kawat melengkung depan-belakang
R = .45
def cincin(r, y, t, c): m.tube([(r * cos(i / 24 * 2 * pi), y, H + r * sin(i / 24 * 2 * pi)) for i in range(25)], [t] * 25, c, bones='kepala', seg=8, sub=2, cap=False, var=.02)
cincin(R, .03, .03, BIRU); cincin(R * .99, -.03, .018, KREM); cincin(R * .66, -.165, .009, LOGAM); cincin(R * .66, .15, .009, LOGAM)
for i in range(18):
    a = i / 18 * 2 * pi; c, s = cos(a), sin(a)
    m.tube([(r * c, y, H + r * s) for r, y in ((R, -.02), (R * .85, -.12), (R * .6, -.18), (.1, -.21))], [.0085] * 4, KREM, bones='kepala', seg=5, sub=3, cap=False, var=.02)
    m.tube([(r * c, y, H + r * s) for r, y in ((R, .04), (R * .85, .12), (R * .6, .165), (.16, .18))], [.0085] * 4, LOGAM, bones='kepala', seg=5, sub=3, cap=False, var=.02)
# baling-baling: tiga daun lebar yang terpuntir
for k in range(3):
    a = k / 3 * 2 * pi + .5; v = []; f = []; nu, nv = 12, 10
    for side in (-1, 1):
        for j in range(nv + 1):
            for i in range(nu + 1):
                r = .06 + .32 * j / nv; w = (.3 + .62 * sm(j / nv * 1.5)) * math.sqrt(max(0, 1 - max(0, (j / nv - .8) / .2) ** 2 * .75)); t = a + (i / nu - .5) * w * 1.35
                v.append((r * cos(t), -.02 + (i / nu - .5) * .11 + side * .007, H + r * sin(t)))
    n = (nu + 1) * (nv + 1)
    for s in (0, 1):
        for j in range(nv):
            for i in range(nu):
                q = s * n + j * (nu + 1) + i; g = (q, q + 1, q + nu + 2, q + nu + 1); f.append(g if s else g[::-1])
    ring = [j * (nu + 1) for j in range(nv + 1)] + [nv * (nu + 1) + i for i in range(1, nu + 1)] + [j * (nu + 1) + nu for j in range(nv - 1, -1, -1)]
    for x, y in zip(ring, ring[1:]): f.append((x, y, y + n, x + n))
    m.add(v, f, lambda p, nn: mix('#e9b56a', '#f1d9a4', sm((p - Vector((0, 0, H))).length / .34)), bones='baling', var=.04)
m.ball((.09, .06, .09), TUA, at=(0, -.03, H), bones='baling', seg=20, ring=12)
# wajah di sangkar depan; tutup poros menjadi hidung
m.ball((.085, .055, .085), lambda p, n: mix('#c8553d', '#e8795a', sm((p.z - H + .05) / .09)), at=(0, -.225, H - .02), bones='kepala', seg=24, ring=14, var=.02)
for s, n in ((1, 'L'), (-1, 'R')):
    eye(m, n, 'kepala', (s * .165, -.215, H + .1), .118, '#3f7f86', BIRU, tilt=s * .25, open=-.72)
    m.bone('brow' + n, (s * .17, -.29, H + .27), 'kepala'); m.tube([(s * .07, -.29, H + .262), (s * .17, -.3, H + .295), (s * .27, -.255, H + .262)], [.015, .026, .013], '#3c6468', bones='brow' + n, seg=8)
m.bone('mouth', (0, -.23, H - .18), 'kepala'); m.tube([(-.12, -.205, H - .15), (-.05, -.228, H - .195), (.05, -.228, H - .195), (.12, -.205, H - .15)], [.012, .019, .019, .012], '#7a3527', bones='mouth', seg=8)
# tangan dan kaki
for s, n in ((1, 'L'), (-1, 'R')):
    arm = [(s * .05, -.01, .98), (s * .24, -.05, .84), (s * .34, -.17, .66)]
    b = m.chain('arm' + n, arm, 'top'); m.tube(arm, [.045, .04, .045], BIRU, bones=b, seg=12)
    m.ball((.092, .092, .092), KREM, at=(s * .35, -.2, .62), bones=b[-1]); m.ball((.04, .045, .06), KREM, at=(s * .28, -.25, .655), rot=(.5, 0, -s * .5), bones=b[-1], seg=14, ring=10)
    leg = [(s * .17, 0, .27), (s * .18, -.02, .18), (s * .18, 0, .08)]
    b = m.chain('leg' + n, leg, 'root'); m.tube(leg, [.075, .07, .07], TUA, bones=b, seg=14)
    m.ball((.12, .185, .095), lambda p, nn: mix('#35474a', mix('#3f7f86', '#6fb0ae', sm(p.z / .1)), sm((p.z + .05) / .02)), at=(s * .19, -.05, .082), power=.82, bones=b[-1])
# ekor kabel dan colokan
kab = [(0, .36, .27), (.05, .55, .17), (-.04, .74, .12), (.06, .92, .16), (.03, 1.08, .24)]
b = m.chain('kabel', kab, 'hip'); m.tube(kab, [.034, .031, .03, .03, .034], TUA, bones=b, seg=10)
m.box((.13, .12, .11), KREM, at=(.025, 1.12, .27), rot=(.45, 0, 0), bevel=.03, cell=.1, bones=b[-1], var=.03)
for s in (-1, 1): m.tube([(.025 + s * .035, 1.17, .295), (.025 + s * .035, 1.26, .34)], [.013, .011], '#d9b45a', bones=b[-1], seg=8)
# pita di puncak sangkar, berkibar mengikuti angin
pita = [(-.1, .03, H + .47), (-.13, .16, H + .5), (-.1, .31, H + .47), (-.14, .47, H + .49)]
b = m.chain('pita', pita, 'kepala'); m.tube(pita, [.045, .05, .045, .03], lambda p, n: mix('#d9583f', '#f0a05a', .5 + .5 * sin(p.y * 40)), bones=b, seg=10, flat=.22)
m.ball((.05, .045, .04), '#d9583f', at=(-.1, .03, H + .47), bones='kepala', seg=14, ring=10)
m.finish(dist=.35)
