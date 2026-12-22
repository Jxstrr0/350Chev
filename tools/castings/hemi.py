#!/usr/bin/env python3
"""Billet hemi head and cover, for every layout (models/cast-hemi.glb). See castlib.py.

Cut from solid instead of poured: flat faces, chamfers, milled pockets and small radii. Both sit in the bank's own frame: x along
the bank, y up the cylinder, z out to the exhaust side, y = 0 the part's bottom face. One slice is one cylinder.
The reference engine: bore 1, cylinder spacing 1.34; head 1.02 tall and 1.814 wide, cover 0.58 tall."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
H, HW = 1.02, 0.907                   # head height, half width
CW, FW = 0.871, 0.958                 # cover half width, flange half width
LAND = 0.725                          # the flat along the cover's crown the plug tubes stand on


# ---- head
OUT = [(HW, -0.1), (HW, 0.15), (0.850, 0.205), (0.850, 0.800), (HW, 0.855), (HW, H + 0.1),
       (-HW, H + 0.1), (-HW, 0.855), (-0.865, 0.81), (-0.865, 0.205), (-HW, 0.15), (-HW, -0.1)]


def head_wall(x, y, z):
    return extrude(poly(z, y, OUT), x, -9, 9, 0.012)


def head_post(x, y, z, cx):
    """the solid left standing round a head stud, with a flat milled on its face"""
    d = box(x, y, z, (cx, 0.10, 0.80), (0.115, 0.29, 0.107), 0.02)                                       # low one on the exhaust side: the nut sits on it
    return union(d, box(x, y, z, (cx, 0.45, -0.80), (0.090, 0.60, 0.107), 0.02), k=0.015)


def head_slice(x, y, z):
    ax = abs(x)
    d = head_wall(x, y, z)
    d = union(d, box(x, y, z, (0, 0.49, 0.80), (0.335, 0.270, 0.107), 0.03), k=0.02)                     # exhaust port pad
    d = union(d, box(x, y, z, (0, 0.555, -0.86), (0.310, 0.250, 0.125), 0.03), k=0.02)                   # intake port pad
    d = cut(d, box(ax, y, z, (HB, 0.615, 0.90), (0.245, 0.150, 0.110), 0.045), k=0.012)                  # pocket milled over each stud
    return union(d, head_post(ax, y, z, HB), k=0.018)


def head_end(x, y, z):
    """x = 0 is the seam, the end face is at 0.262"""
    e = 0.262
    s = face(head_wall(x, y, z), x, e, 0.018)
    s = cut(s, box(x, y, z, (0, 0.615, 0.90), (0.180, 0.150, 0.110), 0.045), k=0.012)
    s = union(s, head_post(x, y, z, 0.0), k=0.018)
    for cz in (-0.37, 0.37):                                                                             # two pockets with a rib between
        s = cut(s, box(x, y, z, (e, 0.50, cz), (0.034, 0.32, 0.31), 0.05), k=0.010)
    for cy, cz, r in ((0.306, 0.363, 0.115), (0.306, 0.76, 0.10), (0.561, -0.617, 0.10)):                 # where the heater hose and the temperature sender screw in
        s = union(s, cyl(x, y, z, "x", (cy, cz), r, 0.05, e, 0.008), k=0.012)
    return s


# ---- cover: a shallow roof milled from plate, grooves down both slopes
BODY = [(CW, -0.1), (CW, 0.215), (0.800, 0.290), (0.385, 0.655), (0.300, LAND), (-0.300, LAND), (-0.385, 0.655), (-0.800, 0.290), (-CW, 0.215), (-CW, -0.1)]
UX, UY = 0.415 / math.hypot(0.415, 0.365), 0.365 / math.hypot(0.415, 0.365)                              # down the slope: (UX, -UY)


def cover_wall(x, y, z):
    az = abs(z)
    d = poly(z, y, BODY)
    for t in (0.110, 0.210, 0.310, 0.410):                                                               # grooves, square-bottomed
        cz, cy = 0.385 + UX * t, 0.655 - UY * t
        a, b = (az - cz) * UX - (y - cy) * UY, (az - cz) * UY + (y - cy) * UX                             # along and out of the slope
        d = cut(d, np.maximum(abs(a) - 0.021, abs(b) - 0.030), k=0.012)
    return d


def flange(x, y, z, x1):
    return span(x, y, z, -9, x1, -0.05, 0.060, -FW, FW, 0.010)


def cover_slice(x, y, z):
    az = abs(z)
    d = extrude(cover_wall(x, y, z), x, -9, 9, 0.010)
    d = union(d, flange(x, y, z, 9), k=0.010)
    d = cut(d, cyl(x, y, az, "y", (-0.482, 0.895), 0.092, 0.060, 0.80, 0.01), k=0.012)                   # the wall scalloped for the hold-down bolts
    d = cut(d, cyl(x, y, az, "y", (0.482, 0.895), 0.092, 0.060, 0.80, 0.01), k=0.012)
    return d


def cover_end(x, y, z):
    """x = 0 is the seam, the wall ends at 0.15, the flange at 0.253"""
    d = face(cover_wall(x, y, z), x, 0.150, 0.012)
    d = np.maximum(d, (x - 0.150 + (y - 0.215) * 0.25) * 0.970)                                          # the end leans back like the sides
    return union(d, flange(x, y, z, 0.253), k=0.010)


# ---- the bare machined rail along the crown: a boss for every plug tube, lightened between. y = 0 is the land
def rail_wall(x, y, z):
    return extrude(poly(z, y, [(0.250, -0.05), (0.250, 0.028), (0.225, 0.052), (-0.225, 0.052), (-0.250, 0.028), (-0.250, -0.05)]), x, -9, 9, 0.006)


def rail_slice(x, y, z):
    d = rail_wall(x, y, z)
    d = cut(d, box(abs(x), y, z, (0.43, 0.052, 0), (0.150, 0.030, 0.150), 0.028), k=0.008)
    d = union(d, cyl(x, y, z, "y", (0, 0), 0.200, -0.05, 0.085, 0.012), k=0.02)
    return cut(d, cyl(x, y, z, "y", (0, 0), 0.130, 0.060, 1, 0.006), k=0.008)


def rail_end(x, y, z):
    return face(rail_wall(x, y, z), x, 0.10, 0.012)


def under_cover(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.5, -FW, FW)


def above_head(x, y, z):
    return span(x, y, z, -9, 9, -0.5, 0, -HW, HW)


PARTS = [
    Part("headSlice", head_slice, (-HB, HB, 0, H, -1.02, 0.95), 460, "HEAD", {"x": [-HB, -0.36, 0.36, HB]}, seam=(-HB, HB), near=under_cover,
         hw=[["stud", -HB, 0.388, 0.815, "+y", 0.15]]),
    Part("headEnd", head_end, (0, 0.30, 0, H, -1.02, 0.95), 380, "HEAD", {"x": [0, 0.10, 0.14, 0.262]}, seam=(0,), near=under_cover, hw=[["stud", 0, 0.388, 0.815, "+y", 0.15]]),
    Part("coverSlice", cover_slice, (-HB, HB, 0, 0.78, -1.0, 1.0), 560, "COVER", {"x": [-HB, -0.59, -0.37, 0.37, 0.59, HB]}, seam=(-HB, HB), near=above_head,
         hw=[["hex", x, 0.060, s * 0.888, "+y", 0.10] for x in (-0.482, 0.482) for s in (1, -1)]),
    Part("coverEnd", cover_end, (0, 0.28, 0, 0.78, -1.0, 1.0), 300, "COVER", {"x": [0, 0.02, 0.253]}, seam=(0,), near=above_head),
    Part("railSlice", rail_slice, (-HB, HB, 0, 0.12, -0.30, 0.30), 240, "malu", {"x": [-HB, -0.22, 0.22, HB]}, seam=(-HB, HB), cell=0.010),
    Part("railEnd", rail_end, (0, 0.12, 0, 0.12, -0.30, 0.30), 60, "malu", {"x": [0, 0.10]}, seam=(0,), cell=0.010),
]
if __name__ == "__main__":
    build("hemi", PARTS)
