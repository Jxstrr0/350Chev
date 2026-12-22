"""Shared kit for the car bodies (Full / Ultra): side view, plan view and cross-section in, one small .glb per body out.
docs/CARS.md is the guide.

A body is written as a distance function, like the engine's castings (tools/castings/castlib.py has the solids): the lower body is
the round-edged overlap of a side view, a plan view and a section, the cabin is another, and arches, flares, scoops and grille
mouths are melted in or cut out. It is skinned once, then the skin is CUT along exact outlines (windows, lamps, grille, bumper
covers), so every edge between two materials is a clean line. Each piece keeps its own label, which is the game's material key.
Only the right half (z >= 0) is stored: the game mirrors it.

  python3.11 -m pip install bpy scikit-image
  python3.11 tools/cars/<file>.py [body ...]       # writes models/car-<body>.glb
  python3.11 tools/cars/preview.py fox out.png     # a quick look without the game

Units are metres, axes the game's: +x forward, y up from the ground, +z the car's right. x = 0 is about the middle of the car."""
import json, os, struct, sys
import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "castings"))
import castlib as K
from castlib import box, span, cyl, poly, extrude, capsule, union, cut          # noqa: F401  (the body files use them)

ROOT = K.ROOT
SKIN = (17, 21)                        # the panel table: points each side of the wheel along x, and up
ROW = np.dtype([("p", "<i2", 3), ("_", "<i2"), ("n", "i1", 3), ("a", "u1")])


# ------------------------------------------------------------------------------------------------ curves
def curve(*pts):
    """A smooth line through (x, value) points that never overshoots; flat past either end. Two points close together make a corner."""
    p = sorted(pts)
    f = PchipInterpolator([q[0] for q in p], [q[1] for q in p], extrapolate=False)
    lo, hi, a, b = p[0][0], p[-1][0], p[0][1], p[-1][1]
    X = np.linspace(lo, hi, 900)
    Y = f(X); Y[0], Y[-1] = a, b
    return lambda x: np.interp(x, X, Y)


def flow(*pts, soft=0.028):
    """A curve for a body panel: bends spread out (soft: a share of the length), because paint shows every knot as a dent, and it
    carries on straight past either end, so a panel has no crease where another one takes over."""
    f = curve(*pts); lo, hi = min(q[0] for q in pts), max(q[0] for q in pts); n = 900; m = int(n * soft * 4)
    X = np.linspace(lo, hi, n); Y = f(X); h = X[1] - X[0]
    Z = np.concatenate([2 * Y[0] - Y[m:0:-1], Y, 2 * Y[-1] - Y[-2:-m - 2:-1]])          # turned over at the ends, which stay put
    k = np.exp(-0.5 * (np.arange(-m, m + 1) / (n * soft)) ** 2); Y = np.convolve(Z, k / k.sum(), "valid")
    a, b = (Y[1] - Y[0]) / h, (Y[-1] - Y[-2]) / h
    return lambda x: np.interp(x, X, Y) + a * np.minimum(x - lo, 0) + b * np.maximum(x - hi, 0)


def rint(a, b, r):
    """Overlap of two solids, the edge between them rounded by r."""
    return np.minimum(np.maximum(a, b), -r) + np.sqrt(np.maximum(a + r, 0) ** 2 + np.maximum(b + r, 0) ** 2)


def bump(v, c, w):
    """1 at c, 0 past c +- w, smooth."""
    u = np.clip(abs(v - c) / w, 0, 1)
    return (1 - u * u) ** 2


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def slope(f, e=0.006):
    """Turn 'how far past a curved wall' into a distance: divide by how fast it grows."""
    def g(x, y, z):
        d = f(x, y, z)
        a = (f(x + e, y, z) - d) / e; b = (f(x, y + e, z) - d) / e; c = (f(x, y, z + e) - d) / e
        return d / np.sqrt(np.maximum(a * a + b * b + c * c, 0.25))
    return g


