#!/usr/bin/env python3
"""Petrol two-strokes (models/cast-two.glb): singles and twins with their jugs on a split case, and the threes, V4s and V6s cast in a block.
See castlib.py. x along the crank (front = +x), y up the cylinder, z out to the exhaust side.

jug: a water-cooled cylinder, y = 0 its base: transfer bulges either side, the exhaust port with its power valve above. jugAir: an
air-cooled one's core; fin: one of its fins; finHead: one of its head's. head: a water-cooled head with its ring of bolts.
cases: the crankcase halves with the gearbox behind (1 = the case's radius here, not the bore). ign, clutch: their covers (same scale).
crankSlice / crankEnd: the crankcase of a block engine; blockSlice / blockEnd: its cylinders; tail: the plate the gearbox bolts to.
reed: the reed block's rubber; carb: a slide carburettor. The throttle body and trumpet of an injected one are the inline's.
The reference engine: bore 1, stroke 1.08, crankcase radius 0.95: a two-fifty single."""
from castlib import *
from inline import PARTS as INLINE

HB = 0.70                             # half the cylinder spacing
JH, JE = 2.00, 1.20                   # a jug's height, and its exhaust port's, from the base
PX, PZ = 0.70, 0.60


def ring(n, r, off=0.0):
    return [(r * math.sin((i + off) / n * math.tau), r * math.cos((i + off) / n * math.tau)) for i in range(n)]


HBOLT = ring(6, 0.605, 0.5)                                                                              # head bolts (x, z)


# ---- jugs
def ports(x, y, z, d):
    """what a jug of either kind shares: base flange and its foot down onto the case, transfer bulges, boost port, exhaust port"""
    ax, az = abs(x), abs(z)
    d = union(d, span(ax, y, az, -1, 0.71, -0.45, 0.115, -1, 0.71, 0.05), k=0.10)
    d = union(d, span(ax, y, z, 0.3, 0.80, -0.1, 1.26, -0.47, 0.34, 0.13), k=0.12)
    d = union(d, span(ax, y, z, -1, 0.24, -0.1, 1.16, -0.80, -0.3, 0.12), k=0.10)
    d = union(d, box(x, y, z, (0, JE, 0.55), (0.315, 0.25, 0.32), 0.12), k=0.12)
    d = union(d, box(x, y, z, (0, JE, 0.865), (0.36, 0.205, 0.035), 0.03), k=0.03)
    for s in (-1, 1):
        d = union(d, cyl(x, y, z, "z", (s * 0.345, JE), 0.085, 0.80, 0.905, 0.014), k=0.04)
    return d


def jug(x, y, z):
    r = np.sqrt(x ** 2 + z ** 2)
    d = cyl(x, y, z, "y", (0, 0), 0.655, -0.2, JH, 0.03)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.705, JE - 0.12, JH - 0.12, 0.10), k=0.08)                   # the water jacket
    d = ports(x, y, z, d)
    d = union(d, box(x, y, z, (0, JE + 0.44, 0.60), (0.215, 0.145, 0.215), 0.05), k=0.07)                # power valve's housing and its lid
    d = union(d, box(x, y, z, (0, JE + 0.44, 0.83), (0.245, 0.17, 0.028), 0.022), k=0.02)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.655, JH - 0.10, JH, 0.02), k=0.03)
    for bx, bz in HBOLT:
        d = union(d, cyl(x, y, z, "y", (bx, bz), 0.095, JH - 0.34, JH, 0.02), k=0.05)
    d = union(d, cyl(x, y, z, "z", (0, JH - 0.30), 0.135, -0.86, -0.3, 0.015), k=0.06)                   # water outlet
    d = cut(d, cyl(x, y, z, "z", (0, JH - 0.30), 0.085, -9, -0.78, 0.006), k=0.01)
    return d


def jug_air(x, y, z):
    return ports(x, y, z, cyl(x, y, z, "y", (0, 0), 0.665, -0.2, JH, 0.02))


