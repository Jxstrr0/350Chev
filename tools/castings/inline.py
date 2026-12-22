#!/usr/bin/env python3
"""Inline block and inline intakes (models/cast-inline.glb), for every single-bank engine with cams or pushrods. See castlib.py.

The block is one solid cut in two at the foot of the cylinders, because the game colours and heats the halves apart:
caseSlice / caseEnd: the crankcase, in the engine's frame (y = 0 is the crank's axis), one cylinder's length at a time.
bankSlice / bankEnd: the water jacket (y = 0 is where it leaves the crankcase, z out to the exhaust side).
bell: the flange the gearbox bolts to. mount: an engine-mount pad. front: the timing cover (cam-in-block engines).
logSlice / logEnd: a ribbed log plenum; drumSlice / drumEnd: the big short-runner plenum, and the box over boosted throttle bodies.
carbLog: a log manifold with its carburettor riser. throttle: a throttle body. itb / horn: one cylinder's throttle body and trumpet.
The reference engine: bore 1, stroke 1.05, cylinder spacing 1.34, rod ratio 1.62: a two-litre four."""
from castlib import *
from vee import mount, throttle

HB = 0.67                             # half the cylinder spacing
BOT, TOP = -1.00, 0.62                # crankcase, from the crank's axis
H = 1.95                              # height of the cylinders above it
CZ, JZ = 0.965, 0.755                 # half widths: crankcase, water jacket
FPY = 0.42 * H                        # freeze plug


# ---- the block (y from the crank's axis)
def wall(x, y, z):
    """what every slice and end shares: jacket, the shoulder down to the crankcase, pan rail, deck and the oil gallery (exhaust side)"""
    az = abs(z)
    o = [(JZ, TOP + H + 0.3), (JZ, TOP + 0.10), (CZ, TOP - 0.22), (CZ, BOT), (-1, BOT), (-1, TOP + H + 0.3)]
    d = extrude(poly(az, y, o), x, -9, 9, 0.04)
    d = union(d, span(x, y, az, -9, 9, BOT, BOT + 0.10, -1, 1.03, 0.022), k=0.06)
    d = union(d, span(x, y, az, -9, 9, TOP + H - 0.16, TOP + H + 0.3, -1, 0.815, 0.022), k=0.06)
    return union(d, cyl(x, y, z, "x", (TOP - 0.30, 0.90), 0.125, -9, 9), k=0.07)


def web(x, y, z, cx):
    """a main bearing's web standing out of the crankcase, a pan-rail boss at its foot, and the head-bolt column above it"""
    az = abs(z)
    d = capsule(x, y, az, (cx, BOT + 0.05, CZ - 0.035), (cx, TOP - 0.20, CZ - 0.04), 0.092, 0.080)
    d = union(d, capsule(x, y, az, (cx, TOP - 0.20, CZ - 0.04), (cx, TOP + 0.16, JZ - 0.015), 0.080), k=0.04)
    d = union(d, cyl(x, y, az, "y", (cx, JZ - 0.015), 0.085, TOP + 0.1, TOP + H + 0.3), k=0.04)
    return union(d, cyl(x, y, az, "y", (cx, 0.945), 0.098, BOT, BOT + 0.17, 0.02), k=0.05)


def slice_(x, y, z):
    az = abs(z)
    d = wall(x, y, z)
    d = union(d, cyl(x, y, z, "y", (0.0, 0.0), 0.812, TOP + 0.06, TOP + H - 0.09, 0.06), k=0.12)          # the bore showing through the jacket
    d = union(d, web(abs(x), y, z, HB), k=0.08)
    r = np.sqrt(x ** 2 + (y + 0.42) ** 2)                                                                # an arch from web to web over the crank throw
    arch = np.maximum(abs(r - 0.60) - 0.036, abs(az - 0.95) - 0.056)
    d = union(d, np.maximum(arch, -0.42 - y), k=0.045)
    d = union(d, cyl(x, y, az, "y", (0.0, 0.945), 0.085, BOT, BOT + 0.15, 0.02), k=0.05)                 # the pan bolt between two webs
    fy = TOP + FPY
    d = union(d, cyl(x, y, az, "z", (0.0, fy), 0.215, 0.4, 0.872, 0.02), k=0.03)                         # freeze-plug boss (the game presses the plug into it)
    return union(d, box(x, y, az, (0, TOP + H - 0.36, 0.77), (0.34, 0.022, 0.075), 0.02), k=0.04)