# ------------------------------------------------------------------------------------------------ the body
class Body:
    """What a body file fills in. Curves run along x unless said otherwise.
    top: hood and deck height on the centre line. belt: where the side turns over into the hood, the door top or the deck.
    bot: the sill. wide: half width at the widest. sec: (0 at the sill .. 1 at the belt, metres in from the widest). crown: the
    hood's own crown (metres, centre above edge). nose / tail: (height, metres back from the end) of the face. bow: how far the
    corners sweep back at the front and the rear. rs, rc, rb: edge radii: shoulder, plan corners, sill.
    roof: cabin top line, (x, y) from the cowl to the deck. gb, gt: cabin half width at the belt and at the roof. gbow: how far the
    windscreen and the back glass wrap round. rg: roof edge radius.
    arch: (x, y, radius) of the rear and front openings; bead: the rolled edge's radius, flare: how much the panel swells."""
    bead, flare, flarew = 0.0065, 0.011, 0.36
    rs, rc, rb, rg, kg = 0.045, 0.16, 0.05, 0.055, 0.02
    crown, bow, gbow, tr = 0.035, (0.13, 0.08), (0.16, 0.12), 3.0
    cell = 0.0125
    tris = 7200
    top_add = side_add = None              # extra shape: f(x, z) added to the top's height, f(x, y) added to the width
    extra = None                           # f(d, x, y, z) -> d, the last word on the solid
    cabin = True

    def __init__(s, name):
        s.name, s.cuts, s.parts, s.seams, s.decals, s.meta = name, [], [], [], [], {}

    # the solid
    def solid(s, x, y, z):
        z = abs(z)
        d = s.lower(x, y, z)
        if s.cabin:
            d = union(d, s.upper(x, y, z), k=s.kg)
        for ax, ay, r in s.arch:
            w = s.wide(ax)
            c = rint(np.sqrt((x - ax) ** 2 + (y - ay) ** 2) - r, w - 0.36 - z, 0.03)
            d = cut(d, c, k=0.008)
        if s.extra:
            d = s.extra(d, x, y, z)
        return d

    def zside(s, x, y):
        b, t = s.bot(x), s.belt(x)
        w = s.wide(x) - s.sec((y - b) / np.maximum(t - b, 0.05))
        for ax, ay, r in s.arch:
            w = w + s.flare * bump(x, ax, r + s.flarew) * step(t + 0.02, t - 0.26, y)      # a long swell over the wheel: one that fades with the distance from the opening shows as dents in the paint
        if s.side_add:
            w = w + s.side_add(x, y)
        return w

    def ytop(s, x, z):
        w = np.maximum(s.wide(x), 0.2)
        t, b = s.top(x), s.belt(x)
        u = np.clip(z / w, 0, 1.2)
        h = b + (t - b) * (1 - u ** s.tr) + s.crown * (0.5 - u * u) * step(0.0, 0.03, abs(t - b) + 0.02)
        return h + (s.top_add(x, z) if s.top_add else 0)

    def lower(s, x, y, z):
        side = slope(lambda a, b, c: c - s.zside(a, b))(x, y, z)
        top = slope(lambda a, b, c: b - s.ytop(a, c))(x, y, z)
        w = s.wide(0.0)
        fr = slope(lambda a, b, c: a - (s.xF - s.nose(b) - s.bow[0] * np.clip(c / w, 0, 1.3) ** 2.4))(x, y, z)
        re = slope(lambda a, b, c: (s.xR + s.tail(b) + s.bow[1] * np.clip(c / w, 0, 1.3) ** 2.4) - a)(x, y, z)
        d = rint(side, np.maximum(fr, re), s.rc)
        d = rint(d, top, s.rs)
        return rint(d, s.bot(x) - y, s.rb)

    def roofline(s, x, z):
        w = s.gb(x)
        u = np.clip(z / np.maximum(w, 0.2), 0, 1.2) ** 2
        m = s.xroof
        f, r = step(m, m + 0.35, x), step(m, m - 0.35, x)
        return s.roof(x + s.gbow[0] * u * f - s.gbow[1] * u * r) - s.roofcrown * u

    roofcrown = 0.022

    def upper(s, x, y, z):
        top = slope(lambda a, b, c: b - s.roofline(a, c))(x, y, z)

        def zs(a, b, c):
            t = np.clip((b - s.belt(a)) / np.maximum(s.hroof - s.belt(a), 0.1), -0.06, 1.2)      # below the belt it goes straight down, or it shows through the doors
            return c - (s.gb(a) + (s.gt(a) - s.gb(a)) * (t + s.bulge * t * (1 - t)))
        d = rint(slope(zs)(x, y, z), top, s.rg)
        d = np.maximum(d, np.maximum(x - s.gx[1], s.gx[0] - x))                         # it ends under the hood and the deck
        return np.maximum(d, (s.belt(x) - 0.12) - y)

    bulge = 0.35
    gx = (-1.55, 0.80)                    # where the cabin's own solid stops, out of sight

    # what the skin is cut into, in order: the first outline that holds a spot wins
    def zone(s, key, pts, view="side", r=0.02, depth=0.0, when=None, x=None):
        """pts: a closed outline. view: 'side' (x, y), 'front' / 'rear' (z, y), 'top' (x, z). r rounds its corners. depth sinks the piece
        (metres, along the skin's normal). when(x, y, z): only there; x: (from, to), a clean cut across. key: the material it becomes ('' = a hole)."""
        s.cuts.append(dict(key=key, pts=pts, view=view, r=r, depth=depth, when=when, x=x))

    def window(s, pts, view="side", r=0.03, seal=0.016, when=None):
        """A pane: a black seal round tinted glass, both a little below the skin."""
        s.zone("pane", pts, view, r, depth=0.010, when=when)
        s.cuts[-1]["grow"] = -seal
        s.zone("seal", pts, view, r, depth=0.004, when=when)

    def lamp(s, pts, view="front", r=0.012, when=None, ring=0.007, deep=0.03, key="head", glass="lens"):
        """A lamp under a clear cover: a black ring, the cover, and the reflector a little way behind it."""
        s.zone(glass or key, pts, view, r, depth=0.002, when=when)
        s.cuts[-1].update(grow=-ring)
        if glass:
            s.cuts[-1].update(back=(key, deep))
        s.zone("seal", pts, view, r, depth=0.003, when=when)

    def seam(s, pts, view="side", w=0.0055, key="seam", off=0.0012, closed=False):
        """A shut line (or a trim strip): a thin band laid on the skin along a path."""
        s.seams.append(dict(pts=pts, view=view, w=w, key=key, off=off, closed=closed))

    def decal(s, name, x0, x1, v0, v1, view="side", nu=10, nv=8, off=0.0035):
        s.decals.append(dict(name=name, r=(x0, x1, v0, v1), view=view, n=(nu, nv), off=off))

    def part(s, key, f, lim, tris=300, cell=0.008, angle=44):
        """A solid of its own (bumper, grille bar, lamp bowl). Give lim z from 0 when it crosses the middle."""
        s.parts.append(dict(key=key, f=f, lim=lim, tris=tris, cell=cell, angle=angle))


    # ready-made pieces
    def xface(s, y, z, end=1):
        """Where the front (end 1) or rear (-1) face is at a height and a distance from the middle."""
        q = np.clip(abs(z) / s.wide(0.0), 0, 1.3) ** 2.4
        return s.xF - s.nose(y) - s.bow[0] * q if end > 0 else s.xR + s.tail(y) + s.bow[1] * q

    def bumper(s, key, end, y0, y1, out=0.05, wrap=0.34, thick=0.05, r=0.022, side=0.012, tris=420, notch=None):
        """A blade across the front or the rear, its ends wrapped back along the wings."""
        ym = (y0 + y1) / 2; tip = (s.xF - float(s.nose(ym)) + out) if end > 0 else (s.xR + float(s.tail(ym)) - out)
        W = float(s.wide(tip - end * (wrap * 0.6))) + side; bw = s.bow[0 if end > 0 else 1]

        def f(x, y, z):
            z = abs(z)
            p = rint(end * (x - tip) + bw * np.clip(z / W, 0, 1.3) ** 2.4, z - W, 0.13)
            d = np.maximum(p, -(p + thick)) if thick else p
            d = rint(d, abs(y - ym) - (y1 - y0) / 2, r)
            d = np.maximum(d, (tip - end * wrap - x) * end)
            return notch(d, x, y, z) if notch else d
        a, b = sorted((tip + end * 0.02, tip - end * (wrap + 0.01)))
        s.part(key, f, (a, b, y0 - 0.02, y1 + 0.02, 0, W + 0.03), tris, 0.010)

    def bars(s, key, end, ys, z0, z1, back=0.03, t=0.006, deep=0.012, tris=60):
        """Grille bars running across, a little behind the face."""
        for y in ys:
            x = float(s.xface(y, 0, end)) - end * back; xe = float(s.xface(y, z1, end)) - end * back

            def f(X, Y, Z, y=y):
                return np.maximum(np.maximum(abs(X - s.xface(y, Z, end) + end * back) - deep, abs(Y - y) - t), np.maximum(z0 - abs(Z), abs(Z) - z1))
            s.part(key, f, (min(x, xe) - deep - 0.01, max(x, xe) + deep + 0.01, y - t - 0.01, y + t + 0.01, max(0, z0 - 0.01), z1 + 0.01), tris, 0.006)

    def posts(s, key, end, zs, y0, y1, back=0.03, t=0.006, deep=0.012, tris=40):
        """The same, standing up."""
        for z in zs:
            x = float(s.xface((y0 + y1) / 2, z, end)) - end * back
            s.part(key, lambda X, Y, Z, x=x, z=z: box(X, Y, Z, (x, (y0 + y1) / 2, z), (deep, (y1 - y0) / 2, t), 0.003), (x - deep - 0.01, x + deep + 0.01, y0 - 0.01, y1 + 0.01, max(0, z - t - 0.01), z + t + 0.01), tris, 0.006)

    def round_lamp(s, y, z, R, end=1, bezel="chrome", key="head", glass="lens", out=0.004, tris=170, fine=1):
        """A round lamp: chrome ring, dished reflector, domed cover."""
        x = float(s.xface(y, z, end)) + end * out
        q = lambda Y, Z: np.sqrt((Y - y) ** 2 + (Z - z) ** 2)
        L = lambda a, b: (min(x + a * end, x + b * end), max(x + a * end, x + b * end), y - R - 0.03, y + R + 0.03, max(0, z - R - 0.03), z + R + 0.03)
        if bezel:
            s.part(bezel, lambda X, Y, Z: np.sqrt((q(Y, Z) - R - 0.004) ** 2 + (X - x) ** 2 * 0.5) - 0.010, L(-0.02, 0.02), tris, 0.005)
        s.part(key, lambda X, Y, Z: np.maximum(np.maximum(q(Y, Z) - R, end * (X - x) + 0.004 + 0.035 * (1 - np.clip(q(Y, Z) / R, 0, 1) ** 2)), -end * (X - x) - 0.06), L(-0.045, 0.004), int(120 * fine), 0.006)
        if glass:
            s.part(glass, lambda X, Y, Z: np.maximum(np.sqrt((end * (X - x) + 2.2 * R) ** 2 + q(Y, Z) ** 2) - 2.42 * R, -end * (X - x) - 0.002 + 0 * q(Y, Z)), L(-0.001, 0.035), int(90 * fine), 0.006)

    def handle(s, x, y, key="chrome", w=0.075):
        z = float(s.zside(np.float64(x), np.float64(y)))
        s.part(key, lambda X, Y, Z: cut(box(X, Y, Z, (x, y, z + 0.004), (w, 0.012, 0.012), 0.008), box(X, Y, Z, (x, y, z), (w * 0.7, 0.03, 0.008), 0.004), k=0.003), (x - w - 0.01, x + w + 0.01, y - 0.02, y + 0.02, z - 0.012, z + 0.022), 90, 0.005)

    def mirror(s, x, y, kind="aero", key="paint", out=0.10):
        z = float(s.zside(np.float64(x), np.float64(s.belt(x)) - 0.05)) + out - 0.02
        if kind == "aero":
            f = lambda X, Y, Z: union(K._slab(np.sqrt(((X - x + 0.05) / 1.3) ** 2 + ((Y - y) * 1.35) ** 2 + ((Z - z) * 0.85) ** 2) - 0.078, X, x - 0.045, x + 0.2, 0.012), capsule(X, Y, Z, (x, y - 0.015, z - 0.05), (x + 0.03, y - 0.07, z - out - 0.01), 0.016, 0.022), k=0.03)
            gl = lambda X, Y, Z: K._slab(np.sqrt(((Y - y) * 1.35) ** 2 + ((Z - z) * 0.85) ** 2) - 0.066, X, x - 0.049, x - 0.03, 0.002)
        elif kind == "bullet":
            f = lambda X, Y, Z: union(K._slab(np.sqrt(((X - x + 0.03) / 1.7) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) - 0.05, X, x - 0.028, x + 0.2, 0.006), capsule(X, Y, Z, (x, y - 0.03, z), (x + 0.02, y - 0.10, z - 0.06), 0.009), k=0.01)
            gl = lambda X, Y, Z: K._slab(np.sqrt((Y - y) ** 2 + (Z - z) ** 2) - 0.042, X, x - 0.031, x - 0.02, 0.001)
        else:                                                                             # a flat square one on a bracket; tow = tall
            h, w = (0.15, 0.095) if kind == "tow" else (0.046, 0.075)
            f = lambda X, Y, Z: union(box(X, Y, Z, (x, y, z), (0.032, h, w), 0.022), capsule(X, Y, Z, (x, y - h * 0.5, z - w), (x + 0.03, y - h * 0.8, z - out - 0.01), 0.014), k=0.012)
            gl = lambda X, Y, Z: box(X, Y, Z, (x - 0.032, y, z), (0.003, h - 0.014, w - 0.012), 0.002)
        L = (x - 0.12, x + 0.16, y - 0.2, y + 0.2, max(0.3, z - 0.2), z + 0.2)
        s.part(key, f, L, 260, 0.009); s.part("glass", gl, L, 60, 0.0075)


