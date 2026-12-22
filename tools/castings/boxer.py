#!/usr/bin/env python3
"""Boxer block and intake (models/cast-boxer.glb), for every flat engine, any head. See castlib.py.

The block is one solid cut in three: the game colours and heats the crankcase and the cylinders apart, and turns the banks out sideways.
caseSlice / caseEnd: the crankcase (a slice has no floor: the sump covers it), two halves bolted together down the middle (y = 0, z = 0 is the crank's axis), one cylinder pair at a time.
bankSlice / bankEnd: the cylinders, in the bank's frame (y = 0 is where they leave the crankcase and runs outward, z out to the exhaust
side, which is down). bell: the round flange the gearbox bolts to. breather: the oil separator's plate on top of the case.
post: a foot that carries the plenum. stack: one cylinder's throttle body, standing up; bellmouth: its trumpet.
The plenum, the carburettor manifold and the throttle body are the V's own (vee.py), baked in here so a boxer needs only this file.
The reference engine: bore 1, stroke 0.77, cylinder spacing 1.34, rod ratio 1.62: a three-litre flat six."""
from castlib import *
from inline import horn, itb
from vee import PARTS as VEE

HB = 0.67                             # half the cylinder spacing
SK = 0.62                             # where the cylinders leave the crankcase
H = 1.34                              # from there to the deck
UP = 0.70                             # the block's roof and floor
PLUG = 0.42 * H                       # freeze plug


# ---- the whole block: up from the crank's axis, out along the cylinders
def wall(x, up, out):
    """what every slice and end shares: roof and floor, the deck's flange, the split line down the middle, an oil gallery either side of it"""
    a, au = abs(out), abs(up)
    d = extrude(poly(a, up, [(-1, UP), (SK + H + 0.3, UP), (SK + H + 0.3, -UP), (-1, -UP)]), x, -9, 9, 0.03)
    d = union(d, span(x, au, a, -9, 9, -1, 0.797, SK + H - 0.165, SK + H + 0.3, 0.022), k=0.07)
    d = union(d, span(x, up, a, -9, 9, -0.79, 0.80, -1, 0.050, 0.016), k=0.05)
    return union(d, cyl(x, up, a, "x", (0.625, 0.34), 0.125, -9, 9), k=0.07)


def web(x, up, out, cx):
    """the main-bearing web between two cylinders: a rib from the split line out to the deck, over the top and underneath, a bolt through both halves"""
    a, au = abs(out), abs(up)
    d = capsule(x, au, a, (cx, UP - 0.005, 0.0), (cx, UP - 0.005, SK + H + 0.4), 0.090)
    return union(d, cyl(x, up, a, "z", (cx, 0.735), 0.092, -0.2, 0.135, 0.016), k=0.04)


def slice_(x, up, out):
    a, au = abs(out), abs(up)
    d = wall(x, up, out)
    d = union(d, cyl(x, up, a, "z", (0.0, 0.0), 0.772, 0.42, SK + H - 0.09, 0.07), k=0.13)                # the cylinder showing through the jacket
    d = union(d, web(abs(x), up, out, HB), k=0.08)
    d = union(d, cyl(x, up, a, "z", (0.0, 0.735), 0.080, -0.2, 0.125, 0.016), k=0.04)                    # the bolt between two webs
    d = union(d, cyl(x, au, a, "y", (0.0, SK + PLUG), 0.215, 0.4, 0.828, 0.02), k=0.03)                  # freeze-plug boss (the game presses the plug into it)
    d = union(d, box(abs(x), up, a, (0.33, 0.70, 0.40), (0.028, 0.055, 0.24), 0.02), k=0.04)             # stiffeners over the crank throw
    return union(d, box(x, au, a, (0, 0.715, SK + H - 0.33), (0.33, 0.075, 0.022), 0.02), k=0.04)


CE, BE = 0.36, 0.23                   # where the crankcase and the cylinders end, from the seam with the last slice


