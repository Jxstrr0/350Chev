#!/usr/bin/env python3
"""V block and V intakes (models/cast-vee.glb), for every cam-in-block or overhead-cam V. See castlib.py.

caseSlice / caseEnd: the crankcase, in the engine's frame (y = 0 is the crank's axis), one cylinder's length at a time.
bankSlice / bankEnd: the water jackets, in the bank's frame (y = 0 is where they leave the crankcase, z out to the exhaust side).
bell: the flange the gearbox bolts to. mount: an engine-mount pad. front: the timing cover (cam-in-block engines).
plenSlice / plenEnd: a cast plenum; carbBase: a single-plane carburettor manifold; throttle: a throttle body.
The reference engine: bore 1, stroke 0.87, cylinder spacing 1.34, rod ratio 1.64: a small-block."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
BOT, TOP = -0.90, 0.46                # crankcase, from the crank's axis
H = 1.74                              # height of a bank above the crankcase
CZ = 1.2555                           # half the crankcase's width


# ---- crankcase
CASE = [(1.14, TOP), (CZ, TOP - 0.12), (CZ, -0.55), (1.215, BOT), (-1.215, BOT), (-CZ, -0.55), (-CZ, TOP - 0.12), (-1.14, TOP)]


def case_wall(x, y, z):
    """what every slice and end shares: the wall, the pan rail and the oil gallery's swell along the top"""
    z = abs(z)
    d = extrude(poly(z, y, CASE), x, -9, 9, 0.05)
    d = union(d, span(x, y, z, -9, 9, BOT, BOT + 0.105, -1, 1.335, 0.022), k=0.07)
    return union(d, cyl(x, y, z, "x", (0.245, 1.205), 0.105, -9, 9), k=0.07)


def case_rib(x, y, z, cx):
    """the main-bearing web showing through the wall, with a pan-rail bolt boss at its foot"""
    z = abs(z)
    d = box(x, y, z, (cx, -0.29, 1.20), (0.072, 0.57, 0.105), 0.05)
    return union(d, cyl(x, y, z, "y", (cx, 1.275), 0.095, BOT, BOT + 0.17, 0.02), k=0.06)


def case_slice(x, y, z):
    d = union(case_wall(x, y, z), case_rib(abs(x), y, z, HB), k=0.09)
    az = abs(z)
    d = cut(d, box(x, y, az, (0, -0.33, 1.30), (0.40, 0.30, 0.085), 0.07), k=0.07)                       # panel between the webs, dished
    d = union(d, box(x, y, az, (0, -0.33, 1.19), (0.42, 0.026, 0.055), 0.022), k=0.05)                   # one stiffening bead across it
    return union(d, cyl(x, y, az, "y", (0.0, 1.275), 0.085, BOT, BOT + 0.15, 0.02), k=0.05)


def case_end(x, y, z):
    """x = 0 is the seam with the last slice, the end face is at 0.36"""
    e = 0.36
    d = face(case_wall(x, y, z), x, e, 0.04)
    d = union(d, case_rib(x, y, z, 0.0), k=0.09)
    az = abs(z)
    d = union(d, face(box(x, y, az, (0.30, -0.20, 1.18), (0.09, 0.67, 0.13), 0.05), x, e, 0.03), k=0.08)
    d = cut(d, span(x, y, az, e - 0.03, e + 1, -0.70, 0.36, 0.72, 1.08, 0.05), k=0.04)
    for cy, cz, r in ((0.16, 0.90, 0.10), (-0.42, 0.90, 0.10)):
        d = union(d, cyl(x, y, az, "x", (cy, cz), r, 0.1, e + 0.004, 0.012), k=0.04)
        d = cut(d, cyl(x, y, az, "x", (cy, cz), r * 0.45, e - 0.06, e + 1, 0.004), k=0.008)
    return d


# ---- cylinder bank
JZ = 0.705                            # jacket wall


def bank_wall(x, y, z):
    d = extrude(poly(z, y, [(JZ, -0.2), (JZ + 0.02, 0.5), (JZ, H + 0.1), (-JZ, H + 0.1), (-JZ, -0.2)]), x, -9, 9, 0.03)
    d = union(d, span(x, y, z, -9, 9, H - 0.165, H + 0.1, -0.80, 0.80, 0.022), k=0.07)                   # deck flange
    return union(d, span(x, y, z, -9, 9, -0.2, 0.20, -0.74, 0.80, 0.05), k=0.12)                         # the foot, spreading into the crankcase


