"""Boss Level 2: Sporge, gumpalan spons berlumut dengan jamur menyala. Tinggi sekitar 2,6 m."""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from tokoh_mata import eye
R = random.Random(5); sd = lambda: R.uniform(0, 40)
PORI = []
while len(PORI) < 46:
    a, b = R.uniform(0, math.tau), R.uniform(-.75, .7); c = math.sqrt(1 - b * b); d = Vector((math.cos(a) * c, math.sin(a) * c, b))
    muka = d.y < -.45 and abs(d.x) < .62 and -.35 < d.z < .55
    if not muka and all((d - q).length > .3 for q, _ in PORI): PORI.append((d, R.uniform(.07, .14)))
    if R.random() < .002: break
S = Vector((1.12, .92, 1.12)); C = Vector((0, 0, 1.25))
def lubang(p):
    d = Vector((p.x / S.x, p.y / S.y, p.z / S.z)).normalized(); return max(sm((r - (d - q).length) / r * 1.6) for q, r in PORI)
def kulit(p, n):
    s = noise.noise(p * 1.1 + Vector((3, 1, 4))); c = mix('#a8604f', '#eda489', sm(p.z / 2.2 + .55 + s * .4)); c = mix(c, '#7f9350', .75 * sm((-.45 - p.z + s * .5) / .4)); return mix(c, '#4b2436', .88 * lubang(p))

m = Model('sporge'); m.bone('root', (0, 0, 0)); m.bone('body', (0, 0, .35), 'root'); m.bone('top', (0, .05, 1.75), 'body'); m.bone('jaw', (0, -.8, .98), 'body')
def bobot(p): t = sm((p.z - .25) / .7); return {'body': 1 - t, 'top': t} if t > .001 else {'body': 1.0}
b = m.ball(S, kulit, weight=bobot, seg=88, ring=54, power=.86, seed=3, wob=.05, var=.06)
# pori benar-benar cekung, bawah lebih lebar, lalu dipindah ke tempatnya
for v in b.data.vertices:
    p = v.co.copy(); k = lubang(p); v.co -= p.normalized() * .1 * k; w = 1 + .16 * sm((-p.z + .1) / 1.0); v.co.x *= w; v.co.y *= w; v.co += C
b.data.update()
# sabut hijau di kepala, seperti rambut kusut
sabut = lambda p, n: mix('#2f5a3d', '#7fae5b', sm(n.z * .5 + .4 + .7 * noise.noise(p * 6)))
m.ball((1.04, .88, .42), sabut, at=(0, .06, 2.08), power=.9, cut=-.35, bones='top', seg=56, ring=22, wob=.1, seed=7)
for i in range(22):
    a = i * math.tau / 22 + R.uniform(-.1, .1); x, y = math.cos(a) * .98, math.sin(a) * .82 + .06; L = R.uniform(.2, .42)
    m.tube([(x * .9, y * .9, 2.12), (x * 1.08, y * 1.08, 2.02), (x * 1.13, y * 1.13, 2.02 - L)], [.09, .075, .02], sabut, bones='top', seg=7, sub=3, seed=sd())
# jamur: batang + payung menyala, masing-masing tulang sendiri
for i, (x, y, s, c) in enumerate(((-.42, -.1, 1.25, '#4fc7b4'), (.3, .22, .95, '#6fd6a8'), (.62, -.2, .62, '#4fc7b4'))):
    n = m.bone(f'jamur{i}', (x, y, 2.36), 'top'); z = 2.36
    m.lathe([(.13 * s, -.1), (.09 * s, .2 * s), (.1 * s, .5 * s)], '#e6efcf', at=(x, y, z), bones=n, seg=14, sub=3)
    m.ball((.4 * s, .4 * s, .3 * s), lambda p, q, s=s, c=c: mix(c, '#f2fce0', 1 if noise.noise(p * 6 / s) > .28 else sm(-q.z * 1.4)), at=(x, y, z + .42 * s), cut=-.08, bones=n, seg=26, ring=12, seed=sd())
# muka: mata tidak sama besar, alis lumut, mulut miring
eye(m, 'L', 'body', (.36, -.86, 1.62), .27, '#4a7d3a', '#c47a66', tilt=.12, open=-.7)
eye(m, 'R', 'body', (-.34, -.88, 1.56), .22, '#4a7d3a', '#c47a66', tilt=-.16, open=-.6)
for s, n, z, r in ((1, 'L', 1.98, .13), (-1, 'R', 1.86, .1)):
    q = m.bone('alis' + n, (s * .35, -.98, z), 'body'); m.tube([(s * .08, -1.0, z - .06), (s * .35, -1.08, z + .05), (s * .62, -.96, z - .01)], [r * .7, r, r * .35], sabut, bones=q, seg=10, sub=5, seed=sd())
m.ball((.42, .1, .15), '#3a1526', at=(.02, -.98, 1.05), rot=(-.08, .1, 0), bones='body', seg=30, ring=14, var=.02)
m.ball((.26, .08, .07), '#d9677a', at=(.04, -1.03, .985), bones='jaw', seg=20, ring=10)
m.tube([(-.42, -.98, 1.0), (-.2, -1.05, .885), (.05, -1.07, .86), (.28, -1.04, .9), (.46, -.96, 1.04)], [.05, .075, .08, .075, .05], lambda p, n: mix('#a8604f', '#e39a80', sm(n.z + .4)), bones='jaw', seg=12, sub=6)
for x, h in ((-.18, .12), (.2, .09)): m.ball((.055, .04, h), '#fff3d8', at=(x, -1.07, .97), bones='jaw', seg=10, ring=8, var=.01)
# lengan pendek gemuk dan kaki
for s, n in ((1, 'L'), (-1, 'R')):
    P = [(s * 1.05, -.1, 1.25), (s * 1.42, -.22, .98), (s * 1.55, -.42, .66)]
    m.tube(P, [.24, .22, .27], lambda p, q: mix(kulit(p - C, q), '#7f9350', .35), bones=m.chain('arm' + n, P, 'body'), seg=18, sub=6, seed=sd(), wob=.03)
    for j in range(3): m.ball((.11, .13, .1), '#dc917a', at=(s * (1.45 + j * .1), -.6 + abs(j - 1) * .04, .5 + (j == 1) * -.03), bones=f'arm{n}1', seg=12, ring=8)
    f = m.bone('foot' + n, (s * .5, -.1, .22), 'root'); m.ball((.4, .52, .22), lambda p, q: mix('#55683a', '#94a85c', sm(q.z * .7 + .3)), at=(s * .52, -.2, .17), bones=f, power=.9, seg=24, ring=14, seed=sd(), wob=.03)
m.finish(ao=.8, dist=.7, tint='#4a2438')