CE, BE = 0.36, 0.23                   # where the crankcase and the jacket end, from the seam with the last slice


def end(x, y, z):
    w = wall(x, y, z)
    d = np.minimum(face(np.maximum(w, y - TOP - 0.02), x, CE, 0.04), face(np.maximum(w, TOP - 0.06 - y), x, BE, 0.045))
    return union(d, web(x, y, z, 0.0), k=0.08)


def case_end(x, y, z):
    e, az = CE, abs(z)
    d = end(x, y, z)
    d = union(d, face(box(x, y, az, (0.30, -0.22, 0.90), (0.09, 0.70, 0.12), 0.05), x, e, 0.03), k=0.07)
    d = cut(d, span(x, y, az, e - 0.03, e + 1, -0.76, 0.40, 0.50, 0.80, 0.05), k=0.04)
    for cy, cz in ((0.22, 0.64), (-0.50, 0.64)):
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.10, 0.1, e + 0.004, 0.012), k=0.04)
        d = cut(d, cyl(x, y, az, "x", (cy, cz), 0.045, e - 0.06, e + 1, 0.004), k=0.008)
    return d


def bank_slice(x, y, z):
    return slice_(x, y + TOP, z)


def bank_end(x, y, z):
    e = BE
    d = end(x, y + TOP, z)
    d = cut(d, span(x, y, z, e - 0.032, e + 1, 0.30, H - 0.26, -0.58, 0.58, 0.06), k=0.04)
    for cy, cz, r in ((H - 0.42, 0.42, 0.11), (H - 0.42, -0.42, 0.11), (0.62, 0.42, 0.10)):
        d = union(d, cyl(x, y, z, "x", (cy, cz), r, 0.05, e + 0.005, 0.014), k=0.05)
        d = cut(d, cyl(x, y, z, "x", (cy, cz), r * 0.42, e - 0.07, e + 1, 0.004), k=0.008)
    return d


# ---- bell-housing flange: x = 0 is the back of the crankcase, the gearbox's face is at -0.15
BELL = [(1.03, -0.84), (1.10, -0.22), (0.98, 0.42), (0.52, 0.90)]                                        # its bolts, one side (z, y)


def bell(x, y, z):
    az = abs(z)
    o = [(0, -1.06), (1.02, -1.06), (1.13, -0.94), (1.18, -0.22), (1.05, 0.50), (0.60, 0.98), (0, 1.05), (-0.6, 1.05), (-0.6, -1.06)]
    d = extrude(poly(az, y, o), x, -0.15, -0.02, 0.022)
    w = extrude(poly(az, y, [(0, -1.0), (0.93, -1.0), (0.93, 0.36), (0.72, 0.62), (0.40, 0.86), (0, 0.90), (-0.6, 0.90), (-0.6, -1.0)]), x, -0.1, 0.03, 0.03)
    d = union(d, w, k=0.06)
    for cz, cy in BELL:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.11, -0.15, 0.045, 0.016), k=0.05)
    return union(d, cyl(x, y, z, "x", (-0.61, -1.19), 0.27, -0.15, 0.02, 0.02), k=0.12)                   # the starter's nose


# ---- timing cover of a cam-in-block inline: x = 0 the block's face, 0.16 its own; y = 0 the crank
T0, T1 = -0.62, 1.60
FB = [(0.32, -0.55), (0.60, -0.16), (0.57, 0.36), (0.66, 0.86), (0.58, 1.48)]


