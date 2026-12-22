"""The things that stand round a racetrack, built once here and used at every venue on Full and Ultra: a covered grandstand bay, the
timing tower, a floodlight pole, race transporters, a pickup with its trailer, a pop-up canopy, a pit garage bay, a concession trailer,
portable toilets, an ambulance, bleachers, truss gantries, and the small stuff (cart, table, bins, tyre stack, speaker pole, flags).
Our own work, modelled in this file as numbers: change one and re-run.

Writes models/venue-kit.glb, one mesh a part. Every corner carries its colour with the soft shade of whatever is near it already in
it (rays cast here, so the game pays nothing for it), and _MAT, four bytes: paint slot (0 fixed, 1 or 2 = the colour that copy is
given), roughness, metalness, glow (lamps and lit windows at night). src/vis/venue-kit.js places them.

Units are metres in the game's own axes: x along the track, y up, +z toward the track (the front of a part), y = 0 the ground.

Run from the repo root:   python3.11 tools/blender/venue-kit.py
Needs:  python3.11 -m pip install bpy numpy      (a few seconds to run; Blender is only used for its ray caster)
"""
import json, math, os, struct, zlib
import numpy as np
import bpy                                      # noqa: F401  (mathutils comes with it)
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
PI = math.pi

#            colour   rough metal slot glow
MAT = dict(
    conc=(0xBDB7A8, .92, 0, 0, 0), conc2=(0xA39D8F, .95, 0, 0, 0), nose=(0xD0CABB, .9, 0, 0, 0), alu=(0xB9BDC0, .42, .75, 0, 0), alu2=(0x9EA3A7, .5, .7, 0, 0),
    steel=(0x7F868C, .5, .6, 0, 0), dsteel=(0x4A4F55, .55, .5, 0, 0), white=(0xE6E3DA, .55, 0, 0, 0), cream=(0xD9D2BF, .75, 0, 0, 0), black=(0x1B1C1E, .7, 0, 0, 0),
    rubber=(0x18191A, .92, 0, 0, 0), rim=(0xA8ADB2, .35, .8, 0, 0), chrome=(0xC9CDD1, .15, 1, 0, 0), glass=(0x18222A, .06, 0, 0, 0), litglass=(0x26323A, .08, 0, 0, .55),
    roof=(0x6D747B, .5, .45, 0, 0), roofd=(0x34383D, .6, .3, 0, 0), under=(0xC9CBC9, .7, .1, 0, 0), block=(0xB5AE9E, .95, 0, 0, 0), wood=(0x8A6A45, .85, 0, 0, 0), yellow=(0xD9A021, .6, 0, 0, 0),
    red=(0xA8241E, .45, 0, 0, 0), blue=(0x1D4787, .5, 0, 0, 0), p1=(0xFFFFFF, .32, .05, 1, 0), p2=(0xFFFFFF, .4, .05, 2, 0), cloth1=(0xFFFFFF, .85, 0, 1, 0), cloth2=(0xFFFFFF, .85, 0, 2, 0),
    lamp=(0xF2EEE2, .3, 0, 0, 1), tail=(0x7A1410, .3, 0, 0, .15), amber=(0xC77A18, .3, 0, 0, .15), mat=(0x2B2D30, .95, 0, 0, 0), door=(0x56605F, .5, .1, 0, 0), wind=(0x2F4F7F, .8, 0, 0, 0), green=(0x2C5B3C, .7, 0, 0, 0),
    plast=(0x3A6EA8, .6, 0, 0, 0))


def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return X @ Y @ Z


class Part:
    def __init__(self, name, ground=True):
        self.name, self.ground, self.T = name, ground, []            # T: (positions 3x3, normals 3x3, material)

    def tri(self, p, n, m): self.T.append((np.asarray(p, float), np.asarray(n, float), m))

    def quad(self, a, b, c, d, m, n=None, two=False):
        a, b, c, d = (np.asarray(v, float) for v in (a, b, c, d))
        if n is None: n = np.cross(b - a, c - a); n = n / (np.linalg.norm(n) or 1)
        ns = [n] * 4 if np.ndim(n) == 1 else n
        self.tri([a, b, c], [ns[0], ns[1], ns[2]], m); self.tri([a, c, d], [ns[0], ns[2], ns[3]], m)
        if two: self.tri([a, c, b], [-ns[0], -ns[2], -ns[1]], m); self.tri([a, d, c], [-ns[0], -ns[3], -ns[2]], m)

    def box(self, x, y, z, w, h, d, m, r=None, bev=0, g=0, skip=""):
        """centre, size; r = (rx, ry, rz); bev rounds the edges (looks only: the flats keep their own normal); g = cut the faces every g
        metres so the baked shade has corners to live on; skip = faces nobody can see, as letters: b(ottom) t(op) l(eft -x) r f(ront +z) k(back)"""
        R = rot(*r) if r else np.eye(3); C = np.array([x, y, z]); H = np.array([w, h, d]) / 2
        faces = {"r": (0, 1), "l": (0, -1), "t": (1, 1), "b": (1, -1), "f": (2, 1), "k": (2, -1)}
        b = min(bev, H.min() * .95)
        for key, (ax, s) in faces.items():
            if key in skip: continue
            u, v = (ax + 1) % 3, (ax + 2) % 3
            if s < 0: u, v = v, u
            n = np.zeros(3); n[ax] = s
            nu = max(1, math.ceil(2 * H[u] / g)) if g else 1; nv = max(1, math.ceil(2 * H[v] / g)) if g else 1
            def P(i, j):
                p = np.zeros(3); p[ax] = s * H[ax]; p[u] = (2 * i / nu - 1) * (H[u] - b); p[v] = (2 * j / nv - 1) * (H[v] - b); return C + R @ p
            for i in range(nu):
                for j in range(nv): self.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), m, R @ n)
        if b:
            e = np.eye(3)
            for ax in range(3):                                      # the twelve edges, blending from one flat to the next
                u, v = (ax + 1) % 3, (ax + 2) % 3
                for su in (-1, 1):
                    for sv in (-1, 1):
                        q = []
                        for (sa, wh) in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
                            p = np.zeros(3); p[ax] = sa * (H[ax] - b); p[u] = su * (H[u] - (0 if wh == 0 else b)); p[v] = sv * (H[v] - (b if wh == 0 else 0))
                            q.append((C + R @ p, R @ (e[u] * su if wh == 0 else e[v] * sv)))
                        if su * sv < 0: q = q[::-1]
                        self.quad(*[k[0] for k in q], m, [k[1] for k in q])
            for sx in (-1, 1):
                for sy in (-1, 1):
                    for sz in (-1, 1):
                        S = np.array([sx, sy, sz]); q = []
                        for ax in range(3):
                            p = S * (H - b); p[ax] = S[ax] * H[ax]; q.append((C + R @ p, R @ (e[ax] * S[ax])))
                        if sx * sy * sz < 0: q = q[::-1]
                        self.tri([k[0] for k in q], [k[1] for k in q], m)

    def rod(self, a, b, r, m, n=6, r2=None, caps=True):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); d /= L; r2 = r if r2 is None else r2
        t = np.array([1., 0, 0]) if abs(d[0]) < .8 else np.array([0, 1., 0]); u = np.cross(d, t); u /= np.linalg.norm(u); v = np.cross(d, u)
        ang = [2 * PI * i / n for i in range(n + 1)]; D = [u * math.cos(q) + v * math.sin(q) for q in ang]
        for i in range(n):
            p, q = D[i], D[i + 1]
            self.quad(a + p * r, a + q * r, b + q * r2, b + p * r2, m, [p, q, q, p])
            if caps:
                self.tri([a, a + q * r, a + p * r], [-d] * 3, m); self.tri([b, b + p * r2, b + q * r2], [d] * 3, m)

    def wheel(self, x, z, r, w, side, n=12):
        """a tyre standing on y=0 whose outer face is at z, side = +1 faces +z"""
        z0 = z - side * w; b = min(.05, r * .12)
        for (za, ra), (zb, rb), m in (((z0, r), (z - side * b, r), "rubber"), ((z - side * b, r), (z, r - b), "rubber"), ((z, r - b), (z - side * .02, r * .6), "rubber"), ((z - side * .02, r * .6), (z - side * .07, r * .6 * .55), "rim"), ((z - side * .07, r * .6 * .55), (z - side * .02, r * .17), "rim"), ((z - side * .02, r * .17), (z - side * .02, .001), "chrome")):
            for i in range(n):
                a0, a1 = 2 * PI * i / n, 2 * PI * (i + 1) / n
                P = lambda a, zz, rr: np.array([x + math.cos(a) * rr, r + math.sin(a) * rr, zz])
                q = [P(a0, za, ra), P(a1, za, ra), P(a1, zb, rb), P(a0, zb, rb)]
                nz = (ra - rb); dz = (zb - za); f = lambda a: np.array([math.cos(a) * dz * side, math.sin(a) * dz * side, nz * side]) / (math.hypot(dz, nz) or 1)
                ns = [f(a0), f(a1), f(a1), f(a0)]
                if side < 0: q, ns = q[::-1], ns[::-1]
                self.quad(*q, m, ns)

    def prism(self, pts, z0, z1, m, axis="z", caps=True):
        """a flat outline (x, y), anticlockwise seen from +z, pushed from z0 to z1 (axis "x": the outline is (z, y) seen from -x... pushed along x)"""
        f = (lambda p, k: np.array([p[0], p[1], k])) if axis == "z" else (lambda p, k: np.array([k, p[1], -p[0]]))
        n = len(pts); c = np.mean(pts, 0)
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]; self.quad(f(a, z0), f(b, z0), f(b, z1), f(a, z1), m)
        if caps:
            for t in ears(pts):
                self.quad(f(pts[t[0]], z1), f(pts[t[1]], z1), f(pts[t[2]], z1), f(pts[t[2]], z1), m); self.quad(f(pts[t[2]], z0), f(pts[t[1]], z0), f(pts[t[0]], z0), f(pts[t[0]], z0), m)

    def sheet(self, o, u, v, m, pitch=.3, amp=.03, two=True, nv=1):
        """corrugated sheet: from corner o, ribs run along v, repeat along u"""
        o, u, v = (np.asarray(k, float) for k in (o, u, v)); L = np.linalg.norm(u); n = max(1, round(L / pitch)); N = np.cross(u, v); N /= np.linalg.norm(N); U = u / n
        prof = [(0, 0), (.32, 0), (.42, 1), (.58, 1), (.68, 0)]
        pts = [o + U * (i + a) + N * amp * h for i in range(n) for a, h in prof] + [o + u]
        for i in range(len(pts) - 1):
            for j in range(nv): self.quad(pts[i] + v * j / nv, pts[i + 1] + v * j / nv, pts[i + 1] + v * (j + 1) / nv, pts[i] + v * (j + 1) / nv, m, two=two)

    def truss(self, a, b, h, m, up=(0, 1, 0), n=8, r=.035, web=.022):
        a, b, up = (np.asarray(k, float) for k in (a, b, up)); d = (b - a) / n; H = up * h
        self.rod(a, b, r, m, 5, caps=False); self.rod(a + H, b + H, r, m, 5, caps=False)
        for i in range(n):
            p, q = a + d * i, a + d * (i + 1)
            self.rod(p + (H if i % 2 else 0), q + (0 if i % 2 else H), web, m, 4, caps=False)

    def rail(self, a, b, m="alu2", h=1.05, n=None, mid=2, r=.022):
        a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); n = n or max(1, round(L / 1.8)); U = np.array([0, 1., 0])
        for i in range(n + 1): p = a + (b - a) * i / n; self.rod(p, p + U * h, r, m, 5, caps=False)
        for k in range(mid + 1): y = h * (1 - k / (mid + 1)); self.rod(a + U * y, b + U * y, r, m, 5, caps=False)