VIEW = {"side": (0, 1, 2, 1), "front": (2, 1, 0, 1), "rear": (2, 1, 0, -1), "top": (0, 2, 1, 1)}      # u, v, depth axis, facing


def _grid(f, lim, cell):
    x0, x1, y0, y1, z0, z1 = lim
    ax = [np.linspace(a, b, max(4, int(np.ceil((b - a) / cell)) + 1)).astype(np.float32) for a, b in ((x0, x1), (y0, y1), (z0, z1))]
    V = np.empty([len(a) for a in ax], np.float32)
    for i in range(0, len(ax[0]), 24):                                                  # a slab at a time, to stay small in memory
        V[i:i + 24] = f(ax[0][i:i + 24, None, None], ax[1][None, :, None], ax[2][None, None, :])
    v, t, _, _ = marching_cubes(V, 0.0, spacing=tuple(float(a[1] - a[0]) for a in ax))
    v = v + np.array([x0, y0, z0])
    v, w = np.unique(np.round(v, 5), axis=0, return_inverse=True)
    t = w.reshape(-1)[t]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (n * K._grad(f, v[t].mean(1))).sum(1).mean() < 0:
        t = t[:, ::-1]
    return v, t


def _split(v, t, lab, d, ok, new):
    """Cut the skin along d = 0 (one number a point) and give label new to what lies inside, where ok (one flag a triangle) and still unlabelled."""
    d = np.where(abs(d) < 1e-6, 1e-6, d)
    v, out, ol, mid = [v], [], [], {}
    n = len(v[0]); add = []; V0 = v[0]
    use = ok & (lab == 0)
    s = d[t] < 0
    whole = ~use | s.all(1) | ~s.any(1)
    out.append(t[whole]); l = lab[whole].copy(); l[(use & s.all(1))[whole]] = new; ol.append(l)

    def m(a, b):
        nonlocal n
        k = (a, b) if a < b else (b, a)
        if k not in mid:
            q = d[k[0]] / (d[k[0]] - d[k[1]])
            q = 0.0 if q < 0.04 else 1.0 if q > 0.96 else q
            add.append(V0[k[0]] * (1 - q) + V0[k[1]] * q); mid[k] = n; n += 1
        return mid[k]
    o2, l2 = [], []
    for i in np.where(~whole)[0]:
        a = t[i]; si = s[i]
        j = int(np.where(si if si.sum() == 1 else ~si)[0][0])                           # the corner on its own
        p, q, r = a[j], a[(j + 1) % 3], a[(j + 2) % 3]
        e, g = m(p, q), m(p, r)
        lone, rest = (new, 0) if si.sum() == 1 else (0, new)
        o2 += [(p, e, g), (e, q, r), (e, r, g)]; l2 += [lone, rest, rest]
    if o2:
        out.append(np.array(o2)); ol.append(np.array(l2))
    v = np.vstack([V0] + ([np.array(add)] if add else []))
    t, lab = np.vstack(out), np.concatenate(ol)
    v, w = np.unique(np.round(v, 5), axis=0, return_inverse=True)
    t = w.reshape(-1)[t]
    k = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])
    return v, t[k], lab[k]