def bank_post(x, y, z, cx):
    """head-bolt column up the jacket at each siamese wall"""
    d = cyl(x, y, z, "y", (cx, 0.70), 0.092, 0.2, H + 0.1, 0.02)
    return union(d, cyl(x, y, z, "y", (cx, -0.70), 0.085, 0.4, H + 0.1, 0.02), k=0.03)


FPY = 0.42 * H                        # freeze plug


def bank_slice(x, y, z):
    d = bank_wall(x, y, z)
    d = union(d, cyl(x, y, z, "y", (0.0, 0.0), 0.765, -0.2, H - 0.10, 0.06), k=0.13)                     # the bore showing through the jacket
    d = union(d, bank_post(abs(x), y, z, HB), k=0.10)
    d = union(d, cyl(x, y, z, "z", (0.0, FPY), 0.225, 0.4, 0.806, 0.03), k=0.05)                         # freeze-plug boss and its counterbore
    d = cut(d, cyl(x, y, z, "z", (0.0, FPY), 0.158, 0.765, 1.2, 0.006), k=0.012)
    return union(d, box(x, y, z, (0, H - 0.32, 0.70), (0.30, 0.022, 0.075), 0.02), k=0.04)


def bank_end(x, y, z):
    e = 0.23
    d = face(bank_wall(x, y, z), x, e, 0.045)
    d = union(d, bank_post(x, y, z, 0.0), k=0.09)
    d = cut(d, span(x, y, z, e - 0.032, e + 1, 0.30, H - 0.26, -0.56, 0.56, 0.06), k=0.04)
    for cy, cz, r in ((H - 0.42, 0.40, 0.11), (H - 0.42, -0.40, 0.11), (0.62, 0.42, 0.10)):
        d = union(d, cyl(x, y, z, "x", (cy, cz), r, 0.05, e + 0.005, 0.014), k=0.05)
        d = cut(d, cyl(x, y, z, "x", (cy, cz), r * 0.42, e - 0.07, e + 1, 0.004), k=0.008)
    return d


# ---- bell-housing flange: x = 0 is the back of the crankcase, the gearbox's face is at -0.15
BELL = [(1.24, -0.80), (1.28, -0.25), (1.02, 0.30), (0.42, 0.72)]                                        # its bolts, one side (z, y)


def bell(x, y, z):
    az = abs(z)
    o = [(0, -0.96), (1.20, -0.96), (1.33, -0.86), (1.36, -0.25), (1.10, 0.38), (0.50, 0.80), (0, 0.86), (-0.6, 0.86), (-0.6, -0.96)]
    d = extrude(poly(az, y, o), x, -0.15, -0.02, 0.022)
    web = extrude(poly(az, y, [(0, -0.9), (1.17, -0.9), (1.20, 0.2), (0.9, 0.42), (0.3, 0.66), (0, 0.68), (-0.6, 0.68), (-0.6, -0.9)]), x, -0.1, 0.03, 0.03)
    d = union(d, web, k=0.06)
    for cz, cy in BELL:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.115, -0.15, 0.045, 0.016), k=0.05)
    for cz, cy in ((1.16, 0.02), (0.74, 0.50)):                                                          # gussets back to the crankcase
        d = union(d, capsule(x, y, az, (-0.06, cy, cz), (0.03, cy - 0.06, cz - 0.05), 0.05), k=0.05)
    return union(d, cyl(x, y, z, "x", (-0.585, -1.475), 0.27, -0.15, 0.02, 0.02), k=0.12)                # the starter's nose


# ---- engine-mount pad: y = 0 its middle, z = 0 the crankcase wall
def mount(x, y, z):
    d = box(x, y, z, (0, 0, 0.0), (0.33, 0.22, 0.115), 0.035)
    for sx in (-0.19, 0.19):
        d = union(d, cyl(x, y, z, "z", (sx, 0.0), 0.115, -0.2, 0.135, 0.014), k=0.03)
        d = union(d, capsule(x, y, z, (sx, -0.40, -0.05), (sx, -0.05, 0.04), 0.035, 0.05), k=0.05)
        d = union(d, capsule(x, y, z, (sx, 0.38, -0.05), (sx, 0.05, 0.04), 0.035, 0.05), k=0.05)
    return d


# ---- timing cover: x = 0 the block's face, 0.16 its own; y = 0 the crank
T0, T1 = -0.56, 1.26


