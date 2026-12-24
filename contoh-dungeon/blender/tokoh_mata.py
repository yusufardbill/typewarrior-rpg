from kit import *

def eye(m, name, parent, at, r, iris, skin, tilt=0, lid=1.12, open=-.35):
    """Bola mata + pupil (tulang sendiri, bisa melirik) + kelopak (tulang sendiri, bisa berkedip)."""
    x, y, z = at
    m.ball((r, r * .72, r * 1.12), '#fffaf0', at=at, bones=parent, var=.01)
    m.bone('pupil' + name, at, parent); m.bone('lid' + name, at, parent)
    m.ball((r * .56, r * .2, r * .68), lambda p, n: mix('#1c1210', iris, sm((-p.z / r) * .9 + .2)), at=(x, y - r * .62, z), bones='pupil' + name, var=0)
    m.ball((r * .19, r * .1, r * .21), '#ffffff', at=(x + r * .2, y - r * .82, z + r * .28), bones='pupil' + name, var=0, seg=12, ring=8)
    m.ball((r * .09, r * .06, r * .1), '#fff1dc', at=(x - r * .22, y - r * .82, z - r * .24), bones='pupil' + name, var=0, seg=10, ring=6)
    # Kelopak: setengah bola, posisi buka = terputar ke belakang
    m.ball((r * lid, r * .72 * lid + .012, r * 1.12 * lid), skin, at=at, rot=(open, 0, tilt), cut=.12, bones='lid' + name, var=.02)