def _chains(v, t, lab, tol):
    """Thin every line where two labels meet (and every open edge) to the few points it needs; those points are then locked."""
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); el = np.concatenate([lab] * 3)
    key = np.sort(e, 1); o = np.lexsort((key[:, 1], key[:, 0])); key, el = key[o], el[o]
    st = np.r_[True, (key[1:] != key[:-1]).any(1)]; ids = np.cumsum(st) - 1; cnt = np.bincount(ids)
    first = np.where(st)[0]
    lo = np.minimum.reduceat(el, first); hi = np.maximum.reduceat(el, first)
    on = (cnt == 1) | (lo != hi)
    E = key[first][on]; tag = np.where(cnt == 1, -1, lo * 100 + hi)[on]
    nb = {}
    for (a, b), g in zip(E, tag):
        nb.setdefault(a, []).append((b, g)); nb.setdefault(b, []).append((a, g))
    node = {q for q, l in nb.items() if len(l) != 2 or l[0][1] != l[1][1]}
    to, lock, done = np.arange(len(v)), np.zeros(len(v), bool), set()
    for q in node:
        lock[q] = True

    def walk(a, b):
        line = [a, b]
        while line[-1] not in node and line[-1] != a:
            nx = [q for q, _ in nb[line[-1]] if q != line[-2]]
            if not nx:
                break
            line.append(nx[0])
        return line
    lines = []
    for q in node:
        for b, _ in nb[q]:
            if (q, b) in done:
                continue
            ln = walk(q, b); lines.append(ln)
            done.add((q, b)); done.add((ln[-1], ln[-2]))
    seen = {q for ln in lines for q in ln}
    for q in nb:
        if q not in seen:
            ln = walk(q, nb[q][0][0]); lines.append(ln); seen.update(ln)
    for line in lines:
        p = v[line]; n = len(line)
        keep, todo = {0, n - 1}, [(0, n - 1)]
        if line[0] == line[-1]:
            m = int(np.linalg.norm(p - p[0], axis=1).argmax()); keep.add(m); todo = [(0, m), (m, n - 1)]
        while todo:
            a, b = todo.pop()
            if b - a < 2:
                continue
            d = p[b] - p[a]; l = np.linalg.norm(d); w = p[a + 1:b] - p[a]
            h = np.linalg.norm(np.cross(w, d), axis=1) / l if l > 1e-6 else np.linalg.norm(w, axis=1)
            m = int(h.argmax())
            if h[m] > tol or l > 0.30:
                keep.add(a + 1 + m if h[m] > tol else (a + b) // 2); c = a + 1 + m if h[m] > tol else (a + b) // 2; todo += [(a, c), (c, b)]
        kp = np.array(sorted(keep))
        for i, q in enumerate(line):
            k = line[kp[abs(kp - i).argmin()]]
            if not lock[q]:
                to[q] = k
        lock[[line[k] for k in kp]] = True
    t = to[t]
    k = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])
    return t[k], lab[k], lock