def front(x, y, z):
    az = abs(z)
    o = [(0, T0), (0.40, T0), (0.64, -0.30), (0.66, 0.05), (0.58, 0.42), (0.68, 0.72), (0.70, T1 - 0.12), (0.60, T1), (0, T1), (-0.4, T1), (-0.4, T0)]
    d2 = poly(az, y, o)
    d = extrude(d2, x, -0.05, 0.055, 0.016)                                                              # bolt flange
    d = union(d, extrude(d2 + 0.085, x, -0.05, 0.155, 0.045), k=0.03)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.32, 0, 0.160, 0.015), k=0.06)                           # the crank seal's ring
    d = cut(d, cyl(x, y, z, "x", (0.0, 0.0), 0.225, 0.120, 1, 0.008), k=0.012)
    d = union(d, box(x, y, z, (0.13, 0.50, 0), (0.026, 0.018, 0.40), 0.016), k=0.03)
    for cz, cy in FB:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.075, -0.05, 0.072, 0.01), k=0.03)
    return d


# ---- log plenum: y = 0 its middle, z towards the head; 0.46 tall and 0.62 deep on the reference
LH, LW = 0.23, 0.31


def log_wall(x, y, z):
    d = extrude(poly(z, y, [(LW, -LH + 0.06), (LW, LH - 0.10), (LW - 0.10, LH - 0.018), (-LW + 0.12, LH - 0.018), (-LW, LH - 0.14), (-LW, -LH + 0.12), (-LW + 0.10, -LH), (LW - 0.08, -LH)]),
                x, -9, 9, 0.045)
    return union(d, span(x, y, z, -9, 9, -0.055, 0.0, -LW - 0.05, LW + 0.03, 0.014), k=0.02)              # the split line's flange


def log_slice(x, y, z):
    d = log_wall(x, y, z)
    for cx in (-0.28, 0.0, 0.28):                                                                        # ribs over the lid and down its back
        d = union(d, box(x, y, z, (cx, LH - 0.028, -0.01), (0.026, 0.032, 0.20), 0.018), k=0.03)
        d = union(d, box(x, y, z, (cx, 0.08, -LW + 0.005), (0.026, 0.085, 0.03), 0.018), k=0.03)
    return union(d, cyl(abs(x), y, z, "y", (0.42, -LW - 0.03), 0.062, -0.07, 0.015, 0.012), k=0.03)


def log_end(x, y, z):
    e = 0.25
    d = face(log_wall(x, y, z), x, e - 0.02, 0.075)
    d = union(d, span(x, y, z, -9, e + 0.018, -0.055, 0.0, -LW - 0.05, LW + 0.03, 0.014), k=0.02)
    return union(d, cyl(x, y, z, "y", (0.12, -LW - 0.03), 0.062, -0.07, 0.015, 0.012), k=0.03)


# ---- drum plenum, radius 0.52: a rib round it at the middle of each slice, its lid bolted on along the back
DR = 0.50


def drum_wall(x, y, z):
    d = np.sqrt(y ** 2 + z ** 2) - DR
    return union(d, box(x, y, z, (0, 0, -DR), (9, 0.045, 0.045), 0.02), box(x, y, z, (0, 0, DR - 0.02), (9, 0.045, 0.04), 0.02), k=0.04)


def drum_slice(x, y, z):
    r = np.sqrt(y ** 2 + z ** 2)
    d = union(drum_wall(x, y, z), np.maximum(abs(x) - 0.030, r - DR - 0.028), k=0.05)
    return union(d, cyl(x, y, z, "y", (0.0, -DR - 0.035), 0.070, -0.058, 0.058, 0.012), k=0.03)