def fin(x, y, z):
    """y = 0 its middle; the corners are rounded off and the edge thins out"""
    d2 = box(x, 0 * y, z, (0, 0, 0), (0.96, 1, 0.96), 0.42)
    t = 0.034 - 0.016 * np.clip((d2 + 0.40) / 0.40, 0, 1)
    return np.maximum(d2, abs(y) - t)


def fin_head(x, y, z):
    """y = 0 the deck, x = 0 its middle: a blade that rises over the plug"""
    o = [(0.93, 0.06), (0.90, 0.26), (0.62, 0.48), (0.26, 0.56), (-0.26, 0.56), (-0.62, 0.48), (-0.90, 0.26), (-0.93, 0.06)]
    d2 = poly(z, y, o)
    t = 0.034 - 0.016 * np.clip((d2 + 0.40) / 0.40, 0, 1)
    return np.maximum(d2 - 0.02, abs(x) - t)


def head(x, y, z):
    """y = 0 the deck"""
    d = cyl(x, y, z, "y", (0, 0), 0.645, 0, 0.115, 0.02)
    for bx, bz in HBOLT:
        d = union(d, cyl(x, y, z, "y", (bx, bz), 0.088, 0, 0.165, 0.016), k=0.04)
        d = union(d, capsule(x, y, z, (bx * 0.86, 0.11, bz * 0.86), (bx * 0.35, 0.235, bz * 0.35), 0.036), k=0.05)
    r = np.sqrt(x ** 2 + z ** 2 + ((y - 0.06) * 2.15) ** 2) - 0.50
    d = union(d, r * 0.55, k=0.07)                                                                       # the dome
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.165, 0, 0.300, 0.02), k=0.05)                               # plug boss
    d = union(d, capsule(x, y, z, (0.06, 0.16, -0.28), (0.06, 0.30, -0.52), 0.105), k=0.05)              # water neck
    d = union(d, cyl(x, y, z, "z", (0.06, 0.315), 0.120, -0.74, -0.50, 0.014), k=0.04)
    return cut(d, cyl(x, y, z, "z", (0.06, 0.315), 0.075, -9, -0.60, 0.006), k=0.01)


# ---- a bike or sled motor's case. 1 = its radius; the ends at 0.905 slide out with the cylinders
CL = 0.905


def case2(y, z):
    c = np.sqrt(y ** 2 + z ** 2) - 0.97
    b = poly(z, y, [(-0.3, 0.30), (-1.30, 0.30), (-1.62, 0.12), (-1.78, -0.25), (-1.72, -0.80), (-1.56, -0.915), (-0.3, -0.915)])
    return union(c, b - 0.01, k=0.18)


SPLIT = [(0.98, 0.42), (1.03, -0.30), (0.62, -0.88), (-0.45, -0.955), (-1.35, -0.955), (-1.83, -0.42), (-1.52, 0.24), (-0.98, 0.42)]       # case bolts (z, y)
LUG = [(1.02, -0.62), (-1.80, 0.10), (-1.62, -0.86)]                                                     # frame lugs


