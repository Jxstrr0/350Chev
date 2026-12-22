#!/usr/bin/env python3
"""Single-cam head, cam cover and belt case, for every layout with one overhead cam a bank (models/cast-sohc.glb). See castlib.py.

Head and cover sit in the bank's own frame: x along the bank, y up the cylinder, z out to the exhaust side, y = 0 the part's bottom
face. The case stands on the front of the bank, y = 0 the crank's axis, x = 0 the block's front face. One slice is one cylinder.
The reference engine: bore 1, stroke 1, cylinder spacing 1.34, rod ratio 1.65; head 0.92 tall and 1.717 wide, cover 0.50 tall."""
from castlib import *

HB = 0.67                             # half the cylinder spacing
H, HW = 0.92, 0.8586                  # head height, half width
CW, FW = 0.687, 0.800                 # cover half width, flange half width


# ---- head
OUT = [(HW, -0.1), (HW, 0.105), (0.775, 0.170), (0.755, 0.55), (0.775, 0.74), (HW - 0.02, 0.80), (HW - 0.02, H + 0.1),
       (-HW + 0.02, H + 0.1), (-HW + 0.02, 0.82), (-0.785, 0.75), (-0.775, 0.55), (-0.790, 0.165), (-HW, 0.105), (-HW, -0.1)]


def head_wall(x, y, z):
    """what every slice and end shares: deck flange, water jacket, cover rail"""
    return extrude(poly(z, y, OUT), x, -9, 9, 0.030)


def head_post(x, y, z, cx):
    """the head-bolt column between two cylinders: a stout one with its spot face on the exhaust side, a rib on the other"""
    d = cyl(x, y, z, "y", (cx, 0.775), 0.100, -0.1, 0.330, 0.018)
    d = union(d, capsule(x, y, z, (cx, 0.30, 0.745), (cx, 0.84, 0.765), 0.060, 0.050), k=0.05)
    return union(d, capsule(x, y, z, (cx, -0.1, -0.775), (cx, 0.82, -0.780), 0.068, 0.055), k=0.03)


def head_slice(x, y, z):
    ax = abs(x)
    d = head_wall(x, y, z)
    d = union(d, box(x, y, z, (0, 0.44, 0.60), (0.40, 0.25, 0.215), 0.16), k=0.10)                       # the jacket swelling round the port
    d = union(d, box(x, y, z, (0, 0.441, 0.74), (0.300, 0.220, 0.117), 0.06), k=0.05)                    # exhaust flange
    d = union(d, capsule(x, y, z, (0, 0.80, 0.55), (0, 0.736, 0.800), 0.150, 0.120), k=0.06)              # plug boss leaning out over the port
    d = cut(d, capsule(x, y, z, (0, 0.736, 0.852), (0, 0.736, 1.2), 0.088, 0.10), k=0.015)
    d = union(d, box(x, y, z, (0, 0.506, -0.82), (0.300, 0.225, 0.117), 0.05), k=0.07)                   # intake flange
    d = union(d, box(x, y, z, (0, 0.215, -0.78), (0.20, 0.020, 0.055), 0.018), k=0.04)                   # casting bead under it
    return union(d, head_post(ax, y, z, HB), k=0.06)


def head_end(x, y, z):
    """x = 0 is the seam, the end face is at 0.262"""
    e = 0.262
    s = face(head_wall(x, y, z), x, e, 0.035)
    s = union(s, head_post(x, y, z, 0.0), k=0.06)
    s = cut(s, span(x, y, z, e - 0.028, e + 1, 0.16, 0.76, -0.66, 0.66, 0.06), k=0.03)                    # relieved end face
    for cy, cz, r in ((0.276, 0.343, 0.105), (0.276, 0.755, 0.10), (0.506, -0.584, 0.10)):                # where the heater hose and the temperature sender screw in
        s = union(s, cyl(x, y, z, "x", (cy, cz), r, 0.05, e, 0.012), k=0.04)
    s = union(s, cyl(x, y, z, "x", (0.36, -0.12), 0.170, 0.05, e - 0.004, 0.012), k=0.04)                 # core plug, pressed into its boss
    return cut(s, cyl(x, y, z, "x", (0.36, -0.12), 0.120, e - 0.045, e + 1, 0.01), k=0.012)