def drum_end(x, y, z):
    """x = 0 the seam, a dished end out to 0.44"""
    r = np.sqrt((np.maximum(x - 0.10, 0) * DR / 0.34) ** 2 + y ** 2 + z ** 2)
    d = (r - DR) * 0.8
    d = union(d, box(x, y, z, (-9 + 0.12, 0, -DR), (9, 0.045, 0.045), 0.02), box(x, y, z, (-9 + 0.12, 0, DR - 0.02), (9, 0.045, 0.04), 0.02), k=0.04)
    return union(d, np.maximum(abs(x - 0.10) - 0.026, np.sqrt(y ** 2 + z ** 2) - DR - 0.026), k=0.04)


# ---- carburettor log: y = 0 the carburettor's pad, z = 0 its middle; the log lies 0.95 below
LG = -0.95


def carb_log(x, y, z):
    ax = abs(x)
    d = box(x, y, z, (0, LG, 0), (2.35, 0.17, 0.21), 0.09)
    d = union(d, box(x, y, z, (0, LG + 0.02, 0), (0.62, 0.19, 0.24), 0.10), k=0.12)                       # the hot spot under the riser
    d = union(d, extrude(box(x, 0 * y, z, (0, 0, 0), (0.215, 1, 0.215), 0.09), y, LG, 0.0, 0.02), k=0.16)
    d = union(d, box(x, y, z, (0, -0.035, 0), (0.27, 0.04, 0.27), 0.022), k=0.03)                         # pad
    web_ = np.maximum(poly(ax, y, [(0.1, -0.12), (0.24, -0.12), (0.85, LG + 0.10), (0.1, LG + 0.10)]) - 0.01, abs(z) - 0.028)
    d = union(d, web_, k=0.05)
    for cx in (1.05, 1.75):
        d = union(d, box(ax, y, z, (cx, LG, 0), (0.030, 0.19, 0.23), 0.03), k=0.05)
    return d


# ---- one cylinder's throttle body and trumpet: y = 0 the bore's axis, x along the engine, z out from the head (0 = the head's face)
def itb(x, y, z):
    d = cyl(x, y, z, "z", (0, 0), 0.185, 0.0, 0.40, 0.01)
    d = union(d, box(x, y, z, (0, 0, 0.165), (0.27, 0.085, 0.024), 0.02), cyl(x, y, z, "z", (0, 0), 0.215, 0.14, 0.19, 0.01), k=0.02)
    d = union(d, cyl(x, y, z, "z", (0, 0), 0.212, 0.20, 0.38, 0.01), k=0.02)
    d = union(d, cyl(abs(x), y, z, "x", (0.0, 0.29), 0.062, 0, 0.275, 0.012), k=0.04)                     # the shaft's bosses
    return union(d, cyl(x, y, z, "y", (0.12, 0.29), 0.05, 0, 0.245, 0.012), k=0.03)


def horn(x, y, z):
    """a trumpet with a rolled lip, open inside; z = 0 the throttle body's end"""
    r = np.sqrt(x ** 2 + y ** 2)
    t = np.clip(z / 0.26, 0, 1)
    m = 0.180 + 0.115 * t ** 3 + 0.012 * t
    d = np.maximum(abs(r - m) - 0.016, np.maximum(-z, z - 0.262)) * 0.8
    return np.minimum(d, np.sqrt((r - 0.305) ** 2 + (z - 0.255) ** 2) - 0.026)


def over(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.8, -0.86, 0.86)


def pan(x, y, z):
    return span(x, y, z, -9, 9, BOT - 0.8, BOT, -0.84, 0.84)