def _thin(v, t, lab, lock, target):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    u, ix = np.unique(t, return_inverse=True); v, t, lock = v[u], ix.reshape(-1, 3), lock[u]
    me = bpy.data.meshes.new("m"); me.from_pydata(v.tolist(), [], t.tolist())
    for i in range(int(lab.max()) + 1):
        me.materials.append(bpy.data.materials.new(str(i)))
    me.polygons.foreach_set("material_index", lab.astype(np.int32))
    o = bpy.data.objects.new("m", me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = min(1.0, target / len(t)); m.use_collapse_triangulate = True
    if lock.any():
        o.vertex_groups.new(name="free").add(np.where(~lock)[0].tolist(), 1.0, "REPLACE")
        m.vertex_group, m.vertex_group_factor = "free", 1000
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    nv = np.empty(len(ev.vertices) * 3); ev.vertices.foreach_get("co", nv)
    nf = np.empty(len(ev.loop_triangles) * 3, int); ev.loop_triangles.foreach_get("vertices", nf)
    nl = np.empty(len(ev.loop_triangles), int); ev.loop_triangles.foreach_get("material_index", nl)
    return nv.reshape(-1, 3), nf.reshape(-1, 3), nl


def _corners(f, v, t, angle, b=None):
    """One normal a corner: the solid's own slope where the face agrees with it, else the faces round the point that do agree."""
    g = K._grad(f, v, 0.003)
    mid = abs(v[:, 2]) < 1e-4
    if b:                                       # round a wheel opening the panel's own slope: the rounded lip's shows as little spikes above the wheel
        rim = np.zeros(len(v), bool)
        for ax, ay, r in b.arch:
            rim |= (abs(np.hypot(v[:, 0] - ax, v[:, 1] - ay) - r) < 0.03) & (v[:, 2] > b.wide(ax) - 0.09)
        g[rim] = K._grad(b.lower, v[rim], 0.003)
    g[mid, 2] = 0; g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); u = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    ca = np.cos(np.radians(angle)); at = [[] for _ in range(len(v))]
    for i, q in enumerate(t):
        for j in q:
            at[j].append(i)
    out = np.empty((len(t), 3, 3))
    e = np.stack([np.linalg.norm(v[t[:, (j + 1) % 3]] - v[t[:, j]], axis=1) for j in range(3)], 1).max(1)
    thin = np.linalg.norm(n, axis=1) / np.maximum(e * e, 1e-12) < 0.12                  # a sliver's own direction means nothing
    gm = g[t]; same = np.minimum(np.minimum((gm[:, 0] * gm[:, 1]).sum(1), (gm[:, 1] * gm[:, 2]).sum(1)), (gm[:, 0] * gm[:, 2]).sum(1)) > 0.9
    for i, q in enumerate(t):
        if same[i] and (thin[i] or u[i] @ gm[i].mean(0) < 0.3):
            out[i] = gm[i]; continue
        for j, k in enumerate(q):
            if g[k] @ u[i] > ca:
                out[i, j] = g[k]; continue
            a = np.array(at[k]); s = n[a[u[a] @ u[i] > ca]].sum(0); l = np.linalg.norm(s)
            out[i, j] = s / l if l > 1e-12 else u[i]
    return out


