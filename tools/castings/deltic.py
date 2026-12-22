#!/usr/bin/env python3
"""The Deltic (models/cast-deltic.glb): three crankcases at the corners of a triangle, a bank of cylinders along each side. See castlib.py.
x along the cranks (front = +x).

caseSlice / caseEnd: a corner's crankcase, y = z = 0 its crank, y out from the triangle's middle. bankSlice / bankEnd: a side's cylinders,
y = 0 the middle, toward one crank and the other, z out from the triangle. gear: the phasing-gear case on the back, x = 0 the crankcases'
end, y = z = 0 the triangle's middle (y up, apex down); drum: the scavenge blower on the front, the same way.
The reference engine: the D18 (130.2 x 184.2 mm), 1 = its bore."""
from castlib import *

HB = 0.69                             # half the cylinder spacing
HALF, RT, CR = 4.19, 4.838, 1.257     # crank to the middle of a cylinder; the triangle's circumradius; a crankcase's radius
CO = [(RT * math.cos(a), RT * math.sin(a)) for a in (-math.pi / 2, math.pi / 6, 5 * math.pi / 6)]         # the cranks (z, y), as engine.js


# ---- crankcase
def case_wall(x, y, z):
    r = np.sqrt(y ** 2 + z ** 2)
    d = union(r - CR + 0.05, span(0 * x, y, abs(z), -9, 9, 0.02, 0.20, 0, CR + 0.075, 0.03), k=0.07)      # the split line, on its flanges
    return union(d, span(0 * x, y, z, -9, 9, 0, CR + 0.03, -0.40, 0.40, 0.05), k=0.08)                    # the rail the doors sit on


def case_web(x, y, z, cx):
    return np.maximum(abs(x - cx) - 0.055, np.sqrt(y ** 2 + z ** 2) - CR - 0.035)


def case_slice(x, y, z):
    ax, az = abs(x), abs(z)
    d = union(case_wall(x, y, z), case_web(ax, y, z, HB), k=0.07)
    d = union(d, span(x, y, z, -0.47, 0.47, 0.5, CR + 0.075, -0.33, 0.33, 0.03), k=0.03)                  # a door over each crankpin
    d = cut(d, span(x, y, z, -0.30, 0.30, CR + 0.045, 9, -0.17, 0.17, 0.03), k=0.03)
    for bx in (0.0, 0.42):
        d = union(d, cyl(ax, y, az, "y", (bx, CR - 0.02), 0.085, -0.04, 0.26, 0.014), k=0.05)
    return d


def case_end(x, y, z):
    d = union(face(case_wall(x, y, z), x, 0.42, 0.05), case_web(x, y, z, 0.0), k=0.07)
    r = np.sqrt(y ** 2 + z ** 2)
    d = cut(d, np.maximum(np.maximum(0.385 - x, r - 1.10), 0.94 - r), k=0.04)
    return d


# ---- a side's cylinders
BH_, BZ = 3.31, 0.70
EY, AY = 0.30 * HALF, -0.28 * HALF    # the exhaust belt, the air belt


def bank_wall(x, y, z):
    d = span(x, y, z, -9, 9, -9, 9, -BZ, BZ, 0.03)
    for c, h in ((EY, 0.32), (AY, 0.36)):
        d = union(d, span(x, y, z, -9, 9, c - h, c + h, -0.775, 0.775, 0.06), k=0.07)
    return union(d, span(x, y, abs(z), -9, 9, -0.055, 0.055, 0, 0.785, 0.02), k=0.05)


def bank_post(x, y, z, cx):
    az = abs(z)
    d = cyl(x, y, az, "y", (cx, BZ - 0.005), 0.095, -9, 9)
    for s in (-1, 1):
        d = union(d, cyl(x, y, az, "y", (cx, 0.745), 0.085, s * 2.15 - 0.10, s * 2.15 + 0.10, 0.014), k=0.04)
    return d


def bank_slice(x, y, z):
    az = abs(z)
    d = union(bank_wall(x, y, z), bank_post(abs(x), y, z, HB), k=0.08)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.745, -9, 9), k=0.12)                                         # the liners' jackets
    for c in (0.42, 1.98, -0.42, -1.98, 2.35, -2.35):                                                     # bands round them
        d = union(d, np.maximum(np.maximum(abs(y - c) - 0.030, az - 0.780), abs(x) - 0.34), k=0.05)
    d = union(d, box(x, y, z, (0, EY, 0.72), (0.31, 0.24, 0.15), 0.06), k=0.07)                           # exhaust port
    return d


def bank_end(x, y, z):
    d = union(face(bank_wall(x, y, z), x, 0.34, 0.045), bank_post(x, y, z, 0.0), k=0.08)
    for a, b in ((-2.6, AY - 0.45), (AY + 0.45, -0.14), (0.14, EY - 0.41), (EY + 0.41, 2.6)):
        d = cut(d, span(x, y, z, 0.305, 9, a, b, -0.50, 0.50, 0.06), k=0.04)
    return d


# ---- the phasing-gear case
def tri(z, y, inr):
    """an equilateral triangle about the middle, apex down; inr = middle to side"""
    s = 0.8660254
    return np.maximum(np.maximum(y - inr, z * s - y * 0.5 - inr), -z * s - y * 0.5 - inr)


def gear_outline(y, z):
    d = tri(z, y, 3.16)
    r = np.minimum.reduce([np.sqrt((z - cz) ** 2 + (y - cy) ** 2) for cz, cy in CO])
    d = np.maximum(d, np.sqrt(y ** 2 + z ** 2) - RT)                                                      # the sharp corners go, the crank ends come
    return union(d, r - 1.33, k=0.5).astype(np.float32), r


