#!/usr/bin/env python3
"""Pushrod head and rocker cover, for every layout with cam-in-block two-valve heads (models/cast-ohv.glb). See castlib.py.

Both sit in the bank's own frame: x along the bank, y up the cylinder, z out to the exhaust side. y = 0 is the part's
bottom face. headSlice is one cylinder's length of head, headEnd closes the front (mirrored: the rear); the cover works the
same way. The reference engine: bore 1, cylinder spacing 1.34, head 0.80 tall and 1.652 wide."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
H, HW = 0.80, 0.826                   # head height, half width
CH, CW = 0.66, 0.611                  # cover height, half width
FW = 0.712                            # cover flange half width


# ---- head
OUT = [(HW, -0.1), (HW, 0.105), (0.745, 0.165), (0.735, 0.50), (0.755, 0.70), (0.735, H + 0.1), (-0.735, H + 0.1), (-0.775, 0.70),
       (-0.775, 0.20), (-HW, 0.105), (-HW, -0.1)]


def head_wall(x, y, z):
    """the run of the casting that every slice and end shares: deck flange, water jacket, cover rail"""
    d = extrude(poly(z, y, OUT), x, -9, 9, 0.028)
    return union(d, span(x, y, z, -9, 9, H - 0.075, H + 0.1, -0.752, 0.772, 0.02), k=0.035)


def head_post(x, y, z, cx):
    """head-bolt column on the exhaust side with its spot face, and a matching rib on the intake side"""
    d = cyl(x, y, z, "y", (cx, 0.742), 0.105, -0.1, 0.285, 0.018)
    return union(d, cyl(x, y, z, "y", (cx, -0.74), 0.075, -0.1, H - 0.03, 0.02), k=0.04)


def head_slice(x, y, z):
    ax = abs(x)
    d = head_wall(x, y, z)
    d = union(d, box(x, y, z, (0, 0.40, 0.55), (0.40, 0.23, 0.225), 0.16), k=0.10)                      # the jacket swelling round the port
    d = union(d, box(x, y, z, (0, 0.384, 0.70), (0.262, 0.178, 0.124), 0.075), k=0.05)                  # exhaust port boss
    d = union(d, cyl(x, y, z, "z", (0.0, 0.64), 0.125, 0.4, 0.792, 0.018), k=0.05)                       # plug boss
    d = cut(d, cyl(x, y, z, "z", (0.0, 0.64), 0.088, 0.735, 1.2, 0.01), k=0.015)
    d = union(d, box(x, y, z, (0, 0.44, -0.72), (0.31, 0.215, 0.183), 0.07), k=0.06)                     # intake port boss
    return union(d, head_post(ax, y, z, HB), k=0.045)


def head_end(x, y, z):
    """x = 0 is the seam with the last slice, the end face is at 0.262"""
    e = 0.262
    d = head_wall(x, y, z)
    s = face(d, x, e, 0.035)
    s = union(s, head_post(x, y, z, 0.0), k=0.045)
    s = cut(s, span(x, y, z, e - 0.028, e + 1, 0.17, 0.66, -0.60, 0.60, 0.05), k=0.03)                    # relieved end face
    for (cy, cz, r) in ((0.34, 0.44, 0.115), (0.34, -0.44, 0.115), (0.58, 0.05, 0.09)):                    # accessory bosses, drilled and tapped
        s = union(s, cyl(x, y, z, "x", (cy, cz), r, 0.05, e + 0.006, 0.014), k=0.04)
        s = cut(s, cyl(x, y, z, "x", (cy, cz), r * 0.42, e - 0.07, e + 1, 0.004), k=0.008)
    return s


# ---- rocker cover: a cast cover with a flat shoulder for the coils and a crown for the name
COV = [(CW, 0.02), (CW, 0.435), (0.545, 0.527), (0.335, 0.533), (0.285, 0.655), (0.255, 0.686), (-0.255, 0.686), (-0.285, 0.655), (-0.335, 0.533),
       (-0.545, 0.527), (-CW, 0.435), (-CW, 0.02)]


def cover_wall(x, y, z):
    return poly(z, y, COV)


def cover_dress(d, x, y, z, x1):
    """two raised beads along the crown, three fins down the valley-side shoulder"""
    for cz in (0.222, -0.222):
        d = union(d, box(x, y, z, (x1 - 5, 0.688, cz), (5, 0.013, 0.02), 0.012), k=0.012)
    for i in range(3):
        d = union(d, box(x, y, z, (x1 - 5, 0.533, -0.375 - i * 0.075), (5, 0.022, 0.014), 0.012), k=0.02)
    return d


def cover_flange(x, y, z, x1):
    return span(x, y, z, -9, x1, -0.05, 0.062, -FW, FW, 0.018)


def cover_slice(x, y, z):
    d = extrude(cover_wall(x, y, z), x, -9, 9, 0.03)
    d = cover_dress(d, x, y, z, 5)
    d = union(d, cover_flange(x, y, z, 9), k=0.03)
    for s in (1, -1):                                                                                    # hold-down bosses with the wall scalloped for the wrench
        d = cut(d, cyl(x, y, z, "y", (0.0, s * 0.668), 0.098, 0.062, 0.32, 0.05), k=0.03)
        d = union(d, cyl(x, y, z, "y", (0.0, s * 0.660), 0.085, -0.05, 0.088, 0.012), k=0.02)
    return d


def cover_end(x, y, z):
    e = 0.150
    w = face(cover_wall(x, y, z), x, e, 0.075)                                                          # a generous radius round the end, as the pattern-maker drew it
    w = cover_dress(w, x, y, z, e - 0.10)
    return union(w, cover_flange(x, y, z, 0.232), k=0.03)


def under_cover(x, y, z):                                                                               # what shades the head's top edge
    return span(x, y, z, -9, 9, H, H + 0.5, -FW, FW)


def above_head(x, y, z):
    return span(x, y, z, -9, 9, -0.5, 0, -0.75, 0.77)


PARTS = [
    Part("headSlice", head_slice, (-HB, HB, 0, H, -0.95, 0.90), 700, "HEAD", {"x": [-HB, -0.32, 0.32, HB]}, seam=(-HB, HB), near=under_cover,
         hw=[["hex", -HB, 0.283, 0.752, "+y", 0.13]]),
    Part("headEnd", head_end, (0, 0.30, 0, H, -0.95, 0.90), 450, "HEAD", {"x": [0, 0.13, 0.16, 0.262]}, seam=(0,), near=under_cover, hw=[["hex", 0.0, 0.283, 0.752, "+y", 0.13]]),
    Part("coverSlice", cover_slice, (-HB, HB, 0, 0.75, -0.80, 0.80), 380, "COVER", {"x": [-HB, -0.12, 0.12, HB]}, seam=(-HB, HB), near=above_head,
         hw=[["hex", 0, 0.087, 0.660, "+y", 0.10], ["hex", 0, 0.087, -0.660, "+y", 0.10]]),
    Part("coverEnd", cover_end, (0, 0.27, 0, 0.75, -0.80, 0.80), 340, "COVER", seam=(0,), near=above_head),
]
if __name__ == "__main__":
    build("ohv", PARTS)
