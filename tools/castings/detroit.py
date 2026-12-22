#!/usr/bin/env python3
"""The uniflow two-stroke diesels, inline or vee (models/cast-detroit.glb): block with its air box, heads, rocker covers and Roots blower.
See castlib.py. x along the crank (front = +x), y up the cylinder, z out to the exhaust side.

crankSlice / crankEnd: the crankcase, y = 0 the crank's axis; front: its cover, x = 0 the case's face. The rear plate is the petrol
two-strokes' (two.py). bankSlice / bankEnd: the cylinders with the air box round them, y = 0 where they leave the crankcase. headSlice /
headEnd: y = 0 the deck. coverSlice / coverEnd: the rocker cover, y = 0 the head's top. blowSlice: the blower's rotor case, y = z = 0
its middle; blowEnd: an end plate; blowGear: the drive housing on the rear one.
The reference engine: a 6-71 (108 x 127 mm)."""
from castlib import *
from two import CB, CT, CW, PARTS as TWO, crank_wall, crank_web

HB = 0.70                             # half the cylinder spacing
# ---- crankcase
CE = 0.45


def crank_slice(x, y, z):
    az = abs(z)
    d = union(crank_wall(x, y, z), crank_web(abs(x), y, z, HB), k=0.07)
    d = union(d, span(x, y, az, -0.44, 0.44, -0.74, -0.22, 0, CW + 0.012, 0.045), k=0.05)                 # a bearing's cover plate, a cylinder
    d = cut(d, span(x, y, az, -0.36, 0.36, -0.66, -0.30, CW - 0.030, 9, 0.03), k=0.03)
    d = union(d, cyl(x, y, z, "x", (0.52, CW - 0.03), 0.085, -9, 9), k=0.06)                              # oil gallery
    return union(d, cyl(x, y, az, "z", (0, 0.24), 0.105, 0.5, CW + 0.050, 0.02), k=0.05)


def crank_end(x, y, z):
    az = abs(z)
    d = union(face(crank_wall(x, y, z), x, CE, 0.045), crank_web(x, y, z, 0.0), k=0.07)
    return union(d, cyl(x, y, az, "z", (0.24, 0.0), 0.11, 0.5, CW + 0.055, 0.02), k=0.05)


FR = [(0.70, -0.88), (0.71, -0.42), (0.71, 0.10), (0.68, 0.56), (0.36, 0.80), (0.0, 0.80), (0.30, -0.90)]                             # its bolts (z, y)


def front(x, y, z):
    az = abs(z)
    d2 = poly(az, y, [(CW - 0.02, -1.00), (CW - 0.02, 0.52), (0.50, 0.90), (-1, 0.90), (-1, -1.00)])
    d = extrude(d2, x, -0.02, 0.085, 0.02)
    d = union(d, extrude(d2 + 0.145, x, -0.02, 0.185, 0.05), k=0.05)
    for bz, by in FR:
        d = union(d, cyl(x, y, az, "x", (by, bz), 0.075, 0, 0.105, 0.012), k=0.04)
    r = np.sqrt(y ** 2 + z ** 2)
    d = union(d, np.maximum(abs(r - 0.66) - 0.030, abs(x - 0.19) - 0.030), k=0.04)                        # a rib round the damper
    for a in range(6):
        c, s = math.cos((a + 0.5) / 6 * math.tau), math.sin((a + 0.5) / 6 * math.tau)
        d = union(d, capsule(x, y, z, (0.175, 0.3 * s, 0.3 * c), (0.175, 0.72 * s, 0.72 * c), 0.034), k=0.04)
    return d


# ---- cylinders
JH, BD = 2.494, 0.690
YA0, YA1 = 1.168, 1.635               # the air box, with the liners' ports inside
BE = 0.30


def bank_wall(x, y, z):
    d = span(x, y, z, -9, 9, -1, JH, -BD, BD, 0.03)
    d = union(d, span(x, y, z, -9, 9, JH - 0.12, JH, -0.750, 0.750, 0.012), k=0.05)
    d = union(d, span(x, y, z, -9, 9, YA0, YA1, -0.808, 0.808, 0.07), k=0.08)
    return union(d, span(x, y, abs(z), -9, 9, 0.50, 0.57, 0, BD + 0.045, 0.02), k=0.05)


def bank_post(x, y, z, cx):
    az = abs(z)
    d = capsule(x, y, az, (cx, -0.3, BD - 0.02), (cx, YA0 + 0.05, BD + 0.045), 0.085)
    return union(d, capsule(x, y, az, (cx, YA1 - 0.05, BD + 0.035), (cx, JH - 0.14, BD - 0.02), 0.085), k=0.03)


def bank_slice(x, y, z):
    az = abs(z)
    d = union(bank_wall(x, y, z), bank_post(abs(x), y, z, HB), k=0.08)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.745, YA1 - 0.1, JH - 0.16, 0.06), k=0.11)                    # the water jacket
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.735, -1, YA0 + 0.1, 0.06), k=0.11)
    y0 = (YA1 + JH - 0.12) / 2
    d = union(d, cyl(x, y, az, "z", (0, y0), 0.195, 0, 0.800, 0.02), k=0.04)                              # freeze plug
    return cut(d, cyl(x, y, az, "z", (0, y0), 0.140, 0.770, 9, 0.006), k=0.012)