def front(x, y, z):
    az = abs(z)
    o = [(0, T0), (0.36, T0), (0.60, -0.28), (0.64, 0.10), (0.56, 0.52), (0.50, 0.80), (0.70, 0.98), (0.75, T1), (0, T1), (-0.4, T1), (-0.4, T0)]
    d2 = poly(az, y, o)
    d = extrude(d2, x, -0.05, 0.055, 0.016)                                                              # bolt flange
    d = union(d, extrude(d2 + 0.085, x, -0.05, 0.150, 0.045), k=0.03)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.32, 0, 0.160, 0.015), k=0.06)                           # the crank seal's ring
    d = cut(d, cyl(x, y, z, "x", (0.0, 0.0), 0.225, 0.120, 1, 0.008), k=0.012)
    d = union(d, cyl(x, y, az, "x", (1.08, 0.50), 0.155, 0, 0.160, 0.014), k=0.04)                       # water passages to the pump
    for a in (0.42, 0.62):
        d = union(d, box(x, y, z, (0.13, a + 0.06, 0), (0.026, 0.018, 0.34), 0.016), k=0.03)
    for cz, cy in FB:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.075, -0.05, 0.072, 0.01), k=0.03)
    return d


FB = [(0.29, -0.50), (0.60, -0.10), (0.56, 0.36), (0.50, 0.72)]


# ---- cast plenum: y = 0 its middle, 0.46 tall and 1.90 wide on the reference
PH, PW = 0.23, 0.95


def plen_wall(x, y, z):
    az = abs(z)
    o = [(0, -PH), (PW - 0.14, -PH), (PW, -PH + 0.10), (PW, 0.03), (PW - 0.10, PH - 0.055), (0.42, PH - 0.018), (0, PH - 0.018), (-0.5, PH - 0.018), (-0.5, -PH)]
    d = extrude(poly(az, y, o), x, -9, 9, 0.045)
    return union(d, span(x, y, z, -9, 9, -0.035, 0.022, -PW - 0.045, PW + 0.045, 0.014), k=0.02)          # the split line's flange


def plen_slice(x, y, z):
    d = plen_wall(x, y, z)
    az = abs(z)
    for cx in (-0.42, -0.14, 0.14, 0.42):                                                                # ribs over the lid
        d = union(d, box(x, y, z, (cx, PH - 0.03, 0), (0.030, 0.034, PW - 0.17), 0.018), k=0.035)
    return union(d, cyl(x, y, az, "y", (0.0, PW + 0.02), 0.066, -0.05, 0.05, 0.012), k=0.03)


def plen_end(x, y, z):
    e = 0.25
    d = face(plen_wall(x, y, z), x, e - 0.02, 0.075)
    d = union(d, span(x, y, z, -9, e + 0.018, -0.035, 0.022, -PW - 0.045, PW + 0.045, 0.014), k=0.02)
    return union(d, cyl(x, y, abs(z), "y", (0.12, PW + 0.02), 0.066, -0.05, 0.05, 0.012), k=0.03)


# ---- single-plane carburettor manifold: y = 0 the carburettor's pad
def carb_base(x, y, z):
    ax, az = abs(x), abs(z)
    d = box(x, y, z, (0, -0.42, 0), (2.33, 0.15, 0.87), 0.06)                                            # the valley floor
    d = union(d, box(x, y, z, (0, -0.68, 0), (2.27, 0.17, 0.58), 0.05), k=0.10)                           # its sides, down into the valley
    d = union(d, box(x, y, z, (0, -0.24, 0), (1.25, 0.16, 0.52), 0.13), k=0.22)                           # the open chamber
    d = union(d, box(x, y, z, (0, -0.10, 0), (0.40, 0.13, 0.40), 0.05), k=0.16)
    d = union(d, box(x, y, z, (0, -0.02, 0), (0.36, 0.045, 0.36), 0.02), k=0.02)                          # pad
    for cx in (0.95, 1.55, 2.10):
        d = union(d, box(ax, y, z, (cx, -0.27, 0), (0.028, 0.05, 0.62), 0.02), k=0.04)
    d = union(d, cyl(ax, y, z, "y", (2.02, 0.0), 0.17, -0.5, -0.14, 0.03), k=0.06)                        # water crossover
    for cx in (0.55, 1.75):
        d = union(d, cyl(ax, y, az, "y", (cx, 0.80), 0.085, -0.5, -0.245, 0.014), k=0.05)
    return d