RIM = []                              # bolts round the edge (z, y)
for _k, (_z, _y) in enumerate(CO):
    _a = math.atan2(_y, _z)
    for _t in (-75, -25, 25, 75):
        RIM.append((_z + 1.22 * math.cos(_a + math.radians(_t)), _y + 1.22 * math.sin(_a + math.radians(_t))))
    for _u in (-1.9, -0.65, 0.65, 1.9):                                                                   # and along the side facing it
        _n = (-math.cos(_a), -math.sin(_a))
        RIM.append((_n[0] * 3.05 - _n[1] * _u, _n[1] * 3.05 + _n[0] * _u))


def gear(x, y, z):
    o, r = gear_outline(y, z)
    R = np.sqrt(y ** 2 + z ** 2)
    d = extrude(o + 0.06, x, -0.05, 0.62, 0.05)
    d = union(d, extrude(o, x, 0.42, 0.62, 0.03), k=0.05)                                                 # the joint's flange
    d = union(d, extrude(o + 0.30, x, 0, 0.74, 0.07), k=0.06)                                             # the cover inside its bolts
    for bz, by in RIM:
        d = union(d, cyl(x, y, z, "x", (by, bz), 0.115, 0.36, 0.67, 0.016), k=0.06)
    d = union(d, extrude(r - 0.80, x, 0, 0.86, 0.05), k=0.07)                                             # a gear's round at each crank
    d = cut(d, extrude(r - 0.56, x, 0.80, 9, 0.02), k=0.05)
    d = union(d, extrude(r - 0.26, x, 0, 0.88, 0.04), k=0.04)
    d = union(d, extrude(R - 1.05, x, 0, 0.80, 0.05), k=0.08)
    d = union(d, extrude(R - 0.66, x, 0, 0.81, 0.02), k=0.04)
    for cz, cy in CO:                                                                                     # ribs from the middle to the cranks, and across
        q = (cy / RT, cz / RT)
        for s in (-0.42, 0.42):
            d = union(d, capsule(x, y, z, (0.74, 0.9 * q[0] - s * q[1], 0.9 * q[1] + s * q[0]), (0.74, 4.1 * q[0] - s * q[1], 4.1 * q[1] + s * q[0]), 0.060), k=0.07)
        d = union(d, capsule(x, y, z, (0.74, -0.95 * q[0], -0.95 * q[1]), (0.74, -2.75 * q[0], -2.75 * q[1]), 0.060), k=0.07)
    return d


# ---- the scavenge blower
DR = 0.66 * RT                        # its bolt circle (engdetail.js)


def drum(x, y, z):
    R, a = np.sqrt(y ** 2 + z ** 2), np.arctan2(y, z)
    t = np.mod((a - math.radians(20)) / math.tau * 3, 1.0)                                                # three scrolls, one a bank, each growing to its outlet
    g = 0.30 + 0.30 * t * np.clip((1 - t) / 0.10, 0, 1)
    d = (np.sqrt((R - DR - 0.18 - g * 0.5) ** 2 + ((x - 0.52) * 0.95) ** 2) - g - 0.08) * 0.75
    d = union(d, extrude(R - DR - 0.13, x, -0.03, 1.015, 0.05), k=0.08)
    d = cut(d, np.maximum(np.maximum(abs(R - 2.42) - 0.50, 0.90 - x), -9), k=0.08)                        # the face hollowed between rim and inlet
    d = union(d, extrude(abs(R - 1.72) - 0.16, x, 0, 1.13, 0.04), k=0.06)
    for i in range(12):
        c, s = math.cos((i + 0.5) / 12 * math.tau), math.sin((i + 0.5) / 12 * math.tau)
        d = union(d, capsule(x, y, z, (0.98, 1.8 * s, 1.8 * c), (0.93, 3.0 * s, 3.0 * c), 0.070), k=0.08)
        c, s = math.cos(i / 12 * math.tau), math.sin(i / 12 * math.tau)
        d = union(d, cyl(x, y, z, "x", (DR * c, DR * s), 0.125, 0.8, 1.045, 0.016), k=0.06)
    return d


G2 = lambda v: {"y": [-v, v], "z": [-v, v]}
YB = [-BH_, AY - 0.36, AY + 0.36, EY - 0.32, EY + 0.32, BH_]
PARTS = [
    Part("caseSlice", case_slice, (-HB, HB, -CR - 0.08, CR + 0.14, -CR - 0.13, CR + 0.13), 760, guides=dict(G2(CR), x=[-HB, HB]), cell=0.026, seam=(-HB, HB),
         hw=both([["hex", sx * 0.42, CR + 0.078, 0.24, "+y", 0.10] for sx in (-1, 1)])),
    Part("caseEnd", case_end, (0, 0.46, -CR - 0.08, CR + 0.14, -CR - 0.13, CR + 0.13), 700, guides=dict(G2(CR), x=[0, 0.12, 0.42]), cell=0.026, seam=(0,)),
    Part("bankSlice", bank_slice, (-HB, HB, -BH_, BH_, -0.90, 0.95), 760, guides={"x": [-HB, HB], "y": YB}, cell=0.026, seam=(-HB, HB)),
    Part("bankEnd", bank_end, (0, 0.40, -BH_, BH_, -0.90, 0.95), 420, guides={"x": [0, 0.14, 0.34], "y": YB}, cell=0.026, seam=(0,)),
    Part("gear", gear, (0, 0.92, -6.25, 3.90, -5.65, 5.65), 2500, guides=G2(RT), cell=0.050, hw=[["hex", 0.67, y, z, "+x", 0.15] for z, y in RIM]),
    Part("drum", drum, (0, 1.20, -4.30, 4.30, -4.30, 4.30), 1900, "calu", guides=G2(RT), cell=0.050),
]
if __name__ == "__main__":
    build("deltic", PARTS)