def cases(x, y, z):
    ax, d2 = abs(x), case2(y, z).astype(np.float32)
    d = extrude(d2 + 0.035, x, -CL, CL, 0.03)
    d = union(d, extrude(d2 - 0.045, x, -0.040, 0.040, 0.012), k=0.05)                                   # the split
    d = union(d, extrude(d2 - 0.010, ax, CL - 0.075, CL, 0.014), k=0.05)
    for cz, cy in SPLIT:
        d = union(d, cyl(x, y, z, "x", (cy, cz), 0.080, -0.10, 0.10, 0.012), k=0.05)
    for a in (-52, -18, 16):                                                                             # ribs round the flywheels, front
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        d = union(d, capsule(ax, y, z, (0.0, 0.95 * s, 0.95 * c), (CL - 0.03, 0.95 * s, 0.95 * c), 0.034), k=0.05)
    for cz in (-0.95, -1.25):
        d = union(d, capsule(ax, y, z, (0.0, 0.275, cz), (CL - 0.03, 0.275, cz), 0.034), k=0.05)
    for cz, cy in LUG:
        d = union(d, cyl(ax, y, z, "x", (cy, cz), 0.135, 0.20, 0.40, 0.02), k=0.10)
        d = cut(d, cyl(ax, y, z, "x", (cy, cz), 0.065, -9, 9, 0.004), k=0.01)
    return union(d, cyl(x, y, z, "x", (-0.34, -1.30), 0.25, 0, CL + 0.05, 0.02), k=0.05)                 # the output shaft's seal


def cover_(x, y, z, r, t, lobes, off):
    d2 = np.sqrt(y ** 2 + z ** 2) - r
    d = extrude(d2, x, -0.04, 0.070, 0.016)
    pts = ring(lobes, r - 0.035, off)
    for bz, by in pts:
        d = union(d, cyl(x, y, z, "x", (by, bz), 0.085, -0.04, 0.090, 0.012), k=0.04)
    return union(d, extrude(d2 + 0.085, x, -0.04, t, 0.060), k=0.05)


def ign(x, y, z):
    d = cover_(x, y, z, 0.95, 0.225, 5, 0.25)
    d = cut(d, np.maximum(abs(np.sqrt(y ** 2 + z ** 2) - 0.60) - 0.115, 0.185 - x), k=0.05)              # a hollow round the middle, crossed by spokes
    for i in range(6):
        a = i / 6 * math.tau
        d = union(d, capsule(x, y, z, (0.185, 0.45 * math.cos(a), 0.45 * math.sin(a)), (0.185, 0.76 * math.cos(a), 0.76 * math.sin(a)), 0.036), k=0.04)
    return union(d, cyl(x, y, z, "x", (0, 0), 0.30, 0, 0.275, 0.025), k=0.04)


def clutch(x, y, z):
    d = cover_(x, y, z, 1.03, 0.200, 7, 0.0)
    d = union(d, cyl(x, y, z, "x", (0.10, 0.12), 0.60, 0, 0.285, 0.050), k=0.05)                         # over the clutch, with its own lid
    for by, bz in ring(5, 0.50, 0.5):
        d = union(d, cyl(x, y, z, "x", (0.10 + by, 0.12 + bz), 0.060, 0, 0.305, 0.010), k=0.025)
    d = union(d, cyl(x, y, z, "x", (-0.52, -0.55), 0.17, 0, 0.300, 0.02), k=0.06)                        # kick shaft
    return union(d, cyl(x, y, z, "x", (0.62, -0.52), 0.13, 0, 0.270, 0.02), k=0.06)                      # oil filler


# ---- block engines: the crankcase, split on the crank's axis; y from the axis, half width 0.80 on the reference
CB, CT, CW = -0.98, 0.88, 0.80


def crank_wall(x, y, z):
    az = abs(z)
    d = extrude(poly(az, y, [(CW - 0.05, CB), (CW - 0.05, 0.62), (CW - 0.14, CT + 0.2), (-1, CT + 0.2), (-1, CB)]), x, -9, 9, 0.04)
    d = union(d, span(x, y, az, -9, 9, -0.045, 0.045, -1, CW + 0.045, 0.016), k=0.05)
    return union(d, span(x, y, az, -9, 9, CB, CB + 0.10, -1, CW + 0.03, 0.02), k=0.05)


def crank_web(x, y, z, cx):
    az = abs(z)
    d = capsule(x, y, az, (cx, CB, CW - 0.045), (cx, CT + 0.1, CW - 0.085), 0.080)
    return union(d, cyl(x, y, az, "y", (cx, CW + 0.02), 0.085, -0.11, 0.11, 0.014), k=0.04)


