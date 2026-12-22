#!/usr/bin/env python3
"""Twin-cam head, cam cover and chain case, for every layout with overhead twin cams (models/cast-dohc.glb). See castlib.py.

Head and cover sit in the bank's own frame: x along the bank, y up the cylinder, z out to the exhaust side, y = 0 the part's bottom
face. The case stands on the front of the bank, y = 0 the crank's axis, x = 0 the block's front face. One slice is one cylinder.
The reference engine: bore 1, stroke 1, cylinder spacing 1.34, rod ratio 1.65; head 1.02 tall and 1.814 wide, cover 0.58 tall."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
H, HW = 1.02, 0.907                   # head height, half width
CH, CW, FW = 0.58, 0.8165, 0.898      # cover height, half width, flange half width


# ---- head
OUT = [(HW, -0.1), (HW, 0.105), (0.845, 0.165), (0.825, 0.62), (0.845, 0.76), (HW, 0.825), (HW, H + 0.1),
       (-HW, H + 0.1), (-HW, 0.845), (-0.845, 0.77), (-0.835, 0.62), (-0.845, 0.165), (-HW, 0.105), (-HW, -0.1)]


def head_wall(x, y, z):
    """what every slice and end shares: deck flange, water jacket, and the cam carrier standing proud on top"""
    return extrude(poly(z, y, OUT), x, -9, 9, 0.030)


def head_post(x, y, z, cx):
    """the head-bolt column between two cylinders, spreading into the cam carrier"""
    d = capsule(x, y, z, (cx, -0.1, 0.835), (cx, 0.80, 0.845), 0.070, 0.062)
    return union(d, capsule(x, y, z, (cx, -0.1, -0.845), (cx, 0.80, -0.850), 0.062, 0.055), k=0.03)


def head_slice(x, y, z):
    d = head_wall(x, y, z)
    ax = abs(x)
    for cx in (0.165,):                                                                                  # the two exhaust ports showing under the jacket
        d = union(d, capsule(ax, y, z, (cx, 0.62, 0.62), (cx, 0.49, 0.70), 0.20, 0.17), k=0.07)
    d = union(d, box(x, y, z, (0, 0.49, 0.80), (0.335, 0.278, 0.105), 0.05), k=0.05)                     # exhaust flange
    d = union(d, box(x, y, z, (0, 0.555, -0.86), (0.310, 0.250, 0.125), 0.05), k=0.07)                   # intake flange
    return union(d, head_post(ax, y, z, HB), k=0.06)


def head_end(x, y, z):
    """x = 0 is the seam, the end face is at 0.262"""
    e = 0.262
    s = face(head_wall(x, y, z), x, e, 0.035)
    s = union(s, head_post(x, y, z, 0.0), k=0.06)
    s = cut(s, span(x, y, z, e - 0.030, e + 1, 0.16, 0.66, -0.70, 0.70, 0.06), k=0.03)                    # relieved end face
    for cy, cz, r in ((0.306, 0.363, 0.105), (0.306, 0.74, 0.105), (0.561, -0.617, 0.10)):                 # where the heater hose and the temperature sender screw in
        s = union(s, cyl(x, y, z, "x", (cy, cz), r, 0.05, e, 0.012), k=0.04)
    s = union(s, cyl(x, y, z, "x", (0.40, -0.18), 0.175, 0.05, e - 0.004, 0.012), k=0.04)                  # core plug, pressed into its boss
    return cut(s, cyl(x, y, z, "x", (0.40, -0.18), 0.125, e - 0.045, e + 1, 0.01), k=0.012)


# ---- cam cover: a hump over each cam, the coils in the valley between
def hump(z, y, grow=0.0):
    t = np.linspace(0, 2 * np.pi, 29)[:-1]
    p = [(0.4164 + 0.245 * math.copysign(abs(math.cos(a)) ** 0.85, math.cos(a)), 0.232 + 0.40 * math.copysign(abs(math.sin(a)) ** 0.85, math.sin(a))) for a in t]
    return poly(z, y, p) - grow


BODY = [(CW, -0.1), (CW, 0.262), (0.79, 0.295), (0.60, 0.305), (0.30, 0.389), (-0.30, 0.389), (-0.60, 0.305), (-0.79, 0.295), (-CW, 0.262), (-CW, -0.1)]


def cover_wall(x, y, z):
    return union(poly(z, y, BODY), hump(abs(z), y), k=0.05)


def cover_band(x, y, z, cx, w):
    """the cover standing a little proud over a cam's bearing cap"""
    return extrude(np.maximum(hump(abs(z), y, 0.022), 0.30 - y), x, cx - w, cx + w, 0.018)


def cover_slice(x, y, z):
    ax, az = abs(x), abs(z)
    d = extrude(cover_wall(x, y, z), x, -9, 9, 0.02)
    d = union(d, cover_band(ax, y, z, HB, 0.085), k=0.025)
    d = union(d, box(ax, y, z, (HB, 0.40, 0), (0.030, 0.075, 0.30), 0.02), k=0.04)                        # a web across the valley
    d = union(d, box(x, y, z, (0, 0.38, 0), (0.285, 0.046, 0.215), 0.03), k=0.02)                         # the plug well's rim, under the coil
    d = union(d, cyl(x, y, z, "y", (0.255, 0.082), 0.062, 0.3, 0.440, 0.01), k=0.02)                      # the coil's bolt
    d = union(d, span(x, y, z, -9, 9, -0.05, 0.058, -FW, FW, 0.010), k=0.012)                             # flange
    d = cut(d, cyl(x, y, az, "y", (0.0, 0.735), 0.098, 0.302, 0.60, 0.03), k=0.02)
    return union(d, cyl(x, y, az, "y", (0.0, 0.727), 0.080, -0.05, 0.318, 0.012), k=0.025)                # hold-down column, spot-faced


