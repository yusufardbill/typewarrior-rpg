# Pulen: rice cooker tua. Badan bulat lebar krem bermotif bunga pudar, tutup kubah berengsel di belakang, sarung tangan dapur, centong di punggung.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye
sin, cos, pi = math.sin, math.cos, math.pi
KREM, TUA, EMAS, BATA, KAYU = '#f4e6c8', '#d9c19a', '#cf9f52', '#c4614a', '#b98a52'
SAMBUNG = 1.12   # tinggi sambungan badan dan tutup

m = Model('pulen')
m.bone('root', (0, 0, 0)); m.bone('hip', (0, 0, .3), 'root'); m.bone('mid', (0, 0, .7), 'hip'); m.bone('tutup', (0, .68, SAMBUNG), 'mid')
def lentur(p): a = sm((p.z - .4) / .45); return {'hip': 1 - a, 'mid': a}
# bunga pudar: (sudut, tinggi, ukuran, warna)
BUNGA = [(-28, .56, .15, '#d98a78'), (6, .84, .13, '#e0a65c'), (30, .5, .12, '#d98a78'), (62, .72, .14, '#d98a78'), (96, .5, .15, '#e0a65c'), (128, .7, .12, '#d98a78'), (158, .5, .13, '#e0a65c'), (184, .82, .14, '#d98a78'), (206, .54, .15, '#e0a65c')]
def cat(p, n):
    a = math.degrees(math.atan2(p.y, p.x)); c = mix(TUA, KREM, sm((p.z - .24) / .4))
    for A, z, r, w in BUNGA:
        d = (a - A + 180) % 360 - 180; u, v = math.radians(d) * .72, p.z - z; q = math.hypot(u, v)
        if q > r * 2: continue
        t = math.atan2(v, u); lebar = r * (.62 + .38 * abs(cos(t * 2.5 + A)))
        for k in (-1, 1):                                                            # dua daun di bawah bunga
            du, dv = u - k * r * 1.1, v + r * .85; daun = (du * k + dv) / 1.4, (dv - du * k) / 1.4
            c = mix(c, '#93a878', .8 * (1 - sm((math.hypot(daun[0] / 1.7, daun[1] / .75) - r * .3) / .015)))
        c = mix(c, w, .82 * (1 - sm((q - lebar) / .014))); c = mix(c, '#f6d98a', 1 - sm((q - r * .24) / .012))
    if .29 < p.z < .345: c = mix(c, BATA, .75)
    return c
m.lathe([(0, .22), (.42, .22), (.57, .25), (.665, .36), (.725, .55), (.74, .75), (.725, .95), (.69, 1.07), (.665, SAMBUNG), (.6, SAMBUNG), (.57, 1.06), (.54, .96), (.3, .93), (0, .93)], cat, seg=150, weight=lentur, sub=10, var=.035)
m.lathe([(.675, 1.075), (.71, 1.085), (.71, 1.115), (.675, 1.125)], EMAS, seg=56, weight=lentur, sub=3)
# nasi di dalam panci
def butir(p, n): return mix('#e9dcbc', '#fffdf4', sm(.5 + 1.4 * noise.noise(p * 17)))
m.ball((.53, .53, .17), butir, at=(0, 0, .97), seg=44, ring=18, cut=.02, bones='mid', wob=.05, var=.02)
# tutup kubah, gagang, lubang uap, dan pengunci
def kubah(p, n):
    c = mix(TUA, '#fbf0d6', sm((p.z - SAMBUNG) / .2)); a = math.atan2(p.y, p.x); return mix(c, BATA, .7 * (1 - sm((abs(p.z - 1.225) - .012) / .012)))
m.lathe([(.55, SAMBUNG + .012), (.69, SAMBUNG + .012), (.705, SAMBUNG + .05), (.66, 1.22), (.53, 1.34), (.32, 1.425), (0, 1.455)], kubah, seg=80, bones='tutup', sub=7, var=.035)
m.lathe([(0, SAMBUNG + .02), (.3, SAMBUNG + .03), (.56, SAMBUNG + .012)], '#a9a08c', seg=40, bones='tutup')
m.tube([(-.2, 0, 1.42), (-.17, 0, 1.53), (0, 0, 1.575), (.17, 0, 1.53), (.2, 0, 1.42)], [.05, .048, .055, .048, .05], lambda p, n: mix('#8e4636', BATA, sm((p.z - 1.42) / .12)), bones='tutup', seg=14)
m.lathe([(.075, 1.385), (.08, 1.43), (.062, 1.455), (.04, 1.45), (.035, 1.42)], EMAS, at=(0, .27, 0), seg=22, bones='tutup')
m.box((.17, .07, .1), EMAS, at=(0, -.695, 1.17), rot=(.12, 0, 0), bevel=.025, cell=.1, bones='tutup', var=.03)
m.box((.3, .1, .1), '#8e4636', at=(0, .69, SAMBUNG), bevel=.03, cell=.1, bones='mid', var=.03)
# wajah
def muka(x, z, d=0): r = .74 - .06 * ((z - .75) / .3) ** 2 + d; return -math.sqrt(r * r - x * x)
for s, n in ((1, 'L'), (-1, 'R')):
    eye(m, n, 'mid', (s * .225, muka(.225, .84, -.03), .84), .128, '#6e4a2c', '#e9d3a6', tilt=s * .3, open=-.55)
    m.ball((.1, .03, .058), '#ec9a80', at=(s * .4, muka(.4, .655, -.008), .655), rot=(0, 0, s * .58), bones='mid', var=.02)
    m.bone('brow' + n, (s * .23, muka(.23, 1.02, .02), 1.02), 'mid')
    m.tube([(s * .12, muka(.12, 1.01, .02), 1.012), (s * .23, muka(.23, 1.03, .025), 1.038), (s * .34, muka(.34, 1.0, .02), 1.0)], [.016, .027, .014], '#7a4a34', bones='brow' + n, seg=8)
