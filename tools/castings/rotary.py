#!/usr/bin/env python3
"""Rotary housings (models/cast-rotary.glb), for every Wankel. See castlib.py.

x along the eccentric shaft (front = +x), y up the housing's long axis, z out to the exhaust side; y = z = 0 is the shaft's axis.
housing: one rotor's housing, x = 0 its middle: water jacket between two rims, tension-bolt columns, plug and exhaust bosses.
plate: a side housing between two rotors, x = 0 its middle. plateEnd: the front or rear one, x = 0 its middle, closed on the +x side.
rail: the inlet flange along the side housings, one rotor's length; peri: an inlet stub on a housing (peripheral port).
cover: the front cover, x = 0 the front side housing's face; y = 0 its own middle.
The reference engine: a 13B (radius 105, eccentricity 15, 80 wide). 1 = the engine's bore, which a rotary has only as a scale."""
from castlib import *

K = 0.86                              # the reference engine's bore, in the game's units (engine.js)
R, E, WALL = 1.05 / K, 0.15 / K, 0.20 / K
HH, HW = R + E + WALL, (1.05 * 0.87 + 0.20) / K                                                           # half height, half width of a housing
RW, PT = 0.80 / K, 0.42 / K           # widths: rotor housing, side housing
N = 14                                # tension bolts


def tro(a, grow=0.0, r=R, e=E):
    """a point (z, y) of the chamber's outline, moved out by grow"""
    z, y = e * math.sin(3 * a) + r * math.sin(a), e * math.cos(3 * a) + r * math.cos(a)
    dz, dy = 3 * e * math.cos(3 * a) + r * math.cos(a), -3 * e * math.sin(3 * a) - r * math.sin(a)
    l = math.hypot(dz, dy)
    return z - dy / l * grow, y + dz / l * grow


def outline(z, y, n=56, **k):
    return poly(z, y, [tro(i / n * math.tau, **k) for i in range(n)]).astype(np.float32)


BOLT = [tro((i + 0.5) / N * math.tau, WALL - 0.055) for i in range(N)]                                    # through the whole stack


def columns(x, y, z, d, r, a0, a1, k=0.05):
    for bz, by in BOLT:
        d = union(d, cyl(x, y, z, "x", (by, bz), r, a0, a1, 0.014), k=k)
    return d


# ---- rotor housing
PLUG = [(0.18 * RW, -0.16 * HH), (-0.18 * RW, -0.46 * HH)]                                               # leading, trailing: x, y (engine.js)
EY = -0.30 * HH                       # exhaust port


def housing(x, y, z):
    ax, h = abs(x), RW / 2
    o = outline(z, y)
    d = extrude(o - WALL + 0.075, x, -9, 9, 0.02)                                                        # the jacket, set back
    d = union(d, extrude(o - WALL, ax, h - 0.105, 9, 0.016), k=0.05)
    d = columns(x, y, z, d, 0.115, -9, 9)
    d = union(d, np.maximum(ax - 0.026, o - WALL + 0.02), k=0.05)                             # a rib round the middle
    f = HW + 0.030                                                                                       # exhaust flange's face
    d = union(d, span(x, y, z, -0.33, 0.33, EY - 0.225, EY + 0.225, 0.8, f, 0.045), k=0.07)
    for px, py in PLUG:
        d = union(d, cyl(x, y, z, "z", (px, py), 0.165, -(HW + 0.040), -0.9, 0.02), k=0.07)
        d = cut(d, cyl(x, y, z, "z", (px, py), 0.105, -9, -(HW - 0.010), 0.008), k=0.012)
    d = union(d, cyl(x, y, z, "y", (0.0, 0.116), 0.085, 1.2, HH + 0.050, 0.014), k=0.05)                 # the oil line's boss on top
    return d


# ---- side housings
WP = WALL + 0.07


def plate_wall(x, y, z, h, o):
    ax = abs(x)
    d = extrude(o - WP + 0.060, x, -h, h, 0.02)
    d = union(d, extrude(o - WP, ax, h - 0.095, h, 0.018), k=0.045)
    return columns(x, y, z, d, 0.125, -h, h, 0.06)


def plate(x, y, z):
    h = PT / 2
    d = plate_wall(x, y, z, h, outline(z, y))
    for i in range(N):                                                                                   # webs across the hollow between two bolts
        bz, by = tro(i / N * math.tau, WP - 0.045)
        d = union(d, cyl(x, y, z, "x", (by, bz), 0.030, -h + 0.05, h - 0.05, 0.01), k=0.04)
    d = union(d, box(x, y, z, (0, -0.02 * HH, HW - 0.03), (0.15, 0.20, 0.11), 0.04), k=0.06)              # water jacket's core plug, exhaust side
    d = cut(d, cyl(x, y, z, "z", (0, -0.02 * HH), 0.105, HW + 0.05, 9, 0.006), k=0.012)
    return d


def plate_end(x, y, z):
    h = PT / 2
    o = outline(z, y)
    d = plate_wall(x, y, z, h, o)
    d = cut(d, np.maximum(o + 0.10, h - 0.045 - x), k=0.05)                                              # dished face inside the bolt ring
    d = columns(x, y, z, d, 0.110, 0, h + 0.012, 0.03)
    for i in range(8):                                                                                   # ribs from the shaft's bearing out to the ring
        a = (i + 0.5) / 8 * math.tau
        d = union(d, capsule(x, y, z, (h - 0.045, 0.3 * math.cos(a), 0.3 * math.sin(a)), (h - 0.045, 1.2 * math.cos(a), 0.95 * math.sin(a)), 0.034), k=0.05)
    return union(d, cyl(x, y, z, "x", (0, 0), 0.44, 0, h + 0.006, 0.02), k=0.06)