def crank_slice(x, y, z):
    az = abs(z)
    d = union(crank_wall(x, y, z), crank_web(abs(x), y, z, HB), k=0.07)
    d = union(d, cyl(x, y, az, "y", (0, CW + 0.02), 0.080, -0.10, 0.10, 0.014), k=0.04)
    r = np.sqrt(x ** 2 + y ** 2)                                                                         # the flywheels' round showing through
    d = union(d, np.maximum(abs(r - 0.56) - 0.030, abs(az - CW + 0.03) - 0.050), k=0.045)
    return d


CE = 0.45


def crank_end(x, y, z):
    az = abs(z)
    d = union(face(crank_wall(x, y, z), x, CE, 0.045), crank_web(x, y, z, 0.0), k=0.07)
    r = np.sqrt(y ** 2 + z ** 2)
    d = cut(d, np.maximum(np.maximum(CE - 0.035 - x, r - 0.60), 0.33 - r), k=0.04)
    d = union(d, cyl(x, y, z, "x", (0, 0), 0.30, 0, CE + 0.03, 0.02), k=0.03)
    for cy, cz in ((0.62, 0.52), (-0.76, 0.58), (0.0, 0.70)):
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.080, 0, CE + 0.012, 0.012), k=0.03)
    return d


# ---- its cylinders: y = 0 where they leave the crankcase
BD, BP = 0.690, 0.87                  # half depth of the jacket, the exhaust port's face
BE_ = 0.30


def block_wall(x, y, z, rail=9):
    d = span(x, y, z, -9, 9, -1, JH, -BD, BD, 0.03)
    d = union(d, span(x, y, z, -9, 9, JH - 0.14, JH, -0.735, 0.735, 0.025), k=0.05)                      # the deck, seen all round the heads
    return union(d, cyl(x, y, z, "x", (0.40, -BD + 0.03), 0.105, -9, rail, 0.02), k=0.07)                         # oil or water rail, inlet side


def block_post(x, y, z, cx):
    d = cyl(x, y, z, "y", (cx, BD - 0.01), 0.080, -1, JH - 0.10, 0.02)
    return union(d, cyl(x, y, z, "y", (cx, -BD + 0.01), 0.080, -1, JH - 0.10, 0.02), k=0.03)


def block_slice(x, y, z):
    d = union(block_wall(x, y, z), block_post(abs(x), y, z, HB), k=0.08)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.755, -1, JH - 0.10, 0.06), k=0.11)
    d = union(d, box(x, y, z, (0, JE, 0.55), (0.35, 0.25, 0.31), 0.12), k=0.12)
    for s in (-1, 1):
        d = union(d, cyl(x, y, z, "z", (s * 0.36, JE), 0.105, 0.7, BP + 0.035, 0.02), k=0.07)
    d = union(d, box(x, y, z, (0, 0.66, 0.70), (0.30, 0.024, 0.085), 0.02), k=0.04)
    d = union(d, cyl(x, y, z, "z", (0, 1.30), 0.205, -0.815, 0, 0.02), k=0.04)                           # freeze plug
    return cut(d, cyl(x, y, z, "z", (0, 1.30), 0.145, -9, -0.785, 0.006), k=0.012)


def block_end(x, y, z):
    d = union(face(block_wall(x, y, z, 0.17), x, BE_, 0.045), block_post(x, y, z, 0.0), k=0.08)
    d = cut(d, span(x, y, z, BE_ - 0.032, 9, 0.35, JH - 0.28, -0.50, 0.50, 0.06), k=0.04)
    d = union(d, cyl(x, y, z, "x", (JH - 0.52, 0.0), 0.21, 0, BE_ + 0.02, 0.016), k=0.05)                # water gallery's end cover
    for cy, cz in ((JH - 0.40, 0.42), (JH - 0.40, -0.42)):
        d = union(d, cyl(x, y, z, "x", (cy, cz), 0.095, 0, BE_ + 0.005, 0.012), k=0.05)
    return d