def case_end(x, y, z):
    a = abs(z)
    d = face(np.maximum(wall(x, y, z), a - SK - 0.20), x, CE, 0.05)
    d = union(d, web(x, y, z, 0.0), k=0.08)
    d = cut(d, span(x, abs(y), a, CE - 0.03, CE + 1, 0.10, 0.56, 0.13, 0.62, 0.05), k=0.04)
    for cy, cz in ((0.52, 0.18), (-0.52, 0.18), (0.0, 0.66)):
        d = union(d, cyl(x, y, a, "x", (cy, cz), 0.095, 0.1, CE + 0.004, 0.012), k=0.04)
        d = cut(d, cyl(x, y, a, "x", (cy, cz), 0.042, CE - 0.06, CE + 1, 0.004), k=0.008)
    return d


def bank_end(x, up, out):
    d = face(wall(x, up, out), x, BE, 0.045)
    d = union(d, web(x, up, out, 0.0), k=0.09)
    y = out - SK
    d = cut(d, span(x, up, y, BE - 0.032, BE + 1, -0.54, 0.54, 0.24, H - 0.27, 0.06), k=0.04)
    d = union(d, box(x, up, y, (BE - 0.03, 0, 0.62), (0.03, 0.56, 0.024), 0.02), k=0.03)
    for cu, cy, r in ((0.42, H - 0.40, 0.11), (-0.42, H - 0.40, 0.11), (0.44, 0.34, 0.10), (-0.44, 0.34, 0.10)):
        d = union(d, cyl(x, up, y, "x", (cu, cy), r, 0.05, BE + 0.005, 0.014), k=0.05)
        d = cut(d, cyl(x, up, y, "x", (cu, cy), r * 0.42, BE - 0.07, BE + 1, 0.004), k=0.008)
    return d


def bank_slice(x, y, z):
    return slice_(x, -z, y + SK)


def bank_tip(x, y, z):
    return bank_end(x, -z, y + SK)


# ---- bell-housing flange: x = 0 is the back of the crankcase, the gearbox's face is at -0.15
BR = 1.13
BELL = [(1.02 * math.cos(math.radians(t)), 1.02 * math.sin(math.radians(t))) for t in (78, 38, 4, -31)]       # its bolts, one side (z, y)


def bell(x, y, z):
    az = abs(z)
    ring = np.maximum(np.sqrt(y ** 2 + z ** 2) - BR, -0.86 - y)
    d = extrude(ring, x, -0.15, -0.02, 0.022)
    d = union(d, extrude(ring + 0.15, x, -0.1, 0.03, 0.03), k=0.06)
    for cz, cy in BELL:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.115, -0.15, 0.045, 0.016), k=0.05)
    for t in (58, 21, -14):                                                                              # gussets in to the crankcase
        c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
        d = union(d, capsule(x, y, az, (-0.03, 1.02 * s, 1.02 * c), (0.07, 0.74 * s, 0.74 * c), 0.045), k=0.05)
    return union(d, cyl(x, y, z, "x", (0.78, -1.00), 0.27, -0.15, 0.02, 0.02), k=0.12)                   # the starter's nose


# ---- the oil separator's plate: y = 0 the split line's top
BRTH = [(0.0, 0.265), (0.40, 0.235)]


def breather(x, y, z):
    ax, az = abs(x), abs(z)
    o = [(-1, 0.26), (0.34, 0.26), (0.44, 0.17), (0.44, -1), (-1, -1)]
    d2 = poly(ax, az, o)
    d = extrude(d2, y, -0.16, 0.022, 0.012)
    d = union(d, extrude(d2 + 0.075, y, -0.1, 0.072, 0.026), k=0.03)
    for cx in (0.0, 0.17):
        d = union(d, box(ax, y, z, (cx, 0.07, 0), (0.018, 0.024, 0.15), 0.014), k=0.02)
    for cx, cz in BRTH:
        d = union(d, cyl(ax, y, az, "y", (cx, cz), 0.062, -0.16, 0.034, 0.010), k=0.025)
    return d