# ---- cam cover: a shelf each side (the coils stand on the exhaust one) and one round hump over the cam and its rockers
HUMP = [(0.418 * math.cos(a), 0.244 + 0.418 * math.sin(a)) for a in np.linspace(0, 2 * np.pi, 33)[:-1]]
BODY = [(CW, -0.1), (CW, 0.215), (0.655, 0.262), (0.44, 0.275), (-0.44, 0.275), (-0.655, 0.262), (-CW, 0.215), (-CW, -0.1)]


def cover_wall(x, y, z):
    return union(poly(z, y, BODY), poly(z, y, HUMP), k=0.07)


def cover_band(x, y, z, cx, w, g=0.020):
    """the cover standing proud over a cam bearing"""
    return extrude(np.maximum(poly(z, y, HUMP) - g, 0.30 - y), x, cx - w, cx + w, 0.016)


def cover_slice(x, y, z):
    ax, az = abs(x), abs(z)
    d = extrude(cover_wall(x, y, z), x, -9, 9, 0.02)
    d = union(d, cover_band(ax, y, z, HB, 0.105), k=0.022)
    for cx in (0.16, 0.32):                                                                              # ribs over the crown between the bearings, dying out down its sides
        d = union(d, extrude(np.maximum(poly(z, y, HUMP) - 0.018, 0.455 - y), ax, cx - 0.020, cx + 0.020, 0.014), k=0.018)
    d = union(d, box(ax, y, z, (HB, 0.285, -0.56), (0.026, 0.055, 0.105), 0.018), k=0.05)                # gusset from the hump down to the intake shelf
    d = union(d, span(x, y, z, -9, 9, -0.05, 0.058, -FW, FW, 0.010), k=0.012)                            # flange
    d = cut(d, cyl(ax, y, az, "y", (HB, 0.735), 0.100, 0.060, 0.60, 0.03), k=0.03)
    return union(d, cyl(ax, y, az, "y", (HB, 0.727), 0.080, -0.05, 0.086, 0.012), k=0.02)                # hold-down bosses, the wall scalloped for the socket


def cover_end(x, y, z):
    """x = 0 is the seam, the wall ends at 0.14, the flange at 0.253"""
    e = 0.140
    d = face(cover_wall(x, y, z), x, e, 0.060)
    d = union(d, cover_band(x, y, z, 0.0, 0.105), k=0.022)
    d = union(d, cyl(x, y, z, "x", (0.262, 0.0), 0.205, 0, e + 0.022, 0.012), k=0.03)                    # the plug in the end of the cam tunnel
    d = cut(d, cyl(x, y, z, "x", (0.262, 0.0), 0.150, e - 0.010, 1, 0.01), k=0.012)
    d = union(d, span(x, y, z, -9, 0.253, -0.05, 0.058, -FW, FW, 0.010), k=0.012)
    d = cut(d, cyl(x, y, abs(z), "y", (0.0, 0.735), 0.100, 0.060, 0.60, 0.03), k=0.03)
    return union(d, cyl(x, y, abs(z), "y", (0.0, 0.727), 0.080, -0.05, 0.086, 0.012), k=0.02)


# ---- belt case: broad over the crank and the pumps, narrowing to one round lobe over the cam
CY = 3.682                            # the cam's centre
T0, T1 = -0.40, 4.022
LOBE = [(0.345 * math.sin(a), CY + 0.345 * math.cos(a)) for a in np.linspace(0.0, 1.62, 9)]
SIDE = [(0, T0), (0.42, T0), (0.62, -0.27), (0.71, 0.02), (0.745, 0.40), (0.745, 1.45), (0.700, 1.85), (0.520, 2.60), (0.440, 3.10)]
CASE = SIDE + LOBE[::-1] + [(-0.4, T1), (-0.4, T0)]
CB = [(0.33, -0.325), (0.655, 0.05), (0.672, 0.75), (0.665, 1.42), (0.545, 2.12), (0.405, 2.86)]          # its bolts, one side (z, y)


