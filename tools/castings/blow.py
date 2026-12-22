#!/usr/bin/env python3
"""Superchargers (models/cast-blow.glb): the Roots case with its nose drive, the screw case with its own, the ribbed lid that goes over either, the
low manifold under it on a V, and the injector hat of a fuel-injected Roots. See castlib.py.

x along the crank (front = +x), y up, z across. A case's x = 0, y = 0 is its middle; a nose's x = 0 is the front of the case; a lid's or a hat's
y = 0 is what it sits on. The reference engine: bore 1; the cases are 4 long, the Roots 0.86 tall and 1.55 wide, the screw 0.98 and 1.42."""
from castlib import *

XL = 2.0                              # half the case's length
RR, RZ = 0.43, 0.345                  # Roots: rotor bore radius with its wall, half the distance between the two bores


def stadium(y, z, r, w):
    return np.hypot(y, np.maximum(abs(z) - w, 0)) - r


# ---- Roots: two rotor bores side by side, ribs the length of both flanks, end plates, a foot that bolts to the manifold
def roots(x, y, z):
    az, ax = abs(z), abs(x)
    s = stadium(y, z, RR - 0.012, RZ)
    for a in (-34, -12, 10, 32):                                                                          # fins round the flank
        cy, cz = RR * math.sin(math.radians(a)), RZ + RR * math.cos(math.radians(a))
        s = union(s, np.hypot(y - cy, az - cz) - 0.036, k=0.03)
    d = extrude(s, x, -XL, XL, 0.02)
    d = union(d, extrude(stadium(y, z, RR + 0.028, RZ), ax, XL - 0.095, XL, 0.014), k=0.02)               # end plates
    d = union(d, span(x, y, z, -XL - 0.04, XL + 0.04, -0.505, -0.40, -0.815, 0.815, 0.018), k=0.05)       # foot
    return d


# ---- screw: one deep case, flat on top, the twin bores showing underneath, webbed down both flanks
SC = [(0, 0.49), (0.63, 0.49), (0.69, 0.43), (0.69, 0.02), (0.655, -0.16), (0.56, -0.33), (0.42, -0.44), (0.26, -0.49), (0, -0.49)]


def screw(x, y, z):
    az, ax = abs(z), abs(x)
    s = poly(z, y, SC + [(-a, b) for a, b in SC[::-1][1:-1]])
    d = extrude(s, x, -XL, XL, 0.03)
    for cx in (0.0, 0.62, 1.24):                                                                          # upright webs
        d = union(d, box(ax, y, az, (cx, 0.18, 0.67), (0.026, 0.27, 0.060), 0.02), k=0.035)
    d = union(d, box(x, y, az, (0, 0.12, 0.67), (XL - 0.1, 0.026, 0.045), 0.02), k=0.03)                  # the beam that ties them
    f = extrude(poly(z, y, [(a * 1.05, b * 1.03) for a, b in SC] + [(-a * 1.05, b * 1.03) for a, b in SC[::-1][1:-1]]), ax, XL - 0.11, XL, 0.016)
    d = union(d, f, k=0.025)
    return d


# ---- noses: gear cover and snout. The pulley's bearing is at x = 0.59 to 0.64
def roots_nose(x, y, z):
    d = extrude(stadium(y, z, 0.335, 0.255), x, -0.05, 0.15, 0.035)
    d = union(d, extrude(stadium(y, z, 0.375, 0.265), x, -0.05, 0.055, 0.012), k=0.02)                    # its bolting flange
    r = np.hypot(y, z)
    d = union(d, _slab_x(r - (0.175 + 0.10 * np.clip((0.42 - x) / 0.34, 0, 1) ** 1.6), x, 0.62), k=0.07)
    for a in range(0, 360, 60):                                                                          # webs from the cover up the snout
        c, s = math.cos(math.radians(a + 30)), math.sin(math.radians(a + 30))
        u, v = y * c + z * s, -y * s + z * c
        d = union(d, np.maximum(abs(v) - 0.017, np.maximum((x - 0.12) * 0.70 + (u - 0.17) * 0.72 - 0.15, -u)), k=0.025)
    return cut(d, cyl(x, y, z, "x", (0, 0), 0.105, 0.58, 1, 0.005), k=0.01)


def _slab_x(d2, x, x1):
    return face(d2, x, x1, 0.02)


def screw_nose(x, y, z):
    d = extrude(union(np.hypot(y, z) - 0.300, np.hypot(y - 0.02, abs(z) - 0.27) - 0.245, k=0.12), x, -0.05, 0.19, 0.045)
    r = np.hypot(y, z)
    d = union(d, face(r - (0.185 + 0.09 * np.clip((0.40 - x) / 0.24, 0, 1) ** 2), x, 0.60, 0.02), k=0.08)
    d = union(d, cyl(x, y, z, "x", (0, 0), 0.215, 0.515, 0.605, 0.014), k=0.02)
    for s in (-1, 1):
        d = union(d, box(x, y, z, (0.24, 0, s * 0.20), (0.18, 0.020, 0.14), 0.015), k=0.05)
    for c in ((0.255, -0.33), (0.255, 0.33), (-0.215, -0.33), (-0.215, 0.33)):                            # bolt ears
        d = union(d, cyl(x, y, z, "x", c, 0.070, -0.05, 0.075, 0.012), k=0.04)
    return d