def _shade(f, p, n):
    """0 = open, 1 = boxed in."""
    o = 0
    for h, w in ((0.02, 0.2), (0.05, 0.3), (0.10, 0.3), (0.2, 0.2)):
        o = o + w * np.clip(1 - f(*(p + n * h).astype(np.float32).T) / h, 0, 1)
    return np.clip(o * 1.1, 0, 1)


def _land(f, p, axis, facing, far=1.6):
    """Drop points onto the skin along an axis, from outside."""
    p = np.array(p, np.float64); p[:, axis] = far * facing if axis != 1 else far
    for _ in range(160):
        d = f(*p.astype(np.float32).T); p[:, axis] -= np.clip(d, -0.1, 0.1) * 0.85 * facing
    return p


def _bead(f, b, ax, ay, r, k=5):
    """The rolled edge of a wheel opening: a half-round bar laid along the circle, from sill to sill."""
    a = np.linspace(-0.6, np.pi + 0.6, 41); p = np.stack([ax + np.cos(a) * (r + 0.004), ay + np.sin(a) * (r + 0.004), a * 0], 1)
    p = p[p[:, 1] > np.array([b.bot(q) for q in p[:, 0]]) + 0.02]
    c = _land(b.lower, p, 2, 1); o = c - np.array([ax, ay, 0]); o[:, 2] = 0; o /= np.linalg.norm(o, axis=1, keepdims=True); up = np.array([0, 0, 1.0])
    P, N = [], []
    ring = [(np.cos(q), np.sin(q)) for q in np.linspace(-0.35, np.pi + 0.35, k + 1)]
    V = np.array([[c[i] + (o[i] * u + up * w * 0.9) * b.bead for u, w in ring] for i in range(len(c))]); M = np.array([[o[i] * u + up * w for u, w in ring] for i in range(len(c))])
    for i in range(len(c) - 1):
        for j in range(k):
            for q in (((i, j), (i + 1, j), (i + 1, j + 1)), ((i, j), (i + 1, j + 1), (i, j + 1))):
                t = [V[z] for z in q]; n = [M[z] for z in q]
                if np.cross(t[1] - t[0], t[2] - t[0]) @ n[0] < 0:
                    t, n = t[::-1], n[::-1]
                P += t; N += n
    return np.array(P), np.array(N), np.zeros(len(P))


