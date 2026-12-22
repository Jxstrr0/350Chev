#!/usr/bin/env python3
"""Oil pans for every upright and boxer four-stroke (models/cast-pan.glb): pressed steel, finned cast aluminium with its kickout, and the shallow
machined tray of a dry sump. See castlib.py.

y = 0 is the pan rail (the bottom of the crankcase), y runs down to the sump floor, z = 0 the crank's line, x along the crank. One slice is one
cylinder. The reference engine: bore 1, cylinder spacing 1.34, pan wall half width 1.08 (a V), 0.80 deep (0.26 for the dry tray)."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
W, D, DD = 1.08, 0.80, 0.26           # wall half width, depth, depth of the dry tray
E = 0.30                              # the end wall, from the last seam


def isect(a, b, k):
    return -union(-a, -b, k=k)


def prism(z, y, half):
    """a closed section from its +z half, top to bottom"""
    return poly(z, y, half + [(-a, b) for a, b in half[::-1]])


def rail(x, y, z, x1, t, w):
    return span(x, y, z, -9, x1, -t, 0.1, -w, w, 0.012)


# ---- pressed steel: a step under the rail where the die drew it deeper, soft corners, a bead between the cylinders
def steel_wall(x, y, z):
    return prism(z, y, [(W, 0.1), (W, -0.20), (W - 0.015, -0.235), (W - 0.055, -0.275), (W - 0.065, -0.31), (W - 0.090, -D + 0.17), (W - 0.115, -D + 0.08),
                        (W - 0.170, -D + 0.022), (W - 0.250, -D)])


def steel_slice(x, y, z):
    az, ax = abs(z), abs(x)
    d = steel_wall(x, y, z)
    d = union(d, capsule(ax, y, az, (0.335, -0.36, W - 0.075), (0.335, -D + 0.17, W - 0.100), 0.036), k=0.05)
    d = cut(d, box(x, y, z, (0, -D, 0), (0.24, 0.022, 0.62), 0.02), k=0.03)                               # the floor dished between
    return union(d, rail(x, y, z, 9, 0.034, W + 0.075), k=0.03)


def steel_end(x, y, z):
    lean = (x - E + np.maximum(-y - 0.22, 0) * 0.14 + np.clip((-y - 0.20) / 0.08, 0, 1) * 0.045) * 0.99
    d = isect(steel_wall(x, y, z), lean, 0.20)
    for cz in (-0.45, 0.45):
        d = union(d, capsule(x, y, z, (E - 0.075, -0.36, cz), (E - 0.115, -D + 0.17, cz), 0.036), k=0.05)
    return union(d, rail(x, y, z, E + 0.06, 0.034, W + 0.075), k=0.03)


# ---- cast aluminium: thick rail, upright fins down the sides, ribs under the floor
def cast_wall(x, y, z):
    return prism(z, y, [(W, 0.1), (W - 0.02, -0.12), (W - 0.055, -D + 0.12), (W - 0.095, -D + 0.035), (W - 0.150, -D)])


def cast_slice(x, y, z):
    az = abs(z)
    d = cast_wall(x, y, z)
    for cx in (-0.4467, 0, 0.4467):
        d = union(d, box(x, y, az, (cx, -0.38, W - 0.045), (0.024, 0.32, 0.066), 0.02), k=0.03)
    d = union(d, rail(x, y, z, 9, 0.085, W + 0.075), k=0.025)
    for cx in (-0.4467, 0, 0.4467):                                                                      # the rail thickened round its bolts
        d = union(d, cyl(x, y, az, "y", (cx, W + 0.045), 0.060, -0.13, 0.1, 0.012), k=0.02)
    return d


def cast_end(x, y, z):
    d = isect(cast_wall(x, y, z), (x - E + np.maximum(-y - 0.1, 0) * 0.08) * 0.99, 0.10)
    for cz in (-0.72, -0.24, 0.24, 0.72):
        d = union(d, box(x, y, z, (E - 0.035, -0.38, cz), (0.066, 0.32, 0.024), 0.02), k=0.03)
    return union(d, rail(x, y, z, E + 0.06, 0.085, W + 0.075), k=0.025)


# ---- the kickout on the exhaust side: a box cast on, finned. x = 0 its middle, y = 0 the pan rail, z the crank's line
def kick(x, y, z):
    d = box(x, y, z, (0, -0.60, 1.05), (1.50, 0.195, 0.43), 0.07)
    d = isect(d, (y + 0.42 + (z - 1.05) * 0.30) * 0.95, 0.05)                                           # the lid slopes away
    for cx in (-1.0, -0.5, 0, 0.5, 1.0):
        d = union(d, box(x, y, z, (cx, -0.665, 1.25), (0.026, 0.125, 0.270), 0.02), k=0.02)
    return union(d, cyl(x, y, z, "z", (1.28, -0.70), 0.075, 1.2, 1.535, 0.01), k=0.02)


# ---- dry sump: a shallow tray cut from plate, grooved along its side, with the scavenge pick-up bosses
def dry_wall(x, y, z):
    d = prism(z, y, [(W, 0.1), (W, -0.150), (W - 0.090, -DD), (W - 0.2, -DD)])
    return cut(d, box(0, y, abs(z), (0, -0.105, W), (9, 0.020, 0.030), 0.004), k=0.01)


def dry_slice(x, y, z):
    d = union(dry_wall(x, y, z), rail(x, y, z, 9, 0.050, W + 0.075), k=0.015)
    return union(d, cyl(x, y, z, "z", (0, -0.150), 0.082, 0, W + 0.055, 0.010), k=0.015)


def dry_end(x, y, z):
    return union(face(dry_wall(x, y, z), x, E, 0.02), rail(x, y, z, E + 0.06, 0.050, W + 0.075), k=0.015)


ZG = {"z": [-W, -W + 0.26, W - 0.26, W]}
YG = {"y": [-D, -D + 0.18, -0.30, 0]}
XS, XE = {"x": [-HB, HB]}, {"x": [0, 0.04, E]}
LIM = (-D - 0.03, 0, -1.20, 1.20)


def above(x, y, z):
    return span(x, y, z, -9, 9, 0, 0.5, -1.25, 1.25)


PARTS = [
    Part("steelSlice", steel_slice, (-HB, HB) + LIM, 300, "PAN", {**XS, **YG, **ZG}, seam=(-HB, HB), near=above),
    Part("steelEnd", steel_end, (0, 0.40) + LIM, 420, "PAN", {**XE, **YG, **ZG}, seam=(0,), near=above),
    Part("castSlice", cast_slice, (-HB, HB) + LIM, 560, "PAN", {**XS, **YG, **ZG}, seam=(-HB, HB), near=above),
    Part("castEnd", cast_end, (0, 0.40) + LIM, 420, "PAN", {**XE, **YG, **ZG}, seam=(0,), near=above),
    Part("kick", kick, (-1.60, 1.60, -0.84, -0.30, 0.95, 1.58), 520, "PAN", {"x": [-1.5, -1.36, 1.2, 1.5], "y": [-0.80, -0.40], "z": [1.08, 1.48]}),
    Part("drySlice", dry_slice, (-HB, HB, -DD - 0.03, 0, -1.20, 1.20), 220, "PAN", {**XS, **ZG}, seam=(-HB, HB), near=above),
    Part("dryEnd", dry_end, (0, 0.40, -DD - 0.03, 0, -1.20, 1.20), 160, "PAN", {**XE, **ZG}, seam=(0,), near=above),
]
if __name__ == "__main__":
    build("pan", PARTS)