def ears(pts):
    P = [np.asarray(p, float) for p in pts]; ix = list(range(len(P))); out = []
    cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(ix) > 3:
        for k in range(len(ix)):
            a, b, c = ix[k - 1], ix[k], ix[(k + 1) % len(ix)]
            if cr(P[a], P[b], P[c]) <= 1e-9: continue
            if any(cr(P[a], P[b], P[q]) > 0 and cr(P[b], P[c], P[q]) > 0 and cr(P[c], P[a], P[q]) > 0 for q in ix if q not in (a, b, c)): continue
            out.append((a, b, c)); ix.pop(k); break
        else: ix.pop(0)
    return out + [tuple(ix)]


# ------------------------------------------------------------------------------------------------ the parts
PARTS = []
def part(name, ground=True): p = Part(name, ground); PARTS.append(p); return p


def stand():
    """one 18.5 m bay of the covered grandstand: the front row's middle is at z = 0 and the rows climb back toward -z (11 rows, 0.9 m deep,
    0.46 m up: buildStripScene's numbers, so the crowd sits on the benches). A stair runs up the left end"""
    p = part("stand"); W, rows = 18.5, 11; aw = 1.3
    prof = []                                                         # the stepped concrete, cast in one
    for i in range(rows):
        z, y = -i * .9, .45 + i * .46; prof += [(z + .45, y - .46 if i else 0), (z + .45, y)]
    for i in range(rows):
        z, y = -i * .9, .45 + i * .46; yb = y - .46 if i else 0
        for k in range(8):
            x0, x1 = W * k / 8, W * (k + 1) / 8
            p.quad([x0, yb, z + .45], [x1, yb, z + .45], [x1, y - .05, z + .45], [x0, y - .05, z + .45], "conc2")
            p.quad([x0, y - .05, z + .45], [x1, y - .05, z + .45], [x1, y, z + .43], [x0, y, z + .43], "nose")
            p.quad([x0, y, z + .43], [x1, y, z + .43], [x1, y, z - .45], [x0, y, z - .45], "conc")
        # bench: an aluminium plank on brackets, clear of the stair
        p.box((aw + W) / 2 + .1, y + .1, z - .1, W - aw - .5, .05, .3, "alu", bev=.012)
        for k in range(5): p.box(aw + .5 + k * (W - aw - .9) / 4, y + .04, z - .1, .06, .1, .2, "dsteel", skip="tb")
        # stair: a half step between rows, a yellow edge
        p.box(aw / 2 + .05, y - .23 + .115, z + .56, aw, .23, .24, "conc", skip="bk")
        p.box(aw / 2 + .05, y + .004, z + .40, aw, .012, .05, "yellow", skip="b"); p.box(aw / 2 + .05, y - .226, z + .655, aw, .012, .04, "yellow", skip="b")
    top = .45 + (rows - 1) * .46; zb = -(rows - .5) * .9
    for z0, z1 in ((.3, -2.2), (-3.2, -5.8), (-6.7, -9.2)):           # the handrail up the stair, in three lengths
        f = lambda z: .45 - z / .9 * .46; p.rail([aw + .18, f(z0), z0], [aw + .18, f(z1), z1], "yellow", .95, 2, 1)
    # front walkway rail and kick panel
    p.rail([0, .02, 1.02], [W, .02, 1.02], "alu2", 1.0, 10, 1)
    # the back wall: block to head height, corrugated windscreen above
    p.box(W / 2, 1.6, zb - .25, W, 3.2, .3, "block", g=2.4, skip="b"); p.sheet([0, 3.2, zb - .16], [W, 0, 0], [0, 4.4, 0], "wind", .42, .035)
    # roof: raked steel columns behind, trussed rafters reaching over the seats, purlins, corrugated deck, a deep fascia
    yr, zr = 11.0, zb - .1
    for x in (0.15, W / 2):
        p.box(x, yr / 2, zr, .14, yr, .3, "steel"); p.box(x, yr / 2, zr + .15, .3, yr, .03, "steel"); p.box(x, yr / 2, zr - .15, .3, yr, .03, "steel")
        p.box(x, .15, zr, .6, .3, .7, "conc")
        a, b = np.array([x, yr - .7, zr]), np.array([x, yr + .15, zr + 7.6])
        p.truss(a, b, .55, "steel", n=9, r=.05, web=.03); p.rod([x, yr - 3.0, zr + .1], a + (b - a) * .42, .06, "steel", 6)
    for k in range(7):
        t = k / 6; p.box(W / 2, yr - .7 + .62 + .85 * t, zr + 7.6 * t, W, .14, .08, "alu2", skip="lr")
    p.sheet([W, yr + .02, zr - .5], [-W, 0, 0], [0, .92, 8.3], "roof", .5, .05, two=False)
    p.sheet([0, yr - .0, zr - .5], [W, 0, 0], [0, .92, 8.3], "under", .5, .05, two=False)
    p.box(W / 2, yr + .75, zr + 7.85, W, .75, .1, "white", g=3, skip="lr"); p.box(W / 2, yr + .4, zr + 7.91, W, .07, .06, "blue", skip="lr"); p.box(W / 2, yr + 1.14, zr + 7.88, W, .06, .2, "roofd", skip="lr")
    for x in (3.5, 9.25, 15):                                         # floodlights and speakers under the eave
        p.box(x, yr + .22, zr + 6.6, 1.5, .1, .32, "dsteel"); p.box(x, yr + .165, zr + 6.6, 1.4, .02, .26, "lamp", skip="t")
    p.box(6.4, yr + .05, zr + 7.2, .5, .45, .4, "black", (-.5, 0, 0), .03)


def standend():
    """the closed end of a run of stands: the stepped side wall and its rail"""
    p = part("standend"); pts = [(.45, 0)]
    for i in range(11): z, y = -i * .9, .45 + i * .46; pts += [(z + .45, y), (z - .45, y)]
    pts += [(-9.45, 0)]
    p.prism([(-a, b) for a, b in pts][::-1], -.12, .12, "conc2", "x")
    f = lambda z: .45 - z / .9 * .46 + .1
    p.rail([0, f(.4), .4], [0, f(-9.2), -9.2], "alu2", 1.05, 7, 2)
    p.sheet([.02, 3.2, -9.55], [0, 0, 3.0], [0, 4.4, 0], "wind", .42, .03)