def camcase(x, y, z):
    az = abs(z)
    d2 = poly(az, y, CASE)
    d = extrude(d2, x, -0.05, 0.052, 0.016)                                                              # bolt flange
    d = union(d, extrude(d2 + 0.100, x, -0.05, 0.140, 0.045), k=0.03)
    d = cut(d, extrude(np.maximum(d2 + 0.200, abs(y - 2.50) - 0.62), x, 0.112, 1, 0.02), k=0.03)          # the belt cover's dished panel
    for cy in (2.18, 2.50, 2.82):
        d = union(d, extrude(np.maximum(d2 + 0.24, abs(y - cy) - 0.026), x, 0.05, 0.146, 0.016), k=0.03)  # and the bars across it
    d = union(d, cyl(x, y, z, "x", (0.0, 0.0), 0.31, 0, 0.154, 0.014), k=0.05)                            # the crank seal's ring
    d = cut(d, cyl(x, y, z, "x", (0.0, 0.0), 0.225, 0.120, 1, 0.008), k=0.012)
    d = union(d, cyl(x, y, z, "x", (CY, 0.0), 0.300, 0, 0.165, 0.012), k=0.04)                            # sprocket housing
    d = union(d, cyl(x, y, z, "x", (CY, 0.0), 0.270, 0, 0.187, 0.008), k=0.01)
    d = union(d, cyl(x, y, z, "x", (1.56, 0.34), 0.150, 0, 0.156, 0.012), k=0.03)                         # the tensioner's cap
    d = cut(d, cyl(x, y, z, "x", (1.56, 0.34), 0.100, 0.138, 1, 0.008), k=0.01)
    for cz, cy in CB:
        d = union(d, cyl(x, y, az, "x", (cy, cz), 0.072, -0.05, 0.068, 0.01), k=0.03)
    return d


def under_cover(x, y, z):
    return span(x, y, z, -9, 9, H, H + 0.5, -FW, FW)


def above_head(x, y, z):
    return span(x, y, z, -9, 9, -0.5, 0, -HW, HW)


PARTS = [
    Part("headSlice", head_slice, (-HB, HB, 0, H, -0.97, 0.93), 560, "HEAD", {"x": [-HB, -0.33, 0.33, HB]}, seam=(-HB, HB), near=under_cover,
         hw=[["hex", -HB, 0.328, 0.785, "+y", 0.13]]),
    Part("headEnd", head_end, (0, 0.30, 0, H, -0.97, 0.93), 400, "HEAD", {"x": [0, 0.10, 0.14, 0.262]}, seam=(0,), near=under_cover, hw=[["hex", 0.0, 0.328, 0.785, "+y", 0.13]]),
    Part("coverSlice", cover_slice, (-HB, HB, 0, 0.72, -0.86, 0.86), 540, "COVER", {"x": [-HB, -0.36, 0.36, HB]}, seam=(-HB, HB), near=above_head,
         hw=[["hex", -HB, 0.085, 0.727, "+y", 0.10], ["hex", -HB, 0.085, -0.727, "+y", 0.10]]),
    Part("coverEnd", cover_end, (0, 0.28, 0, 0.72, -0.86, 0.86), 400, "COVER", {"x": [0, 0.10, 0.14, 0.253]}, seam=(0,), near=above_head,
         hw=[["hex", 0, 0.085, 0.727, "+y", 0.10], ["hex", 0, 0.085, -0.727, "+y", 0.10]]),
    Part("camcase", camcase, (0, 0.21, -0.45, 4.08, -0.82, 0.82), 900, "calu", {"y": [T0, 0.40, 1.36, 1.76, 3.24, T1]}, cell=0.016,
         hw=[["hex", 0.067, cy, s * cz, "+x", 0.085] for cz, cy in CB for s in (1, -1)]),
]
if __name__ == "__main__":
    build("sohc", PARTS)