def bake(b):
    f = b.solid
    v, t = _grid(f, b.lim, b.cell)
    dense = len(t)
    lab, keys = np.zeros(len(t), int), ["paint", "well"]
    for ax, ay, r in b.arch:                                                            # the wheel houses, up to a true circle on the outside
        v, t, lab = _split(v, t, lab, np.sqrt((v[:, 0] - ax) ** 2 + (v[:, 1] - ay) ** 2) - r - 0.004, v[t].mean(1)[:, 2] > 0.3, 1)
    for c in b.cuts:
        a = VIEW[c["view"]]
        if c["key"] not in keys:
            keys.append(c["key"])
        r = c["r"]; grow = c.get("grow", 0.0)
        d = K._slab(poly(v[:, a[0]], v[:, a[1]], c["pts"]), v[:, 0] * 0, -9, 9, 0) if r <= 0 else _round(v[:, a[0]], v[:, a[1]], c["pts"], r)
        m = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        ok = n[:, a[2]] * a[3] > (-0.35 if c["x"] else 0.12)                            # a strip that wraps round to the side still has its own clean end
        if c["when"]:
            ok &= c["when"](m[:, 0], m[:, 1], m[:, 2])
        c["id"] = keys.index(c["key"])
        d = d - grow
        if c["x"]:
            d = np.maximum(d, np.maximum(c["x"][0] - v[:, 0], v[:, 0] - c["x"][1]))
        v, t, lab = _split(v, t, lab, d, ok, c["id"])
    hole = keys.index("") if "" in keys else -1
    t, lab = t[lab != hole], lab[lab != hole]
    t, lab, lock = _chains(v, t, lab, 0.0016)
    v, t, lab = _thin(v, t, lab, lock, b.tris)
    n = _corners(f, v, t, 38, b)
    out = []
    depth = {c["id"]: c["depth"] for c in b.cuts}
    for i, k in enumerate(keys):
        q = lab == i
        if k and q.any():
            p, nn = v[t[q]].reshape(-1, 3), n[q].reshape(-1, 3)
            sh = _shade(f, p, nn)
            out.append((k, p - nn * depth.get(i, 0), nn, sh))
            for c in b.cuts:
                if c["id"] == i and c.get("back"):
                    out.append((c["back"][0], p - nn * c["back"][1], nn, sh)); break
    for s in b.seams:
        out.append((s["key"],) + _band(f, s))
    if b.bead:
        for q in b.arch:
            out.append(("paint",) + _bead(f, b, *q))
    for s in b.parts:
        v, t = _grid(s["f"], s["lim"], s["cell"])
        t, l, lock = _chains(v, t, np.zeros(len(t), int), 0.001)
        v, t, _ = _thin(v, t, l, lock, s["tris"])
        nn = _corners(s["f"], v, t, s["angle"]).reshape(-1, 3); p = v[t].reshape(-1, 3)
        out.append((s["key"], p, nn, _shade(s["f"], p, nn)))
    dec = [_decal(f, s) for s in b.decals]
    # the panel as it would run on over each wheel opening, a point every 4 cm (sc_skinMap): the game slides the opening to suit the tyre
    skin = []
    for ax, ay, r in b.arch:
        g = np.stack(np.meshgrid(ax + np.arange(-SKIN[0], SKIN[0] + 1) * .04, ay - .24 + np.arange(SKIN[1]) * .04, [1.0]), -1).reshape(-1, 3)
        p = _land(b.lower, g, 2, 1); off = (abs(b.lower(*p.astype(np.float32).T)) > .004) | (p[:, 2] < .42); p[off, 2] = 0
        nn = K._grad(b.lower, p, .004); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); skin.append((p, nn))
    # how the finished skin measures, for everything the game hangs on it (sc_params): x, sill, belt, top, half width, roof half width
    rows = []
    for x in np.linspace(b.xR + 0.012, b.xF - 0.012, 41):
        yt = float(_land(f, [[x, 0, 0]], 1, 1)[0, 1])
        bl = float(b.belt(x)); w = float(b.wide(x))
        if b.cabin and yt > bl + 0.10:
            hi = yt - 0.075; wt = float(_land(f, [[x, hi, 0]], 2, 1)[0, 2])
        else:
            wt = w - b.rs - 0.02
        rows.append([round(float(q), 4) for q in (x, b.bot(x), min(bl, yt - 0.004), yt, w, max(0.2, wt), 0.03)])
    return dict(name=b.name, dense=dense, pieces=out, decals=dec, rows=rows, meta=b.meta, skin=skin)


def _round(u, v, pts, r):
    """Distance to an outline with its corners rounded by r: shrink, then grow back."""
    P = np.array(pts, float); n = len(P)
    A = 0.5 * sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(n))
    if A < 0:
        P = P[::-1]
    Q = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        d1, d2 = (b - a) / np.linalg.norm(b - a), (c - b) / np.linalg.norm(c - b)
        n1, n2 = np.array([-d1[1], d1[0]]), np.array([-d2[1], d2[0]]); m = n1 + n2
        Q.append(b + m * r / max(0.25, m @ n1))
    return poly(u, v, [tuple(q) for q in Q]) - r


def _path(pts, closed, stepm=0.045):
    P = [np.array(p, float) for p in pts] + ([np.array(pts[0], float)] if closed else [])
    out = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        k = max(1, int(np.ceil(np.linalg.norm(b - a) / stepm)))
        out += [a + (b - a) * i / k for i in range(1, k + 1)]
    return np.array(out)


def _band(f, s):
    a = VIEW[s["view"]]; q = _path(s["pts"], s["closed"]); p = np.zeros((len(q), 3)); p[:, a[0]], p[:, a[1]] = q[:, 0], q[:, 1]
    p = _land(f, p, a[2], a[3]); g = K._grad(f, p, 0.004)
    tg = np.gradient(p, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9)
    sd = np.cross(g, tg); sd /= np.maximum(np.linalg.norm(sd, axis=1, keepdims=True), 1e-9)
    p = p + g * s["off"]; L, R = p + sd * s["w"] / 2, p - sd * s["w"] / 2
    P, N = [], []
    for i in range(len(p) - 1):
        for tri in ((L[i], R[i], R[i + 1]), (L[i], R[i + 1], L[i + 1])):
            fl = np.cross(tri[1] - tri[0], tri[2] - tri[0]) @ g[i] < 0
            P += [tri[0], tri[2], tri[1]] if fl else list(tri)
            N += [g[i], g[i], g[i]]
    return np.array(P), np.array(N), np.zeros(len(P))