def tower():
    """the timing tower: block ground floor, siding above, a glazed control room with a balcony. Middle at the origin, the glass faces +z and
    +x (toward the tree). The game hangs the raceway sign on the front at y 5.2 (z 3.01)"""
    p = part("tower")
    p.box(0, .15, 0, 10.6, .3, 6.6, "conc", bev=.03); p.box(0, 1.75, 0, 10, 2.9, 5.9, "block", g=1.5, skip="tb")
    for s in (1, -1): p.sheet([-5 * s, 3.2, 2.98 * s], [10 * s, 0, 0], [0, 3.2, 0], "cream", .33, .03, two=False, nv=2)
    for s in (1, -1): p.sheet([5 * s, 3.2, 2.98 * s], [0, 0, -5.96 * s], [0, 3.2, 0], "cream", .33, .03, two=False, nv=2)
    p.box(0, 3.22, 0, 10.2, .14, 6.15, "roofd")
    for x, z in ((-5, 3), (5, 3), (-5, -3), (5, -3)): p.box(x, 4.8, z, .16, 3.2, .16, "white")
    # ground floor: a roll-up door, an office door, two windows on the track side; a window and a door toward the tree
    p.box(-2.9, 1.55, 2.93, 3.2, 2.5, .1, "door"); [p.box(-2.9, .5 + k * .28, 2.985, 3.1, .02, .02, "dsteel", skip="blr") for k in range(9)]; p.box(-2.9, 2.86, 2.98, 3.5, .14, .16, "white")
    def win(x, y, z, w, h, ry=0, lit="litglass", mul=2):
        c, s = math.cos(ry), math.sin(ry); at = lambda dx, dz: (x + dx * c + dz * s, z - dx * s + dz * c)
        a = at(0, .02); p.box(a[0], y, a[1], w, h, .05, lit, (0, ry, 0))
        for dx, dy, ww, hh in ((0, h / 2, w + .16, .1), (0, -h / 2, w + .22, .12), (-w / 2, 0, .1, h), (w / 2, 0, .1, h)): a = at(dx, .05); p.box(a[0], y + dy, a[1], ww, hh, .1, "white", (0, ry, 0))
        for k in range(1, mul): a = at(-w / 2 + w * k / mul, .045); p.box(a[0], y, a[1], .05, h, .06, "white", (0, ry, 0))
    p.box(.15, 1.32, 2.95, 1.0, 2.1, .08, "blue"); p.box(.15, 1.7, 3.0, .6, .9, .03, "glass"); p.box(.5, 1.25, 3.02, .05, .16, .06, "chrome"); p.box(.15, 2.6, 3.3, 1.7, .08, .9, "roofd")
    win(2.0, 1.75, 2.95, 1.5, 1.2); win(3.9, 1.75, 2.95, 1.5, 1.2); win(4.99, 1.75, .9, 2.2, 1.2, PI / 2, mul=3); win(4.99, 4.9, -.4, 3.4, 1.1, PI / 2, mul=4)
    for x in (-3.2, 3.2): win(x, 4.1, 3.0, 2.2, .75, mul=3)
    # flat roof, its parapet and the balcony rail round the control room
    p.box(0, 6.5, 0, 10.9, .3, 6.9, "roofd", bev=.04, g=2); p.box(0, 6.42, 3.47, 10.96, .34, .06, "white"); p.box(5.47, 6.42, 0, .06, .34, 6.96, "white")
    p.rail([-5.2, 6.65, 3.25], [5.2, 6.65, 3.25], "alu2", 1.05, 7, 3); p.rail([5.2, 6.65, 3.25], [5.2, 6.65, -3.2], "alu2", 1.05, 4, 3); p.rail([-5.2, 6.65, 3.25], [-5.2, 6.65, -3.2], "alu2", 1.05, 4, 3)
    # the control room: a low wall, glass leaning out all round, a deep eave
    p.box(0, 7.1, 0, 7, .9, 4.6, "cream", skip="b"); y0, y1, o = 7.55, 9.35, .28
    for (ax, az, bx, bz, n) in ((-3.5, 2.3, 3.5, 2.3, 7), (3.5, 2.3, 3.5, -2.3, 4), (-3.5, -2.3, -3.5, 2.3, 4), (3.5, -2.3, -3.5, -2.3, 6)):
        ex = lambda x, z, k: (x + math.copysign(o, x) * k, z + math.copysign(o, z) * k)
        A, B, A1, B1 = (ax, az), (bx, bz), ex(ax, az, 1), ex(bx, bz, 1)
        for i in range(n):
            t, u = i / n, (i + 1) / n; L = lambda P, Q, k: (P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k)
            a, b, c, d = L(A, B, t), L(A, B, u), L(A1, B1, u), L(A1, B1, t)
            p.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], "litglass")
            p.rod([a[0], y0, a[1]], [d[0], y1, d[1]], .045, "white", 4, caps=False)
    p.box(0, 7.56, 0, 7.16, .1, 4.76, "white"); p.box(0, 9.5, 0, 9.0, .34, 6.5, "roofd", bev=.05, g=1.5); p.box(0, 9.31, 0, 8.6, .05, 6.1, "under", skip="t")
    p.box(0, 8.0, 0, 5.4, .75, .6, "dsteel"); [p.box(x, 8.6, .1, .55, .4, .06, "litglass", (-.15, 0, 0)) for x in (-2, -1.2, -.4, .4, 1.2, 2)]     # the desk and its screens, seen through the glass at night
    # up top: air conditioner, dishes, a mast with guys, horn speakers, an anemometer
    p.box(-2.2, 10.1, -.8, 1.5, .85, 1.1, "alu2", bev=.03); p.rod([-2.2, 10.53, -.8], [-2.2, 10.56, -.8], .4, "black", 12); p.box(1.6, 9.95, -1.4, .8, .5, .8, "steel", bev=.02)
    p.rod([-3.5, 9.6, -1.5], [-3.5, 17.0, -1.5], .05, "steel", 6, .03); [p.rod([-3.5, 14.0, -1.5], [x, 9.65, z], .008, "dsteel", 3, caps=False) for x, z in ((-1.2, 1.5), (-4.4, 2.0), (-1.0, -3))]
    for y in (13.2, 15.2): p.rod([-4.0, y, -1.5], [-3.0, y, -1.5], .02, "steel", 4)
    for x in (3.4, 3.9): p.rod([x, 10.1, 2.7], [x, 10.1, 3.15], .07, "white", 10, .24); p.rod([x, 9.6, 2.7], [x, 10.1, 2.7], .03, "steel", 5)
    # stair up the back left corner
    n = 16
    for i in range(n): p.box(-5.75, .35 + i * 6.3 / n, 2.6 - i * 5.0 / n, 1.0, .05, .32, "steel")
    for x in (-5.25, -6.25): p.rod([x, .1, 2.9], [x, 6.55, -2.3], .05, "steel", 5); p.rod([x, 1.1, 2.9], [x, 7.55, -2.3], .022, "alu2", 5); [p.rod([x, .1 + 6.45 * t, 2.9 - 5.2 * t], [x, 1.1 + 6.45 * t, 2.9 - 5.2 * t], .02, "alu2", 5) for t in (0, .25, .5, .75, 1)]


def pole():
    """a floodlight pole, 18 m, its heads hung toward +z"""
    p = part("pole"); p.rod([0, 0, 0], [0, .7, 0], .42, "conc", 10); p.box(0, .73, 0, .56, .05, .56, "steel")
    for x in (-.2, .2): [p.rod([x, .72, z], [x, .86, z], .025, "dsteel", 5) for z in (-.2, .2)]
    p.rod([0, .75, 0], [0, 18.2, 0], .2, "alu2", 10, .1); p.box(0, 1.6, .17, .14, .4, .05, "dsteel")
    for i in range(16): p.rod([-.17, 9.3 + i * .5, -.0], [.17, 9.3 + i * .5, 0], .014, "steel", 4)
    for y in (17.3, 18.15): p.box(0, y, .22, 2.9, .1, .1, "steel"); p.rod([0, y - .5, .06], [-.9, y, .2], .025, "steel", 4); p.rod([0, y - .5, .06], [.9, y, .2], .025, "steel", 4)
    for y in (17.3, 18.15):
        for x in (-1.15, -.38, .38, 1.15):
            c = np.array([x, y - .1, .45]); R = rot(.72, 0, 0); q = lambda a, b, d: c + R @ np.array([a, b, d])
            p.rod(q(0, 0, -.18), q(0, 0, .12), .1, "dsteel", 8, .27); p.rod(q(0, 0, .12), q(0, 0, .14), .25, "lamp", 12); p.box(*q(0, .22, .24), .5, .02, .26, "dsteel", (.72, 0, 0)); p.rod([x, y, .24], q(0, 0, -.15), .03, "steel", 4)


def cabwheels(p, xs, r, w, half):
    for x in xs:
        for s in (1, -1): p.wheel(x, half * s, r, w, s)


def rig_(p):
    """a race transporter, tractor and trailer, 19 m, nose to +x"""
    # trailer: ribbed sides, rounded corners, belly boxes, doors, lamps
    p.box(0, 2.55, 0, 14.6, 2.95, 2.56, "p1", bev=.09, g=2.5); p.box(0, 1.42, 0, 14.63, .22, 2.6, "p2", bev=.02); p.box(0, 3.72, 0, 14.63, .1, 2.6, "p2"); p.box(0, .95, 0, 13.6, .5, 2.3, "black", skip="t")
    for s in (1, -1):
        p.box(1.0, .82, 1.2 * s, 5.4, .72, .12, "alu", bev=.02); [p.box(-1.2 + k * 1.1, .82, 1.27 * s, .9, .55, .02, "alu2") for k in range(5)]
        [p.box(-7.0 + k * 2.0, 4.0, 1.24 * s, .1, .05, .05, "amber") for k in range(8)]
        p.box(-7.31, 1.3, .95 * s, .03, .14, .3, "tail"); p.box(4.9, .55, .85 * s, .12, 1.1, .12, "steel")
    p.box(-7.32, 2.55, 0, .03, 2.6, .04, "dsteel"); [p.rod([-7.34, 1.5, z], [-7.34, 3.8, z], .025, "chrome", 5) for z in (-.35, .35)]
    p.box(2.2, 2.3, 1.29, .85, 1.95, .03, "p1"); p.box(2.2, 2.75, 1.31, .5, .6, .02, "glass"); [p.box(2.2, .35 + .28 * k, 1.5 + .12 * (2 - k), .9, .04, .28, "alu2") for k in range(3)]
    p.box(-2, 4.12, 0, 1.4, .22, 1.2, "white", bev=.04); p.box(3, 4.12, 0, 1.4, .22, 1.2, "white", bev=.04)
    for x in (-5.4, -4.3): cabwheels(p, [x], .5, .5, 1.24)
    for s in (1, -1): p.box(-4.85, 1.13, 1.0 * s, 2.5, .05, .6, "black"); p.box(-6.6, .65, .8 * s, .03, .6, .55, "rubber")
    # tractor: long nose, sleeper, stacks, tanks, steps
    p.box(7.35, 2.45, 0, 1.9, 2.7, 2.42, "p1", bev=.12); p.box(9.0, 2.05, 0, 1.6, 1.95, 2.4, "p1", bev=.1)
    p.prism([(9.75, 2.0), (10.25, 2.0), (9.8, 3.0), (9.2, 3.35), (8.3, 3.45), (8.3, 3.0)], -1.13, 1.13, "p1"); p.quad([10.27, 2.05, 1.05], [10.27, 2.05, -1.05], [9.83, 2.98, -1.02], [9.83, 2.98, 1.02], "glass")
    p.prism([(9.75, 1.0), (11.75, 1.0), (11.78, 1.75), (11.6, 1.95), (9.75, 2.12)], -.85, .85, "p1")
    p.box(11.79, 1.42, 0, .06, .95, 1.25, "chrome", bev=.02); [p.box(11.83, 1.05 + k * .13, 0, .02, .04, 1.15, "black") for k in range(7)]
    for s in (1, -1):
        p.box(9.3, 2.5, 1.2 * s, .95, .75, .03, "glass"); p.box(8.7, 1.75, 1.215 * s, .02, 1.5, .01, "black"); p.box(10.7, 1.15, 1.0 * s, 1.7, .12, .55, "p1", bev=.05); p.box(11.5, 1.02, 1.0 * s, .22, .38, .5, "p1", bev=.05); p.box(11.66, 1.2, .98 * s, .06, .22, .36, "lamp", bev=.02)
        p.rod([7.5, .75, .9 * s], [9.0, .75, .9 * s], .32, "chrome", 12); p.rod([8.35, 1.4, 1.27 * s], [8.35, 4.35, 1.27 * s], .085, "chrome", 8); p.rod([8.35, 1.7, 1.27 * s], [8.35, 3.0, 1.27 * s], .12, "alu", 8)
        p.box(9.95, 2.55, 1.42 * s, .1, .5, .22, "chrome", bev=.02); p.rod([9.7, 2.5, 1.2 * s], [9.95, 2.5, 1.4 * s], .02, "chrome", 4); p.box(9.3, .75, 1.12 * s, .6, .06, .25, "alu2")
    p.box(11.85, .72, 0, .25, .42, 2.45, "chrome", bev=.05); p.box(9.0, .85, 0, 5.4, .3, 1.0, "black"); p.box(6.2, 1.05, 0, 1.2, .1, 1.0, "dsteel"); [p.box(9.0, 3.52, z, .12, .08, .12, "amber") for z in (-.8, -.4, 0, .4, .8)]
    cabwheels(p, [10.75], .5, .32, 1.2); cabwheels(p, [6.3, 7.4], .5, .5, 1.22)