# ---- the lid: a shallow box with rounded shoulders, eight ribs along it, a flange round its foot. 4 long, 1.42 wide, 0.30 tall
LH, LW = 0.30, 0.71


def lid(x, y, z):
    d = box(x, y, z, (0, 0.05, 0), (1.92, LH - 0.05, LW - 0.045), 0.075)
    d = union(d, box(x, y, z, (0, 0.02, 0), (XL, 0.040, LW), 0.016), k=0.03)
    for i in range(4):
        d = union(d, box(x, y, abs(z), (0, LH + 0.005, 0.075 + 0.150 * i), (1.78, 0.045, 0.030), 0.018), k=0.025)
    return d


# ---- the hat: a flared base, two throttle bores with rolled lips, a rib between
def hat(x, y, z):
    q = np.clip(y / 0.22, 0, 1)
    d = box(x, y, z, (0, 0.12, 0), (0.475 - 0.035, 0.115, 0.55 - 0.035), 0.09)
    d = union(d, box(x, y, z, (0, 0.015, 0), (0.475, 0.030, 0.55), 0.014), k=0.03)
    ax = abs(x)
    r = np.hypot(ax - 0.30, z)
    d = union(d, extrude(r - (0.255 + 0.04 * np.clip((y - 0.36) / 0.06, 0, 1) ** 2), y, 0.0, 0.42, 0.014), k=0.05)
    d = union(d, box(x, y, z, (0, 0.24, 0), (0.30, 0.10, 0.022), 0.015), k=0.04)
    d = union(d, box(x, y, z, (0, 0.27, 0), (0.62, 0.030, 0.030), 0.02), k=0.02)                          # throttle shaft bosses
    return cut(d, extrude(r - 0.222, y, 0.24, 1, 0.004), k=0.012)


# ---- the low manifold a blower stands on: a flat deck with bolt ears, a drawn-in waist with webs. y = 0 its middle, 0.36 tall, 1.60 wide
def base(x, y, z):
    az, ax = abs(z), abs(x)
    w = 0.60 + 0.13 * np.clip(-y / 0.18, 0, 1)
    d = np.maximum(box(x, y, z, (0, -0.01, 0), (XL - 0.10, 0.17, 0.80), 0.03), (az - w) * 0.9)
    d = union(d, box(x, y, z, (0, 0.145, 0), (XL, 0.035, 0.80), 0.016), k=0.06)
    d = union(d, box(x, y, z, (0, -0.155, 0), (XL - 0.05, 0.030, 0.76), 0.016), k=0.05)
    for cx in (0.0, 0.5, 1.0, 1.5):
        d = union(d, box(ax, y, az, (cx, 0, 0.62), (0.026, 0.17, 0.135), 0.015), k=0.03)
    for cz in (-0.4, 0, 0.4):
        d = union(d, box(ax, y, z, (XL - 0.11, 0, cz), (0.075, 0.17, 0.026), 0.015), k=0.03)
    return d


XC = {"x": [-XL, -XL + 0.12, XL - 0.12, XL]}
PARTS = [
    Part("roots", roots, (-2.08, 2.08, -0.53, 0.50, -0.88, 0.88), 900, "malu", XC, cell=0.017,
         hw=[["hex", x, -0.405, s * 0.755, "+y", 0.10] for x in (-1.93, -1.0, 0, 1.0, 1.93) for s in (1, -1)]),
    Part("rootsNose", roots_nose, (0, 0.65, -0.42, 0.42, -0.66, 0.66), 760, "malu", {},
         hw=[["hex", 0.055, 0.345 * math.cos(a), 0.265 * np.sign(math.sin(a)) * (abs(math.sin(a)) > 0.1) + 0.345 * math.sin(a), "+x", 0.075] for a in [math.radians(q) for q in (30, 90, 150, 210, 270, 330)]]),
    Part("screw", screw, (-2.04, 2.04, -0.53, 0.53, -0.78, 0.78), 900, "scalu", XC, cell=0.017),
    Part("screwNose", screw_nose, (0, 0.64, -0.36, 0.38, -0.60, 0.60), 720, "malu", {},
         hw=[["hex", 0.075, cy, cz, "+x", 0.080] for cy, cz in ((0.255, -0.33), (0.255, 0.33), (-0.215, -0.33), (-0.215, 0.33))]),
    Part("lid", lid, (-2.04, 2.04, 0, 0.40, -0.75, 0.75), 800, "malu", {"x": [-XL, -XL + 0.24, XL - 0.24, XL], "y": [0, 0.055, 0.20, 0.30], "z": [-LW, LW]}, cell=0.015,
         hw=[["rivet", x, 0.060, s * 0.688, "+y", 0.085] for x in (-1.6, -0.55, 0.55, 1.6) for s in (1, -1)]),
    Part("base", base, (-2.04, 2.04, -0.20, 0.20, -0.84, 0.84), 760, "anod", {"x": [-XL, -XL + 0.24, XL - 0.24, XL], "z": [-0.80, 0.80]}, cell=0.015,
         hw=[["rivet", x, 0.180, s * 0.735, "+y", 0.09] for x in (-1.75, -0.75, 0.75, 1.75) for s in (1, -1)]),
    Part("hat", hat, (-0.66, 0.66, 0, 0.45, -0.60, 0.60), 760, "anod", {}, cell=0.012),
]
if __name__ == "__main__":
    build("blow", PARTS)