YC = [BOT, BOT + 0.18, TOP - 0.45, TOP]
YB = [0, 0.18, FPY - 0.26, FPY + 0.26, H - 0.40, H]
PARTS = [
    Part("caseSlice", slice_, (-HB, HB, BOT - 0.03, TOP, -1.10, 1.10), 640, guides={"x": [-HB, HB], "y": YC}, cell=0.018, seam=(-HB, HB), near=pan),
    Part("caseEnd", case_end, (0, 0.40, BOT - 0.03, TOP + 0.03, -1.10, 1.10), 440, guides={"x": [0, 0.11, 0.19, 0.36], "y": YC}, cell=0.018, seam=(0,), near=pan),
    Part("bankSlice", bank_slice, (-HB, HB, -0.02, H, -0.92, 0.92), 480, guides={"x": [-HB, -0.26, 0.26, HB], "y": YB}, cell=0.018, seam=(-HB, HB), near=over),
    Part("bankEnd", bank_end, (0, 0.27, -0.02, H, -0.92, 0.92), 340, guides={"x": [0, 0.11, 0.13, 0.23], "y": [0, 0.5, 0.74, H - 0.55, H]}, cell=0.018, seam=(0,), near=over),
    Part("bell", bell, (-0.19, 0.08, -1.10, 1.09, -1.50, 1.26), 460, guides={"y": [-1.10, BOT, 0, 1.05]}, cell=0.018,
         hw=both([["hex", 0.047, y, z, "+x", 0.13] for z, y in BELL])),
    Part("mount", mount, (-0.36, 0.36, -0.46, 0.46, -0.03, 0.17), 240, hw=[["hex", sx, 0, 0.135, "+z", 0.14] for sx in (-0.19, 0.19)]),
    Part("front", front, (0, 0.20, T0 - 0.04, T1 + 0.04, -0.80, 0.80), 500, "calu", {"y": [T0, -0.36, 0.36, 0.60, T1]},
         hw=both([["hex", 0.072, y, z, "+x", 0.085] for z, y in FB])),
    Part("logSlice", log_slice, (-0.56, 0.56, -0.28, 0.28, -0.44, 0.40), 380, "PLEN", {"x": [-0.56, -0.48, 0.48, 0.56], "y": [-LH, -0.07, 0.03, LH], "z": [-LW, LW]},
         seam=(-0.56, 0.56), hw=[["rivet", sx, 0.015, -LW - 0.03, "+y", 0.075] for sx in (-0.42, 0.42)]),
    Part("logEnd", log_end, (0, 0.30, -0.28, 0.28, -0.44, 0.40), 300, "PLEN", {"y": [-LH, -0.07, 0.03, LH], "z": [-LW, LW]}, seam=(0,)),
    Part("drumSlice", drum_slice, (-0.40, 0.40, -0.58, 0.58, -0.64, 0.58), 340, "PLEN", {"x": [-0.40, -0.07, 0.07, 0.40], "y": [-0.52, -0.06, 0.06, 0.52], "z": [-0.52, 0.52]}, cell=0.016,
         seam=(-0.40, 0.40), hw=[["rivet", 0, 0.058, -DR - 0.035, "+y", 0.08]]),
    Part("drumEnd", drum_end, (0, 0.50, -0.58, 0.58, -0.64, 0.58), 300, "PLEN", {"y": [-0.52, -0.06, 0.06, 0.52], "z": [-0.52, 0.52]}, cell=0.016, seam=(0,)),
    Part("carbLog", carb_log, (-2.40, 2.40, -1.20, 0.03, -0.32, 0.32), 560, "calu", {"x": [-2.35, -1.9, -0.7, 0.7, 1.9, 2.35], "y": [LG - 0.17, LG + 0.20, -0.10, 0.0]}, cell=0.018),
    Part("throttle", throttle, (-0.02, 0.31, -0.33, 0.33, -0.45, 0.45), 380, "malu", hw=[["hex", 0.075, sy * 0.225, sz * 0.225, "+x", 0.07] for sy in (-1, 1) for sz in (-1, 1)]),
    Part("itb", itb, (-0.32, 0.32, -0.28, 0.28, 0.0, 0.42), 270, "anod", cell=0.012, hw=[["rivet", sx, 0, 0.189, "+z", 0.07] for sx in (-0.235, 0.235)]),
    Part("horn", horn, (-0.36, 0.36, -0.36, 0.36, -0.02, 0.30), 270, "malu", cell=0.009),
]
if __name__ == "__main__":
    build("inline", PARTS)