def rig(): rig_(part("rig"))


def hauler():
    """the transporter with its awning out and the car on stands (the numbers of stripKitHauler, which it stands in for)"""
    p = part("hauler"); rig_(p)
    # awning on two posts, the pit floor, tool chests, drums, the car on stands
    p.quad([-6.25, 3.92, 1.3], [-6.25, 3.55, 4.6], [6.25, 3.55, 4.6], [6.25, 3.92, 1.3], "cloth2", two=True); p.quad([-6.25, 3.55, 4.6], [-6.25, 3.25, 4.62], [6.25, 3.25, 4.62], [6.25, 3.55, 4.6], "cloth1", two=True)
    for x in (-6.1, 0, 6.1): p.rod([x, 0, 4.55], [x, 3.55, 4.55], .035, "alu2", 6); p.rod([x, 3.85, 1.35], [x, 3.5, 4.55], .025, "alu2", 4, caps=False)
    p.box(0, .012, 3.4, 12, .024, 4.4, "mat", skip="b", g=1.5)
    for x, w, h, m in ((-4.4, 1.6, 1.1, "red"), (-2.6, 1.0, .9, "black"), (3.6, 1.1, 1.0, "red")):
        p.box(x, h / 2 + .06, 1.8, w, h - .12, .58, m, bev=.02); [p.box(x, .25 + k * (h - .3) / 4, 2.1, w - .08, .012, .02, "chrome") for k in range(5)]; p.box(x, h + .01, 1.8, w + .02, .03, .6, "black"); [p.rod([x + a * (w / 2 - .12), .05, z], [x + a * (w / 2 - .12), .05, z + .06], .05, "rubber", 6) for a in (-1, 1) for z in (1.6, 1.95)]
    p.rod([4.7, 0, 1.85], [4.7, .88, 1.85], .29, "blue", 12); p.rod([5.35, 0, 1.9], [5.35, .88, 1.9], .29, "black", 12); [p.rod([5.35, y, 1.9], [5.35, y + .03, 1.9], .3, "black", 12) for y in (.3, .6)]
    doorslammer(p, .5, 3.95, .26)


def loft(p, st, m, mf=None):
    """a car body from stations along x: [x, bottom, top, half width at the sill, half width at the top, corner]; m paints it, mf(x, up) may say otherwise"""
    def ring(s):
        x, b, t, w0, w1, c = s; pts = [(w0 * .97, b), (w0, b + (t - b) * .35), (w0 * .4 + w1 * .6, t - c), (w1 - c * .35, t - c * .22), (w1 * .55, t), (0, t + .012)]
        return [np.array([x, y, z]) for z, y in pts] + [np.array([x, y, -z]) for z, y in pts[-2::-1]]
    R = [ring(s) for s in st]; k = len(R[0]); N = [[np.zeros(3) for _ in range(k)] for _ in R]; F = []
    for i in range(len(R) - 1):
        for j in range(k - 1):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; P = [R[a][b] for a, b in q]; q, P = q[::-1], P[::-1]; nn = np.cross(P[1] - P[0], P[2] - P[0]) + np.cross(P[2] - P[0], P[3] - P[0]); F.append((q, nn))
            for a, b in q: N[a][b] += nn
    for q, nn in F:
        u = nn / (np.linalg.norm(nn) or 1); ns = []
        for a, b in q: v = N[a][b] / (np.linalg.norm(N[a][b]) or 1); ns.append(v if v @ u > .72 else u)
        xs = np.mean([R[a][b][0] for a, b in q]); p.quad(*[R[a][b] for a, b in q], (mf(xs, u[1]) if mf else m), ns)
    for e, s in ((0, -1), (-1, 1)):
        c = np.mean(R[e], 0)
        for j in range(k):
            a, b = R[e][j], R[e][(j + 1) % k]; t = [c, b, a] if s < 0 else [c, a, b]; t = t[::-1]; p.tri(t, [[s, 0, 0]] * 3, m)


def at(p, dx, dy, dz, k0, ry=0):
    """move everything added since k0"""
    R = rot(0, ry, 0)
    for i in range(k0, len(p.T)): a, n, m = p.T[i]; p.T[i] = (a @ R.T + [dx, dy, dz], n @ R.T, m)


def doorslammer(p, x, z, lift=0):
    k = len(p.T)
    loft(p, [[-2.3, .42, .98, .82, .74, .08], [-1.9, .24, 1.0, .93, .8, .1], [-1.3, .2, .98, .97, .82, .12], [-.4, .18, .93, .93, .82, .1], [.7, .18, .91, .92, .8, .1], [1.4, .2, .87, .94, .8, .12], [2.0, .22, .76, .9, .74, .12], [2.35, .3, .6, .78, .66, .08]], "p1")
    loft(p, [[-1.75, .92, .99, .7, .62, .03], [-.95, .9, 1.33, .72, .52, .1], [-.3, .9, 1.38, .73, .54, .1], [.1, .9, 1.34, .73, .54, .1], [.95, .86, .92, .74, .66, .03]], "p1", mf=lambda q, up: "p1" if (up > .8 and -.9 < q < .08) or -1.02 < q < -.88 else "glass")
    p.box(1.05, 1.02, 0, .95, .26, .52, "p1", bev=.08); p.box(1.52, 1.04, 0, .04, .16, .4, "black"); p.box(-2.25, 1.26, 0, .4, .03, 1.62, "p2", bev=.012); [p.box(-2.15, 1.1, s * .55, .22, .3, .025, "p2") for s in (1, -1)]
    p.box(-2.31, .8, 0, .03, .14, 1.3, "tail"); p.box(2.33, .46, 0, .04, .16, 1.0, "black"); [p.box(2.22, .62, s * .56, .12, .12, .28, "lamp") for s in (1, -1)]; p.box(2.25, .2, 0, .35, .03, 1.5, "black")
    [p.rod([-2.5, .5, s * .28], [-3.1, .42, s * .28], .02, "dsteel", 5) for s in (1, -1)]; [p.rod([-3.1, .12, s * .28], [-3.1, .12, s * .28 + .05 * s], .12, "rubber", 10) for s in (1, -1)]
    for s in (1, -1): p.wheel(-1.32, s * .97, .43, .36, s, 12); p.wheel(1.36, s * .93, .33, .13, s, 12)
    at(p, x, lift, z, k)
    if lift: [p.box(x + a, lift / 2 + .06, z + s * .6, .2, lift + .1, .2, "red") for a in (-1.9, 1.7) for s in (1, -1)]


def pickup(p, x, z, m="p2"):
    k = len(p.T)
    loft(p, [[-2.75, .5, 1.12, .95, .93, .05], [-2.7, .42, 1.13, .98, .95, .05], [-.7, .4, 1.13, .98, .95, .05], [.6, .4, 1.13, .98, .93, .06], [1.4, .42, 1.12, .98, .92, .09], [2.4, .42, 1.06, .97, .88, .1], [2.68, .46, .92, .92, .82, .08]], m)
    loft(p, [[-.95, 1.08, 1.14, .9, .84, .03], [-.8, 1.08, 1.78, .9, .72, .08], [-.2, 1.08, 1.86, .9, .74, .08], [.45, 1.08, 1.82, .9, .73, .08], [1.25, 1.08, 1.13, .9, .82, .03]], m, mf=lambda q, up: m if up > .8 or -.35 < q < -.2 else "glass")
    p.box(-1.8, 1.1, 0, 1.75, .06, 1.5, "black"); p.box(2.7, .72, 0, .05, .26, 1.2, "black"); [p.box(2.66, .8, s * .74, .08, .18, .28, "lamp") for s in (1, -1)]; p.box(2.72, .48, 0, .16, .2, 1.9, "chrome", bev=.03); p.box(-2.8, .5, 0, .14, .18, 1.85, "chrome", bev=.03)
    [p.box(-2.77, .85, s * .86, .04, .3, .14, "tail") for s in (1, -1)]; [p.box(1.02, 1.25, s * 1.06, .1, .2, .16, "black", bev=.02) for s in (1, -1)]
    cabwheels(p, [-1.75, 1.75], .4, .27, .99); at(p, x, 0, z, k)


