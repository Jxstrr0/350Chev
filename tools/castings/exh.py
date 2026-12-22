#!/usr/bin/env python3
"""Cast exhaust manifolds, their outlets and heat shield, and the flange a tubular header bolts on with (models/cast-exh.glb). See castlib.py.

Drawn in the bank's frame, moved to the ports: x along the bank, y = 0 the middle of the ports, z = 0 the head's face, z out. A manifold slice
runs from the middle of one port to the middle of the next, so a bank of four is three slices and two ends. The reference engine: bore 1,
cylinder spacing 1.34, the log's middle 0.34 off the head."""
from castlib import *

HB, LZ = 0.67, 0.34                   # half the cylinder spacing; how far off the head the log runs


def flange(x, y, z):
    """the port's own flange, x from its middle: a plate with a round corner for each stud"""
    d = box(x, y, 0, (0, 0, 0), (0.275, 0.200, 9), 0.085)
    d = cut(d, np.hypot(x, (abs(y) - 0.335) / 0.9) - 0.170, k=0.05)                                      # waisted above and below the port
    return extrude(d, z, -0.1, 0.048, 0.012)


# ---- cast_log: a fat log that swells at each port and is waisted between them, a rib along its back
def log_slice(x, y, z):
    ax = HB - abs(x)                                                                                     # from the nearer port
    r = 0.190 + 0.030 * np.cos(np.clip(ax / HB, 0, 1) * math.pi)
    d = (np.sqrt((y / 1.10) ** 2 + (z - LZ) ** 2) - r) * 0.92
    d = union(d, box(ax, y, z, (0, 0, 0.15), (0.165, 0.140, 0.20), 0.11), k=0.11)
    d = union(d, box(x, y, z, (0, 0, LZ + 0.02), (9, 0.018, 0.225), 0.012), k=0.03)                      # the mould's parting line
    d = union(d, box(x, y, z, (0, 0.055, 0.14), (0.020, 0.060, 0.16), 0.015), k=0.05)                    # a web back toward the head
    return union(d, flange(ax, y, z), k=0.035)


def log_end(x, y, z):
    d = capsule(x, y / 1.10, z, (-9, 0, LZ), (0.10, 0, LZ), 0.220) * 0.92
    d = union(d, box(x, y, z, (0, 0, 0.15), (0.165, 0.140, 0.20), 0.11), k=0.11)
    d = union(d, box(x, y, z, (-0.40, 0, LZ), (0.70, 0.018, 0.225), 0.012), k=0.03)
    return union(d, flange(x, y, z), k=0.035)


# ---- cast_tubular: a short bent runner off every port into a round tube
def tub_slice(x, y, z):
    ax = HB - abs(x)
    d = np.hypot(y, z - LZ) - 0.160
    d = union(d, capsule(ax, y, z, (0, 0, 0), (0, 0.045, 0.15), 0.135), capsule(ax, y, z, (0, 0.045, 0.15), (0, 0, LZ), 0.135, 0.150), k=0.05)
    return union(d, flange(ax, y, z), k=0.03)


def tub_end(x, y, z):
    d = capsule(x, y, z, (-9, 0, LZ), (0.06, 0, LZ), 0.160)
    d = union(d, capsule(x, y, z, (0, 0, 0), (0, 0.045, 0.15), 0.135), capsule(x, y, z, (0, 0.045, 0.15), (0, 0, LZ), 0.135, 0.150), k=0.05)
    return union(d, flange(x, y, z), k=0.03)


# ---- outlets, z = 0 the log's middle: a neck and a three-stud flange for the downpipe, or the square one a turbo sits on
def outlet(x, y, z):
    r = np.hypot(x, y)
    d = r - (0.205 + 0.09 * np.clip((0.26 - z) / 0.26, 0, 1) ** 2)
    d = extrude(d, z, -0.1, 0.52, 0.01)
    f = r - 0.245
    for a in (90, 210, 330):
        f = union(f, np.hypot(x - 0.310 * math.cos(math.radians(a)), y - 0.310 * math.sin(math.radians(a))) - 0.070, k=0.10)
    return union(d, extrude(f, z, 0.445, 0.525, 0.014), k=0.04)


