"""Kerangka ruangan panjang untuk Level 4 dan 5: aula, zona rintangan berlubang, lorong, arena boss. Utara = +Y Blender = -z three.
Batas z di game: selatan 13, gerbang 0, lubang -1.2..-12.4, gerbang -13, gerbang -26, ujung -40."""
from kit import *
import random
W, S, N, G, PIT, H = 8.0, -13.0, 40.0, (0.0, 13.0, 26.0), (1.2, 12.4), 6.6

class Ruangan(Model):
    def __init__(self, nama, benih, ubin, dinding, bawah, lis, gelap, liar=0):
        super().__init__(nama); self.R = R = random.Random(benih); self.col = []; self.gelap = gelap; self.liar = liar; self.dinding, self.bawah, self.lis = dinding, bawah, lis
        sd = self.sd
        for y0, y1 in ((S, PIT[0]), (PIT[1], N)):
            y = y0
            while y < y1 - .05:
                h = min(2.0, y1 - y); x = -W
                while x < W - .05: self.box((1.95, h - .05, .3), ubin(R), at=(x + 1, y + h / 2, -.15 + R.uniform(-.015, .012)), rot=(R.uniform(-.007, .007) * (1 + liar), R.uniform(-.007, .007) * (1 + liar), R.uniform(-.03, .03) * liar), bevel=.05 + .05 * liar, cell=.8, seed=sd(), var=.08, wob=.03 * liar); x += 2
                y += h
            self.box((W * 2, y1 - y0, .1), gelap, at=(0, (y0 + y1) / 2, -.36), cell=5)
        self.box((W * 2, PIT[1] - PIT[0], .1), gelap, at=(0, sum(PIT) / 2, -4.6), cell=2)          # dasar lubang
        for s in (-1, 1):
            for i in range(6): self.box((.5, 1.9, 4.5), ubin(R), at=(s * 8.15, PIT[0] + .9 + i * 1.9, -2.35), bevel=.06, cell=1.2, seed=sd(), var=.08, wob=.03 * liar)
        for y, r in ((PIT[0], 0), (PIT[1], math.pi)):
            for i in range(8): self.box((1.96, .4, 4.3), ubin(R), at=(-7 + i * 2, y + (-.2 if r == 0 else .2), -2.45), bevel=.06, cell=1.1, seed=sd(), var=.08, wob=.03 * liar)
        self.wall(-W, (S + N) / 2, N - S, math.pi / 2); self.wall(W, (S + N) / 2, N - S, -math.pi / 2); self.wall(0, S, W * 2, math.pi)
        for s in (-1, 1): self.wall(s * 5.1, N, 5.8, 0)
        self.wall(0, N, 4.4, 0, 4.3); self.box((5.4, .2, 5), '#0c0b12', at=(0, N + 2.2, 2.2), cell=3); self.box((4.6, 2.4, .2), ubin(R), at=(0, N + 1.1, -.12), cell=.8)
        for g in G:
            for s in (-1, 1): self.wall(s * 5.0, g - .3, 6.0, 0); self.wall(s * 5.0, g + .3, 6.0, math.pi); self.solid(s * 5.05, g, 6.1, 1.0)
            self.wall(0, g - .3, 4.4, 0, 4.9); self.wall(0, g + .3, 4.4, math.pi, 4.9)
    def sd(self): return self.R.uniform(0, 40)
    def solid(self, x, y, w, d): self.col.append(dict(minX=round(x - w / 2, 2), maxX=round(x + w / 2, 2), minZ=round(-y - d / 2, 2), maxZ=round(-y + d / 2, 2)))
    def wall(self, cx, cy, length, rot, y0=0):
        R, l = self.R, self.liar; Rm = Euler((0, 0, rot)).to_matrix(); f = lambda x, y, z: Vector((cx, cy, 0)) + Rm @ Vector((x, y, z)); z = y0
        self.box((length, .2, H - y0), self.gelap, at=f(0, .32, (H + y0) / 2), rot=(0, 0, rot), cell=3)
        if y0 < 1:
            n = max(1, round(length / 2)); L = length / n
            for i in range(n): self.box((L - .03, .36, 1.5), self.bawah(R), at=f(-length / 2 + L * (i + .5), .04, .75), rot=(0, 0, rot), bevel=.06 + .1 * l, cell=.7, seed=self.sd(), var=.07, wob=.02 + .07 * l)
            if self.lis: self.box((length, .12, .14), self.lis, at=f(0, -.15, 1.56), rot=(0, 0, rot), bevel=.03, cell=1)
            z = 1.6
        while z < H - .05:
            h = min(.84, H - z); x = -length / 2 - R.uniform(0, .9)
            while x < length / 2:
                q = R.uniform(1.5, 2.1); a, b = max(x, -length / 2), min(x + q, length / 2)
                if b - a > .2: self.box((b - a - .05, .38, h - .05), self.dinding(R), at=f((a + b) / 2, .1 + R.uniform(-.04, .04) * (1 + 2 * l), z + h / 2), rot=(0, 0, rot), bevel=.05 + .13 * l, cell=1, seed=self.sd(), var=.08, wob=.06 * l)
                x += q
            z += h
    def simpan(self, **k):
        import json
        self.finish(**k); json.dump(dict(south=-S, north=-N, colliders=self.col), open(os.path.join(PUBLIK, self.name + '.json'), 'w'))