# ---- the plate the gearbox bolts to: x = 0 the crankcase's back, its own at -0.13
TB = [(0.72, 0.72), (0.88, 0.05), (0.82, -0.72)]


def tail(x, y, z):
    az = abs(z)
    o = [(-1, 0.93), (0.66, 0.93), (0.84, 0.72), (0.96, 0.05), (0.92, -0.86), (0.76, -1.02), (-1, -1.02)]
    d = extrude(poly(az, y, o), x, -0.13, -0.01, 0.02)
    d = union(d, extrude(poly(az, y, o) + 0.13, x, -0.1, 0.05, 0.03), k=0.05)
    for cz, cy in TB:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.105, -0.13, 0.06, 0.014), k=0.05)
    return d


# ---- inlet: z = 0 the crankcase's face, out is +z
def reed(x, y, z):
    d = box(x, y, z, (0, 0, 0.02), (0.32, 0.275, 0.045), 0.03)
    t = np.clip(z / 0.26, 0, 1)
    d2 = box(x, y, 0 * z, (0, 0, 0), (0.27, 0.225, 1), 0.08) * (1 - t) + (np.sqrt(x ** 2 + y ** 2) - 0.255) * t       # square at the cage, round at the carburettor
    d = union(d, np.maximum(d2 * 0.9, abs(z - 0.12) - 0.16), k=0.04)
    d = union(d, np.maximum(abs(np.sqrt(x ** 2 + y ** 2) - 0.262) - 0.018, abs(z - 0.235) - 0.030), k=0.01)      # the clamp
    for sx in (-1, 1):
        for sy in (-1, 1):
            d = union(d, cyl(x, y, z, "z", (sx * 0.265, sy * 0.22), 0.055, 0, 0.075, 0.01), k=0.02)
    return d


def carb(x, y, z):
    d = cyl(x, y, z, "z", (0, 0), 0.225, 0.22, 0.86, 0.02)
    r = np.sqrt(x ** 2 + y ** 2)
    t = np.clip((z - 0.70) / 0.26, 0, 1)
    d = union(d, np.maximum(r - 0.235 - 0.10 * t ** 2, abs(z - 0.83) - 0.125) * 0.8, k=0.03)
    d = union(d, box(x, y, z, (0, 0.23, 0.52), (0.150, 0.25, 0.175), 0.05), k=0.05)                       # the slide's tower and its cap
    d = union(d, box(x, y, z, (0, 0.475, 0.52), (0.170, 0.035, 0.195), 0.025), k=0.02)
    d = union(d, cyl(x, y, z, "y", (0, 0.52), 0.060, 0.4, 0.60, 0.012), k=0.03)
    d = union(d, box(x, y, z, (0, -0.21, 0.53), (0.185, 0.035, 0.205), 0.020), k=0.04)                    # float bowl
    d = union(d, box(x, y, z, (0, -0.33, 0.53), (0.160, 0.115, 0.180), 0.05), k=0.02)
    d = union(d, cyl(x, y, z, "y", (0, 0.53), 0.080, -0.50, -0.4, 0.014), k=0.02)
    d = union(d, cyl(x, y, z, "x", (0.03, 0.36), 0.050, 0.1, 0.285, 0.010), k=0.03)                       # idle screw
    d = union(d, cyl(x, y, z, "x", (-0.20, 0.66), 0.036, -0.30, 0, 0.008), k=0.02)                        # fuel inlet
    return cut(d, cyl(x, y, z, "z", (0, 0), 0.190, 0.62, 9, 0.02), k=0.02)