def _decal(f, s):
    """A sheet laid on the skin with its own 0..1 picture coordinates: (points, normals, uv, corner list)."""
    a = VIEW[s["view"]]; x0, x1, v0, v1 = s["r"]; nu, nv = s["n"]; P, uv = [], []
    for i in range(nu + 1):
        for j in range(nv + 1):
            p = [0, 0, 0]; p[a[0]] = x0 + (x1 - x0) * i / nu; p[a[1]] = v0 + (v1 - v0) * j / nv; P.append(p); uv.append((i / nu, j / nv))
    P = _land(f, P, a[2], a[3]); N = K._grad(f, P, 0.004); ix = []
    for i in range(nu):
        for j in range(nv):
            q = i * (nv + 1) + j; ix += [q, q + nv + 1, q + nv + 2, q, q + nv + 2, q + 1]
    t = np.array(ix).reshape(-1, 3)
    if (np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]) * N[t[:, 0]]).sum(1).mean() < 0:
        t = t[:, ::-1]
    return s["name"], P + N * s["off"], N, np.array(uv), t.ravel()


def pack(d, path):
    buf, views, accs, meshes, nodes = bytearray(), [], [], [], []

    def view(raw, stride=0, target=34962):
        while len(buf) % 4:
            buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(raw), "target": target, **({"byteStride": stride} if stride else {})}); buf.extend(raw)
        return len(views) - 1
    by = {}
    for k, p, n, sh in d["pieces"]:
        by.setdefault(k, []).append((p, n, sh))
    total = 0
    items = [(k, np.vstack([q[0] for q in l]), np.vstack([q[1] for q in l]), np.concatenate([q[2] for q in l]), None, None) for k, l in by.items()]
    items += [("decal_" + nm, p, n, np.zeros(len(p)), uv, ix) for nm, p, n, uv, ix in d["decals"]]
    items += [("skin%d" % i, p, n, np.zeros(len(p)), None, np.zeros(3, int)) for i, (p, n) in enumerate(d.get("skin", []))]
    s = float(np.ceil(max(abs(i[1]).max() for i in items) * 100) / 100)
    for k, p, n, sh, uv, ix in items:
        r = np.zeros(len(p), ROW)
        r["p"] = np.round(np.clip(p / s, -1, 1) * 32767); r["n"] = np.round(np.clip(n, -1, 1) * 127); r["a"] = np.round(np.clip(sh, 0, 1) * 255)
        if ix is None:
            uq, ix = np.unique(r, return_inverse=True)
        else:
            uq = r
        ix = ix.reshape(-1).astype("<u2"); total += len(ix) // 3
        vw = view(uq.tobytes(), 12); a = len(accs)
        q = uq["p"] / 32767
        accs += [{"bufferView": vw, "byteOffset": 0, "componentType": 5122, "normalized": True, "count": len(uq), "type": "VEC3", "min": q.min(0).tolist(), "max": q.max(0).tolist()},
                 {"bufferView": vw, "byteOffset": 8, "componentType": 5120, "normalized": True, "count": len(uq), "type": "VEC3"},
                 {"bufferView": vw, "byteOffset": 11, "componentType": 5121, "normalized": True, "count": len(uq), "type": "SCALAR"}]
        at = {"POSITION": a, "NORMAL": a + 1, "_SHADE": a + 2}
        if uv is not None:
            accs.append({"bufferView": view(np.round(uv * 65535).astype("<u2").tobytes(), 4), "componentType": 5123, "normalized": True, "count": len(uv), "type": "VEC2"}); at["TEXCOORD_0"] = len(accs) - 1
        accs.append({"bufferView": view(ix.tobytes(), 0, 34963), "componentType": 5123, "count": len(ix), "type": "SCALAR"})
        meshes.append({"primitives": [{"attributes": at, "indices": len(accs) - 1}]})
        nodes.append({"mesh": len(meshes) - 1, "name": k, "scale": [s, s, s], "extras": {"name": k}})
    nodes[0]["extras"].update(rows=d["rows"], meta=d["meta"])
    j = json.dumps({"asset": {"version": "2.0", "generator": "PEW tools/cars"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
                    "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes, "accessors": accs, "bufferViews": views,
                    "buffers": [{"byteLength": len(buf)}]}, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    while len(buf) % 4:
        buf.append(0)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf))
    print("%-12s %7d dense, %5d triangles a side, %6d bytes  " % (d["name"], d["dense"], total, os.path.getsize(path)), {k: len(np.concatenate([q[0] for q in l])) // 3 for k, l in by.items()})


def build(bodies):
    """Bake every body in the list (or only those named on the command line), a few at once."""
    import multiprocessing as mp
    want = sys.argv[1:]
    todo = [b for b in bodies if not want or b().name in want]
    with mp.Pool(min(3, len(todo) or 1)) as pool:
        pool.map(_one, todo, 1)


def _one(mk):
    b = mk()
    pack(bake(b), os.path.join(ROOT, "models", "car-" + b.name + ".glb"))