# ---- the inlet flange along the side housings: y = 0 the ports, z = 0 its outer face (out is -z here, the game's intake side)
PB = (RW + PT) / 2                    # half the rotor pitch


def rail(x, y, z):
    d = extrude(poly(y, z, [(-0.17, 0.0), (0.17, 0.0), (0.19, 0.5), (-0.19, 0.5)]), x, -9, 9, 0.02)
    d = union(d, box(x, y, z, (0, 0, 0.12), (0.34, 0.235, 0.12), 0.05), k=0.07)                           # the runner's foot
    ax = abs(x)
    for sy in (-0.17, 0.17):
        d = union(d, cyl(ax, y, z, "z", (PB - 0.13, sy), 0.075, 0.0, 0.5, 0.012), k=0.035)
    d = cut(d, box(ax, y, z, (0.48, 0, -0.02), (0.085, 0.085, 0.07), 0.04), k=0.03)
    return d


def peri(x, y, z):
    """z = 0 the runner's end, out is -z"""
    d = extrude(box(x, y, 0 * z, (0, 0, 0), (0.24, 0.19, 1), 0.12), z, -0.04, 0.6, 0.02)
    d = union(d, box(x, y, z, (0, 0, 0.0), (0.33, 0.235, 0.035), 0.02), k=0.03)
    for s in (-1, 1):
        d = union(d, box(x, y, z, (s * 0.10, 0, 0.3), (0.022, 0.24, 0.26), 0.02), k=0.04)
        d = union(d, cyl(x, y, z, "z", (s * 0.25, s * 0.16), 0.070, -0.045, 0.05, 0.01), k=0.02)
    return d


# ---- front cover, 0.42 thick
CT, CR = 0.42, 0.92 * R
CB = [tro((i + 0.5) / 12 * math.tau, 0.6 * WALL - 0.02, r=CR) for i in range(12)]


def cover(x, y, z):
    o = outline(z, y, r=CR)
    g = 0.6 * WALL
    d = extrude(o - g, x, -0.05, 0.075, 0.016)                                                           # bolt flange
    d = union(d, extrude(o - g + 0.105, x, -0.05, CT - 0.05, 0.075), k=0.045)
    for cz, cy in CB:
        d = union(d, cyl(x, y, z, "x", (cy, cz), 0.080, -0.05, 0.095, 0.01), k=0.03)
        d = union(d, capsule(x, y, z, (0.0, cy * 0.955, cz * 0.94), (CT - 0.13, cy * 0.90, cz * 0.88), 0.055, 0.035), k=0.045)
    d = union(d, cyl(x, y, z, "x", (0.04 * HH, 0.0), 0.47, 0, CT, 0.03), k=0.10)                         # shaft seal's housing
    d = union(d, cyl(x, y, z, "x", (0.04 * HH, 0.0), 0.37, 0, CT + 0.14, 0.02), k=0.05)
    for a in (35, 90, 145, 215, 325):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        d = union(d, capsule(x, y, z, (CT - 0.06, 0.4 * s, 0.4 * c), (CT - 0.075, 1.02 * s, 0.80 * c), 0.032), k=0.05)
    d = union(d, span(x, y, z, 0.0, CT - 0.02, 0.98, 1.26, 0.13, 0.57, 0.05), k=0.07)                     # the metering pump's pad
    return d


def nuts(x, y, z):
    return np.minimum(span(x, y, z, RW / 2, 9, -9, 9, -9, 9), span(x, y, z, -9, -RW / 2, -9, 9, -9, 9))


YZ = {"y": [-HH, HH], "z": [-HW, HW]}
h, p = RW / 2, PT / 2
M = 0.06
PARTS = [
    Part("housing", housing, (-h, h, -HH - 0.10, HH + 0.10, -HW - 0.10, HW + 0.10), 1150, "HOUSE", dict(YZ, x=[-h, -h + 0.105, h - 0.105, h]), cell=0.020, near=nuts),
    Part("plate", plate, (-p - 0.02, p + 0.02, -HH - 0.18, HH + 0.18, -HW - 0.18, HW + 0.18), 900, "SIDE", dict(YZ, x=[-p, -p + 0.095, p - 0.095, p]), cell=0.020),
    Part("plateEnd", plate_end, (-p - 0.02, p + 0.04, -HH - 0.18, HH + 0.18, -HW - 0.18, HW + 0.18), 1100, "SIDE", dict(YZ, x=[-p, -p + 0.095, p - 0.095, p]), cell=0.020,
         hw=[["hex", p + 0.014, by, bz, "+x", 0.13] for bz, by in BOLT]),
    Part("rail", rail, (-PB, PB, -0.28, 0.28, -0.03, 0.42), 300, "calu", {"x": [-PB, -PB + 0.13, PB - 0.13, PB]}, cell=0.014, seam=(-PB, PB),
         hw=[["rivet", sx * (PB - 0.13), sy, 0, "-z", 0.09] for sx in (-1, 1) for sy in (-0.17, 0.17)]),
    Part("peri", peri, (-0.36, 0.36, -0.28, 0.28, -0.07, 0.45), 300, "HOUSE", cell=0.014, hw=[["rivet", s * 0.25, s * 0.16, -0.045, "-z", 0.08] for s in (-1, 1)]),
    Part("cover", cover, (0, 0.60, -HH, HH, -HW, HW), 1300, "wrinkle", YZ, cell=0.020, hw=[["hex", 0.097, cy, cz, "+x", 0.10] for cz, cy in CB]),
]
if __name__ == "__main__":
    build("rotary", PARTS)