def trailer():
    """a pickup, its enclosed trailer, the car under a canopy and a golf cart (stripKitTrailer's layout)"""
    p = part("trailer")
    p.box(-2, 1.75, 0, 7.3, 2.3, 2.46, "p1", bev=.07, g=2.4); p.box(-2, .75, 0, 7.32, .3, 2.5, "alu", bev=.02); p.box(-2, .5, 0, 7.0, .2, 2.0, "black"); p.prism([(1.65, .62), (2.3, .9), (2.3, 2.3), (1.65, 2.88)], -1.15, 1.15, "p1")
    [p.box(-2, 2.88, z, 7.2, .04, .05, "alu") for z in (-1.2, 1.2)]; p.box(.4, 1.7, 1.245, .75, 1.8, .03, "p1"); p.box(.4, 1.7, 1.262, .7, 1.75, .005, "alu2"); p.box(-5.67, 1.75, 0, .04, 2.1, 2.2, "p1"); [p.box(-5.68, .85, s * 1.0, .04, .12, .3, "tail") for s in (1, -1)]; p.box(-1.5, 2.98, 0, .7, .14, .7, "white", bev=.03)
    for s in (1, -1): p.box(-2.05, .98, 1.2 * s, 2.0, .06, .22, "alu2"); p.wheel(-1.6, 1.26 * s, .36, .24, s, 12); p.wheel(-2.5, 1.26 * s, .36, .24, s, 12)
    p.rod([2.2, .52, .6], [3.4, .5, 0], .05, "black", 5); p.rod([2.2, .52, -.6], [3.4, .5, 0], .05, "black", 5); p.rod([2.7, 0, 0], [2.7, .8, 0], .04, "alu2", 6)
    pickup(p, 5.6, 0); canopy_(p, -2, 3.8, "cloth1"); p.box(-2, .012, 3.8, 3.2, .024, 3.2, "mat", skip="b"); doorslammer(p, -2, 3.8, .22)
    p.box(.45, .27, 2.4, .7, .42, .42, "plast", bev=.03); p.box(.45, .5, 2.4, .72, .06, .44, "white", bev=.02); chair(p, .8, 3.3, .5, "blue"); chair(p, .9, 4.4, 1.0, "red"); cart_(p, 3.6, 4.4)


def canopy_(p, x, z, m):
    k = len(p.T); H, h = 1.5, 2.25; top = [0, h + .95, 0]
    for i in range(4):
        a = [(-H, H), (H, H), (H, -H), (-H, -H)][i]; b = [(-H, H), (H, H), (H, -H), (-H, -H)][(i + 1) % 4]; M = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        A, B, C = [a[0], h, a[1]], [b[0], h, b[1]], [M[0] * .5, h + .42, M[1] * .5]
        for t in ([A, B, C], [B, top, C], [top, A, C]): t = [np.array(q, float) for q in t]; n = np.cross(t[1] - t[0], t[2] - t[0]); n /= np.linalg.norm(n); p.tri(t, [n] * 3, m); p.tri(t[::-1], [-n] * 3, m)
        p.quad([a[0], h - .28, a[1]], [b[0], h - .28, b[1]], B, A, m, two=True); p.rod([a[0], 0, a[1]], [a[0], h, a[1]], .025, "alu2", 5); p.box(a[0], .02, a[1], .2, .04, .2, "dsteel"); p.rod([a[0], h - .3, a[1]], [M[0], h - .02, M[1]], .014, "alu2", 4, caps=False)
    at(p, x, 0, z, k)


def chair(p, x, z, ry, m):
    k = len(p.T); p.box(0, .42, 0, .5, .03, .45, m); p.box(-.24, .72, 0, .03, .55, .45, m, (0, 0, .2)); [p.rod([a, 0, b], [-a, .6, b], .012, "dsteel", 4) for a in (-.24, .24) for b in (-.23, .23)]; at(p, x, 0, z, k, ry)


def cart_(p, x, z):
    k = len(p.T); loft(p, [[-.95, .28, .62, .52, .5, .06], [-.5, .24, .66, .56, .52, .06], [.2, .24, .4, .56, .54, .03], [.55, .24, .62, .55, .5, .08], [.95, .3, .52, .5, .42, .08]], "white")
    p.box(-.35, .72, 0, .5, .12, 1.0, "black", bev=.03); p.box(-.62, .98, 0, .1, .42, 1.0, "black", (0, 0, .15), .03); p.box(-.05, 1.86, 0, 1.7, .06, 1.16, "white", bev=.025); p.quad([.6, .7, .5], [.6, .7, -.5], [.42, 1.8, -.5], [.42, 1.8, .5], "glass", two=True)
    [p.rod([a, .6, s * .5], [b, 1.84, s * .5], .02, "black", 5) for a, b in ((.6, .42), (-.75, -.7)) for s in (1, -1)]; p.rod([.35, .6, .22], [.18, .95, .22], .02, "black", 5); [p.wheel(a, s * .58, .22, .18, s, 10) for a in (-.62, .68) for s in (1, -1)]; at(p, x, 0, z, k)


def canopy(): p = part("canopy"); canopy_(p, 0, 0, "cloth1"); p.box(0, .76, .7, 1.8, .04, .75, "white"); [p.rod([a, 0, .7], [a, .75, .7], .02, "dsteel", 4) for a in (-.8, .8)]; p.box(-.4, .88, .7, .45, .22, .3, "plast", bev=.02); chair(p, .6, -.5, 1.4, "blue"); chair(p, -.7, -.4, 1.8, "red")
def cart(): cart_(part("cart"), 0, 0)
def truck(): pickup(part("truck"), 0, 0, "p1")
def racer(): doorslammer(part("racer"), 0, 0)


def ambulance():
    p = part("ambulance"); p.box(-1.0, 1.75, 0, 3.7, 2.05, 2.2, "white", bev=.08, g=2); p.box(-1.0, 1.35, 0, 3.72, .3, 2.23, "red", bev=.01); p.box(.88, 2.86, 0, .16, .18, 1.9, "tail"); p.box(-2.8, 2.7, 0, .12, .12, 1.9, "tail")
    loft(p, [[.7, .5, 1.25, 1.0, .96, .05], [1.8, .48, 1.25, 1.0, .94, .08], [2.6, .48, 1.16, 1.0, .9, .1], [2.95, .52, 1.0, .94, .84, .08]], "white"); loft(p, [[.8, 1.2, 1.95, .95, .8, .08], [1.3, 1.2, 1.95, .95, .8, .08], [2.05, 1.2, 1.25, .94, .86, .03]], "white", mf=lambda q, up: "white" if up > .8 else "glass")
    p.box(1.3, 2.05, 0, .3, .12, 1.3, "red", bev=.03); p.box(2.97, .75, 0, .05, .3, 1.3, "black"); [p.box(2.93, .85, s * .78, .08, .2, .26, "lamp") for s in (1, -1)]; p.box(3.0, .52, 0, .16, .2, 1.95, "chrome", bev=.03); p.box(-1, .6, 0, 3.6, .3, 1.7, "black"); [p.box(-1.6, 2.2, s * 1.12, 1.0, .5, .02, "glass") for s in (1, -1)]; [p.box(0, 1.9, s * 1.115, .12, .5, .01, "red") for s in (1, -1)]; [p.box(0, 1.9, s * 1.115, .5, .12, .012, "red") for s in (1, -1)]
    cabwheels(p, [-1.6, 2.05], .42, .28, 1.05)


def concession():
    """a food trailer, its hatch up, facing +z"""
    p = part("concession"); p.box(0, 1.65, 0, 5.4, 2.2, 2.3, "p1", bev=.08, skip=""); p.box(0, .75, 0, 5.42, .34, 2.33, "p2", bev=.01); p.box(-.3, 1.85, 1.13, 3.4, 1.05, .06, "black"); p.box(-.3, 2.3, 1.17, 3.3, .1, .02, "lamp"); p.box(-.3, 1.32, 1.32, 3.6, .06, .42, "alu")
    p.box(-.3, 2.75, 1.65, 3.5, .05, 1.12, "p1", (-.32, 0, 0)); [p.rod([x, 2.0, 1.17], [x, 2.88, 2.1], .015, "steel", 4) for x in (-1.95, 1.35)]; p.box(-.3, 3.05, .95, 4.2, .62, .1, "p2", bev=.02); p.box(-.3, 3.05, 1.01, 3.9, .42, .02, "white"); p.box(1.6, 2.86, -.4, .8, .24, .8, "alu2", bev=.03)
    [p.box(-1.6 + k * .55, 1.42, 1.3, .1, .16, .1, m) for k, m in enumerate(("red", "yellow", "red", "white", "yellow"))]; [p.wheel(x, s * 1.16, .33, .22, s, 12) for x in (-.4, .4) for s in (1, -1)]; p.box(0, .5, 0, 5.2, .16, 1.9, "black"); p.rod([2.7, .5, 0], [3.8, .45, 0], .05, "black", 5); p.rod([3.6, 0, 0], [3.6, .7, 0], .04, "steel", 5); [p.box(x, .2, 1.0, .2, .4, .2, "conc2") for x in (-2.4, 2.4)]
    for x in (-3.9,): p.rod([x, 0, .8], [x, .95, .8], .3, "green", 12); p.rod([x, .95, .8], [x, 1.05, .8], .31, "black", 12, .2)


def loo():
    p = part("loo"); p.box(0, .08, 0, 1.15, .16, 1.15, "black"); p.box(0, 1.15, 0, 1.08, 2.0, 1.08, "p1", bev=.05); p.box(0, 1.12, .55, .72, 1.75, .02, "white"); p.box(.25, 1.1, .57, .06, .14, .03, "black"); [p.box(0, 1.85 + .05 * k, .565, .45, .02, .02, "black") for k in range(3)]; p.prism([(-.58, 2.12), (.58, 2.12), (.45, 2.3), (-.45, 2.3)], -.58, .58, "white"); p.rod([-.35, 2.2, -.35], [-.35, 2.55, -.35], .05, "black", 6)


