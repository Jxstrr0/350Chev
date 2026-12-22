#!/usr/bin/env python3
"""The wheels: one slice of each style (a spoke, its share of the hub and of the rim), which the game repeats round the wheel.
Everything is in rim radii: 1 = the bead seat, y = 0 the outer lip, y down = into the wheel. The lip, the barrel, the tyre and the
nuts are turned in code (sc_wheel2, src/vis/car-wheels.js), so any size of rim comes out of one file.

  python3.11 tools/cars/wheels.py                  # writes models/car-wheels.glb"""
from carlib import *
from carlib import _grid, _chains, _thin, _corners, _shade

L = lambda *p: curve(*p)


def spoke(x, y, z, half, top, thick, r=.018, crown=0.0, z0=None):
    """A bar along the radius: half width, face height and thickness all by radius."""
    q = abs(z - (z0(x) if z0 else 0))
    yy = top(x) - crown * (q / np.maximum(half(x), .02)) ** 2
    return np.maximum(rint(rint(q - half(x), y - yy, r), yy - thick(x) - y, .006), .12 - x)


def dish(x, y, z, top, thick):
    r = np.sqrt(x * x + z * z)
    return np.maximum(np.maximum(y - top(r), top(r) - thick - y) * .85, r - .97)


def hub(x, y, z, R, y0, h=.22, r=.03):
    q = np.sqrt(x * x + z * z)
    return rint(q - R, abs(y - y0 + h / 2) - h / 2, r)


def ring(x, y, z, a=.90, y0=-.06, h=.16):
    q = np.sqrt(x * x + z * z)
    return rint(abs(q - (a + .5) ) - .5, abs(y - y0 + h / 2) - h / 2, .02)


def star(x, y, z):                                    # five fat tapered spokes
    s = spoke(x, y, z, L((.2, .235), (.45, .175), (.8, .125), (1, .16)), L((.2, -.16), (.5, -.115), (.85, -.10), (1, -.12)), L((.2, .2), (1, .14)), .035, .02)
    d = union(union(s, hub(x, y, z, .36, -.15), k=.05), ring(x, y, z, .90, -.09), k=.05)
    d = cut(d, hub(x, y, z, .17, .1, .27), k=.012)
    return union(d, hub(x, y, z, .145, -.135, .1, .02), k=.004)


def weld(x, y, z):                                    # drag race: five pairs of thin spokes
    s = spoke(x, y, abs(z), L((.2, .05), (.9, .036), (1, .06)), L((.2, -.20), (.55, -.16), (.9, -.12), (1, -.12)), L((.2, .16), (1, .10)), .014, .0, L((.2, .115), (.55, .13), (.95, .20)))
    d = union(union(s, hub(x, y, z, .33, -.18), k=.03), ring(x, y, z, .91, -.09), k=.03)
    d = cut(d, cyl(x, y, z, "y", (.25, 0), .038, -.3, 0), k=.008)
    return union(d, hub(x, y, z, .15, -.10, .12, .03), k=.012)


def bead(x, y, z):                                    # a spun centre with a round hole a slice, behind the bead lock ring
    d = dish(x, y, z, L((0, -.42), (.30, -.42), (.38, -.36), (.52, -.30), (.74, -.28), (.86, -.18), (.97, -.10)), .035)
    d = cut(d, cyl(x, y, z, "y", (.62, 0), .115, -.9, .2), k=.02)
    d = cut(d, cyl(x, y, z, "y", (.405, 0), .030, -.9, .2) if False else x * 0 + 9, k=.004)
    return union(d, hub(x, y, z, .20, -.30, .2, .03), k=.03)


def wire(x, y, z):                                    # the spindle wheel on a rail's nose
    d = capsule(x, y, z, (.20, -.14, .0), (.95, -.20, .0), .026, .017)
    d = union(d, capsule(x, y, z, (.20, -.34, .0), (.95, -.22, .0), .020, .014), k=.008)
    return union(union(d, hub(x, y, z, .24, -.10, .28), k=.02), ring(x, y, z, .92, -.14, .12), k=.02)


def road(x, y, z):                                    # ten slim spokes, deep in the middle
    s = spoke(x, y, z, L((.2, .070), (.5, .042), (.85, .038), (1, .07)), L((.2, -.36), (.45, -.27), (.75, -.13), (.92, -.05), (1, -.05)), L((.2, .12), (1, .14)), .014, .008)
    d = union(union(s, hub(x, y, z, .29, -.33), k=.04), ring(x, y, z, .93, -.05), k=.03)
    d = cut(d, hub(x, y, z, .125, .1, .45), k=.01)
    return union(d, hub(x, y, z, .11, -.33, .1, .015), k=.004)