def turbo_neck(x, y, z):
    q = np.clip((z - 0.12) / 0.38, 0, 1)
    d = union(np.hypot(x, y) - (0.215 + 0.08 * np.clip((0.2 - z) / 0.2, 0, 1) ** 2), np.hypot(np.maximum(abs(x) - 0.17 * q, 0), np.maximum(abs(y) - 0.17 * q, 0)) - 0.05, k=0.08)
    d = extrude(d, z, -0.1, 0.56, 0.01)
    d = union(d, box(abs(x), y, z, (0, 0, 0.34), (0.018, 0.255, 0.22), 0.012), k=0.05)                   # webs above and below
    f = box(x, y, 0, (0, 0, 0), (0.29, 0.29, 9), 0.07)
    return union(d, extrude(f, z, 0.530, 0.606, 0.014), k=0.04)


# ---- the stamped shield: over the log and down its front, standing off it, a bead pressed across each end and one along it. y = 0 the ports
PTS = [(0.06, 0.245), (0.13, 0.300), (0.30, 0.325), (0.46, 0.290), (0.57, 0.200), (0.625, 0.060), (0.655, 0.020)]


def shield(x, y, z):
    d = np.full(np.broadcast(x, y, z).shape, 9.0, np.float32)
    for a, b in zip(PTS, PTS[1:]):
        ex, ey = b[0] - a[0], b[1] - a[1]
        t = np.clip(((z - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, np.hypot(z - a[0] - ex * t, y - a[1] - ey * t))
    bead = 0.020 * (np.exp(-((abs(x) - 0.78) / 0.030) ** 2) + np.exp(-(x / 0.030) ** 2))
    away = np.hypot(z - 0.34, y)                                                                         # pressed outward: the sheet moves off the log
    d = np.where(away > 0.30, abs(away - (away - d * np.sign(away - _r(z, y)) + bead)), d) - 0.017
    return extrude(d, x, -1.0, 1.0, 0.006)


def _r(z, y):
    """the sheet's own distance from the log's middle, in the direction of (z, y)"""
    a = np.arctan2(y, z - LZ)
    pa = np.array([math.atan2(q[1], q[0] - LZ) for q in PTS]); pr = np.array([math.hypot(q[0] - LZ, q[1]) for q in PTS])
    o = np.argsort(pa)
    return np.interp(a, pa[o], pr[o]).astype(np.float32)


# ---- a tubular header's flange: laser-cut plate, with the weld round the pipe
def hflange(x, y, z):
    return union(flange(x, y, z), cyl(x, y, z, "z", (0, 0), 0.158, 0, 0.066, 0.014), k=0.015)


def head_face(x, y, z):
    return z + 0.002


LOG, TUB = (-0.29, 0.29, 0, 0.60), (-0.26, 0.26, 0, 0.53)
XS = {"x": [-HB, -HB + 0.30, HB - 0.30, HB]}
PARTS = [
    Part("logSlice", log_slice, (-HB, HB) + LOG, 520, "castexh", XS, seam=(-HB, HB), near=head_face),
    Part("logEnd", log_end, (0, 0.36) + LOG, 260, "castexh", {}, seam=(0,), near=head_face),
    Part("tubSlice", tub_slice, (-HB, HB) + TUB, 460, "castexh", XS, seam=(-HB, HB), near=head_face),
    Part("tubEnd", tub_end, (0, 0.32) + TUB, 230, "castexh", {}, seam=(0,), near=head_face),
    Part("outlet", outlet, (-0.42, 0.42, -0.42, 0.42, 0.05, 0.56), 340, "castexh", {},
         hw=[["hex", 0.310 * math.cos(math.radians(a)), 0.310 * math.sin(math.radians(a)), 0.525, "+z", 0.085] for a in (90, 210, 330)]),
    Part("turboNeck", turbo_neck, (-0.32, 0.32, -0.32, 0.32, 0.05, 0.64), 320, "castexh", {}),
    Part("shield", shield, (-1.03, 1.03, -0.02, 0.38, 0.02, 0.70), 420, "shield", {"x": [-1.0, -0.70, 0.70, 1.0]}, cell=0.009),
    Part("hflange", hflange, (-0.30, 0.30, -0.24, 0.24, 0, 0.08), 150, "steel", {}, cell=0.010),
]
if __name__ == "__main__":
    build("exh", PARTS)