def bank_end(x, y, z):
    d = union(face(bank_wall(x, y, z), x, BE, 0.045), bank_post(x, y, z, 0.0), k=0.08)
    d = cut(d, span(x, y, z, BE - 0.032, 9, 0.30, YA0 - 0.08, -0.52, 0.52, 0.06), k=0.04)
    d = cut(d, span(x, y, z, BE - 0.032, 9, YA1 + 0.08, JH - 0.18, -0.52, 0.52, 0.06), k=0.04)
    d = union(d, box(x, y, z, (BE, (YA0 + YA1) / 2, 0), (0.035, 0.165, 0.40), 0.03), k=0.02)              # the air box's end cover
    return d


# ---- head
HE = 0.26


def head_wall(x, y, z):
    d = span(x, y, z, -9, 9, 0.0, 0.545, -0.735, 0.735, 0.03)
    d = union(d, span(x, y, z, -9, 9, 0.0, 0.085, -0.765, 0.765, 0.012), k=0.04)
    return union(d, span(x, y, z, -9, 9, 0.465, 0.545, -0.760, 0.760, 0.02), k=0.04)


def head_post(x, y, z, cx):
    return cyl(x, y, abs(z), "y", (cx, 0.725), 0.085, 0.0, 0.545, 0.014)


def head_slice(x, y, z):
    d = union(head_wall(x, y, z), head_post(abs(x), y, z, HB), k=0.05)
    d = union(d, box(x, y, z, (0, 0.245, 0.70), (0.33, 0.215, 0.25), 0.08), k=0.09)                       # exhaust port, four valves' worth
    d = cut(d, box(x, y, z, (0, 0.27, -0.76), (0.30, 0.125, 0.05), 0.03), k=0.03)                         # a panel each side of the fuel unions
    return union(d, cyl(x, y, z, "z", (0, 0.30), 0.120, -0.765, -0.4, 0.014), k=0.04)


def head_end(x, y, z):
    d = union(face(head_wall(x, y, z), x, HE, 0.040), head_post(x, y, z, 0.0), k=0.05)
    d = union(d, box(x, y, z, (HE, 0.27, 0.0), (0.045, 0.145, 0.34), 0.04), k=0.03)                       # water outlet's cover
    for s in (-1, 1):
        d = union(d, cyl(x, y, z, "x", (0.27, s * 0.40), 0.085, 0, HE + 0.040, 0.012), k=0.04)
    return d


# ---- rocker cover
VE = 0.24


def cover_wall(x, y, z, e=None):
    o = [(0.640, -0.2), (0.632, 0.24), (0.585, 0.355), (0.47, 0.415), (0.0, 0.430), (-1, 0.43), (-1, -0.2)]
    d2 = poly(abs(z), y, o)
    lip = span(0 * x, y, z, -9, 9, -0.010, 0.040, -0.705, 0.705, 0.014)
    if e is None:
        return union(d2, lip, k=0.04)
    return union(face(d2, x, e - 0.065, 0.16), face(lip, x, e, 0.02), k=0.04)


def bead(x, y, z, ax):
    """pressed ribs over the top, two a cylinder"""
    return np.maximum(np.maximum(abs(ax - 0.35) - 0.055, abs(z) - 0.40), abs(y - 0.40) - 0.055) - 0.012


def cover_slice(x, y, z):
    d = union(cover_wall(x, y, z), bead(x, y, z, abs(x)), k=0.05)
    return union(d, cyl(x, y, abs(z), "y", (0, 0.66), 0.075, 0, 0.055, 0.012), k=0.03)


def cover_end(x, y, z):
    return cover_wall(x, y, z, VE)


# ---- the blower
BH, BW = 0.475, 0.525
PL = 0.50                             # half a slice


def rotor_case(y, z):
    """two rotors side by side, in one rounded case"""
    az = abs(z)
    d = np.sqrt(np.maximum(az - 0.125, 0) ** 2 + y ** 2) - 0.405
    return union(d, poly(az, y, [(0.44, -BH), (0.44, -0.30), (-1, -0.30), (-1, -BH)]), k=0.06).astype(np.float32)


def blow_wall(x, y, z):
    d = rotor_case(y, z)
    for a in (-0.27, -0.09, 0.09, 0.27):
        d = union(d, np.maximum(abs(y - a) - 0.016, abs(z) - (0.125 + math.sqrt(0.405 ** 2 - a * a) + 0.035)), k=0.03)
    return union(d, span(0 * x, y, z, -9, 9, 0.30, BH - 0.03, -0.30, 0.30, 0.03), k=0.05)                 # where the air horn stands


def blow_rib(x, y, z, cx):
    return np.maximum(abs(x - cx) - 0.030, rotor_case(y, z) - 0.055)


def blow_slice(x, y, z):
    d = union(blow_wall(x, y, z), blow_rib(abs(x), y, z, PL), k=0.05)
    return union(d, cyl(x, y, abs(z), "y", (0, 0.24), 0.060, 0.3, BH, 0.012), k=0.04)