YJ = {"y": [0, 0.115, JE - 0.28, JE + 0.28, JH - 0.30, JH]}
XC = {"x": [-CL, -0.80, -0.42, 0.42, 0.80, CL]}
I = {p.name: p for p in INLINE}
YK = [CB, -0.12, 0.12, CT]
YB = [0, JE - 0.30, JE + 0.30, JH - 0.15, JH]
PARTS = [
    Part("jug", jug, (-0.86, 0.86, -0.42, JH + 0.02, -0.90, 0.95), 1000, guides=YJ, cell=0.020,
         hw=[["hex", sx * 0.60, 0.118, sz * 0.60, "+y", 0.12] for sx in (-1, 1) for sz in (-1, 1)]),
    Part("jugAir", jug_air, (-0.86, 0.86, -0.42, JH - 0.02, -0.90, 0.95), 640, guides=YJ, cell=0.020,
         hw=[["hex", sx * 0.60, 0.118, sz * 0.60, "+y", 0.12] for sx in (-1, 1) for sz in (-1, 1)]),
    Part("fin", fin, (-1.0, 1.0, -0.05, 0.05, -1.0, 1.0), 150, guides={"x": [-0.96, 0.96], "z": [-0.96, 0.96]}, cell=0.0125),
    Part("finHead", fin_head, (-0.05, 0.05, 0.0, 0.62, -1.0, 1.0), 110, "HEAD", cell=0.0125),
    Part("head", head, (-0.72, 0.72, 0, 0.45, -0.78, 0.72), 620, "HEAD", cell=0.014, hw=[["hex", bx, 0.168, bz, "+y", 0.11] for bx, bz in HBOLT]),
    Part("cases", cases, (-CL - 0.02, CL + 0.08, -1.08, 1.02, -1.98, 1.20), 1500, guides=XC, cell=0.024,
         hw=[["hex", 0.102, cy, cz, "+x", 0.10] for cz, cy in SPLIT]),
    Part("ign", ign, (0, 0.30, -1.02, 1.02, -1.02, 1.02), 640, "wrinkle", cell=0.018, hw=[["hex", 0.092, by, bz, "+x", 0.10] for bz, by in ring(5, 0.915, 0.25)]),
    Part("clutch", clutch, (0, 0.34, -1.10, 1.10, -1.10, 1.10), 720, "wrinkle", cell=0.018, hw=[["hex", 0.092, by, bz, "+x", 0.10] for bz, by in ring(7, 0.995)]),
    Part("crankSlice", crank_slice, (-HB, HB, CB - 0.02, CT, -0.94, 0.94), 480, guides={"x": [-HB, HB], "y": YK, "z": [-CW, CW]}, cell=0.018, seam=(-HB, HB)),
    Part("crankEnd", crank_end, (0, 0.52, CB - 0.02, CT, -0.94, 0.94), 460, guides={"x": [0, 0.12, CE], "y": YK, "z": [-CW, CW]}, cell=0.018, seam=(0,)),
    Part("blockSlice", block_slice, (-HB, HB, -0.02, JH + 0.02, -0.86, 0.95), 760, guides={"x": [-HB, -0.42, 0.42, HB], "y": YB}, cell=0.018, seam=(-HB, HB)),
    Part("blockEnd", block_end, (0, 0.36, -0.02, JH + 0.02, -0.86, 0.95), 420, guides={"x": [0, 0.16, BE_], "y": YB}, cell=0.018, seam=(0,)),
    Part("tail", tail, (-0.16, 0.10, -1.06, 0.97, -1.02, 1.02), 340, guides={"y": [-1.02, 0, 0.93], "z": [-CW, CW]}, cell=0.020, hw=both([["hex", 0.062, y, z, "+x", 0.12] for z, y in TB])),
    Part("reed", reed, (-0.36, 0.36, -0.31, 0.31, 0, 0.30), 260, "dark", cell=0.012),
    Part("carb", carb, (-0.36, 0.36, -0.54, 0.64, 0.20, 0.98), 640, "calu", cell=0.014),
    I["itb"], I["horn"],
]
if __name__ == "__main__":
    build("two", PARTS)