m.bone('mouth', (0, muka(0, .66), .66), 'mid')
m.tube([(-.085, muka(.085, .675, .004), .68), (-.035, muka(.035, .65, .006), .65), (.035, muka(.035, .65, .006), .65), (.085, muka(.085, .675, .004), .68)], [.012, .018, .018, .012], '#6b3024', bones='mouth', seg=8)
# tuas masak di perut
m.box((.2, .05, .13), '#e6d2a4', at=(0, muka(0, .43, -.03), .44), rot=(-.22, 0, 0), bevel=.03, cell=.08, bones='hip', var=.03)
m.box((.1, .06, .035), BATA, at=(0, muka(0, .43, .005), .43), rot=(-.22, 0, 0), bevel=.014, cell=.06, bones='hip', var=.02)
# tiga lampu Matang di belakang tutup, supaya tidak tertutup kartu saat duel (cahayanya ditambahkan game)
for A in (66, 90, 114):
    a = math.radians(A)
    m.ball((.074, .074, .074), '#8e6a3a', at=(cos(a) * .6, sin(a) * .6, 1.285), bones='tutup', seg=18, ring=12, var=.02)
    m.ball((.052, .052, .052), '#5f4a2c', at=(cos(a) * .628, sin(a) * .628, 1.315), bones='tutup', seg=14, ring=10, var=.02)
# centong: satu terselip di punggung (tulang 'selip'), satu lagi di tangan (tulang 'genggam'); game menampilkan salah satunya
def centong(o, arah, tulang, tegak):
    """o: pangkal gagang. arah: sumbu panjang. tegak: normal daun."""
    d = Vector(arah).normalized(); w = Vector(tegak).normalized(); s = d.cross(w); M = Matrix((s, w, d)).transposed()
    m.tube([Vector(o) + d * t for t in (0, .16, .32, .46)], [.034, .03, .03, .04], lambda p, n: mix(KAYU, '#d8ae74', .5 + .5 * sin((p - Vector(o)).dot(d) * 30)), bones=tulang, seg=12)
    m.ball((.135, .034, .2), lambda p, n: mix('#c99a5e', '#ecd09a', sm(p.z / .3 + .5)), at=Vector(o) + d * .62, rot=M.to_euler(), bones=tulang, seg=24, ring=16, power=.86, var=.03)
P0 = (.44, .64, .5); m.bone('selip', (.42, .62, .8), 'mid'); centong(P0, (.05, -.02, 1), 'selip', (.55, .83, 0))
m.tube([(.24, .74, .72), (.42, .7, .73), (.6, .52, .72)], [.03, .036, .03], '#8e4636', bones='mid', seg=10, flat=1.5)
# tangan bersarung tangan dapur, kaki pendek bersandal
for s, n in ((1, 'L'), (-1, 'R')):
    arm = [(s * .69, -.08, .78), (s * .86, -.12, .62), (s * .92, -.24, .46)]
    b = m.chain('arm' + n, arm, 'mid'); m.tube(arm, [.066, .06, .064], TUA, bones=b, seg=12)
    m.lathe([(.085, 0), (.1, .02), (.1, .06), (.085, .08)], '#f3e3c3', at=(s * .905, -.2, .47), rot=(.7, 0, 0), seg=20, bones=b[-1])
    m.ball((.115, .12, .135), lambda p, nn: mix('#a94c3a', '#d4745a', sm(p.z / .2 + .5)), at=(s * .93, -.3, .38), rot=(.5, 0, 0), bones=b[-1])
    m.ball((.05, .055, .08), '#cb6a52', at=(s * .83, -.35, .43), rot=(.5, 0, -s * .6), bones=b[-1], seg=14, ring=10)
    leg = [(s * .3, 0, .3), (s * .31, -.02, .19), (s * .31, 0, .08)]
    b = m.chain('leg' + n, leg, 'root'); m.tube(leg, [.12, .105, .1], TUA, bones=b, seg=14)
    m.ball((.155, .225, .09), lambda p, nn: mix('#4c5a3e', mix('#74875a', '#9aae78', sm(p.z / .08)), sm((p.z + .05) / .02)), at=(s * .32, -.06, .08), power=.82, bones=b[-1])
m.bone('genggam', (-.93, -.3, .4), 'armR1'); centong((-.93, -.24, .4), (0, -1, .12), 'genggam', (0, .12, 1))
m.finish(dist=.5, ground=True)