BB = [(y, z) for y in (-0.342, 0.0, 0.342) for z in (-0.42, 0.42)]                                        # the bolts engdetail.js puts in


def blow_end(x, y, z):
    d = span(x, y, z, -9, 0.105, -BH * 1.08, BH * 1.08, -BW * 1.04, BW * 1.04, 0.03)
    d2 = box(0 * x, y, z, (0, 0, 0), (1, BH * 1.08, BW * 1.04), 0.16)
    d = np.maximum(d, d2)
    for by, bz in BB:
        d = union(d, cyl(x, y, z, "x", (by, bz), 0.085, -0.02, 0.178, 0.012), k=0.05)
    for s in (-1, 1):
        d = union(d, cyl(x, y, z, "x", (0, s * 0.185), 0.175, 0, 0.215, 0.03), k=0.05)                    # the rotors' bearings
        d = union(d, cyl(x, y, z, "x", (0, s * 0.185), 0.085, 0, 0.245, 0.02), k=0.03)
    return d


def blow_gear(x, y, z):
    d2 = np.sqrt(np.maximum(abs(z) - 0.06, 0) ** 2 + y ** 2) - 0.30
    d = extrude(d2, x, -0.02, 0.92, 0.07)
    d = union(d, extrude(d2 - 0.055, x, 0.40, 0.50, 0.016), k=0.04)                                       # the joint's flange
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        d = union(d, cyl(x, y, z, "x", (0.335 * math.sin(a), 0.335 * math.cos(a) * 1.16), 0.055, 0.39, 0.52, 0.01), k=0.03)
    for a in range(4):
        c, s = math.cos(a / 4 * math.tau), math.sin(a / 4 * math.tau)
        d = union(d, capsule(x, y, z, (0.52, 0.30 * s, 0.34 * c), (0.90, 0.24 * s, 0.28 * c), 0.03), k=0.05)
    return union(d, cyl(x, y, z, "x", (0, 0), 0.17, 0.5, 0.97, 0.03), k=0.05)


YK = {"y": [CB, -0.12, 0.12, CT], "z": [-CW, CW]}
YB = [0, 0.48, YA0, YA1, JH - 0.12, JH]
T = {p.name: p for p in TWO}
X = lambda a: {"x": a}
PARTS = [
    Part("crankSlice", crank_slice, (-HB, HB, CB - 0.02, CT, -0.94, 0.94), 480, guides=dict(YK, x=[-HB, HB]), cell=0.018, seam=(-HB, HB)),
    Part("crankEnd", crank_end, (0, 0.52, CB - 0.02, CT, -0.94, 0.94), 300, guides=dict(YK, x=[0, 0.12, CE]), cell=0.018, seam=(0,)),
    T["tail"],
    Part("front", front, (0, 0.26, -1.04, 0.94, -0.86, 0.86), 620, "calu", guides={"y": [-1.0, -0.66, 0.66, 0.90], "z": [-CW, CW]}, cell=0.018,
         hw=both([["hex", 0.108, y, z, "+x", 0.10] for z, y in FR if z]) + [["hex", 0.108, 0.80, 0, "+x", 0.10]]),
    Part("bankSlice", bank_slice, (-HB, HB, -0.02, JH + 0.02, -0.86, 0.86), 700, guides={"x": [-HB, -0.30, 0.30, HB], "y": YB}, cell=0.018, seam=(-HB, HB)),
    Part("bankEnd", bank_end, (0, 0.36, -0.02, JH + 0.02, -0.86, 0.86), 400, guides={"x": [0, 0.16, BE], "y": YB}, cell=0.018, seam=(0,)),
    Part("headSlice", head_slice, (-HB, HB, -0.02, 0.57, -0.86, 1.0), 460, "HEAD", guides=X([-HB, -0.36, 0.36, HB]), cell=0.016, seam=(-HB, HB)),
    Part("headEnd", head_end, (0, 0.34, -0.02, 0.57, -0.86, 1.0), 260, "HEAD", guides=X([0, 0.12, HE]), cell=0.016, seam=(0,)),
    Part("coverSlice", cover_slice, (-HB, HB, -0.02, 0.50, -0.78, 0.78), 360, "wrinkle", guides=X([-HB, HB]), cell=0.016, seam=(-HB, HB)),
    Part("coverEnd", cover_end, (0, 0.27, -0.02, 0.50, -0.78, 0.78), 260, "wrinkle", guides=X([0, VE]), cell=0.016, seam=(0,)),
    Part("blowSlice", blow_slice, (-PL, PL, -0.56, 0.56, -0.64, 0.64), 460, "calu", guides=X([-PL, PL]), cell=0.016, seam=(-PL, PL)),
    Part("blowEnd", blow_end, (-0.03, 0.26, -0.56, 0.56, -0.60, 0.60), 520, "calu", cell=0.014),
    Part("blowGear", blow_gear, (0, 1.0, -0.48, 0.48, -0.52, 0.52), 560, "calu", guides=X([0, 0.40, 0.52, 0.97]), cell=0.018),
]
if __name__ == "__main__":
    build("detroit", PARTS)