def steel(x, y, z):                                   # stock car: pressed steel, an oval slot a slice
    d = dish(x, y, z, L((0, -.40), (.32, -.40), (.40, -.36), (.50, -.24), (.60, -.20), (.70, -.23), (.86, -.34), (.97, -.36)), .035)
    d = cut(d, rint(abs(np.sqrt(x * x + z * z) - .77) - .055, abs(z) - .13, .05), k=.012)
    return union(d, hub(x, y, z, .18, -.33, .12, .03), k=.02)


def truck(x, y, z):                                   # eight broad spokes with pockets between
    s = spoke(x, y, z, L((.2, .17), (.5, .15), (.8, .16), (1, .24)), L((.2, -.14), (.55, -.09), (.85, -.07), (1, -.08)), L((.2, .2), (1, .16)), .03, .012)
    s = cut(s, rint(rint(.50 - x, x - .80, .03), rint(abs(z) - .052, -y - .125, .02), .02), k=.01)
    d = union(union(s, hub(x, y, z, .50, -.13), k=.03), ring(x, y, z, .88, -.06), k=.04)
    return union(d, hub(x, y, z, .24, -.02, .2, .03), k=.02)


def rally(x, y, z):                                   # eight flat slabs
    s = spoke(x, y, z, L((.2, .115), (.6, .088), (.85, .085), (1, .15)), L((.2, -.10), (1, -.085)), L((.2, .18), (1, .12)), .022, .0)
    d = union(union(s, hub(x, y, z, .38, -.10), k=.05), ring(x, y, z, .89, -.07), k=.05)
    return union(cut(d, hub(x, y, z, .15, .1, .24), k=.01), hub(x, y, z, .13, -.11, .1, .02), k=.004)


# style: (how many round, corners budget, the height of the face the nuts sit on, how far out they sit)
STYLES = {star: (5, 430, -.15, .265), weld: (5, 460, -.18, .0), bead: (8, 200, -.42, .285), wire: (12, 150, -.10, .0), road: (10, 190, -.33, .21),
          steel: (8, 230, -.40, .26), truck: (8, 230, -.13, .36), rally: (8, 200, -.10, .265)}


def one(fn):
    n, tris, y0, rn = STYLES[fn]; w = np.pi / n
    f = lambda x, y, z: np.maximum(np.maximum(fn(x, y, z), abs(z) * np.cos(w) - x * np.sin(w) - .002), np.sqrt(x * x + z * z) - .965)
    g = lambda x, y, z: fn(x, y, z)                    # the shading comes from the whole wheel, so slices join without a line
    v, t = _grid(f, (-.02, .98, -.62, .06, -np.sin(w) - .02, np.sin(w) + .02), .0125)
    t, l, lock = _chains(v, t, np.zeros(len(t), int), .001)
    v, t, _ = _thin(v, t, l, lock, tris * 1.7)
    m = v[t].mean(1); q = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-12)
    r = np.hypot(m[:, 0], m[:, 2])
    cap = abs(abs(m[:, 2]) * np.cos(w) - m[:, 0] * np.sin(w)) < .008
    keep = ~(cap & (abs(abs(q[:, 2]) * np.cos(w)) > .75 * np.cos(w) ** 2)) & (q[:, 1] > -.6) & (r < .955)   # the cut faces, the backs and what the lip hides
    t = t[keep]; nn = _corners(g, v, t, 40).reshape(-1, 3); p = v[t].reshape(-1, 3)
    return fn.__name__, p, nn, np.clip(_shade(lambda x, y, z: g(x, y, z), p * 1.0, nn) * .8 + np.clip(-.06 - p[:, 1], 0, .4) * .8, 0, 1)


if __name__ == "__main__":
    import multiprocessing as mp
    with mp.Pool(3) as pool:
        out = pool.map(one, list(STYLES), 1)
    meta = {f.__name__: dict(n=s[0], y=s[2], r=s[3]) for f, s in STYLES.items()}
    pack(dict(name="wheels", dense=0, pieces=out, decals=[], rows=[], meta=meta), os.path.join(ROOT, "models", "car-wheels.glb"))