# ---- throttle body: x = 0 the plenum's face, the mouth at 0.28
def throttle(x, y, z):
    ay, az = abs(y), abs(z)
    d = box(x, y, z, (0.025, 0, 0), (0.03, 0.285, 0.285), 0.016)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.285, 0, 0.20, 0.02), k=0.03)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.265, 0, 0.285, 0.012), k=0.02)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.285, 0.248, 0.285, 0.012), k=0.012)
    d = union(d, cyl(x, y, z, "z", (0.14, 0.0), 0.085, -0.35, 0.33, 0.015), k=0.04)                       # shaft bosses (the game hangs the motor on one)
    d = cut(d, cyl(x, y, z, "x", (0.0, 0.0), 0.225, 0.10, 1, 0.01), k=0.01)
    return union(d, cyl(x, ay, az, "x", (0.225, 0.225), 0.06, -0.005, 0.075, 0.01), k=0.02)


def under_head(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.8, -0.82, 0.82)


def pan(x, y, z):
    return span(x, y, z, -9, 9, BOT - 0.8, BOT, -1.08, 1.08)


YC = [BOT, BOT + 0.16, 0.10, TOP]
PARTS = [
    Part("caseSlice", case_slice, (-HB, HB, BOT - 0.03, TOP + 0.03, -1.44, 1.44), 850, guides={"x": [-HB, HB], "y": YC}, cell=0.02, seam=(-HB, HB), near=pan),
    Part("caseEnd", case_end, (0, 0.40, BOT - 0.03, TOP + 0.03, -1.44, 1.44), 600, guides={"x": [0, 0.11, 0.19, 0.36], "y": YC}, cell=0.02, seam=(0,), near=pan),
    Part("bankSlice", bank_slice, (-HB, HB, 0, H, -0.90, 0.90), 650, guides={"x": [-HB, -0.26, 0.26, HB], "y": [0, FPY - 0.26, FPY + 0.26, H - 0.18, H]},
         cell=0.018, seam=(-HB, HB), near=under_head),
    Part("bankEnd", bank_end, (0, 0.27, 0, H, -0.90, 0.90), 450, guides={"x": [0, 0.11, 0.13, 0.23], "y": [0, 0.5, 0.74, H - 0.55, H]}, cell=0.018, seam=(0,), near=under_head),
    Part("bell", bell, (-0.19, 0.12, -1.0, 0.90, -1.82, 1.45), 800, guides={"y": [-1.0, BOT, 0, 0.9]}, cell=0.02,
         hw=both([["hex", 0.047, y, z, "+x", 0.13] for z, y in BELL])),
    Part("mount", mount, (-0.36, 0.36, -0.46, 0.46, -0.03, 0.17), 340, hw=[["hex", sx, 0, 0.135, "+z", 0.14] for sx in (-0.19, 0.19)]),
    Part("front", front, (0, 0.20, T0 - 0.04, T1 + 0.04, -0.82, 0.82), 700, "calu", {"y": [T0, -0.36, 0.36, 0.92, T1]},
         hw=both([["hex", 0.072, y, z, "+x", 0.085] for z, y in FB])),
    Part("plenSlice", plen_slice, (-0.56, 0.56, -0.28, 0.28, -1.08, 1.08), 440, "PLEN", {"x": [-0.56, -0.07, 0.07, 0.56], "y": [-PH, -0.05, 0.05, PH], "z": [-PW, PW]},
         seam=(-0.56, 0.56), hw=both([["hex", 0, 0.05, PW + 0.02, "+y", 0.08]])),
    Part("plenEnd", plen_end, (0, 0.30, -0.28, 0.28, -1.08, 1.08), 380, "PLEN", {"y": [-PH, -0.05, 0.05, PH], "z": [-PW, PW]}, seam=(0,),
         hw=both([["hex", 0.12, 0.05, PW + 0.02, "+y", 0.08]])),
    Part("carbBase", carb_base, (-2.40, 2.40, -0.88, 0.06, -0.92, 0.92), 1100, "calu", {"x": [-2.33, -1.80, -0.5, 0.5, 1.80, 2.33]}, cell=0.02,
         hw=both([["hex", sx, -0.245, 0.80, "+y", 0.10] for sx in (-1.75, -0.55, 0.55, 1.75)])),
    Part("throttle", throttle, (-0.02, 0.31, -0.33, 0.33, -0.45, 0.45), 520, "malu", hw=[["hex", 0.075, sy * 0.225, sz * 0.225, "+x", 0.07] for sy in (-1, 1) for sz in (-1, 1)]),
]
if __name__ == "__main__":
    build("vee", PARTS)