# ---- a foot under the plenum: y = 0 the case's roof, 0.6 the plenum's floor
def post(x, y, z):
    d = extrude(box(x, 0 * y, z, (0, 0, 0), (0.17, 1, 0.055), 0.045), y, -0.12, 0.66, 0.01)
    d = union(d, box(x, y, z, (0, 0.0, 0), (0.24, 0.045, 0.12), 0.03), box(x, y, z, (0, 0.6, 0), (0.24, 0.045, 0.12), 0.03), k=0.06)
    return cut(d, box(x, y, z, (0, 0.30, 0), (0.075, 0.16, 0.3), 0.07), k=0.02)


# ---- one cylinder's throttle body, standing: y = 0 the runner's top 
def stack(x, y, z):
    return itb(x, z, y)


def bellmouth(x, y, z):
    """y = 0 the throttle body's end; the game puts a turned ring round its lip"""
    return horn(x, z, y)


def heads(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.8, -0.86, 0.86)


def pan(x, y, z):
    return span(x, y, z, -9, 9, -1.6, -0.72, -0.84, 0.84)


V = {p.name: p for p in VEE}
for name, tris in (("plenSlice", 300), ("plenEnd", 260), ("carbBase", 800), ("throttle", 360)):          # a little lighter than the V's: more of a boxer shows at once
    V[name].tris = tris
YB = [0, PLUG - 0.25, PLUG + 0.25, H - 0.18, H]
ZL = 0.93
PARTS = [
    Part("caseSlice", slice_, (-HB, HB, -0.45, 0.90, -SK - 0.02, SK + 0.02), 340, guides={"x": [-HB, HB]}, cell=0.018, seam=(-HB, HB), near=pan,
         hw=[["rivet", 0, 0.735, 0.125, "+z", 0.085], ["rivet", 0, 0.735, -0.125, "-z", 0.085]]),
    Part("caseEnd", case_end, (0, 0.40, -0.86, 0.90, -0.86, 0.86), 380, guides={"x": [0, 0.11, 0.19, CE]}, cell=0.018, seam=(0,), near=pan),
    Part("bankSlice", bank_slice, (-HB, HB, 0, H, -ZL, ZL), 400, guides={"x": [-HB, -0.26, 0.26, HB], "y": YB}, cell=0.018, seam=(-HB, HB), near=heads),
    Part("bankEnd", bank_tip, (0, 0.27, 0, H, -ZL, ZL), 320, guides={"x": [0, 0.11, 0.13, BE], "y": YB}, cell=0.018, seam=(0,), near=heads),
    Part("bell", bell, (-0.19, 0.12, -0.90, 1.16, -1.30, 1.18), 420, cell=0.02, hw=both([["hex", 0.047, y, z, "+x", 0.13] for z, y in BELL])),
    Part("breather", breather, (-0.52, 0.52, -0.10, 0.11, -0.36, 0.36), 240, "malu", cell=0.012,
         hw=both([["rivet", sx, 0.034, BRTH[0][1] if not sx else BRTH[1][1], "+y", 0.075] for sx in (-0.40, 0.0, 0.40)])),
    Part("post", post, (-0.28, 0.28, -0.08, 0.68, -0.16, 0.16), 150, guides={"y": [0, 0.10, 0.50, 0.60]}, mat="calu", cell=0.014),
    Part("stack", stack, (-0.32, 0.32, 0.0, 0.42, -0.28, 0.28), 240, "malu", cell=0.010, hw=[["rivet", sx, 0.189, 0, "+y", 0.07] for sx in (-0.235, 0.235)]),
    Part("bellmouth", bellmouth, (-0.36, 0.36, -0.02, 0.30, -0.36, 0.36), 260, "malu", cell=0.009),
    V["plenSlice"], V["plenEnd"], V["carbBase"], V["throttle"],
]
if __name__ == "__main__":
    build("boxer", PARTS)