def bleacher():
    """a small open aluminium bleacher, five rows, 6 m long: front row middle at z = 0, rows 0.75 deep and 0.56 up"""
    p = part("bleacher"); W = 6.0
    for i in range(5):
        y, z = .5 + i * .56, -i * .75; p.box(W / 2, y + .02, z, W, .05, .28, "alu", bev=.01); p.box(W / 2, y - .42, z + .38, W, .04, .3, "alu2")
    for x in (.3, W / 2, W - .3):
        p.rod([x, .04, .55], [x, .04, -3.3], .035, "alu2", 5); p.rod([x, .08, .5], [x, 2.7, -3.1], .035, "alu2", 5); [p.rod([x, .04, -i * .75], [x, .5 + i * .56, -i * .75], .028, "alu2", 5) for i in range(5)]; p.rod([x, .1, -3.0], [x, 1.6, -1.5], .022, "alu2", 4)
    p.rail([0.02, 2.75, -3.35], [W - .02, 2.75, -3.35], "alu2", 1.05, 4, 3)
    for x in (0.02, W - .02): p.rod([x, 1.5, .1], [x, 3.8, -3.3], .022, "alu2", 5); p.rod([x, .5, .1], [x, 1.5, .1], .022, "alu2", 5); p.rod([x, 1.0, .1], [x, 3.3, -3.3], .018, "alu2", 4)
    p.rod([0, 1.0, -3.1], [W / 2, .1, -3.1], .02, "alu2", 4); p.rod([W / 2, 1.0, -3.1], [W, .1, -3.1], .02, "alu2", 4)


def gantry():
    """a square truss gantry 17.6 m wide across the track (along z), its beam's underside at y = 6.6; the game hangs the sign on its -x face"""
    p = part("gantry", False); H = 6.6
    def tower4(z):
        c = [(-.22, -.22), (.22, -.22), (.22, .22), (-.22, .22)]
        for a, b in c: p.rod([a, 0, z + b], [a, H + 1.0, z + b], .04, "alu2", 5, caps=False)
        for k in range(12):
            y0, y1 = k * .63, (k + 1) * .63
            for i in range(4): a, b = c[i], c[(i + 1) % 4]; p.rod([a[0], y0 if k % 2 else y1, z + a[1]], [b[0], y1 if k % 2 else y0, z + b[1]], .018, "alu2", 4, caps=False)
        p.box(0, .1, z, .9, .2, .9, "conc", bev=.02)
    for s in (1, -1): tower4(8.6 * s)
    for a in (-.22, .22): p.truss([a, H, -8.6], [a, H, 8.6], 1.0, "alu2", n=20, r=.04, web=.02)
    for k in range(21): z = -8.6 + k * .86; p.rod([-.22, H, z], [.22, H, z], .018, "alu2", 4, caps=False); p.rod([-.22, H + 1, z], [.22, H + 1, z], .018, "alu2", 4, caps=False)


def garage():
    """one 6 m bay of a pit building: a roll-up door on the +z side, a deck with a rail above and a flat roof on thin posts. x 0..6, front at z = 0"""
    p = part("garage"); W, D = 6.0, 9.0
    p.box(W / 2, .06, 1.2, W, .12, 2.6, "conc", g=2); p.box(.2, 1.9, -.2, .4, 3.8, .5, "white", bev=.03); p.box(W - .02, 1.9, -.2, .04, 3.8, .5, "white"); p.box(W / 2, 3.55, -.2, W, .7, .5, "p1", g=2, skip="lr")
    p.box(W / 2, 1.6, -.38, W - .4, 3.2, .06, "door"); [p.box(W / 2 + .1, .3 + k * .32, -.34, W - .5, .025, .03, "dsteel", skip="blr") for k in range(9)]; p.box(W / 2 + .1, 1.95, -.335, 3.6, .5, .03, "litglass"); [p.box(1.5 + k * .9, 1.95, -.33, .05, .5, .05, "white") for k in range(5)]
    p.box(W / 2, 1.9, -D, W, 3.8, .2, "block", g=2.2); p.box(W / 2, 3.98, -D / 2 + .4, W, .2, D + 1.8, "conc", g=2.5, skip="lr"); p.box(W / 2, 3.98, 1.32, W, .26, .06, "white", skip="lr")
    p.rail([0, 4.08, 1.2], [W, 4.08, 1.2], "alu2", 1.05, 4, 3); p.box(W / 2, 5.4, -4.6, W, 2.6, .12, "cream", g=2); p.box(W / 2 + .1, 5.35, -4.5, W - 1.0, 1.7, .05, "litglass"); [p.box(.6 + k * 1.2, 5.35, -4.47, .06, 1.7, .06, "white") for k in range(5)]
    [p.rod([.15, 4.08, z], [.15, 6.9, z], .05, "white", 6) for z in (.9, -4.4)]; p.box(W / 2, 6.95, -D / 2 + .6, W, .16, D + 2.0, "roofd", g=2.5, skip="lr"); p.box(W / 2, 6.95, 1.63, W, .3, .08, "p1", skip="lr"); p.box(W / 2, 6.84, .2, 1.4, .05, .2, "lamp"); p.box(W / 2, 3.18, .02, .9, .1, .16, "lamp"); p.box(4.6, 7.3, -5, 1.2, .55, .9, "alu2", bev=.03)


def flag(): p = part("flag"); p.rod([0, 0, 0], [0, 6.2, 0], .035, "alu", 6, .02); n = 7; [p.quad(*[np.array(q) for q in ([.04 + i * .24, 6.1 - (0), .05 * math.sin(i * 1.1) * i * .35], [.04 + i * .24, 5.0, .05 * math.sin(i * 1.1 + .5) * i * .35], [.04 + (i + 1) * .24, 5.0, .05 * math.sin((i + 1) * 1.1 + .5) * (i + 1) * .35], [.04 + (i + 1) * .24, 6.1, .05 * math.sin((i + 1) * 1.1) * (i + 1) * .35])], "cloth1", two=True) for i in range(n)]; p.rod([0, 6.2, 0], [0, 6.28, 0], .05, "yellow", 6)
def speaker(): p = part("speaker"); p.rod([0, 0, 0], [0, 6.5, 0], .07, "steel", 7, .05); [(p.rod([0, 6.2, s * .1], [0, 6.05, s * .62], .07, "white", 10, .27), p.rod([0, 6.05, s * .62], [0, 6.045, s * .63], .25, "black", 10)) for s in (1, -1)]
def tyres():
    p = part("tyres")
    for k in range(4):
        y = k * .22; n = 14
        for (ra, ya), (rb, yb) in (((.2, .02), (.33, 0)), ((.33, 0), (.36, .05)), ((.36, .05), (.36, .17)), ((.36, .17), (.33, .22)), ((.33, .22), (.2, .2)), ((.2, .2), (.2, .02))):
            for i in range(n):
                a, b = 2 * PI * i / n, 2 * PI * (i + 1) / n; f = lambda q, r, h: [math.cos(q) * r, y + h, -math.sin(q) * r]; p.quad(f(a, ra, ya), f(b, ra, ya), f(b, rb, yb), f(a, rb, yb), "rubber" if k < 3 else "p1")
def bin_(): p = part("bin"); p.rod([0, 0, 0], [0, .88, 0], .29, "p1", 14); [p.rod([0, y, 0], [0, y + .03, 0], .305, "p1", 14) for y in (.01, .3, .59, .85)]; p.rod([0, .882, 0], [0, .884, 0], .26, "black", 14)
def table():
    p = part("table"); p.box(0, .75, 0, 1.8, .05, .75, "wood", bev=.01); [p.box(0, .45, s * .68, 1.8, .05, .26, "wood", bev=.01) for s in (1, -1)]; [(p.rod([x, 0, -.6], [x, .73, -.2], .03, "dsteel", 4), p.rod([x, 0, .6], [x, .73, .2], .03, "dsteel", 4), p.box(x, .42, 0, .05, .05, 1.5, "dsteel")) for x in (-.6, .6)]


def lighttower():
    """a lattice light tower, 26 m, two rows of six floodlights hung toward +z"""
    p = part("lighttower"); H = 26.0; w = lambda y: 1.1 - .75 * y / H; c = [(0, 1), (.87, -.5), (-.87, -.5)]; n = 13
    P = lambda i, y: [c[i % 3][0] * w(y), y, c[i % 3][1] * w(y) - .3]
    for i in range(3): p.rod(P(i, 0), P(i, H), .07, "alu2", 5, .05, caps=False); p.box(P(i, 0)[0], .2, P(i, 0)[2], .7, .4, .7, "conc")
    for k in range(n):
        for i in range(3): p.rod(P(i + k % 2, H * k / n), P(i + (k + 1) % 2, H * (k + 1) / n), .025, "alu2", 3, caps=False)
    for y in (H - .2, H + 1.0):
        p.box(0, y, .1, 5.6, .14, .14, "steel"); p.box(0, y - .35, -.35, 5.4, .04, .7, "dsteel")
        for x in (-2.5, -1.5, -.5, .5, 1.5, 2.5):
            q = np.array([x, y + .42, .3]); d = rot(.5, 0, 0) @ np.array([0, 0, 1.]); p.rod(q - d * .22, q + d * .14, .14, "dsteel", 8, .36); p.rod(q + d * .14, q + d * .16, .34, "lamp", 10)
    p.rod([0, H + 1.4, -.3], [0, H + 3.0, -.3], .03, "steel", 4)


def mast():
    """a plain floodlight mast for a long row of them, 14 m, its lamps toward +z"""
    p = part("mast"); p.box(0, .2, 0, .8, .4, .8, "conc"); p.rod([0, .3, 0], [0, 14.2, 0], .17, "alu2", 8, .09); p.box(0, 14.2, .1, 2.4, .1, .1, "steel")
    for x in (-.95, -.32, .32, .95): q = np.array([x, 14.42, .2]); d = np.array([0, -.5, .86]); p.rod(q - d * .2, q + d * .1, .12, "dsteel", 6, .27); p.rod(q + d * .1, q + d * .12, .26, "lamp", 8)