def cover_end(x, y, z):
    """x = 0 is the seam, the wall ends at 0.14, the flange at 0.253"""
    e = 0.140
    d = face(cover_wall(x, y, z), x, e, 0.045)
    d = union(d, extrude(np.maximum(hump(abs(z), y, 0.022), 0.30 - y), x, -9, 0.085, 0.018), k=0.025)
    d = union(d, cyl(x, y, abs(z), "x", (0.335, 0.4164), 0.165, 0, e + 0.022, 0.012), k=0.025)            # the plug in the end of each cam tunnel
    d = cut(d, cyl(x, y, abs(z), "x", (0.335, 0.4164), 0.120, e - 0.012, 1, 0.01), k=0.012)
    return union(d, span(x, y, z, -9, 0.253, -0.05, 0.058, -FW, FW, 0.010), k=0.012)


# ---- chain case
CY, CZ = 3.822, 0.490                 # the cams' centres
T0, T1 = -0.40, 4.162
LOBE = [(CZ + 0.336 * math.sin(a), CY + 0.336 * math.cos(a)) for a in np.linspace(-0.55, 1.75, 12)]
CASE = [(0, T0), (0.42, T0), (0.62, -0.27), (0.70, 0.02), (0.735, 0.40), (0.735, 3.25), (0.775, 3.55)] + LOBE[::-1] + [(0.16, 4.045), (0, 4.03), (-0.4, 4.03), (-0.4, T0)]
CB = [(0.33, -0.325), (0.655, 0.05), (0.672, 0.85), (0.672, 1.62), (0.672, 2.45), (0.690, 3.22), (0.0, 3.955)]      # its bolts, one side (z, y)


def camcase(x, y, z):
    az = abs(z)
    d2 = poly(az, y, CASE)
    d = extrude(d2, x, -0.05, 0.052, 0.016)                                                              # bolt flange
    d = union(d, extrude(d2 + 0.105, x, -0.05, 0.140, 0.045), k=0.03)
    d = cut(d, box(x, y, z, (0.16, 2.92, 0), (0.05, 0.34, 0.50), 0.045), k=0.03)                          # panel under the cams, dished
    d = union(d, box(x, y, az, (0.115, 2.90, 0.0), (0.028, 0.45, 0.022), 0.018), k=0.035)
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.31, 0, 0.154, 0.014), k=0.05)                            # the crank seal's ring
    d = cut(d, cyl(x, y, z, "x", (0.0, 0.0), 0.225, 0.120, 1, 0.008), k=0.012)
    d = union(d, cyl(x, y, az, "x", (CY, CZ), 0.290, 0, 0.165, 0.012), k=0.04)                            # sprocket housings
    d = union(d, cyl(x, y, az, "x", (CY, CZ), 0.268, 0, 0.187, 0.008), k=0.01)
    d = union(d, cyl(x, y, z, "x", (2.20, -0.36), 0.150, 0, 0.156, 0.012), k=0.03)                        # the chain tensioner's cap
    d = cut(d, cyl(x, y, z, "x", (2.20, -0.36), 0.100, 0.138, 1, 0.008), k=0.01)
    for cz, cy in CB:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.072, -0.05, 0.068, 0.01), k=0.03)
    return d


def under_cover(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.5, -FW, FW)


def above_head(x, y, z):
    return span(x, y, z, -9, 9, -0.5, 0, -HW, HW)


PARTS = [
    Part("headSlice", head_slice, (-HB, HB, 0, H, -1.02, 0.95), 560, "HEAD", {"x": [-HB, -0.36, 0.36, HB]}, seam=(-HB, HB), near=under_cover),
    Part("headEnd", head_end, (0, 0.30, 0, H, -1.02, 0.95), 420, "HEAD", {"x": [0, 0.10, 0.14, 0.262]}, seam=(0,), near=under_cover),
    Part("coverSlice", cover_slice, (-HB, HB, 0, 0.70, -0.94, 0.94), 560, "COVER", {"x": [-HB, -0.33, 0.33, HB]}, seam=(-HB, HB), near=above_head,
         hw=[["hex", 0, 0.317, 0.727, "+y", 0.10], ["hex", 0, 0.317, -0.727, "+y", 0.10]]),
    Part("coverEnd", cover_end, (0, 0.28, 0, 0.70, -0.94, 0.94), 420, "COVER", {"x": [0, 0.02, 0.253]}, seam=(0,), near=above_head),
    Part("camcase", camcase, (0, 0.21, -0.45, 4.22, -0.88, 0.88), 1000, "calu", {"y": [T0, 0.40, 2.02, 2.38, 3.30, T1]}, cell=0.016,
         hw=[["hex", 0.067, cy, s * cz, "+x", 0.085] for cz, cy in CB for s in ((1, -1) if cz else (1,))]),
]
if __name__ == "__main__":
    build("dohc", PARTS)