def pressbox():
    """the press box over a grandstand, 22 m long: its middle at the origin, floor at y = 0, glass on the +z side, on posts down to 12.6 m below"""
    p = part("pressbox", False); W, D = 22.0, 4.2
    p.box(0, -.1, 0, W + .4, .2, D + .5, "dsteel"); p.box(0, .5, 0, W, 1.0, D, "cream", g=2.5, skip="bt"); p.box(0, 3.0, 0, W, .5, D, "cream", g=2.5, skip="bt"); p.box(0, 1.9, -D / 2 + .05, W, 1.9, .1, "cream", g=2.5); [p.box(s * (W / 2 - .05), 1.9, -.6, .1, 1.9, D - 1.2, "cream") for s in (1, -1)]
    n = 11
    for i in range(n): a, b = -W / 2 + W * i / n, -W / 2 + W * (i + 1) / n; p.quad([a, 1.0, D / 2], [b, 1.0, D / 2], [b, 2.8, D / 2 + .35], [a, 2.8, D / 2 + .35], "litglass"); p.rod([a, 1.0, D / 2], [a, 2.8, D / 2 + .35], .05, "white", 4, caps=False)
    p.rod([W / 2, 1.0, D / 2], [W / 2, 2.8, D / 2 + .35], .05, "white", 4, caps=False); p.box(0, 3.35, .15, W + 1.0, .25, D + 1.3, "roofd", bev=.04, g=3); p.box(0, 1.0, D / 2 + .05, W, .1, .14, "white"); p.box(0, .95, .6, W - 1, .08, .8, "dsteel")
    for x in np.linspace(-W / 2 + .6, W / 2 - .6, 5): p.box(x, -6.4, -D / 2 + .3, .28, 12.4, .28, "steel"); p.rod([x, -3.2, -D / 2 + .3], [x, -.2, D / 2 - .3], .07, "steel", 5)
    [p.box(x, 3.85, -.8, 1.3, .7, 1.0, "alu2", bev=.03) for x in (-7, 5)]; p.rod([8.5, 3.4, -.8], [8.5, 8.4, -.8], .04, "steel", 5); [p.rod([x, 3.6, 1.6], [x, 3.6, 2.05], .06, "white", 8, .22) for x in (-10, 10)]


def tyrewall():
    """5.2 m of tyre wall, three high, bolted together with a conveyor belt band: the face toward +z, its back at z = 0"""
    p = part("tyrewall"); n = 8; d = 5.2 / n
    for k in range(n):
        for j in range(3):
            y = j * .31; x = -2.6 + d * (k + .5); r = d * .5; pr = [(r * .9, .0), (r, .12), (r * .84, .30)]; m = "p1" if j == 1 and k % 4 == 0 else "rubber"
            for a in range(4):
                t0, t1 = PI * a / 4, PI * (a + 1) / 4; f = lambda t, q: [x + math.cos(t) * q[0], y + q[1], .02 + math.sin(t) * q[0] * 1.25]
                for q0, q1 in zip(pr, pr[1:]): e = lambda t: np.array([math.cos(t), 0, math.sin(t)]); p.quad(f(t1, q0), f(t0, q0), f(t0, q1), f(t1, q1), m, [e(t1), e(t0), e(t0), e(t1)])
                if j == 2: p.tri([f(t0, pr[2]), f(t1, pr[2]), [x, y + .24, .02]], [[0, 1, 0]] * 3, "rubber")


def barn():
    """a prairie barn, 18 x 12 m, a gambrel roof along x, tinted siding, white trim"""
    p = part("barn"); L, D, H = 18.0, 12.0, 4.6; g = [(-D / 2, H), (-D / 2 + 1.7, H + 3.2), (0, H + 5.0), (D / 2 - 1.7, H + 3.2), (D / 2, H)]
    for s in (1, -1): p.sheet([-L / 2 * s, 0, D / 2 * s], [L * s, 0, 0], [0, H, 0], "p1", .6, .02, two=False, nv=2)
    for s in (1, -1):
        for t in ears([(-D / 2, 0), (D / 2, 0)] + [(a, b) for a, b in g[::-1]]): q = [(-D / 2, 0), (D / 2, 0)] + g[::-1]; p.tri([[s * L / 2, q[i][1], -s * q[i][0]] for i in t], [[s, 0, 0]] * 3, "p1")
    g = [(-D / 2 - .4, H - .2)] + g[1:4] + [(D / 2 + .4, H - .2)]
    for a, b in zip(g, g[1:]): p.quad([-L / 2 - .5, a[1] + .1, a[0]], [-L / 2 - .5, b[1] + .1, b[0]], [L / 2 + .5, b[1] + .1, b[0]], [L / 2 + .5, a[1] + .1, a[0]], "roof", two=True)
    for s in (1, -1): p.box(s * (L / 2 + .04), 1.9, 0, .06, 3.8, 3.8, "white"); p.box(s * (L / 2 + .08), 1.9, 0, .05, 3.5, 3.5, "p1"); [p.box(s * (L / 2 + .11), 1.9, 0, .03, 4.6, .14, "white", (a, 0, 0)) for a in (.78, -.78)]; p.box(s * (L / 2 + .05), 7.0, 0, .06, 1.3, 1.1, "white"); p.box(s * (L / 2 + .09), 7.0, 0, .05, 1.0, .8, "black")
    for x in (-6, -2, 2, 6): [p.box(x, 2.5, s * (D / 2 + .03), 1.0, .9, .06, "white") for s in (1, -1)]; [p.box(x, 2.5, s * (D / 2 + .07), .8, .7, .04, "glass") for s in (1, -1)]
    p.box(0, H + 5.5, 0, 1.4, 1.3, 1.4, "white"); p.prism([(-.95, H + 6.1), (.95, H + 6.1), (0, H + 7.0)], -.95, .95, "roofd")


def elevator():
    """a wooden grain elevator: the 11 m square crib with its cupola, the driveway shed, an annex. About 32 m tall"""
    p = part("elevator"); W = 11.0
    def bx(x, z, w, d, h, y=0):
        for (ox, oz, ux, uz, L) in ((x - w / 2, z + d / 2, 1, 0, w), (x + w / 2, z - d / 2, -1, 0, w), (x + w / 2, z + d / 2, 0, -1, d), (x - w / 2, z - d / 2, 0, 1, d)): p.sheet([ox, y, oz], [ux * L, 0, uz * L], [0, h, 0], "p1", 2.8, .05, two=False, nv=3)
    def roof(x, z, w, d, y, h, m="roofd"): p.prism([(x - w / 2 - .4, y), (x + w / 2 + .4, y), (x + .0, y + h)], z - d / 2 - .4, z + d / 2 + .4, m)
    bx(0, 0, W, W, 21); p.prism([(-5.5, 21), (5.5, 21), (2.5, 25), (-2.5, 25)], -5.5, 5.5, "p1"); p.quad([-5.9, 20.9, 5.9], [-2.6, 25.1, 5.9], [-2.6, 25.1, -5.9], [-5.9, 20.9, -5.9], "roofd", two=True); p.quad([5.9, 20.9, 5.9], [5.9, 20.9, -5.9], [2.6, 25.1, -5.9], [2.6, 25.1, 5.9], "roofd", two=True)
    bx(0, 0, 5.2, 7, 5, 24.6); roof(0, 0, 5.2, 7, 29.6, 2.2); [p.box(0, 27.4, s * 3.56, 1.1, 1.4, .06, "white") for s in (1, -1)]; [p.box(0, 27.4, s * 3.6, .8, 1.1, .04, "glass") for s in (1, -1)]
    bx(-8.5, 0, 6, 9, 5.5); roof(-8.5, 0, 6, 9, 5.5, 2.4); p.box(-8.5, 2.2, 4.58, 3.6, 4.2, .08, "door"); bx(9.7, 0, 8.4, 9.5, 13); roof(9.7, 0, 8.4, 9.5, 13, 2.6)
    p.box(0, .3, 0, 11.6, .6, 11.6, "conc"); p.rod([5.7, 6, 3], [5.7, 21, 3], .16, "alu2", 6); p.rod([5.7, 21, 3], [2.8, 27, 2], .16, "alu2", 6)


def dock():
    """a floating dock running out toward +z: 12 x 2.4 m, its deck at y = 0.45, on black floats, with posts, cleats and a ladder"""
    p = part("dock", False)
    for i in range(24): p.box(0, .42, .25 + i * .5, 2.4, .06, .46, "wood")
    for s in (1, -1): p.box(s * 1.18, .33, 6, .1, .2, 12, "wood", g=2); [p.rod([s * 1.3, -1.5, z], [s * 1.3, 1.5, z], .09, "wood", 7) for z in (.6, 6, 11.4)]; [p.box(s * .95, .5, z, .08, .1, .3, "steel") for z in (3, 8.7)]
    for z in (1.5, 4.5, 7.5, 10.5): p.box(0, .1, z, 2.2, .36, 1.6, "black", bev=.05)
    [p.rod([x, -.6, 12.08], [x, 1.2, 12.08], .025, "alu2", 5) for x in (-.25, .25)]; [p.rod([-.25, y, 12.08], [.25, y, 12.08], .02, "alu2", 4) for y in (-.3, 0, .3)]; p.rod([1.1, .45, 5], [1.1, 1.15, 5], .03, "white", 5); p.rod([1.1, .9, 5], [1.1, .9, 5.09], .33, "white", 14); p.rod([1.1, .9, 5.09], [1.1, .9, 5.1], .2, "red", 12)


def boathouse():
    """a small boathouse at the water's edge, its double door toward +z"""
    p = part("boathouse")
    for (o, u, L) in (([-3, 0, 4.5], [1, 0, 0], 6), ([3, 0, -4.5], [-1, 0, 0], 6), ([3, 0, 4.5], [0, 0, -1], 9), ([-3, 0, -4.5], [0, 0, 1], 9)): p.sheet(o, np.array(u, float) * L, [0, 3, 0], "p1", .5, .02, two=False, nv=2)
    [p.tri([[-3 * s, 3, z], [3 * s, 3, z], [0, 5, z]], [[0, 0, s]] * 3, "p1") for s, z in ((1, 4.5), (-1, -4.5))]
    for s in (1, -1): p.quad([s * 3.5, 2.72, 5], [s * 3.5, 2.72, -5], [0, 5.1, -5], [0, 5.1, 5], "roofd", two=True); p.box(s * 1.1, 1.3, 4.54, 2.1, 2.5, .08, "white"); p.box(s * 1.1, 1.3, 4.6, 1.8, 2.2, .05, "door"); [p.box(s * 3.04, 1.7, z, .06, .9, 1.1, "white") for z in (-2, 1.5)]; [p.box(s * 3.08, 1.7, z, .04, .7, .9, "glass") for z in (-2, 1.5)]
    p.box(0, .1, 0, 6.6, .2, 9.6, "conc")


def reeds():
    """a clump of cattails and sedge at the waterline, about 2 m across"""
    p = part("reeds", False); h = lambda i, k: (math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1
    for i in range(34):
        a, r = h(i, 0) * 2 * PI, math.sqrt(h(i, 1)) * 1.1; x, z = math.cos(a) * r, math.sin(a) * r; H = .7 + h(i, 2) * 1.0; lx, lz = (h(i, 3) - .5) * .5, (h(i, 4) - .5) * .5; b = h(i, 5) * PI; dx, dz = math.cos(b) * .028, math.sin(b) * .028; m = "p1" if i % 4 else "p2"
        up = np.array([-math.sin(b) * .5, .85, math.cos(b) * .5]); p.quad([x - dx, -.25, z - dz], [x + dx, -.25, z + dz], [x + dx * .7 + lx * .4, H * .6, z + dz * .7 + lz * .4], [x - dx * .7 + lx * .4, H * .6, z - dz * .7 + lz * .4], m, up, two=True); p.tri([[x - dx * .7 + lx * .4, H * .6, z - dz * .7 + lz * .4], [x + dx * .7 + lx * .4, H * .6, z + dz * .7 + lz * .4], [x + lx, H, z + lz]], [up] * 3, m); p.tri([[x + dx * .7 + lx * .4, H * .6, z + dz * .7 + lz * .4], [x - dx * .7 + lx * .4, H * .6, z - dz * .7 + lz * .4], [x + lx, H, z + lz]], [up] * 3, m)
        if i % 6 == 0: p.rod([x, 0, z], [x + lx * .3, 1.5, z + lz * .3], .008, "wood", 3, caps=False); p.rod([x + lx * .3, 1.3, z + lz * .3], [x + lx * .32, 1.5, z + lz * .32], .03, "wood", 5)


for f in (stand, standend, tower, pole, lighttower, mast, pressbox, tyrewall, barn, elevator, dock, boathouse, reeds, rig, hauler, trailer, canopy, cart, truck, racer, ambulance, concession, loo, bleacher, gantry, garage, flag, speaker, tyres, bin_, table): f()


# ------------------------------------------------------------------------------------------------ bake and write
def halton(i, b):
    f, r = 1, 0
    while i: f /= b; r += f * (i % b); i //= b
    return r


RAYS = np.array([[math.sqrt(u) * math.cos(2 * PI * v), math.sqrt(u) * math.sin(2 * PI * v), math.sqrt(1 - u)] for u, v in ((halton(i, 2), halton(i, 3)) for i in range(1, 49))])
ROW = np.dtype([("p", "<i2", 3), ("_", "u1", 2), ("n", "i1", 3), ("__", "u1"), ("c", "u1", 4), ("m", "u1", 4)])


SMALL = ("lamp", "litglass", "glass", "chrome", "tail")     # these never decide a shadow: glass is thin and sits in a wall


def bake(p):
    P = np.array([t[0] for t in p.T]); N = np.array([t[1] for t in p.T]); a = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); ok = a > 1e-7
    P, N = P[ok], N[ok]; fl = np.einsum('ij,ij->i', np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), N.sum(1)) < 0; P[fl], N[fl] = P[fl][:, ::-1], N[fl][:, ::-1]; M = [t[2] for t, k in zip(p.T, ok) if k]
    # the shapes big enough to throw a shadow worth drawing go first (sh of them): the game's shadow pass stops there
    e = np.linalg.norm(P - P[:, [1, 2, 0]], axis=2).max(1); a = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); big = (e > .4) & (a / e > .09) & np.array([m not in SMALL for m in M]); o = np.argsort(~big, kind="stable"); P, N, M, sh = P[o], N[o], [M[i] for i in o], int(big.sum())
    V = P.reshape(-1, 3).tolist(); F = [[i, i + 1, i + 2] for i in range(0, len(V), 3)]
    if p.ground: lo, hi = P.min((0, 1)) - 6, P.max((0, 1)) + 6; k = len(V); V += [[lo[0], -.01, lo[2]], [hi[0], -.01, lo[2]], [hi[0], -.01, hi[2]], [lo[0], -.01, hi[2]]]; F += [[k, k + 1, k + 2], [k, k + 2, k + 3]]
    tree = BVHTree.FromPolygons(V, F); far = 3.5; memo = {}; ao = np.ones((len(P), 3))
    for i in range(len(P)):
        c = P[i].mean(0)
        for j in range(3):
            n = N[i, j] / (np.linalg.norm(N[i, j]) or 1); o = P[i, j] * .97 + c * .03; key = tuple(np.round(np.concatenate([P[i, j] * 50, n * 6, (c - P[i, j]) * 2])).astype(int))
            if key not in memo:
                t = np.array([1., 0, 0]) if abs(n[0]) < .8 else np.array([0, 1., 0]); u = np.cross(n, t); u /= np.linalg.norm(u); w = np.cross(n, u); D = RAYS[:, :1] * u + RAYS[:, 1:2] * w + RAYS[:, 2:] * n; s = 0; O = Vector(o + n * .012)
                for d in D:
                    h = tree.ray_cast(O, Vector(d), far)
                    if h[0] is not None: s += 1 - min(1, h[3] / far) ** .7
                memo[key] = 1 - s / len(D)
            ao[i, j] = memo[key]
    hexc = np.array([[(MAT[m][0] >> k & 255) / 255 for k in (16, 8, 0)] for m in M]); lin = np.where(hexc <= .04045, hexc / 12.92, ((hexc + .055) / 1.055) ** 2.4)
    col = lin[:, None, :] * (0.22 + 0.78 * ao[..., None] ** 1.15)                 # linear colour times the shade; stored as a square root, 8 bits
    s = float(np.abs(P).max()); row = np.zeros(len(P) * 3, dtype=ROW); row["p"] = np.round(P.reshape(-1, 3) / s * 32767)
    n = N.reshape(-1, 3); n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); row["n"] = np.round(n * 127)
    row["c"][:, :3] = np.round(np.sqrt(np.clip(col.reshape(-1, 3), 0, 1)) * 63) * 4; row["c"][:, 3] = 255
    mt = np.array([[MAT[m][3] * 100, MAT[m][1] * 255, MAT[m][2] * 255, MAT[m][4] * 255] for m in M]); row["m"] = np.round(np.repeat(mt, 3, 0))
    uq, ix = np.unique(row, return_inverse=True); return p.name, s, uq, ix.reshape(-1), sh


def pack(baked, path):
    buf, views, accs, meshes, nodes = bytearray(), [], [], [], []; total = 0
    for name, s, uq, ix, sh in baked:
        assert len(uq) < 65536, name; total += len(ix) // 3; a = len(accs); print("  %-11s %6d triangles (%5d in shadows) %6d corners" % (name, len(ix) // 3, sh, len(uq)))
        ix = ix.astype("<u2"); views += [{"buffer": 0, "byteOffset": len(buf), "byteLength": uq.nbytes, "byteStride": ROW.itemsize, "target": 34962}]; buf += uq.tobytes()
        views += [{"buffer": 0, "byteOffset": len(buf), "byteLength": ix.nbytes, "target": 34963}]; buf += ix.tobytes(); buf += b"\0" * (-len(buf) % 4); vw = len(views) - 2; c = len(uq)
        accs += [{"bufferView": vw, "byteOffset": 0, "componentType": 5122, "normalized": True, "count": c, "type": "VEC3", "min": uq["p"].min(0).tolist(), "max": uq["p"].max(0).tolist()}, {"bufferView": vw, "byteOffset": 8, "componentType": 5120, "normalized": True, "count": c, "type": "VEC3"},
                 {"bufferView": vw, "byteOffset": 12, "componentType": 5121, "normalized": True, "count": c, "type": "VEC4"}, {"bufferView": vw, "byteOffset": 16, "componentType": 5121, "normalized": True, "count": c, "type": "VEC4"}, {"bufferView": vw + 1, "componentType": 5123, "count": len(ix), "type": "SCALAR"}]
        meshes.append({"primitives": [{"attributes": {"POSITION": a, "NORMAL": a + 1, "_COL": a + 2, "_MAT": a + 3}, "indices": a + 4}]}); nodes.append({"mesh": len(meshes) - 1, "name": name, "scale": [s] * 3, "extras": {"sh": sh}})
    j = json.dumps({"asset": {"version": "2.0", "generator": "PEW tools/blender/venue-kit.py"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    with open(path, "wb") as fh: fh.write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf))
    print("wrote", os.path.relpath(path, ROOT), os.path.getsize(path), "bytes,", len(zlib.compress(open(path, "rb").read(), 6)), "zipped,", total, "triangles")


if __name__ == "__main__":
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: done = list(ex.map(bake, PARTS))
    pack(done, os.path.join(ROOT, "models", "venue-kit.glb"))
